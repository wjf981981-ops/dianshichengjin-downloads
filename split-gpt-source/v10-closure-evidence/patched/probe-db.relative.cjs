'use strict';
/* audit189 db.js probe: temp DB only, asserts fixed behaviour */
const fs = require('fs'), os = require('os'), path = require('path');
const APP = process.argv[2]; if(!APP){console.error('usage: probe-db.relative.cjs <app/database dir>');process.exit(2)}
/* app内 better-sqlite3 为 Windows 二进制, 本机用 node:sqlite 适配同接口 */
const { DatabaseSync, backup: sqliteBackup } = require('node:sqlite');
class Database {
  constructor(file) { this.db = new DatabaseSync(file); }
  pragma(sql, opt) {
    if (/=/.test(sql)) { try { this.db.exec('PRAGMA ' + sql); } catch (e) {} return []; }
    const rows = this.db.prepare('PRAGMA ' + sql).all();
    if (opt && opt.simple) return rows.length ? Object.values(rows[0])[0] : undefined;
    return rows;
  }
  exec(sql) { this.db.exec(sql); }
  prepare(sql) { const st = this.db.prepare(sql); return {
    get: (...a) => st.get(...a), all: (...a) => st.all(...a),
    run: (...a) => { const r = st.run(...a);
      return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) }; } }; }
  transaction(fn) {
    const run = mode => (...a) => { this.db.exec(mode === 'immediate' ? 'BEGIN IMMEDIATE' : 'BEGIN');
      try { const r = fn(...a); this.db.exec('COMMIT'); return r; }
      catch (e) { try { this.db.exec('ROLLBACK'); } catch (_) {} throw e; } };
    const f = run('deferred'); f.immediate = run('immediate'); return f;
  }
  backup(dest) { return sqliteBackup(this.db, dest); }
  close() { this.db.close(); }
}
const { createDb } = require(path.join(APP, 'db.js'));
let pass = 0, fail = 0; const fails = [];
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; fails.push(name); console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); }
}
function fresh(tag) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit189-' + tag + '-'));
  const db = createDb({ dataDir: dir, Database });
  if (!db.ok) throw new Error('createDb failed ' + JSON.stringify(db));
  return { dir, db };
}
function raw(dir) { return new Database(path.join(dir, '点石成金.db')); }
function seed(db, key, state) {
  const r = db.save(key, JSON.stringify(state), 0, 'probe', true);
  if (!r.ok) throw new Error('seed save failed ' + JSON.stringify(r));
  return r;
}
function loadState(db, key) { const r = db.load(key); return JSON.parse(r.payload); }

(async () => {
  /* ---- 1+3 small-state cross redeem: negative reject, normal, idempotent ---- */
  {
    const { dir, db } = fresh('redeem');
    seed(db, 'pcpos_v1', { members: [{ id: 'm1', name: '张三', phone: '13800000001', cardNo: '100001', balance: 100, points: 500, coupons: [{ id: 'c1', name: '券' }], cards: [{ id: 'k1', name: '次卡', usesLeft: 2 }] }],
      memberLedger: [], inventory: [] });
    seed(db, 'pcpos_test_v1', { members: [], memberLedger: [], inventory: [] });
    let r = db.mmCrossMemberQuery('13800000001');
    ok('query small-state finds member', r.ok && r.members.length === 1 && r.members[0].balance === 100, r);
    r = db.mmCrossMemberRedeem({ redeemId: 'neg-amt', phone: '13800000001', amount: -50 });
    ok('redeem negative amount rejected', !r.ok, r);
    r = db.mmCrossMemberRedeem({ redeemId: 'neg-pts', phone: '13800000001', points: -200 });
    ok('redeem negative points rejected', !r.ok, r);
    r = db.mmCrossMemberRedeem({ redeemId: 'neg-str', phone: '13800000001', amount: '-1' });
    ok('redeem negative string amount rejected', !r.ok, r);
    r = db.mmCrossMemberRedeem({ redeemId: 'inf', phone: '13800000001', amount: Infinity });
    ok('redeem Infinity amount rejected', !r.ok, r);
    r = db.mmCrossMemberRedeem({ redeemId: 'empty', phone: '13800000001' });
    ok('redeem empty rejected', !r.ok, r);
    let st = loadState(db, 'pcpos_v1');
    ok('balance/points unchanged after negatives', st.members[0].balance === 100 && st.members[0].points === 500, st.members[0]);
    ok('no ledger after negatives', (st.memberLedger || []).length === 0, st.memberLedger);
    r = db.mmCrossMemberRedeem({ redeemId: 'good1', phone: '13800000001', amount: 30.5, points: 100, couponId: 'c1', cardId: 'k1', fromStoreKey: 'pcpos_test_v1' });
    ok('redeem normal ok', r.ok && r.balance === 69.5 && r.points === 400 && r.couponUsed && r.cardUsesLeft === 1, r);
    r = db.mmCrossMemberRedeem({ redeemId: 'good1', phone: '13800000001', amount: 30.5, points: 100 });
    ok('redeem duplicate idempotent', r.ok && r.duplicate === true, r);
    st = loadState(db, 'pcpos_v1');
    ok('duplicate did not double-deduct', st.members[0].balance === 69.5 && st.members[0].points === 400, st.members[0]);
    ok('ledger one cross entry', st.memberLedger.filter(x => x.id === 'cross-good1').length === 1, st.memberLedger);
    /* wrong storeKey must not fall back to other store */
    r = db.mmCrossMemberRedeem({ redeemId: 'wrong-store', phone: '13800000001', storeKey: 'pcpos_test_v1', amount: 1 });
    ok('redeem wrong storeKey rejected (no fallback)', !r.ok, r);
    /* atomicity: abort idempotent-record insert -> whole redeem rolls back */
    const rw = raw(dir);
    rw.exec("CREATE TRIGGER probe_abort_redeem BEFORE INSERT ON kv WHEN NEW.k LIKE 'mm_cross_redeem:atomic1' BEGIN SELECT RAISE(ABORT,'probe_abort'); END");
    rw.close();
    r = db.mmCrossMemberRedeem({ redeemId: 'atomic1', phone: '13800000001', amount: 10, points: 10 });
    ok('redeem atomic failure reported', !r.ok, r);
    st = loadState(db, 'pcpos_v1');
    ok('redeem atomic rollback balance/points/ledger', st.members[0].balance === 69.5 && st.members[0].points === 400 &&
      !st.memberLedger.some(x => x.id === 'cross-atomic1'), { m: st.members[0], led: st.memberLedger });
    const rw2 = raw(dir); rw2.exec('DROP TRIGGER probe_abort_redeem'); rw2.close();
    r = db.mmCrossMemberRedeem({ redeemId: 'atomic1', phone: '13800000001', amount: 10 });
    ok('redeem retry after rollback ok once', r.ok && r.balance === 59.5, r);
    db.close();
  }

  /* ---- 3 big-data cross query + redeem (members+ledger over limit) ---- */
  {
    const { dir, db } = fresh('big');
    const members = [], ledger = [];
    for (let i = 0; i < 20005; i++) members.push({ id: 'bm' + i, name: '会员' + i, phone: '139' + String(10000000 + i), cardNo: String(200000 + i), balance: 10, points: 10 });
    members.push({ id: 'target', name: '大户', phone: '13711112222', cardNo: '999999', balance: 88, points: 888, coupons: [{ id: 'bc1', name: '大券' }], cards: [] });
    for (let i = 0; i < 30005; i++) ledger.push({ id: 'bl' + i, memberId: 'bm0', phone: '13910000000', type: '储值', amount: 1, ts: 1700000000000 + i });
    seed(db, 'pcpos_v1', { members, memberLedger: ledger, inventory: [] });
    seed(db, 'pcpos_test_v1', { members: [], memberLedger: [], inventory: [] });
    const rw = raw(dir);
    const marker = rw.prepare("SELECT json FROM state_fields WHERE store_key='pcpos_v1' AND field='members'").get();
    ok('big members state is marker (precondition)', !!marker && marker.json.indexOf('_bigField') >= 0, marker);
    rw.close();
    let r = db.mmCrossMemberQuery('13711112222');
    ok('big query by phone finds target', r.ok && r.members.some(m => m.id === 'target' && m.balance === 88), r.members && r.members.slice(0, 3));
    r = db.mmCrossMemberQuery('999999');
    ok('big query by cardNo finds target', r.ok && r.members.some(m => m.id === 'target'), r);
    r = db.mmCrossMemberQuery('大户');
    ok('big query by name finds target', r.ok && r.members.some(m => m.id === 'target'), r);
    r = db.mmCrossMemberRedeem({ redeemId: 'big-neg', phone: '13711112222', amount: -10 });
    ok('big redeem negative rejected', !r.ok, r);
    r = db.mmCrossMemberRedeem({ redeemId: 'big1', phone: '13711112222', amount: 8, points: 88, couponId: 'bc1' });
    ok('big redeem ok', r.ok && r.balance === 80 && r.points === 800, r);
    r = db.mmCrossMemberQuery('13711112222');
    ok('big query after redeem shows deducted + coupon used', r.members.length === 1 && r.members[0].balance === 80 &&
      r.members[0].points === 800 && r.members[0].coupons.length === 0, r.members);
    const rw2 = raw(dir);
    const led = rw2.prepare("SELECT member_id,amount FROM big_ledger WHERE store_key='pcpos_v1' AND id='cross-big1'").get();
    ok('big ledger row written', !!led && led.member_id === 'target' && led.amount === -8, led);
    const bm = rw2.prepare("SELECT balance,points FROM big_members WHERE store_key='pcpos_v1' AND id='target'").get();
    ok('big member columns updated', bm.balance === 80 && bm.points === 800, bm);
    const marker2 = rw2.prepare("SELECT json FROM state_fields WHERE store_key='pcpos_v1' AND field='members'").get();
    ok('big marker not overwritten by redeem', marker2.json.indexOf('_bigField') >= 0, marker2);
    rw2.close();
    r = db.mmCrossMemberRedeem({ redeemId: 'big1', phone: '13711112222', amount: 8 });
    ok('big redeem duplicate idempotent', r.ok && r.duplicate === true, r);
    db.close();
  }

  /* ---- 2 inventory transfer: unit mismatch, atomic, idempotent ---- */
  {
    const { dir, db } = fresh('inv');
    seed(db, 'pcpos_v1', { members: [], memberLedger: [], inventory: [
      { id: 'i1', name: '牛肉', qty: 100, unit: 'kg' },
      { id: 'i2', name: '可乐', qty: 50, unit: '箱' }] });
    seed(db, 'pcpos_test_v1', { members: [], memberLedger: [], inventory: [
      { id: 'i1', name: '牛肉', qty: 5, unit: '斤' },
      { id: 'x9', name: '可乐', qty: 3, unit: '箱' }] });
    let r = db.mmCrossInventoryTransfer({ transferId: 'u1', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i1', qty: 10 });
    ok('transfer unit mismatch kg vs 斤 rejected', !r.ok && /unit/.test(r.error || ''), r);
    let a = loadState(db, 'pcpos_v1'), b = loadState(db, 'pcpos_test_v1');
    ok('unit mismatch no qty change', a.inventory[0].qty === 100 && b.inventory[0].qty === 5, { a: a.inventory, b: b.inventory });
    r = db.mmCrossInventoryTransfer({ transferId: 'u2', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i2', qty: -5 });
    ok('transfer negative qty rejected', !r.ok, r);
    r = db.mmCrossInventoryTransfer({ transferId: 'u3', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i2', qty: Infinity });
    ok('transfer Infinity qty rejected', !r.ok, r);
    r = db.mmCrossInventoryTransfer({ transferId: 'u4', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i2', qty: 10, unit: '瓶' });
    ok('transfer body unit mismatch rejected', !r.ok && /unit/.test(r.error || ''), r);
    r = db.mmCrossInventoryTransfer({ transferId: 'good-t', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i2', qty: 10 });
    ok('transfer same unit (dst by name) ok', r.ok && r.fromQty === 40 && r.toQty === 13, r);
    r = db.mmCrossInventoryTransfer({ transferId: 'good-t', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i2', qty: 10 });
    ok('transfer duplicate idempotent', r.ok && r.duplicate === true, r);
    /* atomicity: abort idempotent record */
    const rw = raw(dir);
    rw.exec("CREATE TRIGGER probe_abort_transfer BEFORE INSERT ON kv WHEN NEW.k LIKE 'mm_cross_transfer:atomic-t' BEGIN SELECT RAISE(ABORT,'probe_abort'); END");
    rw.close();
    r = db.mmCrossInventoryTransfer({ transferId: 'atomic-t', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i2', qty: 5 });
    ok('transfer atomic failure reported', !r.ok, r);
    a = loadState(db, 'pcpos_v1'); b = loadState(db, 'pcpos_test_v1');
    ok('transfer atomic rollback both stores', a.inventory.find(i => i.id === 'i2').qty === 40 &&
      b.inventory.find(i => i.name === '可乐').qty === 13, { a: a.inventory, b: b.inventory });
    const rw2 = raw(dir); rw2.exec('DROP TRIGGER probe_abort_transfer'); rw2.close();
    db.close();
  }

  /* ---- 4 KDS batch status whitelist + negative qty ---- */
  {
    const { db } = fresh('kds');
    let r = db.kdsSetState({ orders: [
      { client_order_id: 'o-good', status: 'open', table_name: '1桌', items: [
        { client_item_id: 'a', name: '菜A', qty: 2, status: 'pending' },
        { client_item_id: 'b', name: '菜B', qty: 1, status: 'cooking' }] },
      { client_order_id: 'o-bad-order', status: 'hacked', items: [
        { client_item_id: 'c', name: '菜C', qty: 1, status: 'pending' }] },
      { client_order_id: 'o-bad-item', status: 'open', items: [
        { client_item_id: 'd', name: '菜D', qty: 1, status: 'evil_status' },
        { client_item_id: 'e', name: '菜E', qty: -3, status: 'pending' },
        { client_item_id: 'f', name: '菜F', qty: 1, status: 'done' }] },
    ] });
    ok('kds batch returns ok with skipped counted', r.ok && r.skipped >= 3, r);
    const orders = db.kdsGetOrders().orders;
    const ids = orders.map(o => o.client_order_id);
    ok('kds illegal order status not stored', !ids.includes('o-bad-order'), ids);
    const good = orders.find(o => o.client_order_id === 'o-good');
    ok('kds good order+items stored', !!good && good.items.length === 2, good);
    const badItem = orders.find(o => o.client_order_id === 'o-bad-item');
    ok('kds illegal item status + negative qty not stored, good item kept',
      !!badItem && badItem.items.length === 1 && badItem.items[0].client_item_id === 'f', badItem);
    /* illegal re-push must not check-out / hide existing good order+item */
    r = db.kdsSetState({ orders: [
      { client_order_id: 'o-good', status: 'hacked2', items: [{ client_item_id: 'a', name: '菜A', qty: 2, status: 'evil' }] },
      { client_order_id: 'o-bad-item', status: 'open', items: [{ client_item_id: 'f', name: '菜F', qty: 1, status: 'done' }] },
    ] });
    const orders2 = db.kdsGetOrders().orders;
    const good2 = orders2.find(o => o.client_order_id === 'o-good');
    ok('kds illegal re-push keeps existing order active', !!good2 && good2.status === 'open', orders2.map(o => [o.client_order_id, o.status]));
    ok('kds illegal re-push keeps existing item present', !!good2 && good2.items.some(i => i.client_item_id === 'a'), good2 && good2.items);
    /* checked_out still works */
    r = db.kdsSetState({ orders: [{ client_order_id: 'o-good', status: 'checked_out', items: [] },
      { client_order_id: 'o-bad-item', status: 'open', items: [{ client_item_id: 'f', name: '菜F', qty: 1, status: 'served' }] }] });
    const orders3 = db.kdsGetOrders().orders;
    ok('kds checked_out removes from active', !orders3.some(o => o.client_order_id === 'o-good'), orders3.map(o => o.client_order_id));
    ok('kds served item stored', orders3.some(o => o.items.some(i => i.status === 'served')), orders3);
    /* single item status whitelist already existed - regression */
    r = db.kdsItemStatus('o-bad-item', 'f', 'hacked', 'dev1', 'e1');
    ok('kds single bad status rejected', !r.ok, r);
    db.close();
  }

  /* ---- 5 backup checksum write failure must not report success ---- */
  {
    const { dir, db } = fresh('backup');
    seed(db, 'pcpos_v1', { members: [{ id: 'm1', name: '张三', phone: '13800000001', balance: 1, points: 0 }], memberLedger: [] });
    let r = await db.backupNow(true, 30);
    ok('backup normal ok + sidecar exists', r.ok && fs.existsSync(r.file + '.sha256'), r);
    const goodFile = path.basename(r.file);
    /* make every future .sha256 write fail: pre-create directories is name-specific;
       instead make backup dir's daily sidecar a directory AND stamped sidecar path
       unpredictable -> simulate by replacing backup dir with read-only? running as
       root ignores perms. Use a trigger-free trick: daily sidecar as directory
       must at least make backupNow report failure (daily is a backup file). */
    const daily = r.dailyFile;
    try { fs.unlinkSync(daily + '.sha256'); } catch (e) {}
    fs.mkdirSync(daily + '.sha256');
    r = await db.backupNow(true, 30);
    ok('backup daily checksum write failure reported (not ok)', !r.ok, r);
    fs.rmdirSync(daily + '.sha256');
    r = await db.backupNow(true, 30);
    ok('backup recovers after sidecar dir removed', r.ok && fs.existsSync(r.dailyFile + '.sha256'), r);
    /* restore safety-backup checksum failure aborts restore, main untouched.
       Safety file name is 恢复前-<ts>.db unpredictable; simulate checksum failure
       for it via making backupDir contain a directory pattern is impossible, so
       instead verify restore of a backup whose sidecar is a directory is refused. */
    const src = path.join(dir, '备份', goodFile);
    try { fs.unlinkSync(src + '.sha256'); } catch (e) {}
    fs.mkdirSync(src + '.sha256');
    r = await db.restoreBackup(goodFile);
    ok('restore with unreadable sidecar refused', !r.ok, r);
    fs.rmdirSync(src + '.sha256');
    const st = loadState(db, 'pcpos_v1');
    ok('main data intact after refused restore', st.members[0].id === 'm1', st.members);
    db.close();
  }

  /* ---- 3b mixed big/small members vs ledger ---- */
  {
    const { db } = fresh('mixed1'); // members big, ledger small
    const members = [];
    for (let i = 0; i < 20005; i++) members.push({ id: 'x' + i, name: 'x' + i, phone: '135' + String(10000000 + i), balance: 5, points: 5 });
    members.push({ id: 'mt', name: '混一', phone: '13600000001', balance: 50, points: 50 });
    seed(db, 'pcpos_v1', { members, memberLedger: [], inventory: [] });
    seed(db, 'pcpos_test_v1', { members: [], memberLedger: [], inventory: [] });
    let r = db.mmCrossMemberRedeem({ redeemId: 'mix1', phone: '13600000001', amount: 20 });
    ok('mixed big-members/small-ledger redeem ok', r.ok && r.balance === 30, r);
    const st = loadState(db, 'pcpos_v1');
    ok('mixed1 ledger in state', (st.memberLedger || []).some(x => x.id === 'cross-mix1'), st.memberLedger && st.memberLedger.length);
    db.close();
  }
  {
    const { dir, db } = fresh('mixed2'); // members small, ledger big
    const ledger = [];
    for (let i = 0; i < 30005; i++) ledger.push({ id: 'y' + i, memberId: 'mt2', phone: '13600000002', type: '储值', amount: 1, ts: 1700000000000 + i });
    seed(db, 'pcpos_v1', { members: [{ id: 'mt2', name: '混二', phone: '13600000002', balance: 60, points: 60 }],
      memberLedger: ledger, inventory: [] });
    seed(db, 'pcpos_test_v1', { members: [], memberLedger: [], inventory: [] });
    let r = db.mmCrossMemberQuery('13600000002');
    ok('mixed small-members/big-ledger query ok', r.ok && r.members.length === 1 && r.members[0].balance === 60, r);
    r = db.mmCrossMemberRedeem({ redeemId: 'mix2', phone: '13600000002', amount: 15, points: 5 });
    ok('mixed2 redeem ok', r.ok && r.balance === 45 && r.points === 55, r);
    const rw = raw(dir);
    const led = rw.prepare("SELECT amount FROM big_ledger WHERE store_key='pcpos_v1' AND id='cross-mix2'").get();
    ok('mixed2 ledger row in big_ledger', !!led && led.amount === -15, led);
    const marker = rw.prepare("SELECT json FROM state_fields WHERE store_key='pcpos_v1' AND field='memberLedger'").get();
    ok('mixed2 ledger marker not overwritten', marker.json.indexOf('_bigField') >= 0, marker);
    rw.close(); db.close();
  }

  /* ---- 5b stamped checksum + restore safety checksum failure (fs fault injection) ---- */
  {
    const { dir, db } = fresh('backup2');
    seed(db, 'pcpos_v1', { members: [{ id: 'm1', name: '张三', phone: '13800000001', balance: 7, points: 0 }], memberLedger: [] });
    const origWrite = fs.writeFileSync;
    fs.writeFileSync = function (f, ...a) {
      if (String(f).includes('.sha256.tmp')) throw new Error('probe_disk_full');
      return origWrite.call(fs, f, ...a);
    };
    let r;
    try { r = await db.backupNow(true, 30); } finally { fs.writeFileSync = origWrite; }
    ok('backup stamped checksum write failure reported', !r.ok && /checksum/.test(r.error || ''), r);
    const leftovers = fs.readdirSync(path.join(dir, '备份')).filter(n => n.endsWith('.db'));
    ok('failed stamped backup leaves no fake .db', leftovers.length === 0, leftovers);
    r = await db.backupNow(true, 30);
    ok('backup ok again after fault cleared', r.ok, r);
    const goodName = path.basename(r.file);
    /* change data, then restore with safety-checksum fault: must abort, data stays changed */
    seed(db, 'pcpos_v1', { members: [{ id: 'm2', name: '李四', phone: '13800000002', balance: 9, points: 0 }], memberLedger: [] });
    fs.writeFileSync = function (f, ...a) {
      if (String(f).includes('恢复前-') && String(f).includes('.sha256.tmp'))
        throw new Error('probe_disk_full');
      return origWrite.call(fs, f, ...a);
    };
    try { r = await db.restoreBackup(goodName); } finally { fs.writeFileSync = origWrite; }
    ok('restore safety checksum failure aborts restore', !r.ok && /safety_backup_failed/.test(r.error || ''), r);
    const st = loadState(db, 'pcpos_v1');
    ok('main untouched after aborted restore', st.members[0].id === 'm2', st.members);
    r = await db.restoreBackup(goodName);
    ok('restore ok after fault cleared', r.ok, r);
    const st2 = loadState(db, 'pcpos_v1');
    ok('restored data is backup data', st2.members[0].id === 'm1', st2.members);
    db.close();
  }

  /* ---- sweep: waiter pay negative, return negative ---- */
  {
    const { db } = fresh('sweep');
    let r = db.waiterPayCreate({ out_trade_no: 'negpay1', table_id: 't1', amount_fen: -100 });
    ok('waiterPayCreate negative amount rejected', !r.ok, r);
    r = db.waiterPayCreate({ out_trade_no: 'zeropay1', table_id: 't1', amount_fen: 0 });
    ok('waiterPayCreate zero amount rejected', !r.ok, r);
    r = db.waiterPayCreate({ out_trade_no: 'goodpay1', table_id: 't1', amount_fen: 1234 });
    ok('waiterPayCreate normal ok', r.ok && r.amount_fen === 1234, r);
    db.kdsSetState({ orders: [{ client_order_id: 'tbl-t9', status: 'open', items: [
      { client_item_id: 'k9', name: '菜', qty: 3, status: 'pending' }] }] });
    r = db.waiterOpAdd({ op_id: 'ret-neg', type: 'return', table_id: 't9',
      payload: { item_key: 'k9', qty: -2, reason: 'x' } });
    const o = db.kdsGetOrders().orders.find(x => x.client_order_id === 'tbl-t9');
    ok('waiter return negative qty does not full-return',
      !!o && o.items[0].status === 'pending' && (+o.items[0].qty) === 3, o && o.items);
    db.close();
  }

  console.log(`\nTOTAL pass=${pass} fail=${fail}` + (fails.length ? ' fails=' + fails.join(' | ') : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('PROBE ERROR', e); process.exit(2); });
