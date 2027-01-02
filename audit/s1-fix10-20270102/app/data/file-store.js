'use strict';
// 文件存储证据实现（隔离目录内）。串行临界区：快照、事务、单写、
// 持久化、回滚、备份、恢复、读全部进同一队列，任一时刻只有一个
// 操作在跑——回滚快照在队列内取得，不会覆盖并发已成功的数据。
// 内部持久化 store.json 用 _internalSnapshot（含会员，kind=
// internal-persist）；对外 backupToFile 用 backup()（不带会员，
// kind=external-backup），两者不可混用。原子写 tmp+fsync+rename+
// 目录 fsync，失败清 tmp；backup 只许纯文件名，restore 只许隔离根
// 内真实路径。独占锁 store.lock（O_EXCL 创建，含 pid/host/token）：
// 同进程第二实例、跨进程活锁一律拒绝；同机死 pid 的陈旧锁可回收；
// close() 校验 token 后释放。陈旧锁回收须先取得回收互斥锁
// store.lock.reclaim（O_EXCL），在互斥内复核 token 未变且仍陈旧
// 才 unlink 并在互斥内创建新锁，杜绝双进程同时回收时后者删掉
// 前者新锁；回收互斥本身陈旧时以 rename 到唯一 trash 后核对
// token 清理，核对不符（抢到活互斥）恢复原文件并拒绝，不放行。
// 锁文件创建后写入/fsync/close 任一步失败按 inode+token 核对
// 清理自己刚建的文件，不留残锁，也不误删已被替换的新锁。
// fstatSync 失败拿不到 inode 时，经原 fd 写 token 标记刚建 inode
// 再按 token 原子核对清理；标记也失败则抛残留错误明示人工核对。
// 所有锁删除（清理/释放/回收）走 removeLockFileAtomically：
// rename 原子夺取后核对 inode/token 才删，核对不符 link 恢复，
// 消除检查-删除竞态窗口。trash unlink 失败（非 ENOENT）与 link
// 恢复失败一律不吞：抛错并在错误里给出残留 trash 路径与人工
// 恢复步骤（核对 token 后删 trash，或把 trash rename 回锁路径），
// 绝不假装已清理/已恢复。cleanupOwnLockFile 同理（F02）：清理中
// 非 ENOENT 失败（如 rename EIO/EACCES）一律抛残留错误，保留原始
// 异常为 cause 并给出残留锁路径与人工恢复步骤，绝不静默吞掉；
// 仅 ENOENT（文件已不在）视为已清理。
// 目录 fsync 仅忽略平台不支持错误码 (EINVAL/ENOTSUP/EOPNOTSUPP/
// EPERM)，其余错误上抛触发回滚；回滚持久也失败则 store 毒化
// (broken)，后续读写一律拒绝（close 除外），须重开以磁盘为准
// 对账——该次操作结果未知，不假装成功也不继续正常读写。
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');
const { createMemoryStore } = require('./memory-store');
const { assertIsolatedDir, realResolve, inside } = require('./isolation');
const { AppError, codes } = require('../core/errors');
function atomicWrite(file, text) {
  const tmp = file + '.tmp-' + process.pid + '-' +
    crypto.randomBytes(6).toString('hex');
  try {
    const fd = fs.openSync(tmp, 'w');
    try { fs.writeSync(fd, text); fs.fsyncSync(fd); }
    finally { fs.closeSync(fd); }
    fs.renameSync(tmp, file);
    fsyncDir(path.dirname(file));
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch { /* tmp 可能不存在 */ }
    throw e;
  }
}
const DIR_FSYNC_UNSUPPORTED = new Set(
  ['EINVAL', 'ENOTSUP', 'EOPNOTSUPP', 'EPERM']);
function fsyncDir(dir) {
  let dfd;
  try {
    dfd = fs.openSync(dir, 'r');
    fs.fsyncSync(dfd);
  } catch (e) {
    // 仅平台/文件系统不支持目录 fsync 时降级；EIO 等真实错误上抛，
    // 调用方 withRollback 回滚内存并重写旧状态，不静默假装落盘
    if (!DIR_FSYNC_UNSUPPORTED.has(e.code)) throw e;
  } finally {
    if (dfd !== undefined) fs.closeSync(dfd);
  }
}
const openRoots = new Map(); // 同进程独占注册表 root -> token
function pidAlive(pid) {
  try { process.kill(pid, 0); return true; }
  catch (e) { return e.code === 'EPERM'; }
}
function readLock(lockFile) {
  try { return JSON.parse(fs.readFileSync(lockFile, 'utf8')); }
  catch { return null; }
}
function lockPayload(token) {
  return JSON.stringify({ pid: process.pid, host: os.hostname(),
    token, createdAt: new Date().toISOString() });
}
// O_EXCL 创建锁并写全+fsync+close；任一步失败（含 closeSync）
// 按 inode+token 核对清理自己刚建文件，不误删被替换的新锁。
// 原子移除锁文件，消除「检查-删除」竞态窗口：先 rename 到唯一
// trash（原子夺取该路径当时的文件），再核对 trash 的 inode/token
// 是否正是预期要删的那把锁；核对通过才 unlink trash；核对不符
// 说明检查后文件已被他人替换，用 linkSync 原子恢复原路径（不覆盖
// 窗口内新建的文件）后删 trash，绝不误删他人新锁。旧实现先
// stat/read 核对再 unlinkSync(lockFile)，核对与删除之间文件被
// 替换时删掉的是他人新锁——本函数把核对移到夺取之后。
// expect: {ino?, token?, allowCorrupt?}；返回是否已移除预期锁。
function residualError(lockFile, trash, detail) {
  const e = new AppError(codes.VALIDATION,
    detail + '; lock=' + lockFile + '; residual=' + trash);
  e.residualTrash = trash;
  e.manualRecovery = 'verify token in residual ' + trash +
    ' before deleting it or renaming it back to ' + lockFile;
  return e;
}
// trash 删除失败不吞（ENOENT=已不在除外）：残留含锁 payload，
// 抛错明示残留路径，人工核对 token 后删除，绝不假装已清理。
function unlinkTrashOrThrow(trash, lockFile) {
  try { fs.unlinkSync(trash); }
  catch (e) {
    if (e.code === 'ENOENT') return;
    throw residualError(lockFile, trash,
      'lock trash unlink failed (' + e.code + '); manual recovery: ' +
      'verify token inside residual then delete residual file');
  }
}
function removeLockFileAtomically(lockFile, expect) {
  const trash = lockFile + '.rm-' + process.pid + '-' +
    crypto.randomBytes(6).toString('hex');
  try { fs.renameSync(lockFile, trash); }
  catch (e) { if (e.code === 'ENOENT') return false; throw e; }
  let match = true;
  try {
    if (expect.ino !== undefined &&
        fs.statSync(trash).ino !== expect.ino) match = false;
    if (match && (expect.token !== undefined || expect.allowCorrupt)) {
      const owner = readLock(trash);
      if (!owner) match = !!expect.allowCorrupt;
      else if (owner.token !== expect.token) match = false;
    }
  } catch { match = false; }
  if (match) {
    unlinkTrashOrThrow(trash, lockFile);
    return true;
  }
  // 不是预期锁：原子恢复原路径。linkSync 不覆盖已有文件；恢复
  // 失败（EEXIST=窗口内已有新锁，或 EIO 等）不吞：被夺的他人锁
  // 保留在 trash，抛错给出 trash 路径与人工恢复步骤——先核对
  // trash 内 token，确认原路径无活锁后把 trash rename 回锁路径；
  // 原路径已有新锁时勿覆盖，核对两把 token 后人工删 trash。
  try { fs.linkSync(trash, lockFile); }
  catch (e) { throw residualError(lockFile, trash,
    'lock restore via link failed (' + e.code + '); manual recovery: ' +
    'verify token inside residual, if no live lock at lock path rename ' +
    'residual back to lock path, else verify both tokens then delete ' +
    'residual; do not overwrite a live lock'); }
  unlinkTrashOrThrow(trash, lockFile);
  return false;
}
// 清理失败明示：原始异常保留为 cause，人工核对残留后再删重试。
function cleanupFailure(lockFile, cause) {
  const e = residualError(lockFile, lockFile,
    'lock cleanup failed (' + (cause.code || cause.message) +
    '); manual recovery: verify token/pid inside residual lock, ' +
    'delete it only if it is not a live lock, then retry');
  e.cause = cause;
  return e;
}
function cleanupOwnLockFile(lockFile, ino, token, tagged) {
  try {
    if (ino !== undefined) {
      // owner 不可解析=自己写一半的不完整锁（inode 已核对），清理；
      // token 不是自己的=已被替换的新锁，removeLockFileAtomically
      // 核对不符会恢复，绝不删
      const removed = removeLockFileAtomically(lockFile,
        { ino, token, allowCorrupt: true });
      if (removed || !fs.existsSync(lockFile)) return;
      // 未移除且文件还在：inode 已变=他人锁已恢复保留，不误删；
      // inode 仍是自己刚建的=清理未成（如核对 stat 失败后被
      // link 恢复），抛残留错误明示，绝不静默留锁
      if (fs.statSync(lockFile).ino !== ino) return;
      throw residualError(lockFile, lockFile,
        'lock cleanup left own residual lock; manual recovery: ' +
        'verify token/pid inside residual lock, delete it only ' +
        'if it is not a live lock, then retry');
    }
    // fstatSync 失败拿不到 inode：writeLockFile 已先经原 fd 把
    // 自己的 token payload 写进刚建文件（tagged）。此时只按 token
    // 原子夺取核对清理（allowCorrupt=false）：路径文件 token 是
    // 自己的才删；已被替换为他人锁时核对不符并 link 恢复，绝不
    // 仅凭路径删除。tagged 失败则身份不可证，抛残留错误明示
    // 人工核对，绝不静默留空锁、也绝不误删。
    if (!tagged) {
      if (!fs.existsSync(lockFile)) return;
      throw residualError(lockFile, lockFile,
        'lock cleanup identity unverified (fstat failed and token ' +
        'tag write failed); manual recovery: verify residual lock ' +
        'is not a live lock before deleting it, then retry');
    }
    const removed = removeLockFileAtomically(lockFile, { token });
    if (removed || !fs.existsSync(lockFile)) return;
    const owner = readLock(lockFile);
    if (owner && owner.token !== token) return; // 他人锁已恢复保留
    throw residualError(lockFile, lockFile,
      'lock cleanup could not verify residual identity; manual ' +
      'recovery: verify token inside residual before deleting it');
  } catch (e) {
    if (e.residualTrash) throw e; // 残留/恢复失败不吞，向上明示
    if (e.code === 'ENOENT') return; // 文件已不在，视为已清理
    // F02：rename EIO/EACCES 等非 ENOENT 清理失败绝不静默吞掉——
    // 残锁还在锁路径，上层必须知情。抛残留错误并保留原始异常
    // 为 cause；writeLockFile 将其附到原错误 cleanupError 上抛。
    throw cleanupFailure(lockFile, e);
  }
}
function writeLockFile(lockFile, token) {
  const fd = fs.openSync(lockFile, 'wx');
  let ino;
  let closed = false;
  try {
    ino = fs.fstatSync(fd).ino;
    fs.writeSync(fd, lockPayload(token));
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    closed = true;
  } catch (e) {
    // fstatSync 失败时 ino 未知、文件尚空：先经原 fd 把自己的
    // token payload 写进刚建的 inode 作身份标记（路径已被替换
    // 时写的是旧 inode，不污染他人锁），cleanup 再按 token
    // 原子核对清理。标记写失败则 tagged=false，cleanup 抛
    // 残留错误明示人工核对，不静默留锁。
    let tagged = false;
    if (ino === undefined && !closed) {
      try {
        fs.writeSync(fd, lockPayload(token), 0);
        tagged = true;
        try { fs.fsyncSync(fd); } catch { /* token 已可读，忽略 */ }
      } catch { /* 标记失败，cleanup 明示残留 */ }
    }
    if (!closed) { try { fs.closeSync(fd); } catch { /* 已关/关失败 */ } }
    try { cleanupOwnLockFile(lockFile, ino, token, tagged); }
    catch (cleanupError) {
      e.cleanupError = cleanupError;
      e.message += '; lock cleanup residual: ' + cleanupError.message;
    }
    throw e;
  }
}
function isStaleLock(lockFile, owner) {
  if (owner) {
    return owner.host === os.hostname() &&
      Number.isInteger(owner.pid) && owner.pid !== process.pid &&
      !pidAlive(owner.pid);
  }
  // 锁文件损坏/写一半：仅 mtime 超 30s 才回收，避免抢活锁
  try { return Date.now() - fs.statSync(lockFile).mtimeMs > 30000; }
  catch { return false; }
}
function sameOwner(a, b) {
  if (!a || !b) return !a && !b;
  return a.token === b.token && a.pid === b.pid && a.host === b.host;
}
// 回收互斥：只有持互斥者可 unlink 陈旧主锁并创建新主锁。
// 互斥被活进程持有时短暂等待重试；互斥本身陈旧（死 pid/损坏
// 超 30s）时 rename 到唯一 trash 后核对 token，核对不符说明
// 抢到的是活互斥，恢复原文件并拒绝，绝不凭此放行回收。
function acquireReclaim(root) {
  const file = path.join(root, 'store.lock.reclaim');
  const token = crypto.randomBytes(16).toString('hex');
  for (let attempt = 0; attempt < 100; attempt++) {
    try { writeLockFile(file, token); return { file, token }; }
    catch (e) { if (e.code !== 'EEXIST') throw e; }
    const owner = readLock(file);
    if (!isStaleLock(file, owner)) { sleepSync(20); continue; }
    const trash = file + '.trash-' + process.pid + '-' +
      crypto.randomBytes(6).toString('hex');
    try { fs.renameSync(file, trash); }
    catch (e) { if (e.code === 'ENOENT') continue; throw e; }
    const trashed = readLock(trash);
    const corruptOk = !owner && !trashed &&
      Date.now() - fs.statSync(trash).mtimeMs > 30000;
    if (!sameOwner(trashed, owner) && !corruptOk) {
      try { fs.linkSync(trash, file); }
      catch (e) { throw residualError(file, trash,
        'reclaim mutex restore via link failed (' + e.code +
        '); manual recovery: verify token inside residual, if no live ' +
        'mutex at mutex path rename residual back, else verify both ' +
        'tokens then delete residual'); }
      unlinkTrashOrThrow(trash, file);
      throw new AppError(codes.VALIDATION,
        'store lock reclaim contended: ' + root);
    }
    unlinkTrashOrThrow(trash, file);
  }
  throw new AppError(codes.VALIDATION,
    'store lock reclaim contended: ' + root);
}
function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
function releaseReclaim(reclaim) {
  // 原子夺取后核对 token 再删，避免检查-删除窗口误删他人互斥
  try {
    removeLockFileAtomically(reclaim.file, { token: reclaim.token });
  } catch (e) { if (e.residualTrash) throw e; /* 已被回收 */ }
}
function acquireLock(root) {
  if (openRoots.has(root)) {
    throw new AppError(codes.VALIDATION,
      'store already open in this process: ' + root);
  }
  const lockFile = path.join(root, 'store.lock');
  const token = crypto.randomBytes(16).toString('hex');
  try {
    writeLockFile(lockFile, token);
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    return reclaimStaleLock(root, lockFile, token);
  }
  return registerLock(root, lockFile, token);
}
function registerLock(root, lockFile, token) {
  const owner = readLock(lockFile);
  if (!owner || owner.token !== token) {
    throw new AppError(codes.VALIDATION,
      'store lock lost during acquire: ' + root);
  }
  openRoots.set(root, token);
  return { lockFile, token };
}
function reclaimStaleLock(root, lockFile, token) {
  const owner = readLock(lockFile);
  if (!isStaleLock(lockFile, owner)) {
    throw new AppError(codes.VALIDATION,
      'store locked by pid ' + (owner && owner.pid) + ': ' + root);
  }
  const reclaim = acquireReclaim(root);
  try {
    // 互斥内复核：主锁必须仍是刚才判定的那把陈旧锁（token 未变
    // 且仍陈旧），否则说明已被他人回收/新建，绝不 unlink 新锁
    const now = readLock(lockFile);
    if (!sameOwner(now, owner) || !isStaleLock(lockFile, now)) {
      throw new AppError(codes.VALIDATION,
        'store locked by pid ' + (now && now.pid) + ': ' + root);
    }
    // 原子夺取陈旧锁后核对 token 才删：复核与删除之间主锁被
    // 替换时核对不符并恢复他人新锁，拒绝打开，绝不误删新锁
    const removed = removeLockFileAtomically(lockFile,
      { token: now && now.token, allowCorrupt: !now });
    if (!removed) {
      const winner = readLock(lockFile);
      throw new AppError(codes.VALIDATION,
        'store locked by pid ' + (winner && winner.pid) + ': ' + root);
    }
    try { writeLockFile(lockFile, token); }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      const winner = readLock(lockFile);
      throw new AppError(codes.VALIDATION,
        'store locked by pid ' + (winner && winner.pid) + ': ' + root);
    }
    return registerLock(root, lockFile, token);
  } finally { releaseReclaim(reclaim); }
}
function releaseLock(root, lock) {
  if (openRoots.get(root) === lock.token) openRoots.delete(root);
  // 原子夺取后核对 token 再删，避免检查-删除窗口误删他人新锁
  try {
    removeLockFileAtomically(lock.lockFile, { token: lock.token });
  } catch (e) { if (e.residualTrash) throw e; /* 已被回收 */ }
}
function backupPath(root, name) {
  const base = name || 'backup.json';
  if (typeof base !== 'string' || base !== path.basename(base) ||
      base.includes('/') || base.includes('\\') || base === '.' ||
      base === '..' || !base.endsWith('.json')) {
    throw new AppError(codes.VALIDATION, 'backup name blocked: ' + base);
  }
  return path.join(root, base);
}
function restorePath(root, file) {
  if (!file || typeof file !== 'string') {
    throw new AppError(codes.VALIDATION, 'restore path missing');
  }
  const resolved = realResolve(file);
  if (!inside(resolved, root) || resolved === root) {
    throw new AppError(codes.VALIDATION,
      'restore path outside isolation root: ' + resolved);
  }
  return resolved;
}
async function createFileStore(dir, formalDir, allowedRoots) {
  const root = assertIsolatedDir(dir, formalDir, allowedRoots);
  fs.mkdirSync(root, { recursive: true });
  const lock = acquireLock(root);
  const dbFile = path.join(root, 'store.json');
  const inner = createMemoryStore();
  try {
    if (fs.existsSync(dbFile)) {
      // 内部快照读入（含会员）；旧无 kind 格式允许迁移，损坏直接抛错，
      // 绝不静默清空或覆盖原文件
      inner._internalRestore(JSON.parse(fs.readFileSync(dbFile, 'utf8')));
    }
  } catch (e) { releaseLock(root, lock); throw e; }
  let queue = Promise.resolve();
  let closed = false;
  let broken = null; // 回滚持久失败后毒化：内存/磁盘可能不一致
  function enqueue(fn) {
    const result = queue.then(() => {
      if (closed) {
        throw new AppError(codes.VALIDATION, 'store closed: ' + root);
      }
      if (broken) {
        throw new AppError(codes.VALIDATION,
          'store broken, reopen required (durability unknown): ' +
          broken.message);
      }
      return fn();
    });
    queue = result.catch(() => {});
    return result;
  }
  function close() {
    if (closed) return Promise.resolve();
    const result = queue.then(() => {
      closed = true;
      releaseLock(root, lock);
    });
    queue = result.catch(() => {});
    return result;
  }
  function persistLocked() {
    atomicWrite(dbFile, JSON.stringify(inner._internalSnapshot()));
  }
  // 仅在队列内调用：快照→操作→持久 同一临界区；任一失败回滚内存
  // 全量快照（含会员）并持久回滚后状态，不掩盖原错误。回滚持久
  // 也失败（如 rename 后目录 fsync 持续 EIO）时磁盘可能已是新状态
  // 而内存为旧状态：毒化 store，后续读写拒绝（close 除外），
  // 须重开以磁盘为准对账；该次操作结果未知，不吞错继续读写。
  async function withRollbackLocked(op) {
    const snap = inner._fullSnapshot();
    try {
      const r = await op();
      persistLocked();
      return r;
    } catch (e) {
      inner._fullRestore(snap);
      try { persistLocked(); }
      catch (rollbackError) {
        broken = rollbackError;
        e.rollbackError = rollbackError;
        e.message += '; rollback persist failed, store broken: ' +
          rollbackError.message;
      }
      throw e;
    }
  }
  function writeExternalBackupLocked(name) {
    const file = backupPath(root, name);
    return inner.backup().then((snap) => {
      atomicWrite(file, JSON.stringify(snap));
      return { file, manifest: snap.manifest };
    });
  }
  return makeApi({ root, inner, enqueue, withRollbackLocked,
    writeExternalBackupLocked, close });
}
function makeApi(ctx) {
  const { root, inner, enqueue, withRollbackLocked,
    writeExternalBackupLocked, close } = ctx;
  return {
    get: (t, id) => enqueue(() => inner.get(t, id)),
    list: (t) => enqueue(() => inner.list(t)),
    verifyAudit: () => enqueue(() => inner.verifyAudit()),
    backup: () => enqueue(() => inner.backup()),
    put: (t, id, v) =>
      enqueue(() => withRollbackLocked(() => inner.put(t, id, v))),
    delete: (t, id) =>
      enqueue(() => withRollbackLocked(() => inner.delete(t, id))),
    appendAudit: (e) =>
      enqueue(() => withRollbackLocked(() => inner.appendAudit(e))),
    restore: (s) =>
      enqueue(() => withRollbackLocked(() => inner.restore(s))),
    // 回调须用 tx 句柄操作；在回调里调外层 api 会排队等本事务，死锁
    transaction: (fn) =>
      enqueue(() => withRollbackLocked(() => inner.transaction(fn))),
    backupToFile: (name) => enqueue(() => writeExternalBackupLocked(name)),
    restoreFromFile(file) {
      return enqueue(async () => {
        const resolved = restorePath(root, file);
        const snap = JSON.parse(fs.readFileSync(resolved, 'utf8'));
        const pre = await writeExternalBackupLocked('pre-restore-backup.json');
        try {
          await withRollbackLocked(() => inner.restore(snap));
        } catch (e) {
          throw new AppError(codes.VALIDATION,
            'restore rejected: ' + e.message + '; pre-backup=' + pre.file);
        }
        return { restored: true, preBackup: pre.file };
      });
    },
    integrityCheck() {
      return enqueue(async () => {
        const chain = await inner.verifyAudit();
        const snap = await inner.backup();
        return { ok: chain.ok, audit: chain, kind: snap.manifest.kind,
          sha256: snap.manifest.sha256, tables: snap.manifest.tables };
      });
    },
    root,
    close,
  };
}
module.exports = { createFileStore, atomicWrite, backupPath, restorePath,
  fsyncDir, acquireLock, releaseLock, removeLockFileAtomically };
