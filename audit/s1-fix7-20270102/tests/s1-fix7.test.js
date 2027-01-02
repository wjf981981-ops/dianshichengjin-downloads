'use strict';
// fix7 确定性故障注入：锁删除的「检查-删除」竞态窗口。
// 旧实现先 stat/read 核对再 unlinkSync(lockFile)，核对后、删除前
// 文件被他人替换时会删掉他人新锁。fix7 改为 rename 原子夺取后
// 核对 inode/token 才删，核对不符 link 恢复。
// 注入点：fs.renameSync 首次命中目标锁路径时，先把锁文件替换为
// 他人 token（模拟窗口内替换），再执行真实 rename——删除逻辑
// 夺取到的正是他人新锁，必须核对不符并恢复，绝不删除。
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
function otherLock(token) {
  return JSON.stringify({ pid: process.pid, host: os.hostname(),
    token, createdAt: new Date().toISOString() });
}
// 在 renameSync(src=target) 执行前把 target 替换为他人锁（只一次）
function swapBeforeRename(target, token) {
  const orig = fs.renameSync; let armed = true;
  fs.renameSync = (src, dst) => {
    if (armed && src === target) {
      armed = false;
      fs.unlinkSync(target);
      fs.writeFileSync(target, otherLock(token));
    }
    return orig(src, dst);
  };
  return () => { fs.renameSync = orig; };
}
function injectCloseFailureOnce() {
  const orig = fs.closeSync; let armed = true;
  fs.closeSync = (fd) => {
    orig(fd);
    if (armed) {
      armed = false;
      const e = new Error('injected lock close EIO'); e.code = 'EIO';
      throw e;
    }
  };
  return () => { fs.closeSync = orig; };
}
async function cleanupRace(tmp, formal) {
  const dir = path.join(tmp, 'test-cleanup-race');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('cleanup race: swapped lock restored not deleted',
    async () => {
      const restoreClose = injectCloseFailureOnce();
      const restoreRename = swapBeforeRename(lockFile, 'other-cleanup');
      try {
        await assert.rejects(() => createFileStore(dir, formal), /EIO/);
      } finally { restoreRename(); restoreClose(); }
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'other-cleanup');
      assert.ok(!fs.readdirSync(dir).some((f) => f.includes('.rm-')));
      fs.unlinkSync(lockFile);
      const st = await createFileStore(dir, formal);
      await st.close();
      assert.ok(!fs.existsSync(lockFile)); });
}
async function releaseRace(tmp, formal) {
  const dir = path.join(tmp, 'test-release-race');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('release race: swapped lock restored not deleted',
    async () => {
      const st = await createFileStore(dir, formal);
      await st.put('orders', 'o1', { status: 'paid' });
      const restoreRename = swapBeforeRename(lockFile, 'other-release');
      try { await st.close(); } finally { restoreRename(); }
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'other-release');
      assert.ok(!fs.readdirSync(dir).some((f) => f.includes('.rm-')));
      fs.unlinkSync(lockFile);
      const st2 = await createFileStore(dir, formal);
      assert.strictEqual((await st2.get('orders', 'o1')).status, 'paid');
      await st2.close();
      assert.ok(!fs.existsSync(lockFile)); });
}
async function reclaimRace(tmp, formal) {
  const dir = path.join(tmp, 'test-reclaim-race-swap');
  fs.mkdirSync(dir, { recursive: true });
  const lockFile = path.join(dir, 'store.lock');
  const dead = spawnSync(process.execPath, ['-e', '']).pid;
  fs.writeFileSync(lockFile, JSON.stringify({
    pid: dead, host: os.hostname(), token: 'stale-main',
    createdAt: new Date().toISOString() }));
  await okAsync('reclaim race: swapped live lock restored, open rejected',
    async () => {
      const restoreRename = swapBeforeRename(lockFile, 'other-reclaim');
      try {
        await assert.rejects(() => createFileStore(dir, formal),
          /store locked/);
      } finally { restoreRename(); }
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'other-reclaim');
      assert.ok(!fs.existsSync(path.join(dir, 'store.lock.reclaim')));
      assert.ok(!fs.readdirSync(dir).some((f) => f.includes('.rm-')));
      fs.unlinkSync(lockFile);
      const st = await createFileStore(dir, formal);
      await st.close(); });
}
async function corruptStaleRace(tmp, formal) {
  const dir = path.join(tmp, 'test-corrupt-race-swap');
  fs.mkdirSync(dir, { recursive: true });
  const lockFile = path.join(dir, 'store.lock');
  fs.writeFileSync(lockFile, 'not-json');
  const old = new Date(Date.now() - 60000);
  fs.utimesSync(lockFile, old, old);
  await okAsync('corrupt stale race: swapped live lock not deleted',
    async () => {
      const restoreRename = swapBeforeRename(lockFile, 'other-corrupt');
      try {
        await assert.rejects(() => createFileStore(dir, formal),
          /store locked/);
      } finally { restoreRename(); }
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'other-corrupt');
      fs.unlinkSync(lockFile);
      const st = await createFileStore(dir, formal);
      await st.close(); });
}
(async () => {
  const tmp = fs.mkdtempSync(path.join(__dirname, 'dscj-test-'));
  const formal = path.join(tmp, 'formal-data');
  fs.mkdirSync(formal);
  try {
    await cleanupRace(tmp, formal);
    await releaseRace(tmp, formal);
    await reclaimRace(tmp, formal);
    await corruptStaleRace(tmp, formal);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('TOTAL PASS ' + pass + ' FAIL 0');
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
