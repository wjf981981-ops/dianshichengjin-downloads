'use strict';
/* R1 UI2: T009/T010/T014强提示弹窗(桥桩注入) + T044操作记录日期 + R009缺图计数 + R010导入坏备份 */
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const HOME=os.homedir();
const exe=path.join(HOME,'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function boot(port,infoStub){
 const profile='/tmp/r1-profile2-'+port+'-'+Date.now();
 const chrome=spawn(exe,['--no-sandbox','--remote-debugging-port='+port,
  '--user-data-dir='+profile,'--window-size=1400,1000','about:blank'],{stdio:'ignore'});
 let targets=null;
 for(let i=0;i<50;i++){try{targets=await(await fetch(
  'http://127.0.0.1:'+port+'/json')).json();break}catch(e){await sleep(200)}}
 const page=targets.find(t=>t.type==='page');
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);
  if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}};
 const send=(method,params)=>new Promise(r=>{const i=++id;pending.set(i,r);
  ws.send(JSON.stringify({id:i,method,params:params||{}}))});
 const ev=async(expr)=>{const d=await send('Runtime.evaluate',
  {expression:expr,returnByValue:true,awaitPromise:true});
  if(d.result.exceptionDetails)throw new Error(
   JSON.stringify(d.result.exceptionDetails).slice(0,600));
  return d.result.result.value};
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:
  "try{sessionStorage.setItem('dscj_test_mode','1');"+
  "sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"+
  (infoStub?"window.dscjDb={info:()=>Promise.resolve("+JSON.stringify(infoStub)+")};":"")});
 await send('Page.navigate',{url:'file://'+path.join(HOME,
  'workspace/.dscj-build/app/index.html')});
 await sleep(4500);
 return{chrome,ws,ev,send};
}
(async()=>{
 const cases=[
  ['T009-readonly',{ok:false,kind:'readonly',error:'attempt to write a readonly database'}],
  ['T010-diskfull',{ok:false,kind:'diskfull',error:'ENOSPC: no space left on device'}],
  ['T014-config',{ok:true,configError:'数据路径配置文件损坏，已临时改用默认数据目录，原数据可能不在这里。先别营业记账。'}]];
 let port=19411;
 for(const [name,stub] of cases){
  const c=await boot(port++,stub);
  const txt=await c.ev(`document.body.innerText.slice(0,1200)`);
  const modal=await c.ev(`(()=>{const m=document.querySelector('.modal');
   return m?m.innerText.slice(0,400):null})()`);
  console.log(name,'modal=',JSON.stringify(modal));
  c.ws.close();c.chrome.kill();await sleep(500);
 }
 const c=await boot(19415,null);
 const r=await c.ev(`(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  opLog('张三','收银员','结账','R1桌',33,'日期显示复测');
  view='people';peopleTab='ops';render();await sleep(500);
  const opsTxt=document.body.innerText;
  const dateShown=/20\\d\\d-\\d\\d-\\d\\d/.test(opsTxt);
  // R009 缺图计数
  S.dishes.push({id:'r1miss',name:'缺图菜',cat:S.cats[0],price:10,
   img:'dscj-img://'+'a'.repeat(64)+'.png'});
  let payload=null,pErr='';
  try{payload=backupPayload()}catch(e){pErr=String(e&&e.message||e)}
  // R010 导入坏备份: 找导入入口函数
  const importFns=['importBackupData','doImportBackup','applyImportedBackup']
   .filter(f=>typeof window[f]==='function');
  const storeBefore=S.store.name,dishBefore=S.dishes.length;
  const impBad=applyImportedBackup({bad:1});
  const impTamper=applyImportedBackup({backupType:'full',checksum:'deadbeef',
   data:{store:{name:'篡改店'},tables:[],dishes:[]}});
  return{impBad,impTamper,impErr:window._lastImportError,
   storeKept:S.store.name===storeBefore&&S.dishes.length===dishBefore,
   dateShown,opsSnippet:opsTxt.slice(opsTxt.indexOf('操作记录'),opsTxt.indexOf('操作记录')+300),
   missingImages:payload?payload.missingImages:null,
   imageCount:payload?payload.imageCount:null,pErr,importFns};
 })()`);
 console.log('T044/R009',JSON.stringify(r,null,1));
 c.ws.close();c.chrome.kill();
})().catch(e=>{console.error(e);process.exit(1)});
