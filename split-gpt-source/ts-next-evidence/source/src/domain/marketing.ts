import { cents, percentOf, type Cents } from "./money";
export type ActivityKind = "discount_pct" | "amount_off" | "recharge_bonus";
export interface Activity { readonly id: string; readonly kind: ActivityKind; readonly value: number; readonly threshold: Cents; readonly startsAt: number; readonly endsAt: number; readonly enabled: boolean; }
export function activitySaving(a: Activity, payable: Cents, now: number): Cents {
  if (!a.enabled || now < a.startsAt || now > a.endsAt || payable < a.threshold) return cents(0);
  if (a.kind === "discount_pct") return percentOf(payable, a.value);
  if (a.kind === "amount_off") return cents(Math.min(a.value, payable));
  return cents(0); // recharge_bonus applies at recharge time, not checkout
}
export function rechargeBonus(a: Activity, amount: Cents, now: number): Cents {
  if (a.kind !== "recharge_bonus" || !a.enabled || now < a.startsAt || now > a.endsAt || amount < a.threshold) return cents(0);
  return cents(a.value);
}
