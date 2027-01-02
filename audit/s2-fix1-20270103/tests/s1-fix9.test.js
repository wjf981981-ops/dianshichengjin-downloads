'use strict';
// fix9 故障注入：writeLockFile 的 fstatSync 失败（ino 未知）
// 必须安全清理刚建锁文件——经原 fd 写 token 标记后按 token
// 原子核对删除，不留空锁可立即重开，也不误删已被替换的
// 他人锁；标记写也失败时残留明示人工核对，不静默。
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createFileStore } = require('../app/data/file-store');
let pass = 0;
async function okAsync(name, fn) {
  await fn(); pass++; console.log('PASS', name);
}
function eio(msg) { const e = new Error(msg); e.code = 'EIO'; return e; }
function injectFstatFailure(onCall) {
  const orig = fs.fstatSync;
  fs.fstatSync = (fd) => {
    if (onCall) onCall();
    throw eio('injected fstat EIO');
  };
  return () => { fs.fstatSync = orig; };
}
function noResidual(dir) {
  return fs.readdirSync(dir).filter((f) => f.includes('.rm-'));
}
async function mainLockFstat(tmp, formal) {
  const dir = path.join(tmp, 'test-main-fstat');
  await okAsync('main lock fstat failure leaves no lock, reopen ok',
    async () => {
      const restore = injectFstatFailure();
      try {
        await assert.rejects(() => createFileStore(dir, formal),
          /injected fstat EIO/);
      } finally { restore(); }
      assert.ok(!fs.existsSync(path.join(dir, 'store.lock')),
        'no residual main lock');
      assert.deepStrictEqual(noResidual(dir), []);
      const store = await createFileStore(dir, formal); // 立即重开
      await store.put('orders', 'o1', { id: 'o1' });
      await store.close();
      const reopened = await createFileStore(dir, formal);
      assert.strictEqual((await reopened.get('orders', 'o1')).id, 'o1');
      await reopened.close();
    });
}
async function reclaimFstat(tmp, formal) {
  const dir = path.join(tmp, 'test-reclaim-fstat');
  fs.mkdirSync(dir, { recursive: true });
  const lockFile = path.join(dir, 'store.lock');
  // 死 pid 陈旧主锁：首次 fstat 即回收互斥 writeLockFile
  fs.writeFileSync(lockFile, JSON.stringify({
    pid: 999999, host: os.hostname(), token: 'stale-main',
    createdAt: new Date().toISOString() }));
  await okAsync('reclaim mutex fstat failure leaves no mutex, retry ok',
    async () => {
      const restore = injectFstatFailure();
      try {
        await assert.rejects(() => createFileStore(dir, formal),
          /injected fstat EIO/);
      } finally { restore(); }
      assert.ok(!fs.existsSync(path.join(dir, 'store.lock.reclaim')),
        'no residual reclaim mutex');
      assert.deepStrictEqual(noResidual(dir), []);
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'stale-main'); // 陈旧主锁未动
      const store = await createFileStore(dir, formal); // 重试回收
      await store.close();
    });
}
async function swappedOtherLock(tmp, formal) {
  const dir = path.join(tmp, 'test-fstat-swapped');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('fstat failure cleanup keeps replaced other lock',
    async () => {
      // fstat 失败瞬间路径已被替换为他人活锁：cleanup 按 token
      // 核对不符必须恢复保留，绝不仅凭路径删除
      const restore = injectFstatFailure(() => {
        fs.unlinkSync(lockFile);
        fs.writeFileSync(lockFile, JSON.stringify({
          pid: process.pid, host: os.hostname(), token: 'other-fstat',
          createdAt: new Date().toISOString() }));
      });
      try {
        await assert.rejects(() => createFileStore(dir, formal),
          /injected fstat EIO/);
      } finally { restore(); }
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'other-fstat');
      assert.deepStrictEqual(noResidual(dir), []);
      await assert.rejects(() => createFileStore(dir, formal),
        /store locked/); // 他人活锁仍生效
      fs.unlinkSync(lockFile); // 人工确认后清他人锁（测试收尾）
      const store = await createFileStore(dir, formal);
      await store.close();
    });
}
async function tagWriteAlsoFails(tmp, formal) {
  const dir = path.join(tmp, 'test-fstat-tag-fail');
  await okAsync('fstat+tag write failure surfaces residual, manual recovers',
    async () => {
      const restoreFstat = injectFstatFailure();
      const origWrite = fs.writeSync;
      fs.writeSync = () => { throw eio('injected tag write EIO'); };
      let err;
      try { await createFileStore(dir, formal); } catch (e) { err = e; }
      finally { fs.writeSync = origWrite; restoreFstat(); }
      assert.ok(err);
      assert.match(err.message, /injected fstat EIO/);
      assert.match(err.message, /lock cleanup residual/);
      assert.ok(err.cleanupError && err.cleanupError.residualTrash);
      assert.match(err.cleanupError.message, /identity unverified/);
      assert.match(err.cleanupError.message, /manual recovery/);
      // 残留明示不静默：人工核对非活锁后删除，立即重开
      assert.ok(fs.existsSync(err.cleanupError.residualTrash));
      fs.unlinkSync(err.cleanupError.residualTrash);
      const store = await createFileStore(dir, formal);
      await store.close();
    });
}
async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's1-fix9-test-'));
  const formal = path.join(tmp, 'formal-data');
  try {
    await mainLockFstat(tmp, formal);
    await reclaimFstat(tmp, formal);
    await swappedOtherLock(tmp, formal);
    await tagWriteAlsoFails(tmp, formal);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('TOTAL PASS ' + pass + ' FAIL 0');
}
main().catch((e) => { console.error(e); process.exit(1); });
