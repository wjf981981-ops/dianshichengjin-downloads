import { test } from "node:test";
import assert from "node:assert/strict";
import { cents } from "../src/domain/money";
import { TableBoard } from "../src/domain/table";
import { Menu } from "../src/domain/menu";
import { MemberBook } from "../src/domain/member";
import { CouponBook } from "../src/domain/coupon";
import { ReservationBook } from "../src/domain/reservation";
import { KdsRegistry } from "../src/domain/kds";
import { summarizeDay, dishRanking } from "../src/domain/report";
import { can, visibleModules } from "../src/domain/staff";
import { activitySaving, rechargeBonus } from "../src/domain/marketing";
import { FinanceLedger } from "../src/domain/finance";
import { advanceTakeout, takeoutNet } from "../src/domain/takeout";
import { assertRestorable } from "../src/domain/backup";
import type { Order } from "../src/domain/order";

test("table lifecycle", () => {
  const b = new TableBoard();
  b.upsert({ id: "A1", name: "A1", area: "大厅", seats: 4, status: "free" });
  assert.equal(b.open("A1", "o1").status, "occupied");
  assert.equal(b.close("A1").status, "free");
  assert.throws(() => b.close("A1"), /illegal_table_transition/);
});
test("menu soldout + pinyin search", () => {
  const m = new Menu();
  m.upsert({ id: "d1", name: "宫保鸡丁", category: "热菜", price: cents(3600), soldOut: false, pinyin: "gbjd" });
  assert.equal(m.search("gb").length, 1);
  m.setSoldOut("d1", true);
  assert.throws(() => m.orderable("d1"), /sold_out/);
});
test("member 6-digit card, recharge bonus, spend points", () => {
  const book = new MemberBook();
  const m = book.register("张先生", "13800000001");
  assert.equal(m.cardNo, "100001");
  assert.equal(book.recharge(m.id, cents(50000), cents(3000), "mig-rc").balance, 53000);
  const after = book.spend(m.id, cents(3200), "mig-sp");
  assert.equal(after.balance, 49800); assert.equal(after.points, 32);
  assert.throws(() => book.spend(m.id, cents(999999), "mig-sp2"), /insufficient_balance/);
});
test("coupon threshold/expiry/once", () => {
  const book = new CouponBook();
  book.issue({ id: "c1", memberId: "m1", face: cents(1000), threshold: cents(5000), expiresAt: 2000 });
  assert.throws(() => book.redeem("c1", cents(4000), 1000), /threshold/);
  assert.equal(book.redeem("c1", cents(6000), 1000), 1000);
  assert.throws(() => book.redeem("c1", cents(6000), 1000), /coupon_used/);
});
test("reservation conflict window", () => {
  const book = new ReservationBook();
  book.book({ id: "r1", tableId: "A1", guest: "李", phone: "13800000002", partySize: 4, at: 10000000, status: "booked" });
  assert.throws(() => book.book({ id: "r2", tableId: "A1", guest: "王", phone: "13800000003", partySize: 2, at: 11000000, status: "booked" }), /conflict/);
  assert.equal(book.setStatus("r1", "seated").status, "seated");
});
test("kds reject clears token to empty string", () => {
  const k = new KdsRegistry();
  k.register("dev1", "后厨1"); k.approve("dev1", "tok");
  assert.equal(k.tokenValid("dev1", "tok"), true);
  const r = k.reject("dev1");
  assert.equal(r.status, "rejected"); assert.equal(r.token, "");
  assert.equal(k.tokenValid("dev1", "tok"), false);
  assert.equal(k.reject("dev1").status, "rejected");
});
test("report turnover vs received口径", () => {
  const o: Order = { id: "o1", tableId: "A1", status: "paid", createdAt: 0, lines: [{ id: "l1", dishId: "d1", name: "宫保鸡丁", unitPrice: cents(3600), qty: 2, status: "served" }] };
  const s = summarizeDay([o], [cents(6400)], [cents(0)]);
  assert.equal(s.turnover, 7200); assert.equal(s.received, 6400); assert.equal(s.avgTicket, 6400);
  assert.deepEqual(dishRanking([o]), [{ dishId: "d1", qty: 2 }]);
});
test("staff permissions, member export boss only", () => {
  assert.equal(can({ id: "1", name: "罗夏", role: "boss", enabled: true }, "member_export"), true);
  assert.equal(can({ id: "2", name: "店员", role: "cashier", enabled: true }, "member_export"), false);
  assert.ok(!visibleModules("cashier").includes("会员"));
});
test("marketing saving + recharge bonus", () => {
  const a = { id: "a1", kind: "discount_pct" as const, value: 10, threshold: cents(5000), startsAt: 0, endsAt: 9999, enabled: true };
  assert.equal(activitySaving(a, cents(6000), 100), 600);
  const b = { ...a, kind: "recharge_bonus" as const, value: 3000, threshold: cents(50000) };
  assert.equal(rechargeBonus(b, cents(50000), 100), 3000);
});
test("finance ledger reconcile + deposit", () => {
  const l = new FinanceLedger();
  l.post({ id: "f1", kind: "sale", amount: cents(6400), at: 0, refId: "o1" });
  l.post({ id: "f2", kind: "deposit_in", amount: cents(10000), at: 0, refId: "r1" });
  assert.equal(l.depositHeld(), 10000);
  assert.equal(l.reconcile(cents(6400)).ok, true);
  assert.equal(l.reconcile(cents(6000)).diff, 400);
  assert.throws(() => l.post({ id: "f1", kind: "sale", amount: cents(1), at: 0, refId: "x" }), /duplicate_flow/);
});
test("takeout flow + net", () => {
  const o = { id: "t1", platform: "meituan" as const, status: "new" as const, amount: cents(5000), platformFee: cents(800) };
  assert.equal(takeoutNet(o), 4200);
  assert.equal(advanceTakeout(o, "accepted").status, "accepted");
  assert.throws(() => advanceTakeout(o, "done"), /illegal_takeout/);
});
test("backup schema_too_new not masked", () => {
  const sha = "a".repeat(64);
  assert.throws(() => assertRestorable({ schemaVersion: 99, createdAt: 0, encrypted: true, sha256: sha }), /schema_too_new/);
  assertRestorable({ schemaVersion: 3, createdAt: 0, encrypted: true, sha256: sha });
});
