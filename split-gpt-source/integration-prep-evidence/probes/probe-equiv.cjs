'use strict';
/* 原版 db.js 与拆分版 database/db.js 同操作序列, 输出应一致 (路径/时间除外) */
const fs = require('fs'), os = require('os'), path = require('path');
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
async function run(dbPath) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deep-equiv-'));
  const { createDb, todayStr } = require(dbPath);
  const db = createDb({ dataDir: dir, Database });
  const out = { today: todayStr(new Date(2026, 11, 22)), keys: Object.keys(db).sort() };
  const state = { members: [{ id: 'm1', name: '张三', phone: '13800000001', cardNo: '100001', balance: 100, points: 500 }],
    bills: [{ id: 'b1', total: 92, paid: 92, ts: 1766000000000 }], memberLedger: [], inventory: [{ id: 'i1', name: '米', qty: 10, unit: 'kg' }] };
  out.save = db.save('pcpos_v1', JSON.stringify(state), 0, 'equiv', true);
  out.loadRev = db.load('pcpos_v1').rev;
  out.loadMembers = JSON.parse(db.load('pcpos_v1').payload).members;
  out.saveFields = db.saveFields('pcpos_v1', { inventory: JSON.stringify([{ id: 'i1', name: '米', qty: 9, unit: 'kg' }]) }, out.loadRev, 'equiv');
  out.getField = db.getField('pcpos_v1', 'inventory');
  out.bigStats = db.bigStats('pcpos_v1');
  out.mmHashesKeys = Object.keys(db.mmHashes('pcpos_v1').hashes || {}).sort();
  out.kdsSet = db.kdsSetState({ orders: [{ id: 'o1', table: 'A2', items: [{ id: 'd1', name: '鱼', qty: 1, status: 'pending' }] }] });
  out.kdsOrders = db.kdsGetOrders().orders.map(o => o.id || o.client_order_id);
  out.nonce1 = db.nonceConsume('s', 'k1', 60000); delete out.nonce1.expires_at;
  out.nonce2 = db.nonceConsume('s', 'k1', 60000);
  out.waiterSnap = db.waiterSetSnapshot({ tables: [{ id: 'A2' }], employees: [] });
  out.crossQuery = db.mmCrossMemberQuery('13800000001').members.map(m => [m.name, m.balance]);
  const bk = await db.backupNow(true);
  out.backupOk = bk.ok;
  out.info = { ok: db.info().ok, schema: db.info().schemaVersion || db.SCHEMA_VERSION };
  db.close();
  const db2 = createDb({ dataDir: dir, Database });
  out.reopenMembers = JSON.parse(db2.load('pcpos_v1').payload).members;
  db2.close();
  return out;
}
(async () => {
  const orig = await run(process.env.ORIG_DB || path.join(__dirname,'..','fixtures/orig-db.js'));
  const split = await run(process.env.SPLIT_DB || path.join(__dirname,'..','..','gpt-fix-gate-evidence/dist/luxury/app/database/db.js'));
  const a = JSON.stringify(orig, null, 2), b = JSON.stringify(split, null, 2);
  console.log(a === b ? 'EQUIV PASS' : 'EQUIV FAIL');
  if (a !== b) { console.log('ORIG', a); console.log('SPLIT', b); process.exit(1); }
  console.log(b);
})().catch(e => { console.error(e); process.exit(2); });
