import { test } from "node:test";
import assert from "node:assert/strict";
import { cents, percentOf, formatYuan } from "../src/domain/money";
import { checkout, type Order } from "../src/domain/order";
import { PaymentLedger } from "../src/domain/payment";
import { Inventory } from "../src/domain/inventory";
import { createHandlers, isTrustedSender } from "../src/main/index";

test("inventory duplicate sku cannot go negative; invalid qty rejected", () => {
  const inv = new Inventory();
  inv.upsert({ sku: "rice", name: "大米", qty: 5, lowThreshold: 1 });
  assert.throws(() => inv.deduct([{ sku: "rice", qty: 3 }, { sku: "rice", qty: 3 }]), /insufficient_stock/);
  assert.equal(inv.get("rice")!.qty, 5);
  assert.throws(() => inv.deduct([{ sku: "rice", qty: -1 }]), /invalid_stock_qty/);
  assert.throws(() => inv.deduct([{ sku: "rice", qty: 1.5 }]), /invalid_stock_qty/);
  assert.throws(() => inv.upsert({ sku: "oil", name: "油", qty: 1.5, lowThreshold: 0 }), /invalid_stock_qty/);
  inv.deduct([{ sku: "rice", qty: 2 }, { sku: "rice", qty: 3 }]);
  assert.equal(inv.get("rice")!.qty, 0);
});

test("payment key conflict, duplicate id, refund idempotency", () => {
  const l = new PaymentLedger();
  const p = l.charge({ id: "p1", orderId: "o1", method: "cash", amount: cents(1000), idempotencyKey: "k1" });
  assert.throws(
    () => l.charge({ id: "p2", orderId: "o1", method: "cash", amount: cents(999), idempotencyKey: "k1" }),
    /idempotency_conflict/,
  );
  assert.throws(
    () => l.charge({ id: "p1", orderId: "o2", method: "cash", amount: cents(100), idempotencyKey: "k2" }),
    /duplicate_payment_id/,
  );
  assert.throws(
    () => l.charge({ id: "p3", orderId: "o1", method: "cash", amount: 10.5 as never, idempotencyKey: "k3" }),
    /invalid_cents/,
  );
  const r1 = l.refund(p.id, cents(400), "rk1");
  assert.equal(l.refund(p.id, cents(400), "rk1").refunded, r1.refunded);
  assert.throws(() => l.refund(p.id, cents(401), "rk1"), /idempotency_conflict/);
  assert.equal(l.get(p.id)!.refunded, 400);
});

test("money percent exact, negative/invalid rejected, format", () => {
  assert.equal(percentOf(cents(105), 10), 11);
  assert.equal(percentOf(cents(10000), 12.5), 1250);
  assert.equal(percentOf(cents(Number.MAX_SAFE_INTEGER), 100), Number.MAX_SAFE_INTEGER);
  assert.throws(() => percentOf(cents(-100), 10), /invalid_cents/);
  assert.throws(() => percentOf(cents(100), Number.NaN), /invalid_pct/);
  assert.throws(() => percentOf(cents(100), 10.001), /invalid_pct/);
  assert.equal(formatYuan(cents(-105)), "-1.05");
  assert.equal(formatYuan(cents(5)), "0.05");
});

test("checkout member price above unit price rejected", () => {
  const o: Order = {
    id: "o1", tableId: "A1", status: "served", memberId: "m1", createdAt: 0,
    lines: [{ id: "l1", dishId: "d1", name: "x", unitPrice: cents(1000), memberPrice: cents(1200), qty: 1, status: "served" }],
  };
  assert.throws(() => checkout(o), /invalid_member_price/);
});

test("IPC runtime validation, sender pin, persistent table, refund key", async () => {
  const h = createHandlers();
  await assert.rejects(() => h["payment:charge"]({ orderId: "o1", method: "cash", amount: 10.5 as never, idempotencyKey: "k" }), /invalid_cents/);
  await assert.rejects(() => h["payment:charge"](null as never), /invalid_ipc_request/);
  const p = await h["payment:charge"]({ orderId: "o1", method: "cash", amount: cents(1000), idempotencyKey: "k1" });
  const replay = await h["payment:charge"]({ orderId: "o1", method: "cash", amount: cents(1000), idempotencyKey: "k1" });
  assert.equal(replay.id, p.id);
  const r = await h["payment:refund"]({ paymentId: p.id, amount: cents(1000), idempotencyKey: "rk1" });
  assert.equal(r.status, "refunded");
  assert.equal((await h["payment:refund"]({ paymentId: p.id, amount: cents(1000), idempotencyKey: "rk1" })).status, "refunded");
  const table = { id: "A1", name: "A1", area: "大厅", seats: 4, status: "free" as const };
  assert.equal((await h["table:open"]({ table, orderId: "o1" })).status, "occupied");
  await assert.rejects(() => h["table:open"]({ table, orderId: "o2" }), /illegal_table_transition/);
  assert.equal(isTrustedSender("file:///app/dist/src/renderer/index.html", true), true);
  assert.equal(isTrustedSender("https://evil.example/renderer/index.html", true), false);
  assert.equal(isTrustedSender("file:///app/dist/src/renderer/index.html", false), false);
  assert.equal(isTrustedSender(undefined, true), false);
});
