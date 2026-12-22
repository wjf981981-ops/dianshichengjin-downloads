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
 const srv=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(path.join(APP,'index.html')).pipe(res);});
 await new Promise(r=>srv.listen(19472,'127.0.0.1',r));
 const profile='/tmp/r8-profile-19471c';fs.rmSync(profile,{recursive:true,force:true});
 const c=await launch(19471,profile);
 await c.send('Page.addScriptToEvaluateOnNewDocument',{source:"try{sessionStorage.setItem('dscj_test_mode','1');sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
 await c.send('Page.navigate',{url:'http://127.0.0.1:19472/index.html'});await sleep(3500);
 const F=await c.ev(`(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const q=s=>document.querySelector(s);const toast=()=>((q('#toast')||{}).textContent||'');
  const t=S.tables[1];t.status='busy';t.people=0;t.memberId='';t.deposit=0;
  t.order=[{key:'cb1',dishId:'',name:'组合菜',price:99.99,qty:1,note:'',status:'sent'}];
  view='biz';curTable=t.id;sentViewTable='';render();await sleep(300);
  checkoutModal(t.order,'table',t.name,0,t.id);await sleep(300);
  const on=q('#co-combo-on');on.checked=true;on.dispatchEvent(new Event('change',{bubbles:true}));await sleep(150);
  const set=(id,v)=>{const e=q('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};
  set('co-combo-m1','现金');set('co-combo-a1','50');set('co-combo-m2','刷卡');set('co-combo-a2','49.99');
  set('co-received','50');await sleep(200);
  const before={bills:S.bills.length,calc:coCalc(),method:co.method,toast:toast(),
   m1:q('#co-combo-m1').value,a1:q('#co-combo-a1').value,m2:q('#co-combo-m2').value,a2:q('#co-combo-a2').value,
   received:(q('#co-received')||{}).value};
  q('#co-confirm-btn').click();await sleep(600);
  const bill=S.bills[0];
  const after={bills:S.bills.length,toast:toast(),bill:{paid:bill.paid,method:bill.method,label:bill.label,comboPays:bill.comboPays}};
  let refund=null;
  if(S.bills.length>before.bills){
   // 退1件中的部分: 用sel退qty无法退33.33, 改构造3件菜组合单再退1件
   applyBillVoid(bill,[{idx:0,qty:1}],()=>{});await sleep(300);
   refund={paid:bill.paid,refundAmt:bill.refundAmt,refundPays:bill.refundPays,comboPays:bill.comboPays,voided:bill.voided,toast:toast()};
  }
  // 第二单: 3件x33.33组合付, 退1件验分渠道
  const t2=S.tables[2];t2.status='busy';t2.people=0;t2.memberId='';t2.deposit=0;
  t2.order=[{key:'cb2',dishId:'',name:'组合菜2',price:33.33,qty:3,note:'',status:'sent'}];
  view='biz';curTable=t2.id;sentViewTable='';render();await sleep(300);
  checkoutModal(t2.order,'table',t2.name,0,t2.id);await sleep(300);
  const on2=q('#co-combo-on');on2.checked=true;on2.dispatchEvent(new Event('change',{bubbles:true}));await sleep(150);
  set('co-combo-m1','现金');set('co-combo-a1','50');set('co-combo-m2','刷卡');set('co-combo-a2','49.99');
  set('co-received','50');await sleep(200);const b2before=S.bills.length;
  q('#co-confirm-btn').click();await sleep(600);
  const bill2=S.bills[0];
  const second={delta:S.bills.length-b2before,toast:toast(),paid:bill2.paid,method:bill2.method,comboPays:bill2.comboPays};
  if(second.delta>0){applyBillVoid(bill2,[{idx:0,qty:1}],()=>{});await sleep(300);
   second.afterRefund={paid:bill2.paid,refundAmt:bill2.refundAmt,refundPays:bill2.refundPays,comboPays:bill2.comboPays,toast:toast()};}
  return{before,after,refund,second}})()`);
 console.log(JSON.stringify(F,null,1));
 fs.writeFileSync(path.join(__dirname,'R8-ui3-results.json'),JSON.stringify(F,null,1));
 c.ws.close();c.chrome.kill();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
