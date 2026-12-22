'use strict';
const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const {DatabaseSync}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f);}
 pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s);}catch(e){}return;}
  const r=this.db.prepare('PRAGMA '+s).all(); if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]];} return r;}
 exec(s){return this.db.exec(s);}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes)};}};}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');try{const r=fn(...a);self.db.exec('COMMIT');return r;}catch(e){try{self.db.exec('ROLLBACK');}catch(_){}throw e;}};run.immediate=run;return run;}
 async backup(d){this.db.exec("VACUUM INTO '"+String(d).replace(/'/g,"''")+"'");}
 close(){try{this.db.close();}catch(e){}}}
const {createDb}=require(path.join(APP,'db.js'));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fd1-'));
// 造旧库(无约束)
let d=new Database(path.join(dir,'点石成金.db'));
d.exec(`CREATE TABLE meta(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE kv(k TEXT PRIMARY KEY, v TEXT, updated_at INTEGER);
CREATE TABLE state_meta(store_key TEXT PRIMARY KEY, rev INTEGER, writer TEXT, updated_at INTEGER);
CREATE TABLE state_fields(store_key TEXT, field TEXT, json TEXT, hash TEXT, PRIMARY KEY(store_key, field));
CREATE TABLE big_members(store_key TEXT, id TEXT, phone TEXT, card_no TEXT, name TEXT, level TEXT, balance REAL, points REAL, total_spent REAL, joined_at TEXT, hash TEXT, json TEXT, PRIMARY KEY(store_key,id));
CREATE TABLE big_bills(store_key TEXT, id TEXT, member_id TEXT, member_phone TEXT, ts INTEGER, total REAL, hash TEXT, json TEXT, PRIMARY KEY(store_key,id));
CREATE TABLE kds_local_orders(client_order_id TEXT PRIMARY KEY, status TEXT, table_name TEXT, store_name TEXT, urge_count INTEGER DEFAULT 0, urged_at INTEGER, json TEXT, created_at INTEGER, updated_at INTEGER, checked_out_at INTEGER);
CREATE TABLE kds_local_items(client_order_id TEXT, client_item_id TEXT, name TEXT, qty REAL, status TEXT, present INTEGER DEFAULT 1, json TEXT, updated_at INTEGER, PRIMARY KEY(client_order_id,client_item_id));`);
d.prepare("INSERT INTO meta VALUES('schema_version','2')").run();
d.prepare("INSERT INTO meta VALUES(NULL,'junk')").run();
d.prepare("INSERT INTO state_meta VALUES('pcpos_v1',3,'w',1)").run();
d.prepare("INSERT INTO state_fields VALUES('pcpos_v1','store','{\"name\":\"旧店\"}','h')").run();
d.prepare("INSERT INTO state_fields VALUES('pcpos_v1',NULL,'{}',NULL)").run();
d.prepare("INSERT INTO big_members(store_key,id,name,balance,points,json) VALUES('pcpos_v1','m1','张三','12.5','abc','{\"id\":\"m1\"}')").run();
d.prepare("INSERT INTO big_bills(store_key,id,member_id,ts,total,json) VALUES('pcpos_v1','b1','ghost','1766334600000','9.9','{\"id\":\"b1\"}')").run();
d.prepare("INSERT INTO big_bills(store_key,id,member_id,ts,total,json) VALUES('pcpos_v1','b2','m1',1766334600000,5,'{\"id\":\"b2\"}')").run();
d.prepare("INSERT INTO kds_local_items(client_order_id,client_item_id,name) VALUES('no-order','i1','锅包肉')").run();
d.close();
let r=createDb({dataDir:dir,Database});
console.log('open',r.ok, r.error||'');
console.log('load',r.load('pcpos_v1'));
r.close();
d=new Database(path.join(dir,'点石成金.db'));
console.log('members',d.prepare('SELECT store_key,id,balance,typeof(balance) tb,points FROM big_members').all());
console.log('bills',d.prepare('SELECT id,member_id,ts,typeof(ts) tt,total FROM big_bills ORDER BY id').all());
console.log('quarantine',d.prepare('SELECT tbl,reason,row_json FROM _quarantine').all());
console.log('fk_check',d.pragma('foreign_key_check'));
const tries={};
const t=(k,sql,...a)=>{try{d.prepare(sql).run(...a);tries[k]='OK';}catch(e){tries[k]='拒:'+e.message;}};
d.exec('PRAGMA foreign_keys=ON');
t('meta_null',"INSERT INTO meta(k,v) VALUES(NULL,'v')");
t('field_null',"INSERT INTO state_fields(store_key,field,json) VALUES('k',NULL,'{}')");
t('all_null',"INSERT INTO state_fields(store_key,field,json,hash) VALUES(NULL,NULL,NULL,NULL)");
t('bal_text',"INSERT INTO big_members(store_key,id,balance,json) VALUES('k','x','abc','{}')");
t('orphan_item',"INSERT INTO kds_local_items(client_order_id,client_item_id,name) VALUES('nope','i9','x')");
t('orphan_bill',"INSERT INTO big_bills(store_key,id,member_id,ts,total,json) VALUES('pcpos_v1','ob','ghost',1,1,'{}')");
t('guest_bill',"INSERT INTO big_bills(store_key,id,member_id,ts,total,json) VALUES('pcpos_v1','gb','',1,1,'{}')");
t('del_member',"DELETE FROM big_members WHERE store_key='pcpos_v1' AND id='m1'");
console.log('tries',tries);
console.log('bills_after_del',d.prepare('SELECT id,member_id FROM big_bills ORDER BY id').all());
let nn=0,cols=0;const tables=d.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x=>x.name);
for(const tb of tables)for(const c of d.pragma('table_info('+tb+')')){cols++;if(c.notnull)nn++;}
console.log('tables',tables.length,'cols',cols,'notnull',nn,'fk',tables.reduce((n,tb)=>n+d.pragma('foreign_key_list('+tb+')').length,0));
d.close();
// 重开幂等
r=createDb({dataDir:dir,Database});console.log('reopen',r.ok,JSON.parse(r.load('pcpos_v1').payload));r.close();
