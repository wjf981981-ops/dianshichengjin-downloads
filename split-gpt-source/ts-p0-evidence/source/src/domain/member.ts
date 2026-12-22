import { assertCents, cents, type Cents } from "./money";
export interface Member { readonly id: string; readonly cardNo: string; readonly name: string; readonly phone: string; readonly level: string; readonly balance: Cents; readonly points: number; }
interface Idem { memberId: string; amount: Cents; bonus: Cents; result: Member; }
export class MemberBook {
  private readonly members = new Map<string, Member>();
  private readonly idem = new Map<string, Idem>();
  private seq = 100000;
  register(name: string, phone: string, level = "普通"): Member {
    const n = typeof name === "string" ? name.trim() : "";
    if (!n || n.length > 50) throw new Error("invalid_member_name");
    if (!/^1\d{10}$/.test(phone)) throw new Error("invalid_phone");
    const lv = typeof level === "string" ? level.trim() : "";
    if (!lv || lv.length > 20) throw new Error("invalid_member_level");
    if ([...this.members.values()].some((m) => m.phone === phone)) throw new Error("member_exists");
    if (this.seq >= 999999) throw new Error("member_card_exhausted");
    const m: Member = { id: `m${++this.seq}`, cardNo: String(this.seq), name: n, phone, level: lv, balance: cents(0), points: 0 };
    this.members.set(m.id, m); return m;
  }
  recharge(id: string, amount: Cents, bonus: Cents = cents(0), idempotencyKey?: string): Member {
    assertCents(amount, { min: 1 }); assertCents(bonus, { min: 0 });
    return this.idempotent(`recharge:${idempotencyKey}`, id, amount, bonus, idempotencyKey,
      () => this.update(id, (m) => ({ ...m, balance: cents(m.balance + amount + bonus) })));
  }
  spend(id: string, amount: Cents, idempotencyKey?: string): Member {
    assertCents(amount, { min: 1 });
    return this.idempotent(`spend:${idempotencyKey}`, id, amount, cents(0), idempotencyKey,
      () => this.update(id, (m) => {
        if (m.balance < amount) throw new Error("insufficient_balance");
        return { ...m, balance: cents(m.balance - amount), points: m.points + Math.floor(amount / 100) };
      }));
  }
  /** Refund back to balance: no points earned, idempotent by key. */
  credit(id: string, amount: Cents, idempotencyKey: string, pointsBack = 0): Member {
    assertCents(amount, { min: 1 });
    if (!Number.isSafeInteger(pointsBack) || pointsBack < 0) throw new Error("invalid_points_back");
    return this.idempotent(`credit:${idempotencyKey}`, id, amount, cents(pointsBack), idempotencyKey,
      () => this.update(id, (m) => ({ ...m, balance: cents(m.balance + amount), points: Math.max(0, m.points - pointsBack) })));
  }
  findByPhonePrefix(prefix: string): Member[] {
    if (!/^\d{4,11}$/.test(prefix)) throw new Error("invalid_phone_prefix");
    return [...this.members.values()].filter((m) => m.phone.startsWith(prefix))
      .map((m) => ({ ...m, phone: `${m.phone.slice(0, 3)}****${m.phone.slice(7)}` }));
  }
  get(id: string): Member | undefined { const m = this.members.get(id); return m ? { ...m } : undefined; }
  private idempotent(key: string, id: string, amount: Cents, bonus: Cents, raw: string | undefined, fn: () => Member): Member {
    if (raw === undefined) return fn();
    if (!raw.trim() || raw.length > 128) throw new Error("invalid_idempotency_key");
    const prior = this.idem.get(key);
    if (prior) {
      if (prior.memberId !== id || prior.amount !== amount || prior.bonus !== bonus) throw new Error("idempotency_conflict");
      return this.get(prior.memberId) ?? prior.result; // current state, not stale snapshot
    }
    const result = fn();
    this.idem.set(key, { memberId: id, amount, bonus, result });
    return result;
  }
  private update(id: string, fn: (m: Member) => Member): Member { const m = this.members.get(id); if (!m) throw new Error(`member_not_found:${id}`); const n = fn(m); this.members.set(id, n); return n; }
}
