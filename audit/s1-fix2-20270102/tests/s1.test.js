'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { compose } = require('../app/shell/compose');
const { createMemoryStore, verifyChain } = require('../app/data/memory-store');
const { createFileStore } = require('../app/data/file-store');
const { assertIsolatedDir } = require('../app/data/isolation');
const { DIRECT, MORE } = require('../app/shell/tiles');
const { INDUSTRY } = require('../app/shell/ft10');
const gate = require('../tools/size-gate');

let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('PASS', name); }
async function okAsync(name, fn) { await fn(); pass++; console.log('PASS', name); }

async function part1() {
  const app = compose(createMemoryStore());
  ok('login default tiles route', () => assert.strictEqual(app.initialRoute, 'tiles'));
  ok('tiles 11+11 no overlap', () => {
    assert.strictEqual(new Set([...DIRECT, ...MORE]).size, 22);
  });
  ok('ft10 nine industries config', () =>
    assert.strictEqual(Object.keys(INDUSTRY).length, 9));
  // FT10 数据源：orders+ledger 实时投影，押金不计、退款扣减
  await app.store.put('orders', 'o1',
    { industry: '中餐', status: 'paid', count: 128 });
  await app.store.put('orders', 'o2',
    { industry: '中餐', status: 'unpaid', pendingCount: 3 });
  await app.store.put('ledger', 'l1',
    { industry: '中餐', type: 'receipt', amount: 13000 });
  await app.store.put('ledger', 'l2',
    { industry: '中餐', type: 'refund', amount: 154 });
  await app.store.put('ledger', 'l3',
    { industry: '中餐', type: 'deposit', amount: 500 });
  await okAsync('ft10 from orders+ledger', async () => {
    const bar = await app.ft10Bar('中餐', { role: 'owner' }, {});
    assert.strictEqual(bar.amount, 12846);
    assert.strictEqual(bar.countText, '128单');
    assert.strictEqual(bar.pending, '待结账3桌');
    assert.strictEqual(bar.source, 'orders+ledger');
  });
  await okAsync('ft10 staff amount hidden', async () => {
    const bar = await app.ft10Bar('中餐', { role: 'staff' },
      { staffCanSeeRevenue: false });
    assert.strictEqual(bar.amount, null);
  });
  ok('permission hide modules', () => {
    const mods = [{ name: '营业' }, { name: '财务', permission: 'finance' }];
    assert.strictEqual(
      app.identity.visibleModules({ role: 'staff', permissions: [] }, mods).length, 1);
  });
  // 审批原子 + 幂等 + 并发 decide 只有一个成功
  const rec = await app.approvals.request(
    { action: 'refund', requester: 's1', idempotencyKey: 'k1' });
  const dup = await app.approvals.request(
    { action: 'refund', requester: 's1', idempotencyKey: 'k1' });
  ok('approval idempotent request', () => assert.strictEqual(dup.id, rec.id));
  ok('pending final button disabled', () =>
    assert.strictEqual(app.approvals.finalButtonState(rec).disabled, true));
  await assert.rejects(() => app.approvals.assertApproved(rec.id));
  pass++; console.log('PASS execute before approval blocked');
  await okAsync('concurrent decide one wins', async () => {
    const rs = await Promise.allSettled([
      app.approvals.decide(rec.id, 'm1', true),
      app.approvals.decide(rec.id, 'm2', false)]);
    assert.strictEqual(rs.filter((r) => r.status === 'fulfilled').length, 1);
    assert.strictEqual(rs.filter((r) => r.status === 'rejected').length, 1);
  });
  await okAsync('transaction rollback', async () => {
    await assert.rejects(() => app.store.transaction(async (tx) => {
      await tx.put('orders', 'rollback-me', { industry: '中餐' });
      await tx.appendAudit({ type: 'should.rollback' });
      throw new Error('boom');
    }));
    assert.strictEqual(await app.store.get('orders', 'rollback-me'), null);
    const types = (await app.audit.list()).map((e) => e.type);
    assert.ok(!types.includes('should.rollback'));
  });
  // 审计不可改：put/delete 审计表被拒、哈希链可验、篡改可检
  await okAsync('audit put/delete rejected', async () => {
    await assert.rejects(() => app.store.put('audit', 'x', {}));
    await assert.rejects(() => app.store.delete('audit', 'x'));
  });
  await okAsync('audit hash chain verify', async () => {
    const v = await app.audit.verify();
    assert.strictEqual(v.ok, true); assert.ok(v.count >= 2);
    const tampered = await app.audit.list();
    tampered[0].actor = 'hacker';
    assert.strictEqual(verifyChain(tampered).ok, false);
  });
  return app;
}
async function part2(app) {
  const tmp = fs.mkdtempSync(path.join(__dirname, 'dscj-test-'));
  const formal = path.join(tmp, 'formal-data');
  fs.mkdirSync(formal);
  const link = path.join(tmp, 'test-link');
  fs.symlinkSync(formal, link);
  ok('isolation fail-closed basic', () => {
    assert.throws(() => assertIsolatedDir('', formal));
    assert.throws(() => assertIsolatedDir(formal, formal));
    assert.throws(() => assertIsolatedDir('/home/user/production-data', formal));
  });
  ok('symlink to formal blocked', () => {
    assert.throws(() => assertIsolatedDir(link, formal));
    assert.throws(() => assertIsolatedDir(path.join(link, 'sub'), formal));
  });
  ok('isolated dir ok', () =>
    assert.ok(assertIsolatedDir(path.join(tmp, 'test-data'), formal)));
  // 存储备份证据：文件店原子写、manifest、篡改拒绝、恢复前备份、不带会员
  const dir = path.join(tmp, 'test-store');
  const fstore = await createFileStore(dir, formal);
  await fstore.put('members', 'm1', { name: 'x' });
  await fstore.put('orders', 'o9', { industry: '零售', status: 'paid' });
  await fstore.appendAudit({ type: 'test.entry', actor: 'owner' });
  const bk = await fstore.backupToFile('backup.json');
  ok('backup manifest no members', () => {
    const snap = JSON.parse(fs.readFileSync(bk.file, 'utf8'));
    assert.ok(!('members' in snap.tables));
    assert.ok(/^[0-9a-f]{64}$/.test(snap.manifest.sha256));
    assert.strictEqual(snap.manifest.auditCount, 1);
  });
  await okAsync('file store reopen persists', async () => {
    const again = await createFileStore(dir, formal);
    assert.ok(await again.get('orders', 'o9'));
    assert.strictEqual((await again.integrityCheck()).ok, true);
  });
  await okAsync('tampered backup restore rejected', async () => {
    const snap = JSON.parse(fs.readFileSync(bk.file, 'utf8'));
    snap.tables.orders[0][1].status = 'hacked';
    const bad = path.join(dir, 'bad.json');
    fs.writeFileSync(bad, JSON.stringify(snap));
    await assert.rejects(() => fstore.restoreFromFile(bad));
    assert.ok(fs.existsSync(path.join(dir, 'pre-restore-backup.json')));
    assert.strictEqual((await fstore.get('orders', 'o9')).status, 'paid');
  });
  await okAsync('good backup restore', async () => {
    await fstore.put('orders', 'o10', { industry: '零售' });
    const r = await fstore.restoreFromFile(bk.file);
    assert.strictEqual(r.restored, true);
    assert.strictEqual(await fstore.get('orders', 'o10'), null);
  });
  // AST 门禁自测（箭头/回调/getter/Vue/字符串误报）
  ok('ast gate selftest', () => assert.deepStrictEqual(gate.selfTest(), []));
  const cfg = await app.config.get();
  ok('config defaults staff hidden', () =>
    assert.strictEqual(cfg.staffCanSeeRevenue, false));
  await part3(tmp, formal);
  fs.rmSync(tmp, { recursive: true, force: true });
}
// 四类失败注入：持久失败回滚 / backup 穿越 / restore 失败回滚 / 隔离白名单
function failRenameOnce() {
  const orig = fs.renameSync; let armed = true;
  fs.renameSync = (a, b) => {
    if (armed && String(b).endsWith('store.json')) {
      armed = false; throw new Error('injected persist failure');
    }
    return orig(a, b);
  };
  return () => { fs.renameSync = orig; };
}
async function part3(tmp, formal) {
  const dir = path.join(tmp, 'test-store2');
  const st = await createFileStore(dir, formal);
  await st.put('orders', 'keep', { status: 'paid' });
  await st.put('members', 'm1', { name: 'x' });
  await okAsync('inject tx persist fail rolls back', async () => {
    const undo = failRenameOnce();
    try {
      await assert.rejects(() => st.transaction(async (tx) => {
        await tx.put('orders', 'tx-new', { status: 'paid' });
        await tx.appendAudit({ type: 'tx.should.rollback' });
      }), /injected persist failure/);
    } finally { undo(); }
    assert.strictEqual(await st.get('orders', 'tx-new'), null);
    assert.ok(await st.get('orders', 'keep'));
    assert.ok(await st.get('members', 'm1'));
    const types = (await st.list('audit')).map((e) => e.type);
    assert.ok(!types.includes('tx.should.rollback'));
    const again = await createFileStore(dir, formal);
    assert.strictEqual(await again.get('orders', 'tx-new'), null);
    assert.ok(!fs.readdirSync(dir).some((f) => f.includes('.tmp-')));
  });
  await okAsync('inject put persist fail rolls back', async () => {
    const undo = failRenameOnce();
    try {
      await assert.rejects(() => st.put('orders', 'p-new', {}),
        /injected persist failure/);
    } finally { undo(); }
    assert.strictEqual(await st.get('orders', 'p-new'), null);
  });
  await okAsync('backup path traversal blocked', async () => {
    for (const bad of ['../evil.json', 'sub/evil.json', '/tmp/evil.json',
      '..\\evil.json', 'evil.txt', '..']) {
      await assert.rejects(() => st.backupToFile(bad));
    }
    assert.ok(!fs.existsSync(path.join(tmp, 'evil.json')));
    const outside = path.join(tmp, 'outside.json');
    fs.copyFileSync((await st.backupToFile('ok.json')).file, outside);
    await assert.rejects(() => st.restoreFromFile(outside));
    const link = path.join(dir, 'link.json');
    fs.symlinkSync(outside, link);
    await assert.rejects(() => st.restoreFromFile(link));
    await assert.rejects(() => st.restoreFromFile(
      path.join(dir, '..', 'outside.json')));
  });
  await okAsync('inject restore persist fail rolls back', async () => {
    const bk = await st.backupToFile('snap.json');
    await st.put('orders', 'after', { status: 'paid' });
    const undo = failRenameOnce();
    try {
      await assert.rejects(() => st.restoreFromFile(bk.file),
        /injected persist failure/);
    } finally { undo(); }
    assert.ok(await st.get('orders', 'after'));
    assert.ok(await st.get('members', 'm1'));
    const again = await createFileStore(dir, formal);
    assert.ok(await again.get('orders', 'after'));
    const r = await st.restoreFromFile(bk.file);
    assert.strictEqual(r.restored, true);
    assert.strictEqual(await st.get('orders', 'after'), null);
  });
  isolationWhitelist(tmp, formal);
}
function isolationWhitelist(tmp, formal) {
  ok('isolation whitelist real path', () => {
    // tmp 本身是 dscj-test 隔离根，其子目录合法；坏名须在隔离根外测
    for (const bad of ['contest-data', 'latest-data', 'production-test-data',
      'mytest', 'data']) {
      assert.throws(() => assertIsolatedDir(
        path.join(os.homedir(), bad), formal));
    }
    assert.ok(assertIsolatedDir(path.join(tmp, 'test-data'), formal));
    assert.ok(assertIsolatedDir(path.join(tmp, 'sandbox-a'), formal));
    // 显式白名单：真实路径在根内才放行，段名不再兜底
    const root = path.join(tmp, 'allowed');
    assert.ok(assertIsolatedDir(path.join(root, 'data'), formal, [root]));
    assert.throws(() => assertIsolatedDir(
      path.join(tmp, 'test-data'), formal, [root]));
    const link = path.join(root, 'link');
    fs.mkdirSync(root, { recursive: true });
    fs.symlinkSync(formal, link);
    assert.throws(() => assertIsolatedDir(link, formal, [root]));
  });
}
(async () => { const app = await part1(); await part2(app);
  console.log(`TOTAL PASS ${pass} FAIL 0`); })().catch((e) => { console.error('FAIL', e); process.exit(1); });
