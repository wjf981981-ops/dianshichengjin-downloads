'use strict';
/* FA组复测: 无头Chromium CDP 19501 独立profile 测试店隔离. 真点/真调业务函数 */
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const HOME=os.homedir();
const exe=path.join(HOME,'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
const profile='/tmp/fa-profile-'+Date.now();
const chrome=spawn(exe,['--no-sandbox','--remote-debugging-port=19501',
 '--user-data-dir='+profile,'--window-size=1400,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const results=[];
const SHOTS=path.join(__dirname,'shots');
async function main(){
 let targets=null;
 for(let i=0;i<50;i++){try{targets=await(await fetch('http://127.0.0.1:19501/json')).json();break}catch(e){await sleep(200)}}
 const mkClient=async(page)=>{
  const ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0;const pending=new Map();const errors=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);
   if(d.id&&pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}
   if(d.method==='Runtime.exceptionThrown')errors.push(
     ((d.params.exceptionDetails.exception||{}).description||'').slice(0,300))};
  const send=(method,params)=>new Promise(r=>{const i=++id;pending.set(i,r);
   ws.send(JSON.stringify({id:i,method,params:params||{}}))});
  const ev=async(expr)=>{const d=await send('Runtime.evaluate',
   {expression:expr,returnByValue:true,awaitPromise:true});
   if(d.result.exceptionDetails)throw new Error(
     JSON.stringify(d.result.exceptionDetails).slice(0,900));
   return d.result.result.value};
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument',{source:
   "try{sessionStorage.setItem('dscj_test_mode','1');"+
   "sessionStorage.setItem('dscj_merchant_session',JSON.stringify({merchantId:'999999',account:'19999999999',at:Date.now()}))}catch(e){}"});
  return{ws,send,ev,errors}};
 const page=targets.find(t=>t.type==='page');
 const A=await mkClient(page);
 const url='file://'+path.join(HOME,'workspace/.dscj-build/app/index.html');
 await A.send('Page.navigate',{url});
 for(let i=0;i<60;i++){await sleep(500);try{if(await A.ev(`typeof S!=='undefined'&&!!S.tables`))break}catch(e){}}
 await sleep(1500);
 console.log('boot',JSON.stringify(await A.ev(
  `({testMode:window.testMode,hasS:typeof S,dishes:S.dishes.length,tables:S.tables.length,rev:S._rev,lastRev:(typeof _lastRev!=='undefined'?_lastRev:null)})`)));
 const H=`const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
  const toast=()=>((q('#toast')||{}).textContent||'');
  const clickAct=(act,id)=>{const b=qa('[data-act="'+act+'"]').find(x=>!id||x.getAttribute('data-id')===id);if(b)b.click();return !!b};
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));`;
 const run=async(name,expr,client)=>{
  const C=client||A;
  try{const r=await C.ev(expr);results.push({name,...r});
   console.log(r.pass?'PASS':'FAIL',name,r.info)}
  catch(e){results.push({name,pass:false,info:'EXC '+String(e).slice(0,600)});
   console.log('FAIL',name,'EXC',String(e).slice(0,600))}};
 const shot=async(name,selector,client)=>{
  const C=client||A;
  try{
   await C.ev(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});
    document.querySelectorAll('.fa-circle').forEach(x=>x.remove());
    if(el){el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();
     const d=document.createElement('div');d.className='fa-circle';
     d.style.cssText='position:fixed;z-index:999999;border:4px solid red;border-radius:12px;pointer-events:none;left:'+(r.left-6)+'px;top:'+(r.top-6)+'px;width:'+(r.width+12)+'px;height:'+(r.height+12)+'px';
     document.body.appendChild(d)}return !!el})()`);
   await sleep(350);
   const d=await C.send('Page.captureScreenshot',{format:'png'});
   fs.mkdirSync(SHOTS,{recursive:true});
   fs.writeFileSync(path.join(SHOTS,name),Buffer.from(d.result.data,'base64'));
   await C.ev(`document.querySelectorAll('.fa-circle').forEach(x=>x.remove())`);
   console.log('SHOT',name);
  }catch(e){console.log('SHOT FAIL',name,String(e).slice(0,300))}};

 /* T029 停用账号 */
 await run('T029-disable',`(async()=>{${H}
  const comm=cxEnsure();
  if(!comm.people.some(p=>p.id==='fa-p1'))
   comm.people.push({id:'fa-p1',name:'FA员工',empNo:'FA01',store:(merchantLoggedStore()||currentStore()||{}).storeName||S.store.name,dept:'',title:'服务员',phone:'',online:true,admin:false});
  view='people';peopleTab='archive';render();await sleep(600);
  const btn=q('[data-act="grp-person-disable"][data-id="fa-p1"]');
  const before=comm.people.find(p=>p.id==='fa-p1').disabled;
  if(btn)btn.click();await sleep(500);
  const after=cxEnsure().people.find(p=>p.id==='fa-p1').disabled;
  return{pass:!!btn&&before!==1&&after===1,info:'btn='+!!btn+' disabled '+before+'->'+after+' toast='+toast()}})()`);
 await shot('FA-T029-disable.png','[data-act="grp-person-disable"][data-id="fa-p1"]');

 /* T044 操作记录日期 */
 await run('T044-ops-date',`(async()=>{${H}
  opLog('张三','收银员','结账','FA桌',33,'FA复测');
  view='people';peopleTab='ops';render();await sleep(500);
  const txt=document.body.innerText;
  const d=new Date();const ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  return{pass:txt.includes(ds),info:'列表含日期'+ds+'='+txt.includes(ds)}})()`);
 await shot('FA-T044-ops.png','#main table, table');

 /* T076/T077 开台 */
 await run('T076-reopen-busy',`(async()=>{${H}
  const t=S.tables.filter(x=>x.type==='散台')[0]||S.tables[0];
  t.status='busy';t.people=3;t.deposit=50;t.openedAt='10:00';t.openedAtISO=new Date().toISOString();
  t.order=[{key:'fa-t076',dishId:'',name:'回锅肉',price:42,qty:1,status:'sent'}];
  openTableModal(t);await sleep(300);
  q('#ot-people').value='9';q('#ot-deposit').value='999';
  clickAct('open-table',t.id);await sleep(400);
  const tt=tableById(t.id);
  return{pass:tt.people===3&&tt.deposit===50&&tt.openedAt==='10:00'&&tt.order.length===1&&/不能重复开台/.test(toast()),
   info:'people='+tt.people+' deposit='+tt.deposit+' openedAt='+tt.openedAt+' order='+tt.order.length+' toast='+toast()}})()`);
 await shot('FA-T076-reopen.png','#toast');
 await run('T077-zero-people',`(async()=>{${H}
  const t=S.tables.filter(x=>x.status==='free')[0]||S.tables[1];
  t.status='free';t.people=0;t.order=[];t.deposit=0;
  openTableModal(t);await sleep(300);
  q('#ot-people').value='0';
  clickAct('open-table',t.id);await sleep(400);
  const tt=tableById(t.id);const modalOpen=!!q('#ot-people');
  const pass=tt.status!=='busy'&&modalOpen&&/至少填1人/.test(toast());
  q('#ot-people').value='2';clickAct('open-table',t.id);await sleep(400);
  return{pass:pass&&tableById(t.id).status==='busy'&&tableById(t.id).people===2,
   info:'0人拦截 status='+tt.status+' modalOpen='+modalOpen+' toast后改2人开台 people='+tableById(t.id).people}})()`);

 /* T055 菜品排序 */
 await run('T055-dish-sort',`(async()=>{${H}
  view='store';render();await sleep(700);
  const cat=S.dishes[0].cat;
  const before=S.dishes.filter(d=>d.cat===cat).slice(0,2).map(d=>d.name).join(',');
  const btns=qa('[data-act="dish-down"]');
  const firstId=S.dishes[0].id;
  const b=btns.find(x=>x.getAttribute('data-id')===firstId);
  if(b)b.click();await sleep(500);
  const after=S.dishes.filter(d=>d.cat===cat).slice(0,2).map(d=>d.name).join(',');
  const up=qa('[data-act="dish-up"]').find(x=>x.getAttribute('data-id')===firstId);
  if(up)up.click();await sleep(500);
  const restored=S.dishes.filter(d=>d.cat===cat).slice(0,2).map(d=>d.name).join(',');
  return{pass:btns.length>0&&before!==after&&restored===before,
   info:cat+' '+before+' ->下移 '+after+' ->上移恢复 '+restored+' 按钮数='+btns.length}})()`);
 await A.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim().startsWith('菜品设置'));if(b)b.click();return !!b})()`);
 await sleep(400);
 await A.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='菜品列表');if(b)b.click();return !!b})()`);
 await sleep(600);
 await shot('FA-T055-dish-sort.png','[data-act="dish-down"]');

 /* T059/T060/T069 菜品保存 */
 await run('T060-long-name',`(async()=>{${H}
  dishEditModal(null);await sleep(300);
  q('#de-name').value='菜'.repeat(41);q('#de-price').value='12.345';
  const n0=S.dishes.length;clickAct('dish-save');await sleep(400);
  return{pass:S.dishes.length===n0&&!!q('#de-name')&&/最多40字/.test(toast()),
   info:'41字拦截 dishes='+S.dishes.length+' toast='+toast()}})()`);
 await run('T059-price-round',`(async()=>{${H}
  q('#de-name').value='FA小数价菜';q('#de-price').value='12.345';
  q('#de-member').value='10.005';q('#de-img-url').value='';
  clickAct('dish-save');await sleep(500);
  const d=S.dishes.find(x=>x.name==='FA小数价菜');
  return{pass:!!d&&d.price===12.35&&Math.round(d.price*100)===1235,
   info:'price='+(d&&d.price)+' member='+(d&&d.member)+' 分='+(d&&d.price*100)}})()`);
 await run('T069-ext-img',`(async()=>{${H}
  const d=S.dishes.find(x=>x.name==='FA小数价菜');
  d.img='https://example.invalid/fa.jpg';
  const html=dishGrid(d.cat,'','add-dish',null);
  const missing=missingDishImages().filter(x=>x.name==='FA小数价菜');
  view='store';render();await sleep(600);
  const box=q('#missingImgBox');
  return{pass:html.includes('dish-img-missing')&&html.includes('图片已失效')&&missing.length===1&&!!box&&box.innerText.includes('FA小数价菜'),
   info:'占位='+(html.includes('dish-img-missing'))+' 缺图清单='+JSON.stringify(missing)+' 设置页清单框='+!!box}})()`);
 await A.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim().startsWith('菜品设置'));if(b)b.click();return !!b})()`);
 await sleep(400);
 await A.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='菜品列表');if(b)b.click();return !!b})()`);
 await sleep(600);
 await shot('FA-R009-missing-img.png','#missingImgBox');
 await run('R009-dscj-img-missing',`(async()=>{${H}
  const d=S.dishes.find(x=>x.name==='FA小数价菜');
  d.img='dscj-img://'+'a'.repeat(64)+'.png';
  window.dscjDb=window.dscjDb||{};const orig=window.dscjDb.imageData;
  window.dscjDb.imageData=()=>null;window._missingImgCache=null;
  const missing=missingDishImages().filter(x=>x.name==='FA小数价菜');
  const html=dishGrid(d.cat,'','add-dish',null);
  if(orig)window.dscjDb.imageData=orig;else delete window.dscjDb.imageData;
  window._missingImgCache=null;d.img='';
  return{pass:missing.length===1&&/本机图片文件丢失/.test(missing[0].why)&&html.includes('onerror'),
   info:JSON.stringify(missing)+' onerror占位='+html.includes('onerror')}})()`);

 /* T146 归档分页 */
 await run('T146-archive-page',`(async()=>{${H}
  const bak=S.bills.slice();
  S.bills=[];
  window.dscjDb=window.dscjDb||{};const origBP=window.dscjDb.bigPage;
  const all=Array.from({length:1600},(_,i)=>({id:'FAARC-'+i,date:'2025-01-01',time:'10:00',paid:10,method:'现金',label:'A1',items:[]}));
  window.dscjDb.bigPage=(key,kind,opts)=>{
   if(opts.archive)return{ok:true,total:1600,rows:all.slice(opts.offset,opts.offset+opts.limit)};
   return{ok:true,total:0,rows:[]}};
  const added=billDbQuery('2025-01-01','2025-12-31');
  const info=window._billDbQueryInfo;
  const sum=S.bills.reduce((a,b)=>a+b.paid,0);
  const pass=S.bills.length===1600&&added===1600&&info.total===1600&&info.fetched===1600&&sum===16000;
  S.bills=bak;if(origBP)window.dscjDb.bigPage=origBP;else delete window.dscjDb.bigPage;
  return{pass,info:'内存单数=1600? added='+added+' info='+JSON.stringify(info)+' 金额和='+sum}})()`);

 /* T157/T159 主收银 */
 await run('T157-missing-sign',`(async()=>{${H}
  const c=ensurePayCfg();const bak={signType:c.signType,secret:c.secret,mchId:c.mchId};
  c.signType='md5';c.secret='fa-secret';c.mchId='MCH-FA';
  const noSign=payVerifyResponse({status:'paid',mchId:'MCH-FA',currency:'CNY',amountFen:8000});
  const good={status:'paid',mchId:'MCH-FA',currency:'CNY',amountFen:8000};
  good.sign=paySign(good);
  const withSign=payVerifyResponse(good);
  c.signType='none';const noneSign=payVerifyResponse({status:'paid',mchId:'MCH-FA',currency:'CNY',amountFen:8000});
  Object.assign(c,bak);
  return{pass:/缺签名/.test(noSign)&&withSign===''&&noneSign==='',
   info:'缺签名拦='+noSign+' | 有签名放行='+(withSign==='')+' | 不签名模式放行='+(noneSign==='')}})()`);
 await run('T159-amount-missing',`(async()=>{${H}
  const c=ensurePayCfg();const bak={signType:c.signType,secret:c.secret,mchId:c.mchId};
  c.signType='md5';c.secret='fa-secret';c.mchId='MCH-FA';
  ensurePayCfg();S.payRecords=S.payRecords.filter(r=>r.outTradeNo!=='FA-OT-1');
  payRecordAdd({outTradeNo:'FA-OT-1',tradeNo:'',method:'wechat',amount:80,amountFen:8000,status:'待支付',label:'FA桌'});
  window.co={_payOrder:{outTradeNo:'FA-OT-1',amountFen:8000,amount:80,method:'wechat',methodName:'微信',tradeNo:''},label:'FA桌',method:'微信'};
  const d={status:'paid',mchId:'MCH-FA',currency:'CNY',outTradeNo:'FA-OT-1',tradeNo:'TR-FA'};
  d.sign=paySign(d);
  paySuccess(d);await sleep(300);
  const rec=payRecordsAll().find(r=>r.outTradeNo==='FA-OT-1');
  const pass=!window.co._payVerified&&rec.status==='金额异常待核对'&&/缺金额/.test(rec.note||'');
  window.co=null;Object.assign(c,bak);
  return{pass,info:'verified='+!!(window.co&&window.co._payVerified)+' rec='+JSON.stringify(rec)}})()`);

 /* T185 手动卡号 */
 await run('T185-manual-card',`(async()=>{${H}
  const m=S.members[0];const other=S.members[1];
  const oldNo=m.cardNo;
  const b=document.createElement('button');b.setAttribute('data-act','member-card');
  b.setAttribute('data-id',m.id);document.body.appendChild(b);b.click();b.remove();
  await sleep(500);
  const inp=q('#mc-new-cardno');
  let dupInfo='';
  if(inp&&other){inp.value=String(other.cardNo);clickAct('member-card-manual',m.id);await sleep(400);
   dupInfo='查重拦截='+(m.cardNo===oldNo)+' toast='+toast()}
  const inp2=q('#mc-new-cardno');
  if(inp2){inp2.value='900001';clickAct('member-card-manual',m.id);await sleep(500)}
  const led=(S.memberLedger||[]).some(x=>String(x.note||'').includes('900001'));
  const pass=!!inp&&m.cardNo==='900001'&&led;
  m.cardNo=oldNo;
  return{pass,info:'input='+!!inp+' '+dupInfo+' | 指定后卡号=900001 流水='+led}})()`);
 await shot('FA-T185-manual-card.png','#mc-new-cardno');

 /* T181 平台对账 */
 await run('T181-recon',`(async()=>{${H}
  const bakRec=S.payRecords,bakArch=S.payRecordsArchive;
  S.payRecords=[
   {outTradeNo:'FA-P1',tradeNo:'TR1',method:'wechat',amount:80,amountFen:8000,status:'已支付',time:'2026-12-21 10:00',label:'A1'},
   {outTradeNo:'FA-P2',tradeNo:'TR2',method:'wechat',amount:50,amountFen:5000,status:'已支付',time:'2026-12-21 10:01',label:'A2'},
   {outTradeNo:'FA-P3',tradeNo:'TR3',method:'wechat',amount:30,amountFen:3000,status:'已支付',time:'2026-12-21 10:02',label:'A3'}];
  S.payRecordsArchive=[];
  const csv='商户订单号,平台交易号,金额,状态\\nFA-P1,TR1,80.00,成功\\nFA-P2,TR2,49.00,成功\\nFA-PX,TRX,20.00,成功';
  const r=payReconcileCsv(csv);
  const kinds=r.diffs.map(d=>d.kind).join(',');
  const html=payGatewayCardHtml();
  const pass=r.ok&&r.total===3&&r.matched===1&&r.diffCount===3
   &&kinds.includes('金额不一致')&&kinds.includes('平台有本地无')&&kinds.includes('本地有平台无')
   &&html.includes('平台账单对账')&&html.includes('pay-recon-file')&&html.includes('差异 3 笔');
  const info='total='+r.total+' matched='+r.matched+' diff='+r.diffCount+' kinds='+kinds;
  window._faReconBak={bakRec,bakArch};
  return{pass,info}})()`);
 await run('T181-recon-ui',`(async()=>{${H}
  view='system';render();await sleep(800);
  const card=q('#payGatewayCard');
  if(card)card.scrollIntoView();
  return{pass:!!card&&!!q('#pay-recon-file')&&!!q('#payReconBox'),
   info:'card='+!!card+' file='+!!q('#pay-recon-file')+' box='+!!q('#payReconBox')}})()`);
 await A.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim().startsWith('支付设置'));if(b)b.click();return !!b})()`);
 await sleep(400);
 await A.ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='真支付');if(b)b.click();return !!b})()`);
 await sleep(700);
 await shot('FA-T181-recon.png','#payReconBox');
 await A.ev(`(()=>{const b=window._faReconBak;if(b){S.payRecords=b.bakRec;S.payRecordsArchive=b.bakArch}return 1})()`);

 /* T108 双页 */
 const newTarget=await (await fetch(
  'http://127.0.0.1:19501/json/new?about:blank',{method:'PUT'})).json();
 const B=await mkClient(newTarget);
 await B.send('Page.navigate',{url});
 for(let i=0;i<30;i++){await sleep(500);try{if(await B.ev(`typeof S!=='undefined'&&!!S.tables`))break}catch(e){}}
 await sleep(1500);
 const tId=await A.ev(`(async()=>{${H}
  const t=S.tables.filter(x=>x.type==='散台')[0]||S.tables[0];
  t.status='busy';t.people=2;t.openedAt='11:00';
  t.order=[{key:'fa-t108-base',dishId:'',name:'回锅肉',price:42,qty:1,status:'sent'}];
  const ok=flushSave();await sleep(700);return t.id})()`);
 await B.send('Page.reload');await sleep(4500);
 const bBase=await B.ev(`(()=>{const t=S.tables.find(x=>x.id===${JSON.stringify(tId)});
  return{order:t?t.order.map(i=>i.name):null,rev:S._rev,lastRev:(typeof _lastRev!=='undefined'?_lastRev:null),writer:_writerId,rkey:localStorage.getItem('pcpos_test_v1_rev')}})()`);
 console.log('T108 B base',JSON.stringify(bBase));
 await A.ev(`(async()=>{${H}
  const t=S.tables.find(x=>x.id===${JSON.stringify(tId)});
  t.order.push({key:'fa-t108-a',dishId:'',name:'冰粉',price:10,qty:1,status:'sent'});
  const ok=flushSave();await sleep(700);return{ok,rev:S._rev,lastRev:_lastRev,writer:_writerId,rkey:localStorage.getItem('pcpos_test_v1_rev'),order:t.order.map(i=>i.name),toast:toast()}})()`)
  .then(r=>console.log('T108 A saved',JSON.stringify(r)));
 const t108b=await B.ev(`(async()=>{${H}
  const t=S.tables.find(x=>x.id===${JSON.stringify(tId)});
  const pre={rev:S._rev,lastRev:_lastRev,rkey:localStorage.getItem('pcpos_test_v1_rev')};
  t.order.push({key:'fa-t108-b',dishId:'',name:'麻婆豆腐',price:28,qty:1,status:'sent'});
  const ok=flushSave();await sleep(900);
  return{pre,flushOk:ok,order:t.order.map(i=>i.name),toast:toast(),
   banner:!!document.getElementById('save-conflict-banner'),
   bannerText:(document.getElementById('save-conflict-banner')||{}).innerText||''}})()`);
 console.log('T108 B save',JSON.stringify(t108b));
 await shot('FA-T108-conflict.png','#toast',B);
 await A.send('Page.reload');await sleep(4500);
 const t108final=await A.ev(`(()=>{const t=S.tables.find(x=>x.id===${JSON.stringify(tId)});
  return t?t.order.map(i=>i.name):null})()`);
 const t108pass=!!t108final&&t108final.includes('冰粉')
   &&(t108final.includes('麻婆豆腐')||t108b.banner);
 results.push({name:'T108-dual-add',pass:t108pass,
  info:'B='+JSON.stringify(t108b)+' A重载最终='+JSON.stringify(t108final)});
 console.log(t108pass?'PASS':'FAIL','T108-dual-add',results[results.length-1].info);

 console.log('\nSUMMARY',results.filter(r=>r.pass).length,'/',results.length,
  'pageerrors A='+A.errors.length+' B='+B.errors.length,
  JSON.stringify(A.errors.slice(0,3)));
 fs.writeFileSync(path.join(__dirname,'FA-ui-result.json'),
  JSON.stringify({results,errorsA:A.errors,errorsB:B.errors},null,1));
 A.ws.close();B.ws.close();chrome.kill();
}
main().catch(e=>{console.error(e);chrome.kill();process.exit(1)});
