import { cents, type Cents } from "./money";
export interface Coupon { readonly id: string; readonly memberId: string; readonly face: Cents; readonly threshold: Cents; readonly expiresAt: number; readonly usedAt?: number; }
export class CouponBook {
  private readonly coupons = new Map<string, Coupon>();
  issue(c: Coupon): Coupon { if (c.face <= 0) throw new Error("invalid_coupon"); this.coupons.set(c.id, c); return c; }
  redeem(id: string, payable: Cents, now: number): Cents {
    const c = this.coupons.get(id); if (!c) throw new Error(`coupon_not_found:${id}`);
    if (c.usedAt !== undefined) throw new Error("coupon_used");
    if (now > c.expiresAt) throw new Error("coupon_expired");
    if (payable < c.threshold) throw new Error("coupon_threshold_not_met");
    this.coupons.set(id, { ...c, usedAt: now });
    return cents(Math.min(c.face, payable));
  }
  usable(memberId: string, now: number): Coupon[] { return [...this.coupons.values()].filter((c) => c.memberId === memberId && c.usedAt === undefined && now <= c.expiresAt); }
}
