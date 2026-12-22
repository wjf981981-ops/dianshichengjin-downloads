export type ReservationStatus = "booked" | "seated" | "cancelled" | "no_show";
export interface Reservation { readonly id: string; readonly tableId: string; readonly guest: string; readonly phone: string; readonly partySize: number; readonly at: number; readonly status: ReservationStatus; }
export class ReservationBook {
  private readonly items = new Map<string, Reservation>();
  book(r: Reservation): Reservation {
    if (r.partySize <= 0) throw new Error("invalid_party_size");
    for (const x of this.items.values()) if (x.tableId === r.tableId && x.status === "booked" && Math.abs(x.at - r.at) < 2 * 3600_000) throw new Error("table_reserved_conflict");
    this.items.set(r.id, r); return r;
  }
  setStatus(id: string, status: ReservationStatus): Reservation {
    const r = this.items.get(id); if (!r) throw new Error(`reservation_not_found:${id}`);
    if (r.status !== "booked") throw new Error(`illegal_reservation_transition:${r.status}->${status}`);
    const n = { ...r, status }; this.items.set(id, n); return n;
  }
  upcoming(now: number): Reservation[] { return [...this.items.values()].filter((r) => r.status === "booked" && r.at >= now).sort((a, b) => a.at - b.at); }
}
