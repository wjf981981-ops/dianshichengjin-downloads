import { cents, type Cents } from "./money";
import type { Order } from "./order";
import { checkout } from "./order";
export interface DaySummary { readonly orders: number; readonly turnover: Cents; readonly received: Cents; readonly refunds: Cents; readonly avgTicket: Cents; }
/** Turnover = pre-discount dish total; received = payable actually collected. Never merged. */
export function summarizeDay(orders: readonly Order[], received: readonly Cents[], refunds: readonly Cents[]): DaySummary {
  const paid = orders.filter((o) => o.status === "paid" || o.status === "refunded");
  const turnover = cents(paid.reduce((s, o) => s + checkout(o).subtotal, 0));
  const recv = cents(received.reduce((s, v) => s + v, 0));
  const ref = cents(refunds.reduce((s, v) => s + v, 0));
  return { orders: paid.length, turnover, received: recv, refunds: ref, avgTicket: cents(paid.length ? Math.floor(recv / paid.length) : 0) };
}
export function dishRanking(orders: readonly Order[]): { dishId: string; qty: number }[] {
  const m = new Map<string, number>();
  for (const o of orders) for (const l of o.lines) if (l.status !== "returned") m.set(l.dishId, (m.get(l.dishId) ?? 0) + l.qty);
  return [...m.entries()].map(([dishId, qty]) => ({ dishId, qty })).sort((a, b) => b.qty - a.qty);
}
