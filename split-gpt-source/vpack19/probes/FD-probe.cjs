'use strict';
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),cp=require('child_process');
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
const mk=()=>fs.mkdtempSync(path.join(os.tmpdir(),'fd-'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
let pass=0,fail=0;const results={};
function check(id,cond,detail){results[id]={pass:!!cond,detail};if(cond)pass++;else fail++;
 console.log((cond?'PASS ':'FAIL ')+id+' '+JSON.stringify(detail));}
const raw=dir=>new Database(path.join(dir,'点石成金.db'));
(async()=>{
/* T557/T558/T559/T562/T566 应用层 */
{
 const dir=mk();const r=createDb({dataDir:dir,Database});
 const bad=r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'甲'},
   members:[{id:'m1',balance:'abc',points:'12.5'}]}),0,'w',false);
 const afterBad=r.load('pcpos_v1');
 const good=r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'甲'},
   members:[{id:'m1',name:'张三',phone:'138',balance:'100.5',points:'12.5',totalSpent:0},
            {name:'无id会员',balance:50},
            {id:'dup',name:'甲',balance:1},{id:'dup',name:'乙',balance:2}],
   bills:[{id:'b1',memberId:'m1',total:'88',ts:1766334600000}]}),0,'w',false);
 const loaded=JSON.parse(r.load('pcpos_v1').payload);
 const st=r.bigStats('pcpos_v1');
 const ghost=r.save('pcpos_v1',JSON.stringify({_rev:2,members:loaded.members,
   bills:[{id:'bg',memberId:'ghost',total:1,ts:1766334600000}]}),1,'w',false);
 check('T557',!bad.ok&&/invalid_data/.test(bad.error)&&afterBad.payload===null&&good.ok&&
   loaded.members[0].balance===100.5&&loaded.members[0].points===12.5&&
   Math.abs(st.memberBalance-(100.5+50+2))<1e-9&&st.memberPoints===12.5,
   {bad:bad.error,good:good.ok,bal:loaded.members[0].balance,st});
 const noId=loaded.members.find(m=>m.name==='无id会员');
 check('T558',!!(noId&&noId.id)&&st.members===3,{noId,stMembers:st.members});
 check('T566',loaded.members.filter(m=>m.id==='dup').length===1&&
   loaded.members.find(m=>m.id==='dup').balance===2&&r.bigSearch('pcpos_v1','乙').rows.length===1,
   {dup:loaded.members.filter(m=>m.id==='dup')});
 check('T562-app',!ghost.ok&&/会员不存在/.test(ghost.error),{ghost:ghost.error});
 r.close();const d=raw(dir);d.exec('PRAGMA foreign_keys=ON');
 const tries={};const t=(k,sql,...a)=>{try{d.prepare(sql).run(...a);tries[k]='OK';}catch(e){tries[k]='拒';}};
 t('meta_null',"INSERT INTO meta(k,v) VALUES(NULL,'v')");
 t('field_null',"INSERT INTO state_fields(store_key,field,json) VALUES('k',NULL,'{}')");
 t('all_null',"INSERT INTO state_fields(store_key,field,json,hash) VALUES(NULL,NULL,NULL,NULL)");
 t('bal_text',"INSERT INTO big_members(store_key,id,balance,json) VALUES('k','x','abc','{}')");
 t('orphan_item',"INSERT INTO kds_local_items(client_order_id,client_item_id,name) VALUES('nope','i1','x')");
 t('orphan_bill',"INSERT INTO big_bills(store_key,id,member_id,ts,total,json) VALUES('pcpos_v1','ob','ghost',1,1,'{}')");
 let nn=0,cols=0;const tables=d.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x=>x.name);
 for(const tb of tables)for(const c of d.pragma('table_info('+tb+')')){cols++;if(c.notnull)nn++;}
 const fk=tables.reduce((n,tb)=>n+d.pragma('foreign_key_list('+tb+')').length,0);
 d.close();
 check('T559',tries.meta_null==='拒'&&tries.field_null==='拒'&&tries.all_null==='拒',tries);
 check('T558-ddl',nn>100,{tables:tables.length,cols,notnull:nn});
 check('T562-ddl',fk>=5&&tries.orphan_item==='拒'&&tries.orphan_bill==='拒'&&tries.bal_text==='拒',{fk,tries});
}
/* T567 游标 */
{
 const dir=mk();const r=createDb({dataDir:dir,Database});
 const bills=[];for(let i=0;i<1000;i++)bills.push({id:'b'+String(i).padStart(4,'0'),total:10,ts:1766334600000});
 r.save('pcpos_v1',JSON.stringify({_rev:1,bills}),0,'w',false);
 const seen=new Set();let cursor=null,pages=0;
 while(true){const p=r.bigPage('pcpos_v1','bills',{limit:100,cursor});pages++;
   p.rows.forEach(x=>seen.add(x.id));cursor=p.nextCursor;
   if(!p.hasMore||pages>20)break;}
 check('T567',seen.size===1000&&pages===10,{uniq:seen.size,pages});
 r.close();
}
/* T577 坏字段 */
{
 const dir=mk();let r=createDb({dataDir:dir,Database});
 r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'好店'},members:[{id:'m1',name:'坏会员',balance:88}],dishes:[{id:'d1'}]}),0,'w',false);
 r.close();const d=raw(dir);
 d.prepare("UPDATE state_fields SET json='{损坏' WHERE store_key='pcpos_v1' AND field='members'").run();d.close();
 r=createDb({dataDir:dir,Database});
 const l=r.load('pcpos_v1');
 const resave=r.save('pcpos_v1',JSON.stringify({_rev:2,store:{name:'好店'},dishes:[{id:'d1'}]}),1,'w',false);
 const emptyOverwrite=r.save('pcpos_v1',JSON.stringify({_rev:3,store:{name:'好店'},members:[],dishes:[{id:'d1'}]}),2,'w',false);
 r.close();const d2=raw(dir);
 const fields=d2.prepare("SELECT field,json FROM state_fields WHERE store_key='pcpos_v1' ORDER BY field").all();
 d2.close();
 check('T577',!l.ok&&l.corruptFields.includes('members')&&resave.ok&&emptyOverwrite.ok&&
   fields.some(f=>f.field==='members'&&f.json==='{损坏'),
   {loadOk:l.ok,err:l.error,fields:fields.map(f=>f.field),warn:emptyOverwrite.warnings});
}
/* T581 同writer旧窗口 */
{
 const dir=mk();const r=createDb({dataDir:dir,Database});
 r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'v1'}}),0,'W',false);
 r.save('pcpos_v1',JSON.stringify({_rev:2,store:{name:'v2新数据'}}),1,'W',false);
 const staleSame=r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'旧窗口覆盖'}}),1,'W',false);
 const staleDiff=r.save('pcpos_v1',JSON.stringify({_rev:3,store:{name:'异writer'}}),1,'OTHER',false);
 const forceOld=r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'强制导入'}}),0,'W',true);
 const after=JSON.parse(r.load('pcpos_v1').payload);
 check('T581',!staleSame.ok&&staleSame.conflict&&!staleDiff.ok&&forceOld.ok&&forceOld.rev===3&&after._rev===3,
   {staleSame,staleDiff:{ok:staleDiff.ok,conflict:staleDiff.conflict},forceRev:forceOld.rev,afterRev:after._rev,store:after.store.name});
 r.close();
}
/* T589/T590 日期 */
{
 const dir=mk();const r=createDb({dataDir:dir,Database});
 const okSave=r.save('pcpos_v1',JSON.stringify({_rev:1,bills:[
   {id:'sec',total:1,ts:1766334600},{id:'ms',total:1,ts:1766334600000},
   {id:'strsec',total:1,ts:'1766334600'},
   {id:'iso',total:1,createdAt:'2026-12-21T00:30:00+08:00'},
   {id:'naive',total:1,datetime:'2026-12-21 00:30:00'}]}),0,'w',false);
 const badSave=r.save('pcpos_v1',JSON.stringify({_rev:2,bills:[
   {id:'invalid',total:1,date:'不是日期',time:'99:99'}]}),1,'w',false);
 const zeroSave=r.save('pcpos_v1',JSON.stringify({_rev:2,bills:[{id:'zero',total:1,ts:0}]}),1,'w',false);
 const feb30=r.save('pcpos_v1',JSON.stringify({_rev:2,bills:[{id:'f',total:1,datetime:'2026-02-30 10:00:00'}]}),1,'w',false);
 r.close();const d=raw(dir);
 const rows={};for(const x of d.prepare('SELECT id,ts FROM big_bills').all())rows[x.id]=x.ts;d.close();
 check('T589',okSave.ok&&rows.sec===rows.ms&&rows.strsec===rows.ms&&!badSave.ok&&!zeroSave.ok&&!feb30.ok,
   {rows,bad:badSave.error,zero:zeroSave.ok,feb30:feb30.ok});
 check('T590-local',rows.naive===rows.iso,{naive:rows.naive,iso:rows.iso});
 // 双时区子进程
 const child=`const {DatabaseSync}=require('node:sqlite');class Database{constructor(f){this.db=new DatabaseSync(f);}
  pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}const r=this.db.prepare('PRAGMA '+s).all();
  return o&&o.simple?r[0][Object.keys(r[0])[0]]:r}exec(s){return this.db.exec(s)}
  prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>({changes:Number(st.run(...a).changes)})}}
  transaction(fn){const s=this;const r=(...a)=>{s.db.exec('BEGIN IMMEDIATE');try{const x=fn(...a);s.db.exec('COMMIT');return x}
  catch(e){try{s.db.exec('ROLLBACK')}catch(_){}throw e}};r.immediate=r;return r}
  async backup(d){this.db.exec("VACUUM INTO '"+d+"'")}close(){try{this.db.close()}catch(e){}}}
  const fs=require('fs'),os=require('os'),path=require('path');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fdtz-'));
  const {createDb}=require(${JSON.stringify(path.join(APP,'db.js'))});
  const r=createDb({dataDir:dir,Database});
  r.save('pcpos_v1',JSON.stringify({_rev:1,bills:[{id:'n',total:1,datetime:'2026-12-21 00:30:00'}]}),0,'w',false);r.close();
  const d=new Database(path.join(dir,'点石成金.db'));
  console.log(JSON.stringify(d.prepare('SELECT id,ts FROM big_bills').all()));`;
 const tz={};
 for(const z of['UTC','Asia/Shanghai','America/New_York'])
   tz[z]=JSON.parse(cp.execFileSync(process.execPath,['-e',child],
     {env:Object.assign({},process.env,{TZ:z}),encoding:'utf8'}).trim())[0].ts;
 check('T590',tz.UTC===tz['Asia/Shanghai']&&tz.UTC===tz['America/New_York'],tz);
}
/* T591 删会员 */
{
 const dir=mk();const r=createDb({dataDir:dir,Database});
 r.save('pcpos_v1',JSON.stringify({_rev:1,
   members:[{id:'m1',name:'待删',balance:100},{id:'m2',name:'保留',balance:5}],
   bills:[{id:'b1',memberId:'m1',total:50,ts:1766334600000}],
   memberLedger:[{id:'l1',memberId:'m1',amount:100,ts:1766334600000,type:'recharge'}]}),0,'w',false);
 const del=r.bigDeleteMember('pcpos_v1','m1');
 const loaded=JSON.parse(r.load('pcpos_v1').payload);
 // 旧窗口整存带回 m1 + 改 m2
 const stale=r.save('pcpos_v1',JSON.stringify({_rev:2,
   members:[{id:'m1',name:'待删',balance:100},{id:'m2',name:'保留',balance:6}],
   bills:[{id:'b1',memberId:'m1',total:50,ts:1766334600000}],
   memberLedger:[{id:'l1',memberId:'m1',amount:100,ts:1766334600000}]}),1,'w',false);
 const st=r.bigStats('pcpos_v1');
 const search=r.bigSearch('pcpos_v1','待删');
 const billsOf=r.bigPage('pcpos_v1','bills',{memberId:'m1'});
 const ledgerOf=r.bigPage('pcpos_v1','ledger',{memberId:'m1'});
 const allBills=r.bigPage('pcpos_v1','bills',{});
 const loaded2=JSON.parse(r.load('pcpos_v1').payload);
 check('T591',del.ok&&!loaded.members.some(m=>m.id==='m1')&&stale.ok&&st.members===1&&
   search.rows.length===0&&billsOf.total===0&&ledgerOf.total===0&&allBills.total===1&&
   !loaded2.members.some(m=>m.id==='m1')&&loaded2.bills[0].memberId==='',
   {del,stMembers:st.members,billsOf:billsOf.total,ledgerOf:ledgerOf.total,allBills:allBills.total});
 r.close();
}
/* T600/T619 备份校验+身份 */
{
 const dir=mk();let r=createDb({dataDir:dir,Database});
 const png=Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.alloc(4096,7)]);
 const dataUrl='data:image/png;base64,'+png.toString('base64');
 fs.writeFileSync(path.join(dir,'multi-machine.json'),JSON.stringify({role:'client',host:'192.168.1.9',token:'tok-1'}));
 fs.writeFileSync(path.join(dir,'pay-channel.json'),JSON.stringify({secret:'nope'}));
 r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'店A'},dishes:[{id:'d1',img:dataUrl}],
   members:[{id:'m1',balance:88}]}),0,'w',false);
 const b1=await r.backupNow(true);
 const info=r.info();
 const idDir=path.join(dir,'备份','身份文件-最新');
 const idBacked=fs.existsSync(path.join(idDir,'multi-machine.json'));
 const payBacked=fs.existsSync(path.join(idDir,'pay-channel.json'));
 // 删本机身份, 恢复备份应补回
 fs.unlinkSync(path.join(dir,'multi-machine.json'));
 const restore1=await r.restoreBackup(path.basename(b1.file));
 const idRestored=fs.existsSync(path.join(dir,'multi-machine.json'))&&
   JSON.parse(fs.readFileSync(path.join(dir,'multi-machine.json'),'utf8')).token==='tok-1';
 check('T619',idBacked&&!payBacked&&idRestored&&b1.identity.files.includes('multi-machine.json')&&
   info.identity.backedUp.includes('multi-machine.json'),
   {idBacked,payBacked,idRestored,identity:b1.identity,restoreIdentity:restore1.identity});
 // 篡改/删sidecar/图片篡改
 const bkFile=b1.file, orig=fs.readFileSync(bkFile);
 const mod=Buffer.from(orig);mod[300]^=0xff;fs.writeFileSync(bkFile,mod);
 const tamper=await r.restoreBackup(path.basename(bkFile));
 fs.writeFileSync(bkFile,orig);
 fs.unlinkSync(bkFile+'.sha256');
 const noSidecar=await r.restoreBackup(path.basename(bkFile));
 const storeNow=JSON.parse(r.load('pcpos_v1').payload).store.name;
 const imgName=fs.readdirSync(path.join(dir,'图片'))[0];
 const imgDirName=fs.readdirSync(path.join(dir,'备份')).find(n=>n.endsWith('-图片'));
 const bkImg=path.join(dir,'备份',imgDirName,imgName);
 const imgMod=Buffer.from(fs.readFileSync(bkImg));imgMod[100]^=0xff;fs.writeFileSync(bkImg,imgMod);
 fs.unlinkSync(path.join(dir,'图片',imgName));
 const imgRestore=r.restoreBackupImages(bkFile);
 const imgBack=fs.existsSync(path.join(dir,'图片',imgName));
 check('T600',!tamper.ok&&!noSidecar.ok&&storeNow==='店A'&&!imgRestore.ok&&!imgBack&&
   !!info.backupHashes[path.basename(bkFile)],
   {tamper:tamper.error,noSidecar:noSidecar.error,img:imgRestore.error,imgBack,
    hash:!!info.backupHashes[path.basename(bkFile)]});
 r.close();
}
/* T631 旧构建 */
{
 const dir=mk();const r=createDb({dataDir:dir,Database});
 r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'新版'},newFeature:{x:1}}),0,'w',false);
 r.save('pcpos_v1',JSON.stringify({_rev:2,_schemaVersion:2,store:{name:'同版旧构建'}}),1,'w',true);
 let obj=JSON.parse(r.load('pcpos_v1').payload);
 const keep1=!!obj.newFeature;
 const del=r.save('pcpos_v1',JSON.stringify({_rev:3,store:{name:'x'},_deletedFields:['newFeature']}),2,'w',false);
 obj=JSON.parse(r.load('pcpos_v1').payload);
 const future=r.save('pcpos_v1',JSON.stringify({_rev:4,_schemaVersion:99,store:{}}),3,'w',true);
 check('T631',keep1&&del.ok&&!obj.newFeature&&!future.ok,{keep1,afterDel:!!obj.newFeature,future:future.error});
 r.close();
}
/* 回归: 备份恢复独立性 + 损坏自动恢复 + mmApply */
{
 const dir=mk();let r=createDb({dataDir:dir,Database});
 r.save('pcpos_v1',JSON.stringify({_rev:1,store:{name:'店A'},members:[{id:'m1',balance:1}]}),0,'w',false);
 const bk=await r.backupNow(true);
 r.save('pcpos_v1',JSON.stringify({_rev:2,store:{name:'店B'}}),1,'w',false);
 const rs=await r.restoreBackup(path.basename(bk.file));
 const store=JSON.parse(r.load('pcpos_v1').payload).store.name;
 const h=r.mmHashes('pcpos_v1');
 const push=r.mmApply('pcpos_v1','mm:sub',{dishes:{value:[{id:'d2'}],baseHash:null},
   bills:{value:[{id:'mb1',memberId:'ghost',total:5,ts:1766334600000}],baseHash:null}},'batch-fd');
 const mmBills=r.bigPage('pcpos_v1','bills',{});
 r.close();
 // 主库损坏自动恢复
 fs.writeFileSync(path.join(dir,'点石成金.db'),Buffer.alloc(8192,0x5a));
 for(const suf of['-wal','-shm'])try{fs.unlinkSync(path.join(dir,'点石成金.db'+suf));}catch(e){}
 r=createDb({dataDir:dir,Database});
 const recovered=r.ok?JSON.parse(r.load('pcpos_v1').payload).store.name:null;
 r.close();
 check('REG-backup-mm-corrupt',rs.ok&&store==='店A'&&push.ok&&push.orphanDetached===1&&
   mmBills.total===1&&recovered==='店B',
   {rs:rs.ok,store,push:{ok:push.ok,orphan:push.orphanDetached},recovered});
}
/* T624/T625/T626 迁移 */
{
 const mainSrc=fs.readFileSync(path.join(APP,'main.js'),'utf8');
 const seg=mainSrc.slice(mainSrc.indexOf('function hashFileSync'),mainSrc.indexOf('// ---- 在线升级器'));
 const copyDirSync=eval(seg+';copyDirSync');const planMigration=eval(seg+';planMigration');
 const handlerSeg=mainSrc.slice(mainSrc.indexOf("ipcMain.handle('dscj-data-path-choose'"),
   mainSrc.indexOf("ipcMain.handle('dscj-self-check'"));
 // 冲突不覆盖
 const src=mk(),dst=mk();
 fs.writeFileSync(path.join(src,'cfg.json'),'{"new":1}');
 fs.writeFileSync(path.join(dst,'cfg.json'),'{"old-important":1}');
 fs.writeFileSync(path.join(src,'photo.png'),Buffer.alloc(2048,2));
 const st1=copyDirSync(src,dst);
 const cfgAfter=fs.readFileSync(path.join(dst,'cfg.json'),'utf8');
 check('T624',cfgAfter.includes('old-important')&&st1.conflicts.length===1&&st1.failed.length===1&&
   !fs.existsSync(path.join(dst,'photo.png')),
   {cfgAfter,conflicts:st1.conflicts.length,failed:st1.failed.length});
 // 符号链接跟随 + 全文件哈希 verified
 const src2=mk(),dst2=mk();
 fs.writeFileSync(path.join(src2,'cfg.json'),'{"a":1}');
 fs.writeFileSync(path.join(src2,'photo.png'),Buffer.alloc(2048,3));
 try{fs.symlinkSync(path.join(src2,'cfg.json'),path.join(src2,'link.json'));}catch(e){}
 try{fs.symlinkSync(path.join(src2,'不存在'),path.join(src2,'broken.json'));}catch(e){}
 const planBroken=planMigration(src2,dst2);
 fs.unlinkSync(path.join(src2,'broken.json'));
 const st2=copyDirSync(src2,dst2);
 const linkOk=fs.existsSync(path.join(dst2,'link.json'))&&
   fs.readFileSync(path.join(dst2,'link.json'),'utf8')==='{"a":1}';
 check('T626',linkOk&&st2.files===3&&st2.verified===3&&st2.links===1&&
   planBroken.failed.some(f=>f.path.includes('broken')),
   {linkOk,files:st2.files,verified:st2.verified,links:st2.links,brokenFailed:planBroken.failed.length});
 // 空间预检字段 + handler statfs + 失败不留半套(/dev/full 冲突路径)
 const src3=mk(),dst3=mk();
 fs.writeFileSync(path.join(src3,'big.db'),Buffer.alloc(1024*1024,9));
 fs.writeFileSync(path.join(src3,'small.json'),'{}');
 try{fs.symlinkSync('/dev/full',path.join(dst3,'big.db'));}catch(e){}
 const st3=copyDirSync(src3,dst3);
 const plan3=planMigration(src3,mk());
 check('T625',/statfs/.test(handlerSeg)&&plan3.spaceOk===true&&plan3.neededBytes===1024*1024+2&&
   plan3.freeBytes>0&&st3.failed.length>0&&!fs.existsSync(path.join(dst3,'small.json')),
   {handlerStatfs:/statfs/.test(handlerSeg),needed:plan3.neededBytes,free:plan3.freeBytes,
    dstLeft:fs.readdirSync(dst3)});
 // 相同文件跳过不冲突
 const st4=copyDirSync(src2,dst2);
 check('T624-identical',st4.conflicts.length===0&&st4.identical===3&&st4.failed.length===0,
   {identical:st4.identical,failed:st4.failed.length});
}
console.log('TOTAL pass='+pass+' fail='+fail);
fs.writeFileSync('/tmp/fd-results.json',JSON.stringify(results,null,1));
process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
