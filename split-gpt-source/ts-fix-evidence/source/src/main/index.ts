import { checkout, type Order } from "../domain/order";
import { PaymentLedger, PAY_METHODS, type PayMethod } from "../domain/payment";
import { assertCents, cents, type Cents } from "../domain/money";
import type { IpcApi, IpcChannel } from "../shared/ipc";
import { MemberBook } from "../domain/member";
import { TableBoard, type Table, type TableStatus } from "../domain/table";
import { summarizeDay } from "../domain/report";

/** Runtime IPC validation: types are erased at the boundary, never trust req. */
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => {
  if (typeof v !== "object" || v === null || Array.isArray(v)) throw new Error("invalid_ipc_request");
  return v as Obj;
};
const str = (v: unknown, f: string): string => {
  if (typeof v !== "string" || !v.trim() || v.length > 256) throw new Error(`invalid_${f}`);
  return v;
};
const money = (v: unknown, min: number): Cents => {
  if (typeof v !== "number") throw new Error("invalid_cents");
  return assertCents(v, { min });
};
const arr = (v: unknown, f: string, max = 10000): unknown[] => {
  if (!Array.isArray(v) || v.length > max) throw new Error(`invalid_${f}`);
  return v;
};
function validOrder(v: unknown): Order {
  const o = obj(v);
  str(o.id, "order_id"); str(o.tableId, "table_id");
  if (!["open", "sent", "served", "paid", "refunded", "cancelled"].includes(o.status as string)) throw new Error("invalid_order_status");
  if (typeof o.createdAt !== "number" || !Number.isFinite(o.createdAt)) throw new Error("invalid_created_at");
  if (o.memberId !== undefined) str(o.memberId, "member_id");
  for (const lv of arr(o.lines, "order_lines", 2000)) {
    const l = obj(lv);
    str(l.id, "line_id"); str(l.dishId, "dish_id"); str(l.name, "dish_name");
    money(l.unitPrice, 0);
    if (l.memberPrice !== undefined) money(l.memberPrice, 0);
    if (!Number.isSafeInteger(l.qty) || (l.qty as number) <= 0) throw new Error("invalid_qty");
    if (!["pending", "sent", "served", "returned"].includes(l.status as string)) throw new Error("invalid_line_status");
  }
  return v as Order;
}
function validTable(v: unknown): Table {
  const t = obj(v);
  str(t.id, "table_id"); str(t.name, "table_name"); str(t.area, "table_area");
  if (!Number.isSafeInteger(t.seats) || (t.seats as number) <= 0) throw new Error("invalid_seats");
  if (!["free", "occupied", "prebill", "reserved", "paid"].includes(t.status as TableStatus)) throw new Error("invalid_table_status");
  return v as Table;
}
/** Only the local renderer main frame may call IPC; remote/subframe/missing rejected. */
export function isTrustedSender(url: string | undefined, isMainFrame: boolean): boolean {
  if (!isMainFrame || !url) return false;
  try {
    const u = new URL(url);
    return u.protocol === "file:" && decodeURIComponent(u.pathname).endsWith("/renderer/index.html");
  } catch { return false; }
}

export function createHandlers(
  ledger = new PaymentLedger(), members = new MemberBook(), tables = new TableBoard(),
): IpcApi {
  let seq = 0;
  const chargeIds = new Map<string, string>();
  return {
    "order:checkout-preview": async (req) => {
      const r = obj(req);
      const pct = r.discountPct === undefined ? 0 : r.discountPct;
      if (typeof pct !== "number") throw new Error("invalid_pct");
      return checkout(validOrder(r.order), pct);
    },
    "payment:charge": async (req) => {
      const r = obj(req);
      const key = str(r.idempotencyKey, "idempotency_key");
      if (!PAY_METHODS.includes(r.method as PayMethod)) throw new Error("invalid_pay_method");
      const amount = money(r.amount, 1);
      const orderId = str(r.orderId, "order_id");
      // Reuse the original payment id on idempotent replay; seq only for new keys.
      const id = chargeIds.get(key) ?? `pay-${++seq}`;
      const payment = ledger.charge({ id, orderId, method: r.method as PayMethod, amount, idempotencyKey: key });
      chargeIds.set(key, payment.id);
      return payment;
    },
    "payment:refund": async (req) => {
      const r = obj(req);
      return ledger.refund(str(r.paymentId, "payment_id"), money(r.amount, 1), str(r.idempotencyKey, "idempotency_key"));
    },
    "member:register": async (req) => { const r = obj(req); return members.register(str(r.name, "name"), str(r.phone, "phone")); },
    "member:recharge": async (req) => { const r = obj(req); return members.recharge(str(r.memberId, "member_id"), money(r.amount, 1)); },
    "table:open": async (req) => {
      const r = obj(req);
      const table = validTable(r.table);
      // Persistent board: never let a caller-supplied snapshot reset an occupied table.
      if (!tables.get(table.id)) tables.upsert(table);
      return tables.open(table.id, str(r.orderId, "order_id"));
    },
    "report:day": async (req) => {
      const r = obj(req);
      return summarizeDay(
        arr(r.orders, "orders").map(validOrder),
        arr(r.received, "received").map((v) => money(v, 0)),
        arr(r.refunds, "refunds").map((v) => money(v, 0)),
      );
    },
    "app:version": async () => "2.0.0-alpha.2",
  };
}

export async function startElectron(): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const electron = require("electron") as typeof import("electron");
  const handlers = createHandlers();
  for (const channel of Object.keys(handlers) as IpcChannel[]) {
    electron.ipcMain.handle(channel, (e, req) => {
      const ev = e as { senderFrame?: { url?: string; parent?: unknown } | null };
      const frame = ev.senderFrame;
      if (!isTrustedSender(frame?.url, !!frame && !frame.parent)) throw new Error("ipc_not_allowed");
      return (handlers[channel] as (r: unknown) => Promise<unknown>)(req);
    });
  }
  await electron.app.whenReady();
  const win = new electron.BrowserWindow({
    width: 1440, height: 900,
    webPreferences: { preload: `${__dirname}/../preload/index.js`, contextIsolation: true, nodeIntegration: false },
  });
  await win.loadFile(`${__dirname}/../renderer/index.html`);
}
if (require.main === module && process.versions.electron) void startElectron();
