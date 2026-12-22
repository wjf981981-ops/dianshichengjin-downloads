import { cents, type Cents } from "./money";
export type FlowKind = "sale" | "refund" | "deposit_in" | "deposit_out" | "recharge" | "expense";
export interface Flow { readonly id: string; readonly kind: FlowKind; readonly amount: Cents; readonly at: number; readonly refId: string; }
/** Append-only ledger; reconciliation compares ledger net vs channel net, diff must be explained, never auto-zeroed. */
export class FinanceLedger {
  private readonly flows: Flow[] = [];
  private readonly ids = new Set<string>();
  post(f: Flow): Flow { if (this.ids.has(f.id)) throw new Error(`duplicate_flow:${f.id}`); if (f.amount <= 0) throw new Error("invalid_amount"); this.ids.add(f.id); this.flows.push(f); return f; }
  net(kind?: FlowKind): Cents {
    const sign = (k: FlowKind): number => (k === "refund" || k === "deposit_out" || k === "expense" ? -1 : 1);
    return cents(this.flows.filter((f) => !kind || f.kind === kind).reduce((s, f) => s + sign(f.kind) * f.amount, 0));
  }
  depositHeld(): Cents { return cents(this.net("deposit_in") + this.net("deposit_out")); }
  reconcile(channelNet: Cents): { ledgerNet: Cents; diff: Cents; ok: boolean } {
    const ledgerNet = cents(this.net("sale") + this.net("refund"));
    const diff = cents(ledgerNet - channelNet);
    return { ledgerNet, diff, ok: diff === 0 };
  }
}
