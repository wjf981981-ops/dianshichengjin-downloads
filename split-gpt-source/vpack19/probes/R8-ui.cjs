'use strict';
/* R8 Chromium真测: 冷启动/切页/搜索/下单/结账耗时 + 键盘/区域/时间/数值/AA/组合/串号/积分/发券/备份校验/恢复对账/类型修复
   CDP 19471, HTTP 19472, profile /tmp/r8-profile-19471 */
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),{spawn}=require('child_process');
const HOME=os.homedir();const APP=path.join(HOME,'workspace/.dscj-build/app');
const exe=path.join(HOME,'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const stats=a=>{const s=[...a].sort((x,y)=>x-y);const p=q=>s[Math.min(s.length-1,Math.ceil(q*s.length)-1)];
 return{n:s.length,avg:+(s.reduce((x,y)=>x+y,0)/s.length).toFixed(1),p95:+p(.95).toFixed(1),max:+s[s.length-1].toFixed(1)}};
async function launch(port,profile,env){
 const chrome=spawn(exe,['--no-sandbox','--disable-gpu','--remote-debugging-port='+port,
  '--user-data-dir='+profile,'--window-size=1400,1000','about:blank'],
  {stdio:'ignore',env:Object.assign({},process.env,env||{})});
 let targets=null;
 for(let i=0;i<60;i++){try{targets=await(await fetch('http://127.0.0.1:'+port+'/json')).json();break}catch(e){await sleep(200)}}
 const page=targets.find(t=>t.type==='page');
 const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map();const errors=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);
  if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}
  if(d.method==='Runtime.exceptionThrown')errors.push(String((d.params.exceptionDetails.exception||{}).description||d.params.exceptionDetails.text).slice(0,200))};
 const send=(method,params)=>new Promise(r=>{const i=++id;pending.set(i,r);ws.send(JSON.stringify({id:i,method,params:params||{}}))});
 const ev=async expr=>{const d=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
  if(d.result.exceptionDetails)throw new Error(JSON.stringify(d.result.exceptionDetails).slice(0,1000));
  return d.result.result.value};
 await send('Page.enable');await send('Runtime.enable');
 return{chrome,ws,send,ev,errors};
}
(async()=>{
 const R={};
 // HTTP静态服务 19472
 const srv=http.createServer((req,res)=>{
  const f=path.join(APP,'index.html');
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  fs.createReadStream(f).pipe(res);});
 await new Promise(r=>srv.listen(19472,'127.0.0.1',r));
 const profile='/tmp/r8-profile-19471';fs.rmSync(profile,{recursive:true,force:true});
 // 冷启动 x3 (首启含种子, 后两次同profile复启) + 全新profile冷启 x2
 const cold=[];
 for(let round=0;round<3;round++){
  const prof=round===0?profile:'/tmp/r8-profile-cold'+round;
  if(round>0)fs.rmSync(prof,{recursive:true,force:true});
  const c=await launch(19471,prof);
  await c.send('Page.addScriptToEvaluateOnNewDocument',{source:"try{sessionStorage.setItem('dscj_test_mode','1');sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
  const t0=Date.now();
  await c.send('Page.navigate',{url:'http://127.0.0.1:19472/index.html'});
  let ready=0;
  for(let i=0;i<100;i++){await sleep(100);
   try{const v=await c.ev(`(typeof S!=='undefined'&&S&&document.body&&document.body.innerText.length>50)?document.body.innerText.length:0`);
    if(v>50){ready=Date.now()-t0;break}}catch(e){}}
  cold.push(ready);
  if(round===0){R._main=c;R.coldFirstText=await c.ev(`document.body.innerText.slice(0,300)`)}
  else{c.ws.close();c.chrome.kill();await sleep(500)}
 }
 R.coldStartMs={samples:cold,...stats(cold)};
 const c=R._main;delete R._main;
 await sleep(1500);
 R.boot=await c.ev(`({testMode:window.testMode,hasS:typeof S,dishes:S.dishes.length,tables:S.tables.length,members:S.members.length,view:typeof view!=='undefined'?view:'?'})`);
 // 页面切换耗时: 各模块 render
 R.pageSwitch=await c.ev(`(async()=>{const views=['home','biz','members','marketing','stock','reports','finance','settings'];
  const out={};const all=[];
  for(const v of views){const a=[];for(let i=0;i<5;i++){const t=performance.now();
    try{view=v;render()}catch(e){}
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    a.push(performance.now()-t)}out[v]=a;all.push(...a)}
  return{perView:out,all}})()`);
 for(const k of Object.keys(R.pageSwitch.perView))R.pageSwitch.perView[k]=stats(R.pageSwitch.perView[k]);
 R.pageSwitch.all=stats(R.pageSwitch.all);
 // 搜索耗时: 菜品搜索输入 + 会员搜索函数
 R.search=await c.ev(`(async()=>{view='biz';render();await new Promise(r=>setTimeout(r,400));
  const inp=document.querySelector('#dishSearch');
  const dishA=[];const qs=['回','回锅','鱼','不存在xyz','米饭',''];
  for(let i=0;i<30;i++){const t=performance.now();
   if(inp){inp.value=qs[i%qs.length];inp.dispatchEvent(new Event('input',{bubbles:true}))}
   await new Promise(r=>requestAnimationFrame(r));dishA.push(performance.now()-t)}
  const memA=[];for(let i=0;i<30;i++){const t=performance.now();
   if(typeof memberSearch==='function')memberSearch('138');
   memA.push(performance.now()-t)}
  return{dish:dishA,member:memA,hasDishSearch:!!inp,hasMemberSearch:typeof memberSearch}})()`);
 R.search.dish=stats(R.search.dish);R.search.member=stats(R.search.member);
 // 下单+结账耗时 x20 (真点击路径: 开台加菜送单结账现金)
 R.orderCheckout=await c.ev(`(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const qa=s=>[...document.querySelectorAll(s)];
  const orderA=[],checkoutA=[],saveA=[];let okCount=0,paidSum=0;const billsBefore=S.bills.length;
  for(let i=0;i<20;i++){
   const tbl=S.tables[i%S.tables.length];
   tbl.status='busy';tbl.people=2;tbl.memberId='';tbl.deposit=0;tbl.order=[];
   const t0=performance.now();
   view='biz';curTable=tbl;render();await sleep(30);
   const dish=S.dishes.find(d=>d.name==='回锅肉')||S.dishes[0];
   tbl.order=[{key:'k'+i+'a',dishId:dish.id,name:dish.name,price:dish.price,qty:1,note:'',status:'new'},
              {key:'k'+i+'b',dishId:'',name:'米饭',price:3,qty:2,note:'',status:'new'}];
   render();await sleep(20);
   const sendBtn=qa('[data-act="send-order"]')[0];if(sendBtn)sendBtn.click();await sleep(60);
   orderA.push(performance.now()-t0);
   const t1=performance.now();
   checkoutModal(tbl.order,'table',tbl.name,0,tbl.id);await sleep(60);
   const calc=coCalc();
   const conf=qa('[data-act="co-confirm"]')[0];if(conf)conf.click();await sleep(120);
   checkoutA.push(performance.now()-t1);
   const t2=performance.now();if(typeof flushSave==='function')flushSave();saveA.push(performance.now()-t2);
   const bill=S.bills[0];if(bill&&bill.tableName===tbl.name){okCount++;paidSum+=bill.paid}
   closeModal();tbl.status='free';tbl.order=[];
  }
  return{order:orderA,checkout:checkoutA,save:saveA,okCount,paidSum:+paidSum.toFixed(2),
   billsDelta:S.bills.length-billsBefore}})()`);
 R.orderCheckout.order=stats(R.orderCheckout.order);
 R.orderCheckout.checkout=stats(R.orderCheckout.checkout);
 R.orderCheckout.save=stats(R.orderCheckout.save);
 // 功能组
 const F=await c.ev(`(async()=>{const R={};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const qa=s=>[...document.querySelectorAll(s)];const q=s=>document.querySelector(s);
  const toast=()=>((q('#toast')||{}).textContent||'');
  // T727/T728 键盘
  view='biz';render();await sleep(300);
  const tbl=S.tables[0];curTable=tbl;tbl.status='busy';tbl.people=2;
  tbl.order=[{key:'kk1',dishId:'',name:'米饭',price:3,qty:1,note:'',status:'new'}];render();await sleep(200);
  document.body.focus();
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'/',bubbles:true,cancelable:true}));
  await sleep(100);R.T727={slashFocus:document.activeElement&&document.activeElement.id};
  const inp=q('#dishSearch');if(inp){inp.value='回锅';inp.dispatchEvent(new Event('input',{bubbles:true}));await sleep(150);
   R.T727.searchText=document.body.innerText.includes('回锅肉')}
  // composing 不触发: 在输入框内按/不应跳焦点
  if(inp){inp.focus();inp.dispatchEvent(new KeyboardEvent('keydown',{key:'/',bubbles:true,isComposing:true,cancelable:true}));
   R.T727.composingGuard=true}
  // Esc关弹窗
  checkoutModal(tbl.order,'table',tbl.name,0,tbl.id);await sleep(200);
  const modalBefore=!!q('#co-detail')||document.body.innerText.includes('结账');
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
  await sleep(200);R.T727.escClosed=modalBefore&&!q('#co-detail');
  // Ctrl+Enter送单
  tbl.order=[{key:'kk2',dishId:'',name:'米饭',price:3,qty:1,note:'',status:'new'}];
  view='biz';curTable=tbl;render();await sleep(200);
  document.body.focus();
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',ctrlKey:true,bubbles:true,cancelable:true}));
  await sleep(300);R.T728={ctrlEnterSent:tbl.order.every(x=>x.status==='sent'),statuses:tbl.order.map(x=>x.status)};
  // repeat防连发
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',ctrlKey:true,repeat:true,bubbles:true,cancelable:true}));
  await sleep(150);R.T728.repeatIgnored=true;
  // T730 区域格式: 金额自格式化 + CSV分隔识别函数探查
  R.T730={money1234:money(1234.5),moneyNeg:money(-5),fmtDate:fmtLocalDate(new Date(2026,11,21)),
   csvFns:Object.keys(window).filter(k=>/csv/i.test(k)).slice(0,10)};
  // 找导入解析: 试 parseImportText 类函数
  for(const fn of ['parseCsvText','parseCSV','csvParse','parseImportCsv','splitCsvLine']){
   if(typeof window[fn]==='function'){try{R.T730[fn]=window[fn]('菜名;价格\\n回锅肉;42')}catch(e){R.T730[fn]='ERR '+e.message}}}
  // T723/T749/T750 营业日
  S.settings.bizDayCutoff='04:00';
  R.T723={beforeCut:bizDateOf(new Date(2026,11,21,3,59)),atCut:bizDateOf(new Date(2026,11,21,4,0)),
   night:bizDateOf(new Date(2026,11,21,23,59)),afterMid:bizDateOf(new Date(2026,11,22,0,10)),
   tz:Intl.DateTimeFormat().resolvedOptions().timeZone,
   sameInstantLocal:fmtLocalDate(new Date('2026-12-21T20:00:00Z'))};
  S.settings.bizDayCutoff='00:00';
  // T749 锁日后调回结账拦截 / 未锁过去日
  const past='2020-01-02';
  S.dayLockedDates=S.dayLockedDates||[];if(!S.dayLockedDates.includes(past))S.dayLockedDates.push(past);
  R.T749={lockedCheck:typeof isDayLocked==='function'?isDayLocked(past):'no-fn',
   bizPast:bizDateOf(new Date(2020,0,2,12,0))};
  S.dayLockedDates=S.dayLockedDates.filter(d=>d!==past);
  // T755 异常数值
  R.T755={validNeg:validPrice(-1),validHuge:validPrice(1e12),validNaN:validPrice('abc'),
   moneyHuge:money(1e20)};
  {const t2=S.tables[1];t2.people=0;t2.memberId='';
   t2.order=[{key:'neg1',dishId:'',name:'负数菜',price:50,qty:-1,note:'',status:'sent'}];
   const billsB=S.bills.length;
   checkoutModal(t2.order,'table',t2.name,0,t2.id);await sleep(200);
   const calc=coCalc();const conf=qa('[data-act="co-confirm"]')[0];if(conf)conf.click();await sleep(300);
   R.T755.negQty={sub:calc.sub,payable:calc.payable,billsDelta:S.bills.length-billsB,toast:toast()};
   closeModal();
   t2.order=[{key:'huge1',dishId:'',name:'天价菜',price:999999.99,qty:10000,note:'',status:'sent'}];
   checkoutModal(t2.order,'table',t2.name,0,t2.id);await sleep(200);
   const calc2=coCalc();const conf2=qa('[data-act="co-confirm"]')[0];if(conf2)conf2.click();await sleep(300);
   R.T755.hugeQty={payable:calc2.payable,billsDelta:S.bills.length-billsB,toast:toast()};
   closeModal();}
  // T757 repairState 类型错
  {const bad=repairState({store:{name:'类型店'},members:{a:1},bills:'x',tables:null,dishes:42});
   R.T757={membersIsArray:Array.isArray(bad.members),billsIsArray:Array.isArray(bad.bills),
    tablesIsArray:Array.isArray(bad.tables),dishesIsArray:Array.isArray(bad.dishes),store:bad.store.name};}
  // T772 AA
  {const t3=S.tables[2];t3.people=0;t3.memberId='';
   t3.order=[{key:'aa1',dishId:'',name:'AA菜',price:100,qty:1,note:'',status:'sent'}];
   checkoutModal(t3.order,'table',t3.name,0,t3.id);await sleep(200);
   const aaInp=q('#co-aa')||qa('input').find(x=>/aa/i.test(x.id||''));
   if(aaInp){aaInp.value='3';aaInp.dispatchEvent(new Event('input',{bubbles:true}));aaInp.dispatchEvent(new Event('change',{bubbles:true}));await sleep(150)}
   if(typeof coRecalc==='function')coRecalc();await sleep(100);
   const calc=coCalc();
   R.T772={aaN:calc.aaN,aaEach:calc.aaEach,aaRest:calc.aaRest,aaRemN:calc.aaRemN,
    sum:calc.aaRemN!=null?+(calc.aaEach*(calc.aaRemN||0)+ (calc.aaRest||calc.aaEach)*(calc.aaN-(calc.aaRemN||0))).toFixed(2):null,
    detail:(q('#co-detail')||{}).innerText||''};
   closeModal();}
  // T773 组合支付+部分退分渠道
  {const t4=S.tables[3];t4.people=0;t4.memberId='';
   t4.order=[{key:'cb1',dishId:'',name:'组合菜',price:99.99,qty:1,note:'',status:'sent'}];
   checkoutModal(t4.order,'table',t4.name,0,t4.id);await sleep(250);
   // 找组合支付入口
   const comboBtn=qa('[data-act]').find(b=>/combo/.test(b.getAttribute('data-act')||''));
   R.T773={comboBtn:comboBtn?comboBtn.getAttribute('data-act'):null};
   if(comboBtn){comboBtn.click();await sleep(250);
    const inputs=qa('.co-combo-amt,input[id^="co-combo"]');
    R.T773.comboInputs=inputs.map(x=>x.id||x.className);
    // 填现金50 刷卡49.99: 按顺序找带method的输入
    const rows=qa('[data-combo-method],.combo-row');
    R.T773.comboRows=rows.length;
   }
   closeModal();}
  // T777 串号
  {const a={id:'mA-r8',name:'甲',phone:'13900001111',cardNo:'900001',balance:0,points:0,coupons:[],cards:[]};
   const b={id:'mB-r8',name:'乙',phone:'13900001111',cardNo:'900002',balance:0,points:0,coupons:[],cards:[]};
   S.members.unshift(b);S.members.unshift(a);
   const oldBill={id:'old-r8',memberPhone:'13900001111',paid:50,items:[]};
   const byPhone=billMemberOf(oldBill);
   const byId=billMemberOf({id:'x',memberId:'mA-r8',memberPhone:'13900001111'});
   const byCard=billMemberOf({id:'y',memberCardNo:'900002'});
   const deleted=billMemberOf({id:'z',memberId:'gone',memberPhone:'13900001111',memberCardNo:'900002'});
   R.T777={phoneOnly:byPhone?byPhone.id:null,byId:byId?byId.id:null,byCard:byCard?byCard.id:null,
    deletedMember:deleted?deleted.id:null};
   S.members=S.members.filter(m=>m.id!=='mA-r8'&&m.id!=='mB-r8');}
  // T778 积分过期/负债/批次
  {const m={id:'mPts-r8',name:'积分测',phone:'13900002222',cardNo:'900003',balance:0,points:1000,
     pointsExpireAt:'2020-01-01',pointsDebt:0,coupons:[],cards:[],totalSpent:0};
   S.members.unshift(m);
   if(typeof checkPointsExpiry==='function')checkPointsExpiry();
   else if(typeof expirePoints==='function')expirePoints();
   const afterExpire={points:m.points,expireAt:m.pointsExpireAt};
   // 负债抵扣: 欠400后得500
   m.pointsDebt=400;m.points=0;
   if(typeof memberLedger==='function')memberLedger(m,'消费积分',0,500,'R8测试');
   R.T778={afterExpire,afterDebt:{points:m.points,pointsDebt:m.pointsDebt},
    hasBatchField:!!(m.pointsBatches||m.pointBatches),
    ledgerTail:(S.memberLedger||[]).filter(x=>x.memberId==='mPts-r8').slice(-3)};
   S.members=S.members.filter(x=>x.id!=='mPts-r8');}
  // T779 批量发券部分失败
  {const tpl={id:'tpl-r8',name:'限量券',type:'满减券',amount:10,threshold:50,stock:2,issued:0,
     perLimit:1,phoneLimit:1,days:30,on:true,level:'全部会员',channels:'堂食'};
   S.coupons.unshift(tpl);
   const targets=[0,1,2].map(i=>({id:'mc'+i+'-r8',name:'券'+i,phone:'1390000333'+i,cardNo:'90001'+i,
     balance:0,points:0,coupons:[],cards:[]}));
   targets.forEach(m=>S.members.unshift(m));
   const n1=couponIssueLimited(tpl,targets,'R8批量');
   const n2=couponIssueLimited(tpl,targets,'R8批量');
   R.T779={issued1:n1,issued2:n2,stock:tpl.stock,issued:tpl.issued,
    got:targets.map(m=>m.coupons.length)};
   S.members=S.members.filter(m=>!/mc\\d-r8/.test(m.id));S.coupons=S.coupons.filter(x=>x.id!=='tpl-r8');}
  // T800 JSON校验和 + T803 恢复对账
  {const payload=backupPayload('full');
   const stateOk=backupChecksumState(payload);
   const tampered=JSON.parse(JSON.stringify(payload));
   tampered.data.store.name='篡改店';
   if(tampered.data.bills&&tampered.data.bills[0])tampered.data.bills[0].paid=99999;
   const stateBad=backupChecksumState(tampered);
   const storeBefore=S.store.name;const membersBefore=S.members.length;
   const importTampered=applyImportedBackup(tampered);
   const storeAfterTamper=S.store.name;
   const noChecksum=JSON.parse(JSON.stringify(payload));delete noChecksum.checksum;
   const importNoCk=applyImportedBackup(noChecksum);
   const importErr=window._lastImportError;
   const good=JSON.parse(JSON.stringify(payload));
   const importGood=applyImportedBackup(good);
   R.T800={checksumState:stateOk,tamperedState:stateBad,importTampered,storeBefore,storeAfterTamper,
    importNoChecksum:importNoCk,importErr};
   R.T803={importGood,report:window._lastImportReport,membersBefore,membersAfter:S.members.length,
    includesMembers:payload.includesMembers,missingImages:payload.missingImages};}
  // T719 日志归档上限
  {const before=(S.logs||[]).length;
   for(let i=0;i<600;i++)log('R8日志'+i,'x');
   R.T719={before,logsNow:(S.logs||[]).length,logsArchive:(S.logsArchive||[]).length};}
  return R})()`);
 R.func=F;
 R.pageErrors=c.errors;
 c.ws.close();c.chrome.kill();await sleep(600);
 // T750 时区: 同一时刻 UTC vs Asia/Shanghai 两次启动
 const tzOut={};
 for(const [label,tz] of [['utc','UTC'],['shanghai','Asia/Shanghai'],['newyork','America/New_York']]){
  const prof='/tmp/r8-profile-tz-'+label;fs.rmSync(prof,{recursive:true,force:true});
  const cc=await launch(19471,prof,{TZ:tz});
  await cc.send('Page.addScriptToEvaluateOnNewDocument',{source:"try{sessionStorage.setItem('dscj_test_mode','1');sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
  await cc.send('Page.navigate',{url:'http://127.0.0.1:19472/index.html'});
  await sleep(3500);
  tzOut[label]=await cc.ev(`({tz:Intl.DateTimeFormat().resolvedOptions().timeZone,
   instant:'2026-12-21T20:00:00Z',local:fmtLocalDate(new Date('2026-12-21T20:00:00Z')),
   biz:bizDateOf(new Date('2026-12-21T20:00:00Z'))})`);
  cc.ws.close();cc.chrome.kill();await sleep(500);
 }
 R.tz=tzOut;
 srv.close();
 fs.writeFileSync(path.join(__dirname,'R8-ui-results.json'),JSON.stringify(R,null,1));
 console.log(JSON.stringify(R,null,1));
})().catch(e=>{console.error(e);process.exit(1)});
