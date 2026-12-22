/* split-deep2: modules/cashier/21-actions-b.js 第3096-3864行 (part 6/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：桌台模块动作（原 switch 内 table 分支原样搬出） */
function handleTableAct(act,el,id,ctx,t,e){
 switch(act){
 case "table-people":{var _tp=tableById(id);if(_tp)tablePeopleModal(_tp);break}
 case "table-people-step":{var _tpi=$("#tp-people");
   if(_tpi)_tpi.value=Math.max(1,(parseInt(_tpi.value,10)||1)+parseInt(el.getAttribute("data-v"),10));break}
 case "table-people-do":{var _tp2=tableById(id);if(!_tp2)break;
   var _np=setTablePeople(_tp2,($("#tp-people")||{}).value);
   closeModal();render();toast(tableLabel(_tp2)+" 已改 "+_np+" 人，调料/餐具已同步");break}
 case "table":{var tb=tableById(id);
   if(!tb)break;
   if(pickMode){var pmode=pickMode;pickMode="";tablePickAction(pmode,tb);break}
   if(mergeMode){
    var si=mergeSel.indexOf(id);
    if(si>=0)mergeSel.splice(si,1);
    else if(tb.link||linkMembers(tb).length)toast(tb.name+" 已联台，先解除联台再选");
    else if(mergeMode==="merge"&&tb.status!=="busy")toast("并台选营业中的桌");
    else if(mergeMode==="link"&&tb.status==="reserved")toast("已预订的桌不能联台");
    else mergeSel.push(id);
    selTableId=id;expandedTableId="";render();break}
   /* 点一次横向展开变宽显示更多信息/按钮，再点一次进入（原样）；
      桌台设置选了单击进入则点一次直接进；键盘回车直接进 */
   var nowMs=Date.now();
   if(e.detail===0||tableClickMode()==="single"||expandedTableId===id||lastTableClick.id===id){
    enterTable(tb);break}
   lastTableClick={id:id,at:nowMs};selTableId=id;expandedTableId=id;
   document.querySelectorAll(".table-card.picked").forEach(function(x){
    x.classList.remove("picked");x.classList.remove("expanded");x.classList.remove("expand-left");x.setAttribute("aria-pressed","false");
    var ob=x.querySelector(".tbl-picked-badge");if(ob)ob.remove()});
   el.classList.add("picked");el.classList.add("expanded");el.setAttribute("aria-pressed","true");
   el.classList.remove("expand-left");
   var _gr=el.parentElement?el.parentElement.getBoundingClientRect():null;
   if(_gr&&el.getBoundingClientRect().right>_gr.right+2)el.classList.add("expand-left");
   if(!el.querySelector(".tbl-picked-badge")){
    var pb=document.createElement("span");pb.className="tbl-picked-badge";
    pb.textContent="✓ 已选";el.appendChild(pb)}
   var selLbl=document.getElementById("selTableName");
   if(selLbl){selLbl.style.display="";selLbl.className="badge b-res";
    selLbl.textContent="已选 "+tb.name}
   break}
 case "table-click-mode":{var tcm=el.getAttribute("data-m")==="single"?"single":"double";
   if(!S.settings)S.settings={};S.settings.tableClickMode=tcm;lastTableClick={id:"",at:0};
   save();render();toast(tcm==="single"?"桌台卡：单击进入":"桌台卡：双击进入");break}
 case "table-enter":{var tet=tableById(id);if(tet)enterTable(tet);break}
 case "table-mode":{var mm=el.getAttribute("data-m");
   mergeMode=mergeMode===mm?"":mm;mergeSel=[];pickMode="";
   var seedTb=mergeMode&&selTableId?tableById(selTableId):null;
   if(seedTb&&!seedTb.link&&!linkMembers(seedTb).length
    &&(mergeMode!=="merge"||seedTb.status==="busy")
    &&(mergeMode!=="link"||seedTb.status!=="reserved"))mergeSel=[seedTb.id];
   render();break}
 case "table-mode-cancel":mergeMode="";mergeSel=[];render();break;
 case "table-pick":{var pm=el.getAttribute("data-m");
   mergeMode="";mergeSel=[];
   var selTb=selTableId?tableById(selTableId):null;
   if(selTb&&pickMode!==pm){pickMode="";tablePickAction(pm,selTb)}
   else{pickMode=pickMode===pm?"":pm;render()}
   break}
 case "table-pick-cancel":pickMode="";render();break;
 case "table-split-do":{var spt=tableById(id);
   var toT=tableById(window._splitTo);
   var idxs=[].slice.call(document.querySelectorAll(".split-item:checked"))
    .map(function(x){return +x.getAttribute("data-i")}).sort(function(a,b){return b-a});
   if(!spt||!toT){toast("桌台不对");break}
   if(!idxs.length){toast("先勾选要拆走的菜");break}
   if(idxs.length>=(spt.order||[]).length){toast("不能把菜全拆走，留至少一道");break}
   var movedSplit=idxs.map(function(i){return spt.order[i]}).filter(Boolean);
   var splitTotalAmt=orderTotal(spt.order||[]),splitMovedAmt=orderTotal(movedSplit);
   var splitDepositTotal=+spt.deposit||0,splitDepositMove=0;
   var depModeEl=document.getElementById("split-deposit-mode");
   var depMode=depModeEl?depModeEl.value:"ratio";
   if(splitDepositTotal>0){
    if(depMode==="move")splitDepositMove=splitDepositTotal;
    else if(depMode==="manual"){
     var depAmtEl=document.getElementById("split-deposit-amt");
     splitDepositMove=Math.max(0,Math.min(splitDepositTotal,parseFloat(depAmtEl&&depAmtEl.value)||0))}
    else if(depMode!=="stay"&&splitTotalAmt>0)
     splitDepositMove=splitDepositTotal*splitMovedAmt/splitTotalAmt;
    splitDepositMove=Math.round(splitDepositMove*100)/100}
   var splitPeopleEl=document.getElementById("split-people");
   var splitPeople=Math.max(1,parseInt(splitPeopleEl&&splitPeopleEl.value,10)||1);
   if((spt.people||0)>1)splitPeople=Math.min(splitPeople,spt.people-1);
   var splitMemberEl=document.getElementById("split-member-copy");
   toT.order=toT.order||[];
   idxs.forEach(function(i){toT.order.push(spt.order.splice(i,1)[0])});repairOrderKeys(toT.order);
   toT.status="busy";toT.people=splitPeople;toT.openAt=toT.openAt||nowT();
   if((spt.people||0)>splitPeople)spt.people-=splitPeople;
   spt.deposit=Math.round((splitDepositTotal-splitDepositMove)*100)/100;
   toT.deposit=Math.round(((+toT.deposit||0)+splitDepositMove)*100)/100;
   if(splitDepositMove>0)depositTransferLedger(spt,toT,splitDepositMove,"拆台押金转桌");
   toT.memberId=(splitMemberEl&&splitMemberEl.checked&&spt.memberId)?spt.memberId:"";
   log("拆台",tableLabel(spt)+" → "+toT.name+" "+idxs.length+"道 新桌"+splitPeople+"人 押金转"+money(splitDepositMove)+(toT.memberId?" 会员复制":""));
   save();closeModal();render();
   toast("已拆台："+idxs.length+"道菜移到 "+toT.name);break}
 case "table-checkout":{selTableId=id;var ct0=tableById(id);
   var cm0=ct0&&ct0.link?tableById(ct0.link):ct0;
   if(!cm0||cm0.status!=="busy"){toast("这桌不在营业中");break}
   checkoutModal(cm0.order,"table",tableLabel(cm0),cm0.deposit,cm0.id);break}
 case "table-clear-do":{var cdt=tableById(id);
   if(cdt){
    if(cdt.order.filter(function(i){return i.status==="sent"}).length&&orderTotal(cdt.order)>0){
     closeModal();toast("本桌有未结账菜品，先结账或退菜");break}
    resCompleteForTable(cdt,null);
    var _cdtDep=depositRefundOnClear(cdt,"清台退押金");
    releaseLinks(cdt);cdt.status="free";cdt.order=[];cdt.people=0;cdt.deposit=0;
    cdt.memberId="";cdt.memberOwners=[];cdt.paidAt="";cdt.prebillAt="";cdt.prebillSig="";
    cdt.openedAt="";cdt.openedAtISO="";cdt.waiter="";
    log("清台",cdt.name);save()}
   if(cdt&&selTableId===cdt.id)selTableId="";
   closeModal();render();toast((cdt?cdt.name+" ":"")+"已清台"
    +(typeof _cdtDep!=="undefined"&&_cdtDep?"，退押金 "+money(_cdtDep):""));break}
 case "table-mode-ok":{
   var sel=mergeSel.map(tableById).filter(Boolean);
   if(sel.length<2){toast("至少选 2 桌");break}
   var mainT=sel[0],restT=sel.slice(1),modeNow=mergeMode;
   mergeMode="";mergeSel=[];
   if(modeNow==="merge"){
    if(!mergeInto(mainT,restT)){render();break}
    log("并台",restT.map(function(x){return x.name}).join("、")+" 并入 "+mainT.name);
    render();toast("已并台："+restT.map(function(x){return x.name}).join("、")+" 并入 "+mainT.name)}
   else if(mainT.status==="busy"){
    applyLink(mainT,restT,false);
    log("联台",tableLabel(mainT));
    render();toast("已联台："+tableLabel(mainT))}
   else{
    pendingLink={main:mainT.id,members:restT.map(function(x){return x.id})};
    render();openTableModal(mainT)}
   break}
 case "table-wait":{if(!t)break;
   var _wAll=(t.order||[]).filter(function(i){return i.status!=="returned"&&!cartFeeLine(i)});
   var wis=_wAll.filter(function(i){return !cartServed(i)});
   var _wServed=_wAll.length-wis.length;
   if(!wis.length){toast(_wServed?"勾选的都已上菜，不能等叫":"本桌还没有菜");break}
   var allWait=wis.every(function(i){return i.waitCall});
   var _wSent=wis.filter(function(i){return cartSentLike(i)});
   wis.forEach(function(i){i.waitCall=!allWait;if(i.waitCall){i.called=false;i.slow=false}});
   if(_wSent.length){var wtc=ensureTicketCfg(allWait?"urge":"waitcall");
    if(wtc.enabled&&wtc.autoPrint)
     printStationTickets(t,_wSent,allWait?"urge":"waitcall",allWait?"叫起单":"等叫单")}
   toast((allWait?("已取消全单等叫 "+wis.length+" 道"+(_wSent.length?"，已下单 "+_wSent.length+" 道已打叫起单":""))
    :("全单等叫 "+wis.length+" 道（"+cartMixText(wis)+"）"
     +(_wSent.length?"，已下单的已打等叫单通知后厨":"，送单后厨先别做")))
    +(_wServed?"；已上菜 "+_wServed+" 道不能等叫、已跳过":""));
   log(allWait?"取消等叫":"等叫",t.name);save();render();break}
 case "table-batch":{var tbCfg2=tbReadCfg(),tbGen=tbGenNames(tbCfg2);
   if(tbGen.error){toast(tbGen.error);tbPreviewRefresh();break}
   var tbTy=S.types.filter(function(x){return x.name===$("#tb-type").value})[0];
   tbGen.names.forEach(function(nm){
    var nt={id:uid("t"),name:nm,area:$("#tb-area").value,type:$("#tb-type").value,
     seats:tbTy?tbTy.seats:4,status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]};
    S.tables.push(nt);
    if(tqPicked!==null)tqPicked[nt.id]=true});
   S.settings.tableNumRule=tbCfg2;
   log("批量建桌","编号规则生成 "+tbGen.names.length+" 桌："+tbGen.names.join("、"));
   save();render();
   toast("已生成 "+tbGen.names.length+" 桌："+tbGen.names[0]
    +(tbGen.names.length>1?" … "+tbGen.names[tbGen.names.length-1]:"")
    +"，营业界面和桌码已同步");break}
 case "table-add":tableEditModal(null);break;
 case "table-create":{var cn=$("#te-name").value.trim();
   if(!cn){toast("填桌号");break}
   if(S.tables.some(function(x){return x.name===cn})){toast("桌号 "+cn+" 已存在");break}
   var ct={id:uid("t"),name:cn,area:$("#te-area").value,type:$("#te-type").value,
    seats:Math.max(1,parseInt($("#te-seats").value,10)||4),
    status:"free",people:0,waiter:"",openedAt:"",deposit:0,order:[]};
   S.tables.push(ct);
   if(tqPicked!==null)tqPicked[ct.id]=true;
   save();closeModal();render();
   toast("已新增桌台 "+cn+"，营业界面和桌码已同步");break}
 case "table-edit":tableEditModal(tableById(id));break;
 case "table-save":{var tt=tableById(id);if(!tt)break;
   var tn2=$("#te-name").value.trim();if(!tn2){toast("填桌号");break}
   if(S.tables.some(function(x){return x.id!==id&&x.name===tn2})){toast("桌号 "+tn2+" 已存在");break}
   var oldName=tt.name;
   tt.name=tn2;tt.area=$("#te-area").value;tt.type=$("#te-type").value;
   tt.seats=Math.max(1,parseInt($("#te-seats").value,10)||tt.seats);
   if(oldName!==tn2)S.reservations.forEach(function(r){if(r.table===oldName)r.table=tn2});
   save();closeModal();render();
   toast(oldName!==tn2
    ?"桌号已改："+oldName+" → "+tn2+"，营业界面、预订、桌码已同步，旧桌贴重新打印"
    :"桌台已保存");break}
 case "table-del":{var td=tableById(id);if(!td)break;
   if(td.status==="busy"){toast(td.name+" 营业中，先结账清台再删除");break}
   showModal("<h2>删除桌台 · "+esc(td.name)+"</h2><p class='muted'></p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="table-del-do" data-id="'+td.id+'">删除</button></div>');break}
 case "table-del-do":{var td2=tableById(id);
   S.tables=S.tables.filter(function(x){return x.id!==id});
   if(curTable===id)curTable=null;
   closeModal();render();toast("桌台已删除"+(td2?"："+td2.name:""));break}
 }
}
/* 巨型事件分发拆分：会员价活动模块动作（原 switch 内 mp- 分支原样搬出） */
function handleMpAct(act,el,id){
 switch(act){
 case "mp-focus":{mpEditId="";mpDraft=null;render();mpJumpForm();break}
 case "mp-edit":{ensureMemberCfg();mpEditId=id;mpDraft=null;render();mpJumpForm();break}
 case "mp-edit-cancel":{mpEditId="";mpDraft=null;render();revealId("memberPromos");break}
 case "mp-copy":{ensureMemberCfg();
  var mc=S.memberPromos.filter(function(p){return p.id===id})[0];if(!mc)break;
  var md=JSON.parse(JSON.stringify(mc));delete md.id;
  md.name=cloneCopyName(S.memberPromos,mc.name);md.on=false;
  md.used=0;md.offTotal=0;md.revenue=0;
  mpEditId="";mpDraft=md;render();mpJumpForm();
  toast("已复制整条设置：改名、时间、门店后点保存，保存前不会生效");break}
 case "mp-copy-text":{ensureMemberCfg();
  var mt=S.memberPromos.filter(function(p){return p.id===id})[0];if(!mt)break;
  copyTextAll(mpCopyText(mt),"活动内容已复制");break}
 case "mp-add":{ensureMemberCfg();var mpn=$("#mp-name").value.trim();
   if(!mpn){toast("填活动名");$("#mp-name").focus();break}
   var mpType=$("#mp-type").value,
       mpAmt=parseFloat($("#mp-amt").value)||0,
       mpGift=parseFloat($("#mp-gift").value)||0;
   if($("#mp-start").value&&$("#mp-end").value&&$("#mp-end").value<$("#mp-start").value){
    toast("结束日期不能早于开始日期");break}
   var mpDisc=parseFloat(($("#mp-disc")||{}).value)||0,
       mpCouponId=($("#mp-coupon")||{}).value||"",
       mpTiers=[1,2,3].map(function(n){return{
         amt:parseFloat((document.getElementById("mp-tier"+n+"-amt")||{}).value)||0,
         gift:parseFloat((document.getElementById("mp-tier"+n+"-gift")||{}).value)||0}})
        .filter(function(t){return t.amt>0&&t.gift>0});
   if(["会员专享满减","发券活动","充值赠送","储值套餐","积分兑换日","拉新有礼","会员日折扣","券包","权益卡","开卡礼","沉睡唤醒","圈人发券","消费有礼","节日有礼","首单有礼","结账推送券包","签到有礼","评价有礼","储值有礼"].indexOf(mpType)>=0
    &&mpGift<=0&&mpDisc<=0&&!mpCouponId&&!mpTiers.length
    &&!(parseFloat(($("#mp-giftpts")||{}).value)>0)
    &&!(parseFloat(($("#mp-giftbal")||{}).value)>0)
    &&!(parseFloat(($("#mp-openbal")||{}).value)>0)){
    toast("填赠送/抵扣金额或折扣率，不然活动没法生效");$("#mp-gift").focus();break}
   if(["积分兑换日"].indexOf(mpType)>=0&&mpAmt<=0){
    toast("填满额/充值额");$("#mp-amt").focus();break}
   var mpNum=function(i){return parseFloat((document.getElementById(i)||{}).value)||0};
   var mpVal=function(i){return (document.getElementById(i)||{}).value||""};
   var mpDish=dishById(mpVal("mp-dish")),mpGiftDish=dishById(mpVal("mp-giftdish"));
   var mpCoupon=(S.coupons||[]).filter(function(c){return c.id===mpCouponId})[0];
   var mpData={name:mpn,type:mpType,level:$("#mp-level").value,
    start:$("#mp-start").value,end:$("#mp-end").value,
    weekdays:($("#mp-wd")||{}).value?$("#mp-wd").value.trim():"",
    tag:($("#mp-tag")||{}).value?$("#mp-tag").value.trim():"",
    rfm:($("#mp-rfm")||{}).value||"",
    amt:mpAmt,gift:mpGift,desc:($("#mp-desc").value||"").trim(),
    discountRate:mpDisc,maxOff:mpNum("mp-maxoff"),
    dishId:mpVal("mp-dish"),dishName:mpDish?mpDish.name:"",
    cat:mpVal("mp-dishcat"),channels:mpVal("mp-channels"),
    timeFrom:mpVal("mp-tfrom"),timeTo:mpVal("mp-tto"),
    perLimit:mpNum("mp-perlimit"),dailyLimit:mpNum("mp-dailylimit"),
    quota:mpNum("mp-quota"),budget:mpNum("mp-budget"),
    stackable:mpVal("mp-stack")!=="0",
    pointsRate:mpNum("mp-ptsrate"),giftPoints:mpNum("mp-giftpts"),
    couponId:mpCouponId,couponName:mpCoupon?mpCoupon.name:"",
    couponQty:Math.max(1,mpNum("mp-couponqty")||1),tiers:mpTiers,
    birthdayBefore:mpNum("mp-bbefore"),birthdayAfter:mpNum("mp-bafter"),
    giftDishId:mpVal("mp-giftdish"),giftDishName:mpGiftDish?mpGiftDish.name:"",
    wakeDays:mpNum("mp-wakedays"),inviterGift:mpNum("mp-inviter"),
    inviteeGift:mpNum("mp-invitee"),openBalance:mpNum("mp-openbal"),
    cycleType:mpVal("mp-cycle"),
    cycleDay:mpVal("mp-cycleday")===""?null:parseInt(mpVal("mp-cycleday"),10),
    condType:mpVal("mp-cond")||"single",condCount:mpNum("mp-condcount"),
    giftBalance:mpNum("mp-giftbal"),giftGrowth:mpNum("mp-giftgrowth"),
    birthdayRange:mpVal("mp-brange")||"day",
    birthdayAwardAhead:mpNum("mp-baward"),signDays:mpNum("mp-signdays"),
    giftPriceMode:mpVal("mp-giftmode")||"low",
    nQty:mpNum("mp-nqty"),nPrice:mpNum("mp-nprice"),
    swapPrice:mpNum("mp-swapprice"),rechargeMultiple:mpNum("mp-rcmult"),
    storeScope:mpVal("mp-store")||"全部",balanceMin:mpNum("mp-balmin"),
    rewardScope:mpVal("mp-rewardscope"),cardType:mpVal("mp-cardtype")||"全部",
    segName:mpVal("mp-seg").trim(),packGapDays:mpNum("mp-packgap"),
    prizes:mpVal("mp-prizes").trim(),
    giftLevel:mpVal("mp-giftlevel"),giftLevelDays:mpNum("mp-giftleveldays"),
    cashbackPct:mpNum("mp-cashback"),commissionPct:mpNum("mp-commission")};
   mpData.on=!$("#mp-on")||$("#mp-on").checked;
   var mpOld=S.memberPromos.filter(function(p){return p.id===mpEditId})[0];
   if(mpOld&&mpOld.storeIds)mpData.storeIds=mpOld.storeIds.slice();
   else if(!mpOld&&mpDraft&&mpDraft.storeIds)mpData.storeIds=mpDraft.storeIds.slice();
   if(!mpOld&&S.memberPromos.some(function(p){return p.name===mpn})){
    toast("已有同名会员活动，换个名字再保存");$("#mp-name").focus();break}
   if(mpOld){Object.assign(mpOld,mpData);
    log("会员活动","编辑 "+mpn);mpEditId="";mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已保存"+(mpData.on?"并启用":"（已关闭）")+"："+mpn)}
   else{S.memberPromos.unshift(Object.assign({id:uid("mp"),used:0,offTotal:0,revenue:0},mpData));
    log("会员活动","新建 "+mpn);mpDraft=null;
    render();flushSave();revealId("memberPromos");
    toast("会员活动已新建"+(mpData.on?"并启用":"（已关闭）")+"："+mpn)}
   break}
 case "mp-toggle":{ensureMemberCfg();
   var mp=S.memberPromos.filter(function(p){return p.id===id})[0];
   mp.on=!mp.on;var mpInModal=!!document.getElementById("rcp-name");
   render();flushSave();
   if(mpInModal){var mpb3=document.createElement("button");
    mpb3.setAttribute("data-act","rc-promos-open");mpb3.style.display="none";
    document.body.appendChild(mpb3);mpb3.click();mpb3.remove()}
   else revealId("memberPromos");
   toast(mp.name+(mp.on?" 已启用":" 已停用"));break}
 case "mp-del":{ensureMemberCfg();
   var mpd=S.memberPromos.filter(function(p){return p.id===id})[0];
   S.memberPromos=S.memberPromos.filter(function(p){return p.id!==id});
   if(mpEditId===id)mpEditId="";
   render();flushSave();revealId("memberPromos");
   toast("已删除会员活动 "+(mpd?mpd.name:""));break}
 case "mp-issue":{ensureMemberCfg();ensureMarketingCfg();
   var mpi=S.memberPromos.filter(function(p){return p.id===id})[0];
   if(!mpi.on){toast("活动已关闭，先启用再发");break}
   if(mpi.type==="签到有礼"||mpi.type==="抽奖活动"){
    showModal("<h2>"+esc(mpi.name)+"</h2>"
     +'<label class="f"><span>会员</span><select id="mp-act-member">'
     +S.members.map(function(m){return '<option value="'+m.id+'">'
       +esc(m.name)+" "+esc(maskPhone(m.phone||""))+"</option>"}).join("")
     +"</select></label>"
     +(mpi.type==="抽奖活动"
       ?'<label class="f"><span>本次消费金额</span><input id="mp-draw-amt" type="number" min="0"></label>'
       :"")
     +'<div class="foot"><button class="btn" data-act="close">取消</button>'
     +'<button class="btn pri big" data-act="'
     +(mpi.type==="签到有礼"?"mp-signin-do":"mp-draw-do")
     +'" data-id="'+mpi.id+'">'
     +(mpi.type==="签到有礼"?"签到":"大转盘抽奖")+"</button></div>");
    break}
   var targets=S.members.filter(function(m){
    return memberPromoAudienceOk(mpi,m)&&!m.blacklist&&m.cardStatus!=="注销"
     &&(mpi.type!=="沉睡唤醒"
      ||memDaysSince(memBillStats(m).last||m.joinedAt)>=(mpi.wakeDays||S.memberRules.wakeDays||30))});
   if(!targets.length){toast("这个等级还没有会员");break}
   if(["发券活动","券包","开卡礼","沉睡唤醒","圈人发券","评价有礼"].indexOf(mpi.type)>=0){
    if(!mpi.gift&&!mpi.couponId&&!mpi.giftPoints&&!mpi.openBalance){
     toast("未填抵扣金额");break}
    var sentN=0;
    targets.forEach(function(m){
     if(!mpLimitOk(mpi,m))return;
     var qty=Math.max(1,mpi.couponQty||1),tpl=null;
     if(mpi.couponId)tpl=(S.coupons||[]).filter(function(c){
       return c.id===mpi.couponId})[0];
     if(tpl)for(var i=0;i<qty;i++){
       var c=issueCouponTo(m,tpl,"会员活动");
       if(mpi.packGapDays>0&&i>0)
        c.expireAt=couponDatePlus((tpl.days||30)+mpi.packGapDays*i);
       tpl.stock=Math.max(0,(tpl.stock||0)-1);tpl.issued=(tpl.issued||0)+1}
     else if(mpi.gift>0)for(var j=0;j<qty;j++){
       var c2=issueCouponTo(m,{name:mpi.name,amount:mpi.gift,
        threshold:mpi.amt||0},"会员活动");
       if(mpi.packGapDays>0&&j>0)
        c2.expireAt=couponDatePlus(30+mpi.packGapDays*j)}
     if(mpi.type==="开卡礼"){
      if(mpi.giftPoints>0){m.points=(m.points||0)+mpi.giftPoints;
       memberLedger(m,"开卡礼积分",0,mpi.giftPoints,mpi.name)}
      if(mpi.openBalance>0){m.balance+=mpi.openBalance;
       m.giftBalance=(m.giftBalance||0)+mpi.openBalance;
       memberLedger(m,"开卡礼余额",mpi.openBalance,0,mpi.name)}}
     mpRecordUse(mpi,m,mpi.openBalance||0,0);sentN++});
    render();flushSave();revealId("memberPromos");
    toast("已给 "+sentN+" 位"+mpi.level+"发券，结账选会员即可抵扣")}
   else{var sent=sendMemberSms(targets,
     "{姓名} {店名}「"+mpi.name+"」："+(mpi.desc||"报手机号"),mpi.name);
    render();toast(sent?"活动短信已进入发送队列 "+sent+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录")}
   break}
 case "mp-signin-do":{ensureMemberCfg();ensureMarketingCfg();
   var sp=S.memberPromos.filter(function(p){return p.id===id})[0];
   var sm=memberById(($("#mp-act-member")||{}).value);
   if(!sp||!sm)break;
   var sr=mpSignin(sp,sm);
   closeModal();render();flushSave();revealId("memberPromos");
   toast(sr.ok?sm.name+" 签到成功，连续 "+sr.streak+" 天"
     +(sr.granted?"，奖励已到账":""):sr.msg);break}
 case "mp-draw-do":{ensureMemberCfg();ensureMarketingCfg();
   var dp=S.memberPromos.filter(function(p){return p.id===id})[0];
   var dm=memberById(($("#mp-act-member")||{}).value);
   var damt=parseFloat(($("#mp-draw-amt")||{}).value)||0;
   if(!dp||!dm)break;
   if(dp.amt>0&&damt<dp.amt){toast("消费满 "+dp.amt+" 才能抽奖");break}
   if(!mpLimitOk(dp,dm)){toast("已达活动限次/名额/预算");break}
   var prizes=(dp.prizes||"").split(/[,，、]/).map(function(x){
     return x.trim()}).filter(Boolean).slice(0,8);
   if(!prizes.length){toast("先在活动设置里填抽奖奖项");break}
   var prize=prizes[Math.floor(Math.random()*prizes.length)];
   issueCouponTo(dm,{name:dp.name+"·"+prize,amount:dp.gift||0,threshold:0},
    "抽奖活动");
   mpRecordUse(dp,dm,0,damt);
   closeModal();render();flushSave();revealId("memberPromos");
   toast(dm.name+" 抽中："+prize);break}
 case "mp-group-add":{var gn=($("#mpg-new-name").value||"").trim();
   var gr=parseFloat($("#mpg-new-rate").value)||0;
   if(!gn){toast("填分组名字");break}
   if(!(gr>0&&gr<10)){toast("折扣填 0 到 10 之间，如 8");break}
   if(mpGroups().some(function(g){return g.name===gn})){toast("已有同名分组");break}
   var ng={id:uid("mpg"),name:gn,rate:gr,dishIds:S.dishes.map(function(d){return d.id})};window._mpEditGroup=ng.id;mpGroups().push(ng);window._mpPreviewGroup=ng.id;
   log("会员价分组","新建 "+gn+" "+gr+"折");save();render();revealId("memberPrice");
   toast("已新建分组："+gn+" "+gr+"折");break}
 case "mp-group-save":{var gg=mpGroups().filter(function(g){return g.id===id})[0];if(!gg)break;
   var gn2=($("#mpg-name-"+id).value||"").trim(),gr2=parseFloat($("#mpg-rate-"+id).value)||0;
   if(!gn2){toast("填分组名字");break}
   if(!(gr2>0&&gr2<10)){toast("折扣填 0 到 10 之间，如 8");break}
   gg.name=gn2;gg.rate=gr2;window._mpPreviewGroup=id;
   log("会员价分组","改 "+gn2+" "+gr2+"折");save();render();revealId("memberPrice");
   toast("分组已保存："+gn2+" "+gr2+"折");break}
 case "mp-group-del":{var gd=mpGroups().filter(function(g){return g.id===id})[0];if(!gd)break;
   var cnt=S.members.filter(function(m){return m.mpGroupId===id}).length;
   if(!confirm("删除分组「"+gd.name+"」？"+(cnt?cnt+" 个会员将改为不分组，结账用逐道会员价。":"")))break;
   S.memberRules.priceGroups=mpGroups().filter(function(g){return g.id!==id});
   S.members.forEach(function(m){if(m.mpGroupId===id)m.mpGroupId=""});
   if(window._mpPreviewGroup===id)window._mpPreviewGroup="";
   log("会员价分组","删除 "+gd.name);save();render();revealId("memberPrice");
   toast("分组已删除："+gd.name);break}
 case "mp-group-dishes":{window._mpEditGroup=id;window._mpPreviewGroup=id;render();revealId("memberPrice");break}
 case "mp-group-copy":{var gc=mpGroups().filter(function(g){return g.id===id})[0];if(!gc)break;
   var cn=gc.name+"副本",ci=2;while(mpGroups().some(function(g){return g.name===cn})){cn=gc.name+"副本"+ci;ci++}
   var nc={id:uid("mpg"),name:cn,rate:gc.rate,
    dishIds:Array.isArray(gc.dishIds)?gc.dishIds.slice():S.dishes.map(function(d){return d.id})};
   mpGroups().push(nc);window._mpEditGroup=nc.id;window._mpPreviewGroup=nc.id;
   log("会员价分组","复制 "+gc.name+" → "+cn);save();render();revealId("memberPrice");
   toast("已复制分组："+cn+"，改名字折扣勾选再保存");break}
 case "mp-group-preview":{window._mpPreviewGroup=id;render();revealId("memberPrice");break}
 }
}
/* 巨型事件分发拆分：账单模块动作（原 switch 内 bill- 分支原样搬出） */
function handleBillAct(act,el,id){
 switch(act){
 case "bill-filter":billF={from:$("#bf-from").value,to:$("#bf-to").value,table:$("#bf-table").value.trim(),pay:$("#bf-pay").value,shift:($("#bf-shift")||{}).value||"全部班次"};billLimit=50;billDbQuery(billF.from,billF.to);render();break;
  case "bill-range":{var _bd=parseInt(el.getAttribute("data-v"),10)||0;var _bt=new Date();var _bf=new Date(Date.now()-(_bd-1)*864e5);var _fmt=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};billF.from=_fmt(_bf);billF.to=_fmt(_bt);billF.shift="全部班次";billLimit=50;billDbQuery(billF.from,billF.to);render();break}
 case "bill-more":billLimit+=50;render();break;
 case "bill-all":billF={from:"",to:"",table:"",pay:"全部",shift:"全部班次"};billLimit=50;billDbQuery("","");render();break;
 case "bill-detail":billDetail(S.bills.filter(function(b){return b.id===id})[0]);break;
 case "bill-invoice":invoiceModal(S.bills.filter(function(b){return b.id===id})[0]);break;
 case "bill-invoice-issue":{var _ib=S.bills.filter(function(b){return b.id===id})[0];
   var _ir=invoiceIssue(_ib,{title:($("#inv-m-title")||{}).value,
    taxNo:($("#inv-m-tax")||{}).value,email:($("#inv-m-email")||{}).value});
   toast(_ir.msg);if(_ir.ok){save();closeModal();render()}break}
 case "bill-invoice-red":{var _rb=S.bills.filter(function(b){return b.id===id})[0];
   var _rr=invoiceRed(_rb,null,(($("#inv-red-reason")||{}).value||"").trim()||"手动红冲");
   toast(_rr.msg);if(_rr.ok){save();closeModal();render()}break}
 case "bill-reprint":{var _bp=S.bills.filter(function(b){return b.id===id})[0];
   if(_bp){_bp.reprintCount=(_bp.reprintCount||0)+1;_bp.reprintAt=localToday()+" "+nowT();
    log("补打账单",_bp.id+" "+_bp.label+" 第"+_bp.reprintCount+"次 "+_bp.reprintAt);save();
    var _rt="【补打 第"+_bp.reprintCount+"次 "+_bp.reprintAt+"】\n"+receiptText(_bp);
    _printNowText=_rt;
    ensurePrintRecords();
    var _orig=(S.printRecords||[]).filter(function(r){
      return r.kind==="前台"&&(r.title||"").indexOf(_bp.id)>=0})[0];
    window._reprintPrinterId=_orig?_orig.printerId:"";
    showModal("<h2>补打预览 · "+_bp.id+"</h2>"+receiptHtml(_rt)
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn teal big" data-act="print-now">打印补打单</button></div>');renderQrs()}
   break}
 case "bill-return-dish":{var b=S.bills.filter(function(x){return x.id===id})[0];
   if(!b){toast("账单不存在");break}
   if(isDayLocked(billBizDate(b))&&!isBossRole()){toast(billBizDate(b)+" 已日结锁定，退菜改账要老板权限");break}
   if(b.voided||b.refunded){toast("这单已退单，不能再退菜");break}
   var _idx=parseInt(el.getAttribute("data-idx"),10),bi=(b.items||[])[_idx];
   if(!bi){toast("这道菜不存在");break}
   if(bi.status==="returned"){toast("这道菜已经退过了，不能重复退");break}
   if(isGiftItem(bi)){toast("赠菜不能退菜退款");break}
   applyBillVoid(b,[{idx:_idx,qty:bi.qty}],function(){billDetail(b)});
   break}
 case "bill-void":billVoidModal(S.bills.filter(function(x){return x.id===id})[0]);break;
 case "bill-void-part":{var bp=S.bills.filter(function(x){return x.id===id})[0];
   if(!bp){toast("账单不存在");break}
   var sel=billVoidSel(bp);
   if(!sel.length){toast("先勾选要退的菜品");break}
   applyBillVoid(bp,sel);break}
 case "bill-void-all":{var ba=S.bills.filter(function(x){return x.id===id})[0];
   if(!ba){toast("账单不存在");break}
   applyBillVoid(ba,null);break}
 case "bill-refund":{var b3=S.bills.filter(function(x){return x.id===id})[0];
   if(!b3)break;
   if(isDayLocked(billBizDate(b3))&&!isBossRole()){toast(billBizDate(b3)+" 已日结锁定，退款改账要老板权限");break}
   if(b3.refunded||b3.voided||b3._refunding||b3._voiding){
    toast("这单已经退款/退单，不能重复退款");break}
   var _rfCalc=billVoidRefundCalc(b3,null);
   var _rfAmt=_rfCalc.refund,_rfChannel=_rfCalc.refundChannel;
   if(!refundSupGate(b3,Math.round((_rfAmt+(_rfCalc.creditCut||0))*100)/100,
     function(){var _rb=document.createElement("button");
      _rb.setAttribute("data-act","bill-refund");_rb.setAttribute("data-id",id);
      _rb.style.display="none";document.body.appendChild(_rb);_rb.click();
      if(_rb.parentNode)_rb.parentNode.removeChild(_rb)}))break;
   b3._refunding=true;
   if(!b3._pendingRefundKey)b3._pendingRefundKey=b3.id+"-R"+Date.now().toString(36)
    +Math.random().toString(36).slice(2,7);
   flushSave(); /* 幂等键先真落账, 崩溃重试同一键不重复退 */
   toast("正在真支付原路退款 "+money(_rfChannel)
    +(_rfCalc.refundBal>0?"，退会员余额 "+money(_rfCalc.refundBal):"")
    +(_rfCalc.refundDeposit>0?"，退押金 "+money(_rfCalc.refundDeposit):"")
    +"…");
   (_rfChannel>0?refundBillReal(b3,_rfChannel,"整单退款",
     b3._pendingRefundKey):Promise.resolve()).then(function(){
    b3._refunding=false;b3._refundPending=false;b3._refundSupAuthed=false;
    delete b3._pendingRefundKey;
    b3.refunded=true;b3.voided=true;couponReturnOnRefund(b3);
    b3.refundAmt=Math.round(((b3.refundAmt||0)+_rfAmt)*100)/100;
    b3.voidedAmt=Math.round(((b3.voidedAmt||0)+_rfAmt)*100)/100;
    if(!Array.isArray(b3.refundPays))b3.refundPays=[];
    if(Array.isArray(b3.comboPays)&&b3.comboPays.length&&_rfChannel>0){
     var _cs3=b3.comboPays.reduce(function(a,cp){
      return a+(cp.amount||0)},0),_cd3=0;
     b3.comboPays.forEach(function(cp,ci){
      var _a3=ci===b3.comboPays.length-1
       ?Math.round((_rfChannel-_cd3)*100)/100
       :(_cs3>0?Math.round(_rfChannel*(cp.amount||0)/_cs3*100)/100:0);
      _cd3=Math.round((_cd3+_a3)*100)/100;
      if(_a3>0)b3.refundPays.push({method:cp.method,amount:_a3})})}
    else if(_rfChannel>0)
     b3.refundPays.push({method:b3.method||"现金",amount:_rfChannel});
    if(_rfCalc.refundBal>0)
     b3.refundPays.push({method:"会员余额",amount:_rfCalc.refundBal});
    if(_rfCalc.refundDeposit>0){
     b3.refundPays.push({method:"押金",amount:_rfCalc.refundDeposit});
     b3._rbDep=Math.round(((b3._rbDep||0)
      +_rfCalc.refundDeposit)*100)/100;
     depositLedgerAdd("退押金",_rfCalc.refundDeposit,
      b3.depositMethod||"现金",b3.depositTradeNo||"","已退",
      {billId:b3.id,tableId:b3.tableId||"",table:b3.label||""},
      "整单退款退押金抵扣部分")}
    if(_rfCalc.refundPrepaid>0){
     b3.refundPays.push({method:"预付抵扣",
      amount:_rfCalc.refundPrepaid});
     b3._rbPrepaid=Math.round(((b3._rbPrepaid||0)
      +_rfCalc.refundPrepaid)*100)/100;
     var _pa3=b3.prepaidAcctId?prepaidAcctById(b3.prepaidAcctId):null;
     if(_pa3){_pa3.balance=Math.round(
       ((+_pa3.balance||0)+_rfCalc.refundPrepaid)*100)/100;
      prepaidLedgerAdd("退款退预付",_pa3,_rfCalc.refundPrepaid,
       "预付抵扣","","已退",b3.id,"整单退款退回预付款账户")}
     else b3.prepaidRestorePending=Math.round(
      ((b3.prepaidRestorePending||0)+_rfCalc.refundPrepaid)*100)/100}
    b3.paid=0;b3.subtotal=0;b3._u=Date.now();
    invoiceRed(b3,null,"整单退款红冲");
    billStockRestore(b3,null,"退款回库");billMemberRollback(b3,1,"整单退款");
    save();billDetail(b3);
    toast("已原路退款 "+money(_rfChannel)+" 到客人账户"
     +(_rfCalc.refundBal>0?"，退会员余额 "+money(_rfCalc.refundBal):""))})
    .catch(function(e){b3._refunding=false;b3._refundSupAuthed=false;
     if(e&&e.pending){b3._refundPending=true;save();
      toast("退款待确认，没退单："+(e.message||e)
       +"。稍后再点退款用同一退款单号查确认，不要现金另退")}
     else toast("退款失败："+(e.message||e))});
   break}
 case "bill-reverse-code":{
   var _selPhone=(($("#bra-phone")||{}).value)||"";
    var _rr=smsCodeSend("reverse:"+id,billReverseAuthPhone(_selPhone),"反结账授权验证码");
    if(_rr.ok||_rr.pending)log("反结账验证码发送",id+" "+maskPhone(billReverseAuthPhone(_selPhone)));
   toast(_rr.msg);break}
 case "bill-reverse-auth-do":{var bra=S.bills.filter(function(x){return x.id===id})[0];
   if(!bra)break;
   var _mgr=(($("#bra-mgr")||{}).value||"").trim();
   var _code2=(($("#bra-code")||{}).value||"").trim();
   var _mgrSet=(S.checkoutCfg||{}).managerCode||"";
   if(_code2){var _ck2=smsCodeCheck("reverse:"+id,_code2);
    if(!_ck2.ok){toast(_ck2.msg);break}}
   else if(_mgrSet){
    if(_mgr!==_mgrSet){toast("店长授权码不对，或发短信验证码授权");break}}
   else if(!isBossRole()){
    toast("还没设店长授权码，也没用验证码，不能反结账。先在结账参数设店长授权码");break}
   bra._reverseAuthed=true;
   log("反结账授权",bra.id+" "+(_code2?("短信验证码 "+maskPhone((($("#bra-phone")||{}).value)||"")):"店长授权码"));
   closeModal();
   var _rb=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb){_rb=document.createElement("button");_rb.setAttribute("data-act","bill-reverse");
    _rb.setAttribute("data-id",id);_rb.style.display="none";document.body.appendChild(_rb)}
   _rb.click();
   break}
 case "bill-reverse-reason-pick":{var _ta=$("#brr-reason");if(_ta)_ta.value=el.getAttribute("data-r");break}
 case "bill-reverse-reason-do":{var brb=S.bills.filter(function(x){return x.id===id})[0];
   if(!brb)break;
   var _reason=(($("#brr-reason")||{}).value||"").trim();
   if(!_reason){toast("先写反结账原因");break}
   brb._reverseReason=_reason;closeModal();
   var _rb2=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb2){_rb2=document.createElement("button");_rb2.setAttribute("data-act","bill-reverse");
    _rb2.setAttribute("data-id",id);_rb2.style.display="none";document.body.appendChild(_rb2)}
   _rb2.click();
   break}
 case "bill-reverse-table-pick":{var brp=S.bills.filter(function(x){return x.id===id})[0];
   if(!brp)break;
   brp._reverseTableId=el.getAttribute("data-t");closeModal();
   var _rb3=document.querySelector('[data-act="bill-reverse"][data-id="'+id+'"]');
   if(!_rb3){_rb3=document.createElement("button");_rb3.setAttribute("data-act","bill-reverse");
    _rb3.setAttribute("data-id",id);_rb3.style.display="none";document.body.appendChild(_rb3)}
   _rb3.click();
   break}
 case "bill-reverse":{var b3=S.bills.filter(function(x){return x.id===id})[0];
   if(!b3)break;
   if(!b3._reverseReason){billReverseReasonModal(b3);break}
   if(!b3._reverseAuthed){billReverseAuthModal(b3);break}
   if(b3.refunded||b3.voided){toast("已退款/退单账单不能反结账");break}
   if(b3.payTradeNo){toast("真支付账单不能直接反结账，先退款原路退回再处理");break}
   if(invoiceNetForBill(b3.id)>0.005){toast("这单已开票，先在账单里红冲发票再反结账");break}
   if(isDayLocked(billBizDate(b3))&&!isBossRole()){toast(billBizDate(b3)+" 已日结锁定，反结账改账要老板权限");break}
   /* 堂食单回桌台(free/paid 都可恢复), 只有快餐单回快餐购物车;
      原桌被新单占用时明确选桌, 不 silently 转快餐丢桌台关联 */
   var _isFast=b3.ctx==="fast",target=null;
   if(!_isFast){
    var _orig=(b3._reverseTableId?S.tables.filter(function(x){return x.id===b3._reverseTableId})[0]:null)
     ||(b3.tableId?S.tables.filter(function(x){return x.id===b3.tableId})[0]:null)
     ||S.tables.filter(function(x){return x.name===b3.label})[0];
    if(_orig&&(_orig.status==="free"||_orig.status==="paid"
     ||(_orig.status==="busy"&&!(_orig.order||[]).length)))target=_orig;
    else{billReversePickTableModal(b3);break}}
   else if(S.fastCart.length){toast("快餐购物车有未结订单，先处理再反结账");break}
   b3._reverseAuthed=false;delete b3._reverseTableId;
   if(target){target.status="busy";target.order=b3.items.filter(function(i){return i.status!=="returned"});
    target._reverseCount=(b3.reverseCount||0)+1;
    target.people=b3.people||2;target.memberId=b3.memberId||(billMemberOf(b3)?billMemberOf(b3).id:"");target.memberOwners=Array.isArray(b3.memberOwners)?b3.memberOwners:[];target.deposit=b3.split?(b3.depositUsed||0):(b3.deposit||0);target.openedAt=nowT();target.openedAtISO=new Date().toISOString();target.paidAt="";target.autoClearAt=0;target.prebillAt="";target.prebillSig="";curTable=target.id;view="biz"}
   else{S.fastCart=b3.items.filter(function(i){return i.status!=="returned"});S._fastReverseCount=(b3.reverseCount||0)+1;view="fast"}
   couponReturnOnRefund(b3);
   billStockRestore(b3,null,"反结账回库");billMemberRollback(b3,1,"反结账");
   (target?target.order:S.fastCart).forEach(function(i){delete i._stkMoves});
   if(b3.depositRefund>0)depositLedgerAdd("收押金",b3.depositRefund,
    b3.depositMethod||"现金",b3.depositTradeNo||"","已收",
    {billId:b3.id,tableId:target?target.id:(b3.tableId||""),table:target?target.name:(b3.label||"")},
    "反结账收回退押金");
   if(b3.depositUsed>0)depositLedgerAdd("押金转桌",b3.depositUsed,
    b3.depositMethod||"现金",b3.depositTradeNo||"","待抵扣",
    {billId:b3.id,tableId:target?target.id:(b3.tableId||""),table:target?target.name:(b3.label||"")},
    "反结账押金恢复待抵扣");
   if(target){target.depositMethod=b3.depositMethod||target.depositMethod||"现金";
    target.depositTradeNo=b3.depositTradeNo||target.depositTradeNo||""}
   S.bills.splice(S.bills.indexOf(b3),1);log("反结账",b3.id+" "+b3.label+(target&&target.name!==b3.label?" 恢复到 "+target.name:"")+" 原因："+(b3._reverseReason||""));
   render();toast(target?("已反结账，订单恢复到 "+target.name+"，可重新结账"):"已反结账，订单恢复，可重新结账");break}
 }
}
/* 巨型事件分发拆分：支付模块动作（原 switch 内 pay- 分支原样搬出） */
function handlePayAct(act,el,id){
 switch(act){
 case "pay-method":co.method=el.getAttribute("data-p");
   $$("#co-pays .btn").forEach(function(b){b.classList.toggle("pri",b===el)});
    coPayNoteUpdate();coRecalc();break;
 case "pay-add":{var pn=el.getAttribute("data-name");
   if(payListEnsure().some(function(x){return x.name===pn})){toast("已有「"+pn+"」，在上面启用就行");break}
   S.settings.payList.push({name:pn,on:true});payListSyncFlags();save();render();
   toast("已新增支付方式："+pn+"，结账页能选了");break}
 case "pay-add-custom":{var cn=(($("#pay-custom-name")||{}).value||"").trim();
   if(!cn){toast("先填支付方式名称");break}
   if(payListEnsure().some(function(x){return x.name===cn})){toast("已有「"+cn+"」");break}
   S.settings.payList.push({name:cn,on:true});payListSyncFlags();save();render();
   toast("已新增支付方式："+cn+"，结账页能选了");break}
 case "pay-up":case "pay-down":{var pi=parseInt(el.getAttribute("data-i"),10),
   pj=act==="pay-up"?pi-1:pi+1,L9=payListEnsure();
   if(pj<0||pj>=L9.length)break;
   var tmp9=L9[pi];L9[pi]=L9[pj];L9[pj]=tmp9;save();render();break}
 case "pay-edit":{var ei=parseInt(el.getAttribute("data-i"),10),ex=payListEnsure()[ei];
   if(!ex)break;
   showModal('<h2>编辑支付方式</h2><label class="f"><span>名称</span>'
    +'<input id="pay-edit-name" value="'+esc(ex.name)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn red" data-act="pay-del" data-i="'+ei+'">删除</button>'
    +'<button class="btn pri big" data-act="pay-edit-save" data-i="'+ei+'">保存</button></div>');
   break}
 case "pay-edit-save":{var si=parseInt(el.getAttribute("data-i"),10),
   sn=(($("#pay-edit-name")||{}).value||"").trim(),sx=payListEnsure()[si];
   if(!sx||!sn){toast("名称不能为空");break}
   if(payListEnsure().some(function(x,j){return j!==si&&x.name===sn})){toast("已有「"+sn+"」");break}
   sx.name=sn;payListSyncFlags();save();closeModal();render();
   toast("支付方式已改名为："+sn);break}
 case "pay-del":{var di=parseInt(el.getAttribute("data-i"),10),dx=payListEnsure()[di];
   if(!dx)break;S.settings.payList.splice(di,1);payListSyncFlags();save();closeModal();render();
   toast("已删除支付方式："+dx.name);break}
 case "pay-save":payListSyncFlags();
   S.settings.tableware=$("#sys-tableware").checked;
    S.settings.tablewarePrice=parseFloat($("#sys-tableware-price").value)||0;
    render();toast("支付设置已保存"+(S.settings.tableware?"，餐具 "+money(S.settings.tablewarePrice)+"/人":""));break;
 case "pay-gateway-save":{if(!payAdminOk()){toast("支付设置仅老板/店长可改");break}var pg=ensurePayCfg();
   var _pgCand=payCfgCandidate({enabled:$("#pg-enabled").checked,
    mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value,
    rate:$("#pg-rate").value.trim()||"3.8"});
   var _pgVal=payCfgValidate(_pgCand);
   if(!_pgVal.ok){toast(_pgVal.msg+"，正式配置没改");break}
   var _pgOld=(pg.enabled?"开通":"关闭")+" "+pg.mode+" 商户号 "
    +(pg.mchId||"未填")+" 接口 "+(pg.apiUrl||"未填")+" 签名 "+pg.signType;
   pg.enabled=_pgCand.enabled;pg.mode=_pgCand.mode;pg.apiUrl=_pgCand.apiUrl;
   pg.mchId=_pgCand.mchId;pg.secret=_pgCand.secret;
   pg.signType=_pgCand.signType;pg.rate=_pgCand.rate;
   log("真支付设置",_pgOld+" → "+(pg.enabled?"开通":"关闭")+" "+pg.mode
    +" 商户号 "+(pg.mchId||"未填")+" 接口 "+(pg.apiUrl||"未填")
    +" 签名 "+pg.signType+($("#pg-secret").value.trim()?" 密钥已更新":"")
    +(_pgVal.warn?"（"+_pgVal.warn+"）":""));
   save();render();
   toast(pg.enabled?(payReady()?"真支付已开通，结账扫付款码到账才结账"
     :"真支付还没配全："+(pg.mode==="cloud"?"云端模式要先云端登录":"填接口地址和商户号"))
    :"真支付已关闭，微信/支付宝按线下已收款记账");break}
 case "pay-recon-run":{var _prt=(($("#pay-recon-text")||{}).value||"").trim();
   if(!_prt){toast("先导入平台账单 CSV，或把账单内容粘贴到框里再对账");break}
   var _prr=payReconcileCsv(_prt);
   if(!_prr.ok){toast("对账没跑成："+_prr.error);break}
   render();toast("平台对账完成：账单 "+_prr.total+" 笔，对上 "+_prr.matched
    +" 笔，差异 "+_prr.diffCount+" 笔"+(_prr.diffCount?"，看下方差异清单":""));break}
 case "pay-gateway-test":{if(!payAdminOk()){toast("支付设置仅老板/店长可改");break}var pgm=$("#pg-msg");
   /* 测试只用候选配置, 不改正式收款主体(旧逻辑直接改 pg2,
      没保存也换了商户号/密钥且无审计日志) */
   var pg2=payCfgCandidate({enabled:true,mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value});
   var _pgVal2=payCfgValidate(pg2);
   if(!_pgVal2.ok){if(pgm)pgm.textContent=_pgVal2.msg;toast(_pgVal2.msg);break}
   if(pgm)pgm.textContent="正在测试接口…";
   payReq("/query",{mchId:pg2.mchId,outTradeNo:"TEST"+Date.now(),tradeNo:""},pg2)
   .then(function(d){var msg="接口能连通，返回 status="+(d.status||d.tradeStatus||"（无）")
      +"。保存设置并打开开通后即可真收款。";
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)})
   .catch(function(e){var msg="接口测试没通："+(e.message||e);
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)});
   break}
 case "pay-auth-submit":{var ac=$("#co-auth-code");
   payCreate(ac?ac.value.trim():"");break}
 case "pay-qr-create":payCreate("");break;
 case "pay-query-now":
   if(co&&co._payOrder){co._payOrder.deadline=Date.now()+60000;
    payPanelStatus("正在查询付款状态…");payPoll(true)}
   else payPanelStatus("还没下单，先扫客人付款码或生成收款码",true);
   break;
 case "prepaid-acct-add":{
   var ppName=(($("#pp-name")||{}).value||"").trim();
   var ppPhone=(($("#pp-phone")||{}).value||"").trim();
   var ppAmt=Math.round((parseFloat(($("#pp-amount")||{}).value)||0)*100)/100;
   var ppMethod=($("#pp-method")||{}).value||"现金";
   var ppTrade=(($("#pp-trade")||{}).value||"").trim();
   if(!ppName){toast("填客户姓名");break}
   if(!(ppAmt>0)){toast("填预付金额");break}
   var ppAcct=prepaidAccounts().filter(function(a){
    return ppPhone&&a.phone===ppPhone&&(!a.status||a.status==="正常")})[0];
   if(!ppAcct){ppAcct={id:uid("ppa"),name:ppName,phone:ppPhone,
     balance:0,status:"正常",memberId:"",createdAt:today()+" "+nowT()};
    prepaidAccounts().unshift(ppAcct)}
   ppAcct.name=ppName;ppAcct.method=ppMethod;ppAcct.tradeNo=ppTrade;
   ppAcct.balance=Math.round(((+ppAcct.balance||0)+ppAmt)*100)/100;
   prepaidLedgerAdd("收预付",ppAcct,ppAmt,ppMethod,ppTrade,"已收","",
    "预付款收款");
   log("收预付款",ppName+" "+money(ppAmt)+" "+ppMethod);
   save();render();
   toast(ppName+" 预付款已收 "+money(ppAmt)+"，余额 "+money(ppAcct.balance));
   break}
 case "prepaid-acct-refund":{
   var prAcct=prepaidAcctById(id);if(!prAcct)break;
   showModal("<h2>退预付 · "+esc(prAcct.name)+"</h2>"
    +'<p class="muted">余额 '+money(prAcct.balance||0)
    +(prAcct.method?" · 原收款 "+esc(prAcct.method):"")
    +(prAcct.tradeNo?" · 交易号 "+esc(prAcct.tradeNo):"")+"</p>"
    +'<label class="f"><span>退款金额（元）</span>'
    +'<input id="pp-refund-amt" type="number" min="0" step="0.01" value="'
    +(prAcct.balance||0)+'"></label>'
    +'<label class="f"><span>退款方式</span><select id="pp-refund-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(prAcct.method||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="pp-refund-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="prepaid-acct-refund-do" data-id="'
    +esc(prAcct.id)+'">确认退预付</button></div>');
   break}
 case "prepaid-acct-refund-do":{
   var prA=prepaidAcctById(id);if(!prA)break;
   var prAmt=Math.round((parseFloat(($("#pp-refund-amt")||{}).value)||0)*100)/100;
   var prMethod=($("#pp-refund-method")||{}).value||"现金";
   var prTrade=(($("#pp-refund-trade")||{}).value||"").trim();
   if(!(prAmt>0)){toast("填退款金额");break}
   if(prAmt>(+prA.balance||0)+0.005){
    toast("退款超过预付余额 "+money(prA.balance||0));break}
   prA.balance=Math.round(((+prA.balance||0)-prAmt)*100)/100;
   prepaidLedgerAdd("退预付",prA,prAmt,prMethod,prTrade,"已退","",
    "预付款退款");
   log("退预付款",prA.name+" "+money(prAmt)+" "+prMethod);
   save();closeModal();render();
   toast(prA.name+" 已退预付 "+money(prAmt)
    +"（"+prMethod+"），余额 "+money(prA.balance));
   break}
 case "pay-panel-cancel":payPanelCancel();break;
 }
}
