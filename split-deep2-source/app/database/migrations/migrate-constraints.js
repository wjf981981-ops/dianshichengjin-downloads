'use strict';
/* split-deep2: 约束迁移单独成文件 (原 schema/schema-open.js 内 validNumericText+migrateConstraints 逐字抽出)。
   在 schema-open 之前注册; open() 经 ctx 转发调用, 执行顺序不变。 */
module.exports = function register(ctx) {
const { path } = ctx;
const createTriggers = (...a) => ctx.createTriggers(...a);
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
  ctx.validNumericText = validNumericText;
  ctx.migrateConstraints = migrateConstraints;
};
