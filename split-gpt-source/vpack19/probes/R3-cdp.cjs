'use strict';
/* R3 CDP: G10+G11 真加载 index.html, 端口19421, 独立profile */
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const PORT=19421, PROFILE='/tmp/R3-profile-19421';
fs.rmSync(PROFILE,{recursive:true,force:true});
async function launch(url){
 const exe=path.join(os.homedir(),'.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell');
 const proc=spawn(exe,['--no-sandbox','--disable-gpu','--window-size=1400,950',
  '--remote-debugging-port='+PORT,'--user-data-dir='+PROFILE,url],{stdio:'ignore'});
 let targets=null;
 for(let i=0;i<80;i++){try{const r=await fetch('http://127.0.0.1:'+PORT+'/json/list');targets=await r.json();if(targets.length)break}catch(e){}
  await new Promise(r=>setTimeout(r,250));}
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
 return {ev,send,errors,close:()=>{try{ws.close()}catch(e){}proc.kill()}};
}
const PAGE_FN=`(() => {
 const out=[];const chk=(id,n,c,x)=>out.push({id:id,n:n,ok:!!c,x:x===undefined?'':String(x)});
 const msgs=[];window.toast=m=>msgs.push(String(m));
 const _render=window.render;window.render=()=>{};
 const _close=window.closeModal;window.closeModal=()=>{};window.confirm=()=>true;
 const el=a=>({getAttribute:k=>(a||{})[k]||null,closest:()=>null});
 const mk=(id,val)=>{let e=document.getElementById(id);
   if(!e){e=document.createElement('input');e.id=id;document.body.appendChild(e)}
   if(e.type==='checkbox')e.checked=!!val;else e.value=val;return e};
 const future='2099-01-01';
 ensureStockCfg();S.stockRules.approveAmt=1000;S.stockRules.allowNegative=false;
 S.stockRules.costMode='加权平均';
 /* 独立原料 */
 S.inventory=S.inventory.filter(i=>i.name!=='R3肉');
 const inv={id:uid('s'),name:'R3肉',cat:'肉类',qty:0,unit:'斤',warn:0,cost:10,
  supplier:'',expire:future,location:'',warehouse:'后厨仓',buyUnit:'斤',buyRate:1,
  shelfDays:30,maxQty:0,loss:0,batches:[]};
 S.inventory.unshift(inv);
 S.purchaseOrders=S.purchaseOrders.filter(p=>String(p.no||'').indexOf('R3')!==0);
 const mkPO=(no,qty,price,sup)=>{const p={id:uid('po'),no:no,supplier:sup||'供A',
   status:'待到货',payStatus:'未付',createdAt:localToday(),
   items:[{name:'R3肉',qty:qty,unit:'斤',price:price}]};
  S.purchaseOrders.unshift(p);return p};
 const receive=(po,ok,rej,price,close)=>{mk('por-by','验收员');mk('por-wh','后厨仓');
  mk('por-qty-0',ok);mk('por-rej-0',rej);mk('por-price-0',price);
  const c=mk('por-close',false);c.type='checkbox';c.checked=!!close;
  handlePoAct('po-receive-do',el(),po.id)};
 const ledgerFor=no=>S.stockLedger.filter(x=>String(x.note||'').indexOf(no)>=0);
 /* T309 修改 */
 const po309=mkPO('R3-309',10,10,'供A');
 document.body.insertAdjacentHTML('beforeend',
  '<div id="poRows"><div class="po-item"><select class="po-name"><option selected>R3肉（剩0斤）</option></select>'
  +'<input class="po-qty" value="12"><input class="po-price" value="11"></div></div>');
 mk('po-sup2','供B');mk('po-docname','采购单');mk('po-arrive',future);
 handlePoAct('po-edit-save',el(),po309.id);
 chk('T309','改量12改价11改供应商供B',po309.items[0].qty===12&&po309.items[0].price===11&&po309.supplier==='供B'&&po309.status==='待到货',JSON.stringify(po309.items)+po309.supplier+'/'+po309.status);
 document.querySelector('#poRows .po-qty').value='200';
 document.querySelector('#poRows .po-price').value='10';
 handlePoAct('po-edit-save',el(),po309.id);
 chk('T309','改后超审批线回申请待审批',po309.status==='申请待审批',po309.status);
 const qBefore=inv.qty;receive(po309,1,0,10,false);
 chk('T309','待审批禁验收不入库',inv.qty===qBefore&&po309.status==='申请待审批',inv.qty+'/'+po309.status+' msg='+msgs.slice(-1));
 /* 已到货禁改 (用312单稍后) */
 /* T312 部分补收 + T319/T320 共用单: 10@10 */
 const po312=mkPO('R3-312',10,10);
 chk('T319','未到货应付0',poReceivedAmount(po312)===0,poReceivedAmount(po312));
 receive(po312,4,0,10,false);
 chk('T312','先收4部分到货库存+4',po312.status==='部分到货'&&inv.qty===4,po312.status+'/qty'+inv.qty);
 receive(po312,6,0,10,false);
 const led312=ledgerFor('R3-312');
 chk('T312','补6已到货库存10验收2批流水100',
   po312.status==='已到货'&&inv.qty===10&&(po312.acceptances||[]).length===2
   &&led312.reduce((t,x)=>t+x.qty,0)===10&&led312.reduce((t,x)=>t+x.amt,0)===100,
   po312.status+'/qty'+inv.qty+'/acc'+(po312.acceptances||[]).length+'/led'+JSON.stringify(led312.map(x=>[x.qty,x.amt])));
 receive(po312,1,0,10,false);
 chk('T312','收满再验收拦截不重复入库',inv.qty===10,inv.qty+' msg='+msgs.slice(-1));
 /* T309 已到货禁改 */
 document.querySelector('#poRows .po-qty').value='99';
 handlePoAct('po-edit-save',el(),po312.id);
 chk('T309','已到货禁改量',po312.items[0].qty===10,po312.items[0].qty+' msg='+msgs.slice(-1));
 /* T319/T320 */
 chk('T319','已到货应付100未付',poReceivedAmount(po312)===100&&po312.payStatus==='未付',poReceivedAmount(po312)+'/'+po312.payStatus);
 mk('pop-amt',40);handlePoAct('po-pay-do',el(),po312.id);
 chk('T320','付40部分已付流水40',po312.payAmt===40&&po312.payStatus==='部分已付'
   &&(po312.payments||[]).length===1&&po312.payments[0].amt===40,
   po312.payAmt+'/'+po312.payStatus+'/'+JSON.stringify(po312.payments));
 mk('pop-amt',-5);handlePoAct('po-pay-do',el(),po312.id);
 chk('T320','负付款不扣减',po312.payAmt===40&&(po312.payments||[]).length===1,po312.payAmt+' msg='+msgs.slice(-1));
 mk('pop-amt',999);handlePoAct('po-pay-do',el(),po312.id);
 chk('T320','超付封顶100已付',po312.payAmt===100&&po312.payStatus==='已付',po312.payAmt+'/'+po312.payStatus);
 const payN=(po312.payments||[]).length;
 mk('pop-amt',10);handlePoAct('po-pay-do',el(),po312.id);
 chk('T320','付清再付不重复记账',po312.payAmt===100&&(po312.payments||[]).length===payN,po312.payAmt+'/payments'+(po312.payments||[]).length+' msg='+msgs.slice(-1));
 /* T319 部分到货应付 + 零应付付款假成功探针 */
 const po319=mkPO('R3-319',10,10);receive(po319,6,0,10,false);
 chk('T319','部分到货6应付60',poReceivedAmount(po319)===60&&po319.status==='部分到货',poReceivedAmount(po319)+'/'+po319.status);
 const poZero=mkPO('R3-ZERO',10,10);
 mk('pop-amt',50);handlePoAct('po-pay-do',el(),poZero.id);
 chk('T319','零应付付款不假成功(应付0不应变已付)',!(poReceivedAmount(poZero)===0&&poZero.payStatus==='已付'),
   '应付'+poReceivedAmount(poZero)+' payStatus='+poZero.payStatus+' payAmt='+poZero.payAmt+' msg='+msgs.slice(-1));
 /* T310 取消 */
 const po310a=mkPO('R3-310A',5,10);handlePoAct('po-cancel',el(),po310a.id);
 chk('T310','待到货取消=已取消',po310a.status==='已取消',po310a.status);
 const po310b=mkPO('R3-310B',10,10);const q310=inv.qty;receive(po310b,4,0,10,false);
 const msgN=msgs.length;handlePoAct('po-cancel',el(),po310b.id);
 chk('T310','部分到货可取消/关闭剩余',po310b.status!=='部分到货',
   'status='+po310b.status+' inv+'+(inv.qty-q310)+' cancelToast='+(msgs.length>msgN?msgs.slice(-1):'(无提示)'));
 /* T314 拒收 */
 const po314=mkPO('R3-314',10,10);const q314=inv.qty;
 receive(po314,7,3,10,false);
 chk('T314','合格7拒3部分到货应付70库存+7',po314.status==='部分到货'&&poReceivedAmount(po314)===70&&inv.qty===q314+7,
   po314.status+'/应付'+poReceivedAmount(po314)+'/qty+'+(inv.qty-q314));
 receive(po314,3,0,10,false);
 chk('T314','补送3后已到货应付100',po314.status==='已到货'&&poReceivedAmount(po314)===100&&inv.qty===q314+10,
   po314.status+'/应付'+poReceivedAmount(po314)+'/qty+'+(inv.qty-q314));
 const po314b=mkPO('R3-314B',5,10);const q314b=inv.qty;
 receive(po314b,0,5,10,true);
 chk('T314','全拒关闭=已拒收应付0不入库',po314b.status==='已拒收'&&poReceivedAmount(po314b)===0&&inv.qty===q314b,
   po314b.status+'/应付'+poReceivedAmount(po314b)+'/qty'+inv.qty);
 const po314c=mkPO('R3-314C',10,10);receive(po314c,7,3,10,true);
 chk('T314','拒收勾关闭剩余=已到货应付70',po314c.status==='已到货'&&poReceivedAmount(po314c)===70,
   po314c.status+'/应付'+poReceivedAmount(po314c));
 /* T329 删除保护 */
 handlePoAct('po-del',el(),po312.id);
 chk('T329','已到货已付100禁删',S.purchaseOrders.some(p=>p.id===po312.id),msgs.slice(-1));
 handlePoAct('po-del',el(),po319.id);
 chk('T329','部分到货禁删',S.purchaseOrders.some(p=>p.id===po319.id),msgs.slice(-1));
 const po329=mkPO('R3-329',5,10);handlePoAct('po-del',el(),po329.id);
 chk('T329','未到货未付可删',!S.purchaseOrders.some(p=>p.id===po329.id));
 /* ===== G11 中央厨房 ===== */
 S.storeAccounts=[{storeName:'一店'},{storeName:'二店'}];
 const sp=spEnsure();
 const clickSact=(act,v)=>{const b=document.createElement('button');
   b.setAttribute('data-sact',act);if(v)b.setAttribute('data-v',v);
   document.body.appendChild(b);b.click();b.remove()};
 const setStock=(itemId,wh,qty)=>{sp.batches=sp.batches.filter(b=>!(b.itemId===itemId&&b.whId===wh));
   if(qty>0)sp.batches.push({id:uid('bt'),itemId:itemId,whId:wh,qty:qty,
     prodDate:localToday(),expDate:future,inDate:localToday(),unitPrice:10,source:'R3测试'})};
 const C=id=>spCentralWh(spItem(id)), ST=s=>spStoreWh(s);
 const stock=(id,wh)=>Math.round(spStock(id,wh,true)*1000)/1000;
 /* T335/T345 修改+舍入 */
 const pr335={id:uid('pr'),date:localToday(),product:'高汤底料',itemId:'i12',qty:1,
   unit:'包',status:'计划中',stores:['一店'],uses:[{itemId:'i8',qty:0.1}]};
 sp.production.unshift(pr335);
 clickSact('prod-edit',pr335.id);
 const modalOk=!!document.getElementById('pr-qty');
 mk('pr-item','i12');mk('pr-qty',3);mk('pr-date','2026-12-25');
 document.querySelectorAll('input[name="pr-store"]').forEach(x=>{x.checked=(x.value==='一店'||x.value==='二店')});
 clickSact('prod-save',pr335.id);
 chk('T335','修改量3日期门店2家',modalOk&&pr335.qty===3&&pr335.date==='2026-12-25'&&pr335.stores.length===2,
   'modal='+modalOk+' qty'+pr335.qty+' date'+pr335.date+' stores'+pr335.stores.join(','));
 chk('T345','产3包用料0.21(非0.2)',pr335.uses[0].qty===0.21,pr335.uses[0].qty);
 /* T345 实际扣料: 改回1包生产 */
 clickSact('prod-edit',pr335.id);mk('pr-qty',1);
 document.querySelectorAll('input[name="pr-store"]').forEach(x=>{x.checked=(x.value==='一店')});
 clickSact('prod-save',pr335.id);
 chk('T345','产1包用料0.07(非0.1)',pr335.uses[0].qty===0.07,pr335.uses[0].qty);
 setStock('i8',C('i8'),10);setStock('i12',C('i12'),0);
 clickSact('prod-start',pr335.id);clickSact('prod-done',pr335.id);
 chk('T345','完成实扣冻鸡腿0.07成品+1',pr335.status==='已完成'&&stock('i8',C('i8'))===9.93&&stock('i12',C('i12'))===1,
   pr335.status+'/i8='+stock('i8',C('i8'))+'/i12='+stock('i12',C('i12')));
 clickSact('prod-edit',pr335.id);
 chk('T335','已完成禁改',msgs.slice(-1)[0].indexOf('不能修改')>=0,msgs.slice(-1));
 /* T336 取消/删除 */
 const pr336={id:uid('pr'),date:localToday(),product:'秘制红油',itemId:'i10',qty:2,
   unit:'桶',status:'计划中',stores:['一店'],uses:[{itemId:'i3',qty:3}]};
 sp.production.unshift(pr336);
 clickSact('prod-cancel',pr336.id);
 chk('T336','计划中取消=已取消',pr336.status==='已取消',pr336.status);
 clickSact('prod-del',pr336.id);
 chk('T336','已取消可删',!sp.production.some(p=>p.id===pr336.id));
 const pr336b={id:uid('pr'),date:localToday(),product:'秘制红油',itemId:'i10',qty:2,
   unit:'桶',status:'生产中',stores:['一店'],uses:[{itemId:'i3',qty:3}]};
 sp.production.unshift(pr336b);
 clickSact('prod-del',pr336b.id);
 chk('T336','生产中禁删',sp.production.some(p=>p.id===pr336b.id),msgs.slice(-1));
 clickSact('prod-cancel',pr336b.id);
 chk('T336','生产中可取消',pr336b.status==='已取消',pr336b.status);
 clickSact('prod-cancel',pr335.id);
 chk('T336','已完成禁取消',pr335.status==='已完成',pr335.status+' msg='+msgs.slice(-1));
 /* T339 无门店禁完成 */
 setStock('i1',C('i1'),100);setStock('i11',C('i11'),0);
 const pr339={id:uid('pr'),date:localToday(),product:'腌制牛肉片',itemId:'i11',qty:10,
   unit:'斤',status:'生产中',stores:[],uses:[{itemId:'i1',qty:7}]};
 sp.production.unshift(pr339);
 clickSact('prod-done',pr339.id);
 chk('T339','无门店禁完成不扣料',pr339.status==='生产中'&&stock('i1',C('i1'))===100&&stock('i11',C('i11'))===0,
   pr339.status+'/i1='+stock('i1',C('i1'))+' msg='+msgs.slice(-1));
 /* T341 原料不足 */
 setStock('i3',C('i3'),90);setStock('i5',C('i5'),47);setStock('i9',C('i9'),18);setStock('i10',C('i10'),0);
 const pr341={id:uid('pr'),date:localToday(),product:'秘制红油',itemId:'i10',qty:100,
   unit:'桶',status:'生产中',stores:['一店'],
   uses:[{itemId:'i3',qty:150},{itemId:'i5',qty:30},{itemId:'i9',qty:20}]};
 sp.production.unshift(pr341);
 clickSact('prod-done',pr341.id);
 chk('T341','原料不足禁完成无部分扣料',pr341.status==='生产中'&&stock('i3',C('i3'))===90
   &&stock('i5',C('i5'))===47&&stock('i10',C('i10'))===0,
   pr341.status+'/i3='+stock('i3',C('i3'))+'/i5='+stock('i5',C('i5'))+' msg='+msgs.slice(-1));
 /* T351 配送成品不足 */
 setStock('i10',C('i10'),3);const st351=stock('i10',ST('一店'));
 const pr351={id:uid('pr'),date:localToday(),product:'秘制红油',itemId:'i10',qty:10,
   unit:'桶',status:'已完成',stores:['一店'],uses:[{itemId:'i3',qty:15}]};
 sp.production.unshift(pr351);
 clickSact('prod-deliver',pr351.id);
 chk('T351','成品不足禁配送无部分发',pr351.status==='已完成'&&stock('i10',C('i10'))===3&&stock('i10',ST('一店'))===st351,
   pr351.status+'/central='+stock('i10',C('i10'))+' msg='+msgs.slice(-1));
 /* T354 部分发货 */
 setStock('i11',C('i11'),4);
 const ord354={id:uid('od'),no:'R3-354',store:'一店',status:'备货中',
   items:[{itemId:'i11',qty:10}],timeline:[]};
 sp.orders.unshift(ord354);
 mk('sh-driver','刘师傅');mk('sh-vehicle','R3车');mk('sh-temp','3℃');
 clickSact('order-ship-save',ord354.id);
 chk('T354','订10中央4按实际发4',ord354.status==='配送中'&&ord354.items[0].sent===4&&stock('i11',C('i11'))===0
   &&JSON.stringify(ord354.timeline).indexOf('缺货按实际发车')>=0,
   ord354.status+'/sent'+ord354.items[0].sent+'/central'+stock('i11',C('i11'))+' msg='+msgs.slice(-1));
 /* T356 部分短收 (发10收8, 退回中央仓) */
 setStock('i11',C('i11'),20);const st356=stock('i11',ST('一店'));
 const ord356={id:uid('od'),no:'R3-356',store:'一店',status:'配送中',
   items:[{itemId:'i11',qty:10,sent:10}],timeline:[]};
 sp.orders.unshift(ord356);
 /* 模拟发车已扣: 中央20->10 */
 spConsume('i11',C('i11'),10);
 mk('sg-got-0',8);mk('sg-by','张三');mk('sg-diff','少2斤已拍照');mk('sg-short-act','return');
 clickSact('order-sign-save',ord356.id);
 chk('T356','发10收8入门店8短收2退回中央',ord356.status==='已签收'
   &&stock('i11',ST('一店'))===st356+8&&stock('i11',C('i11'))===12
   &&ord356.shortages[0].short===2&&ord356.shortages[0].status==='已退回中央仓',
   ord356.status+'/store+'+(stock('i11',ST('一店'))-st356)+'/central'+stock('i11',C('i11'))+'/'+JSON.stringify(ord356.shortages));
 const st356b=stock('i11',ST('一店'));
 clickSact('order-sign-save',ord356.id);
 chk('T356','重复签收拦截不重复入',stock('i11',ST('一店'))===st356b,msgs.slice(-1));
 /* T358 全拒收 */
 setStock('i11',C('i11'),10);const st358=stock('i11',ST('一店'));
 spConsume('i11',C('i11'),5);
 const ord358={id:uid('od'),no:'R3-358',store:'一店',status:'配送中',
   items:[{itemId:'i11',qty:5,sent:5}],timeline:[]};
 sp.orders.unshift(ord358);
 mk('sg-got-0',0);mk('sg-by','李四');mk('sg-diff','全拒收');mk('sg-short-act','pending');
 clickSact('order-sign-save',ord358.id);
 chk('T358','全拒收入门店0差额5待查挂账',ord358.status==='已签收'
   &&stock('i11',ST('一店'))===st358&&ord358.shortages[0].short===5
   &&ord358.shortages[0].status==='待查',
   ord358.status+'/storeΔ'+(stock('i11',ST('一店'))-st358)+'/'+JSON.stringify(ord358.shortages));
 clickSact('order-short-return',ord358.id);
 chk('T358','待查差额退回中央仓对平',ord358.shortages[0].status==='已退回中央仓'&&stock('i11',C('i11'))===10,
   ord358.shortages[0].status+'/central'+stock('i11',C('i11')));
 /* T360 撤销 */
 const ord360={id:uid('od'),no:'R3-360',store:'一店',status:'待确认',
   items:[{itemId:'i11',qty:1}],timeline:[]};
 sp.orders.unshift(ord360);clickSact('order-cancel',ord360.id);
 chk('T360','待确认订货可取消',ord360.status==='已取消',ord360.status);
 clickSact('order-cancel',ord356.id);
 chk('T360','已签收禁取消',ord356.status==='已签收',ord356.status+' msg='+msgs.slice(-1));
 clickSact('order-cancel',ord354.id);
 chk('T360','配送中订单可撤销/取消',ord354.status!=='配送中',
   'status='+ord354.status+' msg='+msgs.slice(-1));
 const tr360={id:uid('tr'),no:'R3-TR360',fromWh:C('i11'),toWh:ST('一店'),
   items:[{itemId:'i11',qty:1}],status:'待确认',t:localToday()};
 sp.transfers.unshift(tr360);
 const trBtns=document.createElement('div');
 /* 真渲染调拨页找取消按钮 */
 try{spTab='transfer';trBtns.innerHTML=vSupply()}catch(e){trBtns.innerHTML='ERR '+e.message}
 const hasTrCancel=/transfer-cancel|tr-cancel/.test(trBtns.innerHTML)
   ||/取消调拨|撤销调拨/.test(trBtns.innerHTML);
 chk('T360','供应链调拨有撤销入口',hasTrCancel,'transfer页取消入口='+(hasTrCancel?'有':'无'));
 /* T362 三方核对差异去向: 短收报损+重复处理拦截 */
 setStock('i11',C('i11'),10);const st362=stock('i11',ST('一店'));
 spConsume('i11',C('i11'),10);
 const ord362={id:uid('od'),no:'R3-362',store:'一店',status:'配送中',
   items:[{itemId:'i11',qty:10,sent:10}],timeline:[]};
 sp.orders.unshift(ord362);
 mk('sg-got-0',8);mk('sg-by','王五');mk('sg-diff','');mk('sg-short-act','pending');
 clickSact('order-sign-save',ord362.id);
 const scrapN=(sp.scraps||[]).length;
 clickSact('order-short-scrap',ord362.id);
 const scrap=(sp.scraps||[])[0]||{};
 chk('T362','短收2待查转报损三方对平(中央扣10=门店8+报损2)',
   ord362.shortages[0].status==='已报损'&&(sp.scraps||[]).length===scrapN+1
   &&scrap.qty===2&&stock('i11',ST('一店'))===st362+8&&stock('i11',C('i11'))===0,
   JSON.stringify(ord362.shortages)+'/scrap'+JSON.stringify(scrap));
 clickSact('order-short-scrap',ord362.id);
 clickSact('order-short-return',ord362.id);
 chk('T362','差额重复处理拦截', (sp.scraps||[]).length===scrapN+1&&stock('i11',C('i11'))===0,
   'scraps='+(sp.scraps||[]).length+'/central'+stock('i11',C('i11'))+' msg='+msgs.slice(-1));
 /* 持久化: 真save落盘 */
 if(typeof flushSave==='function')flushSave();else save();
 window.render=_render;window.closeModal=_close;
 return {out:out,msgs:msgs.slice(-5),
   snap:{invQty:inv.qty,po312:po312.status+'/'+po312.payAmt,
     po310b:po310b.status,ord362:ord362.shortages[0].status,
     pr335:pr335.status,centralI11:stock('i11',C('i11'))}};
})()`;
const RELOAD_FN=`(() => {
 const inv=(S.inventory||[]).find(i=>i.name==='R3肉');
 const po=no=>(S.purchaseOrders||[]).find(p=>p.no===no);
 const sp=S.supply||{};const ord=no=>(sp.orders||[]).find(o=>o.no===no);
 return {invQty:inv&&inv.qty,
  po312:po('R3-312')&&(po('R3-312').status+'/'+po('R3-312').payAmt+'/'+po('R3-312').payStatus),
  po310b:po('R3-310B')&&po('R3-310B').status,
  po309:po('R3-309')&&po('R3-309').status,
  ord356:ord('R3-356')&&ord('R3-356').status,
  ord362short:ord('R3-362')&&ord('R3-362').shortages&&ord('R3-362').shortages[0].status,
  prod335:(sp.production||[]).filter(p=>p.product==='高汤底料'&&p.qty===1).map(p=>p.status)};
})()`;
(async()=>{
 const c=await launch('file://'+path.join(os.homedir(),'workspace/.dscj-build/app/index.html'));
 await new Promise(r=>setTimeout(r,3500));
 const ready=await c.ev("typeof S!=='undefined'&&typeof handlePoAct==='function'&&typeof spEnsure==='function'");
 if(!ready){console.log('PAGE_NOT_READY',c.errors().slice(0,3));c.close();process.exit(2)}
 const res=await c.ev(PAGE_FN);
 for(const r of res.out)console.log(r.ok?'PASS':'FAIL',r.id,r.n,'|',r.x);
 console.log('SNAP',JSON.stringify(res.snap));
 await new Promise(r=>setTimeout(r,800));
 await c.send('Page.reload',{ignoreCache:true});
 await new Promise(r=>setTimeout(r,3500));
 const re=await c.ev(RELOAD_FN);
 console.log('RELOAD',JSON.stringify(re));
 console.log('pageerrors='+c.errors().length,c.errors().slice(0,3));
 fs.writeFileSync(path.join(__dirname,'R3-cdp-result.json'),
   JSON.stringify({out:res.out,snap:res.snap,reload:re,pageerrors:c.errors()},null,1));
 c.close();
})().catch(e=>{console.error(e);process.exit(1)});
