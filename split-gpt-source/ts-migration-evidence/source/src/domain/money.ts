/** Money is always integer cents. No floats cross module boundaries. */
export type Cents = number & { readonly __cents: unique symbol };
export function cents(v: number): Cents {
  if (!Number.isSafeInteger(v)) throw new Error(`invalid_cents:${v}`);
  return v as Cents;
}
export const addCents = (a: Cents, b: Cents): Cents => cents(a + b);
export const mulCents = (a: Cents, qty: number): Cents => {
  if (!Number.isSafeInteger(qty) || qty < 0) throw new Error(`invalid_qty:${qty}`);
  return cents(a * qty);
};
/** Round-half-up percentage of an amount, e.g. pctOff(amount, 10) = 10% off value. */
export function percentOf(amount: Cents, pct: number): Cents {
  if (!(pct >= 0 && pct <= 100)) throw new Error(`invalid_pct:${pct}`);
  return cents(Math.floor((amount * pct + 50) / 100));
}
export const formatYuan = (a: Cents): string => (a / 100).toFixed(2);
