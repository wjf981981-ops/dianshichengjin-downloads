'use strict';
/* fix4 T799/R015: 独立子进程启动打印助手(抽取重建 src-fixed/main.js 打印段(DSCJ_SRC_FIXED 可指向 rebuild 输出目录),真实HTTP),
   用于异常退出(kill -9)后 nonce 持久性、nobody 权限拒绝、写失败 fail-closed。
   用法: node print-agent-child.cjs <userDataDir>  就绪后 stdout 一行 READY <token> */
const fs=require('fs'),path=require('path'),http=require('http'),vm=require('vm');
const userData=process.argv[2];
const SRC_DIR=process.env.DSCJ_SRC_FIXED?path.resolve(process.env.DSCJ_SRC_FIXED):path.join(__dirname,'..','src-fixed');
const mainSrc=fs.readFileSync(path.join(SRC_DIR,'main.js'),'utf8');
function seg(src,a,b){const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('seg '+a);return src.slice(i,j)}
// winverify08/09: printCalls持久化到userData/print-calls.txt(跨子进程累计, 启动不重置),
// 供deny-read路径断言printCallsDelta=0; 只改探针桩, 不改业务代码。
const callsFile=path.join(userData,'print-calls.txt');
let printCalls=0;try{printCalls=parseInt(fs.readFileSync(callsFile,'utf8'),10)||0}catch(e){}
const ctx={console,Buffer,process,require,http,path,URL,setInterval,clearInterval,fs,
  app:{getPath:()=>userData,whenReady:()=>({then:()=>{}})},
  windowsPrinters:async()=>[{name:'P1',isDefault:true}],
  doPrintRaw:async()=>{printCalls++;try{fs.writeFileSync(callsFile,String(printCalls))}catch(e){}return{channel:'stub',sent:true,printed:true,confirmed:true,delivery:'stub'}},
  currentVersion:()=>'fix4-child',DSCJ_DB_BLOCKED:''};
vm.createContext(ctx);
vm.runInContext(seg(mainSrc,'function lanHostOk',"try { ipcMain.handle('dscj-print-agent-token'"),ctx);
ctx.startPrintAgent();
// winverify09/10: 仅当DSCJ_CHILD_EXIT_ON_BLOCKED=1(标准用户主链run.ps1设置)时,
// 启动后核18080是否真监听: 监听才READY; 不监听打印STARTUP-BLOCKED(附同一
// journal文件本身份读取错误码与nonceBroken状态)并以3退出, 使deny-read
// 因果链可实证(Node确实尝试启动、因journal权限拒绝退出)。其它探针不设
// 此env, 行为与winverify08逐字相同。
if(process.env.DSCJ_CHILD_EXIT_ON_BLOCKED==='1'){
  setTimeout(()=>{
    const sock=require('net').connect({host:'127.0.0.1',port:18080,timeout:1500});
    sock.on('connect',()=>{sock.destroy();
      console.log('READY '+ctx.printAgentToken()+' pid='+process.pid);});
    const blocked=()=>{
      let journalRead='READABLE';
      try{fs.readFileSync(path.join(userData,'print-nonces.log'))}
      catch(e){journalRead=e.code||e.message}
      let broken='unknown';
      try{broken=String(vm.runInContext('_printNonceBroken',ctx))}catch(e){}
      console.log('STARTUP-BLOCKED pid='+process.pid+' journalRead='+journalRead+' nonceBroken='+broken);
      process.exit(3);};
    sock.on('error',blocked);sock.on('timeout',()=>{sock.destroy();blocked();});
  },600);
}else{
  setTimeout(()=>{console.log('READY '+ctx.printAgentToken()+' pid='+process.pid);},300);
}
setInterval(()=>{},1000);
