'use strict';
// 审批原子：request/decide 在 store.transaction 内（记录+审计同事务、失败回滚）；
// decide 只许 pending 转换、并发只有一个成功；idempotencyKey 重复返回原单。
const { AppError, codes } = require('./errors');
function createApprovals(store, audit) {
  let seq = 0;
  async function request(input) {
    return store.transaction(async (tx) => {
      if (input.idempotencyKey) {
        const dup = (await tx.list('approvals'))
          .find((r) => r.idempotencyKey === input.idempotencyKey);
        if (dup) return dup;
      }
      const id = 'appr-' + (++seq) + '-' + Date.now().toString(36);
      const rec = { id, status: 'pending', ...input, createdAt: Date.now() };
      await tx.put('approvals', id, rec);
      await tx.appendAudit({ type: 'approval.request', id,
        actor: input.requester, at: Date.now() });
      return rec;
    });
  }
  async function decide(id, approver, approved) {
    return store.transaction(async (tx) => {
      const rec = await tx.get('approvals', id);
      if (!rec || rec.status !== 'pending') {
        throw new AppError(codes.VALIDATION, 'approval not pending: ' + id);
      }
      rec.status = approved ? 'approved' : 'rejected';
      rec.approver = approver;
      rec.decidedAt = Date.now();
      await tx.put('approvals', id, rec);
      await tx.appendAudit({ type: 'approval.decide', id,
        actor: approver, approved, at: Date.now() });
      return rec;
    });
  }
  async function assertApproved(id) {
    const rec = id ? await store.get('approvals', id) : null;
    if (!rec || rec.status !== 'approved') {
      throw new AppError(codes.APPROVAL_PENDING, 'approval required');
    }
    return rec;
  }
  function finalButtonState(rec) {
    const ok = rec && rec.status === 'approved';
    return { disabled: !ok, label: ok ? '执行' : '待店长批准后执行' };
  }
  return { request, decide, assertApproved, finalButtonState };
}
module.exports = { createApprovals };
