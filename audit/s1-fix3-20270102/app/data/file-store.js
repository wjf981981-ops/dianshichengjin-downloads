'use strict';
// 文件存储证据实现（隔离目录内）。串行临界区：快照、事务、单写、
// 持久化、回滚、备份、恢复、读全部进同一队列，任一时刻只有一个
// 操作在跑——回滚快照在队列内取得，不会覆盖并发已成功的数据。
// 内部持久化 store.json 用 _internalSnapshot（含会员，kind=
// internal-persist）；对外 backupToFile 用 backup()（不带会员，
// kind=external-backup），两者不可混用。原子写 tmp+fsync+rename+
// 目录 fsync，失败清 tmp；backup 只许纯文件名，restore 只许隔离根
// 内真实路径。单实例假设：同一目录同时只开一个实例写。
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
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
    try {
      const dfd = fs.openSync(path.dirname(file), 'r');
      try { fs.fsyncSync(dfd); } finally { fs.closeSync(dfd); }
    } catch { /* 个别文件系统不支持目录 fsync，不掩盖已完成 rename */ }
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch { /* tmp 可能不存在 */ }
    throw e;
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
  const dbFile = path.join(root, 'store.json');
  const inner = createMemoryStore();
  if (fs.existsSync(dbFile)) {
    // 内部快照读入（含会员）；旧无 kind 格式允许迁移，损坏直接抛错，
    // 绝不静默清空或覆盖原文件
    inner._internalRestore(JSON.parse(fs.readFileSync(dbFile, 'utf8')));
  }
  let queue = Promise.resolve();
  function enqueue(fn) {
    const result = queue.then(fn, fn);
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
    writeExternalBackupLocked });
}
function makeApi(ctx) {
  const { root, inner, enqueue, withRollbackLocked,
    writeExternalBackupLocked } = ctx;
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
  };
}
module.exports = { createFileStore, atomicWrite, backupPath, restorePath };
