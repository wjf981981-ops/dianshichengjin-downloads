import type { Order, CheckoutBreakdown } from "../domain/order";
import type { Payment, PayMethod } from "../domain/payment";
import type { Cents } from "../domain/money";
import type { Member } from "../domain/member";
import type { Table } from "../domain/table";
import type { DaySummary } from "../domain/report";
/** Single typed IPC contract. No generic passthrough; preload exposes only these. */
export interface IpcApi {
  "order:checkout-preview"(req: { order: Order; discountPct?: number }): Promise<CheckoutBreakdown>;
  "payment:charge"(req: { orderId: string; method: PayMethod; amount: Cents; idempotencyKey: string; memberId?: string }): Promise<Payment>;
  "payment:refund"(req: { paymentId: string; amount: Cents; idempotencyKey: string }): Promise<Payment>;
  "member:register"(req: { name: string; phone: string; level?: string }): Promise<Member>;
  "member:recharge"(req: { memberId: string; amount: Cents; bonus?: Cents; idempotencyKey: string }): Promise<Member>;
  "member:spend"(req: { memberId: string; amount: Cents; idempotencyKey: string }): Promise<Member>;
  "member:find"(req: { phonePrefix: string }): Promise<Member[]>;
  "table:open"(req: { table: Table; orderId: string }): Promise<Table>;
  "report:day"(req: { orders: Order[]; received: Cents[]; refunds: Cents[] }): Promise<DaySummary>;
  "app:version"(): Promise<string>;
}
export type IpcChannel = keyof IpcApi;
export const IPC_CHANNELS: readonly IpcChannel[] = [
  "order:checkout-preview", "payment:charge", "payment:refund",
  "member:register", "member:recharge", "member:spend", "member:find",
  "table:open", "report:day", "app:version",
];
