'use strict';
/* R4 CDP探针: 无头Chromium真加载index.html(独立profile,CDP19433)
   + 虚拟打印助手HTTP19434接收ESC/POS字节。只测不改源码。 */
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),
  {spawn}=require('child_process');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const received=[];
 const agent=http.createServer((req,res)=>{
   let b='';req.on('data',c=>b+=c);req.on('end',()=>{
     let j={};try{j=JSON.parse(b)}catch(e){}
     received.push({url:req.url,title:j.title,
       bytes:j.dataBase64?Buffer.from(j.dataBase64,'base64').length:0,
       head:j.dataBase64?[...Buffer.from(j.dataBase64,'base64').slice(0,8)]:[]});
     res.writeHead(200,{'Content-Type':'application/json',
       'Access-Control-Allow-Origin':'*',
       'Access-Control-Allow-Headers':'*'});
     res.end(JSON.stringify({ok:true}))})});
 await new Promise(r=>agent.listen(19434,'127.0.0.1',r));
 const exeDir=fs.readdirSync(path.join(os.homedir(),'.cache/ms-playwright'))
   .filter(d=>d.startsWith('chromium_headless_shell')).sort().pop();
 const exe=path.join(os.homedir(),'.cache/ms-playwright',exeDir,
   'chrome-headless-shell-linux64/chrome-headless-shell');
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'r4-profile-'));
 const proc=spawn(exe,['--no-sandbox','--disable-gpu',
   '--remote-debugging-port=19433','--user-data-dir='+profile,
   '--window-size=1280,800','about:blank'],{stdio:'ignore'});
 try{
  let targets=null;
  for(let i=0;i<60;i++){try{
    targets=await(await fetch('http://127.0.0.1:19433/json')).json();break}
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
  const ev=await send('Runtime.evaluate',{returnByValue:true,awaitPromise:true,
   expression:`(async()=>{
   const out={};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
   const toastTxt=()=>document.querySelector('#toast').textContent;
   try{
   S.printers=[{id:'p1',name:'前台A',kind:'前台',on:true,fault:'正常',
     ip:'127.0.0.1',port:19435,channel:'agent',paper:'80',drawer:true,isDefault:true}];
   S.printQueue=[];S.printRecords=[];S.printFaults=[];
   ensurePrintCfg().agentUrl='http://127.0.0.1:19434';
   ensurePrintCfg().agentToken='';
   const ps=ensurePrintSettings();ps.faultModal=false;ps.faultVoice=false;
   ps.failover=false;ps.autoReconnect=true;ps.heartbeatSec=10;
   /* T463 缺纸: 人工fault拦截; 心跳不探测不改fault */
   S.printers[0].fault='缺纸';
   const j1=enqueuePrint('结账单','结账单\\n合计 10.00','前台','',{});
   await sleep(400);
   _hbAt=0;printerHeartbeat(Date.now()+60000);
   out.T463={jobStatus:j1.status,err:j1.lastError,
     faultAfterHeartbeat:S.printers[0].fault,
     lastPatrol:S.printers[0].lastPatrol||null,
     reconnectNote:S.printers[0].reconnectNote||null};
   /* T464 缺纸恢复: 人工清fault后补打 */
   S.printers[0].fault='正常';processPrintJob(j1,false);await sleep(800);
   out.T464={jobStatus:j1.status,
     record:(S.printRecords.filter(r=>r.jobId===j1.id)[0]||{}).status};
   /* T466 卡纸 */
   S.printers[0].fault='卡纸';
   const j2=enqueuePrint('结账单','结账单\\n合计 20.00','前台','',{});
   await sleep(400);
   const jam={status:j2.status,err:j2.lastError};
   S.printers[0].fault='正常';processPrintJob(j2,false);await sleep(800);
   out.T466={jam,afterClear:j2.status};
   /* T467 重启/重连: 心跳只写note */
   S.printers[0].on=false;S.printers[0].fault='离线';
   _hbAt=0;printerHeartbeat(Date.now()+120000);await sleep(300);
   out.T467={on:S.printers[0].on,fault:S.printers[0].fault,
     reconnectNote:S.printers[0].reconnectNote||null};
   S.printers[0].on=true;S.printers[0].fault='正常';
   /* T469 特殊字符 */
   const ctrl=escposBytes({title:'结账单',kind:'前台',
     content:'结账单\\nA\\x01\\x02B\\x1b\\x70\\x00\\x19\\xfaC😀龘<>&'},null);
   out.T469={emoji:gbkBytes('😀'),rare:gbkBytes('龘'),
     hasCtrl01:ctrl.includes(1),hasCtrl02:ctrl.includes(2),
     injectedEscP:ctrl.join(',').includes('27,112,0,25')};
   /* T472 条码 */
   const bc=escposBytes({title:'结账单',kind:'前台',
     content:'结账单\\n条码：6901234567892\\n条码:SKU-001'},null);
   out.T472={ean13:bc.join(',').includes('29,107,67,12,54,57,48'),
     code128:bc.join(',').includes('29,107,73,9,123,66,83,75,85'),
     gsH:bc.join(',').includes('29,72,2')};
   /* T476 钱箱权限 */
   out.T476={permKey:permActKey('drawer-open')};
   _rolePreview='服务员';
   out.T476.waiterRole=currentRoleName();
   out.T476.waiterCanCheckout=permCan('op_checkout');
   openCashDrawer();await sleep(300);
   out.T476.waiterToast=toastTxt();
   _rolePreview=null;
   ensureDevices().drawer.manual=false;ensureDevices().drawer.on=true;
   openCashDrawer();await sleep(300);
   out.T476.manualOffToast=toastTxt();
   ensureDevices().drawer.manual=true;ensureDevices().drawer.on=false;
   openCashDrawer();await sleep(300);
   out.T476.drawerOffToast=toastTxt();
   ensureDevices().drawer.on=true;
   openCashDrawer();await sleep(800);
   out.T476.allowedToast=toastTxt();
   /* T484 归零无回读: dscjDevice命令桩记录, 界面先置0 */
   const cmds=[];window.dscjDevice={command:(k,c)=>cmds.push(k+':'+c),
     onData:()=>{}};
   const inp=document.createElement('input');inp.id='weigh-kg';inp.value='1.25';
   document.body.appendChild(inp);
   handleReceiptDevAct('scale-zero',document.body,'',null,null,null);
   out.T484={cmds,inputAfter:inp.value,
     note:'命令发出即置0,无读数回读确认'};
   /* T485/T486 称重加入: 负重/超量 */
   const dish=S.dishes.filter(d=>!d.weighed&&!d.combo)[0];
   inp.value='-3';
   const cartBefore=JSON.stringify(S.fastCart||[]).length;
   handleReceiptDevAct('weigh-add',document.body,dish.id,'fast',null,null);
   out.T485={toast:toastTxt()};
   window.dscjDevice={command:()=>{},onData:cb=>{window.__devCb=cb}};
   devBridgeInit();inp.value='';
   window.__devCb({kind:'scale',weight:{jin:-3,stable:true}});
   out.T485.bridgeInputAfterNeg=inp.value;
   inp.value='1998'; /* 1998斤=999kg */
   S.fastCart=[];
   try{handleReceiptDevAct('weigh-add',document.body,dish.id,'fast',null,null)}catch(e){}
   out.T486={toast:toastTxt(),
     cart:JSON.stringify(S.fastCart).slice(0,200)};
   /* T490-T494 扫码 */
   S.dishes.push({id:'r4dish',name:'回锅肉R4',price:38,barcode:'6901234567892',
     cat:'热菜',on:true});
   S.fastCart=[];view='fast';
   scanRoute('6901234567892','扫码枪');await sleep(200);
   const q1=JSON.stringify(S.fastCart);
   scanRoute('6901234567892','扫码枪');await sleep(200);
   out.T490_T492={after1:q1.slice(0,160),
     after2:JSON.stringify(S.fastCart).slice(0,160)};
   S.fastCart=[];
   scanRoute('回锅','扫码枪');await sleep(200);
   out.T491={fuzzyCart:JSON.stringify(S.fastCart).slice(0,160),toast:toastTxt()};
   S.fastCart=[];
   scanRoute('UNKNOWN999','扫码枪');await sleep(200);
   out.T493={bizToast:toastTxt(),cartLen:S.fastCart.length};
   view='home';
   const logsBefore=(S.logs||[]).length;
   scanRoute('UNKNOWN999','扫码枪');await sleep(200);
   out.T493.homeToast=toastTxt();
   out.T493.logDelta=(S.logs||[]).length-logsBefore;
   scanRoute('9'.repeat(300),'扫码枪');await sleep(200);
   out.T494={toastLen:toastTxt().length,toastHead:toastTxt().slice(0,30)};
   view='fast';S.fastCart=[];
   scanRoute('9'.repeat(300),'扫码枪');await sleep(200);
   out.T494.fastToastLen=toastTxt().length;
   }catch(e){out.ERR=String(e&&e.stack||e).slice(0,600)}
   return out})()`});
  const res=ev.result&&ev.result.result&&ev.result.result.value;
  console.log(JSON.stringify(res,null,1));
  console.log('AGENT_RECEIVED',JSON.stringify(received));
  fs.writeFileSync(path.join(__dirname,'R4-cdp-result.json'),
    JSON.stringify({page:res,agentReceived:received},null,1));
  /* 截图证据面板 */
  await send('Runtime.evaluate',{returnByValue:true,expression:`(()=>{
    const p=document.createElement('div');
    p.style.cssText='position:fixed;left:60px;top:60px;z-index:999998;background:#fff;color:#111;padding:24px 32px;border-radius:14px;font:20px/1.7 sans-serif;box-shadow:0 8px 40px rgba(0,0,0,.4)';
    p.innerHTML='<b>R4复测 CDP证据</b><br>T472 条码GS k指令: 见探针结果<br>T476 drawer-open权限: '+permActKey('drawer-open')+'<br>T463/T466/T467 心跳不探测/不重连: 见探针结果';
    document.body.appendChild(p);
    const r=p.getBoundingClientRect();const ring=document.createElement('div');
    ring.style.cssText='position:fixed;left:'+(r.left-12)+'px;top:'+(r.top-12)+'px;width:'+(r.width+24)+'px;height:'+(r.height+24)+'px;border:5px solid red;border-radius:20px;z-index:999999;pointer-events:none';
    document.body.appendChild(ring);return 1})()`});
  await sleep(300);
  const shot=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(__dirname,'shots/R4-cdp-circled.png'),
    Buffer.from(shot.result.data,'base64'));
  ws.close();
 }finally{try{proc.kill()}catch(e){}agent.close()}
})().catch(e=>{console.error(e);process.exit(1)});
