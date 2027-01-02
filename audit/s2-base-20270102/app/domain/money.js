'use strict';
// 金额一律整数分，禁止浮点金额进账务；价格默认 0 由商家填。
const { AppError, codes } = require('../core/errors');
function cents(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new AppError(codes.VALIDATION,
      field + ' must be non-negative integer cents');
  }
  return value;
}
function positiveCents(value, field) {
  cents(value, field);
  if (value === 0) {
    throw new AppError(codes.VALIDATION, field + ' must be > 0');
  }
  return value;
}
function qty(value) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new AppError(codes.VALIDATION, 'qty must be positive integer');
  }
  return value;
}
function orderTotals(order) {
  const itemsCents = (order.items || []).reduce(
    (sum, it) => sum + it.priceCents * it.qty, 0);
  const discountCents = order.discountCents || 0;
  const payableCents = itemsCents - discountCents;
  const paidCents = order.paidCents || 0;
  const refundedCents = order.refundedCents || 0;
  return { itemsCents, discountCents, payableCents, paidCents,
    refundedCents, netCents: paidCents - refundedCents,
    dueCents: payableCents - paidCents };
}
module.exports = { cents, positiveCents, qty, orderTotals };
