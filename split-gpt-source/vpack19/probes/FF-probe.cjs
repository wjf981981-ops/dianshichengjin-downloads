'use strict';
/* FF 复测探针: main Electron桩真运行 + db真SQLite + 真HTTP(17888硬编码) + tools/devices真跑
   自建监听 19551 段 */
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),net=require('net'),crypto=require('crypto'),Module=require('module');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const OUT=path.join(__dirname,'FF-results.json');
const R={}; const rec=(id,obj)=>{R[id]=obj;console.log(id,JSON.stringify(obj).slice(0,700));};
const {DatabaseSync}=require('node:sqlite');
class Database{constructor(f){this.db=new DatabaseSync(f);}
 pragma(s,o){if(/=/.test(s)){try{this.db.exec('PRAGMA '+s)}catch(e){}return;}
  const r=this.db.prepare('PRAGMA '+s).all();if(o&&o.simple){const x=r[0]||{};return x[Object.keys(x)[0]];}return r;}
 exec(s){return this.db.exec(s);}
 prepare(s){const st=this.db.prepare(s);return{get:(...a)=>st.get(...a),all:(...a)=>st.all(...a),
  run:(...a)=>{const r=st.run(...a);return{changes:Number(r.changes)};}};}
 transaction(fn){const self=this;const run=(...a)=>{self.db.exec('BEGIN IMMEDIATE');
  try{const r=fn(...a);self.db.exec('COMMIT');return r;}catch(e){try{self.db.exec('ROLLBACK')}catch(_){}throw e;}};
  run.immediate=run;return run;}
 async backup(d){this.db.exec("VACUUM INTO '"+String(d).replace(/'/g,"''")+"'");}
 close(){try{this.db.close()}catch(e){}}}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-ff-'));
const appData=path.join(tmp,'appData'),dataDir=path.join(tmp,'data'),pics=path.join(tmp,'pics');
for(const d of [path.join(appData,'Dianshichengjin'),dataDir,pics])fs.mkdirSync(d,{recursive:true});
fs.writeFileSync(path.join(appData,'Dianshichengjin','data-path.json'),JSON.stringify({dataDir}));
const paths={appData,userData:dataDir,pictures:pics,temp:tmp,home:tmp,desktop:tmp};
const handlers={},listeners={};
const sender={getURL:()=>'file:///'+APP+'/index.html',on:()=>{},send:()=>{},
 getPrintersAsync:async()=>[],print:(o,cb)=>cb(true),executeJavaScript:async()=>null,
 capturePage:async()=>({toDataURL:()=>'data:image/png;base64,iVBORw0KGgo='})};
const win={isDestroyed:()=>false,webContents:sender,loadURL:()=>{},close:()=>{},show:()=>{},focus:()=>{},
 maximize:()=>{},minimize:()=>{},setFullScreen:()=>{},isMaximized:()=>false,on:()=>{},once:()=>{}};
const electron={app:{getPath:k=>paths[k]||tmp,setPath:(k,v)=>{paths[k]=v;},setAppUserModelId:()=>{},
  disableHardwareAcceleration:()=>{},commandLine:{appendSwitch:()=>{}},requestSingleInstanceLock:()=>true,
  on:()=>{},whenReady:()=>Promise.resolve(),getVersion:()=>'1.0.87',isPackaged:false,quit:()=>{},relaunch:()=>{},
  setLoginItemSettings:()=>{},getLoginItemSettings:()=>({openAtLogin:false})},
 BrowserWindow:Object.assign(function(){return win;},{getAllWindows:()=>[win],fromWebContents:()=>win}),
 Menu:{setApplicationMenu:()=>{},buildFromTemplate:()=>({})},
 ipcMain:{handle:(ch,fn)=>{handlers[ch]=fn;},on:(ch,fn)=>{listeners[ch]=fn;}},
 shell:{openPath:async()=>'',openExternal:async()=>{}},
 dialog:{showOpenDialog:async()=>({canceled:true,filePaths:[]}),showMessageBox:async()=>({})},
 protocol:{registerSchemesAsPrivileged:()=>{},handle:()=>{}},
 net:{fetch:async()=>new Response('x')},
 desktopCapturer:{getSources:async()=>[{id:'screen:0',display_id:'1',thumbnail:{toDataURL:()=>'data:image/png;base64,SCREEN'}}]},
 screen:{getAllDisplays:()=>[{id:1,size:{width:1440,height:900},scaleFactor:1,bounds:{x:0,y:0,width:1440,height:900}}],
  getPrimaryDisplay:()=>({id:1,size:{width:1440,height:900},scaleFactor:1,bounds:{x:0,y:0,width:1440,height:900}})},
 session:{defaultSession:{}},globalShortcut:{register:()=>{},unregisterAll:()=>{}},
 safeStorage:{isEncryptionAvailable:()=>true,
  encryptString:s=>Buffer.from('ENC:'+Buffer.from(s).toString('base64')),
  decryptString:b=>Buffer.from(String(b).slice(4),'base64').toString()}};
const origLoad=Module._load;
Module._load=function(req,...a){if(req==='electron')return electron;
 if(req==='better-sqlite3')return Database;return origLoad.call(this,req,...a);};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const req=(port,p,headers,method,body)=>new Promise(resolve=>{
 const rq=http.request({host:'127.0.0.1',port,path:p,method:method||'GET',headers:headers||{}},
  rs=>{let d='';rs.on('data',c=>d+=c);rs.on('end',()=>resolve({code:rs.statusCode,body:d.slice(0,900)}));});
 rq.on('error',e=>resolve({code:0,body:String(e.message)}));
 rq.setTimeout(5000,()=>{rq.destroy();resolve({code:-1,body:'timeout'});});
 if(body)rq.write(body);rq.end();});
const passHash=(()=>{const salt=crypto.randomBytes(16).toString('hex');
 return 'p2$120000$'+salt+'$'+crypto.pbkdf2Sync('pos-merchant:100001:boss123456',Buffer.from(salt,'hex'),120000,32,'sha256').toString('hex');})();

(async()=>{
 require(path.join(APP,'main.js'));
 const ev={sender,senderFrame:{url:sender.getURL()}};
 await sleep(900);
 const H=handlers,L=listeners;
 const call=async(ch,...a)=>{try{return await H[ch](ev,...a);}catch(e){return{threw:String(e.message||e)};}};
 const sync=(ch,...a)=>{const e={sender,senderFrame:{url:sender.getURL()}};
  try{L[ch](e,...a);}catch(err){return{threw:String(err.message||err)};}return e.returnValue;};

 /* 种子: 未登录 save(全新库 storeAccounts 放行, sec 应被剥) */
 let sv=sync('dscj-db-save','pcpos_v1',JSON.stringify({store:{name:'FF店'},tables:[],dishes:[],
  members:[{id:'m1',name:'会员甲',phone:'13800001111',balance:100}],bills:[],
  sec:{role:'集团总经理'},storeAccounts:[{id:'st1',merchantId:'100001',account:'boss',passHash}]}),0,'w1',true);
 rec('seed',{ok:sv&&sv.ok,stripped:sv&&sv.strippedFields});

 /* T641/T664 未登录 + 自报 */
 const t641={};
 t641.noLoginCapture=await call('dscj-capture');
 t641.noLoginShotList=await call('dscj-shot-list');
 t641.noLoginMm=await call('dscj-mm-config-get');
 t641.noLoginDbInfo=await call('dscj-db-info');
 t641.selfReport=await call('dscj-session-set','老板','自报');
 t641.tokenAfterSelfReport=await call('dscj-print-agent-token');
 t641.wrongLogin=await call('dscj-session-login','100001','boss','wrongpass');
 const login=await call('dscj-session-login','100001','boss','boss123456');
 t641.loginOk=!!(login&&login.ok); t641.hasToken=!!(login&&login.token);
 await call('dscj-session-set','集团总经理','罗夏',login&&login.token);
 t641.adminCapture=await call('dscj-capture');
 t641.adminMm=await call('dscj-mm-config-get');
 await call('dscj-session-set','服务员','小王');
 t641.waiterCapture=await call('dscj-capture');
 t641.waiterMm=await call('dscj-mm-config-get');
 t641.waiterDbInfo=await call('dscj-db-info');
 t641.waiterDataPath=await call('dscj-data-path');
 await call('dscj-session-set','集团总经理','罗夏'); // 预览退出: verified 仍在
 t641.backToAdminCapture=await call('dscj-capture');
 rec('T641_T664_T661',{noLoginCapture:t641.noLoginCapture,noLoginShotList:t641.noLoginShotList,
  noLoginMmPair:t641.noLoginMm&&t641.noLoginMm.pairCode,noLoginMmToken:!!(t641.noLoginMm&&t641.noLoginMm.token),
  noLoginDbInfoPaths:t641.noLoginDbInfo&&[t641.noLoginDbInfo.dbPath,t641.noLoginDbInfo.imgDir],
  selfReport:t641.selfReport,tokenAfterSelfReport:t641.tokenAfterSelfReport,
  wrongLogin:t641.wrongLogin,loginOk:t641.loginOk,hasToken:t641.hasToken,
  adminCaptureOk:!!(t641.adminCapture&&t641.adminCapture.ok),
  adminMmPairing:t641.adminMm&&[t641.adminMm.pairingEnabled,t641.adminMm.pairCode],
  waiterCapture:t641.waiterCapture,waiterMmPair:t641.waiterMm&&t641.waiterMm.pairCode,
  waiterDbInfoPaths:t641.waiterDbInfo&&[t641.waiterDbInfo.dbPath,t641.waiterDbInfo.backupDir],
  waiterDataPath:t641.waiterDataPath,
  backToAdminCaptureOk:!!(t641.backToAdminCapture&&t641.backToAdminCapture.ok)});

 /* T639 服务员写 sec/自造字段/改哈希 */
 await call('dscj-session-set','服务员','小王');
 sv=sync('dscj-db-save','pcpos_v1',JSON.stringify({store:{name:'FF店'},tables:[],dishes:[],
  sec:{hacked:true},evilTop:{x:1},
  storeAccounts:[{id:'st1',merchantId:'100001',account:'boss',passHash:'p2$1$aa$bb'}],
  members:[{id:'m1',name:'会员甲',phone:'13800001111',balance:100}]}),0,'w1',true);
 let ld=sync('dscj-db-load','pcpos_v1'); let parsed=JSON.parse(ld.payload||'{}');
 rec('T639',{saveOk:sv&&sv.ok,stripped:sv&&sv.strippedFields,sec:parsed.sec||null,
  evilTop:!!parsed.evilTop,passHashKept:parsed.storeAccounts&&parsed.storeAccounts[0].passHash===passHash});

 /* T640/T638 (管理员) */
 await call('dscj-session-set','集团总经理','罗夏');
 const bigPng='data:image/png;base64,'+Buffer.alloc(12*1024*1024,0x41).toString('base64');
 const shot=await call('dscj-shot-save',bigPng,'点食成金截图-ffbig.png');
 let shotSize=0;try{shotSize=fs.statSync(path.join(pics,'点食成金截图','点食成金截图-ffbig.png')).size;}catch(e){}
 const kdsBig=await call('dscj-kds-lan-set-state',{orders:[{id:'o1',items:[],note:'x'.repeat(5*1024*1024)}],employees:[]});
 rec('T640_T638',{shot,shotFileBytes:shotSize,kdsBig,
  shareHuge:await call('dscj-share-source','x'.repeat(100000)),
  bigPageBad:await call('dscj-db-big-page','pcpos_v1','members',{limit:'x'}),
  bigPageKind:await call('dscj-db-big-page','pcpos_v1','evil',{}),
  saveRevObj:sync('dscj-db-save','pcpos_v1','{"store":{"name":"FF店"}}',{evil:1},'w',false),
  llmBad:await call('dscj-llm-chat',{provider:'glm',key:'k'},[{role:'evil',content:'x'}]),
  llmHuge:await call('dscj-llm-chat',{provider:'glm',key:'k'},[{role:'user',content:'x'.repeat(9000)}])});

 /* T670/T650 多机 HTTP */
 const pairDisabled=await req(17888,'/mm/pair',{'Content-Type':'application/json'},'POST',
  JSON.stringify({code:'123456',deviceId:'mm-ff',name:'副机'}));
 const setPair=await call('dscj-mm-config-set',{pairingEnabled:true});
 const cfg=await call('dscj-mm-config-get');
 const pair=await req(17888,'/mm/pair',{'Content-Type':'application/json'},'POST',
  JSON.stringify({code:cfg.pairCode,deviceId:'mm-ff',name:'副机'}));
 let pairJson={};try{pairJson=JSON.parse(pair.body);}catch(e){}
 const hashesOk=await req(17888,'/mm/hashes',
  {'Content-Type':'application/json',Authorization:'Bearer '+(pairJson.token||''),'X-Device-Id':'mm-ff'},
  'POST',JSON.stringify({key:'pcpos_v1'}));
 const hashesWrongDev=await req(17888,'/mm/hashes',
  {'Content-Type':'application/json',Authorization:'Bearer '+(pairJson.token||''),'X-Device-Id':'mm-evil'},
  'POST',JSON.stringify({key:'pcpos_v1'}));
 rec('T670_T650http',{pairDisabled,setPair,pairCodeLen:cfg.pairCode&&cfg.pairCode.length,
  pairCode:pair.code,pairOk:!!pairJson.ok,hashesOk:hashesOk.code,hashesWrongDev:hashesWrongDev.code});

 /* T656/T671 */
 const devices=require(path.join(APP,'devices.js'));
 let listenerBytes=0;
 const listener=net.createServer(sock=>{sock.on('data',d=>{listenerBytes+=d.length;});});
 await new Promise(r=>listener.listen(19551,'127.0.0.1',r));
 const printBadPort=await call('dscj-print-raw',{printer:{ip:'127.0.0.1',port:19551},
  dataBase64:Buffer.from('HELLO').toString('base64')});
 await sleep(300); listener.close();
 let payErr='',openTcpErr='';
 try{await devices.payRequest('https://8.8.8.8:19551/pay',{});}catch(e){payErr=e.message;}
 try{devices.openTcp({ip:'8.8.8.8',port:9100},()=>{},()=>{});}catch(e){openTcpErr=e.message;}
 rec('T656_T671',{printBadPort,listenerBytes,payErr,openTcpErr,
  printerStatusPublic:await devices.printerStatus('8.8.8.8',9100),
  printerStatusBadPort:await devices.printerStatus('127.0.0.1',19551)});

 /* T649/T673/T704/T674 tools */
 const {createToolsAgent}=require(path.join(APP,'tools-agent.js'));
 const toolDir=path.join(tmp,'tools');fs.mkdirSync(toolDir,{recursive:true});
 const tools=createToolsAgent({app:{getPath:()=>toolDir},shell:{openPath:async()=>'',openExternal:async()=>{}},
  dialog:{showOpenDialog:async()=>({canceled:true,filePaths:[]})},
  BrowserWindow:Object.assign(function(){return win;},{getAllWindows:()=>[win]}),
  getWindow:()=>win,onDianbaoOrder:()=>{}});
 const blocker=net.createServer();await new Promise(r=>blocker.listen(19552,'127.0.0.1',r));
 tools.startHttp(19552);await sleep(400);
 const st1=tools.httpStatus();
 blocker.close();await sleep(1600);
 const st2=tools.httpStatus();
 const tok1=tools.token();
 const tokFile=JSON.parse(fs.readFileSync(path.join(toolDir,'tool-agent.json'),'utf8'));
 const callTool=(token)=>req(19552,'/tool',{'Content-Type':'application/json','X-Tool-Token':token},
  'POST',JSON.stringify({action:'toolHttpStatus',params:{}}));
 const toolOk1=await callTool(tok1);
 const rot=await tools.dispatch('toolTokenRotate',{});
 const toolOld=await callTool(tok1);
 const toolNew=await callTool(rot.token);
 rec('T649_T673_T704',{conflictStatus:st1,afterRelease:st2,
  tokenFileKeys:Object.keys(tokFile),expiresInDays:Math.round((tokFile.expiresAt-Date.now())/86400000),
  toolOk1:toolOk1.code,rotateOk:rot.ok,oldTokenCode:toolOld.code,newTokenCode:toolNew.code});
 tools.shutdown();

 const dbStart=await tools.dispatch('dianbaoStart',{mode:'tcp',port:19553});
 const sendFrame=(obj)=>new Promise(res=>{const c=net.connect(19553,'127.0.0.1',()=>{
   c.write(JSON.stringify(obj)+'\n');setTimeout(()=>{c.destroy();res();},350);});
  c.on('error',()=>res());});
 await sendFrame({cmd:'order',device:'db1',table:'A1',items:[{dish:'菜',qty:1}]});
 const dbState1=tools.dianbaoState();
 await tools.dispatch('dianbaoStop',{});
 const dbStart2=await tools.dispatch('dianbaoStart',{mode:'tcp',port:19553,trustFirstFrame:true});
 await sendFrame({cmd:'order',device:'db1',table:'A2',items:[{dish:'菜',qty:1}]});
 const dbState2=tools.dianbaoState();
 rec('T674',{startOk:dbStart.ok,ordersAfterNoToken:dbState1.orders.length,
  pinnedAfterNoToken:dbState1.auth.pinnedIp,rejected:dbState1.auth.rejected,
  trustStartOk:dbStart2.ok,ordersAfterTrust:dbState2.orders.length,
  pinnedAfterTrust:dbState2.auth.pinnedIp});
 await tools.dispatch('dianbaoStop',{});

 /* db 单元: T682/T665/T679/T688/T650/T670 */
 const {createDb}=require(path.join(APP,'db.js'));
 const dbDir=path.join(tmp,'dbunit');fs.mkdirSync(dbDir,{recursive:true});
 const db=createDb({dataDir:dbDir,Database});
 const png1x1='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=';
 const bigPngData='data:image/png;base64,'+Buffer.concat([
  Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.alloc(3000,7)]).toString('base64');
 let r=db.save('pcpos_v1',JSON.stringify({store:{name:'图店'},tables:[],dishes:[
   {id:'d1',name:'菜',price:10,img:'data:image/svg+xml;base64,'+Buffer.from('<svg onload=alert(1)>').toString('base64')},
   {id:'d2',name:'菜2',price:10,img:'data:image/png;base64,!!!invalid!!!'},
   {id:'d3',name:'菜3',price:10,img:'https://evil.example.com/x.png'},
   {id:'d4',name:'菜4',price:10,img:bigPngData}],
  members:[],bills:[{id:'b1',total:10,ts:Date.now()}],
  logs:[{act:'储值',detail:'会员13800001111 secret123 token=abc123'}]}),0,'w',true);
 let loaded=JSON.parse(db.load('pcpos_v1').payload);
 const imgRef=loaded.dishes[3].img;
 const info1=db.info();
 const imgFile=path.join(dbDir,'图片',String(imgRef).replace('dscj-img://',''));
 if(fs.existsSync(imgFile))fs.unlinkSync(imgFile);
 const info2=db.info();
 rec('T682_T665_T679',{saveOk:r.ok,imagesRejected:r.imagesRejected,
  svg:loaded.dishes[0].img,invalid:loaded.dishes[1].img,external:loaded.dishes[2].img,
  goodRef:imgRef,logDetail:loaded.logs[0].detail,
  missingBefore:info1.missingImages,missingAfter:info2.missingImages,
  missingNames:info2.missingImageNames});
 /* T688: 删 big_bills 后 save 应整单回滚 */
 const raw=new DatabaseSync(path.join(dbDir,'点石成金.db'));
 raw.exec('DROP TABLE big_bills');raw.close();
 const revBefore=db.load('pcpos_v1').rev;
 r=db.save('pcpos_v1',JSON.stringify({store:{name:'图店2'},tables:[],dishes:[],members:[],
  bills:[{id:'b2',total:20,ts:Date.now()}]}),revBefore,'w',false);
 loaded=JSON.parse(db.load('pcpos_v1').payload);
 rec('T688',{saveOk:r.ok,error:r.error,storeAfter:loaded.store.name,revBefore,revAfter:db.load('pcpos_v1').rev});
 /* mm 单元 */
 const cfg0=db.mmEnsureConfig();
 const pairOff=db.mmPair('123456','dev1','副机','192.168.1.50',{});
 const setOn=db.mmSetPairing(true);
 const cfg1=db.mmEnsureConfig();
 const paired=db.mmPair(cfg1.pairCode,'dev1','副机','192.168.1.50',{});
 const authSameSubnet=db.mmAuth(paired.token,'192.168.1.99','dev1');
 const authDiffSubnet=db.mmAuth(paired.token,'10.0.0.99','dev1');
 const authDiffDevice=db.mmAuth(paired.token,'192.168.1.50','devEvil');
 const rotated=db.mmRotateToken(paired.token,'192.168.1.50','dev1');
 const oldAfterRotate=db.mmAuth(paired.token,'192.168.1.50','dev1');
 rec('T670_T650db',{pairingDefault:cfg0.pairingEnabled,pairCodeDefault:cfg0.pairCode,
  pairOff:pairOff.error,setOn:setOn.pairingEnabled,pairedOk:paired.ok,
  authSameSubnet:!!authSameSubnet,authDiffSubnet:!!authDiffSubnet,
  authDiffDevice:!!authDiffDevice,rotateOk:rotated.ok,oldAfterRotate:!!oldAfterRotate});
 db.close();

 /* preload 桥面 */
 const bridges={};
 const preloadElectron={contextBridge:{exposeInMainWorld:(k,v)=>{bridges[k]=v;}},
  ipcRenderer:{invoke:async()=>({ok:true}),send:()=>{},on:()=>{},sendSync:()=>''}};
 Module._load=function(req,...a){if(req==='electron')return preloadElectron;return origLoad.call(this,req,...a);};
 delete require.cache[path.join(APP,'preload.js')];
 require(path.join(APP,'preload.js'));
 const methodCount=Object.values(bridges).reduce((n,b)=>n+Object.keys(b).length,0);
 const shotHuge=await bridges.dscjTools.shotSave('x'.repeat(12*1024*1024),'n.png');
 rec('T642',{bridges:Object.keys(bridges),methodCount,
  hasSessionLogin:typeof bridges.dscjSession.login,
  hasCrypto:typeof (bridges.dscjCrypto&&bridges.dscjCrypto.pbkdf2),
  shotHugeLocal:shotHuge});

 fs.writeFileSync(OUT,JSON.stringify(R,null,1));
 console.log('DONE',OUT);
 process.exit(0);
})().catch(e=>{console.error('PROBE FAIL',e);fs.writeFileSync(OUT,JSON.stringify(R,null,1));process.exit(1);});
