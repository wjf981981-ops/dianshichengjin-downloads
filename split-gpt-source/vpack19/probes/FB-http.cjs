'use strict';
/* FB HTTP: G12+G13 真main.js/db.js服务(副本仅改端口19512段)+真waiter.html CDP(19426)
   源码不改: 复制到/tmp/FB-app19512, electron/better-sqlite3垫片, 数据/tmp/FB-data19512 */
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const {spawn}=require('child_process');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const DIR='/tmp/FB-app19512',DATA='/tmp/FB-data19512',PORT=19512;
const out=[];const chk=(id,n,c,x)=>{out.push({id,n,ok:!!c,x:x===undefined?'':String(x)});
  console.log(c?'PASS':'FAIL',id,n,'|',x===undefined?'':x)};
function setup(){
 fs.rmSync(DIR,{recursive:true,force:true});fs.rmSync(DATA,{recursive:true,force:true});
 fs.mkdirSync(path.join(DIR,'node_modules/electron'),{recursive:true});
 fs.mkdirSync(path.join(DIR,'node_modules/better-sqlite3'),{recursive:true});
 fs.mkdirSync(DATA,{recursive:true});
 let main=fs.readFileSync(path.join(APP,'main.js'),'utf8')
  .replace(/17888/g,'19512').replace(/17889/g,'19514')
  .replace(/18080/g,'19513').replace(/18081/g,'19515');
 fs.writeFileSync(path.join(DIR,'main.js'),main);
 for(const f of ['db.js','waiter.html','devices.js'])fs.copyFileSync(path.join(APP,f),path.join(DIR,f));
 fs.writeFileSync(path.join(DIR,'tools-agent.js'),
  'exports.createToolsAgent=()=>({dispatch:async()=>({ok:false}),status:()=>({ok:true}),startHttp:()=>{},shutdown:()=>{}});');
 fs.writeFileSync(path.join(DIR,'node_modules/electron/package.json'),'{"name":"electron","main":"index.js"}');
 fs.writeFileSync(path.join(DIR,'node_modules/electron/index.js'),`
const fs=require('fs'),path=require('path');
const DATA=${JSON.stringify(DATA)};
const handlers={},ons={};global.__fbipc={handlers,ons};
class BW{constructor(){this.webContents={on:()=>{},send:()=>{},getURL:()=>'file:///index.html',
  executeJavaScript:async()=>true,setWindowOpenHandler:()=>{},getPrintersAsync:async()=>[]};
  BW.wins.push(this)}
 on(){}loadFile(){}setFullScreen(){}isFullScreen(){return true}isMinimized(){return false}
 isDestroyed(){return false}minimize(){}restore(){}focus(){}show(){}close(){}
 static getAllWindows(){return BW.wins}
 static fromWebContents(wc){return BW.wins.find(w=>w.webContents===wc)||null}}
BW.wins=[];
const app={getPath:()=>DATA,setPath:()=>{},on:()=>{},whenReady:()=>Promise.resolve(),
 requestSingleInstanceLock:()=>true,quit:()=>{},setAppUserModelId:()=>{},
 disableHardwareAcceleration:()=>{},commandLine:{appendSwitch:()=>{}},
 setLoginItemSettings:()=>{},getVersion:()=>'1.0.87',getName:()=>'dscj'};
module.exports={app,BrowserWindow:BW,Menu:{setApplicationMenu:()=>{}},
 ipcMain:{handle:(c,f)=>{handlers[c]=f},on:(c,f)=>{ons[c]=f}},
 shell:{openExternal:async()=>{},openPath:async()=>'',showItemInFolder:()=>{}},
 dialog:{showMessageBoxSync:()=>0,showOpenDialog:async()=>({canceled:true,filePaths:[]})},
 protocol:{registerSchemesAsPrivileged:()=>{},handle:()=>{}},
 net:{fetch:async()=>new Response('x')},
 session:{defaultSession:{setDisplayMediaRequestHandler:()=>{}}},
 desktopCapturer:{getSources:async()=>[]},screen:{getAllDisplays:()=>[]},
 globalShortcut:{register:()=>{},unregisterAll:()=>{}},
 safeStorage:{isEncryptionAvailable:()=>false,encryptString:s=>Buffer.from(s),decryptString:b=>String(b)}};`);
 fs.writeFileSync(path.join(DIR,'node_modules/better-sqlite3/package.json'),'{"name":"better-sqlite3","main":"index.js"}');
 fs.writeFileSync(path.join(DIR,'node_modules/better-sqlite3/index.js'),`
const {DatabaseSync}=require('node:sqlite');
class Database{constructor(file){this.db=new DatabaseSync(file)}
 pragma(s,opts){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}
  const rows=this.db.prepare('PRAGMA '+s).all();
  if(opts&&opts.simple){const r=rows[0]||{};return r[Object.keys(r)[0]]}return rows}
 exec(s){return this.db.exec(s)}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes),lastInsertRowid:r.lastInsertRowid}}}}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
   try{const r=fn(...a);self.db.exec('COMMIT');return r}
   catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};
  run.immediate=run;run.deferred=run;run.exclusive=run;return run}
 close(){try{this.db.close()}catch(e){}}}
module.exports=Database;`);
 fs.writeFileSync(path.join(DIR,'run.cjs'),`
require('./main.js');
const rl=require('readline').createInterface({input:process.stdin});
rl.on('line',async line=>{try{const m=JSON.parse(line);
 const fn=global.__fbipc.handlers[m.channel];
 const win=require('electron').BrowserWindow.getAllWindows()[0];
 const ev={sender:win&&win.webContents,senderFrame:{url:'file:///index.html'}};
 const r=fn?await fn(ev,...(m.args||[])):{ok:false,error:'no_handler'};
 process.stdout.write('IPCRES '+JSON.stringify({id:m.id,r})+'\\n');
}catch(e){process.stdout.write('IPCRES '+JSON.stringify({id:-1,r:{ok:false,error:String(e&&e.message||e)}})+'\\n')}});`);
}
let child=null,ipcId=0;const ipcPend=new Map();let childLog='';
function startServer(mock){
 child=spawn(process.execPath,[path.join(DIR,'run.cjs')],{cwd:DIR,
  env:Object.assign({},process.env,mock?{DSCJ_PAY_MOCK:'1'}:{DSCJ_PAY_MOCK:''}),
  stdio:['pipe','pipe','pipe']});
 child.stdout.on('data',d=>{childLog+=d;for(const line of String(d).split('\n')){
   if(line.startsWith('IPCRES ')){try{const m=JSON.parse(line.slice(7));
     if(ipcPend.has(m.id)){ipcPend.get(m.id)(m.r);ipcPend.delete(m.id)}}catch(e){}}}});
 child.stderr.on('data',d=>{childLog+=d});
 return child;
}
function ipc(channel,...args){return new Promise(res=>{const id=++ipcId;
 ipcPend.set(id,res);child.stdin.write(JSON.stringify({id,channel,args})+'\n');
 setTimeout(()=>{if(ipcPend.has(id)){ipcPend.delete(id);res({ok:false,error:'ipc_timeout'})}},15000)})}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitPing(){for(let i=0;i<60;i++){try{const r=await fetch(`http://127.0.0.1:${PORT}/kds/ping`);
  if(r.ok)return await r.json()}catch(e){}await sleep(300)}throw new Error('server not up: '+childLog.slice(-2000))}
async function req(method,p,body,auth){
 const raw=body===undefined?'':JSON.stringify(body);
 const headers={'content-type':'application/json'};
 if(auth){const ts=String(Date.now()),nonce=crypto.randomBytes(8).toString('hex');
  const th=crypto.createHash('sha256').update(auth.token).digest('hex');
  headers['x-device-id']=auth.device;headers['x-ts']=ts;headers['x-nonce']=nonce;
  headers['x-sign']=crypto.createHmac('sha256',Buffer.from(th,'hex'))
   .update(method+'\n'+p+'\n'+ts+'\n'+nonce+'\n'+raw).digest('hex')}
 const r=await fetch(`http://127.0.0.1:${PORT}`+p,{method,headers,body:raw||undefined});
 let d=null;try{d=await r.json()}catch(e){}
 return {code:r.status,d};
}
async function login(scope,emp,pin,device,station){
 const ch=await req('POST',`/${scope}/login-challenge`,{emp_no:emp,device_id:device});
 if(!ch.d||!ch.d.nonce)return {code:ch.code,d:ch.d};
 const dk=crypto.pbkdf2Sync(pin,Buffer.from(ch.d.salt,'hex'),ch.d.iterations,32,'sha256');
 const proof=crypto.createHmac('sha256',dk).update(scope+'|'+emp+'|'+device+'|'+ch.d.nonce).digest('hex');
 const body={emp_no:emp,device_id:device,nonce:ch.d.nonce,proof};
 if(station)body.station=station;
 const r=await req('POST',`/${scope}/login`,body);
 let token='';
 if(r.d&&r.d.token_enc){const enc=Buffer.from(r.d.token_enc,'hex');const plain=Buffer.alloc(enc.length);
  for(let i=0;i<enc.length;i++){const ks=crypto.createHmac('sha256',dk)
    .update('token-enc|'+ch.d.nonce+'|'+Math.floor(i/32)).digest();plain[i]=enc[i]^ks[i%32]}
  token=plain.toString('utf8')}
 return {code:r.code,d:r.d,token,device,emp};
}
let CUR_PIN3='3333';
const EMPLOYEES=pin3=>{if(pin3)CUR_PIN3=pin3;pin3=CUR_PIN3;return [
 {emp_no:'001',name:'甲',title:'服务员',kds_pin:'1111'},
 {emp_no:'002',name:'乙',title:'收银员',kds_pin:'2222'},
 {emp_no:'003',name:'丙',title:'厨师',kds_pin:pin3}]};
const ORDERS=[
 {client_order_id:'o1',table_name:'A1',status:'open',total:59,items:[
  {client_item_id:'i1',name:'锅包肉',qty:1,price:38,station:'热菜',status:'pending'},
  {client_item_id:'i2',name:'凉拌菜',qty:1,price:16,station:'凉菜',status:'pending'},
  {client_item_id:'i3',name:'酸梅汤',qty:1,price:5,station:'吧台',status:'pending'},
  {client_item_id:'i4',name:'无档口菜',qty:1,price:9,station:'',status:'pending'}]},
 {client_order_id:'o2',table_name:'A2',status:'open',total:40,items:[
  {client_item_id:'j1',name:'地三鲜',qty:1,price:20,station:'热菜',status:'pending'},
  {client_item_id:'j2',name:'溜肉段',qty:1,price:20,station:'热菜',status:'pending'}]},
 {client_order_id:'o3',table_name:'A3',status:'open',total:16,items:[
  {client_item_id:'k1',name:'拍黄瓜',qty:1,price:16,station:'凉菜',status:'pending'}]}];
function snapshot(over){
 return Object.assign({mode:'dine',cats:['热菜'],
  dishes:[{id:'d1',name:'宫保鸡丁',price:38,cat:'热菜'},{id:'d2',name:'麻婆豆腐',price:28,cat:'热菜'}],
  noteGroups:[],
  tables:[
   {id:'T1',name:'1号桌',area:'大厅',status:'busy',amount:82,people:2,openedAt:'2026-12-21 10:00',
    items:[{key:'k-a',name:'宫保鸡丁',qty:2,price:38,status:'sent'}]},
   {id:'T2',name:'2号桌',area:'大厅',status:'busy',amount:50,people:2,openedAt:'2026-12-21 10:05',items:[]},
   {id:'T3',name:'3号桌',area:'大厅',status:'busy',amount:30,people:1,openedAt:'2026-12-21 10:10',items:[]}],
  employees:[
   {emp_no:'001',name:'甲',title:'服务员',perms:{order:true,checkout:false,returnDish:true,discount:false},limits:{},areas:[],tables:[]},
   {emp_no:'002',name:'乙',title:'收银员',perms:{order:true,checkout:true,returnDish:true,discount:true},limits:{discMin:80},areas:[],tables:[]},
   {emp_no:'003',name:'丙',title:'厨师',perms:{order:true,checkout:false,returnDish:false,discount:false},limits:{},areas:[],tables:[]}]},over||{});
}
async function pushState(over){
 const st=Object.assign({pos_id:'FBPOS',store_name:'FB测试店',employees:EMPLOYEES(),
  orders:ORDERS,waiter_snapshot:snapshot()},over||{});
 return ipc('dscj-kds-lan-set-state',st);
}
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
async function waiterCDP(){
 const exe=path.join(os.homedir(),'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
 const profile='/tmp/FB-waiter-profile-19516';fs.rmSync(profile,{recursive:true,force:true});
 const proc=spawn(exe,['--no-sandbox','--disable-gpu','--window-size=420,900',
  '--remote-debugging-port=19516','--user-data-dir='+profile,
  `http://127.0.0.1:${PORT}/waiter`],{stdio:'ignore'});
 let targets=null;
 for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:19516/json/list');
   targets=await r.json();if(targets.length)break}catch(e){}await sleep(250)}
 const page=targets.find(t=>t.type==='page');
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
 let id=0;const pend=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)}};
 const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,res);
  ws.send(JSON.stringify({id:i,method,params}))});
 await send('Runtime.enable');await send('Page.enable');
 const ev=async expr=>{const r=await send('Runtime.evaluate',
   {expression:expr,awaitPromise:true,returnByValue:true});
  if(r.result.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,2000));
  return r.result.result.value};
 const waitFor=async(expr,ms)=>{const t0=Date.now();while(Date.now()-t0<(ms||8000)){
   if(await ev(expr))return true;await sleep(300)}return false};
 const shot=async(name,circleExpr)=>{
  if(circleExpr)await ev(`(()=>{const el=${circleExpr};if(!el)return 'no-el';
   el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();
   const d=document.createElement('div');d.className='fb-circle';
   d.style.cssText='position:fixed;z-index:99999;pointer-events:none;border:4px solid #e11;'
    +'border-radius:14px;left:'+(r.left-6)+'px;top:'+(r.top-6)+'px;width:'+(r.width+6)
    +'px;height:'+(r.height+6)+'px';
   document.body.appendChild(d);return true})()`);
  await sleep(350);
  const r=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(SHOTS,name),Buffer.from(r.result.data,'base64'));
  await ev(`document.querySelectorAll('.fb-circle').forEach(e=>e.remove())`);
  console.log('SHOT',name);};
 const doLogin=async(emp,pin)=>{
  await ev(`(()=>{window.confirm=()=>true;document.getElementById('emp').value='${emp}';
   document.getElementById('pw').value='${pin}';login();return true})()`);
  return waitFor(`!document.getElementById('tablesView').classList.contains('hide')`);};
 await sleep(1200);
 chk('T369','waiter真登录进桌台',await doLogin('001','1111'));
 await ev(`pickTable('T1')`);await sleep(500);
 await ev(`openMenu()`);await sleep(500);
 const search=async q=>{await ev(`(()=>{const i=document.getElementById('dishQ');
   i.value=${JSON.stringify(q)};i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  await sleep(400);return ev(`document.getElementById('dishes').innerText`)};
 const s1=await search('宫保'),s2=await search('gbjd'),s3=await search('gongbao'),s4=await search('mpdf');
 chk('T369','菜名搜宫保命中',String(s1).indexOf('宫保鸡丁')>=0,JSON.stringify(s1).slice(0,80));
 chk('T369','拼音首字母gbjd命中宫保鸡丁',String(s2).indexOf('宫保鸡丁')>=0,JSON.stringify(s2).slice(0,80));
 chk('T369','全拼gongbao命中宫保鸡丁',String(s3).indexOf('宫保鸡丁')>=0,JSON.stringify(s3).slice(0,80));
 chk('T369','首字母mpdf命中麻婆豆腐',String(s4).indexOf('麻婆豆腐')>=0,JSON.stringify(s4).slice(0,80));
 await search('gbjd');
 await shot('FB-T369-pinyin-search.png',`document.querySelector('#dishes .dish')`);
 /* T381 购物车按员工隔离 */
 await ev(`addDish('d1');addDish('d1')`);await sleep(400);
 const cartA=await ev(`localStorage.getItem('waiterCarts')`);
 const barA=await ev(`document.getElementById('bar').innerText`);
 chk('T381','甲购物车2份76且按工号存键',String(barA).indexOf('76')>=0
   &&String(cartA).indexOf('001|T1')>=0,'bar='+JSON.stringify(barA)+' cart='+cartA);
 await shot('FB-T381-cart-owner.png',`document.getElementById('bar')`);
 await ev(`window.confirm=()=>true;logout()`);await sleep(1800);
 chk('T381','乙登录',await doLogin('002','2222'));
 await ev(`pickTable('T1')`);await sleep(400);await ev(`openMenu()`);await sleep(500);
 const barB=await ev(`document.getElementById('bar').innerText`);
 const dishB=await search('宫保');
 chk('T381','乙看不到甲未下单购物车',
   String(barB).indexOf('76')<0&&String(barB).indexOf('0 份')>=0&&String(dishB).indexOf('已选')<0,
   '乙bar='+JSON.stringify(barB)+' 乙菜='+JSON.stringify(dishB).slice(0,100));
 await shot('FB-T381-cart-isolated.png',`document.getElementById('bar')`);
 await ev(`showTables()`);await sleep(300);
 await ev(`window.confirm=()=>true;logout()`);await sleep(1800);
 chk('T381','甲重新登录',await doLogin('001','1111'));
 await ev(`pickTable('T1')`);await sleep(400);await ev(`openMenu()`);await sleep(500);
 const barA2=await ev(`document.getElementById('bar').innerText`);
 chk('T381','甲本人购物车仍在2份76',String(barA2).indexOf('76')>=0
   &&String(barA2).indexOf('2 份')>=0,JSON.stringify(barA2));
 /* T385 休眠唤醒即时刷新 */
 const snap2=snapshot();snap2.tables[0].amount=99;
 await pushState({waiter_snapshot:snap2});
 await ev(`showTables()`);await sleep(300);
 const before=await ev(`document.getElementById('tables').innerText`);
 const t0=Date.now();
 await ev(`document.dispatchEvent(new Event('visibilitychange'))`);
 await sleep(1200);
 const after1=await ev(`document.getElementById('tables').innerText`);
 chk('T385','唤醒visibilitychange 1.2s内刷新到99',
   String(after1).indexOf('99')>=0,
   'before含82idx='+String(before).indexOf('82')+' after含99idx='+String(after1).indexOf('99')
   +' elapsed='+(Date.now()-t0)+'ms');
 await shot('FB-T385-wake-refresh.png',
   `[...document.querySelectorAll('#tables .tbl')].find(b=>b.innerText.indexOf('99')>=0)`);
 try{ws.close()}catch(e){}proc.kill();
}
(async()=>{
 setup();startServer(true);
 const ping=await waitPing();console.log('ping',JSON.stringify(ping));
 const seed=await pushState();console.log('seed',JSON.stringify(seed));
 const w2=await login('waiter','002','2222','devW2');
 chk('T379','乙(有结账权)登录',w2.code===200&&w2.token.length===64,w2.code);
 /* T379 paid后换新idem同桌同额拦截 */
 let r=await req('POST','/waiter/pay/create',{table_id:'T3',idem_key:'fb-pay-t3',auth_code:'123456'},w2);
 chk('T379','mock付款码付清30',r.code===200&&r.d.status==='paid'&&r.d.amount_fen===3000,
   r.code+' '+JSON.stringify(r.d));
 const paidNo=r.d&&r.d.out_trade_no;
 r=await req('POST','/waiter/pay/create',{table_id:'T3',idem_key:'fb-pay-t3'},w2);
 chk('T379','paid后同键duplicate=paid(回归)',r.code===200&&r.d.duplicate===true&&r.d.status==='paid',
   r.code+' '+JSON.stringify(r.d));
 r=await req('POST','/waiter/pay/create',{table_id:'T3',idem_key:'fb-pay-t3-new'},w2);
 chk('T379','paid后换新键同桌同额409 already_paid不新建pending',
   r.code===409&&r.d.error==='already_paid'&&r.d.out_trade_no===paidNo,
   r.code+' '+JSON.stringify(r.d));
 r=await req('POST','/waiter/pay/create',{table_id:'T3'},w2);
 chk('T379','paid后无键同桌同额409 already_paid',r.code===409&&r.d.error==='already_paid',
   r.code+' '+JSON.stringify(r.d));
 /* waiterPaid快照守卫 */
 const snapPaid=snapshot();snapPaid.tables[1].waiterPaid={method:'cash',payable:50};
 await pushState({waiter_snapshot:snapPaid});
 r=await req('POST','/waiter/pay/create',{table_id:'T2',idem_key:'fb-pay-t2'},w2);
 chk('T379','已记账桌建支付单409 already_paid',r.code===409&&r.d.error==='already_paid',
   r.code+' '+JSON.stringify(r.d));
 await pushState();
 /* 新开台同额放行 */
 const snapNew=snapshot();snapNew.tables[2].openedAt='2026-12-21 12:30';
 await pushState({waiter_snapshot:snapNew});
 r=await req('POST','/waiter/pay/create',{table_id:'T3',idem_key:'fb-pay-t3-cycle2',auth_code:'123456'},w2);
 chk('T379','新开台同额可再收款paid',r.code===200&&r.d.status==='paid'&&r.d.out_trade_no!==paidNo,
   r.code+' '+JSON.stringify(r.d));
 await pushState();
 /* T415 KDS历史 */
 const kHot=await login('kds','003','3333','devK-hot','热菜');
 const kCold=await login('kds','003','3333','devK-cold','凉菜');
 chk('T415','KDS双屏登录',kHot.code===200&&kCold.code===200,kHot.code+'/'+kCold.code);
 r=await req('GET','/kds/history');
 chk('T415','无鉴权history401',r.code===401,r.code+' '+JSON.stringify(r.d));
 await pushState({orders:ORDERS.filter(o=>o.client_order_id!=='o2')});
 r=await req('GET','/kds/orders',undefined,kHot);
 chk('T415','结账后orders不含o2(回归)',!(r.d.orders||[]).some(o=>o.client_order_id==='o2'),
   (r.d.orders||[]).map(o=>o.client_order_id).join(','));
 r=await req('GET','/kds/history',undefined,kHot);
 const histO2=(r.d.orders||[]).find(o=>o.client_order_id==='o2');
 chk('T415','history含已结o2+菜品+checked_out_at',
   r.code===200&&!!histO2&&histO2.status==='checked_out'&&!!histO2.checked_out_at
   &&(histO2.items||[]).length===2&&r.d.total>=1,
   r.code+' total='+r.d.total+' o2='+JSON.stringify(histO2).slice(0,220));
 /* 再结一单验分页 */
 await pushState({orders:[]}); /* o1也结账: 热菜历史=o1+o2共2单 */
 r=await req('GET','/kds/history?limit=1&offset=0',undefined,kHot);
 const page1=(r.d.orders||[]).map(o=>o.client_order_id);
 const total=r.d.total;
 r=await req('GET','/kds/history?limit=1&offset=1',undefined,kHot);
 const page2=(r.d.orders||[]).map(o=>o.client_order_id);
 chk('T415','history分页limit/offset/total',total>=2&&page1.length===1&&page2.length===1
   &&page1[0]!==page2[0],'total='+total+' p1='+page1+' p2='+page2);
 r=await req('GET','/kds/history?since='+(Date.now()+3600e3),undefined,kHot);
 chk('T415','history since未来窗为空',r.code===200&&r.d.total===0&&(r.d.orders||[]).length===0,
   r.code+' total='+r.d.total);
 r=await req('GET','/kds/history',undefined,kCold);
 const coldIds=(r.d.orders||[]).map(o=>o.client_order_id);
 const coldItems=(r.d.orders||[]).flatMap(o=>(o.items||[]).map(i=>i.name));
 chk('T415','凉菜屏history按档口过滤(不见纯热菜o2/热菜品)',
   coldIds.indexOf('o2')<0&&coldItems.indexOf('锅包肉')<0,
   'coldIds='+coldIds+' items='+coldItems.join(','));
 await pushState();
 await waiterCDP();
 child.kill();await sleep(800);
 fs.writeFileSync(path.join(__dirname,'FB-http-result.json'),JSON.stringify(out,null,1));
 console.log('TOTAL',out.filter(x=>x.ok).length,'PASS /',out.filter(x=>!x.ok).length,'FAIL');
 process.exit(out.some(x=>!x.ok)?1:0);
})().catch(e=>{console.error(e);console.log(childLog.slice(-3000));try{child.kill()}catch(_){}process.exit(1)});
