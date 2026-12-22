import { cents, type Cents } from "./money";
export interface Member { readonly id: string; readonly cardNo: string; readonly name: string; readonly phone: string; readonly level: string; readonly balance: Cents; readonly points: number; }
export class MemberBook {
  private readonly members = new Map<string, Member>();
  private seq = 100000;
  register(name: string, phone: string, level = "普通"): Member {
    if (!/^1\d{10}$/.test(phone)) throw new Error("invalid_phone");
    if ([...this.members.values()].some((m) => m.phone === phone)) throw new Error("member_exists");
    const m: Member = { id: `m${++this.seq}`, cardNo: String(this.seq), name, phone, level, balance: cents(0), points: 0 };
    this.members.set(m.id, m); return m;
  }
  recharge(id: string, amount: Cents, bonus: Cents = cents(0)): Member {
    if (amount <= 0 || bonus < 0) throw new Error("invalid_recharge");
    return this.update(id, (m) => ({ ...m, balance: cents(m.balance + amount + bonus) }));
  }
  spend(id: string, amount: Cents): Member {
    return this.update(id, (m) => { if (m.balance < amount) throw new Error("insufficient_balance"); return { ...m, balance: cents(m.balance - amount), points: m.points + Math.floor(amount / 100) }; });
  }
  findByPhonePrefix(prefix: string): Member[] { return [...this.members.values()].filter((m) => m.phone.startsWith(prefix)); }
  private update(id: string, fn: (m: Member) => Member): Member { const m = this.members.get(id); if (!m) throw new Error(`member_not_found:${id}`); const n = fn(m); this.members.set(id, n); return n; }
}
