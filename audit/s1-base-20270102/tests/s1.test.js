'use strict';
const assert = require('assert');
const { compose } = require('../app/shell/compose');
const { createMemoryStore } = require('../app/data/memory-store');
const { assertIsolatedDir } = require('../app/data/isolation');
const { DIRECT, MORE } = require('../app/shell/tiles');
const { FT10 } = require('../app/shell/ft10');

(async () => {
  let pass = 0;
  const ok = (name, fn) => { fn(); pass++; console.log('PASS', name); };
  const app = compose(createMemoryStore());
  ok('login default tiles route', () => assert.strictEqual(app.initialRoute, 'tiles'));
  ok('tiles 11+11 no overlap', () => {
    assert.strictEqual(DIRECT.length, 11); assert.strictEqual(MORE.length, 11);
    assert.strictEqual(new Set([...DIRECT, ...MORE]).size, 22);
  });
  ok('ft10 nine industries', () => assert.strictEqual(Object.keys(FT10).length, 9));
  ok('ft10 zhongcan', () => {
    const bar = app.ft10Bar('中餐', { role: 'owner' }, {});
    assert.strictEqual(bar.amount, 12846); assert.strictEqual(bar.countText, '128单');
  });
  ok('staff amount hidden by default', () => {
    const bar = app.ft10Bar('零售', { role: 'staff' }, { staffCanSeeRevenue: false });
    assert.strictEqual(bar.amount, null); assert.strictEqual(bar.pending, '待自提4单');
  });
  ok('permission hide modules', () => {
    const mods = [{ name: '营业' }, { name: '财务', permission: 'finance' }];
    const vis = app.identity.visibleModules({ role: 'staff', permissions: [] }, mods);
    assert.strictEqual(vis.length, 1);
  });
  // 审批禁用态 + 先执行被阻断
  const rec = await app.approvals.request({ action: 'refund', requester: 'staff1' });
  ok('pending final button disabled', () =>
    assert.strictEqual(app.approvals.finalButtonState(rec).disabled, true));
  await assert.rejects(() => app.approvals.assertApproved(rec.id));
  pass++; console.log('PASS execute before approval blocked');
  await app.approvals.decide(rec.id, 'manager1', true);
  await app.approvals.assertApproved(rec.id);
  pass++; console.log('PASS approved executes');
  // 审计只追加
  const logs = await app.audit.list();
  ok('audit append-only entries', () => {
    assert.ok(logs.length >= 2);
    assert.strictEqual(typeof app.audit.delete, 'undefined');
    assert.strictEqual(typeof app.audit.update, 'undefined');
  });
  // 隔离 fail-closed
  assert.throws(() => assertIsolatedDir('', '/formal'));
  assert.throws(() => assertIsolatedDir('/formal/data', '/formal/data'));
  assert.throws(() => assertIsolatedDir('/home/user/production'));
  pass += 3; console.log('PASS isolation fail-closed x3');
  ok('isolated dir ok', () => assert.ok(assertIsolatedDir('/tmp/dscj-test/data')));
  // 备份不带会员
  await app.store.put('members', 'm1', { name: 'x' });
  await app.store.put('orders', 'o1', { total: 10 });
  const snap = await app.store.backup();
  ok('backup excludes members', () => {
    assert.ok(!('members' in snap.tables)); assert.ok('orders' in snap.tables);
  });
  // 配置默认
  const cfg = await app.config.get();
  ok('config defaults', () => assert.strictEqual(cfg.staffCanSeeRevenue, false));
  console.log(`TOTAL PASS ${pass} FAIL 0`);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
