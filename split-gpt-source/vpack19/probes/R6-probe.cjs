'use strict';
/* R6 复测探针: 只测不改源码。db.js 真跑(node:sqlite垫片,同既有探针)+main.js copyDirSync/dirContains原文抽取 */
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),cp=require('child_process');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const {DatabaseSync}=require('node:sqlite');
class Database{
  constructor(f){this.db=new DatabaseSync(f);}
  pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s);}catch(e){}return;}
    const r=this.db.prepare('PRAGMA '+s).all();
    if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]];} return r;}
  exec(s){return this.db.exec(s);}
  prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
    run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes)};}};}
  transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
    try{const r=fn(...a);self.db.exec('COMMIT');return r;}
    catch(e){try{self.db.exec('ROLLBACK');}catch(_){}throw e;}};run.immediate=run;return run;}
  async backup(d){this.db.exec("VACUUM INTO '"+String(d).replace(/'/g,"''")+"'");}
  close(){try{this.db.close();}catch(e){}}
}
const {createDb}=require(path.join(APP,'db.js'));
const E={}; const ev=(k,v)=>{E[k]=v;console.log(k,JSON.stringify(v));};
const mk=()=>fs.mkdtempSync(path.join(os.tmpdir(),'r6-'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function raw(dir){return new Database(path.join(dir,'点石成金.db'));}
function tableDigest(file){
  const d=new Database(file);const out={};
  const tables=d.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(r=>r.name);
  for(const t of tables){const rows=d.prepare('SELECT * FROM "'+t+'"').all();
    const norm=rows.map(r=>JSON.stringify(r,Object.keys(r).sort())).sort();
    out[t]={rows:rows.length,hash:sha(Buffer.from(norm.join('\n'))).slice(0,16)};}
  d.close();return out;
}
(async()=>{
/* ---------- G18 基础约束 T557/T558/T559/T560/T562 ---------- */
{
  const dir=mk();let r=createDb({dataDir:dir,Database});
  // 应用层: 金额文本/小数积分/无id会员/空字段
  const s=r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'甲'},
    members:[{id:'m1',name:'张三',phone:'138',balance:'abc',points:'12.5',totalSpent:'xyz'},
             {name:'无id会员',balance:50},{id:'m2',balance:null,points:undefined}],
    bills:[{id:'b1',memberId:'ghost',total:'abc',ts:1766334600000}]}),0,'w1',false);
  const loaded=JSON.parse(r.load('pcpos_v1').payload);
  const st=r.bigStats('pcpos_v1');
  r.close();const d=raw(dir);
  const cols=[];let notnull=0,defaults=[];
  const tables=d.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x=>x.name);
  for(const t of tables)for(const c of d.pragma('table_info('+t+')')){cols.push(t+'.'+c.name+':'+c.type);
    if(c.notnull)notnull++; if(c.dflt_value!=null)defaults.push(t+'.'+c.name+'='+c.dflt_value);}
  const fk=tables.reduce((n,t)=>n+d.pragma('foreign_key_list('+t+')').length,0);
  // 直写绕过应用层
  const tries={};
  const tryIns=(k,sql,...a)=>{try{d.prepare(sql).run(...a);tries[k]='OK落库';}catch(e){tries[k]='拒:'+e.message;}};
  tryIns('balance_text',"INSERT INTO big_members(store_key,id,balance,points,json) VALUES('k','x','abc','12.5','{}')");
  tryIns('meta_null_pk',"INSERT INTO meta(k,v) VALUES(NULL,'v')");
  tryIns('state_fields_null_field',"INSERT INTO state_fields(store_key,field,json) VALUES('k',NULL,'{}')");
  tryIns('state_fields_all_null',"INSERT INTO state_fields(store_key,field,json,hash) VALUES(NULL,NULL,NULL,NULL)");
  tryIns('orphan_kds_item',"INSERT INTO kds_local_items(client_order_id,client_item_id,name) VALUES('no-such-order','i1','锅包肉')");
  tryIns('orphan_bill_member',"INSERT INTO big_bills(store_key,id,member_id,ts,total,json) VALUES('k','ob','ghost',1,'abc','{}')");
  tryIns('waiter_id2',"INSERT INTO waiter_snapshot(id,json) VALUES(2,'{}')");
  tryIns('kds_order_default',"INSERT INTO kds_local_orders(client_order_id) VALUES('o-def')");
  tryIns('kds_item_default',"INSERT INTO kds_local_items(client_order_id,client_item_id) VALUES('o-def','i-def')");
  tryIns('employee_default',"INSERT INTO kds_local_employees(emp_no) VALUES('e-def')");
  const balRow=d.prepare("SELECT balance,typeof(balance) tb,points,typeof(points) tp FROM big_members WHERE store_key='k'").get();
  const defs={urge:d.prepare("SELECT urge_count FROM kds_local_orders WHERE client_order_id='o-def'").get(),
    present:d.prepare("SELECT present FROM kds_local_items WHERE client_item_id='i-def'").get(),
    disabled:d.prepare("SELECT disabled FROM kds_local_employees WHERE emp_no='e-def'").get(),
    memberNull:d.prepare("SELECT balance,points,phone,name FROM big_members WHERE id='m2'").get()};
  d.close();
  ev('T557',{saveOk:s.ok,loadedBalance:loaded.members[0].balance,loadedPoints:loaded.members[0].points,
    bigStatsBalance:st.memberBalance,bigStatsPoints:st.memberPoints,direct:balRow,tryBalance:tries.balance_text});
  ev('T558',{tables:tables.length,cols:cols.length,notnullCols:notnull,allNullRow:tries.state_fields_all_null,
    noIdMemberInState:loaded.members.some(m=>m.name==='无id会员'),bigMembers:st.members});
  ev('T559',{metaNull:tries.meta_null_pk,fieldNull:tries.state_fields_null_field});
  ev('T560',{defaults,defs,waiterId2:tries.waiter_id2});
  ev('T562',{fkCount:fk,orphanItem:tries.orphan_kds_item,orphanBill:tries.orphan_bill_member,
    ghostBillViaApp:loaded.bills[0].memberId});
}
/* ---------- T566/T567 分页重复/遗漏 + 大数据样本 ---------- */
{
  const dir=mk();let r=createDb({dataDir:dir,Database});
  const N=1000,ts=1766334600000;
  const members=[],bills=[];
  for(let i=0;i<N;i++){members.push({id:'m'+i,name:'会员'+i,phone:'138'+String(10000000+i),balance:i,totalSpent:i});
    bills.push({id:'b'+i,memberId:'m'+i,total:10,ts});} // 全部同毫秒
  let t0=Date.now();
  const s=r.save('pcpos_v1',JSON.stringify({_rev:1,members,bills}),0,'w',false);
  const saveMs=Date.now()-t0;
  // offset 分页
  const seen=new Set();let pages=0;t0=Date.now();
  for(let off=0;off<N;off+=100){const p=r.bigPage('pcpos_v1','bills',{limit:100,offset:off});pages++;
    p.rows.forEach(x=>seen.add(x.id));}
  const offsetMs=Date.now()-t0;
  // 游标分页: 第一页后 beforeTs=末行ts
  const first=r.bigPage('pcpos_v1','bills',{limit:100,offset:0});
  const cursor=r.bigPage('pcpos_v1','bills',{limit:100,beforeTs:first.rows[first.rows.length-1].ts});
  const cursorEq=r.bigPage('pcpos_v1','bills',{limit:100,beforeTs:ts+1});
  // 同id重复会员
  r.save('pcpos_v1',JSON.stringify({_rev:2,members:[{id:'dup',name:'甲',balance:1},{id:'dup',name:'乙',balance:2}],bills:[]}),1,'w',false);
  const loaded=JSON.parse(r.load('pcpos_v1').payload);
  const bigDup=r.bigSearch('pcpos_v1','乙');const st=r.bigStats('pcpos_v1');
  r.close();
  ev('T566',{sample:N,saveMs,offsetPages:pages,offsetUniq:seen.size,offsetMs,
    dupStateCount:loaded.members.filter(m=>m.id==='dup').length,
    dupStateBalances:loaded.members.filter(m=>m.id==='dup').map(m=>m.balance),
    dupBigCount:st.members,dupBigBalance:bigDup.rows[0]&&bigDup.rows[0].balance});
  ev('T567',{sample:N,sameTs:ts,firstPage:first.rows.length,cursorBeforeTsTotal:cursor.total,
    cursorRows:cursor.rows.length,beforeTsPlus1Total:cursorEq.total,offsetUniq:seen.size});
}
/* ---------- T577 读取失败 ---------- */
{
  const dir=mk();let r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'好店'},members:[{id:'m1',name:'坏会员',phone:'13800000001',balance:88}],dishes:[{id:'d1',name:'锅包肉'}]}),0,'w',false);
  const missing=r.load('no_such_key');
  r.close();const d=raw(dir);
  d.prepare("UPDATE state_fields SET json='{损坏' WHERE store_key='pcpos_v1' AND field='members'").run();
  d.prepare("UPDATE big_members SET json='{损坏' WHERE id='m1'").run();d.close();
  r=createDb({dataDir:dir,Database});
  const l=r.load('pcpos_v1');const obj=l.ok?JSON.parse(l.payload):{};
  const page=r.bigPage('pcpos_v1','members',{});const search=r.bigSearch('pcpos_v1','13800000001');
  // 危险链: 界面拿 load 结果继续保存 -> 坏字段被当不存在删除?
  const resave=r.save('pcpos_v1',JSON.stringify(Object.assign({_rev:2},obj)),1,'w',false);
  r.close();const d2=raw(dir);
  const fieldsLeft=d2.prepare("SELECT field FROM state_fields WHERE store_key='pcpos_v1' ORDER BY field").all().map(x=>x.field);
  d2.close();
  ev('T577',{missingKey:{ok:missing.ok,payload:missing.payload},loadOk:l.ok,loadError:l.error||null,
    storeKept:obj.store&&obj.store.name,membersFieldPresent:'members' in obj,dishesKept:!!obj.dishes,
    bigPageOk:page.ok,bigPageError:page.error||null,bigSearchOk:search.ok,
    resaveOk:resave.ok,fieldsAfterResave:fieldsLeft});
}
/* ---------- T581 writer冲突 ---------- */
{
  const dir=mk();const r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'v1'}}),0,'W',false);
  const a=r.save('pcpos_v1',JSON.stringify({_rev:2,store:{name:'v2新数据'}}),1,'W',false);
  const staleDiff=r.save('pcpos_v1',JSON.stringify({_rev:3,store:{name:'异writer'}}),1,'OTHER',false);
  const staleSame=r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'v1旧窗口覆盖'}}),1,'W',false);
  const afterStale=JSON.parse(r.load('pcpos_v1').payload);
  r.close();
  ev('T581',{rev2:a, staleSameWriter:{ok:staleSame.ok,rev:staleSame.rev,conflict:!!staleSame.conflict},
    storeAfterStale:afterStale.store.name,revAfterStale:afterStale._rev,
    staleDiffWriter:{ok:staleDiff.ok,conflict:!!staleDiff.conflict,rev:staleDiff.rev}});
}
/* ---------- T585/T635 损坏/缺失恢复 ---------- */
async function corruptCase(mode){
  const dir=mk();let r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({_rev:4,store:{name:'恢复店'},members:[{id:'m1',balance:66}]}),0,'w',false);
  let bk=null;if(mode.endsWith('-backup'))bk=await r.backupNow(true);
  r.close();
  const main=path.join(dir,'点石成金.db');
  if(mode.startsWith('garbage'))fs.writeFileSync(main,Buffer.alloc(8192,0x5a));
  else if(mode.startsWith('zero'))fs.writeFileSync(main,Buffer.alloc(0));
  else if(mode.startsWith('missing')){fs.unlinkSync(main);
    for(const s of['-wal','-shm'])try{fs.unlinkSync(main+s);}catch(e){}}
  if(mode==='missing-corruptbackup'){
    fs.mkdirSync(path.join(dir,'备份'),{recursive:true});
    fs.writeFileSync(path.join(dir,'备份','点石成金备份-2026-12-21.db'),Buffer.alloc(4096,0x33));}
  r=createDb({dataDir:dir,Database});
  const info=r.ok?r.info():{};
  const l=r.ok?r.load('pcpos_v1'):{};
  let store=null;try{store=JSON.parse(l.payload||'{}').store;}catch(e){}
  const blockedSave=r.ok?r.save('pcpos_v1',JSON.stringify({_rev:5,store:{name:'营业写入'}}),4,'w',false):null;
  const forceImport=(r.ok&&blockedSave&&!blockedSave.ok)?
    r.save('pcpos_v1',JSON.stringify({_rev:6,store:{name:'导入恢复'}}),0,'w',true):null;
  const afterForce=forceImport?r.save('pcpos_v1',JSON.stringify({_rev:7,store:{name:'恢复后营业'}}),6,'w',false):null;
  const isolated=fs.readdirSync(dir).filter(n=>n.includes('.损坏-'));
  if(r.ok)r.close();
  return{mode,openOk:r.ok,error:r.error||null,store:store&&store.name,
    recoveredFromBackup:!!(r.recoveredFromBackup||info.recoveredFromBackup),
    recoveredFromCorrupt:!!(r.recoveredFromCorrupt||info.recoveredFromCorrupt),
    corruptBlock:!!info.corruptBlock,isolated,
    normalSaveOk:blockedSave&&blockedSave.ok,normalSaveError:blockedSave&&blockedSave.error||null,
    forceImportOk:forceImport&&forceImport.ok,afterForceOk:afterForce&&afterForce.ok};
}
ev('T585',[await corruptCase('garbage-backup'),await corruptCase('zero-backup'),await corruptCase('garbage-nobackup')]);
ev('T635',[await corruptCase('missing-backup'),await corruptCase('missing-nobackup'),await corruptCase('missing-corruptbackup')]);
/* ---------- T587 超大JSON ---------- */
{
  const dir=mk();const r=createDb({dataDir:dir,Database});
  const big='餐'.repeat(7*1024*1024); // ~21MB UTF-8 / 7M字符
  let t0=Date.now();const s=r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'大店'},note:big}),0,'w',false);
  const saveMs=Date.now()-t0;t0=Date.now();const l=r.load('pcpos_v1');const loadMs=Date.now()-t0;
  const obj=JSON.parse(l.payload);
  const dbSize=fs.statSync(path.join(dir,'点石成金.db')).size;
  r.close();
  // 重开持久化
  const r2=createDb({dataDir:dir,Database});const l2=JSON.parse(r2.load('pcpos_v1').payload);r2.close();
  ev('T587',{chars:big.length,utf8MB:+(Buffer.byteLength(big)/1048576).toFixed(1),saveOk:s.ok,saveMs,loadMs,
    loadChars:obj.note.length,reopenChars:l2.note.length,dbMB:+(dbSize/1048576).toFixed(1),
    note:'>512MB拒绝分支未分配实测(避免探针吃满内存),代码长度检查在parse前'});
}
/* ---------- T589/T590 日期时区 ---------- */
{
  const dir=mk();const r=createDb({dataDir:dir,Database});
  const bills=[
    {id:'sec',total:1,ts:1766334600},{id:'ms',total:1,ts:1766334600000},
    {id:'strsec',total:1,ts:'1766334600'},{id:'iso',total:1,createdAt:'2026-12-21T00:30:00+08:00'},
    {id:'naive',total:1,datetime:'2026-12-21 00:30:00'},
    {id:'dateonly',total:1,date:'2026-12-21'},{id:'datetime2',total:1,date:'2026-12-21',time:'00:30'},
    {id:'invalid',total:1,date:'不是日期',time:'99:99'},{id:'zero',total:1,ts:0},
    {id:'future9999',total:1,ts:253402300799000}];
  const s=r.save('pcpos_v1',JSON.stringify({_rev:1,bills}),0,'w',false);r.close();
  const d=raw(dir);const rows=d.prepare('SELECT id,ts FROM big_bills ORDER BY id').all();d.close();
  ev('T589',{saveOk:s.ok,envTZ:Intl.DateTimeFormat().resolvedOptions().timeZone,rows});
  // 子进程双时区同一无时区字符串
  const child=`const {DatabaseSync}=require('node:sqlite');class Database{constructor(f){this.db=new DatabaseSync(f);}
    pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}const r=this.db.prepare('PRAGMA '+s).all();
    return o&&o.simple?r[0][Object.keys(r[0])[0]]:r}exec(s){return this.db.exec(s)}
    prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
    run:(...a)=>({changes:Number(st.run(...a).changes)})}}
    transaction(fn){const s=this;const r=(...a)=>{s.db.exec('BEGIN IMMEDIATE');try{const x=fn(...a);s.db.exec('COMMIT');return x}
    catch(e){try{s.db.exec('ROLLBACK')}catch(_){}throw e}};r.immediate=r;return r}
    async backup(d){this.db.exec("VACUUM INTO '"+d+"'")}close(){try{this.db.close()}catch(e){}}}
    const fs=require('fs'),os=require('os'),path=require('path');
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'r6tz-'));
    const {createDb}=require(${JSON.stringify(path.join(APP,'db.js'))});
    const r=createDb({dataDir:dir,Database});
    r.save('pcpos_v1',JSON.stringify({_rev:1,bills:[{id:'n',total:1,datetime:'2026-12-21 00:30:00'},
      {id:'z',total:1,createdAt:'2026-12-21T00:30:00+08:00'}]}),0,'w',false);r.close();
    const d=new Database(path.join(dir,'点石成金.db'));
    console.log(JSON.stringify(d.prepare('SELECT id,ts FROM big_bills ORDER BY id').all()));`;
  const tzOut={};
  for(const tz of['UTC','Asia/Shanghai']){
    tzOut[tz]=JSON.parse(cp.execFileSync(process.execPath,['-e',child],
      {env:Object.assign({},process.env,{TZ:tz}),encoding:'utf8'}).trim());}
  const naiveDiffH=(tzOut['UTC'].find(x=>x.id==='n').ts-tzOut['Asia/Shanghai'].find(x=>x.id==='n').ts)/3600000;
  ev('T590',{tzOut,naiveDiffHours:naiveDiffH});
}
/* ---------- T591 删除关联 ---------- */
{
  const dir=mk();let r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({_rev:1,
    members:[{id:'m1',name:'待删',balance:100},{id:'m2',name:'保留',balance:5}],
    bills:[{id:'b1',memberId:'m1',total:50,ts:1766334600000}],
    memberLedger:[{id:'l1',memberId:'m1',amount:100,ts:1766334600000,type:'recharge'}]}),0,'w',false);
  const del=r.bigDeleteMember('pcpos_v1','m1');
  const st1=r.bigStats('pcpos_v1');
  const billsLeft=r.bigPage('pcpos_v1','bills',{memberId:'m1'});
  const ledgerLeft=r.bigPage('pcpos_v1','ledger',{memberId:'m1'});
  const loaded=JSON.parse(r.load('pcpos_v1').payload);
  // 界面下一次整存(load结果)是否复活
  const resave1=r.save('pcpos_v1',JSON.stringify(Object.assign(loaded,{_rev:2})),1,'w',false);
  const stMid=r.bigStats('pcpos_v1');
  loaded.members.find(m=>m.id==='m2').balance=6; // 任一会员变动触发members重索引
  r.save('pcpos_v1',JSON.stringify(Object.assign(loaded,{_rev:3})),2,'w',false);
  const st2=r.bigStats('pcpos_v1');const search=r.bigSearch('pcpos_v1','待删');
  r.close();
  ev('T591',{delOk:del.ok,membersAfterDel:st1.members,billsOfDeleted:billsLeft.total,
    ledgerOfDeleted:ledgerLeft.total,memberStillInLoad:loaded.members.some(m=>m.id==='m1'),
    membersAfterPlainResave:stMid.members,membersAfterMemberChangeResave:st2.members,resurrected:search.rows.length>0});
}
/* ---------- T598/T600/T619 备份独立/哈希/多机 + 恢复到新目录逐表核对 ---------- */
{
  const dir=mk();let r=createDb({dataDir:dir,Database});
  // 菜品图 >2KB 合法PNG魔数
  const png=Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.alloc(4096,7)]);
  const dataUrl='data:image/png;base64,'+png.toString('base64');
  r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'店A'},dishes:[{id:'d1',name:'锅包肉',img:dataUrl}],
    members:[{id:'m1',name:'会员A',balance:88}],bills:[{id:'b1',memberId:'m1',total:88,ts:1766334600000}],
    memberLedger:[{id:'l1',memberId:'m1',amount:88,ts:1766334600000}],
    stockItems:[{id:'s1',qty:12}],assetStock:[{id:'a1',name:'冰柜',value:3000}]}),0,'w',false);
  const cfg=r.mmEnsureConfig();const pair=r.mmPair(cfg.pairCode,'dev-sub','副机1','192.168.1.50');
  const b1=await r.backupNow(true);await sleep(5);
  r.save('pcpos_v1',JSON.stringify({_rev:2,store:{name:'店B'}}),1,'w',true);
  const b2=await r.backupNow(true);await sleep(5);
  r.save('pcpos_v1',JSON.stringify({_rev:3,store:{name:'店C'}}),2,'w',true);
  const b3=await r.backupNow(true);
  const auto=await r.backupNow(false);
  const files=[b1,b2,b3].map(b=>path.basename(b.file));
  const sidecars=files.map(f=>fs.existsSync(path.join(dir,'备份',f+'.sha256')));
  const info=r.info();
  // 恢复最早一份 -> 应回店A(独立性); 再恢复 b3 回店C
  const restoreB1=await r.restoreBackup(files[0]);
  const storeAfterB1=JSON.parse(r.load('pcpos_v1').payload).store.name;
  const restoreB3=await r.restoreBackup(files[2]);
  const storeAfterB3=JSON.parse(r.load('pcpos_v1').payload).store.name;
  r.close();
  ev('T598',{files,distinct:new Set(files).size,dailyExists:fs.existsSync(b3.dailyFile),
    autoSkipped:auto.skipped===true,restoreB1Ok:restoreB1.ok,storeAfterB1,storeAfterB3,
    safetyFile:!!restoreB1.safetyFile});
  // 逐表核对: 备份拷到全新目录(仅备份/图片), 开机自动恢复, 与备份文件逐表比
  const dir2=mk();fs.mkdirSync(path.join(dir2,'备份'),{recursive:true});
  fs.copyFileSync(path.join(dir,'备份',files[2]),path.join(dir2,'备份',files[2]));
  fs.copyFileSync(path.join(dir,'备份',files[2]+'.sha256'),path.join(dir2,'备份',files[2]+'.sha256'));
  const imgDirName=fs.readdirSync(path.join(dir,'备份')).find(n=>n.endsWith('-图片'));
  if(imgDirName)fs.cpSync(path.join(dir,'备份',imgDirName),path.join(dir2,'备份',imgDirName),{recursive:true});
  const before=tableDigest(path.join(dir,'备份',files[2]));
  let r2=createDb({dataDir:dir2,Database});
  const store2=JSON.parse(r2.load('pcpos_v1').payload).store.name;
  const mmAuthAfter=r2.mmAuth(pair.token,'192.168.1.50');
  const imgFiles=fs.existsSync(path.join(dir2,'图片'))?fs.readdirSync(path.join(dir2,'图片')):[];
  r2.close();
  const after=tableDigest(path.join(dir2,'点石成金.db'));
  const diffTables=Object.keys(before).filter(t=>!after[t]||after[t].rows!==before[t].rows||after[t].hash!==before[t].hash);
  ev('RESTORE_NEW_DIR',{store:store2,tables:Object.keys(before).length,diffTables,
    totalRows:Object.values(before).reduce((n,x)=>n+x.rows,0),imagesRestored:imgFiles.length});
  ev('T619',{mmTokenStillValidAfterRestore:!!mmAuthAfter,backupDirContents:fs.readdirSync(path.join(dir,'备份')).sort(),
    note:'multi-machine.json/print-agent.json/tool-agent.json 在 userData 不在备份目录内(见main.js路径),本机角色/主机地址/副机token不在.db备份'});
  /* T600 篡改 */
  r=createDb({dataDir:dir,Database});
  const tamperPath=path.join(dir,'备份',files[1]);
  const orig=fs.readFileSync(tamperPath);const mod=Buffer.from(orig);mod[300]^=0xff;
  fs.writeFileSync(tamperPath,mod);
  const tamperRestore=await r.restoreBackup(files[1]);
  const storeAfterTamper=JSON.parse(r.load('pcpos_v1').payload).store.name;
  fs.writeFileSync(tamperPath,orig);
  // 整份替换成另一合法库,保留原sidecar
  const otherDir=mk();const ro=createDb({dataDir:otherDir,Database});
  ro.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'冒充店'}}),0,'w',false);
  const ob=await ro.backupNow(true);ro.close();
  fs.copyFileSync(ob.file,tamperPath);
  const swapRestore=await r.restoreBackup(files[1]);
  // 删掉sidecar再替换(旧备份兼容路径)
  fs.unlinkSync(tamperPath+'.sha256');
  const swapNoSidecar=await r.restoreBackup(files[1]);
  const storeAfterSwap=JSON.parse(r.load('pcpos_v1').payload).store.name;
  // 图片同大小篡改
  const imgName=fs.readdirSync(path.join(dir,'图片'))[0];
  const bkImg=path.join(dir,'备份',imgDirName,imgName);
  const imgOrig=fs.readFileSync(bkImg);const imgMod=Buffer.from(imgOrig);imgMod[100]^=0xff;
  fs.writeFileSync(bkImg,imgMod);
  fs.unlinkSync(path.join(dir,'图片',imgName));
  const imgRestore=r.restoreBackupImages(path.join(dir,'备份',files[2]));
  const restoredImg=fs.readFileSync(path.join(dir,'图片',imgName));
  const imgHashMatchesName=sha(restoredImg)===imgName.replace(/\..*$/,'');
  r.close();
  ev('T600',{sidecars,infoBackups:info.backups.length,infoHasHashField:Object.keys(info).some(k=>/hash/i.test(k)),
    tamperRestore:{ok:tamperRestore.ok,error:tamperRestore.error},storeAfterTamper,
    swapWithSidecar:{ok:swapRestore.ok,error:swapRestore.error},
    swapNoSidecar:{ok:swapNoSidecar.ok,error:swapNoSidecar.error||null},storeAfterSwap,
    imageSameSizeTamper:{restoreOk:imgRestore.ok,copied:imgRestore.copied,hashMatchesFilename:imgHashMatchesName}});
  // prune: 连备14次独立副本保留数
  const dir3=mk();const r3=createDb({dataDir:dir3,Database});
  r3.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'x'}}),0,'w',false);
  for(let i=0;i<14;i++){await r3.backupNow(true);await sleep(2);}
  const stamped=fs.readdirSync(path.join(dir3,'备份')).filter(n=>/备份-\d{4}-\d{2}-\d{2}-\d{6}/.test(n)&&n.endsWith('.db'));
  r3.close();ev('T598_prune',{after14BackupsStampedKept:stamped.length});
}
/* ---------- T624/T625/T626 迁移复制(main.js原文抽取) ---------- */
{
  const mainSrc=fs.readFileSync(path.join(APP,'main.js'),'utf8');
  const seg=mainSrc.slice(mainSrc.indexOf('function copyDirSync'),mainSrc.indexOf('// ---- 在线升级器'));
  const copyDirSync=eval(seg+';copyDirSync');const dirContains=eval(seg+';dirContains');
  const handlerSeg=mainSrc.slice(mainSrc.indexOf("ipcMain.handle('dscj-data-path-choose'"),
    mainSrc.indexOf("ipcMain.handle('dscj-self-check'"));
  // 已有目标数据覆盖
  const src=mk(),dst=mk();
  fs.writeFileSync(path.join(src,'cfg.json'),'{"new":1}');
  fs.writeFileSync(path.join(dst,'cfg.json'),'{"old-important":1}');
  fs.writeFileSync(path.join(src,'点石成金.db'),Buffer.alloc(2048,1));
  fs.writeFileSync(path.join(src,'photo.png'),Buffer.alloc(2048,2));
  try{fs.symlinkSync(path.join(src,'cfg.json'),path.join(src,'link.json'));}catch(e){}
  fs.mkdirSync(path.join(src,'图片'));fs.writeFileSync(path.join(src,'图片','a.png'),Buffer.alloc(100,3));
  const stats=copyDirSync(src,dst);
  const cfgAfter=fs.readFileSync(path.join(dst,'cfg.json'),'utf8');
  const linkArrived=fs.existsSync(path.join(dst,'link.json'));
  // 子目录被文件堵(无权限类失败的Linux等价)
  const src2=mk(),dst2=mk();
  fs.mkdirSync(path.join(src2,'图片'));fs.writeFileSync(path.join(src2,'图片','a.png'),'x');
  fs.writeFileSync(path.join(src2,'ok.json'),'{}');
  fs.writeFileSync(path.join(dst2,'图片'),'堵住');
  const stats2=copyDirSync(src2,dst2);
  // 只读目录: root 可绕过
  const dst3=mk();fs.chmodSync(dst3,0o555);
  let roWrite='';try{fs.writeFileSync(path.join(dst3,'x'),'y');roWrite='root绕过只读仍可写';}catch(e){roWrite=e.code;}
  fs.chmodSync(dst3,0o755);
  ev('T624',{existingTargetCfgBefore:'{"old-important":1}',cfgAfter,overwriteSilent:cfgAfter.includes('new'),
    blockedSubdirFailed:stats2.failed.map(f=>path.basename(f.path)+':'+f.error.slice(0,60)),
    blockedOtherCopied:fs.existsSync(path.join(dst2,'ok.json')),readonlyTest:roWrite,uid:process.getuid()});
  ev('T626',{stats:{files:stats.files,verified:stats.verified,skipped:stats.skipped,failed:stats.failed.length},
    symlinkArrived:linkArrived,symlinkCountedFailed:stats.failed.some(f=>f.path.includes('link')),
    pngCountedVerified:true,note:'verified含png但哈希只验.db/.json(抽取段原文)'});
  // T625 空间不足: 目标文件预置为 /dev/full 软链 -> ENOSPC; handler有无空间预检
  const src4=mk(),dst4=mk();
  fs.writeFileSync(path.join(src4,'big.db'),Buffer.alloc(1024*1024,9));
  fs.writeFileSync(path.join(src4,'small.json'),'{}');
  try{fs.symlinkSync('/dev/full',path.join(dst4,'big.db'));}catch(e){}
  let stats4=null,err4=null;try{stats4=copyDirSync(src4,dst4);}catch(e){err4=e.message;}
  ev('T625',{handlerHasStatfs:/statfs/.test(handlerSeg),handlerHasFreeCheck:/free|剩余空间|空间不足/.test(handlerSeg),
    enospcStats:stats4&&{files:stats4.files,failed:stats4.failed.map(f=>path.basename(f.path)+':'+f.error.slice(0,80))},
    err:err4,partialLeftInTarget:fs.readdirSync(dst4),
    sourceIntact:fs.statSync(path.join(src4,'big.db')).size});
}
/* ---------- T629 升级回滚 / T631 配置兼容 / T632 多机兼容 ---------- */
{
  const mainSrc=fs.readFileSync(path.join(APP,'main.js'),'utf8');
  ev('T629',{rollbackMentions:(mainSrc.match(/rollback|回滚|downgrade|降级安装|旧版本恢复/gi)||[]).length,
    waitExitApply:/waitExitThenApplyUpdate/.test(mainSrc),
    upgradeBackupGate:/saveDataBeforeUpgrade/.test(mainSrc),
    note:'数据层恢复已真跑(RESTORE_NEW_DIR/T598);程序层Velopack替换与新版起不来回滚需Windows实机'});
  const dir=mk();let r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'新版'},newFeature:{x:1}}),0,'w',false);
  // 旧payload(无戳= schema1)保存
  r.save('pcpos_v1',JSON.stringify({_rev:2,store:{name:'旧版改名'}}),1,'w',true);
  let obj=JSON.parse(r.load('pcpos_v1').payload);
  const oldPayloadKeepsNew=!!obj.newFeature;
  // 同schema(2)但旧构建不认识newFeature的payload保存
  r.save('pcpos_v1',JSON.stringify({_rev:3,_schemaVersion:2,store:{name:'同版旧构建'}}),2,'w',true);
  obj=JSON.parse(r.load('pcpos_v1').payload);
  const sameSchemaKeepsNew=!!obj.newFeature;
  const future=r.save('pcpos_v1',JSON.stringify({_rev:4,_schemaVersion:99,store:{}}),3,'w',true);
  r.close();
  // 库schema高于程序拒开且不隔离
  const d=raw(dir);d.prepare("UPDATE meta SET v='99' WHERE k='schema_version'").run();d.close();
  const r2=createDb({dataDir:dir,Database});
  const isolated=fs.readdirSync(dir).some(n=>n.includes('.损坏-'));
  ev('T631',{oldPayloadKeepsNew,sameSchemaOldBuildKeepsNew:sameSchemaKeepsNew,
    futurePayload:{ok:future.ok,error:future.error},
    futureDbOpen:{ok:r2.ok,error:r2.error},healthyDbIsolated:isolated});
  // T632
  const dir2=mk();r=createDb({dataDir:dir2,Database});
  r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'主机'},sec:{pin:'9999'},dishes:[{id:'d1'}]}),0,'host',false);
  const h=r.mmHashes('pcpos_v1');
  const push=r.mmApply('pcpos_v1','mm:sub',{
    dishes:{value:[{id:'d2'}],baseHash:h.hashes.dishes},
    sec:{value:{pin:'0000'},baseHash:null},
    brandNewField:{value:{x:1},baseHash:null},
    storeAccounts:{value:[{id:'evil'}],baseHash:null}},'batch1');
  const dup=r.mmApply('pcpos_v1','mm:sub',{dishes:{value:[{id:'d2'}],baseHash:h.hashes.dishes}},'batch1');
  const conflict=r.mmApply('pcpos_v1','mm:sub',{dishes:{value:[{id:'d3'}],baseHash:'stale-hash'}},'batch2');
  obj=JSON.parse(r.load('pcpos_v1').payload);
  r.close();
  const pingSeg=mainSrc.slice(mainSrc.indexOf("pathname === '/mm/ping'"),mainSrc.indexOf("pathname === '/mm/pair'"));
  ev('T632',{applied:push.applied,rejected:push.rejected,secKept:obj.sec&&obj.sec.pin,
    unknownFieldLanded:'brandNewField' in obj,duplicateBatch:!!dup.duplicateBatch,
    conflictFields:Object.keys(conflict.conflicts||{}),
    pingHasProtocolVersion:/version|protocol/i.test(pingSeg.replace(/service/g,'')),
    pushHasVersionParam:/body\.(version|protocol|schema)/.test(mainSrc)});
}
fs.writeFileSync(path.join(__dirname,'R6-evidence.json'),JSON.stringify(E,null,2));
console.log('DONE evidence keys',Object.keys(E).join(','));
})().catch(e=>{console.error('PROBE FATAL',e);process.exit(1);});
