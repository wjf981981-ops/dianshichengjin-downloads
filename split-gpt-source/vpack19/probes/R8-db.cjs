'use strict';
/* R8 DB层真运行: 性能大数据/KDS/清理/损坏/schema/类型/越权/备份/磁盘满子进程 */
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const BASE=path.join(__dirname,'.r8tmp');fs.mkdirSync(BASE,{recursive:true});
const {DatabaseSync}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f)}
 pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}
  const r=this.db.prepare('PRAGMA '+s).all();if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]]}return r}
 exec(s){return this.db.exec(s)}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:Number(r.lastInsertRowid)}}}}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
  try{const r=fn(...a);self.db.exec('COMMIT');return r}catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};
  run.immediate=run;return run}
 async backup(d){this.db.exec("VACUUM INTO '"+String(d).replace(/'/g,"''")+"'")}
 close(){try{this.db.close()}catch(e){}}}
const {createDb}=require(path.join(APP,'db.js'));
const R={machine:{cpu:os.cpus()[0].model,cores:os.cpus().length,memMB:Math.round(os.totalmem()/1048576),node:process.version,platform:os.platform()+' '+os.release()},items:{}};
const now=()=>Number(process.hrtime.bigint())/1e6;
const stats=a=>{const s=[...a].sort((x,y)=>x-y);const p=q=>s[Math.min(s.length-1,Math.ceil(q*s.length)-1)];
 return{n:s.length,avg:+(s.reduce((x,y)=>x+y,0)/s.length).toFixed(1),p50:+p(.5).toFixed(1),p95:+p(.95).toFixed(1),max:+s[s.length-1].toFixed(1),min:+s[0].toFixed(1)}};
const timed=(fn,n)=>{const a=[];let last;for(let i=0;i<n;i++){const t=now();last=fn(i);a.push(now()-t)}return{stats:stats(a),last}};
const mk=()=>fs.mkdtempSync(path.join(BASE,'r8-'));
const rss=()=>Math.round(process.memoryUsage().rss/1048576);
const dbSize=d=>{let s=0;for(const f of fs.readdirSync(d)){try{s+=fs.statSync(path.join(d,f)).size}catch(e){}}return +(s/1048576).toFixed(1)};
const bill=i=>({id:'b'+i,seqNo:i,date:'2026-12-21',bizDate:'2026-12-21',time:'12:00',ts:1766000000000+i*1000,tableName:'A'+(i%50),paid:88.5,total:88.5,method:'现金',memberId:'m'+(i%1000),items:[{name:'回锅肉',price:42,qty:2},{name:'米饭',price:3,qty:1}]});
const member=i=>({id:'m'+i,name:'会员'+i,phone:'138'+String(10000000+i),cardNo:String(100001+i),level:'普通',balance:i%500,points:i%10000,totalSpent:i%5000,joinedAt:'2026-01-01'});
(async()=>{
 // ---- T707 1万账单 ----
 {const dir=mk();let r=createDb({dataDir:dir,Database});
  const st={store:{name:'R8店'},bills:Array.from({length:10000},(_,i)=>bill(i)),members:[],tables:[],dishes:[]};
  const payload=JSON.stringify(st);
  let t=now();let sv=r.save('pcpos_v1',payload,0,'r8',false);const full=now()-t;
  const incr=timed(i=>{st.bills[0].paid=88.5+i*0.01;return r.save('pcpos_v1',JSON.stringify(st),0,'r8',true)},5);
  const load=timed(()=>r.load('pcpos_v1'),3);
  const page=timed(()=>r.bigPage('pcpos_v1','bills',{limit:50,offset:5000}),20);
  R.items.T707={payloadMB:+(payload.length/1048576).toFixed(2),fullSaveMs:Math.round(full),saveOk:sv.ok,
   incrSave:incr.stats,load:load.stats,loadedBills:JSON.parse(load.last.payload).bills.length,
   page50:page.stats,pageRows:page.last.rows.length,pageTotal:page.last.total,dbMB:dbSize(dir),rssMB:rss()};
  r.close();}
 // ---- T708 10万账单 ----
 {const dir=mk();let r=createDb({dataDir:dir,Database});
  const st={store:{name:'R8店'},bills:Array.from({length:100000},(_,i)=>bill(i)),members:[],tables:[],dishes:[]};
  const payload=JSON.stringify(st);const cpu0=process.cpuUsage();
  let t=now();let sv=r.save('pcpos_v1',payload,0,'r8',false);const full=now()-t;
  const cpu=process.cpuUsage(cpu0);
  const incr=timed(i=>{st.bills[0].paid=90+i;return r.save('pcpos_v1',JSON.stringify(st),0,'r8',true)},3);
  const load=timed(()=>r.load('pcpos_v1'),3);
  const page=timed(()=>r.bigPage('pcpos_v1','bills',{limit:50,offset:0}),20);
  const deep=timed(()=>r.bigPage('pcpos_v1','bills',{limit:50,offset:99900}),10);
  const cursor=timed(()=>r.bigPage('pcpos_v1','bills',{limit:50,beforeTs:1766000000000+50000*1000}),10);
  const bs=r.bigStats('pcpos_v1');
  R.items.T708={payloadMB:+(payload.length/1048576).toFixed(2),fullSaveMs:Math.round(full),saveOk:sv.ok,
   cpuMs:Math.round((cpu.user+cpu.system)/1000),incrSave:incr.stats,load:load.stats,
   loadedBills:JSON.parse(load.last.payload).bills.length,bigBills:bs.bills,
   page50:page.stats,deepOffset:deep.stats,cursor:cursor.stats,dbMB:dbSize(dir),rssMB:rss()};
  r.close();}
 // ---- T709+T739 10万会员 ----
 {const dir=mk();let r=createDb({dataDir:dir,Database});
  const st={store:{name:'R8店'},members:Array.from({length:100000},(_,i)=>member(i)),bills:[],tables:[],dishes:[]};
  const payload=JSON.stringify(st);
  let t=now();let sv=r.save('pcpos_v1',payload,0,'r8',false);const full=now()-t;
  const incr=timed(i=>{st.members[0].balance=100+i;return r.save('pcpos_v1',JSON.stringify(st),0,'r8',true)},3);
  const load=timed(()=>r.load('pcpos_v1'),3);
  const prefix=timed(i=>r.bigSearch('pcpos_v1','1381000'+(i%10),50),50);
  const exact=timed(()=>r.bigSearch('pcpos_v1','13810099999',50),20);
  const namePre=timed(i=>r.bigSearch('pcpos_v1','会员999'+(i%10),50),20);
  const tail=timed(i=>r.bigSearch('pcpos_v1','999'+(i%10)+'7',50),30); // 尾号包含,前缀未命中走LIKE
  const tailHit=r.bigSearch('pcpos_v1','99997',50);
  t=now();const shard=await r.shardBackup('pcpos_v1');const shardMs=now()-t;
  R.items.T709={payloadMB:+(payload.length/1048576).toFixed(2),fullSaveMs:Math.round(full),saveOk:sv.ok,
   incrSave:incr.stats,load:load.stats,loadedMembers:JSON.parse(load.last.payload).members.length,
   bigMembers:r.bigStats('pcpos_v1').members,prefixSearch:prefix.stats,exactSearch:exact.stats,
   namePrefix:namePre.stats,shardOk:shard.ok,shardMs:Math.round(shardMs),dbMB:dbSize(dir),rssMB:rss()};
  R.items.T739={prefix:prefix.stats,exact:exact.stats,tailLike:tail.stats,tailRows:tailHit.rows.length,
   tailSample:tailHit.rows.slice(0,3).map(m=>m.phone)};
  r.close();}
 // ---- T710 万级库存+日志 ----
 {const dir=mk();let r=createDb({dataDir:dir,Database});
  const st={store:{name:'R8店'},bills:[],members:[],tables:[],dishes:[],
   stockItems:Array.from({length:10000},(_,i)=>({id:'s'+i,name:'原料'+i,qty:i%100,unit:'斤',cost:5.5,warn:10})),
   inventory:Array.from({length:10000},(_,i)=>({id:'s'+i,qty:i%100})),
   logs:Array.from({length:5000},(_,i)=>({t:'2026-12-21 12:00',act:'操作'+i,detail:'明细'+i})),
   logsArchive:Array.from({length:20000},(_,i)=>({t:'2026-01-01 12:00',act:'旧'+i,detail:'x'}))};
  const payload=JSON.stringify(st);
  let t=now();let sv=r.save('pcpos_v1',payload,0,'r8',false);const full=now()-t;
  const incr=timed(i=>{st.stockItems[0].qty=i;return r.save('pcpos_v1',JSON.stringify(st),0,'r8',true)},5);
  const load=timed(()=>r.load('pcpos_v1'),3);
  const loaded=JSON.parse(load.last.payload);
  R.items.T710={payloadMB:+(payload.length/1048576).toFixed(2),fullSaveMs:Math.round(full),saveOk:sv.ok,
   incrSave:incr.stats,load:load.stats,stockItems:loaded.stockItems.length,logs:loaded.logs.length,
   logsArchive:loaded.logsArchive.length,dbMB:dbSize(dir),rssMB:rss()};
  r.close();}
 // ---- T713+T718 KDS高频/事件增长 ----
 {const dir=mk();let r=createDb({dataDir:dir,Database});
  const orders=Array.from({length:200},(_,o)=>({client_order_id:'o'+o,table_name:'A'+o,status:'open',
   items:Array.from({length:5},(_,i)=>({client_item_id:'o'+o+'-i'+i,name:'菜'+i,qty:1,status:'pending'}))}));
  let t=now();const ss=r.kdsSetState({orders});const setMs=now()-t;
  // 1000次状态推进 pending->cooking
  const trans=timed(i=>r.kdsItemStatus('o'+Math.floor(i/5),'o'+Math.floor(i/5)+'-i'+(i%5),'cooking','dev1','001'),1000);
  const dup=r.kdsItemStatus('o0','o0-i0','cooking','dev1','001');
  const done=r.kdsItemStatus('o0','o0-i0','done','dev1','001');
  const regress=r.kdsItemStatus('o0','o0-i0','pending','dev1','001');
  const dupDone=r.kdsItemStatus('o0','o0-i0','done','dev1','001');
  const poll1=r.kdsPollEvents(1000);const poll2=r.kdsPollEvents(1000);
  // 高频事件写入 5000
  t=now();for(let i=0;i<5000;i++)r.kdsAddEvent('urge',{client_order_id:'o1',ts:Date.now()});const evMs=now()-t;
  const pollBig=timed(()=>r.kdsPollEvents(1000),5);
  // T718: 旧事件清理
  for(let i=0;i<100;i++)r.kdsAddEvent('old',{client_order_id:'o1',ts:Date.now()-30*864e5});
  r.kdsPollEvents(1000); // 标已读
  const pruneDefault=r.pruneEventTables(false);
  const pruneForce=r.pruneEventTables(true);
  const info=r.kdsInfo?r.kdsInfo():null;
  R.items.T713={setState200OrdersMs:Math.round(setMs),setOk:ss.ok,orders:ss.orders,items:ss.items,
   transition1000:trans.stats,dupSame:dup,doneOk:done.ok,regress,regressBlocked:regress.ok===false,
   dupDone,poll1:poll1.events.length,poll2:poll2.events.length,
   event5000Ms:Math.round(evMs),eventPerSec:Math.round(5000/(evMs/1000)),poll1000:pollBig.stats};
  R.items.T718={pruneDefault,pruneForce,kdsInfo:info};
  r.close();}
 // ---- T715 长时(短时替代1000次保存+200次结账式保存) ----
 {const dir=mk();let r=createDb({dataDir:dir,Database});
  const st={store:{name:'R8店'},members:Array.from({length:500},(_,i)=>member(i)),
   bills:Array.from({length:500},(_,i)=>bill(i)),tables:[],dishes:[]};
  r.save('pcpos_v1',JSON.stringify(st),0,'r8',false);
  const rss0=rss();let fails=0;
  const saves=timed(i=>{st.bills.push(bill(1000+i));if(st.bills.length>600)st.bills.splice(0,100);
   const x=r.save('pcpos_v1',JSON.stringify(st),0,'r8',true);if(!x.ok)fails++;return x},1000);
  const wal=fs.existsSync(path.join(dir,'点石成金.db-wal'))?fs.statSync(path.join(dir,'点石成金.db-wal')).size:0;
  R.items.T715={saves1000:saves.stats,fails,rssBeforeMB:rss0,rssAfterMB:rss(),walMB:+(wal/1048576).toFixed(2),dbMB:dbSize(dir)};
  r.close();}
 // ---- T742 磁盘满(子进程 ulimit -f) ----
 {const dir=mk();
  const child=path.join(BASE,'r8-diskfull.cjs');
  fs.writeFileSync(child,`'use strict';const fs=require('fs'),os=require('os'),path=require('path');
const APP=${JSON.stringify(APP)};const {DatabaseSync}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f)}
 pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}const r=this.db.prepare('PRAGMA '+s).all();if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]]}return r}
 exec(s){return this.db.exec(s)}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:Number(r.lastInsertRowid)}}}}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');try{const r=fn(...a);self.db.exec('COMMIT');return r}catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};run.immediate=run;return run}
 async backup(d){this.db.exec("VACUUM INTO '"+String(d).replace(/'/g,"''")+"'")}close(){try{this.db.close()}catch(e){}}}
const {createDb}=require(path.join(APP,'db.js'));
(async()=>{const dir=process.argv[2];let r=createDb({dataDir:dir,Database});
console.log('first',JSON.stringify(r.save('pcpos_v1',JSON.stringify({store:{name:'满盘店'},seq:1,members:[{id:'m1',balance:50}],stockItems:[{id:'s1',qty:5}]}),0,'w',false)));
const big={store:{name:'满盘店'},seq:2,pad:'x'.repeat(3*1024*1024),members:[{id:'m1',balance:999}]};
console.log('bigsave',JSON.stringify(r.save('pcpos_v1',JSON.stringify(big),0,'w',true)));
const ld=r.load('pcpos_v1');console.log('load',ld.ok,ld.payload?JSON.parse(ld.payload).seq:'null',ld.payload?JSON.parse(ld.payload).members[0].balance:'null');
console.log('backup',JSON.stringify(await r.backupNow(true)));
r.close()})().catch(e=>console.log('ERR',e.message));`);
  let out='';
  try{out=execFileSync('bash',['-c',`ulimit -f 512; node ${child} ${dir}`],{encoding:'utf8',timeout:60000})}catch(e){out=(e.stdout||'')+' EXIT '+(e.status)}
  const tmpLeft=fs.existsSync(path.join(dir,'备份'))?fs.readdirSync(path.join(dir,'备份')).filter(f=>f.endsWith('.tmp')):[];
  R.items.T742={childOut:out.trim().split('\n'),tmpLeft};
 }
 // ---- T745/T747/T757/T795/T800db/T803db ----
 {let dir=mk();let r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({store:{name:'损坏店'},members:[{id:'m1',balance:77}],bills:[bill(1)]}),0,'w',false);
  const bk=await r.backupNow(true);r.close();
  fs.writeFileSync(path.join(dir,'点石成金.db'),Buffer.alloc(4096,0x5a));
  for(const s of['-wal','-shm'])try{fs.unlinkSync(path.join(dir,'点石成金.db'+s))}catch(e){}
  r=createDb({dataDir:dir,Database});
  const ld=r.load('pcpos_v1');const rec=ld.payload?JSON.parse(ld.payload):null;
  R.items.T745={withBackup:{ok:r.ok,recoveredFromBackup:r.recoveredFromBackup||null,
   store:rec&&rec.store.name,balance:rec&&rec.members[0].balance}};
  r.close();
  dir=mk();r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({store:{name:'无备店'}}),0,'w',false);r.close();
  fs.writeFileSync(path.join(dir,'点石成金.db'),Buffer.alloc(4096,0x5a));
  for(const s of['-wal','-shm'])try{fs.unlinkSync(path.join(dir,'点石成金.db'+s))}catch(e){}
  r=createDb({dataDir:dir,Database});
  const blocked=r.save('pcpos_v1',JSON.stringify({store:{name:'想营业'}}),0,'w',false);
  R.items.T745.noBackup={ok:r.ok,corruptBlock:r.info().corruptBlock,saveBlocked:blocked,
   recoveredFromCorrupt:!!r.recoveredFromCorrupt};
  const forced=r.save('pcpos_v1',JSON.stringify({store:{name:'导入恢复'}}),0,'w',true);
  const after=r.save('pcpos_v1',JSON.stringify({store:{name:'恢复后'}}),0,'w',false);
  R.items.T745.forceUnblock={forcedOk:forced.ok,afterOk:after.ok};
  // T747
  r.save('pcpos_v1',JSON.stringify({store:{name:'新版'},newFeature:{x:1}}),0,'w',true);
  r.save('pcpos_v1',JSON.stringify({store:{name:'旧版保存'}}),0,'w',true);
  let loaded=JSON.parse(r.load('pcpos_v1').payload);
  const tooNew=r.save('pcpos_v1',JSON.stringify({store:{},_schemaVersion:99}),0,'w',true);
  R.items.T747={schemaStamp:loaded._schemaVersion,newFeatureKept:!!(loaded.newFeature&&loaded.newFeature.x===1),
   storeAfterOldSave:loaded.store.name,tooNew};
  // T757 db层类型
  const bads={};for(const b of['null','[1,2]','123','"str"','{bad json'])
   bads[b]=r.save('pcpos_v1',b,0,'w',true);
  const membersObj=r.save('pcpos_v1',JSON.stringify({store:{name:'类型店'},members:{a:1},bills:'x'}),0,'w',true);
  loaded=JSON.parse(r.load('pcpos_v1').payload);
  R.items.T757={badPayloads:bads,membersObjectSave:membersObj,
   loadedMembersType:Array.isArray(loaded.members)?'array':typeof loaded.members,
   loadedBillsType:Array.isArray(loaded.bills)?'array':typeof loaded.bills,store:loaded.store.name};
  // T795 mmApply越权
  const hashes=r.mmHashes('pcpos_v1');
  const evil=r.mmApply('pcpos_v1','副机1',{evilField:{baseHash:null,value:{pwn:1}},
   sec:{baseHash:null,value:{x:1}},store:{baseHash:hashes.hashes.store||null,value:{name:'副机改店'}}},'batch-r8-1');
  loaded=JSON.parse(r.load('pcpos_v1').payload);
  R.items.T795={applied:evil.applied,rejected:evil.rejected,conflicts:Object.keys(evil.conflicts||{}),
   evilInDb:'evilField' in loaded,storeName:loaded.store.name};
  r.close();
  // T747 降级打开高schema库
  {const d=new Database(path.join(dir,'点石成金.db'));
   try{d.prepare("UPDATE meta SET v='99' WHERE k='schema_version'").run()}catch(e){}
   d.close();
   const r2=createDb({dataDir:dir,Database});
   R.items.T747.downgradeOpen={ok:r2.ok,error:r2.error||null,
    healthyDbKept:fs.existsSync(path.join(dir,'点石成金.db')),
    quarantined:fs.readdirSync(dir).some(n=>n.includes('.损坏-'))};
   if(r2.ok)r2.close();}
 }
 { // T800 db备份篡改 + T803 db恢复对账
  const dir=mk();let r=createDb({dataDir:dir,Database});
  const st={store:{name:'对账店'},members:[member(1),member(2)],bills:[bill(1),bill(2),bill(3)],
   stockItems:[{id:'s1',qty:5}],memberLedger:[{id:'l1',memberId:'m1',amount:50,ts:1766000000000,type:'储值'}],tables:[],dishes:[]};
  r.save('pcpos_v1',JSON.stringify(st),0,'w',false);
  const bk=await r.backupNow(true);
  const sidecar=fs.existsSync(bk.file+'.sha256');
  // 篡改后恢复
  const orig=fs.readFileSync(bk.file);const mod=Buffer.from(orig);mod[300]^=0xff;fs.writeFileSync(bk.file,mod);
  const tamperRestore=await r.restoreBackup(path.basename(bk.file));
  fs.writeFileSync(bk.file,orig);
  // 改数据后恢复对账
  st.store.name='改后店';st.bills.push(bill(4));st.members[0].balance=999;
  r.save('pcpos_v1',JSON.stringify(st),0,'w',true);
  const restore=await r.restoreBackup(path.basename(bk.file));
  const loaded=JSON.parse(r.load('pcpos_v1').payload);
  R.items.T800={dbSidecar:sidecar,tamperRestore};
  R.items.T803={dbRestore:restore,store:loaded.store.name,bills:loaded.bills.length,
   members:loaded.members.length,member1Balance:loaded.members.find(m=>m.id==='m1').balance,
   stock:loaded.stockItems[0].qty,ledger:loaded.memberLedger.length};
  r.close();
 }
 R.rssEndMB=rss();
 fs.writeFileSync(path.join(__dirname,'R8-db-results.json'),JSON.stringify(R,null,1));
 console.log(JSON.stringify(R,null,1));
})().catch(e=>{console.error(e);process.exit(1)});
