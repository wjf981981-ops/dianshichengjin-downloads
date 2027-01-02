'use strict';
// domain 共用：权限、幂等查找、审批核验（事务内读 approvals，
// 不调用 store 公开读以免与事务串行队列死锁）、审计留痕。
const { AppError, codes } = require('../core/errors');
const { requirePermission } = require('../core/identity');
let seq = 0;
function newId(prefix) {
  return prefix + '-' + (++seq) + '-' + Date.now().toString(36);
}
function actor(user, permission) {
  requirePermission(user, permission);
  return user.id || user.role;
}
function findByIdempotency(tx, table, key) {
  if (!key) return null;
  return tx.list(table).find((r) => r.idempotencyKey === key) || null;
}
function requireApproval(tx, approvalId, action, orderId) {
  const rec = approvalId ? tx.get('approvals', approvalId) : null;
  if (!rec || rec.status !== 'approved' || rec.action !== action ||
      (orderId && rec.orderId !== orderId)) {
    throw new AppError(codes.APPROVAL_PENDING,
      'approved approval required: ' + action);
  }
  return rec;
}
function audit(tx, type, actorId, detail) {
  tx.appendAudit({ type, actor: actorId, at: Date.now(), ...detail });
}
function mustGet(tx, table, id, label) {
  const rec = tx.get(table, id);
  if (!rec) throw new AppError(codes.VALIDATION, label + ' not found: ' + id);
  return rec;
}
module.exports = { newId, actor, findByIdempotency, requireApproval,
  audit, mustGet };
