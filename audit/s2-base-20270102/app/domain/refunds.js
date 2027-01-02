'use strict';
// domain/refunds 唯一 owner：退款必须关联原支付交易、审批后执行、
// 不超原单可退额；写 ledger refund 与订单/支付 refundedCents，
// FT10 金额=receipt-refund 自动对平。无原单/未批一律拒绝。
const { AppError, codes } = require('../core/errors');
const { positiveCents } = require('./money');
const S = require('./shared');
function createRefunds(store) {
  async function refund(user, input) {
    const actorId = S.actor(user, 'refund.execute');
    return store.transaction(async (tx) => {
      const dup = S.findByIdempotency(tx, 'refunds', input.idempotencyKey);
      if (dup) return dup;
      positiveCents(input.amountCents, 'amountCents');
      const payment = S.mustGet(tx, 'payments', input.paymentId, 'payment');
      if (payment.status !== 'paid') {
        throw new AppError(codes.VALIDATION,
          'refund requires paid original payment');
      }
      const order = S.mustGet(tx, 'orders', payment.orderId, 'order');
      S.requireApproval(tx, input.approvalId, 'refund', order.id);
      const refundable = payment.amountCents - (payment.refundedCents || 0);
      if (input.amountCents > refundable) {
        throw new AppError(codes.VALIDATION, 'refund exceeds refundable');
      }
      const rec = { id: S.newId('ref'), orderId: order.id,
        paymentId: payment.id, amountCents: input.amountCents,
        approvalId: input.approvalId, status: 'done',
        idempotencyKey: input.idempotencyKey || null, at: Date.now() };
      payment.refundedCents = (payment.refundedCents || 0) +
        input.amountCents;
      order.refundedCents = (order.refundedCents || 0) + input.amountCents;
      tx.put('payments', payment.id, payment);
      tx.put('orders', order.id, order);
      tx.put('refunds', rec.id, rec);
      tx.put('ledger', S.newId('led'), { industry: order.industry,
        type: 'refund', amount: input.amountCents / 100,
        amountCents: input.amountCents, orderId: order.id,
        paymentId: payment.id, refundId: rec.id, at: Date.now() });
      S.audit(tx, 'refund.done', actorId,
        { orderId: order.id, paymentId: payment.id,
          amountCents: input.amountCents, approvalId: input.approvalId });
      return rec;
    });
  }
  return { refund };
}
module.exports = { createRefunds };
