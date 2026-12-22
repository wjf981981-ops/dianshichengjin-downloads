'use strict';
/* R1 main.js Electron桩真运行: T009/T010 kind, T014坏配置三态, T034 IPC矩阵.
   子进程模式 R1_MODE=badjson|nodir|baddir|good */
const fs=require('fs'),os=require('os'),path=require('path'),Module=require('module');
const {execFileSync}=require('child_process');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
if(!process.env.R1_MODE){
  for(const mode of ['badjson','nodir','baddir','good']){
    console.log('=== mode',mode,'===');
    try{console.log(execFileSync(process.execPath,[__filename],
      {env:{...process.env,R1_MODE:mode},encoding:'utf8',timeout:60000}))}
    catch(e){console.log(e.stdout||'',e.stderr||'',String(e).slice(0,300))}}
  process.exit(0);
}
const mode=process.env.R1_MODE;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'r1-main-'));
const appData=path.join(tmp,'appData'),userData=path.join(tmp,'userData');
fs.mkdirSync(path.join(appData,'Dianshichengjin'),{recursive:true});
fs.mkdirSync(userData,{recursive:true});
const pf=path.join(appData,'Dianshichengjin','data-path.json');
if(mode==='badjson')fs.writeFileSync(pf,'{坏JSON');
else if(mode==='nodir')fs.writeFileSync(pf,JSON.stringify({foo:1}));
else if(mode==='baddir'){const blk=path.join(tmp,'blk');fs.writeFileSync(blk,'x');
  fs.writeFileSync(pf,JSON.stringify({dataDir:path.join(blk,'sub')}))}
else if(mode==='good'){const dd=path.join(tmp,'data');fs.mkdirSync(dd);
  fs.writeFileSync(pf,JSON.stringify({dataDir:dd}))}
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
(async()=>{
 require(path.join(APP,'main.js'));
 const ev={sender,senderFrame:{url:sender.getURL()}};
 const badEv={sender:{getURL:()=>'https://evil.example/'},
  senderFrame:{url:'https://evil.example/'}};
 const info=await handlers['dscj-db-info'](ev);
 console.log('INFO',JSON.stringify(info).slice(0,500));
 console.log('HANDLERS',Object.keys(handlers).length,Object.keys(handlers).join(','));
 if(mode==='good'){
  // T034 矩阵: 未登录/服务员/老板 x 敏感通道; 外部框架 x 普通通道
  const sens=['dscj-db-restore','dscj-db-backup','dscj-mm-revoke','dscj-print-token-rotate'];
  for(const ch of sens)if(handlers[ch]){
    const d=await handlers[ch](ev,'x').catch(e=>({error:String(e)}));
    console.log('T034 未登录',ch,JSON.stringify(d).slice(0,160))}
  await handlers['dscj-session-set'](ev,'服务员','小王');
  for(const ch of sens)if(handlers[ch]){
    const d=await handlers[ch](ev,'x').catch(e=>({error:String(e)}));
    console.log('T034 服务员',ch,JSON.stringify(d).slice(0,160))}
  await handlers['dscj-session-set'](ev,'老板','罗夏');
  for(const ch of sens)if(handlers[ch]){
    const d=await handlers[ch](ev,'x').catch(e=>({error:String(e)}));
    console.log('T034 老板',ch,JSON.stringify(d).slice(0,160))}
  const badSender=await handlers['dscj-db-info'](badEv);
  console.log('T034 外部框架 info',JSON.stringify(badSender).slice(0,160));
  // 服务员自报老板角色(残留风险验证)
  await handlers['dscj-session-set'](ev,'老板','冒充者');
  const spoof=handlers['dscj-db-restore']?
    await handlers['dscj-db-restore'](ev,'x'):null;
  console.log('T034 自报老板后restore',JSON.stringify(spoof).slice(0,160));
 }
})().catch(e=>{console.error(e);process.exit(1)});
