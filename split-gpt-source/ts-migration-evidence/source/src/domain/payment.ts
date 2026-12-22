import { Cents, cents } from "./money";

export type PayMethod = "cash" | "wechat" | "alipay" | "member_balance" | "bank_card";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "partially_refunded";

export interface Payment {
  readonly id: string;
  readonly orderId: string;
  readonly method: PayMethod;
  readonly amount: Cents;
  readonly refunded: Cents;
  readonly status: PaymentStatus;
  readonly idempotencyKey: string;
}

/** Idempotent ledger: same idempotencyKey never charges twice. */
export class PaymentLedger {
  private readonly byKey = new Map<string, Payment>();
  private readonly byId = new Map<string, Payment>();

  charge(p: Omit<Payment, "refunded" | "status">): Payment {
    const existing = this.byKey.get(p.idempotencyKey);
    if (existing) return existing;
    if (p.amount <= 0) throw new Error("invalid_amount");
    const payment: Payment = { ...p, refunded: cents(0), status: "paid" };
    this.byKey.set(p.idempotencyKey, payment);
    this.byId.set(p.id, payment);
    return payment;
  }

  refund(paymentId: string, amount: Cents): Payment {
    const p = this.byId.get(paymentId);
    if (!p) throw new Error(`payment_not_found:${paymentId}`);
    if (amount <= 0 || p.refunded + amount > p.amount) throw new Error("refund_exceeds_paid");
    const refunded = cents(p.refunded + amount);
    const next: Payment = {
      ...p,
      refunded,
      status: refunded === p.amount ? "refunded" : "partially_refunded",
    };
    this.byId.set(p.id, next);
    this.byKey.set(p.idempotencyKey, next);
    return next;
  }

  get(id: string): Payment | undefined {
    return this.byId.get(id);
  }
}
