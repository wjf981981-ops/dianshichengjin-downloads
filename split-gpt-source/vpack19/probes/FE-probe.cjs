'use strict';
/* FE修复复测: 真HTTP副机19541 + 虚拟TCP打印机19542 + CDP19543 + 打印助手19544 */
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),net=require('net'),vm=require('vm');
const {spawn}=require('child_process');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const RT=path.join(os.homedir(),'workspace/proactivity/full-test-table-20261221/retest');
const {DatabaseSync}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f)}
 pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}
  const r=this.db.prepare('PRAGMA '+s).all();
  if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]]}return r}
 exec(s){return this.db.exec(s)}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:r.lastInsertRowid}}}}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
  try{const r=fn(...a);self.db.exec('COMMIT');return r}
  catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};
  run.immediate=run;run.deferred=run;run.exclusive=run;return run}
 close(){try{this.db.close()}catch(e){}}}
const out={};const ev=(k,v)=>{out[k]=v;console.log(k,JSON.stringify(v))};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fe-'));
 const {createDb}=require(path.join(APP,'db.js'));
 const db=createDb({dataDir:tmp,Database});
 const seed={store:{name:'FE店'},settings:{a:1},payCfg:{rate:0.0038},
  members:[{id:'m1',name:'张三',phone:'13800000001',balance:1000,points:500,
    coupons:[{id:'cp1',used:false}],cards:[{id:'c1',usesLeft:1}]}],
  memberLedger:[],dishes:[{id:'d1',name:'回锅肉',price:38,stock:100,barcode:'6901234567892'}],
  inventory:[{id:'i1',name:'鱼料',qty:50}],coupons:[{id:'cpTpl',stock:10}],
  bills:[{id:'b0',date:'2026-12-21',total:10}],tables:[],memberRules:{crossStore:true}};
 db.save('pcpos_v1',JSON.stringify(seed),0,'host',false);
 db.save('pcpos_test_v1',JSON.stringify({store:{name:'测试店'},
  members:[{id:'tm1',name:'李四',phone:'13800000002',balance:5,points:0,coupons:[],cards:[]}],
  inventory:[{id:'i1',name:'鱼料',qty:5}],memberRules:{crossStore:true}}),0,'host',false);
 const main=fs.readFileSync(path.join(APP,'main.js'),'utf8');
 const seg=main.slice(main.indexOf('function mmReadBody'),
   main.indexOf("ipcMain.handle('dscj-mm-notify'"));
 const sandbox={console,Buffer,setInterval,clearInterval,Date,JSON,Promise,
  kdsDb:()=>db,mmRole:()=>'host',KDS_HTTP_PORT:19541,kdsStoreName:'FE店',kdsPosId:'pos1',
  kdsEnsureIdentity:()=>{},lanCorsOrigin:()=>'',
  dbKeyOk:k=>{const x=String(k==null||k===''?'pcpos_v1':k);
    return{pcpos_v1:1,pcpos_test_v1:1}[x]?x:null},
  kdsHttpSend:(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});
    res.end(JSON.stringify(obj))},
  BrowserWindow:{getAllWindows:()=>[]},ipcMain:{handle:()=>{}}};
 vm.createContext(sandbox);
 vm.runInContext(seg+';this.__h=mmHttpHandler',sandbox);
 const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://x');
   sandbox.__h(req,res,u.pathname).catch(e=>{try{res.writeHead(500);res.end(String(e))}catch(_){}})});
 await new Promise(r=>server.listen(19541,'127.0.0.1',r));
 const req=async(p,body,token)=>{const r=await fetch('http://127.0.0.1:19541'+p,{method:'POST',
   headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   body:JSON.stringify(body||{})});let j=null;try{j=await r.json()}catch(e){}
   return{status:r.status,j}};
 const code=db.mmEnsureConfig().pairCode;
 const wrong=code==='000000'?'111111':'000000';const tries=[];
 for(let i=0;i<5;i++){const r=await req('/mm/pair',{code:wrong,deviceId:'atk'});
   tries.push(r.status+'/'+r.j.error)}
 const legit=await req('/mm/pair',{code,deviceId:'legit',name:'合法副机',storeKey:'pcpos_v1'});
 ev('T424',{tries,legitSameNAT:legit.status,role:legit.j.role,storeKey:legit.j.storeKey});
 const pairA=legit, tokA=pairA.j.token;
 const pairB=await req('/mm/pair',{code,deviceId:'boss1',name:'老板副机',storeKey:'pcpos_v1',role:'boss'});
 const tokB=pairB.j.token;
 /* T443 */
 const crossWrite=await req('/mm/push',{key:'pcpos_test_v1',batchId:'fe1',
   fields:{members:{baseHash:null,value:[{id:'tm1',balance:999}]}}},tokA);
 const crossHash=await req('/mm/hashes',{key:'pcpos_test_v1'},tokA);
 ev('T443',{crossWrite:crossWrite.status+'/'+crossWrite.j.error,crossHash:crossHash.status});
 /* T446 */
 let h=(await req('/mm/hashes',{key:'pcpos_v1'},tokA)).j.hashes;
 const sens=await req('/mm/push',{key:'pcpos_v1',batchId:'fe2',fields:{
   payCfg:{baseHash:h.payCfg,value:{rate:0}},
   settings:{baseHash:h.settings,value:{hacked:1}},
   members:{baseHash:h.members,value:[{id:'m1',name:'张三',phone:'13800000001',balance:88888,points:500,coupons:[{id:'cp1',used:false}],cards:[{id:'c1',usesLeft:1}]}]}}},tokA);
 const bossPay=await req('/mm/push',{key:'pcpos_v1',batchId:'fe3',fields:{
   payCfg:{baseHash:h.payCfg,value:{rate:0.0038}}}},tokB);
 h=(await req('/mm/hashes',{key:'pcpos_v1'},tokA)).j.hashes;
 const deduct=await req('/mm/push',{key:'pcpos_v1',batchId:'fe4',fields:{
   members:{baseHash:h.members,value:[{id:'m1',name:'张三',phone:'13800000001',balance:900,points:500,coupons:[{id:'cp1',used:false}],cards:[{id:'c1',usesLeft:1}]}]}}},tokA);
 h=(await req('/mm/hashes',{key:'pcpos_v1'},tokA)).j.hashes;
 const recharge=await req('/mm/push',{key:'pcpos_v1',batchId:'fe5',fields:{
   members:{baseHash:h.members,value:[{id:'m1',name:'张三',phone:'13800000001',balance:1000,points:500,coupons:[{id:'cp1',used:false}],cards:[{id:'c1',usesLeft:1}]}]},
   memberLedger:{baseHash:h.memberLedger||null,value:[{id:'led1',memberId:'m1',type:'储值',amount:100}]}}},tokA);
 ev('T446',{staffApplied:sens.j.applied,staffRejected:sens.j.rejected,memberGuardErr:sens.j.memberGuardErr,
   bossApplied:bossPay.j.applied,deductApplied:deduct.j.applied,rechargeApplied:recharge.j.applied});
 /* T447 */
 h=(await req('/mm/hashes',{key:'pcpos_v1'},tokA)).j.hashes;
 const fut=await req('/mm/push',{key:'pcpos_v1',batchId:'fe6',fields:{
   bills:{baseHash:h.bills,value:[{id:'b0',date:'2026-12-21',total:10},
     {id:'bfuture',date:'2036-12-21',total:999},{id:'b1',date:'2026-12-21',total:20}]}}},tokA);
 const billsNow=(await req('/mm/fields',{key:'pcpos_v1',fields:['bills']},tokA)).j.fields.bills;
 ev('T447',{applied:fut.j.applied,rejectedBills:fut.j.rejectedBills,billIds:billsNow.map(b=>b.id)});
 /* T444 */
 const q=await req('/mm/cross-member/query',{query:'13800000002'},tokA);
 const redeem=await req('/mm/cross-member/redeem',{redeemId:'r1',phone:'13800000002',amount:3},tokA);
 const redeemDup=await req('/mm/cross-member/redeem',{redeemId:'r1',phone:'13800000002',amount:3},tokA);
 const redeemOver=await req('/mm/cross-member/redeem',{redeemId:'r2',phone:'13800000001',amount:99999},tokA);
 const couponRedeem=await req('/mm/cross-member/redeem',{redeemId:'r3',phone:'13800000001',couponId:'cp1'},tokA);
 const couponAgain=await req('/mm/cross-member/redeem',{redeemId:'r4',phone:'13800000001',couponId:'cp1'},tokA);
 ev('T444',{query:q.j.members,redeem:redeem.j,duplicate:redeemDup.j.duplicate,
   over:redeemOver.j.error,coupon:couponRedeem.j,couponAgain:couponAgain.j.error});
 /* T445 */
 const sum1=await req('/mm/cross-inventory/summary',{},tokA);
 const tr=await req('/mm/cross-inventory/transfer',{transferId:'t1',fromKey:'pcpos_v1',toKey:'pcpos_test_v1',itemId:'i1',qty:10},tokA);
 const trDup=await req('/mm/cross-inventory/transfer',{transferId:'t1',fromKey:'pcpos_v1',toKey:'pcpos_test_v1',itemId:'i1',qty:10},tokA);
 const trOver=await req('/mm/cross-inventory/transfer',{transferId:'t2',fromKey:'pcpos_v1',toKey:'pcpos_test_v1',itemId:'i1',qty:999},tokA);
 const sum2=await req('/mm/cross-inventory/summary',{},tokA);
 ev('T445',{before:sum1.j.totals,transfer:tr.j,duplicate:trDup.j.duplicate,over:trOver.j.error,after:sum2.j});
 server.close();
 /* merge T433/T435/T436/T437 */
 const idx=fs.readFileSync(path.join(APP,'index.html'),'utf8');
 const mseg=idx.slice(idx.indexOf('var MM_DELTA'),idx.indexOf('MM.merge3=mmMerge3'));
 const hseg=idx.slice(idx.indexOf('function mmHandleConflicts'),idx.indexOf('function mmApplyRemote'));
 const fseg=idx.slice(idx.indexOf('function flagDupCouponBills'),idx.indexOf('function markCardOverUseBill'));
 const msb={console,Date,JSON};vm.createContext(msb);
 vm.runInContext('function mmEq(a,b){return JSON.stringify(a)===JSON.stringify(b)}'+
  'function mmClone(v){return v===undefined?undefined:JSON.parse(JSON.stringify(v))}'+
  'var S={members:[{id:"m1",balance:0,points:0}],coupons:[{id:"cpTpl",stock:0}],pointsGifts:[],memberLedger:[],mmAnomalies:[],bills:[]};'+
  'function log(a,b){(S._logs=S._logs||[]).push(a+":"+b)}'+
  'function markCardOverUseBill(id){S._cardMark=id}'+mseg+hseg+fseg+
  ';this.merge=mmMerge3;this.handle=mmHandleConflicts;this.flag=flagDupCouponBills;this.S=S',msb);
 const merge=(b,s,l,p)=>{const conf=[];const v=msb.merge(JSON.parse(JSON.stringify(b)),
   JSON.parse(JSON.stringify(s)),JSON.parse(JSON.stringify(l)),p,conf);return{v,conf}};
 const r433=merge([{id:'d1',price:38,stock:100}],[{id:'d1',price:40,stock:97}],
   [{id:'d1',price:36,stock:98}],'dishes');msb.handle(r433.conf);
 ev('T433',{merged:r433.v,conf:r433.conf,auditLogs:msb.S._logs});
 const r435=merge([{id:'m1',balance:1000,points:500}],[{id:'m1',balance:400,points:300}],
   [{id:'m1',balance:400,points:300}],'members');msb.handle(r435.conf);
 ev('T435',{merged:r435.v,conf:r435.conf,member:msb.S.members[0],ledger:msb.S.memberLedger});
 const r436a=merge([{id:'m1',coupons:[{id:'cp1',used:false}]}],
   [{id:'m1',coupons:[{id:'cp1',used:true}]}],[{id:'m1',coupons:[{id:'cp1',used:true}]}],'members');
 const r436b=merge([{id:'cpTpl',stock:10}],[{id:'cpTpl',stock:4}],[{id:'cpTpl',stock:3}],'coupons');
 msb.handle(r436a.conf.concat(r436b.conf));
 const dupBills=[{id:'b1',date:'2026-12-21',time:'10:00',coupon:15,memberCouponIds:[{id:'cp1'}]},
   {id:'b2',date:'2026-12-21',time:'10:01',coupon:15,memberCouponIds:[{id:'cp1'}]}];
 msb.flag(dupBills);
 ev('T436',{couponConf:r436a.conf,stockMerged:r436b.v,stockConf:r436b.conf,
   couponOversoldDebt:msb.S.coupons[0].oversoldDebt,dupBills});
 const r437=merge([{id:'m1',cards:[{id:'c1',usesLeft:1,dailyUsed:{date:'2026-12-21',n:0}}]}],
   [{id:'m1',cards:[{id:'c1',usesLeft:0,dailyUsed:{date:'2026-12-21',n:1}}]}],
   [{id:'m1',cards:[{id:'c1',usesLeft:0,dailyUsed:{date:'2026-12-21',n:1}}]}],'members');
 msb.handle(r437.conf);
 ev('T437',{merged:r437.v,conf:r437.conf,compensationDue:msb.S.members[0].cardCompensationDue,
   ledgerTypes:msb.S.memberLedger.map(x=>x.type),anomalies:msb.S.mmAnomalies.map(a=>a.detail)});
 /* devices */
 const dev=require(path.join(APP,'devices.js'));
 let statusByte=0x60;
 const tcp=net.createServer(s=>{s.on('data',()=>s.write(Buffer.from([statusByte])))});
 await new Promise(r=>tcp.listen(19542,'127.0.0.1',r));
 const ps1=await dev.printerStatus('127.0.0.1',19542);statusByte=0x40;
 const ps2=await dev.printerStatus('127.0.0.1',19542);statusByte=0x12;
 const ps3=await dev.printerStatus('127.0.0.1',19542);tcp.close();
 ev('devices',{w1:dev.parseWeight('ST,GS,+ 1.250kg'),bad1:dev.parseWeight('1.2.3kg'),
   bad2:dev.parseWeight('W:1.25'),neg:dev.parseWeight('-1.5kg'),over:dev.parseWeight('999kg'),
   scan256:!!dev.parseScan('1'.repeat(256)),scan257:dev.parseScan('1'.repeat(257)),
   paper:ps1,jam:ps2,normal:ps3});
 fs.writeFileSync(path.join(RT,'FE-probe-result.json'),JSON.stringify(out,null,1));
 console.log('PART-A-DONE');
})().catch(e=>{console.error(e);process.exit(1)});
