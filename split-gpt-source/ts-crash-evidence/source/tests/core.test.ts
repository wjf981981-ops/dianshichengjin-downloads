import { test } from "node:test";
import assert from "node:assert/strict";
import { cents } from "../src/domain/money";
import { checkout, transition, type Order } from "../src/domain/order";
import { PaymentLedger } from "../src/domain/payment";
import { Inventory } from "../src/domain/inventory";
import { renderPrintJob } from "../src/domain/print";
import { createHandlers } from "../src/main/index";
import { buildBridge } from "../src/preload/index";
import { IPC_CHANNELS } from "../src/shared/ipc";

const order: Order = {
  id: "o1", tableId: "A1", status: "served", memberId: "m1", createdAt: 0,
  lines: [
    { id: "l1", dishId: "d1", name: "宫保鸡丁", unitPrice: cents(3600), memberPrice: cents(3200), qty: 2, status: "served" },
    { id: "l2", dishId: "d2", name: "口水鸡", unitPrice: cents(3600), memberPrice: cents(2990), qty: 1, status: "returned" },
  ],
};

test("checkout member price + discount in cents", () => {
  const b = checkout(order, 10);
  assert.equal(b.subtotal, 7200);
  assert.equal(b.memberSaving, 800);
  assert.equal(b.discount, 640);
  assert.equal(b.payable, 5760);
});

test("order state machine rejects illegal transition", () => {
  assert.equal(transition(order, "paid").status, "paid");
  assert.throws(() => transition(order, "open"), /illegal_transition/);
});

test("payment idempotency + partial refund cap", () => {
  const l = new PaymentLedger();
  const p1 = l.charge({ id: "p1", orderId: "o1", method: "wechat", amount: cents(5760), idempotencyKey: "k1" });
  const p2 = l.charge({ id: "p2", orderId: "o1", method: "wechat", amount: cents(5760), idempotencyKey: "k1" });
  assert.equal(p1.id, p2.id);
  assert.equal(l.refund("p1", cents(1000), "rk-a").status, "partially_refunded");
  assert.throws(() => l.refund("p1", cents(99999), "rk-b"), /refund_exceeds_paid/);
  assert.equal(l.refund("p1", cents(4760), "rk-c").status, "refunded");
});

test("inventory atomic deduct", () => {
  const inv = new Inventory();
  inv.upsert({ sku: "rice", name: "大米", qty: 5, lowThreshold: 2 });
  assert.throws(() => inv.deduct([{ sku: "rice", qty: 3 }, { sku: "oil", qty: 1 }]), /insufficient_stock/);
  assert.equal(inv.get("rice")!.qty, 5);
  inv.deduct([{ sku: "rice", qty: 3 }]);
  assert.equal(inv.lowStock().length, 1);
});

test("print receipt excludes returned lines", () => {
  const job = renderPrintJob("receipt", order);
  assert.match(job.body, /宫保鸡丁 x2/);
  assert.doesNotMatch(job.body, /口水鸡/);
});

test("IPC handlers + preload whitelist", async () => {
  const h = createHandlers();
  assert.equal(await h["app:version"](), "2.0.0-alpha.5");
  const bridge = buildBridge(async (ch) => ch);
  assert.deepEqual(Object.keys(bridge).sort(), [...IPC_CHANNELS].sort());
});
