import { test } from "node:test";
import assert from "node:assert/strict";
import { cents } from "../src/domain/money";
import { PaymentLedger } from "../src/domain/payment";
import { MemberBook } from "../src/domain/member";
import { summarizeDay, dishRanking } from "../src/domain/report";
import { FinanceLedger } from "../src/domain/finance";
import { createHandlers, isTrustedSender } from "../src/main/index";
import type { Order } from "../src/domain/order";

test("refund key mandatory, cross-namespace conflict, member_balance needs member", () => {
  const l = new PaymentLedger();
  const p = l.charge({ id: "p1", orderId: "o1", method: "cash", amount: cents(1000), idempotencyKey: "k1" });
  assert.throws(() => l.refund(p.id, cents(100), ""), /invalid_idempotency_key/);
  assert.throws(() => l.refund(p.id, cents(100), "k1"), /idempotency_conflict/);
  l.refund(p.id, cents(100), "rk1");
  assert.throws(() => l.charge({ id: "p2", orderId: "o1", method: "cash", amount: cents(100), idempotencyKey: "rk1" }), /idempotency_conflict/);
  assert.throws(() => l.charge({ id: "p3", orderId: "o1", method: "member_balance", amount: cents(100), idempotencyKey: "k3" }), /member_id_required/);
  assert.throws(() => l.charge({ id: "p4", orderId: "o1", method: "cash", amount: cents(100), idempotencyKey: "k4", memberId: "m1" }), /member_id_not_allowed/);
});

test("member negative/float spend cannot inflate balance; idempotent recharge/spend; masked find", () => {
  const b = new MemberBook();
  assert.throws(() => b.register("  ", "13800000001"), /invalid_member_name/);
  const m = b.register("张先生", "13800000001");
  assert.throws(() => b.spend(m.id, cents(-100), "n1"), /invalid_cents/);
  assert.throws(() => b.recharge(m.id, 10.5 as never, cents(0), "n2"), /invalid_cents/);
  assert.throws(() => b.recharge(m.id, cents(1000), cents(-1), "n3"), /invalid_cents/);
  assert.equal(b.recharge(m.id, cents(10000), cents(1000), "rc1").balance, 11000);
  assert.equal(b.recharge(m.id, cents(10000), cents(1000), "rc1").balance, 11000);
  assert.throws(() => b.recharge(m.id, cents(9999), cents(1000), "rc1"), /idempotency_conflict/);
  assert.equal(b.spend(m.id, cents(3200), "sp1").balance, 7800);
  assert.equal(b.spend(m.id, cents(3200), "sp1").balance, 7800);
  assert.equal(b.credit(m.id, cents(3200), "cr1").balance, 11000);
  assert.equal(b.credit(m.id, cents(3200), "cr1").balance, 11000);
  assert.throws(() => b.findByPhonePrefix("138"), /invalid_phone_prefix/);
  assert.equal(b.findByPhonePrefix("1380")[0]!.phone, "138****0001");
});

test("report duplicate/invalid rejected, net+avg口径, ranking only paid", () => {
  const o: Order = { id: "o1", tableId: "A1", status: "paid", createdAt: 0, lines: [{ id: "l1", dishId: "d1", name: "x", unitPrice: cents(3600), qty: 2, status: "served" }] };
  const open: Order = { ...o, id: "o2", status: "open" };
  const s = summarizeDay([o, open], [cents(6400)], [cents(400)]);
  assert.equal(s.orders, 1); assert.equal(s.netReceived, 6000); assert.equal(s.avgTicket, 6000);
  assert.throws(() => summarizeDay([o, o], [], []), /duplicate_order/);
  assert.throws(() => summarizeDay([o], [cents(-1)], []), /invalid_cents/);
  assert.throws(() => summarizeDay([o], [10.5 as never], []), /invalid_cents/);
  assert.deepEqual(dishRanking([o, open]), [{ dishId: "d1", qty: 2 }]);
});

test("finance invalid flow and deposit_out cap", () => {
  const l = new FinanceLedger();
  assert.throws(() => l.post({ id: "f1", kind: "bogus" as never, amount: cents(1), at: 0, refId: "x" }), /invalid_flow_kind/);
  assert.throws(() => l.post({ id: "f1", kind: "sale", amount: 1.5 as never, at: 0, refId: "x" }), /invalid_cents/);
  assert.throws(() => l.post({ id: "f1", kind: "deposit_out", amount: cents(100), at: 0, refId: "x" }), /deposit_out_exceeds_held/);
  l.post({ id: "f2", kind: "deposit_in", amount: cents(10000), at: 0, refId: "r1" });
  assert.throws(() => l.post({ id: "f3", kind: "deposit_out", amount: cents(10001), at: 0, refId: "r1" }), /deposit_out_exceeds_held/);
  l.post({ id: "f3", kind: "deposit_out", amount: cents(10000), at: 0, refId: "r1" });
  assert.equal(l.depositHeld(), 0);
});

test("IPC member_balance charge/refund moves balance once; recharge/find channels", async () => {
  const h = createHandlers();
  const m = await h["member:register"]({ name: "张先生", phone: "13800000001" });
  await h["member:recharge"]({ memberId: m.id, amount: cents(10000), bonus: cents(1000), idempotencyKey: "rc1" });
  assert.equal((await h["member:find"]({ phonePrefix: "1380" }))[0]!.balance, 11000);
  await assert.rejects(() => h["payment:charge"]({ orderId: "o1", method: "member_balance", amount: cents(3200), idempotencyKey: "ck1" }), /member_id_required/);
  const p = await h["payment:charge"]({ orderId: "o1", method: "member_balance", amount: cents(3200), idempotencyKey: "ck1", memberId: m.id });
  const replay = await h["payment:charge"]({ orderId: "o1", method: "member_balance", amount: cents(3200), idempotencyKey: "ck1", memberId: m.id });
  assert.equal(replay.id, p.id);
  assert.equal((await h["member:find"]({ phonePrefix: "1380" }))[0]!.balance, 7800);
  await assert.rejects(() => h["payment:charge"]({ orderId: "o1", method: "member_balance", amount: cents(99999), idempotencyKey: "ck2", memberId: m.id }), /insufficient_balance/);
  const r = await h["payment:refund"]({ paymentId: p.id, amount: cents(3200), idempotencyKey: "rk1" });
  assert.equal(r.status, "refunded");
  await h["payment:refund"]({ paymentId: p.id, amount: cents(3200), idempotencyKey: "rk1" });
  assert.equal((await h["member:find"]({ phonePrefix: "1380" }))[0]!.balance, 11000);
  assert.equal(isTrustedSender("file:///evil/renderer/index.html", true, "/app/dist/src/renderer/index.html"), false);
  assert.equal(isTrustedSender("file:///app/dist/src/renderer/index.html", true, "/app/dist/src/renderer/index.html"), true);
});
