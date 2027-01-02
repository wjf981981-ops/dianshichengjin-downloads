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
// close() 校验 token 后释放。目录 fsync 仅忽略平台不支持错误码
// (EINVAL/ENOTSUP/EOPNOTSUPP/EPERM)，其余错误上抛触发回滚。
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
function acquireLock(root) {
  if (openRoots.has(root)) {
    throw new AppError(codes.VALIDATION,
      'store already open in this process: ' + root);
  }
  const lockFile = path.join(root, 'store.lock');
  const token = crypto.randomBytes(16).toString('hex');
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const fd = fs.openSync(lockFile, 'wx');
      try {
        fs.writeSync(fd, JSON.stringify({ pid: process.pid,
          host: os.hostname(), token,
          createdAt: new Date().toISOString() }));
        fs.fsyncSync(fd);
      } finally { fs.closeSync(fd); }
      openRoots.set(root, token);
      return { lockFile, token };
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      const owner = readLock(lockFile);
      const stale = owner && owner.host === os.hostname() &&
        Number.isInteger(owner.pid) && owner.pid !== process.pid &&
        !pidAlive(owner.pid);
      // 锁文件损坏/写一半：仅 mtime 超 30s 才回收，避免抢活锁
      const corruptStale = !owner &&
        Date.now() - fs.statSync(lockFile).mtimeMs > 30000;
      if (!stale && !corruptStale) {
        throw new AppError(codes.VALIDATION,
          'store locked by pid ' + (owner && owner.pid) + ': ' + root);
      }
      fs.unlinkSync(lockFile); // 陈旧锁回收后重试 O_EXCL 创建
    }
  }
  throw new AppError(codes.VALIDATION, 'store lock contended: ' + root);
}
function releaseLock(root, lock) {
  if (openRoots.get(root) === lock.token) openRoots.delete(root);
  const owner = readLock(lock.lockFile);
  if (owner && owner.token === lock.token) {
    try { fs.unlinkSync(lock.lockFile); } catch { /* 已被回收 */ }
  }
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
  function enqueue(fn) {
    const result = queue.then(() => {
      if (closed) {
        throw new AppError(codes.VALIDATION, 'store closed: ' + root);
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
  // 全量快照（含会员）并尽力持久回滚后状态，不掩盖原错误
  async function withRollbackLocked(op) {
    const snap = inner._fullSnapshot();
    try {
      const r = await op();
      persistLocked();
      return r;
    } catch (e) {
      inner._fullRestore(snap);
      try { persistLocked(); } catch { /* 磁盘旧文件未被原子写替换 */ }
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
  fsyncDir, acquireLock, releaseLock };
