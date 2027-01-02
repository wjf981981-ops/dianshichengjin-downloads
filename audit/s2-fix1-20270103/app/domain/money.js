'use strict';
// 金额一律整数分，禁止浮点金额进账务；价格默认 0 由商家填。
// S2-fix1 资金 P0：乘法/累加每一步复验安全整数，溢出直接拒绝，
// 不让超出 Number.MAX_SAFE_INTEGER 的金额进订单/账本。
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
function mulCents(priceCents, count) {
  cents(priceCents, 'priceCents');
  qty(count);
  const product = priceCents * count;
  if (!Number.isSafeInteger(product)) {
    throw new AppError(codes.VALIDATION, 'amount overflow: multiply');
  }
  return product;
}
function addCents(a, b, field) {
  cents(a, field || 'amountCents');
  cents(b, field || 'amountCents');
  const sum = a + b;
  if (!Number.isSafeInteger(sum)) {
    throw new AppError(codes.VALIDATION, 'amount overflow: add');
  }
  return sum;
}
function orderTotals(order) {
  let itemsCents = 0;
  for (const it of order.items || []) {
    itemsCents = addCents(itemsCents,
      mulCents(it.priceCents, it.qty), 'itemsCents');
  }
  const discountCents = cents(order.discountCents || 0, 'discountCents');
  if (discountCents > itemsCents) {
    throw new AppError(codes.VALIDATION, 'discount exceeds items');
  }
  const payableCents = itemsCents - discountCents;
  const paidCents = cents(order.paidCents || 0, 'paidCents');
  const refundedCents = cents(order.refundedCents || 0, 'refundedCents');
  return { itemsCents, discountCents, payableCents, paidCents,
    refundedCents, netCents: paidCents - refundedCents,
    dueCents: payableCents - paidCents };
}
module.exports = { cents, positiveCents, qty, mulCents, addCents,
  orderTotals };
