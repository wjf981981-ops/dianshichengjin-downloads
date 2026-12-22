'use strict';
/* split-deep2: 约束迁移单独成文件 (原 schema/schema-open.js 内 validNumericText+migrateConstraints 逐字抽出)。
   在 schema-open 之前注册; open() 经 ctx 转发调用, 执行顺序不变。 */
function __fsc845(L){
if (L.name === '_quarantine') return {__c:1}
L.oldCols=(L.__up.__up.ctx.db.pragma('table_info(' + L.name + ')'));
if (!L.oldCols.length) { L.__up.__up.ctx.db.exec(L.__up.__up.ctx.TABLE_DDL[L.name]); return {__c:1} }
L.pkCols=(L.oldCols.filter(c => c.pk > 0).sort((a, b) => a.pk - b.pk).map(c => c.name));
if (L.pkCols.length) {
            const nullWhere = L.pkCols.map(c => '"' + c + '" IS NULL').join(' OR ');
            for (L.r of L.__up.__up.ctx.db.prepare('SELECT * FROM ' + L.name + ' WHERE ' + nullWhere).all())
              L.quar.run(L.name, JSON.stringify(L.r), 'null_pk', L.now);
          }
L.tmp=('__new_' + L.name);
L.__up.__up.ctx.db.exec('DROP TABLE IF EXISTS ' + L.tmp);
L.__up.__up.ctx.db.exec(L.__up.__up.ctx.TABLE_DDL[L.name].replace('CREATE TABLE IF NOT EXISTS ' + L.name + '(', 'CREATE TABLE ' + L.tmp + '('));
L.newCols=(L.__up.__up.ctx.db.pragma('table_info(' + L.tmp + ')'));
L.oldNames=({});
for (L.c of L.oldCols) L.oldNames[L.c.name] = L.c;
L.numCols=(L.newCols.filter(c => /REAL|INT/.test(c.type || '') && L.oldNames[c.name]));
}
function __fsc846(L){
if (L.numCols.length) {
            const suspect = L.numCols.map(c =>
              "(typeof(\"" + c.name + "\") IN ('text','blob') AND TRIM(CAST(\"" + c.name + "\" AS TEXT))<>'')").join(' OR ');
            const pkOk = L.pkCols.length ? ' AND ' + L.pkCols.map(c => '"' + c + '" IS NOT NULL').join(' AND ') : '';
            let rows = [];
            try { rows = L.__up.__up.ctx.db.prepare('SELECT * FROM ' + L.name + ' WHERE (' + suspect + ')' + pkOk).all(); } catch (e) {}
            for (const r of rows) {
              const bad = L.numCols.filter(c =>
                !L.__up.__up.validNumericText(r[c.name], /INT/.test(c.type || '') && !/REAL/.test(c.type || ''))).map(c => c.name);
              if (bad.length) {
                L.quar.run(L.name, JSON.stringify(r), 'invalid_numeric:' + bad.join(','), L.now);
                L.invalidNumeric++; L.invalidTables[L.name] = (L.invalidTables[L.name] || 0) + 1;
              }
            }
          }
}
function __fsc847(L){
L.exprs=(L.newCols.map(c => {
            const dflt = c.dflt_value != null ? c.dflt_value : (/INT|REAL/.test(c.type || '') ? '0' : "''");
            if (!L.oldNames[c.name]) return dflt;
            let e = '"' + c.name + '"';
            if (/REAL|INT/.test(c.type || '')) {
              const castE = 'CAST(' + e + ' AS ' + (/REAL/.test(c.type || '') ? 'REAL' : 'INTEGER') + ')';
              e = "(CASE WHEN typeof(" + e + ")='text' AND TRIM(" + e + ")='' THEN " +
                (c.notnull ? dflt : 'NULL') + ' ELSE ' + castE + ' END)';
            } else e = 'CAST(' + e + ' AS TEXT)';
            return c.notnull ? 'COALESCE(' + e + ',' + dflt + ')' : e;
          }));
L.where=(L.pkCols.length ? ' WHERE ' + L.pkCols.map(c => '"' + c + '" IS NOT NULL').join(' AND ') : '');
L.__up.__up.ctx.db.prepare('INSERT INTO ' + L.tmp + ' SELECT ' + L.exprs.join(',') + ' FROM ' + L.name + L.where).run();
L.__up.__up.ctx.db.exec('DROP TABLE ' + L.name);
L.__up.__up.ctx.db.exec('ALTER TABLE ' + L.tmp + ' RENAME TO ' + L.name);
}
function __fsc851(L){
L.__up.__up.ctx.db.exec(L.__up.__up.ctx.TABLE_DDL._quarantine);
L.quar=(L.__up.__up.ctx.db.prepare('INSERT INTO _quarantine(tbl,row_json,reason,at) VALUES(?,?,?,?)'));
L.now=(Date.now());
L.invalidNumeric=(0);
L.invalidTables=({});
try {
          const orphans = L.__up.__up.ctx.db.prepare('SELECT i.* FROM kds_local_items i WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=i.client_order_id)').all();
          for (L.r of orphans) L.quar.run('kds_local_items', JSON.stringify(L.r), 'orphan_order', L.now);
          if (orphans.length) L.__up.__up.ctx.db.prepare('DELETE FROM kds_local_items WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=kds_local_items.client_order_id)').run();
        } catch (e) {}
for (L.t of ['big_bills', 'big_ledger', 'big_archive_bills', 'big_archive_ledger']) {
          try {
            L.__up.__up.ctx.db.prepare('UPDATE ' + L.t + " SET member_id='' WHERE member_id IS NULL OR (member_id<>'' AND NOT EXISTS (SELECT 1 FROM big_members m WHERE m.store_key=" + L.t + '.store_key AND m.id=' + L.t + '.member_id))').run();
          } catch (e) {}
        }
for(L.name of Object.keys(L.__up.__up.ctx.TABLE_DDL)){var __fshs849=[__fsc845,__fsc846,__fsc847],__fso848=null;for(var __fsi850=0;__fsi850<__fshs849.length;__fsi850++){__fso848=__fshs849[__fsi850](L);if(__fso848)break}if(__fso848){if(__fso848.__r)return __fso848;if(__fso848.__b)break;if(__fso848.__c)continue;}}
}
function __fsc852(L){
for (L.ix of L.__up.__up.ctx.INDEX_DDL) L.__up.__up.ctx.db.exec(L.ix);
try {
          const keys = L.__up.__up.ctx.db.prepare("SELECT store_key k FROM state_meta UNION SELECT store_key FROM big_bills UNION SELECT store_key FROM big_ledger UNION SELECT store_key FROM big_archive_bills UNION SELECT store_key FROM big_archive_ledger UNION SELECT store_key FROM big_members").all();
          for (L.r of keys) if (L.r.k != null) ensureSentinel(L.r.k);
        } catch (e) {}
L.__up.__up.createTriggers();
if (L.invalidNumeric)
          L.__up.__up.ctx.db.prepare("INSERT INTO meta(k,v) VALUES('migration_invalid_numeric',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v")
            .run(JSON.stringify({ count: L.invalidNumeric, tables: L.invalidTables, at: L.now,
              note: '旧库非法金额已隔离保留原值(_quarantine invalid_numeric), 主表金额暂落0请人工核对' }));
if (L.__up.__up.ctx._preMigrationBackup)
          L.__up.__up.ctx.db.prepare("INSERT INTO meta(k,v) VALUES('pre_migration_backup',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v")
            .run(L.__up.__up.path.basename(L.__up.__up.ctx._preMigrationBackup));
L.__up.__up.ctx.db.prepare("INSERT INTO meta(k,v) VALUES('constraint_v','1') ON CONFLICT(k) DO UPDATE SET v='1'").run();
}
function __fsd844(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc851,__fsc852];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp843(L){return (()=>__fsd844(L,L.__this,L.__args))}
function __fsc853(L){
L.tx=((L.__up.ctx.db).transaction(__fsp843(L)));
(L.tx.immediate || L.tx)();
}
function __fsc857(L){
L.__up.ctx.db.pragma('foreign_keys = ON');
}
function __fsc861(L){
L.done=(false);
try { const r = L.__up.ctx.db.prepare("SELECT v FROM meta WHERE k='constraint_v'").get(); L.done = !!(r && r.v === '1'); } catch (e) {}
if (L.done) { L.__up.createTriggers(); return {__r:1,v:undefined} }
L.__up.ctx.db.pragma('foreign_keys = OFF');
try{var __fshs855=[__fsc853],__fso854=null;for(var __fsi856=0;__fsi856<__fshs855.length;__fsi856++){__fso854=__fshs855[__fsi856](L);if(__fso854)break}if(__fso854){if(__fso854.__r)return __fso854;}}finally{var __fshs859=[__fsc857],__fso858=null;for(var __fsi860=0;__fsi860<__fshs859.length;__fsi860++){__fso858=__fshs859[__fsi860](L);if(__fso858)break}if(__fso858){if(__fso858.__r)return __fso858;}}
}
function __fsd842(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc861];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc862(L){
L.validNumericText=function validNumericText(v, isInt) {
    if (v == null) return true;
    if (typeof v === 'number') return isFinite(v) && (!isInt || Number.isInteger(v));
    if (typeof v !== 'string') return false; // blob 等一律异常
    const t = v.trim();
    if (t === '') return true; // 空串=缺失, 迁默认值/NULL, 不算异常金额
    return isInt ? /^[+-]?\d+(\.0+)?$/.test(t)
      : /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t);
  };
L.migrateConstraints=function migrateConstraints(){return __fsd842(L,this,arguments)};
}
function __fsc863(L){
({path:L.path}=(L.ctx));
L.createTriggers=((...a) => L.ctx.createTriggers(...a));
L.ctx.validNumericText = L.validNumericText;
L.ctx.migrateConstraints = L.migrateConstraints;
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc862,__fsc863];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
