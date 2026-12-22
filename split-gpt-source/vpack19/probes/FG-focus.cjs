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
const now=()=>Number(process.hrtime.bigint())/1e6;
const bill=i=>({id:'b'+i,seqNo:i,date:'2026-12-21',bizDate:'2026-12-21',time:'12:00',ts:1766000000000+i*1000,tableName:'A'+(i%50),paid:88.5,total:88.5,method:'现金',memberId:'m'+(i%1000),items:[{name:'回锅肉',price:42,qty:2},{name:'米饭',price:3,qty:1}]});
const member=i=>({id:'m'+i,name:'会员'+i,phone:'138'+String(10000000+i),cardNo:String(100001+i),level:'普通',balance:i%500,points:i%10000,totalSpent:i%5000,joinedAt:'2026-01-01'});
const kind=process.argv[2]||'bills';
const dir=fs.mkdtempSync(path.join(__dirname,'.fgtmp','focus-'));
const r=createDb({dataDir:dir,Database});
const st=kind==='bills'
 ?{store:{name:'FG店'},bills:Array.from({length:100000},(_,i)=>bill(i)),members:Array.from({length:1000},(_,i)=>member(i)),tables:[],dishes:[]}
 :{store:{name:'FG店'},members:Array.from({length:100000},(_,i)=>member(i)),bills:[],tables:[],dishes:[]};
let t=now();console.log('stringify payload',Math.round(now()-t));
let payload=JSON.stringify(st);t=now();JSON.parse(payload);console.log('parse payload ms',Math.round(now()-t));
t=now();const sv=r.save('pcpos_v1',payload,0,'fg',true);console.log('full save ms',Math.round(now()-t),sv.ok,sv.big);
for(let i=0;i<8;i++){
 if(kind==='bills'){st.bills.unshift(bill(300000+i));st.bills[1].paid=90+i}
 else{st.members[0].balance=100+i;st.members[50000].points=777+i}
 t=now();payload=JSON.stringify(st);const strMs=now()-t;
 t=now();const res=r.save('pcpos_v1',payload,0,'fg',true);
 console.log('incr',i,'stringify',Math.round(strMs),'save',Math.round(now()-t),'ok',res.ok,'big',JSON.stringify(res.big));
}
t=now();const ld=r.load('pcpos_v1');console.log('load ms',Math.round(now()-t),'payloadMB',(ld.payload.length/1048576).toFixed(2));
r.close();
