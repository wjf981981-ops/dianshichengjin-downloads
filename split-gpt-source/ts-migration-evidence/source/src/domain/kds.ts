export type KdsDeviceStatus = "pending" | "approved" | "rejected";
export interface KdsDevice { readonly id: string; readonly name: string; readonly status: KdsDeviceStatus; readonly token: string; }
export type KdsTicketStatus = "queued" | "cooking" | "done";
export interface KdsTicket { readonly id: string; readonly orderId: string; readonly station: string; readonly dishName: string; readonly qty: number; readonly status: KdsTicketStatus; }
/** Token is never null: rejected/revoked devices hold "" (mirrors NOT NULL DEFAULT ''). */
export class KdsRegistry {
  private readonly devices = new Map<string, KdsDevice>();
  private readonly tickets = new Map<string, KdsTicket>();
  register(id: string, name: string): KdsDevice { const d: KdsDevice = { id, name, status: "pending", token: "" }; this.devices.set(id, d); return d; }
  approve(id: string, token: string): KdsDevice { if (!token) throw new Error("empty_token"); return this.set(id, "approved", token); }
  reject(id: string): KdsDevice { if (!id) throw new Error("empty_device_id"); if (!this.devices.has(id)) this.devices.set(id, { id, name: "", status: "rejected", token: "" }); return this.set(id, "rejected", ""); }
  revoke(id: string): KdsDevice { return this.set(id, "rejected", ""); }
  tokenValid(id: string, token: string): boolean { const d = this.devices.get(id); return !!d && d.status === "approved" && token !== "" && d.token === token; }
  enqueue(t: KdsTicket): KdsTicket { this.tickets.set(t.id, t); return t; }
  advance(id: string): KdsTicket { const t = this.tickets.get(id); if (!t) throw new Error(`ticket_not_found:${id}`); const next: KdsTicketStatus = t.status === "queued" ? "cooking" : "done"; const n = { ...t, status: next }; this.tickets.set(id, n); return n; }
  private set(id: string, status: KdsDeviceStatus, token: string): KdsDevice { const d = this.devices.get(id); if (!d) throw new Error(`device_not_found:${id}`); const n = { ...d, status, token }; this.devices.set(id, n); return n; }
}
