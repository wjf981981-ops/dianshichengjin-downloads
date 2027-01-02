'use strict';
// domain 共用：权限、幂等查找与参数冲突核验、审批核验与一次性
// 消费（事务内读 approvals，不调用 store 公开读以免与事务串行
// 队列死锁；消费标记与执行同事务，执行失败回滚则审批恢复未消费）、
// 审计留痕。S2-fix1 资金 P0：审批绑定金额/支付单，幂等键复用
// 必须参数一致，跨订单/跨金额/跨支付单复用一律冲突拒绝。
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
function assertIdempotentParams(dup, expected, label) {
  for (const [field, value] of Object.entries(expected)) {
    if (value !== undefined && dup[field] !== value) {
      throw new AppError(codes.VALIDATION,
        'idempotency key conflict: ' + label + ' ' + field + ' differs');
    }
  }
  return dup;
}
// binding: { orderId, paymentId, amountCents }，给了就必须与审批
// 申请时绑定的值完全一致（小额审批不能执行大额）；核验通过即在
// 同事务内标记 consumed，同一审批重复/并发执行只有一次能过。
function requireApproval(tx, approvalId, action, binding, actorId) {
  const bind = typeof binding === 'string'
    ? { orderId: binding } : (binding || {});
  const rec = approvalId ? tx.get('approvals', approvalId) : null;
  const mismatch = !rec || rec.status !== 'approved' || rec.consumedAt ||
    rec.action !== action ||
    (bind.orderId && rec.orderId !== bind.orderId) ||
    (bind.paymentId && rec.paymentId !== bind.paymentId) ||
    (bind.amountCents !== undefined &&
      rec.amountCents !== bind.amountCents);
  if (mismatch) {
    throw new AppError(codes.APPROVAL_PENDING,
      'approved approval required: ' + action);
  }
  rec.consumedAt = Date.now();
  rec.consumedBy = actorId || null;
  tx.put('approvals', rec.id, rec);
  audit(tx, 'approval.consume', actorId || 'system',
    { approvalId: rec.id, action });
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
module.exports = { newId, actor, findByIdempotency,
  assertIdempotentParams, requireApproval, audit, mustGet };
