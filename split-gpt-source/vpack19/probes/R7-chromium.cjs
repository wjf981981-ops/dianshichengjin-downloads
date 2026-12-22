'use strict';
/* R7 Chromium探针: 静态服务19463 + CDP19464, 独立profile */
const fs=require('fs'),path=require('path'),http=require('http'),os=require('os');
const {spawn}=require('child_process');
const APP=path.join(os.homedir(),'workspace/.dscj-build/app');
const OUT=path.join(__dirname,'R7-chromium-results.json');
const results={}; const rec=(k,v)=>{results[k]=v;console.log(k,JSON.stringify(v).slice(0,900));};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const server=http.createServer((req,res)=>{
   const f=path.join(APP,'index.html');
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
   fs.createReadStream(f).pipe(res);});
 await new Promise(r=>server.listen(19463,'127.0.0.1',r));
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'dscj-r7-profile-'));
 const chrome=spawn(path.join(os.homedir(),'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'),
  ['--headless','--disable-gpu','--no-sandbox','--remote-debugging-port=19464',
   '--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 let wsUrl='';
 for(let i=0;i<50&&!wsUrl;i++){await sleep(300);
   try{const j=await (await fetch('http://127.0.0.1:19464/json/list')).json();
     const t=j.find(x=>x.type==='page'); if(t)wsUrl=t.webSocketDebuggerUrl;}catch(e){}}
 if(!wsUrl)throw new Error('CDP未起来');
 const ws=new WebSocket(wsUrl); await new Promise(r=>ws.onopen=r);
 let id=0; const pending=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);
   if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id);}};
 const cmd=(method,params)=>new Promise(res=>{const i=++id;pending.set(i,res);
   ws.send(JSON.stringify({id:i,method,params:params||{}}));});
 const ev=async(expr)=>{
   const r=await cmd('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
   const x=r.result&&r.result.result;
   if(x&&x.subtype==='error')return {error:x.description};
   if(r.result&&r.result.exceptionDetails)
     return {error:JSON.stringify(r.result.exceptionDetails).slice(0,500)};
   return x?x.value:undefined;};
 await cmd('Page.enable'); await cmd('Runtime.enable');
 await cmd('Page.addScriptToEvaluateOnNewDocument',{source:
   "try{localStorage.setItem('dscj_remember_login',JSON.stringify({merchantId:'100001',account:'boss',pw:'XOROLDSECRET',passKey:'fp123',pref:true}))}catch(e){}"});
 await cmd('Page.navigate',{url:'http://127.0.0.1:19463/index.html'});
 await sleep(6000);
 rec('page',await ev(`({title:document.title,hasImp:typeof impParseXlsx,hasApply:typeof applyImportedBackup,
   hasPass:typeof passHash,hasBackup:typeof backupPayload,bodyLen:document.body.innerText.length})`));
 rec('T672web',await ev(`({stored:localStorage.getItem('dscj_remember_login'),
   prefOn:(typeof rememberPrefOn==='function')?rememberPrefOn():'nofn',
   fill:(typeof rememberedFill==='function')?rememberedFill():'nofn'})`));
 rec('T666',await ev(`(()=>{const t0=performance.now();const h1=passHash('secret123');
   const ms=Math.round(performance.now()-t0);const h2=passHash('secret123');
   return {format:h1.split('$').slice(0,2).join('$'),iter:PW_ITER,saltDiff:h1!==h2,
    verifyOk:passVerify('secret123',h1),verifyWrong:passVerify('wrong',h1),hashMs:ms,
    legacyWrap:(function(){const w=pwWrapLegacy('pos-group','h:fc83f5dc');
      return {fmt:w.split('$')[0],verify:typeof pwVerify==='function'?pwVerify('pos-group','x',w):'?'}})()};})()`));
 rec('T665web',await ev(`(()=>{try{
   S.logs=S.logs||[];S.logs.push({detail:'会员13800001111储值 secret123',text:'phone 13900002222'});
   const bp=backupPayload('full');const s=JSON.stringify(bp);
   return {exportHasPhone:s.includes('13800001111'),exportHasSecret:s.includes('secret123'),
     localLogStillPlain:JSON.stringify(S.logs).includes('13800001111'),
     checksumState:backupChecksumState(bp),missingImages:bp.missingImages};
  }catch(e){return {error:String(e&&e.message||e)}}})()`));
 rec('T685_T682web',await ev(`(()=>{try{
   const mk=(name,img)=>({backupType:'full',_noChecksumConfirmed:true,data:{store:{name:name},
     tables:[{id:'t1',name:'A1',status:'free'}],
     dishes:[{id:'d1',name:'菜',price:10,img:img}],bills:[],settings:{},theme:{},
     storeAccounts:[]}});
   const svg='data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>');
   const r1=applyImportedBackup(mk('导入店一',svg));
   const img1=(S.dishes[0]||{}).img;
   const r2=applyImportedBackup(mk('导入店二','javascript:alert(1)'));
   return {first:r1,secondSameBackupAgain:r2,storeAfter:S.store.name,
     svgImgKept:img1===svg,jsImgAfter:(S.dishes[0]||{}).img,
     snapshotExists:!!localStorage.getItem('pcpos_preimport_snapshot'),
     lastImportReport:window._lastImportReport||null};
  }catch(e){return {error:String(e&&e.stack||e).slice(0,400)}}})()`));
 rec('T691',await ev(`(async()=>{
   // 页内造zip(store法+CRC32)
   const crcTable=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;crcTable[n]=c>>>0}
   const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcTable[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
   function zipStore(entries){const enc=new TextEncoder();let parts=[],cd=[],off=0;
     for(const [name,text] of entries){const nb=enc.encode(name),db=enc.encode(text),crc=crc32(db);
       const lh=new DataView(new ArrayBuffer(30));
       lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint32(14,crc,true);
       lh.setUint32(18,db.length,true);lh.setUint32(22,db.length,true);lh.setUint16(26,nb.length,true);
       parts.push(new Uint8Array(lh.buffer),nb,db);
       const ch=new DataView(new ArrayBuffer(46));
       ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);
       ch.setUint32(16,crc,true);ch.setUint32(20,db.length,true);ch.setUint32(24,db.length,true);
       ch.setUint16(28,nb.length,true);ch.setUint32(42,off,true);
       cd.push(new Uint8Array(ch.buffer),nb);off+=30+nb.length+db.length;}
     const cdSize=cd.reduce((a,b)=>a+b.length,0);
     const eo=new DataView(new ArrayBuffer(22));
     eo.setUint32(0,0x06054b50,true);eo.setUint16(8,entries.length,true);
     eo.setUint16(10,entries.length,true);eo.setUint32(12,cdSize,true);eo.setUint32(16,off,true);
     const all=[...parts,...cd,new Uint8Array(eo.buffer)];
     const buf=new Uint8Array(all.reduce((a,b)=>a+b.length,0));let p=0;
     for(const a of all){buf.set(a,p);p+=a.length}return buf.buffer}
   const sheet=(v)=>'<?xml version="1.0"?><worksheet><sheetData><row><c r="A1" t="inlineStr"><is><t>'+v+'</t></is></c></row></sheetData></worksheet>';
   const two=zipStore([['xl/worksheets/sheet1.xml',sheet('第一表菜名')],
                       ['xl/worksheets/sheet2.xml',sheet('第二表菜名')]]);
   let rows2=null,err2='';try{rows2=await impParseXlsx(two)}catch(e){err2=String(e.message||e)}
   let garbage='';try{await impParseXlsx(new Uint8Array([1,2,3]).buffer)}catch(e){garbage=String(e.message||e)}
   // 解压上限: sharedStrings 30MB重复文本 deflate后很小
   const big='A'.repeat(30*1024*1024);
   const ssXml='<?xml version="1.0"?><sst><si><t>'+big+'</t></si></sst>';
   const comp=await new Response(new Blob([ssXml]).stream()
     .pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
   function zipDeflate(name,compBuf,rawLen){const enc=new TextEncoder(),nb=enc.encode(name);
     const lh=new DataView(new ArrayBuffer(30));
     lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(8,8,true);
     lh.setUint32(18,compBuf.byteLength,true);lh.setUint32(22,rawLen,true);lh.setUint16(26,nb.length,true);
     const ch=new DataView(new ArrayBuffer(46));
     ch.setUint32(0,0x02014b50,true);ch.setUint16(6,20,true);ch.setUint16(10,8,true);
     ch.setUint32(20,compBuf.byteLength,true);ch.setUint32(24,rawLen,true);
     ch.setUint16(28,nb.length,true);ch.setUint32(42,0,true);
     return {lh:new Uint8Array(lh.buffer),nb,comp:new Uint8Array(compBuf),
             ch:new Uint8Array(ch.buffer)}}
   // 组装: sharedStrings(deflate)+sheet1(store,引用s=0)
   const sheetXml='<?xml version="1.0"?><worksheet><sheetData><row><c r="A1" t="s"><v>0</v></c></row></sheetData></worksheet>';
   const a=zipDeflate('xl/sharedStrings.xml',comp,ssXml.length);
   const b=zipStore([['xl/worksheets/sheet1.xml',sheetXml]]);
   // 手工拼: 用zipStore造全包但sharedStrings存压缩字节不可行,改直接测DecompressionStream路径:
   // 退而求其次: store法30MB sharedStrings看解析是否拒
   const bigZip=zipStore([['xl/sharedStrings.xml',ssXml],['xl/worksheets/sheet1.xml',sheetXml]]);
   const t0=performance.now();let bigRows=null,bigErr='';
   try{bigRows=await impParseXlsx(bigZip)}catch(e){bigErr=String(e.message||e)}
   return {twoSheetRows:rows2,twoSheetErr:err2,garbageErr:garbage,
     deflateCompressedBytes:comp.byteLength,rawBytes:ssXml.length,
     bigStoreZipBytes:bigZip.byteLength,bigParsedCellLen:bigRows&&bigRows[0]?String(bigRows[0][0]).length:null,
     bigErr:bigErr,bigMs:Math.round(performance.now()-t0)};
  })()`));
 fs.writeFileSync(OUT,JSON.stringify(results,null,1));
 console.log('DONE',OUT);
 ws.close();chrome.kill();server.close();
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
