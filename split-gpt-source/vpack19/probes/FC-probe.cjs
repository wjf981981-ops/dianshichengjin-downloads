'use strict';
// FC 修复复测: CDP 19521, 独立 profile
const fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process');
const exe=path.join(os.homedir(),'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const prof='/tmp/FC-profile-19521';
 fs.rmSync(prof,{recursive:true,force:true});
 const chrome=spawn(exe,['--no-sandbox','--disable-gpu','--remote-debugging-port=19521',
  '--user-data-dir='+prof,'--window-size=1440,1000','about:blank'],{stdio:'ignore'});
 try{
  let targets=null;
  for(let i=0;i<60;i++){try{targets=await(await fetch('http://127.0.0.1:19521/json')).json();break}catch(e){await sleep(200)}}
  if(!targets)throw new Error('CDP not up 19521');
  const ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0;const pend=new Map(),errors=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);
   if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)}
   if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails.text+' '+
    ((d.params.exceptionDetails.exception||{}).description||'').slice(0,300))};
  const send=(method,params)=>new Promise(r=>{const i=++id;pend.set(i,r);
   ws.send(JSON.stringify({id:i,method,params:params||{}}))});
  const ev=async expr=>{const res=await send('Runtime.evaluate',
   {expression:expr,awaitPromise:true,returnByValue:true});
   return res.result&&res.result.result&&res.result.result.value};
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.navigate',{url:'file:///home/hatch/workspace/.dscj-build/app/index.html'});
  await sleep(6000);
  const inpage=fs.readFileSync(path.join(__dirname,'FC-inpage.js'),'utf8');
  const res=await send('Runtime.evaluate',{expression:'('+inpage+')()',awaitPromise:true,returnByValue:true});
  const rr=res.result&&res.result.result;
  if(!rr||rr.subtype==='error'||res.result.exceptionDetails){
   console.log('EVAL ERROR',JSON.stringify(res.result.exceptionDetails||rr).slice(0,3000));
   process.exitCode=2;
  }else{
   const out=rr.value;out.pageerrors=errors;
   fs.writeFileSync(path.join(__dirname,'FC-results.json'),JSON.stringify(out,null,1));
   let pass=0,fail=0;
   for(const r of out.results){console.log((r.pass?'PASS':'FAIL'),r.id,r.ev.slice(0,600));r.pass?pass++:fail++}
   console.log('pageerrors',errors.length,errors.slice(0,5));
   console.log(`TOTAL ${pass} PASS ${fail} FAIL / ${out.results.length}`);
  }
  // 截图1: 交班弹窗按收银员拆现金画圈
  await ev(`(()=>{try{closeModal()}catch(e){}
   const TD=today();S.tables.forEach(t=>{t.status='free';t.order=[];delete t.link});S.holds=[];S.bills=[];S.handovers=[];S.handoversArchive=[];S.creditPayments=[];
   S.memberLedger=[{id:'s1',time:TD+' 10:00',type:'储值',amount:500,note:'现金储值',memberId:'m1'}];
   S.bills.push({id:'FC-S1',date:TD,bizDate:TD,time:'12:00',label:'A1',ctx:'table',method:'现金',paid:143,subtotal:200,cashier:'小王',discount:100,items:[]});
   S.bills.push({id:'FC-S2',date:TD,bizDate:TD,time:'12:10',label:'A1',ctx:'table',method:'会员余额',paid:50,subtotal:50,balUsed:50,_balInPaid:1,cashier:'小王',discount:100,items:[]});
   S.bills.push({id:'FC-S3',date:TD,bizDate:TD,time:'12:20',label:'A2',ctx:'table',method:'微信',paid:50,subtotal:50,cashier:'小李',discount:100,items:[]});
   handoverModal();return 'ok'})()`);
  await sleep(600);
  await ev(`(async()=>{const pv=document.querySelector('#ho-preview');if(pv)pv.scrollIntoView({block:'start'});await new Promise(r=>setTimeout(r,400));const root=document.querySelector('#ho-preview')||document.body;
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
   while(node=walker.nextNode()){const i=node.textContent.indexOf('按收银员');
    if(i>=0){const range=document.createRange();range.setStart(node,i);
     range.setEnd(node,node.textContent.length);
     const r=range.getBoundingClientRect();const ring=document.createElement('div');
     ring.style.cssText='position:fixed;left:'+(r.left-10)+'px;top:'+(r.top-8)+'px;width:600px;height:128px;border:5px solid red;border-radius:14px;z-index:999999;pointer-events:none';
     document.body.appendChild(ring);return 'ringed '+r.left+','+r.top}}
   return 'no'})()`);
  await sleep(400);
  let shot=await send('Page.captureScreenshot',{format:'png'});
  fs.mkdirSync(path.join(__dirname,'shots'),{recursive:true});
  fs.writeFileSync(path.join(__dirname,'shots/FC-handover-cashier-circled.png'),Buffer.from(shot.result.data,'base64'));
  // 截图2: 日结锁定快照已同步弹窗画圈
  await ev(`(()=>{try{closeModal()}catch(e){}
   const TD=today();S.tables.forEach(t=>{t.status='free';t.order=[];delete t.link});S.holds=[];S.bills=[{id:'FC-S9',date:TD,bizDate:TD,time:'12:00',label:'A1',ctx:'table',method:'现金',paid:0,subtotal:0,voided:true,voidedAmt:100,cashier:'小王',discount:100,items:[]}];
   S.creditPayments=[];S.memberLedger=[];
   const st=dayStats(TD);const snap={};Object.keys(st).forEach(k=>{if(k!=='bills')snap[k]=st[k]});
   S.dayCloses=[{id:'dcFC',date:TD,lockedAt:'23:30',auto:false,snapshot:snap,
    prevSnapshot:{paid:100,gross:100,orders:1},adjustedAt:'23:40',adjustReason:'老板退已锁单 FC-S9'}];
   S.dayLockedDates=[TD];dailyModal();return 'ok'})()`);
  await sleep(600);
  await ev(`(()=>{const root=document.querySelector('#modalBox')||document.body;
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node,best=null;
   while(node=walker.nextNode()){const i=node.textContent.indexOf('快照已同步');
    if(i>=0){const range=document.createRange();range.setStart(node,i);
     range.setEnd(node,Math.min(node.textContent.length,i+20));
     const r=range.getBoundingClientRect();
     if(r.top>0&&r.top<900){best=r;break}}}
   if(!best)return 'no';
   const ring=document.createElement('div');
   ring.style.cssText='position:fixed;left:'+(best.left-10)+'px;top:'+(best.top-8)+'px;width:560px;height:64px;border:5px solid red;border-radius:14px;z-index:999999;pointer-events:none';
   document.body.appendChild(ring);return 'ringed '+best.left+','+best.top})()`);
  await sleep(400);
  shot=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(__dirname,'shots/FC-dayclose-synced-circled.png'),Buffer.from(shot.result.data,'base64'));
  console.log('shots saved FC-handover-cashier-circled.png FC-dayclose-synced-circled.png');
  ws.close();
 }finally{chrome.kill()}
})().catch(e=>{console.error(e);process.exit(2)});
