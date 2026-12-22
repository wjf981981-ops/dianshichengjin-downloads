import { Cents, assertCents, cents } from "./money";
export type PayMethod = "cash" | "wechat" | "alipay" | "member_balance" | "bank_card";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "partially_refunded";
export const PAY_METHODS: readonly PayMethod[] = ["cash", "wechat", "alipay", "member_balance", "bank_card"];
export interface Payment {
  readonly id: string; readonly orderId: string; readonly method: PayMethod;
  readonly amount: Cents; readonly refunded: Cents; readonly status: PaymentStatus;
  readonly idempotencyKey: string; readonly memberId?: string;
}
function reqId(v: string, field: string): string {
  if (typeof v !== "string" || !v.trim() || v.length > 128) throw new Error(`invalid_${field}`);
  return v;
}
/** Same key+payload replays; same key+different payload is a conflict, never silent. */
export class PaymentLedger {
  private readonly byKey = new Map<string, Payment>();
  private readonly byId = new Map<string, Payment>();
  private readonly refundByKey = new Map<string, { paymentId: string; amount: Cents; result: Payment }>();
  charge(p: Omit<Payment, "refunded" | "status">): Payment {
    reqId(p.id, "payment_id"); reqId(p.orderId, "order_id"); reqId(p.idempotencyKey, "idempotency_key");
    if (p.memberId !== undefined) reqId(p.memberId, "member_id");
    if (p.method === "member_balance" && !p.memberId) throw new Error("member_id_required");
    if (p.method !== "member_balance" && p.memberId !== undefined) throw new Error("member_id_not_allowed");
    if (!PAY_METHODS.includes(p.method)) throw new Error("invalid_pay_method");
    assertCents(p.amount, { min: 1 });
    if (this.refundByKey.has(p.idempotencyKey)) throw new Error("idempotency_conflict");
    const existing = this.byKey.get(p.idempotencyKey);
    if (existing) {
      if (existing.orderId !== p.orderId || existing.method !== p.method || existing.amount !== p.amount || existing.memberId !== p.memberId) throw new Error("idempotency_conflict");
      return existing;
    }
    if (this.byId.has(p.id)) throw new Error("duplicate_payment_id");
    const payment: Payment = { ...p, refunded: cents(0), status: "paid" };
    this.byKey.set(p.idempotencyKey, payment); this.byId.set(p.id, payment);
    return payment;
  }
  /** Refund key is mandatory: a keyless refund can double-refund on retry. */
  refund(paymentId: string, amount: Cents, idempotencyKey: string): Payment {
    reqId(paymentId, "payment_id"); assertCents(amount, { min: 1 });
    reqId(idempotencyKey, "idempotency_key");
    if (this.byKey.has(idempotencyKey)) throw new Error("idempotency_conflict");
    const prior = this.refundByKey.get(idempotencyKey);
    if (prior) {
      if (prior.paymentId !== paymentId || prior.amount !== amount) throw new Error("idempotency_conflict");
      return this.byId.get(prior.paymentId) ?? prior.result; // replay returns current state, not stale snapshot
    }
    const p = this.byId.get(paymentId);
    if (!p) throw new Error(`payment_not_found:${paymentId}`);
    if (p.status !== "paid" && p.status !== "partially_refunded") throw new Error(`refund_not_allowed:${p.status}`);
    if (p.refunded + amount > p.amount) throw new Error("refund_exceeds_paid");
    const refunded = cents(p.refunded + amount);
    const next: Payment = { ...p, refunded, status: refunded === p.amount ? "refunded" : "partially_refunded" };
    this.byId.set(p.id, next); this.byKey.set(p.idempotencyKey, next);
    this.refundByKey.set(idempotencyKey, { paymentId, amount, result: next });
    return next;
  }
  get(id: string): Payment | undefined { return this.byId.get(id); }
  peekChargeKey(key: string): Payment | undefined { return this.byKey.get(key); }
}
