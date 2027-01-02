'use strict';
// 涉钱敏感：员工申请、店长审批；待审批最终按钮禁用，禁止先执行后补批。
const { AppError, codes } = require('./errors');
function createApprovals(store, audit) {
  let seq = 0;
  async function request(input) {
    const id = 'appr-' + (++seq);
    const rec = { id, status: 'pending', ...input, createdAt: Date.now() };
    await store.put('approvals', id, rec);
    await audit.append({ type: 'approval.request', id, actor: input.requester });
    return rec;
  }
  async function decide(id, approver, approved) {
    const rec = await store.get('approvals', id);
    if (!rec || rec.status !== 'pending') {
      throw new AppError(codes.VALIDATION, 'approval not pending: ' + id);
    }
    rec.status = approved ? 'approved' : 'rejected';
    rec.approver = approver;
    await store.put('approvals', id, rec);
    await audit.append({ type: 'approval.decide', id, actor: approver, approved });
    return rec;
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
