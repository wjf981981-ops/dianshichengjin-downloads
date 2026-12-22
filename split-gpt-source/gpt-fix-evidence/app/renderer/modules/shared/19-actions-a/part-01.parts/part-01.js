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
