/* split-deep2: modules/shared/19-actions-a.js 第2-687行 (part 1/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 19-actions-a.js：动作分发A/申请开通/数据备份/安卓隐藏（原 index.html 49188-52289 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分：营销模块动作（原 switch 内 promo-* 分支原样搬出） */
function __fsc4724(L){
promoEditId="";
promoDraft=null;
render();
L.pf=($("#pm-name"));
if(L.pf){L.pf.scrollIntoView({behavior:"smooth",block:"center"});L.pf.focus()}
return null
}
function __fsh4723(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4724];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4726(L){
promoEditId="";
promoDraft=null;
render();
return null
}
function __fsh4725(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4726];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4728(L){
L.pmNum=function pmNum(id){var e=$(id);return e?parseFloat(e.value)||0:0};
L.pmInt=function pmInt(id){var e=$(id);return e?parseInt(e.value,10)||0:0};
L.pmTxt=function pmTxt(id){var e=$(id);return e?e.value.trim():""};
L.pmChk=function pmChk(id){var e=$(id);return !!(e&&e.checked)};
}
function __fsc4729(L){
ensureMarketingCfg();
L.pn=($("#pm-name").value.trim());
if(!L.pn){toast("填活动名");return null}
if(!$("#pm-type").value){toast("先选活动类型");$("#pm-type").focus();return null}
if(!promoEditId&&S.promos.some(function(p){return p.name===L.pn})){
toast("已有同名活动，换个名字再保存");$("#pm-name").focus();return null}
if($("#pm-start").value&&$("#pm-end").value&&$("#pm-end").value<$("#pm-start").value){
toast("结束日期不能早于开始日期");return null}
}
function __fsc4730(L){
L.pdata=({name:L.pn,type:$("#pm-type").value,scope:$("#pm-scope").value,
dishNames:L.pmTxt("#pm-dishes"),
threshold:L.pmNum("#pm-th"),amount:L.pmNum("#pm-amt"),
discount:L.pmNum("#pm-disc"),cap:L.pmNum("#pm-cap"),
needQty:L.pmInt("#pm-need"),giftName:L.pmTxt("#pm-gift"),
giftQty:Math.max(1,L.pmInt("#pm-giftqty")||1),
couponThreshold:L.pmNum("#pm-coupon-th"),points:L.pmInt("#pm-points"),
salePrice:L.pmNum("#pm-price"),cardUses:L.pmInt("#pm-uses"),
validDays:L.pmInt("#pm-valid")||30,code:L.pmTxt("#pm-code"),
start:$("#pm-start").value,end:$("#pm-end").value,
timeFrom:$("#pm-tf").value,timeTo:$("#pm-tt").value,weekdays:L.pmTxt("#pm-wd"),
audience:$("#pm-audience").value,level:$("#pm-level").value,
tag:L.pmTxt("#pm-tag"),rfm:$("#pm-rfm").value,
storeIds:L.pmTxt("#pm-store")?L.pmTxt("#pm-store").split(",").filter(Boolean):[],storeScope:(function(){var ids=L.pmTxt("#pm-store")?L.pmTxt("#pm-store").split(",").filter(Boolean):[];if(!ids.length||ids.length>=(S.storeAccounts||[]).length)return "全部门店";return ids.map(function(i){var x=(S.storeAccounts||[]).filter(function(a){return a.id===i})[0];return x?(x.storeName||x.name||i):i}).join("、")})(),
budget:L.pmNum("#pm-budget"),perLimit:L.pmInt("#pm-limit"),
stockLimit:L.pmInt("#pm-stock"),dailyLimit:L.pmInt("#pm-daily"),
stackPromo:L.pmChk("#pm-stack-promo"),stackCoupon:L.pmChk("#pm-stack-coupon"),
stackMember:L.pmChk("#pm-stack-member"),stackAsset:L.pmChk("#pm-stack-asset"),
stackDish:L.pmChk("#pm-stack-dish"),autoApply:L.pmChk("#pm-auto"),
channelStrict:L.pmChk("#pm-chan-strict"),
channel:L.pmTxt("#pm-channel")||"堂食",desc:L.pmTxt("#pm-desc"),
on:!$("#pm-on")||$("#pm-on").checked});
if(promoEditId){L.__up.pe=(S.promos.filter(function(p){return p.id===promoEditId})[0]);
Object.assign(L.__up.pe,L.pdata);promoEditId="";log("编辑活动",L.pn);render();revealId("mktList");
toast("活动已保存"+(L.pdata.on?"并启用":"（已关闭）")+"："+L.pn)}
else{S.promos.unshift(Object.assign({id:uid("p"),used:0,claimed:0,views:0,revenue:0,
discountTotal:0,sold:0,progress:0,todayUsed:0,todayDate:""},L.pdata));
promoDraft=null;log("新建活动",L.pn);render();revealId("mktList");
toast("活动已新建"+(L.pdata.on?"并启用":"（已关闭）")+"："+L.pn)}
return null
}
function __fsh4727(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4728,__fsc4729,__fsc4730];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4732(L){
ensureMarketingCfg();
L.pp=(S.promos.filter(function(p){return p.id===L.id})[0]);
if(!L.pp)return null
L.pp.on=!L.pp.on;
log(L.pp.on?"启用活动":"关闭活动",L.pp.name);
flushSave();
render();
toast(L.pp.name+(L.pp.on?" 已启用":" 已关闭，结账不再算这个活动"));
return null
}
function __fsh4731(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4732];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4734(L){
L.pd=(S.promos.filter(function(p){return p.id===L.id})[0]);
S.promos=S.promos.filter(function(p){return p.id!==L.id});
if(promoEditId===L.id)promoEditId="";
render();
toast("已删除活动 "+(L.pd?L.pd.name:""));
return null
}
function __fsh4733(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4734];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4736(L){
promoEditId=L.id;
promoDraft=null;
render();
L.pef=($("#pm-name"));
if(L.pef){L.pef.scrollIntoView({behavior:"smooth",block:"center"});L.pef.focus()}
return null
}
function __fsh4735(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4736];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4738(L){
ensureMarketingCfg();
L.pc=(S.promos.filter(function(p){return p.id===L.id})[0]);
if(!L.pc)return null
L.pd3=(JSON.parse(JSON.stringify(L.pc)));
delete L.pd3.id;
delete L.pd3.plan;
L.pd3.name=cloneCopyName(S.promos,L.pc.name);
L.pd3.on=false;
L.pd3.used=0;
L.pd3.claimed=0;
L.pd3.views=0;
L.pd3.revenue=0;
L.pd3.discountTotal=0;
L.pd3.sold=0;
L.pd3.progress=0;
L.pd3.todayUsed=0;
L.pd3.todayDate="";
promoEditId="";
promoDraft=L.pd3;
render();
revealId("mktNew");
L.pf3=($("#pm-name"));
if(L.pf3)setTimeout(function(){L.pf3.focus();L.pf3.select()},350);
toast("已复制整条设置：改名、时间、门店后点保存，保存前不会生效");
return null
}
function __fsh4737(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4738];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4740(L){
ensureMarketingCfg();
L.pt3=(S.promos.filter(function(p){return p.id===L.id})[0]);
if(!L.pt3)return null
copyTextAll(promoCopyText(L.pt3),"活动内容已复制");
return null
}
function __fsh4739(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4740];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4742(L){
ensureMarketingCfg();
L.pd=(PROMO_DEFS[parseInt(L.id,10)]);
if(!L.pd)return null
L.np2=(promoFromDef(L.pd));
S.promos.unshift(L.np2);
log("模板建活动",L.np2.name);
render();
revealId("mktList");
toast("已创建并启用："+L.np2.name);
return null
}
function __fsh4741(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4742];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4744(L){
ensureMarketingCfg();
L.pd2=(PROMO_DEFS[parseInt(L.id,10)]);
if(!L.pd2)return null
promoEditId="";
promoDraft=promoFromDef(L.pd2);
render();
revealId("mktNew");
L.pf2=($("#pm-name"));
if(L.pf2)setTimeout(function(){L.pf2.focus()},350);
toast("已填入「"+L.pd2[0]+"」模板，改好规则点新建");
return null
}
function __fsh4743(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4744];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4746(L){
mktFilterCat=L.id;
render();
revealId("mktList");
return null
}
function __fsh4745(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4746];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4748(L){
mktFilterStatus=L.id;
render();
revealId("mktList");
return null
}
function __fsh4747(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4748];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4750(L){
ensureMarketingCfg();
L.pa=(S.promos.filter(function(p){return p.id===L.id})[0]);
if(L.pa)mktPromoAction(L.pa);
return null
}
function __fsh4749(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4750];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4752(L){
ensureMarketingCfg();
L.pad=(S.promos.filter(function(p){return p.id===L.id})[0]);
if(L.pad)mktPromoActionDo(L.pad);
return null
}
function __fsh4751(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4752];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4754(L){
ensureMarketingCfg();
L.plan=(PLAN_TEMPLATES[parseInt(L.id,10)]);
if(!L.plan)return null
L._pst=(planState(L.plan));
if(L._pst.on){
 L._pst.list.forEach(function(p){p.on=false});
 S.mktPlans[L.plan[0]]={on:false};
 log("关闭营销方案",L.plan[0]);flushSave();render();revealId("mktPlan");
 toast(L.plan[0]+" 已关闭，配套活动立即失效，结账不再抵扣");
}else if(L._pst.list.length){
 L._pst.list.forEach(function(p){p.on=true;p.plan=L.plan[0];
  if(p.end&&p.end<localToday())p.end=daysFromNow(30);
  if(p.start&&p.start>localToday())p.start=daysFromNow(0)});
 S.mktPlans[L.plan[0]]={on:true};
 log("启用营销方案",L.plan[0]);flushSave();render();revealId("mktPlan");
 toast(L.plan[0]+" 已启用，"+L._pst.list.length+" 个配套活动生效");
}else{
 L.plan[2].forEach(function(a){var pp2=promoFromDef(promoDef(a[1]));
  pp2.name=a[0];pp2.plan=L.plan[0];pp2.desc=L.plan[0]+" · "+L.plan[1];
  pp2.threshold=a[2];pp2.amount=a[3];pp2.discount=a[4];pp2.budget=3000;
  pp2.end=daysFromNow(30);S.promos.unshift(pp2)});
 S.mktPlans[L.plan[0]]={on:true};
 log("启用营销方案",L.plan[0]);flushSave();render();revealId("mktPlan");
 toast(L.plan[0]+" 已启用，"+L.plan[2].length+" 个配套活动全部上线");
}
return null
}
function __fsh4753(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4754];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4756(L){
L.ppo=(S.promos.filter(function(p){return p.id===L.id})[0]);
L.poster=(S.store.name+"\n"+promoRuleText(L.ppo)
+"\n到店报活动名即可参加，扫码点餐自动抵扣！");
showModal("<h2>活动海报</h2>"
+'<div class="tent" style="max-width:460px"><div class="t-name">'+esc(S.store.name)+"</div>"
+'<div class="t-slogan">'+esc(L.ppo.type)+"</div>"
+'<div class="t-big">'+esc(L.ppo.name)+"</div>"
+'<div class="t-sub">'+esc(promoRuleText(L.ppo))+"</div></div>"
+'<label class="f" style="margin-top:16px"><span>推广文案（发朋友圈/小红书/抖音直接粘贴）</span>'
+'<textarea id="poster-text" rows="4">'+esc(L.poster)+"</textarea></label>"
+'<div class="foot"><button class="btn" data-act="close">关闭</button>'
+'<button class="btn pri big" data-act="promo-poster-copy">复制文案</button></div>');
return null
}
function __fsh4755(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4756];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4758(L){
L.pt=($("#poster-text"));
L.pt.select();
if(navigator.clipboard&&navigator.clipboard.writeText)
navigator.clipboard.writeText(L.pt.value).then(function(){toast("文案已复制")},
function(){toast("文案已选中，长按复制")});
else toast("文案已选中，长按复制");
return null
}
function __fsh4757(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4758];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handlePromoAct=Object.create(null);
__T_handlePromoAct["promo-focus"]=function(Lup,act,el,id){return __fsh4723(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-new-reset"]=function(Lup,act,el,id){return __fsh4725(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-add"]=function(Lup,act,el,id){return __fsh4727(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-toggle"]=function(Lup,act,el,id){return __fsh4731(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-del"]=function(Lup,act,el,id){return __fsh4733(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-edit"]=function(Lup,act,el,id){return __fsh4735(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-copy"]=function(Lup,act,el,id){return __fsh4737(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-copy-text"]=function(Lup,act,el,id){return __fsh4739(Lup,this,arguments,act,el,id)};
__T_handlePromoAct["promo-tpl"]=function(Lup,act,el,id){return __fsh4741(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-tpl-fill"]=function(Lup,act,el,id){return __fsh4743(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-filter-cat"]=function(Lup,act,el,id){return __fsh4745(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-filter-status"]=function(Lup,act,el,id){return __fsh4747(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-action"]=function(Lup,act,el,id){return __fsh4749(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-action-do"]=function(Lup,act,el,id){return __fsh4751(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-plan"]=function(Lup,act,el,id){return __fsh4753(Lup,this,arguments,act,el,id)};__T_handlePromoAct["promo-poster"]=function(Lup,act,el,id){return __fsh4755(Lup,this,arguments,act,el,id)};
__T_handlePromoAct["promo-poster-copy"]=function(Lup,act,el,id){return __fsh4757(Lup,this,arguments,act,el,id)};
function handlePromoAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handlePromoAct,L.act)?__T_handlePromoAct[L.act]:__T_handlePromoAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：优惠券模块动作（原 switch 内 coupon-* 分支原样搬出） */
function __fsc4623(L){
couponScanStart(L.el.getAttribute("data-ctx")||"marketing");
return null
}
function __fsh4622(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4623];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4625(L){
couponGunReady(L.el.getAttribute("data-ctx")||"marketing");
return null
}
function __fsh4624(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4625];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4627(L){
couponScanStop();
L._csb=($(L.el.getAttribute("data-ctx")==="checkout"?"#co-coupon-scan":"#tg-scan"));
if(L._csb)L._csb.innerHTML="";
return null
}
function __fsh4626(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4627];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4629(L){
couponVerify(($("#couponScanText")||{}).value||"",
   L.el.getAttribute("data-ctx")||"marketing","扫码枪/手动");
return null
}
function __fsh4628(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4629];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4631(L){
if(!_couponPending){toast("先扫码或输券码验券");return null}
if(_couponPending.r.unverified&&!(($("#coupon-manual-ok")||{}).checked)){
    toast("先在平台后台核对券码，勾选后再确认");return null}
L._camt=(parseFloat(($("#coupon-pending-amt")||{}).value)||0);
if(!(L._camt>0)){toast("填券面抵扣金额");return null}
if(L._camt>10000){toast("金额太大，核对券面再填");return null}
L._pr=(_couponPending.r);L._pctx=(_couponPending.ctx);
_couponPending=null;
L._pr.amount=L._camt;
L._pr.ok=true;
L._pr.pending=false;
if(L._pctx==="marketing"){L.__up._ta=($("#tg-amt"));if(L.__up._ta)L.__up._ta.value=L._camt}
}
function __fsc4632(L){
if(L._pctx==="checkout"&&co){co._pendingCoupon=L._pr;L._pr.status="待结账核销";
    L._pr.reason="查券通过，确认收款成功后自动核销，取消结账券不作废";
    L.__up._ae2=($("#co-coupon-amt"));
    if(L.__up._ae2){L.__up._ae2.value=L._camt;_coCouponAutoAmt=L._camt}
    couponShowResult(L._pr,L._pctx);coRecalc();
    toast("查券通过，抵扣 "+money(L._camt)+"，确认收款后核销");return null}
couponRedeem(L._pr,L._pctx);
return null
}
function __fsh4630(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4631,__fsc4632];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp4634(L){return (($("#cp-level")||{}).value||"全部会员")}
function __fsp4635(L){return (Math.max(0,parseFloat($("#cp-th").value)||0))}
function __fsp4636(L){return (Math.max(0,parseFloat($("#cp-amt").value)||0))}
function __fsp4637(L){return (parseFloat(($("#cp-rate")||{}).value)||0)}
function __fsp4638(L){return (parseFloat(($("#cp-maxoff")||{}).value)||0)}
function __fsp4639(L){return (($("#cp-tfrom")||{}).value||"")}
function __fsp4640(L){return (($("#cp-tto")||{}).value||"")}
function __fsp4641(L){return (parseInt(($("#cp-perorder")||{}).value,10)||1)}
function __fsp4642(L){return (parseInt(($("#cp-delay")||{}).value,10)||0)}
function __fsp4643(L){return (parseInt(($("#cp-remind")||{}).value,10)||3)}
function __fsp4644(L){return (parseInt(($("#cp-phonelimit")||{}).value,10)||1)}
function __fsp4645(L){return (parseFloat(($("#cp-price")||{}).value)||0)}
function __fsp4646(L){return (($("#cp-grab")||{}).value||"")}
function __fsp4647(L){return (parseInt(($("#cp-grablimit")||{}).value,10)||0)}
function __fsp4648(L){return ((($("#cp-desc")||{}).value||"").trim())}
function __fsp4649(L){return (!$("#cp-stack")||$("#cp-stack").checked)}
function __fsp4650(L){return (!$("#cp-refund")||$("#cp-refund").checked)}
function __fsp4651(L){return (!!($("#cp-transfer")||{}).checked)}
function __fsp4652(L){return (Math.max(0,parseInt($("#cp-stock").value,10)||0))}
function __fsp4653(L){return (Math.max(1,parseInt($("#cp-days").value,10)||30))}
function __fsp4654(L){return (Math.max(1,parseInt($("#cp-limit").value,10)||1))}
function __fsp4655(L){return (couponDraft&&Array.isArray(couponDraft.storeIds)?couponDraft.storeIds.slice():undefined)}
function __fsp4656(L){return (couponDraft?couponDraft.scope||"全场":"全场")}
function __fsp4657(L){return (!!($("#cp-on")||{}).checked)}
function __fsc4658(L){
ensureMarketingCfg();
L.cn=($("#cp-name").value.trim());
if(!L.cn){toast("填券名");return null}
if(S.coupons.some(function(c){return c.name===L.cn
  &&!(couponDraft&&couponDraft._editId&&c.id===couponDraft._editId)})){
toast("已有同名优惠券，换个名字再保存");$("#cp-name").focus();return null}
if(!((parseFloat($("#cp-amt").value)||0)>0
  ||((parseFloat(($("#cp-rate")||{}).value)||0)>0))){
toast("填抵扣金额（折扣券填折扣率）");$("#cp-amt").focus();return null}
}
function __fsc4659(L){
if(!((parseInt($("#cp-stock").value,10)||0)>0)
  &&!(couponDraft&&couponDraft._editId)){
toast("填发行库存");$("#cp-stock").focus();return null}
L._dishId=($("#cp-dish")?$("#cp-dish").value:"");
L._dish=(S.dishes.filter(function(d){return d.id===L._dishId})[0]);
L._chans=(Array.from(document.querySelectorAll(".cp-chan:checked")).map(function(x){return x.value}));
L._wds=(Array.from(document.querySelectorAll(".cp-wd:checked")).map(function(x){return x.value}));
L._cpData=(({name:(L.cn),type:($("#cp-type").value),level:__fsp4634(L),threshold:__fsp4635(L),amount:__fsp4636(L),discountRate:__fsp4637(L),maxOff:__fsp4638(L),dishId:(L._dishId),dishName:(L._dish?L._dish.name:""),cat:($("#cp-cat")?$("#cp-cat").value:""),channels:(L._chans.length?L._chans.join(","):"堂食,外卖,自提"),timeFrom:__fsp4639(L),timeTo:__fsp4640(L),weekdays:(L._wds.length===7?"":L._wds.join(",")),perOrderLimit:__fsp4641(L),delayDays:__fsp4642(L),expireRemindDays:__fsp4643(L),phoneLimit:__fsp4644(L),price:__fsp4645(L),grabStart:__fsp4646(L),grabDailyLimit:__fsp4647(L),desc:__fsp4648(L),stackable:__fsp4649(L),refundReturn:__fsp4650(L),transferable:__fsp4651(L),stock:__fsp4652(L),days:__fsp4653(L),perLimit:__fsp4654(L),storeIds:__fsp4655(L),scope:__fsp4656(L),on:__fsp4657(L)}));
if(couponDraft&&couponDraft._editId){
 L.__up._cpEdit=(S.coupons.filter(function(c){return c.id===couponDraft._editId})[0]);
 if(!L.__up._cpEdit){toast("这张券已被删除，不能保存修改");return null}
 Object.assign(L.__up._cpEdit,L._cpData);
 couponDraft=null;log("修改优惠券",L.cn);flushSave();render();revealId("mktCoupon");
 toast("优惠券已修改："+L.cn+"（已发出的券按发放时规则不变）");return null}
S.coupons.unshift(Object.assign({id:uid("c"),issued:0,used:0},L._cpData));
couponDraft=null;
log("新建优惠券",L.cn);
flushSave();
render();
revealId("mktCoupon");
toast("优惠券已建："+L.cn);
return null
}
function __fsh4633(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4658,__fsc4659];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4661(L){
ensureMarketingCfg();
L.cc=(S.coupons.filter(function(c){return c.id===L.id})[0]);
if(!L.cc)return null
L.cd2=(JSON.parse(JSON.stringify(L.cc)));
delete L.cd2.id;
L.cd2.name=cloneCopyName(S.coupons,L.cc.name);
L.cd2.on=false;
L.cd2.issued=0;
L.cd2.used=0;
L.grabPast=(L.cd2.grabStart&&L.cd2.grabStart<new Date().toISOString().slice(0,16));
if(L.grabPast)L.cd2.grabStart="";
couponDraft=L.cd2;
render();
revealId("mktCoupon");
L.cf2=($("#cp-name"));
if(L.cf2)setTimeout(function(){L.cf2.focus();L.cf2.select()},350);
toast("已复制整条设置：改名、库存、时间后点保存"
 +(L.grabPast?"；原开抢时间已过，已清空请重设":"")
 +(Array.isArray(L.cc.storeIds)&&L.cc.storeIds.length
  ?"；适用门店已带过来，改门店在集团设置里勾":""));
return null
}
function __fsh4660(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4661];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4663(L){
ensureMarketingCfg();
L.ct3=(S.coupons.filter(function(c){return c.id===L.id})[0]);
if(!L.ct3)return null
copyTextAll(couponRuleText(L.ct3),"优惠券内容已复制");
return null
}
function __fsh4662(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4663];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4665(L){
couponDraft=null;
render();
revealId("mktCoupon");
return null
}
function __fsh4664(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4665];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4667(L){
ensureMarketingCfg();
L.ce=(S.coupons.filter(function(c){return c.id===L.id})[0]);
if(!L.ce)return null
L.ced=(JSON.parse(JSON.stringify(L.ce)));
L.ced._editId=L.ce.id;
couponDraft=L.ced;
render();
revealId("mktCoupon");
L.cf3=($("#cp-name"));
if(L.cf3)setTimeout(function(){L.cf3.focus();L.cf3.select()},350);
toast("正在修改「"+L.ce.name+"」：改完点保存修改，已发出的券不变");
return null
}
function __fsh4666(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4667];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4669(L){
S.coupons=S.coupons.filter(function(c){return c.id!==L.id});
render();
toast("优惠券已删除");
return null
}
function __fsh4668(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4669];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4671(L){
ensureMarketingCfg();
L.ctg=(S.coupons.filter(function(c){return c.id===L.id})[0]);
if(!L.ctg)return null
L.ctg.on=!L.ctg.on;
log(L.ctg.on?"启用优惠券":"关闭优惠券",L.ctg.name);
flushSave();
render();
toast(L.ctg.name+(L.ctg.on?" 已启用":" 已关闭，不能发券、结账不能用"));
return null
}
function __fsh4670(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4671];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4673(L){
L.crs=(S.coupons.filter(function(c){return c.id===L.id})[0]);
L.crs.stock+=100;
render();
toast(L.crs.name+" 库存已补到 "+L.crs.stock+" 张");
return null
}
function __fsh4672(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4673];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4675(L){
ensureMemberCfg();
ensureMarketingCfg();
L.ctpl=(S.coupons.filter(function(c){return c.id===L.id})[0]);
if(!L.ctpl.on){toast("这张券已关闭，先启用再发券");return null}
if(!S.members.length){toast("暂无会员");return null}
L.ctplN=(couponIssueLimited(L.ctpl,S.members,"全部会员"));
log("发券",L.ctpl.name+" "+L.ctplN+"人");
render();
toast(L.ctplN?"已发给 "+L.ctplN+" 位会员"
 +(L.ctplN<S.members.length?"，其余超每人限领或库存不足":"")
 :"没发出去：都超每人限领或库存不足");
return null
}
function __fsh4674(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4675];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4677(L){
ensureMemberCfg();
ensureMarketingCfg();
L.cil=(S.coupons.filter(function(c){return c.id===L.id})[0]);
if(!L.cil||!L.cil.on){toast("这张券已关闭，先启用再发券");return null}
showModal("<h2>按等级发券 · "+esc(L.cil.name)+"</h2>"
+'<label class="f"><span>发给哪个等级</span><select id="cil-level">'
+memberLevelsSorted().map(function(l){
var n=S.members.filter(function(m){return m.level===l.name}).length;
return '<option value="'+esc(l.name)+'">'+esc(l.name)+"（"+n+" 位会员）</option>"}).join("")
+"</select></label>"
+'<p class="muted">券库存 '+L.cil.stock+' 张</p>'
+'<div class="foot"><button class="btn" data-act="close">取消</button>'
+'<button class="btn pri big" data-act="coupon-issue-level-do" data-id="'+L.id+'">确认发券</button></div>');
return null
}
function __fsh4676(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4677];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4679(L){
ensureMemberCfg();
L.cild=(S.coupons.filter(function(c){return c.id===L.id})[0]);
L.lvName=($("#cil-level").value);
L.targets=(S.members.filter(function(m){return m.level===L.lvName}));
if(!L.targets.length){toast(L.lvName+" 还没有会员");return null}
L.cildN=(couponIssueLimited(L.cild,L.targets,L.lvName));
log("按等级发券",L.cild.name+" → "+L.lvName+" "+L.cildN+"人");
closeModal();
render();
toast(L.cildN?"已发给 "+L.lvName+" "+L.cildN+" 位会员"
 +(L.cildN<L.targets.length?"，其余超每人限领或库存不足":"")
 :"没发出去：都超每人限领或库存不足");
return null
}
function __fsh4678(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4679];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4681(L){
ensureMemberCfg();
ensureMarketingCfg();
L.cit=(S.coupons.filter(function(c){return c.id===L.id})[0]);
if(!L.cit||!L.cit.on){toast("这张券已关闭，先启用再发券");return null}
showModal("<h2>指定会员发券 · "+esc(L.cit.name)+"</h2>"
+pickChecks("cit-who","选会员（可多选）",S.members.map(function(m){return [m.phone,m.name+" "+m.phone]}),"",true)
+'<label class="f"><span>或按标签发</span><select id="cit-tag"><option value="">不按标签</option>'
+Array.from(new Set(S.members.flatMap(function(m){return m.tags||[]})))
 .map(function(t){return "<option>"+esc(t)+"</option>"}).join("")+"</select></label>"
+'<p class="muted">券库存 '+L.cit.stock+' 张 · 每人限领 '+(L.cit.perLimit||1)+' 张 · 同手机号限领 '+(L.cit.phoneLimit||1)+' 张</p>'
+'<div class="foot"><button class="btn" data-act="close">取消</button>'
+'<button class="btn pri big" data-act="coupon-issue-target-do" data-id="'+L.id+'">确认发券</button></div>');
return null
}
function __fsh4680(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4681];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4683(L){
ensureMemberCfg();
ensureMarketingCfg();
L.citd=(S.coupons.filter(function(c){return c.id===L.id})[0]);
L.who=((($("#cit-who")||{}).value||"").split(/[,，\s]+/).filter(Boolean));
L.tag=(($("#cit-tag")||{}).value||"");
L.tgts=(S.members.filter(function(m){
 return L.who.indexOf(m.phone)>=0||L.who.indexOf(m.name)>=0
  ||(L.tag&&(m.tags||[]).indexOf(L.tag)>=0)}));
if(!L.tgts.length){toast("没找到会员，先勾选会员或选标签");return null}
L.doneN=(couponIssueLimited(L.citd,L.tgts,"指定会员发券"));
closeModal();
render();
toast("已发 "+L.doneN+" 张"+(L.doneN<L.tgts.length?"，其余超限领或库存不足":""));
return null
}
function __fsh4682(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4683];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4685(L){
ensureMarketingCfg();
L.cqr=(S.coupons.filter(function(c){return c.id===L.id})[0]);
if(!L.cqr)return null
showModal("<h2>"+esc(S.store.name||"")+" · 扫码领券</h2>"
+'<div style="text-align:center"><div data-qr="COUPON:'+L.cqr.id+":"+esc(L.cqr.name)
 +'" data-size="240" style="display:inline-block"></div>'
 +'<div style="font-size:20px;font-weight:700;margin-top:12px">'+esc(L.cqr.name)+"</div>"
 +(L.cqr.desc?'<div class="muted">'+esc(L.cqr.desc)+"</div>":"")
 +'<div class="muted">有效期 '+L.cqr.days+' 天 · 每人限领 '+(L.cqr.perLimit||1)+" 张</div></div>"
 +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
 +'<button class="btn pri" data-act="coupon-poster-print">打印领券海报</button></div>');
return null
}
function __fsh4684(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4685];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4687(L){
window.print();
return null
}
function __fsh4686(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4687];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4689(L){
ensureMemberCfg();
ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
S.mktExtra.packName=$("#pack-name").value.trim()||"会员权益包";
S.mktExtra.packC1=$("#pack-c1").value;
S.mktExtra.packC2=$("#pack-c2").value;
S.mktExtra.packC3=$("#pack-c3").value;
L.packTpls=([S.mktExtra.packC1,S.mktExtra.packC2,S.mktExtra.packC3].filter(Boolean)
 .map(function(x){return S.coupons.filter(function(c){return c.id===x})[0]}).filter(Boolean));
if(!L.packTpls.length){toast("选包内券");return null}
L.packWho=($("#pack-member").value);
L.packTgts=(L.packWho==="all"?S.members:S.members.filter(function(m){return m.id===L.packWho}));
L.packN=(0);
L.packTpls.forEach(function(t){L.packN+=couponIssueLimited(t,L.packTgts,S.mktExtra.packName)});
log("券包发放",S.mktExtra.packName+" "+L.packN+"张");
render();
revealId("mktCouponOps");
toast(S.mktExtra.packName+" 已发 "+L.packN+" 张");
return null
}
function __fsh4688(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4689];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4691(L){
ensureMemberCfg();
ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
L.exM=(memberById($("#ex-member").value));
L.exT=(S.coupons.filter(function(c){return c.id===$("#ex-coupon").value})[0]);
L.exP=(parseInt($("#ex-points").value,10)||0);
if(!(L.exP>0)){toast("填兑换所需积分（正数）");return null}
S.mktExtra.exCoupon=L.exT?L.exT.id:"";
S.mktExtra.exPoints=L.exP;
if(!L.exM||!L.exT){toast("选会员和兑换券");return null}
if((L.exM.points||0)<L.exP){toast(L.exM.name+" 积分不够，还差 "+(L.exP-(L.exM.points||0))+" 分");return null}
if(!couponIssueLimited(L.exT,[L.exM],"积分兑券")){toast("超限领或库存不足");return null}
L.exM.points-=L.exP;
memberLedger(L.exM,"积分兑券",0,-L.exP,L.exT.name);
render();
revealId("mktCouponOps");
toast(L.exM.name+" 已用 "+L.exP+" 积分兑 "+L.exT.name);
return null
}
function __fsh4690(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4691];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4693(L){
ensureMemberCfg();
ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
L.stM=(memberById($("#ex-member").value));
L.stT=(S.coupons.filter(function(c){return c.id===$("#ex-coupon").value})[0]);
L.stN=(parseInt($("#ex-stamps").value,10)||0);
if(!(L.stN>0)){toast("填兑换所需集点（正数）");return null}
S.mktExtra.exStamps=L.stN;
if(!L.stM||!L.stT){toast("选会员和兑换券");return null}
L.stHave=(Object.values(L.stM.stamps||{}).reduce(function(a,b){return a+(b||0)},0));
if(L.stHave<L.stN){toast(L.stM.name+" 集点不够，已集 "+L.stHave+" 点");return null}
if(!couponIssueLimited(L.stT,[L.stM],"集点兑券")){toast("超限领或库存不足");return null}
L.stLeft=(L.stN);
Object.keys(L.stM.stamps||{}).forEach(function(k){
 var take=Math.min(L.stM.stamps[k]||0,L.stLeft);L.stM.stamps[k]-=take;L.stLeft-=take});
memberLedger(L.stM,"集点兑券",0,0,L.stT.name+" · 用"+L.stN+"点");
render();
revealId("mktCouponOps");
toast(L.stM.name+" 已用 "+L.stN+" 集点兑 "+L.stT.name);
return null
}
function __fsh4692(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4693];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4695(L){
ensureMemberCfg();
ensureMarketingCfg();
L.buyM=(memberById($("#ex-member").value));
L.buyT=(S.coupons.filter(function(c){return c.id===$("#ex-coupon").value})[0]);
if(!L.buyM||!L.buyT){toast("选会员和券");return null}
if(!(L.buyT.price>0)){toast("这张券没设售价，先在新建券里填售价");return null}
if(!couponIssueLimited(L.buyT,[L.buyM],"付费买券")){toast("超限领或库存不足");return null}
if(!S.mktExtra)S.mktExtra={};
S.mktExtra.couponSales=(S.mktExtra.couponSales||0)+L.buyT.price;
memberLedger(L.buyM,"付费买券",L.buyT.price,0,L.buyT.name+" 售价"+money(L.buyT.price));
log("付费买券",L.buyM.name+" "+L.buyT.name+" "+money(L.buyT.price));
render();
revealId("mktCouponOps");
toast(L.buyM.name+" 已买 "+L.buyT.name+"，收 "+money(L.buyT.price));
return null
}
function __fsh4694(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4695];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4697(L){
ensureMemberCfg();
ensureMarketingCfg();
L.grM=(memberById($("#ex-member").value));
L.grT=(S.coupons.filter(function(c){return c.id===$("#ex-coupon").value})[0]);
if(!L.grM||!L.grT){toast("选会员和券");return null}
if(L.grT.grabStart&&new Date()<new Date(L.grT.grabStart)){
 toast(L.grT.grabStart.replace("T"," ")+" 才开抢");return null}
if(L.grT.grabDailyLimit>0){
 L.__up.grToday=((S.couponLog||[]).filter(function(x){
  return x.name===L.grT.name&&x.way==="限时抢券"
   &&String(x.time).slice(0,10)===localToday()})
  .reduce(function(a,x){return a+(x.n||0)},0));
 if(L.__up.grToday>=L.grT.grabDailyLimit){toast("今天抢完了，明天再来");return null}}
if(!couponIssueLimited(L.grT,[L.grM],"限时抢券")){toast("超限领或库存不足");return null}
render();
revealId("mktCouponOps");
toast(L.grM.name+" 抢到 "+L.grT.name);
return null
}
function __fsh4696(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4697];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4699(L){
ensureMemberCfg();
ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
L.inT=(S.coupons.filter(function(c){return c.id===$("#inflate-coupon").value})[0]);
L.inM=(memberById($("#inflate-member").value));
L.inStep=(parseFloat($("#inflate-step").value)||0);
L.inMax=(parseFloat($("#inflate-max").value)||0);
L.inHelp=(parseInt($("#inflate-helpers").value,10)||0);
S.mktExtra.inflateCoupon=L.inT?L.inT.id:"";
S.mktExtra.inflateStep=L.inStep;
S.mktExtra.inflateMax=L.inMax;
if(!L.inT||!L.inM){toast("选基础券和会员");return null}
L.inAmt=(Math.min(L.inMax||1e9,(L.inT.amount||0)+L.inStep*L.inHelp));
L.inTpl=(Object.assign({},L.inT,{amount:L.inAmt,name:L.inT.name+"·膨胀礼包"}));
if(!couponIssueLimited(L.inT,[L.inM],"膨胀大礼包",L.inTpl)){toast("超限领或库存不足");return null}
render();
revealId("mktCouponOps");
toast(L.inM.name+" 膨胀券已发，面额 "+money(L.inAmt));
return null
}
function __fsh4698(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4699];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4701(L){
ensureMemberCfg();
ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
L.gfT=(S.coupons.filter(function(c){return c.id===$("#gift-coupon").value})[0]);
L.gfAud=($("#gift-audience").value);
S.mktExtra.giftCoupon=L.gfT?L.gfT.id:"";
if(!L.gfT){toast("选礼品券");return null}
L.gfTgts=(L.gfAud==="all"?S.members
 :S.members.filter(function(m){return m.level===L.gfAud.slice(6)}));
L.gfN=(couponIssueLimited(L.gfT,L.gfTgts,"群发礼品"));
log("群发礼品",L.gfT.name+" "+L.gfN+"人");
render();
revealId("mktCouponOps");
toast("礼品券已群发 "+L.gfN+" 张");
return null
}
function __fsh4700(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4701];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4703(L){
ensureMarketingCfg();
L.clRows=([["时间","券名","类型","会员","手机号","抵扣金额","账单号","来源"]]);
(S.couponUseLog||[]).forEach(function(x){L.clRows.push([x.time,x.name,x.type||"",
 x.member,x.phone||"",x.amount,x.billId||"",x.source||""])});
csvDownload("优惠券核销记录-"+today()+".csv",L.clRows);
toast("核销记录已导出");
return null
}
function __fsh4702(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4703];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp4707(L){return (L.m.coupons||[])}
function __fsp4708(L){return (function(c){
 if(c.used||!c.expireAt||!L.m.phone)return;
 var dleft=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
 if(dleft>=0&&dleft<=(c.expireRemindDays||3)){
  var _esTxt=(S.store.name||"")+"提醒：您的"+c.name+"将于"+c.expireAt+"过期，请尽快使用";
  if((S.smsQueue||[]).some(function(q){return q.phone===L.m.phone&&q.text===_esTxt
    &&String(q.time||"").slice(0,10)===today()})){L.__up.__up.esSkip++;return}
  S.smsQueue.unshift({id:uid("sms"),time:today()+" "+nowT(),phone:L.m.phone,
   text:_esTxt,status:"待发送（短信未接通）"});L.__up.__up.esN++}})}
function __fsc4709(L){
void(__fsp4707(L).forEach(__fsp4708(L)));
}
function __fsd4706(Lup,__this,__args,m){var L={__up:Lup,__this:__this,__args:__args};L.m=m;var __hs=[__fsc4709];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp4705(L){return (function (m){return __fsd4706(L,this,arguments,m)})}
function __fsc4710(L){
ensureMemberCfg();
ensureMarketingCfg();
ensureSmsAccount();
L.esN=(0);L.esSkip=(0);
void((S.members).forEach(__fsp4705(L)));
save();
render();
revealId("mktCouponLog");
toast(L.esN?("已排 "+L.esN+" 条过期提醒短信（短信通道未接通，待发送）"+(L.esSkip?"，今天已排过跳过 "+L.esSkip+" 条":""))
 :(L.esSkip?"今天已排过临期提醒，不重复排":"暂无临期券"));
return null
}
function __fsh4704(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4710];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4712(L){
ensureMemberCfg();
ensureMarketingCfg();
L.trVal=(($("#transfer-coupon")||{}).value||"");
L.trPhone=((($("#transfer-phone")||{}).value||"").trim());
if(!L.trVal){toast("暂无可转赠的券");return null}
L.trFrom=(memberById(L.trVal.split("|")[0]));
L.trTo=(S.members.filter(function(m){return m.phone===L.trPhone})[0]);
if(!L.trFrom||!L.trTo){toast("接收会员手机号不对");return null}
L.trIdx=((L.trFrom.coupons||[]).findIndex(function(c){return c.id===L.trVal.split("|")[1]}));
if(L.trIdx<0){toast("这张券不在了");return null}
L.trC=(L.trFrom.coupons.splice(L.trIdx,1)[0]);
L.trC.phone=L.trTo.phone;
L.trC.source="转赠自"+L.trFrom.name;
L.trTo.coupons.unshift(L.trC);
L.trTo.coupon=L.trC;
memberLedger(L.trFrom,"券转赠",0,0,L.trC.name+" → "+L.trTo.name);
memberLedger(L.trTo,"券转赠",0,0,L.trC.name+" ← "+L.trFrom.name);
render();
revealId("mktCouponLog");
toast(L.trC.name+" 已转赠给 "+L.trTo.name);
return null
}
function __fsh4711(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4712];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4714(L){
if(couponDraft){couponDraft=null;render()}
L.cf=($("#cp-name"));
if(L.cf){L.cf.scrollIntoView({behavior:"smooth",block:"center"});L.cf.focus()}
return null
}
function __fsh4713(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4714];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4716(L){
csvDownload("会员优惠券导入模板.csv",couponImpTplRows());
toast("会员优惠券导入模板已下载，手机号或会员卡号二选一必填，并填优惠券名称");
return null
}
function __fsh4715(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4716];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4718(L){
impDownloadXlsx(couponImpTplRows(),"会员优惠券导入模板.xlsx");
toast("会员优惠券导入模板已下载，手机号或会员卡号二选一必填，并填优惠券名称");
return null
}
function __fsh4717(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4718];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4720(L){
csvDownload("优惠券手机号卡号名单模板.csv",couponPhonesTplRows());
toast("手机号/卡号名单模板已下载，手机号或会员卡号二选一必填");
return null
}
function __fsh4719(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4720];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4722(L){
impDownloadXlsx(couponPhonesTplRows(),"优惠券手机号卡号名单模板.xlsx");
toast("手机号/卡号名单模板已下载，手机号或会员卡号二选一必填");
return null
}
function __fsh4721(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4722];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCouponAct=Object.create(null);
__T_handleCouponAct["coupon-scan-cam"]=function(Lup,act,el,id){return __fsh4622(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-scan-gun"]=function(Lup,act,el,id){return __fsh4624(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-scan-close"]=function(Lup,act,el,id){return __fsh4626(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-scan-go"]=function(Lup,act,el,id){return __fsh4628(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-confirm"]=function(Lup,act,el,id){return __fsh4630(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-add"]=function(Lup,act,el,id){return __fsh4633(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-copy"]=function(Lup,act,el,id){return __fsh4660(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-copy-text"]=function(Lup,act,el,id){return __fsh4662(Lup,this,arguments,act,el,id)};
__T_handleCouponAct["coupon-copy-cancel"]=function(Lup,act,el,id){return __fsh4664(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-edit"]=function(Lup,act,el,id){return __fsh4666(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-del"]=function(Lup,act,el,id){return __fsh4668(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-toggle"]=function(Lup,act,el,id){return __fsh4670(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-restock"]=function(Lup,act,el,id){return __fsh4672(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-issue"]=function(Lup,act,el,id){return __fsh4674(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-issue-level"]=function(Lup,act,el,id){return __fsh4676(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-issue-level-do"]=function(Lup,act,el,id){return __fsh4678(Lup,this,arguments,act,el,id)};
__T_handleCouponAct["coupon-issue-target"]=function(Lup,act,el,id){return __fsh4680(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-issue-target-do"]=function(Lup,act,el,id){return __fsh4682(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-qr"]=function(Lup,act,el,id){return __fsh4684(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-poster-print"]=function(Lup,act,el,id){return __fsh4686(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-pack-issue"]=function(Lup,act,el,id){return __fsh4688(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-points-exchange"]=function(Lup,act,el,id){return __fsh4690(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-stamp-exchange"]=function(Lup,act,el,id){return __fsh4692(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-buy"]=function(Lup,act,el,id){return __fsh4694(Lup,this,arguments,act,el,id)};
__T_handleCouponAct["coupon-grab"]=function(Lup,act,el,id){return __fsh4696(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-inflate"]=function(Lup,act,el,id){return __fsh4698(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-gift-blast"]=function(Lup,act,el,id){return __fsh4700(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-log-export"]=function(Lup,act,el,id){return __fsh4702(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-expire-sms"]=function(Lup,act,el,id){return __fsh4704(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-transfer"]=function(Lup,act,el,id){return __fsh4711(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-focus"]=function(Lup,act,el,id){return __fsh4713(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-import-template"]=function(Lup,act,el,id){return __fsh4715(Lup,this,arguments,act,el,id)};
__T_handleCouponAct["coupon-import-template-xlsx"]=function(Lup,act,el,id){return __fsh4717(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-phones-template"]=function(Lup,act,el,id){return __fsh4719(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-phones-template-xlsx"]=function(Lup,act,el,id){return __fsh4721(Lup,this,arguments,act,el,id)};
function handleCouponAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleCouponAct,L.act)?__T_handleCouponAct[L.act]:__T_handleCouponAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：打印机模块动作（原 switch 内 printer-* 分支原样搬出） */
function __fsc4564(L){
L.pn2=($("#pr-name").value.trim());
if(!L.pn2){toast("填打印机名");return null}
L.manualIp=($("#pr-ip").value.trim());
if(L.manualIp&&S.printers.some(function(x){return x.ip===L.manualIp})){
    toast("IP 已占用");return null}
L.newPr=({id:uid("pr"),name:L.pn2,kind:$("#pr-kind").value,ip:L.manualIp,port:9100,on:true,areas:[],
    interface:($("#pr-interface")||{}).value||"网口",
    paper:($("#pr-paper")||{}).value||"80",fault:"正常",cats:[]});
ensurePrinterMeta(L.newPr);
S.printers.push(L.newPr);
if(!L.manualIp)autoAssignPrinters(true);
   else autoAssignPrinters(true);
render();
toast("打印机已添加："+L.newPr.code+" · "+L.newPr.ip);
return null
}
function __fsh4563(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4564];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4566(L){
L.baseIp=($("#pr-base").value.trim());
if(!ipParts(L.baseIp)){toast("号段起点格式不对，如 192.168.1.200");return null}
S.settings.printerBase=L.baseIp;
L.changed=(autoAssignPrinters(false));
log("打印机归号段",L.changed.join("；")||"无变化");
render();
toast(L.changed.length?"已自动分配 "+L.changed.length+" 台打印机号段":"号段无变化");
return null
}
function __fsh4565(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4566];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4568(L){
L.bs=($("#pr-base"));
if(L.bs&&ipParts(L.bs.value.trim()))S.settings.printerBase=L.bs.value.trim();
searchNetworkPrinters();
return null
}
function __fsh4567(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4568];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4570(L){
if(!(navigator.usb&&navigator.usb.requestDevice)){
    toast("此浏览器不支持 USB 识别，用 Chrome 打开再试");return null}
navigator.usb.requestDevice({filters:[{classCode:7}]})
   .then(function(dev){
    var name=[dev.manufacturerName,dev.productName].filter(Boolean).join(" ")
     ||"USB 打印机";
    var r=addDiscoveredPrinter({name:name,model:dev.productName||"",
     interface:"USB",serial:dev.serialNumber||"",kind:"前台",channel:"usb",
     usbVendorId:dev.vendorId,usbProductId:dev.productId});
    _usbDevs[r.printer.id]=dev;
    printerSearch.msg="USB 识别成功："+name
     +(r.added?"，已自动加入打印机列表。":"，已在列表，不重复加入。")
     +"识别结果："+printerMetaText(r.printer);
    printerSearch.results=[{ip:"",added:r.added,
     text:(r.added?"新发现，已自动加入：":"已在列表：")+r.printer.name
      +" · "+printerMetaText(r.printer)}];
    save();render();toast(printerSearch.msg)})
   .catch(function(e){
    printerSearch.msg="USB 识别未完成："+(e&&e.name==="NotFoundError"
     ?"没选设备，或没找到 USB 打印机（确认打印机已开机、USB 线已插）"
     :(e&&e.message)||"浏览器拒绝");
    render();toast(printerSearch.msg)});
return null
}
function __fsh4569(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4570];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4572(L){
if(!(navigator.bluetooth&&navigator.bluetooth.requestDevice)){
    toast("此浏览器不支持蓝牙识别，用 Chrome 打开再试");return null}
navigator.bluetooth.requestDevice({acceptAllDevices:true,
    optionalServices:BT_SERVICES})
   .then(function(dev){
    var name=dev.name||"蓝牙打印机";
    var r=addDiscoveredPrinter({name:name,model:dev.name||"",
     interface:"蓝牙",serial:"",kind:"前台",channel:"bt",
     btId:dev.id,btName:dev.name||""});
    _btDevs[r.printer.id]=dev;
    printerSearch.msg="蓝牙识别成功："+name
     +(r.added?"，已自动加入打印机列表。":"，已在列表，不重复加入。")
     +"识别结果："+printerMetaText(r.printer);
    printerSearch.results=[{ip:"",added:r.added,
     text:(r.added?"新发现，已自动加入：":"已在列表：")+r.printer.name
      +" · "+printerMetaText(r.printer)}];
    save();render();toast(printerSearch.msg)})
   .catch(function(e){
    printerSearch.msg="蓝牙识别未完成："+(e&&e.name==="NotFoundError"
     ?"没选设备，或附近没搜到蓝牙打印机（确认打印机蓝牙已开）"
     :(e&&e.message)||"浏览器拒绝");
    render();toast(printerSearch.msg)});
return null
}
function __fsh4571(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4572];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4574(L){
L.dp=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.dp)return null
ensurePrinterMeta(L.dp);
L.db=(PRINTER_BRANDS.filter(function(x){return x.brand===L.dp.brand})[0]);
showModal("<h2>驱动 · "+esc(L.dp.name)+"</h2>"
    +'<p class="muted">识别结果：'+esc(printerMetaText(L.dp))+"</p>"
    +'<label class="f"><span>品牌（自动识别，可改）</span><select id="pd-brand" aria-label="驱动品牌">'
    +'<option value="">待识别品牌</option>'
    +PRINTER_BRANDS.map(function(b){
      return '<option'+(L.dp.brand===b.brand?" selected":"")+">"+esc(b.brand)+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>型号</span><input id="pd-model" aria-label="驱动型号" value="'+esc(L.dp.model||"")
    +'" placeholder="如 XP-80C / GP-1324D，填了自动识别品牌"></label>'
    +'<label class="f"><span>接口</span><select id="pd-interface" aria-label="驱动接口">'
    +["网口","USB","蓝牙","WiFi","串口"].map(function(x){
      return '<option'+(L.dp.interface===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>端口（网口一般 9100）</span><input id="pd-port" aria-label="驱动端口" type="number" value="'
    +(L.dp.port||9100)+'"></label>'
    +'<p class="muted">驱动状态：'+esc(L.dp.driver)
    +(L.db&&L.db.driver?"，点下面去官网下载安装，装好回来测试打印。"
      :L.dp.brand?"，去工具「驱动」或品牌官网下载安装，装好回来测试打印。"
      :"，先填型号识别品牌，再下对应驱动。")+"</p>"
    +'<div class="foot">'
    +(L.db&&L.db.driver?toolLink(L.db.driver,"官网下载驱动",true):"")
    +'<button class="btn" data-act="printer-test" data-id="'+L.dp.id+'">测试打印</button>'
    +'<button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="printer-driver-save" data-id="'+L.dp.id+'">保存识别</button></div>');
return null
}
function __fsh4573(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4576(L){
L.sp=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.sp)return null
L.sp.model=$("#pd-model").value.trim();
L.sp.brand=$("#pd-brand").value;
if(!L.sp.brand){L.__up.hit2=(recognizeBrand(L.sp.name+" "+L.sp.model));
    L.sp.brand=L.__up.hit2?L.__up.hit2.brand:""}
L.sp.interface=$("#pd-interface").value;
L.sp.port=parseInt($("#pd-port").value,10)||9100;
L.sp.driver="";
ensurePrinterMeta(L.sp);
log("打印机驱动识别",L.sp.name+" · "+printerMetaText(L.sp));
closeModal();
save();
render();
toast("已保存识别："+printerMetaText(L.sp));
return null
}
function __fsh4575(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4576];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4578(L){
L.fixed=(autoAssignPrinters(true));
log("打印机冲突修复",L.fixed.join("；"));
render();
toast(L.fixed.length?"冲突已修复："+L.fixed.join("；"):"没有冲突");
return null
}
function __fsh4577(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4578];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4580(L){
L.pa=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(L.pa){L.pa.ip="";autoAssignPrinters(true);render();toast(L.pa.name+" 已分配 "+L.pa.code+" · "+L.pa.ip)}
return null
}
function __fsh4579(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4580];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp4601(L){return ("<h2>打印机编辑 · "+esc(L.ep.name)+"</h2>"
    +'<p class="muted">'+esc(L.ep.code||"未编号")+" · "+esc(printerMetaText(L.ep))+"</p>"
    +'<div class="cols"><label class="f"><span>打印机名</span><input id="pe-name" aria-label="打印机名" value="'+esc(L.ep.name)+'"></label>'
    +'<label class="f"><span>类型</span><select id="pe-kind" aria-label="打印机类型">'
    +["收银","前台","后厨","厨房","凉菜","吧台","标签"].map(function(k){
      return '<option'+(L.ep.kind===k?" selected":"")+">"+k+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>IP（留空自动分配号段）</span><input id="pe-ip" aria-label="打印机IP" value="'+esc(L.ep.ip||"")+'" placeholder="192.168.1.200"></label>'
    +'<label class="f"><span>端口</span><input id="pe-port" aria-label="打印机端口" type="number" value="'+(L.ep.port||9100)+'"></label>'
    +'<label class="f"><span>接口</span><select id="pe-interface" aria-label="打印机接口">'
    +["网口","USB","蓝牙","WiFi","串口"].map(function(x){
      return '<option'+(L.ep.interface===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>状态</span><select id="pe-fault" aria-label="打印机状态编辑">'
    +["正常","缺纸","卡纸","离线","网络不通"].map(function(f){
      return '<option'+((L.ep.fault||"正常")===f?" selected":"")+">"+f+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>品牌</span><select id="pe-brand" aria-label="打印机品牌"><option value="">待识别品牌</option>'
    +PRINTER_BRANDS.map(function(b){
      return '<option'+(L.ep.brand===b.brand?" selected":"")+">"+esc(b.brand)+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>型号</span><input id="pe-model" aria-label="打印机型号" value="'+esc(L.ep.model||"")+'" placeholder="如 XP-80C"></label>'
    +'<label class="f"><span>序列号</span><input id="pe-serial" aria-label="打印机序列号" value="'+esc(L.ep.serial||"")+'"></label>'
    +'<label class="f"><span>子网掩码</span><input id="pe-mask" aria-label="子网掩码" value="'+esc(L.ep.mask||"255.255.255.0")+'"></label>'
    +'<label class="f"><span>网关</span><input id="pe-gateway" aria-label="网关" value="'+esc(L.ep.gateway||"")+'" placeholder="192.168.1.1"></label>'
    +'<label class="f"><span>DNS</span><input id="pe-dns" aria-label="DNS" value="'+esc(L.ep.dns||"")+'"></label>'
    +'<label class="f"><span>MAC 地址</span><input id="pe-mac" aria-label="MAC地址" value="'+esc(L.ep.mac||"")+'"></label>'
    +'<label class="f"><span>摆放位置</span><input id="pe-place" aria-label="摆放位置" value="'+esc(L.ep.place||"")+'" placeholder="收银台/后厨/吧台"></label>'
    +'<label class="f"><span>驱动名称</span><input id="pe-driver-name" aria-label="驱动名称" value="'+esc(L.ep.driverName||"")+'"></label>'
    +'<label class="f"><span>驱动版本</span><input id="pe-driver-ver" aria-label="驱动版本" value="')}
function __fsp4602(L){return (esc(L.ep.driverVer||""))}
function __fsp4600(L){return ((__fsp4601(L) + __fsp4602(L)))}
function __fsp4599(L){return ((__fsp4600(L) + ('"></label>')))}
function __fsp4598(L){return ((__fsp4599(L) + ('<label class="f"><span>备注</span><input id="pe-note" aria-label="打印机备注" value="')))}
function __fsp4603(L){return (esc(L.ep.note||""))}
function __fsp4597(L){return ((__fsp4598(L) + __fsp4603(L)))}
function __fsp4596(L){return ((__fsp4597(L) + ('"></label></div>')))}
function __fsp4595(L){return ((__fsp4596(L) + (printerEditChannelHtml(L.ep))))}
function __fsp4594(L){return ((__fsp4595(L) + ('<label class="switch"><input type="checkbox" id="pe-on"')))}
function __fsp4593(L){return ((__fsp4594(L) + (L.ep.on?" checked":"")))}
function __fsp4592(L){return ((__fsp4593(L) + ('> 已连接（启用这台打印机）</label>')))}
function __fsp4591(L){return ((__fsp4592(L) + ('<div class="foot"><button class="btn" data-act="printer-edit-reset" data-id="')))}
function __fsp4590(L){return ((__fsp4591(L) + (L.ep.id)))}
function __fsp4589(L){return ((__fsp4590(L) + ('">恢复默认</button>')))}
function __fsp4588(L){return ((__fsp4589(L) + ('<button class="btn" data-act="printer-driver" data-id="')))}
function __fsp4587(L){return ((__fsp4588(L) + (L.ep.id)))}
function __fsp4586(L){return ((__fsp4587(L) + ('">驱动</button>')))}
function __fsp4585(L){return ((__fsp4586(L) + ('<button class="btn" data-act="close">取消</button>')))}
function __fsp4584(L){return ((__fsp4585(L) + ('<button class="btn pri big" data-act="printer-edit-save" data-id="')))}
function __fsp4583(L){return ((__fsp4584(L) + (L.ep.id)))}
function __fsp4582(L){return ((__fsp4583(L) + ('">保存打印机编辑</button></div>')))}
function __fsc4604(L){
L.ep=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.ep)return null
ensurePrinterMeta(L.ep);
void((showModal)(__fsp4582(L),(true)));
return null
}
function __fsh4581(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4604];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4606(L){
L.vp=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.vp)return null
L.vName=($("#pe-name").value.trim());
if(!L.vName){toast("填打印机名");return null}
L.vIp=($("#pe-ip").value.trim());
if(L.vIp&&!ipParts(L.vIp)){toast("IP 格式不对，如 192.168.1.200");return null}
if(L.vIp&&S.printers.some(function(x){return x.id!==L.id&&x.ip===L.vIp})){
    toast("IP 已被其他打印机占用");return null}
L.vPort=(parseInt($("#pe-port").value,10)||9100);
if(L.vPort<1||L.vPort>65535){toast("端口不对，网口打印机一般 9100");return null}
L.vp.name=L.vName;
L.vp.kind=$("#pe-kind").value;
L.vp.ip=L.vIp;
L.vp.port=L.vPort;
L.vp.interface=$("#pe-interface").value;
L.vp.fault=$("#pe-fault").value;
L.vp.model=$("#pe-model").value.trim();
L.vp.brand=$("#pe-brand").value;
if(!L.vp.brand){L.__up.hit3=(recognizeBrand(L.vp.name+" "+L.vp.model));
    L.vp.brand=L.__up.hit3?L.__up.hit3.brand:""}
L.vp.driver="";
L.vp.on=$("#pe-on").checked;
L.vp.channel=$("#pe-channel").value;
L.vp.paper=$("#pe-paper").value;
L.vp.baud=parseInt($("#pe-baud").value,10)||9600;
L.vp.cut=$("#pe-cut").checked;
L.vp.drawer=$("#pe-drawer").checked;
L.vp.serial=$("#pe-serial").value.trim();
L.vp.mask=$("#pe-mask").value.trim();
L.vp.gateway=$("#pe-gateway").value.trim();
L.vp.dns=$("#pe-dns").value.trim();
L.vp.mac=$("#pe-mac").value.trim();
L.vp.place=$("#pe-place").value.trim();
L.vp.driverName=$("#pe-driver-name").value.trim();
L.vp.driverVer=$("#pe-driver-ver").value.trim();
L.vp.note=$("#pe-note").value.trim();
L.vp.paperType=$("#pe-paper-type").value;
L.vp.com=$("#pe-com").value;
}
function __fsc4607(L){
L.vp.dataBits=parseInt($("#pe-data-bits").value,10)||8;
L.vp.stopBits=parseInt($("#pe-stop-bits").value,10)||1;
L.vp.parity=$("#pe-parity").value;
L.vp.flow=$("#pe-flow").value;
L.vp.density=Math.min(8,Math.max(1,parseInt($("#pe-density").value,10)||4));
L.vp.speed=parseInt($("#pe-speed").value,10)||"";
L.vp.cutMode=$("#pe-cut-mode").value;
L.vp.beepTimes=$("#pe-beep").value===""?"":parseInt($("#pe-beep").value,10)||0;
L.vp.drawerPin=parseInt($("#pe-drawer-pin").value,10)||0;
L.vp.cloudId=$("#pe-cloud-id").value.trim();
L.vp.wifiSsid=$("#pe-wifi-ssid").value.trim();
L.vp.btMac=$("#pe-bt-mac").value.trim();
L.vp.cats=$$(".pe-cat").filter(function(x){return x.checked})
    .map(function(x){return x.value});
L.vp.isDefault=$("#pe-default").checked;
L.vp.isBackup=$("#pe-backup").checked;
L.vp.autoReconnect=$("#pe-auto-reconnect").checked;
if(L.vp.isDefault)S.printers.forEach(function(x){
    if(x.id!==L.vp.id&&printerCat(x.kind).cat===printerCat(L.vp.kind).cat)x.isDefault=false});
if(L.vp.isBackup)S.printers.forEach(function(x){
    if(x.id!==L.vp.id&&printerCat(x.kind).cat===printerCat(L.vp.kind).cat)x.isBackup=false});
ensurePrinterMeta(L.vp);
autoAssignPrinters(true);
log("打印机编辑",L.vp.name+" · "+printerMetaText(L.vp));
closeModal();
save();
render();
toast("打印机已保存："+L.vp.code+" "+L.vp.name+" · "+printerMetaText(L.vp));
return null
}
function __fsh4605(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4606,__fsc4607];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4609(L){
L.rp2=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.rp2)return null
L.rp2.ip="";
L.rp2.port=9100;
L.rp2.interface="网口";
L.rp2.fault="正常";
L.rp2.on=true;
L.rp2.brand="";
L.rp2.model="";
L.rp2.driver="";
ensurePrinterMeta(L.rp2);
autoAssignPrinters(true);
log("打印机恢复默认",L.rp2.name+" · "+printerMetaText(L.rp2));
closeModal();
save();
render();
toast(L.rp2.name+" 已恢复本机默认记录（未下发打印机、未验证连接）");
return null
}
function __fsh4608(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4609];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4611(L){
L.pr=(S.printers.filter(function(p){return p.id===L.id})[0]);
L.pr.on=!L.pr.on;
render();
return null
}
function __fsh4610(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4611];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4613(L){
S.printers=S.printers.filter(function(p){return p.id!==L.id});
render();
return null
}
function __fsh4612(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4613];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4615(L){
L.pr2=(S.printers.filter(function(p){return p.id===L.id})[0]);
if(L.pr2){closeModal();enqueueTestPrint(L.pr2);if(view==="printers")render()}
return null
}
function __fsh4614(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4615];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4617(L){
L.pb=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(L.pb){L.pb.areas=L.pb.areas||[];L.__up.ba=(L.el.getAttribute("data-a"));L.__up.bi=(L.pb.areas.indexOf(L.__up.ba));
    if(L.__up.bi>=0){L.pb.areas.splice(L.__up.bi,1);log("打印机解绑区域",L.pb.name+" / "+L.__up.ba);
     render();toast(L.pb.name+" 已取消绑定 "+L.__up.ba+(L.pb.areas.length?"":"（全部区域）"))}
    else{L.pb.areas.push(L.__up.ba);log("打印机绑定区域",L.pb.name+" / "+L.__up.ba);
     render();toast(L.pb.name+" 已绑定 "+L.__up.ba)}}
return null
}
function __fsh4616(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4617];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4619(L){
L.pa2=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(L.pa2){L.pa2.areas=[];log("打印机绑定区域",L.pa2.name+" / 全部区域");
    render();toast(L.pa2.name+" 已设为全部区域")}
return null
}
function __fsh4618(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4619];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4621(L){
L.bp=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.bp)return null
L.bindFn=(L.act==="printer-bind-usb"?bindPrinterUsb
    :L.act==="printer-bind-bt"?bindPrinterBt:bindPrinterSerial);
L.bindFn(L.bp).then(function(){
    save();closeModal();render();
    toast(L.bp.name+" 已绑定（"+printerChannelLabel(L.bp)+"），正在打测试页");
    enqueueTestPrint(L.bp)})
   .catch(function(e){
    if(e&&e.name==="NotFoundError")toast("没选设备，绑定取消");
    else toast("绑定失败："+((e&&e.message)||e))});
return null
}
function __fsh4620(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4621];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handlePrinterAct=Object.create(null);
__T_handlePrinterAct["printer-add"]=function(Lup,act,el,id){return __fsh4563(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-scan"]=function(Lup,act,el,id){return __fsh4565(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-search"]=function(Lup,act,el,id){return __fsh4567(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-search-usb"]=function(Lup,act,el,id){return __fsh4569(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-search-bt"]=function(Lup,act,el,id){return __fsh4571(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-driver"]=function(Lup,act,el,id){return __fsh4573(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-driver-save"]=function(Lup,act,el,id){return __fsh4575(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-fix"]=function(Lup,act,el,id){return __fsh4577(Lup,this,arguments,act,el,id)};
__T_handlePrinterAct["printer-assign"]=function(Lup,act,el,id){return __fsh4579(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-edit"]=function(Lup,act,el,id){return __fsh4581(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-edit-save"]=function(Lup,act,el,id){return __fsh4605(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-edit-reset"]=function(Lup,act,el,id){return __fsh4608(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-toggle"]=function(Lup,act,el,id){return __fsh4610(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-del"]=function(Lup,act,el,id){return __fsh4612(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-test"]=function(Lup,act,el,id){return __fsh4614(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-area"]=function(Lup,act,el,id){return __fsh4616(Lup,this,arguments,act,el,id)};
__T_handlePrinterAct["printer-area-all"]=function(Lup,act,el,id){return __fsh4618(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-bind-serial"]=function(Lup,act,el,id){return __fsh4620(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-bind-usb"]=__T_handlePrinterAct["printer-bind-serial"];__T_handlePrinterAct["printer-bind-bt"]=__T_handlePrinterAct["printer-bind-serial"];
function handlePrinterAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handlePrinterAct,L.act)?__T_handlePrinterAct[L.act]:__T_handlePrinterAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
