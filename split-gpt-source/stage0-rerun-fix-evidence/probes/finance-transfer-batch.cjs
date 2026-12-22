'use strict';
/* 调拨批次探针: 抽真实 index 函数 eval + db.js 临时库跨店调拨 */
const fs=require('fs'),os=require('os'),path=require('path');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const raw=fs.readFileSync(path.join(APP,'index.html'),'utf8');
function extractFn(name){
  const i=raw.indexOf('function '+name+'(');
  if(i<0) return '';
  let d=0,j=raw.indexOf('{',i);
  for(let k=j;k<raw.length;k++){
    if(raw[k]==='{')d++;
    else if(raw[k]==='}'){d--;if(d===0)return raw.slice(i,k+1);}
  }
  return '';
}
let pass=0,fail=0;
function ck(name,cond,detail){console.log((cond?'PASS ':'FAIL ')+name+' :: '+detail);cond?pass++:fail++;}
const r3=n=>Math.round(n*1000)/1000;

function makeEnv(mode){
  const S={inventory:[],stockLedger:[],stockLedgerArchive:[],stockLedgerSeq:0,
    stockRules:{costMode:mode||'先进先出'},warehouses:['后厨仓','吧台仓','待检仓'],
    transfers:[],transferShortages:[],
    supply:{items:[{id:'i1',name:'啤酒',unit:'瓶',shelfDays:30}],
      warehouses:[{id:'whc',name:'中央仓'},{id:'whs',name:'门店仓'}],
      batches:[],transfers:[],seq:{tr:1}}};
  let uidN=0;
  const env={S,console,
    uid:p=>p+'_'+(++uidN),localToday:()=>'2026-12-22',nowT:()=>'01:30:00',
    decRound:(n,d)=>Math.round(n*Math.pow(10,d))/Math.pow(10,d),
    ledgerArchiveOverflow:()=>{},loginPersonName:()=>'探针',log:()=>{},
    daysAgo:()=>'2026-12-01'};
  const names=['stockLedgerAdd','invByName','invById','r2','r3','r6','ensureBatchIds',
    'invSync','invReconcile','invAdd','invAvailQty','invWhQty','invWhDist','invMoveWh',
    'invConsume','invConsumeWh','invRestoreMove','invUndoMoveWh','restoreAllocPlan',
    'transferShortageApply','spEnsure','spItem','spWh','spStock','spDatePlus',
    'spAddBatch','spConsume','spAddAllocBatches'];
  // spEnsure/spDateAdd stubs if extraction pulls real ones needing more
  let code='var S=env.S,uid=env.uid,localToday=env.localToday,nowT=env.nowT,'
    +'decRound=env.decRound,ledgerArchiveOverflow=env.ledgerArchiveOverflow,'
    +'loginPersonName=env.loginPersonName,log=env.log,daysAgo=env.daysAgo;\n'
    +'function spEnsure(){if(!S.supply)S.supply={items:[],warehouses:[],batches:[]};return S.supply}\n'
    +'function spDateAdd(d){return "2027-01-21"}\n';
  names.forEach(n=>{if(n==='spEnsure')return;const f=extractFn(n);if(f)code+=f+'\n';});
  code+='return {S,invMoveWh,invConsumeWh,invWhQty,invAvailQty,transferShortageApply,'
    +'spConsume:(typeof spConsume==="function"?spConsume:null),'
    +'spAddBatch:(typeof spAddBatch==="function"?spAddBatch:null),'
    +'spAddAllocBatches:(typeof spAddAllocBatches==="function"?spAddAllocBatches:null),'
    +'invUndoMoveWh:(typeof invUndoMoveWh==="function"?invUndoMoveWh:null),'
    +'invSync,stockLedgerAdd};';
  return new Function('env',code)(env);
}
function item(batches,extra){
  return Object.assign({id:'inv1',name:'五花肉',unit:'斤',qty:0,cost:0,
    warehouse:'后厨仓',expire:'',batches},extra||{});
}
const bsum=(i,wh)=>r3(i.batches.filter(b=>!wh||(b.wh||'后厨仓')===wh)
  .reduce((n,b)=>n+b.qty,0));

/* 1 本店移仓 FIFO: alloc记录 + 批次价/效期/原ID/待检保留 */
{const e=makeEnv('先进先出');
 const i=item([{id:'btA',qty:5,price:10,expire:'2026-12-25',inAt:'2026-12-20',wh:'后厨仓'},
   {id:'btB',qty:5,price:20,expire:'2027-01-10',inAt:'2026-12-21',wh:'后厨仓'},
   {id:'btQ',qty:2,price:99,expire:'2026-12-23',inAt:'2026-12-19',wh:'后厨仓',quarantine:true}]);
 e.invSync(i);e.S.inventory=[i];
 const alloc=[];let amt;
 try{amt=e.invMoveWh(i,'后厨仓','吧台仓',7,{alloc});}catch(err){amt='ERR '+err.message;}
 const moved=i.batches.filter(b=>b.wh==='吧台仓');
 ck('1 移仓alloc合计=7且分批5+2',alloc.length===2&&r3(alloc.reduce((n,a)=>n+a.qty,0))===7
   &&alloc[0].batchId==='btA'&&alloc[1].batchId==='btB',JSON.stringify(alloc));
 ck('1 移入批次保留价/效期/原ID',moved.length===2&&moved[0].price===10
   &&moved[0].expire==='2026-12-25'&&moved[0].origBatchId==='btA'
   &&moved[1].price===20&&moved[1].origBatchId==='btB',JSON.stringify(moved));
 ck('1 移仓金额=5*10+2*20=90',amt===90,'amt='+amt);
 // 待检批次移仓不洗白(单独原料,待检批在前)
 const e2=makeEnv('先进先出');
 const iq=item([{id:'btQ',qty:2,price:99,expire:'2026-12-23',inAt:'2026-12-19',wh:'后厨仓',quarantine:true},
   {id:'btA',qty:5,price:10,expire:'2026-12-25',inAt:'2026-12-20',wh:'后厨仓'}]);
 e2.invSync(iq);e2.S.inventory=[iq];
 const alloc2=[];e2.invMoveWh(iq,'后厨仓','待检仓',2,{alloc:alloc2});
 const q=iq.batches.filter(b=>b.wh==='待检仓'&&b.price===99)[0];
 ck('1 待检批次移仓仍待检不可售',!!q&&q.quarantine===true&&alloc2[0]&&alloc2[0].quarantine===true
   &&e2.invAvailQty(iq)===5,
   JSON.stringify({q,alloc2,avail:e2.invAvailQty(iq)}));
}
/* 2 移仓撤销按alloc精确退回: 吧台原有批次不动 */
{const e=makeEnv('先进先出');
 const i=item([{id:'btA',qty:5,price:10,expire:'2026-12-25',inAt:'2026-12-20',wh:'后厨仓'},
   {id:'btC',qty:4,price:30,expire:'2027-02-01',inAt:'2026-12-18',wh:'吧台仓'}]);
 e.invSync(i);e.S.inventory=[i];
 const alloc=[];e.invMoveWh(i,'后厨仓','吧台仓',3,{alloc});
 let r=null;try{r=e.invUndoMoveWh&&e.invUndoMoveWh(i,alloc,'吧台仓','后厨仓');}catch(err){r='ERR '+err.message;}
 ck('2 撤销移仓按alloc退回原仓原价',r===30&&bsum(i,'后厨仓')===5&&bsum(i,'吧台仓')===4
   &&i.batches.some(b=>b.wh==='吧台仓'&&b.price===30&&b.qty===4),
   JSON.stringify({r,batches:i.batches}));
 // 移入批次已被卖掉一部分: 撤销应拒绝且不拿其他批次顶替、不改库存
 const alloc2=[];e.invMoveWh(i,'后厨仓','吧台仓',3,{alloc:alloc2});
 const mb=i.batches.filter(b=>b.wh==='吧台仓'&&b.origBatchId==='btA')[0];
 if(mb)mb.qty=1; e.invSync(i);
 const before=JSON.stringify(i.batches);
 let r2=null;try{r2=e.invUndoMoveWh&&e.invUndoMoveWh(i,alloc2,'吧台仓','后厨仓');}catch(err){r2='ERR';}
 ck('2 移入批次不足撤销拒绝不顶替',r2===null&&JSON.stringify(i.batches)===before,
   'r2='+r2);
}
/* 3 跨店调出 invConsumeWh alloc + 短收退回按原批次 */
{const e=makeEnv('先进先出');
 const i=item([{id:'btA',qty:5,price:10,expire:'2026-12-25',inAt:'2026-12-20',wh:'后厨仓'},
   {id:'btB',qty:5,price:20,expire:'2027-01-10',inAt:'2026-12-21',wh:'后厨仓'}]);
 e.invSync(i);e.S.inventory=[i];
 const alloc=[];const amt=e.invConsumeWh(i,'后厨仓',7,{alloc});
 ck('3 跨店调出alloc分批+金额90',alloc.length===2&&amt===90
   &&alloc[0].batchId==='btA'&&alloc[1].price===20,JSON.stringify({amt,alloc}));
 const tr={id:'tr1',no:'DB1',invId:'inv1',name:'五花肉',qty:7,unit:'斤',
   from:'后厨仓',to:'二店',amt:90,receivedQty:5,batchAlloc:alloc};
 e.S.transfers=[tr];
 e.transferShortageApply(tr,'退回本店');
 const back=i.batches.filter(b=>b.wh==='后厨仓');
 ck('3 短收2退回原批次价/效期(10元批)',bsum(i,'后厨仓')===5
   &&back.some(b=>b.qty===2&&b.price===10&&b.expire==='2026-12-25'),
   JSON.stringify(back));
 const q1=i.qty;e.transferShortageApply(tr,'退回本店');
 ck('3 短收重复处理不重复入账',i.qty===q1,'qty='+i.qty+' was '+q1);
}
/* 4 加权平均跨店调出: alloc按均价, 撤销恢复总值 */
{const e=makeEnv('加权平均');
 const i=item([{id:'btA',qty:5,price:10,expire:'2026-12-25',inAt:'2026-12-20',wh:'后厨仓'},
   {id:'btB',qty:5,price:20,expire:'2027-01-10',inAt:'2026-12-21',wh:'后厨仓'}]);
 e.invSync(i);e.S.inventory=[i];
 const alloc=[];const amt=e.invConsumeWh(i,'后厨仓',4,{alloc});
 ck('4 加权调出amt=4*15=60 alloc均价15',amt===60&&alloc.length>0
   &&alloc.every(a=>Math.abs(a.price-15)<0.001)
   &&r3(alloc.reduce((n,a)=>n+a.qty,0))===4,JSON.stringify({amt,alloc}));
}
/* 5 供应链调拨: spConsume alloc + 签收入库保留效期/价/供应商批号, 撤销退回 */
{const e=makeEnv('先进先出');
 e.S.supply.batches=[
  {id:'sbA',itemId:'i1',whId:'whc',qty:5,prodDate:'2026-12-20',expDate:'2026-12-27',inDate:'2026-12-20',supBatch:'SUP-A',unitPrice:3,supplierId:'sup1',source:'采购'},
  {id:'sbB',itemId:'i1',whId:'whc',qty:5,prodDate:'2026-12-21',expDate:'2027-01-20',inDate:'2026-12-21',supBatch:'SUP-B',unitPrice:4,supplierId:'sup2',source:'采购'}];
 const alloc=[];let got=0;
 try{got=e.spConsume('i1','whc',7,alloc);}catch(err){got='ERR '+err.message;}
 ck('5 供应链调出alloc分批5+2',got===7&&alloc.length===2
   &&alloc[0].batchId==='sbA'&&alloc[1].batchId==='sbB',JSON.stringify({got,alloc}));
 let added=null;
 try{added=e.spAddAllocBatches&&e.spAddAllocBatches('i1','whs',alloc,'调拨 DB9');}catch(err){added='ERR';}
 const dst=e.S.supply.batches.filter(b=>b.whId==='whs');
 ck('5 签收入库保留效期/价/供应商批号',added===7&&dst.length===2
   &&dst[0].expDate==='2026-12-27'&&dst[0].unitPrice===3&&dst[0].supBatch==='SUP-A'
   &&dst[0].origBatchId==='sbA'&&dst[1].unitPrice===4,JSON.stringify(dst));
}
/* 6 静态: 调拨单/流水/stk2单据存batchAlloc, 撤销走alloc */
{const checks=[
  ['transfer-save存batchAlloc',/batchAlloc:trAlloc/.test(raw)],
  ['transfer-undo走invUndoMoveWh',/invUndoMoveWh\(tri2,tru\.batchAlloc/.test(raw)],
  ['跨店撤销走alloc恢复',/invRestoreMove\(tri2,\{batchAlloc:tru\.batchAlloc\}/.test(raw)],
  ['stk2移库单存batchAlloc',/x\.batchAlloc=/.test(raw)],
  ['供应链调出存alloc',/x\.batchAlloc=/.test(raw)&&/spAddAllocBatches\(x\.itemId,tr\.toWh,x\.batchAlloc/.test(raw)],
  ['流水带batchAlloc',/batchAlloc:\(extra&&extra\.batchAlloc\)/.test(raw)]];
 checks.forEach(([n,c])=>ck('6 '+n,c,'grep'));
}
/* 7 db.js 跨店调拨批次 */
(async()=>{
  const {DatabaseSync,backup:sqliteBackup}=require('node:sqlite');
  class Database{
    constructor(f){this.db=new DatabaseSync(f);}
    pragma(sql,opt){if(/=/.test(sql)){try{this.db.exec('PRAGMA '+sql);}catch(e){}return[];}
      const rows=this.db.prepare('PRAGMA '+sql).all();
      if(opt&&opt.simple)return rows.length?Object.values(rows[0])[0]:undefined;return rows;}
    exec(s){this.db.exec(s);}
    prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),
      all:(...a)=>st.all(...a),run:(...a)=>{const r=st.run(...a);
      return{changes:Number(r.changes),lastInsertRowid:Number(r.lastInsertRowid)};}};}
    transaction(fn){const run=m=>(...a)=>{this.db.exec(m==='immediate'?'BEGIN IMMEDIATE':'BEGIN');
      try{const r=fn(...a);this.db.exec('COMMIT');return r;}
      catch(e){try{this.db.exec('ROLLBACK');}catch(_){}throw e;}};
      const f=run('deferred');f.immediate=run('immediate');return f;}
    backup(d){return sqliteBackup(this.db,d);} close(){this.db.close();}
  }
  delete require.cache[path.join(APP,'db.js')];
  const {createDb}=require(path.join(APP,'db.js'));
  const dir=fs.mkdtempSync(path.join(__dirname,'tmpdb-'));
  const db=createDb({dataDir:dir,Database});
  const seed=(k,st)=>db.save(k,JSON.stringify(st),0,'probe',true);
  const invA={id:'inv1',name:'五花肉',unit:'斤',qty:12,cost:15,warehouse:'后厨仓',expire:'2026-12-25',
    batches:[{id:'btA',qty:5,price:10,expire:'2026-12-25',inAt:'2026-12-20',wh:'后厨仓'},
      {id:'btB',qty:5,price:20,expire:'2027-01-10',inAt:'2026-12-21',wh:'后厨仓'},
      {id:'btQ',qty:2,price:99,expire:'2026-12-23',inAt:'2026-12-19',wh:'待检仓',quarantine:true}]};
  seed('pcpos_v1',{inventory:[invA],stockRules:{costMode:'先进先出'}});
  seed('pcpos_test_v1',{inventory:[{id:'inv1',name:'五花肉',unit:'斤',qty:1,cost:30,
    warehouse:'后厨仓',expire:'2027-02-01',
    batches:[{id:'btC',qty:1,price:30,expire:'2027-02-01',inAt:'2026-12-18',wh:'后厨仓'}]}],
    stockRules:{costMode:'先进先出'}});
  const r=db.mmCrossInventoryTransfer({transferId:'tb1',fromKey:'pcpos_v1',
    toKey:'pcpos_test_v1',itemId:'inv1',qty:7,unit:'斤'});
  const from=JSON.parse(db.load('pcpos_v1').payload).inventory[0];
  const to=JSON.parse(db.load('pcpos_test_v1').payload).inventory[0];
  ck('7 跨店调拨返回alloc分批',r.ok&&Array.isArray(r.batchAlloc)&&r.batchAlloc.length===2
    &&r.batchAlloc[0].batchId==='btA',JSON.stringify(r));
  ck('7 调出店批次真扣(剩btB3+待检2)',from.qty===5
    &&from.batches.reduce((n,b)=>n+b.qty,0)===5
    &&from.batches.some(b=>b.id==='btQ'&&b.qty===2),JSON.stringify(from));
  ck('7 调入店批次保留价/效期/原ID',to.qty===8
    &&to.batches.some(b=>b.origBatchId==='btA'&&b.qty===5&&b.price===10&&b.expire==='2026-12-25')
    &&to.batches.some(b=>b.origBatchId==='btB'&&b.qty===2&&b.price===20),
    JSON.stringify(to.batches));
  const r2=db.mmCrossInventoryTransfer({transferId:'tb1',fromKey:'pcpos_v1',
    toKey:'pcpos_test_v1',itemId:'inv1',qty:7,unit:'斤'});
  const to2=JSON.parse(db.load('pcpos_test_v1').payload).inventory[0];
  ck('7 幂等重复不重复入账',r2.duplicate===true&&to2.qty===8,JSON.stringify(r2));
  const r3=db.mmCrossInventoryTransfer({transferId:'tb2',fromKey:'pcpos_v1',
    toKey:'pcpos_test_v1',itemId:'inv1',qty:4,unit:'斤'});
  ck('7 待检批次不算可调量(只剩3可调,调4拒绝)',!r3.ok,JSON.stringify(r3));
  console.log('TOTAL '+(pass)+'/'+(pass+fail));
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);console.log('TOTAL '+pass+'/'+(pass+fail)+' CRASH');process.exit(2);});
