'use strict';
/* R2主探针: 无头Chromium CDP(19411)真加载index.html真点/真调 + 本地HTTPS mock支付通道(19412)
   覆盖 G05/G06/G07/G08/G09 共33项( T146/T159db层见R2-db.cjs ) */
const fs=require('fs'),path=require('path'),os=require('os'),https=require('https'),crypto=require('crypto');
const {spawn,execSync}=require('child_process');
const HOME=os.homedir();
const SECRET='r2testsecret',MCH='MCH-R2';
let mockMode='paidOk';const mockReqs=[];let refundCalls=0;const refundKeys=[];
function signOf(p){const keys=Object.keys(p).filter(k=>k!=='sign'&&p[k]!==''&&p[k]!=null).sort();
 return crypto.createHash('md5').update(keys.map(k=>k+'='+p[k]).join('&')+'&key='+SECRET).digest('hex').toUpperCase()}
const certDir=fs.mkdtempSync(path.join(os.tmpdir(),'R2-cert-'));
execSync('openssl req -x509 -newkey rsa:2048 -keyout '+certDir+'/k.pem -out '+certDir+'/c.pem -days 1 -nodes -subj /CN=127.0.0.1',{stdio:'ignore'});
const mock=https.createServer({key:fs.readFileSync(certDir+'/k.pem'),cert:fs.readFileSync(certDir+'/c.pem')},(req,res)=>{
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST,GET,OPTIONS'});res.end();return}
 let body='';req.on('data',c=>body+=c);req.on('end',()=>{
  let b={};try{b=JSON.parse(body||'{}')}catch(e){}
  mockReqs.push({path:req.url,body:b,signOk:b.sign===signOf(b)});
  const out=b.outTradeNo||'';
  let d={};
  if(req.url==='/create'){
   if(mockMode==='createBizFail')d={ok:false,message:'通道业务失败-商户未开通'};
   else d={status:'pending',tradeNo:'TR-'+out,codeUrl:'https://pay.example/qr/'+out,mchId:MCH,currency:'CNY',amountFen:b.amountFen,outTradeNo:out};
  }else if(req.url==='/query'){
   const base={tradeNo:'TR-'+out,mchId:MCH,currency:'CNY',amountFen:8000,outTradeNo:out};
   if(mockMode==='failed'||mockMode==='createBizFail')d=Object.assign({},base,{status:'failed',message:'余额不足'});
   else if(mockMode==='wrongSign')d=Object.assign({},base,{status:'paid',sign:'DEADBEEFDEADBEEFDEADBEEFDEADBEEF'});
   else if(mockMode==='noSign')d=Object.assign({},base,{status:'paid'});
   else if(mockMode==='wrongMch')d=Object.assign({},base,{status:'paid',mchId:'OTHER-MCH'});
   else if(mockMode==='amtMismatch')d=Object.assign({},base,{status:'paid',amountFen:7999});
   else if(mockMode==='amtMissing'){d=Object.assign({},base,{status:'paid'});delete d.amountFen}
   else if(mockMode==='wrongCurrency')d=Object.assign({},base,{status:'paid',currency:'USD'});
   else d=Object.assign({},base,{status:'paid'});
  }else if(req.url==='/refund'){
   refundCalls++;refundKeys.push(b.outRefundNo||'');
   if(mockMode==='refundBizFail')d={ok:false,message:'退款业务失败-原单不存在'};
   else d={status:'refunded',tradeNo:b.tradeNo||'',mchId:MCH,currency:'CNY',amountFen:b.amountFen,outTradeNo:b.outTradeNo,outRefundNo:b.outRefundNo};
  }else if(req.url==='/close'){
   d={status:'closed',mchId:MCH,currency:'CNY',outTradeNo:out};
  }else d={ok:false,message:'unknown path'};
  if(mockMode!=='noSign'&&!d.sign&&d.ok!==false)d.sign=signOf(d);
  res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'});
  res.end(JSON.stringify(d));
 });
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const profile='/tmp/R2-profile-'+Date.now();
let chrome=null,ws=null,send=null,ev=null;const pageErrors=[];
async function launch(){
 const exe=path.join(HOME,'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
 chrome=spawn(exe,['--no-sandbox','--disable-gpu','--ignore-certificate-errors','--remote-debugging-port=19411',
  '--user-data-dir='+profile,'--window-size=1400,1000','about:blank'],{stdio:'ignore'});
 let targets=null;
 for(let i=0;i<60;i++){try{targets=await(await fetch('http://127.0.0.1:19411/json')).json();if(targets.length)break}catch(e){}await sleep(250)}
 const page=targets.find(t=>t.type==='page');
 ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);
  if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}
  if(d.method==='Runtime.exceptionThrown')pageErrors.push(((d.params.exceptionDetails.exception||{}).description||d.params.exceptionDetails.text||'').slice(0,300))};
 send=(method,params)=>new Promise(r=>{const i=++id;pending.set(i,r);ws.send(JSON.stringify({id:i,method,params:params||{}}))});
 ev=async expr=>{const d=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
  if(d.result.exceptionDetails)throw new Error(JSON.stringify(d.result.exceptionDetails).slice(0,1500));
  return d.result.result.value};
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:"try{sessionStorage.setItem('dscj_test_mode','1');sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
 await send('Page.navigate',{url:'file://'+path.join(HOME,'workspace/.dscj-build/app/index.html')});
 await sleep(3800);
}
const P=`
 const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const toast=()=>((q('#toast')||{}).textContent||'');
 const clickAct=(act,id)=>{const b=qa('[data-act="'+act+'"]').find(x=>!id||x.getAttribute('data-id')===id);if(b)b.click();return !!b};
 const setV=(s,v)=>{const e=q(s);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}return !!e};
 const mkBtn=(act,id,extra)=>{const b=document.createElement('button');b.setAttribute('data-act',act);if(id)b.setAttribute('data-id',id);
   if(extra)Object.keys(extra).forEach(k=>b.setAttribute(k,extra[k]));document.body.appendChild(b);return b};
 const tbl0=()=>S.tables.filter(t=>t.type==='散台')[0];
 const setupTable=(price,memberId,name)=>{const t=tbl0();t.people=0;t.deposit=0;t.memberId=memberId||'';t.status='busy';
   window.__r2seq=(window.__r2seq||0)+1;t.openedAtISO=new Date(Date.now()+window.__r2seq*60000).toISOString();t.openedAt=t.openedAtISO;
   t.order=[{key:'r2k'+Math.random(),dishId:'',name:name||'R2菜',price:price,qty:1,note:'',status:'sent'}];return t};
 const openCo=async(price,memberId,name)=>{const t=setupTable(price,memberId,name);
   checkoutModal(t.order,'table',t.name,0,t.id);await sleep(350);return t};
 const setMethod=m=>{const b=qa('#co-pays .btn').find(x=>x.getAttribute('data-p')===m);if(b)b.click();else co.method=m;coRecalc()};
`;
const results={};
async function phase(name,code){
 try{results[name]=await ev('(async()=>{'+P+code+'})()')}
 catch(e){results[name]={ERROR:String(e&&e.message||e).slice(0,800)}}
 console.log('==',name,JSON.stringify(results[name]).slice(0,600));
}
(async()=>{
 await new Promise(r=>mock.listen(19412,'127.0.0.1',r));
 await launch();
 results.boot=await ev("({testMode:window.testMode,hasS:typeof S,bills:(S.bills||[]).length,members:(S.members||[]).length,tables:(S.tables||[]).length})");
 console.log('boot',JSON.stringify(results.boot));

 /* ---- G05 T117/T122/T147 现金与余额 ---- */
 await phase('G05cash',`
  ensurePayCfg().enabled=false;
  const mem={id:'r2mem1',name:'R2会员',phone:'13800007777',level:'普通',balance:30,giftBalance:0,points:0,totalSpent:0,cardNo:'100777',cardStatus:'正常',coupons:[],cards:[],address:''};
  S.members=S.members.filter(m=>m.id!=='r2mem1');S.members.unshift(mem);
  // T117 余额30+现金50
  let t=await openCo(80,mem.id);setMethod('现金');
  const ub=q('#co-use-balance');if(ub){ub.checked=true;ub.dispatchEvent(new Event('change',{bubbles:true}))}
  coRecalc();let calc=coCalc();const calc117={payable:calc.payable,balUsed:calc.balUsed};
  setV('#co-received','50');const nb0=S.bills.length;
  clickAct('co-confirm');await sleep(700);
  const bill117=S.bills[0];
  const T117={calc:calc117,newBills:S.bills.length-nb0,billId:bill117.id,paid:bill117.paid,payable:bill117.payable,
    balUsed:bill117.balUsed,received:bill117.received,change:bill117.change,method:bill117.method,
    memBal:mem.balance,ledger:(S.memberLedger||[]).filter(x=>x.memberId===mem.id).slice(0,3).map(x=>x.type+':'+x.amount)};
  closeModal();
  // T122 实收不足/0/空 -> 拦; 超额100 -> 找零20
  t=await openCo(80,'');setMethod('现金');const nb1=S.bills.length;const msgs122=[];
  setV('#co-received','50');clickAct('co-confirm');await sleep(300);msgs122.push(toast());
  setV('#co-received','0');clickAct('co-confirm');await sleep(300);msgs122.push(toast());
  setV('#co-received','');clickAct('co-confirm');await sleep(300);msgs122.push(toast());
  const blocked122=S.bills.length-nb1;
  setV('#co-received','100');clickAct('co-confirm');await sleep(700);
  const bill122=S.bills[0];
  const T122={msgs:msgs122,blockedNewBills:blocked122,overBill:{paid:bill122.paid,received:bill122.received,change:bill122.change}};
  closeModal();
  // T147 边界: >1000万 / 非数字 / 负数 / 应收>1000万
  t=await openCo(80,'');setMethod('现金');const nb2=S.bills.length;const msgs147=[];
  q('#co-received').value='10000001';clickAct('co-confirm');await sleep(300);msgs147.push(toast());
  const rec=q('#co-received');rec.value='abc';rec.dispatchEvent(new Event('input',{bubbles:true}));
  clickAct('co-confirm');await sleep(300);msgs147.push(toast()+'|recVal='+rec.value+'|numInvalid='+(rec.dataset.numInvalid||''));
  q('#co-received').value='-5';clickAct('co-confirm');await sleep(300);msgs147.push(toast());
  const blocked147=S.bills.length-nb2;closeModal();
  t=tbl0();t.people=0;t.memberId='';t.status='busy';window.__r2seq=(window.__r2seq||0)+1;t.openedAtISO=new Date(Date.now()+window.__r2seq*60000).toISOString();t.openedAt=t.openedAtISO;
  t.order=[{key:'r2big',dishId:'',name:'R2天价菜',price:1000000,qty:11,note:'',status:'sent'}];
  checkoutModal(t.order,'table',t.name,0,t.id);await sleep(350);setMethod('现金');
  q('#co-received').value='11000000';clickAct('co-confirm');await sleep(300);
  const T147={msgs:msgs147,blockedNewBills:blocked147,bigPayableMsg:toast(),bigNewBills:S.bills.length-nb2};
  closeModal();
  flushSave();await sleep(300);
  const ls=JSON.parse(localStorage.getItem('pcpos_test_v1')||'{}');
  T117.persistedBill=(ls.bills||[]).some(b=>b.id===T117.billId);
  return {T117:T117,T122:T122,T147:T147};
 `);

 /* ---- G05 T131/T143/T146(UI层) ---- */
 await phase('G05bill',`
  // T131 seq回退撞号跳号 + 连发100唯一
  const billsBak=S.bills,archBak=S.billsArchive,seqBak=S.seq.bill;
  S.bills=[{id:'B'+termCode()+'-5'}];S.billsArchive=[{id:'B'+termCode()+'-6'},{id:'B'+termCode()+'-7'}];
  S.seq.bill=5;const id1=newBillId();const seqNo1=newBillSeqNo();
  S.bills.push({id:id1});
  const ids=new Set([id1]);for(let i=0;i<100;i++){const x=newBillId();ids.add(x);S.bills.push({id:x})}
  const T131={firstAfterRollback:id1,seqNo:seqNo1,unique101:ids.size,term:termCode()};
  S.bills=billsBak;S.billsArchive=archBak;S.seq.bill=seqBak;
  // T143 导出按筛选+26列
  const d=today();const billsBak2=S.bills;
  S.bills=[
   {id:'R2E1',seqNo:'LS1',date:d,bizDate:d,time:'10:00',label:'A1',ctx:'table',method:'现金',paid:80,subtotal:90,payable:80,discAmt:10,refundAmt:0,items:[{name:'回锅肉',qty:2}],memberName:'张三',memberCardNo:'100001',memberPhone:'13800001111',balUsed:0,pointsAmt:0,received:100,change:20,payTradeNo:''},
   {id:'R2E2',seqNo:'LS2',date:d,bizDate:d,time:'10:05',label:'A2',ctx:'table',method:'微信',paid:50,subtotal:50,payable:50,items:[{name:'米饭',qty:1}],refundAmt:0},
   {id:'R2E3',seqNo:'LS3',date:d,bizDate:d,time:'10:06',label:'A3',ctx:'table',method:'现金',paid:0,subtotal:70,payable:70,voided:true,refundAmt:70,items:[{name:'凉菜',qty:1}]},
   {id:'R2E4',seqNo:'LS4',date:'2020-01-01',bizDate:'2020-01-01',time:'10:00',label:'A4',ctx:'table',method:'现金',paid:999,subtotal:999,payable:999,items:[{name:'旧菜',qty:1}],refundAmt:0}];
  let captured=null;const origXlsx=window.impDownloadXlsx;
  window.impDownloadXlsx=(rows,name)=>{captured={rows:rows,name:name}};
  dataRangeMode='custom';dataFrom=d;dataTo=d;dataPayF='现金';dataCtxF='';
  mkBtn('export-csv').click();await sleep(300);
  const T143={file:captured&&captured.name,cols:captured&&captured.rows[0].length,header:captured&&captured.rows[0],
    rowIds:captured&&captured.rows.slice(1).map(r=>r[0]),row1:captured&&captured.rows[1],toast:toast()};
  window.impDownloadXlsx=origXlsx;dataPayF='';dataRangeMode='1';S.bills=billsBak2;
  // T146 UI层: billDbQuery只取offset0/1000,total更大时无提示截断(db真值见R2-db:total1600)
  const billsBak3=S.bills;S.bills=[];
  window.dscjDb={bigPage:(key,kind,opts)=>({ok:true,total:opts.archive?1600:0,limit:opts.limit,offset:opts.offset,
    rows:opts.archive?Array.from({length:1000},(_,i)=>({id:'R2ARC-'+i,date:'2025-06-01',bizDate:'2025-06-01',time:'10:00',label:'A1',method:'现金',paid:10,items:[]})):[]})};
  const added=billDbQuery('2025-01-01','2025-12-31');
  const T146={added:added,inMemory:S.bills.length,toastAfter:toast()};
  delete window.dscjDb;S.bills=billsBak3;
  return {T131:T131,T143:T143,T146:T146};
 `);

 /* ---- G07 T185/T188/T225 ---- */
 await phase('G07',`
  view='members';render();await sleep(400);
  setV('#mb-name','R2地址员');setV('#mb-phone','13800006666');setV('#mb-address','鞍山市铁东区R2路1号');
  clickAct('member-add');await sleep(400);
  let mem=S.members.filter(m=>m.phone==='13800006666')[0];
  const addrAdd=mem&&mem.address,card0=mem&&mem.cardNo;
  closeModal();showMemberDetail(mem.id);await sleep(300);
  const mdVal=(q('#md-address')||{}).value;
  setV('#md-address','鞍山市立山区R2新址2号');clickAct('member-detail-save',mem.id);await sleep(300);
  const T188={addrAdd:addrAdd,detailEcho:mdVal,addrSaved:mem.address,cardNo:card0};
  // T185 遗损补办自动换号 + 有无手动指定入口
  mkBtn('member-card',mem.id).click();await sleep(400);
  const cardModalInputs=qa('#modalBox input').map(e=>e.id||e.placeholder||'');
  const hasManualInput=cardModalInputs.some(x=>/card|卡号/.test(x));
  const oldNo=mem.cardNo;
  const rb=qa('[data-act="member-card-replace"]').find(x=>x.getAttribute('data-v')==='new');
  if(rb)rb.click();await sleep(400);
  const searchOld=typeof memberSearch==='function'?memberSearch(oldNo).length:-1;
  const searchNew=typeof memberSearch==='function'?memberSearch(mem.cardNo).length:-1;
  const T185={oldNo:oldNo,newNo:mem.cardNo,cardModalInputs:cardModalInputs,hasManualInput:hasManualInput,
    searchOld:searchOld,searchNew:searchNew,toast:toast(),
    ledger:(S.memberLedger||[]).filter(x=>x.memberId===mem.id&&/补办/.test(x.note||'')).map(x=>x.note)};
  closeModal();
  // T225 权益卡退款+重复拦截+注销/0元拦截
  mem.balance=0;mem.cards=[
   {id:'r2card1',name:'R2次卡',kind:'次卡',price:99,totalUses:3,usesLeft:2,status:'正常',amount:20,threshold:50,expireAt:'2027-12-31'},
   {id:'r2card2',name:'R2注销卡',kind:'次卡',price:50,totalUses:2,usesLeft:2,status:'注销',amount:20,threshold:50,expireAt:'2027-12-31'}];
  mkBtn('card-refund',mem.id,{'data-card':'r2card1'}).click();await sleep(300);
  const bal1=mem.balance,st1=mem.cards[0].status,toast1=toast();
  mkBtn('card-refund',mem.id,{'data-card':'r2card1'}).click();await sleep(300);
  const toast2=toast(),bal2=mem.balance;
  mkBtn('card-refund',mem.id,{'data-card':'r2card2'}).click();await sleep(300);
  const T225={balAfterRefund:bal1,status:st1,toast1:toast1,balAfterRepeat:bal2,toastRepeat:toast2,
    toastCancelled:toast(),ledgerCount:(S.memberLedger||[]).filter(x=>x.memberId===mem.id&&x.type==='权益卡退款').length};
  flushSave();await sleep(200);
  return {T185:T185,T188:T188,T225:T225};
 `);

 /* ---- G08 T231/T241/T242/T249 ---- */
 await phase('G08',`
  ensurePayCfg().enabled=false;
  view='marketing';render();await sleep(400);
  setV('#cp-name','R2等级券');setV('#cp-th','100');setV('#cp-amt','10');setV('#cp-stock','10');
  setV('#cp-days','30');setV('#cp-limit','5');setV('#cp-level','金卡');
  const onEl=q('#cp-on');if(onEl)onEl.checked=true;
  clickAct('coupon-add');await sleep(400);
  let tpl=S.coupons.filter(c=>c.name==='R2等级券')[0];
  const tplId=tpl.id;tpl.issued=7;tpl.used=3;
  const normal={id:'r2norm',name:'R2普通',phone:'13800005555',level:'普通',balance:0,points:0,totalSpent:0,cardNo:'100555',cardStatus:'正常',coupons:[],cards:[]};
  const gold={id:'r2gold',name:'R2金卡',phone:'13800004444',level:'金卡',balance:0,points:0,totalSpent:0,cardNo:'100444',cardStatus:'正常',coupons:[],cards:[]};
  S.members=S.members.filter(m=>m.id!=='r2norm'&&m.id!=='r2gold');S.members.unshift(normal,gold);
  issueCouponTo(normal,tpl,'R2测试');
  const issuedAmtBefore=normal.coupons[0]&&normal.coupons[0].amount;
  // T231 编辑原地改面额/门槛/天数/库存0, issued/used保留, 已发券不变
  clickAct('coupon-edit',tplId);await sleep(400);
  const formAmt=(q('#cp-amt')||{}).value,formLv=(q('#cp-level')||{}).value;
  setV('#cp-amt','12');setV('#cp-th','80');setV('#cp-days','45');setV('#cp-stock','0');
  clickAct('coupon-add');await sleep(400);
  tpl=S.coupons.filter(c=>c.id===tplId)[0];
  const T231={formAmt:formAmt,formLv:formLv,amount:tpl.amount,threshold:tpl.threshold,days:tpl.days,
    stock:tpl.stock,issued:tpl.issued,used:tpl.used,sameName:S.coupons.filter(c=>c.name==='R2等级券').length,
    issuedCouponAmtUnchanged:normal.coupons[0].amount,issuedAmtBefore:issuedAmtBefore,toast:toast()};
  // T241 普通会员用金卡券抵0+原因; 金卡抵12; 无level字段回查模板
  issueCouponTo(gold,tpl,'R2测试');
  let t=await openCo(100,normal.id,'R2菜100');
  qa('.co-member-coupon-check').forEach(c=>{c.checked=true});
  let calc=coCalc();const nAmt=calc.memberCouponAmt,nReason=calc.memberCouponReason;closeModal();
  t=await openCo(100,gold.id,'R2菜100');
  qa('.co-member-coupon-check').forEach(c=>{c.checked=true});
  calc=coCalc();const gAmt=calc.memberCouponAmt;closeModal();
  delete normal.coupons[0].level;
  t=await openCo(100,normal.id,'R2菜100');
  qa('.co-member-coupon-check').forEach(c=>{c.checked=true});
  calc=coCalc();const nAmt2=calc.memberCouponAmt,nReason2=calc.memberCouponReason;closeModal();
  const T241={normalAmt:nAmt,normalReason:nReason,goldAmt:gAmt,normalNoLevelAmt:nAmt2,normalNoLevelReason:nReason2};
  // T242 不可叠加顺序
  const mkC=(id,name,amt,stack)=>({id:id,tplId:'',name:name,type:'满减券',amount:amt,threshold:0,stackable:stack,used:false,channels:'堂食,外卖,自提',expireAt:'2027-12-31',effectiveAt:'2020-01-01',level:'全部会员'});
  normal.coupons=[mkC('r2cc','不叠C',20,false),mkC('r2cb','叠B',15,true),mkC('r2ca','叠A',10,true)];
  t=await openCo(100,normal.id,'R2菜100');
  qa('.co-member-coupon-check').forEach(c=>{c.checked=true});
  calc=coCalc();const cFirst=calc.memberCouponAmt,cReason=calc.memberCouponReason,cPay=calc.payable;closeModal();
  normal.coupons=[mkC('r2ca','叠A',10,true),mkC('r2cb','叠B',15,true),mkC('r2cc','不叠C',20,false)];
  t=await openCo(100,normal.id,'R2菜100');
  qa('.co-member-coupon-check').forEach(c=>{c.checked=true});
  calc=coCalc();const abFirst=calc.memberCouponAmt,abPay=calc.payable;closeModal();
  const T242={cFirstAmt:cFirst,cFirstPayable:cPay,cReason:cReason,abFirstAmt:abFirst,abFirstPayable:abPay};
  normal.coupons=[];
  // T249 活动统计退款回滚(部分->全额)
  S.promos.forEach(p=>p.on=false);S.memberPromos.forEach(p=>p.on=false);
  ensureMarketingCfg();
  const promo={id:'r2promo',name:'R2满100减30',type:'满减',scope:'全场',channel:'堂食,扫码点餐',threshold:100,amount:30,on:true,used:0,claimed:0,views:0,revenue:0,discountTotal:0,todayUsed:0,todayDate:'',stackCoupon:true,budget:0};
  S.promos=S.promos.filter(p=>p.id!=='r2promo');S.promos.unshift(promo);
  const mp={id:'r2mp',name:'R2消费有礼',type:'消费有礼',on:true,amt:100,gift:0,couponQty:1,giftPoints:50,giftBalance:5,level:'全部会员',used:0,offTotal:0,revenue:0};
  S.memberPromos=S.memberPromos.filter(p=>p.id!=='r2mp');S.memberPromos.unshift(mp);
  normal.balance=0;normal.points=0;normal.giftBalance=0;normal.coupons=[];normal.promoCounts={};normal.promoDaily={};
  t=await openCo(100,normal.id,'R2菜100');setMethod('现金');
  setV('#co-promo','r2promo');calc=coCalc();
  const promoOff=calc.promoOff,payable=calc.payable;
  setV('#co-received','70');clickAct('co-confirm');await sleep(800);
  const bill=S.bills[0];
  const after={billId:bill.id,paid:bill.paid,used:promo.used,dt:promo.discountTotal,rev:promo.revenue,
    mpUsed:mp.used,mpOff:mp.offTotal,mpRev:mp.revenue,bal:normal.balance,pts:normal.points,coupons:normal.coupons.length};
  billMemberRollback(bill,0.5,'部分退款');
  const half={used:promo.used,dt:promo.discountTotal,rev:promo.revenue,mpUsed:mp.used,mpOff:mp.offTotal,mpRev:mp.revenue};
  billMemberRollback(bill,1,'整单退款');couponReturnOnRefund(bill);
  const full={used:promo.used,dt:promo.discountTotal,rev:promo.revenue,mpUsed:mp.used,mpOff:mp.offTotal,mpRev:mp.revenue,
    bal:normal.balance,pts:normal.points,coupons:normal.coupons.length,promoCounts:(normal.promoCounts||{})['r2promo']||0};
  closeModal();flushSave();await sleep(200);
  return {T231:T231,T241:T241,T242:T242,T249:{promoOff:promoOff,payable:payable,after:after,half:half,full:full}};
 `);

 /* ---- G09 库存 ---- */
 await phase('G09',`
  ensureStockCfg();
  S.stockRules.costMode='加权平均';S.stockRules.allowNegative=false;S.stockRules.autoDeduct=true;
  S.stockRules.approveAmt=100000;S.stockRules.lossApproveAmt=0;
  const future='2099-01-01',past='2020-01-01';
  const el=attrs=>({getAttribute:k=>(attrs||{})[k]||null});
  const mk=(id,val)=>{let e=document.getElementById(id);if(!e){e=document.createElement('input');e.id=id;document.body.appendChild(e)}e.value=val;return e};
  const mkInv=(name,qty,cost,batches,wh)=>{const i={id:uid('s'),name:name,cat:'肉类',qty:qty,unit:'斤',warn:0,cost:cost,supplier:'',expire:future,location:'',warehouse:wh||'后厨仓',buyUnit:'斤',buyRate:1,shelfDays:30,maxQty:0,loss:0,batches:batches};S.inventory=S.inventory.filter(x=>x.name!==name);S.inventory.unshift(i);return i};
  // T261+T281 单品入库
  const a=mkInv('R2入库肉',10,10,[{qty:10,price:10,expire:future,wh:'后厨仓'}]);
  mk('sm-qty',10);mk('sm-sup','R2供');mk('sm-price',20);mk('sm-expire',future);mk('sm-intype','采购入库');
  handleStockAct('stock-move-do',el({'data-kind':'in'}),a.id);await sleep(200);
  const led261=S.stockLedger[0];
  const T261={qty:a.qty,cost:a.cost,ledgerAmt:led261&&led261.amt,ledgerBal:led261&&led261.balance,batches:a.batches.map(b=>b.qty+'@'+b.price)};
  mk('sm-qty',5);mk('sm-expire',past);
  handleStockAct('stock-move-do',el({'data-kind':'in'}),a.id);await sleep(200);
  const T281={qtyAfterExpiredIn:a.qty,toast:toast()};
  sbiOpen(false);await sleep(300);
  sbi.lines[a.id]={qty:5,price:10,expire:past,unitMode:'stock'};
  clickAct('stk-sbi-post');await sleep(400);
  T281.quickQty=a.qty;T281.quickMsg=(sbi&&sbi.msg)||toast();closeModal();
  // T280 过期禁耗: 可用量/混合批/结账拦截
  const b=mkInv('R2过期肉',5,10,[{qty:5,price:10,expire:past,wh:'后厨仓'}]);
  const avail0=invAvailQty(b);
  invConsume(b,2,false,{excludeExpired:true});
  const afterConsume={batchQty:b.batches[0].qty,qty:b.qty,debt:b._qtyDebt||0};
  invAdd(b,2,10,future);
  const afterReplenish={qty:b.qty,debt:b._qtyDebt||0};
  const c=mkInv('R2混合肉',10,10,[{qty:5,price:10,expire:past,wh:'后厨仓'},{qty:5,price:20,expire:future,wh:'后厨仓'}]);
  invConsume(c,2,false,{excludeExpired:true});
  const mixed=c.batches.map(x=>x.qty);
  const dishExp={id:uid('d'),name:'R2过期菜',price:80,cost:8,cat:'热菜',costCard:{items:[{name:'R2过期肉',qty:2}]}};
  S.dishes=S.dishes.filter(d=>d.name!=='R2过期菜');S.dishes.unshift(dishExp);
  b.qty=5;b.batches=[{qty:5,price:10,expire:past,wh:'后厨仓'}];b._qtyDebt=0;
  const t=tbl0();t.people=0;t.memberId='';t.deposit=0;t.status='busy';window.__r2seq=(window.__r2seq||0)+1;t.openedAtISO=new Date(Date.now()+window.__r2seq*60000).toISOString();t.openedAt=t.openedAtISO;
  t.order=[{key:'r2exp',dishId:dishExp.id,name:'R2过期菜',price:80,qty:1,note:'',status:'sent'}];
  checkoutModal(t.order,'table',t.name,0,t.id);await sleep(350);setMethod('现金');
  setV('#co-received','80');const nbE=S.bills.length;
  clickAct('co-confirm');await sleep(400);
  const T280={availExpiredOnly:avail0,afterConsume:afterConsume,afterReplenish:afterReplenish,mixedBatches:mixed,
    checkoutBlockedNewBills:S.bills.length-nbE,checkoutToast:toast(),expiredBatchAfterCheckout:b.batches[0].qty};
  closeModal();
  // T286 报损封顶/save/月结锁
  const d=mkInv('R2报损肉',5,10,[{qty:5,price:10,expire:future,wh:'后厨仓'}]);
  let saveN=0;const _save=window.save;window.save=function(){saveN++;return _save.apply(this,arguments)};
  mk('loss-qty',99);mk('loss-reason','变质过期');
  handleStockAct('stock-loss-do',el(),d.id);await sleep(200);
  window.save=_save;
  const led286=S.stockLedger[0];
  const e2=mkInv('R2锁仓肉',5,10,[{qty:5,price:10,expire:future,wh:'后厨仓'}]);
  const _lock=window.stockLockedBlock;let lockCalled=0;window.stockLockedBlock=()=>{lockCalled++;toast('会计期已结账锁定');return true};
  mk('loss-qty',1);handleStockAct('stock-loss-do',el(),e2.id);
  const lockedToastNow=toast();await sleep(200);
  window.stockLockedBlock=_lock;
  const T286={qty:d.qty,loss:d.loss,ledgerType:led286&&led286.type,ledgerQty:led286&&led286.qty,ledgerAmt:led286&&led286.amt,saveCalls:saveN,lockedQty:e2.qty,lockedToast:lockedToastNow,lockCalled:lockCalled};
  // T289 删配方删成本卡
  const dish2={id:uid('d'),name:'R2配方菜',price:50,cost:8,cat:'热菜',costCard:{items:[{name:a.name,qty:0.5}]}};
  S.dishes.unshift(dish2);
  const rec={id:uid('rc'),dish:dish2.name,items:[{name:a.name,qty:0.5}]};
  S.recipes.unshift(rec);
  handleCatStockAct('recipe-del',el(),rec.id);await sleep(200);
  const T289={recipeGone:!S.recipes.some(r=>r.id===rec.id),costCardGone:!dish2.costCard,costCardHas:costCardOf(dish2).has};
  // T291/T292 退菜回库
  const f=mkInv('R2退菜肉',18,10,[{qty:18,price:10,expire:future,wh:'后厨仓'}]);
  const bill291={id:'R2BILL291',items:[{name:'R2配方菜',qty:4}],stockDeducted:true,stockMoves:[{itemIdx:0,invId:f.id,invName:f.name,dishName:'R2配方菜',qty:2,restored:0}]};
  billStockRestore(bill291,[{name:'R2配方菜',qty:1,_idx:0}],'退菜回库');
  const led291=S.stockLedger[0];
  const T291={qty:f.qty,restored:bill291.stockMoves[0].restored,ledgerType:led291&&led291.type,ledgerQty:led291&&led291.qty};
  for(let k=0;k<5;k++)billStockRestore(bill291,[{name:'R2配方菜',qty:1,_idx:0}],'退菜回库');
  const f2=mkInv('R2退菜肉2',18,10,[{qty:18,price:10,expire:future,wh:'后厨仓'}]);
  const bill292={id:'R2BILL292',items:[{name:'R2配方菜',qty:4}],stockDeducted:true,stockMoves:[{itemIdx:0,invId:f2.id,invName:f2.name,dishName:'R2配方菜',qty:2,restored:0}]};
  for(let k=0;k<4;k++){billStockRestore(bill292,[{name:'R2配方菜',qty:1,_idx:0}],'退菜回库');bill292.items[0].qty--}
  const T292={qtyAfter6Restores:f.qty,restoredTotal:bill291.stockMoves[0].restored,realFlowQty:f2.qty,realFlowRestored:bill292.stockMoves[0].restored};
  // T258/T259 仓库改名/删除
  if(S.warehouses.indexOf('R2测试仓')<0)S.warehouses.push('R2测试仓');
  const g=mkInv('R2仓肉',3,10,[{qty:3,price:10,expire:future,wh:'R2测试仓'}],'R2测试仓');
  S.stockLedger.unshift({id:uid('sl'),type:'入库',invName:g.name,qty:3,amt:30,wh:'R2测试仓',time:localToday()});
  window.confirm=()=>true;
  window.prompt=()=>'R2新仓';
  handleMiscOpsAct('warehouse-rename',el(),'R2测试仓');await sleep(200);
  const renamed={warehouses:S.warehouses.slice(),invWh:g.warehouse,batchWh:g.batches[0].wh,ledgerWh:S.stockLedger[0].wh};
  window.prompt=()=>S.warehouses[0];
  handleMiscOpsAct('warehouse-rename',el(),'R2新仓');await sleep(200);
  const dupBlocked=S.warehouses.indexOf('R2新仓')>=0;
  const T258={renamed:renamed,dupNameBlocked:dupBlocked,toast:toast()};
  handleMiscOpsAct('warehouse-del',el(),'R2新仓');
  const occupiedBlocked=S.warehouses.indexOf('R2新仓')>=0,occToast=toast();await sleep(200);
  g.batches=[];g.qty=0;
  handleMiscOpsAct('warehouse-del',el(),'R2新仓');await sleep(200);
  const T259={occupiedBlocked:occupiedBlocked,occupiedToast:occToast,emptyDeleted:S.warehouses.indexOf('R2新仓')<0,invDefaultWh:g.warehouse,warehouses:S.warehouses.slice()};
  // 为重启持久化再建一个仓并改名留存
  if(S.warehouses.indexOf('R2留存仓')<0)S.warehouses.push('R2留存仓');
  flushSave();await sleep(200);
  return {T258:T258,T259:T259,T261:T261,T280:T280,T281:T281,T286:T286,T289:T289,T291:T291,T292:T292};
 `);

 /* ---- G06 mock支付场景 ---- */
 await phase('G06cfg',`
  const c=ensurePayCfg();c.enabled=true;c.mode='provider';c.apiUrl='https://127.0.0.1:19412';
  c.mchId='MCH-R2';c.secret='r2testsecret';c.signType='md5';c.timeoutSec=30;
  S.payRecords=[];save();return {cfg:{enabled:c.enabled,apiUrl:c.apiUrl,mchId:c.mchId,signType:c.signType}};
 `);
 const payScenario=`
  S.payRecords=[];closeModal();
  const t=await openCo(80,'');setMethod('微信');
  const calc=coCalc();const nb=S.bills.length;
  clickAct('co-confirm');await sleep(500);
  const panelShown=!!q('#co-pay-panel')&&q('#co-pay-panel').style.display!=='none';
  clickAct('pay-qr-create');await sleep(4200);
  const rec=S.payRecords[0]||{};
  const out={payable:calc.payable,panelShown:panelShown,newBills:S.bills.length-nb,
    bill:S.bills.length>nb?{id:S.bills[0].id,paid:S.bills[0].paid,method:S.bills[0].method,payChannel:S.bills[0].payChannel,payTradeNo:S.bills[0].payTradeNo}:null,
    record:{status:rec.status,amount:rec.amount,amountFen:rec.amountFen,note:rec.note||'',outTradeNo:rec.outTradeNo},
    panelStatus:(q('#co-pay-status')||{}).textContent||'',toast:toast(),
    payOrderOpen:!!(co&&co._payOrder),payVerified:!!(co&&co._payVerified)};
  payStopPoll();closeModal();
  return out;
 `;
 for(const [mode,key] of [['failed','T151'],['wrongSign','T156'],['noSign','T157'],['wrongMch','T158'],
   ['amtMismatch','T159a'],['amtMissing','T159b'],['wrongCurrency','T160'],['createBizFail','T174create'],['paidOk','T150ref']]){
  mockMode=mode;const before=mockReqs.length;
  await phase(key,payScenario);
  results[key].mockReqs=mockReqs.slice(before).map(r=>({path:r.path,signOk:r.signOk,currency:r.body.currency,amountFen:r.body.amountFen,mchId:r.body.mchId}));
 }

 /* ---- G06 退款 T170/T174/T175 + T181 ---- */
 mockMode='paidOk';const refundBefore=refundCalls;
 await phase('G06refund',`
  const bill={id:'R2RF1',date:today(),bizDate:today(),time:nowT(),label:'A1',method:'微信',paid:80,subtotal:80,payable:80,items:[{name:'R2菜',qty:1,price:80}],payTradeNo:'TR-R2RF1',payOutTradeNo:'R2OT-RF1',payChannel:'真支付',voided:false};
  S.bills=S.bills.filter(b=>b.id!=='R2RF1');S.bills.unshift(bill);
  const errs={};
  for(const amt of [9999,0,-5,80.01]){try{await refundBillReal(bill,amt,'超额测试');errs[amt]='NO-ERROR'}catch(e){errs[amt]=e.message}}
  const recBefore=S.payRecords.filter(r=>r.status==='已退款').length;
  // T175/T174: 先业务失败(mockMode由外层切)不在此段; 本段成功退款走UI bill-refund
  mkBtn('bill-refund',bill.id).click();await sleep(400);clickAct('danger-confirm');await sleep(1200);
  const afterRefund={paid:bill.paid,voided:bill.voided,refunded:bill.refunded,refundAmt:bill.refundAmt,
    refundRecords:S.payRecords.filter(r=>r.status==='已退款'&&r.outTradeNo==='R2OT-RF1').map(r=>r.amount),toast:toast()};
  // 重复点退款(UI拦截)
  mkBtn('bill-refund',bill.id).click();await sleep(400);clickAct('danger-confirm');await sleep(600);
  const afterDup={toast:toast(),refundRecords:S.payRecords.filter(r=>r.status==='已退款'&&r.outTradeNo==='R2OT-RF1').length,paid:bill.paid};
  // T181 平台对账入口: 支付对账表note + 真支付设置页记录区有无下载/导入/对账按钮
  const Rr={cur:repBills(false),voided:repBills(true),prev:[],yoy:[],rev:0,tag:(l,f)=>l,aggTable:()=>({})};
  let note181='';try{note181=repFinanceTable('支付对账',Rr).note||''}catch(e){note181='ERR:'+e.message}
  const payHtml=(typeof vPayGateway==='function')?vPayGateway():'';
  const T181={note:note181,hasPlatformDownload:/平台账单|下载对账|导入对账|自动对账/.test(payHtml),
    payRecordsShown:(payHtml.match(/已退款|已支付已记账/g)||[]).length};
  flushSave();await sleep(200);
  return {T170:{errs:errs},T175:{recBefore:recBefore,afterRefund:afterRefund,afterDup:afterDup},T181:T181};
 `);
 results.G06refund.refundCallsDelta=refundCalls-refundBefore;
 results.G06refund.refundKeys=refundKeys.slice();
 mockMode='refundBizFail';const rfBefore2=refundCalls;
 await phase('T174refund',`
  const bill={id:'R2RF2',date:today(),bizDate:today(),time:nowT(),label:'A2',method:'微信',paid:80,subtotal:80,payable:80,items:[{name:'R2菜',qty:1,price:80}],payTradeNo:'TR-R2RF2',payOutTradeNo:'R2OT-RF2',payChannel:'真支付',voided:false};
  S.bills=S.bills.filter(b=>b.id!=='R2RF2');S.bills.unshift(bill);
  mkBtn('bill-refund',bill.id).click();await sleep(400);clickAct('danger-confirm');await sleep(1200);
  return {paid:bill.paid,voided:bill.voided,toast:toast(),
    refundRecords:S.payRecords.filter(r=>r.status==='已退款'&&r.outTradeNo==='R2OT-RF2').length,
    pendingKeyKept:!!bill._pendingRefundKey};
 `);
 results.T174refund.refundCallsDelta=refundCalls-rfBefore2;

 /* ---- T134 关程序重启恢复 ---- */
 await phase('T134setup',`
  ensurePayCfg().enabled=false;
  const t=tbl0();t.people=0;t.deposit=0;t.memberId='';t.status='busy';window.__r2seq=(window.__r2seq||0)+1;t.openedAtISO=new Date(Date.now()+window.__r2seq*60000).toISOString();t.openedAt=t.openedAtISO;
  t.order=[{key:'r2restart',dishId:'',name:'R2重启菜',price:80,qty:1,note:'',status:'sent'}];
  S.payRecords=[{id:'r2pr1',outTradeNo:'R2OT-RESTART',tradeNo:'TR-RESTART',method:'wechat',amount:80,amountFen:8000,
    status:'已支付未记账',label:t.label,tableId:t.id,holdId:'',ctx:'table',time:localToday()+' '+nowT(),bizDate:today()}];
  flushSave();await sleep(400);
  const ls=JSON.parse(localStorage.getItem('pcpos_test_v1')||'{}');
  return {tableId:t.id,tableName:t.name,lsPayRecords:(ls.payRecords||[]).map(r=>r.outTradeNo+':'+r.status),
    lsTableOrder:((ls.tables||[]).filter(x=>x.id===t.id)[0]||{}).order};
 `);
 const t134TableId=results.T134setup.tableId;
 try{ws.close()}catch(e){}
 chrome.kill();await sleep(1200);
 await launch(); /* 同profile重启 */
 await phase('T134',`
  const t=S.tables.filter(x=>x.id==='${t134TableId}')[0];
  const before={payRecords:S.payRecords.map(r=>r.outTradeNo+':'+r.status),tableOrder:t&&t.order.map(i=>i.name+':'+i.price)};
  checkoutModal(t.order,'table',t.name,0,t.id);await sleep(500);
  const note=(q('#co-pay-note')||{}).textContent||'';
  const btn=(q('#co-confirm-btn')||{}).textContent||'';
  const verified=co&&co._payVerified?{amount:co._payVerified.amount,amountFen:co._payVerified.amountFen,outTradeNo:co._payVerified.outTradeNo}:null;
  const nb=S.bills.length;const dbg={checkoutKey:co.checkoutKey,payable:coCalc().payable,method:co.method,
    matchBills:S.bills.filter(b=>b.checkoutKey&&b.checkoutKey===co.checkoutKey).map(b=>b.id)};
  clickAct('co-confirm');await sleep(800);dbg.toastAfter=toast();
  const bill=S.bills[0];
  const after={newBills:S.bills.length-nb,bill:{id:bill.id,paid:bill.paid,method:bill.method,payChannel:bill.payChannel,payTradeNo:bill.payTradeNo},
    record:S.payRecords.filter(r=>r.outTradeNo==='R2OT-RESTART').map(r=>r.status+':'+(r.billId||''))};
  // 再开同桌不应再恢复已记账记录
  closeModal();await sleep(200);
  const t2=S.tables.filter(x=>x.id==='${t134TableId}')[0];
  t2.order=[{key:'r2again',dishId:'',name:'R2重启菜',price:80,qty:1,note:'',status:'sent'}];t2.status='busy';
  checkoutModal(t2.order,'table',t2.name,0,t2.id);await sleep(500);
  const againVerified=!!(co&&co._payVerified);
  closeModal();
  // 重启持久化抽查
  const mem=S.members.filter(m=>m.phone==='13800006666')[0];
  const persist={memberAddress:mem&&mem.address,memberCardNo:mem&&mem.cardNo,
    coupon:S.coupons.filter(c=>c.name==='R2等级券').map(c=>c.amount+'/'+c.threshold+'/'+c.level),
    warehouseKept:S.warehouses.indexOf('R2留存仓')>=0,
    bill117Kept:S.bills.some(b=>b.balUsed===30&&b.paid===80)};
  return {before:before,note:note,btn:btn,verified:verified,dbg:dbg,after:after,againVerified:againVerified,persist:persist};
 `);
 results.pageErrors=pageErrors;
 results.mockReqSummary={total:mockReqs.length,signOk:mockReqs.filter(r=>r.signOk).length,
   paths:mockReqs.map(r=>r.path)};
 console.log(JSON.stringify(results,null,1));
 fs.writeFileSync(path.join(__dirname,'R2-main-results.json'),JSON.stringify(results,null,1));
 try{ws.close()}catch(e){}
 chrome.kill();mock.close();
})().catch(e=>{console.error(e);try{chrome.kill()}catch(_){}mock.close();process.exit(1)});
