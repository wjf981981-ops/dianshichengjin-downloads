'use strict';
/* R8 main.js桩真运行: T734更新IPC/T799局域网明文HTTP实测/T809自启动
   注: main.js硬编码18080/17888, 运行前须确认空闲; CDP/静态服务走19471段 */
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),Module=require('module');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const BASE=path.join(__dirname,'.r8tmp');fs.mkdirSync(BASE,{recursive:true});
(async()=>{
 const R={};
 const tmp=fs.mkdtempSync(path.join(BASE,'r8main-'));
 const appData=path.join(tmp,'appData'),userData=path.join(tmp,'userData');
 fs.mkdirSync(path.join(appData,'Dianshichengjin'),{recursive:true});fs.mkdirSync(userData,{recursive:true});
 fs.writeFileSync(path.join(userData,'.dscj-running'),'999');
 const handlers={},listeners={};let loginItem=null;
 const sender={getURL:()=>'file:///'+APP+'/index.html'};
 const win={isDestroyed:()=>false,loadURL:()=>{},close:()=>{},
  webContents:Object.assign(sender,{getPrintersAsync:async()=>[],on:()=>{},print:(o,cb)=>cb(true),send:()=>{}})};
 const electron={app:{getPath:k=>k==='appData'?appData:userData,setPath:()=>{},setAppUserModelId:()=>{},
   disableHardwareAcceleration:()=>{},commandLine:{appendSwitch:()=>{}},
   requestSingleInstanceLock:()=>true,on:()=>{},whenReady:()=>Promise.resolve(),
   getVersion:()=>'1.0.86',isPackaged:false,quit:()=>{},relaunch:()=>{},
   setLoginItemSettings:o=>{loginItem=o},getLoginItemSettings:()=>({openAtLogin:!!(loginItem&&loginItem.openAtLogin)})},
  BrowserWindow:Object.assign(function(){return win},{getAllWindows:()=>[win],fromWebContents:()=>win}),
  Menu:{setApplicationMenu:()=>{},buildFromTemplate:()=>({})},
  ipcMain:{handle:(ch,fn)=>{handlers[ch]=fn},on:(ch,fn)=>{listeners[ch]=fn}},
  shell:{openPath:async()=>'',openExternal:async()=>{}},
  dialog:{showOpenDialog:async()=>({canceled:true,filePaths:[]}),showMessageBox:async()=>({})},
  protocol:{registerSchemesAsPrivileged:()=>{},handle:()=>{}},
  net:{fetch:async()=>new Response('x')},
  desktopCapturer:{getSources:async()=>[]},
  screen:{getAllDisplays:()=>[],getPrimaryDisplay:()=>({scaleFactor:1})},
  session:{defaultSession:{}},globalShortcut:{register:()=>{},unregisterAll:()=>{}},
  safeStorage:{isEncryptionAvailable:()=>true,
   encryptString:s=>Buffer.from('ENC:'+Buffer.from(s).toString('base64')),
   decryptString:b=>Buffer.from(String(b).slice(4),'base64').toString()}};
 const origLoad=Module._load;
 Module._load=function(req,...a){if(req==='electron')return electron;return origLoad.call(this,req,...a)};
 require(path.join(APP,'main.js'));
 const ev={sender,senderFrame:{url:sender.getURL()}};
 await new Promise(r=>setTimeout(r,800));
 R.handlers=Object.keys(handlers).filter(h=>/update|autostart|version/i.test(h));
 // T809
 R.T809={};
 R.T809.get=await handlers['dscj-autostart-get'](ev);
 R.T809.deniedNoLogin=await handlers['dscj-autostart-set'](ev,true);
 await handlers['dscj-session-set'](ev,'老板','罗夏');
 R.T809.setOn=await handlers['dscj-autostart-set'](ev,true);
 R.T809.loginItem=loginItem;
 R.T809.setOff=await handlers['dscj-autostart-set'](ev,false);
 R.T809.loginItemOff=loginItem;
 R.T809.configFile=fs.readdirSync(userData);
 // T734 更新IPC (不真下载: 只查状态/开关, 真升级阻塞)
 R.T734={};
 for(const h of R.handlers){
  if(/autostart/.test(h))continue;
  try{R.T734[h]=await handlers[h](ev)}catch(e){R.T734[h]='ERR '+e.message}
 }
 const mainSrc=fs.readFileSync(path.join(APP,'main.js'),'utf8');
 R.T734.retryBridge=/os error 32|EBUSY|EPERM/.test(mainSrc);
 R.T734.manualOnly=/manual|手动/.test(mainSrc);
 // T799 真HTTP明文实测
 const req=(port,p,headers,method,body)=>new Promise(resolve=>{
  const rq=http.request({host:'127.0.0.1',port,path:p,method:method||'GET',headers:headers||{}},
   rs=>{let d='';rs.on('data',c=>d+=c);rs.on('end',()=>resolve({code:rs.statusCode,headers:rs.headers,body:d.slice(0,300)}))});
  rq.on('error',e=>resolve({code:0,body:String(e.message)}));
  if(body)rq.write(body);rq.end()});
 R.T799={};
 R.T799.printHealth=await req(18080,'/health',{Host:'127.0.0.1:18080'});
 R.T799.printHealthEvilOrigin=await req(18080,'/health',{Host:'127.0.0.1:18080',Origin:'https://evil.example.com'});
 R.T799.kdsPing=await req(17888,'/kds/ping',{Host:'192.168.1.10:17888'});
 R.T799.mmPing=await req(17888,'/mm/ping',{Host:'192.168.1.10:17888',Origin:'null'});
 // 明文证据: 原始TCP抓包看请求行/令牌头是否明文
 const net=require('net');
 R.T799.plaintextCapture=await new Promise(resolve=>{
  const s=net.connect(18080,'127.0.0.1',()=>{
   s.write('GET /health HTTP/1.1\r\nHost: 127.0.0.1:18080\r\nX-Print-Token: R8TESTTOKEN\r\nConnection: close\r\n\r\n')});
  let d='';s.on('data',c=>d+=c);s.on('end',()=>resolve(d.slice(0,200)));
  s.on('error',e=>resolve('ERR '+e.message));setTimeout(()=>{s.destroy();resolve(d.slice(0,200))},3000)});
 R.T799.listenAddrs=mainSrc.match(/\.listen\([^)]*\)/g);
 fs.writeFileSync(path.join(__dirname,'R8-main-results.json'),JSON.stringify(R,null,1));
 console.log(JSON.stringify(R,null,1));
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
