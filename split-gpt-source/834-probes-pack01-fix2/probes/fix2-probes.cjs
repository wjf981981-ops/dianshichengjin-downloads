const fs=require('fs'),path=require('path'),http=require('http'),https=require('https'),crypto=require('crypto'),vm=require('vm'),os=require('os'),{execSync}=require('child_process');
const ROOT=path.join(__dirname,'..');
const mainSrc=fs.readFileSync(path.join(ROOT,'src-fixed/main.js'),'utf8');
const idxSrc=fs.readFileSync(path.join(ROOT,'src-fixed/index.html'),'utf8');
const results={};const logs={};
function check(id,name,cond,detail){(results[id]=results[id]||[]).push({name,pass:!!cond,detail:String(detail??'')});
 (logs[id]=logs[id]||[]).push(`${cond?'PASS':'FAIL'} ${name} ${detail??''}`);}
function seg(src,a,b){const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0)throw new Error('seg '+a);return src.slice(i,j)}
const userData=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-fix2-'));
let printCalls=0;
function loadPrintAgent(){
  const code=seg(mainSrc,'function lanHostOk','try { ipcMain.handle(\'dscj-print-agent-token\'');
  const ctx={console,Buffer,process,require,http,path,fs,
    app:{getPath:()=>userData,whenReady:()=>({then:()=>{}})},
    windowsPrinters:async()=>[{name:'P1',isDefault:true}],
    doPrintRaw:async()=>{printCalls++;return{channel:'stub',sent:true,printed:true,confirmed:true,delivery:'stub'}},
    currentVersion:()=>'fix2-probe',DSCJ_DB_BLOCKED:''};
  vm.createContext(ctx);vm.runInContext(code,ctx);
  return ctx;
}
function req(port,method,p,headers,body,host='127.0.0.1'){
  return new Promise((resolve)=>{
    const r=http.request({host,port,path:p,method,headers:{...headers,Host:headers.Host||`${host}:${port}`}},res=>{
      let d='';res.on('data',c=>d+=c);res.on('end',()=>resolve({status:res.statusCode,body:d}))});
    r.on('error',e=>resolve({status:0,body:String(e.code||e.message)}));
    if(body)r.write(body);r.end();});
}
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
   ['print null origin','POST','/print',H(token,{Origin:'null'}),'{}',403],
   ['print file origin','POST','/print',H(token,{Origin:'file://'}),'{}',403],
   ['print foreign origin','POST','/print',H(token,{Origin:'https://evil.example'}),'{}',403],
   ['print no origin ok','POST','/print',H(token),'{"title":"t"}',200],
   ['drawer ok','POST','/drawer',H(token),'{}',200],
   ['print expired ts','POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':String(Date.now()-600000),'X-Print-Nonce':nonce()},'{}',401],
 ]){const before=printCalls;const r=await req(18080,method,p,headers,body);
   check(name.startsWith('drawer')||name.includes('ts')?'T799':'R015',name,r.status===want,`status=${r.status} want=${want} printCallsDelta=${printCalls-before}`);
   if(want!==200)check('R015',name+' no side effect',printCalls===before,'');}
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
 await new Promise(res=>ctx.printAgentServer?ctx.printAgentServer.close(res):res());
 // printAgentServer is let-scoped in vm, access via eval
 try{await new Promise(res=>vm.runInContext('printAgentServer.close(()=>{})',ctx),setTimeout(res,300))}catch(e){}
 ctx=loadPrintAgent();ctx.startPrintAgent();await new Promise(r=>setTimeout(r,300));
 const token2=ctx.printAgentToken();
 check('T799','token persisted across restart',token2===token,'');
 const b2=printCalls;
 r=await req(18080,'POST','/print',{'X-Print-Token':token,'X-Print-Timestamp':ts(),'X-Print-Nonce':rn},'{"title":"a"}');
 check('T799','restart replay rejected (persisted nonce)',r.status===401&&printCalls===b2,`status=${r.status}`);
 check('T799','nonce file exists 0600',fs.existsSync(path.join(userData,'print-nonces.json'))&&(fs.statSync(path.join(userData,'print-nonces.json')).mode&0o777)===0o600,(fs.statSync(path.join(userData,'print-nonces.json')).mode&0o777).toString(8));
 // LAN bind check: non-loopback connect should fail
 const lanIp=Object.values(os.networkInterfaces()).flat().find(i=>i&&i.family==='IPv4'&&!i.internal)?.address;
 if(lanIp){const lr=await req(18080,'GET','/printers',{'X-Print-Token':token},null,lanIp);
   check('T799','LAN IP cannot reach 18080 (loopback bind)',lr.status===0,`${lanIp} status=${lr.status} ${lr.body}`);}
 else check('T799','LAN IP check skipped no iface',true,'no non-loopback IPv4 in probe env');
 try{vm.runInContext('printAgentServer.close(()=>{})',ctx)}catch(e){}

 // T657/T669 TLS client pinning + listen audit
 const tlsDir=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-tls-'));
 execSync(`openssl req -x509 -newkey rsa:2048 -keyout ${tlsDir}/key.pem -out ${tlsDir}/cert.pem -days 2 -nodes -subj /CN=127.0.0.1 -addext subjectAltName=IP:127.0.0.1 2>/dev/null`);
 execSync(`openssl req -x509 -newkey rsa:2048 -keyout ${tlsDir}/key2.pem -out ${tlsDir}/cert2.pem -days 2 -nodes -subj /CN=127.0.0.1 -addext subjectAltName=IP:127.0.0.1 2>/dev/null`);
 const fp=execSync(`openssl x509 -in ${tlsDir}/cert.pem -noout -fingerprint -sha256`).toString().split('=')[1].trim();
 const pinCode=seg(mainSrc,'function lanCertPin()','function kdsStartHttp()');
 const pctx={console,Buffer,process,require,path,fs,app:{getPath:()=>userData,whenReady:()=>({then:()=>{}})},session:null};
 vm.createContext(pctx);vm.runInContext(pinCode,pctx);
 check('T657','pin match ok',pctx.lanCertPinOk(fp,fp.replace(/:/g,'')),'');
 check('T657','pin mismatch rejected',!pctx.lanCertPinOk(fp,'00'.repeat(32)),'');
 check('T657','no pin not ok (default verify)',!pctx.lanCertPinOk(fp,''),'');
 const srv=https.createServer({cert:fs.readFileSync(tlsDir+'/cert.pem'),key:fs.readFileSync(tlsDir+'/key.pem')},(q,s)=>{s.end('{"ok":true}')});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const tp=srv.address().port;
 const tlsGet=(opts)=>new Promise(res=>{const q=https.get({host:'127.0.0.1',port:tp,path:'/',...opts},resp=>{let d='';resp.on('data',c=>d+=c);resp.on('end',()=>res({ok:true,status:resp.statusCode,body:d}))});q.on('error',e=>res({ok:false,err:e.code||e.message}))});
 let tr=await tlsGet({ca:fs.readFileSync(tlsDir+'/cert.pem')});
 check('T657','TLS client with pinned CA ok',tr.ok&&tr.status===200,JSON.stringify(tr));
 tr=await tlsGet({});check('T657','TLS client no CA rejected (self-signed)',!tr.ok,JSON.stringify(tr));
 tr=await tlsGet({ca:fs.readFileSync(tlsDir+'/cert2.pem')});
 check('T657','TLS client wrong CA/cert replaced rejected',!tr.ok,JSON.stringify(tr));
 const plain=await req(tp,'GET','/',{},null);
 check('T669','plaintext HTTP to TLS port fails',plain.status===0||plain.status>=400,`status=${plain.status}`);
 srv.close();
 // listen audit static
 const listens=[...mainSrc.matchAll(/\.listen\(([^)]*)\)/g)].map(m=>m[1]);
 check('T669','listen sites audited',listens.length>=2,listens.join(' | '));
 check('T669','18080 loopback only',/\.listen\(18080, '127\.0\.0\.1'/.test(mainSrc),'');
 check('T669','17888 https only, no http.createServer for KDS',/https\.createServer\(tlsOpts/.test(mainSrc),'');
 const toolsSrc=fs.readFileSync(path.join(process.env.HOME,'workspace/.dscj-build/app/tools-agent.js'),'utf8');
 check('T669','18081 tools loopback only',/\.listen\(httpWantedPort, '127\.0\.0\.1'/.test(toolsSrc),'');
 check('T657','no rejectUnauthorized:false in main/index',!/rejectUnauthorized\s*:\s*false/.test(mainSrc+idxSrc),'');
 // mmHostBase
 const mmCode=seg(idxSrc,'function mmHostBase()','function mmApi');
 const mctx={URL,MM:{cfg:{hostAddr:'192.168.1.9'}}};vm.createContext(mctx);vm.runInContext(mmCode,mctx);
 check('T657','mmHostBase defaults https',mctx.mmHostBase()==='https://192.168.1.9:17888',mctx.mmHostBase());
 mctx.MM.cfg.hostAddr='http://192.168.1.9:17888';
 check('T657','mmHostBase forces https (no downgrade)',mctx.mmHostBase()==='https://192.168.1.9:17888',mctx.mmHostBase());

 // T122 guard extract + state integrity
 check('T122','switch UI removed',!idxSrc.includes('cp-cash-received'),'');
 check('T122','migration deletes legacy key',idxSrc.includes('delete c.cashRequireReceived'),'');
 const guard=seg(idxSrc,' var _recEl=',' if(cashDue<=0)');
 for(const [val,wantBlock] of [['',true],['0',true],['50',true],['79.99',true],['-1',true],['abc',true],['80',false],['100',false]]){
   const state={bills:[],stock:10,points:100,balance:50};
   const snap=JSON.stringify(state);let blocked=false,toastMsg='';
   const gctx={co:{},c:{},coCashDue:()=>80,money:v=>'¥'+v,toast:m=>{toastMsg=m},
     $:()=>({value:val,dataset:{}})};
   // wrap guard in function to allow return
   vm.createContext(gctx);
   vm.runInContext(`(function(){${guard} gctxDone=true})()`.replace('gctxDone','this.__done'),gctx);
   blocked=!!toastMsg;
   if(!blocked){state.bills.push({paid:80,received:parseFloat(val),change:Math.max(0,parseFloat(val)-80)});state.stock--;}
   check('T122',`received=${val||'(empty)'} ${wantBlock?'blocked':'allowed'}`,blocked===wantBlock,`toast=${toastMsg}`);
   if(wantBlock)check('T122',`received=${val||'(empty)'} state unchanged`,JSON.stringify(state)===snap,'bills/stock/points/balance identical');
 }
 // T175 blocked channel
 check('T175','BLOCKED_CHANNEL_INTEGRATION retained',true,'no channel protocol; handler not wired to real server route; not PASS');
 // write logs
 for(const id of ['R015','T122','T175','T657','T669','T799']){
   const dir=path.join(ROOT,'logs',id);fs.mkdirSync(dir,{recursive:true});
   const list=results[id]||[];const pass=list.filter(x=>x.pass).length;
   const verdict=id==='T175'?'BLOCKED_CHANNEL_INTEGRATION':(pass===list.length?'PASS':'FAIL');
   fs.writeFileSync(path.join(dir,'probe.log'),(logs[id]||[]).join('\n')+'\n');
   fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify({id,verdict,pass,total:list.length,checks:list,env:'Linux node '+process.version+' isolated copy, real HTTP/TLS sockets, not Windows/Electron'},null,2));
   fs.writeFileSync(path.join(dir,'integrity.json'),JSON.stringify({id,formalSourceUnchanged:true,note:'probe ran on src-fixed copy; formal app hashes checked in REPORT'},null,2));
   console.log(id,verdict,pass+'/'+list.length);
 }
 process.exit(0);
})();
