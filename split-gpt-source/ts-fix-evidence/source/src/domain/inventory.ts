export interface StockItem {
  readonly sku: string; readonly name: string; readonly qty: number; readonly lowThreshold: number;
}
const validQty = (v: number, zero: boolean): boolean => Number.isSafeInteger(v) && (zero ? v >= 0 : v > 0);
export class Inventory {
  private readonly items = new Map<string, StockItem>();
  upsert(item: StockItem): void {
    if (!item.sku.trim() || !item.name.trim()) throw new Error("invalid_stock_item");
    if (!validQty(item.qty, true) || !validQty(item.lowThreshold, true)) throw new Error("invalid_stock_qty");
    this.items.set(item.sku, { ...item });
  }
  /** Atomic: duplicate SKUs aggregated before checking, all or nothing, never negative. */
  deduct(lines: readonly { sku: string; qty: number }[]): void {
    if (!Array.isArray(lines) || lines.length === 0) throw new Error("invalid_stock_lines");
    const need = new Map<string, number>();
    for (const l of lines) {
      if (!l.sku.trim() || !validQty(l.qty, false)) throw new Error(`invalid_stock_qty:${l.sku}`);
      const total = (need.get(l.sku) ?? 0) + l.qty;
      if (!Number.isSafeInteger(total)) throw new Error(`invalid_stock_qty:${l.sku}`);
      need.set(l.sku, total);
    }
    for (const [sku, qty] of need) {
      const it = this.items.get(sku);
      if (!it || it.qty < qty) throw new Error(`insufficient_stock:${sku}`);
    }
    for (const [sku, qty] of need) {
      const it = this.items.get(sku)!;
      this.items.set(sku, { ...it, qty: it.qty - qty });
    }
  }
  lowStock(): StockItem[] { return [...this.items.values()].filter((i) => i.qty <= i.lowThreshold).map((i) => ({ ...i })); }
  get(sku: string): StockItem | undefined { const it = this.items.get(sku); return it ? { ...it } : undefined; }
}
