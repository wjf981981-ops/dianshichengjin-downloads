export interface StockItem {
  readonly sku: string;
  readonly name: string;
  readonly qty: number;
  readonly lowThreshold: number;
}

export class Inventory {
  private readonly items = new Map<string, StockItem>();

  upsert(item: StockItem): void {
    if (item.qty < 0) throw new Error("negative_stock");
    this.items.set(item.sku, item);
  }

  /** Atomic multi-deduct: all or nothing, never negative. */
  deduct(lines: readonly { sku: string; qty: number }[]): void {
    for (const l of lines) {
      const it = this.items.get(l.sku);
      if (!it || it.qty < l.qty) throw new Error(`insufficient_stock:${l.sku}`);
    }
    for (const l of lines) {
      const it = this.items.get(l.sku)!;
      this.items.set(l.sku, { ...it, qty: it.qty - l.qty });
    }
  }

  lowStock(): StockItem[] {
    return [...this.items.values()].filter((i) => i.qty <= i.lowThreshold);
  }

  get(sku: string): StockItem | undefined {
    return this.items.get(sku);
  }
}
