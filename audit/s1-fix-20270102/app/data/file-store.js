'use strict';
// 文件存储证据实现（隔离目录内）：原子写 tmp+fsync+rename；备份 manifest
// +SHA256；恢复前自动备份现库、校验不过拒绝。真 SQLite/IndexedDB 同端口
// 后续接入，本实现只作 S1 存储/备份行为证据，不称真机。
const fs = require('fs');
const path = require('path');
const { createMemoryStore } = require('./memory-store');
const { assertIsolatedDir } = require('./isolation');
const { AppError, codes } = require('../core/errors');
function atomicWrite(file, text) {
  const tmp = file + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, text); fs.fsyncSync(fd); }
  finally { fs.closeSync(fd); }
  fs.renameSync(tmp, file);
}
async function createFileStore(dir, formalDir) {
  const root = assertIsolatedDir(dir, formalDir);
  fs.mkdirSync(root, { recursive: true });
  const dbFile = path.join(root, 'store.json');
  const inner = createMemoryStore();
  if (fs.existsSync(dbFile)) {
    await inner.restore(JSON.parse(fs.readFileSync(dbFile, 'utf8')));
  }
  async function persist() {
    atomicWrite(dbFile, JSON.stringify(await inner.backup()));
  }
  const api = { ...inner };
  for (const name of ['put', 'delete', 'appendAudit', 'restore']) {
    api[name] = async (...args) => {
      const r = await inner[name](...args);
      await persist();
      return r;
    };
  }
  api.transaction = async (fn) => {
    const r = await inner.transaction(fn);
    await persist();
    return r;
  };
  api.backupToFile = async (name) => {
    const snap = await inner.backup();
    const file = path.join(root, name || 'backup.json');
    atomicWrite(file, JSON.stringify(snap));
    return { file, manifest: snap.manifest };
  };
  api.restoreFromFile = async (file) => {
    const snap = JSON.parse(fs.readFileSync(file, 'utf8'));
    const pre = await api.backupToFile('pre-restore-backup.json');
    try {
      await inner.restore(snap);
      await persist();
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
module.exports = { createFileStore, atomicWrite };
