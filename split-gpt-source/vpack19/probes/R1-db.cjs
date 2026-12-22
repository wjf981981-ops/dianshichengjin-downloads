'use strict';
/* R1 复测 db层真运行: node:sqlite垫片, 独立临时目录. 只测不改源码. */
const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const {DatabaseSync,backup:sqliteBackup}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f)}
 pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}
  const r=this.db.prepare('PRAGMA '+s).all();
  if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]]}return r}
 exec(s){return this.db.exec(s)}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),
  all:(...a)=>st.all(...a),run:(...a)=>{const r=st.run(...a);
  return{changes:Number(r.changes),lastInsertRowid:r.lastInsertRowid}}}}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
  try{const r=fn(...a);self.db.exec('COMMIT');return r}
  catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};
  run.immediate=run;run.deferred=run;run.exclusive=run;return run}
 backup(dest){return sqliteBackup(this.db,dest)}
 close(){try{this.db.close()}catch(e){}}}
const out=[];const rec=(id,cond,info)=>{out.push({id,pass:!!cond,info:String(info)});
 console.log(cond?'PASS':'FAIL',id,info)};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'r1-db-'));
const {createDb}=require(path.join(APP,'db.js'));
(async()=>{
 const r=createDb({dataDir:tmp,Database});
 rec('BOOT',r.ok===true,JSON.stringify(r).slice(0,200)+' tmp='+tmp);
 const KEY='pcpos_v1';
 const _pngBuf=Buffer.concat([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=','base64'),Buffer.alloc(4096,7)]);
 const png='data:image/png;base64,'+_pngBuf.toString('base64');
 let s=r.save(KEY,JSON.stringify({store:{name:'R1店'},members:[{id:'m1',balance:100,coupons:[{id:'c1',used:false}],cards:[{id:'k1',usesLeft:1}]}],
  dishes:[{id:'d1',name:'图菜',img:png}],bills:[],memberLedger:[{id:'l1',memberId:'m1',amount:100}]}),0,'w1',false);
 rec('SAVE',s.ok,JSON.stringify(s));
 let ld=r.load(KEY);const rev1=ld.rev;
 rec('LOAD-IMG',ld.ok&&/dscj-img:/.test(ld.payload),'rev='+rev1+' imgRef='+/dscj-img:[a-f0-9]+/.test(ld.payload));

 /* R010 非对象/坏JSON不清库 */
 const bads=['[]','null','123','"str"','{坏JSON',''];
 let badRes=bads.map(b=>r.save(KEY,b,rev1,'w1',false));
 ld=r.load(KEY);
 rec('R010-nonobj',badRes.every(x=>!x.ok)&&ld.payload.includes('R1店')&&ld.rev===rev1,
   badRes.map(x=>x.error).join(',')+' rev='+ld.rev);

 /* T012 占用快速返回 */
 const other=new DatabaseSync(path.join(tmp,'点石成金.db'));
 other.exec('BEGIN EXCLUSIVE');const t0=Date.now();
 const locked=r.save(KEY,JSON.stringify({store:{name:'乙'}}),rev1,'w1',false);
 const ms=Date.now()-t0;other.exec('ROLLBACK');other.close();
 const after=r.save(KEY,JSON.stringify({store:{name:'R1店'},members:[{id:'m1',balance:100}],dishes:[{id:'d1',name:'图菜',img:png}],bills:[],memberLedger:[]}),rev1,'w1',false);
 rec('T012',ms<8000&&locked.ok===false&&after.ok,ms+'ms locked='+JSON.stringify(locked)+' after='+JSON.stringify(after));
 const rev2=after.rev;

 /* R009 备份图片: 备份->删本机图->恢复补图; 备份图片目录缺失明确报错 */
 const bk=await r.backupNow(true,30);
 rec('R009-backup',bk.ok,JSON.stringify(bk).slice(0,300));
 const imgFiles=fs.existsSync(r.imgDir)?fs.readdirSync(r.imgDir):[];
 rec('R009-imgdir',imgFiles.length>=1,'imgFiles='+imgFiles.join(','));
 // 改数据+删图后恢复
 imgFiles.forEach(f=>fs.unlinkSync(path.join(r.imgDir,f)));
 r.save(KEY,JSON.stringify({store:{name:'改后'},members:[],dishes:[],bills:[]}),rev2,'w1',false);
 const bkFile=bk.file||bk.path||bk.backupFile;
 let restoreRes=null;
 if(bkFile)restoreRes=await r.restoreBackup(bkFile);
 else{const files=fs.readdirSync(r.backupDir).filter(f=>f.endsWith('.db')).sort();
   restoreRes=await r.restoreBackup(path.join(r.backupDir,files[files.length-1]))}
 const imgAfter=fs.existsSync(r.imgDir)?fs.readdirSync(r.imgDir):[];
 ld=r.load(KEY);
 rec('R009-restore',restoreRes&&restoreRes.ok&&imgAfter.length>=1&&ld.payload.includes('R1店'),
   JSON.stringify(restoreRes).slice(0,300)+' imgAfter='+imgAfter.length);
 const miss=r.restoreBackupImages(path.join(tmp,'不存在的备份-2020-01-01.db'));
 rec('R009-missing-dir',miss.ok===false&&/backup_image_dir_missing/.test(miss.error),JSON.stringify(miss));
 // 日常图片丢失: imageData 对不存在图
 const gone=r.imageData('0'.repeat(64)+'.png');
 rec('R009-daily-missing',!gone||gone.ok===false,'imageData不存在图='+JSON.stringify(gone).slice(0,200));

 /* R010 恢复坏文件不覆盖 */
 const badFile=path.join(r.backupDir,'点石成金备份-2020-01-02.db');fs.writeFileSync(badFile,'不是sqlite'.repeat(100));
 const before=r.load(KEY).payload;
 const rb=await r.restoreBackup(badFile);
 const afterBad=r.load(KEY).payload;
 rec('R010-bad-restore',rb.ok===false&&afterBad===before,JSON.stringify(rb).slice(0,250));

 /* R012/13/14 数据层 CAS + 批次幂等 (合并算法在UI探针) */
 const h=r.mmHashes(KEY);const baseHash=h.hashes.members;
 const memA=[{id:'m1',balance:80,coupons:[{id:'c1',used:true,usedBillId:'B-A'}],cards:[{id:'k1',usesLeft:0}]}];
 const memB=[{id:'m1',balance:60,coupons:[{id:'c1',used:true,usedBillId:'B-B'}],cards:[{id:'k1',usesLeft:0}]}];
 const a1=r.mmApply(KEY,'devA',{members:{baseHash,value:memA}},'batch-r1-a');
 const b1=r.mmApply(KEY,'devB',{members:{baseHash,value:memB}},'batch-r1-b');
 const cur=r.mmGetFields(KEY,['members']).fields.members;
 rec('R012-CAS',a1.applied.includes('members')&&b1.conflicts.members&&cur[0].balance===80,
   'Aapplied='+a1.applied+' Bconflict='+!!b1.conflicts.members+' balance停='+cur[0].balance+'(非60未静默覆盖)');
 const dup=r.mmApply(KEY,'devA',{members:{baseHash,value:memA}},'batch-r1-a');
 const cur2=r.mmGetFields(KEY,['members']).fields.members;
 rec('R012-dupBatch',dup.duplicateBatch===true&&cur2[0].balance===80,JSON.stringify(dup).slice(0,200));

 /* R019 waiter op幂等+同桌pending复用+串桌隔离 */
 const op1=r.waiterOpAdd({op_id:'r1-op1',type:'add',table_id:'T1',table_name:'桌1',emp_no:'001',payload:{item_key:'i1'}});
 const op2=r.waiterOpAdd({op_id:'r1-op1',type:'add',table_id:'T1',table_name:'桌1',emp_no:'001',payload:{item_key:'i1'}});
 const opOther=r.waiterOpAdd({op_id:'r1-op2',type:'add',table_id:'T2',table_name:'桌2',emp_no:'002',payload:{item_key:'i1'}});
 rec('R019-op',op1.ok&&op2.duplicate===true&&op2.event_id===op1.event_id&&opOther.ok&&!opOther.duplicate,
   JSON.stringify({op1,op2,opOther}));
 const pay1=r.waiterPayCreate({out_trade_no:'R1PAY1',table_id:'T1',amount_fen:33000,emp_no:'001'});
 const pay2=r.waiterPayCreate({out_trade_no:'R1PAY2',table_id:'T1',amount_fen:33000,emp_no:'002'});
 const pay3=r.waiterPayCreate({out_trade_no:'R1PAY3',table_id:'T2',amount_fen:5000,emp_no:'002'});
 rec('R019-pay-reuse',pay1.ok&&pay2.reused_pending===true&&pay2.out_trade_no==='R1PAY1'&&pay3.out_trade_no==='R1PAY3'&&pay3.amount_fen===5000,
   JSON.stringify({pay1,pay2,pay3}));

 /* R005 支付通知重复(退款真通道阻塞, 此为支付侧幂等旁证) */
 const mp1=r.waiterPayMarkPaid('R1PAY1','trade1',33000);
 const mp2=r.waiterPayMarkPaid('R1PAY1','trade1',33000);
 const mp3=r.waiterPayMarkPaid('R1PAY1','trade2',33000);
 rec('R005-paydup',mp1.changed===true&&mp2.already_paid&&mp2.changed===false&&mp3.already_paid,
   JSON.stringify({mp1,mp2,mp3}));

 /* R020 KDS重复划菜/状态回退 + waiter op重复(上) */
 r.kdsSetState([{client_order_id:'o1',table_id:'T1',items:[{client_item_id:'i1',name:'回锅肉',qty:1,status:'pending'}]}]);
 const k1=r.kdsItemStatus('o1','i1','done','dev1','001');
 const evBefore=r.kdsPollEvents(0).events?r.kdsPollEvents(0).events.length:-1;
 const k2=r.kdsItemStatus('o1','i1','done','dev1','001');
 const k3=r.kdsItemStatus('o1','i1','cooking','dev1','001');
 const k4=r.kdsItemStatus('o1','i1','served','dev1','001');
 const k5=r.kdsItemStatus('o1','i1','returned','dev1','001');
 rec('R020-kds',k1.ok&&k2.duplicate===true&&k3.ok===false&&k3.error==='status_regression'&&k4.ok&&k5.ok===false,
   JSON.stringify({k1,k2,k3,k4,k5}));

 /* R018/T029/T041 名册: 禁用踢token保留账号, 改PIN踢, 移除员工, 启用恢复 */
 const emp=(key,disabled)=>[{emp_no:'001',name:'收银甲',title:'收银员',dept:'前厅',
   pin_hash:'h'+key,salt:'s'+key,login_salt:'ls'+key,login_key:key,disabled:disabled?1:0}];
 r.kdsUpsertEmployees(emp('aaaa'));
 const raw=new DatabaseSync(path.join(tmp,'点石成金.db'));
 raw.prepare("INSERT INTO kds_local_devices(device_id,name,token,status,emp_no,updated_at) VALUES('dev1','手机','tok1','approved','001',?)").run(Date.now());
 const tok=()=>raw.prepare("SELECT token,status FROM kds_local_devices WHERE device_id='dev1'").get();
 r.kdsUpsertEmployees(emp('aaaa'));
 const samePin=tok().token;
 const upPin=r.kdsUpsertEmployees(emp('bbbb'));
 const afterPin=tok();
 raw.prepare("UPDATE kds_local_devices SET token='tok2',status='approved' WHERE device_id='dev1'").run();
 const upDis=r.kdsUpsertEmployees(emp('bbbb',true));
 const eDis=r.kdsGetEmployee('001').employee;const tokDis=tok();
 const upEn=r.kdsUpsertEmployees(emp('bbbb',false));
 const eEn=r.kdsGetEmployee('001').employee;
 rec('T041-pinchg',samePin==='tok1'&&!afterPin.token,'同PIN不踢='+samePin+' 改PIN后token='+JSON.stringify(afterPin)+' revoked='+(upPin.revoked_tokens||0));
 rec('T029-disable',eDis&&Number(eDis.disabled)===1&&!tokDis.token&&eEn&&Number(eEn.disabled)===0&&eEn.login_key==='bbbb',
   'disabled='+JSON.stringify(eDis&&eDis.disabled)+' tok='+JSON.stringify(tokDis)+' reenabled='+JSON.stringify(eEn&&eEn.disabled));
 // 员工从名册移除(离职)
 raw.prepare("UPDATE kds_local_devices SET token='tok3',status='approved' WHERE device_id='dev1'").run();
 r.kdsUpsertEmployees(emp('bbbb').concat([{emp_no:'002',name:'乙',title:'服务员',dept:'前厅',pin_hash:'hx',salt:'sx',login_salt:'lsx',login_key:'xxxx',disabled:0}]));
 const upRm=r.kdsUpsertEmployees([{emp_no:'002',name:'乙',title:'服务员',dept:'前厅',pin_hash:'hx',salt:'sx',login_salt:'lsx',login_key:'xxxx',disabled:0}]);
 const eRm=r.kdsGetEmployee('001').employee;const tokRm=tok();
 rec('R018-roster-remove',!eRm&&!tokRm.token,'移除后employee='+JSON.stringify(eRm)+' token='+JSON.stringify(tokRm)+' up='+JSON.stringify(upRm).slice(0,150));
 raw.close();

 /* R018 多机撤销立即失效 */
 const cfg=r.mmEnsureConfig?r.mmEnsureConfig():null;
 rec('R018-mmCfg',!!cfg,JSON.stringify(cfg).slice(0,250));
 if(cfg&&(cfg.code||cfg.pairCode)){
   const code=cfg.code||cfg.pairCode;
   const paired=r.mmPair(code,'r1dev','副机1','127.0.0.1');
   const auth1=paired.token?r.mmAuth(paired.token):null;
   const rev=r.mmRevoke('r1dev');
   const auth2=paired.token?r.mmAuth(paired.token):null;
   rec('R018-mmRevoke',!!paired.token&&!!auth1&&!auth2,
     'paired='+JSON.stringify(paired).slice(0,150)+' authBefore='+!!auth1+' revoke='+JSON.stringify(rev).slice(0,120)+' authAfter='+JSON.stringify(auth2));
 }

 /* R022 mm批次上限200 */
 let lastBatch=null;
 for(let i=0;i<205;i++){const hh=r.mmHashes(KEY);
   lastBatch=r.mmApply(KEY,'devCap',{cats:{baseHash:hh.hashes.cats||null,value:['类'+i]}},'cap-'+i)}
 const raw2=new DatabaseSync(path.join(tmp,'点石成金.db'));
 const kv=raw2.prepare("SELECT v FROM kv WHERE k=?").get(KEY+':mm_batches');
 const batches=kv?JSON.parse(kv.v):[];
 rec('R022-batchcap',batches.length<=200,'batches保留='+batches.length+' lastApplied='+JSON.stringify(lastBatch&&lastBatch.applied));
 raw2.close();r.close();

 /* T009 只读目录(root下chmod无效, 用不存在父级/文件占位模拟不可写) */
 const roDir=path.join(tmp,'ro');fs.mkdirSync(roDir);
 const blocker=path.join(tmp,'blocker');fs.writeFileSync(blocker,'x');
 const rBad=createDb({dataDir:path.join(blocker,'sub'),Database});
 rec('T009-unwritable',rBad.ok===false,JSON.stringify(rBad).slice(0,250));
 /* T010 /dev/full 模拟盘满 */
 const fullDir=path.join(tmp,'full');fs.mkdirSync(fullDir);
 try{fs.symlinkSync('/dev/full',path.join(fullDir,'点石成金.db'))}catch(e){}
 const rFull=createDb({dataDir:fullDir,Database});
 rec('T010-devfull',rFull.ok===false,JSON.stringify(rFull).slice(0,250));

 console.log('\nSUMMARY',out.filter(x=>x.pass).length,'/',out.length,'tmp='+tmp);
 fs.writeFileSync(path.join(__dirname,'R1-db-result.json'),JSON.stringify(out,null,1));
})().catch(e=>{console.error(e);process.exit(1)});
