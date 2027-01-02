'use strict';
// 审批原子：request/decide 在 store.transaction 内（记录+审计同事务、
// 失败回滚）；decide 只许 pending 转换、并发只有一个成功。
// S2-fix1 资金 P0：request 只收白名单字段，status/approver/decidedAt/
// consumed* 一律系统强制，调用方传 approved 等伪造字段被丢弃；
// decide 必须传审批人用户对象并验 approval.decide 权限，且审批人
// 不得与申请人相同；审批绑定 action/orderId/paymentId/amountCents，
// 执行时核对并一次性消费（见 domain/shared.requireApproval）。
const { AppError, codes } = require('./errors');
const { requirePermission } = require('./identity');
function cleanRequest(input) {
  if (!input || typeof input.action !== 'string' || !input.action ||
      typeof input.requester !== 'string' || !input.requester) {
    throw new AppError(codes.VALIDATION, 'action/requester required');
  }
  if (input.amountCents !== undefined &&
      (!Number.isSafeInteger(input.amountCents) || input.amountCents < 0)) {
    throw new AppError(codes.VALIDATION,
      'amountCents must be non-negative integer cents');
  }
  return {
    action: input.action,
    orderId: input.orderId || null,
    paymentId: input.paymentId || null,
    amountCents: input.amountCents === undefined ? null : input.amountCents,
    requester: input.requester,
    reason: typeof input.reason === 'string' ? input.reason : null,
    idempotencyKey: input.idempotencyKey || null,
  };
}
function sameRequest(a, b) {
  return a.action === b.action && a.orderId === b.orderId &&
    a.paymentId === b.paymentId && a.amountCents === b.amountCents &&
    a.requester === b.requester;
}
function createApprovals(store, audit) {
  let seq = 0;
  async function request(input) {
    const clean = cleanRequest(input);
    return store.transaction(async (tx) => {
      if (clean.idempotencyKey) {
        const dup = (await tx.list('approvals'))
          .find((r) => r.idempotencyKey === clean.idempotencyKey);
        if (dup) {
          if (!sameRequest(dup, clean)) {
            throw new AppError(codes.VALIDATION,
              'idempotency key conflict: approval params differ');
          }
          return dup;
        }
      }
      const id = 'appr-' + (++seq) + '-' + Date.now().toString(36);
      const rec = { id, status: 'pending', approver: null,
        decidedAt: null, consumedAt: null, consumedBy: null,
        ...clean, createdAt: Date.now() };
      await tx.put('approvals', id, rec);
      await tx.appendAudit({ type: 'approval.request', id,
        actor: clean.requester, at: Date.now() });
      return rec;
    });
  }
  async function decide(id, approver, approved) {
    if (!approver || typeof approver !== 'object' || !approver.id) {
      throw new AppError(codes.PERMISSION_DENIED,
        'approver identity required');
    }
    requirePermission(approver, 'approval.decide');
    return store.transaction(async (tx) => {
      const rec = await tx.get('approvals', id);
      if (!rec || rec.status !== 'pending') {
        throw new AppError(codes.VALIDATION, 'approval not pending: ' + id);
      }
      if (rec.requester === approver.id) {
        throw new AppError(codes.PERMISSION_DENIED,
          'requester cannot approve own request');
      }
      rec.status = approved ? 'approved' : 'rejected';
      rec.approver = approver.id;
      rec.decidedAt = Date.now();
      await tx.put('approvals', id, rec);
      await tx.appendAudit({ type: 'approval.decide', id,
        actor: approver.id, approved, at: Date.now() });
      return rec;
    });
  }
  async function assertApproved(id) {
    const rec = id ? await store.get('approvals', id) : null;
    if (!rec || rec.status !== 'approved' || rec.consumedAt) {
      throw new AppError(codes.APPROVAL_PENDING, 'approval required');
    }
    return rec;
  }
  function finalButtonState(rec) {
    const ok = rec && rec.status === 'approved' && !rec.consumedAt;
    return { disabled: !ok, label: ok ? '执行' : '待店长批准后执行' };
  }
  return { request, decide, assertApproved, finalButtonState };
}
module.exports = { createApprovals };
