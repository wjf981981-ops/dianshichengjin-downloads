'use strict';
// S2-fix1 资金域 P0 用例 F-P0-01~22：审批伪造/授权/绑定/一次性、
// pending-unknown 互斥与崩溃恢复、幂等参数冲突、金额溢出、
// 事务持久化失败一致性、现金并发、外部退款未确认如实标注。
const assert = require('assert');
const { compose } = require('../app/shell/compose');
const { createMemoryStore } = require('../app/data/memory-store');
let pass = 0;
async function ok(name, fn) { await fn(); pass++; console.log('PASS', name); }
const owner = { id: 'boss', role: 'owner' };
const manager = { id: 'mgr', role: 'manager',
  permissions: ['approval.decide'] };
const staff = { id: 's1', role: 'staff',
  permissions: ['business.operate', 'refund.execute'] };
async function makeOrder(app, tableId, cents) {
  const o = await app.orders.openTable(staff,
    { tableId, industry: '中餐' });
  await app.orders.addItem(staff, o.id,
    { name: '菜', priceCents: cents, qty: 1 });
  return o;
}
async function approved(app, binding) {
  const rec = await app.approvals.request(
    { requester: 's1', ...binding });
  await app.approvals.decide(rec.id, manager, true);
  return rec.id;
}
async function ledgerOf(app, type) {
  return (await app.store.list('ledger')).filter((e) => e.type === type);
}
async function partA() {
  const app = compose(createMemoryStore());
  const order = await makeOrder(app, 'A1', 10000);
  await ok('F-P0-01 approval forge fields discarded', async () => {
    const rec = await app.approvals.request({ action: 'discount',
      orderId: order.id, amountCents: 500, requester: 's1',
      status: 'approved', approver: 'boss', decidedAt: 1,
      consumedAt: null, evil: true });
    assert.strictEqual(rec.status, 'pending');
    assert.strictEqual(rec.approver, null);
    assert.strictEqual(rec.evil, undefined);
    await assert.rejects(
      () => app.orders.applyDiscount(staff, order.id, 500, rec.id),
      (e) => e.code === 'APPROVAL_PENDING');
  });
  await ok('F-P0-02 decide requires approver identity+permission',
    async () => {
      const rec = await app.approvals.request({ action: 'discount',
        orderId: order.id, amountCents: 100, requester: 's1' });
      await assert.rejects(
        () => app.approvals.decide(rec.id, 'boss', true),
        (e) => e.code === 'PERMISSION_DENIED');
      await assert.rejects(() => app.approvals.decide(rec.id,
        { id: 's9', role: 'staff', permissions: [] }, true),
      (e) => e.code === 'PERMISSION_DENIED');
      const done = await app.approvals.decide(rec.id, manager, true);
      assert.strictEqual(done.approver, 'mgr');
    });
  await ok('F-P0-03 requester cannot approve own request', async () => {
    const rec = await app.approvals.request({ action: 'discount',
      orderId: order.id, amountCents: 100, requester: 'mgr' });
    await assert.rejects(
      () => app.approvals.decide(rec.id, manager, true),
      (e) => e.code === 'PERMISSION_DENIED');
  });
  await ok('F-P0-04 small discount approval cannot cover large',
    async () => {
      const id = await approved(app, { action: 'discount',
        orderId: order.id, amountCents: 100 });
      await assert.rejects(
        () => app.orders.applyDiscount(staff, order.id, 9000, id),
        (e) => e.code === 'APPROVAL_PENDING');
      const r = await app.orders.applyDiscount(staff, order.id, 100, id);
      assert.strictEqual(r.totals.discountCents, 100);
    });
  await ok('F-P0-05 approval cross-order rejected', async () => {
    const other = await makeOrder(app, 'A2', 5000);
    const id = await approved(app, { action: 'discount',
      orderId: order.id, amountCents: 100 });
    await assert.rejects(
      () => app.orders.applyDiscount(staff, other.id, 100, id),
      (e) => e.code === 'APPROVAL_PENDING');
  });
  return app;
}
async function partB(app) {
  const order = await makeOrder(app, 'B1', 10000);
  const pay1 = await app.payments.payCash(staff, order.id, 6000, 'b-pay1');
  const pay2 = await app.payments.payCash(staff, order.id, 4000, 'b-pay2');
  await ok('F-P0-06 refund approval cross-payment rejected', async () => {
    const id = await approved(app, { action: 'refund',
      orderId: order.id, paymentId: pay1.id, amountCents: 1000 });
    await assert.rejects(() => app.refunds.refund(staff,
      { paymentId: pay2.id, amountCents: 1000, approvalId: id }),
    (e) => e.code === 'APPROVAL_PENDING');
  });
  await ok('F-P0-07 small refund approval cannot cover large',
    async () => {
      const id = await approved(app, { action: 'refund',
        orderId: order.id, paymentId: pay1.id, amountCents: 100 });
      await assert.rejects(() => app.refunds.refund(staff,
        { paymentId: pay1.id, amountCents: 5000, approvalId: id }),
      (e) => e.code === 'APPROVAL_PENDING');
    });
  await ok('F-P0-08 same approval repeat use rejected', async () => {
    const o = await makeOrder(app, 'B2', 8000);
    const id = await approved(app, { action: 'discount',
      orderId: o.id, amountCents: 300 });
    await app.orders.applyDiscount(staff, o.id, 300, id);
    await assert.rejects(
      () => app.orders.applyDiscount(staff, o.id, 300, id),
      (e) => e.code === 'APPROVAL_PENDING');
    assert.strictEqual((await app.orders.totals(o.id)).discountCents, 300);
  });
  await ok('F-P0-09 same approval concurrent use only once', async () => {
    const id = await approved(app, { action: 'refund',
      orderId: order.id, paymentId: pay1.id, amountCents: 1000 });
    const rs = await Promise.allSettled([1, 2].map((n) =>
      app.refunds.refund(staff, { paymentId: pay1.id,
        amountCents: 1000, approvalId: id,
        idempotencyKey: 'b-ref-' + n })));
    assert.strictEqual(rs.filter((r) => r.status === 'fulfilled').length, 1);
    assert.strictEqual(rs.filter((r) => r.status === 'rejected').length, 1);
    assert.strictEqual((await ledgerOf(app, 'refund')).length, 1);
  });
  return { order, pay1, pay2 };
}
async function partC() {
  let charges = 0;
  const port = {
    async charge() { charges++;
      await new Promise((r) => setTimeout(r, 20));
      return { status: 'paid' }; },
    async query() { return { status: 'unknown' }; },
  };
  const app = compose(createMemoryStore(), { paymentChannel: port });
  const order = await makeOrder(app, 'C1', 10000);
  await ok('F-P0-10 concurrent external diff keys one charge', async () => {
    const rs = await Promise.allSettled([
      app.payments.payExternal(staff, order.id, 10000, 'c-1'),
      app.payments.payExternal(staff, order.id, 10000, 'c-2')]);
    assert.strictEqual(charges, 1);
    assert.strictEqual(rs.filter((r) => r.status === 'fulfilled').length, 1);
    assert.strictEqual(rs.filter((r) => r.status === 'rejected').length, 1);
    assert.strictEqual((await ledgerOf(app, 'receipt')).length, 1);
  });
  await ok('F-P0-11 pending blocks re-charge, query original only',
    async () => {
      const o = await makeOrder(app, 'C2', 5000);
      await app.store.put('payments', 'pay-pending-1',
        { id: 'pay-pending-1', orderId: o.id, method: 'external',
          amountCents: 5000, refundedCents: 0, status: 'pending',
          idempotencyKey: 'c-pending', createdAt: Date.now() });
      await assert.rejects(
        () => app.payments.payExternal(staff, o.id, 5000, 'c-new'),
        /pending payment must query original/);
      assert.strictEqual(charges, 1);
    });
  await ok('F-P0-12 unknown blocks re-charge', async () => {
    const o = await makeOrder(app, 'C3', 5000);
    await app.store.put('payments', 'pay-unknown-1',
      { id: 'pay-unknown-1', orderId: o.id, method: 'external',
        amountCents: 5000, refundedCents: 0, status: 'unknown',
        idempotencyKey: 'c-unknown', createdAt: Date.now() });
    await assert.rejects(
      () => app.payments.payExternal(staff, o.id, 5000, 'c-new2'),
      /unknown payment must query original/);
    assert.strictEqual(charges, 1);
  });
  return app;
}
async function partD() {
  const store = createMemoryStore();
  const port = {
    async charge() { throw new Error('must not charge on recover'); },
    async query() { return { status: 'paid' }; },
  };
  const app1 = compose(store, { paymentChannel: port });
  const order = await makeOrder(app1, 'D1', 7000);
  // 模拟崩溃：pending 已落盘、通道结果未回，进程重启后恢复
  await store.put('payments', 'pay-crash-1',
    { id: 'pay-crash-1', orderId: order.id, method: 'external',
      amountCents: 7000, refundedCents: 0, status: 'pending',
      idempotencyKey: 'd-crash', createdAt: Date.now() });
  const app2 = compose(store, { paymentChannel: port });
  await ok('F-P0-13 pending crash restart recover settles once',
    async () => {
      const r1 = await app2.payments.recoverUnresolved(owner);
      assert.deepStrictEqual(r1,
        [{ paymentId: 'pay-crash-1', status: 'paid' }]);
      const r2 = await app2.payments.recoverUnresolved(owner);
      assert.deepStrictEqual(r2, []);
      const again = await app2.payments.queryOriginal(owner, 'pay-crash-1');
      assert.strictEqual(again.status, 'paid');
      assert.strictEqual((await ledgerOf(app2, 'receipt')).length, 1);
      assert.strictEqual((await app2.orders.getOrder(order.id)).status,
        'paid');
    });
  await ok('F-P0-14 recover still unknown keeps blocking', async () => {
    const store2 = createMemoryStore();
    const port2 = { async charge() { return { status: 'paid' }; },
      async query() { return { status: 'unknown' }; } };
    const a = compose(store2, { paymentChannel: port2 });
    const o = await makeOrder(a, 'D2', 3000);
    await store2.put('payments', 'pay-crash-2',
      { id: 'pay-crash-2', orderId: o.id, method: 'external',
        amountCents: 3000, refundedCents: 0, status: 'pending',
        idempotencyKey: 'd-crash2', createdAt: Date.now() });
    const r = await a.payments.recoverUnresolved(owner);
    assert.deepStrictEqual(r, [{ paymentId: 'pay-crash-2',
      status: 'unknown' }]);
    await assert.rejects(
      () => a.payments.payExternal(staff, o.id, 3000, 'd-new'),
      /unknown payment must query original/);
    assert.strictEqual((await ledgerOf(a, 'receipt')).length, 0);
  });
}
async function partE(app, ctx) {
  await ok('F-P0-15 payment idempotency cross-order conflict', async () => {
    const other = await makeOrder(app, 'E1', 2000);
    await assert.rejects(
      () => app.payments.payCash(staff, other.id, 6000, 'b-pay1'),
      /idempotency key conflict/);
  });
  await ok('F-P0-16 payment idempotency amount conflict', async () => {
    await assert.rejects(
      () => app.payments.payCash(staff, ctx.order.id, 1, 'b-pay1'),
      /idempotency key conflict/);
    const dup = await app.payments.payCash(staff, ctx.order.id, 6000,
      'b-pay1');
    assert.strictEqual(dup.id, ctx.pay1.id);
  });
  await ok('F-P0-17 refund idempotency cross-payment conflict',
    async () => {
      await assert.rejects(() => app.refunds.refund(staff,
        { paymentId: ctx.pay2.id, amountCents: 1000,
          idempotencyKey: 'b-ref-1' }),
      /idempotency key conflict/);
      await assert.rejects(() => app.refunds.refund(staff,
        { paymentId: ctx.pay1.id, amountCents: 999,
          idempotencyKey: 'b-ref-1' }),
      /idempotency key conflict/);
    });
  await ok('F-P0-18 multiply overflow rejected, no ledger', async () => {
    const o = await app.orders.openTable(staff,
      { tableId: 'E2', industry: '中餐' });
    await assert.rejects(() => app.orders.addItem(staff, o.id,
      { name: 'x', priceCents: Number.MAX_SAFE_INTEGER, qty: 2 }),
    /overflow/);
    assert.strictEqual((await app.orders.getOrder(o.id)).items.length, 0);
  });
  await ok('F-P0-19 cumulative overflow rejected', async () => {
    const o = await app.orders.openTable(staff,
      { tableId: 'E3', industry: '中餐' });
    const half = 4503599627370496; // 2^52，两件累计 2^53 超安全整数
    await app.orders.addItem(staff, o.id,
      { name: 'x', priceCents: half, qty: 1 });
    await assert.rejects(() => app.orders.addItem(staff, o.id,
      { name: 'y', priceCents: half, qty: 1 }), /overflow/);
    assert.strictEqual((await app.orders.getOrder(o.id)).items.length, 1);
    assert.throws(() => app.ft10FromRecords('中餐', [], [
      { industry: '中餐', type: 'receipt',
        amountCents: Number.MAX_SAFE_INTEGER },
      { industry: '中餐', type: 'receipt', amountCents: 1 }],
      owner, {}), /overflow/);
  });
}
async function partF() {
  await ok('F-P0-20 tx persist failure keeps all consistent', async () => {
    const inner = createMemoryStore();
    let failPersist = false;
    const store = { ...inner,
      transaction: (fn) => inner.transaction(async (tx) => {
        const r = await fn(tx);
        if (failPersist) throw new Error('simulated persist failure');
        return r;
      }) };
    const app = compose(store);
    const order = await makeOrder(app, 'F1', 10000);
    const id = await approved(app, { action: 'discount',
      orderId: order.id, amountCents: 500 });
    failPersist = true;
    await assert.rejects(
      () => app.orders.applyDiscount(staff, order.id, 500, id),
      /persist failure/);
    await assert.rejects(
      () => app.payments.payCash(staff, order.id, 9500, 'f-pay'),
      /persist failure/);
    failPersist = false;
    const o = await app.orders.getOrder(order.id);
    assert.strictEqual(o.discountCents, 0);
    assert.strictEqual(o.paidCents, 0);
    const appr = await app.store.get('approvals', id);
    assert.strictEqual(appr.consumedAt, null);
    assert.strictEqual((await ledgerOf(app, 'receipt')).length, 0);
    await app.orders.applyDiscount(staff, order.id, 500, id);
    await app.payments.payCash(staff, order.id, 9500, 'f-pay');
    assert.strictEqual((await ledgerOf(app, 'receipt')).length, 1);
  });
  await ok('F-P0-21 cash concurrent partial never exceeds due', async () => {
    const app = compose(createMemoryStore());
    const order = await makeOrder(app, 'F2', 10000);
    const rs = await Promise.allSettled([
      app.payments.payCash(staff, order.id, 6000, 'f-c1'),
      app.payments.payCash(staff, order.id, 6000, 'f-c2')]);
    assert.strictEqual(rs.filter((r) => r.status === 'fulfilled').length, 1);
    assert.strictEqual(rs.filter((r) => r.status === 'rejected').length, 1);
    const o = await app.orders.getOrder(order.id);
    assert.strictEqual(o.paidCents, 6000);
    const same = await Promise.all([
      app.payments.payCash(staff, order.id, 4000, 'f-c3'),
      app.payments.payCash(staff, order.id, 4000, 'f-c3')]);
    assert.strictEqual(same[0].id, same[1].id);
    assert.strictEqual((await ledgerOf(app, 'receipt')).length, 2);
    assert.strictEqual((await app.orders.totals(order.id)).dueCents, 0);
  });
  await ok('F-P0-22 external refund not channel-confirmed', async () => {
    const port = { async charge() { return { status: 'paid' }; },
      async query() { return { status: 'paid' }; } };
    const app = compose(createMemoryStore(), { paymentChannel: port });
    const order = await makeOrder(app, 'F3', 5000);
    const pay = await app.payments.payExternal(staff, order.id, 5000,
      'f-ext');
    const id = await approved(app, { action: 'refund',
      orderId: order.id, paymentId: pay.id, amountCents: 2000 });
    const rec = await app.refunds.refund(staff,
      { paymentId: pay.id, amountCents: 2000, approvalId: id,
        idempotencyKey: 'f-ref' });
    assert.strictEqual(rec.status, 'local-recorded');
    assert.strictEqual(rec.channelConfirmed, false);
    assert.strictEqual(rec.method, 'external');
  });
}
async function main() {
  const app = await partA();
  const ctx = await partB(app);
  await partC();
  await partD();
  await partE(app, ctx);
  await partF();
  console.log('S2-FIX1 PASS', pass);
}
main().catch((e) => { console.error(e); process.exit(1); });
