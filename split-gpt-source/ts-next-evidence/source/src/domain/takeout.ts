import { cents, type Cents } from "./money";
export type TakeoutPlatform = "meituan" | "eleme" | "jd" | "self";
export type TakeoutStatus = "new" | "accepted" | "cooking" | "delivering" | "done" | "cancelled";
export interface TakeoutOrder { readonly id: string; readonly platform: TakeoutPlatform; readonly status: TakeoutStatus; readonly amount: Cents; readonly platformFee: Cents; }
const NEXT: Readonly<Record<TakeoutStatus, readonly TakeoutStatus[]>> = {
  new: ["accepted", "cancelled"], accepted: ["cooking", "cancelled"], cooking: ["delivering"], delivering: ["done"], done: [], cancelled: [],
};
export function advanceTakeout(o: TakeoutOrder, next: TakeoutStatus): TakeoutOrder {
  if (!NEXT[o.status].includes(next)) throw new Error(`illegal_takeout_transition:${o.status}->${next}`);
  return { ...o, status: next };
}
export const takeoutNet = (o: TakeoutOrder): Cents => cents(o.amount - o.platformFee);
