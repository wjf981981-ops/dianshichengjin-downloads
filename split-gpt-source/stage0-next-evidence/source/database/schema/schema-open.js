'use strict';
/* split-deep: 原 db.js 第309-653行逐字切分 (表结构/约束迁移/开库/预编译语句/事务)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc1387(L){
L.__up.fs.mkdirSync(L.__up.dataDir, { recursive: true });
L.__up.fs.mkdirSync(L.__up.imgDir, { recursive: true });
try { L.__up.fs.mkdirSync(L.__up.backupDir, { recursive: true }); } catch (e) {}
L.__up.ctx.db = new L.__up.Database(L.__up.dbPath);
L.__up.ctx.db.pragma('journal_mode = WAL');
L.__up.ctx.db.pragma('wal_autocheckpoint = 1000');
L.__up.ctx.db.pragma('journal_size_limit = 67108864');
L.__up.ctx.db.pragma('synchronous = FULL');
L.__up.ctx.db.pragma('foreign_keys = ON');
L.__up.ctx.db.pragma('busy_timeout = 1000');
try { L.__up.ctx.db.pragma('mmap_size = 268435456'); L.__up.ctx.db.pragma('cache_size = -65536'); } catch (e) {}
L.chk=(L.__up.ctx.db.pragma('quick_check', { simple: true }));
try { L.__up.ctx.db.pragma('mmap_size = 0'); } catch (e) {}
if (L.chk !== 'ok') throw new Error('integrity:' + L.chk);
{ // V06-555: 降级先报 schema_too_new, 不许被迁移前备份校验失败掩盖
  let _sv0 = 0;
  try { const r0 = L.__up.ctx.db.prepare("SELECT v FROM meta WHERE k='schema_version'").get(); _sv0 = r0 ? (+r0.v || 0) : 0; } catch (e) {}
  if (_sv0 > L.__up.SCHEMA_VERSION) throw new Error('schema_too_new: 数据库版本 ' + _sv0 + ' 高于本程序支持的 ' + L.__up.SCHEMA_VERSION + '，请升级软件后再打开，不要用旧版营业');
}
L.__up.preMigrationBackupIfNeeded();
for (L._t of Object.keys(L.__up.ctx.TABLE_DDL)) L.__up.ctx.db.exec(L.__up.ctx.TABLE_DDL[L._t]);
try {
      const mcols = L.__up.ctx.db.pragma('table_info(big_members)').map(c => c.name);
      if (mcols.length && !mcols.includes('phone_rev'))
        L.__up.ctx.db.exec("ALTER TABLE big_members ADD COLUMN phone_rev TEXT NOT NULL DEFAULT ''");
    } catch (e) {}
for (L._ix of L.__up.ctx.INDEX_DDL) L.__up.ctx.db.exec(L._ix);
L.__up.ctx._bigRowCache = {};
}
function __fsc1388(L){
try {
      const cols = L.__up.ctx.db.pragma('table_info(kds_local_devices)').map(c => c.name);
      if (!cols.includes('emp_no')) L.__up.ctx.db.exec('ALTER TABLE kds_local_devices ADD COLUMN emp_no TEXT');
      if (!cols.includes('station')) L.__up.ctx.db.exec('ALTER TABLE kds_local_devices ADD COLUMN station TEXT');
      const ecols = L.__up.ctx.db.pragma('table_info(kds_local_employees)').map(c => c.name);
      if (!ecols.includes('login_salt')) L.__up.ctx.db.exec('ALTER TABLE kds_local_employees ADD COLUMN login_salt TEXT');
      if (!ecols.includes('login_key')) L.__up.ctx.db.exec('ALTER TABLE kds_local_employees ADD COLUMN login_key TEXT');
      if (!ecols.includes('disabled')) L.__up.ctx.db.exec('ALTER TABLE kds_local_employees ADD COLUMN disabled INTEGER DEFAULT 0'); // T029 停用保留账号
      const evcols = L.__up.ctx.db.pragma('table_info(kds_local_events)').map(c => c.name);
      if (evcols.length && !evcols.includes('claimed_until'))
        L.__up.ctx.db.exec('ALTER TABLE kds_local_events ADD COLUMN claimed_until INTEGER');
      if (evcols.length && !evcols.includes('claim_id'))
        L.__up.ctx.db.exec("ALTER TABLE kds_local_events ADD COLUMN claim_id TEXT NOT NULL DEFAULT ''");
    } catch (e) {}
L.sv=(0);
try { const r = L.__up.ctx.db.prepare("SELECT v FROM meta WHERE k='schema_version'").get(); L.sv = r ? (+r.v || 0) : 0; } catch (e) {}
}
function __fsc1389(L){
if (L.sv > L.__up.SCHEMA_VERSION) throw new Error('schema_too_new: 数据库版本 ' + L.sv + ' 高于本程序支持的 ' + L.__up.SCHEMA_VERSION + '，请升级软件后再打开，不要用旧版营业');
if (L.sv < L.__up.SCHEMA_VERSION)
        L.__up.ctx.db.prepare("INSERT INTO meta(k,v) VALUES('schema_version',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(String(L.__up.SCHEMA_VERSION));
L.__up.migrateConstraints();
try {
      const need = L.__up.ctx.db.prepare("SELECT store_key,id,phone FROM big_members WHERE phone<>'' AND phone_rev=''").all();
      if (need.length) {
        const up = L.__up.ctx.db.prepare('UPDATE big_members SET phone_rev=? WHERE store_key=? AND id=?');
        const tx = L.__up.ctx.db.transaction(() => {
          for (L.r of need) up.run(String(L.r.phone).split('').reverse().join(''), L.r.store_key, L.r.id);
        });
        (tx.immediate || tx)();
      }
    } catch (e) {}
L.row=(L.__up.ctx.db.prepare("SELECT v FROM meta WHERE k='last_backup'").get());
if (L.row) L.__up.ctx.lastBackup = L.row.v || '';
return {__r:1,v:(true)}
}
function __fsd1386(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1387,__fsc1388,__fsc1389];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1390(L){
L.ensureSentinel=function ensureSentinel(key) {
    const j = '{"id":"","_sentinel":true}';
    try { L.ctx.db.prepare("INSERT OR IGNORE INTO big_members(store_key,id,hash,json) VALUES(?,'',?,?)")
      .run(key, L.sha256(Buffer.from(j, 'utf8')), j); } catch (e) {}
  };
L.createTriggers=function createTriggers() {
    L.ctx.db.exec(`
      CREATE TRIGGER IF NOT EXISTS trg_member_del_detach BEFORE DELETE ON big_members WHEN OLD.id<>''
      BEGIN
        INSERT OR IGNORE INTO big_members(store_key,id,json) VALUES(OLD.store_key,'','{"id":"","_sentinel":true}');
        UPDATE big_bills SET member_id='' WHERE store_key=OLD.store_key AND member_id=OLD.id;
        UPDATE big_ledger SET member_id='' WHERE store_key=OLD.store_key AND member_id=OLD.id;
        UPDATE big_archive_bills SET member_id='' WHERE store_key=OLD.store_key AND member_id=OLD.id;
        UPDATE big_archive_ledger SET member_id='' WHERE store_key=OLD.store_key AND member_id=OLD.id;
      END;
      CREATE TRIGGER IF NOT EXISTS trg_sentinel_keep BEFORE DELETE ON big_members WHEN OLD.id=''
      BEGIN SELECT RAISE(ABORT,'sentinel_member'); END;
    `);
  };
L.open=function open(){return __fsd1386(L,this,arguments)};
L.prepareStmts=function prepareStmts() {
    L.ctx.qMeta = L.ctx.db.prepare('SELECT rev, writer FROM state_meta WHERE store_key=?');
    L.ctx.qFields = L.ctx.db.prepare('SELECT field, json FROM state_fields WHERE store_key=?');
    L.ctx.qHashes = L.ctx.db.prepare('SELECT field, hash FROM state_fields WHERE store_key=?');
    L.ctx.upField = L.ctx.db.prepare('INSERT INTO state_fields(store_key,field,json,hash) VALUES(?,?,?,?) ON CONFLICT(store_key,field) DO UPDATE SET json=excluded.json, hash=excluded.hash');
    L.ctx.delField = L.ctx.db.prepare('DELETE FROM state_fields WHERE store_key=? AND field=?');
    L.ctx.upMeta = L.ctx.db.prepare('INSERT INTO state_meta(store_key,rev,writer,updated_at) VALUES(?,?,?,?) ON CONFLICT(store_key) DO UPDATE SET rev=excluded.rev, writer=excluded.writer, updated_at=excluded.updated_at');
    L.ctx.qKv = L.ctx.db.prepare('SELECT v FROM kv WHERE k=?');
    L.ctx.upKv = L.ctx.db.prepare('INSERT INTO kv(k,v,updated_at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated_at=excluded.updated_at');
    L.ctx.upImg = L.ctx.db.prepare('INSERT OR IGNORE INTO images(hash,ext,size,created_at) VALUES(?,?,?,?)');
  };
L.writeTx=function writeTx(fn) {
    return (...args) => {
      if (L.ctx._txDepth > 0) return fn(...args);
      const tx = L.ctx.db.transaction((...a) => {
        L.ctx._txDepth++;
        try { return fn(...a); } finally { L.ctx._txDepth--; }
      });
      return (tx.immediate || tx)(...args);
    };
  };
}
function __fsc1391(L){
L.open();
if (L.preSize === 0) L.needRecover = true; // 零字节文件被 SQLite 当空库打开
      else {
        try {
          const c1 = L.ctx.db.prepare('SELECT COUNT(*) c FROM state_meta').get().c || 0;
          const c2 = L.ctx.db.prepare('SELECT COUNT(*) c FROM kv').get().c || 0;
          if (!c1 && !c2 && L.preSize > 0 && L.listBackupFiles().length) {
            // 库里一条状态都没有但有备份: 疑似被清空/截断, 优先恢复备份
            const hasData = L.listBackupFiles().some(b => L.validateDbFile(b.file));
            if (hasData) L.needRecover = true;
          }
        } catch (e) {}
      }
}
function __fsc1396(L){
if (/schema_too_new|pre_migration_backup_failed/.test(String((L.e && L.e.message) || L.e))) { // T747/DB005 拒开, 不隔离不覆盖健康主库
        try { if (L.ctx.db) L.ctx.db.close(); } catch (_) {}
        L.ctx.openResult = { ok: false, error: String((L.e && L.e.message) || L.e), dbPath:L.dbPath }; return {__r:1,v:L.ctx.openResult}
      }
}
function __fsc1397(L){
if (L.preSize > 0 && /locked|busy|EPERM|EACCES|permission/i.test(String((L.e && L.e.message) || L.e))) {
        try { if (L.ctx.db) L.ctx.db.close(); } catch (_) {}
        L.ctx.openResult = { ok: false, error: String((L.e && L.e.message) || L.e), dbPath:L.dbPath }; return {__r:1,v:L.ctx.openResult}
      }
L.needRecover = true;
}
function __fsc1401(L){
if (L.ctx.db) { try { L.ctx.db.close(); } catch (_) {} L.ctx.db = null; }
if (L.fs.existsSync(L.dbPath) && L.preSize !== 0) {
          const bad = L.dbPath + '.损坏-' + Date.now();
          try {
            L.fs.renameSync(L.dbPath, bad);
            for (L.suf of ['-wal', '-shm']) {
              try { if (L.fs.existsSync(L.dbPath + L.suf)) L.fs.renameSync(L.dbPath + L.suf, bad + L.suf); } catch (_) {}
            }
            L.ctx.recoveredFromCorrupt = bad;
          } catch (_) {}
        } else if (L.preSize === 0) {
          L.ctx.recoveredFromCorrupt = L.dbPath + ' (零字节)';
          try { L.fs.unlinkSync(L.dbPath); } catch (_) {}
        }
if (!L.restoreLatestBackupToMain()) L.ctx.corruptBlock = true;
L.open();
}
function __fsc1406(L){
L.ctx.openResult = { ok: false, error: String((L.e2 && L.e2.message) || L.e2), dbPath:L.dbPath }; return {__r:1,v:L.ctx.openResult}
}
function __fsc1410(L){
try{var __fshs1403=[__fsc1401],__fso1402=null;for(var __fsi1404=0;__fsi1404<__fshs1403.length;__fsi1404++){__fso1402=__fshs1403[__fsi1404](L);if(__fso1402)break}if(__fso1402){if(__fso1402.__r)return __fso1402;}}catch(__fse1405){L.e2=__fse1405;var __fshs1408=[__fsc1406],__fso1407=null;for(var __fsi1409=0;__fsi1409<__fshs1408.length;__fsi1409++){__fso1407=__fshs1408[__fsi1409](L);if(__fso1407)break}if(__fso1407){if(__fso1407.__r)return __fso1407;}}
}
function __fsc1414(L){
({Database:L.Database,SCHEMA_VERSION:L.SCHEMA_VERSION,backupDir:L.backupDir,dataDir:L.dataDir,dbPath:L.dbPath,fs:L.fs,imgDir:L.imgDir,path:L.path,sha256:L.sha256}=(L.ctx));
L.listBackupFiles=((...a) => L.ctx.listBackupFiles(...a));
L.preMigrationBackupIfNeeded=((...a) => L.ctx.preMigrationBackupIfNeeded(...a));
L.restoreLatestBackupToMain=((...a) => L.ctx.restoreLatestBackupToMain(...a));
L.validateDbFile=((...a) => L.ctx.validateDbFile(...a));
L.migrateConstraints=((...a) => L.ctx.migrateConstraints(...a));
L.ctx.NUMCHK = c => "CHECK(typeof(" + c + ") IN ('integer','real'))";
L.ctx.TABLE_DDL = {
    meta: "CREATE TABLE IF NOT EXISTS meta(k TEXT NOT NULL PRIMARY KEY, v TEXT NOT NULL DEFAULT '')",
    kv: "CREATE TABLE IF NOT EXISTS kv(k TEXT NOT NULL PRIMARY KEY, v TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0)",
    state_meta: "CREATE TABLE IF NOT EXISTS state_meta(store_key TEXT NOT NULL PRIMARY KEY, rev INTEGER NOT NULL DEFAULT 0, writer TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0)",
    state_fields: "CREATE TABLE IF NOT EXISTS state_fields(store_key TEXT NOT NULL, field TEXT NOT NULL, json TEXT NOT NULL DEFAULT 'null', hash TEXT NOT NULL DEFAULT '', PRIMARY KEY(store_key, field))",
    images: "CREATE TABLE IF NOT EXISTS images(hash TEXT NOT NULL PRIMARY KEY, ext TEXT NOT NULL DEFAULT '', size INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL DEFAULT 0)",
    big_members: "CREATE TABLE IF NOT EXISTS big_members(store_key TEXT NOT NULL, id TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', card_no TEXT NOT NULL DEFAULT '', name TEXT NOT NULL DEFAULT '', level TEXT NOT NULL DEFAULT '', balance REAL NOT NULL DEFAULT 0 " + L.ctx.NUMCHK('balance') + ", points REAL NOT NULL DEFAULT 0 " + L.ctx.NUMCHK('points') + ", total_spent REAL NOT NULL DEFAULT 0 " + L.ctx.NUMCHK('total_spent') + ", joined_at TEXT NOT NULL DEFAULT '', phone_rev TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id))",
    big_bills: "CREATE TABLE IF NOT EXISTS big_bills(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), total REAL NOT NULL DEFAULT 0 " + L.ctx.NUMCHK('total') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_ledger: "CREATE TABLE IF NOT EXISTS big_ledger(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), type TEXT NOT NULL DEFAULT '', amount REAL NOT NULL DEFAULT 0 " + L.ctx.NUMCHK('amount') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_archive_bills: "CREATE TABLE IF NOT EXISTS big_archive_bills(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), total REAL NOT NULL DEFAULT 0 " + L.ctx.NUMCHK('total') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_archive_ledger: "CREATE TABLE IF NOT EXISTS big_archive_ledger(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), type TEXT NOT NULL DEFAULT '', amount REAL NOT NULL DEFAULT 0 " + L.ctx.NUMCHK('amount') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_shards: "CREATE TABLE IF NOT EXISTS big_shards(store_key TEXT NOT NULL, shard TEXT NOT NULL, hash TEXT NOT NULL DEFAULT '', rows INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(store_key,shard))",
    kds_local_orders: "CREATE TABLE IF NOT EXISTS kds_local_orders(client_order_id TEXT NOT NULL PRIMARY KEY, status TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', store_name TEXT NOT NULL DEFAULT '', urge_count INTEGER NOT NULL DEFAULT 0, urged_at INTEGER, json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, checked_out_at INTEGER)",
    kds_local_items: "CREATE TABLE IF NOT EXISTS kds_local_items(client_order_id TEXT NOT NULL, client_item_id TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', qty REAL NOT NULL DEFAULT 0 " + L.ctx.NUMCHK('qty') + ", status TEXT NOT NULL DEFAULT '', present INTEGER NOT NULL DEFAULT 1, json TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(client_order_id,client_item_id), FOREIGN KEY(client_order_id) REFERENCES kds_local_orders(client_order_id) ON DELETE CASCADE)",
    kds_local_events: "CREATE TABLE IF NOT EXISTS kds_local_events(id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL DEFAULT '', client_order_id TEXT NOT NULL DEFAULT '', client_item_id TEXT NOT NULL DEFAULT '', device_id TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, read_at INTEGER, claimed_until INTEGER, claim_id TEXT NOT NULL DEFAULT '')",
    kds_local_devices: "CREATE TABLE IF NOT EXISTS kds_local_devices(device_id TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL DEFAULT '', token TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT '', approved_at INTEGER, created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, emp_no TEXT NOT NULL DEFAULT '', station TEXT NOT NULL DEFAULT '')",
    waiter_snapshot: "CREATE TABLE IF NOT EXISTS waiter_snapshot(id INTEGER NOT NULL PRIMARY KEY CHECK(id=1), json TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL DEFAULT 0)",
    waiter_pay_orders: "CREATE TABLE IF NOT EXISTS waiter_pay_orders(out_trade_no TEXT NOT NULL PRIMARY KEY, table_id TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', amount_fen INTEGER NOT NULL DEFAULT 0 CHECK(typeof(amount_fen)='integer'), status TEXT NOT NULL DEFAULT '', channel TEXT NOT NULL DEFAULT '', trade_no TEXT NOT NULL DEFAULT '', emp_no TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, paid_at INTEGER)",
    waiter_ops: "CREATE TABLE IF NOT EXISTS waiter_ops(op_id TEXT NOT NULL PRIMARY KEY, type TEXT NOT NULL DEFAULT '', table_id TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', emp_no TEXT NOT NULL DEFAULT '', event_id INTEGER, json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0)",
    kds_local_employees: "CREATE TABLE IF NOT EXISTS kds_local_employees(emp_no TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', dept TEXT NOT NULL DEFAULT '', pin_hash TEXT NOT NULL DEFAULT '', salt TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, disabled INTEGER NOT NULL DEFAULT 0, login_salt TEXT, login_key TEXT)",
    auth_nonces: "CREATE TABLE IF NOT EXISTS auth_nonces(scope TEXT NOT NULL, nonce_key TEXT NOT NULL, payload TEXT NOT NULL DEFAULT '', expires_at INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(scope,nonce_key))",
    _quarantine: "CREATE TABLE IF NOT EXISTS _quarantine(id INTEGER PRIMARY KEY AUTOINCREMENT, tbl TEXT NOT NULL, row_json TEXT NOT NULL, reason TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL DEFAULT 0)"
  };
L.ctx.INDEX_DDL = [
    'CREATE INDEX IF NOT EXISTS idx_big_members_phone ON big_members(store_key,phone)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_phone_rev ON big_members(store_key,phone_rev)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_card ON big_members(store_key,card_no)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_name ON big_members(store_key,name)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_level ON big_members(store_key,level,total_spent)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_spent ON big_members(store_key,total_spent DESC)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_bal ON big_members(store_key,balance,points)',
    'CREATE INDEX IF NOT EXISTS idx_big_bills_member_ts ON big_bills(store_key,member_id,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_bills_phone_ts ON big_bills(store_key,member_phone,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_bills_ts ON big_bills(store_key,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_bills_ts_id ON big_bills(store_key,ts DESC,id DESC)',
    'CREATE INDEX IF NOT EXISTS idx_big_ledger_member_ts ON big_ledger(store_key,member_id,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_ledger_ts ON big_ledger(store_key,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_ledger_ts_id ON big_ledger(store_key,ts DESC,id DESC)',
    'CREATE INDEX IF NOT EXISTS idx_big_archive_bills_member_ts ON big_archive_bills(store_key,member_id,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_archive_bills_ts_id ON big_archive_bills(store_key,ts DESC,id DESC)',
    'CREATE INDEX IF NOT EXISTS idx_big_archive_ledger_member_ts ON big_archive_ledger(store_key,member_id,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_archive_ledger_ts_id ON big_archive_ledger(store_key,ts DESC,id DESC)',
    'CREATE INDEX IF NOT EXISTS idx_kds_local_orders_status ON kds_local_orders(status,created_at)',
    'CREATE INDEX IF NOT EXISTS idx_kds_local_events_unread ON kds_local_events(read_at,id)',
    'CREATE INDEX IF NOT EXISTS idx_waiter_pay_table_status ON waiter_pay_orders(table_id,status,created_at)',
    'CREATE INDEX IF NOT EXISTS idx_waiter_ops_created ON waiter_ops(created_at)'
  ];
L.ctx.createTriggers = L.createTriggers;
L.preSize=(-1);
try { L.preSize = L.fs.statSync(L.dbPath).size; } catch (e) {}
if (L.preSize === -1) {
      try {
        L.fs.mkdirSync(L.dataDir, { recursive: true });
        L.fs.mkdirSync(L.imgDir, { recursive: true });
        L.fs.mkdirSync(L.backupDir, { recursive: true });
        if (L.listBackupFiles().length) {
          if (L.restoreLatestBackupToMain()) L.ctx.recoveredFromCorrupt = L.dbPath + ' (主库缺失，已从备份恢复)';
          else { L.ctx.recoveredFromCorrupt = L.dbPath + ' (主库缺失且备份不可用)'; L.ctx.corruptBlock = true; }
        }
      } catch (e) {
        // 自动恢复抛错也不许空库开业: 有备份就禁营业等人工恢复
        try {
          if (L.listBackupFiles().length) {
            L.ctx.recoveredFromCorrupt = L.dbPath + ' (主库缺失且自动恢复失败)';
            L.ctx.corruptBlock = true;
          }
        } catch (_) {}
      }
    }
L.needRecover=(false);
}
function __fsc1415(L){
try{var __fshs1393=[__fsc1391],__fso1392=null;for(var __fsi1394=0;__fsi1394<__fshs1393.length;__fsi1394++){__fso1392=__fshs1393[__fsi1394](L);if(__fso1392)break}if(__fso1392){if(__fso1392.__r)return __fso1392;}}catch(__fse1395){L.e=__fse1395;var __fshs1399=[__fsc1396,__fsc1397],__fso1398=null;for(var __fsi1400=0;__fsi1400<__fshs1399.length;__fsi1400++){__fso1398=__fshs1399[__fsi1400](L);if(__fso1398)break}if(__fso1398){if(__fso1398.__r)return __fso1398;}}
}
function __fsc1416(L){
if(L.needRecover){var __fshs1412=[__fsc1410],__fso1411=null;for(var __fsi1413=0;__fsi1413<__fshs1412.length;__fsi1413++){__fso1411=__fshs1412[__fsi1413](L);if(__fso1411)break}if(__fso1411){if(__fso1411.__r)return __fso1411;}}
L.prepareStmts();
L.ctx._txDepth = 0;
Object.assign(L.ctx, { ensureSentinel:L.ensureSentinel, createTriggers:L.createTriggers, open:L.open, prepareStmts:L.prepareStmts, writeTx:L.writeTx });
L.ensureSentinel = function (...a) { return L.ctx.ensureSentinel(...a); };
L.createTriggers = function (...a) { return L.ctx.createTriggers(...a); };
L.open = function (...a) { return L.ctx.open(...a); };
L.prepareStmts = function (...a) { return L.ctx.prepareStmts(...a); };
L.writeTx = function (...a) { return L.ctx.writeTx(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1390,__fsc1414,__fsc1415,__fsc1416];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
