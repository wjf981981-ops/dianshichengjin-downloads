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
const mk=()=>fs.mkdtempSync(path.join(os.tmpdir(),'fd2-'));
let pass=0,fail=0;const check=(id,c,d)=>{console.log((c?'PASS ':'FAIL ')+id+' '+JSON.stringify(d));c?pass++:fail++;};
(async()=>{
 const dir=mk();const r=createDb({dataDir:dir,Database});
 // 归档 + 删会员后归档账单断开
 r.save('pcpos_v1',JSON.stringify({_rev:1,members:[{id:'m1',balance:10}],
  bills:[{id:'old',memberId:'m1',total:5,ts:1700000000000},{id:'new',memberId:'m1',total:6,ts:1766334600000}],
  memberLedger:[{id:'lo',memberId:'m1',amount:5,ts:1700000000000}]}),0,'w',false);
 const arch=r.archiveOld('pcpos_v1',1750000000000);
 const archPage=r.bigPage('pcpos_v1','bills',{archive:true,memberId:'m1'});
 const del=r.bigDeleteMember('pcpos_v1','m1');
 const archAfter=r.bigPage('pcpos_v1','bills',{archive:true,memberId:'m1'});
 const archAll=r.bigPage('pcpos_v1','bills',{archive:true});
 check('archive+delete',arch.ok&&arch.bills===1&&archPage.total===1&&archAfter.total===0&&archAll.total===1,
  {arch,archPage:archPage.total,archAfter:archAfter.total,archAll:archAll.total});
 // 分片备份恢复(成员已删, bills 散客)
 const shard=r.shardBackup('pcpos_v1');
 const shardRs=await r.shardRestore('pcpos_v1');
 check('shard',shard.ok&&shardRs.ok,{shard:{ok:shard.ok,written:shard.written},rs:shardRs.ok||shardRs.error,counts:shardRs.counts});
 // force 坏金额归一 warnings
 const metaRev=JSON.parse(r.load('pcpos_v1').payload)._rev;
 const forceBad=r.save('pcpos_v1',JSON.stringify({_rev:metaRev+1,members:[{id:'mx',balance:'abc'}],
  bills:[{id:'bx',memberId:'ghost',total:'zz',date:'不是日期'}]}),0,'w',true);
 const loaded=JSON.parse(r.load('pcpos_v1').payload);
 check('force-normalize',forceBad.ok&&forceBad.warnings.length>=3&&loaded.members[0].balance===0&&loaded.bills[0].memberId==='',
  {ok:forceBad.ok,warnings:forceBad.warnings});
 // KDS 订单删除级联菜品
 r.kdsSetState({orders:[{id:'o1',status:'pending',items:[{id:'i1',name:'锅包肉',qty:1}]}]});
 r.close();
 const d=new Database(path.join(dir,'点石成金.db'));d.exec('PRAGMA foreign_keys=ON');
 const itemsBefore=d.prepare('SELECT COUNT(*) c FROM kds_local_items').get().c;
 d.prepare("DELETE FROM kds_local_orders WHERE client_order_id='o1'").run();
 const itemsAfter=d.prepare('SELECT COUNT(*) c FROM kds_local_items').get().c;
 check('kds-cascade',itemsBefore===1&&itemsAfter===0,{itemsBefore,itemsAfter});
 d.close();
 // 大数据模式 load 不含哨兵
 const dir2=mk();const r2=createDb({dataDir:dir2,Database});
 const members=[];for(let i=0;i<20005;i++)members.push({id:'m'+i,name:'会员'+i,balance:i,totalSpent:i});
 const t0=Date.now();
 const s=r2.save('pcpos_v1',JSON.stringify({_rev:1,members}),0,'w',false);
 const l=r2.load('pcpos_v1');const obj=JSON.parse(l.payload);
 check('big-load',s.ok&&l.ok&&obj._bigData.totals.members===20005&&obj.members.length===2000&&
  !obj.members.some(m=>m.id===''),{saveMs:Date.now()-t0,totals:obj._bigData.totals,cached:obj.members.length});
 r2.close();
 console.log('TOTAL2 pass='+pass+' fail='+fail);
 process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
