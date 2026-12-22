'use strict';
/* R1 UI真运行: 无头Chromium CDP 19401, 独立profile, 测试店隔离数据. 只测不改源码. */
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const HOME=os.homedir();
const exe=path.join(HOME,'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
const profile='/tmp/r1-profile-'+Date.now();
const chrome=spawn(exe,['--no-sandbox','--remote-debugging-port=19401',
 '--user-data-dir='+profile,'--window-size=1400,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const results=[];
async function main(){
 let targets=null;
 for(let i=0;i<50;i++){try{targets=await(await fetch('http://127.0.0.1:19401/json')).json();break}catch(e){await sleep(200)}}
 const mkClient=async(page)=>{
  const ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0;const pending=new Map();const errors=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);
   if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}
   if(d.method==='Runtime.exceptionThrown')errors.push(
     ((d.params.exceptionDetails.exception||{}).description||'').slice(0,300))};
  const send=(method,params)=>new Promise(r=>{const i=++id;pending.set(i,r);
   ws.send(JSON.stringify({id:i,method,params:params||{}}))});
  const ev=async(expr)=>{const d=await send('Runtime.evaluate',
   {expression:expr,returnByValue:true,awaitPromise:true});
   if(d.result.exceptionDetails)throw new Error(
     JSON.stringify(d.result.exceptionDetails).slice(0,900));
   return d.result.result.value};
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument',{source:
   "try{sessionStorage.setItem('dscj_test_mode','1');"+
   "sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
  return{ws,send,ev,errors}};
 const page=targets.find(t=>t.type==='page');
 const A=await mkClient(page);
 const url='file://'+path.join(HOME,'workspace/.dscj-build/app/index.html');
 await A.send('Page.navigate',{url});await sleep(4000);
 console.log('boot',JSON.stringify(await A.ev(
  `({testMode:window.testMode,hasS:typeof S,dishes:S.dishes.length,tables:S.tables.length})`)));
 const run=async(name,expr)=>{
  try{const r=await A.ev(expr);results.push({name,...r});
   console.log(r.pass?'PASS':'FAIL',name,r.info)}
  catch(e){results.push({name,pass:false,info:'EXC '+String(e).slice(0,500)});
   console.log('FAIL',name,'EXC',String(e).slice(0,500))}};
 const H=`const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
  const toast=()=>((q('#toast')||{}).textContent||'');
  const clickAct=(act,id)=>{const b=qa('[data-act="'+act+'"]').find(x=>!id||x.getAttribute('data-id')===id);if(b)b.click();return !!b};
  const setV=(s,v)=>{const e=q(s);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}return !!e};
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const _mmSrc=document.getElementById('dscj-multi-machine').textContent;
  const mmMerge3Fn=eval('(function(){'+_mmSrc.slice(_mmSrc.indexOf('function mmEq'),_mmSrc.indexOf('MM.merge3=')).replace(/mmMerge3/g,'mmMerge3Fn')+';return mmMerge3Fn})()');`;

 /* ---- R012/R013/R014 三方合并真调 ---- */
 await run('R012-merge',`(async()=>{${H}
  const c1=[];const m1=mmMerge3Fn([{id:'m1',balance:100}],[{id:'m1',balance:80}],[{id:'m1',balance:70}],'members',c1);
  const c2=[];const m2=mmMerge3Fn([{id:'m1',balance:1000}],[{id:'m1',balance:990}],[{id:'m1',balance:990}],'members',c2);
  const c3=[];const m3=mmMerge3Fn([{id:'m1',balance:100}],[{id:'m1',balance:40}],[{id:'m1',balance:30}],'members',c3);
  const c4=[];const m4=mmMerge3Fn([{id:'m1',balance:100.10}],[{id:'m1',balance:90.05}],[{id:'m1',balance:80.03}],'members',c4);
  return{pass:m1[0].balance===50&&m2[0].balance===980&&m3[0].balance===0&&c3.length>0&&Math.round(m4[0].balance*100)===6998,
   info:'100-20-30='+m1[0].balance+' 双扣10='+m2[0].balance+' 超扣钳='+m3[0].balance+' conf='+c3.join(';')+' 分核10010-1005-2007=6998实际'+(m4[0].balance*100)+'分'}})()`);
 await run('R013-coupon',`(async()=>{${H}
  const c=[];const m=mmMerge3Fn(
   [{id:'m1',coupons:[{id:'c1',used:false}]}],
   [{id:'m1',coupons:[{id:'c1',used:true,usedBillId:'BA'}]}],
   [{id:'m1',coupons:[{id:'c1',used:true,usedBillId:'BB'}]}],'members',c);
  const bills=[{id:'BA',date:'2026-12-21',time:'10:00',memberCouponIds:[{id:'c1'}]},
               {id:'BB',date:'2026-12-21',time:'10:01',memberCouponIds:[{id:'c1'}]}];
  const flagged=flagDupCouponBills(bills);
  const mm={id:'mx',coupons:[{id:'c1',used:true,usedBillId:'BB'}],cards:[]};
  mergeMemberCouponsCards(mm,{coupons:[{id:'c1',used:true,usedBillId:'BB'}],cards:[]},
   {coupons:[{id:'c1',used:true,usedBillId:'BA'}],cards:[]},{usedCouponIds:[],cards:{}});
  return{pass:m[0].coupons[0].used===true&&c.length>0&&flagged===1&&bills[1].couponDup===true&&mm.coupons[0].dupUse===true,
   info:'conf='+c.join(';')+' flagged='+flagged+' dupUse='+mm.coupons[0].dupUse+' anomaly='+mm.coupons[0].dupAnomaly}})()`);
 await run('R014-card',`(async()=>{${H}
  const c1=[];const m1=mmMerge3Fn([{id:'m1',cards:[{id:'k1',usesLeft:3}]}],
   [{id:'m1',cards:[{id:'k1',usesLeft:2}]}],[{id:'m1',cards:[{id:'k1',usesLeft:2}]}],'members',c1);
  const c2=[];const m2=mmMerge3Fn([{id:'m1',cards:[{id:'k1',usesLeft:1}]}],
   [{id:'m1',cards:[{id:'k1',usesLeft:0}]}],[{id:'m1',cards:[{id:'k1',usesLeft:0}]}],'members',c2);
  const c3=[];const m3=mmMerge3Fn([{id:'m1',cards:[{id:'k1',usesLeft:1}]}],
   [{id:'m1',cards:[{id:'k1',usesLeft:5}]}],[{id:'m1',cards:[{id:'k1',usesLeft:5}]}],'members',c3);
  return{pass:m1[0].cards[0].usesLeft===1&&m2[0].cards[0].usesLeft===0&&c2.length>0&&m3[0].cards[0].usesLeft===5,
   info:'3各用1='+m1[0].cards[0].usesLeft+' 剩1各用1='+m2[0].cards[0].usesLeft+' conf='+c2.join(';')+' 同重置='+m3[0].cards[0].usesLeft}})()`);

 /* ---- R021 跨午夜 ---- */
 await run('R021-bizday',`(async()=>{${H}
  const old=S.settings.bizDayCutoff;S.settings.bizDayCutoff='04:00';
  const a=bizDateOf(new Date(2026,11,21,2,0)),b=bizDateOf(new Date(2026,11,21,5,0)),
        c=bizDateOf(new Date(2026,11,21,3,59)),d=bizDateOf(new Date(2027,0,1,1,0));
  const sortOk=bizMinOf('23:30')<bizMinOf('01:00')&&bizMinOf('01:00')<bizMinOf('03:59');
  S.settings.bizDayCutoff='23:59';const bizY=bizToday(),nat=localToday();
  S.settings.bizDayCutoff=old;
  return{pass:a==='2026-12-20'&&b==='2026-12-21'&&c==='2026-12-20'&&d==='2026-12-31'&&sortOk&&bizY!==nat,
   info:'02:00->'+a+' 05:00->'+b+' 03:59->'+c+' 元旦01:00->'+d+' 排序='+sortOk+' cutoff23:59 bizToday='+bizY+' 自然='+nat}})()`);

 /* ---- R022 流水归档上限 ---- */
 await run('R022-ledger',`(async()=>{${H}
  const bakL=S.memberLedger,bakA=S.memberLedgerArchive;
  S.memberLedger=Array.from({length:30005},(_,i)=>({id:'L'+(30005-i),memberId:'m1',amount:1}));
  S.memberLedgerArchive=[{id:'L1',memberId:'m1',amount:1}];
  ledgerArchiveOverflow('memberLedger','memberLedgerArchive',30000);
  const total=allMemberLedger().length,main=S.memberLedger.length,arch=S.memberLedgerArchive.length;
  const sum=allMemberLedger().reduce((s,x)=>s+x.amount,0);
  S.memberLedger=bakL;S.memberLedgerArchive=bakA;
  return{pass:main===30000&&total===30005&&sum===30005,
   info:'主表='+main+' 归档='+arch+' 全量去重='+total+' 金额和='+sum}})()`);

 /* ---- R005 退款幂等键(通道桩) ---- */
 await run('R005-refundkey',`(async()=>{${H}
  const calls=[];const origPayReq=window.payReq,origReady=window.payReady;
  window.payReady=()=>true;
  window.payReq=(p,body)=>{calls.push({p,outRefundNo:body.outRefundNo,amountFen:body.amountFen});
   return Promise.resolve({code:'SUCCESS',status:'success'})};
  const bill={id:'BR1',paid:33,method:'微信',payTradeNo:'T123',label:'R1桌'};
  let e1='',e2='';
  try{await refundBillReal(bill,33,'退单','BR1-Rfixed')}catch(e){e1=String(e.message||e)}
  try{await refundBillReal(bill,33,'退单','BR1-Rfixed')}catch(e){e2=String(e.message||e)}
  let e3='';try{await refundBillReal(bill,34,'退单','BR1-R2')}catch(e){e3=String(e.message||e)}
  window.payReq=origPayReq;window.payReady=origReady;
  return{pass:calls.length===2&&calls[0].outRefundNo==='BR1-Rfixed'&&calls[1].outRefundNo==='BR1-Rfixed'
    &&calls[0].amountFen===3300&&/超过/.test(e3),
   info:'calls='+JSON.stringify(calls)+' 超额拦='+e3+' e1='+e1+' e2='+e2}})()`);

 /* ---- T041 PIN下限 / T044 opLog ---- */
 await run('T041-pin',`(async()=>{${H}
  const p={id:'r1p',empNo:'901'};
  const short=kdsPinSetFor(p,'123'),ok4=kdsPinSetFor(p,'1234'),set1=p.kdsPinSet;
  const clear=kdsPinSetFor(p,'');
  return{pass:short===false&&ok4===true&&set1===1&&clear===true&&p.kdsPinSet===0,
   info:'3位='+short+' 4位='+ok4+' 清='+clear}})()`);
 await run('T044-oplog',`(async()=>{${H}
  opLog('张三','收银员','结账','R1桌',33,'复测');
  const e=(S.accountOps||[])[0];
  return{pass:!!e&&/^\\d{4}-\\d{2}-\\d{2}$/.test(e.date)&&typeof e.ts==='number'&&e.person==='张三',
   info:JSON.stringify(e)}})()`);

 /* ---- T055 分类排序/菜品排序入口 ---- */
 await run('T055-sort',`(async()=>{${H}
  view='store';render();await sleep(600);
  const before=S.cats.slice(0,3).join(',');
  const downBtns=qa('[data-act="cat-down"]');
  let moved='no-btn';
  if(downBtns.length){downBtns[0].click();await sleep(300);moved=S.cats.slice(0,3).join(',');
   const up=qa('[data-act="cat-up"]')[1];if(up)up.click();await sleep(300)}
  const restored=S.cats.slice(0,3).join(',');
  const dishSortBtns=qa('[data-act="dish-up"],[data-act="dish-down"],[data-act="dish-move-up"],[data-act="dish-move-down"]').length;
  return{pass:moved!==before&&restored===before,
   info:'分类 '+before+' ->下移 '+moved+' ->恢复 '+restored+' 菜品排序按钮数='+dishSortBtns}})()`);

 /* ---- 菜品校验 T057/T058/T059/T060/T069 ---- */
 await run('T057-barcode',`(async()=>{${H}
  dishEditModal(null);setV('#de-name','R1码菜A');setV('#de-price','10');setV('#de-barcode','R1CODE1');
  clickAct('dish-save');await sleep(250);
  const n1=S.dishes.filter(d=>String(d.barcode||'').toLowerCase()==='r1code1').length;
  dishEditModal(null);setV('#de-name','R1码菜B');setV('#de-price','10');setV('#de-barcode','r1code1');
  clickAct('dish-save');await sleep(250);
  const n2=S.dishes.filter(d=>String(d.barcode||'').toLowerCase()==='r1code1').length;
  const t=toast(),modalOpen=!!q('#de-name');closeModal();
  return{pass:n1===1&&n2===1&&/已被.*占用/.test(t)&&modalOpen,
   info:'n1='+n1+' n2='+n2+' toast='+t+' 弹窗仍开='+modalOpen}})()`);
 await run('T058-empty-neg-zero',`(async()=>{${H}
  const n0=S.dishes.length;
  dishEditModal(null);setV('#de-name','');setV('#de-price','10');clickAct('dish-save');await sleep(200);
  const tEmpty=toast(),openEmpty=!!q('#de-name');
  setV('#de-name','R1负价菜');setV('#de-price','-5');clickAct('dish-save');await sleep(200);
  const tNeg=toast(),negBuilt=S.dishes.some(d=>d.name==='R1负价菜');
  setV('#de-name','R1零价菜');setV('#de-price','0');clickAct('dish-save');await sleep(250);
  const zero=S.dishes.find(d=>d.name==='R1零价菜');
  return{pass:openEmpty&&!negBuilt&&!!zero&&zero.price===0,
   info:'空名toast='+tEmpty+' 弹窗开='+openEmpty+' 负价toast='+tNeg+' 负价已建='+negBuilt+
    ' 零价已建='+(zero?zero.price:null)+' 菜数'+n0+'->'+S.dishes.length}})()`);
 await run('T059-decimal-big',`(async()=>{${H}
  dishEditModal(null);setV('#de-name','R1小数菜');setV('#de-price','12.345');
  clickAct('dish-save');await sleep(250);
  const dec=S.dishes.find(d=>d.name==='R1小数菜');
  dishEditModal(null);setV('#de-name','R1极大菜');setV('#de-price','1000000');
  clickAct('dish-save');await sleep(200);
  const tBig=toast(),bigBuilt=S.dishes.some(d=>d.name==='R1极大菜');closeModal();
  dishEditModal(null);setV('#de-name','R1上限菜');setV('#de-price','999999.99');
  clickAct('dish-save');await sleep(250);
  const max=S.dishes.find(d=>d.name==='R1上限菜');
  return{pass:!!dec&&dec.price===12.35&&!bigBuilt&&!!max,
   info:'12.345存='+(dec&&dec.price)+' 分='+(dec&&dec.price*100)+' 1000000toast='+tBig+
    ' 已建='+bigBuilt+' 999999.99存='+(max&&max.price)}})()`);
 await run('T060-special-long',`(async()=>{${H}
  const long='R1<特殊>&"\\'菜'+'长'.repeat(120);
  dishEditModal(null);setV('#de-name',long);setV('#de-price','10');
  clickAct('dish-save');await sleep(250);
  const d=S.dishes.find(x=>x.name===long);
  dishEditModal(d);await sleep(300);
  const hasScript=document.body.innerHTML.includes('<特殊>');
  const textShown=(q('#de-name')||{}).value===long;closeModal();
  return{pass:!!d&&textShown&&!hasScript,
   info:'存名长='+(d&&d.name.length)+' 页面文本显示='+textShown+' 未转义注入='+hasScript}})()`);
 await run('T069-badimg',`(async()=>{${H}
  dishEditModal(null);setV('#de-name','R1失效图菜');setV('#de-price','10');
  setV('#de-img-url','https://invalid.example.com/gone.png');
  clickAct('dish-save');await sleep(250);
  const d=S.dishes.find(x=>x.name==='R1失效图菜');
  view='biz';render();await sleep(400);
  const imgs=qa('img').map(i=>i.getAttribute('src')||'');
  const badShown=imgs.some(s=>s.includes('invalid.example.com'));
  dishEditModal(d);await sleep(200);
  const urlKept=(q('#de-img-url')||{}).value;closeModal();
  return{pass:!!d&&!badShown,
   info:'存img='+(d&&d.img)+' 点菜页外链图显示='+badShown+' 编辑URL保留='+urlKept+
    ' 占位提示='+(document.body.innerText.includes('图片')?'有图片字样':'无')}})()`);

 /* ---- T063 改名配方 ---- */
 await run('T063-rename',`(async()=>{${H}
  ensureStockCfg();
  S.recipes=S.recipes.filter(r=>r.dish!=='R1配方菜'&&r.dish!=='R1配方菜改名');
  dishEditModal(null);setV('#de-name','R1配方菜');setV('#de-price','50');
  clickAct('dish-save');await sleep(250);
  S.recipes.unshift({id:'rcr1',dish:'R1配方菜',items:[{name:'草鱼',qty:1}]});
  const dish=S.dishes.find(d=>d.name==='R1配方菜');
  dishEditModal(dish);setV('#de-name','R1配方菜改名');setV('#de-price','55');
  clickAct('dish-save');await sleep(250);
  const recNew=S.recipes.filter(r=>r.dish==='R1配方菜改名').length;
  const recOld=S.recipes.filter(r=>r.dish==='R1配方菜').length;
  const price=S.dishes.find(d=>d.id===dish.id).price;
  return{pass:recNew===1&&recOld===0&&price===55,
   info:'新名配方='+recNew+' 旧名配方='+recOld+' 改价='+price}})()`);

 /* ---- T029 停用员工 UI ---- */
 await run('T029-disable-ui',`(async()=>{${H}
  
  const people=(S.comm&&S.comm.people)||[];
  view='people';peopleTab='archive';render();await sleep(500);
  const firstBtn=qa('[data-act="grp-person-disable"]')[0];
  let p=firstBtn?people.find(x=>x.id===firstBtn.getAttribute('data-id')):null;
  if(!p)p=people.find(x=>x.id!=='me');
  const before=!!p.disabled;
  let btn=qa('[data-act="grp-person-disable"]').find(b=>b.getAttribute('data-id')===p.id);
  const btnFound=!!btn,btnText=btn?btn.textContent.trim():'';
  if(btn){btn.click();await sleep(400)}
  const toast1=toast();const after1=!!p.disabled;
  btn=qa('[data-act="grp-person-disable"]').find(b=>b.getAttribute('data-id')===p.id);
  if(btn){btn.click();await sleep(400)}
  const after2=!!p.disabled;
  return{pass:btnFound&&after1===!before&&after2===before,
   info:'员工='+p.name+' 按钮='+btnFound+'('+btnText+') disabled '+before+'->'+after1+'->'+after2+' 停用按钮总数='+qa('[data-act="grp-person-disable"]').length+' canManage='+(typeof canManagePeople==='function'?canManagePeople():'?')+' 页面含员工名='+document.body.innerText.includes(p.name)+' people数='+people.length+' toast1='+toast1}})()`);

 /* ---- 桌台 T076/T077/R019切桌隔离 ---- */
 await run('T076-repeat-open',`(async()=>{${H}
  let t=S.tables.find(x=>x.type==='散台')||S.tables[0];
  t.status='busy';t.people=3;t.deposit=50;t.openedAt='10:00';
  t.order=[{key:'r1k1',dishId:'',name:'回锅肉',price:42,qty:1,note:'',status:'sent'}];
  openTableModal(t);await sleep(200);
  setV('#ot-people','9');setV('#ot-deposit','999');
  clickAct('open-table',t.id);await sleep(300);
  return{pass:t.people===3&&t.deposit===50&&t.openedAt==='10:00'&&t.order.length===1,
   info:'人数3->'+t.people+' 押金50->'+t.deposit+' openedAt10:00->'+t.openedAt+
    ' 订单道数='+t.order.length+' toast='+toast()}})()`);
 await run('T077-zero-empty',`(async()=>{${H}
  let t=S.tables.filter(x=>x.type==='散台')[1]||S.tables[1];
  t.status='free';t.people=0;t.deposit=0;t.order=[];t.memberId='';
  openTableModal(t);await sleep(200);
  setV('#ot-people','0');setV('#ot-deposit','0');
  clickAct('open-table',t.id);await sleep(300);
  const people=t.people,status=t.status,orderAfterOpen=t.order.map(i=>i.name+':'+i.price);
  t.order=[];checkoutModal(t.order,'table',t.name,0,t.id);await sleep(200);
  const coOpen=!!q('#co-detail');
  return{pass:status==='busy'&&people>=1&&!coOpen,
   info:'0人开台后人数='+people+' 状态='+status+' 开台自动入单='+orderAfterOpen+' 空单结账窗开='+coOpen+' toast='+toast()}})()`);
 await run('R019-switch-table',`(async()=>{${H}
  const ts=S.tables.filter(x=>x.type==='散台');
  const a=ts[0],b=ts[1];
  a.status='busy';a.people=2;a.order=[{key:'r1a',dishId:'',name:'回锅肉',price:42,qty:1,status:'sent'}];
  b.status='busy';b.people=2;b.order=[{key:'r1b',dishId:'',name:'麻婆豆腐',price:28,qty:1,status:'sent'}];
  curTable=a.id;view='biz';render();await sleep(300);
  const txtA=document.body.innerText.includes('回锅肉');
  curTable=b.id;render();await sleep(300);
  const bHasA=a.order.some(i=>i.name==='麻婆豆腐')||b.order.some(i=>i.name==='回锅肉');
  curTable=a.id;render();await sleep(300);
  return{pass:txtA&&!bHasA&&a.order.length===1&&b.order.length===1,
   info:'A单='+a.order.map(i=>i.name)+' B单='+b.order.map(i=>i.name)+' 串单='+bHasA}})()`);

 /* ---- T089/T091 包间结账落账 ---- */
 await run('T089-T091-checkout',`(async()=>{${H}
  let room=S.tables.find(x=>x.type==='包间');
  if(!room){room={id:'r1room',name:'R1包间',type:'包间',seats:10,status:'busy',people:2,deposit:0,order:[]};S.tables.push(room)}
  room.status='busy';room.people=0;room.memberId='';room.deposit=0;
  const rice=S.dishes.find(d=>d.name==='米饭')||{id:'',price:3};
  room.order=[{key:'r1rice',dishId:rice.id,name:'米饭',price:3,qty:1,note:'',status:'sent'}];
  const billsBefore=S.bills.length;
  checkoutModal(room.order,'table',room.name,0,room.id);await sleep(300);
  const calc=coCalc();coRecalc();await sleep(100);
  const detail=(q('#co-detail')||{}).innerText||'';
  clickAct('co-confirm');await sleep(700);
  const bill=S.bills[0];
  return{pass:calc.roomFee===30&&calc.minTopup===297&&calc.payable===330&&
    S.bills.length===billsBefore+1&&Math.round(bill.paid*100)===33000&&bill.roomFee===30&&bill.minTopup===297,
   info:'roomFee='+calc.roomFee+' minTopup='+calc.minTopup+' payable='+calc.payable+
    ' 明细含包间费='+/包间费/.test(detail)+' 低消补差='+/低消补差/.test(detail)+
    ' 账单paid='+(bill&&bill.paid)+'分='+(bill&&Math.round(bill.paid*100))+' 桌后='+room.status}})()`);

 /* ---- T098 分单 ---- */
 await run('T098-split',`(async()=>{${H}
  let t=S.tables.filter(x=>x.type==='散台')[2]||S.tables[2];
  t.status='busy';t.people=0;t.memberId='';t.deposit=40;
  t.order=[{key:'r1s1',dishId:'',name:'宫保鸡丁',price:42,qty:1,status:'sent'},
           {key:'r1s2',dishId:'',name:'麻婆豆腐',price:28,qty:1,status:'sent'},
           {key:'r1s3',dishId:'',name:'米饭',price:3,qty:1,status:'sent'}];
  checkoutModal(t.order,'table',t.name,40,t.id);await sleep(300);
  const splitOn=q('#co-split-on');if(splitOn){splitOn.checked=true;
   splitOn.dispatchEvent(new Event('change',{bubbles:true}))}
  await sleep(200);
  qa('.co-split-item').forEach(c=>{c.checked=(c.value!=='r1s3');
   c.dispatchEvent(new Event('change',{bubbles:true}))});
  await sleep(200);
  const calc=coCalc();
  const billsBefore=S.bills.length;
  clickAct('co-confirm');await sleep(700);
  const bill=S.bills[0];
  const remain=t.order.map(i=>i.name);
  return{pass:S.bills.length===billsBefore+1&&bill.split===true&&
    Math.round(bill.paid*100)===7000&&Math.round(bill.depositUsed*100)===4000&&remain.join()=== '米饭'&&t.status==='busy',
   info:'calc sub='+calc.sub+' payable='+calc.payable+' depositUsed='+calc.depositUsed+
    ' 账单paid='+bill.paid+' depositUsed='+bill.depositUsed+' split='+bill.split+
    ' 桌剩='+remain+' 押金剩='+t.deposit+' 状态='+t.status}})()`);

 /* ---- R021 结账账单bizDate ---- */
 await run('R021-bill-bizdate',`(async()=>{${H}
  const old=S.settings.bizDayCutoff;S.settings.bizDayCutoff='23:59';
  let t=S.tables.filter(x=>x.type==='散台')[3]||S.tables[3];
  t.status='busy';t.people=0;t.memberId='';t.deposit=0;
  t.order=[{key:'r1bz',dishId:'',name:'米饭',price:3,qty:1,status:'sent'}];
  checkoutModal(t.order,'table',t.name,0,t.id);await sleep(300);
  clickAct('co-confirm');await sleep(700);
  const bill=S.bills[0];S.settings.bizDayCutoff=old;
  return{pass:!!bill&&bill.bizDate&&bill.bizDate!==bill.date,
   info:'bill.date='+bill.date+' bizDate='+bill.bizDate+' paid='+bill.paid}})()`);

 /* ---- 保存刷新持久化(T057/T063/T089证据重载) ---- */
 await A.ev(`(async()=>{if(typeof flushSave==='function')await flushSave();
  if(typeof save==='function')save();return 1})()`);
 await sleep(800);
 await A.send('Page.reload');await sleep(4000);
 await run('RELOAD-persist',`(async()=>{${H}
  const code=S.dishes.filter(d=>String(d.barcode||'').toLowerCase()==='r1code1').length;
  const rec=S.recipes.filter(r=>r.dish==='R1配方菜改名').length;
  const roomBill=S.bills.find(b=>b.roomFee===30&&b.minTopup===297);
  return{pass:code===1&&rec===1&&!!roomBill,
   info:'重载后同码菜='+code+' 新名配方='+rec+' 包间账单='+(roomBill?roomBill.paid:null)}})()`);

 /* ---- T107/T108/T110 双页 ---- */
 const newTarget=await (await fetch(
  'http://127.0.0.1:19401/json/new?about:blank',{method:'PUT'})).json();
 const B=await mkClient(newTarget);
 await B.send('Page.navigate',{url});for(let i=0;i<30;i++){await sleep(500);try{if(await B.ev(`typeof S!=='undefined'&&!!S.tables`))break}catch(e){}}
 // A加菜保存, B重载应看到(T107同桌两人先后)
 const t107a=await A.ev(`(async()=>{${H}
  const t=S.tables.filter(x=>x.type==='散台')[0];
  t.status='busy';t.people=2;
  t.order=[{key:'r1t107a',dishId:'',name:'回锅肉',price:42,qty:1,status:'sent'}];
  if(typeof flushSave==='function')await flushSave();save();await sleep(600);
  return t.id})()`);
 await B.send('Page.reload');await sleep(4000);
 const t107b=await B.ev(`(()=>{const t=S.tables.find(x=>x.id===${JSON.stringify(t107a)});
  return t?t.order.map(i=>i.name):null})()`);
 results.push({name:'T107-two-page-seq',pass:!!t107b&&t107b.includes('回锅肉'),
  info:'A加回锅肉保存 B重载同桌订单='+JSON.stringify(t107b)});
 console.log(results[results.length-1].pass?'PASS':'FAIL','T107-two-page-seq',
  results[results.length-1].info);
 // T108 双终端同时加菜: A/B都已加载, A加冰粉保存, B(旧数据)加麻婆豆腐保存
 await A.ev(`(async()=>{${H}
  const t=S.tables.find(x=>x.id===${JSON.stringify(t107a)});
  t.order.push({key:'r1t108a',dishId:'',name:'冰粉',price:10,qty:1,status:'sent'});
  if(typeof flushSave==='function')await flushSave();save();await sleep(600);return 1})()`);
 const t108b=await B.ev(`(async()=>{${H}
  const t=S.tables.find(x=>x.id===${JSON.stringify(t107a)});
  t.order.push({key:'r1t108b',dishId:'',name:'麻婆豆腐',price:28,qty:1,status:'sent'});
  if(typeof flushSave==='function')await flushSave();save();await sleep(800);
  return{order:t.order.map(i=>i.name),toast:toast(),
   banner:document.body.innerText.includes('另一窗口')||document.body.innerText.includes('停止覆盖')}})()`);
 await A.send('Page.reload');await sleep(4000);
 const t108final=await A.ev(`(()=>{const t=S.tables.find(x=>x.id===${JSON.stringify(t107a)});
  return t?t.order.map(i=>i.name):null})()`);
 const t108pass=!!t108final&&t108final.includes('冰粉')&&t108final.includes('麻婆豆腐');
 results.push({name:'T108-dual-add',pass:t108pass,
  info:'B保存后B单='+JSON.stringify(t108b)+' A重载最终='+JSON.stringify(t108final)});
 console.log(t108pass?'PASS':'FAIL','T108-dual-add',results[results.length-1].info);
 // T110 断网/崩溃: 加菜后立即关B页, A重载看是否保留; 再A加菜立即reload
 await A.ev(`(async()=>{${H}
  const t=S.tables.find(x=>x.id===${JSON.stringify(t107a)});
  if(!t.order.some(i=>i.name==='米饭'))
   t.order.push({key:'r1t110',dishId:'',name:'米饭',price:3,qty:1,status:'sent'});
  save();return t.order.map(i=>i.name)})()`);
 await A.send('Page.reload');await sleep(4000);
 const t110=await A.ev(`(()=>{const t=S.tables.find(x=>x.id===${JSON.stringify(t107a)});
  return t?t.order.map(i=>i.name):null})()`);
 results.push({name:'T110-reload',pass:!!t110&&t110.includes('米饭'),
  info:'加米饭save后立即重载订单='+JSON.stringify(t110)});
 console.log(results[results.length-1].pass?'PASS':'FAIL','T110-reload',
  results[results.length-1].info);

 console.log('\nSUMMARY',results.filter(r=>r.pass).length,'/',results.length,
  'pageerrors A='+A.errors.length+' B='+B.errors.length,
  JSON.stringify(A.errors.slice(0,3)));
 fs.writeFileSync(path.join(__dirname,'R1-ui-result.json'),
  JSON.stringify({results,errorsA:A.errors,errorsB:B.errors},null,1));
 A.ws.close();B.ws.close();chrome.kill();
}
main().catch(e=>{console.error(e);chrome.kill();process.exit(1)});
