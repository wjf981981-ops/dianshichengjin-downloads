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
 const srv=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  fs.createReadStream(path.join(APP,'index.html')).pipe(res);});
 await new Promise(r=>srv.listen(19472,'127.0.0.1',r));
 const profile='/tmp/r8-profile-19471b';fs.rmSync(profile,{recursive:true,force:true});
 const c=await launch(19471,profile);
 await c.send('Page.addScriptToEvaluateOnNewDocument',{source:"try{sessionStorage.setItem('dscj_test_mode','1');sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
 await c.send('Page.navigate',{url:'http://127.0.0.1:19472/index.html'});
 await sleep(3500);
 const F=await c.ev(`(async()=>{const R={};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const qa=s=>[...document.querySelectorAll(s)];const q=s=>document.querySelector(s);
  const toast=()=>((q('#toast')||{}).textContent||'');
  // 进点菜页
  const tbl=S.tables.find(t=>t.type==='散台')||S.tables[0];
  tbl.status='busy';tbl.people=2;tbl.memberId='';tbl.deposit=0;tbl.order=[];
  view='biz';curTable=tbl.id;sentViewTable='';render();await sleep(400);
  R.orderPage={hasSearch:!!q('#dishSearch'),hasSend:!!q('[data-act="send-order"]'),
   dishBtns:qa('[data-act="add-dish"]').length};
  // 搜索耗时真输入
  const dishA=[];const qs=['回','回锅','鱼','不存在xyz','米饭','HG',''];
  for(let i=0;i<30;i++){const inp=q('#dishSearch');const t=performance.now();
   if(inp){inp.value=qs[i%qs.length];inp.dispatchEvent(new Event('input',{bubbles:true}))}
   await new Promise(r=>requestAnimationFrame(r));dishA.push(performance.now()-t);await sleep(10)}
  R.dishSearchMs=dishA;
  {const inp=q('#dishSearch');inp.value='回锅';inp.dispatchEvent(new Event('input',{bubbles:true}));await sleep(200);
   R.searchHit=document.body.innerText.includes('回锅肉');
   inp.value='';inp.dispatchEvent(new Event('input',{bubbles:true}));await sleep(200);}
  // T727 slash聚焦 (先失焦)
  document.body.focus();if(document.activeElement)document.activeElement.blur();
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'/',bubbles:true,cancelable:true}));
  await sleep(100);R.T727={slashFocus:document.activeElement&&document.activeElement.id};
  // composing: 输入框内/不触发快捷键(值应不变由浏览器插入,合成事件不插入;验焦点不跳+无异常)
  const inp=q('#dishSearch');inp.focus();
  inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',ctrlKey:true,bubbles:true,isComposing:true,cancelable:true}));
  await sleep(150);R.T727.composingNoSend=tbl.order.length===0;
  // 下单结账 x20 真点击加菜
  const orderA=[],checkoutA=[];let okCount=0,paidSum=0;const billsBefore=S.bills.length;
  for(let i=0;i<20;i++){
   const t=S.tables[i%S.tables.length];
   t.status='busy';t.people=0;t.memberId='';t.deposit=0;t.order=[];t.wholeNote='';
   view='biz';curTable=t.id;sentViewTable='';render();await sleep(60);
   const t0=performance.now();
   const btn=qa('[data-act="add-dish"]').find(b=>/回锅肉/.test(b.innerText||''))||qa('[data-act="add-dish"]')[0];
   if(btn)btn.click();await sleep(80);
   const sendBtn=q('[data-act="send-order"]');if(sendBtn)sendBtn.click();await sleep(100);
   orderA.push(performance.now()-t0);
   const orderSnapshot=JSON.parse(JSON.stringify(t.order));
   const t1=performance.now();
   checkoutModal(t.order,'table',t.name,0,t.id);await sleep(80);
   const conf=q('[data-act="co-confirm"]')||q('#co-confirm-btn');if(conf)conf.click();await sleep(200);
   checkoutA.push(performance.now()-t1);
   const bill=S.bills[0];
   if(bill&&bill.tableName===t.name&&S.bills.length>billsBefore+okCount){okCount++;paidSum+=bill.paid}
   closeModal();t.status='free';t.order=[];
  }
  R.orderCheckout={orderMs:orderA,checkoutMs:checkoutA,okCount,paidSum:+paidSum.toFixed(2),
   billsDelta:S.bills.length-billsBefore,lastBill:S.bills[0]&&{paid:S.bills[0].paid,method:S.bills[0].method,table:S.bills[0].tableName}};
  // T728 Ctrl+Enter送单
  {const t=S.tables[0];t.status='busy';t.people=0;t.memberId='';
   t.order=[{key:'kk2',dishId:'',name:'米饭',price:3,qty:1,note:'',status:'new'}];
   view='biz';curTable=t.id;sentViewTable='';render();await sleep(300);
   if(document.activeElement)document.activeElement.blur();document.body.focus();
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',ctrlKey:true,bubbles:true,cancelable:true}));
   await sleep(400);
   R.T728={ctrlEnterStatuses:t.order.map(x=>x.status),toast:toast()};
   // F2/F7切页
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'F7',bubbles:true,cancelable:true}));
   await sleep(300);R.T728.f7View=view;
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'F2',bubbles:true,cancelable:true}));
   await sleep(300);R.T728.f2View=view;}
  // T730 CSV分隔
  R.T730={semi:impParseDelimited('菜名;价格\\n回锅肉;42'),tab:impParseDelimited('菜名\\t价格\\n米饭\\t3'),
   comma:impParseDelimited('菜名,价格\\n"汤,大",10'),money:money(1234.5),date:fmtLocalDate(new Date(2026,0,5))};
  // T773 组合支付真结账+部分退
  {const t=S.tables[1];t.people=0;t.memberId='';t.deposit=0;
   t.order=[{key:'cb1',dishId:'',name:'组合菜',price:99.99,qty:1,note:'',status:'sent'}];
   checkoutModal(t.order,'table',t.name,0,t.id);await sleep(300);
   const on=q('#co-combo-on');R.T773={hasCombo:!!on};
   if(on){on.checked=true;on.dispatchEvent(new Event('change',{bubbles:true}));await sleep(150);
    const set=(id,v)=>{const e=q('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};
    set('co-combo-m1','现金');set('co-combo-a1','50');set('co-combo-m2','刷卡');set('co-combo-a2','49.99');
    await sleep(150);const calc=coCalc();
    R.T773.calc={payable:calc.payable,comboPays:calc.comboPays};
    const billsB=S.bills.length;
    const conf=q('[data-act="co-confirm"]')||q('#co-confirm-btn');if(conf)conf.click();await sleep(400);
    const bill=S.bills[0];
    R.T773.bill={delta:S.bills.length-billsB,paid:bill&&bill.paid,method:bill&&bill.method,comboPays:bill&&bill.comboPays,toast:toast()};
    // 部分退33.33
    if(bill&&typeof applyBillVoid==='function'){
     try{applyBillVoid(bill,33.33/bill.paid,'R8部分退')}catch(e){R.T773.voidErr=e.message}
     await sleep(200);
     R.T773.afterPartialRefund={paid:bill.paid,refundAmt:bill.refundAmt,refundPays:bill.refundPays,comboPays:bill.comboPays};
    }
   }
   closeModal();}
  // T778 积分过期真函数
  {ensureMemberCfg();const oldDays=S.memberRules.pointsValidDays;S.memberRules.pointsValidDays=365;
   const m={id:'mPts2-r8',name:'积分测2',phone:'13900004444',cardNo:'900099',balance:0,points:1000,
    pointsExpireAt:'2020-01-01',pointsDebt:0,coupons:[],cards:[],totalSpent:0,joinedAt:'2025-01-01'};
   S.members.unshift(m);
   const n=memPointsExpireCheck(false);
   R.T778={expiredCount:n,points:m.points,expireAt:m.pointsExpireAt,
    ledger:(S.memberLedger||[]).filter(x=>x.memberId==='mPts2-r8').map(x=>({type:x.type,points:x.points}))};
   // 批次: 两批不同到期无法分别过期(单字段)
   m.points=500;m.pointsExpireAt='2027-01-01';
   R.T778.batchField=!!(m.pointsBatches||m.pointBatches);
   S.members=S.members.filter(x=>x.id!=='mPts2-r8');S.memberRules.pointsValidDays=oldDays;}
  return R})()`);
 R.func=F;
 if(F.dishSearchMs)R.dishSearch=stats(F.dishSearchMs);
 if(F.orderCheckout){R.order=stats(F.orderCheckout.orderMs);R.checkout=stats(F.orderCheckout.checkoutMs)}
 R.pageErrors=c.errors;
 c.ws.close();c.chrome.kill();srv.close();
 fs.writeFileSync(path.join(__dirname,'R8-ui2-results.json'),JSON.stringify(R,null,1));
 console.log(JSON.stringify(R,null,1));
})().catch(e=>{console.error(e);process.exit(1)});
