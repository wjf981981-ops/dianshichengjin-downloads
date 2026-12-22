import type { Cents } from "./money";
export interface Dish { readonly id: string; readonly name: string; readonly category: string; readonly price: Cents; readonly memberPrice?: Cents; readonly soldOut: boolean; readonly pinyin: string; }
export class Menu {
  private readonly dishes = new Map<string, Dish>();
  upsert(d: Dish): void { if (d.price < 0) throw new Error("invalid_price"); this.dishes.set(d.id, d); }
  setSoldOut(id: string, soldOut: boolean): Dish { const d = this.must(id); const n = { ...d, soldOut }; this.dishes.set(id, n); return n; }
  orderable(id: string): Dish { const d = this.must(id); if (d.soldOut) throw new Error(`sold_out:${id}`); return d; }
  search(q: string): Dish[] { const s = q.trim().toLowerCase(); if (!s) return [...this.dishes.values()]; return [...this.dishes.values()].filter((d) => d.name.includes(s) || d.pinyin.toLowerCase().startsWith(s)); }
  categories(): string[] { return [...new Set([...this.dishes.values()].map((d) => d.category))]; }
  private must(id: string): Dish { const d = this.dishes.get(id); if (!d) throw new Error(`dish_not_found:${id}`); return d; }
}
