import { assertCents, cents, type Cents } from "./money";
export type FlowKind = "sale" | "refund" | "deposit_in" | "deposit_out" | "recharge" | "expense";
export const FLOW_KINDS: readonly FlowKind[] = ["sale", "refund", "deposit_in", "deposit_out", "recharge", "expense"];
export interface Flow { readonly id: string; readonly kind: FlowKind; readonly amount: Cents; readonly at: number; readonly refId: string; }
/** Append-only ledger; reconciliation diff must be explained, never auto-zeroed. */
export class FinanceLedger {
  private readonly flows: Flow[] = [];
  private readonly ids = new Set<string>();
  post(f: Flow): Flow {
    if (!f.id?.trim() || f.id.length > 128) throw new Error("invalid_flow_id");
    if (!FLOW_KINDS.includes(f.kind)) throw new Error("invalid_flow_kind");
    assertCents(f.amount, { min: 1 });
    if (!Number.isSafeInteger(f.at) || f.at < 0) throw new Error("invalid_flow_time");
    if (!f.refId?.trim() || f.refId.length > 128) throw new Error("invalid_flow_ref");
    if (this.ids.has(f.id)) throw new Error(`duplicate_flow:${f.id}`);
    if (f.kind === "deposit_out" && f.amount > this.depositHeld()) throw new Error("deposit_out_exceeds_held");
    this.ids.add(f.id); this.flows.push({ ...f }); return f;
  }
  net(kind?: FlowKind): Cents {
    const sign = (k: FlowKind): number => (k === "refund" || k === "deposit_out" || k === "expense" ? -1 : 1);
    return cents(this.flows.filter((f) => !kind || f.kind === kind).reduce((s, f) => s + sign(f.kind) * f.amount, 0));
  }
  depositHeld(): Cents { return cents(this.net("deposit_in") + this.net("deposit_out")); }
  reconcile(channelNet: Cents): { ledgerNet: Cents; diff: Cents; ok: boolean } {
    assertCents(channelNet);
    const ledgerNet = cents(this.net("sale") + this.net("refund"));
    const diff = cents(ledgerNet - channelNet);
    return { ledgerNet, diff, ok: diff === 0 };
  }
}
