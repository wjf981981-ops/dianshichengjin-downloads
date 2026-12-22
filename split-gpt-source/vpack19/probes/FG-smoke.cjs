'use strict';
const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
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
const dir=fs.mkdtempSync(path.join(__dirname,'.fgtmp','smoke-'));
const r=createDb({dataDir:dir,Database});
const member=i=>({id:'m'+i,name:'会员'+i,phone:'138'+String(10000000+i),cardNo:String(100001+i),balance:1,points:2,totalSpent:i});
const bill=i=>({id:'b'+i,date:'2026-12-21',bizDate:'2026-12-21',time:'12:00',ts:1766000000000+i*1000,paid:10,total:10,memberId:'',items:[]});
const out={};
// 25000会员超限 -> marker + truncated load + suffix search + incr
let st={store:{name:'烟店'},members:Array.from({length:25000},(_,i)=>member(i)),bills:[],tables:[],dishes:[]};
out.save25k=r.save('pcpos_v1',JSON.stringify(st),0,'fg',true);
let ld=JSON.parse(r.load('pcpos_v1').payload);
out.loadedMembers=ld.members.length;out.bigData=ld._bigData;
out.suffix=r.bigSearch('pcpos_v1','24999',50).rows.map(m=>m.phone);
out.contains=r.bigSearch('pcpos_v1','002499',50).rows.length;
st.members[0].balance=999;
out.incr=r.save('pcpos_v1',JSON.stringify(st),0,'fg',true);
out.m0=r.bigSearch('pcpos_v1','13810000000',5).rows.map(m=>[m.id,m.balance]);
// 缩到100人 -> 全量字段恢复, big表删余
st.members=st.members.slice(0,100);
out.shrink=r.save('pcpos_v1',JSON.stringify(st),0,'fg',true);
ld=JSON.parse(r.load('pcpos_v1').payload);
out.afterShrink={members:ld.members.length,big:r.bigStats('pcpos_v1').members};
// 31000账单 marker -> archiveOld 全归档 -> load 重建为空不回旧
st={store:{name:'烟店'},members:[],bills:Array.from({length:31000},(_,i)=>bill(i)),tables:[],dishes:[]};
out.saveBills=r.save('pcpos_v1',JSON.stringify(st),0,'fg',true).ok;
out.archive=r.archiveOld('pcpos_v1',Date.now()+864e5);
ld=JSON.parse(r.load('pcpos_v1').payload);
out.afterArchive={bills:Array.isArray(ld.bills)?ld.bills.length:typeof ld.bills,big:r.bigStats('pcpos_v1')};
// 类型校验
out.typeBad=r.save('pcpos_v1',JSON.stringify({store:{name:'x'},members:{},bills:'x',tables:[],dishes:[]}),0,'fg',true);
out.typeGood=r.save('pcpos_v1',JSON.stringify({store:{name:'烟店'},members:[],bills:[],tables:[],dishes:[],futureThing:{a:1}}),0,'fg',true).ok;
// KDS未读上限
for(let i=0;i<150;i++)r.kdsAddEvent('urge',{client_order_id:'o'+i,ts:Date.now()-i*1000});
for(let i=0;i<20;i++)r.kdsAddEvent('old',{client_order_id:'old'+i,ts:Date.now()-31*864e5});
out.prune=r.pruneEventTables(true,{unreadCap:100,unreadMaxAgeDays:30});
out.poll=r.kdsPollEvents(1000).events.length;
console.log(JSON.stringify(out,null,1));
r.close();
