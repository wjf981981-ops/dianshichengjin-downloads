'use strict';
/* vpack6: default orig path fixed (../../split-deep2-source, was ../../../ = parent of repo). BINDING v2 bytes+sha256+git_blob.
   multi-machine 原版(885行单文件) vs 四分版 同输入双跑对照。
   Usage: node probe-mm-equiv.cjs [origDbJs] [splitDbJs]
   默认按仓库布局: orig=split-deep2-source, split=split-gpt-source。
   每步记录归一化输出 + 两 store_key 全量状态, 逐步深比较; 任一不等 exit 1。 */
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const BINDING = JSON.parse(fs.readFileSync(path.join(__dirname,'BINDING.json'),'utf8'));
const sha256f = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function verifyBinding(label, dbJs, files){ for(const [rel,exp] of Object.entries(files)){ const f=path.join(path.dirname(dbJs),rel);
  if(!fs.existsSync(f)){ console.log('BIND '+label+' '+rel+' MISSING path='+f); console.log('RESULT FAIL binding missing '+label+' '+rel); process.exit(1); }
  const b=fs.readFileSync(f); const got=crypto.createHash('sha256').update(b).digest('hex');
  const blob=crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob '+b.length+'\0'),b])).digest('hex');
  const ok=b.length===exp.bytes&&got===exp.sha256&&blob===exp.git_blob;
  console.log('BIND '+label+' '+rel+' bytes='+b.length+' sha256='+got+' git_blob='+blob+' '+(ok?'OK':'MISMATCH expected_bytes='+exp.bytes+' expected_sha256='+exp.sha256+' expected_git_blob='+exp.git_blob));
  if(!ok){ console.log('RESULT FAIL binding mismatch '+label+' '+rel); process.exit(1);} } }
const { DatabaseSync, backup: sqliteBackup } = require('node:sqlite');
class Database {
  constructor(f) { this.db = new DatabaseSync(f); }
  pragma(s, o) { if (/=/.test(s)) { try { this.db.exec('PRAGMA ' + s); } catch (e) {} return []; }
    const r = this.db.prepare('PRAGMA ' + s).all();
    return o && o.simple ? (r.length ? Object.values(r[0])[0] : undefined) : r; }
  exec(s) { this.db.exec(s); }
  prepare(s) { const st = this.db.prepare(s); return { get: (...a) => st.get(...a),
    all: (...a) => st.all(...a),
    run: (...a) => { const r = st.run(...a);
      return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) }; } }; }
  transaction(fn) { const run = m => (...a) => {
      this.db.exec(m === 'immediate' ? 'BEGIN IMMEDIATE' : 'BEGIN');
      try { const r = fn(...a); this.db.exec('COMMIT'); return r; }
      catch (e) { try { this.db.exec('ROLLBACK'); } catch (_) {} throw e; } };
    const f = run('deferred'); f.immediate = run('immediate'); return f; }
  backup(d) { return sqliteBackup(this.db, d); } close() { this.db.close(); }
}
const ORIG = process.argv[2] || path.join(__dirname, '../../split-deep2-source/app/database/db.js');
const SPLIT = process.argv[3] || path.join(__dirname, '../app/database/db.js');
console.log('orig_commit='+BINDING.orig_commit+' split_commit='+BINDING.split_commit);
verifyBinding('orig', ORIG, BINDING.orig_files);
verifyBinding('split', SPLIT, BINDING.split_files);
const VOLATILE = /^(token|pairCode|pairCodeHash|pairSalt|pairCodeExpiresAt|tokenExpiresAt|pairedAt|lastSeenAt|at|ts|time|createdAt|updatedAt|rev|_rev|hash|baseHash|newHash|writer|_writer|_updatedAt)$/i;
function norm(v, key) {
  if (key && VOLATILE.test(key)) return typeof v === 'string' && v ? '<volatile>' : (v ? '<volatile>' : v);
  if (Array.isArray(v)) return v.map(x => norm(x));
  if (v && typeof v === 'object') {
    const o = {}; for (const k of Object.keys(v).sort()) o[k] = norm(v[k], k); return o;
  }
  if (typeof v === 'string' && /^bt[0-9a-z]+$/.test(v)) return '<batch-id>';
  return v;
}
function run(dbJs) {
  const dir = fs.mkdtempSync(path.join(process.env.MM_TMP||os.tmpdir(), 'mm-equiv-'));
  const { createDb } = require(path.resolve(dbJs));
  const db = createDb({ dataDir: dir, Database });
  if (!db.ok) throw new Error('createDb fail ' + JSON.stringify(db));
  const calls={}; for(const k of Object.keys(db)){ if(/^mm[A-Z]/.test(k)&&typeof db[k]==='function'){ const orig=db[k]; db[k]=(...a)=>{calls[k]=(calls[k]||0)+1; return orig(...a);}; } }
  run._calls=calls;
  const steps = [];
  const state = () => { const o = {};
    for (const k of ['pcpos_v1', 'pcpos_test_v1']) {
      try { o[k] = norm(JSON.parse(db.load(k).payload)); } catch (e) { o[k] = 'load-err'; } }
    return o; };
  const step = (name, fn) => { let out; try { out = fn(); } catch (e) { out = { threw: String(e && e.message || e) }; }
    steps.push({ name, out: norm(out === undefined ? null : out), state: state() }); return out; };
  step('seed', () => {
    db.save('pcpos_v1', JSON.stringify({ members: [{ id: 'm1', name: '张三', phone: '13800000001', cardNo: '100001', balance: 100, points: 500, coupons: [{ id: 'c1', name: '券' }], cards: [{ id: 'k1', name: '次卡', usesLeft: 2 }] }],
      memberLedger: [], inventory: [{ id: 'i1', name: '米', qty: 10, unit: 'kg', cost: 3, batches: [{ id: 'b1', qty: 10, price: 3, expire: '2027-01-01', wh: '后厨仓' }] }], settings: { shop: 'x' } }), 0, 'p', true);
    db.save('pcpos_test_v1', JSON.stringify({ members: [], memberLedger: [], inventory: [{ id: 'i1', name: '米', qty: 2, unit: 'kg', cost: 3, batches: [{ id: 'b2', qty: 2, price: 3, expire: '2027-02-01', wh: '后厨仓' }] }], memberLedger: [] }), 0, 'p', true);
    return { ok: true }; });
  step('ensureConfig', () => db.mmEnsureConfig());
  const sp = step('setPairing-on', () => db.mmSetPairing(true));
  step('pair-wrong-code', () => db.mmPair('000000', 'dev1', '副机1', '192.168.1.20', {}));
  const pair = step('pair-ok', () => db.mmPair(sp.pairCode, 'dev1', '副机1', '192.168.1.20', {}));
  step('auth-ok', () => db.mmAuth(pair.token, '192.168.1.20', 'dev1'));
  step('auth-bad', () => db.mmAuth('badtoken', '192.168.1.20', 'dev1'));
  step('deviceValid', () => db.mmDeviceValid('dev1'));
  const h = step('hashes', () => db.mmHashes('pcpos_v1'));
  step('getFields', () => db.mmGetFields('pcpos_v1', ['inventory', 'settings', 'nopeField']));
  step('apply-ok', () => db.mmApply('pcpos_v1', 'mm:dev1',
    { inventory: { value: [{ id: 'i1', name: '米', qty: 8, unit: 'kg', cost: 3, batches: [{ id: 'b1', qty: 8, price: 3, expire: '2027-01-01', wh: '后厨仓' }] }], baseHash: h.hashes.inventory } }, 'batch-1', { id: 'dev1', role: 'boss' }));
  step('apply-conflict-stale-base', () => db.mmApply('pcpos_v1', 'mm:dev1',
    { inventory: { value: [{ id: 'i1', name: '米', qty: 1, unit: 'kg' }], baseHash: h.hashes.inventory } }, 'batch-2', { id: 'dev1', role: 'boss' }));
  const h2 = db.mmHashes('pcpos_v1');
  step('apply-host-only-reject', () => db.mmApply('pcpos_v1', 'mm:dev1',
    { employees: { value: [{ id: 'e9' }], baseHash: h2.hashes.employees || '' } }, 'batch-3', { id: 'dev1', role: 'boss' }));
  step('apply-boss-only-staff-reject', () => db.mmApply('pcpos_v1', 'mm:dev1',
    { settings: { value: { shop: 'y' }, baseHash: h2.hashes.settings } }, 'batch-4', { id: 'dev1', role: 'staff' }));
  step('apply-not-allowlisted', () => db.mmApply('pcpos_v1', 'mm:dev1',
    { evilField: { value: 1, baseHash: '' } }, 'batch-5', { id: 'dev1', role: 'boss' }));
  step('cross-query-phone', () => db.mmCrossMemberQuery('13800000001'));
  step('cross-query-none', () => db.mmCrossMemberQuery('13999999999'));
  step('redeem-negative', () => db.mmCrossMemberRedeem({ redeemId: 'r-neg', phone: '13800000001', amount: -50 }));
  step('redeem-ok', () => db.mmCrossMemberRedeem({ redeemId: 'r-1', phone: '13800000001', amount: 30, points: 100 }));
  step('redeem-idempotent', () => db.mmCrossMemberRedeem({ redeemId: 'r-1', phone: '13800000001', amount: 30, points: 100 }));
  step('redeem-insufficient', () => db.mmCrossMemberRedeem({ redeemId: 'r-2', phone: '13800000001', amount: 9999 }));
  step('inv-summary', () => db.mmCrossInventorySummary());
  step('transfer-ok', () => db.mmCrossInventoryTransfer({ transferId: 't-1', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i1', qty: 3 }));
  step('transfer-idempotent', () => db.mmCrossInventoryTransfer({ transferId: 't-1', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i1', qty: 3 }));
  step('transfer-insufficient', () => db.mmCrossInventoryTransfer({ transferId: 't-2', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i1', qty: 999 }));
  step('transfer-bad-qty', () => db.mmCrossInventoryTransfer({ transferId: 't-3', fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i1', qty: -1 }));
  step('transfer-bad-key', () => db.mmCrossInventoryTransfer({ transferId: 't-4', fromKey: 'pcpos_v1', toKey: 'pcpos_v1', itemId: 'i1', qty: 1 }));
  step('transfer-no-id', () => db.mmCrossInventoryTransfer({ fromKey: 'pcpos_v1', toKey: 'pcpos_test_v1', itemId: 'i1', qty: 1 }));
  const rot = step('rotate-token', () => db.mmRotateToken('dev1'));
  step('auth-old-token-after-rotate', () => db.mmAuth(pair.token, '192.168.1.20', 'dev1'));
  step('revoke', () => db.mmRevoke('dev1'));
  step('deviceValid-after-revoke', () => db.mmDeviceValid('dev1'));
  step('setPairing-off', () => db.mmSetPairing(false));
  step('pair-when-disabled', () => db.mmPair(sp.pairCode, 'dev2', '副机2', '192.168.1.21', {}));
  db.close();
  return steps;
}
const a = run(ORIG); const callsA={...run._calls}; const b = run(SPLIT); const callsB={...run._calls};
console.log('calls_orig='+JSON.stringify(callsA));
console.log('calls_split='+JSON.stringify(callsB));
const mmMethods=Object.keys(callsA).sort();
if(mmMethods.length<10||mmMethods.some(k=>!callsA[k]||!callsB[k])){console.log('RESULT FAIL true-call count');process.exit(1);}
console.log('true_call_methods='+mmMethods.length+' all_called_both=true');
let fail = 0;
console.log('steps=' + a.length + ' orig=split-deep2-source/app/database/db.js@'+BINDING.orig_commit+' split=split-gpt-source/app/database/db.js@'+BINDING.split_commit);
for (let i = 0; i < a.length; i++) {
  const sameOut = JSON.stringify(a[i].out) === JSON.stringify(b[i].out);
  const sameState = JSON.stringify(a[i].state) === JSON.stringify(b[i].state);
  console.log((sameOut && sameState ? 'PASS' : 'FAIL') + ' ' + a[i].name +
    ' out=' + (sameOut ? 'same' : 'DIFF') + ' state=' + (sameState ? 'same' : 'DIFF'));
  if (!sameOut || !sameState) { fail++;
    console.log(' ORIG out=' + JSON.stringify(a[i].out));
    console.log(' SPLIT out=' + JSON.stringify(b[i].out));
    if (!sameState) { console.log(' ORIG state=' + JSON.stringify(a[i].state));
      console.log(' SPLIT state=' + JSON.stringify(b[i].state)); } }
}
console.log(fail === 0 ? 'RESULT PASS steps=' + a.length + '/' + a.length : 'RESULT FAIL fail=' + fail);
process.exit(fail ? 1 : 0);
