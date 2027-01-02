'use strict';
/* R3 HTTP: G12+G13 真main.js/db.js服务(副本仅改端口19422段)+真waiter.html CDP(19426)
   源码不改: 复制到/tmp/R3-app19422, electron/better-sqlite3垫片, 数据/tmp/R3-data19422 */
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const {spawn}=require('child_process');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const DIR='/tmp/R3-app19422',DATA='/tmp/R3-data19422',PORT=19422;
const out=[];const chk=(id,n,c,x)=>{out.push({id,n,ok:!!c,x:x===undefined?'':String(x)});
  console.log(c?'PASS':'FAIL',id,n,'|',x===undefined?'':x)};
function setup(){
 fs.rmSync(DIR,{recursive:true,force:true});fs.rmSync(DATA,{recursive:true,force:true});
 fs.mkdirSync(path.join(DIR,'node_modules/electron'),{recursive:true});
 fs.mkdirSync(path.join(DIR,'node_modules/better-sqlite3'),{recursive:true});
 fs.mkdirSync(DATA,{recursive:true});
 let main=fs.readFileSync(path.join(APP,'main.js'),'utf8')
  .replace(/17888/g,'19422').replace(/17889/g,'19424')
  .replace(/18080/g,'19423').replace(/18081/g,'19425');
 fs.writeFileSync(path.join(DIR,'main.js'),main);
 for(const f of ['db.js','waiter.html','devices.js'])fs.copyFileSync(path.join(APP,f),path.join(DIR,f));
 fs.writeFileSync(path.join(DIR,'tools-agent.js'),
  'exports.createToolsAgent=()=>({dispatch:async()=>({ok:false}),status:()=>({ok:true}),startHttp:()=>{},shutdown:()=>{}});');
 fs.writeFileSync(path.join(DIR,'node_modules/electron/package.json'),'{"name":"electron","main":"index.js"}');
 fs.writeFileSync(path.join(DIR,'node_modules/electron/index.js'),`
const fs=require('fs'),path=require('path');
const DATA=${JSON.stringify(DATA)};
const handlers={},ons={};global.__r3ipc={handlers,ons};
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
 const fn=global.__r3ipc.handlers[m.channel];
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
 const st=Object.assign({pos_id:'R3POS',store_name:'R3测试店',employees:EMPLOYEES(),
  orders:ORDERS,waiter_snapshot:snapshot()},over||{});
 return ipc('dscj-kds-lan-set-state',st);
}
async function waiterCDP(){
 const exe=path.join(os.homedir(),'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
 const profile='/tmp/R3-waiter-profile-19426';fs.rmSync(profile,{recursive:true,force:true});
 const proc=spawn(exe,['--no-sandbox','--disable-gpu','--window-size=420,900',
  '--remote-debugging-port=19426','--user-data-dir='+profile,
  `http://127.0.0.1:${PORT}/waiter`],{stdio:'ignore'});
 let targets=null;
 for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:19426/json/list');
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
 await sleep(1200);
 await ev(`(()=>{window.confirm=()=>true;document.getElementById('emp').value='001';
   document.getElementById('pw').value='1111';login();return true})()`);
 const logged=await waitFor(`!document.getElementById('tablesView').classList.contains('hide')`);
 chk('T369','waiter真登录进桌台',logged);
 await ev(`pickTable('T1')`);await sleep(500);
 await ev(`openMenu()`);await sleep(500);
 const search=async q=>{await ev(`(()=>{const i=document.getElementById('dishQ');
   i.value=${JSON.stringify(q)};i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  await sleep(400);return ev(`document.getElementById('dishes').innerText`)};
 const s1=await search('宫保'),s2=await search('gbjd'),s3=await search('gongbao');
 chk('T369','菜名搜宫保命中',String(s1).indexOf('宫保鸡丁')>=0,JSON.stringify(s1).slice(0,80));
 chk('T369','拼音首字母gbjd命中',String(s2).indexOf('宫保鸡丁')>=0,JSON.stringify(s2).slice(0,80));
 chk('T369','全拼gongbao命中',String(s3).indexOf('宫保鸡丁')>=0,JSON.stringify(s3).slice(0,80));
 /* T381 购物车隔离: 甲加菜 -> 退出 -> 乙登录同桌看购物车 */
 await search('宫保');
 await ev(`addDish('d1');addDish('d1')`);await sleep(400);
 const cartA=await ev(`localStorage.getItem('waiterCarts')`);
 await ev(`window.confirm=()=>true;logout()`);await sleep(1800);
 await ev(`(()=>{window.confirm=()=>true;document.getElementById('emp').value='002';
   document.getElementById('pw').value='2222';login();return true})()`);
 const logged2=await waitFor(`!document.getElementById('tablesView').classList.contains('hide')`);
 await ev(`pickTable('T1')`);await sleep(400);await ev(`openMenu()`);await sleep(500);
 const barB=await ev(`document.getElementById('bar').innerText`);
 const dishB=await search('宫保');
 chk('T381','换乙登录看不到甲未下单购物车',
   String(barB).indexOf('76')<0&&String(dishB).indexOf('已选')<0,
   '甲cart='+cartA+' 乙bar='+JSON.stringify(barB)+' 乙菜='+JSON.stringify(dishB).slice(0,100)+' logged2='+logged2);
 /* T385 休眠唤醒: 快照金额变化后派发visibilitychange, 看多久刷新 */
 const snap2=snapshot();snap2.tables[0].amount=99;
 await pushState({waiter_snapshot:snap2});
 await ev(`showTables()`);await sleep(300);
 const before=await ev(`document.getElementById('tables').innerText`);
 await ev(`document.dispatchEvent(new Event('visibilitychange'))`);
 await sleep(1200);
 const after1=await ev(`document.getElementById('tables').innerText`);
 chk('T385','唤醒(visibilitychange)即时刷新',
   String(after1).indexOf('99')>=0,
   'before含82='+String(before).indexOf('82')+' 1.2s后含99='+String(after1).indexOf('99'));
 const t0=Date.now();let refreshed=false;
 while(Date.now()-t0<12000){const t=await ev(`document.getElementById('tables').innerText`);
  if(String(t).indexOf('99')>=0){refreshed=true;break}await sleep(500)}
 chk('T385','定时器最终刷新(≤12s)',refreshed,'耗时约'+(Date.now()-t0+1200)+'ms');
 try{ws.close()}catch(e){}proc.kill();
}
(async()=>{
 setup();startServer(true);
 const ping=await waitPing();console.log('ping',JSON.stringify(ping));
 const seed=await pushState();console.log('seed',JSON.stringify(seed));
 /* ---- G12 ---- */
 const w1=await login('waiter','001','1111','devW1');
 const w2=await login('waiter','002','2222','devW2');
 chk('T365','服务员登录拿token',w1.code===200&&w1.token.length===64,w1.code+'/tokenLen'+w1.token.length);
 let r=await req('GET','/waiter/menu',undefined,w1);
 chk('T365','退出前menu200',r.code===200&&r.d.dishes.length===2,r.code);
 r=await req('POST','/waiter/logout',{},w1);
 chk('T365','logout200',r.code===200,r.code+' '+JSON.stringify(r.d));
 r=await req('GET','/waiter/menu',undefined,w1);
 chk('T365','退出后旧token失效401',r.code===401,r.code+' '+JSON.stringify(r.d));
 const w1b=await login('waiter','001','1111','devW1');
 r=await req('GET','/waiter/menu',undefined,w1b);
 chk('T365','重新登录可用',w1b.code===200&&r.code===200,w1b.code+'/'+r.code);
 /* T372 退菜 */
 r=await req('POST','/waiter/op',{op_id:'r3-ret-0',type:'return',table_id:'T1',item_key:'k-a',qty:1},w1b);
 chk('T372','无理由退菜400回理由表',r.code===400&&r.d.error==='missing reason'&&Array.isArray(r.d.reasons),
   r.code+' '+JSON.stringify(r.d).slice(0,120));
 r=await req('POST','/waiter/op',{op_id:'r3-ret-1',type:'return',table_id:'T1',item_key:'k-a',qty:1,reason:'客人不要了'},w1b);
 chk('T372','部分退1份200',r.code===200,r.code+' '+JSON.stringify(r.d));
 const rDup=await req('POST','/waiter/op',{op_id:'r3-ret-1',type:'return',table_id:'T1',item_key:'k-a',qty:1,reason:'客人不要了'},w1b);
 chk('T372','同op重复duplicate不重复退',rDup.code===200&&rDup.d.duplicate===true,
   rDup.code+' '+JSON.stringify(rDup.d));
 let poll=await ipc('dscj-kds-lan-poll-events');
 const retEv=(poll.events||[]).filter(e=>JSON.stringify(e).indexOf('r3-ret-1')>=0);
 chk('T372','退菜事件只落1条',retEv.length===1,'events='+retEv.length+' '+JSON.stringify(retEv).slice(0,160));
 /* T377/T379 支付(mock) */
 r=await req('POST','/waiter/pay/create',{table_id:'T2',idem_key:'r3-pay-1'},w1b);
 chk('T377','无结账权建支付403',r.code===403,r.code+' '+JSON.stringify(r.d));
 r=await req('POST','/waiter/pay/create',{table_id:'T2',idem_key:'r3-pay-1'},w2);
 chk('T377','mock建单pending出码金额5000分如实标mock',
   r.code===200&&r.d.status==='pending'&&r.d.amount_fen===5000&&r.d.mock===true&&!!r.d.code_url,
   r.code+' '+JSON.stringify(r.d));
 const outNo=r.d&&r.d.out_trade_no;
 const rSame=await req('POST','/waiter/pay/create',{table_id:'T2',idem_key:'r3-pay-1'},w2);
 chk('T379','同idem复用同单',rSame.code===200&&rSame.d.out_trade_no===outNo,
   rSame.code+' '+rSame.d.out_trade_no+' vs '+outNo);
 const rDiffKey=await req('POST','/waiter/pay/create',{table_id:'T2',idem_key:'r3-pay-2'},w2);
 chk('T379','异idem同桌同额pending不建第二笔',
   rDiffKey.code===200&&rDiffKey.d.out_trade_no===outNo,
   rDiffKey.code+' '+JSON.stringify(rDiffKey.d));
 const snapAmt=snapshot();snapAmt.tables[1].amount=60;
 await pushState({waiter_snapshot:snapAmt});
 const rAmt=await req('POST','/waiter/pay/create',{table_id:'T2',idem_key:'r3-pay-3'},w2);
 chk('T379','同桌异额pending时409不建第二笔',rAmt.code===409&&rAmt.d.error==='pay_pending_exists',
   rAmt.code+' '+JSON.stringify(rAmt.d));
 await pushState(); /* 恢复金额50 */
 /* 付清: auth_code mock paid, 新idem */
 r=await req('POST','/waiter/pay/create',{table_id:'T3',idem_key:'r3-pay-t3',auth_code:'123456'},w2);
 chk('T377','mock付款码付清status paid金额3000',r.code===200&&r.d.status==='paid'&&r.d.amount_fen===3000,
   r.code+' '+JSON.stringify(r.d));
 const rPaidDup=await req('POST','/waiter/pay/create',{table_id:'T3',idem_key:'r3-pay-t3'},w2);
 chk('T379','paid后同键duplicate=paid',rPaidDup.code===200&&rPaidDup.d.duplicate===true&&rPaidDup.d.status==='paid',
   rPaidDup.code+' '+JSON.stringify(rPaidDup.d));
 const rPaidNew=await req('POST','/waiter/pay/create',{table_id:'T3',idem_key:'r3-pay-t3-new'},w2);
 chk('T379','paid后换新键同桌同额不新建pending',
   !(rPaidNew.code===200&&rPaidNew.d.status==='pending'),
   rPaidNew.code+' '+JSON.stringify(rPaidNew.d));
 /* T388 重复记账 */
 r=await req('POST','/waiter/op',{op_id:'r3-co-1',type:'checkout-record',table_id:'T1',method:'cash',received:100},w2);
 chk('T388','首次记账200金额82',r.code===200,r.code+' '+JSON.stringify(r.d));
 r=await req('POST','/waiter/op',{op_id:'r3-co-2',type:'checkout-record',table_id:'T1',method:'cash',received:100},w2);
 chk('T388','同桌同开台重复记账409拦截',r.code===409&&r.d.error==='already_recorded',
   r.code+' '+JSON.stringify(r.d));
 const snapNew=snapshot();snapNew.tables[0].openedAt='2026-12-21 12:00';snapNew.tables[0].amount=60;
 await pushState({waiter_snapshot:snapNew});
 r=await req('POST','/waiter/op',{op_id:'r3-co-3',type:'checkout-record',table_id:'T1',method:'cash',received:100},w2);
 chk('T388','新开台可再记账',r.code===200,r.code+' '+JSON.stringify(r.d));
 await pushState();
 poll=await ipc('dscj-kds-lan-poll-events');
 const coEv=(poll.events||[]).filter(e=>JSON.stringify(e).indexOf('checkout-record')>=0);
 chk('T388','记账事件2条(首记+新开台,重复未落)',coEv.length===2,'events='+coEv.length);
 /* T381 op-status隔离(HTTP侧) */
 r=await req('GET','/waiter/op-status?ids=r3-ret-1',undefined,w2);
 chk('T381','乙查甲op-status为空',r.code===200&&JSON.stringify(r.d).indexOf('r3-ret-1')<0
   || (r.d&&Array.isArray(r.d.ops)&&r.d.ops.length===0),
   r.code+' '+JSON.stringify(r.d).slice(0,160));
 /* ---- G13 KDS ---- */
 const kHot=await login('kds','003','3333','devK-hot','热菜');
 const kCold=await login('kds','003','3333','devK-cold','凉菜');
 chk('T412','KDS双屏登录',kHot.code===200&&kCold.code===200&&kHot.token.length===64,kHot.code+'/'+kCold.code);
 let oh=await req('GET','/kds/orders',undefined,kHot);
 let oc=await req('GET','/kds/orders',undefined,kCold);
 const itemsOf=d=>(d.orders||[]).flatMap(o=>(o.items||[]).map(i=>i.name+'@'+(i.station||'无')));
 chk('T412','热菜屏只见热菜+无档口',JSON.stringify(itemsOf(oh.d)).indexOf('凉拌菜')<0
   &&JSON.stringify(itemsOf(oh.d)).indexOf('锅包肉')>=0&&JSON.stringify(itemsOf(oh.d)).indexOf('无档口菜')>=0,
   itemsOf(oh.d).join(','));
 chk('T412','凉菜屏只见凉菜+无档口',JSON.stringify(itemsOf(oc.d)).indexOf('锅包肉')<0
   &&JSON.stringify(itemsOf(oc.d)).indexOf('凉拌菜')>=0,
   itemsOf(oc.d).join(','));
 r=await req('POST','/kds/item-status',{client_order_id:'o1',client_item_id:'i1',status:'cooking'},kCold);
 chk('T412','凉菜屏跨档口划热菜403',r.code===403&&r.d.error==='station_not_assigned',
   r.code+' '+JSON.stringify(r.d));
 r=await req('POST','/kds/urge',{client_order_id:'o2'},kCold);
 chk('T412','凉菜屏催纯热菜单403',r.code===403,r.code+' '+JSON.stringify(r.d));
 /* T407 重复事件 */
 await ipc('dscj-kds-lan-poll-events');
 r=await req('POST','/kds/item-status',{client_order_id:'o1',client_item_id:'i1',status:'cooking'},kHot);
 const r407=await req('POST','/kds/item-status',{client_order_id:'o1',client_item_id:'i1',status:'cooking'},kHot);
 poll=await ipc('dscj-kds-lan-poll-events');
 const cookEv=(poll.events||[]).filter(e=>JSON.stringify(e).indexOf('i1')>=0&&JSON.stringify(e).indexOf('cooking')>=0);
 chk('T407','同状态重复duplicate且事件1条',r.code===200&&r407.code===200&&r407.d.duplicate===true&&cookEv.length===1,
   r.code+'/'+r407.code+' dup='+r407.d.duplicate+' events='+cookEv.length);
 /* T408 rank守卫 */
 await req('POST','/kds/item-status',{client_order_id:'o1',client_item_id:'i1',status:'done'},kHot);
 r=await req('POST','/kds/item-status',{client_order_id:'o1',client_item_id:'i1',status:'cooking'},kHot);
 chk('T408','done回退cooking409',r.code===409&&r.d.error==='status_regression',r.code+' '+JSON.stringify(r.d));
 await req('POST','/kds/item-status',{client_order_id:'o1',client_item_id:'i1',status:'served'},kHot);
 r=await req('POST','/kds/item-status',{client_order_id:'o1',client_item_id:'i1',status:'pending'},kHot);
 chk('T408','served回退pending409',r.code===409,r.code+' '+JSON.stringify(r.d));
 oh=await req('GET','/kds/orders',undefined,kHot);
 const i1=(oh.d.orders.find(o=>o.client_order_id==='o1').items||[]).find(i=>i.client_item_id==='i1');
 chk('T408','读回仍served',i1&&i1.status==='served',i1&&i1.status);
 /* T411 双屏并发同菜 */
 const kHot2=await login('kds','003','3333','devK-hot2','热菜');
 const [c1,c2]=await Promise.all([
  req('POST','/kds/item-status',{client_order_id:'o2',client_item_id:'j1',status:'cooking'},kHot),
  req('POST','/kds/item-status',{client_order_id:'o2',client_item_id:'j1',status:'done'},kHot2)]);
 oh=await req('GET','/kds/orders',undefined,kHot);
 const j1=(oh.d.orders.find(o=>o.client_order_id==='o2').items||[]).find(i=>i.client_item_id==='j1');
 chk('T411','同菜并发cooking/done最终done不回退',j1&&j1.status==='done',
   'codes='+c1.code+','+c2.code+' final='+(j1&&j1.status));
 const oc2=await req('POST','/kds/item-status',{client_order_id:'o1',client_item_id:'i2',status:'cooking'},kCold);
 oh=await req('GET','/kds/orders',undefined,kHot);
 chk('T411','凉菜屏划菜成功且热菜屏隔离不见(档口口径)',oc2.code===200
   &&JSON.stringify(itemsOf(oh.d)).indexOf('凉拌菜')<0,oc2.code);
 /* T398 改PIN */
 await pushState({employees:EMPLOYEES('4444')});
 r=await req('GET','/kds/orders',undefined,kHot);
 chk('T398','改PIN后旧token失效401',r.code===401,r.code+' '+JSON.stringify(r.d));
 const kOld=await login('kds','003','3333','devK-hot','热菜');
 chk('T398','旧PIN登录401',kOld.code===401,kOld.code);
 const kNew=await login('kds','003','4444','devK-hot','热菜');
 r=await req('GET','/kds/orders',undefined,kNew);
 chk('T398','新PIN登录可用',kNew.code===200&&r.code===200,kNew.code+'/'+r.code);
 /* T415 历史查询: o2结账消失 */
 await pushState({employees:EMPLOYEES('4444'),orders:ORDERS.filter(o=>o.client_order_id!=='o2')});
 r=await req('GET','/kds/orders',undefined,kNew);
 chk('T415','结账后orders不含o2',!(r.d.orders||[]).some(o=>o.client_order_id==='o2'),
   (r.d.orders||[]).map(o=>o.client_order_id).join(','));
 r=await req('GET','/kds/history',undefined,kNew);
 chk('T415','历史查询接口可用',r.code===200,r.code+' '+JSON.stringify(r.d));
 const dbFiles=fs.readdirSync(DATA).filter(f=>/\.db$/.test(f));
 let histRow='no-db-file';
 try{const {DatabaseSync}=require('node:sqlite');
  const db=new DatabaseSync(path.join(DATA,dbFiles[0]),{readOnly:true});
  const row=db.prepare("SELECT status,checked_out_at FROM kds_local_orders WHERE client_order_id='o2'").get();
  histRow=JSON.stringify(row);db.close()}catch(e){histRow='ERR '+e.message}
 chk('T415','库行保留checked_out留痕',histRow.indexOf('checked_out')>=0,'files='+dbFiles.join(',')+' row='+histRow);
 /* waiter真页面 T369/T381/T385 (恢复快照/名册原PIN? 001/002未变) */
 await pushState({employees:EMPLOYEES('4444')});
 await waiterCDP();
 /* 重启: 无mock真通道未配置 + 持久化 */
 child.kill();await sleep(800);startServer(false);await waitPing();
 const w2r=await login('waiter','002','2222','devW2');
 r=await req('POST','/waiter/pay/create',{table_id:'T2',idem_key:'r3-pay-restart'},w2r);
 chk('T377','无真通道配置回503不假装收款',r.code===503&&r.d.error==='pay_not_configured',
   r.code+' '+JSON.stringify(r.d));
 const kR=await login('kds','003','4444','devK-hot','热菜');
 r=await req('GET','/kds/orders',undefined,kR);
 const i1r=r.d&&r.d.orders&&r.d.orders.find(o=>o.client_order_id==='o1')
   &&r.d.orders.find(o=>o.client_order_id==='o1').items.find(i=>i.client_item_id==='i1');
 chk('T408','重启后状态仍served(DB持久)',!!i1r&&i1r.status==='served','login'+kR.code+' orders'+r.code+' '+(i1r&&i1r.status)+' '+JSON.stringify(r.d).slice(0,200));
 child.kill();
 fs.writeFileSync(path.join(__dirname,'R3-http-result.json'),JSON.stringify(out,null,1));
 console.log('TOTAL',out.filter(x=>x.ok).length,'PASS /',out.filter(x=>!x.ok).length,'FAIL');
})().catch(e=>{console.error(e);console.log(childLog.slice(-3000));try{child.kill()}catch(_){}process.exit(1)});
