'use strict';
/* FG UI真测: T778积分批次/T749单调营业日/T723+T750时区/T803备份强提示 + 截图画圈
   CDP 19571 HTTP 19572 profile .fgtmp/ui-profile */
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),{spawn}=require('child_process');
const HOME=os.homedir();const APP=path.join(HOME,'workspace/.dscj-build/app');
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const exe=path.join(HOME,'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const srv=http.createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  fs.createReadStream(path.join(APP,'index.html')).pipe(res);});
 await new Promise(r=>srv.listen(19572,'127.0.0.1',r));
 const profile=path.join(__dirname,'.fgtmp','ui-profile');
 fs.rmSync(profile,{recursive:true,force:true});
 const chrome=spawn(exe,['--no-sandbox','--disable-gpu','--remote-debugging-port=19571',
  '--user-data-dir='+profile,'--window-size=1400,1000','about:blank'],{stdio:'ignore'});
 let targets=null;
 for(let i=0;i<60;i++){try{targets=await(await fetch('http://127.0.0.1:19571/json')).json();break}catch(e){await sleep(200)}}
 const page=targets.find(t=>t.type==='page');
 const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map();const errors=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);
  if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}
  if(d.method==='Runtime.exceptionThrown')errors.push(String((d.params.exceptionDetails.exception||{}).description||d.params.exceptionDetails.text).slice(0,300))};
 const send=(method,params)=>new Promise(r=>{const i=++id;pending.set(i,r);ws.send(JSON.stringify({id:i,method,params:params||{}}))});
 const ev=async expr=>{const d=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
  if(d.result.exceptionDetails)throw new Error(JSON.stringify(d.result.exceptionDetails).slice(0,1200));
  return d.result.result.value};
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:"try{sessionStorage.setItem('dscj_test_mode','1');sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
 await send('Page.navigate',{url:'http://127.0.0.1:19572/index.html'});
 for(let i=0;i<100;i++){await sleep(200);
  try{if(await ev(`typeof S!=='undefined'&&S&&document.body.innerText.length>50`))break}catch(e){}}
 await sleep(2000);
 const R={errors};
 const shot=async(name,selector)=>{
  await ev(`(()=>{document.querySelectorAll('.fg-circle').forEach(e=>e.remove());
   const el=document.querySelector(${JSON.stringify(selector)});if(!el)return 'no-el';
   el.scrollIntoView({block:'center'});
   const r=el.getBoundingClientRect();const d=document.createElement('div');
   d.className='fg-circle';
   d.style.cssText='position:fixed;z-index:999999;pointer-events:none;border:4px solid #e60023;border-radius:50%;'
    +'left:'+(r.left-14)+'px;top:'+(r.top-14)+'px;width:'+(r.width+28)+'px;height:'+(r.height+28)+'px';
   document.body.appendChild(d);return r.width+'x'+r.height})()`);
  await sleep(350);
  const d=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(SHOTS,name),Buffer.from(d.result.data,'base64'));
  await ev(`document.querySelectorAll('.fg-circle').forEach(e=>e.remove())`);
 };
 R.boot=await ev(`({members:S.members.length,dishes:S.dishes.length,tz:clockGuardTz(),
   bizToday:bizToday(),today:today(),guard:window._clockGuard||null})`);
 // S 字段类型清单(核对 db FIELD_ARRAY/FIELD_OBJECT 不误拒)
 R.stateTypes=await ev(`Object.fromEntries(Object.keys(S).map(k=>[k,Array.isArray(S[k])?'array':S[k]===null?'null':typeof S[k]]))`);
 // ---- T778 积分批次 ----
 R.T778=await ev(`(()=>{
  ensureMemberCfg();S.memberRules.pointsValidDays=365;
  const m={id:'fg-m1',name:'批次测试',phone:'13800009999',cardNo:'900001',level:S.memberLevels[0].name,
   balance:0,points:0,pointsDebt:0,totalSpent:0,joinedAt:localToday(),coupons:[],tags:[],cards:[]};
  S.members.unshift(m);
  m.points+=1000;memberLedger(m,'消费积分',0,1000,'第一批');
  m.pointsBatches[0].earnedAt='2025-01-01';m.pointsBatches[0].expireAt='2025-12-31'; // 第一批已过期
  m.points+=500;memberLedger(m,'消费积分',0,500,'第二批');
  const afterEarn={points:m.points,batches:m.pointsBatches.map(b=>({remain:b.remain,expireAt:b.expireAt,source:b.source}))};
  m.points-=300;memberLedger(m,'积分抵扣',0,-300,'FIFO先扣最早到期');
  const afterSpend={points:m.points,batches:m.pointsBatches.map(b=>({remain:b.remain,expireAt:b.expireAt}))};
  const expiredMembers=memPointsExpireCheck(false);
  const afterExpire={points:m.points,expiredMembers,
   batches:m.pointsBatches.map(b=>({remain:b.remain,expireAt:b.expireAt})),
   expireLedger:S.memberLedger.filter(x=>x.memberId===m.id&&x.type==='积分过期').map(x=>({points:x.points,note:x.note}))};
  m.pointsDebt=400;m.points+=500;memberLedger(m,'消费积分',0,500,'欠分抵扣后净得100');
  const afterDebt={points:m.points,pointsDebt:m.pointsDebt,
   batches:m.pointsBatches.map(b=>({remain:b.remain,expireAt:b.expireAt})),
   batchSum:pointsBatchSum(m),pointsExpireAt:m.pointsExpireAt};
  save();return{afterEarn,afterSpend,afterExpire,afterDebt}})()`);
 await ev(`view='members';render();showMemberDetail('fg-m1')`);
 await sleep(600);
 R.T778.detailHasBatches=await ev(`!!document.querySelector('#points-batches')`);
 await shot('FG-T778-points-batches.png','#points-batches');
 await ev(`closeModal()`);
 // ---- T723/T750 时区变化 ----
 R.T723=await ev(`(()=>{
  S.clockGuard={maxBizDate:bizToday(),tz:'America/New_York',ackedTz:'',offsetMin:-300};
  localStorage.setItem('dscj_clock_guard',JSON.stringify(S.clockGuard));
  const g=clockGuardCheck();
  return{tz:g.tz,tzChanged:g.tzChanged,offsetSuspect:g.offsetSuspect,issues:g.issues,
   banner:!!document.querySelector('#clock-guard-banner')}})()`);
 await sleep(300);
 await shot('FG-T723-timezone.png','#clock-guard-banner');
 R.T750ack=await ev(`(()=>{const b=document.querySelector('[data-act="clock-guard-ack"]');
  if(b)b.click();return{clicked:!!b,bannerAfter:!!document.querySelector('#clock-guard-banner'),
   guard:S.clockGuard,expectedTz:S.settings&&S.settings.expectedTz}})()`);
 // ---- T749 调回过去日期: 高水位=营业日+2天模拟已记账后调表 ----
 R.T749=await ev(`(()=>{
  const d=new Date(bizToday()+'T12:00:00');d.setDate(d.getDate()+2);
  const max=fmtLocalDate(d);
  S.clockGuard.maxBizDate=max;
  localStorage.setItem('dscj_clock_guard',JSON.stringify(S.clockGuard));
  const g=clockGuardCheck();
  return{bizToday:bizToday(),maxBizDate:max,today:today(),rollback:g.rollback,
   issues:g.issues,banner:!!document.querySelector('#clock-guard-banner'),
   logHit:(S.logs||[]).some(x=>x.act==='时钟/时区告警')}})()`);
 await sleep(300);
 await shot('FG-T749-clock-rollback.png','#clock-guard-banner');
 // 恢复正常高水位, 后续备份测试不受横幅干扰
 await ev(`S.clockGuard.maxBizDate=bizToday();
  localStorage.setItem('dscj_clock_guard',JSON.stringify(S.clockGuard));clockGuardCheck();render()`);
 // ---- T803 JSON备份强提示: 真文件选择路径 ----
 R.T803=await ev(`(async()=>{
  const payload=backupPayload('full');
  const membersBefore=S.members.length;
  // 渲染设置页找 backup-file 输入(找不到则临时挂一个同 id 输入走同一 change 处理)
  let inp=document.querySelector('#backup-file');
  if(!inp){inp=document.createElement('input');inp.type='file';inp.id='backup-file';
   inp.style.display='none';document.body.appendChild(inp)}
  const file=new File([JSON.stringify(payload)],'fg-backup.json',{type:'application/json'});
  const dt=new DataTransfer();dt.items.add(file);inp.files=dt.files;
  inp.dispatchEvent(new Event('change',{bubbles:true}));
  await new Promise(r=>setTimeout(r,800));
  const modal=document.querySelector('#modalBox');
  return{membersBefore,includesMembers:payload.includesMembers,note:payload.note,
   modalText:modal?modal.innerText.slice(0,600):'',
   warn:!!document.querySelector('#backup-no-member-warn'),
   nomemberBox:!!document.querySelector('#backup-import-nomember')}})()`);
 await sleep(400);
 await shot('FG-T803-backup-warn.png','#backup-no-member-warn');
 // 不勾选点确认 -> 拦截; 勾选后确认 -> 恢复报告弹窗
 R.T803.blocked=await ev(`(async()=>{
  const conf=document.querySelector('#backup-import-confirm');if(conf)conf.checked=true;
  const btn=document.querySelector('[data-act="backup-import-do"]');
  if(btn)btn.click();await new Promise(r=>setTimeout(r,400));
  return{stillModal:!!document.querySelector('#backup-import-nomember'),
   toast:(document.querySelector('#toast')||{}).innerText||document.body.innerText.slice(0,200)}})()`);
 R.T803.imported=await ev(`(async()=>{
  const box=document.querySelector('#backup-import-nomember');if(box)box.checked=true;
  const conf=document.querySelector('#backup-import-confirm');if(conf)conf.checked=true;
  const pw=document.querySelector('#backup-import-pw');
  const btn=document.querySelector('[data-act="backup-import-do"]');
  if(btn)btn.click();await new Promise(r=>setTimeout(r,1200));
  return{hasPw:!!pw,report:window._lastImportReport||null,
   reportModal:!!document.querySelector('#import-report'),
   reportText:(document.querySelector('#import-report')||{}).innerText||'',
   membersAfter:S.members.length}})()`);
 await sleep(400);
 if(R.T803.imported.reportModal)await shot('FG-T803-import-report.png','#import-report');
 R.errors=errors;
 fs.writeFileSync(path.join(__dirname,'FG-ui-results.json'),JSON.stringify(R,null,1));
 console.log(JSON.stringify(R,null,1));
 ws.close();chrome.kill();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
