export type TableStatus = "free" | "occupied" | "prebill" | "reserved" | "paid";
export interface Table { readonly id: string; readonly name: string; readonly area: string; readonly seats: number; readonly status: TableStatus; readonly orderId?: string; }
const NEXT: Readonly<Record<TableStatus, readonly TableStatus[]>> = {
  free: ["occupied", "reserved"], occupied: ["prebill", "free"], prebill: ["paid", "occupied"],
  reserved: ["occupied", "free"], paid: ["free"],
};
export function transitionTable(t: Table, next: TableStatus, orderId?: string): Table {
  if (!NEXT[t.status].includes(next)) throw new Error(`illegal_table_transition:${t.status}->${next}`);
  const base: Table = { id: t.id, name: t.name, area: t.area, seats: t.seats, status: next };
  return orderId !== undefined ? { ...base, orderId } : next === "occupied" && t.orderId ? { ...base, orderId: t.orderId } : base;
}
export class TableBoard {
  private readonly tables = new Map<string, Table>();
  upsert(t: Table): void { if (!t.id.trim() || !Number.isSafeInteger(t.seats) || t.seats <= 0) throw new Error("invalid_table"); this.tables.set(t.id, { ...t }); }
  get(id: string): Table | undefined { const t = this.tables.get(id); return t ? { ...t } : undefined; }
  open(id: string, orderId: string): Table { const t = this.must(id); const n = transitionTable(t, "occupied", orderId); this.tables.set(id, n); return n; }
  close(id: string): Table { const t = this.must(id); const n = transitionTable(transitionTable(t, "prebill"), "paid"); const f = transitionTable(n, "free"); this.tables.set(id, f); return f; }
  byStatus(s: TableStatus): Table[] { return [...this.tables.values()].filter((t) => t.status === s); }
  exportState(): Table[] { return [...this.tables.values()].map((t) => ({ ...t })); }
  importState(state: Table[]): void {
    if (!Array.isArray(state)) throw new Error("invalid_state");
    const next = new Map<string, Table>();
    for (const raw of state) {
      const t = { ...raw };
      if (!t.id?.trim() || !Number.isSafeInteger(t.seats) || t.seats <= 0) throw new Error("invalid_state");
      if (!["free", "occupied", "prebill", "reserved", "paid"].includes(t.status)) throw new Error("invalid_state");
      if (next.has(t.id)) throw new Error("invalid_state");
      next.set(t.id, t);
    }
    this.tables.clear();
    for (const [k, v] of next) this.tables.set(k, v);
  }
  private must(id: string): Table { const t = this.tables.get(id); if (!t) throw new Error(`table_not_found:${id}`); return t; }
}
