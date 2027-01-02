'use strict';
// domain/refunds 唯一 owner：退款必须关联原支付交易、审批后执行、
// 不超原单可退额；写 ledger refund 与订单/支付 refundedCents，
// FT10 金额=receipt-refund 自动对平。无原单/未批一律拒绝。
// S2-fix1 资金 P0：审批绑定原支付单号+退款金额并一次性消费；
// 幂等键复用必须支付单/金额一致。退款目前仅本地记账、无通道
// 退款确认，状态如实标 local-recorded/channelConfirmed=false，
// 不标真实完成（外部支付退款尤其不得冒充通道已退）。
const { AppError, codes } = require('../core/errors');
const { positiveCents, addCents } = require('./money');
const S = require('./shared');
function createRefunds(store) {
  async function refund(user, input) {
    const actorId = S.actor(user, 'refund.execute');
    return store.transaction(async (tx) => {
      const dup = S.findByIdempotency(tx, 'refunds', input.idempotencyKey);
      if (dup) return S.assertIdempotentParams(dup,
        { paymentId: input.paymentId, amountCents: input.amountCents },
        'refund');
      positiveCents(input.amountCents, 'amountCents');
      const payment = S.mustGet(tx, 'payments', input.paymentId, 'payment');
      if (payment.status !== 'paid') {
        throw new AppError(codes.VALIDATION,
          'refund requires paid original payment');
      }
      const order = S.mustGet(tx, 'orders', payment.orderId, 'order');
      const refundable = payment.amountCents - (payment.refundedCents || 0);
      if (input.amountCents > refundable) {
        throw new AppError(codes.VALIDATION, 'refund exceeds refundable');
      }
      S.requireApproval(tx, input.approvalId, 'refund',
        { orderId: order.id, paymentId: payment.id,
          amountCents: input.amountCents }, actorId);
      const rec = { id: S.newId('ref'), orderId: order.id,
        paymentId: payment.id, amountCents: input.amountCents,
        approvalId: input.approvalId, status: 'local-recorded',
        method: payment.method, channelConfirmed: false,
        idempotencyKey: input.idempotencyKey || null, at: Date.now() };
      payment.refundedCents = addCents(payment.refundedCents || 0,
        input.amountCents, 'refundedCents');
      order.refundedCents = addCents(order.refundedCents || 0,
        input.amountCents, 'refundedCents');
      tx.put('payments', payment.id, payment);
      tx.put('orders', order.id, order);
      tx.put('refunds', rec.id, rec);
      tx.put('ledger', S.newId('led'), { industry: order.industry,
        type: 'refund', amount: input.amountCents / 100,
        amountCents: input.amountCents, orderId: order.id,
        paymentId: payment.id, refundId: rec.id, at: Date.now() });
      S.audit(tx, 'refund.localRecorded', actorId,
        { orderId: order.id, paymentId: payment.id,
          amountCents: input.amountCents, approvalId: input.approvalId });
      return rec;
    });
  }
  return { refund };
}
module.exports = { createRefunds };
