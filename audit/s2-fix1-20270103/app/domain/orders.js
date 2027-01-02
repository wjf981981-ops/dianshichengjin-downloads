'use strict';
// domain/orders+tables 唯一 owner：开台/点单/折扣/作废命令。
// 状态机：table free->occupied->free；order open->unpaid->paid，
// open/unpaid->voided（作废走审批）。订单绑定 industry，
// 切业态不继承购物车，命令业态不符直接拒绝。
const { AppError, codes } = require('../core/errors');
const { cents, qty, orderTotals } = require('./money');
const S = require('./shared');
function freeTable(tx, order) {
  const table = tx.get('tables', order.tableId);
  if (table && table.orderId === order.id) {
    tx.put('tables', table.id, { ...table, status: 'free', orderId: null });
  }
}
function loadOpen(tx, orderId, industry) {
  const order = S.mustGet(tx, 'orders', orderId, 'order');
  if (industry && order.industry !== industry) {
    throw new AppError(codes.VALIDATION, 'industry mismatch');
  }
  if (order.status !== 'open') {
    throw new AppError(codes.VALIDATION, 'order not open: ' + order.status);
  }
  return order;
}
async function openTable(store, user, input) {
  const actorId = S.actor(user, 'business.operate');
  return store.transaction(async (tx) => {
    const dup = S.findByIdempotency(tx, 'orders', input.idempotencyKey);
    if (dup) return S.assertIdempotentParams(dup,
      { tableId: input.tableId, industry: input.industry }, 'order');
    if (!input.tableId || !input.industry) {
      throw new AppError(codes.VALIDATION, 'tableId/industry required');
    }
    const table = tx.get('tables', input.tableId);
    if (table && table.status !== 'free') {
      throw new AppError(codes.VALIDATION, 'table occupied: ' + input.tableId);
    }
    const order = { id: S.newId('ord'), industry: input.industry,
      tableId: input.tableId, status: 'open', items: [], discountCents: 0,
      paidCents: 0, refundedCents: 0, count: 1, pendingCount: 1,
      idempotencyKey: input.idempotencyKey || null,
      openedBy: actorId, openedAt: Date.now() };
    tx.put('tables', input.tableId, { id: input.tableId,
      industry: input.industry, status: 'occupied', orderId: order.id });
    tx.put('orders', order.id, order);
    S.audit(tx, 'order.open', actorId, { orderId: order.id });
    return order;
  });
}
async function addItem(store, user, orderId, item, industry) {
  const actorId = S.actor(user, 'business.operate');
  return store.transaction(async (tx) => {
    const order = loadOpen(tx, orderId, industry);
    if (!item || !item.name) {
      throw new AppError(codes.VALIDATION, 'item name required');
    }
    order.items.push({ name: item.name,
      priceCents: cents(item.priceCents ?? 0, 'priceCents'),
      qty: qty(item.qty ?? 1) });
    orderTotals(order); // 乘法/累计溢出在此拒绝，事务回滚不落单
    tx.put('orders', order.id, order);
    S.audit(tx, 'order.addItem', actorId, { orderId });
    return { order, totals: orderTotals(order) };
  });
}
async function applyDiscount(store, user, orderId, discountCents, approvalId) {
  const actorId = S.actor(user, 'business.operate');
  return store.transaction(async (tx) => {
    const order = loadOpen(tx, orderId);
    cents(discountCents, 'discountCents');
    if (discountCents > orderTotals(order).itemsCents) {
      throw new AppError(codes.VALIDATION, 'discount exceeds items');
    }
    if (discountCents > 0) {
      S.requireApproval(tx, approvalId, 'discount',
        { orderId, amountCents: discountCents }, actorId);
    }
    order.discountCents = discountCents;
    tx.put('orders', order.id, order);
    S.audit(tx, 'order.discount', actorId,
      { orderId, discountCents, approvalId: approvalId || null });
    return { order, totals: orderTotals(order) };
  });
}
async function requestCheckout(store, user, orderId) {
  const actorId = S.actor(user, 'business.operate');
  return store.transaction(async (tx) => {
    const order = loadOpen(tx, orderId);
    if (!order.items.length) {
      throw new AppError(codes.VALIDATION, 'empty order cannot checkout');
    }
    order.status = 'unpaid';
    tx.put('orders', order.id, order);
    S.audit(tx, 'order.checkout', actorId,
      { orderId, payableCents: orderTotals(order).payableCents });
    return { order, totals: orderTotals(order) };
  });
}
async function voidOrder(store, user, orderId, approvalId) {
  const actorId = S.actor(user, 'business.operate');
  return store.transaction(async (tx) => {
    const order = S.mustGet(tx, 'orders', orderId, 'order');
    if (!['open', 'unpaid'].includes(order.status)) {
      throw new AppError(codes.VALIDATION,
        'only open/unpaid can void: ' + order.status);
    }
    S.requireApproval(tx, approvalId, 'void', { orderId }, actorId);
    order.status = 'voided';
    tx.put('orders', order.id, order);
    freeTable(tx, order);
    S.audit(tx, 'order.void', actorId, { orderId, approvalId });
    return order;
  });
}
function createOrders(store) {
  return {
    openTable: (u, i) => openTable(store, u, i),
    addItem: (u, id, item, ind) => addItem(store, u, id, item, ind),
    applyDiscount: (u, id, d, a) => applyDiscount(store, u, id, d, a),
    requestCheckout: (u, id) => requestCheckout(store, u, id),
    voidOrder: (u, id, a) => voidOrder(store, u, id, a),
    getOrder: (id) => store.get('orders', id),
    totals: async (id) => {
      const order = await store.get('orders', id);
      if (!order) throw new AppError(codes.VALIDATION, 'order not found');
      return orderTotals(order);
    },
    _freeTable: freeTable,
  };
}
module.exports = { createOrders };
