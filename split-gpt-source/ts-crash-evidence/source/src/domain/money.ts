/** Money is always integer cents. No floats cross module boundaries. */
export type Cents = number & { readonly __cents: unique symbol };
export function cents(v: number): Cents {
  if (!Number.isSafeInteger(v) || Object.is(v, -0)) throw new Error(`invalid_cents:${v}`);
  return v as Cents;
}
export function assertCents(v: number, opts: { min?: number } = {}): Cents {
  const c = cents(v);
  if (opts.min !== undefined && c < opts.min) throw new Error(`invalid_cents:${v}`);
  return c;
}
export const addCents = (a: Cents, b: Cents): Cents => cents(a + b);
export const subCents = (a: Cents, b: Cents): Cents => cents(a - b);
export const mulCents = (a: Cents, qty: number): Cents => {
  if (!Number.isSafeInteger(qty) || qty < 0) throw new Error(`invalid_qty:${qty}`);
  return cents(a * qty);
};
/** Round-half-up percentage of a non-negative amount; pct may have 2 decimals. */
export function percentOf(amount: Cents, pct: number): Cents {
  assertCents(amount, { min: 0 });
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) throw new Error(`invalid_pct:${pct}`);
  const scaled = Math.round(pct * 100);
  if (Math.abs(pct * 100 - scaled) > 1e-9) throw new Error(`invalid_pct:${pct}`);
  const v = (BigInt(amount) * BigInt(scaled) + 5000n) / 10000n;
  if (v > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("invalid_cents:overflow");
  return cents(Number(v));
}
export const formatYuan = (a: Cents): string => {
  assertCents(a);
  const sign = a < 0 ? "-" : "";
  const abs = Math.abs(a);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
};
