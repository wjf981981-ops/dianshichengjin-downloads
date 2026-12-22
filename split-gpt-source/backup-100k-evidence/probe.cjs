'use strict';
/* 10万账单+10万会员 加密备份恢复探针: 真实 db.js + node:sqlite 适配 */
const fs = require('fs'), os = require('os'), path = require('path');
const APP = process.env.DSCJ_APP || path.join(os.homedir(), 'workspace/.dscj-build/app');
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
let pass = 0, fail = 0;
function ck(name, cond, detail) {
  console.log((cond ? 'PASS ' : 'FAIL ') + name + ' :: ' + detail);
  cond ? pass++ : fail++;
}
const bill = i => ({ id: 'b' + i, seqNo: i, date: '2026-12-21', bizDate: '2026-12-21', time: '12:00',
  ts: 1766000000000 + i * 1000, tableName: 'A' + (i % 50), paid: 88.5, total: 88.5, method: '现金',
  memberId: 'm' + (i % 100000), items: [{ name: '回锅肉', price: 42, qty: 2 }, { name: '米饭', price: 3, qty: 1 }] });
const member = i => ({ id: 'm' + i, name: '会员' + i, phone: '138' + String(10000000 + i),
  cardNo: String(100001 + i), level: '普通', balance: i % 500, points: i % 10000,
  totalSpent: i % 5000, joinedAt: '2026-01-01' });
const mb = n => (n / 1048576).toFixed(1) + 'MB';
const rss = () => mb(process.memoryUsage().rss);
const WORK = path.join(__dirname, 'work'); fs.mkdirSync(WORK, { recursive: true });

(async () => {
  const dir = fs.mkdtempSync(path.join(WORK, 'bk100k-'));
  const db = createDb({ dataDir: dir, Database });
  if (!db.ok) throw new Error('createDb ' + JSON.stringify(db));
  let t = Date.now();
  const S = { store: { name: '十万店' },
    bills: Array.from({ length: 100000 }, (_, i) => bill(i)),
    members: Array.from({ length: 100000 }, (_, i) => member(i)),
    memberLedger: [], tables: [], dishes: [], seq: { bill: 100001 } };
  const seed = db.save('pcpos_v1', JSON.stringify(S), 0, 'probe', true);
  console.log('seed ok=' + seed.ok + ' ms=' + (Date.now() - t) + ' rss=' + rss());
  const dbFile = fs.readdirSync(dir).find(n => n.endsWith('.db'));
  console.log('mainDb=' + dbFile + ' size=' + mb(fs.statSync(path.join(dir, dbFile)).size));

  t = Date.now();
  const bk = await db.backupNow(true);
  const bkMs = Date.now() - t;
  const bkSize = bk.file && fs.existsSync(bk.file) ? fs.statSync(bk.file).size : 0;
  const head = bk.file && fs.existsSync(bk.file)
    ? fs.readFileSync(bk.file).subarray(0, 8).toString('latin1') : '-';
  ck('1 10万加密备份成功', bk.ok && head === 'DSCJENC1',
    `ok=${bk.ok} err=${bk.error || ''} ms=${bkMs} size=${mb(bkSize)} head=${head} rss=${rss()}`);

  // 改数据: 店名+删一半账单(模拟恢复前当前数据不同)
  S.store.name = '改后店'; S.bills = S.bills.slice(0, 50000);
  const seed2 = db.save('pcpos_v1', JSON.stringify(S), seed.rev || 0, 'probe', true);
  console.log('mutate ok=' + seed2.ok + ' rss=' + rss());

  t = Date.now();
  const r = await db.restoreBackup(path.basename(bk.file));
  const rMs = Date.now() - t;
  let counts = null;
  try {
    const st = db.bigStats('pcpos_v1'); // load 是截断缓存(账单2万/会员2千), 全量以行级表为准
    const p = JSON.parse(db.load('pcpos_v1').payload);
    counts = { name: p.store.name, bills: st.bills, members: st.members };
  } catch (e) { counts = { error: e.message }; }
  ck('2 10万加密备份恢复数据完整且60秒内', r.ok && rMs < 60000 && counts.bills === 100000 && counts.members === 100000 && counts.name === '十万店',
    `ok=${r.ok} err=${r.error || ''} ms=${rMs} counts=${JSON.stringify(counts)} rss=${rss()}`);
  db.close();

  // 换机: 只拷备份目录
  const dir2 = fs.mkdtempSync(path.join(WORK, 'bk100k-dev2-'));
  fs.cpSync(path.join(dir, '备份'), path.join(dir2, '备份'), { recursive: true });
  // 恢复前安全备份(改后数据)比原备份新, 换机自动恢复会先选它(正确行为); 本项验原备份, 先移除安全备份
  for (const n of fs.readdirSync(path.join(dir2, '备份')))
    if (/^恢复前-/.test(n)) fs.unlinkSync(path.join(dir2, '备份', n));
  t = Date.now();
  const db2 = createDb({ dataDir: dir2, Database });
  let c2 = null;
  try {
    const st = db2.bigStats('pcpos_v1');
    const p = JSON.parse(db2.load('pcpos_v1').payload);
    c2 = { name: p.store.name, bills: st.bills, members: st.members };
  } catch (e) { c2 = { error: e.message }; }
  const info2 = db2.ok ? db2.info() : {};
  ck('3 换机只拷备份目录10万自动恢复', db2.ok && !info2.corruptBlock && c2.bills === 100000 && c2.members === 100000,
    `ok=${db2.ok} corruptBlock=${info2.corruptBlock} ms=${Date.now() - t} counts=${JSON.stringify(c2)} rss=${rss()}`);
  if (db2.ok) db2.close();

  console.log(`TOTAL ${pass}/${pass + fail}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('PROBE ERROR', e); process.exit(2); });
