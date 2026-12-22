import { test } from "node:test";
import assert from "node:assert/strict";
import { cents } from "../src/domain/money";
import { PaymentLedger } from "../src/domain/payment";
import { MemberBook } from "../src/domain/member";
import { summarizeDay, dishRanking } from "../src/domain/report";
import { createHandlers } from "../src/main/index";
import type { Order } from "../src/domain/order";

test("P0 refund replay returns current state, not stale snapshot", () => {
  const l = new PaymentLedger();
  const p = l.charge({ id: "p1", orderId: "o1", method: "cash", amount: cents(1000), idempotencyKey: "k1" });
  l.refund(p.id, cents(300), "rk1");
  l.refund(p.id, cents(700), "rk2");
  const replay = l.refund(p.id, cents(300), "rk1");
  assert.equal(replay.refunded, 1000);
  assert.equal(replay.status, "refunded");
});

test("P0 member refund claws back points, no charge/refund farming", async () => {
  const h = createHandlers();
  const m = await h["member:register"]({ name: "张先生", phone: "13800000001" });
  await h["member:recharge"]({ memberId: m.id, amount: cents(10000), idempotencyKey: "rc1" });
  const p = await h["payment:charge"]({ orderId: "o1", method: "member_balance", amount: cents(3200), idempotencyKey: "ck1", memberId: m.id });
  assert.equal((await h["member:find"]({ phonePrefix: "1380" }))[0]!.points, 32);
  await h["payment:refund"]({ paymentId: p.id, amount: cents(3200), idempotencyKey: "rk1" });
  const after = (await h["member:find"]({ phonePrefix: "1380" }))[0]!;
  assert.equal(after.balance, 10000);
  assert.equal(after.points, 0);
});

test("P0 refund to missing member fails before committing refund", async () => {
  const ledger = new PaymentLedger();
  const p = ledger.charge({ id: "p1", orderId: "o1", method: "member_balance", amount: cents(1000), idempotencyKey: "k1", memberId: "m-ghost" });
  const h = createHandlers(ledger, new MemberBook());
  await assert.rejects(() => h["payment:refund"]({ paymentId: p.id, amount: cents(1000), idempotencyKey: "rk1" }), /member_not_found/);
  assert.equal(ledger.get(p.id)!.refunded, 0);
  assert.equal(ledger.get(p.id)!.status, "paid");
});

test("P0 over-long idempotency key fails fast on every channel", async () => {
  const h = createHandlers();
  const m = await h["member:register"]({ name: "张先生", phone: "13800000001" });
  const long = "x".repeat(101);
  await assert.rejects(() => h["member:recharge"]({ memberId: m.id, amount: cents(100), idempotencyKey: long }), /invalid_idempotency_key/);
  await assert.rejects(() => h["payment:charge"]({ orderId: "o1", method: "cash", amount: cents(100), idempotencyKey: long }), /invalid_idempotency_key/);
  const okKey = "y".repeat(100);
  await h["member:recharge"]({ memberId: m.id, amount: cents(10000), idempotencyKey: "rc1" });
  const p = await h["payment:charge"]({ orderId: "o1", method: "member_balance", amount: cents(500), idempotencyKey: okKey, memberId: m.id });
  await h["payment:refund"]({ paymentId: p.id, amount: cents(500), idempotencyKey: okKey.replaceAll("y", "z") });
  assert.equal((await h["member:find"]({ phonePrefix: "1380" }))[0]!.balance, 10000);
});

test("P0 report refunds cannot exceed received; ranking excludes refunded", () => {
  const o: Order = { id: "o1", tableId: "A1", status: "paid", createdAt: 0, lines: [{ id: "l1", dishId: "d1", name: "x", unitPrice: cents(3600), qty: 2, status: "served" }] };
  assert.throws(() => summarizeDay([o], [cents(100)], [cents(101)]), /refunds_exceed_received/);
  assert.deepEqual(dishRanking([{ ...o, status: "refunded" }]), []);
  assert.deepEqual(dishRanking([o]), [{ dishId: "d1", qty: 2 }]);
});
