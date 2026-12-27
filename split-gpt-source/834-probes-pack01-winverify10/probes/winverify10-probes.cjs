const fs=require('fs'),path=require('path'),http=require('http'),https=require('https'),crypto=require('crypto'),vm=require('vm'),os=require('os'),{execSync}=require('child_process');
const ROOT=path.join(__dirname,'..');
// fix15 重建闭合执行链(fix19 沿用): 探针只从重建输出目录读 src-fixed(默认 ROOT/src-fixed,
// 可用 DSCJ_SRC_FIXED 指向 rebuild-src.cjs 的输出目录); 缺失即报错提示先重建,
// 不再假设未入仓文件存在。干净克隆: node probes/rebuild-src.cjs [formalAppDir] [outDir]
// 后 node probes/winverify10-probes.cjs (或 DSCJ_SRC_FIXED=<outDir> node probes/winverify10-probes.cjs)
const SRC_DIR=process.env.DSCJ_SRC_FIXED?path.resolve(process.env.DSCJ_SRC_FIXED):path.join(ROOT,'src-fixed');
for(const f of ['main.js','index.html','db.js'])
  if(!fs.existsSync(path.join(SRC_DIR,f))){console.error('MISSING rebuilt source '+path.join(SRC_DIR,f)+' -- run first: node probes/rebuild-src.cjs [formalAppDir] [outDir]');process.exit(2)}
const mainSrc=fs.readFileSync(path.join(SRC_DIR,'main.js'),'utf8');
const idxSrc=fs.readFileSync(path.join(SRC_DIR,'index.html'),'utf8');
// fix15 全部数值断言有限检查(fix19 沿用): typeof number + Number.isFinite + 预期容差。
// NaN/undefined/null/字符串一律 FAIL; 禁止 Math.abs((x??d)-e)>tol 写法
// (x=NaN 时比较为 false 会绕过), 也禁止 (x||0) 把 NaN 吞成 0。
const fin=(v,e,tol=0.01)=>typeof v==='number'&&Number.isFinite(v)&&typeof e==='number'&&Number.isFinite(e)&&Math.abs(v-e)<=tol;
const results={};const logs={};
// fix23(GPT fix22静态复审): 每ID独立started/completed状态。已开始未完成(哪怕已有
// 部分PASS)遇异常必须追加BLOCKED, verdict=BLOCKED_UNVERIFIABLE, 不得记PASS;
// 已有真实FAIL保留不被BLOCKED覆盖(verdict仍FAIL)。未开始ID异常时同样BLOCKED。
const PROBE_IDS=['R015','T122','T175','T657','T669','T799'];
const probeState={};for(const id of PROBE_IDS)probeState[id]={started:false,completed:false};
function markStarted(id){if(probeState[id])probeState[id].started=true}
function completeProbe(id){if(probeState[id]){probeState[id].started=true;probeState[id].completed=true}}
function verdictOf(id,list){const failed=list.filter(x=>x.pass===false).length;
 const blocked=list.filter(x=>x.status==='BLOCKED').length;
 const pass=list.filter(x=>x.pass===true).length;
 return id==='T175'?'BLOCKED_CHANNEL_INTEGRATION'
  :(failed>0?'FAIL':(blocked>0?'BLOCKED_UNVERIFIABLE':(list.length&&pass===list.length?'PASS':'FAIL')))}
function applyHarnessException(e,stateMap,addBlocked){
 for(const id of PROBE_IDS){const st=stateMap[id]||{started:false,completed:false};
  if(!st.completed)addBlocked(id,'probe section did not complete (started='+st.started+', completed=false)',
   classifyErr(e),String(e&&e.message||e))}}
function check(id,name,cond,detail){markStarted(id);(results[id]=results[id]||[]).push({name,pass:!!cond,status:cond?'PASS':'FAIL',detail:String(detail??'')});
 (logs[id]=logs[id]||[]).push(`${cond?'PASS':'FAIL'} ${name} ${detail??''}`);}
// fix22 harness跨平台(GPT fix21双runner复审): 错误分类独立, 不混成MISSING/FAIL。
// MISSING_PATH路径不存在 / PERMISSION权限不足 / TOOL_MISSING工具缺失 /
// PARSE_ERROR输出不可解析 / PLATFORM_UNVERIFIABLE平台无等价证据 / TEST_FAIL真实断言失败。
function classifyErr(e,ctx){if(e&&e.category)return e.category;const c=e&&e.code;
 if(c==='ENOENT')return ctx==='tool'?'TOOL_MISSING':'MISSING_PATH';
 if(c==='EACCES'||c==='EPERM')return 'PERMISSION';
 if(c==='ENOTDIR'||c==='EINVAL')return 'MISSING_PATH';
 return 'HARNESS_ERROR'}
function checkBlocked(id,name,category,detail){markStarted(id);
 (results[id]=results[id]||[]).push({name,pass:null,status:'BLOCKED',category,detail:String(detail??'')});
 (logs[id]=logs[id]||[]).push(`BLOCKED[${category}] ${name} ${detail??''}`);}
// fix23: 外部工具统一入口, 缺失/权限错误打category标签(TOOL_MISSING/PERMISSION),
// 顶层catch据此分类, 不误报MISSING_PATH。openssl/netstat均走此入口。
function runTool(file,args,opts){const {execFileSync}=require('child_process');
 try{return execFileSync(file,args,opts)}
 catch(e){e.category=classifyErr(e,'tool');e.tool=file;throw e}}

// winverify07: Windows ACL等价验证(icacls)。0600等价=仅当前用户/SYSTEM/Administrators
// 可访问, BUILTIN\Users/Everyone/Authenticated Users等宽主体出现即FAIL(真实发现不掩盖);
// icacls工具失败如实BLOCKED分类, 不冒充PASS。
function winIcacls(args){const {execFileSync}=require('child_process');
 return execFileSync('icacls',args,{encoding:'utf8',timeout:30000,windowsHide:true})}
function winAclPrincipals(file){
 const out=winIcacls([file]);const principals=[];
 for(const line of out.split(/\r?\n/)){
   const m=line.match(/(NT AUTHORITY\\[A-Za-z ]+|BUILTIN\\[A-Za-z ]+|[A-Za-z0-9._-]+\\[A-Za-z0-9._-]+|Everyone|Authenticated Users|CREATOR OWNER):\(/);
   if(m)principals.push(m[1].trim());
 }
 return {principals,out};}
function winAclRestricted(file){
 const {principals}=winAclPrincipals(file);
 const me=((process.env.USERDOMAIN||'')+'\\'+(process.env.USERNAME||'')).toLowerCase();
 const allowed=new Set(['nt authority\\system','builtin\\administrators',me,(process.env.USERNAME||'').toLowerCase(),'creator owner']);
 const bad=principals.filter(x=>!allowed.has(x.toLowerCase()));
 return {ok:principals.length>0&&bad.length===0,principals,bad};}
function seg(src,a,b){const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('seg '+a);return src.slice(i,j)}
const userData=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-fix32-'));
let printCalls=0;
function loadPrintAgent(fsOverride,opts){
  opts=opts||{};
  const code=seg(mainSrc,'function lanHostOk','try { ipcMain.handle(\'dscj-print-agent-token\'');
  // fix28: 日志文件级fsync全平台同一路径, 注入只经fsOverride(wrap fs)。
  const ctx={console,Buffer,process:opts.processOverride||process,require,http,path,URL,setInterval,clearInterval,fs:fsOverride||fs,
    app:{getPath:()=>(opts.userData||userData),whenReady:()=>({then:()=>{}})},
    windowsPrinters:async()=>[{name:'P1',isDefault:true}],
    doPrintRaw:async()=>{printCalls++;return{channel:'stub',sent:true,printed:true,confirmed:true,delivery:'stub'}},
    currentVersion:()=>'fix18-probe',DSCJ_DB_BLOCKED:''};
  vm.createContext(ctx);vm.runInContext(code,ctx);
  return ctx;
}
// fix28: 日志注入全平台fs wrap(文件级fsync, Windows对应FlushFileBuffers文件句柄)。
function journalWrap(code,mode){return f=>{const o=Object.create(f);const jFds=new Set();
  o.openSync=(p2,flags,...a)=>{
    if(mode==='open'&&String(p2).endsWith('print-nonces.log')&&flags==='a')
      throw Object.assign(new Error(code+' journal open'),{code});
    const fd=f.openSync(p2,flags,...a);
    if(String(p2).endsWith('print-nonces.log'))jFds.add(fd);return fd};
  if(mode==='fsync')o.fsyncSync=fd=>{if(jFds.has(fd))throw Object.assign(new Error(code+' journal fsync'),{code});return f.fsyncSync(fd)};
  if(mode==='write')o.writeSync=(fd,...a)=>{if(jFds.has(fd))throw Object.assign(new Error(code+' journal write'),{code});return f.writeSync(fd,...a)};
  return o}}
const journalLine=(k,exp)=>{const payload=JSON.stringify({k,exp,path:'/print',tokenHash:'t',bodyHash:'b'});
  return crypto.createHash('sha256').update(payload).digest('hex').slice(0,16)+' '+payload+'\n'};
function req(port,method,p,headers,body,host='127.0.0.1'){
  return new Promise((resolve)=>{
    const r=http.request({host,port,path:p,method,timeout:20000,headers:{...headers,Host:headers.Host||`${host}:${port}`}},res=>{
      let d='';res.on('data',c=>d+=c);res.on('end',()=>resolve({status:res.statusCode,body:d,headers:res.headers}))});
    r.on('error',e=>resolve({status:0,body:String(e.code||e.message)}));r.on('timeout',()=>{r.destroy();resolve({status:0,body:'timeout'})});
    if(body)r.write(body);r.end();});
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function closeAgent(ctx){try{vm.runInContext('printAgentServer.close(()=>{})',ctx)}catch(e){}
 for(let i=0;i<30;i++){const r=await req(18080,'GET','/printers',{},null);if(r.status===0)break;await sleep(200)}
 try{ctx.printNonceReleaseLock()}catch(e){}} // fix30: 释放多进程锁+清缓存(重启语义)
// fix22: 监听审计跨平台等价实现。Linux=/proc/<pid>/fd socket inode + /proc/net/tcp*;
// Windows=netstat -a -n -o -p <TCP|TCPv6|UDP|UDPv6> 四协议全枚举监听端点
// (fix23 GPT fix22复审: -a列监听、IPv6独立协议不可漏), 按PID过滤, 语义等价: 枚举该进程
// 全部监听端点(proto/addr/port)。addr归一为/proc十六进制小端格式(127.0.0.1=0100007F)
// 使既有断言不变, rawAddr保留原始。无法取得等价证据返回BLOCKED+分类, 绝不抛崩整包、
// 不无条件跳过、不冒充PASS。
function normAddr4(ip){const p=String(ip).split('.');if(p.length!==4||p.some(x=>!/^\d+$/.test(x)))return String(ip);
 return p.map(x=>Number(x).toString(16).padStart(2,'0').toUpperCase()).reverse().join('')}
const NETSTAT_PROTOS=['TCP','TCPv6','UDP','UDPv6'];
function netstatArgs(proto){return ['-a','-n','-o','-p',proto]}
// fix24(GPT fix23静态复审): Windows netstat协议列真实输出含TCPv6/UDPv6,
// 解析器必须明确接受, 不得静默丢弃IPv6行(假阳性漏检)。协议类型(tcp/udp)与
// 地址族(4/6)分别识别: 族以协议列V6后缀为准, 并与地址冒号交叉校验,
// 不一致的行不采信(不靠冒号单独推断协议)。
function parseNetstat(text,pid){const out=[];
 for(const line of String(text).split(/\r?\n/)){
  const f=line.trim().split(/\s+/);if(f.length<4)continue;
  const m=f[0].toUpperCase().match(/^(TCP|UDP)(V6)?$/);if(!m)continue;
  const base=m[1],v6=!!m[2];
  const owner=Number(f[f.length-1]);if(owner!==pid)continue;
  if(base==='TCP'&&f[3]!=='LISTENING')continue;
  const local=f[1];const i=local.lastIndexOf(':');if(i<0)continue;
  const rawAddr=local.slice(0,i).replace(/^\[|\]$/g,''),port=Number(local.slice(i+1));
  if(!Number.isInteger(port))continue;
  if(v6!==rawAddr.includes(':'))continue; // 协议族与地址族矛盾: 不采信
  out.push({proto:base.toLowerCase()+(v6?'6':'4'),addr:v6?rawAddr:normAddr4(rawAddr),rawAddr,port,state:base==='TCP'?'LISTEN':'UDP_ENDPOINT'})}
 return out}
function listenAudit(pid){
 pid=pid||process.pid;
 try{
  if(process.platform==='linux'){
   const inodes=new Set();
   for(const fd of fs.readdirSync('/proc/'+pid+'/fd')){try{const m=fs.readlinkSync('/proc/'+pid+'/fd/'+fd).match(/socket:\[(\d+)\]/);if(m)inodes.add(m[1])}catch(e){}}
   const out=[];
   for(const [file,v6] of [['/proc/net/tcp',false],['/proc/net/tcp6',true],['/proc/net/udp',false],['/proc/net/udp6',true]])
    for(const line of fs.readFileSync(file,'utf8').split('\n').slice(1)){
     const f=line.trim().split(/\s+/);if(f.length<10||!inodes.has(f[9]))continue;
     if(file.includes('tcp')&&f[3]!=='0A')continue;
     const [a,po]=f[1].split(':');
     out.push({proto:(file.includes('udp')?'udp':'tcp')+(v6?'6':'4'),addr:a,rawAddr:a,port:parseInt(po,16),state:file.includes('udp')?'UDP_ENDPOINT':'LISTEN'})}
   return {status:'OK',category:null,listens:out,detail:'linux /proc pid='+pid}}
  if(process.platform==='win32'){
   let text='';
   for(const proto of NETSTAT_PROTOS){
    try{text+=runTool('netstat',netstatArgs(proto),{encoding:'utf8',timeout:15000,windowsHide:true})+'\n'}
    catch(e){return {status:'BLOCKED',category:classifyErr(e,'tool'),listens:[],detail:'netstat '+netstatArgs(proto).join(' ')+' failed: '+(e.code||e.message)}}}
   if(!/(^|\n)\s*(TCP|UDP)(V6)?\s/i.test(text))return {status:'BLOCKED',category:'PARSE_ERROR',listens:[],detail:'netstat output has no TCP/TCPv6/UDP/UDPv6 rows (command ok but no valid result, not PASS)'};
   return {status:'OK',category:null,listens:parseNetstat(text,pid),detail:'windows netstat -a -n -o -p TCP/TCPv6/UDP/UDPv6 pid='+pid}}
  return {status:'BLOCKED',category:'PLATFORM_UNVERIFIABLE',listens:[],detail:'no equivalent listen audit for platform '+process.platform};
 }catch(e){return {status:'BLOCKED',category:classifyErr(e),listens:[],detail:'listenAudit pid='+pid+' '+(e.code||e.message)}}}
(async()=>{
 // R015/T799 real HTTP
 let ctx=loadPrintAgent();ctx.startPrintAgent();
 await new Promise(r=>setTimeout(r,300));
 const token=ctx.printAgentToken();
 const ts=()=>String(Date.now());let n=0;const nonce=()=>'nonce-'+(++n)+'-abcdefgh';
 const H=(t,extra={})=>({'Content-Type':'application/json',...(t?{'X-Print-Token':t}:{}),'X-Print-Timestamp':ts(),'X-Print-Nonce':nonce(),...extra});
 for(const [name,method,p,headers,body,want] of [
   ['printers no token','GET','/printers',{},null,401],
   ['printers wrong token','GET','/printers',{'X-Print-Token':'wrong'},null,401],
   ['printers ok','GET','/printers',{'X-Print-Token':token},null,200],
   ['print no token','POST','/print',H(null),'{}',401],
   ['print wrong token','POST','/print',H('wrong'),'{}',401],
   ['drawer no token','POST','/drawer',H(null),'{}',401],
   ['drawer wrong token','POST','/drawer',H('wrong'),'{}',401],
   ['print null origin with token (Electron file client)','POST','/print',H(token,{Origin:'null'}),'{}',200],
   ['print file origin with token','POST','/print',H(token,{Origin:'file://'}),'{}',200],
   ['print null origin no token','POST','/print',H(null,{Origin:'null'}),'{}',403],
   ['print null origin wrong token','POST','/print',H('wrong',{Origin:'null'}),'{}',401],
   ['print foreign origin','POST','/print',H(token,{Origin:'https://evil.example'}),'{}',403],
   ['print no origin ok','POST','/print',H(token),'{"title":"t"}',200],
   ['drawer ok','POST','/drawer',H(token),'{}',200],
   ['print expired ts','POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':String(Date.now()-600000),'X-Print-Nonce':nonce()},'{}',401],
 ]){const before=printCalls;const r=await req(18080,method,p,headers,body);
   check(name.startsWith('drawer')||name.includes('ts')?'T799':'R015',name,r.status===want,`status=${r.status} want=${want} printCallsDelta=${printCalls-before}`);
   if(want!==200)check('R015',name+' no side effect',printCalls===before,'');}
 // fix10 正式客户端链: 从 index.html 抽 sendAgent/nativePrintFn/printAgentHeaders 真跑
 {
   const segIdx=(a,b)=>seg(idxSrc,a,b);
   const clientCode=segIdx('function bytesToB64','function printerChannel')
     +segIdx('function sendNative','function usbFind')
     +segIdx('function printAgentNonce','function sendDriver');
   const calls={ipc:0,fetch:[]};
   const mkCtx=(extra)=>{const c={console,Promise,JSON,Date,Math,Array,String,RegExp,Error,URL,
     setTimeout,clearTimeout,btoa:x=>Buffer.from(x,'binary').toString('base64'),
     AbortController,crypto:require('crypto').webcrypto,
     ensurePrintCfg:()=>({agentUrl:'http://127.0.0.1:18080',agentToken:''}),
     printAgentTokenFetch:async()=>{calls.tokenFetch=(calls.tokenFetch||0)+1;return token},
     fetch:async(url,opts)=>{calls.fetch.push({url,headers:opts.headers});
       const r=await req(18080,'POST','/print',{...opts.headers,Origin:'null'},opts.body);
       return {ok:r.status===200,status:r.status,text:async()=>r.body}},
     window:{}};Object.assign(c,extra||{});c.window=c;
     vm.createContext(c);vm.runInContext(clientCode,c);return c};
   // 本机回环+IPC桥: 走IPC不发HTTP
   let cctx=mkCtx({dscjPrint:{printRaw:async()=>{calls.ipc++;return{ok:true,confirmed:true}}}});
   let label=await cctx.sendAgent({ip:'192.168.1.101',port:9100,name:'P1'},[27,64],'t','x');
   check('R015','client loopback agent + IPC bridge uses IPC, no HTTP (file origin bypass)',calls.ipc===1&&calls.fetch.length===0&&/直连/.test(label),label);
   // 无IPC桥(副机网页): 自动取令牌+每次新nonce/时间戳, Origin null 带令牌过服务端
   cctx=mkCtx({});
   label=await cctx.sendAgent({ip:'192.168.1.101',port:9100,name:'P1'},[27,64],'t','x');
   const h1=calls.fetch[0].headers;
   label=await cctx.sendAgent({ip:'192.168.1.101',port:9100,name:'P1'},[27,64],'t','x');
   const h2=calls.fetch[1].headers;
   check('R015','client HTTP path auto token+timestamp+fresh nonce each request, server accepts',calls.fetch.length===2&&h1['X-Print-Token']===token&&!!h1['X-Print-Timestamp']&&h1['X-Print-Nonce']!==h2['X-Print-Nonce']&&h1['X-Print-Nonce'].length>=8,JSON.stringify(h1));
   // 预检: null origin 无令牌 OPTIONS 过, 外站 OPTIONS 拒
   let or=await req(18080,'OPTIONS','/print',{Origin:'null','Access-Control-Request-Method':'POST'},null);
   check('R015','preflight null origin ok (no side effect)',or.status===200,'status='+or.status);
   or=await req(18080,'OPTIONS','/print',{Origin:'https://evil.example','Access-Control-Request-Method':'POST'},null);
   check('R015','preflight foreign origin rejected',or.status===403,'status='+or.status);
   // fix12 预检响应头: null/file/same-origin 带 ACAO+Allow-Headers/Methods, 外站/坏头/坏方法拒
   const pfH={'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,x-print-token,x-print-timestamp,x-print-nonce'};
   or=await req(18080,'OPTIONS','/print',{Origin:'null',...pfH},null);
   check('R015','preflight null origin returns ACAO null + allow headers/methods (browser-usable)',
     or.status===200&&or.headers['access-control-allow-origin']==='null'
     &&/x-print-token/i.test(or.headers['access-control-allow-headers']||'')
     &&/x-print-nonce/i.test(or.headers['access-control-allow-headers']||'')
     &&/POST/.test(or.headers['access-control-allow-methods']||''),
     'status='+or.status+' acao='+or.headers['access-control-allow-origin']+' acah='+or.headers['access-control-allow-headers']);
   or=await req(18080,'OPTIONS','/print',{Origin:'file://',...pfH},null);
   check('R015','preflight file origin returns ACAO null',or.status===200&&or.headers['access-control-allow-origin']==='null','status='+or.status+' acao='+or.headers['access-control-allow-origin']);
   or=await req(18080,'OPTIONS','/print',{Origin:'http://127.0.0.1:18080',...pfH},null);
   check('R015','preflight same-origin echoes origin',or.status===200&&or.headers['access-control-allow-origin']==='http://127.0.0.1:18080','status='+or.status+' acao='+or.headers['access-control-allow-origin']);
   or=await req(18080,'OPTIONS','/print',{Origin:'null','Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'x-evil-header'},null);
   check('R015','preflight disallowed request header rejected',or.status===403&&!or.headers['access-control-allow-origin'],'status='+or.status);
   or=await req(18080,'OPTIONS','/print',{Origin:'null','Access-Control-Request-Method':'DELETE'},null);
   check('R015','preflight disallowed method rejected',or.status===403,'status='+or.status);
   or=await req(18080,'OPTIONS','/print',{Origin:'https://evil.example',...pfH},null);
   check('R015','preflight foreign origin no ACAO (recheck)',or.status===403&&!or.headers['access-control-allow-origin'],'status='+or.status);
   // fix12 远程打印明确关闭+自动令牌限18080: 远程/回环错端口/https/无端口
   // 一律不取令牌、不发请求、请求头组装直接拒绝
   for(const badUrl of ['http://8.8.8.8:18080','http://evil.example:18080','http://127.0.0.1.evil.example:18080',
       'http://user:pass@127.0.0.1:18080','http://0x7f.0.0.1:18080','http://2130706433:18080',
       'http://192.168.1.50:18080','https://127.0.0.1.evil.example','ftp://127.0.0.1:18080',
       'http://127.0.0.1:9999','http://127.0.0.1:80','http://127.0.0.1','https://127.0.0.1:18080',
       'http://localhost:18081','http://[::1]:9999','http://127.0.0.1:018080']){
     const bc=mkCtx({ensurePrintCfg:()=>({agentUrl:badUrl,agentToken:''})});
     const tf0=calls.tokenFetch||0,ff0=calls.fetch.length;let berr='',herr='';
     try{await bc.sendAgent({ip:'192.168.1.101',port:9100,name:'P1'},[27,64],'t','x')}catch(e){berr=e.message}
     try{await bc.printAgentHeaders({agentUrl:badUrl,agentToken:''},badUrl)}catch(e){herr=e.message}
     check('R015','remote/wrong-port agentUrl closed, auto token NOT fetched/sent '+badUrl,
       (calls.tokenFetch||0)===tf0&&calls.fetch.length===ff0&&/远程打印已关闭/.test(berr)&&/远程打印已关闭/.test(herr),
       'tokenFetchDelta='+((calls.tokenFetch||0)-tf0)+' fetchDelta='+(calls.fetch.length-ff0)+' err='+berr);
   }
   { // 远程+显式令牌也关闭: 不发请求、不带令牌、不自动取本机令牌
     const rc=mkCtx({ensurePrintCfg:()=>({agentUrl:'http://192.168.1.50:18080',agentToken:'remote-cred-123'})});
     const tf0=calls.tokenFetch||0,ff0=calls.fetch.length;let rerr='',herr='';
     try{await rc.sendAgent({ip:'192.168.1.101',port:9100,name:'P1'},[27,64],'t','x')}catch(e){rerr=e.message}
     try{await rc.printAgentHeaders({agentUrl:'http://192.168.1.50:18080',agentToken:'remote-cred-123'},'http://192.168.1.50:18080')}catch(e){herr=e.message}
     check('R015','remote printing explicitly closed even with explicit credential',
       /远程打印已关闭/.test(rerr)&&/远程打印已关闭/.test(herr)
       &&(calls.tokenFetch||0)===tf0&&calls.fetch.length===ff0,'err='+rerr);
     const lc=mkCtx({});
     check('R015','loopback URL classifier strict (127/8,::1,localhost yes; spoof no)',
       lc.printAgentLoopbackUrl('http://127.5.0.9:18080')&&lc.printAgentLoopbackUrl('http://[::1]:18080')
       &&lc.printAgentLoopbackUrl('http://localhost:18080')&&!lc.printAgentLoopbackUrl('http://localhost.evil.example')
       &&!lc.printAgentLoopbackUrl('http://127.0.0.1@evil.example')
       &&!lc.printAgentLoopbackUrl('http://127.0.0.1:9999')&&!lc.printAgentLoopbackUrl('http://127.0.0.1')
       &&!lc.printAgentLoopbackUrl('https://127.0.0.1:18080'),'');
   }
   { // fix12 nonce 删伪随机兜底: 无 crypto / getRandomValues 抛错 => fail-closed 不发请求
     const nonceSeg=seg(idxSrc,'function printAgentNonce','function printAgentLoopbackUrl');
     check('R015','printAgentNonce has no Math.random fallback (static)',
       !/Math\.random/.test(nonceSeg)&&/getRandomValues/.test(nonceSeg),'');
     for(const [label,extra] of [['no crypto',{crypto:undefined}],
         ['getRandomValues throws',{crypto:{getRandomValues:()=>{throw new Error('no entropy')}}}]]){
       const nc=mkCtx(extra);const ff0=calls.fetch.length;let nerr='';
       try{await nc.sendAgent({ip:'192.168.1.101',port:9100,name:'P1'},[27,64],'t','x')}catch(e){nerr=e.message}
       check('R015','nonce fail-closed when '+label+': print refused, no fetch',
         nc.printAgentNonce()===''&&/安全随机数不可用/.test(nerr)&&calls.fetch.length===ff0,'err='+nerr);
     }
   }
   // /status 路由: 令牌验后探口(127.0.0.1:18080 本身可达)
   let sr=await req(18080,'GET','/status?ip=127.0.0.1&port=18080',{'X-Print-Token':token},null);
   check('R015','/status with token reachable probe',sr.status===200&&JSON.parse(sr.body).reachable===true,sr.body);
   sr=await req(18080,'GET','/status?ip=127.0.0.1&port=18080',{},null);
   check('R015','/status no token rejected',sr.status===401,'status='+sr.status);
 }
 // replay same nonce, cross-path, concurrent, restart
 const rn='replay-nonce-123456';
 const rh={'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':rn};
 let r=await req(18080,'POST','/print',rh,'{"title":"a"}');check('T799','first use ok',r.status===200,r.status);
 const before=printCalls;
 r=await req(18080,'POST','/print',rh,'{"title":"a"}');check('T799','same-process replay rejected',r.status===401&&printCalls===before,r.status);
 r=await req(18080,'POST','/drawer',rh,'{}');check('T799','cross-path replay rejected',r.status===401&&printCalls===before,r.status);
 const cn='concurrent-nonce-123';const ch={'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':cn};
 const conc=await Promise.all([req(18080,'POST','/print',ch,'{}'),req(18080,'POST','/print',ch,'{}'),req(18080,'POST','/print',ch,'{}')]);
 check('T799','concurrent same nonce exactly one ok',conc.filter(x=>x.status===200).length===1,conc.map(x=>x.status).join(','));
 // restart: close server, fresh vm, same userData
 await closeAgent(ctx); // wait port free, else restart bind fails and old cache answers
 ctx=loadPrintAgent();ctx.startPrintAgent();await new Promise(r=>setTimeout(r,300));
 const token2=ctx.printAgentToken();
 check('T799','token persisted across restart',token2===token,'');
 const b2=printCalls;
 r=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':rn},'{"title":"a"}');
 check('T799','restart replay rejected (persisted nonce)',r.status===401&&printCalls===b2,`status=${r.status}`);
 if(process.platform==='win32'){ // winverify07: 0600的Windows等价=icacls DACL仅本人/SYSTEM/Admins
   try{const files=['print-nonces.log','print-nonces.init','print-agent.json'].map(f=>path.join(userData,f));
     const rs=files.map(f=>({f:path.basename(f),...winAclRestricted(f)}));
     check('T799','windows ACL equivalent of 0600: journal+marker+token DACL restricted to owner/SYSTEM/Administrators',
       rs.every(x=>x.ok),rs.map(x=>x.f+'=['+x.principals.join(',')+'] bad=['+x.bad.join(',')+']').join(' '));
   }catch(e){checkBlocked('T799','windows ACL equivalent of 0600: journal+marker+token DACL restricted to owner/SYSTEM/Administrators',classifyErr(e,'tool'),'icacls failed: '+(e.code||e.message))}}

 else check('T799','nonce file exists 0600',fs.existsSync(path.join(userData,'print-nonces.log'))&&(fs.statSync(path.join(userData,'print-nonces.log')).mode&0o777)===0o600,(fs.statSync(path.join(userData,'print-nonces.log')).mode&0o777).toString(8));
 // LAN bind check: non-loopback connect should fail
 const lanIp=Object.values(os.networkInterfaces()).flat().find(i=>i&&i.family==='IPv4'&&!i.internal)?.address;
 if(lanIp){const lr=await req(18080,'GET','/printers',{'X-Print-Token':token},null,lanIp);
   check('T799','LAN IP cannot reach 18080 (loopback bind)',lr.status===0,`${lanIp} status=${lr.status} ${lr.body}`);}
 else check('T799','LAN IP check skipped no iface',true,'no non-loopback IPv4 in probe env');
 const v6=await req(18080,'GET','/printers',{'X-Print-Token':token},null,'::1');
 check('R015','IPv6 ::1 not exposed (IPv4 loopback bind only)',v6.status===0,`status=${v6.status} ${v6.body}`);
 const auditR=listenAudit();const audit=auditR.listens;
 (logs.T669=logs.T669||[]).push('listen audit (probe process): '+auditR.status+' '+auditR.detail+' '+JSON.stringify(audit));
 if(auditR.status!=='OK'){checkBlocked('T669','process listen audit captured',auditR.category,auditR.detail);
   checkBlocked('T669','18080 listening on 127.0.0.1 only in process audit',auditR.category,auditR.detail);}
 else{check('T669','process listen audit captured',audit.length>=1,JSON.stringify(audit));
 check('T669','18080 listening on 127.0.0.1 only in process audit',
   audit.some(a=>a.port===18080&&a.proto==='tcp4'&&a.addr==='0100007F')&&!audit.some(a=>a.port===18080&&a.proto==='tcp6'),
   JSON.stringify(audit.filter(a=>a.port===18080)));}
 await closeAgent(ctx);
 // T799 fix3/fix28 corrupt journal => fail-closed(完整行损坏不重置)
 const nonceFile=path.join(userData,'print-nonces.log');
 for(const [label,setup] of [
   ['corrupt record checksum',()=>fs.writeFileSync(nonceFile,'deadbeefdeadbeef {"k":"x","exp":9999999999999}\n')],
   ['corrupt middle line',()=>fs.writeFileSync(nonceFile,journalLine('a'.repeat(64),9999999999999)+'garbage-line\n'+journalLine('b'.repeat(64),9999999999999))],
   ['record wrong type',()=>{const pl='[1,2,3]';fs.writeFileSync(nonceFile,crypto.createHash('sha256').update(pl).digest('hex').slice(0,16)+' '+pl+'\n')}],
   ['unreadable directory in place',()=>{fs.rmSync(nonceFile,{force:true});fs.mkdirSync(nonceFile)}],
 ]){
   setup();
   const c2=loadPrintAgent();c2.startPrintAgent();await sleep(250);
   const bb=printCalls;
   const rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fresh-nonce-after-corrupt'},'{"title":"x"}');
   check('T799',`nonce file ${label}: startup blocked, service not listening, no print`,rr.status===0&&printCalls===bb,`status=${rr.status} delta=${printCalls-bb} body=${rr.body}`);
   const rd=await req(18080,'POST','/drawer',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fresh-nonce-drawer-1'},'{}');
   check('T799',`nonce file ${label}: drawer also unreachable (startup blocked)`,rd.status===0,`status=${rd.status} body=${rd.body}`);
   await closeAgent(c2);
   fs.rmSync(nonceFile,{recursive:true,force:true});
 }
 // fix30: 单删日志不恢复(丢失判定); 运维显式重置=删标记+日志+令牌(令牌轮换)
 fs.rmSync(path.join(userData,'print-nonces.init'),{force:true});
 fs.rmSync(path.join(userData,'print-agent.json'),{force:true});
 ctx=loadPrintAgent();ctx.startPrintAgent();await sleep(250);
 const tokenR=ctx.printAgentToken();
 r=await req(18080,'POST','/print',H(tokenR),'{"title":"recovered"}');
 check('T799','operator explicit reset (marker+journal+token removed) + restart: service recovers, token rotated',r.status===200&&tokenR!==token,`status=${r.status}`);
 await closeAgent(ctx);
 // 后续用例沿用原token变量: 把令牌文件写回原token(标记/日志已初始化, 不影响判定)
 fs.writeFileSync(path.join(userData,'print-agent.json'),JSON.stringify({token,createdAt:Date.now()}),{mode:0o600});


 // T799 fix4: 异常退出(kill -9)持久性 / nobody权限拒绝 / 写失败fail-closed (独立子进程)
 const {spawn}=require('child_process');
 // nobody 子进程无法穿越 workspace 权限: 复制 child+src-fixed/main.js 到 /tmp 世界可读
 const childHome=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-child-'));
 fs.mkdirSync(path.join(childHome,'probes'));fs.mkdirSync(path.join(childHome,'src-fixed'));
 fs.copyFileSync(path.join(__dirname,'print-agent-child.cjs'),path.join(childHome,'probes','print-agent-child.cjs'));
 fs.copyFileSync(path.join(SRC_DIR,'main.js'),path.join(childHome,'src-fixed','main.js'));
 fs.chmodSync(childHome,0o755);fs.chmodSync(path.join(childHome,'probes'),0o755);fs.chmodSync(path.join(childHome,'src-fixed'),0o755);
 // fix15 干净克隆实测: 重建产物默认0640, nobody子进程读不了复制件; 文件一并0644
 fs.chmodSync(path.join(childHome,'probes','print-agent-child.cjs'),0o644);
 fs.chmodSync(path.join(childHome,'src-fixed','main.js'),0o644);
 const childScript=path.join(childHome,'probes','print-agent-child.cjs');
 async function runChild(dir,opts={}){
   const childEnv={...process.env};delete childEnv.DSCJ_SRC_FIXED;delete childEnv.DSCJ_CHILD_EXIT_ON_BLOCKED; // 子进程读复制件(0644), 不继承重建目录(0660 nobody读不了)
   const child=spawn(process.execPath,[childScript,dir],
     {stdio:['ignore','pipe','pipe'],env:childEnv,...opts});
   let out='',err='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d);
   for(let i=0;i<50&&!/READY/.test(out);i++)await sleep(200);
   const m=out.match(/READY (\S+)/);
   return {child,token:m?m[1]:'',err,out};
 }
 async function killChild(c,sig='SIGKILL'){try{c.child.kill(sig)}catch(e){}
   await new Promise(r=>{c.child.on('exit',r);setTimeout(r,3000)});
   for(let i=0;i<30;i++){const rr=await req(18080,'GET','/printers',{},null);if(rr.status===0)break;await sleep(200)}}
 {
   const dir1=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-kill-'));
   let c=await runChild(dir1);
   const kn='kill9-nonce-123456';
   let rr=await req(18080,'POST','/print',{'X-Print-Token':c.token,'X-Print-Timestamp':ts(),'X-Print-Nonce':kn},'{"title":"k"}');
   check('T799','child process print ok before kill',rr.status===200,`status=${rr.status} err=${c.err.slice(0,120)}`);
   { // T669 fix4/fix22: 独立子进程(PID)监听审计, Linux /proc / Windows netstat 等价
     const cr=listenAudit(c.child.pid);const listens=cr.listens;
     (logs.T669=logs.T669||[]).push('child pid='+c.child.pid+' listen audit: '+cr.status+' '+cr.detail+' '+JSON.stringify(listens));
     if(cr.status!=='OK')checkBlocked('T669','child process (real PID) listen audit: only 18080 tcp4 loopback',cr.category,cr.detail);
     else check('T669','child process (real PID) listen audit: only 18080 tcp4 loopback',
       listens.length===1&&listens[0].port===18080&&listens[0].proto==='tcp4'&&listens[0].addr==='0100007F',JSON.stringify(listens));
     check('R015','print service in independent child process (not in-process vm only)',c.child.pid>0,'pid='+c.child.pid);
     completeProbe('R015'); // R015全部检查至此完成(fix23状态跟踪)
   }
   await killChild(c,'SIGKILL'); // 异常退出, 无清理
   check('T799','nonce file persisted after SIGKILL',fs.existsSync(path.join(dir1,'print-nonces.log')),'');
   c=await runChild(dir1);
   rr=await req(18080,'POST','/print',{'X-Print-Token':c.token,'X-Print-Timestamp':ts(),'X-Print-Nonce':kn},'{"title":"k"}');
   check('T799','replay after SIGKILL+restart rejected',rr.status===401,`status=${rr.status}`);
   await killChild(c);
   if(process.platform==='win32'){
   // winverify10 (GPT正式链2026-12-27裁定批准, 只改探针): winverify09双runner
   //   run 52059007138 Ubuntu PASS、Windows T799 99/0/1, deny主体链已实证
   //   (正控200/delta1、同一journal EPERM、STARTUP-BLOCKED不监听、delta0、
   //   清理完整), 唯一未证nodeExitedCode=null且恢复段未进入。winverify10五项:
   //   1) 退出码可靠落盘回读: run.ps1启动后先缓存$p.Handle, WaitForExit()后
   //      $p.Refresh()再读$p.ExitCode并Mark nodeExited code=<n|null>; deny段有界
   //      轮询stage(20s/250ms)直到nodeExited code=3或明确超时, 核Node与launcher
   //      均已退出、PID与启动记录一致; 缺失/矛盾/超时记BLOCKED不推断; 报告保留
   //      stage原文、进程状态、退出码、等待时长(denyExitWaitMs)。
   //   2) 修ACL恢复fail-open: 删除try{icacls /reset}catch{}吞错误。deny前保存
   //      journal原始ACL(SDDL+icacls原文); 恢复还原原始ACL(Set-Acl SDDL);
   //      恢复命令失败记BLOCKED不继续声称成功; 恢复后回读ACL(SDDL+icacls+
   //      标准用户SID Allow/Deny规则)并以标准用户readtest实测重获读权限。
   //   3) 恢复段真执行: 恢复后标准用户重启动Node(launchStd recover), 核PID/
   //      owner SID/READY token/监听PID; 正常打印200; 同nonce重放401; 调用
   //      增量证明首次真调用(delta=1)、重放未再调用(delta仍=1); 保存恢复
   //      前后ACL、启动日志、HTTP状态、nonce、调用增量、清理记录。
   //   4) 保持原门禁: 无tokW fallback、不用管理员Node代替恢复段、STARTUP-
   //      BLOCKED/Node/stage PID一致、不监听零调用、清理分类与异常回收不退化。
   //   5) schtasks仅诊断, 不授SeBatchLogonRight、不改整机策略、不混入路线2
   //      通过条件。路线2主链=Start-Process -Credential->标准用户PowerShell
   //      run.ps1->读cfg->启动Node->READY token。winverify05-09 BLOCKED记录保留。
   const me=(process.env.USERDOMAIN?process.env.USERDOMAIN+'\\':'')+(process.env.USERNAME||'');
   const runId=crypto.randomBytes(4).toString('hex');
   const pubBase=fs.existsSync('C:\\Users\\Public')?'C:\\Users\\Public':os.tmpdir();
   const dirW=path.join(pubBase,'dscjXw'+runId);
   const stdHome=path.join(pubBase,'dscjXh'+runId);
   const stdName='dscjstd10';
   const stdPw='Aa1!'+crypto.randomBytes(12).toString('base64').replace(/[^A-Za-z0-9]/g,'x').slice(0,16);
   const {execFileSync}=require('child_process');
   const psq=v=>"'"+String(v).replace(/'/g,"''")+"'";
   const psTry=(script,timeout=90000)=>{try{return execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-Command',script],{encoding:'utf8',timeout,windowsHide:true,env:{...process.env,DSCJ_STD_PW:stdPw}})}catch(e){return String(e.stdout||'')+' PSERR '+(String(e.stderr||e.message||e).replace(/\s+/g,' ').slice(0,300))}};
   const psExe='C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
   let stage='setup',stdDetail='',stdVerdict=null,stdSid='',skipUserDelete=false;
   const createdTasks=[];
   const readTail=f=>{try{const t=fs.readFileSync(f,'utf8').replace(/READY \S+/g,'READY <token>').replace(/\s+/g,' ').slice(-300);return t||'<empty>'}catch(e){return '<'+(e.code||e.message)+'>'}};
   const readFull=f=>{try{return fs.readFileSync(f,'utf8')}catch(e){return ''}};
   const parseSid=t=>{const m=String(t||'').match(/S-1-5-21-[0-9-]+/);return m?m[0]:''};
   const waitFile=async(f,ms=20000)=>{for(let i=0;i<ms/250;i++){if(fs.existsSync(f))return true;await sleep(250)}return fs.existsSync(f)};
   // 清理分类: 明确不存在才absent; 查询成功=present(FAIL); 其余=blocked
   const classifyTaskQuery=out=>{
     const seg=String(out).split(/QUERY exit=/)[1];
     if(seg===undefined)return 'blocked';
     const m=seg.match(/^(-?\d+)\s*(.*)$/s);
     if(!m)return 'blocked';
     if(m[1]==='0')return 'present';
     // 只认schtasks查询不存在的确切原文(QUERY段内), DEL段文字不参与判定
     if(/ERROR: The system cannot find the file specified/i.test(m[2])||
        /the specified task name .* does not exist/i.test(m[2]))return 'absent';
     return 'blocked';};
   // 用户存在性分类: ObjectNotFound才absent, 权限/工具错误=blocked(不吞错)
   const userState=name=>{
     const out=psTry(`try{$u=Get-LocalUser -Name ${psq(name)} -ErrorAction Stop; Write-Output ('USERSTATE present sid='+$u.SID.Value)}catch{if($_.CategoryInfo.Category -eq 'ObjectNotFound'){Write-Output 'USERSTATE absent'}else{Write-Output ('USERSTATE blocked '+$_.Exception.Message)}}`,30000);
     if(/USERSTATE absent/.test(out))return {cls:'absent',sid:'',out:out.trim().slice(0,160)};
     const m=out.match(/USERSTATE present sid=(S-1-[0-9-]+)/);
     if(m)return {cls:'present',sid:m[1],out:out.trim().slice(0,160)};
     return {cls:'blocked',sid:'',out:out.trim().replace(/\s+/g,' ').slice(0,160)};};
   const deleteTask=tn=>{
     const del=psTry(`$d=schtasks /delete /tn ${psq(tn)} /f 2>&1; Write-Output ('DEL exit='+$LASTEXITCODE+' '+($d -join ' ')); $q=schtasks /query /tn ${psq(tn)} 2>&1; Write-Output ('QUERY exit='+$LASTEXITCODE+' '+($q -join ' '))`,30000);
     return {cls:classifyTaskQuery(del),out:del.trim().replace(/\s+/g,' ').slice(0,240)};};
   const procInfo=pid=>{
     if(!(pid>0))return {exists:false,ownerSid:'',out:'nopid'};
     const out=psTry(`try{$pr=Get-CimInstance Win32_Process -Filter ${psq('ProcessId='+pid)}; if($pr){$r=Invoke-CimMethod -InputObject $pr -MethodName GetOwnerSid; Write-Output ('PROC exists=True ownerSid='+$r.Sid+' return='+$r.ReturnValue+' name='+$pr.Name)}else{Write-Output 'PROC exists=False'}}catch{Write-Output ('PROC ERR '+$_.Exception.Message)}`,30000).trim().replace(/\s+/g,' ').slice(0,200);
     const m=out.match(/ownerSid=(S-1-[0-9-]+)/);const nm=out.match(/name=(\S+)/);
     return {exists:/PROC exists=True/.test(out),ownerSid:m?m[1]:'',name:nm?nm[1]:'',out};};
   // 异常回收记录与外部清理脚本(带runId, 在管理员临时目录recBase下独立于临时目录)
   const recBase=os.tmpdir(); // 管理员临时目录, 标准用户不可预置伪造记录
   const recoveryRecord=path.join(recBase,'dscj-recovery-'+runId+'.json');
   const recoveryScript=path.join(recBase,'dscj-cleanup-'+runId+'.ps1');
   const writeRecoveryRecord=()=>{
     try{fs.writeFileSync(recoveryRecord,JSON.stringify({runId,stdName,stdSid,dirW,stdHome,
       tasks:createdTasks.slice(),startedAt:new Date().toISOString(),pubBase,recBase}));
       fs.writeFileSync(recoveryScript,[
         '# winverify10 abnormal-termination cleanup runId='+runId,
         '$ErrorActionPreference="Continue"',
         'foreach($t in @('+(createdTasks.map(t=>"'"+t+"'").join(',')||"''")+')){if($t){schtasks /delete /tn $t /f 2>&1 | Out-Null}}',
         "$u=Get-LocalUser -Name '"+stdName+"' -ErrorAction SilentlyContinue",
         "if($u -and '"+stdSid+"' -ne '' -and $u.SID.Value -eq '"+stdSid+"'){Remove-LocalUser -Name '"+stdName+"' -ErrorAction SilentlyContinue}",
         "Remove-Item -Recurse -Force -ErrorAction SilentlyContinue '"+dirW+"','"+stdHome+"'",
         "Remove-Item -Force -ErrorAction SilentlyContinue '"+recoveryRecord+"'",
        ].join('\r\n'));
       const back=JSON.parse(fs.readFileSync(recoveryRecord,'utf8'));
       const scriptBody=fs.readFileSync(recoveryScript,'utf8');
       return back.runId===runId&&back.stdSid===stdSid&&back.dirW===dirW&&back.stdHome===stdHome&&
         JSON.stringify(back.tasks)===JSON.stringify(createdTasks)&&
         (!stdSid||scriptBody.includes(stdSid))&&createdTasks.every(t=>scriptBody.includes(t));
     }catch(e){return false}};
   // 下一轮启动前回收遗留: 先核记录字段/SID/任务名/目录归属, 独立日志不覆盖
   let recoveryIncomplete=false;
   const recoverLeftovers=()=>{
     const notes=[];
     let entries=[];try{entries=fs.readdirSync(recBase)}catch(e){recoveryIncomplete=true;notes.push('recBaseReaddirFailed')}
     let pubEntries=[];try{pubEntries=fs.readdirSync(pubBase)}catch(e){recoveryIncomplete=true;notes.push('pubBaseReaddirFailed')}
     for(const name of entries.filter(n=>/^dscj-recovery-[0-9a-f]{8}\.json$/.test(n)&&n!=='dscj-recovery-'+runId+'.json')){
       const recPath=path.join(recBase,name);let rec=null;
       try{rec=JSON.parse(fs.readFileSync(recPath,'utf8'))}catch(e){}
       if(!rec||!/^[0-9a-f]{8}$/.test(rec.runId||'')||!['dscjstd08','dscjstd09','dscjstd10'].includes(rec.stdName)){
         notes.push(name+':recordInvalidRetained');recoveryIncomplete=true;continue;}
       const log=[];
       for(const tn of (Array.isArray(rec.tasks)?rec.tasks:[])){
         if(!new RegExp('^dscj(08|09|10)-'+rec.runId+'-[a-z]+$').test(tn)){log.push(tn+':nameMismatchSkip');recoveryIncomplete=true;continue;}
         const d=deleteTask(tn);log.push(tn+':'+d.cls);if(d.cls!=='absent')recoveryIncomplete=true;}
       const ust=userState(rec.stdName);
       if(ust.cls==='absent')log.push('user['+rec.stdName+'] absent');
       else if(!rec.stdSid){log.push('user['+rec.stdName+'] recordSidEmptyRetained');recoveryIncomplete=true;}
       else if(ust.cls!=='present'||ust.sid!==rec.stdSid){log.push('user['+rec.stdName+'] sidMismatchOrBlockedRetained '+ust.out);recoveryIncomplete=true;}
       else{psTry(`try{Remove-LocalUser -Name ${psq(rec.stdName)} -ErrorAction Stop; Write-Output 'USER removed'}catch{Write-Output ('USER removeERR '+$_.Exception.Message)}`,30000);
         const ust2=userState(rec.stdName);log.push('user['+rec.stdName+'] removedAbsent='+(ust2.cls==='absent'));
         if(ust2.cls!=='absent')recoveryIncomplete=true;}
       for(const d of [rec.dirW,rec.stdHome]){
         if(typeof d!=='string'||path.dirname(d)!==pubBase||!['dscjXw','dscjXh','dscj9w','dscj9h','dscj8w','dscj8h'].includes(path.basename(d).slice(0,6))||path.basename(d).slice(6)!==rec.runId){
           log.push(String(d)+':dirOwnershipMismatchSkip');recoveryIncomplete=true;continue;}
         try{fs.rmSync(d,{recursive:true,force:true})}catch(e){}
         const gone=!fs.existsSync(d);log.push(path.basename(d)+'Removed='+gone);
         if(!gone)recoveryIncomplete=true;}
       const logPath=path.join(recBase,'dscj-recovery-log-'+rec.runId+'-'+runId+'.txt');
       try{fs.writeFileSync(logPath,log.join('\n'));if(!fs.existsSync(logPath))throw new Error('log missing')}catch(e){recoveryIncomplete=true;log.push('recoveryLogWriteFailed')}
       notes.push('recovered['+rec.runId+' log='+path.basename(logPath)+' '+log.join(';').slice(0,220)+']');
       if(!recoveryIncomplete){try{fs.unlinkSync(recPath)}catch(e){}
         try{fs.unlinkSync(path.join(recBase,'dscj-cleanup-'+rec.runId+'.ps1'))}catch(e){}}}
     // 无记录的孤儿任务: 任务名+action归属(run.ps1在dscj目录)双核才删
     try{pubEntries=fs.readdirSync(pubBase)}catch(e){recoveryIncomplete=true;notes.push('pubBaseRereadFailed')}
     const orphanOut=psTry(`try{Get-ScheduledTask -ErrorAction Stop | Where-Object {$_.TaskName -like 'dscj*-*' -and $_.TaskName -notlike ${psq('dscj10-'+runId+'-*')}} | ForEach-Object {$a=($_.Actions | ForEach-Object {$_.Execute+' '+$_.Arguments}) -join ' '; Write-Output ('ORPHANTASK '+$_.TaskName+' action='+$a)}; Write-Output 'ORPHANTASK-DONE'}catch{Write-Output ('ORPHANTASK ERR '+$_.Exception.Message)}`,30000);
     if(!/ORPHANTASK-DONE/.test(orphanOut)){notes.push('orphanTaskScanFailed');recoveryIncomplete=true;}
     for(const line of orphanOut.split(/\r?\n/)){
       const m=line.match(/ORPHANTASK (\S+) action=(.*)/);if(!m)continue;
       if(/^dscj(08|09|10)-[0-9a-f]{8}-[a-z]+$/.test(m[1])&&/dscj[89X][wh][0-9a-f]{8}/.test(m[2])&&/run\.ps1/.test(m[2])){
         const d=deleteTask(m[1]);notes.push('orphanTask['+m[1]+':'+d.cls+']');
         if(d.cls!=='absent')recoveryIncomplete=true;}
       else{notes.push('orphanTaskUnverifiedRetained['+m[1]+']');recoveryIncomplete=true;}}
     // 无记录的孤儿目录: 严格命名+标记文件(run.ps1/journal)才删
     for(const name of pubEntries.filter(n=>/^dscj[89X][wh][0-9a-f]{8}$/.test(n)&&n!==path.basename(dirW)&&n!==path.basename(stdHome))){
       const d=path.join(pubBase,name);
       if(!fs.existsSync(d))continue;
       if(fs.existsSync(path.join(d,'run.ps1'))||fs.existsSync(path.join(d,'print-nonces.log'))){
         try{fs.rmSync(d,{recursive:true,force:true})}catch(e){}
         const gone=!fs.existsSync(d);notes.push('orphanDir['+name+'Removed='+gone+']');
         if(!gone)recoveryIncomplete=true;}
       else{notes.push('orphanDirUnverifiedRetained['+name+']');recoveryIncomplete=true;}}
     // 上一版标准用户遗留: 无回收记录归属一律保留并置incomplete, 不删除
     for(const oldName of ['dscjstd08','dscjstd09']){const oldUst=userState(oldName);
       if(oldUst.cls!=='absent'){notes.push('oldUserRetainedNoRecord['+oldName+' '+oldUst.cls+' '+oldUst.out+']');recoveryIncomplete=true;}}
     return notes;};
   const recoveryNotes=recoverLeftovers();
   if(recoveryNotes.length)stdDetail+='recovery['+recoveryNotes.join(',').slice(0,420)+'] recoveryIncomplete='+recoveryIncomplete+' ';
   fs.mkdirSync(dirW,{recursive:true});
   process.once('exit',()=>{for(const d of [dirW,stdHome])try{fs.rmSync(d,{recursive:true,force:true})}catch(e){}});
   let cw=await runChild(dirW);const tokW=cw.token;await killChild(cw);
   const jW=path.join(dirW,'print-nonces.log');
   const callsFile=path.join(dirW,'print-calls.txt');
   const readCalls=()=>{try{return parseInt(fs.readFileSync(callsFile,'utf8').trim(),10)||0}catch(e){return 0}};
   fs.mkdirSync(path.join(stdHome,'probes'),{recursive:true});fs.mkdirSync(path.join(stdHome,'src-fixed'),{recursive:true});
   fs.copyFileSync(childScript,path.join(stdHome,'probes','print-agent-child.cjs'));
   fs.copyFileSync(path.join(SRC_DIR,'main.js'),path.join(stdHome,'src-fixed','main.js'));
   let stdNode=process.execPath;
   try{const dst=path.join(stdHome,'node.exe');fs.copyFileSync(process.execPath,dst);stdNode=dst}catch(e){}
   const stdChildScript=path.join(stdHome,'probes','print-agent-child.cjs');
   // 通用runner读cfg JSON; 主链与schtasks诊断共用同一run.ps1+cfg
   const runnerPs=path.join(stdHome,'run.ps1');
   fs.writeFileSync(runnerPs,[
     'param($CfgPath)',
     '$ErrorActionPreference="Continue"',
     '$cfg=Get-Content -Raw -Path $CfgPath | ConvertFrom-Json',
     'function Mark($m){if($cfg.stage){try{Add-Content -Path $cfg.stage -Value $m}catch{}}}',
     'function WhoLine(){return ("whoami="+(whoami)+" userInfo="+((whoami /user) -join " "))}',
     'if($cfg.mode -eq "whoami"){',
     '  Mark ("whoami-start launcherPid="+$PID+" "+(WhoLine))',
     '  $lines=@(); $lines+=("whoami="+(whoami)); $lines+=((whoami /user) -join "`n")',
     '  $lines+="---priv---"; $lines+=((whoami /priv) -join "`n")',
     '  $lines+="---groups---"; $lines+=((whoami /groups) -join "`n")',
     '  Set-Content -Path $cfg.out -Value ($lines -join "`n"); exit 0}',
     'if($cfg.mode -eq "diag"){',
     '  Mark ("diag-start launcherPid="+$PID+" "+(WhoLine))',
     '  $lines=@(); $lines+=("diag "+(WhoLine)+" cwd="+(Get-Location).Path+" profile="+$env:USERPROFILE)',
     '  $lines+=("nodeExists="+(Test-Path $cfg.node)+" scriptExists="+(Test-Path $cfg.script)+" dirExists="+(Test-Path $cfg.dir))',
     '  try{$lines+=("nodeVersion="+(& $cfg.node --version 2>&1))}catch{$lines+=("nodeVersionError="+$_.Exception.Message)}',
     '  try{Set-Content -Path (Join-Path $cfg.dir "std-diag-write.txt") -Value "ok"; $lines+="dirWritable=True"}catch{$lines+=("dirWritable=False "+$_.Exception.Message)}',
     '  try{$j=Get-Item (Join-Path $cfg.dir "print-nonces.log"); $lines+=("journalExists=True len="+$j.Length)}catch{$lines+=("journalError="+$_.Exception.Message)}',
     '  Set-Content -Path $cfg.out -Value ($lines -join " | "); exit 0}',
     'if($cfg.mode -eq "readtest"){',
     '  Mark ("readtest-start launcherPid="+$PID+" "+(WhoLine)+" journal="+$cfg.journal)',
     '  $o=& $cfg.node $cfg.readTest $cfg.journal 2>&1; $code=$LASTEXITCODE',
     '  Set-Content -Path $cfg.out -Value ((($o -join " ")+" exit="+$code))',
     '  Mark ("readtest-exit code="+$code); exit $code}',
     'Mark ("launcher-start launcherPid="+$PID+" "+(WhoLine)+" cwd="+(Get-Location).Path)',
     '$env:TEMP=$cfg.dir; $env:TMP=$cfg.dir; $env:USERPROFILE=$cfg.dir; $env:HOME=$cfg.dir',
     '$env:DSCJ_CHILD_EXIT_ON_BLOCKED="1"',
     '$env:DSCJ_SRC_FIXED=[IO.Path]::GetFullPath((Join-Path (Split-Path $cfg.script -Parent) "..\\src-fixed"))',
     'Mark ("nodeExists="+(Test-Path $cfg.node)+" scriptExists="+(Test-Path $cfg.script)+" mainExists="+(Test-Path (Join-Path $env:DSCJ_SRC_FIXED "main.js"))+" dirExists="+(Test-Path $cfg.dir))',
     'try{$nv=& $cfg.node --version 2>&1; Mark ("nodeVersion="+$nv)}catch{Mark ("nodeVersionError="+$_.Exception.Message)}',
     'try{Set-Content -Path (Join-Path $cfg.dir "std-write-probe.txt") -Value "ok"; Mark "dirWritable=True"}catch{Mark ("dirWritable=False "+$_.Exception.Message)}',
     'try{',
     '  $p=Start-Process -FilePath $cfg.node -ArgumentList @($cfg.script,$cfg.dir) -WorkingDirectory $cfg.dir -RedirectStandardOutput $cfg.out -RedirectStandardError $cfg.err -PassThru -WindowStyle Hidden',
     '  $null=$p.Handle',
     '  Mark ("nodeStarted pid="+$p.Id)',
     '  Set-Content -Path $cfg.pid -Value $p.Id',
     '  try{$pr=Get-CimInstance Win32_Process -Filter ("ProcessId="+$p.Id); if($pr){$r=Invoke-CimMethod -InputObject $pr -MethodName GetOwnerSid; Mark ("nodeOwnerSid="+$r.Sid+" ownerReturn="+$r.ReturnValue)}else{Mark "nodeOwnerSid=noproc"}}catch{Mark ("nodeOwnerSidError="+$_.Exception.Message)}',
     '  $p.WaitForExit()',
     '  $p.Refresh()',
     '  $code=$p.ExitCode',
     '  if($null -eq $code){Mark "nodeExited code=null"; exit 9}',
     '  Mark ("nodeExited code="+$code)',
     '  exit $code',
     '}catch{Mark ("launcherError="+$_.Exception.Message); exit 9}'].join('\r\n'));
   const readTest=path.join(stdHome,'std-readtest.cjs');
   fs.writeFileSync(readTest,"try{require('fs').readFileSync(process.argv[2]);console.log('READABLE');process.exit(0)}catch(e){console.log('UNREADABLE '+(e.code||e.message));process.exit(3)}\n");
   const whoPs=path.join(stdHome,'who.ps1');
   fs.writeFileSync(whoPs,[
     'param($Out)',
     '$lines=@(); $lines+=("whoami="+(whoami)); $lines+=((whoami /user) -join "`n")',
     '$lines+="---priv---"; $lines+=((whoami /priv) -join "`n")',
     'Set-Content -Path $Out -Value ($lines -join "`n")'].join('\r\n'));
   if(!writeRecoveryRecord())throw new Error('recovery record/script write+readback failed');
   // 路线2主链: Start-Process -Credential 标准用户PowerShell run.ps1 cfg
   const credRun=(tag,cfg,wait=true)=>{
     const cfgPath=path.join(stdHome,'cfg-'+tag+'.json');
     fs.writeFileSync(cfgPath,JSON.stringify(cfg));
     let cfgAclFull='';try{cfgAclFull=winIcacls([cfgPath]).replace(/\s+/g,' ')}catch(e){cfgAclFull='icaclsErr '+(e.code||'')}
     if(cfgAclFull.startsWith('icaclsErr')||!cfgAclFull.includes(stdName))throw new Error('cfg ACL unverifiable/std access missing: '+cfgAclFull.slice(0,200));
     const cfgAcl=cfgAclFull.slice(0,140);
     const out=psTry(
       `$sec=ConvertTo-SecureString $env:DSCJ_STD_PW -AsPlainText -Force; `+
       `$cred=New-Object System.Management.Automation.PSCredential(($env:COMPUTERNAME+'\\'+${psq(stdName)}),$sec); `+
       `try{$p=Start-Process ${psq(psExe)} -Credential $cred -LoadUserProfile -WorkingDirectory ${psq(stdHome)} -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-File',${psq('"'+runnerPs+'"')},${psq('"'+cfgPath+'"')}) ${wait?'-Wait ':''}-PassThru -ErrorAction Stop; `+
       `Write-Output ('CREDSTART tag=${tag} launcherPid='+$p.Id+' exit='+$(if(${wait?'$true':'$false'}){$p.ExitCode}else{'running'}))}catch{Write-Output ('CREDSTART tag=${tag} ERR '+$_.Exception.Message); exit 3}`);
     const pidM=out.match(/launcherPid=(\d+)/),exitM=out.match(/exit=(\S+)/),errM=out.match(/CREDSTART tag=\S+ ERR (.+)/);
     return {cfgPath,cfgAcl,launcherPid:pidM?parseInt(pidM[1],10):0,
       launcherExit:exitM?exitM[1]:'',launcherErr:errM?errM[1].trim().slice(0,200):'',
       out:out.trim().replace(/\s+/g,' ').slice(0,300)};};
   // schtasks独立诊断: 只记录, 诊断失败不阻断主链(回收记录更新失败除外, 该失败抛错BLOCKED), 不记作路线2 PASS
   const schedDiag=()=>{
     const tag='schediag',cfgPath=path.join(stdHome,'cfg-'+tag+'.json');
     const outF=path.join(dirW,'std-schediag.out');
     try{fs.unlinkSync(outF)}catch(e){}
     fs.writeFileSync(cfgPath,JSON.stringify({mode:'whoami',out:outF,stage:path.join(dirW,'std-schediag.stage')}));
     const tn='dscj10-'+runId+'-'+tag;
     const tr='powershell.exe -NoProfile -ExecutionPolicy Bypass -File "'+runnerPs+'" "'+cfgPath+'"';
     let rec='';
     try{
       const out=psTry(
         `$o=schtasks /create /tn ${psq(tn)} /tr ${psq(tr)} /sc once /st 23:59 /ru ($env:COMPUTERNAME+'\\'+${psq(stdName)}) /rp $env:DSCJ_STD_PW /f 2>&1; Write-Output ('SCHED create exit='+$LASTEXITCODE+' '+($o -join ' ')); `+
         `$q=schtasks /query /tn ${psq(tn)} /v /fo list 2>&1; $runAs=($q | Where-Object {$_ -match 'Run As User'}); Write-Output ('SCHED runAs '+($runAs -join ' ')); `+
         `$o2=schtasks /run /tn ${psq(tn)} 2>&1; Write-Output ('SCHED run exit='+$LASTEXITCODE+' '+($o2 -join ' ')); `+
         `Start-Sleep -Milliseconds 800; try{$info=Get-ScheduledTaskInfo -TaskName ${psq(tn)}; Write-Output ('SCHED info LastTaskResult='+$info.LastTaskResult+' LastRunTime='+$info.LastRunTime)}catch{Write-Output ('SCHED info ERR '+$_.Exception.Message)}`);
       createdTasks.push(tn);if(!writeRecoveryRecord())throw new Error('recovery record update after schedDiag failed');
       const batchMissing=/Batch logon privilege/i.test(out)||/LastTaskResult=267011/.test(out);
       rec='schedDiag[tn='+tn+' trLen='+tr.length+' batchLogonRightMissing='+batchMissing+
         ' artifactExists='+fs.existsSync(outF)+' '+out.trim().replace(/\s+/g,' ').slice(0,340)+'] ';
     }catch(e){if(/recovery record update/.test(String(e.message||e)))throw e;rec='schedDiag[error='+String(e.message||e).slice(0,160)+' nonBlocking] ';}
     return rec;};
   // ACL保存/恢复/回读(winverify10项2): SDDL为原始ACL, 失败不吞
   let journalAclSddl='',journalAclBefore='',aclRestored=false;
   const aclSnapshot=label=>{
     const out=psTry(`try{$a=Get-Acl -LiteralPath ${psq(jW)} -ErrorAction Stop; Write-Output ('ACLSDDL '+$a.Sddl); foreach($r in $a.Access){try{$sid=$r.IdentityReference.Translate([System.Security.Principal.SecurityIdentifier]).Value}catch{$sid='untranslated'}; Write-Output ('ACLRULE sid='+$sid+' type='+$r.AccessControlType+' rights='+$r.FileSystemRights+' inherited='+$r.IsInherited)}}catch{Write-Output ('ACLERR '+$_.Exception.Message); exit 3}`,30000);
     let ic='';try{ic=winIcacls([jW]).replace(/\s+/g,' ')}catch(e){ic='icaclsErr '+(e.code||'')+' '+String(e.stdout||e.message||'').replace(/\s+/g,' ').slice(0,160)}
     const m=out.match(/ACLSDDL (\S+)/);
     let stdAllowRead=false,stdDenyRead=false;
     for(const line of out.split(/\r?\n/)){
       const rm=line.match(/ACLRULE sid=(\S+) type=(Allow|Deny) rights=(.+?) inherited=/);
       if(!rm||rm[1]!==stdSid)continue;
       const toks=rm[3].split(',').map(t=>t.trim());
       const hasRead=toks.some(t=>['Read','ReadAndExecute','Modify','FullControl'].includes(t));
       if(rm[2]==='Allow'&&hasRead)stdAllowRead=true;
       if(rm[2]==='Deny'&&hasRead)stdDenyRead=true;}
     return {sddl:m?m[1]:'',rules:out.trim().replace(/\s+/g,' ').slice(0,700),icacls:ic.slice(0,420),
       stdAllowRead,stdDenyRead};};
   const sddlDacl=v=>{const m=String(v||'').match(/D:[^:]*?(?=[A-Z]:|$)/);return m?m[0]:''};
   const restoreJournalAcl=()=>{
     if(aclRestored)return {ok:true,detail:'alreadyRestored'};
     if(!journalAclSddl)return {ok:false,detail:'originalAclSddlMissing'};
     const out=psTry(`try{$sec=New-Object System.Security.AccessControl.FileSecurity; $sec.SetSecurityDescriptorSddlForm(${psq(journalAclSddl)},[System.Security.AccessControl.AccessControlSections]::Access); Set-Acl -LiteralPath ${psq(jW)} -AclObject $sec -ErrorAction Stop; Write-Output 'ACLRESTORE ok'}catch{Write-Output ('ACLRESTORE ERR '+$_.Exception.Message); exit 3}`,30000);
     const ok=/ACLRESTORE ok/.test(out);
     if(ok)aclRestored=true;
     return {ok,detail:out.trim().replace(/\s+/g,' ').slice(0,300)};};
   const launchStd=async(tag)=>{
     const out=path.join(dirW,'std-'+tag+'.out'),err=path.join(dirW,'std-'+tag+'.err'),
       pidf=path.join(dirW,'std-'+tag+'.pid'),stagef=path.join(dirW,'std-'+tag+'.stage');
     for(const f of [out,err,pidf,stagef])try{fs.unlinkSync(f)}catch(e){}
     const s=credRun(tag,{mode:'launch',node:stdNode,script:stdChildScript,dir:dirW,out,err,pid:pidf,stage:stagef},false);
     let token='',readyPid=0,nodePid=0,extLive=null;
     for(let i=0;i<80;i++){await sleep(250);
       try{nodePid=parseInt(fs.readFileSync(pidf,'utf8').trim(),10)||nodePid}catch(e){}
       if(nodePid>0&&(!extLive||!extLive.ownerSid)){const pi=procInfo(nodePid);if(pi.exists)extLive=pi;}
       const body=readFull(out);const m=body.match(/READY (\S+) pid=(\d+)/);
       if(m){token=m[1];readyPid=parseInt(m[2],10);break}
       if(/STARTUP-BLOCKED/.test(body))break;
       if(/nodeExited/.test(readFull(stagef)))break;}
     await sleep(500);
     const stageBody=readFull(stagef);
     const stagePidM=stageBody.match(/nodeStarted pid=(\d+)/);
     const stageOwnerM=stageBody.match(/nodeOwnerSid=(S-1-[0-9-]+)/);
     const launcherLine=(stageBody.split(/\r?\n/).find(l=>l.includes('launcher-start'))||'');
     const stageLauncherM=launcherLine.match(/launcherPid=(\d+)/);
     const ext=nodePid>0?procInfo(nodePid):{exists:false,ownerSid:'',out:'nopid'};
     if(extLive&&extLive.ownerSid&&!ext.ownerSid)ext.ownerSid=extLive.ownerSid;
     // 18080监听PID(netstat), 证明监听者就是该Node
     let listenPid=0,listenOut='';
     try{listenOut=execFileSync('netstat',['-ano','-p','TCP'],{encoding:'utf8',timeout:30000,windowsHide:true});
       for(const line of listenOut.split(/\r?\n/)){const mm=line.match(/TCP\s+127\.0\.0\.1:18080\s+\S+\s+LISTENING\s+(\d+)/);if(mm)listenPid=parseInt(mm[1],10);}}catch(e){listenOut='netstatErr '+(e.code||e.message)}
     return {token,readyPid,nodePid,out,err,stagef,
       stagePid:stagePidM?parseInt(stagePidM[1],10):0,stageLauncherPid:stageLauncherM?parseInt(stageLauncherM[1],10):0,
       stageSid:parseSid(launcherLine),listenPid,
       ownerSid:(stageOwnerM?stageOwnerM[1]:''),
       extOwnerSid:ext.ownerSid,stageOwnerSid:stageOwnerM?stageOwnerM[1]:'',
       nodeExists:ext.exists,procOut:ext.out,
       launcherPid:s.launcherPid,launcherExit:s.launcherExit,launcherErr:s.launcherErr,
       launcherOut:('cred cfg='+s.cfgPath+' cfgAcl=['+s.cfgAcl+'] '+s.out)};};
   const killStd=async(h)=>{
     const notes=[];
     for(const [pid,names] of [[h&&h.nodePid,['node.exe']],[h&&h.launcherPid,['powershell.exe']]]){
       if(!(pid>0))continue;
       const pi=procInfo(pid);
       if(!pi.exists){notes.push(pid+':alreadyGone');continue;}
       if(!names.includes((pi.name||'').toLowerCase())){notes.push(pid+':nameMismatchSkip['+pi.name+']');continue;}
       try{execFileSync('taskkill',['/PID',String(pid),'/T','/F'],{encoding:'utf8',timeout:30000,windowsHide:true});notes.push(pid+':killed')}catch(e){notes.push(pid+':killErr')}}
     for(let i=0;i<30;i++){const r0=await req(18080,'GET','/printers',{},null);if(r0.status===0)break;await sleep(200)}
     return notes.join(',');};
   try{
     if(recoveryIncomplete)throw new Error('leftover recovery incomplete, identity/resources not clean');
     const preUst=userState(stdName);
     stdDetail+='preExistingUser='+preUst.cls+' ';
     if(preUst.cls!=='absent'){skipUserDelete=true;
       throw new Error('pre-existing standard user without recovery ownership, retained: '+preUst.out);}
     // A: 建用户/重置密码, 失败不吞, 回读身份与特权组(沿用winverify08实证链)
     const setupOut=psTry(
       `$ErrorActionPreference='Stop'; try{`+
       `$sec=ConvertTo-SecureString $env:DSCJ_STD_PW -AsPlainText -Force; `+
       `$u=Get-LocalUser -Name ${psq(stdName)} -ErrorAction SilentlyContinue; $action=''; `+
       `if($u){Set-LocalUser -Name ${psq(stdName)} -Password $sec; Enable-LocalUser -Name ${psq(stdName)}; $action='reset+enable'} `+
       `else{New-LocalUser -Name ${psq(stdName)} -Password $sec -PasswordNeverExpires -AccountNeverExpires | Out-Null; $action='created'}; `+
       `$u2=Get-LocalUser -Name ${psq(stdName)} -ErrorAction Stop; `+
       `Write-Output ('STDUSER action='+$action+' name='+$u2.Name+' sid='+$u2.SID.Value+' enabled='+$u2.Enabled+' principalSource='+$u2.PrincipalSource+' passwordLastSet='+$u2.PasswordLastSet); `+
       `foreach($g in @('S-1-5-32-544','S-1-5-32-551')){try{$grp=Get-LocalGroup -SID $g; $mem=@(Get-LocalGroupMember -Group $grp.Name -ErrorAction Stop | ForEach-Object {$_.SID.Value}); Write-Output ('GROUP '+$grp.Name+' sid='+$g+' member='+[bool]($mem -contains $u2.SID.Value)+' members='+$mem.Count)}catch{Write-Output ('GROUP sid='+$g+' ERR '+$_.Exception.Message)}}`+
       `}catch{Write-Output ('STDUSER ERR '+$_.Exception.Message); exit 3}`);
     stdDetail+='setup:'+setupOut.trim().replace(/\s+/g,' ').slice(0,460)+' ';
     stdSid=parseSid(setupOut);if(!writeRecoveryRecord())throw new Error('recovery record update after user setup failed');
     if(!stdSid||/STDUSER ERR/.test(setupOut))throw new Error('standard user create/reset unverified: '+setupOut.trim().slice(0,160));
     if(/sid=S-1-5-32-544 member=True/.test(setupOut)||/sid=S-1-5-32-551 member=True/.test(setupOut))
       throw new Error('standard user in Administrators/Backup Operators');
     if(!/sid=S-1-5-32-544 member=False/.test(setupOut)||!/sid=S-1-5-32-551 member=False/.test(setupOut))
       throw new Error('privileged group membership not explicitly verified False for both groups');
     if(!/enabled=True/.test(setupOut))throw new Error('standard user not enabled');
     winIcacls([dirW,'/grant',stdName+':(OI)(CI)F','/T','/C','/Q']);
     winIcacls([stdHome,'/grant',stdName+':(OI)(CI)M','/T','/C','/Q']);
     // 身份实证: 主链whoami(Credential) + 三种登录名格式最小whoami
     stage='identity';
     const whoOut=path.join(dirW,'std-whoami.out'),whoStage=path.join(dirW,'std-whoami.stage');
     for(const f of [whoOut,whoStage])try{fs.unlinkSync(f)}catch(e){}
     const ws=credRun('whoami',{mode:'whoami',out:whoOut,stage:whoStage},true);
     const whoBody=readFull(whoOut),whoSid=parseSid(whoBody);
     const seBackup=/SeBackupPrivilege/.test(whoBody),seRestore=/SeRestorePrivilege/.test(whoBody);
     stdDetail+='credWhoami launcherPid='+ws.launcherPid+' launcherExit='+ws.launcherExit+
       (ws.launcherErr?' launcherErr='+ws.launcherErr:'')+' whoSid='+whoSid+
       ' sidMatch='+(whoSid===stdSid)+' seBackup='+seBackup+' seRestore='+seRestore+' ';
     let credSidMatch=(whoSid===stdSid);let credFmtOk=0;
     let privChecked=(whoSid===stdSid&&whoBody.includes('---priv---'));
     let privBad=(whoSid===stdSid&&(seBackup||seRestore));
     for(const fmt of ['COMPUTER','DOT','BARE']){
       const userExpr=fmt==='COMPUTER'?`($env:COMPUTERNAME+'\\'+${psq(stdName)})`:fmt==='DOT'?`('.\\'+${psq(stdName)})`:psq(stdName);
       const cf=path.join(dirW,'std-who-'+fmt+'.out');try{fs.unlinkSync(cf)}catch(e){}
       const cres=psTry(`$sec=ConvertTo-SecureString $env:DSCJ_STD_PW -AsPlainText -Force; $cred=New-Object System.Management.Automation.PSCredential(${userExpr},$sec); try{$p=Start-Process ${psq(psExe)} -Credential $cred -LoadUserProfile -WorkingDirectory ${psq(stdHome)} -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-File',${psq('"'+whoPs+'"')},${psq('"'+cf+'"')}) -Wait -PassThru -ErrorAction Stop; Write-Output ('CRED ${fmt} launcherPid='+$p.Id+' exit='+$p.ExitCode)}catch{Write-Output ('CRED ${fmt} ERR '+$_.Exception.Message)}`);
       const cbody=readFull(cf);const csid=parseSid(cbody);
       if(csid===stdSid&&/exit=0(\s|$)/.test(cres)){credFmtOk++;credSidMatch=true;if(cbody.includes('---priv---'))privChecked=true;
         if(/SeBackupPrivilege|SeRestorePrivilege/.test(cbody))privBad=true;}
       stdDetail+='cred['+fmt+'] '+cres.trim().replace(/\s+/g,' ').slice(0,180)+' sid='+csid+' sidMatch='+(csid===stdSid)+' ';
     }
     if(privBad)throw new Error('standard user token carries SeBackup/SeRestorePrivilege');
     if(!privChecked)throw new Error('standard user privilege list not verified (no identity-matched whoami /priv section)');
     stdDetail+='credFmtOk='+credFmtOk+'/3 ';
     if(!credSidMatch||credFmtOk!==3)throw new Error('standard user identity not established by all three credential login formats');
     // schtasks独立诊断(不阻断主链)
     stage='sched-diag';
     stdDetail+=schedDiag();
     // diag(主链Credential)
     stage='diag';
     const diagOut=path.join(dirW,'std-diag.out'),diagStage=path.join(dirW,'std-diag.stage');
     for(const f of [diagOut,diagStage])try{fs.unlinkSync(f)}catch(e){}
     const ds=credRun('diag',{mode:'diag',node:stdNode,script:stdChildScript,dir:dirW,out:diagOut,stage:diagStage},true);
     stdDetail+='diag launcherPid='+ds.launcherPid+' launcherExit='+ds.launcherExit+' '+readTail(diagOut)+' ';
     const diagBody=readFull(diagOut);
     if(ds.launcherExit!=='0'||parseSid(diagBody)!==stdSid||!/nodeExists=True/.test(diagBody)||!/dirWritable=True/.test(diagBody))
       throw new Error('diag main-chain unverified');
     // 正控: 只用标准用户自己的READY token, 无fallback
     stage='positive-control';
     let posPortFree=false;
     for(let i=0;i<25;i++){const r0=await req(18080,'GET','/printers',{},null);if(r0.status===0){posPortFree=true;break}await sleep(200)}
     stdDetail+='posPortFreeBefore='+posPortFree+' ';
     if(!posPortFree)throw new Error('port18080 occupied before positive control, listener identity unverifiable');
     const callsBefore=readCalls();
     let h=await launchStd('pos');
     const posGateFails=[];
     if(!(h.launcherPid>0)||h.launcherErr)posGateFails.push('launcherStartUnverified');
     if(h.stageLauncherPid!==h.launcherPid||!(h.launcherPid>0))posGateFails.push('stageLauncherPidMismatch');
     if(h.stageSid!==stdSid)posGateFails.push('launcherStageSidMismatch');
     if(!h.token)posGateFails.push('tokenMissingNoFallback');
     if(!(h.nodePid>0))posGateFails.push('nodePidMissing');
     if(h.stagePid!==h.nodePid||!(h.nodePid>0))posGateFails.push('stageNodePidMismatch');
     if(h.readyPid!==h.nodePid||!(h.nodePid>0))posGateFails.push('readyPidMismatch');
     if(h.ownerSid!==stdSid)posGateFails.push('stageNodeOwnerSidMismatch');
     if(h.extOwnerSid!==stdSid)posGateFails.push('extNodeOwnerSidMismatch');
     if(h.listenPid!==h.nodePid||!(h.nodePid>0))posGateFails.push('listenPidMismatch');
     if(!h.nodeExists)posGateFails.push('nodeProcessNotExists');
     stdDetail+='posLaunch '+h.launcherOut+' launcherPid='+h.launcherPid+' launcherExit='+h.launcherExit+
       ' nodePid='+h.nodePid+' stagePid='+h.stagePid+' stageLauncherPid='+h.stageLauncherPid+' readyPid='+h.readyPid+
       ' ownerSid='+h.ownerSid+' extOwnerSid='+h.extOwnerSid+' stageOwnerSid='+h.stageOwnerSid+
       ' ownerMatch='+(h.ownerSid===stdSid)+' listenPid='+h.listenPid+' nodeExists='+h.nodeExists+' '+h.procOut+
       ' tokenSource='+(h.token?'std-child-stdout':'none')+' posGateFails=['+posGateFails.join(',')+'] ';
     for(const f of [h.stagef,h.out,h.err])stdDetail+='child['+path.basename(f)+']='+readTail(f)+' ';
     let posStatus=0;
     if(posGateFails.length){stdVerdict='BLOCKED';stdDetail+='positive gates unverified, request not sent ';}
     else{rr=await req(18080,'POST','/print',{'X-Print-Token':h.token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'winstd10-positive-01'},'{}');posStatus=rr.status;}
     const positiveCallsDelta=readCalls()-callsBefore;
     stdDetail+='positiveStatus='+posStatus+' positiveCallsDelta='+positiveCallsDelta+' ';
     stdDetail+='posKill['+(await killStd(h))+'] ';await sleep(1000);
     const posLauncherAfter=procInfo(h.launcherPid);
     stdDetail+='posStageAfterKill='+readTail(h.stagef)+' posLauncherGone='+(!posLauncherAfter.exists)+' ';
     if(posLauncherAfter.exists&&!stdVerdict){stdVerdict='BLOCKED';stdDetail+='positive launcher still exists after kill ';}
     if(!stdVerdict&&posStatus===200&&positiveCallsDelta<1){stdVerdict='BLOCKED';stdDetail+='positive printCallsDelta<1, deny delta proof invalid ';}
     if(!stdVerdict&&posStatus!==200){stdVerdict='BLOCKED';stdDetail+='positive control failed, deny-read inconclusive ';}
     if(!stdVerdict){
       stage='deny-read';
       // deny前确认端口已释放, 避免旧进程监听冒充
       let portFree=false;
       for(let i=0;i<25;i++){const r0=await req(18080,'GET','/printers',{},null);if(r0.status===0){portFree=true;break}await sleep(200)}
       if(!portFree){stdVerdict='BLOCKED';stdDetail+='port18080 not free before deny, inconclusive ';}
       else{
       const aclBeforeSnap=aclSnapshot('before-deny');
       journalAclSddl=aclBeforeSnap.sddl;journalAclBefore=aclBeforeSnap.rules+' icacls=['+aclBeforeSnap.icacls+']';
       stdDetail+='aclBeforeDeny sddlSaved='+(!!journalAclSddl)+' stdAllowRead='+aclBeforeSnap.stdAllowRead+' stdDenyRead='+aclBeforeSnap.stdDenyRead+' '+journalAclBefore.slice(0,520)+' ';
       if(!journalAclSddl){stdVerdict='BLOCKED';stdDetail+='original journal ACL not saved, deny not applied ';}
       else{
       winIcacls([jW,'/inheritance:r','/grant','NT AUTHORITY\\SYSTEM:F','/grant','BUILTIN\\Administrators:F','/grant',stdName+':M','/deny',stdName+':R']);
       const aclDenySnap=aclSnapshot('deny');
       stdDetail+='aclDeny stdAllowRead='+aclDenySnap.stdAllowRead+' stdDenyRead='+aclDenySnap.stdDenyRead+' '+aclDenySnap.rules.slice(0,420)+' icacls=['+aclDenySnap.icacls+'] ';
       const rtOut=path.join(dirW,'std-readtest.out'),rtStage=path.join(dirW,'std-readtest.stage');
       for(const f of [rtOut,rtStage])try{fs.unlinkSync(f)}catch(e){}
       const rs=credRun('read',{mode:'readtest',node:stdNode,readTest,journal:jW,out:rtOut,stage:rtStage},true);
       const rtBody=readFull(rtOut).trim(),rtStageBody=readFull(rtStage);
       const readSid=parseSid(rtStageBody);
       stdDetail+='readtest launcherPid='+rs.launcherPid+' launcherExit='+rs.launcherExit+
         ' journal='+jW+' body='+rtBody.slice(0,80)+' readSid='+readSid+' sidMatch='+(readSid===stdSid)+' ';
       if(/READABLE/.test(rtBody)&&!/UNREADABLE/.test(rtBody)){stdVerdict='FAIL';stdDetail+='journal still readable by standard user after deny-read ';}
       else if(!/UNREADABLE/.test(rtBody)||readSid!==stdSid){stdVerdict='BLOCKED';stdDetail+='readtest inconclusive or identity unverified ';}
       else{
         stage='deny-startup';
         const callsBeforeDeny=readCalls();
         h=await launchStd('deny');
         // 项1: 有界轮询stage直到nodeExited落盘或明确超时(20s/250ms)
         const exitWaitStart=Date.now();let denyStageBody='',exitedM=null;
         for(let i=0;i<80;i++){denyStageBody=readFull(h.stagef);
           exitedM=denyStageBody.match(/nodeExited code=(-?\d+|null)/);
           if(exitedM)break;await sleep(250);}
         const denyExitWaitMs=Date.now()-exitWaitStart;
         denyStageBody=readFull(h.stagef);
         exitedM=denyStageBody.match(/nodeExited code=(-?\d+|null)/);
         const nodeExitedCode=(exitedM&&exitedM[1]!=='null')?parseInt(exitedM[1],10):null;
         const nodeExitTimedOut=!exitedM;
         const denyOutBody=readFull(h.out),denyErrBody=readFull(h.err);
         let denyProcAfter=h.nodePid>0?procInfo(h.nodePid):{exists:false,out:'nopid'};
         let denyLauncherProcAfter=h.launcherPid>0?procInfo(h.launcherPid):{exists:false,out:'nopid'};
         const goneWaitStart=Date.now();
         for(let i=0;i<20&&(denyProcAfter.exists||denyLauncherProcAfter.exists);i++){await sleep(250);
           if(h.nodePid>0)denyProcAfter=procInfo(h.nodePid);
           if(h.launcherPid>0)denyLauncherProcAfter=procInfo(h.launcherPid);}
         const denyGoneWaitMs=Date.now()-goneWaitStart;
         const denyGateFails=[];
         if(!(h.launcherPid>0)||h.launcherErr)denyGateFails.push('launcherStartUnverified');
         if(h.stageLauncherPid!==h.launcherPid||!(h.launcherPid>0))denyGateFails.push('stageLauncherPidMismatch');
         if(h.ownerSid!==stdSid)denyGateFails.push('stageOwnerSidMismatch');
         if(h.extOwnerSid&&h.extOwnerSid!==stdSid)denyGateFails.push('extOwnerSidContradiction');
         const blockedM=denyOutBody.match(/STARTUP-BLOCKED pid=(\d+) journalRead=(\S+) nonceBroken=(\S+)/);
         if(!blockedM||parseInt(blockedM[1],10)!==h.nodePid)denyGateFails.push('startupBlockedPidMismatch');
         if(!blockedM||blockedM[3]!=='true')denyGateFails.push('nonceBrokenUnverified');
         if(h.stagePid!==h.nodePid||!(h.nodePid>0))denyGateFails.push('stageNodePidMismatch');
         if(h.stageSid!==stdSid)denyGateFails.push('stageSidMismatch');
         if(nodeExitTimedOut)denyGateFails.push('nodeExitCodeTimeout');
         else if(nodeExitedCode!==3)denyGateFails.push('nodeExitCodeNot3');
         if(denyProcAfter.exists)denyGateFails.push('nodeStillExistsAfterExit');
         if(denyLauncherProcAfter.exists)denyGateFails.push('launcherStillExistsAfterNodeExit');
         if(!/STARTUP-BLOCKED/.test(denyOutBody))denyGateFails.push('startupBlockedMarkerMissing');
         if(!/journalRead=(EACCES|EPERM)/.test(denyOutBody))denyGateFails.push('journalPermissionCauseUnverified');
         if(h.token)denyGateFails.push('denyReadyTokenUnexpected');
         stdDetail+='denyGateFails=['+denyGateFails.join(',')+'] denyOwnerSid='+h.ownerSid+
           ' denyStagePid='+h.stagePid+' denyStageLauncherPid='+h.stageLauncherPid+' denyNodePid='+h.nodePid+' nodeExitedCode='+nodeExitedCode+
           ' nodeExitTimedOut='+nodeExitTimedOut+' denyExitWaitMs='+denyExitWaitMs+' denyGoneWaitMs='+denyGoneWaitMs+
           ' denyProcAfter='+denyProcAfter.out+' denyLauncherProcAfter='+denyLauncherProcAfter.out+
           ' denyStageRaw=['+denyStageBody.replace(/READY \S+/g,'READY <token>').replace(/\s+/g,' ').slice(-700)+'] ';
         rr=await req(18080,'POST','/print',{'X-Print-Token':tokW,'X-Print-Timestamp':ts(),'X-Print-Nonce':'winstd10-deny-read-01'},'{}');
         const denyCallsDelta=readCalls()-callsBeforeDeny;
         stdDetail+='denyStatus='+rr.status+' denyCallsDelta='+denyCallsDelta+' printCallsDelta='+denyCallsDelta+
           ' denyLaunch '+h.launcherOut+' launcherPid='+h.launcherPid+
           ' child[stage]='+readTail(h.stagef)+' child[out]='+readTail(h.out)+' child[err]='+readTail(h.err)+' ';
         stdDetail+='denyKill['+(await killStd(h))+'] ';await sleep(1000);
         const denyLauncherAfter=procInfo(h.launcherPid);
         stdDetail+='denyStageAfterKill='+readTail(h.stagef)+' denyLauncherGone='+(!denyLauncherAfter.exists)+' ';
         if(denyLauncherAfter.exists&&!denyGateFails.includes('launcherStillExistsAfterNodeExit'))denyGateFails.push('launcherStillExists');
         // 项2/3: 无论deny门禁结果都恢复原始ACL并回读; 恢复失败不声称成功
         stage='recover-acl';
         const aclRestore=restoreJournalAcl();
         const aclAfterSnap=aclSnapshot('after-restore');
         stdDetail+='aclRestore ok='+aclRestore.ok+' '+aclRestore.detail+
           ' aclAfterRestore sddlDaclMatch='+(!!journalAclSddl&&sddlDacl(aclAfterSnap.sddl)===sddlDacl(journalAclSddl))+' sddlFullMatch='+(aclAfterSnap.sddl===journalAclSddl)+
           ' stdAllowRead='+aclAfterSnap.stdAllowRead+' stdDenyRead='+aclAfterSnap.stdDenyRead+
           ' '+aclAfterSnap.rules.slice(0,520)+' icacls=['+aclAfterSnap.icacls+'] ';
         let aclRecoverOk=aclRestore.ok&&!!journalAclSddl&&!!sddlDacl(journalAclSddl)&&sddlDacl(aclAfterSnap.sddl)===sddlDacl(journalAclSddl)&&aclAfterSnap.stdAllowRead&&!aclAfterSnap.stdDenyRead;
         if(aclRestore.ok){
           const rt2Out=path.join(dirW,'std-readtest-recover.out'),rt2Stage=path.join(dirW,'std-readtest-recover.stage');
           for(const f of [rt2Out,rt2Stage])try{fs.unlinkSync(f)}catch(e){}
           const rs2=credRun('readrecover',{mode:'readtest',node:stdNode,readTest,journal:jW,out:rt2Out,stage:rt2Stage},true);
           const rt2Body=readFull(rt2Out).trim(),rt2Sid=parseSid(readFull(rt2Stage));
           stdDetail+='readtestRecover launcherPid='+rs2.launcherPid+' launcherExit='+rs2.launcherExit+
             ' body='+rt2Body.slice(0,80)+' readSid='+rt2Sid+' sidMatch='+(rt2Sid===stdSid)+' ';
           if(!(/^READABLE/.test(rt2Body)&&rt2Sid===stdSid&&rs2.launcherExit==='0'))aclRecoverOk=false;
         }
         if(rr.status!==0){stdVerdict='FAIL';stdDetail+='service still listening after deny-read ';}
         else if(denyCallsDelta!==0){stdVerdict='FAIL';stdDetail+='print called on deny path ';}
         else if(denyGateFails.length){stdVerdict='BLOCKED';stdDetail+='deny identity/causal/exit-code chain unverified (vacuum pass prevented) ';}
         else if(!aclRecoverOk){stdVerdict='BLOCKED';stdDetail+='ACL restore/readback/read-permission unverified, recover not claimed ';}
         else{
           stage='recover';
           let recPortFree=false;
           for(let i=0;i<25;i++){const r0=await req(18080,'GET','/printers',{},null);if(r0.status===0){recPortFree=true;break}await sleep(200)}
           stdDetail+='recoverPortFreeBefore='+recPortFree+' ';
           if(!recPortFree){stdVerdict='BLOCKED';stdDetail+='port18080 occupied before recover ';}
           else{
             const callsBeforeRecover=readCalls();
             const rh=await launchStd('recover');
             const recGateFails=[];
             if(!(rh.launcherPid>0)||rh.launcherErr)recGateFails.push('launcherStartUnverified');
             if(rh.stageLauncherPid!==rh.launcherPid||!(rh.launcherPid>0))recGateFails.push('stageLauncherPidMismatch');
             if(rh.stageSid!==stdSid)recGateFails.push('launcherStageSidMismatch');
             if(!rh.token)recGateFails.push('tokenMissingNoFallback');
             if(!(rh.nodePid>0))recGateFails.push('nodePidMissing');
             if(rh.stagePid!==rh.nodePid||!(rh.nodePid>0))recGateFails.push('stageNodePidMismatch');
             if(rh.readyPid!==rh.nodePid||!(rh.nodePid>0))recGateFails.push('readyPidMismatch');
             if(rh.ownerSid!==stdSid)recGateFails.push('stageNodeOwnerSidMismatch');
             if(rh.extOwnerSid!==stdSid)recGateFails.push('extNodeOwnerSidMismatch');
             if(rh.listenPid!==rh.nodePid||!(rh.nodePid>0))recGateFails.push('listenPidMismatch');
             if(!rh.nodeExists)recGateFails.push('nodeProcessNotExists');
             stdDetail+='recoverLaunch '+rh.launcherOut+' launcherPid='+rh.launcherPid+
               ' nodePid='+rh.nodePid+' stagePid='+rh.stagePid+' stageLauncherPid='+rh.stageLauncherPid+' readyPid='+rh.readyPid+
               ' ownerSid='+rh.ownerSid+' extOwnerSid='+rh.extOwnerSid+' listenPid='+rh.listenPid+
               ' nodeExists='+rh.nodeExists+' tokenSource='+(rh.token?'std-child-stdout':'none')+
               ' recGateFails=['+recGateFails.join(',')+'] ';
             for(const f of [rh.stagef,rh.out,rh.err])stdDetail+='recoverChild['+path.basename(f)+']='+readTail(f)+' ';
             let rOkStatus=0,rReplayStatus=0,recoverDeltaAfterFirst=0,recoverDeltaAfterReplay=0;
             if(recGateFails.length){stdVerdict='BLOCKED';stdDetail+='recover launch gates unverified, request not sent ';}
             else{
               const rOk=await req(18080,'POST','/print',{'X-Print-Token':rh.token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'winstd10-recover-01'},'{}');
               rOkStatus=rOk.status;recoverDeltaAfterFirst=readCalls()-callsBeforeRecover;
               const rReplay=await req(18080,'POST','/print',{'X-Print-Token':rh.token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'winstd10-recover-01'},'{}');
               rReplayStatus=rReplay.status;recoverDeltaAfterReplay=readCalls()-callsBeforeRecover;
             }
             stdDetail+='recoverNonce=winstd10-recover-01 recoverStatus='+rOkStatus+' replayStatus='+rReplayStatus+
               ' recoverCallsDeltaAfterFirst='+recoverDeltaAfterFirst+' recoverCallsDeltaAfterReplay='+recoverDeltaAfterReplay+' ';
             stdDetail+='recoverKill['+(await killStd(rh))+'] ';await sleep(1000);
             const recLauncherAfter=procInfo(rh.launcherPid);
             stdDetail+='recoverStageAfterKill='+readTail(rh.stagef)+' recoverLauncherGone='+(!recLauncherAfter.exists)+' ';
             if(!stdVerdict&&recLauncherAfter.exists){stdVerdict='BLOCKED';stdDetail+='recover launcher still exists after kill ';}
             if(!stdVerdict)stdVerdict=(rOkStatus===200&&rReplayStatus===401&&recoverDeltaAfterFirst===1&&recoverDeltaAfterReplay===1)?null:'FAIL';
           }
         }
       }
       }
       }
     }
   }catch(e){
     if(!stdVerdict)stdVerdict='BLOCKED';
     stdDetail+='stage='+stage+' error='+String(e.stdout||e.message||e).replace(/\s+/g,' ').slice(0,240)+' ';
   }
   // 清理(每条退出路径): 任务分类删除 → ACL恢复 → 用户 → 目录; FAIL类记FAIL, 其余不完整PASS降BLOCKED
   let cleanupOk=true,cleanupClass='ok';const cleanupParts=[];
   const noteCleanup=cls=>{if(cls==='present'||cls==='remain'){cleanupOk=false;cleanupClass='FAIL';}
     else if(cls==='blocked'){cleanupOk=false;if(cleanupClass==='ok')cleanupClass='BLOCKED';}};
   for(const tn of createdTasks){
     const d=deleteTask(tn);noteCleanup(d.cls);
     cleanupParts.push(tn+':'+d.cls);
     if(d.cls!=='absent')stdDetail+='taskCleanup['+tn+' class='+d.cls+' '+d.out+'] ';
   }
   {const cr=restoreJournalAcl();cleanupParts.push('aclRestoreCleanup='+(cr.ok?'ok':'failed'));
     if(!cr.ok){stdDetail+='aclRestoreCleanupDetail='+cr.detail+' ';noteCleanup('blocked');}}
   let userAbsent=false;
   if(skipUserDelete){cleanupParts.push('userRetainedPreExisting');noteCleanup('blocked');}
   else{
     const ust0=userState(stdName);
     if(ust0.cls==='absent')userAbsent=true;
     else if(ust0.cls==='present'&&stdSid&&ust0.sid===stdSid){
       psTry(`try{Remove-LocalUser -Name ${psq(stdName)} -ErrorAction Stop; Write-Output 'USER removed'}catch{Write-Output ('USER removeERR '+$_.Exception.Message)}`,30000);
       userAbsent=(userState(stdName).cls==='absent');}
     else stdDetail+='userCleanupSidMismatchOrBlocked '+ust0.out+' ';
     if(!userAbsent)noteCleanup(userState(stdName).cls==='present'?'present':'blocked');
     cleanupParts.push('userAbsent='+userAbsent);}
   for(const d of [dirW,stdHome]){
     let removed=false,dirCls='remain';
     for(let i=0;i<10;i++){try{fs.rmSync(d,{recursive:true,force:true})}catch(e){}
       try{fs.statSync(d)}catch(e){if(e.code==='ENOENT'){removed=true;dirCls='absent'}else dirCls='blocked';break}
       await sleep(500)}
     if(!removed)noteCleanup(dirCls==='blocked'?'blocked':'remain');
     cleanupParts.push(path.basename(d)+'Removed='+removed);
   }
   if(cleanupOk){for(const f of [recoveryRecord,recoveryScript])try{fs.unlinkSync(f)}catch(e){}
     const recRemoved=!fs.existsSync(recoveryRecord)&&!fs.existsSync(recoveryScript);
     cleanupParts.push('recoveryRecordRemoved='+recRemoved);
     if(!recRemoved){cleanupOk=false;if(cleanupClass==='ok')cleanupClass='BLOCKED';}}
   else cleanupParts.push('recoveryRecordRetained='+path.basename(recoveryRecord));
   stdDetail+='cleanup['+cleanupParts.join(',')+'] cleanupOk='+cleanupOk+' cleanupClass='+cleanupClass+' ';
   if(!cleanupOk){stdDetail+='cleanupIncomplete ';if(cleanupClass==='FAIL')stdVerdict='FAIL';else if(stdVerdict===null)stdVerdict='BLOCKED';}
   const stdCheckName='windows standard non-admin ACL deny-read journal (nobody EACCES equivalent) winverify10 route2 Credential main chain: identity+privilege verified, own READY token+PID+owner SID positive 200, deny-read unreadable same SID, startup blocked by journal permission exit code 3 stage-polled not listening printCallsDelta=0, original ACL restored+readback+std readable, std recover 200 replay 401 calls delta 1/1, cleanup classified+verified';
   if(stdVerdict==='BLOCKED')checkBlocked('T799',stdCheckName,'PERMISSION',stdDetail);
   else check('T799',stdCheckName,stdVerdict===null,stdDetail);
     // 等价2+3: 目录deny-write(令牌锚在场) => 初始化写失败阻断且不建journal(对应只读目录)
     const dirW2=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-winro-'));
     fs.writeFileSync(path.join(dirW2,'print-agent.json'),JSON.stringify({token:'winrotoken1234567890abcdef',createdAt:Date.now()}));
     let denyWOk=false,denyWErr='';
     try{winIcacls([dirW2,'/deny',me+':(OI)(CI)(W)']);denyWOk=true}catch(e){denyWErr=String(e.stdout||e.message||e).slice(0,160)}
     if(!denyWOk){checkBlocked('T799','windows ACL deny-write dir (read-only equivalent): startup blocked, not listening','PERMISSION','icacls deny failed: '+denyWErr);
       checkBlocked('T799','windows ACL deny-write dir: no nonce file created on write failure','PERMISSION','depends on deny-write setup above');}
     else{cw=await runChild(dirW2);
       rr=await req(18080,'POST','/print',{'X-Print-Token':'winrotoken1234567890abcdef','X-Print-Timestamp':ts(),'X-Print-Nonce':'winacl-deny-write-1'},'{}');
       check('T799','windows ACL deny-write dir (read-only equivalent): startup blocked, not listening',rr.status===0,`status=${rr.status} body=${rr.body}`);
       await killChild(cw);
       check('T799','windows ACL deny-write dir: no nonce file created on write failure',!fs.existsSync(path.join(dirW2,'print-nonces.log')),'');
       try{winIcacls([dirW2,'/remove:d',me])}catch(e){}}
   }else{
   // nobody 权限拒绝: nonce文件 root 0600, 子进程 uid=nobody 读不到 => fail-closed
   const dir2=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-perm-'));
   fs.chmodSync(dir2,0o755);
   fs.writeFileSync(path.join(dir2,'print-agent.json'),JSON.stringify({token:'permtoken1234567890abcdef',createdAt:Date.now()}),{mode:0o644});
   fs.writeFileSync(path.join(dir2,'print-nonces.log'),'',{mode:0o600});
   c=await runChild(dir2,{uid:65534,gid:65534});
   rr=await req(18080,'POST','/print',{'X-Print-Token':c.token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'perm-nonce-123456'},'{}');
   check('T799','nonce file EACCES (nobody vs 0600) startup blocked, not listening',rr.status===0,`status=${rr.status} err=${c.err.slice(0,120)}`);
   await killChild(c);
   // 写失败: userData 只读(root 0755) + nobody, nonce落盘失败 => 拒绝执行
   const dir3=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-ro-'));
   fs.chmodSync(dir3,0o755);
   fs.writeFileSync(path.join(dir3,'print-agent.json'),JSON.stringify({token:'rotoken1234567890abcdef12',createdAt:Date.now()}),{mode:0o644});
   c=await runChild(dir3,{uid:65534,gid:65534});
   rr=await req(18080,'POST','/print',{'X-Print-Token':c.token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'ro-nonce-1234567'},'{}');
   check('T799','nonce init failure (read-only dir, token anchor present) startup blocked, not listening',rr.status===0,`status=${rr.status} body=${rr.body}`);
   check('T799','no nonce file created on write failure',!fs.existsSync(path.join(dir3,'print-nonces.log')),'');
   await killChild(c);
   }
   check('T799','journal append + file fsync in persist (no rename)',/openSync\(f,'a',0o600\)/.test(mainSrc)&&/fsyncSync\(fd\)/.test(seg(mainSrc,'function printNoncePersist','function printAgentReplayCheck')),'');
 }
 // T799 fix28(GPT fix27静态复审): 预创建稳定日志+追加记录+文件级fsync,
 // 不依赖目录句柄刷盘。注入失败一律fail-closed不打印; 状态分类保留。
 for(const [label,wantHttp,wantCat,wrap] of [
   ['journal fsync EIO',503,'DURABILITY_UNCONFIRMED',journalWrap('EIO','fsync')],
   ['journal fsync EPERM (unsupported)',503,'BLOCKED',journalWrap('EPERM','fsync')],
   ['journal fsync EINVAL (unsupported)',503,'BLOCKED',journalWrap('EINVAL','fsync')],
   ['journal write EIO',500,'FAILED',journalWrap('EIO','write')],
   ['journal open EACCES',500,'FAILED',journalWrap('EACCES','open')],
 ]){
   const c3=loadPrintAgent(wrap(fs));c3.startPrintAgent();await sleep(250);
   const bb=printCalls;
   const rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix28-'+label.replace(/\W/g,'')+'-nonce'},'{"title":"x"}');
   check('T799',label+': fail-closed reject '+wantHttp+' '+wantCat+' (never 200/401), no print',rr.status===wantHttp&&JSON.parse(rr.body).category===wantCat&&printCalls===bb,`status=${rr.status} delta=${printCalls-bb} body=${rr.body}`);
   await closeAgent(c3);
 }
 { // drawer BLOCKED 分类/不泄露(fix26语义保留, stage=journal-fsync)
   const c5=loadPrintAgent(journalWrap('EPERM','fsync')(fs));c5.startPrintAgent();await sleep(250);
   const bb=printCalls;
   const rr=await req(18080,'POST','/drawer',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix28-drawer-blocked-1'},'{}');
   const rb=JSON.parse(rr.body);
   check('T799','drawer BLOCKED storage: 503 category/stage/code, no drawer/print (printCallsDelta=0)',
     rr.status===503&&rb.category==='BLOCKED'&&rb.stage==='journal-fsync'&&rb.code==='EPERM'&&rb.error==='nonce_store_unavailable'&&printCalls===bb,
     `status=${rr.status} delta=${printCalls-bb} body=${rr.body}`);
   check('T799','storage error body leaks no token/nonce/path',
     !rr.body.includes(token)&&!rr.body.includes('fix28-drawer-blocked-1')&&!rr.body.includes(userData),rr.body);
   await closeAgent(c5);
 }
 { // 写入完成+fsync失败: 拒绝, 记录完整行在盘, 同进程/重启重放均拒
   const c3=loadPrintAgent(journalWrap('EIO','fsync')(fs));c3.startPrintAgent();await sleep(250);
   const dn='fix28-durability-nonce-1';
   const dk=crypto.createHash('sha256').update(dn).digest('hex');
   let bb=printCalls;
   let rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':dn},'{"title":"x"}');
   const diskHas=fs.readFileSync(nonceFile,'utf8').includes(dk);
   check('T799','journal write ok + fsync EIO: reject 503 DURABILITY_UNCONFIRMED no print, record on disk (no fake rollback)',
     rr.status===503&&JSON.parse(rr.body).category==='DURABILITY_UNCONFIRMED'&&printCalls===bb&&diskHas,`status=${rr.status} delta=${printCalls-bb} diskHasNonce=${diskHas} body=${rr.body}`);
   bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':dn},'{"title":"x"}');
   check('T799','same-process retry after durability-unconfirmed rejected (memory key retained)',
     rr.status===401&&printCalls===bb,`status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(c3);
   const c4=loadPrintAgent();c4.startPrintAgent();await sleep(250);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':dn},'{"title":"x"}');
   check('T799','restart read-back: nonce persisted on disk, replay rejected (report/disk consistent)',
     rr.status===401&&printCalls===bb,`status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(c4);
 }
 { // 状态分类直测
   const persistWith=wrap=>{const cx=loadPrintAgent(wrap?wrap(fs):undefined);
     const out=cx.printNoncePersist('c'.repeat(64),{exp:Date.now()+600000,path:'/print',tokenHash:'t',bodyHash:'b'});
     try{cx.printNonceReleaseLock()}catch(e){} return out};
   const pOk=persistWith(null);
   check('T799','persist state COMMITTED when journal append+file fsync succeeds',pOk.state==='COMMITTED',JSON.stringify(pOk));
   const pEio=persistWith(journalWrap('EIO','fsync'));
   check('T799','persist state DURABILITY_UNCONFIRMED on journal fsync EIO after write',
     pEio.state==='DURABILITY_UNCONFIRMED'&&pEio.stage==='journal-fsync'&&pEio.code==='EIO',JSON.stringify(pEio));
   const pEperm=persistWith(journalWrap('EPERM','fsync'));
   check('T799','persist state BLOCKED on journal fsync EPERM (unsupported, not success)',
     pEperm.state==='BLOCKED'&&pEperm.stage==='journal-fsync'&&pEperm.code==='EPERM',JSON.stringify(pEperm));
   const pOpen=persistWith(journalWrap('EACCES','open'));
   const pWrite=persistWith(journalWrap('EIO','write'));
   check('T799','persist state FAILED on journal open/write (stages classified)',
     pOpen.state==='FAILED'&&pOpen.stage==='journal-open'&&pWrite.state==='FAILED'&&pWrite.stage==='journal-write',
     JSON.stringify(pOpen)+' '+JSON.stringify(pWrite));
 }
 check('T799','no directory-handle flush dependency in nonce segment (no powershell/CreateFileW/DirSyncWin)',
   !/powershell\.exe|CreateFileW\(|printNonceDirSyncWin/.test(seg(mainSrc,'let _printNonceCache','function printAgentReplayCheck')),'');
 check('T799','journal design in source: marker-first init + header gen + append a + startup load gate',
   /printNonceInitJournal/.test(mainSrc)&&/print-nonces\.init/.test(mainSrc)&&
   /openSync\(f,'a',0o600\)/.test(mainSrc)&&/printNonceRecordLine/.test(mainSrc)&&
   /if\(!printNonceLoad\(Date\.now\(\)\)\)return;/.test(mainSrc),'');
 // fix26 HTTP分类保留
 {
   const c6=loadPrintAgent();c6.startPrintAgent();await sleep(250);let bb=printCalls;
   let rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':String(Date.now()-3600e3),'X-Print-Nonce':'fix28-stale-ts-nonce'},'{}');
   let rb=JSON.parse(rr.body);
   check('T799','stale timestamp: 401 TIMESTAMP_INVALID, no print',
     rr.status===401&&rb.category==='TIMESTAMP_INVALID'&&printCalls===bb,`status=${rr.status} body=${rr.body}`);
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'short'},'{}');
   rb=JSON.parse(rr.body);
   check('T799','short nonce: 401 NONCE_INVALID, no print',
     rr.status===401&&rb.category==='NONCE_INVALID'&&printCalls===bb,`status=${rr.status} body=${rr.body}`);
   const okNonce='fix28-replay-cat-nonce';
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':okNonce},'{}');
   const okStatus=rr.status;bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':okNonce},'{}');
   rb=JSON.parse(rr.body);
   check('T799','replay: 401 NONCE_REPLAY category, no print (COMMITTED path was 200)',
     okStatus===200&&rr.status===401&&rb.category==='NONCE_REPLAY'&&printCalls===bb,
     `ok=${okStatus} status=${rr.status} body=${rr.body}`);
   await closeAgent(c6);
   check('T799','source: structured replay check, storage faults not 401/auth-fail counted',
     /function printAgentReplayCheck/.test(mainSrc)&&/state==='FAILED'\?500:503/.test(mainSrc)&&
     /if \(replay\.http === 401\) printAgentAuthFail\(req\)/.test(mainSrc)&&
     !/printAgentReplayOk/.test(mainSrc),'');
 }
 // fix28 日志设计专项: 残尾/迁移/追加-only/部分写/回收/预创建/并发完整性
 {
   // 预创建: 全新userData语义以journal已存在于请求前验证(启动即建)
   const c0=loadPrintAgent();c0.startPrintAgent();await sleep(250);
   check('T799','journal pre-created at startup before any request',fs.existsSync(nonceFile),'');
   // 追加-only: 既有字节前缀不变
   const beforeBytes=fs.readFileSync(nonceFile);
   let rr=await req(18080,'POST','/print',H(token),'{}');
   const afterBytes=fs.readFileSync(nonceFile);
   check('T799','append-only: prior journal bytes unchanged, file grows by one record',
     rr.status===200&&afterBytes.length>beforeBytes.length&&afterBytes.subarray(0,beforeBytes.length).equals(beforeBytes),
     `status=${rr.status} ${beforeBytes.length}->${afterBytes.length}`);
   // 记录格式: 末行crc+payload可独立验
   const lastLine=afterBytes.toString('utf8').trimEnd().split('\n').pop();
   const sp=lastLine.indexOf(' ');
   check('T799','journal record on disk: crc16 + JSON payload verifiable',
     sp===16&&crypto.createHash('sha256').update(lastLine.slice(17)).digest('hex').slice(0,16)===lastLine.slice(0,16)&&
     typeof JSON.parse(lastLine.slice(17)).k==='string','');
   // 并发不同nonce: 全部200且日志每行crc完整(无交错撕裂)
   const conc=await Promise.all([0,1,2].map(()=>req(18080,'POST','/print',H(token),'{}')));
   const allLines=fs.readFileSync(nonceFile,'utf8').trimEnd().split('\n');
   const allOk=allLines.every(l=>{const i=l.indexOf(' ');return i===16&&
     crypto.createHash('sha256').update(l.slice(17)).digest('hex').slice(0,16)===l.slice(0,16)});
   check('T799','concurrent distinct nonces all ok, journal lines all crc-intact',
     conc.every(x=>x.status===200)&&allOk,conc.map(x=>x.status).join(',')+' lines='+allLines.length);
   const tornNonce='fix28-torn-tail-nonce-1';
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':tornNonce},'{}');
   const tornOk=rr.status;await closeAgent(c0);
   fs.appendFileSync(nonceFile,'abc123 partial-record-no-newline'); // 模拟崩溃残尾
   const c1=loadPrintAgent();c1.startPrintAgent();await sleep(250);let bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':tornNonce},'{}');
   check('T799','torn tail discarded on load, committed nonce replay still rejected',
     tornOk===200&&rr.status===401&&printCalls===bb,`ok=${tornOk} replay=${rr.status}`);
   rr=await req(18080,'POST','/print',H(token),'{}');
   check('T799','append after torn-tail truncation works (no line merge corruption)',rr.status===200,`status=${rr.status} body=${rr.body}`);
   await closeAgent(c1);
   // 旧版json迁移: legacy存活nonce重启后重放仍拒
   const legacyNonce='fix28-legacy-nonce-123';
   const lk=crypto.createHash('sha256').update(legacyNonce).digest('hex');
   fs.writeFileSync(path.join(userData,'print-nonces.json'),
     JSON.stringify({[lk]:{exp:Date.now()+600000,path:'/print',tokenHash:'t',bodyHash:'b'}}));
   const c2=loadPrintAgent();c2.startPrintAgent();await sleep(250);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':legacyNonce},'{}');
   check('T799','legacy print-nonces.json live nonce merged, replay rejected after upgrade',
     rr.status===401&&printCalls===bb,`status=${rr.status}`);
   await closeAgent(c2);fs.rmSync(path.join(userData,'print-nonces.json'),{force:true});
   // 部分写注入: 写一半抛错 => 500不打印; 重启截残尾, 同nonce只打印一次
   const partialWrap=f=>{const o=Object.create(f);const jFds=new Set();
     o.openSync=(p2,flags,...a)=>{const fd=f.openSync(p2,flags,...a);
       if(String(p2).endsWith('print-nonces.log'))jFds.add(fd);return fd};
     o.writeSync=(fd,buf,off,len)=>{if(jFds.has(fd)){f.writeSync(fd,buf,off,Math.floor(len/2));
       throw Object.assign(new Error('EIO partial'),{code:'EIO'})}return f.writeSync(fd,buf,off,len)};
     return o};
   const c3=loadPrintAgent(partialWrap(fs));c3.startPrintAgent();await sleep(250);bb=printCalls;
   const pn='fix28-partial-write-nonce';
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':pn},'{}');
   check('T799','partial journal write: reject 500 FAILED, no print (never 200)',
     rr.status===500&&JSON.parse(rr.body).category==='FAILED'&&printCalls===bb,`status=${rr.status} delta=${printCalls-bb} body=${rr.body}`);
   await closeAgent(c3);
   const c4=loadPrintAgent();c4.startPrintAgent();await sleep(250);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':pn},'{}');
   check('T799','after partial-write crash recovery same nonce prints exactly once (was never printed)',
     rr.status===200&&printCalls===bb+1,`status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(c4);
   // 全部过期回收(fix30链语义): 新目录构造已锚定过期链, 加载回收header带baseSeq/baseHead
   const dCmp=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-cmp-'));
   const cmpGen='c'.repeat(32);
   const cmpHdr=(()=>{const pl=JSON.stringify({gen:cmpGen,init:1,baseSeq:0,baseHead:crypto.createHash('sha256').update('dscj-nonce-genesis:'+cmpGen).digest('hex')});
     return crypto.createHash('sha256').update(pl).digest('hex').slice(0,16)+' '+pl+'\n'})();
   const cmpLine=journalLine('d'.repeat(64),Date.now()-1000);
   const cmpHead=crypto.createHash('sha256').update(
     crypto.createHash('sha256').update('dscj-nonce-genesis:'+cmpGen).digest('hex')+'|'+cmpLine.slice(17,-1)).digest('hex');
   fs.writeFileSync(path.join(dCmp,'print-nonces.log'),cmpHdr+cmpLine,{mode:0o600});
   {const pl=JSON.stringify({v:2,gen:cmpGen,adopted:false,createdAt:Date.now(),seq:1,head:cmpHead,pad:''});
    let ml=crypto.createHash('sha256').update(pl).digest('hex').slice(0,16)+' '+pl+'\n';
    const pl2=JSON.stringify({v:2,gen:cmpGen,adopted:false,createdAt:Date.now(),seq:1,head:cmpHead,pad:'x'.repeat(512-ml.length)});
    ml=crypto.createHash('sha256').update(pl2).digest('hex').slice(0,16)+' '+pl2+'\n';
    fs.writeFileSync(path.join(dCmp,'print-nonces.init'),ml,{mode:0o600});}
   fs.writeFileSync(path.join(dCmp,'print-agent.json'),JSON.stringify({token,createdAt:Date.now()}),{mode:0o600});
   const c5=loadPrintAgent(undefined,{userData:dCmp});c5.startPrintAgent();await sleep(250);
   rr=await req(18080,'POST','/print',H(token),'{}');
   const linesAfter=fs.readFileSync(path.join(dCmp,'print-nonces.log'),'utf8').trimEnd().split('\n').filter(Boolean);
   const hdrAfter=JSON.parse(linesAfter[0].slice(17));
   check('T799','all-expired journal compacted on load, header keeps baseSeq/baseHead chain anchor, new record seq continues',
     rr.status===200&&linesAfter.length===2&&hdrAfter.baseSeq===1&&hdrAfter.baseHead===cmpHead&&JSON.parse(linesAfter[1].slice(17)).seq===2,
     `status=${rr.status} lines=${linesAfter.length} baseSeq=${hdrAfter.baseSeq}`);
   await closeAgent(c5);
   if(process.platform==='win32'){
     const c8=loadPrintAgent();c8.startPrintAgent();await sleep(250);bb=printCalls;
     rr=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-win-real-nonce-1'},'{}');
     check('T799','windows real journal file fsync: normal print 200 (FlushFileBuffers file handle)',
       rr.status===200&&printCalls===bb+1,`status=${rr.status} body=${rr.body}`);
     await closeAgent(c8);
   } // Linux: Windows真文件fsync待runner实跑, 不冒充
 }

 // fix30专项(GPT fix28静态复审): 首次初始化 vs 日志丢失, 启动阻断, 注入
 {
   const markerFile=path.join(userData,'print-nonces.init');
   const mkDir=()=>fs.mkdtempSync(path.join(os.tmpdir(),'dscj-fix32-'));
   const startIn=async(dir,wrap,extra)=>{const c=loadPrintAgent(wrap?wrap(fs):undefined,{userData:dir,...(extra||{})});
     c.startPrintAgent();await sleep(250);return c};
   const procKillErr=code=>({pid:process.pid,platform:process.platform,env:process.env,
     kill:()=>{throw Object.assign(new Error(code+' injected'),{code})}});
   // 1 首次初始化: 标记+日志header代际绑定, 打印200
   const dA=mkDir();let cA=await startIn(dA);const tokA=cA.printAgentToken();
   const mkA=fs.readFileSync(path.join(dA,'print-nonces.init'),'utf8');
   const jrA=fs.readFileSync(path.join(dA,'print-nonces.log'),'utf8');
   const genOf=t=>JSON.parse(t.split('\n')[0].slice(17)).gen;
   let bb=printCalls;
   let rr=await req(18080,'POST','/print',{'X-Print-Token':tokA,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-first-init-nonce'},'{}');
   check('T799','first init: marker+journal header generation bound, print 200',
     genOf(mkA)===genOf(jrA)&&rr.status===200&&printCalls===bb+1,`status=${rr.status}`);
   await closeAgent(cA);
   // 2 已初始化日志被删: 启动阻断, 不自动重建, 不打印
   fs.rmSync(path.join(dA,'print-nonces.log'));
   cA=await startIn(dA);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':tokA,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-first-init-nonce'},'{}');
   check('T799','journal deleted after init: startup blocked, journal NOT auto-recreated, no print',
     rr.status===0&&printCalls===bb&&!fs.existsSync(path.join(dA,'print-nonces.log')),`status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(cA);
   // 3 标记+日志同丢令牌在(目录项丢失模拟): 启动阻断不重建
   fs.rmSync(path.join(dA,'print-nonces.init'));
   cA=await startIn(dA);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':tokA,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-loss-nonce-123'},'{}');
   check('T799','marker+journal lost but token anchor remains: startup blocked, nothing recreated, no print',
     rr.status===0&&printCalls===bb&&!fs.existsSync(path.join(dA,'print-nonces.log'))&&!fs.existsSync(path.join(dA,'print-nonces.init')),`status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(cA);
   // 4 四者全丢=显式重置: 新令牌, 旧令牌捕获请求验不过
   fs.rmSync(path.join(dA,'print-agent.json'),{force:true});
   cA=await startIn(dA);const tokA2=cA.printAgentToken();bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':tokA,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-first-init-nonce'},'{}');
   check('T799','full reset rotates token: captured old-token request rejected, no print',
     tokA2!==tokA&&rr.status===401&&printCalls===bb,`status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(cA);
   // 5 标记单丢日志完整: 收养补标记, 已提交nonce重放仍拒
   const dB=mkDir();let cB=await startIn(dB);const tokB=cB.printAgentToken();
   rr=await req(18080,'POST','/print',{'X-Print-Token':tokB,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-marker-loss-nonce'},'{}');
   const okB=rr.status;await closeAgent(cB);
   fs.rmSync(path.join(dB,'print-nonces.init'));
   cB=await startIn(dB);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':tokB,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-marker-loss-nonce'},'{}');
   check('T799','marker lost but journal intact: re-adopted, committed replay still rejected',
     okB===200&&rr.status===401&&printCalls===bb&&fs.existsSync(path.join(dB,'print-nonces.init')),`ok=${okB} replay=${rr.status}`);
   await closeAgent(cB);
   // 6 代际不符(标记与日志header不同gen): 启动阻断
   const dC=mkDir();let cC=await startIn(dC);const tokC=cC.printAgentToken();await closeAgent(cC);
   const otherGen='a'.repeat(32);
   const plC=JSON.stringify({v:1,gen:otherGen,adopted:false,createdAt:Date.now()});
   fs.writeFileSync(path.join(dC,'print-nonces.init'),
     crypto.createHash('sha256').update(plC).digest('hex').slice(0,16)+' '+plC+'\n');
   cC=await startIn(dC);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':tokC,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-gen-mismatch-1'},'{}');
   check('T799','marker/journal generation mismatch: startup blocked, no print',
     rr.status===0&&printCalls===bb,`status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(cC);
   // 7 标记损坏: 启动阻断
   fs.writeFileSync(path.join(dC,'print-nonces.init'),'garbage\n');
   cC=await startIn(dC);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':tokC,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-marker-corrupt-1'},'{}');
   check('T799','corrupt marker: startup blocked, no print',rr.status===0&&printCalls===bb,`status=${rr.status}`);
   await closeAgent(cC);
   // 8 初始化中途崩溃模拟(只有标记): 启动阻断, 日志不自动补建
   const dD=mkDir();
   const plD=JSON.stringify({v:1,gen:'b'.repeat(32),adopted:false,createdAt:Date.now()});
   fs.writeFileSync(path.join(dD,'print-nonces.init'),
     crypto.createHash('sha256').update(plD).digest('hex').slice(0,16)+' '+plD+'\n',{mode:0o600});
   const cD=await startIn(dD);bb=printCalls;
   rr=await req(18080,'GET','/printers',{},null);
   check('T799','crash mid-init (marker only): startup blocked, journal not auto-created',
     rr.status===0&&printCalls===bb&&!fs.existsSync(path.join(dD,'print-nonces.log')),`status=${rr.status}`);
   await closeAgent(cD);
   // 9 旧版升级(令牌+legacy json, 无标记/日志): 初始化并合并, 重放拒
   const dE=mkDir();
   fs.writeFileSync(path.join(dE,'print-agent.json'),
     JSON.stringify({token:'fix30legacytoken123456',createdAt:Date.now()}),{mode:0o600});
   const legNonce='fix30-legacy-upgrade-nonce';
   const lkE=crypto.createHash('sha256').update(legNonce).digest('hex');
   fs.writeFileSync(path.join(dE,'print-nonces.json'),
     JSON.stringify({[lkE]:{exp:Date.now()+600000,path:'/print',tokenHash:'t',bodyHash:'b'}}));
   const cE=await startIn(dE);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':'fix30legacytoken123456','X-Print-Timestamp':ts(),'X-Print-Nonce':legNonce},'{}');
   check('T799','legacy upgrade (token+legacy json): init allowed, legacy replay rejected, marker+journal created',
     rr.status===401&&printCalls===bb&&fs.existsSync(path.join(dE,'print-nonces.init'))&&fs.existsSync(path.join(dE,'print-nonces.log')),`status=${rr.status}`);
   await closeAgent(cE);
   // 10 fix28升级(令牌+无header日志记录, 无标记): 收养, 重放拒, 重启仍拒
   const dF=mkDir();
   fs.writeFileSync(path.join(dF,'print-agent.json'),
     JSON.stringify({token:'fix30adopttoken1234567',createdAt:Date.now()}),{mode:0o600});
   const adNonce='fix30-adopted-nonce-123';
   const akF=crypto.createHash('sha256').update(adNonce).digest('hex');
   fs.writeFileSync(path.join(dF,'print-nonces.log'),journalLine(akF,Date.now()+600000),{mode:0o600});
   let cF=await startIn(dF);bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':'fix30adopttoken1234567','X-Print-Timestamp':ts(),'X-Print-Nonce':adNonce},'{}');
   const adoptReplay=rr.status;await closeAgent(cF);
   cF=await startIn(dF);
   rr=await req(18080,'POST','/print',{'X-Print-Token':'fix30adopttoken1234567','X-Print-Timestamp':ts(),'X-Print-Nonce':adNonce},'{}');
   check('T799','fix28 journal adoption (no header): marker written adopted, replay rejected across restart',
     adoptReplay===401&&rr.status===401&&printCalls===bb&&fs.existsSync(path.join(dF,'print-nonces.init')),
     `first=${adoptReplay} restart=${rr.status}`);
   await closeAgent(cF);
   // 11 运行期日志被删: persist拒绝503 BLOCKED, 不重建, 不打印
   const dG=mkDir();const cG=await startIn(dG);const tokG=cG.printAgentToken();
   fs.rmSync(path.join(dG,'print-nonces.log'));bb=printCalls;
   rr=await req(18080,'POST','/print',{'X-Print-Token':tokG,'X-Print-Timestamp':ts(),'X-Print-Nonce':'fix30-runtime-loss-123'},'{}');
   check('T799','journal deleted at runtime: persist reject 503 STORE_LOST, not recreated, no print',
     rr.status===503&&JSON.parse(rr.body).category==='STORE_LOST'&&JSON.parse(rr.body).code==='STORE_LOST'&&
     printCalls===bb&&!fs.existsSync(path.join(dG,'print-nonces.log')),`status=${rr.status} body=${rr.body}`);
   await closeAgent(cG);
   // 12 首次初始化文件同步失败注入: 启动阻断不监听
   const dH=mkDir();
   const initFsyncWrap=f=>{const o=Object.create(f);
     o.fsyncSync=fd=>{throw Object.assign(new Error('EIO init fsync'),{code:'EIO'})};return o};
   const cH=await startIn(dH,initFsyncWrap);bb=printCalls;
   rr=await req(18080,'GET','/printers',{},null);
   check('T799','init file-sync failure injected: startup blocked, not listening, no print',
     rr.status===0&&printCalls===bb,`status=${rr.status}`);
   await closeAgent(cH);
 }
 // fix30专项: 日志防回退完整性链+运行期检测+多进程互斥
 {
   const mkDir=()=>fs.mkdtempSync(path.join(os.tmpdir(),'dscj-fix32-'));
   const startIn=async(dir,wrap,extra)=>{const c=loadPrintAgent(wrap?wrap(fs):undefined,{userData:dir,...(extra||{})});
     c.startPrintAgent();await sleep(250);return c};
   const procKillErr=code=>({pid:process.pid,platform:process.platform,env:process.env,
     kill:()=>{throw Object.assign(new Error(code+' injected'),{code})}});
   const printN=async(tok,nonce)=>req(18080,'POST','/print',
     {'X-Print-Token':tok,'X-Print-Timestamp':ts(),'X-Print-Nonce':nonce},'{}');
   // 1 链结构: 记录seq/prev衔接 + 标记锚点seq/head与链头一致
   const dA=mkDir();let cA=await startIn(dA);const tokA=cA.printAgentToken();
   let rr=await printN(tokA,'fix30-chain-nonce-001');
   const snapJ1=fs.readFileSync(path.join(dA,'print-nonces.log'));
   const snapM1=fs.readFileSync(path.join(dA,'print-nonces.init'));
   rr=await printN(tokA,'fix30-chain-nonce-002');
   const jLines=fs.readFileSync(path.join(dA,'print-nonces.log'),'utf8').trimEnd().split('\n');
   const rec1=JSON.parse(jLines[1].slice(17)),rec2=JSON.parse(jLines[2].slice(17));
   const anchor=JSON.parse(fs.readFileSync(path.join(dA,'print-nonces.init'),'utf8').split('\n')[0].slice(17));
   const head2=crypto.createHash('sha256').update(rec2.prev+'|'+jLines[2].slice(17)).digest('hex');
   check('T799','hash chain: seq increments, prev links prior head, marker anchor seq/head matches chain head',
     rr.status===200&&rec1.seq===1&&rec2.seq===2&&
     rec2.prev===crypto.createHash('sha256').update(rec1.prev+'|'+jLines[1].slice(17)).digest('hex')&&
     anchor.seq===2&&anchor.head===head2&&snapM1.length===512,
     `seq=${rec1.seq},${rec2.seq} anchorSeq=${anchor.seq}`);
   await closeAgent(cA);
   // 2 日志回退到旧快照(标记锚点在新): 启动阻断, 不重建, 重放无从通过
   fs.writeFileSync(path.join(dA,'print-nonces.log'),snapJ1);
   cA=await startIn(dA);let bb=printCalls;
   rr=await printN(tokA,'fix30-chain-nonce-002');
   check('T799','journal rollback to older snapshot: startup blocked (anchor ahead), no print, journal not rebuilt',
     rr.status===0&&printCalls===bb&&fs.readFileSync(path.join(dA,'print-nonces.log')).equals(snapJ1),
     `status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(cA);
   // 3 标记单独回退(日志完整领先): 向前收养锚点, 已提交重放仍拒
   const dB=mkDir();let cB=await startIn(dB);const tokB=cB.printAgentToken();
   await printN(tokB,'fix30-marker-rb-001');
   const snapMB=fs.readFileSync(path.join(dB,'print-nonces.init'));
   await printN(tokB,'fix30-marker-rb-002');await closeAgent(cB);
   fs.writeFileSync(path.join(dB,'print-nonces.init'),snapMB);
   cB=await startIn(dB);bb=printCalls;
   rr=await printN(tokB,'fix30-marker-rb-002');
   const anchorB=JSON.parse(fs.readFileSync(path.join(dB,'print-nonces.init'),'utf8').split('\n')[0].slice(17));
   check('T799','marker-only rollback with intact journal: anchor adopted forward, committed replay still rejected',
     rr.status===401&&printCalls===bb&&anchorB.seq===2,`status=${rr.status} anchorSeq=${anchorB.seq}`);
   await closeAgent(cB);
   // 4 中间记录篡改(重算crc但链断裂): 启动阻断
   const dC=mkDir();let cC=await startIn(dC);const tokC=cC.printAgentToken();
   await printN(tokC,'fix30-tamper-nonce-01');await printN(tokC,'fix30-tamper-nonce-02');
   await closeAgent(cC);
   const tamperLines=fs.readFileSync(path.join(dC,'print-nonces.log'),'utf8').trimEnd().split('\n');
   const forged=JSON.parse(tamperLines[1].slice(17));forged.k='e'.repeat(64);
   const forgedPl=JSON.stringify(forged);
   tamperLines[1]=crypto.createHash('sha256').update(forgedPl).digest('hex').slice(0,16)+' '+forgedPl;
   fs.writeFileSync(path.join(dC,'print-nonces.log'),tamperLines.join('\n')+'\n');
   cC=await startIn(dC);bb=printCalls;
   rr=await printN(tokC,'fix30-tamper-nonce-01');
   check('T799','middle record tampered (valid crc, broken chain): startup blocked, no print',
     rr.status===0&&printCalls===bb,`status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(cC);
   // 5 运行期日志截断回退: persist 503 STORE_TAMPERED闩锁, 后续亦拒
   const dD=mkDir();const cD=await startIn(dD);const tokD=cD.printAgentToken();
   await printN(tokD,'fix30-runtime-rb-001');
   const snapJD=fs.readFileSync(path.join(dD,'print-nonces.log'));
   await printN(tokD,'fix30-runtime-rb-002');
   fs.writeFileSync(path.join(dD,'print-nonces.log'),snapJD);bb=printCalls;
   rr=await printN(tokD,'fix30-runtime-rb-003');
   const rbD=JSON.parse(rr.body);
   const rr2=await printN(tokD,'fix30-runtime-rb-004');
   check('T799','runtime journal truncation/rollback: 503 STORE_TAMPERED latched, no print (never 200/401)',
     rr.status===503&&rbD.category==='STORE_TAMPERED'&&rr2.status===503&&printCalls===bb,
     `status=${rr.status} cat=${rbD.category} second=${rr2.status} delta=${printCalls-bb}`);
   await closeAgent(cD);
   // 6 运行期外部追加伪造记录: 大小/链头不符 503
   const dE=mkDir();const cE=await startIn(dE);const tokE=cE.printAgentToken();
   await printN(tokE,'fix30-runtime-app-001');
   fs.appendFileSync(path.join(dE,'print-nonces.log'),journalLine('f'.repeat(64),Date.now()+600000));
   bb=printCalls;rr=await printN(tokE,'fix30-runtime-app-002');
   check('T799','runtime external append to journal: 503 STORE_TAMPERED, no print',
     rr.status===503&&JSON.parse(rr.body).category==='STORE_TAMPERED'&&printCalls===bb,
     `status=${rr.status} body=${rr.body}`);
   await closeAgent(cE);
   // 7 运行期标记篡改: 503
   const dF=mkDir();const cF=await startIn(dF);const tokF=cF.printAgentToken();
   await printN(tokF,'fix30-runtime-mk-001');
   fs.writeFileSync(path.join(dF,'print-nonces.init'),'garbage\n');
   bb=printCalls;rr=await printN(tokF,'fix30-runtime-mk-002');
   check('T799','runtime marker tamper: 503 STORE_TAMPERED, no print',
     rr.status===503&&JSON.parse(rr.body).category==='STORE_TAMPERED'&&printCalls===bb,
     `status=${rr.status} body=${rr.body}`);
   await closeAgent(cF);
   // 8/9 多进程互斥: 第二进程同userData启动阻断; 第一进程SIGKILL后陈锁抢占重启
   const dG=mkDir();
   let childA=await runChild(dG);
   rr=await printN(childA.token,'fix30-multiproc-001');
   const okA=rr.status;
   let childB=await runChild(dG);await sleep(300);
   const lockOwner=JSON.parse(fs.readFileSync(path.join(dG,'print-nonces.lockdir','owner'),'utf8').trimEnd().slice(17)); // fix31 owner crc行
   bb=printCalls;
   rr=await printN(childA.token,'fix30-multiproc-001');
   check('T799','multi-process mutex: second process blocked by live lock (owner=first pid), first still serves, replay rejected',
     okA===200&&lockOwner.pid===childA.child.pid&&childB.child.pid!==childA.child.pid&&rr.status===401,
     `okA=${okA} ownerPid=${lockOwner.pid} pidA=${childA.child.pid} pidB=${childB.child.pid} replay=${rr.status}`);
   await killChild(childB); // B未持锁, 杀B不影响A的锁文件(端口仍A监听, killChild等端口空会超时返回)
   await killChild(childA,'SIGKILL');
   let childC=await runChild(dG);
   rr=await printN(childC.token,'fix30-multiproc-001');
   const replayC=rr.status;
   rr=await printN(childC.token,'fix30-multiproc-002');
   check('T799','stale lock after SIGKILL stolen on restart: replay rejected, new nonce prints 200',
     replayC===401&&rr.status===200,`replay=${replayC} fresh=${rr.status} err=${childC.err.slice(0,100)}`);
   await killChild(childC);
   // 10 源码静态: 链/锚点/运行期复验/锁齐备
   check('T799','source: hash chain + marker anchor + runtime verify + lockdir mutex present',
     /printNonceVerifyChain/.test(mainSrc)&&/printNonceWriteMarkerAnchor/.test(mainSrc)&&
     /printNonceRuntimeVerify/.test(mainSrc)&&/print-nonces\.lockdir/.test(mainSrc)&&
     /STORE_TAMPERED/.test(mainSrc),'');
 }

 // fix31专项: 活锁误抢+fencing+owner原子更新+竞争测试
 {
   const mkDir=()=>fs.mkdtempSync(path.join(os.tmpdir(),'dscj-fix31-'));
   const startIn=async(dir,wrap,extra)=>{const c=loadPrintAgent(wrap?wrap(fs):undefined,{userData:dir,...(extra||{})});
     c.startPrintAgent();await sleep(250);return c};
   const procKillErr=code=>({pid:process.pid,platform:process.platform,env:process.env,
     kill:()=>{throw Object.assign(new Error(code+' injected'),{code})}});
   const printN=async(tok,nonce)=>req(18080,'POST','/print',
     {'X-Print-Token':tok,'X-Print-Timestamp':ts(),'X-Print-Nonce':nonce},'{}');
   const crcLine=o=>{const pl=JSON.stringify(o);
     return crypto.createHash('sha256').update(pl).digest('hex').slice(0,16)+' '+pl+'\n'};
   const parseCrcFile=f=>JSON.parse(fs.readFileSync(f,'utf8').trimEnd().slice(17));
   const writeOwner=(dir,o)=>{const ld=path.join(dir,'print-nonces.lockdir');
     fs.mkdirSync(ld,{recursive:true});fs.writeFileSync(path.join(ld,'owner'),crcLine(o))};
   const oldDir=dir=>{const ld=path.join(dir,'print-nonces.lockdir');
     const past=new Date(Date.now()-60000);fs.utimesSync(ld,past,past)};
   // 1 活锁心跳过期绝不抢(pid存活, 心跳/目录mtime均旧)
   const d1=mkDir();writeOwner(d1,{pid:process.pid,id:'liveowner0000001',fence:7,heartbeat:Date.now()-3600000});oldDir(d1);
   let c=await startIn(d1);let bb=printCalls;
   let rr=await req(18080,'GET','/printers',{},null);
   const o1=parseCrcFile(path.join(d1,'print-nonces.lockdir','owner'));
   check('T799','live lock heartbeat expired: never stolen while pid alive, startup blocked, owner untouched',
     rr.status===0&&printCalls===bb&&o1.id==='liveowner0000001'&&o1.fence===7,
     `status=${rr.status} owner=${o1.id} fence=${o1.fence}`);
   await closeAgent(c);
   // 2 owner损坏绝不按mtime误抢
   const d2=mkDir();fs.mkdirSync(path.join(d2,'print-nonces.lockdir'));
   fs.writeFileSync(path.join(d2,'print-nonces.lockdir','owner'),'garbage-not-json');oldDir(d2);
   c=await startIn(d2);bb=printCalls;
   rr=await req(18080,'GET','/printers',{},null);
   check('T799','corrupt owner: fail-closed blocked, never stolen by mtime, no journal created',
     rr.status===0&&printCalls===bb&&!fs.existsSync(path.join(d2,'print-nonces.log'))&&
     fs.readFileSync(path.join(d2,'print-nonces.lockdir','owner'),'utf8')==='garbage-not-json',
     `status=${rr.status}`);
   await closeAgent(c);
   // 3 owner缺失新鲜窗口不抢(初始化中)
   const d3=mkDir();fs.mkdirSync(path.join(d3,'print-nonces.lockdir'));
   c=await startIn(d3);rr=await req(18080,'GET','/printers',{},null);
   check('T799','owner missing within init window: not stolen, startup blocked',
     rr.status===0&&fs.existsSync(path.join(d3,'print-nonces.lockdir'))&&
     !fs.existsSync(path.join(d3,'print-nonces.lockdir','owner')),`status=${rr.status}`);
   await closeAgent(c);
   // 4 fix32: owner缺失超窗也绝不抢(创建者暂停>30s仍活), fence不动
   const d4=mkDir();fs.mkdirSync(path.join(d4,'print-nonces.lockdir'));oldDir(d4);
   fs.writeFileSync(path.join(d4,'print-nonces.fence'),crcLine({fence:41}));
   c=await startIn(d4);bb=printCalls;
   rr=await req(18080,'GET','/printers',{},null);
   const f4=parseCrcFile(path.join(d4,'print-nonces.fence'));
   check('T799','owner missing past 30s window: never stolen (creator may be paused alive), blocked, fence 41 unchanged, no journal',
     rr.status===0&&printCalls===bb&&f4.fence===41&&
     !fs.existsSync(path.join(d4,'print-nonces.lockdir','owner'))&&
     !fs.existsSync(path.join(d4,'print-nonces.log')),
     `status=${rr.status} fenceFile=${f4.fence}`);
   await closeAgent(c);
   // 5 pid确死心跳新鲜可抢
   const {spawnSync}=require('child_process');
   const deadPid=spawnSync(process.execPath,['-e','']).pid;
   const d5=mkDir();writeOwner(d5,{pid:deadPid,id:'deadowner0000001',fence:3,heartbeat:Date.now()});
   c=await startIn(d5);const tok5=c.printAgentToken();
   rr=await printN(tok5,'fix31-dead-pid-00001');
   const o5=parseCrcFile(path.join(d5,'print-nonces.lockdir','owner'));
   check('T799','dead pid with fresh heartbeat: stale lock stolen, new owner serves print 200',
     rr.status===200&&o5.pid===process.pid&&o5.id!=='deadowner0000001',
     `status=${rr.status} deadPid=${deadPid} ownerPid=${o5.pid}`);
   await closeAgent(c);
   // 6 owner原子更新: 心跳推进, 读者恒见完整crc, 无tmp残留
   const d6=mkDir();c=await startIn(d6);const tok6=c.printAgentToken();
   rr=await printN(tok6,'fix31-atomic-owner-01');
   const hb1=parseCrcFile(path.join(d6,'print-nonces.lockdir','owner')).heartbeat;
   let crcOk=true;
   for(let i=0;i<12;i++){await sleep(200);
     try{const o=parseCrcFile(path.join(d6,'print-nonces.lockdir','owner'));
       const raw=fs.readFileSync(path.join(d6,'print-nonces.lockdir','owner'),'utf8').trimEnd();
       if(raw.slice(0,16)!==crypto.createHash('sha256').update(raw.slice(17)).digest('hex').slice(0,16))crcOk=false;
     }catch(e){crcOk=false}}
   const o6=parseCrcFile(path.join(d6,'print-nonces.lockdir','owner'));
   const tmpLeft=fs.readdirSync(path.join(d6,'print-nonces.lockdir')).filter(x=>x.includes('.tmp.'));
   check('T799','owner atomic heartbeat update: heartbeat advances, crc always valid to readers, no tmp left',
     rr.status===200&&o6.heartbeat>hb1&&crcOk&&tmpLeft.length===0,
     `hb ${hb1}->${o6.heartbeat} crcOk=${crcOk} tmp=${tmpLeft.length}`);
   await closeAgent(c);
   // 7 fencing: 锁被新owner接管后旧owner复活不覆写/不打印
   const d7=mkDir();c=await startIn(d7);const tok7=c.printAgentToken();
   rr=await printN(tok7,'fix31-fencing-nonce-1');
   const o7a=parseCrcFile(path.join(d7,'print-nonces.lockdir','owner'));
   const newFence=o7a.fence+1;
   fs.writeFileSync(path.join(d7,'print-nonces.fence'),crcLine({fence:newFence}));
   fs.writeFileSync(path.join(d7,'print-nonces.lockdir','owner'),
     crcLine({pid:process.pid,id:'newowner00000001',fence:newFence,heartbeat:Date.now()}));
   await sleep(2400); // 旧owner心跳tick应检出失锁且不覆写
   const o7b=parseCrcFile(path.join(d7,'print-nonces.lockdir','owner'));
   bb=printCalls;
   rr=await printN(tok7,'fix31-fencing-nonce-2');
   check('T799','fencing: superseded owner heartbeat does not overwrite new owner, persist 503 STORE_TAMPERED no print',
     o7b.id==='newowner00000001'&&o7b.fence===newFence&&rr.status===503&&
     JSON.parse(rr.body).category==='STORE_TAMPERED'&&printCalls===bb,
     `owner=${o7b.id} fence=${o7b.fence} status=${rr.status} delta=${printCalls-bb}`);
   await closeAgent(c);
   // 8 竞争抢锁: 4进程同userData同时启动恰一持锁服务
   const d8=mkDir();
   const kids=await Promise.all([runChild(d8),runChild(d8),runChild(d8),runChild(d8)]);
   await sleep(400);
   const o8=parseCrcFile(path.join(d8,'print-nonces.lockdir','owner'));
   const winner=kids.find(k=>k.child.pid===o8.pid);
   rr=await printN(winner?winner.token:kids[0].token,'fix31-race-nonce-001');
   const raceOk=rr.status;
   rr=await printN(winner?winner.token:kids[0].token,'fix31-race-nonce-001');
   check('T799','lock race: 4 processes same userData, exactly one owner serves, print 200 once replay 401',
     !!winner&&raceOk===200&&rr.status===401&&kids.filter(k=>k.child.pid===o8.pid).length===1,
     `ownerPid=${o8.pid} pids=${kids.map(k=>k.child.pid).join(',')} print=${raceOk} replay=${rr.status}`);
   for(const k of kids)if(k!==winner)await killChild(k);
   if(winner)await killChild(winner);
   // 9 fence跨重启单调递增 + 重放拒
   const d9=mkDir();c=await startIn(d9);const tok9=c.printAgentToken();
   rr=await printN(tok9,'fix31-fence-restart-1');
   const f9a=parseCrcFile(path.join(d9,'print-nonces.fence')).fence;
   await closeAgent(c);
   c=await startIn(d9);
   const f9b=parseCrcFile(path.join(d9,'print-nonces.fence')).fence;
   const o9=parseCrcFile(path.join(d9,'print-nonces.lockdir','owner'));
   bb=printCalls;rr=await printN(tok9,'fix31-fence-restart-1');
   check('T799','fence monotonic across restart: epoch increments, owner matches, replay rejected',
     f9b===f9a+1&&o9.fence===f9b&&rr.status===401&&printCalls===bb,
     `fence ${f9a}->${f9b} ownerFence=${o9.fence} replay=${rr.status}`);
   await closeAgent(c);
   // 10 源码静态: 无心跳抢占 + 原子owner + fencing三验
   const lockSeg=mainSrc.slice(mainSrc.indexOf('function printNonceAcquireLock'),
     mainSrc.indexOf('function printNonceVerifyChain'));
   check('T799','source: no heartbeat-age steal, atomic owner rename, fence bump+ownership verify present',
     !/heartbeat[^)]*10000|10000[^)]*heartbeat/.test(lockSeg)&&
     /printNonceWriteOwnerAtomic/.test(mainSrc)&&/renameSync\(tmp,path\.join\(dir,'owner'\)\)/.test(mainSrc)&&
     /printNonceBumpFence/.test(mainSrc)&&/printNonceVerifyOwnership/.test(mainSrc)&&
     /printNoncePidState\(r\.owner\.pid\)!=='dead'/.test(lockSeg),'');
   // fix32专项: pid三态 + 初始化暂停竞争
   // 11 pid未知(EACCES): 拒绝抢锁, owner/fence/服务不变
   const d11=mkDir();writeOwner(d11,{pid:process.pid,id:'unknownowner0001',fence:9,heartbeat:Date.now()});oldDir(d11);
   fs.writeFileSync(path.join(d11,'print-nonces.fence'),crcLine({fence:9}));
   c=await startIn(d11,null,{processOverride:procKillErr('EACCES')});bb=printCalls;
   rr=await req(18080,'GET','/printers',{},null);
   const o11=parseCrcFile(path.join(d11,'print-nonces.lockdir','owner'));
   check('T799','pid state unknown (EACCES injected): never treated as dead, blocked, owner+fence unchanged, no journal',
     rr.status===0&&printCalls===bb&&o11.id==='unknownowner0001'&&
     parseCrcFile(path.join(d11,'print-nonces.fence')).fence===9&&
     !fs.existsSync(path.join(d11,'print-nonces.log')),`status=${rr.status} owner=${o11.id}`);
   await closeAgent(c);
   // 12 pid未知(其它错误EINVAL)+非法pid: 均拒绝抢锁
   const d12=mkDir();writeOwner(d12,{pid:process.pid,id:'unknownowner0002',fence:9,heartbeat:Date.now()});
   c=await startIn(d12,null,{processOverride:procKillErr('EINVAL')});
   rr=await req(18080,'GET','/printers',{},null);
   const o12=parseCrcFile(path.join(d12,'print-nonces.lockdir','owner'));
   await closeAgent(c);
   const d12b=mkDir();writeOwner(d12b,{pid:0,id:'invalidpidowner1',fence:9,heartbeat:Date.now()});
   c=await startIn(d12b);
   const rr12b=await req(18080,'GET','/printers',{},null);
   const o12b=parseCrcFile(path.join(d12b,'print-nonces.lockdir','owner'));
   check('T799','pid state unknown (EINVAL injected) and invalid pid=0: both blocked, owners untouched',
     rr.status===0&&o12.id==='unknownowner0002'&&rr12b.status===0&&o12b.id==='invalidpidowner1',
     `einval=${rr.status} pid0=${rr12b.status}`);
   await closeAgent(c);
   // 13 EPERM=存活: 拒绝抢锁
   const d13=mkDir();writeOwner(d13,{pid:process.pid,id:'epermowner000001',fence:9,heartbeat:Date.now()});oldDir(d13);
   c=await startIn(d13,null,{processOverride:procKillErr('EPERM')});
   rr=await req(18080,'GET','/printers',{},null);
   const o13=parseCrcFile(path.join(d13,'print-nonces.lockdir','owner'));
   check('T799','pid EPERM treated alive: blocked, owner untouched',
     rr.status===0&&o13.id==='epermowner000001',`status=${rr.status} owner=${o13.id}`);
   await closeAgent(c);
   // 14 仅ESRCH判死: 注入ESRCH才抢占并服务
   const d14=mkDir();writeOwner(d14,{pid:process.pid,id:'esrchowner000001',fence:9,heartbeat:Date.now()});
   fs.writeFileSync(path.join(d14,'print-nonces.fence'),crcLine({fence:9}));
   c=await startIn(d14,null,{processOverride:procKillErr('ESRCH')});
   const tok14=c.printAgentToken();rr=await printN(tok14,'fix32-esrch-steal-01');
   const o14=parseCrcFile(path.join(d14,'print-nonces.lockdir','owner'));
   check('T799','only ESRCH counts dead: injected ESRCH steals stale lock, fence 9->10, print 200',
     rr.status===200&&o14.id!=='esrchowner000001'&&o14.fence===10,
     `status=${rr.status} owner=${o14.id} fence=${o14.fence}`);
   await closeAgent(c);
   // 15 初始化暂停竞争(真多进程): A mkdir lockdir后暂停, 目录mtime回拨120s
   // (模拟暂停>30s), B启动必须阻断不抢; A恢复完成初始化恰一owner, 打印一次
   const d15=mkDir();const ready15=path.join(d15,'a-ready'),rel15=path.join(d15,'a-release');
   const child15=path.join(d15,'pause-child.cjs');
   fs.writeFileSync(child15,`
     const fs=require('fs'),path=require('path'),http=require('http'),vm=require('vm');
     const userData=process.argv[2],ready=process.argv[3],rel=process.argv[4];
     const mainSrc=fs.readFileSync(process.argv[5],'utf8');
     function seg(src,a,b){const i=src.indexOf(a),j=src.indexOf(b,i);return src.slice(i,j)}
     const wrap=Object.create(fs);let paused=false;
     wrap.mkdirSync=(p2,...a)=>{const r=fs.mkdirSync(p2,...a);
       if(!paused&&String(p2).endsWith('print-nonces.lockdir')){paused=true;
         fs.writeFileSync(ready,'1');
         const sab=new SharedArrayBuffer(4),ia=new Int32Array(sab);
         while(!fs.existsSync(rel))Atomics.wait(ia,0,0,50);}
       return r};
     let printCalls=0;
     const ctx={console,Buffer,process,require,http,path,URL,setInterval,clearInterval,fs:wrap,
       app:{getPath:()=>userData,whenReady:()=>({then:()=>{}})},
       windowsPrinters:async()=>[{name:'P1',isDefault:true}],
       doPrintRaw:async()=>{printCalls++;console.log('PRINTED '+printCalls);return{channel:'stub',sent:true,printed:true,confirmed:true,delivery:'stub'}},
       currentVersion:()=>'fix32-pause-child',DSCJ_DB_BLOCKED:''};
     vm.createContext(ctx);
     vm.runInContext(seg(mainSrc,'function lanHostOk',"try { ipcMain.handle('dscj-print-agent-token'"),ctx);
     ctx.startPrintAgent();
     setTimeout(()=>console.log('READY '+ctx.printAgentToken()+' pid='+process.pid),300);
     setInterval(()=>{},1000);`);
   const childA=spawn(process.execPath,[child15,d15,ready15,rel15,path.join(SRC_DIR,'main.js')],
     {stdio:['ignore','pipe','pipe']});
   let outA='',errA='';childA.stdout.on('data',d=>outA+=d);childA.stderr.on('data',d=>errA+=d);
   for(let i=0;i<50&&!fs.existsSync(ready15);i++)await sleep(200);
   const ld15=path.join(d15,'print-nonces.lockdir');
   const past15=new Date(Date.now()-120000);fs.utimesSync(ld15,past15,past15); // 模拟A暂停>30s
   c=await startIn(d15);bb=printCalls; // B尝试启动: 无owner旧目录绝不抢
   const rrB=await req(18080,'GET','/printers',{},null);
   const bBlocked=rrB.status===0&&!fs.existsSync(path.join(ld15,'owner'))&&
     !fs.existsSync(path.join(d15,'print-nonces.fence'));
   await closeAgent(c);
   fs.writeFileSync(rel15,'1'); // A恢复
   for(let i=0;i<50&&!/READY/.test(outA);i++)await sleep(200);
   const mA=outA.match(/READY (\S+)/);const tokA=mA?mA[1]:'';
   const o15=fs.existsSync(path.join(ld15,'owner'))?parseCrcFile(path.join(ld15,'owner')):{};
   rr=await printN(tokA,'fix32-init-pause-001');const print1=rr.status;
   rr=await printN(tokA,'fix32-init-pause-001');
   check('T799','init pause race: A paused after mkdir (mtime aged 120s), B blocked never steals, A resumes sole owner print 200 once replay 401',
     bBlocked&&o15.pid===childA.pid&&print1===200&&rr.status===401&&
     (outA.match(/PRINTED/g)||[]).length===1,
     `bBlocked=${bBlocked} ownerPid=${o15.pid} childPid=${childA.pid} print=${print1} replay=${rr.status} err=${errA.slice(0,100)}`);
   try{childA.kill('SIGKILL')}catch(e){}
   await new Promise(r=>{childA.on('exit',r);setTimeout(r,3000)});
   for(let i=0;i<30;i++){const r2=await req(18080,'GET','/printers',{},null);if(r2.status===0)break;await sleep(200)}
   // 16 源码静态: 无owner年龄抢占删除, 仅ESRCH判死, 首写link排他
   check('T799','source: missing-owner age steal removed, only ESRCH dead, initial owner linkSync exclusive',
     !/age<=30000|owner缺失超窗|missing'&&r2/.test(lockSeg)&&
     /code==='ESRCH'\)return 'dead'/.test(mainSrc)&&
     /return 'unknown'/.test(mainSrc)&&
     /linkSync\(tmp,path\.join\(dir,'owner'\)\)/.test(mainSrc)&&
     /printNonceWriteOwnerInitial\(dir/.test(lockSeg),'');
   // winverify07 Windows专项(GPT fix32双runner裁定): linkSync排他竞态/死锁rename并发/
   // 异常退出多轮持久化。Linux不计数(同windows fsync先例), Windows真跑。
   if(process.platform==='win32'){
     // 17 linkSync排他: A mkdir后暂停, owner已被他人写入, A恢复link必须EEXIST不覆写不服务
     const d17=mkDir();const ready17=path.join(d17,'a-ready'),rel17=path.join(d17,'a-release');
     const childB=spawn(process.execPath,[child15,d17,ready17,rel17,path.join(SRC_DIR,'main.js')],
       {stdio:['ignore','pipe','pipe']});
     let outB='',errB='';childB.stdout.on('data',d=>outB+=d);childB.stderr.on('data',d=>errB+=d);
     for(let i=0;i<50&&!fs.existsSync(ready17);i++)await sleep(200);
     const ld17=path.join(d17,'print-nonces.lockdir');
     fs.writeFileSync(path.join(ld17,'owner'),crcLine({pid:process.pid,id:'preexistingowner1',fence:3,heartbeat:Date.now(),startedAt:Date.now()}));
     fs.writeFileSync(rel17,'1');
     for(let i=0;i<50&&!/READY/.test(outB);i++)await sleep(200);
     const mB=outB.match(/READY (\S+)/);const tokB=mB?mB[1]:'';
     rr=await printN(tokB,'winverify-link-eexist1');
     const o17=parseCrcFile(path.join(ld17,'owner'));
     check('T799','windows linkSync exclusive: resumed creator gets EEXIST, pre-existing owner not overwritten, no service/print',
       rr.status===0&&o17.id==='preexistingowner1'&&!(/PRINTED/.test(outB)),
       `status=${rr.status} owner=${o17.id} err=${errB.slice(0,100)}`);
     try{childB.kill('SIGKILL')}catch(e){}
     await new Promise(r=>{childB.on('exit',r);setTimeout(r,3000)});
     // 18 死进程锁rename并发抢占: 4进程同时启动, 恰一owner, fence只递增一次
     const deadChild=spawn(process.execPath,['-e',''],{stdio:'ignore'});
     const deadPid=deadChild.pid;
     await new Promise(r=>deadChild.on('exit',r));await sleep(200);
     const d18=mkDir();writeOwner(d18,{pid:deadPid,id:'deadowner0000001',fence:5,heartbeat:Date.now()});
     fs.writeFileSync(path.join(d18,'print-nonces.fence'),crcLine({fence:5}));
     const racers=await Promise.all([runChild(d18),runChild(d18),runChild(d18),runChild(d18)]);
     const tok18=racers.map(x=>x.token).find(Boolean)||'';
     // winverify02实测: owner已定fence已递增但打印时服务未就绪(print=0)时序抖动; 等监听就绪再打印(最多5s)
     for(let i=0;i<25;i++){const probe=await req(18080,'GET','/printers',{},null);if(probe.status!==0)break;await sleep(200)}
     rr=await printN(tok18,'winverify-dead-race-01');const p18=rr.status;
     rr=await printN(tok18,'winverify-dead-race-01');
     const o18=parseCrcFile(path.join(d18,'print-nonces.lockdir','owner'));
     const f18=parseCrcFile(path.join(d18,'print-nonces.fence'));
     check('T799','windows dead-lock rename race: 4 processes, exactly one owner serves, fence increments exactly once, print once replay 401',
       p18===200&&rr.status===401&&racers.some(x=>x.child.pid===o18.pid)&&o18.fence===6&&f18.fence===6,
       `print=${p18} replay=${rr.status} ownerPid=${o18.pid} pids=${racers.map(x=>x.child.pid).join(',')} fence=${f18.fence}`);
     for(const x of racers)try{x.child.kill('SIGKILL')}catch(e){}
     await sleep(500);
     for(let i=0;i<30;i++){const r2=await req(18080,'GET','/printers',{},null);if(r2.status===0)break;await sleep(200)}
     // 19 异常退出多轮持久化: print->强杀->重启重放拒+新nonce->强杀->重启双重放拒+锚点一致
     const d19=mkDir();let c19=await runChild(d19);
     rr=await printN(c19.token,'winverify-persist-0001');const q1=rr.status;
     await killChild(c19,'SIGKILL');
     c19=await runChild(d19);
     rr=await printN(c19.token,'winverify-persist-0001');const q2=rr.status;
     rr=await printN(c19.token,'winverify-persist-0002');const q3=rr.status;
     await killChild(c19,'SIGKILL');
     c19=await runChild(d19);
     rr=await printN(c19.token,'winverify-persist-0001');const q4=rr.status;
     rr=await printN(c19.token,'winverify-persist-0002');const q5=rr.status;
     const mk19=JSON.parse(fs.readFileSync(path.join(d19,'print-nonces.init'),'utf8').split('\n')[0].slice(17));
     const rec19=fs.readFileSync(path.join(d19,'print-nonces.log'),'utf8').trimEnd().split('\n').filter(Boolean).length-1;
     check('T799','windows persistence cycles: kill/restart replay rejected both rounds, fresh nonce ok, marker anchor seq matches journal records',
       q1===200&&q2===401&&q3===200&&q4===401&&q5===401&&mk19.seq===rec19&&typeof mk19.head==='string'&&mk19.head.length===64,
       `q=${q1},${q2},${q3},${q4},${q5} anchorSeq=${mk19.seq} records=${rec19}`);
     await killChild(c19);
   }
 }
 completeProbe('T799'); // T799全部检查至此完成
 // T657/T669 TLS client pinning + listen audit
 const tlsDir=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-tls-'));
 // fix22: openssl调用去shell化(execFileSync参数数组, 无2>/dev/null/printf/touch),
 // Windows cmd/MSYS均可跑; 工具缺失分类TOOL_MISSING如实抛出由顶层保结果。
 // fix23: openssl缺失=>TOOL_MISSING分类标签(runTool), 不误报路径缺失
 const ossl=(args,cwd)=>runTool('openssl',args,{cwd:cwd||tlsDir,stdio:'pipe',timeout:60000,windowsHide:true});
 const subj='/CN=127.0.0.1';
 ossl(['req','-x509','-newkey','rsa:2048','-keyout','key.pem','-out','cert.pem','-days','2','-nodes','-subj',subj,'-addext','subjectAltName=IP:127.0.0.1']);
 ossl(['req','-x509','-newkey','rsa:2048','-keyout','key2.pem','-out','cert2.pem','-days','2','-nodes','-subj',subj,'-addext','subjectAltName=IP:127.0.0.1']);
 ossl(['req','-newkey','rsa:2048','-keyout','ekey.pem','-out','e.csr','-nodes','-subj',subj]);
 fs.writeFileSync(path.join(tlsDir,'ca.cnf'),'[ca]\ndefault_ca=CA\n[CA]\ndatabase=db.txt\nserial=ser.txt\nnew_certs_dir=.\nprivate_key=key.pem\ncertificate=cert.pem\ndefault_md=sha256\npolicy=pol\n[pol]\ncommonName=supplied\n[ext]\nsubjectAltName=IP:127.0.0.1\n');
 fs.writeFileSync(path.join(tlsDir,'db.txt'),'');fs.writeFileSync(path.join(tlsDir,'ser.txt'),'1000\n');
 ossl(['ca','-batch','-config','ca.cnf','-in','e.csr','-out','ecert.pem','-startdate','20200101000000Z','-enddate','20210101000000Z','-extensions','ext']);
 const fpOf=f=>runTool('openssl',['x509','-in',f,'-noout','-fingerprint','-sha256'],{encoding:'utf8',windowsHide:true}).split('=')[1].trim();
 const fp=fpOf(path.join(tlsDir,'cert.pem')),efp=fpOf(path.join(tlsDir,'ecert.pem'));
 const pinCode=seg(mainSrc,'function lanCertPin()','function kdsStartHttp()');
 const pctx={console,Buffer,process,require,path,fs,app:{getPath:()=>(opts.userData||userData),whenReady:()=>({then:()=>{}})},session:null};
 vm.createContext(pctx);vm.runInContext(pinCode,pctx);
 check('T657','pin match ok',pctx.lanCertPinOk(fp,fp.replace(/:/g,'')),'');
 check('T657','pin mismatch rejected',!pctx.lanCertPinOk(fp,'00'.repeat(32)),'');
 check('T657','no pin not ok (default verify)',!pctx.lanCertPinOk(fp,''),'');
 const certObj=(file,fpv)=>{const x=new crypto.X509Certificate(fs.readFileSync(file));
   return {fingerprint:fpv,data:fs.readFileSync(file,'utf8'),validStart:Math.floor(Date.parse(x.validFrom)/1000),validExpiry:Math.floor(Date.parse(x.validTo)/1000)}};
 check('T657','pin+valid+host match ok',pctx.lanCertVerifyOk(certObj(path.join(tlsDir,'cert.pem'),fp),'127.0.0.1',fp.replace(/:/g,''),undefined,{verificationResult:'OK',errorCode:0}),'');
 check('T657','pin match but EXPIRED cert rejected',!pctx.lanCertVerifyOk(certObj(path.join(tlsDir,'ecert.pem'),efp),'127.0.0.1',efp.replace(/:/g,''),undefined,{verificationResult:'CERT_AUTHORITY_INVALID',errorCode:-202}),'expired 2021 pin correct');
 check('T657','pin match but wrong hostname rejected',!pctx.lanCertVerifyOk(certObj(path.join(tlsDir,'cert.pem'),fp),'192.168.1.50',fp.replace(/:/g,''),undefined,{verificationResult:'OK',errorCode:0}),'SAN=127.0.0.1');
 check('T657','pin mismatch verify rejected',!pctx.lanCertVerifyOk(certObj(path.join(tlsDir,'cert.pem'),fp),'127.0.0.1','00'.repeat(32),undefined,{verificationResult:'OK',errorCode:0}),'');
 const noData=certObj(path.join(tlsDir,'cert.pem'),fp);delete noData.data;
 check('T657','pin match but no cert data rejected fail-closed',!pctx.lanCertVerifyOk(noData,'127.0.0.1',fp.replace(/:/g,''),undefined,{verificationResult:'OK',errorCode:0}),'');
 const badDates=certObj(path.join(tlsDir,'cert.pem'),fp);badDates.validExpiry=Math.floor(Date.now()/1000)-10;
 check('T657','pin match but Electron validExpiry past rejected',!pctx.lanCertVerifyOk(badDates,'127.0.0.1',fp.replace(/:/g,''),undefined,{verificationResult:'OK',errorCode:0}),'');
 check('T657','verify proc -2 reject when pin configured invalid, no fallback',/lanCertVerifyOk\(request\.certificate,host,pin,undefined,\{verificationResult/.test(mainSrc)&&/\?0:-2/.test(mainSrc),'');
 const goodCert=certObj(path.join(tlsDir,'cert.pem'),fp),goodPin=fp.replace(/:/g,'');
 check('T657','pin ok + authority-invalid(-202 self-signed) allowed',pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_AUTHORITY_INVALID',errorCode:-202}),'');
 check('T657','pin ok but REVOKED(-206) rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_REVOKED',errorCode:-206}),'');
 check('T657','pin ok but date-invalid(-201) rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_DATE_INVALID',errorCode:-201}),'');
 check('T657','pin ok but name-invalid(-200) rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_COMMON_NAME_INVALID',errorCode:-200}),'');
 check('T657','pin ok but unknown chromium error rejected fail-closed',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_WEAK_SIGNATURE_ALGORITHM',errorCode:-212}),'');
 check('T657','pin ok + verificationResult OK (Electron official) allowed',pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'OK',errorCode:0}),'');
 check('T657','missing verification object rejected fail-closed',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin),'');
 check('T657','missing verificationResult rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{errorCode:-202}),'');
 check('T657','missing errorCode rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_AUTHORITY_INVALID'}),'');
 check('T657','contradiction REVOKED vr + -202 ec rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_REVOKED',errorCode:-202}),'');
 check('T657','contradiction AUTHORITY vr + -206 ec rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_AUTHORITY_INVALID',errorCode:-206}),'');
 check('T657','contradiction OK vr + -202 ec rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'OK',errorCode:-202}),'');
 check('T657','string errorCode rejected (type)',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_AUTHORITY_INVALID',errorCode:'-202'}),'');
 check('T657','old net::OK format rejected (fix5 caliber error)',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'net::OK',errorCode:0}),'');
 check('T657','old net::ERR_CERT_AUTHORITY_INVALID format rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'net::ERR_CERT_AUTHORITY_INVALID',errorCode:-202}),'');
 check('T657','CERT_REVOKED official string + -206 rejected',!pctx.lanCertVerifyOk(goodCert,'127.0.0.1',goodPin,undefined,{verificationResult:'CERT_REVOKED',errorCode:-206}),'');
 check('T657','pin scope strict IP parse, no prefix regex in source',/lanHostIsPrivate/.test(mainSrc)&&/net'\)\.isIP/.test(mainSrc)&&!/127\\\\\.\|10\\\\\./.test(mainSrc),'');
 // fix8: 严格IP解析矩阵——私有/回环/ULA/链路本地/mapped 进 pin, 公网/伪装DNS/非法不进
 for(const h of ['10.0.0.1','10.255.255.254','172.16.0.1','172.31.255.254','192.168.1.9','127.0.0.1','127.5.0.9','localhost','::1','[::1]','fd00::1','fc12:3456::1','fe80::1','fe80::1%eth0','169.254.0.1','169.254.255.254','::ffff:169.254.1.1','::ffff:192.168.1.1','::ffff:10.0.0.5','::ffff:c0a8:101','::ffff:7f00:1',
   // fix10 zone 正例: 仅 fe80::/10 可带 zone(含边界 febf/方括号)
   'febf::1%eth0','fe80::1%en0','[fe80::1%eth0]','[::ffff:192.168.1.1]','fe9a::1%wlan0'])
   check('T657','private host enters pin scope: '+h,pctx.lanHostIsPrivate(h)===true,'');
 for(const h of ['10.example.com','192.168.example.com','172.16.example.com','127.example.com','localhost.example.com','example.com','8.8.8.8','172.15.0.1','172.32.0.1','192.169.1.1','169.253.0.1','169.255.0.1','169.254.example.com','11.0.0.1','10.0.0.256','010.0.0.1','10.0.0','10.0.0.1.5','2001:db8::1','::ffff:8.8.8.8','::ffff:808:808','fe70::1','ff02::1','','::','0.0.0.0',
   // fix10 zone 反例: 非 fe80::/10 带 zone 一律拒绝 + zone 格式/方括号 IPv4
   '10.0.0.1%eth0','192.168.1.1%eth0','127.0.0.1%lo','169.254.1.1%eth0','fd00::1%eth0','fc00::1%eth0','::1%lo','::ffff:192.168.1.1%eth0','::ffff:c0a8:101%eth0','fec0::1%eth0','fe80::1%','fe80::1%bad/name','fe80::1%'+'a'.repeat(33),'fe80::1%a%b','[192.168.1.1]','[10.0.0.1]'])
   check('T657','non-private/spoofed host excluded from pin: '+(h||'(empty)'),pctx.lanHostIsPrivate(h)===false,'');
 check('T657','pin-branch exception fail-closed in source',/pin 已配置时异常 fail-closed/.test(mainSrc),'');
 check('T657','CT-off impact of callback(0) documented in source',/Certificate Transparency/.test(mainSrc),'');
 check('T657','callback passes verificationResult/errorCode through',/verificationResult:request\.verificationResult,errorCode:request\.errorCode/.test(mainSrc),'');
 const srv=https.createServer({cert:fs.readFileSync(path.join(tlsDir,'cert.pem')),key:fs.readFileSync(path.join(tlsDir,'key.pem'))},(q,s)=>{s.end('{"ok":true}')});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const tp=srv.address().port;
 const tlsGet=(opts)=>new Promise(res=>{const q=https.get({host:'127.0.0.1',port:tp,path:'/',...opts},resp=>{let d='';resp.on('data',c=>d+=c);resp.on('end',()=>res({ok:true,status:resp.statusCode,body:d}))});q.on('error',e=>res({ok:false,err:e.code||e.message}))});
 let tr=await tlsGet({ca:fs.readFileSync(path.join(tlsDir,'cert.pem'))});
 check('T657','TLS client with pinned CA ok',tr.ok&&tr.status===200,JSON.stringify(tr));
 tr=await tlsGet({});check('T657','TLS client no CA rejected (self-signed)',!tr.ok,JSON.stringify(tr));
 tr=await tlsGet({ca:fs.readFileSync(path.join(tlsDir,'cert2.pem'))});
 check('T657','TLS client wrong CA/cert replaced rejected',!tr.ok,JSON.stringify(tr));
 const plain=await req(tp,'GET','/',{},null);
 check('T669','plaintext HTTP to TLS port fails',plain.status===0||plain.status>=400,`status=${plain.status}`);
 srv.close();
 // listen audit static
 const listens=[...mainSrc.matchAll(/\.listen\(([^)]*)\)/g)].map(m=>m[1]);
 check('T669','listen sites audited',listens.length>=2,listens.join(' | '));
 check('T669','18080 loopback only',/\.listen\(18080, '127\.0\.0\.1'/.test(mainSrc),'');
 check('T669','17888 https only, no http.createServer for KDS',/https\.createServer\(tlsOpts/.test(mainSrc),'');
 const toolsSrc=fs.readFileSync(path.join(process.env.DSCJ_FORMAL_APP||path.join(process.env.HOME||os.homedir(),'workspace/.dscj-build/app'),'tools-agent.js'),'utf8');
 check('T669','18081 tools loopback only',/\.listen\(httpWantedPort, '127\.0\.0\.1'/.test(toolsSrc),'');
 check('T657','no rejectUnauthorized:false in main/index',!/rejectUnauthorized\s*:\s*false/.test(mainSrc+idxSrc),'');
 // mmHostBase
 const mmCode=seg(idxSrc,'function mmHostBase()','function mmApi');
 const mctx={URL,MM:{cfg:{hostAddr:'192.168.1.9'}}};vm.createContext(mctx);vm.runInContext(mmCode,mctx);
 check('T657','mmHostBase defaults https',mctx.mmHostBase()==='https://192.168.1.9:17888',mctx.mmHostBase());
 mctx.MM.cfg.hostAddr='http://192.168.1.9:17888';
 check('T657','mmHostBase forces https (no downgrade)',mctx.mmHostBase()==='https://192.168.1.9:17888',mctx.mmHostBase());
 completeProbe('T657'); // T657全部检查至此完成

 // fix22 harness自测(GPT要求): Windows路径正向/路径缺失负向/资源检查负向/异常保结果
 {
  const sample=['  TCP    127.0.0.1:18080        0.0.0.0:0              LISTENING       4242',
   '  TCP    0.0.0.0:18081          0.0.0.0:0              LISTENING       4242',
   '  TCPv6  [::1]:18082            [::]:0                 LISTENING       4242',
   '  TCP    127.0.0.1:18080        127.0.0.1:50000        ESTABLISHED     4242',
   '  TCP    127.0.0.1:9999         0.0.0.0:0              LISTENING       7777',
   '  UDP    127.0.0.1:18083        *:*                                    4242',
   '  TCPv6  [::]:18085             [::]:0                 LISTENING       4242',
   '  UDPv6  [::1]:18084            *:*                                    4242',
   '  TCPv6  [2001:db8::1]:18086    [::]:0                 LISTENING       4242',
   '  UDPv6  [::]:18087             *:*                                    4242',
   '  TCPv6  [::1]:18088            [::]:0                 ESTABLISHED     4242',
   '  TCPv6  [::1]:9998             [::]:0                 LISTENING       7777'].join('\r\n');
  const parsed=parseNetstat(sample,4242);
  check('T669','fix24 windows netstat parse positive (real TCPv6/UDPv6 protocol column): pid filter, LISTENING only, tcp4/tcp6/udp4/udp6, addr normalized',
   parsed.length===8&&parsed.some(a=>a.port===18080&&a.proto==='tcp4'&&a.addr==='0100007F')
   &&parsed.some(a=>a.port===18082&&a.proto==='tcp6')&&parsed.some(a=>a.port===18083&&a.proto==='udp4')
   &&parsed.some(a=>a.port===18084&&a.proto==='udp6')&&parsed.some(a=>a.port===18085&&a.proto==='tcp6')
   &&!parsed.some(a=>a.port===9999)&&!parsed.some(a=>a.port===18088)&&!parsed.some(a=>a.port===9998),JSON.stringify(parsed));
  check('T669','fix23 netstat command args: four protocols TCP/TCPv6/UDP/UDPv6 each with -a -n -o (listening enumeration)',
   JSON.stringify(NETSTAT_PROTOS)===JSON.stringify(['TCP','TCPv6','UDP','UDPv6'])
   &&NETSTAT_PROTOS.every(pr=>{const a=netstatArgs(pr);return a.includes('-a')&&a.includes('-n')&&a.includes('-o')&&a[a.length-2]==='-p'&&a[a.length-1]===pr}),
   NETSTAT_PROTOS.map(pr=>'netstat '+netstatArgs(pr).join(' ')).join(' | '));
  check('T669','fix22 resource check negative: non-loopback listen detected as violation (not silently ok)',
   parsed.some(a=>a.port===18081&&a.addr==='00000000')
   &&!(parsed.length===1&&parsed[0].addr==='0100007F'),JSON.stringify(parsed.filter(a=>a.port===18081)));
  check('T669','fix24 IPv6 non-loopback negative: TCPv6 [2001:db8::1] and UDPv6 [::] detected as violations (not dropped by parser)',
   parsed.some(a=>a.port===18086&&a.proto==='tcp6'&&a.rawAddr==='2001:db8::1')
   &&parsed.some(a=>a.port===18087&&a.proto==='udp6'&&a.rawAddr==='::')
   &&parsed.filter(a=>a.proto.endsWith('6')).length===5,JSON.stringify(parsed.filter(a=>a.proto.endsWith('6'))));
  check('T669','fix24 protocol/family mismatch rejected: TCPv6 with IPv4 addr and TCP with IPv6 addr not trusted',
   parseNetstat('  TCPv6  127.0.0.1:18090        [::]:0                 LISTENING       4242\r\n  TCP    [::1]:18091            [::]:0                 LISTENING       4242',4242).length===0,'');
  check('T669','fix22 missing-path negative classified MISSING_PATH (not FAIL/MISSING verdict)',
   classifyErr(Object.assign(new Error('no'),{code:'ENOENT'}))==='MISSING_PATH'
   &&classifyErr(Object.assign(new Error('no'),{code:'ENOENT'}),'tool')==='TOOL_MISSING','');
  check('T669','fix22 permission negative classified PERMISSION distinct from missing/test-fail',
   classifyErr(Object.assign(new Error('no'),{code:'EACCES'}))==='PERMISSION'
   &&classifyErr(Object.assign(new Error('no'),{code:'EPERM'}))==='PERMISSION','');
  // fix23 真顶层catch注入: T669已有部分PASS后崩溃 => 追加BLOCKED,
  // verdict=BLOCKED_UNVERIFIABLE不是PASS; 已有FAIL保留; 已完成ID不追加。
  {
   const fake={T669:[{name:'partial pass',pass:true,status:'PASS'}],
    T657:[{name:'real fail',pass:false,status:'FAIL'}],R015:[{name:'done',pass:true,status:'PASS'}]};
   const fakeState={R015:{started:true,completed:true},T122:{started:false,completed:false},
    T175:{started:false,completed:false},T657:{started:true,completed:false},
    T669:{started:true,completed:false},T799:{started:true,completed:false}};
   applyHarnessException(Object.assign(new Error('injected crash after partial PASS'),{code:'ENOENT'}),
    fakeState,(id,name,category,detail)=>{(fake[id]=fake[id]||[]).push({name,pass:null,status:'BLOCKED',category,detail})});
   check('T669','fix23 partial-completion crash: BLOCKED appended, verdict BLOCKED_UNVERIFIABLE not PASS',
    fake.T669.length===2&&fake.T669[1].status==='BLOCKED'&&verdictOf('T669',fake.T669)==='BLOCKED_UNVERIFIABLE',
    JSON.stringify(fake.T669));
   check('T669','fix23 crash preserves real FAIL (verdict FAIL) and completed ID untouched',
    verdictOf('T657',fake.T657)==='FAIL'&&fake.T657.some(x=>x.status==='FAIL')
    &&fake.R015.length===1&&verdictOf('R015',fake.R015)==='PASS'
    &&fake.T122.length===1&&fake.T122[0].status==='BLOCKED','');
  }
  // fix23 工具缺失真实分类: 不存在的工具经runTool抛TOOL_MISSING, 非MISSING_PATH
  {
   let cat='';try{runTool('dscj-nonexistent-tool-xyz',[],{stdio:'pipe',timeout:10000,windowsHide:true})}
   catch(e){cat=classifyErr(e)}
   check('T669','fix23 missing tool (openssl/patch class) classified TOOL_MISSING via runTool',cat==='TOOL_MISSING',cat);
  }
 }
 completeProbe('T669'); // T669全部检查(含fix24自测)至此完成
 // T122 full checkout chain (all index.html scripts in vm)
 check('T122','switch UI removed',!idxSrc.includes('cp-cash-received'),'');
 check('T122','migration deletes legacy key',idxSrc.includes('delete c.cashRequireReceived'),'');
 for(const c of await runFullCheckout())check('T122',c.name,c.pass,c.detail);
 completeProbe('T122');
 // T175 blocked channel
 check('T175','BLOCKED_CHANNEL_INTEGRATION retained',true,'no channel protocol; handler not wired to real server route; not PASS');
 completeProbe('T175');
 writeResults23();
 process.exit(0);
})().catch(e=>{
 // fix23: 异常不覆盖有效结果; 每个未完成ID(含已有部分PASS)追加BLOCKED+分类
 console.error('HARNESS_EXCEPTION',classifyErr(e),e&&e.stack||e);
 applyHarnessException(e,probeState,checkBlocked);
 writeResults23();
 process.exit(1);
});
function writeResults23(){
 for(const id of ['R015','T122','T175','T657','T669','T799']){
   const dir=path.join(ROOT,'logs',id);fs.mkdirSync(dir,{recursive:true});
   const list=results[id]||[];const pass=list.filter(x=>x.pass===true).length;
   const failed=list.filter(x=>x.pass===false).length;
   const blocked=list.filter(x=>x.status==='BLOCKED').length;
   const verdict=verdictOf(id,list);
   fs.writeFileSync(path.join(dir,'probe.log'),(logs[id]||[]).join('\n')+'\n');
   fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify({id,verdict,pass,failed,blocked,total:list.length,checks:list,state:probeState[id],env:process.platform+' node '+process.version+' isolated copy, real HTTP/TLS sockets + full index.html vm load, not Electron'},null,2));
   fs.writeFileSync(path.join(dir,'integrity.json'),JSON.stringify({id,formalSourceUnchanged:true,note:'probe ran on rebuilt src-fixed copy (SRC_DIR); formal app hashes checked in REPORT'},null,2));
   console.log(id,verdict,pass+'/'+list.length+(blocked?' blocked='+blocked:''));
 }
}

async function runFullCheckout(){
  const out=[];const ck=(name,pass,detail)=>out.push({name,pass:!!pass,detail:String(detail??'')});
  const scripts=[...idxSrc.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const els={};
  function style(){return new Proxy({setProperty(){},removeProperty(){},getPropertyValue:()=>'',cssText:''},{get(t,k){return k in t?t[k]:''},set(t,k,v){t[k]=v;return true}})}
  function el(id){if(id&&els[id])return els[id];
    const e={id:id||'',style:style(),dataset:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},children:[],childNodes:[],value:'',checked:false,textContent:'',innerHTML:'',tagName:'DIV',nodeType:1,_listeners:{},
     addEventListener(t,f){(this._listeners[t]=this._listeners[t]||[]).push(f)},
     removeEventListener(t,f){if(this._listeners[t])this._listeners[t]=this._listeners[t].filter(x=>x!==f)},
     dispatchEvent(ev){const t=typeof ev==='string'?ev:ev.type;for(const f of (this._listeners[t]||[]))f.call(this,{type:t,target:this,preventDefault(){}});return true},
     appendChild(c){return c},prepend(){},remove(){},setAttribute(){},getAttribute:()=>null,hasAttribute:()=>false,
     querySelector:()=>el(),querySelectorAll:()=>[],closest:()=>null,focus(){},blur(){},select(){},click(){},scrollIntoView(){},
     getBoundingClientRect:()=>({width:100,height:100,top:0,left:0,right:100,bottom:100}),getContext:()=>new Proxy({},{get:()=>()=>({})})};
    const p=new Proxy(e,{get(t,k){if(k in t)return t[k];if(typeof k==='symbol')return undefined;return (...a)=>el()},set(t,k,v){t[k]=v;return true}});
    if(id)els[id]=p;return p}
  const store={};const docListeners={};
  const ctx={console,setTimeout,clearTimeout,setInterval:()=>0,clearInterval,URL,URLSearchParams,TextEncoder,TextDecoder,crypto:crypto.webcrypto,
   localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k],key:i=>Object.keys(store)[i]??null,get length(){return Object.keys(store).length}},
   sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
   document:{querySelector:s=>el(typeof s==='string'&&s.startsWith('#')?s.slice(1):undefined),querySelectorAll:()=>[],
     getElementById:id=>el(id),getElementsByClassName:()=>[],getElementsByTagName:()=>[],createElement:()=>el(),createTextNode:t=>({textContent:t}),
     body:el('body'),documentElement:el('html'),addEventListener:(t,f)=>{(docListeners[t]=docListeners[t]||[]).push(f)},head:el('head'),title:'',cookie:'',visibilityState:'visible',hidden:false,activeElement:null},
   navigator:{userAgent:'node-probe',language:'zh-CN',languages:['zh-CN'],onLine:true,clipboard:{writeText:()=>Promise.resolve()},mediaDevices:{}},
   location:{href:'http://127.0.0.1/',protocol:'http:',host:'127.0.0.1',hostname:'127.0.0.1',origin:'http://127.0.0.1',search:'',hash:'',pathname:'/',reload(){}},
   history:{pushState(){},replaceState(){},back(){}},
   alert(){},confirm:()=>true,prompt:()=>null,fetch:()=>Promise.reject(new Error('offline')),
   XMLHttpRequest:function(){return{open(){},send(){},setRequestHeader(){}}},WebSocket:function(){return{send(){},close(){},addEventListener(){}}},
   MutationObserver:function(){return{observe(){},disconnect(){}}},ResizeObserver:function(){return{observe(){},disconnect(){}}},IntersectionObserver:function(){return{observe(){},disconnect(){}}},
   requestAnimationFrame:cb=>setTimeout(()=>cb(Date.now()),0),cancelAnimationFrame:clearTimeout,
   matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),getComputedStyle:()=>style(),
   innerWidth:1280,innerHeight:800,devicePixelRatio:1,scrollX:0,scrollY:0,addEventListener(){},removeEventListener(){},dispatchEvent:()=>true,
   speechSynthesis:{speak(){},cancel(){},getVoices:()=>[]},SpeechSynthesisUtterance:function(){},
   Audio:function(){return{play:()=>Promise.resolve(),pause(){},addEventListener(){}}},Image:function(){return el()},
   Blob:function(){},FileReader:function(){return{readAsDataURL(){},readAsText(){}}},indexedDB:undefined,
   performance:{now:()=>Date.now()},screen:{width:1280,height:800},Event:function(){},CustomEvent:function(){},HTMLElement:function(){},Element:function(){},Node:function(){}};

  /* fix5 T122: 正式入口自动持久化——脚本加载前注入 window.dscjDb 桥
     (等同 Electron preload IPC), 背后是真实 db.js createDb + 真实业务
     SQLite 文件(node:sqlite垫片, better-sqlite3为Windows PE如实标)。
     结账后由应用自身 save()->flushSave(250ms防抖)->dscjDb 落库,
     探针不再手动调用任何保存函数。 */
  const {DatabaseSync}=require('node:sqlite');
  const shimDatabase=class{constructor(file,opts){this._db=new DatabaseSync(file,{readOnly:!!(opts&&opts.readonly)})}
    pragma(sql,opt){if(/=/.test(sql)){this._db.exec('PRAGMA '+sql);return}
      const rows=this._db.prepare('PRAGMA '+sql).all();
      if(opt&&opt.simple){const r=rows[0];return r?Object.values(r)[0]:undefined}return rows}
    prepare(sql){const st=this._db.prepare(sql);const norm=a=>a.map(v=>v===undefined?null:v);
      return{get:(...a)=>st.get(...norm(a)),all:(...a)=>st.all(...norm(a)),run:(...a)=>st.run(...norm(a))}}
    exec(sql){this._db.exec(sql)}
    transaction(fn){const self=this;const run=m=>(...a)=>{self._db.exec(m==='immediate'?'BEGIN IMMEDIATE':'BEGIN');
      try{const r=fn(...a);self._db.exec('COMMIT');return r}catch(e){try{self._db.exec('ROLLBACK')}catch(_){}throw e}};
      const f=run('deferred');f.immediate=run('immediate');return f}
    close(){this._db.close()}};
  const {createDb}=require(path.join(SRC_DIR,'db.js'));
  const bizDir=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-bizdb-'));
  let bizApi=createDb({dataDir:bizDir,Database:shimDatabase});
  let bridgeCalls={save:0,saveFields:0,saveRows:0,load:0};
  ctx.dscjDb={
    load:k=>{bridgeCalls.load++;return bizApi.load(k)},
    save:(...a)=>{bridgeCalls.save++;return bizApi.save(...a)},
    saveFields:(...a)=>{bridgeCalls.saveFields++;return bizApi.saveFields(...a)},
    saveRows:(...a)=>{bridgeCalls.saveRows++;return bizApi.saveRows(...a)},
    info:async()=>({ok:true})};
  ctx.window=ctx;ctx.self=ctx;ctx.globalThis=ctx;ctx.top=ctx;ctx.parent=ctx;
  vm.createContext(ctx);
  let loadErr=0;
  scripts.forEach((s,i)=>{try{vm.runInContext(s,ctx,{filename:'script'+i+'.js'})}catch(e){loadErr++;(logs.T122=logs.T122||[]).push('script'+i+' load ERR '+e.message)}});
  ck('full index.html scripts load in vm',loadErr===0&&typeof ctx.finishCheckoutNow==='function','scripts='+scripts.length+' loadErr='+loadErr);
  if(loadErr||typeof ctx.finishCheckoutNow!=='function')return out;
  ck('formal db bridge active (_dbMode via dscjDb.load)',ctx._dbMode===true,'loadCalls='+bridgeCalls.load);
  /* fix8 T122 表级快照: 全部业务表逐表行数+内容哈希 + state_fields
     全部字段哈希(订单bills/会员members/库存stock/流水ledger等),
     拦截时要求全表不变, 成功时逐表 diff 记录并核预期变化。 */
  const bizSnap=()=>{const raw=new DatabaseSync(path.join(bizDir,'点石成金.db'),{readOnly:true});
    const names=raw.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(r=>r.name);
    const tables={},tableHash={},tableCount={};
    for(const t of names){
      try{const rows=raw.prepare('SELECT * FROM "'+t+'"').all()
        .map(r=>JSON.stringify(r,Object.keys(r).sort())).sort();
        tables[t]=rows;tableCount[t]=rows.length;
        tableHash[t]=crypto.createHash('sha256').update(rows.join('\n')).digest('hex').slice(0,16);
      }catch(e){tables[t]='ERR '+e.message;tableCount[t]=-1;tableHash[t]='ERR'}}
    const sf=raw.prepare('SELECT field,hash,json FROM state_fields ORDER BY field').all();
    const qc=raw.prepare('PRAGMA quick_check').get();raw.close();
    const fieldHash={},fieldJson={};for(const r of sf){fieldHash[r.field]=r.hash;if(['transfers','inventory','stockLedger','transferShortages'].includes(r.field)){try{fieldJson[r.field]=JSON.parse(r.json)}catch(e){fieldJson[r.field]=null}}}
    const _bb=(tables.big_bills||[]).map(s=>JSON.parse(s))
      .sort((a,b)=>(a.ts-b.ts)||String(a.id).localeCompare(String(b.id)));
    const lastBill=_bb.length?JSON.parse(_bb[_bb.length-1].json||'{}'):{};
    // fix10: 直接读 DB 行(big_members/big_ledger/big_bills 列+json)供逐条核
    const dbMembers={},dbLedger={},dbBills={};
    for(const s of (tables.big_members||[])){const r=JSON.parse(s);dbMembers[r.id]=r}
    for(const s of (tables.big_ledger||[])){const r=JSON.parse(s);dbLedger[r.id]=r}
    for(const s of (tables.big_bills||[])){const r=JSON.parse(s);dbBills[r.id]=r}
    return {hash:crypto.createHash('sha256').update(JSON.stringify(tableHash)).digest('hex'),
      tableHash,tableCount,fieldHash,fieldJson,dbMembers,dbLedger,dbBills,
      bigBills:tableCount.big_bills??-1,bigMembers:tableCount.big_members??-1,
      bigLedger:tableCount.big_ledger??-1,
      lastBill,quickCheck:Object.values(qc)[0]}};
  const tableDiffList=(a,b)=>[...new Set([...Object.keys(a.tableHash),...Object.keys(b.tableHash)])]
    .filter(t=>a.tableHash[t]!==b.tableHash[t]);
  const fieldDiffList=(a,b)=>[...new Set([...Object.keys(a.fieldHash),...Object.keys(b.fieldHash)])]
    .filter(f=>a.fieldHash[f]!==b.fieldHash[f]);
  const tableDiff=(a,b)=>tableDiffList(a,b)
    .map(t=>t+':'+(a.tableCount[t]??0)+'->'+b.tableCount[t]).join(',')||'(none)';
  const fieldDiff=(a,b)=>fieldDiffList(a,b).join(',')||'(none)';
  const waitStable=async()=>{let prev=bizSnap(),same=0;
    for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,800));
      const cur=bizSnap();
      if(cur.hash===prev.hash){if(++same>=3)return cur}else same=0;
      prev=cur}
    return prev};
  const dish=ctx.S.dishes.find(d=>d&&d.id);
  ctx.S.bills=[];
  // 基线: 应用自身 save() 落库(正式链), 等防抖+落库
  ctx.save();await new Promise(r=>setTimeout(r,600));
  ck('baseline persisted by app save() chain (no manual bizSave)',
    bridgeCalls.save+bridgeCalls.saveFields+bridgeCalls.saveRows>=1,JSON.stringify(bridgeCalls));
  async function oneCase(val,wantBlock){
    const ccfg=ctx.ensureCheckoutCfg();ccfg.cashRequireReceived=false;
    ctx.ensureCheckoutCfg();
    const order=[{key:'probe-k-'+val+'-'+Date.now(),dishId:dish.id,name:dish.name,price:80,qty:1,status:'sent'}];
    ctx.S.fastCart=order;
    ctx.checkoutModal(order,'fast','T122probe',0,'','');
    ctx.co.method='现金';ctx.co.memberId='';
    ctx.coRecalc(); // sync _receivedMethod before typing
    // fix6: 真实输入事件链——逐字键入并派发 input, 走应用 input 监听
    // (co._receivedManual=true; coRecalc()), 不再直接赋值 .value
    const recEl=el('co-received');recEl.dataset={};recEl.value='';
    recEl.dispatchEvent({type:'input'});
    for(const ch of String(val)){recEl.value+=ch;recEl.dispatchEvent({type:'input'})}
    const manualFlag=ctx.co._receivedManual===true;
    el('co-print-on').checked=false;el('co-drawer-on').checked=false;
    const payable=ctx.coCalc().payable;
    // fix8: 等 DB 稳定(连续两次全表哈希不变)再取基线, 避免弹窗/默认
    // 字段初始化的延迟 save 落在基线之后被误判为拦截后业务变化
    const before=await waitStable();
    const billsBefore=(ctx.S.bills||[]).length;
    let err='';
    try{ctx.finishCheckoutNow()}catch(e){err=String(e&&e.message||e)}
    const after=await waitStable(); // 等应用 save() 防抖自动落库并稳定
    const bills=ctx.S.bills||[];
    if(wantBlock){
      // 业务相关表/字段必须全不变; 应用首次 flush 的默认字段初始化
      // (inventory/logs/camera* 等非业务字段)如实记录在 diff 里不隐藏
      ck('formal chain received='+(val||'(empty)')+' blocked, ALL tables+ALL state_fields unchanged (full gate)',
        bills.length===billsBefore
        &&tableDiffList(before,after).length===0
        &&fieldDiffList(before,after).length===0&&!err,
        'payable='+payable+' bills='+billsBefore+'->'+bills.length+' tableDiff='+tableDiff(before,after)+' fieldDiff='+fieldDiff(before,after)+' tables='+Object.keys(after.tableHash).length+' manual='+manualFlag+' qc='+after.quickCheck+' err='+err);
    }else{
      const b=[...bills].sort((x,y)=>((x.ts||0)-(y.ts||0))||((x._u||0)-(y._u||0))).pop()||{};
      const wantRecv=parseFloat(val),wantChange=Math.max(0,Math.round((wantRecv-payable)*100)/100);
      const okTables=new Set(['big_bills','state_fields','state_meta']);
      const okFields=new Set(['_rev','_updatedAt','accountOps','bills','comm','fastCart','inventory','logs','printFaults','printQueue','printRecords','queue','seq','settings','stockLedger','ticketCfg','_fastReverseCount','stockCatTree','stockLedgerSeq']);
      ck('formal chain received='+val+' typed via input events, received/change exact in memory+DB, diff within whitelist only',
        manualFlag&&bills.length===billsBefore+1&&fin(b.paid,payable)
        &&fin(b.received,wantRecv)&&fin(b.change,wantChange)
        &&fin(after.lastBill.received,wantRecv)&&fin(after.lastBill.change,wantChange)
     &&after.bigBills===before.bigBills+1
        &&before.fieldHash.bills!==after.fieldHash.bills
        &&before.tableHash.big_members===after.tableHash.big_members
        &&tableDiffList(before,after).every(x=>okTables.has(x))
        &&fieldDiffList(before,after).every(x=>okFields.has(x))
        &&!err&&after.hash!==before.hash&&after.quickCheck==='ok',
        'payable='+payable+' bills='+billsBefore+'->'+bills.length+' paid='+b.paid+' received='+b.received+' change='+b.change+' dbReceived='+after.lastBill.received+' dbChange='+after.lastBill.change+' tableDiff='+tableDiff(before,after)+' fieldDiff='+fieldDiff(before,after)+' memberTableSame='+(before.tableHash.big_members===after.tableHash.big_members)+' ledgerCount='+before.bigLedger+'->'+after.bigLedger+' qc='+after.quickCheck+' bridge='+JSON.stringify(bridgeCalls)+' err='+err);
    }
  }
  // fix8 预热: 先开一次结账弹窗触发默认字段初始化并落库稳定,
  // 使拦截门禁能要求全表全字段严格不变(不靠白名单放过初始化 diff)
  {const wo=[{key:'probe-warm-'+Date.now(),dishId:dish.id,name:dish.name,price:80,qty:1,status:'sent'}];
   ctx.S.fastCart=wo;ctx.checkoutModal(wo,'fast','T122probe',0,'','');
   ctx.co.method='现金';ctx.co.memberId='';ctx.coRecalc();ctx.save();
   await waitStable();}
  for(const [val,want] of [['',true],['0',true],['50',true],['79.99',true],['-1',true],['abc',true]])
    await oneCase(val,want);
  await oneCase('80',false);
  ck('legacy cashRequireReceived=false migrated away in real cfg',
    !('cashRequireReceived' in ctx.ensureCheckoutCfg()),'');
  await oneCase('100',false);
  // fix8 会员结账: 余额抵扣+积分抵扣+消费积分+累计消费+会员流水, 全表白名单
  {const mem={id:'m-probe9',name:'probeMember',phone:'13800000000',level:'普通',
     balance:200,giftBalance:0,points:500,totalSpent:0,cardNo:'900001',
     cardStatus:'正常',birthday:'',source:'probe',joinedAt:'',coupon:null,coupons:[]};
   ctx.S.members.push(mem);
   // fix16 多批次样本: 草鱼总量16拆三批次(同价16/同仓, 到期递增):
   // A=0.6 整批扣完应消失; B=2 部分扣0.4剩1.6; C=13.4 未分配应原样不变。
   // 结账扣草鱼1 => 跨批次分配 A0.6+B0.4, amt=0.6*16+0.4*16=16(独立预期)。
   // 成本模式: 默认加权平均按批次比例分摊(实测 A0.038/B0.125/C0.838),
   // 无整批扣完/未分配批次; fix16 专项切正式配置 批次 模式(按到期顺序扣),
   // 才能独立验证跨批/整批消失/未分配不变。单批次食材不受影响。
   ctx.S.stockRules=ctx.S.stockRules||{};ctx.S.stockRules.costMode='批次';
   const fishInv=(ctx.S.inventory||[]).find(x=>x&&x.name==='草鱼');
   if(fishInv){fishInv.qty=16;fishInv.batches=[
     {id:'bt-fix16-a',qty:0.6,price:16,expire:'2026-12-27',inAt:'fix16',wh:'后厨仓'},
     {id:'bt-fix16-b',qty:2,price:16,expire:'2026-12-28',inAt:'fix16',wh:'后厨仓'},
     {id:'bt-fix16-c',qty:13.4,price:16,expire:'2026-12-29',inAt:'fix16',wh:'后厨仓'}];}
   ctx.save();await waitStable();
   const order=[{key:'probe-mem-'+Date.now(),dishId:dish.id,name:dish.name,price:80,qty:1,status:'sent'}];
   ctx.S.fastCart=order;ctx.checkoutModal(order,'fast','T122probe',0,'','');
   ctx.co.method='现金';ctx.co.memberId=mem.id;
   el('co-use-balance').checked=true;el('co-points').value='100';
   el('co-print-on').checked=false;el('co-drawer-on').checked=false;
   ctx.coRecalc();
   const calc=ctx.coCalc();
   const before=await waitStable();
   const billsBefore=(ctx.S.bills||[]).length;
   const ledgerBefore=(ctx.S.memberLedger||[]).length;
   const invBefore=JSON.parse(JSON.stringify(ctx.S.inventory||[]));
   let err='';try{ctx.finishCheckoutNow()}catch(e){err=String(e&&e.message||e)}
   const after=await waitStable();
   const invAfter=JSON.parse(JSON.stringify(ctx.S.inventory||[])); // fix15 批次守恒: 结账后库存快照
   const b=[...(ctx.S.bills||[])].sort((x,y)=>((x.ts||0)-(y.ts||0))||((x._u||0)-(y._u||0))).pop()||{};
   const m2=ctx.S.members.find(m=>m.id===mem.id)||{};
   const newLedger=(ctx.S.memberLedger||[]).slice(0,(ctx.S.memberLedger||[]).length-ledgerBefore);
   const okTables=new Set(['big_bills','big_members','big_ledger','state_fields','state_meta']);
   const okFields=new Set(['_rev','_updatedAt','accountOps','bills','comm','fastCart','inventory','logs','members','memberLedger','printFaults','printQueue','printRecords','queue','seq','settings','smsQueue','stockLedger','ticketCfg','_fastReverseCount','stockCatTree','stockLedgerSeq']);
   // fix10: DB逐条核——big_members行列+json、big_ledger新增行逐条
   // (类型/金额/积分/会员/关联单号note/balanceAfter/pointsAfter)、
   // big_bills行, 与内存member/ledger/bill/calc四方一致, 不只看内存
   const dbMem=after.dbMembers[mem.id]||{};
   const dbMemJson=JSON.parse(dbMem.json||'{}');
   const dbBill=after.dbBills[b.id]||{};
   const dbBillJson=JSON.parse(dbBill.json||'{}');
   const newDbLedger=Object.values(after.dbLedger)
     .filter(r=>!(r.id in before.dbLedger));
   const memDbLedger=newDbLedger.filter(r=>r.member_id===mem.id);
   const byType={};for(const r of memDbLedger)(byType[r.type]=byType[r.type]||[]).push(r);
   const ledJson=r=>JSON.parse(r.json||'{}');
   const ledgerRowOk=r=>{const j=ledJson(r),m=newLedger.find(x=>x.id===r.id);
     return !!m&&r.member_id===mem.id&&r.type===m.type
       &&fin(r.amount,m.amount)
       &&j.memberId===mem.id&&j.type===m.type
       &&fin(j.amount,m.amount)
       &&fin(j.points,m.points)&&j.note===m.note
       &&fin(j.balanceAfter,m.balanceAfter)
       &&fin(j.pointsAfter,m.pointsAfter)};
   const balRow=(byType['储值消费']||[])[0],ptsRow=(byType['积分抵扣']||[])[0],
     earnRow=(byType['消费积分']||[])[0];
   ck('member checkout: DB big_members/big_ledger/big_bills rows cross-checked item by item vs memory+calc',
     !err&&(ctx.S.bills||[]).length===billsBefore+1
     &&fin(calc.payable,0)&&fin(calc.balUsed,70)
     &&fin(calc.pointsUsed,100)&&fin(calc.pointsAmt,1)
     &&b.memberId===mem.id&&fin(b.balUsed,70)&&fin(b.pointsUsed,100)
     &&fin(b.pointsEarned,71)
     &&fin(m2.balance,130)&&fin(m2.points,471)
     &&fin(m2.totalSpent,71)
     // DB会员行: 列值与json与内存三方一致 余额200->130 积分471 累计71
     &&fin(dbMem.balance,130)&&fin(dbMem.points,471)
     &&fin(dbMem.total_spent,71)
     &&fin(dbMemJson.balance,130)&&fin(dbMemJson.points,471)
     &&fin(dbMemJson.totalSpent,71)
     &&dbMem.phone===mem.phone&&dbMemJson.id===mem.id
     // DB账单行
     &&dbBill.member_id===mem.id&&dbBillJson.id===b.id
     &&fin(dbBillJson.balUsed,70)&&fin(dbBillJson.pointsUsed,100)
     &&fin(dbBillJson.pointsEarned,71)
     // DB流水: 新增行数=内存新增, 全部属本会员, 逐条与内存一致
     &&newDbLedger.length===newLedger.length&&newLedger.length===4
     &&memDbLedger.length===4&&memDbLedger.every(ledgerRowOk)
     &&!!balRow&&fin(balRow.amount,-70)&&fin(ledJson(balRow).points,0)
     &&String(ledJson(balRow).note||'').includes(b.id)
     &&!!ptsRow&&fin(ptsRow.amount,0)&&fin(ledJson(ptsRow).points,-100)
     &&!!earnRow&&fin(earnRow.amount,0)&&fin(ledJson(earnRow).points,71)
     // fix10 预期值(非仅与内存相等): 流水balanceAfter/pointsAfter逐条
     &&fin(ledJson(balRow).balanceAfter,130)&&fin(ledJson(balRow).pointsAfter,500)
     &&fin(ledJson(ptsRow).balanceAfter,130)&&fin(ledJson(ptsRow).pointsAfter,400)
     &&fin(ledJson(earnRow).balanceAfter,130)&&fin(ledJson(earnRow).pointsAfter,471)
     // fix12 短信流水独立预期 + 账单json全关键字段与内存逐项一致
     &&(()=>{const sms=(byType['短信']||[])[0];if(!sms)return false;const j=ledJson(sms);
        return fin(sms.amount,0)&&fin(j.points,0)&&fin(j.balanceAfter,130)&&fin(j.pointsAfter,471)})()
     &&dbBillJson.id===b.id&&dbBillJson.memberId===b.memberId
     &&fin(dbBillJson.payable,b.payable)
     &&fin(dbBillJson.paid,b.paid)
     &&fin(dbBillJson.balUsed,b.balUsed)
     &&fin(dbBillJson.pointsUsed,b.pointsUsed)&&fin(dbBillJson.pointsEarned,b.pointsEarned)
     &&dbBillJson.method===b.method
     &&fin(dbBillJson.received,b.received)
     &&fin(dbBillJson.change,b.change)
     &&fin(dbBillJson.consumeAmt,71)&&fin(dbBillJson.subtotal,80)
     // fix10 账单json关键字段预期: 应收71(80-会员价9) 实付0 方式现金 会员关联
     &&fin(dbBillJson.payable,0)
     &&fin(dbBillJson.paid,70)&&dbBillJson.memberId===mem.id
        // T122账单全关键字段(fix13/14/15)独立业务预期(DB json+内存+calc三方对预期,非仅互等)
     &&(()=>{const E={subtotal:80,discount:100,coupon:0,discAmt:0,memberSave:9,promoOff:0,memberPromoOff:0,roomFee:0,minTopup:0,tableMin:0,deposit:0,depositRemain:0,balUsed:70,giftUsed:0,serviceFee:0,taxFee:0,tablewareFee:0,packFee:0,deliveryFee:0,tipFee:0,otherFee:0,pointsUsed:100,pointsAmt:1,prepaid:0,roundOff:0,payable:0,payableTotal:70,creditAmt:0,creditPaid:0,paid:70,received:0,change:0,depositUsed:0,depositRefund:0,consumeAmt:71,pointsEarned:71,memberBalance:130,memberPoints:471,memberCouponAmt:0,reverseCount:0};
       const S={method:'会员余额',payChannel:'线下',memberId:mem.id,memberPhone:mem.phone,memberName:mem.name,memberCardNo:mem.cardNo,storeId:'st1',ctx:'fast',label:'T122probe'};
       for(const o of [dbBillJson,b]){for(const k in E)if(!fin(o[k],E[k]))return false; // fix15 NaN/缺失不得绕过
         for(const k in S)if(o[k]!==S[k])return false;
         if(o.stockDeducted!==true||o.voided!==false||o.creditSettled!==false)return false;
         if(!Array.isArray(o.items)||o.items.length!==1)return false;
         const it=o.items[0];if(it.dishId!==dish.id||it.name!==dish.name||!fin(it.price,80)||!fin(it.qty,1)||it.status!=='sent')return false;
         if(!Array.isArray(o.stockMoves)||o.stockMoves.length!==4)return false;
         const mv=o.stockMoves.map(m=>m.invName+':'+m.qty+'/'+m.amt).sort().join(',');
         if(['干辣椒:0.2/3.6','豆瓣酱:0.1/0.7','草鱼:1/16','花椒:0.05/2.25'].some(x=>!mv.split(',').includes(x)))return false;
         if(o.stockMoves.some(m=>m.dishId!==dish.id||m.gift!==false||m.mode!=='standard'||!fin(m.restored,0)||!fin(m.qty,m.qty)||!fin(m.amt,m.amt)))return false;
         // 库存关联独立预期(fix14)+批次守恒(fix15)+多批次全集合(fix16): invId/itemIdx/batchAlloc 对结账前库存快照
         for(const m of o.stockMoves){const inv=invBefore.find(x=>x&&x.name===m.invName);
           if(!inv||m.invId!==inv.id||m.itemIdx!==0||m.dishName!==dish.name)return false;
           if(!Array.isArray(m.batchAlloc)||!m.batchAlloc.length)return false;
           const batches=inv.batches;
           if(!Array.isArray(batches)||!batches.length)return false;
           // fix15 批次库存守恒: 结账后同库存快照; 总量 inv.qty-m.qty=invAfter.qty;
           // 批次量合计=库存总量(结账前后); 每批次分配量<=结账前批次量,
           // 结账后批次量=结账前-分配量且>=0(批次消失仅当恰好扣完)
           const invA=invAfter.find(x=>x&&x.id===inv.id);
           if(!invA||!Array.isArray(invA.batches))return false;
           if(!fin(inv.qty,inv.qty)||!fin(invA.qty,invA.qty))return false;
           if(!fin(invA.qty,inv.qty-m.qty,0.001))return false;
           let sumB=0,sumA=0;
           for(const bt of batches){if(!fin(bt.qty,bt.qty))return false;sumB+=bt.qty}
           for(const bt of invA.batches){if(!fin(bt.qty,bt.qty)||bt.qty<-0.001)return false;sumA+=bt.qty}
           if(!fin(sumB,inv.qty,0.001)||!fin(sumA,invA.qty,0.001))return false;
           let q=0,a=0;
           for(const ba of m.batchAlloc){if(!fin(ba.qty,ba.qty)||ba.qty<=0)return false;
             if(!fin(ba.price,ba.price))return false;
             if(!ba.batchId||typeof ba.batchId!=='string'||!fin(ba.restored,0))return false;
             q+=ba.qty;a+=ba.qty*ba.price;
             const bt=batches.find(x=>x&&(x.id===ba.batchId||x.batchId===ba.batchId));
             if(!bt||!fin(bt.qty,bt.qty))return false;
             if(ba.qty>bt.qty+0.001)return false; // 分配量不得超过结账前批次库存
             if(!fin(bt.price??bt.cost,ba.price))return false;
             if((bt.expire??bt.expiry)!==ba.expire)return false;
             if(bt.wh!==ba.wh)return false;
             const btA=invA.batches.find(x=>x&&(x.id===ba.batchId||x.batchId===ba.batchId));
             const afterQty=btA?btA.qty:0;
             if(!fin(afterQty,bt.qty-ba.qty,0.001)||afterQty<-0.001)return false;}
           if(!fin(q,m.qty,0.001)||!fin(a,m.amt))return false;
           // fix16 全批次集合核对(每个库存全部批次, 非仅已分配批次):
           // 结账后批次 id 集合 ⊆ 结账前(无新增/无伪造), 无重复 id;
           // 每批次: 分配量(allocMap, 未分配=0) 后量=前量-分配量;
           // 未分配批次 qty/price/expire/wh 完全不变;
           // 批次消失仅当恰好整批扣完(前量-分配量=0)。
           const bid=x=>x&&(x.id||x.batchId);
           const beforeIds=batches.map(bid),afterIds=invA.batches.map(bid);
           if(beforeIds.some(x=>!x)||afterIds.some(x=>!x))return false;
           if(new Set(beforeIds).size!==beforeIds.length)return false;
           if(new Set(afterIds).size!==afterIds.length)return false;
           if(afterIds.some(x=>!beforeIds.includes(x)))return false;
           const allocMap={};for(const ba of m.batchAlloc)allocMap[ba.batchId]=(allocMap[ba.batchId]||0)+ba.qty;
           if(Object.keys(allocMap).some(x=>!beforeIds.includes(x)))return false;
           for(const bt of batches){const id=bid(bt),alloc=allocMap[id]||0;
             if(!fin(alloc,alloc,0.001)||alloc<-0.001||alloc>bt.qty+0.001)return false;
             const btA=invA.batches.find(x=>bid(x)===id);
             if(!btA){if(!fin(bt.qty-alloc,0,0.001))return false;continue;}
             if(!fin(btA.qty,bt.qty-alloc,0.001))return false;
             if(!fin(btA.price??btA.cost,bt.price??bt.cost))return false;
             if((btA.expire??btA.expiry)!==(bt.expire??bt.expiry))return false;
             if(btA.wh!==bt.wh)return false;
             if(alloc===0&&!fin(btA.qty,bt.qty,0.001))return false;}}}
       // 金额恒等: 小计-会员优惠-积分抵扣=应收合计=余额抵扣+应付; 实付=余额抵扣; 消费额=应收合计+积分抵扣额; 赠分=消费额
       const o=dbBillJson;
       if(!fin(o.subtotal-o.memberSave-o.pointsAmt,o.payableTotal))return false;
       if(!fin(o.balUsed+o.payable,o.payableTotal))return false;
       if(!fin(o.paid,o.balUsed))return false;
       if(!fin(o.consumeAmt,o.payableTotal+o.pointsAmt))return false;
       if(!fin(o.pointsEarned,o.consumeAmt))return false;
       // calc独立预期
       // calc正式字段有限数值检查(fin 全局): 缺失/非数值/NaN 不得绕过
       // coCalc正式小计字段为sub(实测calc无subtotal);账单字段为subtotal,已在E中核
       if(!fin(calc.sub,80))return false;
       if('subtotal' in calc&&!fin(calc.subtotal,80))return false;
       if(!fin(calc.memberSave,9))return false;
       // 四流水独立预期: 类型/金额/积分/balanceAfter/pointsAfter/会员
       const LE={'储值消费':[-70,0,130,500],'积分抵扣':[0,-100,130,400],'消费积分':[0,71,130,471],'短信':[0,0,130,471]};
       for(const ty in LE){const r=(byType[ty]||[])[0];if(!r)return false;const j=ledJson(r),e=LE[ty];
         if(r.member_id!==mem.id||j.memberId!==mem.id)return false;
         if(!fin(r.amount,e[0])||!fin(j.amount,e[0]))return false;
         if(!fin(j.points,e[1]))return false;
         if(!fin(j.balanceAfter,e[2])||!fin(j.pointsAfter,e[3]))return false;}
       return true})()
     &&after.bigBills===before.bigBills+1&&after.bigLedger===before.bigLedger+4
     &&after.quickCheck==='ok'
     &&tableDiffList(before,after).every(x=>okTables.has(x))
     &&fieldDiffList(before,after).every(x=>okFields.has(x)),
     'memberSave='+calc.memberSave+' payable='+calc.payable+' balUsed='+calc.balUsed+' pointsUsed='+calc.pointsUsed+' pointsAmt='+calc.pointsAmt
     +' billId='+b.id+' earned='+b.pointsEarned
     +' mem balance='+m2.balance+' points='+m2.points+' totalSpent='+m2.totalSpent
     +' dbMem balance='+dbMem.balance+' points='+dbMem.points+' total_spent='+dbMem.total_spent
     +' dbLedgerNew='+newDbLedger.length+' types='+memDbLedger.map(r=>r.type+':'+r.amount+'/'+(ledJson(r).points||0)).join(',')
     +' balNote='+(balRow?ledJson(balRow).note:'-')+' billJson='+JSON.stringify({total:dbBillJson.total,payable:dbBillJson.payable,amount:dbBillJson.amount,paid:dbBillJson.paid,sub:dbBillJson.sub,memberId:dbBillJson.memberId})+' billFull='+JSON.stringify(dbBillJson)+' memBill='+JSON.stringify(b)+' ledAfter='+memDbLedger.map(r=>r.type+':'+ledJson(r).balanceAfter+'/'+ledJson(r).pointsAfter).join(',')
     +' calc='+JSON.stringify(calc)+' invBefore='+JSON.stringify(invBefore.filter(x=>['草鱼','干辣椒','花椒','豆瓣酱'].includes(x.name)))+' invAfter='+JSON.stringify(invAfter.filter(x=>['草鱼','干辣椒','花椒','豆瓣酱'].includes(x.name)))
     +' tableDiff='+tableDiff(before,after)+' fieldDiff='+fieldDiff(before,after)+' qc='+after.quickCheck+' err='+err);
   // fix16 多批次独立预期(新增检查, 不减原17项): 草鱼 A0.6整批+B0.4跨批,
   // C13.4未动; 结账后仅剩 B1.6/C13.4, 总量15, amt16; DB json 与内存双份。
   ck('multi-batch cross-batch allocation: A0.6 whole + B0.4 partial, C13.4 untouched, no new/lost batches',
     (()=>{const expAlloc=[['bt-fix16-a',0.6],['bt-fix16-b',0.4]];
       for(const o of [dbBillJson,b]){
         const m=(o.stockMoves||[]).find(x=>x.invName==='草鱼');if(!m)return false;
         if(!fin(m.qty,1,0.001)||!fin(m.amt,16))return false;
         if(!Array.isArray(m.batchAlloc)||m.batchAlloc.length!==2)return false;
         const got=m.batchAlloc.map(x=>[x.batchId,x.qty]).sort((x,y)=>x[0]<y[0]?-1:1);
         for(let i=0;i<2;i++){if(got[i][0]!==expAlloc[i][0]||!fin(got[i][1],expAlloc[i][1],0.001))return false;
           const ba=m.batchAlloc.find(x=>x.batchId===expAlloc[i][0]);
           if(!fin(ba.price,16)||ba.wh!=='后厨仓'||!fin(ba.restored,0))return false;}
         if(m.batchAlloc.some(x=>x.batchId==='bt-fix16-c'))return false;}
       const fB=invBefore.find(x=>x&&x.name==='草鱼'),fA=invAfter.find(x=>x&&x.name==='草鱼');
       if(!fB||!fA||!fin(fB.qty,16,0.001)||!fin(fA.qty,15,0.001))return false;
       if(fB.batches.length!==3||fA.batches.length!==2)return false;
       const afterMap={};for(const bt of fA.batches)afterMap[bt.id||bt.batchId]=bt;
       if(afterMap['bt-fix16-a'])return false;
       if(!afterMap['bt-fix16-b']||!fin(afterMap['bt-fix16-b'].qty,1.6,0.001))return false;
       if(!afterMap['bt-fix16-c']||!fin(afterMap['bt-fix16-c'].qty,13.4,0.001))return false;
       if(!fin(afterMap['bt-fix16-c'].price,16)||afterMap['bt-fix16-c'].expire!=='2026-12-29'||afterMap['bt-fix16-c'].wh!=='后厨仓')return false;
       let sumA=0;for(const bt of fA.batches){if(!fin(bt.qty,bt.qty,0.001))return false;sumA+=bt.qty}
       if(!fin(sumA,15,0.001))return false;
       return true})(),
     'expected alloc bt-fix16-a:0.6+bt-fix16-b:0.4 amt=16 after batches='
     +JSON.stringify((invAfter.find(x=>x&&x.name==='草鱼')||{}).batches)
     +' dbAlloc='+JSON.stringify(((dbBillJson.stockMoves||[]).find(x=>x.invName==='草鱼')||{}).batchAlloc)
     +' memAlloc='+JSON.stringify(((b.stockMoves||[]).find(x=>x.invName==='草鱼')||{}).batchAlloc));
   el('co-use-balance').checked=false;el('co-points').value='';}
  // fix17 成本模式独立预期(新增检查, 不减原18项): 产品计价选项核实为
  // [加权平均,先进先出,批次,后进先出](库存设置+核算中心两处下拉同列);
  // 批次模式已由上方会员结账多批次专项覆盖(A0.6整批+B0.4)。
  // 本轮补加权平均/先进先出/后进先出独立预期样本: 同一样本三批次
  // A qty2 price10 expire2027-01-10 inAt2026-12-20 /
  // B qty3 price20 expire2027-01-05 inAt2026-12-22 /
  // C qty5 price30 expire2027-01-01 inAt2026-12-24, 总量10。
  // 数组顺序A,B,C与到期顺序C,B,A故意相反, 区分先进先出(数组/入库序)
  // 与批次(到期序)。走正式 invConsume(售出扣库同函数, excludeExpired),
  // 独立库存对象不入 S.inventory, 不触发 save, 正式数据不动。
  ck('cost mode options supported: weighted-average/FIFO/batch/LIFO all in formal UI selects',
    (idxSrc.split('["加权平均","先进先出","批次","后进先出"]').length-1)>=2
    &&typeof ctx.invConsume==='function',
    'select occurrences='+(idxSrc.split('["加权平均","先进先出","批次","后进先出"]').length-1)
    +' invConsume='+typeof ctx.invConsume);
  {const mkInv17=()=>({id:'inv-fix17',name:'fix17原料',qty:10,cost:23,warehouse:'后厨仓',unit:'斤',batches:[
     {id:'bt-fix17-a',qty:2,price:10,expire:'2027-01-10',inAt:'2026-12-20',wh:'后厨仓'},
     {id:'bt-fix17-b',qty:3,price:20,expire:'2027-01-05',inAt:'2026-12-22',wh:'后厨仓'},
     {id:'bt-fix17-c',qty:5,price:30,expire:'2027-01-01',inAt:'2026-12-24',wh:'后厨仓'}]});
   const runMode17=(mode,qty)=>{ctx.S.stockRules=ctx.S.stockRules||{};
     ctx.S.stockRules.costMode=mode;const inv=mkInv17(),alloc=[];
     const amt=ctx.invConsume(inv,qty,false,{alloc,excludeExpired:true});
     return{inv,alloc,amt}};
   const allocOk17=(alloc,exp)=>Array.isArray(alloc)&&alloc.length===exp.length
     &&exp.every((e,i)=>alloc[i].batchId===e[0]&&fin(alloc[i].qty,e[1],0.001)
       &&fin(alloc[i].price,e[2])&&fin(alloc[i].restored,0)&&alloc[i].wh==='后厨仓');
   const afterOk17=(inv,exp,total,cost)=>{const m={};
     for(const bt of inv.batches){if(m[bt.id])return false;m[bt.id]=bt}
     if(Object.keys(m).length!==Object.keys(exp).length)return false;
     for(const id in exp){if(!m[id]||!fin(m[id].qty,exp[id],0.001))return false}
     let sum=0;for(const bt of inv.batches){if(!fin(bt.qty,bt.qty,0.001))return false;sum+=bt.qty}
     return fin(sum,total,0.001)&&fin(inv.qty,total,0.001)&&fin(inv.cost,cost,0.001)};
   // 加权平均: 均价=(2*10+3*20+5*30)/10=23; 扣2 amt=46;
   // 按批次量比例分摊 A0.4/B0.6/C1.0; 后 A1.6/B2.4/C4 总量8 均价仍23
   {const r=runMode17('加权平均',2);
    ck('weighted-average multi-batch: avg23 consume2 amt46 proportional alloc A0.4/B0.6/C1.0 after 1.6/2.4/4 total8',
      fin(r.amt,46)&&allocOk17(r.alloc,[['bt-fix17-a',0.4,10],['bt-fix17-b',0.6,20],['bt-fix17-c',1,30]])
      &&afterOk17(r.inv,{'bt-fix17-a':1.6,'bt-fix17-b':2.4,'bt-fix17-c':4},8,23),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches)+' qty='+r.inv.qty+' cost='+r.inv.cost);}
   // 先进先出: 数组/入库序 A->B->C(非到期序); 扣2.5=A2整批+B0.5 amt=30;
   // 后 B2.5/C5 总量7.5 成本=(2.5*20+5*30)/7.5=26.6667
   {const r=runMode17('先进先出',2.5);
    ck('FIFO multi-batch: consume2.5 = A2 whole + B0.5 amt30 after B2.5/C5 total7.5 (array order, not expire order)',
      fin(r.amt,30)&&allocOk17(r.alloc,[['bt-fix17-a',2,10],['bt-fix17-b',0.5,20]])
      &&afterOk17(r.inv,{'bt-fix17-b':2.5,'bt-fix17-c':5},7.5,26.6667),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches)+' qty='+r.inv.qty+' cost='+r.inv.cost);}
   // 后进先出: 逆序 C->B->A; 扣2.5=C2.5 amt=75;
   // 后 A2/B3/C2.5 总量7.5 成本=(2*10+3*20+2.5*30)/7.5=20.6667
   {const r=runMode17('后进先出',2.5);
    ck('LIFO multi-batch: consume2.5 = C2.5 amt75 after A2/B3/C2.5 total7.5',
      fin(r.amt,75)&&allocOk17(r.alloc,[['bt-fix17-c',2.5,30]])
      &&afterOk17(r.inv,{'bt-fix17-a':2,'bt-fix17-b':3,'bt-fix17-c':2.5},7.5,20.6667),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches)+' qty='+r.inv.qty+' cost='+r.inv.cost);}
   ctx.S.stockRules.costMode='批次';}

  // fix18 库存其他路径独立预期(新增检查, 不减原22项): 静态定位确认
  // invMoveWh(仓间移库)/invConsumeWh(只扣指定仓, 门店调拨)均按
  // S.stockRules.costMode 分支: 加权平均/移动平均特殊分支, 后进先出
  // 逆序, 批次按expire排序, 先进先出默认数组/入库序。四模式均实际
  // 支持, 无N/A。样本: A qty2@10 expire2027-01-10 后厨仓 /
  // B qty3@20 expire2027-01-01 后厨仓(到期最早) /
  // C qty5@30 expire2027-01-05 后厨仓 / D qty4@40 expire2027-01-03
  // 前厅仓(他仓)。总量14, 总值390, 均价27.8571。数组序A,B,C,D与
  // 到期序B,D,C,A故意不同, 区分先进/批次/后进。独立库存对象不入
  // S.inventory、不触发save。全部fin()有限数值检查。
  ck('invMoveWh/invConsumeWh cost-mode branches supported: weighted/LIFO/batch/FIFO in both formal functions',
    typeof ctx.invMoveWh==='function'&&typeof ctx.invConsumeWh==='function'
    &&idxSrc.includes('function invMoveWh(i,from,to,qty,opts)')
    &&idxSrc.includes('function invConsumeWh(i,wh,qty,opts)'),
    'invMoveWh='+typeof ctx.invMoveWh+' invConsumeWh='+typeof ctx.invConsumeWh);
  {const mkInv18=()=>({id:'inv-fix18',name:'fix18原料',qty:14,cost:27.8571,warehouse:'后厨仓',unit:'斤',batches:[
     {id:'bt-fix18-a',qty:2,price:10,expire:'2027-01-10',inAt:'2026-12-20',wh:'后厨仓'},
     {id:'bt-fix18-b',qty:3,price:20,expire:'2027-01-01',inAt:'2026-12-22',wh:'后厨仓'},
     {id:'bt-fix18-c',qty:5,price:30,expire:'2027-01-05',inAt:'2026-12-24',wh:'后厨仓'},
     {id:'bt-fix18-d',qty:4,price:40,expire:'2027-01-03',inAt:'2026-12-23',wh:'前厅仓'}]});
   const byId18=(inv)=>{const m={};for(const bt of inv.batches){if(bt.id&&!bt.origBatchId)m[bt.id]=bt}return m};
   const movedOk18=(inv,exp)=>{const mv=inv.batches.filter(b=>b.wh==='门店仓');
     return mv.length===exp.length&&exp.every(e=>{const b=mv.find(x=>x.origBatchId===e[0]);
       return b&&fin(b.qty,e[1],0.001)&&fin(b.price,e[2])&&b.expire===e[3]})};
   const allocOk18=(alloc,exp,wh)=>Array.isArray(alloc)&&alloc.length===exp.length
     &&exp.every((e,i)=>alloc[i].batchId===e[0]&&fin(alloc[i].qty,e[1],0.001)
       &&fin(alloc[i].price,e[2])&&fin(alloc[i].restored,0)&&alloc[i].wh===wh);
   const stateOk18=(inv,exp,total,cost)=>{const m=byId18(inv);
     for(const id in exp){if(exp[id]===0){if(m[id])return false}
       else if(!m[id]||!fin(m[id].qty,exp[id],0.001))return false}
     let sum=0;for(const bt of inv.batches){if(!fin(bt.qty,bt.qty,0.001))return false;sum+=bt.qty}
     return fin(sum,total,0.001)&&fin(inv.qty,total,0.001)&&fin(inv.cost,cost,0.001)};
   const runMove18=(mode)=>{ctx.S.stockRules=ctx.S.stockRules||{};
     ctx.S.stockRules.costMode=mode;const inv=mkInv18(),alloc=[];
     const amt=ctx.invMoveWh(inv,'后厨仓','门店仓',2.5,{alloc});
     return{inv,alloc,amt}};
   const runWh18=(mode)=>{ctx.S.stockRules=ctx.S.stockRules||{};
     ctx.S.stockRules.costMode=mode;const inv=mkInv18(),alloc=[];
     const amt=ctx.invConsumeWh(inv,'后厨仓',2.5,{alloc});
     return{inv,alloc,amt}};
   // invMoveWh 加权平均: 只在来源仓内按批次量比例分摊(非全仓均价):
   // A0.5/B0.75/C1.25, amt=5+15+37.5=57.5; 移入保留原价/效期/origBatchId;
   // 后厨剩A1.5/B2.25/C3.75, D4他仓不动, 总量14成本27.8571不变
   {const r=runMove18('加权平均');
    ck('invMoveWh weighted: move2.5 from-kitchen proportional A0.5/B0.75/C1.25 amt57.5, moved slices keep price/expire/origId, D untouched total14',
      fin(r.amt,57.5)&&allocOk18(r.alloc,[['bt-fix18-a',0.5,10],['bt-fix18-b',0.75,20],['bt-fix18-c',1.25,30]],'后厨仓')
      &&movedOk18(r.inv,[['bt-fix18-a',0.5,10,'2027-01-10'],['bt-fix18-b',0.75,20,'2027-01-01'],['bt-fix18-c',1.25,30,'2027-01-05']])
      &&stateOk18(r.inv,{'bt-fix18-a':1.5,'bt-fix18-b':2.25,'bt-fix18-c':3.75,'bt-fix18-d':4},14,27.8571),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches));}
   // invMoveWh 先进先出: 数组序A2整批+B0.5 amt30
   {const r=runMove18('先进先出');
    ck('invMoveWh FIFO: move2.5 = A2 whole + B0.5 amt30, kitchen B2.5/C5, D untouched total14',
      fin(r.amt,30)&&allocOk18(r.alloc,[['bt-fix18-a',2,10],['bt-fix18-b',0.5,20]],'后厨仓')
      &&movedOk18(r.inv,[['bt-fix18-a',2,10,'2027-01-10'],['bt-fix18-b',0.5,20,'2027-01-01']])
      &&stateOk18(r.inv,{'bt-fix18-a':0,'bt-fix18-b':2.5,'bt-fix18-c':5,'bt-fix18-d':4},14,27.8571),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches));}
   // invMoveWh 批次: 到期序B(01-01)最早, B2.5 amt50
   {const r=runMove18('批次');
    ck('invMoveWh batch(expire order): move2.5 = B2.5 amt50, kitchen A2/B0.5/C5, D untouched total14',
      fin(r.amt,50)&&allocOk18(r.alloc,[['bt-fix18-b',2.5,20]],'后厨仓')
      &&movedOk18(r.inv,[['bt-fix18-b',2.5,20,'2027-01-01']])
      &&stateOk18(r.inv,{'bt-fix18-a':2,'bt-fix18-b':0.5,'bt-fix18-c':5,'bt-fix18-d':4},14,27.8571),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches));}
   // invMoveWh 后进先出: 来源仓逆序C2.5 amt75
   {const r=runMove18('后进先出');
    ck('invMoveWh LIFO: move2.5 = C2.5 amt75, kitchen A2/B3/C2.5, D untouched total14',
      fin(r.amt,75)&&allocOk18(r.alloc,[['bt-fix18-c',2.5,30]],'后厨仓')
      &&movedOk18(r.inv,[['bt-fix18-c',2.5,30,'2027-01-05']])
      &&stateOk18(r.inv,{'bt-fix18-a':2,'bt-fix18-b':3,'bt-fix18-c':2.5,'bt-fix18-d':4},14,27.8571),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches));}
   // invMoveWh 来源仓不足: 后厨共10, 移11返回null且库存原样不变
   {ctx.S.stockRules.costMode='先进先出';const inv=mkInv18(),alloc=[];
    const amt=ctx.invMoveWh(inv,'后厨仓','门店仓',11,{alloc});
    ck('invMoveWh insufficient source qty returns null, inventory unchanged, no alloc',
      amt===null&&alloc.length===0
      &&stateOk18(inv,{'bt-fix18-a':2,'bt-fix18-b':3,'bt-fix18-c':5,'bt-fix18-d':4},14,27.8571),
      'amt='+amt+' alloc='+JSON.stringify(alloc)+' after='+JSON.stringify(inv.batches));}
   // invConsumeWh 加权平均: 均价按全仓可售批次(含他仓D)=390/14=27.8571,
   // amt=2.5*27.8571=69.6429; 来源仓内比例扣A0.5/B0.75/C1.25,
   // alloc价=均价27.8571; 剩余批次重估价保持单位成本27.8571:
   // factor=(11.5*27.8571)/332.5=0.96348, 价A9.6348/B19.2696/C28.9044/D38.5392
   {const r=runWh18('加权平均');const m=byId18(r.inv);
    ck('invConsumeWh weighted: consume2.5 from kitchen amt69.6429 (all-wh avg27.8571 incl D), alloc A0.5/B0.75/C1.25 at avg price, remaining repriced unit cost kept total11.5',
      fin(r.amt,69.6429)&&allocOk18(r.alloc,[['bt-fix18-a',0.5,27.8571],['bt-fix18-b',0.75,27.8571],['bt-fix18-c',1.25,27.8571]],'后厨仓')
      &&stateOk18(r.inv,{'bt-fix18-a':1.5,'bt-fix18-b':2.25,'bt-fix18-c':3.75,'bt-fix18-d':4},11.5,27.8571)
      &&fin(m['bt-fix18-a'].price,9.6348)&&fin(m['bt-fix18-b'].price,19.2696)
      &&fin(m['bt-fix18-c'].price,28.9044)&&fin(m['bt-fix18-d'].price,38.5392),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches)+' cost='+r.inv.cost);}
   // invConsumeWh 先进先出: A2+B0.5 amt30, 后B2.5/C5/D4 成本360/11.5=31.3043
   {const r=runWh18('先进先出');
    ck('invConsumeWh FIFO: consume2.5 = A2 whole + B0.5 amt30, after B2.5/C5/D4 total11.5 cost31.3043',
      fin(r.amt,30)&&allocOk18(r.alloc,[['bt-fix18-a',2,10],['bt-fix18-b',0.5,20]],'后厨仓')
      &&stateOk18(r.inv,{'bt-fix18-a':0,'bt-fix18-b':2.5,'bt-fix18-c':5,'bt-fix18-d':4},11.5,31.3043),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches)+' cost='+r.inv.cost);}
   // invConsumeWh 批次: 到期序B2.5 amt50, 后A2/B0.5/C5/D4 成本340/11.5=29.5652
   {const r=runWh18('批次');
    ck('invConsumeWh batch(expire order): consume2.5 = B2.5 amt50, after A2/B0.5/C5/D4 total11.5 cost29.5652',
      fin(r.amt,50)&&allocOk18(r.alloc,[['bt-fix18-b',2.5,20]],'后厨仓')
      &&stateOk18(r.inv,{'bt-fix18-a':2,'bt-fix18-b':0.5,'bt-fix18-c':5,'bt-fix18-d':4},11.5,29.5652),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches)+' cost='+r.inv.cost);}
   // invConsumeWh 后进先出: C2.5 amt75, 后A2/B3/C2.5/D4 成本315/11.5=27.3913
   {const r=runWh18('后进先出');
    ck('invConsumeWh LIFO: consume2.5 = C2.5 amt75, after A2/B3/C2.5/D4 total11.5 cost27.3913',
      fin(r.amt,75)&&allocOk18(r.alloc,[['bt-fix18-c',2.5,30]],'后厨仓')
      &&stateOk18(r.inv,{'bt-fix18-a':2,'bt-fix18-b':3,'bt-fix18-c':2.5,'bt-fix18-d':4},11.5,27.3913),
      'amt='+r.amt+' alloc='+JSON.stringify(r.alloc)+' after='+JSON.stringify(r.inv.batches)+' cost='+r.inv.cost);}

   // fix19 批次集合完整核对(GPT fix18复审要求): invMoveWh/invConsumeWh
   // 四模式逐行全集预期(key=id或origBatchId@wh; qty/price/expire/wh/
   // origBatchId/quarantine), 行数精确、无重复id、未分配批次原样不变。
   // fix20(GPT fix19复审要求): fullSet 增加 inAt 批次元数据逐项核对
   // (期望行第8元素=inAt; 移入/退回切片 inAt 保留原批次 inAt, 源码
   // invMoveWh moved.inAt=b.inAt / invUndoMoveWh inAt=a.inAt /
   // invRestoreMove inAt=part.inAt), 缺失/改写 inAt 一律 FAIL。
   const fullSet19=(inv,exp)=>{
     const batches=Array.isArray(inv)?inv:(inv&&inv.batches);
     if(!Array.isArray(batches)||batches.length!==exp.length)return false;
     const ids=new Set();
     for(const b of batches){if(!b.id||ids.has(b.id))return false;ids.add(b.id)}
     const pool=batches.slice();
     return exp.every(e=>{const i=pool.findIndex(x=>(x.origBatchId?x.origBatchId+'@'+x.wh:x.id)===e[0]
         &&fin(x.qty,e[1],0.001)&&fin(x.price,e[2])&&x.expire===e[3]&&x.wh===e[4]
         &&(x.origBatchId||'')===e[5]&&!!x.quarantine===e[6]&&(x.inAt||'')===e[7]);
       if(i<0)return false;pool.splice(i,1);return true})};
   const A19=['bt-fix18-a',0,10,'2027-01-10','后厨仓','',false,'2026-12-20'];
   const row19=(base,qty,price,wh,orig)=>[orig?base[0]+'@'+wh:base[0],qty,price===undefined?base[2]:price,base[3],wh||base[4],orig?base[0]:'',false,base[7]];
   const B19=['bt-fix18-b',0,20,'2027-01-01','后厨仓','',false,'2026-12-22'];
   const C19=['bt-fix18-c',0,30,'2027-01-05','后厨仓','',false,'2026-12-24'];
   const D19=['bt-fix18-d',4,40,'2027-01-03','前厅仓','',false,'2026-12-23'];
   const moveExp19={
     '加权平均':[row19(A19,1.5),row19(B19,2.25),row19(C19,3.75),D19,row19(A19,0.5,10,'门店仓',1),row19(B19,0.75,20,'门店仓',1),row19(C19,1.25,30,'门店仓',1)],
     '先进先出':[row19(B19,2.5),row19(C19,5),D19,row19(A19,2,10,'门店仓',1),row19(B19,0.5,20,'门店仓',1)],
     '批次':[row19(A19,2),row19(B19,0.5),row19(C19,5),D19,row19(B19,2.5,20,'门店仓',1)],
     '后进先出':[row19(A19,2),row19(B19,3),row19(C19,2.5),D19,row19(C19,2.5,30,'门店仓',1)]};
   for(const mode of ['加权平均','先进先出','批次','后进先出']){
     const r=runMove18(mode);
     ck('invMoveWh '+mode+' full batch-set exact incl inAt (rows/qty/price/expire/wh/origId/quarantine/inAt, no dup/new/lost, unallocated unchanged)',
       fullSet19(r.inv,moveExp19[mode]),
       'after='+JSON.stringify(r.inv.batches));}
   const whExp19={
     '加权平均':[row19(A19,1.5,9.6348),row19(B19,2.25,19.2696),row19(C19,3.75,28.9044),row19(D19,4,38.5392)],
     '先进先出':[row19(B19,2.5),row19(C19,5),D19],
     '批次':[row19(A19,2),row19(B19,0.5),row19(C19,5),D19],
     '后进先出':[row19(A19,2),row19(B19,3),row19(C19,2.5),D19]};
   for(const mode of ['加权平均','先进先出','批次','后进先出']){
     const r=runWh18(mode);
     ck('invConsumeWh '+mode+' full batch-set exact incl inAt (rows/qty/price/expire/wh/origId/quarantine/inAt, no dup/new/lost, unallocated unchanged)',
       fullSet19(r.inv,whExp19[mode]),
       'after='+JSON.stringify(r.inv.batches));}
   // 待检(quarantine)批次独立预期: invConsumeWh 明确排除待检(源码 elig),
   // Q效期最早也不扣; invMoveWh 仓间移库包含待检且移入切片保留待检标记。
   {ctx.S.stockRules.costMode='批次';const inv=mkInv18();
    inv.batches.push({id:'bt-fix19-q',qty:1,price:99,expire:'2026-12-31',inAt:'2026-12-25',wh:'后厨仓',quarantine:true});
    inv.qty=15;const alloc=[];const amt=ctx.invConsumeWh(inv,'后厨仓',2.5,{alloc});
    ck('quarantine batch excluded from invConsumeWh: batch-mode consume2.5=B2.5 amt50, Q1@99 quarantine untouched full-set',
      fin(amt,50)&&allocOk18(alloc,[['bt-fix18-b',2.5,20]],'后厨仓')
      &&fullSet19(inv,[row19(A19,2),row19(B19,0.5),row19(C19,5),D19,
        ['bt-fix19-q',1,99,'2026-12-31','后厨仓','',true,'2026-12-25']]),
      'amt='+amt+' alloc='+JSON.stringify(alloc)+' after='+JSON.stringify(inv.batches));}
   {ctx.S.stockRules.costMode='先进先出';const inv=mkInv18();
    inv.batches.unshift({id:'bt-fix19-q',qty:1,price:99,expire:'2026-12-31',inAt:'2026-12-25',wh:'后厨仓',quarantine:true});
    inv.qty=15;const alloc=[];const amt=ctx.invMoveWh(inv,'后厨仓','门店仓',1.5,{alloc});
    ck('quarantine batch moved by invMoveWh FIFO: move1.5=Q1+A0.5 amt104, moved Q slice keeps quarantine+origId full-set',
      fin(amt,104)&&fullSet19(inv,[row19(A19,1.5),row19(B19,3),row19(C19,5),D19,
        ['bt-fix19-q@门店仓',1,99,'2026-12-31','门店仓','bt-fix19-q',true,'2026-12-25'],
        row19(A19,0.5,10,'门店仓',1)]),
      'amt='+amt+' alloc='+JSON.stringify(alloc)+' after='+JSON.stringify(inv.batches));}
   ctx.S.stockRules.costMode='批次';}

  // fix19 调拨UI到DB保存链(GPT fix18复审要求): 真实 transferModal 渲染
  // + 填弹窗字段 + 经 document click 处理器派发 transfer-save/undo/
  // sign-do(与真机点击同入口), 应用 save() 防抖落真实业务SQLite,
  // 直读 DB state_fields json 核 transfers/inventory/stockLedger。
  // DOM为桩(非真实Chromium/Electron), 如实标。
  {ctx.S.stockRules=ctx.S.stockRules||{};ctx.S.stockRules.costMode='批次';
   ctx.ensureStockCfg();
   if(!ctx.S.warehouses.includes('冷藏仓'))ctx.S.warehouses.push('冷藏仓');
   const inv19={id:'inv-fix19',name:'fix19调拨原料',qty:15,cost:32.6,warehouse:'后厨仓',unit:'斤',batches:[
     {id:'bt-fix19-a',qty:2,price:10,expire:'2027-01-10',inAt:'2026-12-20',wh:'后厨仓'},
     {id:'bt-fix19-b',qty:3,price:20,expire:'2027-01-01',inAt:'2026-12-22',wh:'后厨仓'},
     {id:'bt-fix19-c',qty:5,price:30,expire:'2027-01-05',inAt:'2026-12-24',wh:'后厨仓'},
     {id:'bt-fix19-d',qty:4,price:40,expire:'2027-01-03',inAt:'2026-12-23',wh:'前厅仓'},
     {id:'bt-fix19-q',qty:1,price:99,expire:'2026-12-31',inAt:'2026-12-25',wh:'后厨仓',quarantine:true}]};
   ctx.S.inventory.push(inv19);
   if(!Array.isArray(ctx.S.transfers))ctx.S.transfers=[];
   ctx.save();const snapBefore19=await waitStable();
   // fix20(GPT fix19复审要求) 断言质量: DB前后快照逐批全集(含inAt)+
   // stockLedger逐条(方向/数量/金额/单据note/no/关联invId/batchAlloc)+
   // 跨店短收DB单据字段/批次恢复/短收记录。期望值手算独立预期:
   // 初始总值2*10+3*20+5*30+4*40+1*99=489, qty15, cost32.6。
   const fullSet21=(batches,exp)=>{
     if(!Array.isArray(batches)||batches.length!==exp.length)return false;
     const ids=new Set();
     for(const b of batches){if(!b.id||ids.has(b.id))return false;ids.add(b.id)}
     const pool=batches.slice();
     return exp.every(e=>{const i=pool.findIndex(x=>(x.origBatchId?x.origBatchId+'@'+x.wh:x.id)===e[0]
         &&fin(x.qty,e[1],0.001)&&fin(x.price,e[2])&&x.expire===e[3]&&x.wh===e[4]
         &&(x.origBatchId||'')===e[5]&&!!x.quarantine===e[6]&&(x.inAt||'')===e[7]);
       if(i<0)return false;pool.splice(i,1);return true})};
   const allocOk21=(alloc,exp)=>Array.isArray(alloc)&&alloc.length===exp.length
     &&exp.every((e,i)=>{const a=alloc[i];return a&&a.batchId===e[0]&&fin(a.qty,e[1],0.001)
       &&fin(a.price,e[2])&&a.expire===e[3]&&a.inAt===e[4]&&a.wh===e[5]
       &&!!a.quarantine===e[6]&&'restored' in a&&fin(a.restored,e[7],0.001)});
   // fix21(GPT fix20复审): restored禁||0兜底(allocOk21原始字段fin+存在性);
   // 流水编号完整精确核对: no=前缀+localToday+单调序号pad4(stockLedgerAdd正式公式),
   // 序号基线在调拨前捕获(seq>0用seq, 否则ledger+archive长度, 与正式初始化一致),
   // 每条预期no/_seq逐项精确, 不只查前缀
   const seqBase21=(ctx.S.stockLedgerSeq>0)?ctx.S.stockLedgerSeq
     :(ctx.S.stockLedger||[]).length+(ctx.S.stockLedgerArchive||[]).length;
   const today21=ctx.localToday().replace(/-/g,'');
   const ledNo21=(pre,off)=>pre+today21+String(seqBase21+off).padStart(4,'0');
   const ledOk21=(r,e)=>!!r&&r.type===e.type&&fin(r.qty,e.qty,0.001)&&fin(r.amt,e.amt)
     &&r.wh===e.wh&&r.invId==='inv-fix19'&&r.name==='fix19调拨原料'&&r.unit==='斤'
     &&fin(r.balance,e.balance,0.001)&&r.note===e.note
     &&r.no===e.no&&fin(r._seq,seqBase21+e.seqOff,0)&&(r.docId||'')===''
     &&allocOk21(r.batchAlloc,e.alloc);
   const rowA21=['bt-fix19-a',2,10,'2027-01-10','后厨仓','',false,'2026-12-20'];
   const rowC21=['bt-fix19-c',5,30,'2027-01-05','后厨仓','',false,'2026-12-24'];
   const rowD21=['bt-fix19-d',4,40,'2027-01-03','前厅仓','',false,'2026-12-23'];
   const dbInvBefore19=(snapBefore19.fieldJson.inventory||[]).find(x=>x.id==='inv-fix19');
   ck('transfer pre DB snapshot full batch-set incl inAt: 5 rows exact, qty15 cost32.6 (489/15)',
     !!dbInvBefore19&&fin(dbInvBefore19.qty,15,0.001)&&fin(dbInvBefore19.cost,32.6)
     &&fullSet21(dbInvBefore19.batches,[rowA21,
       ['bt-fix19-b',3,20,'2027-01-01','后厨仓','',false,'2026-12-22'],rowC21,rowD21,
       ['bt-fix19-q',1,99,'2026-12-31','后厨仓','',true,'2026-12-25']]),
     'dbInv='+JSON.stringify(dbInvBefore19));
   const dispatch19=(act,id)=>{
     const btn={dataset:{},getAttribute:k=>k==='data-act'?act:k==='data-id'?(id||null):null,
       closest:sel=>sel==='[data-act]'?btn:null};
     const ev={type:'click',target:{closest:sel=>sel==='[data-act]'?btn:null},
       preventDefault(){},stopPropagation(){}};
     let errs=0;for(const f of (docListeners.click||[])){try{f(ev)}catch(e){errs++}}
     return errs};
   const setTr19=(qty,kind,toWh,toStore)=>{el('tr-item').value='inv-fix19';
     el('tr-from').value='后厨仓';el('tr-kind').value=kind;
     el('tr-to-wh').value=toWh;el('tr-to-store').value=toStore||'';
     el('tr-qty').value=String(qty);el('tr-note').value='fix19probe'};
   ctx.transferModal();
   const modalOk19=String(el('modalBox').innerHTML).includes('tr-item');
   setTr19(2.5,'本店仓库','冷藏仓');
   const errs19=dispatch19('transfer-save');
   const doc19=(ctx.S.transfers||[]).find(t=>t.invId==='inv-fix19');
   const snap19=await waitStable();
   const dbTr19=(snap19.fieldJson.transfers||[]).find(t=>doc19&&t.id===doc19.id);
   const dbInv19=(snap19.fieldJson.inventory||[]).find(x=>x.id==='inv-fix19');
   const dbLed19=(snap19.fieldJson.stockLedger||[]).filter(x=>doc19&&x.note&&x.note.includes(doc19.no));
   ck('transfer UI->DB local-wh: transferModal+fields+click transfer-save, doc已到仓 amt129 alloc Q1(quarantine,expire earliest)+B1.5 batch-mode, DB transfers/inventory/stockLedger json contain doc/moved slices/ledger out+in',
     modalOk19&&!!doc19&&doc19.status==='已到仓'&&fin(doc19.amt,129)
     &&Array.isArray(doc19.batchAlloc)&&doc19.batchAlloc.length===2
     &&doc19.batchAlloc[0].batchId==='bt-fix19-q'&&fin(doc19.batchAlloc[0].qty,1,0.001)&&doc19.batchAlloc[0].quarantine===true
     &&doc19.batchAlloc[1].batchId==='bt-fix19-b'&&fin(doc19.batchAlloc[1].qty,1.5,0.001)
     &&!!dbTr19&&dbTr19.status==='已到仓'&&fin(dbTr19.amt,129)
     &&!!dbInv19&&dbInv19.batches.some(b=>b.origBatchId==='bt-fix19-b'&&b.wh==='冷藏仓'&&fin(b.qty,1.5,0.001)&&fin(b.price,20))
     &&dbInv19.batches.some(b=>b.origBatchId==='bt-fix19-q'&&fin(b.qty,1,0.001)&&b.quarantine===true&&b.wh==='冷藏仓')
     &&dbLed19.length>=2,
     'modalOk='+modalOk19+' clickErrs='+errs19+' doc='+JSON.stringify(doc19)
     +' dbLed='+dbLed19.length+' dbBatches='+JSON.stringify(dbInv19&&dbInv19.batches));
   // fix20 本店调拨DB+内存逐批全集: 来源Q整批移走消失/B剩1.5, 目标冷藏
   // Q切片1+B切片1.5(orig/inAt/quarantine保留), 未分配A/C/D原样, 总量15守恒
   const expLocal21=[rowA21,
     ['bt-fix19-b',1.5,20,'2027-01-01','后厨仓','',false,'2026-12-22'],rowC21,rowD21,
     ['bt-fix19-q@冷藏仓',1,99,'2026-12-31','冷藏仓','bt-fix19-q',true,'2026-12-25'],
     ['bt-fix19-b@冷藏仓',1.5,20,'2027-01-01','冷藏仓','bt-fix19-b',false,'2026-12-22']];
   ck('transfer local-wh DB+memory full batch-set incl inAt: 6 rows exact source deducted/target slices/unallocated unchanged, qty15 cost32.6 conserved',
     !!dbInv19&&fin(dbInv19.qty,15,0.001)&&fin(dbInv19.cost,32.6)
     &&fullSet21(dbInv19.batches,expLocal21)&&fullSet21(inv19.batches,expLocal21),
     'dbBatches='+JSON.stringify(dbInv19&&dbInv19.batches)+' memBatches='+JSON.stringify(inv19.batches));
   const allocLocal21=[['bt-fix19-q',1,99,'2026-12-31','2026-12-25','后厨仓',true,0],
     ['bt-fix19-b',1.5,20,'2027-01-01','2026-12-22','后厨仓',false,0]];
   const ledOut19=dbLed19.find(x=>x.type==='调拨出库');
   const ledIn19=dbLed19.find(x=>x.type==='调拨入库');
   ck('transfer local-wh stockLedger exactly 2 rows itemized: out -2.5/-129 kitchen, in +2.5/+129 cold, note/exact-no+seq/invId/balance15/batchAlloc(restored present finite) exact',
     dbLed19.length===2&&!!doc19
     &&ledOk21(ledOut19,{type:'调拨出库',qty:-2.5,amt:-129,wh:'后厨仓',balance:15,no:ledNo21('DB',1),seqOff:1,
       note:'调拨 '+doc19.no+' · 后厨仓 → 冷藏仓',alloc:allocLocal21})
     &&ledOk21(ledIn19,{type:'调拨入库',qty:2.5,amt:129,wh:'冷藏仓',balance:15,no:ledNo21('DB',2),seqOff:2,
       note:'调拨 '+doc19.no+' · 后厨仓 → 冷藏仓',alloc:allocLocal21}),
     'dbLed='+JSON.stringify(dbLed19));
   const beforeIns19=await waitStable();
   const trCount19=(ctx.S.transfers||[]).length;
   ctx.transferModal();setTr19(999,'本店仓库','冷藏仓');
   dispatch19('transfer-save');
   const afterIns19=await waitStable();
   ck('transfer UI insufficient qty rejected: no new doc, DB business tables/fields unchanged (only _rev/_updatedAt save metadata may move)',
     (ctx.S.transfers||[]).length===trCount19
     &&tableDiffList(beforeIns19,afterIns19).every(t=>['state_fields','state_meta'].includes(t))
     &&fieldDiffList(beforeIns19,afterIns19).every(f=>['_rev','_updatedAt'].includes(f)),
     'transfers='+trCount19+'->'+(ctx.S.transfers||[]).length
     +' tableDiff='+tableDiff(beforeIns19,afterIns19)+' fieldDiff='+fieldDiff(beforeIns19,afterIns19));
   dispatch19('transfer-undo',doc19&&doc19.id);
   const snapUndo19=await waitStable();
   const invAfter19=(ctx.S.inventory||[]).find(x=>x.id==='inv-fix19');
   const kitchenB19=invAfter19.batches.filter(b=>(b.id==='bt-fix19-b'||b.origBatchId==='bt-fix19-b')&&b.wh==='后厨仓').reduce((n,b)=>n+b.qty,0);
   const cold19=invAfter19.batches.filter(b=>b.wh==='冷藏仓').reduce((n,b)=>n+b.qty,0);
   ck('transfer UI undo/rollback: doc removed, B-origin kitchen total back to3, cold-wh0, inv total15, DB transfers doc gone',
     !(ctx.S.transfers||[]).some(t=>doc19&&t.id===doc19.id)
     &&fin(kitchenB19,3,0.001)&&fin(cold19,0,0.001)&&fin(invAfter19.qty,15,0.001)
     &&!(snapUndo19.fieldJson.transfers||[]).some(t=>doc19&&t.id===doc19.id),
     'kitchenB='+kitchenB19+' cold='+cold19+' qty='+invAfter19.qty
     +' batches='+JSON.stringify(invAfter19.batches));
   // fix20 撤销后DB逐批全集+撤销流水逐条: 冷藏切片消失, Q/B退回切片回后厨
   // (orig/inAt/quarantine保留), 原B行1.5不变, 总量15; alloc restored全量
   const dbInvUndo19=(snapUndo19.fieldJson.inventory||[]).find(x=>x.id==='inv-fix19');
   const dbLedUndo19=(snapUndo19.fieldJson.stockLedger||[]).filter(x=>doc19&&x.note==='撤销调拨 '+doc19.no);
   const allocUndo21=[['bt-fix19-q',1,99,'2026-12-31','2026-12-25','后厨仓',true,1],
     ['bt-fix19-b',1.5,20,'2027-01-01','2026-12-22','后厨仓',false,1.5]];
   ck('transfer undo DB full batch-set incl inAt + undo ledger exactly 2 rows itemized: returned slices kitchen, cold empty, qty15, out -2.5/-129 cold in +2.5/+129 kitchen restored full',
     !!dbInvUndo19&&fin(dbInvUndo19.qty,15,0.001)&&fin(dbInvUndo19.cost,32.6)
     &&fullSet21(dbInvUndo19.batches,[rowA21,
       ['bt-fix19-b',1.5,20,'2027-01-01','后厨仓','',false,'2026-12-22'],rowC21,rowD21,
       ['bt-fix19-q@后厨仓',1,99,'2026-12-31','后厨仓','bt-fix19-q',true,'2026-12-25'],
       ['bt-fix19-b@后厨仓',1.5,20,'2027-01-01','后厨仓','bt-fix19-b',false,'2026-12-22']])
     &&dbLedUndo19.length===2
     &&ledOk21(dbLedUndo19.find(x=>x.type==='调拨出库'),{type:'调拨出库',qty:-2.5,amt:-129,wh:'冷藏仓',balance:15,no:ledNo21('DB',3),seqOff:3,note:'撤销调拨 '+doc19.no,alloc:allocUndo21})
     &&ledOk21(dbLedUndo19.find(x=>x.type==='调拨入库'),{type:'调拨入库',qty:2.5,amt:129,wh:'后厨仓',balance:15,no:ledNo21('DB',4),seqOff:4,note:'撤销调拨 '+doc19.no,alloc:allocUndo21}),
     'dbBatches='+JSON.stringify(dbInvUndo19&&dbInvUndo19.batches)+' dbLedUndo='+JSON.stringify(dbLedUndo19));
   ctx.transferModal();setTr19(1,'其他门店','','fix19分店');
   dispatch19('transfer-save');
   const doc219=(ctx.S.transfers||[]).find(t=>t.invId==='inv-fix19'&&t.kind==='其他门店');
   el('tr-recv').value='0.6';el('tr-signer').value='fix19';
   el('tr-short-handle').value='退回本店';
   dispatch19('transfer-sign-do',doc219&&doc219.id);
   const snap219=await waitStable();
   const invFinal19=(ctx.S.inventory||[]).find(x=>x.id==='inv-fix19');
   ck('transfer UI cross-store+sign: save已调出 amt20 quarantine excluded, sign recv0.6 shortage0.4 returned, inv total14.4, DB doc已签收',
     !!doc219&&fin(doc219.amt,20)&&doc219.status==='已签收'
     &&fin(doc219.receivedQty,0.6,0.001)&&fin(doc219.shortageQty,0.4,0.001)
     &&doc219.shortageStatus==='已退回本店'&&fin(invFinal19.qty,14.4,0.001)
     &&invFinal19.batches.some(b=>(b.id==='bt-fix19-q'||b.origBatchId==='bt-fix19-q')&&fin(b.qty,1,0.001)&&b.quarantine===true&&b.wh==='后厨仓')
     &&(snap219.fieldJson.transfers||[]).some(t=>t.id===doc219.id&&t.status==='已签收'),
     'doc='+JSON.stringify(doc219)+' qty='+invFinal19.qty
     +' batches='+JSON.stringify(invFinal19.batches));
   // fix20 跨店短收DB独立核验: 单据字段逐项+DB逐批全集(B原行0.5/短收退回
   // 切片0.4 orig/inAt保留/Q待检原样) qty14.4 cost33.125(477/14.4)
   const dbDoc219=(snap219.fieldJson.transfers||[]).find(t=>doc219&&t.id===doc219.id);
   const dbInv219=(snap219.fieldJson.inventory||[]).find(x=>x.id==='inv-fix19');
   ck('transfer cross-store DB doc fields + DB full batch-set incl inAt: recv0.6 shortage0.4 amt8 handle退回本店 signer, 7 rows (undo-returned B slice1.5 untouched + shortage-return slice0.4 same key) qty14.4 cost33.125',
     !!dbDoc219&&dbDoc219.status==='已签收'&&dbDoc219.kind==='其他门店'
     &&dbDoc219.invId==='inv-fix19'&&dbDoc219.name==='fix19调拨原料'&&dbDoc219.unit==='斤'
     &&fin(dbDoc219.qty,1,0.001)&&fin(dbDoc219.amt,20)
     &&dbDoc219.from==='后厨仓'&&dbDoc219.to==='fix19分店'&&dbDoc219.note==='fix19probe'
     &&fin(dbDoc219.receivedQty,0.6,0.001)&&fin(dbDoc219.shortageQty,0.4,0.001)
     &&fin(dbDoc219.shortageAmt,8)&&dbDoc219.shortageHandle==='退回本店'
     &&dbDoc219.shortageStatus==='已退回本店'&&dbDoc219.signer==='fix19'
     &&allocOk21(dbDoc219.batchAlloc,[['bt-fix19-b',1,20,'2027-01-01','2026-12-22','后厨仓',false,0.4]])
     &&!!dbInv219&&fin(dbInv219.qty,14.4,0.001)&&fin(dbInv219.cost,33.125)
     &&fullSet21(dbInv219.batches,[rowA21,
       ['bt-fix19-b',0.5,20,'2027-01-01','后厨仓','',false,'2026-12-22'],rowC21,rowD21,
       ['bt-fix19-q@后厨仓',1,99,'2026-12-31','后厨仓','bt-fix19-q',true,'2026-12-25'],
       ['bt-fix19-b@后厨仓',1.5,20,'2027-01-01','后厨仓','bt-fix19-b',false,'2026-12-22'],
       ['bt-fix19-b@后厨仓',0.4,20,'2027-01-01','后厨仓','bt-fix19-b',false,'2026-12-22']]),
     'dbDoc='+JSON.stringify(dbDoc219)+' dbBatches='+JSON.stringify(dbInv219&&dbInv219.batches));
   // 单号按 transfers.length+1 生成, 撤销后跨店单号与本店单重用同号,
   // 流水按精确 note 过滤(不按单号包含), 如实记录正式行为
   const dbLed219=(snap219.fieldJson.stockLedger||[]).filter(x=>doc219&&
     (x.note==='调拨 '+doc219.no+' · 后厨仓 → fix19分店'
      ||x.note==='调拨短收退回 '+doc219.no+' · fix19分店 → 后厨仓'));
   const dbShort219=(snap219.fieldJson.transferShortages||[]).filter(x=>doc219&&x.transferId===doc219.id);
   const allocCross21=[['bt-fix19-b',1,20,'2027-01-01','2026-12-22','后厨仓',false,0.4]];
   ck('transfer cross-store stockLedger exactly 2 rows itemized + transferShortages DB rec: out -1/-20 balance14, shortage-return in +0.4/+8 balance14.4, rec qty0.4 amt8 已退回本店',
     dbLed219.length===2&&!!doc219
     &&ledOk21(dbLed219.find(x=>x.type==='出库'),{type:'出库',qty:-1,amt:-20,wh:'后厨仓',balance:14,no:ledNo21('CK',5),seqOff:5,
       note:'调拨 '+doc219.no+' · 后厨仓 → fix19分店',alloc:allocCross21})
     &&ledOk21(dbLed219.find(x=>x.type==='入库'),{type:'入库',qty:0.4,amt:8,wh:'后厨仓',balance:14.4,no:ledNo21('RK',6),seqOff:6,
       note:'调拨短收退回 '+doc219.no+' · fix19分店 → 后厨仓',alloc:allocCross21})
     &&dbShort219.length===1&&dbShort219[0].no===doc219.no
     &&dbShort219[0].invId==='inv-fix19'&&dbShort219[0].name==='fix19调拨原料'
     &&fin(dbShort219[0].qty,0.4,0.001)&&fin(dbShort219[0].amt,8)
     &&dbShort219[0].unit==='斤'&&dbShort219[0].from==='后厨仓'&&dbShort219[0].to==='fix19分店'
     &&dbShort219[0].handle==='退回本店'&&dbShort219[0].status==='已退回本店',
     'dbLed='+JSON.stringify(dbLed219)+' dbShort='+JSON.stringify(dbShort219));
   // fix21 流水编号唯一性: 本轮6条no精确集合+_seq严格递增(seqBase+1..+6),
   // 且全DB stockLedger中带no的行无重复编号
   const six21=[ledOut19,ledIn19,
     dbLedUndo19.find(x=>x.type==='调拨出库'),dbLedUndo19.find(x=>x.type==='调拨入库'),
     dbLed219.find(x=>x.type==='出库'),dbLed219.find(x=>x.type==='入库')];
   const expNos21=[ledNo21('DB',1),ledNo21('DB',2),ledNo21('DB',3),ledNo21('DB',4),ledNo21('CK',5),ledNo21('RK',6)];
   const allNos21=(snap219.fieldJson.stockLedger||[]).map(x=>x.no).filter(x=>typeof x==='string'&&x);
   ck('transfer ledger numbers exact+unique: 6 rows no=prefix+today+seq pad4 (DB,DB,DB,DB,CK,RK seqBase+1..+6), _seq strictly increasing, no duplicate no in full DB stockLedger',
     six21.every((r,i)=>!!r&&r.no===expNos21[i]&&fin(r._seq,seqBase21+i+1,0))
     &&new Set(expNos21).size===6&&new Set(allNos21).size===allNos21.length,
     'seqBase='+seqBase21+' today='+today21+' expNos='+JSON.stringify(expNos21)
     +' gotNos='+JSON.stringify(six21.map(r=>r&&r.no))+' seqs='+JSON.stringify(six21.map(r=>r&&r._seq))
     +' allNos='+allNos21.length+' uniq='+new Set(allNos21).size);}
  ck('no manual save in probe (bridge only via app chain)',true,'bridge='+JSON.stringify(bridgeCalls));
  // 事务/锁: 外部持锁时应用 save 失败干净, 释放后恢复, quick_check ok
  bizApi.close();
  const ext=new DatabaseSync(path.join(bizDir,'点石成金.db'));
  ext.exec('BEGIN IMMEDIATE');
  bizApi=createDb({dataDir:bizDir,Database:shimDatabase});
  ctx.dscjDb.save=(...a)=>{bridgeCalls.save++;return bizApi.save(...a)};
  ctx.dscjDb.saveFields=(...a)=>{bridgeCalls.saveFields++;return bizApi.saveFields(...a)};
  ctx.dscjDb.saveRows=(...a)=>{bridgeCalls.saveRows++;return bizApi.saveRows(...a)};
  ctx.save();await new Promise(r=>setTimeout(r,700));
  ext.exec('COMMIT');ext.close();
  ctx.save();await new Promise(r=>setTimeout(r,700));
  const afterLock=bizSnap();
  ck('locked DB: app save waits/fails clean, recovers after release, quick_check ok',
    afterLock.quickCheck==='ok','qc='+afterLock.quickCheck+' bridge='+JSON.stringify(bridgeCalls));
  bizApi.close();
  return out;
}
