import { assertCents, cents, type Cents } from "./money";
import type { Order } from "./order";
import { checkout } from "./order";
export interface DaySummary { readonly orders: number; readonly turnover: Cents; readonly received: Cents; readonly refunds: Cents; readonly netReceived: Cents; readonly avgTicket: Cents; }
const sum = (vs: readonly Cents[]): Cents => cents(vs.reduce((s, v) => s + assertCents(v, { min: 0 }), 0));
/** Turnover = pre-discount dish total; received/refunds/net kept separate, never merged. */
export function summarizeDay(orders: readonly Order[], received: readonly Cents[], refunds: readonly Cents[]): DaySummary {
  const ids = new Set<string>();
  for (const o of orders) { if (ids.has(o.id)) throw new Error(`duplicate_order:${o.id}`); ids.add(o.id); }
  const paid = orders.filter((o) => o.status === "paid" || o.status === "refunded");
  const turnover = cents(paid.reduce((s, o) => s + checkout(o).subtotal, 0));
  const recv = sum(received); const ref = sum(refunds);
  if (ref > recv) throw new Error("refunds_exceed_received");
  const net = cents(recv - ref);
  return { orders: paid.length, turnover, received: recv, refunds: ref, netReceived: net, avgTicket: cents(paid.length ? Math.floor(net / paid.length) : 0) };
}
export function dishRanking(orders: readonly Order[]): { dishId: string; qty: number }[] {
  const m = new Map<string, number>();
  for (const o of orders) {
    if (o.status !== "paid") continue; // fully refunded dishes are not sales
    for (const l of o.lines) {
      if (!Number.isSafeInteger(l.qty) || l.qty <= 0) throw new Error(`invalid_qty:${l.qty}`);
      if (l.status !== "returned") m.set(l.dishId, (m.get(l.dishId) ?? 0) + l.qty);
    }
  }
  return [...m.entries()].map(([dishId, qty]) => ({ dishId, qty }))
    .sort((a, b) => b.qty - a.qty || a.dishId.localeCompare(b.dishId));
}
