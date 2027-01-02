'use strict';
// fix10 故障注入（F02）：cleanupOwnLockFile 清理中非 ENOENT
// 失败（如 rename EIO/EACCES）必须明确抛出，保留原始异常为
// cause 并给出残留锁路径与人工恢复步骤，绝不静默吞掉留残锁；
// 不得误删已被替换的他人锁；ENOENT（文件已不在）不误报。
// 人工核对残留后删除，须能立即重开。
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
// 锁初始化 fsync 失败触发 cleanup；cleanup 的 rename（夺取到
// .rm- trash）注入指定失败。返回恢复函数。
function injectCleanupRename(code, msg, onRename) {
  const origFsync = fs.fsyncSync;
  const origRename = fs.renameSync;
  fs.fsyncSync = () => { throw errWith('EIO', 'injected lock fsync EIO'); };
  fs.renameSync = (from, to) => {
    if (String(to).includes('.rm-')) {
      if (onRename) onRename(from, to);
      throw errWith(code, msg);
    }
    return origRename(from, to);
  };
  return () => { fs.fsyncSync = origFsync; fs.renameSync = origRename; };
}
function noTrash(dir) {
  return fs.readdirSync(dir).filter((f) => f.includes('.rm-'));
}
async function mainRenameEio(tmp, formal) {
  const dir = path.join(tmp, 'test-cleanup-rename-eio');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('cleanup rename EIO surfaces residual+cause, manual recovers',
    async () => {
      const restore = injectCleanupRename('EIO',
        'injected cleanup rename EIO');
      let err;
      try { await createFileStore(dir, formal); } catch (e) { err = e; }
      finally { restore(); }
      assert.ok(err);
      assert.match(err.message, /injected lock fsync EIO/);
      assert.match(err.message, /lock cleanup residual/);
      assert.ok(err.cleanupError, 'cleanup failure not swallowed');
      assert.strictEqual(err.cleanupError.residualTrash, lockFile);
      assert.match(err.cleanupError.message, /lock cleanup failed \(EIO\)/);
      assert.match(err.cleanupError.message, /manual recovery/);
      // 原始异常保留为 cause，不丢失
      assert.ok(err.cleanupError.cause);
      assert.strictEqual(err.cleanupError.cause.code, 'EIO');
      assert.match(err.cleanupError.cause.message,
        /injected cleanup rename EIO/);
      // 残锁明示在锁路径：人工核对 token/pid 非活锁后删除
      assert.ok(fs.existsSync(lockFile));
      assert.deepStrictEqual(noTrash(dir), []);
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.pid, process.pid);
      assert.ok(owner.token);
      fs.unlinkSync(lockFile);
      const store = await createFileStore(dir, formal); // 立即重开
      await store.put('orders', 'o1', { id: 'o1' });
      await store.close();
      const reopened = await createFileStore(dir, formal);
      assert.strictEqual((await reopened.get('orders', 'o1')).id, 'o1');
      await reopened.close();
    });
}
async function reclaimRenameEacces(tmp, formal) {
  const dir = path.join(tmp, 'test-cleanup-reclaim-eacces');
  fs.mkdirSync(dir, { recursive: true });
  const lockFile = path.join(dir, 'store.lock');
  const mutexFile = path.join(dir, 'store.lock.reclaim');
  fs.writeFileSync(lockFile, JSON.stringify({
    pid: 999999, host: os.hostname(), token: 'stale-main',
    createdAt: new Date().toISOString() }));
  await okAsync('reclaim cleanup rename EACCES surfaces, stale lock intact',
    async () => {
      const restore = injectCleanupRename('EACCES',
        'injected cleanup rename EACCES');
      let err;
      try { await createFileStore(dir, formal); } catch (e) { err = e; }
      finally { restore(); }
      assert.ok(err && err.cleanupError);
      assert.strictEqual(err.cleanupError.residualTrash, mutexFile);
      assert.strictEqual(err.cleanupError.cause.code, 'EACCES');
      assert.match(err.cleanupError.message, /manual recovery/);
      assert.ok(fs.existsSync(mutexFile), 'mutex residual explicit');
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'stale-main'); // 陈旧主锁未动
      fs.unlinkSync(mutexFile); // 人工只删互斥残留
      const store = await createFileStore(dir, formal); // 重试回收
      await store.close();
    });
}
async function swappedOtherRenameEio(tmp, formal) {
  const dir = path.join(tmp, 'test-cleanup-swapped-eio');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('cleanup rename EIO keeps replaced other lock intact',
    async () => {
      // fstat 失败瞬间路径已被替换为他人活锁，且 cleanup 的
      // rename 又 EIO：必须明示失败且绝不删他人锁
      const origFstat = fs.fstatSync;
      const origRename = fs.renameSync;
      fs.fstatSync = () => {
        fs.unlinkSync(lockFile);
        fs.writeFileSync(lockFile, JSON.stringify({
          pid: process.pid, host: os.hostname(), token: 'other-fix10',
          createdAt: new Date().toISOString() }));
        throw errWith('EIO', 'injected fstat EIO');
      };
      fs.renameSync = (from, to) => {
        if (String(to).includes('.rm-')) {
          throw errWith('EIO', 'injected cleanup rename EIO');
        }
        return origRename(from, to);
      };
      let err;
      try { await createFileStore(dir, formal); } catch (e) { err = e; }
      finally { fs.fstatSync = origFstat; fs.renameSync = origRename; }
      assert.ok(err && err.cleanupError);
      assert.strictEqual(err.cleanupError.cause.code, 'EIO');
      assert.strictEqual(err.cleanupError.residualTrash, lockFile);
      const owner = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
      assert.strictEqual(owner.token, 'other-fix10'); // 他人锁完好
      assert.deepStrictEqual(noTrash(dir), []);
      await assert.rejects(() => createFileStore(dir, formal),
        /store locked/); // 他人活锁仍生效，未被误删
      fs.unlinkSync(lockFile); // 人工确认后清锁（测试收尾）
      const store = await createFileStore(dir, formal);
      await store.close();
    });
}
async function cleanupEnoent(tmp, formal) {
  const dir = path.join(tmp, 'test-cleanup-enoent');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('cleanup ENOENT (lock already gone) not spurious, reopen ok',
    async () => {
      // cleanup 时锁文件已被外部移除：rename ENOENT 视为已清理，
      // 只抛原初始化错误，不附 cleanupError 误报残留
      const restore = injectCleanupRename('ENOENT',
        'injected cleanup rename ENOENT',
        (from) => { fs.unlinkSync(from); });
      let err;
      try { await createFileStore(dir, formal); } catch (e) { err = e; }
      finally { restore(); }
      assert.ok(err);
      assert.match(err.message, /injected lock fsync EIO/);
      assert.strictEqual(err.cleanupError, undefined);
      assert.ok(!fs.existsSync(lockFile));
      const store = await createFileStore(dir, formal); // 立即重开
      await store.close();
    });
}
async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's1-fix10-test-'));
  const formal = path.join(tmp, 'formal-data');
  try {
    await mainRenameEio(tmp, formal);
    await reclaimRenameEacces(tmp, formal);
    await swappedOtherRenameEio(tmp, formal);
    await cleanupEnoent(tmp, formal);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('TOTAL PASS ' + pass + ' FAIL 0');
}
main().catch((e) => { console.error(e); process.exit(1); });
