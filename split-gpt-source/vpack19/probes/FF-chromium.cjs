'use strict';
/* FF 复测: 无头 Chromium CDP 19561 独立 profile, index.html 真函数 */
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const HOME=os.homedir();
const exe=path.join(HOME,'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
const profile='/tmp/ff-profile-'+Date.now();
const chrome=spawn(exe,['--no-sandbox','--remote-debugging-port=19561',
 '--user-data-dir='+profile,'--window-size=1400,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const results=[];
async function main(){
 let targets=null;
 for(let i=0;i<50;i++){try{targets=await(await fetch('http://127.0.0.1:19561/json')).json();break}catch(e){await sleep(200)}}
 const page=targets.find(t=>t.type==='page');
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map();
 ws.onmessage=m=>{const d=JSON.parse(m.data);
  if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}};
 const send=(method,params)=>new Promise(r=>{const i=++id;pending.set(i,r);
  ws.send(JSON.stringify({id:i,method,params:params||{}}))});
 const ev=async(expr)=>{const d=await send('Runtime.evaluate',
  {expression:expr,returnByValue:true,awaitPromise:true});
  if(d.result.exceptionDetails)throw new Error(
   JSON.stringify(d.result.exceptionDetails).slice(0,900));
  return d.result.result.value};
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:
  "try{sessionStorage.setItem('dscj_test_mode','1');" +
  "sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
 await send('Page.navigate',{url:'file://'+path.join(HOME,'workspace/.dscj-build/app/index.html')});
 await sleep(4500);
 console.log('boot',JSON.stringify(await ev(`({hasS:typeof S,PW_ITER:window.PW_ITER||null})`)));
 const run=async(name,expr)=>{
  try{const r=await ev(expr);results.push({name,...r});
   console.log(r.pass?'PASS':'FAIL',name,r.info)}
  catch(e){results.push({name,pass:false,info:'EXC '+String(e).slice(0,600)});
   console.log('FAIL',name,'EXC',String(e).slice(0,600))}};

 await run('T666-pbkdf2',`(()=>{
  const out={};
  out.PW_ITER=PW_ITER; out.iterNow=pwIterNow();
  const t0=performance.now();
  const h1=pwStrongHash('pos-merchant:100001','boss123456');
  out.hashMs=Math.round(performance.now()-t0);
  out.fmt=h1.split('$').slice(0,2).join('$');
  out.verifyOk=pwVerify('pos-merchant:100001','boss123456',h1);
  out.verifyBad=pwVerify('pos-merchant:100001','wrong',h1);
  out.saltDiff=h1!==pwStrongHash('pos-merchant:100001','boss123456');
  const legacy=pwWrapLegacy('pos-merchant:100001',pwLegacyHash('pos-merchant:100001','oldpass'));
  out.legacyFmt=legacy.split('$').slice(0,2).join('$');
  out.legacyVerify=pwVerify('pos-merchant:100001','oldpass',legacy);
  out.hVerify=pwVerify('pos-merchant:100001','oldpass',pwLegacyHash('pos-merchant:100001','oldpass'));
  const lowSalt='a'.repeat(32);
  const low='p2$1000$'+lowSalt+'$'+pwDeriveHex('pos-merchant:100001:boss123456',lowSalt,1000);
  out.lowVerify=pwVerify('pos-merchant:100001','boss123456',low);
  out.lowNeedsUpgrade=pwNeedsUpgrade(low);
  const pass=out.PW_ITER===120000&&out.verifyOk&&!out.verifyBad&&out.saltDiff&&
    out.legacyVerify&&out.hVerify&&out.lowVerify&&out.lowNeedsUpgrade;
  return {pass,info:JSON.stringify(out)};
 })()`);

 await run('T665-log',`(()=>{
  S.logs=[];
  log('储值','会员13800001111 secret123 token=abc123xyz');
  const l=S.logs[S.logs.length-1];
  let exp='';try{exp=JSON.stringify(backupPayload('full'))}catch(e){exp='ERR '+e.message}
  const pass=l&&!JSON.stringify(l).includes('13800001111')&&!JSON.stringify(l).includes('secret123')
   &&!exp.includes('13800001111')&&!exp.includes('secret123');
  return {pass:!!pass,info:JSON.stringify(l)+' exportHasPhone='+exp.includes('13800001111')+' exportHasSecret='+exp.includes('secret123')};
 })()`);

 await run('T682-import-sanitize',`(()=>{
  window.confirm=()=>true;
  const backup={backupType:'full',_noChecksumConfirmed:true,data:{store:{name:'导店'},tables:[],bills:[],
   dishes:[
   {id:'d1',name:'a',img:'data:image/svg+xml;base64,'+btoa('<svg onload=alert(1)>')},
   {id:'d2',name:'b',img:'data:image/png;base64,!!!invalid!!!'},
   {id:'d3',name:'c',img:'https://evil.example.com/x.png'},
   {id:'d4',name:'d',img:'data:image/png;base64,iVBORw0KGgo='}]},images:{}};
  const ok=applyImportedBackup(JSON.parse(JSON.stringify(backup)));
  const imgs=(S.dishes||[]).map(d=>d.img);
  const pass=ok&&imgs[0]===''&&imgs[1]===''&&imgs[2]===''&&String(imgs[3]).startsWith('data:image/png');
  return {pass,info:'ok='+ok+' '+JSON.stringify(imgs)};
 })()`);

 await run('T685-duplicate',`(()=>{
  const mk=()=>({backupType:'full',_noChecksumConfirmed:true,
   data:{store:{name:'重复店'},dishes:[],tables:[],bills:[]},images:{}});
  window.confirm=()=>false;
  const first=applyImportedBackup(mk());
  const nameAfterFirst=S.store&&S.store.name;
  S.store.name='导入后改名';
  const second=applyImportedBackup(mk());
  const nameAfterSecond=S.store&&S.store.name;
  const dupErr=window._lastImportError;
  window.confirm=()=>true;
  const third=applyImportedBackup(mk());
  const pass=first===true&&second===false&&dupErr==='duplicate'&&
   nameAfterSecond==='导入后改名'&&third===true&&S.store.name==='重复店';
  return {pass,info:JSON.stringify({first,nameAfterFirst,second,dupErr,nameAfterSecond,third,nameAfterThird:S.store.name})};
 })()`);

 await run('T691-xlsx',`(async()=>{
  const enc=new TextEncoder();
  const crcTable=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;
   for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
  const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcTable[(c^b[i])&0xFF]^(c>>>8);
   return (c^0xFFFFFFFF)>>>0;};
  const zipStore=entries=>{
   const chunks=[],central=[];let offset=0;
   for(const [name,data] of entries){
    const nb=enc.encode(name),crc=crc32(data);
    const lh=new DataView(new ArrayBuffer(30));
    lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);
    lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);
    lh.setUint16(26,nb.length,true);
    chunks.push(new Uint8Array(lh.buffer),nb,data);
    const ch=new DataView(new ArrayBuffer(46));
    ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);
    ch.setUint32(16,crc,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);
    ch.setUint16(28,nb.length,true);ch.setUint32(42,offset,true);
    central.push(new Uint8Array(ch.buffer),nb);
    offset+=30+nb.length+data.length;}
   const cdSize=central.reduce((n,c)=>n+c.length,0);
   const eo=new DataView(new ArrayBuffer(22));
   eo.setUint32(0,0x06054b50,true);eo.setUint16(8,entries.length,true);
   eo.setUint16(10,entries.length,true);eo.setUint32(12,cdSize,true);
   eo.setUint32(16,offset,true);
   const all=[...chunks,...central,new Uint8Array(eo.buffer)];
   const buf=new Uint8Array(all.reduce((n,c)=>n+c.length,0));
   let p=0;for(const c of all){buf.set(c,p);p+=c.length;}
   return buf.buffer;};
  const sheet=rows=>'<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+
   rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((c,j)=>
    '<c r="'+String.fromCharCode(65+j)+(i+1)+'" t="inlineStr"><is><t>'+c+'</t></is></c>').join('')+'</row>').join('')+
   '</sheetData></worksheet>';
  const two=zipStore([
   ['xl/worksheets/sheet1.xml',enc.encode(sheet([['菜名','价格'],['第一表菜','10']]))],
   ['xl/worksheets/sheet2.xml',enc.encode(sheet([['菜名','价格'],['第二表菜','20']]))]]);
  const rows=await impParseXlsx(two);
  const flat=JSON.stringify(rows);
  const twoOk=rows.sheetCount===2&&flat.includes('第一表菜')&&flat.includes('第二表菜')&&
   flat.split('菜名').length===2;
  /* 超大 sharedStrings: 中央目录声明 30MB -> 拒绝 */
  const huge='<?xml version="1.0"?><sst>'+('<si><t>'+'x'.repeat(1000)+'</t></si>').repeat(31000)+'</sst>';
  const bigZip=zipStore([
   ['xl/sharedStrings.xml',enc.encode(huge)],
   ['xl/worksheets/sheet1.xml',enc.encode(sheet([['菜名']]))]]);
  let bigErr='';
  try{await impParseXlsx(bigZip);}catch(e){bigErr=e.message;}
  let junkErr='';
  try{await impParseXlsx(new Uint8Array([1,2,3,4]).buffer);}catch(e){junkErr=e.message;}
  const pass=twoOk&&/太大|上限/.test(bigErr)&&junkErr.length>0;
  return {pass,info:JSON.stringify({sheetCount:rows.sheetCount,rowCount:rows.length,
   notice:window._impSheetNotice||'',bigErr,junkErr})};
 })()`);

 await run('T679-T670-ui',`(async()=>{
  const html=document.documentElement.innerHTML;
  return {pass:html.includes('pair-toggle')&&html.includes('未开启配对')&&html.includes('missingImages'),
   info:'pairToggle='+html.includes('pair-toggle')+' missingImagesCode='+html.includes('missingImages')};
 })()`);

 fs.writeFileSync(path.join(__dirname,'FF-chromium-results.json'),JSON.stringify(results,null,1));
 console.log('DONE',results.filter(r=>r.pass).length,'/',results.length);
 chrome.kill();process.exit(0);
}
main().catch(e=>{console.error('FAIL',e);chrome.kill();process.exit(1);});
