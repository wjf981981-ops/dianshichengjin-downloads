'use strict';
/* V09-M03 fix1 probe: real source/app/db.js via node:sqlite shim.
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
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09-m03-fix1-'));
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

// M08 static order + no-isolate regex, with mutation negative tests
const src = fs.readFileSync(DBJS, 'utf8');
function staticOk(s) {
  const mig = s.indexOf('try { migrateConstraints(); }');
  const bump = s.indexOf("VALUES('schema_version',?)", mig);
  return mig > 0 && bump > mig &&
    /schema_too_new\|pre_migration_backup_failed\|migration_failed/.test(s) &&
    s.includes("throw new Error('migration_failed: '");
}
t('M08 source order migrate-before-bump + no-isolate', staticOk(src));
t('M08 negative: bump-before-migrate mutation rejected',
  !staticOk(src.replace('try { migrateConstraints(); }', '/*mutated*/')));
t('M08 negative: dropping migration_failed from regex rejected',
  !staticOk(src.replace('pre_migration_backup_failed|migration_failed', 'pre_migration_backup_failed')));
const sha = crypto.createHash('sha256').update(fs.readFileSync(DBJS)).digest('hex');
console.log('SOURCE db.js sha256=' + sha + ' bytes=' + fs.statSync(DBJS).size);
t('M08 source sha256 recorded', /^[0-9a-f]{64}$/.test(sha));

try { fs.rmSync(root, { recursive: true, force: true }); } catch (_) {}
console.log(`SUMMARY PASS=${pass} FAIL=${fail} SKIP=${skip}`);
process.exit(fail ? 1 : 0);
