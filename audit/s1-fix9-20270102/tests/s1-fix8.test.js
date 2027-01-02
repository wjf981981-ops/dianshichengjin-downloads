'use strict';
// fix8 故障注入：trash unlink 失败不吞、link 恢复失败不吞。
// 两者都须抛错明示残留 trash 路径与人工恢复步骤，残留文件保留
// 供人工核对 token 后删除/rename 回锁路径，绝不假装已清理。
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createFileStore } = require('../app/data/file-store');
let pass = 0;
async function okAsync(name, fn) {
  await fn(); pass++; console.log('PASS', name);
}
function otherLock(token) {
  return JSON.stringify({ pid: process.pid, host: os.hostname(),
    token, createdAt: new Date().toISOString() });
}
function injectUnlinkTrashFailure() {
  const orig = fs.unlinkSync; let armed = true;
  fs.unlinkSync = (p) => {
    if (armed && String(p).includes('.rm-')) {
      armed = false;
      const e = new Error('injected trash unlink EIO'); e.code = 'EIO';
      throw e;
    }
    return orig(p);
  };
  return () => { fs.unlinkSync = orig; };
}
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
function injectLinkFailure() {
  const orig = fs.linkSync;
  fs.linkSync = () => {
    const e = new Error('injected link EIO'); e.code = 'EIO'; throw e;
  };
  return () => { fs.linkSync = orig; };
}
async function unlinkResidual(tmp, formal) {
  const dir = path.join(tmp, 'test-unlink-residual');
  await okAsync('trash unlink failure surfaces residual, manual delete recovers',
    async () => {
      const store = await createFileStore(dir, formal);
      await store.put('orders', 'o1', { id: 'o1' });
      const restore = injectUnlinkTrashFailure();
      let err;
      try { await store.close(); } catch (e) { err = e; }
      finally { restore(); }
      assert.ok(err, 'close must reject on trash unlink failure');
      assert.match(err.message, /trash unlink failed/);
      assert.match(err.message, /manual recovery/);
      assert.ok(err.residualTrash && fs.existsSync(err.residualTrash),
        'residual trash preserved: ' + err.residualTrash);
      // 人工流程：核对残留 token 后删除，再重开数据一致
      const owner = JSON.parse(fs.readFileSync(err.residualTrash, 'utf8'));
      assert.ok(owner.token);
      fs.unlinkSync(err.residualTrash);
      const reopened = await createFileStore(dir, formal);
      assert.strictEqual((await reopened.get('orders', 'o1')).id, 'o1');
      await reopened.close();
    });
}
async function linkRestoreResidual(tmp, formal) {
  const dir = path.join(tmp, 'test-link-residual');
  const lockFile = path.join(dir, 'store.lock');
  await okAsync('link restore failure surfaces residual, manual rename recovers',
    async () => {
      const store = await createFileStore(dir, formal);
      await store.put('orders', 'o1', { id: 'o1' });
      const restoreRename = swapBeforeRename(lockFile, 'other-link');
      const restoreLink = injectLinkFailure();
      let err;
      try { await store.close(); } catch (e) { err = e; }
      finally { restoreLink(); restoreRename(); }
      assert.ok(err, 'close must reject on link restore failure');
      assert.match(err.message, /restore via link failed/);
      assert.match(err.message, /manual recovery/);
      assert.ok(err.residualTrash && fs.existsSync(err.residualTrash));
      assert.ok(!fs.existsSync(lockFile), 'lock path empty pending manual');
      // 人工流程：核对残留 token=他人锁，原路径无活锁，rename 回
      const owner = JSON.parse(fs.readFileSync(err.residualTrash, 'utf8'));
      assert.strictEqual(owner.token, 'other-link');
      fs.renameSync(err.residualTrash, lockFile);
      // 他人活锁恢复后打开被拒，证明未误删/未假装清理
      await assert.rejects(() => createFileStore(dir, formal),
        /store locked/);
      fs.unlinkSync(lockFile); // 人工确认后清他人锁（测试收尾）
      const reopened = await createFileStore(dir, formal);
      assert.strictEqual((await reopened.get('orders', 'o1')).id, 'o1');
      await reopened.close();
    });
}
async function cleanupResidual(tmp, formal) {
  const dir = path.join(tmp, 'test-cleanup-residual');
  await okAsync('lock init cleanup residual attached not swallowed',
    async () => {
      const origClose = fs.closeSync; let armed = true;
      fs.closeSync = (fd) => {
        origClose(fd);
        if (armed) {
          armed = false;
          const e = new Error('injected lock close EIO'); e.code = 'EIO';
          throw e;
        }
      };
      const restoreUnlink = injectUnlinkTrashFailure();
      let err;
      try { await createFileStore(dir, formal); } catch (e) { err = e; }
      finally { restoreUnlink(); fs.closeSync = origClose; }
      assert.ok(err);
      assert.match(err.message, /lock cleanup residual/);
      assert.ok(err.cleanupError && err.cleanupError.residualTrash);
      assert.ok(fs.existsSync(err.cleanupError.residualTrash));
      fs.unlinkSync(err.cleanupError.residualTrash); // 人工删残留
      const store = await createFileStore(dir, formal); // 可立即重试
      await store.close();
    });
}
async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's1-fix8-test-'));
  const formal = path.join(tmp, 'formal-data');
  try {
    await unlinkResidual(tmp, formal);
    await linkRestoreResidual(tmp, formal);
    await cleanupResidual(tmp, formal);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log('TOTAL PASS ' + pass + ' FAIL 0');
}
main().catch((e) => { console.error(e); process.exit(1); });
