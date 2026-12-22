import { Order, checkout } from "./order";
import { formatYuan } from "./money";

export type PrintKind = "kitchen" | "receipt" | "prebill";
export interface PrintJob {
  readonly id: string;
  readonly kind: PrintKind;
  readonly orderId: string;
  readonly body: string;
  readonly attempts: number;
}

/** Pure rendering; device I/O lives in main/print-agent behind this contract. */
export function renderPrintJob(kind: PrintKind, order: Order): PrintJob {
  const lines = order.lines
    .filter((l) => l.status !== "returned")
    .map((l) => `${l.name} x${l.qty}  ${formatYuan(l.unitPrice)}`);
  const total = kind === "kitchen" ? [] : [`合计 ${formatYuan(checkout(order).payable)}`];
  return {
    id: `${kind}-${order.id}`,
    kind,
    orderId: order.id,
    body: [`桌台 ${order.tableId}`, ...lines, ...total].join("\n"),
    attempts: 0,
  };
}
