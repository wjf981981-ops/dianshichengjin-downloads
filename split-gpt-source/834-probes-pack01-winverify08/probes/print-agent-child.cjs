'use strict';
/* fix4 T799/R015: 独立子进程启动打印助手(抽取重建 src-fixed/main.js 打印段(DSCJ_SRC_FIXED 可指向 rebuild 输出目录),真实HTTP),
   用于异常退出(kill -9)后 nonce 持久性、nobody 权限拒绝、写失败 fail-closed。
   用法: node print-agent-child.cjs <userDataDir>  就绪后 stdout 一行 READY <token> */
const fs=require('fs'),path=require('path'),http=require('http'),vm=require('vm');
const userData=process.argv[2];
const SRC_DIR=process.env.DSCJ_SRC_FIXED?path.resolve(process.env.DSCJ_SRC_FIXED):path.join(__dirname,'..','src-fixed');
const mainSrc=fs.readFileSync(path.join(SRC_DIR,'main.js'),'utf8');
function seg(src,a,b){const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('seg '+a);return src.slice(i,j)}
// winverify08: printCalls持久化到userData/print-calls.txt(跨子进程累计, 启动不重置),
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
setTimeout(()=>{console.log('READY '+ctx.printAgentToken()+' pid='+process.pid);},300);
setInterval(()=>{},1000);
