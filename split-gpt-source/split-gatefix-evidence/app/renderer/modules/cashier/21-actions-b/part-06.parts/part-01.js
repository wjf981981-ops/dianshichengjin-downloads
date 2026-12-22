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
