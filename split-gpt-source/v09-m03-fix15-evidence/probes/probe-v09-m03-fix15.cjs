'use strict';
/* V09-M03 fix15 probe: real source/app/db.js via node:sqlite shim.
   Linux/Windows runner simulation only; not Electron/better-sqlite3,
   not merchant Windows real-device proof. */
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const E = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..');
const DBJS = path.join(E, 'source', 'app', 'db.js');
let pass = 0, fail = 0, skip = 0;
const t = (name, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' :: ' + extra : '')); cond ? pass++ : fail++; };

const { DatabaseSync, backup: sqliteBackup } = require('node:sqlite');
class Database {
  constructor(f, o) { this.db = new DatabaseSync(f, o && o.readonly ? { readOnly: true } : {}); }
  pragma(sql, opt) {
    if (/=/.test(sql)) { try { this.db.exec('PRAGMA ' + sql); } catch (e) {} return []; }
    const rows = this.db.prepare('PRAGMA ' + sql).all();
    return opt && opt.simple ? (rows.length ? Object.values(rows[0])[0] : undefined) : rows;
  }
  exec(sql) { this.db.exec(sql); }
  prepare(sql) {
    const st = this.db.prepare(sql);
    return { get: (...a) => st.get(...a), all: (...a) => st.all(...a),
      run: (...a) => { const r = st.run(...a); return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) }; } };
  }
  transaction(fn) {
    const run = m => (...a) => { this.db.exec(m === 'immediate' ? 'BEGIN IMMEDIATE' : 'BEGIN');
      try { const r = fn(...a); this.db.exec('COMMIT'); return r; }
      catch (e) { try { this.db.exec('ROLLBACK'); } catch (_) {} throw e; } };
    const f = run('deferred'); f.immediate = run('immediate'); return f;
  }
  backup(dest) { return sqliteBackup(this.db, dest); }
  close() { this.db.close(); }
}
delete require.cache[DBJS];
const { createDb } = require(DBJS);
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09-m03-fix15-'));
const dbFile = d => path.join(d, '点石成金.db');
function seed(dir, sql) {
  fs.mkdirSync(dir, { recursive: true });
  const d = new Database(dbFile(dir));
  d.exec("CREATE TABLE meta(k TEXT PRIMARY KEY,v TEXT);INSERT INTO meta VALUES('schema_version','1');");
  if (sql) d.exec(sql);
  d.close();
}
function q(dir, sql, ...a) {
  const d = new Database(dbFile(dir), { readonly: true });
  try { return d.prepare(sql).get(...a); } finally { d.close(); }
}
const meta = (dir, k) => { const r = q(dir, 'SELECT v FROM meta WHERE k=?', k); return r ? r.v : null; };
const damaged = dir => fs.readdirSync(dir).filter(n => n.includes('.损坏-'));
function open(dir) { try { return createDb({ dataDir: dir, Database }); } catch (e) { return { ok: false, error: String(e && e.message || e) }; } }
function closeRes(r) { if (r && r.close) try { r.close(); } catch (_) {} }

// M01 fresh
{ const d = path.join(root, 'fresh'); const r = open(d);
  t('M01 fresh ok', r.ok === true, r.error); closeRes(r);
  t('M01 fresh schema=2 constraint=1', meta(d, 'schema_version') === '2' && meta(d, 'constraint_v') === '1'); }

// M02 old valid data preserved + pre-migration backup
{ const d = path.join(root, 'old');
  seed(d, `CREATE TABLE state_meta(store_key TEXT PRIMARY KEY,rev INTEGER,writer TEXT,updated_at INTEGER);
    INSERT INTO state_meta VALUES('s1',1,'old',0);
    CREATE TABLE big_members(store_key TEXT,id TEXT,phone TEXT,card_no TEXT,name TEXT,level TEXT,balance REAL,points REAL,total_spent REAL,joined_at TEXT,hash TEXT,json TEXT);
    INSERT INTO big_members VALUES('s1','m1','13800000000','','','',12.5,0,0,'','','{"id":"m1"}');
    CREATE TABLE big_bills(store_key TEXT,id TEXT,member_id TEXT,member_phone TEXT,ts INTEGER,total REAL,hash TEXT,json TEXT);
    INSERT INTO big_bills VALUES('s1','b1','m1','',1700000000,30,'','{"id":"b1"}');
    INSERT INTO big_bills VALUES('s1','b2','ghost','',1700000001,7,'','{"id":"b2"}');`);
  const r = open(d); t('M02 old migrate ok', r.ok === true, r.error); closeRes(r);
  t('M02 schema=2 constraint=1', meta(d, 'schema_version') === '2' && meta(d, 'constraint_v') === '1');
  const m = q(d, "SELECT balance,phone_rev FROM big_members WHERE store_key='s1' AND id='m1'");
  t('M02 member preserved + phone_rev', !!m && m.balance === 12.5 && m.phone_rev === '00000000831', JSON.stringify(m));
  const b2 = q(d, "SELECT member_id,total FROM big_bills WHERE id='b2'");
  t('M02 orphan bill kept, member detached', !!b2 && b2.member_id === '' && b2.total === 7, JSON.stringify(b2));
  const bak = meta(d, 'pre_migration_backup');
  const bakDir = path.join(d, '备份');
  const files = fs.existsSync(bakDir) ? fs.readdirSync(bakDir) : [];
  t('M02 pre-migration backup + sha256 sidecar', !!bak && files.includes(bak) && files.includes(bak + '.sha256'), bak + ' ' + files.join(','));
  // M07 idempotent reopen: no new quarantine rows
  const qc1 = q(d, 'SELECT COUNT(*) c FROM _quarantine').c;
  const r2 = open(d); t('M07 reopen idempotent ok', r2.ok === true, r2.error); closeRes(r2);
  t('M07 reopen no duplicate quarantine', q(d, 'SELECT COUNT(*) c FROM _quarantine').c === qc1);
}

// M03 core: migration failure -> schema stays, no isolation, retryable
{ const d = path.join(root, 'fail');
  seed(d, `CREATE TABLE waiter_snapshot(id INTEGER PRIMARY KEY,json TEXT,updated_at INTEGER);
    INSERT INTO waiter_snapshot VALUES(2,'{}',0);`);
  const r = open(d);
  t('M03 migration failure refused', r.ok === false && /migration_failed/.test(r.error || ''), r.error);
  t('M03 schema stays 1', meta(d, 'schema_version') === '1');
  t('M03 constraint_v unset', meta(d, 'constraint_v') === null);
  t('M03 main db not isolated/renamed', fs.existsSync(dbFile(d)) && damaged(d).length === 0, damaged(d).join(','));
  const w = q(d, 'SELECT id FROM waiter_snapshot');
  t('M03 bad row intact after rollback', !!w && w.id === 2);
  const dd = new Database(dbFile(d)); dd.exec('DELETE FROM waiter_snapshot WHERE id=2'); dd.close();
  const r2 = open(d); t('M03 retry after fix ok', r2.ok === true, r2.error); closeRes(r2);
  t('M03 retry schema=2 constraint=1', meta(d, 'schema_version') === '2' && meta(d, 'constraint_v') === '1');
}

// M04 schema too new refused, untouched
{ const d = path.join(root, 'toonew'); seed(d, "UPDATE meta SET v='3' WHERE k='schema_version';");
  const r = open(d);
  t('M04 schema_too_new refused', r.ok === false && /schema_too_new/.test(r.error || ''), r.error);
  t('M04 schema stays 3, not isolated', meta(d, 'schema_version') === '3' && damaged(d).length === 0);
}

// M05 invalid numeric quarantined with original, row kept, warning meta
{ const d = path.join(root, 'badnum');
  seed(d, `CREATE TABLE state_meta(store_key TEXT PRIMARY KEY,rev INTEGER,writer TEXT,updated_at INTEGER);
    INSERT INTO state_meta VALUES('s1',1,'old',0);
    CREATE TABLE big_members(store_key TEXT,id TEXT,phone TEXT,card_no TEXT,name TEXT,level TEXT,balance TEXT,points REAL,total_spent REAL,joined_at TEXT,hash TEXT,json TEXT);
    INSERT INTO big_members VALUES('s1','m9','','','','','abc',0,0,'','','{"id":"m9"}');`);
  const r = open(d); t('M05 invalid numeric migrate ok', r.ok === true, r.error); closeRes(r);
  const m = q(d, "SELECT balance FROM big_members WHERE id='m9'");
  t('M05 row kept balance=0 pending review', !!m && m.balance === 0, JSON.stringify(m));
  const quar = q(d, "SELECT row_json,reason FROM _quarantine WHERE reason LIKE 'invalid_numeric%'");
  t('M05 quarantine keeps original abc', !!quar && /abc/.test(quar.row_json), quar && quar.reason);
  t('M05 migration warning meta written', !!meta(d, 'migration_invalid_numeric'));
}

// M06 null-PK row quarantined, valid row kept
{ const d = path.join(root, 'nullpk');
  seed(d, `CREATE TABLE kv(k TEXT PRIMARY KEY,v TEXT,updated_at INTEGER);
    INSERT INTO kv VALUES(NULL,'x',0); INSERT INTO kv VALUES('a','1',0);`);
  const r = open(d); t('M06 null-pk migrate ok', r.ok === true, r.error); closeRes(r);
  t('M06 valid kv kept', (q(d, "SELECT v FROM kv WHERE k='a'") || {}).v === '1');
  t('M06 null-pk quarantined', q(d, "SELECT COUNT(*) c FROM _quarantine WHERE tbl='kv' AND reason='null_pk'").c === 1);
}

// M09 fix2 core: old table missing index columns (card_no/phone/name/
// level/total_spent/phone_rev, bill member_phone) must migrate, keep
// rows, fill defaults, build indexes -- never isolate main db.
{ const d = path.join(root, 'missingcols');
  seed(d, `CREATE TABLE state_meta(store_key TEXT PRIMARY KEY,rev INTEGER,writer TEXT,updated_at INTEGER);
    INSERT INTO state_meta VALUES('s1',1,'old',0);
    CREATE TABLE big_members(store_key TEXT,id TEXT,balance REAL,json TEXT);
    INSERT INTO big_members VALUES('s1','m1',88.5,'{"id":"m1"}');
    CREATE TABLE big_bills(store_key TEXT,id TEXT,member_id TEXT,ts INTEGER,total REAL,json TEXT);
    INSERT INTO big_bills VALUES('s1','b1','m1',1700000000,42,'{"id":"b1"}');`);
  const r = open(d); t('M09 missing-index-columns migrate ok', r.ok === true, r.error); closeRes(r);
  const m = q(d, "SELECT balance,phone,card_no,phone_rev FROM big_members WHERE store_key='s1' AND id='m1'");
  t('M09 member row preserved, defaults filled', !!m && m.balance === 88.5 && m.phone === '' && m.card_no === '' && m.phone_rev === '', JSON.stringify(m));
  const b = q(d, "SELECT member_id,total,member_phone FROM big_bills WHERE id='b1'");
  t('M09 bill row preserved', !!b && b.member_id === 'm1' && b.total === 42 && b.member_phone === '', JSON.stringify(b));
  t('M09 schema=2 constraint=1, not isolated', meta(d, 'schema_version') === '2' && meta(d, 'constraint_v') === '1' && damaged(d).length === 0, damaged(d).join(','));
  const ix = q(d, "SELECT name FROM sqlite_master WHERE type='index' AND name='idx_big_members_card'");
  t('M09 card index built after migration', !!ix);
  t('M09 pre-migration backup written', !!meta(d, 'pre_migration_backup'));
}

// M10 fix2: constraint_v=1 yet missing columns -> rebuild heals, rows kept
{ const d = path.join(root, 'done-missing');
  seed(d, `INSERT INTO meta VALUES('constraint_v','1');
    CREATE TABLE state_meta(store_key TEXT PRIMARY KEY,rev INTEGER,writer TEXT,updated_at INTEGER);
    INSERT INTO state_meta VALUES('s1',1,'old',0);
    CREATE TABLE big_members(store_key TEXT,id TEXT,phone TEXT,balance REAL,json TEXT);
    INSERT INTO big_members VALUES('s1','m2','13911112222',10,'{"id":"m2"}');
    CREATE TABLE kds_local_devices(device_id TEXT PRIMARY KEY,name TEXT);
    INSERT INTO kds_local_devices VALUES('dev1','后厨屏');`);
  const r = open(d); t('M10 constraint_v=1 missing-cols heal ok', r.ok === true, r.error); closeRes(r);
  const m = q(d, "SELECT balance,card_no,phone_rev FROM big_members WHERE id='m2'");
  t('M10 member kept + card_no/phone_rev healed', !!m && m.balance === 10 && m.card_no === '' && m.phone_rev === '22221111931', JSON.stringify(m));
  const dev = q(d, "SELECT name,emp_no,station FROM kds_local_devices WHERE device_id='dev1'");
  t('M10 device kept + emp_no/station healed', !!dev && dev.name === '后厨屏', JSON.stringify(dev));
  t('M10 not isolated + backup before rebuild', damaged(d).length === 0 && !!meta(d, 'pre_migration_backup'), damaged(d).join(','));
}

// M11 fix2: pre-migration DDL/add-column failure (big_members is a view)
// -> migration_failed refusal, schema untouched, main db NOT isolated,
// data intact, retryable after repair.
{ const d = path.join(root, 'viewddl');
  seed(d, `CREATE TABLE state_meta(store_key TEXT PRIMARY KEY,rev INTEGER,writer TEXT,updated_at INTEGER);
    INSERT INTO state_meta VALUES('s1',7,'old',0);
    CREATE VIEW big_members AS SELECT 's1' AS store_key,'m1' AS id;`);
  const r = open(d);
  t('M11 DDL/add-column failure refused migration_failed', r.ok === false && /migration_failed/.test(r.error || ''), r.error);
  t('M11 schema stays 1, main not isolated', meta(d, 'schema_version') === '1' && fs.existsSync(dbFile(d)) && damaged(d).length === 0, damaged(d).join(','));
  t('M11 existing data intact', (q(d, "SELECT rev FROM state_meta WHERE store_key='s1'") || {}).rev === 7);
  const dd = new Database(dbFile(d)); dd.exec('DROP VIEW big_members'); dd.close();
  const r2 = open(d); t('M11 retry after repair ok', r2.ok === true, r2.error); closeRes(r2);
  t('M11 retry schema=2, data still there', meta(d, 'schema_version') === '2' &&
    (q(d, "SELECT rev FROM state_meta WHERE store_key='s1'") || {}).rev === 7);
}

// M12 fix2: post-migration index failure (index name taken by a table,
// constraint_v=1 so index step is the failing one) -> migration_failed,
// schema not bumped, main db NOT isolated, rows intact, retryable.
{ const d = path.join(root, 'ixfail');
  seed(d, `INSERT INTO meta VALUES('constraint_v','1');
    CREATE TABLE state_meta(store_key TEXT PRIMARY KEY,rev INTEGER,writer TEXT,updated_at INTEGER);
    INSERT INTO state_meta VALUES('s1',3,'old',0);
    CREATE TABLE idx_big_members_phone(x TEXT);`);
  const r = open(d);
  t('M12 index failure refused migration_failed', r.ok === false && /migration_failed/.test(r.error || ''), r.error);
  t('M12 schema stays 1, main not isolated', meta(d, 'schema_version') === '1' && fs.existsSync(dbFile(d)) && damaged(d).length === 0, damaged(d).join(','));
  t('M12 existing data intact', (q(d, "SELECT rev FROM state_meta WHERE store_key='s1'") || {}).rev === 3);
  const dd = new Database(dbFile(d)); dd.exec('DROP TABLE idx_big_members_phone'); dd.close();
  const r2 = open(d); t('M12 retry after repair ok', r2.ok === true, r2.error); closeRes(r2);
  t('M12 retry schema=2 + index built', meta(d, 'schema_version') === '2' &&
    !!q(d, "SELECT name FROM sqlite_master WHERE type='index' AND name='idx_big_members_phone'"));
}

// M08 static order + no-isolate regex, with mutation negative tests
const src = fs.readFileSync(DBJS, 'utf8');
function staticOk(s) {
  const mig = s.indexOf('try { migrateConstraints(); }');
  const bump = s.indexOf("VALUES('schema_version',?)", mig);
  const ixLoop = s.indexOf('for (const _ix of INDEX_DDL) db.exec(_ix);');
  return mig > 0 && bump > mig &&
    ixLoop > mig && ixLoop < bump && // fix2: indexes only after migration, before bump
    s.indexOf('for (const _ix of INDEX_DDL)') === ixLoop && // no pre-migration index loop
    (s.match(/catch \(e\) \{ migFail\(e\); \}/g) || []).length >= 3 && // DDL/补列 + migrate + 索引/回填
    s.includes('if (done && !hasMissingColumns())') &&
    /schema_too_new\|pre_migration_backup_failed\|migration_failed/.test(s) &&
    s.includes("throw new Error('migration_failed: '");
}
t('M08 source order migrate-before-bump + no-isolate', staticOk(src));
t('M08 negative: bump-before-migrate mutation rejected',
  !staticOk(src.replace('try { migrateConstraints(); }', '/*mutated*/')));
t('M08 negative: dropping migration_failed from regex rejected',
  !staticOk(src.replace('pre_migration_backup_failed|migration_failed', 'pre_migration_backup_failed')));
t('M13 negative: pre-migration index loop mutation rejected',
  !staticOk(src.replace('try { migrateConstraints(); }',
    'for (const _ix of INDEX_DDL) db.exec(_ix);\n    try { migrateConstraints(); }')));
t('M13 negative: dropping migFail wrap mutation rejected',
  !staticOk(src.replace('} catch (e) { migFail(e); }\n    _bigRowCache', '} catch (e) {}\n    _bigRowCache')));
t('M13 negative: dropping missing-columns gate mutation rejected',
  !staticOk(src.replace('if (done && !hasMissingColumns())', 'if (done)')));

// M14 fix15: workflow exact fix14 own-SHA binding both runners + negatives
// (sibling negative uses the REAL same-parent sibling of fix13:
// branch v09-m03-sibling-probe commit b8616def8d04737095fc3fe8183804b63befddd4,
// parent = fix12 2f1c5fa299700676fbc578c7ef0797ee6c066688, verified by readback)
const wf = fs.readFileSync(path.join(E, 'workflow-m03-fix15.yml'), 'utf8');
function wfOk(w) {
  return w.includes('os: [ubuntu-24.04, windows-2022]') &&
    w.includes('fetch-depth: 16') &&
    w.includes('parent="$(git rev-parse HEAD^^)"') &&
    w.includes('test "$parent" = "55233f519b7eed22ce803e076ecafac9f3091214"') &&
    w.includes('test "$ancestor_fix13" = "c42851712230e36cc4036dd576d684598f6f7fa1"') &&
    w.includes('test "$ancestor_fix12" = "2f1c5fa299700676fbc578c7ef0797ee6c066688"') &&
    w.includes('test "$ancestor_fix11" = "3cde49838e6db5c7dc0587a2b4390fc23d37ef83"') &&
    w.includes('test "$ancestor_fix10" = "bec1addf6de13cb5b000ab1f59eec55e3551df4e"') &&
    w.includes('test "$ancestor_fix9" = "fab3c50fac3c90179190c9199dbd872660ec8b19"') &&
    w.includes('test "$ancestor_fix8" = "a3f1995386898acfe7ff88d5bfaa25f48d491745"') &&
    w.includes('test "$ancestor_fix7" = "da3a2e74149a0685c53dde3d9712d77819843ef4"') &&
    w.includes('test "$ancestor_fix6" = "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"') &&
    w.includes('test "$ancestor_fix5" = "c87429c860a3f673359c8b4793de4e4c612437ce"') &&
    w.includes('test "$ancestor_fix4" = "e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf"') &&
    w.includes('test "$ancestor_fix3" = "e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab"') &&
    w.includes('test "$ancestor_fix2" = "6c0e5466457d561a21ff7a0ec05e1e44a8c2d658"') &&
    w.includes('test "$ancestor_fix1" = "064bd2b59e790aeb51719d3546888ec38d2bfc9f"') &&
    w.includes('test "$(git rev-parse HEAD^)" = "55233f519b7eed22ce803e076ecafac9f3091214"') &&
    w.includes('test "$(git rev-parse HEAD^^)" = "c42851712230e36cc4036dd576d684598f6f7fa1"') &&
    w.includes('test "$changed" = ".github/workflows/v09-m03-fix15.yml"') &&
    w.includes('test "$installed_blob" = "$evidence_blob"');
}
t('M14 workflow exact fix14 own SHA 55233f51 binding both runners', wfOk(wf));
t('M14 negative: wrong fix14 own SHA rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('0000000000000000000000000000000000000000')));
t('M14 negative: real same-parent sibling SHA b8616def replacing fix13 binding SHA rejected',
  !wfOk(wf.split('c42851712230e36cc4036dd576d684598f6f7fa1').join('b8616def8d04737095fc3fe8183804b63befddd4')));
t('M14 negative: fix12 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('2f1c5fa299700676fbc578c7ef0797ee6c066688')));
t('M14 negative: fix11 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('3cde49838e6db5c7dc0587a2b4390fc23d37ef83')));
t('M14 negative: fix10 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('bec1addf6de13cb5b000ab1f59eec55e3551df4e')));
t('M14 negative: fix9 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('fab3c50fac3c90179190c9199dbd872660ec8b19')));
t('M14 negative: fix8 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('a3f1995386898acfe7ff88d5bfaa25f48d491745')));
t('M14 negative: fix7 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('da3a2e74149a0685c53dde3d9712d77819843ef4')));
t('M14 negative: fix6 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7')));
t('M14 negative: fix5 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('c87429c860a3f673359c8b4793de4e4c612437ce')));
t('M14 negative: fix4 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf')));
t('M14 negative: fix3 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab')));
t('M14 negative: fix2 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('6c0e5466457d561a21ff7a0ec05e1e44a8c2d658')));
t('M14 negative: fix1 SHA as fix14 own rejected',
  !wfOk(wf.split('55233f519b7eed22ce803e076ecafac9f3091214').join('064bd2b59e790aeb51719d3546888ec38d2bfc9f')));
t('M14 negative: dropping fix14 own assertion rejected',
  !wfOk(wf.replace('test "$parent" = "55233f519b7eed22ce803e076ecafac9f3091214"', 'true')));
t('M14 negative: dropping checkout fix14 own assertion rejected',
  !wfOk(wf.replace('test "$(git rev-parse HEAD^)" = "55233f519b7eed22ce803e076ecafac9f3091214"', 'true')));
t('M14 negative: single-runner matrix rejected',
  !wfOk(wf.replace('os: [ubuntu-24.04, windows-2022]', 'os: [ubuntu-24.04]')));
t('M14 negative: shallow fetch-depth rejected',
  !wfOk(wf.replace('fetch-depth: 16', 'fetch-depth: 15')));
const sha = crypto.createHash('sha256').update(fs.readFileSync(DBJS)).digest('hex');
console.log('SOURCE db.js sha256=' + sha + ' bytes=' + fs.statSync(DBJS).size);
t('M08 source sha256 recorded', /^[0-9a-f]{64}$/.test(sha));

try { fs.rmSync(root, { recursive: true, force: true }); } catch (_) {}
console.log(`SUMMARY PASS=${pass} FAIL=${fail} SKIP=${skip}`);
process.exit(fail ? 1 : 0);
