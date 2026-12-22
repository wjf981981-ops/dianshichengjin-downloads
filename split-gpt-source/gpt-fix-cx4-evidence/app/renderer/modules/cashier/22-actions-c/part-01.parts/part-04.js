function __fsh2555(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2556];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2558(L){
if(!S.brand)S.brand={name:"",font:"serif"};
S.brand.textAnim=L.el.getAttribute("data-v")||"none";
applyBrand();
save();
render();
toast(S.brand.textAnim==="none"?"文字动画已关闭":"文字动画已开启并保存");
return null
}
function __fsh2557(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2558];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2560(L){
if(!S.brand)S.brand={name:"",font:"serif"};
S.brand.textTplSize=100;
applyBrand();
save();
render();
return null
}
function __fsh2559(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2560];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2562(L){
L.fc=(L.el.closest(".card.fold-card"));
if(L.fc)setFold(L.fc,L.fc.classList.contains("fold-closed"));
return null
}
function __fsh2561(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2562];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2564(L){
L._fsel=((window._foldCatSel||{})[view]);
$$("#view .card.fold-card").forEach(function(c){
    if(L.act==="fold-all"&&L._fsel&&c._foldCat===L._fsel)c.style.display="";
    setFold(c,L.act==="fold-all")});
return null
}
function __fsh2563(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2564];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2566(L){
ensureMarketingCfg();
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
save();
render();
revealId("mktCouponOps");
toast("已保存");
return null
}
function __fsh2565(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2566];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2568(L){
ensureMarketingCfg();
S.mktRules={stackMember:$("#mr-stack-member").checked,
stackCoupon:$("#mr-stack-coupon").checked,stackGroup:$("#mr-stack-group").checked,
stackAsset:!$("#mr-stack-asset")||$("#mr-stack-asset").checked,
stackDish:!$("#mr-stack-dish")||$("#mr-stack-dish").checked,
budgetWarn:$("#mr-budget-warn").checked,autoOnline:$("#mr-auto").checked,
maxOff:parseFloat($("#mr-maxoff").value)||0,
remindDays:parseInt($("#mr-remind").value,10)||3};
$$(".mr-chan").forEach(function(el){S.mktChannels[el.getAttribute("data-c")]=el.checked});
log("活动规则设置","叠加会员"+(S.mktRules.stackMember?"可":"否")+" 叠加券"+(S.mktRules.stackCoupon?"可":"否"));
render();
toast("活动规则已保存");
return null
}
function __fsh2567(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2568];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2570(L){
ensureMarketingCfg();
L.mcsv=("活动名,分类,类型,状态,参与次数,领取发放,售卖,累计让利,带动营收,预算,剩余限量,规则\n"
+S.promos.map(function(p){return[p.name,promoCat(p),p.type,promoActiveNow(p)?"已启用·进行中":p.on?"已启用·未生效":"已关闭",
p.used||0,p.claimed||0,p.sold||0,p.discountTotal||0,p.revenue||0,p.budget||0,
promoStockLeft(p)===null?"不限":promoStockLeft(p),promoRuleText(p)].map(function(v){
return csvCell(v)}).join(",")}).join("\n")
+"\n\n优惠券,类型,库存,已发,已用\n"
+S.coupons.map(function(c){return[c.name,c.type,c.stock,c.issued,c.used].map(csvCell).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.mcsv,"营销活动报表-"+today()+".xlsx");
toast("活动报表已导出");
return null
}
function __fsh2569(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2570];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2572(L){
document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=true});
mpgSelCount();
return null
}
function __fsh2571(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2572];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2574(L){
document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=false});
mpgSelCount();
return null
}
function __fsh2573(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2576(L){
document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=!x.checked});
mpgSelCount();
return null
}
function __fsh2575(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2576];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2578(L){
L.on=(L.act==="mpg-cat-all");
document.querySelectorAll("#mpg-dish-list label[data-mpg-cat]").forEach(function(l){
    if(l.getAttribute("data-mpg-cat")===L.el.getAttribute("data-v"))l.querySelector(".mpg-dish").checked=L.on});
mpgSelCount();
return null
}
function __fsh2577(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2578];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2580(L){
L.q2=(((document.getElementById("mpg-search")||{}).value||"").trim());
document.querySelectorAll("#mpg-dish-list label[data-mpg-name]").forEach(function(l){
    if(!L.q2||l.getAttribute("data-mpg-name").indexOf(L.q2)>=0)l.querySelector(".mpg-dish").checked=true});
mpgSelCount();
toast("搜到的菜已全勾上，点保存勾选生效");
return null
}
function __fsh2579(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2580];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2582(L){
L.ge=(mpGroups().filter(function(g){return g.id===L.id})[0]);
if(!L.ge)return null
L.ge.dishIds=[...document.querySelectorAll(".mpg-dish:checked")].map(function(x){return x.value});
log("会员价分组",L.ge.name+" 打折菜 "+L.ge.dishIds.length+" 道");
save();
render();
revealId("memberPrice");
toast(L.ge.name+" 已保存："+L.ge.dishIds.length+" 道菜按 "+L.ge.rate+" 折，没勾的用原会员价");
return null
}
function __fsh2581(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2582];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2584(L){
readMiniDecor();
L._t=(miniTextCfg());L._v=(L.el.getAttribute("data-v"));
if(L.act==="mt-tab")L._t.tab=L._v;else if(L.act==="mt-sub")L._t.sub=L._v;
   else if(L.act==="mt-cat")L._t.cat=L._v;else if(L.act==="mt-font")L._t.font=L._v;
   else if(L.act==="mt-align")L._t.align=L._v;else if(L.act==="mt-animkind")L._t.animKind=L._v;
   else if(L.act==="mt-anim")L._t.anim=L._v;else if(L.act==="mt-phrase")L._t.text=L._v;
save();
render();
decorStay();
miniPhoneRefresh();
return null
}
function __fsh2583(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2584];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2586(L){
readMiniDecor();
L._t2=(miniTextCfg());
if(L.act==="mt-bold")L._t2.bold=!L._t2.bold;else L._t2.italic=!L._t2.italic;
save();
render();
decorStay();
miniPhoneRefresh();
return null
}
function __fsh2585(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2586];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2588(L){
readMiniDecor();
L._t3=(miniTextCfg());
L._fl=([["#b8860b","#fff3cf"],["#a4001d","#ffe9a8"],["#d6336c","#ffe3ee"],["#0b7285","#d3f9f5"],["#5f3dc4","#e5dbff"],["#191b20","#ffffff"]]);
L._f=(L._fl[parseInt(L.el.getAttribute("data-v"),10)||0]);
L._t3.color=L._f[0];
L._t3.bg=L._f[1];
L._t3.bgOn=true;
L._t3.glowOn=true;
L._t3.glow=L._f[0];
save();
render();
decorStay();
miniPhoneRefresh();
return null
}
function __fsh2587(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2588];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2590(L){
readMiniDecor();
L._t4=(miniTextCfg());
L._cols=(["#7a1f1f","#b8860b","#0b7285","#d6336c","#5f3dc4","#191b20"]);
L._t4.color=L._cols[parseInt(L.el.getAttribute("data-v"),10)||0];
L._t4.text=L._t4.cat+" · "+(ensureMiniDecor().bannerTitle||"今日招牌");
save();
render();
decorStay();
miniPhoneRefresh();
toast("已套用"+L._t4.cat+"模板");
return null
}
function __fsh2589(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2590];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2592(L){
readMiniDecor();
L._t5=(miniTextCfg());
if(L._t5.fav.indexOf(L._t5.anim)<0)L._t5.fav.push(L._t5.anim);
save();
render();
decorStay();
toast("已收藏动画："+L._t5.anim);
return null
}
function __fsh2591(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2592];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2594(L){
if(L.el.getAttribute("data-anchor")==="assistantGuide"){
    renderGlobalResults("");
    L.__up.gsA=($("#globalSearch"));if(L.__up.gsA)L.__up.gsA.value="";
    assistantGuideModal();return null}
if(L.el.getAttribute("data-anchor")==="upgradeModal"){
    renderGlobalResults("");
    L.__up.gsU=($("#globalSearch"));if(L.__up.gsU)L.__up.gsU.value="";
    openUpgradeModal();return null}
L.gKind=(L.el.getAttribute("data-kind"));L.gQ=(L.el.getAttribute("data-q")||"");
view=L.el.getAttribute("data-v");
if(view==="supply"){view="group";grpTab="supply"}
if(view!=="biz"){curTable=null;mergeMode="";mergeSel=[]}
if(L.gKind==="dish"){dishQ=L.gQ;catF=""}
if(L.gKind==="member")memSearchQ=L.gQ;
if(L.gKind==="stock"){stockQ=L.gQ;stockCat="全部";stockStatus="全部"}
renderGlobalResults("");
L.gsInput=($("#globalSearch"));
if(L.gsInput)L.gsInput.value="";
L.gAnchor=(L.el.getAttribute("data-anchor"));
}
function __fsc2595(L){
if(L.gAnchor&&L.gAnchor.indexOf("stk")===0)stockTab=stockTabOf(L.gAnchor);
if(L.gKind==="stock")stockTab="list";
render();
viewTop();
if(L.gAnchor)setTimeout(function(){
    var ga=document.getElementById(L.gAnchor);
    if(ga){expandFoldAncestors(ga);ga.scrollIntoView({block:"start"})}},60);
if(L.gKind==="member")setTimeout(function(){
    var ml=document.getElementById("memberList");
    if(ml)ml.scrollIntoView({block:"start"})},60);
if(L.gKind==="dish")toast("菜品「"+L.gQ+"」已带到营业点菜搜索");
if(L.gKind==="stock")toast("库存「"+L.gQ+"」已筛选");
return null
}
function __fsh2593(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2594,__fsc2595];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2597(L){
L.wasDraft=(!!(preOrderCtx&&preOrderCtx.draft));L.pr=(L.wasDraft?null:preRes());
L.fromBiz=(!!(preOrderCtx&&preOrderCtx.from==="biz"));
if(L.pr){syncPreOrder(L.pr);log("预点菜",L.pr.name+" "+L.pr.table+" "+(L.pr.preOrder||"无")+" "+money(L.pr.preAmount))}
preOrderCtx=null;
if(L.fromBiz&&L.pr){view="biz";render();
   reservedInfoModal(S.tables.filter(function(x){return x.name===L.pr.table})[0]||null,L.pr)}
  else render();
L.backEl=(document.getElementById(L.wasDraft?"resNew":"resMap"));
if(L.backEl)L.backEl.scrollIntoView({block:"start"});
toast(L.wasDraft?(rvDraftPre.length?"已预点 "+preOrderText(rvDraftPre)+" · "+money(orderTotal(rvDraftPre))+"，点添加预订一起保存":"还没预点菜")
   :L.pr?L.pr.table+" "+L.pr.name+" 预点菜已保存："+(L.pr.preOrder||"无")+(L.pr.preAmount?" · "+money(L.pr.preAmount):""):"已返回预订");
return null
}
function __fsh2596(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2597];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2599(L){
L.pcItems=(preItems());
L.pcItems.length=0;
if(preRes())syncPreOrder(preRes());
render();
toast("预点菜已清空");
return null
}
function __fsh2598(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2599];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2601(L){
captureRvForm();
rvDraftPre=[];
render();
L.dcEl=(document.getElementById("resNew"));
if(L.dcEl)L.dcEl.scrollIntoView({block:"start"});
toast("预点菜已清空");
return null
}
function __fsh2600(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2601];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2603(L){
L.pnr=(preRes());
if(!L.pnr)return null
rvDraftForm=Object.assign({},rvDraftForm||{},{table:L.pnr.table,date:resDate});
preOrderCtx=null;
render();
L.pnEl=(document.getElementById("resNew"));
if(L.pnEl)L.pnEl.scrollIntoView({block:"start"});
toast(L.pnr.table+" 再加一单：填客人时间，别和 "+L.pnr.time+" 那单撞上");
return null
}
function __fsh2602(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2603];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2605(L){
window._calQuickDate=L.el.getAttribute("data-date");
render();
return null
}
function __fsh2604(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2605];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2607(L){
resDate=L.el.getAttribute("data-date");
resMonth=resDate.slice(0,7);
render();
return null
}
function __fsh2606(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2607];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2609(L){
window._resPeriod=L.el.getAttribute("data-v");
window._resSlot=null;
render();
return null
}
function __fsh2608(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2609];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2611(L){
window._resSlot=L.el.getAttribute("data-v");
window._resSlotDate=resDate;
rvDraftForm=Object.assign({},rvDraftForm||{},{date:resDate,time:window._resSlot});
render();
toast("已选 "+resDate+" "+window._resSlot+"，点新增预订填客人");
return null
}
function __fsh2610(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2611];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2613(L){
L._pr=(resPeriods().filter(function(x){return x.id===window._resPeriod})[0]);
L._t=((window._resSlot&&window._resSlotDate===resDate)?window._resSlot
    :(L._pr?resSlots(L._pr)[0]:"18:30"));
window._resSlot=L._t;
window._resSlotDate=resDate;
rvDraftForm=Object.assign({},rvDraftForm||{},{date:resDate,time:L._t});
window._resGroupOpen="日常预订";
window._resSel="resNew";
render();
setTimeout(function(){var nb=document.getElementById("resNew");
    if(nb)nb.scrollIntoView({behavior:"smooth",block:"start"});
    var nm=document.getElementById("rv-name");if(nm)nm.focus()},60);
return null
}
function __fsh2612(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2613];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2615(L){
resDate=localToday();
resMonth=resDate.slice(0,7);
render();
return null
}
function __fsh2614(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2615];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2617(L){
L.cm=(new Date(parseInt(resMonth.slice(0,4),10),
   parseInt(resMonth.slice(5,7),10)-1+(L.act==="cal-next"?1:-1),1));
resMonth=L.cm.getFullYear()+"-"+String(L.cm.getMonth()+1).padStart(2,"0");
render();
return null
}
function __fsh2616(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2617];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2619(L){
ensureMemberCfg();
S.memberCardSchemes.push({id:uid("sc"),name:"新会员卡方案",
    level:memberLevelsSorted()[0].name,price:0,giftCoupon:0,
    giftThreshold:0,giftPoints:0,giftBalance:0,on:false});
render();
toast("已新增方案，填好赠送内容再启用");
return null
}
function __fsh2618(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2619];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2621(L){
ensureMemberCfg();
L.sct=(S.memberCardSchemes.filter(function(x){return x.id===L.id})[0]);
if(L.sct){L.sct.on=!L.sct.on;log("会员卡方案",(L.sct.on?"启用 ":"关闭 ")+L.sct.name);
    render();toast(L.sct.name+(L.sct.on?" 已启用，办会员自动送":" 已关闭"))}
return null
}
function __fsh2620(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2621];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2623(L){
ensureMemberCfg();
L.scs=(S.memberCardSchemes.filter(function(x){return x.id===L.id})[0]);
if(L.scs){L.__up.gv=(function(k){var e=document.getElementById("sc-"+k+"-"+L.id);
      return e?e.value:""});
    L.scs.name=L.__up.gv("name")||L.scs.name;L.scs.level=L.__up.gv("level")||L.scs.level;
    L.scs.price=parseFloat(L.__up.gv("price"))||0;
    L.scs.giftCoupon=parseFloat(L.__up.gv("coupon"))||0;
    L.scs.giftThreshold=parseFloat(L.__up.gv("th"))||0;
    L.scs.giftPoints=parseInt(L.__up.gv("points"),10)||0;
    L.scs.giftBalance=parseFloat(L.__up.gv("balance"))||0;
    render();toast("会员卡方案已保存")}
return null
}
function __fsh2622(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2623];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2625(L){
ensureMemberCfg();
S.memberCardSchemes=S.memberCardSchemes.filter(function(x){return x.id!==L.id});
render();
toast("方案已删除");
return null
}
function __fsh2624(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2625];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMktDecorAct=Object.create(null);
__T_handleMktDecorAct["text-tpl"]=function(Lup,act,el,id,ctx,t,e){return __fsh2547(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tpl-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh2549(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tt-tab"]=function(Lup,act,el,id,ctx,t,e){return __fsh2551(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tt-font"]=function(Lup,act,el,id,ctx,t,e){return __fsh2553(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tt-style"]=function(Lup,act,el,id,ctx,t,e){return __fsh2555(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tt-anim"]=function(Lup,act,el,id,ctx,t,e){return __fsh2557(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tpl-size-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2559(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["fold-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2561(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMktDecorAct["fold-none"]=function(Lup,act,el,id,ctx,t,e){return __fsh2563(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mkt-extra-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2565(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mkt-rules-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2567(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mkt-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh2569(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh2571(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-none"]=function(Lup,act,el,id,ctx,t,e){return __fsh2573(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-invert"]=function(Lup,act,el,id,ctx,t,e){return __fsh2575(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-cat-none"]=function(Lup,act,el,id,ctx,t,e){return __fsh2577(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMktDecorAct["mpg-search-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh2579(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-dishes-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2581(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-phrase"]=function(Lup,act,el,id,ctx,t,e){return __fsh2583(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-italic"]=function(Lup,act,el,id,ctx,t,e){return __fsh2585(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-flower"]=function(Lup,act,el,id,ctx,t,e){return __fsh2587(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-tpl"]=function(Lup,act,el,id,ctx,t,e){return __fsh2589(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-fav"]=function(Lup,act,el,id,ctx,t,e){return __fsh2591(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["global-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2593(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMktDecorAct["pre-back"]=function(Lup,act,el,id,ctx,t,e){return __fsh2596(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["pre-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2598(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["pre-draft-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2600(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["pre-new-res"]=function(Lup,act,el,id,ctx,t,e){return __fsh2602(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-quick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2604(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-day"]=function(Lup,act,el,id,ctx,t,e){return __fsh2606(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-period"]=function(Lup,act,el,id,ctx,t,e){return __fsh2608(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-slot"]=function(Lup,act,el,id,ctx,t,e){return __fsh2610(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMktDecorAct["cal-new-at"]=function(Lup,act,el,id,ctx,t,e){return __fsh2612(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-today"]=function(Lup,act,el,id,ctx,t,e){return __fsh2614(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-next"]=function(Lup,act,el,id,ctx,t,e){return __fsh2616(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["scheme-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2618(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["scheme-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2620(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["scheme-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2622(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["scheme-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh2624(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["fold-all"]=__T_handleMktDecorAct["fold-none"];
__T_handleMktDecorAct["mpg-cat-all"]=__T_handleMktDecorAct["mpg-cat-none"];__T_handleMktDecorAct["mt-tab"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-sub"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-cat"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-font"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-align"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-animkind"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-anim"]=__T_handleMktDecorAct["mt-phrase"];
__T_handleMktDecorAct["mt-bold"]=__T_handleMktDecorAct["mt-italic"];__T_handleMktDecorAct["cal-prev"]=__T_handleMktDecorAct["cal-next"];
function handleMktDecorAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleMktDecorAct,L.act)?__T_handleMktDecorAct[L.act]:__T_handleMktDecorAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
