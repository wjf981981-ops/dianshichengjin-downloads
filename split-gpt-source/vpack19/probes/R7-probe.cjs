'use strict';
/* R7 复测探针: main.js Electron桩真运行 + db.js真SQLite(node:sqlite垫片) + 真HTTP + tools/devices真跑
   端口: main硬编码17888/18080/18081(源码无env覆盖,短暂占用); 自建监听用19461段 */
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),net=require('net'),crypto=require('crypto'),Module=require('module');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const OUT=path.join(__dirname,'R7-results.json');
const R={}; const rec=(id,obj)=>{R[id]=obj;console.log(id,JSON.stringify(obj).slice(0,600));};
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
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-r7-'));
const appData=path.join(tmp,'appData'),userData0=path.join(tmp,'userData'),dataDir=path.join(tmp,'data'),pics=path.join(tmp,'pics');
for(const d of [path.join(appData,'Dianshichengjin'),userData0,dataDir,pics])fs.mkdirSync(d,{recursive:true});
fs.writeFileSync(path.join(appData,'Dianshichengjin','data-path.json'),JSON.stringify({dataDir}));
const paths={appData,userData:dataDir,pictures:pics,temp:tmp,home:tmp,desktop:tmp};
const handlers={},listeners={};let loginItem=null;
const sender={getURL:()=>'file:///'+APP+'/index.html',on:()=>{},send:()=>{},
 getPrintersAsync:async()=>[],print:(o,cb)=>cb(true),executeJavaScript:async()=>null,
 capturePage:async()=>({toDataURL:()=>'data:image/png;base64,iVBORw0KGgo='})};
const win={isDestroyed:()=>false,webContents:sender,loadURL:()=>{},close:()=>{},show:()=>{},focus:()=>{},
 maximize:()=>{},minimize:()=>{},setFullScreen:()=>{},isMaximized:()=>false,on:()=>{},once:()=>{}};
const electron={app:{getPath:k=>paths[k]||userData0,setPath:(k,v)=>{paths[k]=v;},setAppUserModelId:()=>{},
  disableHardwareAcceleration:()=>{},commandLine:{appendSwitch:()=>{}},requestSingleInstanceLock:()=>true,
  on:()=>{},whenReady:()=>Promise.resolve(),getVersion:()=>'1.0.87',isPackaged:false,quit:()=>{},relaunch:()=>{},
  setLoginItemSettings:o=>{loginItem=o;},getLoginItemSettings:()=>({openAtLogin:!!(loginItem&&loginItem.openAtLogin)})},
 BrowserWindow:Object.assign(function(){return win;},{getAllWindows:()=>[win],fromWebContents:()=>win}),
 Menu:{setApplicationMenu:()=>{},buildFromTemplate:()=>({})},
 ipcMain:{handle:(ch,fn)=>{handlers[ch]=fn;},on:(ch,fn)=>{listeners[ch]=fn;}},
 shell:{openPath:async()=>'',openExternal:async()=>{}},
 dialog:{showOpenDialog:async()=>({canceled:true,filePaths:[]}),showMessageBox:async()=>({})},
 protocol:{registerSchemesAsPrivileged:()=>{},handle:()=>{}},
 net:{fetch:async()=>new Response('x')},
 desktopCapturer:{getSources:async()=>[{id:'screen:0',display_id:'1',thumbnail:{toDataURL:()=>'data:image/png;base64,SCREENSHOTDATA'}}]},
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
  rs=>{let d='';rs.on('data',c=>d+=c);rs.on('end',()=>resolve({code:rs.statusCode,headers:rs.headers,body:d.slice(0,800)}));});
 rq.on('error',e=>resolve({code:0,headers:{},body:String(e.message)}));
 rq.setTimeout(5000,()=>{rq.destroy();resolve({code:-1,headers:{},body:'timeout'});});
 if(body)rq.write(body);rq.end();});
(async()=>{
 require(path.join(APP,'main.js'));
 const ev={sender,senderFrame:{url:sender.getURL()}};
 const evEvil={sender:{getURL:()=>'https://evil.example.com/x'},senderFrame:{url:'https://evil.example.com/x'}};
 await sleep(900);
 const H=handlers,L=listeners;
 const call=async(ch,...a)=>{try{return await H[ch](ev,...a);}catch(e){return{threw:String(e.message||e)};}};
 const sync=(ch,...a)=>{const e={sender,senderFrame:{url:sender.getURL()}};try{L[ch](e,...a);}catch(err){return{threw:String(err.message||err)};}return e.returnValue;};
 const syncEvil=(ch,...a)=>{const e={sender:evEvil.sender,senderFrame:evEvil.senderFrame};try{L[ch](e,...a);}catch(err){return{threw:String(err.message||err)};}return e.returnValue;};

 /* 种子数据 */
 let sv=sync('dscj-db-save','pcpos_v1',JSON.stringify({store:{name:'R7店'},tables:[],dishes:[],members:[{id:'m1',name:'会员甲',phone:'13800001111',balance:100}],bills:[],sec:{pin:'keep'}}),0,'w1',true);
 rec('seed',sv);

 /* T641 未授权IPC: 外部框架/未登录/服务员/自报老板 */
 await H['dscj-session-set'](ev,'','');
 const t641={evilFrameRestore:await H['dscj-db-restore'](evEvil,'x.db'),
  evilFrameSave:syncEvil('dscj-db-save','pcpos_v1','{"store":{"name":"黑"}}',0,'x',true),
  noLoginToken:await call('dscj-print-agent-token'),
  noLoginRestore:await call('dscj-db-restore','x.db'),
  noLoginCaptureAll:await call('dscj-capture-all'),
  noLoginCapture:await call('dscj-capture'),
  noLoginMmConfig:await call('dscj-mm-config-get'),
  noLoginDbSave:sync('dscj-db-save','pcpos_v1',JSON.stringify({store:{name:'未登录改名'},tables:[],dishes:[]}),0,'w1',true)};
 await H['dscj-session-set'](ev,'服务员','小王');
 t641.waiterToken=await call('dscj-print-agent-token');
 t641.waiterCapture=await call('dscj-capture');
 t641.waiterShotList=await call('dscj-shot-list');
 t641.waiterMmConfig=await call('dscj-mm-config-get');
 t641.waiterDbInfo=await call('dscj-db-info');
 /* 自报角色: 同一渲染脚本直接 set 老板 */
 await H['dscj-session-set'](ev,'老板','自报');
 const tok=await call('dscj-print-agent-token');
 t641.selfReportBossTokenOk=!!(tok&&tok.ok&&tok.token); t641.selfReportBossExpiresAt=tok&&tok.expiresAt;
 rec('T641_T664',t641);

 /* T638 参数类型 */
 await H['dscj-session-set'](ev,'老板','罗夏');
 const t638={retentionStr:await call('dscj-db-retention','abc'),
  retentionHuge:await call('dscj-db-retention',99999),
  mmConfigSet:await call('dscj-mm-config-set',{role:'host',evilField:'x',pairCode:'000000',host:'x'.repeat(5000)}),
  shareSourceHuge:await call('dscj-share-source','x'.repeat(100000)),
  controlSendNoProc:await call('dscj-control-send',{type:'__evil__',px:'a'}),
  llmNoCfg:await call('dscj-llm-chat',null,null),
  llmBadMessages:await call('dscj-llm-chat',{provider:'glm',key:''},'notarray'),
  dbSaveRevObj:sync('dscj-db-save','pcpos_v1',JSON.stringify({store:{name:'R7店'},tables:[],dishes:[]}),{evil:1},12345,false),
  deviceKind:await call('dscj-device-command','__proto__','__evil__'),
  bigPageOpts:await call('dscj-db-big-page','pcpos_v1','members',{limit:'x',offset:-5})};
 const mmcfg=await call('dscj-mm-config-get');
 t638.mmConfigAfter={role:mmcfg&&mmcfg.role,hasEvil:JSON.stringify(mmcfg).includes('evilField'),
  pairCodeLen:mmcfg&&mmcfg.pairCode?String(mmcfg.pairCode).length:null,keys:mmcfg?Object.keys(mmcfg):null};
 rec('T638',t638);

 /* T639 非法字段落库 */
 sv=sync('dscj-db-save','pcpos_v1',JSON.stringify({store:{name:'R7店'},tables:[],dishes:[],
  sec:{hacked:true},__proto__:{polluted:1},evilTop:{x:1},members:[{id:'m1',name:'会员甲',phone:'13800001111',balance:100,kdsPin:'1234'}]}),0,'w1',true);
 const ld=sync('dscj-db-load','pcpos_v1'); const parsed=JSON.parse(ld.payload||'{}');
 rec('T639',{saveOk:sv&&sv.ok,secKept:parsed.sec,evilTopKept:!!parsed.evilTop,
  protoField:Object.prototype.hasOwnProperty.call(parsed,'__proto__'),
  kdsPinStripped:!(parsed.members&&parsed.members[0]&&parsed.members[0].kdsPin),
  protoPolluted:({}).polluted||null});
 delete Object.prototype.polluted;

 /* T640 超大 payload: shot-save 12MB / kds set-state 大 / print 5MB */
 const bigPng='data:image/png;base64,'+Buffer.alloc(12*1024*1024,0x41).toString('base64');
 const shot=await call('dscj-shot-save',bigPng,'点食成金截图-r7big.png');
 let shotSize=0;try{shotSize=fs.statSync(path.join(pics,'点食成金截图','点食成金截图-r7big.png')).size;}catch(e){}
 const kdsBig=await call('dscj-kds-lan-set-state',{orders:[{id:'o1',items:[],note:'x'.repeat(3*1024*1024)}],employees:[]});
 const printBig=await call('dscj-print-raw',{printer:{ip:'127.0.0.1',port:19461},dataBase64:Buffer.alloc(5*1024*1024,1).toString('base64')});
 rec('T640',{shotOk:shot&&shot.ok,shotFileBytes:shotSize,kdsBigState:JSON.stringify(kdsBig).slice(0,200),
  print5MB:JSON.stringify(printBig).slice(0,200)});

 /* T661 路径穿越/信息泄露 */
 const t661={shotTraversal:await call('dscj-shot-save','data:image/png;base64,iVBORw0KGgo=','../../evil.png'),
  shotDeleteTraversal:await call('dscj-shot-delete','../../../etc/passwd'),
  restoreTraversal:await call('dscj-db-restore','../../etc/passwd'),
  imageTraversal:sync('dscj-db-image-data','../../etc/passwd'),
  dbInfo:await call('dscj-db-info'),
  dataPath:await call('dscj-data-path')};
 t661.evilFileExists=fs.existsSync(path.join(tmp,'evil.png'))||fs.existsSync('/tmp/evil.png');
 rec('T661',t661);

 /* T671 打印任意目标: 自建监听19461收字节 + 非法目标 */
 let received=0;const srv=net.createServer(s=>{s.on('data',d=>{received+=d.length;});});
 await new Promise(r=>srv.listen(19461,'127.0.0.1',r));
 const pr=await call('dscj-print-raw',{printer:{ip:'127.0.0.1',port:19461},dataBase64:Buffer.from('HELLO-PRINT-BYTES').toString('base64')});
 await sleep(300);
 const t671={loopbackArbitraryPort:{res:pr,receivedBytes:received}};
 for(const [ip,port,label] of [['8.8.8.8',9100,'public'],['evil.example.com',9100,'hostname'],
   ['192.168.1.100',22,'lowport'],['192.168.1.100',99999,'badport'],['999.1.1.1',9100,'badip']]){
  t671[label]=await call('dscj-print-test',{printer:{ip,port}});}
 srv.close();
 rec('T671',t671);

 /* T656 非标准端口出站 */
 const dev=require(path.join(APP,'devices.js'));
 const t656={};
 for(const [label,fn] of [
  ['payHttp',()=>dev.payRequest('http://127.0.0.1:19461/x',{})],
  ['payPrivateHttps',()=>dev.payRequest('https://192.168.1.1:8443/x',{})],
  ['payPublicOddPort',()=>dev.payRequest('https://8.8.8.8:19461/x',{a:1})],
  ['llmNoKey',()=>dev.llmChat({provider:'glm'},[{role:'user',content:'x'}])],
  ['printerStatusPublic',()=>dev.printerStatus('8.8.8.8',22)],
  ['printerStatusHostname',()=>dev.printerStatus('evil.example.com',9100)]]){
  try{const r=await Promise.race([fn(),sleep(6000).then(()=>'TIMEOUT6s')]);
   t656[label]=JSON.stringify(r).slice(0,220);}catch(e){t656[label]='ERR:'+String(e.message||e).slice(0,220);}}
 rec('T656_T670dev',t656);

 /* HTTP 真探针 17888/18080/18081 */
 const H1={Host:'127.0.0.1:18080'},HE={Host:'127.0.0.1:18080',Origin:'https://evil.example.com'},
  HD={Host:'evil.example.com'},HN={Host:'192.168.1.10:17888',Origin:'null'},
  HKE={Host:'192.168.1.10:17888',Origin:'https://evil.example.com'},HK={Host:'192.168.1.10:17888'};
 const httpR={
  printHealth:await req(18080,'/health',H1),
  printHealthEvilOrigin:await req(18080,'/health',HE),
  printHealthDomainHost:await req(18080,'/health',HD),
  printOptionsEvil:await req(18080,'/print',HE,'OPTIONS'),
  printNoTokenLocal:await req(18080,'/printers',H1),
  printWrongTokenLocal:await req(18080,'/printers',{...H1,'X-Print-Token':'wrongwrong'}),
  printDrawerNoTokenLocal:await req(18080,'/drawer',H1,'POST',JSON.stringify({ip:'8.8.8.8',port:9100})),
  kdsPing:await req(17888,'/kds/ping',HK),
  kdsPingEvilOrigin:await req(17888,'/kds/ping',HKE),
  kdsPingDomainHost:await req(17888,'/kds/ping',{Host:'evil.example.com'}),
  kdsOrdersNoAuth:await req(17888,'/kds/orders',HK),
  waiterMenuNoAuth:await req(17888,'/waiter/menu',HK),
  mmPingNullOrigin:await req(17888,'/mm/ping',HN),
  mmHashesNoAuth:await req(17888,'/mm/hashes',HK,'POST',JSON.stringify({key:'pcpos_v1'})),
  mmSnapshotNoAuth:await req(17888,'/mm/snapshot',HK,'POST',JSON.stringify({key:'pcpos_v1'})),
  mmPairWrong:await req(17888,'/mm/pair',HK,'POST',JSON.stringify({pairCode:'000000',deviceId:'r7x',name:'x'})),
  payNotifyNoSign:await req(17888,'/pay/notify',{Host:'evil.example.com'},'POST',JSON.stringify({outTradeNo:'x',amountFen:1})),
  traversal:await req(17888,'/../main.js',HK),
  traversal2:await req(17888,'/waiter/../db.js',HK),
  xssReflect:await req(17888,'/kds/ping?x=<script>alert(1)</script>',HK),
  toolNoToken:await req(18081,'/tool',{Host:'127.0.0.1:18081'},'POST',JSON.stringify({action:'status'})),
  toolWrongToken:await req(18081,'/tool',{Host:'127.0.0.1:18081','X-Tool-Token':'wrong'},'POST',JSON.stringify({action:'status'}))};
 for(const k of Object.keys(httpR)){const r=httpR[k];
  httpR[k]={code:r.code,acao:r.headers['access-control-allow-origin']||null,body:String(r.body).slice(0,260)};}
 rec('HTTP',httpR);

 /* T649/T650/T673 mm token 生命周期+重放 (db层真跑, 独立目录) */
 const {createDb}=require(path.join(APP,'db.js'));
 const dir2=path.join(tmp,'db2');fs.mkdirSync(dir2,{recursive:true});
 let db2=createDb({dataDir:dir2,Database});
 const cfg=db2.mmEnsureConfig();
 const pair=db2.mmPair(cfg.pairCode,'devR7','副机R7','192.168.1.50');
 const auth1=db2.mmAuth(pair.token,'192.168.1.50');
 const authReplayDiffIp=db2.mmAuth(pair.token,'192.168.1.99');
 const authReplayAgain=db2.mmAuth(pair.token,'10.0.0.5');
 const rot=db2.mmRotateToken(pair.token,'192.168.1.50');
 const toolTokFile=path.join(dataDir,'tool-agent.json');
 let toolTok={};try{toolTok=JSON.parse(fs.readFileSync(toolTokFile,'utf8'));}catch(e){}
 const printTokFile=path.join(dataDir,'print-agent.json');
 let printTok={};try{printTok=JSON.parse(fs.readFileSync(printTokFile,'utf8'));}catch(e){}
 rec('T649_T650_T673',{pairOk:pair.ok,tokenExpiresAt:pair.tokenExpiresAt|| (auth1&&auth1.tokenExpiresAt)||null,
  authOk:!!auth1,replayDiffIpOk:!!authReplayDiffIp,replayAgainOk:!!authReplayAgain,
  rotateOk:rot.ok,oldAfterRotate:!!db2.mmAuth(pair.token,'192.168.1.50'),
  pairCodeInDbBytes:fs.readFileSync(path.join(dir2,'点石成金.db')).includes(Buffer.from(cfg.pairCode)),
  toolTokenFileKeys:Object.keys(toolTok),toolTokenHasExpiry:!!(toolTok.expiresAt||toolTok.createdAt),
  printTokenFileKeys:Object.keys(printTok),printTokenCreatedAt:printTok.createdAt||null});
 db2.close();

 /* T677/T679/T682/T686 图片与非对象 */
 const dir3=path.join(tmp,'db3');fs.mkdirSync(dir3,{recursive:true});
 let db3=createDb({dataDir:dir3,Database});
 const pngBuf=Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.alloc(3000,7)]);
 const pngUrl='data:image/png;base64,'+pngBuf.toString('base64');
 const svg='<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script>'+'x'.repeat(3000)+'</svg>';
 const svgUrl='data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');
 let r=db3.save('pcpos_v1',JSON.stringify({store:{name:'图店'},dishes:[{id:'d1',img:pngUrl},{id:'d2',img:svgUrl},
  {id:'d3',img:'data:image/png;base64,!!!invalid!!!'+'A'.repeat(3000)},
  {id:'d4',img:'https://evil.example.com/x.png'},
  {id:'d5',img:'data:image/png;base64,'+Buffer.alloc(3000,9).toString('base64')}]}),0,'w',true);
 let p3=JSON.parse(db3.load('pcpos_v1').payload);
 const imgRef=p3.dishes[0].img;
 const info1=db3.info();
 const imgFiles1=fs.readdirSync(path.join(dir3,'图片'));
 rec('T682',{saveOk:r.ok,imagesRejected:r.imagesRejected,realPngRef:imgRef,
  svgKeptInline:String(p3.dishes[1].img).slice(0,60),svgLen:String(p3.dishes[1].img).length,
  invalidB64Kept:String(p3.dishes[2].img).slice(0,60),httpsKept:p3.dishes[3].img,
  fakePngCleared:p3.dishes[4].img==='',imgCount:info1.imgCount,imgFiles:imgFiles1});
 /* T679 删文件 */
 const imgName=String(imgRef).replace('dscj-img://','');
 fs.unlinkSync(path.join(dir3,'图片',imgName));
 rec('T679',{imageDataAfterDelete:db3.imageData(imgName),loadOk:db3.load('pcpos_v1').ok,
  infoImgCountStill:db3.info().imgCount,hasMissingApi:Object.keys(db3).filter(k=>/miss|orphan|cleanup/i.test(k))});
 /* T677 孤儿清理: 重新存图后去引用 */
 db3.save('pcpos_v1',JSON.stringify({store:{name:'图店'},dishes:[{id:'d1',img:pngUrl}]}),0,'w',true);
 const before=fs.readdirSync(path.join(dir3,'图片'));
 db3.save('pcpos_v1',JSON.stringify({store:{name:'图店'},dishes:[]}),0,'w',true);
 const clean0=db3.cleanupOrphanImages(0);
 const after=fs.readdirSync(path.join(dir3,'图片'));
 /* 在用图不删 */
 db3.save('pcpos_v1',JSON.stringify({store:{name:'图店'},dishes:[{id:'d1',img:pngUrl}]}),0,'w',true);
 const cleanKeep=db3.cleanupOrphanImages(0);
 rec('T677',{before,orphanClean:clean0,after,keepReferenced:cleanKeep,
  filesNow:fs.readdirSync(path.join(dir3,'图片')),imgCount:db3.info().imgCount});
 /* T686 */
 const t686={};
 for(const bad of ['[1,2]','null','123','"str"','{bad','',123,null]){
  t686[String(bad)]=db3.save('pcpos_v1',bad,0,'w',true);}
 t686.stateIntact=JSON.parse(db3.load('pcpos_v1').payload).store.name;
 rec('T686',t686);
 /* T688 big索引失败时状态已提交? 删big_bills表后存bills */
 const raw=new Database(path.join(dir3,'点石成金.db'));
 try{raw.exec('DROP TABLE big_bills');}catch(e){}
 raw.close();
 const r688=db3.save('pcpos_v1',JSON.stringify({store:{name:'图店2'},dishes:[],
  bills:[{id:'b1',paid:10,ts:Date.now()}]}),0,'w',true);
 let stateAfter688='';try{stateAfter688=JSON.parse(db3.load('pcpos_v1').payload).store.name;}catch(e){stateAfter688='loaderr:'+e.message;}
 rec('T688',{saveResult:r688,stateCommittedDespiteBigFail:stateAfter688});
 db3.close();

 /* T674/T704 tools-agent真跑 (独立实例, 19462/19463) */
 const {createToolsAgent}=require(path.join(APP,'tools-agent.js'));
 const toolDir=path.join(tmp,'tools');fs.mkdirSync(toolDir,{recursive:true});
 const fakeApp={getPath:k=>toolDir};
 const ta=createToolsAgent({app:fakeApp,shell:electron.shell,dialog:electron.dialog,BrowserWindow:electron.BrowserWindow,
  getWindow:()=>win,onDianbaoOrder:()=>{}});
 const start1=await ta.dispatch('dianbaoStart',{port:19462,resetAuth:true});
 const start2=await ta.dispatch('dianbaoStart',{port:19462});
 await new Promise(res=>{const s=net.connect(19462,'127.0.0.1',()=>{
   s.write(JSON.stringify({cmd:'order',device:'attacker-dev',table:'A1',items:[{name:'x',qty:1}]})+'\n');
   setTimeout(()=>{s.end();res();},400);});s.on('error',()=>res());});
 const st1=ta.dianbaoState();
 const stop1=await ta.dispatch('dianbaoStop',{});const stop2=await ta.dispatch('dianbaoStop',{});
 const unknown=await ta.dispatch('__evil__',{});const badParams=await ta.dispatch('launch',null);
 /* HTTP 工具端口占用静默失效 */
 const blocker=net.createServer();await new Promise(r=>blocker.listen(19463,'127.0.0.1',r));
 ta.startHttp(19463);await sleep(500);
 const toolHttpAfterConflict=await req(19463,'/tool',{},'POST',JSON.stringify({action:'status'}));
 blocker.close();await sleep(300);
 const toolHttpAfterFree=await req(19463,'/tool',{},'POST',JSON.stringify({action:'status'}));
 rec('T674_T704',{start1:{ok:start1.ok,msg:String(start1.msg||'').slice(0,160)},startAgainOk:start2.ok,
  pinnedIp:st1.auth.pinnedIp,ordersAccepted:st1.orders.length,hasToken:st1.auth.hasToken,rejected:st1.auth.rejected,
  stopIdempotent:[stop1.ok,stop2.ok],unknownAction:unknown,badParams:JSON.stringify(badParams).slice(0,200),
  toolHttpConflictCode:toolHttpAfterConflict.code,toolHttpAfterFreeCode:toolHttpAfterFree.code,
  toolTokenLen:String(ta.token()).length});
 ta.shutdown();

 /* T642 preload真跑枚举桥 */
 const bridges={};const ipcRendererStub={invoke:async()=>({}),send:()=>{},sendSync:()=>({}),on:()=>{}};
 const preloadCode=fs.readFileSync(path.join(APP,'preload.js'),'utf8');
 const preloadFn=new Function('require',preloadCode);
 preloadFn(r=>{if(r==='electron')return{contextBridge:{exposeInMainWorld:(n,o)=>{bridges[n]=Object.keys(o);}},ipcRenderer:ipcRendererStub};
   throw new Error('unexpected '+r);},
  );
 rec('T642',{bridges,bridgeCount:Object.keys(bridges).length,
  totalMethods:Object.values(bridges).reduce((a,b)=>a+b.length,0),
  rawIpcExposed:Object.values(bridges).flat().some(k=>/ipcRenderer|fs|child/i.test(k))});

 /* T672 remember主进程 */
 await H['dscj-session-set'](ev,'','');
 await call('dscj-remember-set',{merchantId:'100001',account:'boss',pw:'secret123'});
 const encFile=path.join(dataDir,'remember-login.enc');
 const enc=fs.existsSync(encFile)?fs.readFileSync(encFile,'utf8'):'';
 const got=await call('dscj-remember-get');
 await call('dscj-remember-clear');
 rec('T672main',{encHasPlaintext:enc.includes('secret123'),roundTripPw:got&&got.data&&got.data.pw,
  afterClear:(await call('dscj-remember-get')).data});

 R._tmp=tmp;
 fs.writeFileSync(OUT,JSON.stringify(R,null,1));
 console.log('DONE',OUT,'tmp',tmp);
 process.exit(0);
})().catch(e=>{console.error(e);try{fs.writeFileSync(OUT,JSON.stringify(R,null,1));}catch(_){}process.exit(1);});
