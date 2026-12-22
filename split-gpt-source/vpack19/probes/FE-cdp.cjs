'use strict';
/* FE CDP: Chromium19543 + 打印助手19544(/print+/status可控故障) */
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http');
const {spawn}=require('child_process');
const RT=path.join(os.homedir(),'workspace/proactivity/full-test-table-20261221/retest');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const received=[];let statusFault='正常';
 const agent=http.createServer((req,res)=>{
  let b='';req.on('data',c=>b+=c);req.on('end',()=>{
   const head={'Content-Type':'application/json','Access-Control-Allow-Origin':'*',
     'Access-Control-Allow-Headers':'*'};
   if(req.method==='OPTIONS'){res.writeHead(204,head);return res.end()}
   if(req.url.startsWith('/status')){
     res.writeHead(200,head);
     return res.end(JSON.stringify({ok:true,reachable:true,statusKnown:true,
       fault:statusFault,paperOut:statusFault==='缺纸',jam:statusFault==='卡纸',
       online:statusFault!=='离线',error:statusFault==='卡纸'}))}
   let j={};try{j=JSON.parse(b)}catch(e){}
   received.push({url:req.url,title:j.title,
     bytes:j.dataBase64?Buffer.from(j.dataBase64,'base64').length:0});
   res.writeHead(200,head);res.end(JSON.stringify({ok:true}))})});
 await new Promise(r=>agent.listen(19544,'127.0.0.1',r));
 const exeDir=fs.readdirSync(path.join(os.homedir(),'.cache/ms-playwright'))
   .filter(d=>d.startsWith('chromium_headless_shell')).sort().pop();
 const exe=path.join(os.homedir(),'.cache/ms-playwright',exeDir,
   'chrome-headless-shell-linux64/chrome-headless-shell');
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'fe-profile-'));
 const proc=spawn(exe,['--no-sandbox','--disable-gpu',
   '--remote-debugging-port=19543','--user-data-dir='+profile,
   '--window-size=1280,900','about:blank'],{stdio:'ignore'});
 try{
  let targets=null;
  for(let i=0;i<60;i++){try{
    targets=await(await fetch('http://127.0.0.1:19543/json')).json();break}
    catch(e){await sleep(200)}}
  const ws=new WebSocket(targets[0].webSocketDebuggerUrl);
  await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
  let id=0;const pending=new Map();
  ws.onmessage=m=>{const d=JSON.parse(m.data);
    if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}};
  const send=(method,params)=>new Promise(res=>{const i=++id;
    pending.set(i,res);ws.send(JSON.stringify({id:i,method,params:params||{}}))});
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.navigate',{url:'file://'+path.join(os.homedir(),
    'workspace/.dscj-build/app/index.html')});
  await sleep(7000);
  const run=async expr=>{
    const r=await send('Runtime.evaluate',{returnByValue:true,awaitPromise:true,expression:expr});
    if(r.result&&r.result.exceptionDetails)
      throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,800));
    return r.result&&r.result.result&&r.result.result.value};
  const out=await run(`(async()=>{
   const out={};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
   const toastTxt=()=>document.querySelector('#toast').textContent;
   S.printers=[{id:'p1',name:'前台A',kind:'前台',on:true,fault:'缺纸',
     ip:'127.0.0.1',port:19545,channel:'agent',paper:'80',drawer:true,isDefault:true}];
   S.printQueue=[];S.printRecords=[];S.printFaults=[];
   ensurePrintCfg().agentUrl='http://127.0.0.1:19544';ensurePrintCfg().agentToken='';
   const ps=ensurePrintSettings();ps.faultModal=false;ps.faultVoice=false;
   ps.failover=false;ps.autoReconnect=true;ps.heartbeatSec=10;
   const j1=enqueuePrint('结账单','结账单\\n合计 10.00','前台','',{});await sleep(400);
   out.T463_enqueue={status:j1.status,err:j1.lastError};
   window.__setFault=async f=>{await fetch('http://127.0.0.1:19544/__set?f='+encodeURIComponent(f)).catch(()=>{})};
   return out})()`);
  // control statusFault via direct variable + heartbeat steps from node
  const step=async(fault,expr)=>{
    statusFault=fault;
    return run(`(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
      _hbAt=0;await printerHeartbeat(Date.now(),true);await sleep(700);
      const toastTxt=()=>document.querySelector('#toast').textContent;
      return (${expr})})()`)};
  out.T463=await step('缺纸',`({fault:S.printers[0].fault,on:S.printers[0].on,
    note:S.printers[0].reconnectNote,toast:toastTxt(),
    queue:S.printQueue.map(j=>j.status)})`);
  out.T464=await step('正常',`({fault:S.printers[0].fault,on:S.printers[0].on,
    note:S.printers[0].reconnectNote,queue:S.printQueue.map(j=>j.status),
    records:S.printRecords.map(r=>r.status)})`);
  out.T466=await step('卡纸',`({fault:S.printers[0].fault,note:S.printers[0].reconnectNote,toast:toastTxt()})`);
  // offline then reconnect
  await run(`S.printers[0].on=false;S.printers[0].fault='离线';true`);
  out.T467=await step('正常',`({fault:S.printers[0].fault,on:S.printers[0].on,note:S.printers[0].reconnectNote})`);
  const rest=await run(`(async()=>{
   const out={};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
   const toastTxt=()=>document.querySelector('#toast').textContent;
   /* T469 */
   const ctrl=escposBytes({title:'结账单',kind:'前台',
     content:'结账单\\nA\\x01\\x02B\\x1b\\x70\\x00\\x19\\xfaC'},null);
   out.T469={hasCtrl01:ctrl.includes(1),hasCtrl02:ctrl.includes(2),
     injectedEscP:ctrl.join(',').includes('27,112,0,25')};
   /* scale stub */
   let devCb=null;const cmds=[];
   window.dscjDevice={command:(k,c)=>{cmds.push(c);return Promise.resolve({ok:true})},
     onData:cb=>{devCb=cb},printerStatus:async()=>({ok:true,reachable:true,statusKnown:true,fault:'正常',online:true})};
   _devBridgeOn=false;devBridgeInit();
   const inp=document.createElement('input');inp.id='weigh-kg';inp.value='5';
   document.body.appendChild(inp);
   const read=document.createElement('div');read.id='scaleRead';document.body.appendChild(read);
   /* T485 负重 */
   devCb({kind:'scale',weight:{kg:-1.5,jin:-3,stable:true,negative:true}});
   out.T485={inp:inp.value,toast:toastTxt(),read:read.textContent};
   /* T486 超量帧+weigh-add上限 */
   devCb({kind:'scale',weight:{kg:999,jin:1998,stable:true}});
   const overToast=toastTxt();
   const dish=S.dishes[0];inp.value='1998';
   const cartBefore=JSON.stringify(S.fastCart||[]);
   handleReceiptDevAct('weigh-add',null,dish.id,'fast',null,null);
   out.T486={inpAfterOverFrame:inp.value,overToast,weighToast:toastTxt(),
     cartUnchanged:JSON.stringify(S.fastCart||[])===cartBefore};
   /* T484 归零回读 */
   inp.value='5';handleReceiptDevAct('scale-zero',null,null,'fast',null,null);
   const beforeReadback=inp.value;
   devCb({kind:'scale',weight:{kg:0,jin:0,stable:true}});
   out.T484={cmds:cmds.slice(),beforeReadback,afterReadback:inp.value,toast:toastTxt()};
   /* scan */
   view='fast';S.fastCart=[];
   let d=S.dishes.filter(x=>x.name==='回锅肉')[0];
   if(!d){d={id:'fe-d1',name:'回锅肉',price:38,barcode:'6901234567892'};S.dishes.push(d)}
   d.barcode='6901234567892';d.soldout=false;
   _scanLast={code:'',at:0};
   scanRoute('6901234567892','扫码枪');
   const qty1=(S.fastCart[0]||{}).qty;
   scanRoute('6901234567892','扫码枪');
   const qtyDup=(S.fastCart[0]||{}).qty,dupToast=toastTxt();
   await sleep(1150);scanRoute('6901234567892','扫码枪');
   out.T490_T492={qty1,qtyDup,dupToast,qtyAfterWait:(S.fastCart[0]||{}).qty};
   /* T491 模糊 */
   _scanLast={code:'',at:0};const cartLen=S.fastCart.length;
   scanRoute('回锅','扫码枪');await sleep(200);
   const modal=document.querySelector('#modalBox');
   out.T491={cartLenBefore:cartLen,cartLenAfter:S.fastCart.length,
     qty:(S.fastCart[0]||{}).qty,
     modalText:modal?modal.textContent.slice(0,120):null};
   const btn=[...document.querySelectorAll('#modalBox button')]
     .filter(b=>b.textContent.includes('回锅肉'))[0];
   if(btn)btn.click();await sleep(300);
   out.T491.qtyAfterConfirm=(S.fastCart[0]||{}).qty;
   /* T493 未知码非营业界面 */
   view='data';S.unknownScans=[];const logBefore=(S.logs||[]).length;
   scanRoute('UNKNOWN999','扫码枪');
   out.T493={unknownScans:S.unknownScans,logDelta:(S.logs||[]).length-logBefore,toast:toastTxt()};
   /* T494 超长 */
   view='fast';const long='1'.repeat(300);
   const r1=scanRoute(long,'扫码枪');const t1=toastTxt();
   fastScanAdd(long);
   out.T494={scanRoute:r1,toast:t1,toastLen:t1.length,fastToast:toastTxt()};
   /* overlay for screenshot */
   const div=document.createElement('div');
   div.style.cssText='position:fixed;inset:60px auto auto 60px;z-index:99999;background:#fff;'+
    'border:5px solid red;border-radius:50%/18%;padding:34px 48px;font:700 22px sans-serif;color:#111;max-width:900px';
   div.textContent='FE修复复测：打印心跳缺纸/卡纸感知+自动补打 · 扫码防抖/模糊确认/未知记录/超长拦截 · 负重/超量/归零回读';
   document.body.appendChild(div);
   return out})()`);
  Object.assign(out,rest);
  out.agentReceived=received;
  await sleep(400);
  const shot=await send('Page.captureScreenshot',{format:'png'});
  fs.mkdirSync(path.join(RT,'shots'),{recursive:true});
  fs.writeFileSync(path.join(RT,'shots','FE-cdp-circled.png'),
    Buffer.from(shot.result.data,'base64'));
  fs.writeFileSync(path.join(RT,'FE-cdp-result.json'),JSON.stringify(out,null,1));
  console.log(JSON.stringify(out,null,1));
  ws.close();
 }finally{proc.kill();agent.close()}
})().catch(e=>{console.error(e);process.exit(1)});
