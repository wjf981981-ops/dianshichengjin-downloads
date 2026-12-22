import { checkout } from "../domain/order";
import { PaymentLedger } from "../domain/payment";
import { cents } from "../domain/money";
import type { IpcApi, IpcChannel } from "../shared/ipc";
import { MemberBook } from "../domain/member";
import { TableBoard } from "../domain/table";
import { summarizeDay } from "../domain/report";

/**
 * Electron main entry (skeleton). Electron is loaded lazily so domain/IPC
 * handlers stay unit-testable in plain Node without the Electron binary.
 */
export function createHandlers(ledger = new PaymentLedger(), members = new MemberBook()): IpcApi {
  let seq = 0;
  return {
    "order:checkout-preview": async ({ order, discountPct }) => checkout(order, discountPct ?? 0),
    "payment:charge": async (req) => ledger.charge({ id: `pay-${++seq}`, ...req }),
    "payment:refund": async ({ paymentId, amount }) => ledger.refund(paymentId, cents(amount)),
    "member:register": async ({ name, phone }) => members.register(name, phone),
    "member:recharge": async ({ memberId, amount }) => members.recharge(memberId, cents(amount)),
    "table:open": async ({ table, orderId }) => { const b = new TableBoard(); b.upsert(table); return b.open(table.id, orderId); },
    "report:day": async ({ orders, received, refunds }) => summarizeDay(orders, received, refunds),
    "app:version": async () => "2.0.0-alpha.2",
  };
}

export async function startElectron(): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const electron = require("electron") as typeof import("electron");
  const handlers = createHandlers();
  for (const channel of Object.keys(handlers) as IpcChannel[]) {
    electron.ipcMain.handle(channel, (_e, req) =>
      (handlers[channel] as (r: unknown) => Promise<unknown>)(req),
    );
  }
  await electron.app.whenReady();
  const win = new electron.BrowserWindow({
    width: 1440,
    height: 900,
    webPreferences: { preload: `${__dirname}/../preload/index.js`, contextIsolation: true, nodeIntegration: false },
  });
  await win.loadFile(`${__dirname}/../renderer/index.html`);
}

if (require.main === module && process.versions.electron) {
  void startElectron();
}
