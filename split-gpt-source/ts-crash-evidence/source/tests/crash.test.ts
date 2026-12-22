import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHandlers } from "../src/main/index";
import { MemberBook } from "../src/domain/member";
import { PaymentLedger } from "../src/domain/payment";
import { cents } from "../src/domain/money";

const dir = () => mkdtempSync(join(tmpdir(), "dscj-crash-"));

test("crash recovery: restart restores money state, retries replay exactly once", async () => {
  const file = join(dir(), "state.json");
  const h1 = createHandlers(new PaymentLedger(), new MemberBook(), undefined, file);
  const m = await h1["member:register"]({ name: "张三", phone: "13800001111" });
  await h1["member:recharge"]({ memberId: m.id, amount: cents(10000), bonus: cents(1000), idempotencyKey: "rc1" });
  const pay = await h1["payment:charge"]({ orderId: "o1", method: "member_balance", amount: cents(3200), idempotencyKey: "ch1", memberId: m.id });
  const refunded = await h1["payment:refund"]({ paymentId: pay.id, amount: cents(1200), idempotencyKey: "rf1" });
  assert.equal(refunded.refunded, 1200);
  await h1["table:open"]({ table: { id: "A1", name: "A1", area: "大厅", seats: 4, status: "free" }, orderId: "o1" });
  // Simulate crash: brand-new process state, same durable file.
  const h2 = createHandlers(new PaymentLedger(), new MemberBook(), undefined, file);
  const found = await h2["member:find"]({ phonePrefix: "1380" });
  assert.equal(found[0]?.balance, 11000 - 3200 + 1200);
  // Retry every acknowledged operation with its original key: no double-apply.
  await h2["member:recharge"]({ memberId: m.id, amount: cents(10000), bonus: cents(1000), idempotencyKey: "rc1" });
  const pay2 = await h2["payment:charge"]({ orderId: "o1", method: "member_balance", amount: cents(3200), idempotencyKey: "ch1", memberId: m.id });
  assert.equal(pay2.id, pay.id);
  const rf2 = await h2["payment:refund"]({ paymentId: pay.id, amount: cents(1200), idempotencyKey: "rf1" });
  assert.equal(rf2.refunded, 1200);
  const after = await h2["member:find"]({ phonePrefix: "1380" });
  assert.equal(after[0]?.balance, 9000);
  // Table-open retry after crash replays instead of illegal transition.
  const t = await h2["table:open"]({ table: { id: "A1", name: "A1", area: "大厅", seats: 4, status: "free" }, orderId: "o1" });
  assert.equal(t.status, "occupied");
  // New payment after restart must not reuse an id.
  const pay3 = await h2["payment:charge"]({ orderId: "o2", method: "cash", amount: cents(500), idempotencyKey: "ch2" });
  assert.notEqual(pay3.id, pay.id);
});

test("disk failure rolls the whole transaction back in memory", async () => {
  const d = dir();
  const blocker = join(d, "blocker");
  writeFileSync(blocker, "x"); // state file under a regular file: save must fail
  const h = createHandlers(new PaymentLedger(), new MemberBook(), undefined, join(blocker, "state.json"));
  await assert.rejects(() => h["member:register"]({ name: "李四", phone: "13900002222" }));
  assert.deepEqual(await h["member:find"]({ phonePrefix: "1390" }), []); // not half-registered
});

test("corrupt or tampered state file is a hard error, never an empty start", async () => {
  const file = join(dir(), "state.json");
  const h1 = createHandlers(new PaymentLedger(), new MemberBook(), undefined, file);
  await h1["member:register"]({ name: "王五", phone: "13700003333" });
  const raw = readFileSync(file, "utf8");
  writeFileSync(file, raw.replace("王五", "王六")); // checksum now mismatches
  assert.throws(() => createHandlers(new PaymentLedger(), new MemberBook(), undefined, file), /state_corrupt/);
  writeFileSync(file, "not json");
  assert.throws(() => createHandlers(new PaymentLedger(), new MemberBook(), undefined, file), /state_corrupt/);
});

test("business layer requires idempotency keys for money moves", () => {
  const b = new MemberBook();
  const m = b.register("赵六", "13600004444");
  assert.throws(() => b.recharge(m.id, cents(1000), cents(0), undefined as never), /invalid_idempotency_key/);
  assert.throws(() => b.spend(m.id, cents(100), "" as never), /invalid_idempotency_key/);
});

test("snapshot import rejects inconsistent money state", () => {
  const l = new PaymentLedger();
  const p = l.charge({ id: "p1", orderId: "o1", method: "cash", amount: cents(1000), idempotencyKey: "k1" });
  l.refund(p.id, cents(400), "r1");
  const state = l.exportState();
  const bad = JSON.parse(JSON.stringify(state)) as typeof state;
  bad.payments[0] = { ...bad.payments[0]!, refunded: cents(999) }; // refund records sum to 400
  assert.throws(() => new PaymentLedger().importState(bad), /invalid_state/);
  const ok = new PaymentLedger();
  ok.importState(state);
  assert.equal(ok.refund(p.id, cents(400), "r1").refunded, 400); // replay after restore
});
