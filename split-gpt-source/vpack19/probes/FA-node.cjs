'use strict';
/* FA Node真跑: R020点菜宝TCP去重(19511) / T159 db服务员回调缺金额 / T034 main IPC门禁 */
const fs=require('fs'),os=require('os'),path=require('path'),net=require('net'),Module=require('module');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const results=[];
const rec=(name,pass,info)=>{results.push({name,pass,info});
 console.log(pass?'PASS':'FAIL',name,info)};

async function dianbao(){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fa-dianbao-'));
 const {createToolsAgent}=require(path.join(APP,'tools-agent.js'));
 const orders=[];
 const agent=createToolsAgent({
  app:{getPath:()=>tmp},shell:{},dialog:{},BrowserWindow:{getAllWindows:()=>[]},
  getWindow:()=>null,onDianbaoOrder:r=>orders.push(r)});
 const r=await agent.dispatch('dianbaoStart',{mode:'tcp',port:19511,allowIps:['127.0.0.1']});
 const frame=JSON.stringify({cmd:'order',device:'db1',table:'A1',
  orderId:'DB-FA-001',items:[{name:'回锅肉',qty:1,price:42}]})+'\n';
 const frame2=JSON.stringify({cmd:'order',device:'db1',table:'A1',
  orderId:'DB-FA-002',items:[{name:'回锅肉',qty:1,price:42}]})+'\n';
 const noId=JSON.stringify({cmd:'add',device:'db1',table:'A2',
  items:[{name:'冰粉',qty:1}]})+'\n';
 const send=buf=>new Promise((res,rej)=>{
  const s=net.connect(19511,'127.0.0.1',()=>{s.write(buf);
   setTimeout(()=>{s.end();res()},300)});
  s.on('error',rej)});
 await send(frame);await send(frame);await send(frame2);
 await send(noId);await send(noId);
 await new Promise(r=>setTimeout(r,500));
 const ids=orders.map(o=>o.orderId||'(无单号:'+o.cmd+')');
 rec('R020-dianbao-dedupe',
  orders.length===3&&ids[0]==='DB-FA-001'&&ids[1]==='DB-FA-002',
  'start='+JSON.stringify(r).slice(0,80)+' 收到'+orders.length+'单 ids='+JSON.stringify(ids)
  +' state订单='+agent.dianbaoState().orders.length);
 await agent.dispatch('dianbaoStop',{});
 agent.shutdown();
}

function dbTest(){
 const {DatabaseSync}=require('node:sqlite');
 class Database{
  constructor(file){this.db=new DatabaseSync(file)}
  pragma(s,opts){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return}
   const rows=this.db.prepare('PRAGMA '+s).all();
   if(opts&&opts.simple){const r=rows[0]||{};return r[Object.keys(r)[0]]}return rows}
  exec(s){return this.db.exec(s)}
  prepare(s){const st=this.db.prepare(s);return{
   get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
   run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes)}}}}
  transaction(fn){const self=this;
   const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
    try{const r=fn(...a);self.db.exec('COMMIT');return r}
    catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e}};
   run.immediate=run;return run}
  async backup(dest){this.db.exec("VACUUM INTO '"+String(dest).replace(/'/g,"''")+"'")}
  close(){try{this.db.close()}catch(e){}}
 }
 const {createDb}=require(path.join(APP,'db.js'));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'FA-db-'));
 const r=createDb({dataDir:dir,Database});
 r.waiterPayCreate({out_trade_no:'FA-W-NULL',table_id:'t1',table_name:'A1',amount_fen:8000,channel:'wechat',emp_no:'001'});
 const markNull=r.waiterPayMarkPaid('FA-W-NULL','TR-NULL',null);
 const getNull=r.waiterPayGet?r.waiterPayGet('FA-W-NULL'):null;
 const markOk=r.waiterPayMarkPaid('FA-W-NULL','TR-NULL',8000);
 const markDup=r.waiterPayMarkPaid('FA-W-NULL','TR-NULL2',8000);
 rec('T159-waiter-amount-null',
  markNull.ok===false&&markNull.error==='amount_missing'&&markNull.changed===false
   &&(!getNull||getNull.status!=='paid')
   &&markOk.ok===true&&markOk.changed===true
   &&markDup.already_paid===true,
  'null='+JSON.stringify(markNull)+' 状态='+(getNull&&getNull.status)
  +' 正确金额='+JSON.stringify(markOk)+' 重复='+JSON.stringify(markDup));
 r.close();
}

async function ipcTest(){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fa-main-'));
 const appData=path.join(tmp,'appData'),userData=path.join(tmp,'userData');
 fs.mkdirSync(path.join(appData,'Dianshichengjin'),{recursive:true});
 fs.mkdirSync(userData,{recursive:true});
 const dd=path.join(tmp,'data');fs.mkdirSync(dd);
 fs.writeFileSync(path.join(appData,'Dianshichengjin','data-path.json'),
  JSON.stringify({dataDir:dd}));
 const handlers={},listeners={};
 const sender={getURL:()=>'file:///'+APP+'/index.html'};
 const win={isDestroyed:()=>false,webContents:sender};
 const electron={app:{getPath:k=>k==='appData'?appData:userData,setPath:()=>{},
   setAppUserModelId:()=>{},disableHardwareAcceleration:()=>{},
   commandLine:{appendSwitch:()=>{}},requestSingleInstanceLock:()=>true,
   on:()=>{},whenReady:()=>new Promise(()=>{}),getVersion:()=>'1.0.87',
   isPackaged:false,quit:()=>{},relaunch:()=>{}},
  BrowserWindow:Object.assign(function(){return win},
   {getAllWindows:()=>[win],fromWebContents:()=>win}),
  Menu:{setApplicationMenu:()=>{},buildFromTemplate:()=>({})},
  ipcMain:{handle:(ch,fn)=>{handlers[ch]=fn},on:(ch,fn)=>{listeners[ch]=fn}},
  shell:{openPath:async()=>'',openExternal:async()=>{}},
  dialog:{showOpenDialog:async()=>({canceled:true,filePaths:[]}),
   showMessageBox:async()=>({})},
  protocol:{registerSchemesAsPrivileged:()=>{},handle:()=>{}},
  net:{fetch:async()=>new Response('x')},
  desktopCapturer:{getSources:async()=>[]},
  screen:{getAllDisplays:()=>[],getPrimaryDisplay:()=>({scaleFactor:1})},
  session:{defaultSession:{}},globalShortcut:{register:()=>{},unregisterAll:()=>{}}};
 const origLoad=Module._load;
 Module._load=function(req,...a){
   if(req==='electron')return electron;
   return origLoad.call(this,req,...a)};
 require(path.join(APP,'main.js'));
 const ev={sender,senderFrame:{url:sender.getURL()}};
 const sens=['dscj-db-backup','dscj-db-shard-backup','dscj-db-open-folder',
  'dscj-shot-open-folder','dscj-update-apply','dscj-update-auto-set','dscj-db-restore'];
 const call=async ch=>{
   if(!handlers[ch])return{missing:true};
   try{return await handlers[ch](ev,'x')}catch(e){return{error:String(e&&e.message||e)}}};
 const denied=r=>r&&r.ok===false&&r.error==='ipc_not_allowed';
 let info=[];
 let allDenied=true;
 for(const ch of sens){const d=await call(ch);info.push('未登录'+ch+'='+(denied(d)?'拒':JSON.stringify(d).slice(0,60)));
  if(!denied(d))allDenied=false}
 await handlers['dscj-session-set'](ev,'服务员','小王');
 for(const ch of sens){const d=await call(ch);info.push('服务员'+ch+'='+(denied(d)?'拒':JSON.stringify(d).slice(0,60)));
  if(!denied(d))allDenied=false}
 await handlers['dscj-session-set'](ev,'老板','罗夏');
 let bossAllowed=0;
 for(const ch of sens){const d=await call(ch);
  if(!denied(d))bossAllowed++;
  info.push('老板'+ch+'='+(denied(d)?'拒':JSON.stringify(d).slice(0,60)))}
 // 角色自报残留: 服务员自报老板仍放行(如实记录)
 await handlers['dscj-session-set'](ev,'老板','冒充者');
 const spoof=await call('dscj-db-backup');
 rec('T034-ipc-admin',allDenied&&bossAllowed===0&&denied(spoof),
  info.join(' | ')+' | 自报老板后db-backup='+(denied(spoof)?'拒(verified会话门禁)':'放行(残留)')
  +' '+JSON.stringify(spoof).slice(0,100)
  +' 注:真老板verified登录需主进程读库验passHash,本桩db不可用未验放行路径');
}

(async()=>{
 await dianbao();
 dbTest();
 await ipcTest();
 console.log('\nSUMMARY',results.filter(r=>r.pass).length,'/',results.length);
 fs.writeFileSync(path.join(__dirname,'FA-node-result.json'),
  JSON.stringify({results},null,1));
 process.exit(results.every(r=>r.pass)?0:1);
})().catch(e=>{console.error(e);process.exit(1)});
