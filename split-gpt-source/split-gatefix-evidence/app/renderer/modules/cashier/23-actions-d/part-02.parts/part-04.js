function handleStaffOpsAct(act,el,id,ctx,t,e){
 switch(act){
 case "clock-reset":{if(!S.theme)S.theme={};
   S.theme.clock={show:true,bg:(/^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6"),fg:"#7a5a24",scale:100};
   save();applyClockCfg();render();toast("时间已恢复默认");break}
  case "sys-brand-save":if(brandLocked()){toast("已锁定，管理员登录后才能改");break}
  ensureHqContact();
  S.sysBrand.name=$("#sys-brand-name").value.trim()||"点食成金";
  S.sysBrand.sub=$("#sys-brand-sub").value.trim()||"收银点餐系统";
  if($("#sys-brand-maint"))S.sysBrand.maint=$("#sys-brand-maint").value.trim();
  if($("#sys-brand-hq-phone"))S.sysBrand.hqPhone=$("#sys-brand-hq-phone").value.trim();
  if($("#sys-brand-hq-wechat"))S.sysBrand.hqWechat=$("#sys-brand-hq-wechat").value.trim();
  save();render();toast("系统品牌与总部联系已保存");break;
 case "waiter-add":{
   waiterName=($("#w-name")||{}).value||waiterName;
   waiterTable=($("#w-table")||{}).value||waiterTable;
   var wd=S.dishes.filter(function(d){return d.id===id})[0];if(!wd)break;
   var ex=waiterCart.filter(function(i){return i.dishId===id})[0];
   if(ex)ex.qty++;else waiterCart.push({dishId:id,name:wd.name,price:wd.price,qty:1});
   render();break}
 case "waiter-cat":waiterName=($("#w-name")||{}).value||waiterName;waiterTable=($("#w-table")||{}).value||waiterTable;waiterCat=(waiterCat===el.getAttribute("data-v")?"":el.getAttribute("data-v"));render();break;
 case "waiter-inc":{var wi=waiterCart[+el.getAttribute("data-i")];if(wi)wi.qty++;render();break}
 case "waiter-dec":{var wd2=waiterCart[+el.getAttribute("data-i")];if(wd2){wd2.qty--;if(wd2.qty<=0)waiterCart.splice(+el.getAttribute("data-i"),1)}render();break}
 case "waiter-clear":waiterCart=[];render();break;
 case "waiter-submit":{
   var wT0=Date.now();
   if(!waiterCart.length){toast("先点选菜品");break}
   var wn=($("#w-name").value||"").trim()||"服务员";
   var wt=S.tables.filter(function(t){return t.id===$("#w-table").value})[0];
   if(!wt)break;
    var _wp=parseInt((($("#w-people")||{}).value),10);
   if(wt.status!=="busy"){wt.status="busy";wt.people=_wp>0?_wp:(wt.people||2);wt.openedAt=nowT();wt.openedAtISO=new Date().toISOString();
     addTableware(wt,wt.people,S.settings.tableware);syncPerPersonFees(wt)}
    else if(_wp>0&&_wp!==wt.people)setTablePeople(wt,_wp);
   wt.waiter=wn;
   if(waiterMemberId)wt.memberId=waiterMemberId;
   waiterCart.forEach(function(i){wt.order.push({key:uid("i"),dishId:i.dishId,name:i.name,
    price:i.price,qty:i.qty,note:"服务员点餐·"+wn+(($("#w-note")||{}).value?" · "+$("#w-note").value.trim():""),status:"new"})});
   var _wNews=wt.order.filter(function(i){return i.status==="new"});
   _wNews.forEach(function(i){i.status="sent";i.sentAt=new Date().toISOString()});
   var _wPj=_wNews.length?printKitchenTickets(wt,_wNews):null;
   var lat2=Math.max(1,Date.now()-wT0);
   S.waiterSync.unshift({time:nowT(),waiter:wn,table:wt.name
    +(wt.memberId&&memberById(wt.memberId)?" · 会员"+memberById(wt.memberId).name:""),
    items:waiterCart.map(function(i){return i.name+"×"+i.qty}).join("、"),latency:lat2});
   log("服务员点餐",wn+" "+wt.name+" 本机处理"+lat2+"ms");
   var tmAmt=waiterCart.reduce(function(a,i){return a+i.price*i.qty},0);
   opLog(wn,"服务员","点菜",wt.name,tmAmt,
    "手机点菜下单 "+waiterCart.map(function(i){return i.name+"x"+i.qty}).join("、"));
   var tmX=ensureTerminals().filter(function(x){return x.person===wn})[0];
   if(!tmX){tmX={id:uid("tm"),code:"ZD-"+(S.terminals.length+1),person:wn,role:"服务员",
     account:"服务员账号 · "+wn,device:"服务员手机",os:"点餐App",area:wt.area,table:wt.name,
     status:"idle",activity:"",cartCount:0,cartAmount:0,lastSeenSec:0,loginAt:nowT(),
     loggedIn:true,lastActiveAt:nowT(),network:"店内WiFi",signal:"强",battery:80,
     ip:"192.168.1."+(40+S.terminals.length),todayOrders:0,todayAmount:0};
    S.terminals.push(tmX);
    opLog(wn,"服务员","登录","—",0,"手机登录点餐App")}
   if(tmX){tmX.status="idle";tmX.area=wt.area;tmX.table=wt.name;tmX.cartCount=0;tmX.cartAmount=0;
    tmX.lastSeenSec=0;tmX.todayOrders=(tmX.todayOrders||0)+1;
    tmX.todayAmount=(tmX.todayAmount||0)+tmAmt;
    tmX.loggedIn=true;tmX.lastActiveAt=nowT();
    tmX.activity=""+wt.name+" 下单"}
   announce("order",wt.name+" 服务员 "+wn+" 点餐已同步后厨");
   waiterCart=[];waiterMemberId="";memQ.waiter="";render();
   toast(_wPj&&_wPj.skipped&&_wPj.reason!=="tableware"
    ?"已下单到后厨，但后厨自动打印已关闭，未出单，请到打印记录补打"
    :"已下单到后厨并打后厨单 · 处理 "+lat2+"ms");break}
 case "copy-text":{var ct=el.getAttribute("data-text")||"";
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(ct).then(function(){toast("已复制："+ct)})
     .catch(function(){toast("复制失败，请手动抄："+ct)});
   else toast(ct);break}
 case "ime-save":S.settings.ime=$("#ime-default").value;
   var skm=$("#screen-kb-mode");if(skm)S.settings.screenKb=skm.value;
   save();render();toast("默认输入法已保存");break;
 case "ime-open":kbTarget=$("#ime-test");kbComp="";kbStrokes=0;
   kbMode=S.settings.ime||"pinyin";kbRender();kbTarget.focus();break;
 case "boss-ask":case "boss-ask-send":{
   var q=act==="boss-ask"?el.getAttribute("data-v")
    :($("#boss-ask-input")?$("#boss-ask-input").value.trim():"");
   if(!q){toast("先输入问题");break}
   if(!window._bossChat)window._bossChat=[];
   window._bossChat.push({me:1,text:q});
   window._bossChat.push({me:0,text:bossAnswer(q)});
   render();
   var bc=document.getElementById("bossChat");
   if(bc)bc.scrollIntoView({block:"start"});
   var bl=document.getElementById("bossChatLog");
   if(bl)bl.scrollTop=bl.scrollHeight;break}
 case "boss-voice":{
   var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){toast("当前设备不支持语音识别，请打字问");break}
   var rec=new SR();rec.lang="zh-CN";
   rec.onresult=function(ev){
    var txt=ev.results[0][0].transcript;
    var inp=$("#boss-ask-input");if(inp)inp.value=txt;
    var btn=document.querySelector('[data-act="boss-ask-send"]');
    if(btn)btn.click()};
   rec.onerror=function(){toast("语音识别失败，请打字问")};
   rec.start();toast("请说话…");break}
 case "method-add":{var o7=orderOf(ctx),it7=o7.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var mv=($("#method-new")||{}).value||"";mv=mv.trim().replace(/\s+/g,"");
   if(!mv){toast("先输入自定义做法");break}
   if(it7)applyNote(it7,"method");
   S.settings.customMethods=S.settings.customMethods||[];
   if(S.settings.customMethods.indexOf(mv)<0)S.settings.customMethods.push(mv);
   if(it7){var p7=noteParts(it7);
     if(p7.method.indexOf(mv)<0)it7.note=(it7.note?it7.note+" ":"")+mv;
     noteModal(it7,ctx,"method")}
   save();toast("已添加自定义做法："+mv);break}
 case "method-del":{var o8=orderOf(ctx),it8=o8.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var dn=el.getAttribute("data-n");
   if(it8)applyNote(it8,"method");
   S.settings.customMethods=(S.settings.customMethods||[]).filter(function(x){return x!==dn});
   if(it8){it8.note=(it8.note||"").split(/\s+/).filter(function(w){return w&&w!==dn}).join(" ");
     noteModal(it8,ctx,"method")}
   save();toast("已删除自定义做法："+dn);break}
 case "handover":handoverModal();break;
 case "handover-print-only":{
   var _st3=shiftStats(),_ex3=handoverExtra(),_ht=handoverText(_st3,_ex3);
   window._hoStash=_ex3;_printNowText=_ht;
   log("打印交班单","本班实收 "+money(_st3.paid)+"（只打印，未交班）");save();
   showModal("<h2>交班单预览</h2>"+receiptHtml(_ht)
    +'<div class="foot"><button class="btn" data-act="handover">返回交班</button>'
    +'<button class="btn teal big" data-act="print-now">打印交班单</button></div>',true);
   renderQrs();break}
 case "handover-save":{
   var _hoRes=parseFloat(($("#ho-reserve")||{}).value);
   if(_hoRes<0){toast("备用金不能小于 0，填 0 或正数");break}
   saveHandover(false,false);closeModal();render();break}
 case "handover-undo":{
   if(!isBossRole()){toast("反结班要老板权限，员工不能撤回交班");break}
   var lastHo=lastHandoverToday();
   if(!lastHo){toast("今天还没有交班记录");break}
   if(el.getAttribute("data-confirm")!=="1"){
    el.setAttribute("data-confirm","1");el.textContent="再点一次确认反结班";
    toast("反结班会撤回 "+lastHo.time+" 的交班，恢复上一班次，再点一次确认");break}
   S.handovers=S.handovers.filter(function(h){return h.id!==lastHo.id});
   if(Array.isArray(S.shiftReserves))
    S.shiftReserves=S.shiftReserves.filter(function(r){
     return !(r.date===today()&&r.shiftNo>shiftNoToday())});
   S.bills.forEach(function(b){
    if(billBizDate(b)===today()&&b.shiftNo&&b.shiftNo>shiftNoToday()){
     b.shiftNo=shiftNoToday();b.shift=currentShiftLabel()}});
   log("反结班","老板撤回 "+lastHo.time+" 交班，恢复"+currentShiftLabel());
   opLog(loginPersonName()||"老板","老板","反结班","—",0,
    "撤回 "+lastHo.time+" 交班记录，恢复"+currentShiftLabel());
   save();closeModal();view="biz";render();
   toast("已反结班，恢复"+currentShiftLabel());break}
 case "handover-force":
 case "handover-print":{
   if(el.getAttribute("data-act")==="handover-print"){
    var _hoRes2=parseFloat(($("#ho-reserve")||{}).value);
    if(_hoRes2<0){toast("备用金不能小于 0，填 0 或正数");break}
    window._hoStash=handoverExtra();
    var _st2=shiftStats(),_diff2=handoverCashDiff(_st2,window._hoStash);
    if(_diff2!==0&&!window._hoStash.diffReason){
     toast("现金差额 "+money(_diff2)+"，先选/填现金长短款原因才能交班");break}
    if(unsettledModal("handover"))break}
   if(window._handoverBusy&&Date.now()-window._handoverBusy<5000)break;
   window._handoverBusy=Date.now();
   saveHandover(true,true);autoBackupOnHandover();window._hoStash=null;
   var hml=merchantLoggedStore();
   if(hml){log("交班退出",hml.storeName+" 商户ID "+hml.merchantId);
    opLog(loginPersonName()||hml.account||"商户","商户","交班退出","—",0,"交班完成自动退出，接班人重新登录")}
   setMerchantSession(null);loginSetup=null;loginErr="";
   if(testMode){/* 审计189 等IDB落盘再重载退出测试店 */
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();break}
   closeModal();view="home";render();viewTop();
   toast("交班完成，交班单已打印，请接班人登录");break}
case "review-add":{if(!Array.isArray(S.reviews))S.reviews=[];
var rvText=$("#rv2-text").value.trim();if(!rvText){toast("填评价内容");break}
S.reviews.unshift({id:uid("rv"),platform:$("#rv2-platform").value,
 name:$("#rv2-name").value.trim()||"顾客",
 stars:Math.min(5,Math.max(1,parseInt($("#rv2-stars").value,10)||5)),
 text:rvText,reply:"",time:today()+" "+nowT()});
save();render();revealId("mktWecom");toast("评价已录入");break}
case "review-reply":{var rvr=(S.reviews||[]).filter(function(x){return x.id===id})[0];
var rvIn=$("#rv-reply-"+id);
if(!rvr||!rvIn||!rvIn.value.trim()){toast("填回复内容");break}
rvr.reply=rvIn.value.trim();save();render();revealId("mktWecom");
toast("已回复");break}
   case "people-tab":peopleTab=el.getAttribute("data-v")||"archive";render();break;
 case "opening-open":openingModal();break;
 case "opening-save":{ensureStockCfg();
   var opDate=$("#op-date").value||localToday();
   var opTotal=0,opN=0;
   S.inventory.forEach(function(i){
    var q=parseFloat(($("#op-qty-"+i.id)||{}).value);
    var c=parseFloat(($("#op-cost-"+i.id)||{}).value);
    if(isNaN(q)||q<0)q=0;
    if(isNaN(c)||c<0)c=i.cost||0;
    i.batches=q>0?[{qty:r2(q),price:c,expire:i.expire||"",
     inAt:"期初",wh:i.warehouse||"后厨仓"}]:[];
    i.qty=r2(q);i.cost=c;invSync(i);
    if(q>0){opN++;opTotal+=q*c;
     stockLedgerAdd("期初库存",i,q,"期初建账 "+opDate,r2(q*c))}});
   S.stockOpening={date:opDate,at:localToday()+" "+nowT(),
    total:r2(opTotal),items:opN,by:loginPersonName()||""};
   log("期初建账",opDate+" "+opN+" 种原料 期初值 "+money(opTotal));
   save();closeModal();render();
   toast("期初建账完成："+opN+" 种原料，期初库存值 "+money(opTotal));break}
 case "calc-key":calcPress(el.getAttribute("data-v"));break;
 case "calc-clear":calcExpr="";render();break;
 case "calc-hist":calcExpr=el.getAttribute("data-v")||"";render();break;
 case "calc-hist-clear":calcHist=[];render();toast("计算记录已清");break;
 case "calc-copy":{var cr=calcEval(calcExpr);
   if(cr==null){toast("先算出一个结果再复制");break}
   var ct2=calcFmt(cr).replace(/,/g,"");
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(ct2).then(function(){toast("结果已复制："+ct2)},
     function(){toast("复制没成功，结果是 "+ct2)});
   else toast("结果是 "+ct2);break}
 case "store-save":S.store.name=$("#sys-name").value.trim()||S.store.name;
   S.store.phone=$("#sys-phone").value.trim();S.store.address=$("#sys-addr").value.trim();
   render();toast("店面信息已保存");break;
 case "op-person":opPerson=el.getAttribute("data-v")||"全部";render();
   var opEl=document.getElementById("accountOps");
   if(opEl)opEl.scrollIntoView({block:"start"});break;
 case "op-type":opType=el.getAttribute("data-v")||"全部";render();
   var opEl2=document.getElementById("accountOps");
   if(opEl2)opEl2.scrollIntoView({block:"start"});break;
 case "price-params-save":{
   var pc8=ensurePriceCfg();
   pc8.decimals=parseInt($("#pp-decimals").value,10)||2;
   pc8.taxRate=Math.max(0,parseFloat($("#pp-tax-rate").value)||0);
   pc8.activityOn=$("#pp-activity").checked;pc8.groupOn=$("#pp-group").checked;
   pc8.specOn=$("#pp-spec").checked;
   pc8.packOn=$("#pp-pack").checked;pc8.taxIncluded=$("#pp-tax-included").checked;
   pc8.minQtyOn=$("#pp-min-qty").checked;pc8.maxQtyOn=$("#pp-max-qty").checked;
   pc8.showMemberPrice=$("#pp-show-member").checked;
   log("价格参数","保存价格参数");save();render();toast("价格参数已保存");break}
 case "task-add":{
  ensureReserveCfg();
  var tt=$("#tk-title").value.trim();if(!tt){toast("填任务内容");break}
  S.reserveTasks.unshift({id:uid("rt"),title:tt,type:$("#tk-type").value,
   cust:$("#tk-cust").value.trim(),due:$("#tk-due").value||today(),
   owner:$("#tk-owner").value.trim()||"店长",priority:$("#tk-priority").value,done:false});
  render();toast("任务已添加");break}
 case "task-done":{
  var td=S.reserveTasks.filter(function(x){return x.id===id})[0];
  if(td)td.done=true;render();toast("任务已完成");break}
 case "task-del":
  S.reserveTasks=S.reserveTasks.filter(function(x){return x.id!==id});
  render();toast("任务已删除");break;
 case "sales-target-save":{
  ensureReserveCfg();
  $$("[data-sales-target]").forEach(function(inp){
   var tg=S.salesTargets.filter(function(x){
    return x.name===inp.getAttribute("data-sales-target")})[0];
   if(tg)tg.target=parseFloat(inp.value)||0});
  render();toast("销售目标已保存");break}
 case "boss-trial":S.bossAI.trialStart=today();log("老板AI管家试用","开始 "+S.bossAI.trialDays+" 天");
   render();toast("免费试用已开通，"+S.bossAI.trialDays+" 天内全部功能可用");break;
 case "boss-pay":{var bp2=S.bossAI;
   showModal("<h2>付费解锁老板AI管家</h2>"
    +'<div class="paywall" style="padding:10px 0"><div class="pw-price">'+bp2.price
    +'<span style="font-size:16px;color:var(--muted)"> / '+esc(bp2.period)+"</span></div>"
    +(safeQr(S.store.qr)?'<img loading="lazy" src="'+esc(safeQr(S.store.qr))+'" alt="收款二维码" style="width:170px;height:170px;object-fit:contain;margin:16px auto;display:block">'
      :'<p class="muted">扫码付款</p>')
    +'</div>'
    +'<label class="f"><span>解锁码</span><input id="boss-unlock-code" placeholder="解锁码" aria-label="解锁码"></label>'
    +'<div class="foot"><button class="btn" data-act="close">稍后再说</button>'
    +'<button class="btn pri big" data-act="boss-unlock">确认解锁</button></div>');break}
 case "boss-unlock":
   if(S.bossAI.unlockCode&&$("#boss-unlock-code").value.trim()===S.bossAI.unlockCode){
    S.bossAI.unlocked=true;log("老板AI管家解锁","付费开通");
    closeModal();view="boss";render();toast("解锁成功，老板AI管家全部功能已开通")}
   else toast(S.bossAI.unlockCode?"解锁码不对":"未开通");break;
 case "role-add":{if(!canManagePeople()){toast("没有人员管理权限");break}var rn2=(($("#role-new-name")||{}).value||"").trim();
   if(!rn2){toast("填角色名");break}
   var rnNorm=rn2.replace(/[\s\u200b-\u200f\ufeff]/g,"");
   if(["集团总经理","老板","总经理","老板娘","店长"].indexOf(rnNorm)>=0
    ||roleByName(rnNorm)){toast("这个角色名不能用");break}
   rn2=rnNorm;
   if(roleByName(rn2)){toast("这个角色已存在");break}
   staffRolesEnsure().push({id:uid("role"),name:rn2,builtin:false,
    perms:rolePerms(["biz","chat"],["order"])});
   staffRolesEnsure();save();render();toast("自定义角色「"+rn2+"」已建，勾权限后绑员工");break}
 case "role-del":{if(!canManagePeople()){toast("没有人员管理权限");break}S.staffRoles=staffRolesEnsure().filter(function(r){return r.id!==id});
   save();render();toast("角色已删除");break}
 case "role-use":{if(!canManagePeople()){toast("没有人员管理权限");break}var ru=roleById(id);if(!ru)break;
   _rolePreview=ru.name;try{ipcSessionSync()}catch(e){}view="home";render();viewTop();
   toast("正在预览「"+ru.name+"」职务，没权限的模块已隐藏，点顶部条退出预览");break}
 case "role-preview-exit":rolePreviewExit();break;
 case "cx-popup-read":{var cpr=(cxEnsure().msgs["g:gall"]||[])
    .filter(function(m){return m.id===id})[0];
   if(cpr){cpr.readBy=cpr.readBy||[];
    if(cpr.readBy.indexOf("me")<0)cpr.readBy.push("me");save()}
   closeModal();render();
   setTimeout(cxGroupPopupCheck,300);break}
 case "cx-popup-later":closeModal();break;
 case "cx-popup-go":closeModal();view="chat";cxTab="chat";cxConv="g:gall";
   cxMarkRead("g:gall");render();break;
 case "cx-catchup":{var cn=cxCatchUp();render();
   toast(cn?("补收完成，"+cn+" 条集团消息未读"):"补收完成，没有未读集团消息");break}
 case "demo-clear":demoClearConfirm();break;
 case "demo-clear-do":doClearDemoData();break;
 case "formal-biz":formalBizConfirm();break;
 case "formal-clear-do":doFormalBiz(true);break;
 case "formal-direct-do":doFormalBiz(false);break;
 case "demo-restore":restoreDemoConfirm();break;
 case "demo-restore-do":doRestoreDemo();break;
 case "full-reset":fullResetConfirm();break;
 case "full-reset-do":doFullReset();break;
 }
}
