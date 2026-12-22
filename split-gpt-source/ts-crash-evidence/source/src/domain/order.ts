import { Cents, addCents, assertCents, cents, mulCents, percentOf } from "./money";

export type OrderStatus = "open" | "sent" | "served" | "paid" | "refunded" | "cancelled";
export type LineStatus = "pending" | "sent" | "served" | "returned";

export interface OrderLine {
  readonly id: string;
  readonly dishId: string;
  readonly name: string;
  readonly unitPrice: Cents;
  readonly memberPrice?: Cents;
  readonly qty: number;
  readonly status: LineStatus;
}

export interface Order {
  readonly id: string;
  readonly tableId: string;
  readonly status: OrderStatus;
  readonly lines: readonly OrderLine[];
  readonly memberId?: string;
  readonly createdAt: number;
}

const TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  open: ["sent", "cancelled"],
  sent: ["served", "cancelled"],
  served: ["paid"],
  paid: ["refunded"],
  refunded: [],
  cancelled: [],
};

export function transition(order: Order, next: OrderStatus): Order {
  if (!TRANSITIONS[order.status].includes(next)) {
    throw new Error(`illegal_transition:${order.status}->${next}`);
  }
  return { ...order, status: next };
}

export interface CheckoutBreakdown {
  readonly subtotal: Cents;
  readonly memberSaving: Cents;
  readonly discount: Cents;
  readonly payable: Cents;
}

/** Checkout: member price applies when memberId present; discountPct after member price. */
export function checkout(order: Order, discountPct = 0): CheckoutBreakdown {
  let subtotal = cents(0);
  let memberSaving = cents(0);
  if (!Array.isArray(order.lines)) throw new Error("invalid_order_lines");
  for (const line of order.lines) {
    assertCents(line.unitPrice, { min: 0 });
    if (line.memberPrice !== undefined) {
      assertCents(line.memberPrice, { min: 0 });
      if (line.memberPrice > line.unitPrice) throw new Error("invalid_member_price");
    }
    if (!Number.isSafeInteger(line.qty) || line.qty <= 0) throw new Error(`invalid_qty:${line.qty}`);
    if (line.status === "returned") continue;
    subtotal = addCents(subtotal, mulCents(line.unitPrice, line.qty));
    if (order.memberId && line.memberPrice !== undefined) {
      memberSaving = addCents(memberSaving, mulCents(cents(line.unitPrice - line.memberPrice), line.qty));
    }
  }
  const afterMember = cents(subtotal - memberSaving);
  const discount = percentOf(afterMember, discountPct);
  return { subtotal, memberSaving, discount, payable: cents(afterMember - discount) };
}
