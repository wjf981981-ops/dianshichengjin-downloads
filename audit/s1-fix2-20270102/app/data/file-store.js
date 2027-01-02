'use strict';
// 文件存储证据实现（隔离目录内）：原子写 tmp+fsync+rename，失败清 tmp；
// 事务/单写/恢复持久失败一律内存回滚到操作前全量快照，磁盘保持旧文件；
// backup 只许隔离根内纯文件名，restore 只许隔离根内真实路径（防穿越/链接）。
const fs = require('fs');
const path = require('path');
const { createMemoryStore } = require('./memory-store');
const { assertIsolatedDir, realResolve, inside } = require('./isolation');
const { AppError, codes } = require('../core/errors');
function atomicWrite(file, text) {
  const tmp = file + '.tmp-' + process.pid;
  try {
    const fd = fs.openSync(tmp, 'w');
    try { fs.writeSync(fd, text); fs.fsyncSync(fd); }
    finally { fs.closeSync(fd); }
    fs.renameSync(tmp, file);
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
    await inner.restore(JSON.parse(fs.readFileSync(dbFile, 'utf8')));
  }
  async function persist() {
    atomicWrite(dbFile, JSON.stringify(await inner.backup()));
  }
  // 操作+持久任一失败：内存回滚全量快照；磁盘因原子写失败仍是旧文件，
  // 再尽力 persist 回滚后状态（与旧文件一致），失败不掩盖原错误。
  async function withRollback(op) {
    const snap = inner._fullSnapshot();
    try {
      const r = await op();
      await persist();
      return r;
    } catch (e) {
      inner._fullRestore(snap);
      try { await persist(); } catch { /* 磁盘旧文件未被原子写替换 */ }
      throw e;
    }
  }
  const api = { ...inner };
  for (const name of ['put', 'delete', 'appendAudit', 'restore']) {
    api[name] = (...args) => withRollback(() => inner[name](...args));
  }
  api.transaction = (fn) => withRollback(() => inner.transaction(fn));
  api.backupToFile = async (name) => {
    const file = backupPath(root, name);
    const snap = await inner.backup();
    atomicWrite(file, JSON.stringify(snap));
    return { file, manifest: snap.manifest };
  };
  api.restoreFromFile = async (file) => {
    const resolved = restorePath(root, file);
    const snap = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    const pre = await api.backupToFile('pre-restore-backup.json');
    try {
      await withRollback(() => inner.restore(snap));
    } catch (e) {
      throw new AppError(codes.VALIDATION,
        'restore rejected: ' + e.message + '; pre-backup=' + pre.file);
    }
    return { restored: true, preBackup: pre.file };
  };
  api.integrityCheck = async () => {
    const chain = await inner.verifyAudit();
    const snap = await inner.backup();
    return { ok: chain.ok, audit: chain,
      sha256: snap.manifest.sha256, tables: snap.manifest.tables };
  };
  api.root = root;
  return api;
}
module.exports = { createFileStore, atomicWrite, backupPath, restorePath };
