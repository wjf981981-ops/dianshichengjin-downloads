'use strict';
/* FB CDP: T319/T310/T360 真加载 index.html, 端口19511, 独立profile, 截图画圈 */
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const PORT=19511, PROFILE='/tmp/FB-profile-19511';
const SHOTS=path.join(__dirname,'shots');fs.mkdirSync(SHOTS,{recursive:true});
fs.rmSync(PROFILE,{recursive:true,force:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function launch(url){
 const exe=path.join(os.homedir(),'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
 const proc=spawn(exe,['--no-sandbox','--disable-gpu','--window-size=1400,950',
  '--remote-debugging-port='+PORT,'--user-data-dir='+PROFILE,url],{stdio:'ignore'});
 let targets=null;
 for(let i=0;i<80;i++){try{const r=await fetch('http://127.0.0.1:'+PORT+'/json/list');targets=await r.json();if(targets.length)break}catch(e){}
  await sleep(250);}
 const page=targets.find(t=>t.type==='page');
 const ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
 let id=0;const pend=new Map();const events=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);
  if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)}else events.push(d)};
 const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,res);
  ws.send(JSON.stringify({id:i,method,params}))});
 await send('Runtime.enable');await send('Page.enable');
 const ev=async expr=>{const r=await send('Runtime.evaluate',
   {expression:expr,awaitPromise:true,returnByValue:true});
  if(r.result.exceptionDetails)throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,3000));
  return r.result.result.value};
 const errors=()=>events.filter(e=>e.method==='Runtime.exceptionThrown')
  .map(e=>((e.params.exceptionDetails.exception||{}).description||e.params.exceptionDetails.text||'').slice(0,300));
 const shot=async(name,circleExpr)=>{
  if(circleExpr)await ev(`(()=>{const el=${circleExpr};if(!el)return 'no-el';
   el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();
   const d=document.createElement('div');d.className='fb-circle';
   d.style.cssText='position:fixed;z-index:99999;pointer-events:none;border:4px solid #e11;'
    +'border-radius:14px;left:'+(r.left-8)+'px;top:'+(r.top-8)+'px;width:'+(r.width+8)
    +'px;height:'+(r.height+8)+'px;box-shadow:0 0 0 3px rgba(255,255,255,.7)';
   document.body.appendChild(d);return r.width+'x'+r.height})()`);
  await sleep(350);
  const r=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(SHOTS,name),Buffer.from(r.result.data,'base64'));
  await ev(`document.querySelectorAll('.fb-circle').forEach(e=>e.remove())`);
  console.log('SHOT',name);};
 return {ev,send,errors,shot,close:()=>{try{ws.close()}catch(e){}proc.kill()}};
}
const PAGE_FN=`(() => {
 const out=[];const chk=(id,n,c,x)=>out.push({id:id,n:n,ok:!!c,x:x===undefined?'':String(x)});
 const msgs=[];window.__fbMsgs=msgs;const _origToast=window.toast;
 window.toast=m=>{msgs.push(String(m));_origToast(m)};
 window.confirm=()=>true;
 const el=a=>({getAttribute:k=>(a||{})[k]||null,closest:()=>null});
 const mk=(id,val)=>{let e=document.getElementById(id);
   if(!e){e=document.createElement('input');e.id=id;document.body.appendChild(e)}
   if(e.type==='checkbox')e.checked=!!val;else e.value=val;return e};
 const future='2099-01-01';
 ensureStockCfg();S.stockRules.approveAmt=100000;S.stockRules.allowNegative=false;
 S.inventory=S.inventory.filter(i=>i.name!=='FB肉');
 const inv={id:uid('s'),name:'FB肉',cat:'肉类',qty:0,unit:'斤',warn:0,cost:10,
  supplier:'',expire:future,location:'',warehouse:'后厨仓',buyUnit:'斤',buyRate:1,
  shelfDays:30,maxQty:0,loss:0,batches:[]};
 S.inventory.unshift(inv);window.__fbInv=inv;
 S.purchaseOrders=S.purchaseOrders.filter(p=>String(p.no||'').indexOf('FB')!==0);
 const mkPO=(no,qty,price)=>{const p={id:uid('po'),no:no,supplier:'供A',
   status:'待到货',payStatus:'未付',createdAt:localToday(),
   items:[{name:'FB肉',qty:qty,unit:'斤',price:price}]};
  S.purchaseOrders.unshift(p);return p};
 window.__fbMkPO=mkPO;
 const receive=(po,ok,rej,price,close)=>{mk('por-by','验收员');mk('por-wh','后厨仓');
  mk('por-qty-0',ok);mk('por-rej-0',rej);mk('por-price-0',price);
  const c=mk('por-close',false);c.type='checkbox';c.checked=!!close;
  handlePoAct('po-receive-do',el(),po.id)};
 window.__fbReceive=receive;
 /* T319 零应付 */
 const poZero=mkPO('FB-ZERO',10,10);
 mk('pop-amt',50);handlePoAct('po-pay-do',el(),poZero.id);
 chk('T319','零应付付款拦截不变已付有提示',
   poZero.payStatus==='未付'&&!(poZero.payAmt>0)&&!(poZero.payments||[]).length
   &&/不能付款/.test(msgs.slice(-1)[0]||''),
   'payStatus='+poZero.payStatus+' payAmt='+poZero.payAmt+' msg='+msgs.slice(-1));
 const po319=mkPO('FB-319',10,10);receive(po319,6,0,10,false);
 mk('pop-amt',0);handlePoAct('po-pay-do',el(),po319.id);
 chk('T319','应付60付0拦截提示填金额',po319.payStatus==='未付'&&!(po319.payAmt>0)
   &&/大于0/.test(msgs.slice(-1)[0]||''),po319.payStatus+' msg='+msgs.slice(-1));
 mk('pop-amt',60);handlePoAct('po-pay-do',el(),po319.id);
 chk('T319','应付60付60已付(回归)',po319.payStatus==='已付'&&po319.payAmt===60,
   po319.payStatus+'/'+po319.payAmt);
 mk('pop-amt',10);handlePoAct('po-pay-do',el(),po319.id);
 chk('T319','付清再付拦截不重复记账',(po319.payments||[]).length===1
   &&/已付清/.test(msgs.slice(-1)[0]||''),'payments='+(po319.payments||[]).length+' msg='+msgs.slice(-1));
 /* T310 关闭剩余 */
 const po310=mkPO('FB-310',10,10);const q0=inv.qty;receive(po310,4,1,10,false);
 chk('T310','前置部分到货收4拒1库存+4',po310.status==='部分到货'&&inv.qty===q0+4,
   po310.status+'/qty'+inv.qty);
 const msgN=msgs.length;handlePoAct('po-cancel',el(),po310.id);
 chk('T310','部分到货关闭剩余=已到货closedQty5不记拒收有提示',
   po310.status==='已到货'&&po310.items[0].closedQty===5
   &&po310.items[0].rejectedQty===1&&inv.qty===q0+4
   &&poReceivedAmount(po310)===40&&msgs.length>msgN&&/关闭剩余/.test(msgs.slice(-1)[0]),
   po310.status+'/closed'+po310.items[0].closedQty+'/rej'+po310.items[0].rejectedQty
   +'/应付'+poReceivedAmount(po310)+' msg='+msgs.slice(-1));
 handlePoAct('po-cancel',el(),po310.id);
 chk('T310','已到货再取消有提示不静默',po310.status==='已到货'
   &&/不能取消/.test(msgs.slice(-1)[0]||''),msgs.slice(-1));
 const po310a=mkPO('FB-310A',5,10);handlePoAct('po-cancel',el(),po310a.id);
 chk('T310','待到货取消仍可(回归)',po310a.status==='已取消',po310a.status);
 /* T360 调拨/配送撤销 */
 S.storeAccounts=[{storeName:'一店'},{storeName:'二店'}];
 const sp=spEnsure();
 const clickSact=(act,v)=>{const b=document.createElement('button');
   b.setAttribute('data-sact',act);if(v)b.setAttribute('data-v',v);
   document.body.appendChild(b);b.click();b.remove()};
 window.__fbClickSact=clickSact;
 const setStock=(itemId,wh,qty)=>{sp.batches=sp.batches.filter(b=>!(b.itemId===itemId&&b.whId===wh));
   if(qty>0)sp.batches.push({id:uid('bt'),itemId:itemId,whId:wh,qty:qty,
     prodDate:localToday(),expDate:future,inDate:localToday(),unitPrice:10,source:'FB测试'})};
 const C=id=>spCentralWh(spItem(id)), ST=s=>spStoreWh(s);
 const stock=(id,wh)=>Math.round(spStock(id,wh,true)*1000)/1000;
 window.__fbSp={sp,setStock,C,ST,stock};
 setStock('i11',C('i11'),20);
 const tr1={id:uid('tr'),no:'FB-TR1',fromWh:C('i11'),toWh:ST('一店'),
   items:[{itemId:'i11',qty:3}],status:'待确认',t:localToday()};
 sp.transfers.unshift(tr1);
 spTab='transfer';const trHtml=vSupply();
 chk('T360','调拨页待确认有取消调拨入口',/tr-cancel/.test(trHtml)&&/取消调拨/.test(trHtml));
 clickSact('tr-cancel',tr1.id);
 chk('T360','待确认调拨取消不动库存',tr1.status==='已取消'&&stock('i11',C('i11'))===20,
   tr1.status+'/central'+stock('i11',C('i11'))+' msg='+msgs.slice(-1));
 const tr2={id:uid('tr'),no:'FB-TR2',fromWh:C('i11'),toWh:ST('一店'),
   items:[{itemId:'i11',qty:5}],status:'待确认',t:localToday()};
 sp.transfers.unshift(tr2);clickSact('tr-out',tr2.id);
 chk('T360','前置已调出扣5',tr2.status==='已调出'&&stock('i11',C('i11'))===15,
   tr2.status+'/central'+stock('i11',C('i11')));
 clickSact('tr-cancel',tr2.id);
 chk('T360','已调出撤销退回原仓',tr2.status==='已取消'&&stock('i11',C('i11'))===20,
   tr2.status+'/central'+stock('i11',C('i11'))+' msg='+msgs.slice(-1));
 clickSact('tr-cancel',tr2.id);
 chk('T360','已取消调拨再撤销拦截提示',tr2.status==='已取消'
   &&stock('i11',C('i11'))===20&&/不能撤销/.test(msgs.slice(-1)[0]||''),msgs.slice(-1));
 /* 配送中异常终止 */
 const ord1={id:uid('od'),no:'FB-OD1',store:'一店',status:'配送中',
   items:[{itemId:'i11',qty:10,sent:4}],timeline:[]};
 sp.orders.unshift(ord1);spConsume('i11',C('i11'),4);
 spTab='orders';const odHtml=vSupply();
 chk('T360','订货页配送中有异常终止入口',/异常终止·退回中央仓/.test(odHtml));
 spTab='logistics';const lgHtml=vSupply();
 chk('T360','物流页配送中有异常终止入口',/异常终止·退回中央仓/.test(lgHtml));
 clickSact('order-cancel',ord1.id);
 chk('T360','配送中异常终止退回中央仓留痕',ord1.status==='已取消'
   &&stock('i11',C('i11'))===20
   &&JSON.stringify(ord1.timeline).indexOf('退回中央仓')>=0,
   ord1.status+'/central'+stock('i11',C('i11'))+' tl='+JSON.stringify(ord1.timeline)+' msg='+msgs.slice(-1));
 const ord2={id:uid('od'),no:'FB-OD2',store:'一店',status:'已签收',
   items:[{itemId:'i11',qty:1,sent:1}],timeline:[]};
 sp.orders.unshift(ord2);clickSact('order-cancel',ord2.id);
 chk('T360','已签收禁撤销有提示',ord2.status==='已签收'
   &&/不能撤销/.test(msgs.slice(-1)[0]||''),ord2.status+' msg='+msgs.slice(-1));
 const ord3={id:uid('od'),no:'FB-OD3',store:'一店',status:'已确认',
   items:[{itemId:'i11',qty:1}],timeline:[]};
 sp.orders.unshift(ord3);clickSact('order-cancel',ord3.id);
 chk('T360','已确认可取消',ord3.status==='已取消',ord3.status);
 if(typeof flushSave==='function')flushSave();else save();
 return {out:out,msgs:msgs.slice(-5),
  snap:{invQty:inv.qty,po310:po310.status+'/'+po310.items[0].closedQty,
   poZero:poZero.payStatus,central:stock('i11',C('i11'))}};
})()`;
(async()=>{
 const c=await launch('file://'+path.join(os.homedir(),'workspace/.dscj-build/app/index.html'));
 await sleep(3500);
 const ready=await c.ev("typeof S!=='undefined'&&typeof handlePoAct==='function'&&typeof spEnsure==='function'");
 if(!ready){console.log('PAGE_NOT_READY',c.errors().slice(0,3));c.close();process.exit(2)}
 const res=await c.ev(PAGE_FN);
 for(const r of res.out)console.log(r.ok?'PASS':'FAIL',r.id,r.n,'|',r.x);
 console.log('SNAP',JSON.stringify(res.snap));
 /* 登录门绕过: 测试店会话(仅探针profile) */
 await c.ev(`(()=>{testMode=true;try{sessionStorage.setItem('dscj_test_mode','1')}catch(e){}
   ensureTestStore();setMerchantSession(S.storeAccounts[0]);render();
   return merchantLoggedStore()&&merchantLoggedStore().storeName})()`);
 await sleep(500);
 /* 截图1: T310 关闭剩余按钮 */
 await c.ev(`(()=>{const po=window.__fbMkPO('FB-SHOT310',10,10);
   window.__fbReceive(po,4,0,10,false);window.__fbShotPo=po;
   view='stock';stockTab='buy';render();document.querySelector('#view').innerHTML=vStock();return po.status})()`);
 await sleep(600);
 await c.shot('FB-T310-close-rest.png',
   `[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='关闭剩余')`);
 await c.ev(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='关闭剩余').click()`);
 await sleep(500);
 const after310=await c.ev(`window.__fbShotPo.status+'/'+window.__fbShotPo.items[0].closedQty+' toast='+document.getElementById('toast').textContent`);
 console.log('T310-SHOT-AFTER',after310);
 await c.shot('FB-T310-closed-toast.png',`document.getElementById('toast')`);
 /* 截图2: T319 零应付付款弹窗拦截 */
 await c.ev(`(()=>{const po=window.__fbMkPO('FB-SHOTZERO',10,10);
   window.__fbReceive(po,0,5,10,false);window.__fbShotZero=po;
   view='stock';stockTab='buy';render();document.querySelector('#view').innerHTML=vStock();
   const b=[...document.querySelectorAll('button')].find(x=>x.getAttribute('data-act')==='po-pay'&&x.getAttribute('data-id')===po.id);
   if(b)b.click();const a=document.getElementById('pop-amt');if(a)a.value='50';
   return po.status+'/'+poReceivedAmount(po)})()`);
 await sleep(600);
 await c.shot('FB-T319-zero-pay-modal.png',
   `document.querySelector('[data-act="po-pay-do"]')`);
 await c.ev(`document.querySelector('[data-act="po-pay-do"]').click()`);
 await sleep(500);
 const after319=await c.ev(`window.__fbShotZero.payStatus+' toast='+document.getElementById('toast').textContent`);
 console.log('T319-SHOT-AFTER',after319);
 await c.shot('FB-T319-zero-pay-blocked.png',`document.getElementById('toast')`);
 await c.ev(`closeModal()`);
 /* 截图3: T360 调拨取消 + 配送异常终止 */
 await c.ev(`(()=>{const sp=spEnsure();
   sp.transfers.unshift({id:uid('tr'),no:'FB-SHOTTR',fromWh:window.__fbSp.C('i11'),
    toWh:window.__fbSp.ST('一店'),items:[{itemId:'i11',qty:2}],status:'待确认',t:localToday()});
   sp.orders.unshift({id:uid('od'),no:'FB-SHOTOD',store:'一店',status:'配送中',
    items:[{itemId:'i11',qty:2,sent:2}],timeline:[]});
   view='group';grpTab='supply';spTab='transfer';render();document.querySelector('#view').innerHTML=vSupply();return true})()`);
 await sleep(600);
 await c.shot('FB-T360-transfer-cancel.png',
   `[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='取消调拨')`);
 await c.ev(`spTab='orders';document.querySelector('#view').innerHTML=vSupply()`);
 await sleep(600);
 await c.shot('FB-T360-delivery-terminate.png',
   `[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='异常终止·退回中央仓')`);
 /* 刷新持久化 */
 await c.ev(`flushSave()`);
 await sleep(800);
 await c.send('Page.reload',{ignoreCache:true});
 await sleep(3500);
 const re=await c.ev(`(()=>{const po=no=>(S.purchaseOrders||[]).find(p=>p.no===no);
   const sp=S.supply||{};const tr=no=>(sp.transfers||[]).find(t=>t.no===no);
   const od=no=>(sp.orders||[]).find(o=>o.no===no);
   return {po310:po('FB-310')&&(po('FB-310').status+'/'+po('FB-310').items[0].closedQty),
    poZero:po('FB-ZERO')&&po('FB-ZERO').payStatus,
    po319:po('FB-319')&&(po('FB-319').payStatus+'/'+po('FB-319').payAmt),
    tr2:tr('FB-TR2')&&tr('FB-TR2').status,od1:od('FB-OD1')&&od('FB-OD1').status}})()`);
 console.log('RELOAD',JSON.stringify(re));
 const reloadOk=re.po310==='已到货/5'&&re.poZero==='未付'&&re.po319==='已付/60'
   &&re.tr2==='已取消'&&re.od1==='已取消';
 console.log(reloadOk?'PASS':'FAIL','RELOAD','刷新后一致');
 console.log('pageerrors='+c.errors().length,c.errors().slice(0,3));
 fs.writeFileSync(path.join(__dirname,'FB-cdp-result.json'),
   JSON.stringify({out:res.out,snap:res.snap,reload:re,reloadOk,after310,after319,pageerrors:c.errors()},null,1));
 c.close();
 const fails=res.out.filter(x=>!x.ok).length+(reloadOk?0:1);
 console.log('TOTAL',res.out.filter(x=>x.ok).length+(reloadOk?1:0),'PASS /',fails,'FAIL');
 process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
