'use strict';
/* V04 gate: loading + original-vs-split double-run + coverage/834 evidence checks.
   Relative paths only. In repo: split-gpt-source/vpack17/gate-v04.cjs
   Local override (maintainer only): V04_SPLIT_ROOT=<split-gpt dir> */
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm');
const { execFileSync } = require('child_process');
const PACK = process.env.V04_PACK_ROOT ? path.resolve(process.env.V04_PACK_ROOT) : __dirname;
const SPLIT = process.env.V04_SPLIT_ROOT ? path.resolve(process.env.V04_SPLIT_ROOT) : path.join(PACK, '..');
const APP = path.join(SPLIT, 'app');
const TESTS = path.join(SPLIT, 'tests');
const V13 = fs.existsSync(path.join(PACK,'original/main.js')) ? PACK : path.join(SPLIT,'vpack13');
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, x) => { if (c) { pass++; console.log('PASS', n); } else { fail++; fails.push(n); console.log('FAIL', n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
function walk(d, o = []) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); fs.statSync(p).isDirectory() ? walk(p, o) : o.push(p); } return o; }

/* 1 syntax + loader */
const js = walk(APP).filter(f => f.endsWith('.js'));
let syn = []; for (const f of js) { try { new vm.Script(fs.readFileSync(f, 'utf8')); } catch (e) { syn.push(path.relative(APP, f)); } }
ok('syntax all js ' + js.length, syn.length === 0, syn);
const loader = fs.readFileSync(path.join(APP, 'renderer/app/loader.js'), 'utf8');
const mods = [...loader.match(/var MODULES=\[(.*?)\];/s)[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
ok('loader entries exist ' + mods.length, mods.every(m => fs.existsSync(path.join(APP, 'renderer', m))),
  mods.filter(m => !fs.existsSync(path.join(APP, 'renderer', m))));
const csv = fs.readFileSync(path.join(SPLIT, 'domain-manifest.csv'), 'utf8').trim().split('\n').slice(1);
ok('domain manifest covers all js', csv.length === js.length, [csv.length, js.length]);

/* 2 main double-run: original/main.js vs split app/main/app.js via tracked probe-main */
function probeMain(entry) {
  const out = execFileSync(process.execPath, [path.join(TESTS, 'probe-main.cjs'), entry], { encoding: 'utf8', timeout: 60000 });
  return JSON.parse(out);
}
let mOrig, mSplit;
try { mOrig = probeMain(path.join(V13, 'original/main.js')); ok('main original loads', mOrig.loadError === '', mOrig.loadError); }
catch (e) { ok('main original loads', false, String(e).slice(0, 200)); }
try { mSplit = probeMain(path.join(APP, 'main/app.js')); ok('main split loads', mSplit.loadError === '', mSplit.loadError); }
catch (e) { ok('main split loads', false, String(e).slice(0, 200)); }
if (mOrig && mSplit) {
  ok('main channels equal ' + mOrig.channels.length, JSON.stringify(mOrig.channels) === JSON.stringify(mSplit.channels),
    { origOnly: mOrig.channels.filter(c => !mSplit.channels.includes(c)), splitOnly: mSplit.channels.filter(c => !mOrig.channels.includes(c)) });
  ok('main ons equal ' + mOrig.ons.length, JSON.stringify(mOrig.ons) === JSON.stringify(mSplit.ons));
  ok('main appOns equal ' + mOrig.appOns.length, JSON.stringify(mOrig.appOns) === JSON.stringify(mSplit.appOns));
  ok('main behavior strip/cmpVer/dbKey/ipcErr equal',
    mSplit.stripDrawer && mSplit.stripDrawer.hex === '1b4048690a' &&
    JSON.stringify(mSplit.cmpVer) === '[1,-1,0]' &&
    JSON.stringify(mSplit.dbKeyOk) === '["pcpos_v1",null]' &&
    !/secret/.test(JSON.stringify(mSplit.ipcErr || '')) && /token=\*\*\*/.test(JSON.stringify(mSplit.ipcErr || '')),
    { strip: mSplit.stripDrawer, cmpVer: mSplit.cmpVer, dbKeyOk: mSplit.dbKeyOk, ipcErr: mSplit.ipcErr });
  console.log('NOTE ctxKeys orig=' + mOrig.ctxKeys.length + ' split=' + mSplit.ctxKeys.length + ' (split exports ctx for tests; not counted as diff)');
}

/* 3 db double-run: original/db.js vs split app/database/db.js, same seed+ops, final state compare */
const { DatabaseSync, backup: sqliteBackup } = require('node:sqlite');
class Database {
  constructor(file) { this.db = new DatabaseSync(file); }
  pragma(sql, opt) { if (/=/.test(sql)) { try { this.db.exec('PRAGMA ' + sql); } catch (e) {} return []; }
    const rows = this.db.prepare('PRAGMA ' + sql).all();
    if (opt && opt.simple) return rows.length ? Object.values(rows[0])[0] : undefined; return rows; }
  exec(sql) { this.db.exec(sql); }
  prepare(sql) { const st = this.db.prepare(sql); return { get: (...a) => st.get(...a), all: (...a) => st.all(...a),
    run: (...a) => { const r = st.run(...a); return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) }; } }; }
  transaction(fn) { const run = mode => (...a) => { this.db.exec(mode === 'immediate' ? 'BEGIN IMMEDIATE' : 'BEGIN');
      try { const r = fn(...a); this.db.exec('COMMIT'); return r; } catch (e) { try { this.db.exec('ROLLBACK'); } catch (_) {} throw e; } };
    const f = run('deferred'); f.immediate = run('immediate'); return f; }
  backup(dest) { return sqliteBackup(this.db, dest); }
  close() { this.db.close(); }
}
function freshRequire(p) { delete require.cache[require.resolve(p)]; return require(p); }
async function runDb(dbPath) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'v04-equiv-'));
  const { createDb, todayStr } = freshRequire(dbPath);
  const db = createDb({ dataDir: dir, Database });
  const out = { today: todayStr(new Date(2026, 11, 22)), keys: Object.keys(db).sort() };
  const state = { members: [{ id: 'm1', name: '张三', phone: '13800000001', cardNo: '100001', balance: 100, points: 500 },
      { id: 'm2', name: '李四', phone: '13800000002', cardNo: '100002', balance: 0, points: 0 }],
    bills: [{ id: 'b1', total: 92, paid: 92, ts: 1766000000000 }, { id: 'b2', total: 50, paid: 0, refund: 50, ts: 1766003600000 }],
    memberLedger: [{ id: 'l1', memberId: 'm1', delta: -20, balanceAfter: 80 }],
    inventory: [{ id: 'i1', name: '米', qty: 10, unit: 'kg' }, { id: 'i2', name: '油', qty: 5, unit: 'L' }],
    coupons: [{ id: 'c1', memberId: 'm1', status: 'unused' }] };
  out.save = db.save('pcpos_v1', JSON.stringify(state), 0, 'v04', true);
  out.loadRev = db.load('pcpos_v1').rev;
  out.loadState = JSON.parse(db.load('pcpos_v1').payload);
  out.saveFields = db.saveFields('pcpos_v1', { inventory: JSON.stringify([{ id: 'i1', name: '米', qty: 9, unit: 'kg' }, { id: 'i2', name: '油', qty: 5, unit: 'L' }]) }, out.loadRev, 'v04');
  out.getField = db.getField('pcpos_v1', 'inventory');
  out.bigStats = db.bigStats('pcpos_v1');
  out.mmHashesKeys = Object.keys(db.mmHashes('pcpos_v1').hashes || {}).sort();
  out.kdsSet = db.kdsSetState({ orders: [{ id: 'o1', table: 'A2', items: [{ id: 'd1', name: '鱼', qty: 1, status: 'pending' }] }] });
  out.kdsOrders = db.kdsGetOrders().orders.map(o => o.id || o.client_order_id);
  out.nonce1 = db.nonceConsume('s', 'k1', 60000); delete out.nonce1.expires_at;
  out.nonce2 = db.nonceConsume('s', 'k1', 60000);
  out.waiterSnap = db.waiterSetSnapshot({ tables: [{ id: 'A2' }], employees: [] });
  out.crossQuery = db.mmCrossMemberQuery('13800000001').members.map(m => [m.name, m.balance, m.points]);
  const bk = await db.backupNow(true); out.backupOk = bk.ok;
  out.info = { ok: db.info().ok, schema: db.info().schemaVersion || db.SCHEMA_VERSION };
  out.finalRev = db.load('pcpos_v1').rev;
  out.finalState = JSON.parse(db.load('pcpos_v1').payload);
  db.close();
  const db2 = createDb({ dataDir: dir, Database });
  out.reopenState = JSON.parse(db2.load('pcpos_v1').payload);
  out.reopenRev = db2.load('pcpos_v1').rev;
  db2.close();
  return out;
}
(async () => {
  let dOrig, dSplit;
  try { dOrig = await runDb(path.join(V13, 'original/db.js')); ok('db original runs', true); }
  catch (e) { ok('db original runs', false, String(e && e.stack || e).slice(0, 300)); }
  try { dSplit = await runDb(path.join(APP, 'database/db.js')); ok('db split runs', true); }
  catch (e) { ok('db split runs', false, String(e && e.stack || e).slice(0, 300)); }
  if (dOrig && dSplit) {
    const a = JSON.stringify(dOrig), b = JSON.stringify(dSplit);
    ok('db double-run identical (seed/ops/final state/reopen)', a === b,
      a === b ? '' : { origKeys: Object.keys(dOrig), splitKeys: Object.keys(dSplit) });
    console.log('DB_DOUBLE_RUN steps=seed,save,load,saveFields,getField,bigStats,mmHashes,kds,nonce,waiter,crossQuery,backup,info,reopen');
    console.log('DB_FINAL members=' + dSplit.finalState.members.length + ' bills=' + dSplit.finalState.bills.length +
      ' balance_m1=' + dSplit.finalState.members[0].balance + ' points_m1=' + dSplit.finalState.members[0].points +
      ' inventory_i1_qty=' + JSON.parse(dSplit.getField.payload || dSplit.getField)[0].qty);
  }

  /* 4 coverage + 834 evidence present and internally consistent */
  try {
    const cov = JSON.parse(fs.readFileSync(path.join(V13, 'COVERAGE.json'), 'utf8'));
    ok('coverage report present files=' + cov.files, cov.files > 0 && cov.function_pct >= 0 && cov.range_pct >= 0, cov);
    console.log('COVERAGE method=' + cov.method + ' function_pct=' + cov.function_pct + ' range_pct=' + cov.range_pct + ' byte_pct=' + cov.byte_pct);
  } catch (e) { ok('coverage report present', false, String(e).slice(0, 200)); }
  try {
    const lines = fs.readFileSync(path.join(V13, '834-MAPPING.csv'), 'utf8').trim().split('\n');
    ok('834 mapping rows=' + (lines.length - 1), lines.length - 1 === 834, lines.length - 1);
  } catch (e) { ok('834 mapping rows=834', false, String(e).slice(0, 200)); }

  /* 5 hash manifests fail-closed: missing/empty/reduced/duplicate/malformed/
     extra/content-tamper all FAIL. Exact count + exact path set forced. */
  const crypto = require('crypto');
  const MANIFEST_SPEC = {
    'HASHES.csv': ['README.md','REPORT-V04.md','SUMMARY.json','gate-v04.cjs','neg-test.cjs','verify-hashes.py'],
    'LOG-SHA256.csv': ['logs/cleanclone-raw.log','logs/gate.stderr.log','logs/gate.stdout.log','logs/neg.stderr.log','logs/neg.stdout.log','logs/verify-hashes.stderr.log','logs/verify-hashes.stdout.log'],
  };
  for (const [name, expected] of Object.entries(MANIFEST_SPEC)) {
    const fp = path.join(PACK, name); const bad = [];
    if (!fs.existsSync(fp)) bad.push('missing');
    else {
      const raw = fs.readFileSync(fp, 'utf8');
      if (!raw.trim()) bad.push('empty');
      const lines = raw.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
      if (lines[0] !== 'path,bytes,sha256') bad.push('bad-header');
      const rows = lines.slice(1);
      if (rows.length !== expected.length) bad.push('row-count=' + rows.length + ' expected=' + expected.length);
      const seen = new Set();
      for (const line of rows) {
        const parts = line.split(',');
        if (parts.length !== 3) { bad.push('malformed:' + line.slice(0, 60)); continue; }
        const [rel, bytesS, sha] = parts;
        if (seen.has(rel)) bad.push('duplicate:' + rel);
        seen.add(rel);
        if (!expected.includes(rel)) bad.push('unexpected-path:' + rel);
        if (!/^(0|[1-9][0-9]*)$/.test(bytesS)) { bad.push('bad-bytes:' + rel); continue; }
        if (!/^[0-9a-f]{64}$/.test(sha)) { bad.push('bad-sha256:' + rel); continue; }
        const f = path.join(PACK, rel);
        if (!fs.existsSync(f)) bad.push('missing-file:' + rel);
        else if (fs.statSync(f).size !== Number(bytesS) ||
            crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') !== sha)
          bad.push('content-mismatch:' + rel);
      }
      for (const rel of expected) if (!seen.has(rel)) bad.push('missing-record:' + rel);
    }
    ok('hash manifest ' + name + ' rows=' + expected.length, bad.length === 0, bad);
  }

  console.log('RESULT ' + (fail ? 'FAIL' : 'PASS') + ' pass=' + pass + ' fail=' + fail + (fails.length ? ' fails=' + fails.join(',') : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
