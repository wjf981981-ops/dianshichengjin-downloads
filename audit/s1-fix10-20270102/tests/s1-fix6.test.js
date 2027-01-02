'use strict';
// fix6 故障注入：writeLockFile 的 closeSync 失败必须纳入清理路径
// （主锁与回收互斥同走 writeLockFile），只清理自身 inode+token
// 的锁文件，不残留、不误删已被替换的新锁。隔离目录内运行。
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { createFileStore } = require('../app/data/file-store');
let pass = 0;
async function okAsync(name, fn) {
  await fn(); pass++; console.log('PASS', name);
}
function injectCloseFailureOnce(onClose) {
  const orig = fs.closeSync; let armed = true;
  fs.closeSync = (fd) => {
    orig(fd); // 真正关掉 fd，再模拟 closeSync 报错
    if (armed) {
      armed = false;
      if (onClose) onClose();
      const e = new Error('injected lock close EIO'); e.code = 'EIO';
      throw e;
    }
  };
  return () => { fs.closeSync = orig; };
}
async function mainLockCloseFailure(tmp, formal) {
  const dir = path.join(tmp, 'test-lock-close');
  await okAsync('lock init close failure leaves no lock', async () => {
    const restore = injectCloseFailureOnce();
    try {
      await assert.rejects(() => createFileStore(dir, formal), /EIO/);
    } finally { restore(); }
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock')));
    assert.ok(!fs.existsSync(path.join(dir, 'store.lock.reclaim')));
    const st = await createFileStore(dir, formal); // 立即重试可开
    await st.put('orders', 'o1', { status: 'paid' });
    await st.close(); });
}
async function reclaimCloseFailure(tmp, formal) {
  const dir = path.join(tmp, 'test-reclaim-close');
  fs.mkdirSync(dir, { recursive: true });
  const dead = spawnSync(process.execPath, ['-e', '']).pid;
  fs.writeFileSync(path.join(dir, 'store.lock'), JSON.stringify({
    pid: dead, host: os.hostname(), token: 'stale-main',
    createdAt: new Date().toISOString() }));
  await okAsync('reclaim mutex close failure leaves no mutex',
    async () => {
      // 首次 closeSync 即回收互斥 writeLockFile 的 close（主锁
      // 首次创建 EEXIST 无 fd）；失败须清理互斥、不动陈旧主锁
      const restore = injectCloseFailureOnce();
      try {
        await assert.rejects(() => createFileStore(dir, formal), /EIO/);
      } finally { restore(); }
      assert.ok(!fs.existsSync(path.join(dir, 'store.lock.reclaim')));
      const owner = JSON.parse(
        fs.readFileSync(path.join(dir, 'store.lock'), 'utf8'));
      assert.strictEqual(owner.token, 'stale-main');
      const st = await createFileStore(dir, formal); // 重试回收成功
      await st.put('orders', 'o1', { status: 'paid' });
      await st.close();
      assert.ok(!fs.existsSync(path.join(dir, 'store.lock'))); });
}
async function replacedLockNotDeleted(tmp, formal) {
  const dir = path.join(tmp, 'test-lock-close-replaced');
  await okAsync('close failure cleanup keeps replaced lock', async () => {
    const lockFile = path.join(dir, 'store.lock');
    const restore = injectCloseFailureOnce(() => {
      // close 报错前锁已被他人替换为新锁（不同 token）：清理
      // 必须按 inode+token 核对放过它，绝不误删
      fs.unlinkSync(lockFile);
      fs.writeFileSync(lockFile, JSON.stringify({
        pid: process.pid, host: os.hostname(), token: 'other-owner',
        createdAt: new Date().toISOString() }));
    });
    try {
      await assert.rejects(() => createFileStore(dir, formal), /EIO/);
    } finally { restore(); }
    const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
    assert.strictEqual(owner.token, 'other-owner');
    fs.unlinkSync(lockFile); // 测试自清理他人锁
    const st = await createFileStore(dir, formal);
    await st.close(); });
}
(async () => {
  const tmp = fs.mkdtempSync(path.join(__dirname, 'dscj-test-'));
  const formal = path.join(tmp, 'formal-data');
  fs.mkdirSync(formal);
  try {
    await mainLockCloseFailure(tmp, formal);
    await reclaimCloseFailure(tmp, formal);
    await replacedLockNotDeleted(tmp, formal);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('TOTAL PASS ' + pass + ' FAIL 0');
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
