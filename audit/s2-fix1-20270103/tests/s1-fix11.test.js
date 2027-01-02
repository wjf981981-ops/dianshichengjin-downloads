'use strict';
// fix11 故障注入（F03）：releaseLock/releaseReclaim 释放中
// 非 ENOENT 失败（如 rename EIO/EACCES）必须明确抛出，保留原始
// 异常为 cause 并给出残留路径与人工恢复步骤，绝不静默吞掉让
// close() 表面完成却留残锁；已被替换为他人锁时不误删；
// ENOENT（已不在）不误报。残留恢复后须能立即重开。
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createFileStore } = require('../app/data/file-store');
let pass = 0;
async function okAsync(name, fn) {
  await fn(); pass++; console.log('PASS', name);
}
function errWith(code, msg) {
  const e = new Error(msg); e.code = code; return e;
}
// 仅对指定锁文件 rename 到 .rm- trash 的释放夺取注入失败。
function injectReleaseRename(target, code, msg, onRename) {
  const origRename = fs.renameSync;
  fs.renameSync = (from, to) => {
    if (String(from) === target && String(to).includes('.rm-')) {
      if (onRename) onRename(from, to);
      throw errWith(code, msg);
    }
    return origRename(from, to);
  };
  return () => { fs.renameSync = origRename; };
}
function noTrash(dir) {
  return fs.readdirSync(dir).filter((f) => f.includes('.rm-'));
}
async function mainReleaseEio(tmp, formal) {
  const dir = path.join(tmp, 'test-release-main-eio');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('releaseLock rename EIO surfaces, retry close recovers',
    async () => {
      const store = await createFileStore(dir, formal);
      await store.put('orders', 'o1', { id: 'o1' });
      const restore = injectReleaseRename(lockFile, 'EIO',
        'injected release rename EIO');
      let err;
      try { await store.close(); } catch (e) { err = e; }
      finally { restore(); }
      assert.ok(err, 'close must reject, not surface-complete');
      assert.strictEqual(err.residualTrash, lockFile);
      assert.match(err.message, /lock release failed \(EIO\)/);
      assert.match(err.message, /manual recovery/);
      assert.ok(err.manualRecovery.includes(lockFile));
      assert.ok(err.cause, 'original exception preserved');
      assert.strictEqual(err.cause.code, 'EIO');
      assert.match(err.cause.message, /injected release rename EIO/);
      // 残锁明示在锁路径，后续实例被拒而非假装已释放
      assert.ok(fs.existsSync(lockFile));
      assert.deepStrictEqual(noTrash(dir), []);
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.pid, process.pid);
      await assert.rejects(() => createFileStore(dir, formal),
        /store locked/);
      await store.close(); // 故障恢复后重试 close 真正释放
      assert.ok(!fs.existsSync(lockFile));
      const reopened = await createFileStore(dir, formal);
      assert.strictEqual((await reopened.get('orders', 'o1')).id, 'o1');
      await reopened.close();
    });
}
async function reclaimReleaseEacces(tmp, formal) {
  const dir = path.join(tmp, 'test-release-reclaim-eacces');
  fs.mkdirSync(dir, { recursive: true });
  const lockFile = path.join(dir, 'store.lock');
  const mutexFile = path.join(dir, 'store.lock.reclaim');
  fs.writeFileSync(lockFile, JSON.stringify({
    pid: 999999, host: os.hostname(), token: 'stale-main',
    createdAt: new Date().toISOString() }));
  await okAsync('releaseReclaim rename EACCES surfaces, manual recovers',
    async () => {
      const restore = injectReleaseRename(mutexFile, 'EACCES',
        'injected reclaim release rename EACCES');
      let err;
      try { await createFileStore(dir, formal); } catch (e) { err = e; }
      finally { restore(); }
      assert.ok(err, 'open must reject, not surface-complete');
      assert.strictEqual(err.residualTrash, mutexFile);
      assert.match(err.message, /lock release failed \(EACCES\)/);
      assert.match(err.message, /manual recovery/);
      assert.ok(err.cause);
      assert.strictEqual(err.cause.code, 'EACCES');
      assert.match(err.cause.message,
        /injected reclaim release rename EACCES/);
      assert.ok(fs.existsSync(mutexFile), 'mutex residual explicit');
      // 主锁已取得后互斥释放失败：主锁被清理注销，不泄漏注册，
      // 人工只删互斥残留后同进程可立即重开
      assert.ok(!fs.existsSync(lockFile));
      assert.deepStrictEqual(noTrash(dir), []);
      const owner = JSON.parse(fs.readFileSync(mutexFile, 'utf8'));
      assert.strictEqual(owner.pid, process.pid);
      fs.unlinkSync(mutexFile); // 人工核对 token/pid 后删残留
      const store = await createFileStore(dir, formal);
      await store.put('orders', 'o1', { id: 'o1' });
      await store.close();
      const reopened = await createFileStore(dir, formal);
      assert.strictEqual((await reopened.get('orders', 'o1')).id, 'o1');
      await reopened.close();
    });
}
async function swappedOtherReleaseEio(tmp, formal) {
  const dir = path.join(tmp, 'test-release-swapped-eio');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('release rename EIO keeps replaced other lock intact',
    async () => {
      const store = await createFileStore(dir, formal);
      await store.put('orders', 'o1', { id: 'o1' });
      // 释放瞬间路径已被替换为他人活锁，且 rename 又 EIO：
      // 必须明示失败且绝不删他人锁
      const restore = injectReleaseRename(lockFile, 'EIO',
        'injected release rename EIO', (from) => {
          fs.unlinkSync(from);
          fs.writeFileSync(from, JSON.stringify({
            pid: process.pid, host: os.hostname(),
            token: 'other-fix11',
            createdAt: new Date().toISOString() }));
        });
      let err;
      try { await store.close(); } catch (e) { err = e; }
      finally { restore(); }
      assert.ok(err);
      assert.strictEqual(err.residualTrash, lockFile);
      assert.strictEqual(err.cause.code, 'EIO');
      let owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'other-fix11'); // 他人锁完好
      assert.deepStrictEqual(noTrash(dir), []);
      await store.close(); // 重试：核对不符恢复他人锁，释放完成
      owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'other-fix11'); // 仍未误删
      await assert.rejects(() => createFileStore(dir, formal),
        /store locked/); // 他人活锁仍生效
      fs.unlinkSync(lockFile); // 人工确认后清锁（测试收尾）
      const reopened = await createFileStore(dir, formal);
      assert.strictEqual((await reopened.get('orders', 'o1')).id, 'o1');
      await reopened.close();
    });
}
async function releaseEnoent(tmp, formal) {
  const dir = path.join(tmp, 'test-release-enoent');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('release ENOENT (lock already gone) not spurious, reopen ok',
    async () => {
      const store = await createFileStore(dir, formal);
      await store.put('orders', 'o1', { id: 'o1' });
      // 释放时锁文件已被外部移除：rename ENOENT 视为已释放，
      // close 不误报残留
      const restore = injectReleaseRename(lockFile, 'ENOENT',
        'injected release rename ENOENT',
        (from) => { fs.unlinkSync(from); });
      try { await store.close(); } finally { restore(); }
      assert.ok(!fs.existsSync(lockFile));
      const reopened = await createFileStore(dir, formal);
      assert.strictEqual((await reopened.get('orders', 'o1')).id, 'o1');
      await reopened.close();
    });
}
async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's1-fix11-test-'));
  const formal = path.join(tmp, 'formal-data');
  try {
    await mainReleaseEio(tmp, formal);
    await reclaimReleaseEacces(tmp, formal);
    await swappedOtherReleaseEio(tmp, formal);
    await releaseEnoent(tmp, formal);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('TOTAL PASS ' + pass + ' FAIL 0');
}
main().catch((e) => { console.error(e); process.exit(1); });
