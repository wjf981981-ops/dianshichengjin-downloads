'use strict';
// S2 第一增量：开台/点单/结账/现金记账/外部未接通/unknown查原单/
// 折扣与作废审批/退款关联原单/金额与 FT10 对平。
const assert = require('assert');
const { compose } = require('../app/shell/compose');
const { createMemoryStore } = require('../app/data/memory-store');
let pass = 0;
async function ok(name, fn) { await fn(); pass++; console.log('PASS', name); }
const owner = { id: 'boss', role: 'owner' };
const staff = { id: 's1', role: 'staff',
  permissions: ['business.operate', 'refund.execute'] };
const noPerm = { id: 's2', role: 'staff', permissions: [] };
async function approved(app, action, orderId, binding) {
  const rec = await app.approvals.request(
    { action, orderId, requester: 's1', ...(binding || {}) });
  await app.approvals.decide(rec.id, owner, true);
  return rec.id;
}
async function part1() {
  const app = compose(createMemoryStore());
  let order;
  await ok('open table + add items totals in cents', async () => {
    order = await app.orders.openTable(staff,
      { tableId: 'A1', industry: '中餐', idempotencyKey: 'open-1' });
    const dup = await app.orders.openTable(staff,
      { tableId: 'A1', industry: '中餐', idempotencyKey: 'open-1' });
    assert.strictEqual(dup.id, order.id);
    await app.orders.addItem(staff, order.id,
      { name: '锅包肉', priceCents: 4800, qty: 2 }, '中餐');
    const r = await app.orders.addItem(staff, order.id,
      { name: '米饭', priceCents: 300, qty: 2 }, '中餐');
    assert.strictEqual(r.totals.itemsCents, 10200);
    assert.strictEqual(r.totals.payableCents, 10200);
  });
  await ok('occupied table and industry mismatch rejected', async () => {
    await assert.rejects(() => app.orders.openTable(staff,
      { tableId: 'A1', industry: '中餐' }), /occupied/);
    await assert.rejects(() => app.orders.addItem(staff, order.id,
      { name: 'x', priceCents: 1 }, '棋牌'), /industry/);
  });
  await ok('no permission rejected', async () => {
    await assert.rejects(() => app.orders.openTable(noPerm,
      { tableId: 'A2', industry: '中餐' }),
    (e) => e.code === 'PERMISSION_DENIED');
  });
  await ok('float/negative money rejected', async () => {
    await assert.rejects(() => app.orders.addItem(staff, order.id,
      { name: 'x', priceCents: 1.5 }), /integer cents/);
    await assert.rejects(() => app.payments.payCash(staff, order.id, -1),
      /integer cents/);
  });
  await ok('discount requires approval, rejected approval blocked',
    async () => {
      await assert.rejects(
        () => app.orders.applyDiscount(staff, order.id, 200),
        (e) => e.code === 'APPROVAL_PENDING');
      const rec = await app.approvals.request(
        { action: 'discount', orderId: order.id, amountCents: 200,
        requester: 's1' });
      await app.approvals.decide(rec.id, owner, false);
      await assert.rejects(
        () => app.orders.applyDiscount(staff, order.id, 200, rec.id),
        (e) => e.code === 'APPROVAL_PENDING');
      const id = await approved(app, 'discount', order.id,
        { amountCents: 200 });
      const r = await app.orders.applyDiscount(staff, order.id, 200, id);
      assert.strictEqual(r.totals.payableCents, 10000);
    });
  return { app, order };
}
async function part1b(ctx) {
  const { app, order } = ctx;
  let payment;
  await ok('checkout + cash settle frees table, FT10 reconciles',
    async () => {
      await app.orders.requestCheckout(staff, order.id);
      await assert.rejects(
        () => app.orders.addItem(staff, order.id,
          { name: 'x', priceCents: 1 }), /not open/);
      await assert.rejects(
        () => app.payments.payCash(staff, order.id, 10001), /exceeds due/);
      payment = await app.payments.payCash(staff, order.id, 10000, 'pay-1');
      const dup = await app.payments.payCash(staff, order.id, 10000, 'pay-1');
      assert.strictEqual(dup.id, payment.id);
      assert.strictEqual((await app.orders.getOrder(order.id)).status, 'paid');
      const table = await app.store.get('tables', 'A1');
      assert.strictEqual(table.status, 'free');
      const bar = await app.ft10Bar('中餐', owner, {});
      assert.strictEqual(bar.amountCents, 10000);
      assert.strictEqual(bar.amount, 100);
      assert.strictEqual(bar.countText, '1单');
      assert.strictEqual(bar.pending, '待结账0桌');
    });
  await ok('refund needs approval + original, FT10 net reconciles',
    async () => {
      await assert.rejects(() => app.refunds.refund(staff,
        { paymentId: payment.id, amountCents: 1000 }),
      (e) => e.code === 'APPROVAL_PENDING');
      const anyApproval = await approved(app, 'refund', order.id,
        { paymentId: payment.id, amountCents: 1 });
      await assert.rejects(() => app.refunds.refund(staff,
        { paymentId: 'missing', amountCents: 1,
          approvalId: anyApproval }),
      /not found/);
      const id = await approved(app, 'refund', order.id,
        { paymentId: payment.id, amountCents: 10001 });
      await assert.rejects(() => app.refunds.refund(staff,
        { paymentId: payment.id, amountCents: 10001, approvalId: id }),
      /exceeds refundable/);
      const id2 = await approved(app, 'refund', order.id,
        { paymentId: payment.id, amountCents: 2500 });
      const rec = await app.refunds.refund(staff,
        { paymentId: payment.id, amountCents: 2500, approvalId: id2,
          idempotencyKey: 'ref-1' });
      const dup = await app.refunds.refund(staff,
        { paymentId: payment.id, amountCents: 2500, approvalId: id2,
          idempotencyKey: 'ref-1' });
      assert.strictEqual(dup.id, rec.id);
      const bar = await app.ft10Bar('中餐', owner, {});
      assert.strictEqual(bar.amountCents, 7500);
      const totals = await app.orders.totals(order.id);
      assert.strictEqual(totals.netCents, 7500);
      assert.strictEqual((await app.audit.verify()).ok, true);
    });
  return { app, order, payment };
}
async function part2(ctx) {
  const { app, order } = ctx;
  await ok('void requires approval and frees table', async () => {
    const o2 = await app.orders.openTable(staff,
      { tableId: 'A3', industry: '中餐' });
    await assert.rejects(() => app.orders.voidOrder(staff, o2.id),
      (e) => e.code === 'APPROVAL_PENDING');
    const id = await approved(app, 'void', o2.id);
    assert.strictEqual(
      (await app.orders.voidOrder(staff, o2.id, id)).status, 'voided');
    assert.strictEqual((await app.store.get('tables', 'A3')).status, 'free');
  });
  await ok('external channel not connected never fakes paid', async () => {
    const o3 = await app.orders.openTable(staff,
      { tableId: 'A4', industry: '中餐' });
    await app.orders.addItem(staff, o3.id, { name: '面', priceCents: 1500 });
    await assert.rejects(
      () => app.payments.payExternal(staff, o3.id, 1500, 'ext-1'),
      (e) => e.code === 'NOT_CONNECTED');
    const pays = await app.store.list('payments');
    const p = pays.find((x) => x.idempotencyKey === 'ext-1');
    assert.strictEqual(p.status, 'failed');
    assert.strictEqual((await app.orders.getOrder(o3.id)).status, 'open');
    const bar = await app.ft10Bar('中餐', owner, {});
    assert.strictEqual(bar.amountCents, 7500);
  });
  await ok('unknown payment: no re-charge, query original settles once',
    async () => {
      let charges = 0;
      const port = {
        async charge() { charges++; return { status: 'unknown' }; },
        async query() { return { status: 'paid' }; },
      };
      const app2 = compose(createMemoryStore(), { paymentChannel: port });
      const o = await app2.orders.openTable(owner,
        { tableId: 'B1', industry: '火锅' });
      await app2.orders.addItem(owner, o.id,
        { name: '锅底', priceCents: 6800 });
      const p = await app2.payments.payExternal(owner, o.id, 6800, 'u-1');
      assert.strictEqual(p.status, 'unknown');
      await assert.rejects(
        () => app2.payments.payExternal(owner, o.id, 6800, 'u-2'),
        /query original/);
      const settled = await app2.payments.queryOriginal(owner, p.id);
      assert.strictEqual(settled.status, 'paid');
      const again = await app2.payments.queryOriginal(owner, p.id);
      assert.strictEqual(again.status, 'paid');
      assert.strictEqual(charges, 1);
      const bar = await app2.ft10Bar('火锅', owner, {});
      assert.strictEqual(bar.amountCents, 6800);
      assert.strictEqual(bar.countText, '1桌');
    });
}
async function main() { await part2(await part1b(await part1()));
  console.log('S2 PASS', pass);
}
main().catch((e) => { console.error(e); process.exit(1); });
