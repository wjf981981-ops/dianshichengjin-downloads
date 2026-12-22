'use strict';
/* FG组 db层真运行: T708/T709 10万增量保存, T739尾号搜索, T718未读上限, T757字段类型 */
const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const BASE=path.join(__dirname,'.fgtmp');fs.mkdirSync(BASE,{recursive:true});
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
const stats=a=>{const s=[...a].sort((x,y)=>x-y);const p=q=>s[Math.min(s.length-1,Math.ceil(q*s.length)-1)];
 return{n:s.length,avg:+(s.reduce((x,y)=>x+y,0)/s.length).toFixed(1),p50:+p(.5).toFixed(1),p95:+p(.95).toFixed(1),max:+s[s.length-1].toFixed(1),min:+s[0].toFixed(1),samples:a.map(x=>Math.round(x))}};
const timed=(fn,n)=>{const a=[];let last;for(let i=0;i<n;i++){const t=now();last=fn(i);a.push(now()-t)}return{stats:stats(a),last}};
const mk=()=>fs.mkdtempSync(path.join(BASE,'fg-'));
const bill=i=>({id:'b'+i,seqNo:i,date:'2026-12-21',bizDate:'2026-12-21',time:'12:00',ts:1766000000000+i*1000,tableName:'A'+(i%50),paid:88.5,total:88.5,method:'现金',memberId:'m'+(i%1000),items:[{name:'回锅肉',price:42,qty:2},{name:'米饭',price:3,qty:1}]});
const member=i=>({id:'m'+i,name:'会员'+i,phone:'138'+String(10000000+i),cardNo:String(100001+i),level:'普通',balance:i%500,points:i%10000,totalSpent:i%5000,joinedAt:'2026-01-01'});
const R={at:new Date().toISOString(),items:{}};
(async()=>{
 // T708 10万账单: 全量1次 + 增量(改1单+加1新单模拟结账)10次
 {const dir=mk();const r=createDb({dataDir:dir,Database});
  const st={store:{name:'FG店'},bills:Array.from({length:100000},(_,i)=>bill(i)),members:[],tables:[],dishes:[]};
  let payload=JSON.stringify(st);let t=now();const sv=r.save('pcpos_v1',payload,0,'fg',false);
  const full=now()-t;
  const incr=timed(i=>{st.bills.unshift(bill(200000+i));st.bills[1].paid=90+i;
    return r.save('pcpos_v1',JSON.stringify(st),0,'fg',true)},10);
  const load=timed(()=>r.load('pcpos_v1'),3);
  const loaded=JSON.parse(load.last.payload);
  // 正确性: big表总数/新单可查/改单金额
  const page=r.bigPage('pcpos_v1','bills',{limit:5,offset:0});
  R.items.T708={payloadMB:+(payload.length/1048576).toFixed(2),fullSaveMs:Math.round(full),saveOk:sv.ok,
   incrSave:incr.stats,incrOk:incr.last.ok,bigUpserted:incr.last.big&&incr.last.big.bills,
   load:load.stats,loadedBills:loaded.bills.length,bigData:loaded._bigData||null,
   bigTotal:r.bigStats('pcpos_v1').bills,pageTop:page.rows.map(b=>b.id+':'+b.paid)};
  r.close();}
 // T709+T739 10万会员
 {const dir=mk();const r=createDb({dataDir:dir,Database});
  const st={store:{name:'FG店'},members:Array.from({length:100000},(_,i)=>member(i)),bills:[],tables:[],dishes:[]};
  let payload=JSON.stringify(st);let t=now();const sv=r.save('pcpos_v1',payload,0,'fg',false);
  const full=now()-t;
  const incr=timed(i=>{st.members[0].balance=100+i;st.members[50000].points=777+i;
    return r.save('pcpos_v1',JSON.stringify(st),0,'fg',true)},10);
  const load=timed(()=>r.load('pcpos_v1'),3);
  const loaded=JSON.parse(load.last.payload);
  const prefix=timed(i=>r.bigSearch('pcpos_v1','1381000'+(i%10),50),30);
  const tail=timed(i=>r.bigSearch('pcpos_v1','999'+(i%10)+'7',50),30); // 包含匹配(R8同款)
  const suffix=timed(i=>r.bigSearch('pcpos_v1','0999'+(i%10),50),30); // 尾号后缀
  const tailHit=r.bigSearch('pcpos_v1','99997',50);
  const suffixHit=r.bigSearch('pcpos_v1','09999',50);
  R.items.T709={payloadMB:+(payload.length/1048576).toFixed(2),fullSaveMs:Math.round(full),saveOk:sv.ok,
   incrSave:incr.stats,incrOk:incr.last.ok,bigUpserted:incr.last.big&&incr.last.big.members,
   load:load.stats,loadedMembers:loaded.members.length,bigTotal:r.bigStats('pcpos_v1').members};
  R.items.T739={prefix:prefix.stats,tailLike:tail.stats,suffix:suffix.stats,
   tailRows:tailHit.rows.length,tailSample:tailHit.rows.slice(0,3).map(m=>m.phone),
   suffixRows:suffixHit.rows.length,suffixSample:suffixHit.rows.slice(0,3).map(m=>m.phone)};
  // 重开同一目录: 冷缓存增量保存+尾号(模拟重启后第一次结账/搜索,含phone_rev回填)
  r.close();t=now();const r2=createDb({dataDir:dir,Database});const reopenMs=now()-t;
  const coldIncr=timed(i=>{st.members[1].balance=200+i;return r2.save('pcpos_v1',JSON.stringify(st),0,'fg',true)},5);
  const coldTail=timed(i=>r2.bigSearch('pcpos_v1','999'+(i%10)+'7',50),30);
  R.items.T709.reopenMs=Math.round(reopenMs);R.items.T709.coldIncrSave=coldIncr.stats;
  R.items.T739.coldTailLike=coldTail.stats;
  r2.close();}
 // T718 未读事件上限: 造300条未读(其中50条31天前), prune带上限100
 {const dir=mk();const r=createDb({dataDir:dir,Database});
  for(let i=0;i<250;i++)r.kdsAddEvent('urge',{client_order_id:'o'+i,ts:Date.now()-i*1000});
  for(let i=0;i<50;i++)r.kdsAddEvent('old-unread',{client_order_id:'old'+i,ts:Date.now()-31*864e5});
  const before=r.kdsInfo?r.kdsInfo():null;
  const pr=r.pruneEventTables(true,{unreadCap:100,unreadMaxAgeDays:30});
  const after=r.kdsInfo?r.kdsInfo():null;
  const poll=r.kdsPollEvents(1000);
  R.items.T718={before,prune:pr,after,unreadAfterPoll:poll.events.length,
   oldestKept:poll.events.length?poll.events[0].client_order_id:null,
   hasOldUnread:poll.events.some(e=>e.type==='old-unread')};
  r.close();}
 // T757 字段类型校验
 {const dir=mk();const r=createDb({dataDir:dir,Database});
  const good=r.save('pcpos_v1',JSON.stringify({store:{name:'FG店'},members:[member(1)],bills:[bill(1)],tables:[],dishes:[]}),0,'fg',true);
  const cases={
   membersObj:{store:{name:'x'},members:{},bills:[],tables:[],dishes:[]},
   billsStr:{store:{name:'x'},members:[],bills:'x',tables:[],dishes:[]},
   tablesNum:{store:{name:'x'},members:[],bills:[],tables:123,dishes:[]},
   storeArr:{store:[],members:[],bills:[],tables:[],dishes:[]},
   settingsStr:{store:{name:'x'},members:[],bills:[],tables:[],dishes:[],settings:'x'},
   memberLedgerObj:{store:{name:'x'},members:[],bills:[],tables:[],dishes:[],memberLedger:{}},
   dishesNull:{store:{name:'x'},members:[],bills:[],tables:[],dishes:null},
   unknownField:{store:{name:'x'},members:[],bills:[],tables:[],dishes:[],futureThing:{a:1}},
   nullMembers:{store:{name:'x'},members:null,bills:[],tables:[],dishes:[]},
  };
  const out={};
  for(const k of Object.keys(cases))out[k]=r.save('pcpos_v1',JSON.stringify(cases[k]),0,'fg',true);
  const after=JSON.parse(r.load('pcpos_v1').payload);
  R.items.T757={goodOk:good.ok,cases:Object.fromEntries(Object.entries(out).map(([k,v])=>[k,{ok:v.ok,error:v.error||null}])),
   afterMembers:Array.isArray(after.members)?after.members.length:typeof after.members,
   afterStore:after.store&&after.store.name};
  r.close();}
 const outFile=process.argv[2]||path.join(__dirname,'FG-db-results.json');
 fs.writeFileSync(outFile,JSON.stringify(R,null,1));
 console.log(JSON.stringify(R,null,1));
})().catch(e=>{console.error(e);process.exit(1)});
