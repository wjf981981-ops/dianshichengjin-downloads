'use strict';
// domain/payments 唯一 owner：支付状态机 pending->paid/failed/unknown。
// 现金为本地记账（不宣称真支付通道）；外部通道走注入端口，
// 未接通返回 NOT_CONNECTED、绝不伪造成功。unknown 必须先查
// 原交易（queryOriginal）才许定论，禁止重复发起扣款。
const { AppError, codes } = require('../core/errors');
const { positiveCents, orderTotals } = require('./money');
const S = require('./shared');
const notConnectedPort = {
  async charge() {
    throw new AppError(codes.NOT_CONNECTED, 'payment channel not connected');
  },
  async query() {
    throw new AppError(codes.NOT_CONNECTED, 'payment channel not connected');
  },
};
function settle(ctx, tx, payment, order, actorId) {
  payment.status = 'paid';
  payment.paidAt = Date.now();
  tx.put('payments', payment.id, payment);
  order.paidCents = (order.paidCents || 0) + payment.amountCents;
  if (orderTotals(order).dueCents <= 0) {
    order.status = 'paid';
    ctx.orders._freeTable(tx, order);
  }
  tx.put('orders', order.id, order);
  tx.put('ledger', S.newId('led'), { industry: order.industry,
    type: 'receipt', amount: payment.amountCents / 100,
    amountCents: payment.amountCents, orderId: order.id,
    paymentId: payment.id, at: Date.now() });
  S.audit(tx, 'payment.paid', actorId, { orderId: order.id,
    paymentId: payment.id, amountCents: payment.amountCents,
    method: payment.method });
  return payment;
}
function payableOrder(tx, orderId) {
  const order = S.mustGet(tx, 'orders', orderId, 'order');
  if (!['open', 'unpaid'].includes(order.status)) {
    throw new AppError(codes.VALIDATION, 'order not payable: ' + order.status);
  }
  if (orderTotals(order).dueCents <= 0) {
    throw new AppError(codes.VALIDATION, 'nothing due');
  }
  return order;
}
function newPayment(order, method, amountCents, idempotencyKey) {
  return { id: S.newId('pay'), orderId: order.id, method, amountCents,
    refundedCents: 0, status: 'pending',
    idempotencyKey: idempotencyKey || null, createdAt: Date.now() };
}
function checkAmount(order, amountCents) {
  positiveCents(amountCents, 'amountCents');
  if (amountCents > orderTotals(order).dueCents) {
    throw new AppError(codes.VALIDATION, 'amount exceeds due');
  }
}
async function payCash(ctx, user, orderId, amountCents, idempotencyKey) {
  const actorId = S.actor(user, 'business.operate');
  return ctx.store.transaction(async (tx) => {
    const dup = S.findByIdempotency(tx, 'payments', idempotencyKey);
    if (dup) return dup;
    const order = payableOrder(tx, orderId);
    checkAmount(order, amountCents);
    return settle(ctx, tx,
      newPayment(order, 'cash', amountCents, idempotencyKey), order, actorId);
  });
}
async function markStatus(ctx, paymentId, status, actorId, reason) {
  return ctx.store.transaction(async (tx) => {
    const p = S.mustGet(tx, 'payments', paymentId, 'payment');
    p.status = status;
    p.failReason = reason;
    tx.put('payments', p.id, p);
    S.audit(tx, 'payment.' + status, actorId,
      { orderId: p.orderId, paymentId: p.id, reason });
    return p;
  });
}
async function settleById(ctx, paymentId, actorId) {
  return ctx.store.transaction(async (tx) => {
    const p = S.mustGet(tx, 'payments', paymentId, 'payment');
    if (p.status === 'paid') return p;
    const order = S.mustGet(tx, 'orders', p.orderId, 'order');
    return settle(ctx, tx, p, order, actorId);
  });
}
async function resolveExternal(ctx, payment, actorId) {
  let result;
  try {
    result = await ctx.channel.charge({ paymentId: payment.id,
      orderId: payment.orderId, amountCents: payment.amountCents });
  } catch (e) {
    await markStatus(ctx, payment.id,
      e.code === codes.NOT_CONNECTED ? 'failed' : 'unknown',
      actorId, e.code || 'CHANNEL_ERROR');
    throw e;
  }
  const status = result && result.status;
  if (status === 'paid') return settleById(ctx, payment.id, actorId);
  await markStatus(ctx, payment.id,
    status === 'failed' ? 'failed' : 'unknown', actorId, status || 'NO_RESULT');
  return ctx.store.get('payments', payment.id);
}
async function createExternal(ctx, user, orderId, amountCents, key) {
  const actorId = S.actor(user, 'business.operate');
  const created = await ctx.store.transaction(async (tx) => {
    const dup = S.findByIdempotency(tx, 'payments', key);
    if (dup) return { payment: dup, fresh: false };
    const order = payableOrder(tx, orderId);
    checkAmount(order, amountCents);
    const unknown = tx.list('payments').find(
      (p) => p.orderId === orderId && p.status === 'unknown');
    if (unknown) {
      throw new AppError(codes.VALIDATION,
        'unknown payment must query original first: ' + unknown.id);
    }
    const payment = newPayment(order, 'external', amountCents, key);
    tx.put('payments', payment.id, payment);
    S.audit(tx, 'payment.initiate', actorId,
      { orderId, paymentId: payment.id, amountCents });
    return { payment, fresh: true };
  });
  if (!created.fresh) return created.payment;
  return resolveExternal(ctx, created.payment, actorId);
}
async function queryOriginal(ctx, user, paymentId) {
  const actorId = S.actor(user, 'business.operate');
  const payment = await ctx.store.get('payments', paymentId);
  if (!payment) throw new AppError(codes.VALIDATION, 'payment not found');
  if (payment.status !== 'unknown') return payment;
  const result = await ctx.channel.query({ paymentId });
  if (result && result.status === 'paid') {
    return settleById(ctx, paymentId, actorId);
  }
  if (result && result.status === 'failed') {
    return markStatus(ctx, paymentId, 'failed', actorId, 'QUERY_FAILED');
  }
  return payment;
}
function createPayments(store, orders, port) {
  const ctx = { store, orders, channel: port || notConnectedPort };
  return {
    payCash: (u, id, amt, key) => payCash(ctx, u, id, amt, key),
    payExternal: (u, id, amt, key) => createExternal(ctx, u, id, amt, key),
    queryOriginal: (u, id) => queryOriginal(ctx, u, id),
  };
}
module.exports = { createPayments, notConnectedPort };
