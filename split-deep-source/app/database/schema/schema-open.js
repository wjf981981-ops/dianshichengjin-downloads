'use strict';
/* split-deep: 原 db.js 第309-653行逐字切分 (表结构/约束迁移/开库/预编译语句/事务)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { Database, SCHEMA_VERSION, backupDir, dataDir, dbPath, fs, imgDir, path, sha256 } = ctx;
const listBackupFiles = (...a) => ctx.listBackupFiles(...a);
const preMigrationBackupIfNeeded = (...a) => ctx.preMigrationBackupIfNeeded(...a);
const restoreLatestBackupToMain = (...a) => ctx.restoreLatestBackupToMain(...a);
const validateDbFile = (...a) => ctx.validateDbFile(...a);
  ctx.NUMCHK = c => "CHECK(typeof(" + c + ") IN ('integer','real'))";
  ctx.TABLE_DDL = {
    meta: "CREATE TABLE IF NOT EXISTS meta(k TEXT NOT NULL PRIMARY KEY, v TEXT NOT NULL DEFAULT '')",
    kv: "CREATE TABLE IF NOT EXISTS kv(k TEXT NOT NULL PRIMARY KEY, v TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0)",
    state_meta: "CREATE TABLE IF NOT EXISTS state_meta(store_key TEXT NOT NULL PRIMARY KEY, rev INTEGER NOT NULL DEFAULT 0, writer TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0)",
    state_fields: "CREATE TABLE IF NOT EXISTS state_fields(store_key TEXT NOT NULL, field TEXT NOT NULL, json TEXT NOT NULL DEFAULT 'null', hash TEXT NOT NULL DEFAULT '', PRIMARY KEY(store_key, field))",
    images: "CREATE TABLE IF NOT EXISTS images(hash TEXT NOT NULL PRIMARY KEY, ext TEXT NOT NULL DEFAULT '', size INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL DEFAULT 0)",
    big_members: "CREATE TABLE IF NOT EXISTS big_members(store_key TEXT NOT NULL, id TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', card_no TEXT NOT NULL DEFAULT '', name TEXT NOT NULL DEFAULT '', level TEXT NOT NULL DEFAULT '', balance REAL NOT NULL DEFAULT 0 " + ctx.NUMCHK('balance') + ", points REAL NOT NULL DEFAULT 0 " + ctx.NUMCHK('points') + ", total_spent REAL NOT NULL DEFAULT 0 " + ctx.NUMCHK('total_spent') + ", joined_at TEXT NOT NULL DEFAULT '', phone_rev TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id))",
    big_bills: "CREATE TABLE IF NOT EXISTS big_bills(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), total REAL NOT NULL DEFAULT 0 " + ctx.NUMCHK('total') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_ledger: "CREATE TABLE IF NOT EXISTS big_ledger(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), type TEXT NOT NULL DEFAULT '', amount REAL NOT NULL DEFAULT 0 " + ctx.NUMCHK('amount') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_archive_bills: "CREATE TABLE IF NOT EXISTS big_archive_bills(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), total REAL NOT NULL DEFAULT 0 " + ctx.NUMCHK('total') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_archive_ledger: "CREATE TABLE IF NOT EXISTS big_archive_ledger(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), type TEXT NOT NULL DEFAULT '', amount REAL NOT NULL DEFAULT 0 " + ctx.NUMCHK('amount') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_shards: "CREATE TABLE IF NOT EXISTS big_shards(store_key TEXT NOT NULL, shard TEXT NOT NULL, hash TEXT NOT NULL DEFAULT '', rows INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(store_key,shard))",
    kds_local_orders: "CREATE TABLE IF NOT EXISTS kds_local_orders(client_order_id TEXT NOT NULL PRIMARY KEY, status TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', store_name TEXT NOT NULL DEFAULT '', urge_count INTEGER NOT NULL DEFAULT 0, urged_at INTEGER, json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, checked_out_at INTEGER)",
    kds_local_items: "CREATE TABLE IF NOT EXISTS kds_local_items(client_order_id TEXT NOT NULL, client_item_id TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', qty REAL NOT NULL DEFAULT 0 " + ctx.NUMCHK('qty') + ", status TEXT NOT NULL DEFAULT '', present INTEGER NOT NULL DEFAULT 1, json TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(client_order_id,client_item_id), FOREIGN KEY(client_order_id) REFERENCES kds_local_orders(client_order_id) ON DELETE CASCADE)",
    kds_local_events: "CREATE TABLE IF NOT EXISTS kds_local_events(id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL DEFAULT '', client_order_id TEXT NOT NULL DEFAULT '', client_item_id TEXT NOT NULL DEFAULT '', device_id TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, read_at INTEGER, claimed_until INTEGER, claim_id TEXT NOT NULL DEFAULT '')",
    kds_local_devices: "CREATE TABLE IF NOT EXISTS kds_local_devices(device_id TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL DEFAULT '', token TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT '', approved_at INTEGER, created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, emp_no TEXT NOT NULL DEFAULT '', station TEXT NOT NULL DEFAULT '')",
    waiter_snapshot: "CREATE TABLE IF NOT EXISTS waiter_snapshot(id INTEGER NOT NULL PRIMARY KEY CHECK(id=1), json TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL DEFAULT 0)",
    waiter_pay_orders: "CREATE TABLE IF NOT EXISTS waiter_pay_orders(out_trade_no TEXT NOT NULL PRIMARY KEY, table_id TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', amount_fen INTEGER NOT NULL DEFAULT 0 CHECK(typeof(amount_fen)='integer'), status TEXT NOT NULL DEFAULT '', channel TEXT NOT NULL DEFAULT '', trade_no TEXT NOT NULL DEFAULT '', emp_no TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, paid_at INTEGER)",
    waiter_ops: "CREATE TABLE IF NOT EXISTS waiter_ops(op_id TEXT NOT NULL PRIMARY KEY, type TEXT NOT NULL DEFAULT '', table_id TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', emp_no TEXT NOT NULL DEFAULT '', event_id INTEGER, json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0)",
    kds_local_employees: "CREATE TABLE IF NOT EXISTS kds_local_employees(emp_no TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', dept TEXT NOT NULL DEFAULT '', pin_hash TEXT NOT NULL DEFAULT '', salt TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, disabled INTEGER NOT NULL DEFAULT 0, login_salt TEXT, login_key TEXT)",
    auth_nonces: "CREATE TABLE IF NOT EXISTS auth_nonces(scope TEXT NOT NULL, nonce_key TEXT NOT NULL, payload TEXT NOT NULL DEFAULT '', expires_at INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(scope,nonce_key))",
    _quarantine: "CREATE TABLE IF NOT EXISTS _quarantine(id INTEGER PRIMARY KEY AUTOINCREMENT, tbl TEXT NOT NULL, row_json TEXT NOT NULL, reason TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL DEFAULT 0)"
  };
  ctx.INDEX_DDL = [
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
  /* 散客/已删会员账单的 member_id='' 指向哨兵会员行, 外键才成立; 哨兵不计入会员数/搜索/列表 */
  function ensureSentinel(key) {
    const j = '{"id":"","_sentinel":true}';
    try { ctx.db.prepare("INSERT OR IGNORE INTO big_members(store_key,id,hash,json) VALUES(?,'',?,?)")
      .run(key, sha256(Buffer.from(j, 'utf8')), j); } catch (e) {}
  }
  function createTriggers() {
    ctx.db.exec(`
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
  }
  /* T558/T559/T562 旧库约束迁移: 整表重建(NOT NULL/CHECK/外键), 事务内完成, 中断回滚下次重试。
     NULL 主键行/孤儿 KDS 菜品行不硬删: 原样进 _quarantine 留证可查; 孤儿账单 member_id 置 ''
     (账目保留, 只断开不存在的会员关联); 合法文本金额 CAST 归一('12.5'->12.5)。
     审计classic189 B002: 非法数值('abc'/'1,000'/'12abc', 整数列小数'99.9', blob)不再静默
     CAST 成 0/截断——整行原样进 _quarantine(reason=invalid_numeric:列名)保留原值, 主表该行
     仍迁入(金额落 0 待人工核对, 不丢会员/账单行), 并写 meta.migration_invalid_numeric
     供 info().migrationWarnings 提示商家/维护。横扫全部表全部 REAL/INT 列。
     meta.constraint_v=1 后不再重跑。 */
  function validNumericText(v, isInt) {
    if (v == null) return true;
    if (typeof v === 'number') return isFinite(v) && (!isInt || Number.isInteger(v));
    if (typeof v !== 'string') return false; // blob 等一律异常
    const t = v.trim();
    if (t === '') return true; // 空串=缺失, 迁默认值/NULL, 不算异常金额
    return isInt ? /^[+-]?\d+(\.0+)?$/.test(t)
      : /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t);
  }
  function migrateConstraints() {
    let done = false;
    try { const r = ctx.db.prepare("SELECT v FROM meta WHERE k='constraint_v'").get(); done = !!(r && r.v === '1'); } catch (e) {}
    if (done) { createTriggers(); return; }
    ctx.db.pragma('foreign_keys = OFF');
    try {
      const tx = ctx.db.transaction(() => {
        ctx.db.exec(ctx.TABLE_DDL._quarantine);
        const quar = ctx.db.prepare('INSERT INTO _quarantine(tbl,row_json,reason,at) VALUES(?,?,?,?)');
        const now = Date.now();
        let invalidNumeric = 0; const invalidTables = {};
        // 孤儿 KDS 菜品行(订单不存在)隔离留证
        try {
          const orphans = ctx.db.prepare('SELECT i.* FROM kds_local_items i WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=i.client_order_id)').all();
          for (const r of orphans) quar.run('kds_local_items', JSON.stringify(r), 'orphan_order', now);
          if (orphans.length) ctx.db.prepare('DELETE FROM kds_local_items WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=kds_local_items.client_order_id)').run();
        } catch (e) {}
        // 孤儿账单/流水: member_id 置 ''(散客), 账目不丢
        for (const t of ['big_bills', 'big_ledger', 'big_archive_bills', 'big_archive_ledger']) {
          try {
            ctx.db.prepare('UPDATE ' + t + " SET member_id='' WHERE member_id IS NULL OR (member_id<>'' AND NOT EXISTS (SELECT 1 FROM big_members m WHERE m.store_key=" + t + '.store_key AND m.id=' + t + '.member_id))').run();
          } catch (e) {}
        }
        for (const name of Object.keys(ctx.TABLE_DDL)) {
          if (name === '_quarantine') continue;
          const oldCols = ctx.db.pragma('table_info(' + name + ')');
          if (!oldCols.length) { ctx.db.exec(ctx.TABLE_DDL[name]); continue; }
          const pkCols = oldCols.filter(c => c.pk > 0).sort((a, b) => a.pk - b.pk).map(c => c.name);
          if (pkCols.length) {
            const nullWhere = pkCols.map(c => '"' + c + '" IS NULL').join(' OR ');
            for (const r of ctx.db.prepare('SELECT * FROM ' + name + ' WHERE ' + nullWhere).all())
              quar.run(name, JSON.stringify(r), 'null_pk', now);
          }
          const tmp = '__new_' + name;
          ctx.db.exec('DROP TABLE IF EXISTS ' + tmp);
          ctx.db.exec(ctx.TABLE_DDL[name].replace('CREATE TABLE IF NOT EXISTS ' + name + '(', 'CREATE TABLE ' + tmp + '('));
          const newCols = ctx.db.pragma('table_info(' + tmp + ')');
          const oldNames = {};
          for (const c of oldCols) oldNames[c.name] = c;
          // B002 横扫: 本表全部数值列的文本/blob 值逐行验, 非法整行隔离留原值
          const numCols = newCols.filter(c => /REAL|INT/.test(c.type || '') && oldNames[c.name]);
          if (numCols.length) {
            const suspect = numCols.map(c =>
              "(typeof(\"" + c.name + "\") IN ('text','blob') AND TRIM(CAST(\"" + c.name + "\" AS TEXT))<>'')").join(' OR ');
            const pkOk = pkCols.length ? ' AND ' + pkCols.map(c => '"' + c + '" IS NOT NULL').join(' AND ') : '';
            let rows = [];
            try { rows = ctx.db.prepare('SELECT * FROM ' + name + ' WHERE (' + suspect + ')' + pkOk).all(); } catch (e) {}
            for (const r of rows) {
              const bad = numCols.filter(c =>
                !validNumericText(r[c.name], /INT/.test(c.type || '') && !/REAL/.test(c.type || ''))).map(c => c.name);
              if (bad.length) {
                quar.run(name, JSON.stringify(r), 'invalid_numeric:' + bad.join(','), now);
                invalidNumeric++; invalidTables[name] = (invalidTables[name] || 0) + 1;
              }
            }
          }
          const exprs = newCols.map(c => {
            const dflt = c.dflt_value != null ? c.dflt_value : (/INT|REAL/.test(c.type || '') ? '0' : "''");
            if (!oldNames[c.name]) return dflt;
            let e = '"' + c.name + '"';
            if (/REAL|INT/.test(c.type || '')) {
              const castE = 'CAST(' + e + ' AS ' + (/REAL/.test(c.type || '') ? 'REAL' : 'INTEGER') + ')';
              e = "(CASE WHEN typeof(" + e + ")='text' AND TRIM(" + e + ")='' THEN " +
                (c.notnull ? dflt : 'NULL') + ' ELSE ' + castE + ' END)';
            } else e = 'CAST(' + e + ' AS TEXT)';
            return c.notnull ? 'COALESCE(' + e + ',' + dflt + ')' : e;
          });
          const where = pkCols.length ? ' WHERE ' + pkCols.map(c => '"' + c + '" IS NOT NULL').join(' AND ') : '';
          ctx.db.prepare('INSERT INTO ' + tmp + ' SELECT ' + exprs.join(',') + ' FROM ' + name + where).run();
          ctx.db.exec('DROP TABLE ' + name);
          ctx.db.exec('ALTER TABLE ' + tmp + ' RENAME TO ' + name);
        }
        for (const ix of ctx.INDEX_DDL) ctx.db.exec(ix);
        // 哨兵会员: 每个出现过的 store_key 一行
        try {
          const keys = ctx.db.prepare("SELECT store_key k FROM state_meta UNION SELECT store_key FROM big_bills UNION SELECT store_key FROM big_ledger UNION SELECT store_key FROM big_archive_bills UNION SELECT store_key FROM big_archive_ledger UNION SELECT store_key FROM big_members").all();
          for (const r of keys) if (r.k != null) ensureSentinel(r.k);
        } catch (e) {}
        createTriggers();
        if (invalidNumeric)
          ctx.db.prepare("INSERT INTO meta(k,v) VALUES('migration_invalid_numeric',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v")
            .run(JSON.stringify({ count: invalidNumeric, tables: invalidTables, at: now,
              note: '旧库非法金额已隔离保留原值(_quarantine invalid_numeric), 主表金额暂落0请人工核对' }));
        if (ctx._preMigrationBackup)
          ctx.db.prepare("INSERT INTO meta(k,v) VALUES('pre_migration_backup',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v")
            .run(path.basename(ctx._preMigrationBackup));
        ctx.db.prepare("INSERT INTO meta(k,v) VALUES('constraint_v','1') ON CONFLICT(k) DO UPDATE SET v='1'").run();
      });
      (tx.immediate || tx)();
    } finally { ctx.db.pragma('foreign_keys = ON'); }
  }

  function open() {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.mkdirSync(imgDir, { recursive: true });
    try { fs.mkdirSync(backupDir, { recursive: true }); } catch (e) {}
    ctx.db = new Database(dbPath);
    ctx.db.pragma('journal_mode = WAL');
    ctx.db.pragma('wal_autocheckpoint = 1000');
    ctx.db.pragma('journal_size_limit = 67108864'); // 72h长跑: WAL封顶64MB, checkpoint后截断不无限涨
    ctx.db.pragma('synchronous = FULL');
    ctx.db.pragma('foreign_keys = ON');
    ctx.db.pragma('busy_timeout = 1000'); // T012: 占用时快速失败, 不让同步保存卡死界面
    const chk = ctx.db.pragma('quick_check', { simple: true });
    if (chk !== 'ok') throw new Error('integrity:' + chk);
    preMigrationBackupIfNeeded(); // DB005: 失败抛错中止, 不带病迁移
    for (const _t of Object.keys(ctx.TABLE_DDL)) ctx.db.exec(ctx.TABLE_DDL[_t]);
    /* T739 旧库补 phone_rev 列(尾号后缀索引)须在建索引前 */
    try {
      const mcols = ctx.db.pragma('table_info(big_members)').map(c => c.name);
      if (mcols.length && !mcols.includes('phone_rev'))
        ctx.db.exec("ALTER TABLE big_members ADD COLUMN phone_rev TEXT NOT NULL DEFAULT ''");
    } catch (e) {}
    for (const _ix of ctx.INDEX_DDL) ctx.db.exec(_ix);
    ctx._bigRowCache = {}; // T708 重开/恢复备份后行缓存失效, 防旧行比对误判未变更
    // 旧版 kds_local_devices 无 emp_no/station 列时补列(同库迁移, 不丢已批准设备)
    try {
      const cols = ctx.db.pragma('table_info(kds_local_devices)').map(c => c.name);
      if (!cols.includes('emp_no')) ctx.db.exec('ALTER TABLE kds_local_devices ADD COLUMN emp_no TEXT');
      if (!cols.includes('station')) ctx.db.exec('ALTER TABLE kds_local_devices ADD COLUMN station TEXT');
      const ecols = ctx.db.pragma('table_info(kds_local_employees)').map(c => c.name);
      if (!ecols.includes('login_salt')) ctx.db.exec('ALTER TABLE kds_local_employees ADD COLUMN login_salt TEXT');
      if (!ecols.includes('login_key')) ctx.db.exec('ALTER TABLE kds_local_employees ADD COLUMN login_key TEXT');
      if (!ecols.includes('disabled')) ctx.db.exec('ALTER TABLE kds_local_employees ADD COLUMN disabled INTEGER DEFAULT 0'); // T029 停用保留账号
      const evcols = ctx.db.pragma('table_info(kds_local_events)').map(c => c.name);
      if (evcols.length && !evcols.includes('claimed_until'))
        ctx.db.exec('ALTER TABLE kds_local_events ADD COLUMN claimed_until INTEGER');
      if (evcols.length && !evcols.includes('claim_id'))
        ctx.db.exec("ALTER TABLE kds_local_events ADD COLUMN claim_id TEXT NOT NULL DEFAULT ''");
    } catch (e) {}
    { // T747 schema 门禁: 库版本高于本程序直接拒开(不隔离健康库、不覆盖)
      let sv = 0;
      try { const r = ctx.db.prepare("SELECT v FROM meta WHERE k='schema_version'").get(); sv = r ? (+r.v || 0) : 0; } catch (e) {}
      if (sv > SCHEMA_VERSION) throw new Error('schema_too_new: 数据库版本 ' + sv + ' 高于本程序支持的 ' + SCHEMA_VERSION + '，请升级软件后再打开，不要用旧版营业');
      if (sv < SCHEMA_VERSION)
        ctx.db.prepare("INSERT INTO meta(k,v) VALUES('schema_version',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(String(SCHEMA_VERSION));
    }
    migrateConstraints(); // T558/T559/T562 旧库约束迁移(事务, 不丢数据)
    /* T739 phone_rev 回填(旧库/约束迁移重建后为空): 一次性, 之后增量维护 */
    try {
      const need = ctx.db.prepare("SELECT store_key,id,phone FROM big_members WHERE phone<>'' AND phone_rev=''").all();
      if (need.length) {
        const up = ctx.db.prepare('UPDATE big_members SET phone_rev=? WHERE store_key=? AND id=?');
        const tx = ctx.db.transaction(() => {
          for (const r of need) up.run(String(r.phone).split('').reverse().join(''), r.store_key, r.id);
        });
        (tx.immediate || tx)();
      }
    } catch (e) {}
    const row = ctx.db.prepare("SELECT v FROM meta WHERE k='last_backup'").get();
    if (row) ctx.lastBackup = row.v || '';
    return true;
  }

  /* 打开主库; 损坏/零字节/空库但有备份时自动从最近可用备份恢复, 绝不空库开业。
     损坏文件先隔离改名留证; 无可用备份才建空库(recoveredFromCorrupt 供界面强提示)。 */
  {
    let preSize = -1;
    try { preSize = fs.statSync(dbPath).size; } catch (e) {}
    /* T635: 主库文件缺失(误删/杀毒隔离)但备份完好时先自动恢复, 不空库开业。
       全新安装无备份则正常建库。备份全不可用则禁营业(T745)。 */
    if (preSize === -1) {
      try {
        fs.mkdirSync(dataDir, { recursive: true });
        fs.mkdirSync(imgDir, { recursive: true });
        fs.mkdirSync(backupDir, { recursive: true });
        if (listBackupFiles().length) {
          if (restoreLatestBackupToMain()) ctx.recoveredFromCorrupt = dbPath + ' (主库缺失，已从备份恢复)';
          else { ctx.recoveredFromCorrupt = dbPath + ' (主库缺失且备份不可用)'; ctx.corruptBlock = true; }
        }
      } catch (e) {
        // 自动恢复抛错也不许空库开业: 有备份就禁营业等人工恢复
        try {
          if (listBackupFiles().length) {
            ctx.recoveredFromCorrupt = dbPath + ' (主库缺失且自动恢复失败)';
            ctx.corruptBlock = true;
          }
        } catch (_) {}
      }
    }
    let needRecover = false;
    try {
      open();
      if (preSize === 0) needRecover = true; // 零字节文件被 SQLite 当空库打开
      else {
        try {
          const c1 = ctx.db.prepare('SELECT COUNT(*) c FROM state_meta').get().c || 0;
          const c2 = ctx.db.prepare('SELECT COUNT(*) c FROM kv').get().c || 0;
          if (!c1 && !c2 && preSize > 0 && listBackupFiles().length) {
            // 库里一条状态都没有但有备份: 疑似被清空/截断, 优先恢复备份
            const hasData = listBackupFiles().some(b => validateDbFile(b.file));
            if (hasData) needRecover = true;
          }
        } catch (e) {}
      }
    } catch (e) {
      // 锁定/权限类错误不是损坏: 不隔离健康库, 直接报失败让渲染层走取新逻辑
      if (/schema_too_new|pre_migration_backup_failed/.test(String((e && e.message) || e))) { // T747/DB005 拒开, 不隔离不覆盖健康主库
        try { if (ctx.db) ctx.db.close(); } catch (_) {}
        return { ok: false, error: String((e && e.message) || e), dbPath };
      }
      if (preSize > 0 && /locked|busy|EPERM|EACCES|permission/i.test(String((e && e.message) || e))) {
        try { if (ctx.db) ctx.db.close(); } catch (_) {}
        return { ok: false, error: String((e && e.message) || e), dbPath };
      }
      needRecover = true;
    }
    if (needRecover) {
      try {
        if (ctx.db) { try { ctx.db.close(); } catch (_) {} ctx.db = null; }
        if (fs.existsSync(dbPath) && preSize !== 0) {
          const bad = dbPath + '.损坏-' + Date.now();
          try {
            fs.renameSync(dbPath, bad);
            for (const suf of ['-wal', '-shm']) {
              try { if (fs.existsSync(dbPath + suf)) fs.renameSync(dbPath + suf, bad + suf); } catch (_) {}
            }
            ctx.recoveredFromCorrupt = bad;
          } catch (_) {}
        } else if (preSize === 0) {
          ctx.recoveredFromCorrupt = dbPath + ' (零字节)';
          try { fs.unlinkSync(dbPath); } catch (_) {}
        }
        if (!restoreLatestBackupToMain()) ctx.corruptBlock = true; // T745 无可用备份: 建空库但禁营业写入
        open();
      } catch (e2) {
        return { ok: false, error: String((e2 && e2.message) || e2), dbPath };
      }
    }
  }

  /* let qMeta (ctx) */
/* let qFields (ctx) */
/* let qHashes (ctx) */
/* let upField (ctx) */
/* let delField (ctx) */
/* let upMeta (ctx) */
/* let qKv (ctx) */
/* let upKv (ctx) */
/* let upImg (ctx) */
  function prepareStmts() {
    ctx.qMeta = ctx.db.prepare('SELECT rev, writer FROM state_meta WHERE store_key=?');
    ctx.qFields = ctx.db.prepare('SELECT field, json FROM state_fields WHERE store_key=?');
    ctx.qHashes = ctx.db.prepare('SELECT field, hash FROM state_fields WHERE store_key=?');
    ctx.upField = ctx.db.prepare('INSERT INTO state_fields(store_key,field,json,hash) VALUES(?,?,?,?) ON CONFLICT(store_key,field) DO UPDATE SET json=excluded.json, hash=excluded.hash');
    ctx.delField = ctx.db.prepare('DELETE FROM state_fields WHERE store_key=? AND field=?');
    ctx.upMeta = ctx.db.prepare('INSERT INTO state_meta(store_key,rev,writer,updated_at) VALUES(?,?,?,?) ON CONFLICT(store_key) DO UPDATE SET rev=excluded.rev, writer=excluded.writer, updated_at=excluded.updated_at');
    ctx.qKv = ctx.db.prepare('SELECT v FROM kv WHERE k=?');
    ctx.upKv = ctx.db.prepare('INSERT INTO kv(k,v,updated_at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated_at=excluded.updated_at');
    ctx.upImg = ctx.db.prepare('INSERT OR IGNORE INTO images(hash,ext,size,created_at) VALUES(?,?,?,?)');
  }
  prepareStmts();
  /* 写事务一律 BEGIN IMMEDIATE: deferred 事务先读后写升级时报 SQLITE_BUSY_SNAPSHOT,
     busy_timeout 不重试, 多连接并发写会直接丢写。better-sqlite3 与测试垫片均支持 .immediate */
  /* T688 可重入: 外层事务内再调 writeTx 直接执行(同事务), 不再开嵌套事务;
     内层失败抛到外层整单回滚, state 与 big 索引要么全落要么全不落。 */
  ctx._txDepth = 0;
  function writeTx(fn) {
    return (...args) => {
      if (ctx._txDepth > 0) return fn(...args);
      const tx = ctx.db.transaction((...a) => {
        ctx._txDepth++;
        try { return fn(...a); } finally { ctx._txDepth--; }
      });
      return (tx.immediate || tx)(...args);
    };
  }
  /* T665 日志秘密打码(落库前): 手机号保留首尾, 秘密串/令牌/长哈希全打码 */
Object.assign(ctx, { ensureSentinel, createTriggers, validNumericText, migrateConstraints, open, prepareStmts, writeTx });
ensureSentinel = function (...a) { return ctx.ensureSentinel(...a); };
createTriggers = function (...a) { return ctx.createTriggers(...a); };
validNumericText = function (...a) { return ctx.validNumericText(...a); };
migrateConstraints = function (...a) { return ctx.migrateConstraints(...a); };
open = function (...a) { return ctx.open(...a); };
prepareStmts = function (...a) { return ctx.prepareStmts(...a); };
writeTx = function (...a) { return ctx.writeTx(...a); };
};
