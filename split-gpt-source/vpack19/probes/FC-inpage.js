async () => {
const R=[],D={};
const rec=(id,pass,ev)=>R.push({id,pass:!!pass,ev:String(ev)});
const cents=x=>Math.round((+x||0)*100), eq=(a,b)=>cents(a)===cents(b);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TD=today(), yday=daysAgo(1);
function reset(){try{closeModal()}catch(e){}
 S.bills=[];S.creditPayments=[];S.memberLedger=[];S.memberLedgerArchive=[];
 S.payRecords=[];S.payRecordsArchive=[];S.handovers=[];S.handoversArchive=[];
 S.dayCloses=[];S.dayLockedDates=[];S.holds=[];S.members=[];S.couponUseLog=[];
 S.stockLedger=[];S.purchaseOrders=[];S.suppliers=[];S.stk2={expenses:[]};
 S.ops={cfg:{}};S.shiftReserves=[];
 S.dishes=[{id:'FCD1',name:'FC回锅肉',cat:'热菜',price:42,member:40,cost:20,unit:'份'},
  {id:'FCD2',name:'FC凉拌黄瓜',cat:'凉菜',price:16,member:15,cost:5,unit:'份'},
  {id:'FCD3',name:'FC麻婆豆腐',cat:'热菜',price:38,member:36,cost:12,unit:'份'}];
 (S.tables||[]).forEach(t=>{t.status='free';t.order=[];t.people=0;t.deposit=0;t.memberId='';delete t.link});
 S.settings.dayCloseMode='manual';S.settings.dayCloseTime='23:30';S.settings.bizDayCutoff='00:00';
 try{dataRangeMode='custom';dataFrom=TD;dataTo=TD;dataPayF='';dataCtxF=''}catch(e){}
 try{_syncPendingMeta=null;_syncRetryN=0;_syncRetryTimer=null;_syncBusy=false}catch(e){}
 try{_rolePreview=null}catch(e){}
 window._hoSaveAt=0;window._hoStash=null;window._autoDcWarn='';}
function bill(o){const b=Object.assign({id:'FC-'+Math.random().toString(36).slice(2,8),
 date:TD,bizDate:TD,time:'12:00',label:'A1',ctx:'table',method:'现金',paid:0,
 subtotal:0,payable:0,items:[],cashier:'小王',discount:100,coupon:0},o);
 if(o.payable==null)b.payable=b.paid;S.bills.push(b);return b}
const fin=sub=>repBuildTable('finance',sub);
const rowsMap=t=>{const m={};(t.rows||[]).forEach(r=>m[r[0]]=r);return m};
const modalText=()=>{const el=document.querySelector('#modalBox');return el?el.innerText:''};

// T498 自动日结未完成支付拦截(同手动), 清除后补锁昨日
reset();{
 bill({id:'FC-498y',date:yday,bizDate:yday,paid:66,subtotal:66});
 ['待支付','待查单','已支付未记账','金额异常待核对','单号异常待核对'].forEach((s,i)=>
  S.payRecords.push({outTradeNo:'OT498-'+i,status:s,label:'A1',amount:50}));
 S.payRecordsArchive.push({outTradeNo:'OT498-arch',status:'待查单',label:'A2',amount:30});
 const u=unsettledList();
 const shown=unsettledModal('daily');await sleep(150);
 const hasForce=!!document.querySelector('[data-act="handover-force"]');
 try{closeModal()}catch(e){}
 S.settings.dayCloseMode='auto';S.settings.dayCloseTime='00:01';
 checkAutoDayClose();await sleep(150);
 const blocked=S.dayCloses.map(x=>x.date);
 S.payRecords=[];S.payRecordsArchive=[];window._autoDcWarn='';
 checkAutoDayClose();await sleep(150);
 const after=S.dayCloses.map(x=>x.date+':'+x.snapshot.paid);
 D.T498={payPend:u.payPend.length,shown,hasForce,blocked,after};
 rec('T498',u.payPend.length===6&&shown&&!hasForce&&blocked.length===0&&
  after.length===1&&after[0]===yday+':66',JSON.stringify(D.T498));}
// T499 未同步(含仅_syncBusy)拦截
reset();{
 bill({id:'FC-499y',date:yday,bizDate:yday,paid:66,subtotal:66});
 _syncBusy=true;const busyOnly=unsettledList().syncPend;_syncBusy=false;
 _syncPendingMeta={bills:{version:1}};
 const shown=unsettledModal('daily');await sleep(150);
 const hasForce=!!document.querySelector('[data-act="handover-force"]');
 try{closeModal()}catch(e){}
 S.settings.dayCloseMode='auto';S.settings.dayCloseTime='00:01';
 checkAutoDayClose();await sleep(150);
 const blocked=S.dayCloses.length;
 _syncPendingMeta=null;window._autoDcWarn='';
 checkAutoDayClose();await sleep(150);
 const after=S.dayCloses.map(x=>x.date+':'+x.snapshot.paid);
 D.T499={busyOnly,shown,hasForce,blocked,after};
 rec('T499',busyOnly&&shown&&!hasForce&&blocked===0&&after.length===1&&
  after[0]===yday+':66',JSON.stringify(D.T499));}
// T510 不锁空日/当日
reset();{
 S.settings.dayCloseMode='auto';S.settings.dayCloseTime='00:01';
 checkAutoDayClose();await sleep(120);
 const empty=S.dayCloses.map(x=>x.date);
 bill({id:'FC-510t',paid:88,subtotal:88});
 window._autoDcWarn='';checkAutoDayClose();await sleep(120);
 const todayOnly=S.dayCloses.map(x=>x.date);
 reset();S.settings.dayCloseMode='auto';S.settings.dayCloseTime='23:30';
 bill({id:'FC-510y',date:yday,bizDate:yday,paid:66,subtotal:66});
 checkAutoDayClose();await sleep(120);
 const normal=S.dayCloses.map(x=>x.date+':'+x.snapshot.paid);
 D.T510={empty,todayOnly,normal,TD,yday};
 rec('T510',empty.length===0&&todayOnly.length===0&&normal.length===1&&
  normal[0]===yday+':66',JSON.stringify(D.T510));}
// T513+T532 老板退已锁单同步, 三处对账, 遗留差异提示
reset();{
 const b=bill({id:'FC-513a',paid:100,subtotal:100,
  items:[{dishId:'FCD1',name:'FC回锅肉',price:100,qty:1,status:'sent'}]});
 dailyModal();await sleep(200);
 const lb=document.querySelector('[data-act="daily-lock"]');if(lb)lb.click();
 await sleep(300);
 const snap1=S.dayCloses[0].snapshot.paid;
 _rolePreview='服务员';applyBillVoid(b,null);await sleep(200);
 const nonBossVoided=!!b.voided;try{closeModal()}catch(e){}
 _rolePreview='集团总经理';applyBillVoid(b,null);await sleep(300);
 try{closeModal()}catch(e){}_rolePreview=null;
 const lock=S.dayCloses[0],snapAfter=lock.snapshot,recomp=dayStats(TD);
 dailyModal();await sleep(200);const modalTxt=modalText();
 try{closeModal()}catch(e){}
 D.T513={snap1,nonBossVoided,voided:!!b.voided,snapPaid:snapAfter.paid,
  recompPaid:recomp.paid,adjustedAt:lock.adjustedAt,prevPaid:lock.prevSnapshot&&lock.prevSnapshot.paid,
  modalSynced:/快照已同步/.test(modalTxt)};
 rec('T513',eq(snap1,100)&&!nonBossVoided&&b.voided&&eq(snapAfter.paid,0)&&
  eq(recomp.paid,0)&&eq(lock.prevSnapshot.paid,100)&&D.T513.modalSynced,
  JSON.stringify(D.T513));
 bill({id:'FC-532y',date:yday,bizDate:yday,paid:20,subtotal:20});
 dataFrom=TD.slice(0,7)+'-01';dataTo=TD;
 const month=repBuildTable('biz','月报'),dayRep=repBuildTable('biz','日报'),
  dcT=fin('日结交班');
 const mRow=month.rows.find(r=>String(r[0]).startsWith(TD.slice(0,7)));
 const dToday=dayRep.rows.find(r=>r[0]===TD),dY=dayRep.rows.find(r=>r[0]===yday);
 const dcRow=dcT.rows.find(r=>r[0]===TD);
 // 遗留脱节: 篡改快照后三处应提示差异, 同步后恢复
 lock.snapshot=Object.assign({},lock.snapshot,{paid:999});
 const diffTxt=dayCloseDiffText(TD);
 const monthDiffNote=repBuildTable('biz','月报').note;
 syncDayCloseSnapshot(TD,'复测遗留差异同步');
 const afterSync={snap:lock.snapshot.paid,diff:dayCloseDiff(TD)};
 D.T532={monthRow:mRow,dayToday:dToday,dayY:dY,dcRow,
  monthNote:month.note,dayNote:dayRep.note,dcNote:dcT.note,
  diffTxt,monthDiffNote,afterSync};
 rec('T532',mRow&&eq(mRow[2],20)&&dToday&&eq(dToday[2],0)&&dY&&eq(dY[2],20)&&
  dcRow&&eq(dcRow[6],0)&&/对账一致/.test(month.note||'')&&
  /差 -999\.00|差 -999/.test(diffTxt)&&/对账差异/.test(monthDiffNote||'')&&
  eq(afterSync.snap,0)&&!afterSync.diff,JSON.stringify(D.T532));}
// T523/T525/T528/T529 维度场景
reset();{
 S.members=[{id:'m1',name:'FC会员甲',phone:'13800000001',cardNo:'100001',balance:440,points:100,joinedAt:TD,level:'普通'},
  {id:'m2',name:'FC会员乙',phone:'13800000002',cardNo:'100002',balance:0,points:0,joinedAt:yday,level:'普通'}];
 bill({id:'FC-dim1',label:'A1',cashier:'小王',method:'现金',paid:143,subtotal:200,discount:80,coupon:10,
  promoOff:5,roundOff:2,memberId:'m1',memberPhone:'13800000001',
  items:[{dishId:'FCD1',name:'FC回锅肉',price:42,qty:2,status:'sent'},
   {dishId:'FCD2',name:'FC凉拌黄瓜',price:16,qty:1,status:'sent'},
   {dishId:'FCD3',name:'FC麻婆豆腐',price:100,qty:1,status:'sent'}]});
 bill({id:'FC-dim2',label:'A2',cashier:'小李',method:'微信',paid:50,subtotal:50,
  items:[{dishId:'FCD2',name:'FC凉拌黄瓜',price:16,qty:2,status:'sent'},
   {dishId:'FCD1',name:'FC回锅肉',price:18,qty:1,status:'returned'}]});
 bill({id:'FC-dim3',label:'A1',cashier:'小王',method:'会员余额',paid:50,subtotal:50,balUsed:50,_balInPaid:1,
  memberId:'m1',memberPhone:'13800000001',
  items:[{dishId:'FCD3',name:'FC麻婆豆腐',price:50,qty:1,status:'sent'}]});
 S.memberLedger.push({id:'ml-a',time:TD+' 10:00',type:'储值',amount:500,note:'现金储值',memberId:'m1'});
 S.memberLedger.push({id:'ml-b',time:TD+' 10:05',type:'储值',amount:200,note:'微信储值',memberId:'m1'});
 const st=dayStats(TD),sh=shiftStats();
 const promoT=fin('优惠汇总'),promo=rowsMap(promoT);
 D.T523={rows:promoT.rows,total:promoT.total,offs:st.offs,gross:st.gross,paid:st.paid};
 rec('T523',eq(promo['整单折扣让利'][1],40)&&eq(promo['活动抵扣'][1],5)&&
  eq(promo['优惠券抵扣'][1],10)&&eq(promo['抹零'][1],2)&&
  eq(promoT.total[1],57)&&eq(st.offs,57),JSON.stringify(D.T523));
 const tp=todayPrintText(['memberNew','memberStored','memberSpend']);
 D.T525={todayPrint:tp,storedIn:st.storedIn,balanceUsed:st.balanceUsed};
 rec('T525',/会员新增\s*1 人/.test(tp.replace(/\s+/g,' '))&&eq(st.storedIn,700),
  JSON.stringify(D.T525));
 const hoTxt=handoverText(sh,{reserve:0,counted:643});
 window._hoStash={from:'小王',to:'小李',reserve:0,counted:643,note:'',diffReason:''};
 window._hoSaveAt=0;const saved=saveHandover(false,false);
 const hoRec=S.handovers[0];
 const bcSumCash=sh.byCashier.reduce((a,r)=>a+r.cashAmt,0);
 const bcSumPaid=sh.byCashier.reduce((a,r)=>a+r.paid,0);
 D.T528={byCashier:sh.byCashier,shiftCash:sh.cashAmt,shiftPaid:sh.paid,
  bcSumCash,bcSumPaid,hoHas:/小王 2单 实收 193\.00 现金/.test(hoTxt)&&/小李 1单/.test(hoTxt),
  saved,recByCashier:hoRec&&hoRec.byCashier};
 const xw=sh.byCashier.find(r=>r.cashier==='小王'),xl=sh.byCashier.find(r=>r.cashier==='小李');
 rec('T528',xw&&xw.orders===2&&eq(xw.paid,193)&&eq(xw.cashAmt,143)&&
  xl&&xl.orders===1&&eq(xl.paid,50)&&eq(xl.cashAmt,0)&&eq(bcSumCash,643)&&
  eq(sh.cashAmt,643)&&eq(bcSumPaid,sh.paid)&&D.T528.hoHas&&saved&&
  hoRec.byCashier.length===sh.byCashier.length,JSON.stringify(D.T528));
 const flip=repBuildTable('biz','桌台翻台');
 const a1=flip.rows.find(r=>r[0]==='A1'),a2=flip.rows.find(r=>r[0]==='A2');
 D.T529={cols:flip.cols,a1,a2,total:flip.total,note:flip.note};
 rec('T529',flip.cols[4]==='营业额（原价）'&&flip.cols[5]==='实收'&&a1&&
  eq(a1[4],250)&&eq(a1[5],193)&&a2&&eq(a2[4],50)&&eq(a2[5],50),
  JSON.stringify(D.T529));}
// T534/T539
reset();{
 bill({id:'FC-g-refund',method:'现金',paid:70,subtotal:100,refundAmt:30,
  refundPays:[{method:'现金',amount:30}],
  items:[{dishId:'FCD1',name:'FC回锅肉',price:70,qty:1,status:'sent'},
   {dishId:'FCD3',name:'FC麻婆豆腐',price:30,qty:1,status:'returned'}]});
 bill({id:'FC-g-void',method:'现金',paid:0,subtotal:999,voided:true,voidedAmt:999,refundAmt:999,
  items:[{dishId:'FCD1',name:'FC回锅肉',price:999,qty:1,status:'sent'}]});
 S.stockLedger.push({id:'sl1',time:TD+' 08:00',type:'采购入库',amt:400});
 S.stockLedger.push({id:'sl2',time:TD+' 08:10',type:'损耗',amt:20});
 S.stk2.expenses.push({date:TD,amt:120,note:'报销'});
 S.stk2.expenses.push({date:yday,amt:999,note:'昨日报销'});
 S.ops.cfg={rent:3000,labor:4000,food:2000,otherFixed:500};
 const exp=fin('费用支出'),em=rowsMap(exp);
 D.T534={rows:exp.rows,total:exp.total,note:exp.note};
 rec('T534',eq(em['采购入库支出（筛选期）'][1],400)&&eq(em['库存损耗（筛选期）'][1],20)&&
  eq(em['报销登记（筛选期）'][1],120)&&eq(em['期间支出小计（筛选期）'][1],540)&&
  eq(em['月度固定设置小计（每月）'][1],9500)&&eq(exp.total[1],540),
  JSON.stringify(D.T534));
 const rf=fin('退款汇总');
 const retRow=rf.rows.find(r=>/退菜合计/.test(r[0]));
 const voidRow=rf.rows.find(r=>/退单（作废）/.test(r[0]));
 D.T539={rows:rf.rows,total:rf.total,note:rf.note};
 rec('T539',eq(rf.total[4],30)&&retRow&&eq(retRow[4],30)&&/不重复计/.test(retRow[0])&&
  voidRow&&voidRow[3]===1&&eq(voidRow[4],999),JSON.stringify(D.T539));}
// T546
reset();{
 S.suppliers=[{name:'乙供应商'}];
 S.purchaseOrders=[{id:'po3',no:'CG3',supplier:'乙供应商',status:'已到货',payAmt:100,
  payStatus:'已付',returnAmt:30,items:[{name:'鱼',qty:5,receivedQty:3.5,price:20}],
  payments:[{amt:100}],supplierRefunds:[{status:'待供应商退款/抵扣',amt:30}]}];
 const before=supplierRecon()[0];
 const apRow=fin('应付账款').rows.find(r=>r[0]==='乙供应商');
 handlePoAct('po-refund-settle',null,'po3');await sleep(250);
 try{closeModal()}catch(e){}
 const po3=S.purchaseOrders[0],after=supplierRecon()[0];
 D.T546={before:{bought:before.bought,paid:before.paid,owe:before.owe,refundDue:before.refundDue},
  apRow,after:{payAmt:po3.payAmt,owe:after.owe,refundDue:after.refundDue,
  status:po3.supplierRefunds[0].status}};
 rec('T546',eq(before.bought,70)&&eq(before.paid,100)&&eq(before.owe,0)&&
  eq(before.refundDue,30)&&apRow&&eq(apRow[4],0)&&eq(apRow[5],30)&&
  eq(po3.payAmt,70)&&eq(after.owe,0),JSON.stringify(D.T546));}
// T555
reset();{
 const half={m1005:money(1.005),m1015:money(1.015),m2675:money(2.675),
  m0125:money(0.125),mNeg:money(-1.005),vp1005:validPrice(1.005),
  vp2675:validPrice(2.675),r2_1005:r2(1.005),r2neg:r2(-2.675),
  dec:decRound(20.01*0.5,2)};
 const t=S.tables[0];t.status='busy';t.people=1;t.openedAt='14:00';
 t.openedAtISO=TD+'T14:00:00';
 t.order=[{key:'kp',dishId:'FCD1',name:'FC回锅肉',price:20.01,qty:1,status:'sent'}];
 checkoutModal(t.order,'table',t.name,0,t.id);await sleep(250);
 const tw=document.querySelector('#co-tableware');
 if(tw){tw.value='0';tw.dispatchEvent(new Event('input',{bubbles:true}))}
 const de=document.querySelector('#co-disc');
 if(de){de.value='50';de.dispatchEvent(new Event('input',{bubbles:true}))}
 await sleep(200);
 const calc=(typeof coCalc==='function')?coCalc():null;
 const shown=(document.querySelector('#co-payable')||{}).textContent;
 try{closeModal()}catch(e){}
 D.T555={half,payable:calc&&calc.payable,shown};
 rec('T555',half.m1005==='1.01'&&half.m1015==='1.02'&&half.m2675==='2.68'&&
  half.m0125==='0.13'&&half.mNeg==='-1.01'&&eq(half.vp1005,1.01)&&
  eq(half.r2_1005,1.01)&&eq(half.r2neg,-2.68)&&calc&&eq(calc.payable,10.01),
  JSON.stringify(D.T555));}
return {results:R,details:D,today:TD,yday};
}
