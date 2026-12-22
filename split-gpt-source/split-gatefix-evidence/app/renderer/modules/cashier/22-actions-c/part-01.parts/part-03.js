function handleMktDecorAct(act,el,id,ctx,t,e){
 switch(act){
 case "text-tpl":applyTextTpl(el.getAttribute("data-v"));break;
 case "text-tpl-cat":ttCat=el.getAttribute("data-v")||"全部";render();break;
 case "text-tt-tab":ttTab=el.getAttribute("data-v")||"tpl";render();break;
 case "text-tt-font":{if(!S.brand)S.brand={name:"",font:"serif"};
   S.brand.font=el.getAttribute("data-v")||"serif";applyBrand();save();render();
   toast("店名字体已切换并保存");break}
 case "text-tt-style":{S.theme.fontEffect=el.getAttribute("data-v")||"none";
   if(S.theme.fontEffect!=="none")S.theme.dynFx=true;applyTheme();save();render();
   toast("文字样式已切换并保存");break}
 case "text-tt-anim":{if(!S.brand)S.brand={name:"",font:"serif"};
   S.brand.textAnim=el.getAttribute("data-v")||"none";applyBrand();save();render();
   toast(S.brand.textAnim==="none"?"文字动画已关闭":"文字动画已开启并保存");break}
 case "text-tpl-size-reset":if(!S.brand)S.brand={name:"",font:"serif"};S.brand.textTplSize=100;applyBrand();save();render();break;
 case "fold-toggle":{
   var fc=el.closest(".card.fold-card");
   if(fc)setFold(fc,fc.classList.contains("fold-closed"));break}
 case "fold-all":case "fold-none":{
   var _fsel=(window._foldCatSel||{})[view];
   $$("#view .card.fold-card").forEach(function(c){
    if(act==="fold-all"&&_fsel&&c._foldCat===_fsel)c.style.display="";
    setFold(c,act==="fold-all")});break}
case "mkt-extra-save":{ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
S.mktExtra.claimWd=$("#mx-claim-wd").value.trim();
S.mktExtra.claimLimit=parseInt($("#mx-claim-limit").value,10)||0;
S.mktExtra.accTh=parseFloat($("#mx-acc-th").value)||0;
S.mktExtra.accCoupon=$("#mx-acc-coupon").value;
S.mktExtra.swapDish=$("#mx-swap-dish").value;
S.mktExtra.swapPrice=parseFloat($("#mx-swap-price").value)||0;
S.mktExtra.swapTh=parseFloat($("#mx-swap-th").value)||0;
S.mktExtra.autoDish=$("#mx-auto-dish").value;
S.mktExtra.autoMode=$("#mx-auto-mode").value;
S.mktExtra.autoReducible=$("#mx-auto-reducible").checked;
S.mktExtra.bestCoupon=$("#mx-best-coupon").checked;
save();render();revealId("mktCouponOps");toast("已保存");break}
case "mkt-rules-save":{ensureMarketingCfg();
S.mktRules={stackMember:$("#mr-stack-member").checked,
stackCoupon:$("#mr-stack-coupon").checked,stackGroup:$("#mr-stack-group").checked,
stackAsset:!$("#mr-stack-asset")||$("#mr-stack-asset").checked,
stackDish:!$("#mr-stack-dish")||$("#mr-stack-dish").checked,
budgetWarn:$("#mr-budget-warn").checked,autoOnline:$("#mr-auto").checked,
maxOff:parseFloat($("#mr-maxoff").value)||0,
remindDays:parseInt($("#mr-remind").value,10)||3};
$$(".mr-chan").forEach(function(el){S.mktChannels[el.getAttribute("data-c")]=el.checked});
log("活动规则设置","叠加会员"+(S.mktRules.stackMember?"可":"否")+" 叠加券"+(S.mktRules.stackCoupon?"可":"否"));
render();toast("活动规则已保存");break}
case "mkt-export":{ensureMarketingCfg();
var mcsv="活动名,分类,类型,状态,参与次数,领取发放,售卖,累计让利,带动营收,预算,剩余限量,规则\n"
+S.promos.map(function(p){return[p.name,promoCat(p),p.type,promoActiveNow(p)?"已启用·进行中":p.on?"已启用·未生效":"已关闭",
p.used||0,p.claimed||0,p.sold||0,p.discountTotal||0,p.revenue||0,p.budget||0,
promoStockLeft(p)===null?"不限":promoStockLeft(p),promoRuleText(p)].map(function(v){
return csvCell(v)}).join(",")}).join("\n")
+"\n\n优惠券,类型,库存,已发,已用\n"
+S.coupons.map(function(c){return[c.name,c.type,c.stock,c.issued,c.used].map(csvCell).join(",")}).join("\n");
impDownloadXlsxFromCsv(mcsv,"营销活动报表-"+today()+".xlsx");
toast("活动报表已导出");break}
 case "mpg-all":document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=true});mpgSelCount();break;
 case "mpg-none":document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=false});mpgSelCount();break;
 case "mpg-invert":document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=!x.checked});mpgSelCount();break;
 case "mpg-cat-all":case "mpg-cat-none":{var on=act==="mpg-cat-all";
   document.querySelectorAll("#mpg-dish-list label[data-mpg-cat]").forEach(function(l){
    if(l.getAttribute("data-mpg-cat")===el.getAttribute("data-v"))l.querySelector(".mpg-dish").checked=on});
   mpgSelCount();break}
 case "mpg-search-check":{var q2=((document.getElementById("mpg-search")||{}).value||"").trim();
   document.querySelectorAll("#mpg-dish-list label[data-mpg-name]").forEach(function(l){
    if(!q2||l.getAttribute("data-mpg-name").indexOf(q2)>=0)l.querySelector(".mpg-dish").checked=true});
   mpgSelCount();toast("搜到的菜已全勾上，点保存勾选生效");break}
 case "mpg-dishes-save":{var ge=mpGroups().filter(function(g){return g.id===id})[0];if(!ge)break;
   ge.dishIds=[...document.querySelectorAll(".mpg-dish:checked")].map(function(x){return x.value});
   log("会员价分组",ge.name+" 打折菜 "+ge.dishIds.length+" 道");save();render();revealId("memberPrice");
   toast(ge.name+" 已保存："+ge.dishIds.length+" 道菜按 "+ge.rate+" 折，没勾的用原会员价");break}
 case "mt-tab":case "mt-sub":case "mt-cat":case "mt-font":case "mt-align":case "mt-animkind":case "mt-anim":case "mt-phrase":{
   readMiniDecor();var _t=miniTextCfg(),_v=el.getAttribute("data-v");
   if(act==="mt-tab")_t.tab=_v;else if(act==="mt-sub")_t.sub=_v;
   else if(act==="mt-cat")_t.cat=_v;else if(act==="mt-font")_t.font=_v;
   else if(act==="mt-align")_t.align=_v;else if(act==="mt-animkind")_t.animKind=_v;
   else if(act==="mt-anim")_t.anim=_v;else if(act==="mt-phrase")_t.text=_v;
   save();render();decorStay();miniPhoneRefresh();break}
 case "mt-bold":case "mt-italic":{readMiniDecor();var _t2=miniTextCfg();
   if(act==="mt-bold")_t2.bold=!_t2.bold;else _t2.italic=!_t2.italic;
   save();render();decorStay();miniPhoneRefresh();break}
 case "mt-flower":{readMiniDecor();var _t3=miniTextCfg();
   var _fl=[["#b8860b","#fff3cf"],["#a4001d","#ffe9a8"],["#d6336c","#ffe3ee"],["#0b7285","#d3f9f5"],["#5f3dc4","#e5dbff"],["#191b20","#ffffff"]];
   var _f=_fl[parseInt(el.getAttribute("data-v"),10)||0];
   _t3.color=_f[0];_t3.bg=_f[1];_t3.bgOn=true;_t3.glowOn=true;_t3.glow=_f[0];
   save();render();decorStay();miniPhoneRefresh();break}
 case "mt-tpl":{readMiniDecor();var _t4=miniTextCfg();
   var _cols=["#7a1f1f","#b8860b","#0b7285","#d6336c","#5f3dc4","#191b20"];
   _t4.color=_cols[parseInt(el.getAttribute("data-v"),10)||0];
   _t4.text=_t4.cat+" · "+(ensureMiniDecor().bannerTitle||"今日招牌");
   save();render();decorStay();miniPhoneRefresh();toast("已套用"+_t4.cat+"模板");break}
 case "mt-fav":{readMiniDecor();var _t5=miniTextCfg();
   if(_t5.fav.indexOf(_t5.anim)<0)_t5.fav.push(_t5.anim);
   save();render();decorStay();toast("已收藏动画："+_t5.anim);break}
 case "global-go":{
   if(el.getAttribute("data-anchor")==="assistantGuide"){
    renderGlobalResults("");
    var gsA=$("#globalSearch");if(gsA)gsA.value="";
    assistantGuideModal();break}
   if(el.getAttribute("data-anchor")==="upgradeModal"){
    renderGlobalResults("");
    var gsU=$("#globalSearch");if(gsU)gsU.value="";
    openUpgradeModal();break}
   var gKind=el.getAttribute("data-kind"),gQ=el.getAttribute("data-q")||"";
   view=el.getAttribute("data-v");if(view==="supply"){view="group";grpTab="supply"}
   if(view!=="biz"){curTable=null;mergeMode="";mergeSel=[]}
   if(gKind==="dish"){dishQ=gQ;catF=""}
   if(gKind==="member")memSearchQ=gQ;
   if(gKind==="stock"){stockQ=gQ;stockCat="全部";stockStatus="全部"}
   renderGlobalResults("");
   var gsInput=$("#globalSearch");if(gsInput)gsInput.value="";
   var gAnchor=el.getAttribute("data-anchor");
   if(gAnchor&&gAnchor.indexOf("stk")===0)stockTab=stockTabOf(gAnchor);
   if(gKind==="stock")stockTab="list";
   render();viewTop();
   if(gAnchor)setTimeout(function(){
    var ga=document.getElementById(gAnchor);
    if(ga){expandFoldAncestors(ga);ga.scrollIntoView({block:"start"})}},60);
   if(gKind==="member")setTimeout(function(){
    var ml=document.getElementById("memberList");
    if(ml)ml.scrollIntoView({block:"start"})},60);
   if(gKind==="dish")toast("菜品「"+gQ+"」已带到营业点菜搜索");
   if(gKind==="stock")toast("库存「"+gQ+"」已筛选");
   break}
 case "pre-back":{
  var wasDraft=!!(preOrderCtx&&preOrderCtx.draft),pr=wasDraft?null:preRes();
  var fromBiz=!!(preOrderCtx&&preOrderCtx.from==="biz");
  if(pr){syncPreOrder(pr);log("预点菜",pr.name+" "+pr.table+" "+(pr.preOrder||"无")+" "+money(pr.preAmount))}
  preOrderCtx=null;
  if(fromBiz&&pr){view="biz";render();
   reservedInfoModal(S.tables.filter(function(x){return x.name===pr.table})[0]||null,pr)}
  else render();
  var backEl=document.getElementById(wasDraft?"resNew":"resMap");
  if(backEl)backEl.scrollIntoView({block:"start"});
  toast(wasDraft?(rvDraftPre.length?"已预点 "+preOrderText(rvDraftPre)+" · "+money(orderTotal(rvDraftPre))+"，点添加预订一起保存":"还没预点菜")
   :pr?pr.table+" "+pr.name+" 预点菜已保存："+(pr.preOrder||"无")+(pr.preAmount?" · "+money(pr.preAmount):""):"已返回预订");
  break}
 case "pre-clear":{var pcItems=preItems();pcItems.length=0;
  if(preRes())syncPreOrder(preRes());render();toast("预点菜已清空");break}
 case "pre-draft-clear":{captureRvForm();rvDraftPre=[];render();
  var dcEl=document.getElementById("resNew");if(dcEl)dcEl.scrollIntoView({block:"start"});
  toast("预点菜已清空");break}
 case "pre-new-res":{
  var pnr=preRes();if(!pnr)break;
  rvDraftForm=Object.assign({},rvDraftForm||{},{table:pnr.table,date:resDate});
  preOrderCtx=null;render();
  var pnEl=document.getElementById("resNew");if(pnEl)pnEl.scrollIntoView({block:"start"});
  toast(pnr.table+" 再加一单：填客人时间，别和 "+pnr.time+" 那单撞上");break}
 case "cal-quick":window._calQuickDate=el.getAttribute("data-date");render();break;
 case "cal-day":resDate=el.getAttribute("data-date");resMonth=resDate.slice(0,7);render();break;
 case "cal-period":window._resPeriod=el.getAttribute("data-v");window._resSlot=null;render();break;
 case "cal-slot":{window._resSlot=el.getAttribute("data-v");window._resSlotDate=resDate;
   rvDraftForm=Object.assign({},rvDraftForm||{},{date:resDate,time:window._resSlot});
   render();toast("已选 "+resDate+" "+window._resSlot+"，点新增预订填客人");break}
 case "cal-new-at":{var _pr=resPeriods().filter(function(x){return x.id===window._resPeriod})[0];
   var _t=(window._resSlot&&window._resSlotDate===resDate)?window._resSlot
    :(_pr?resSlots(_pr)[0]:"18:30");
   window._resSlot=_t;window._resSlotDate=resDate;
   rvDraftForm=Object.assign({},rvDraftForm||{},{date:resDate,time:_t});
   window._resGroupOpen="日常预订";window._resSel="resNew";render();
   setTimeout(function(){var nb=document.getElementById("resNew");
    if(nb)nb.scrollIntoView({behavior:"smooth",block:"start"});
    var nm=document.getElementById("rv-name");if(nm)nm.focus()},60);
   break}
 case "cal-today":resDate=localToday();resMonth=resDate.slice(0,7);render();break;
 case "cal-prev":case "cal-next":{var cm=new Date(parseInt(resMonth.slice(0,4),10),
   parseInt(resMonth.slice(5,7),10)-1+(act==="cal-next"?1:-1),1);
   resMonth=cm.getFullYear()+"-"+String(cm.getMonth()+1).padStart(2,"0");render();break}
 case "scheme-add":{ensureMemberCfg();
   S.memberCardSchemes.push({id:uid("sc"),name:"新会员卡方案",
    level:memberLevelsSorted()[0].name,price:0,giftCoupon:0,
    giftThreshold:0,giftPoints:0,giftBalance:0,on:false});
   render();toast("已新增方案，填好赠送内容再启用");break}
 case "scheme-toggle":{ensureMemberCfg();
   var sct=S.memberCardSchemes.filter(function(x){return x.id===id})[0];
   if(sct){sct.on=!sct.on;log("会员卡方案",(sct.on?"启用 ":"关闭 ")+sct.name);
    render();toast(sct.name+(sct.on?" 已启用，办会员自动送":" 已关闭"))}break}
 case "scheme-save":{ensureMemberCfg();
   var scs=S.memberCardSchemes.filter(function(x){return x.id===id})[0];
   if(scs){var gv=function(k){var e=document.getElementById("sc-"+k+"-"+id);
      return e?e.value:""};
    scs.name=gv("name")||scs.name;scs.level=gv("level")||scs.level;
    scs.price=parseFloat(gv("price"))||0;
    scs.giftCoupon=parseFloat(gv("coupon"))||0;
    scs.giftThreshold=parseFloat(gv("th"))||0;
    scs.giftPoints=parseInt(gv("points"),10)||0;
    scs.giftBalance=parseFloat(gv("balance"))||0;
    render();toast("会员卡方案已保存")}break}
 case "scheme-del":{ensureMemberCfg();
   S.memberCardSchemes=S.memberCardSchemes.filter(function(x){return x.id!==id});
   render();toast("方案已删除");break}
 }
}
