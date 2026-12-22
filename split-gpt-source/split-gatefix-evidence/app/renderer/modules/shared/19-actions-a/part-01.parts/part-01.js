/* split-deep2: modules/shared/19-actions-a.js 第2-687行 (part 1/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 19-actions-a.js：动作分发A/申请开通/数据备份/安卓隐藏（原 index.html 49188-52289 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分：营销模块动作（原 switch 内 promo-* 分支原样搬出） */
function handlePromoAct(act,el,id){
 switch(act){
case "promo-focus":{promoEditId="";promoDraft=null;render();
var pf=$("#pm-name");if(pf){pf.scrollIntoView({behavior:"smooth",block:"center"});pf.focus()}break}
case "promo-new-reset":promoEditId="";promoDraft=null;render();break;
case "promo-add":{ensureMarketingCfg();var pn=$("#pm-name").value.trim();if(!pn){toast("填活动名");break}
if(!$("#pm-type").value){toast("先选活动类型");$("#pm-type").focus();break}
if(!promoEditId&&S.promos.some(function(p){return p.name===pn})){
toast("已有同名活动，换个名字再保存");$("#pm-name").focus();break}
if($("#pm-start").value&&$("#pm-end").value&&$("#pm-end").value<$("#pm-start").value){
toast("结束日期不能早于开始日期");break}
function pmNum(id){var e=$(id);return e?parseFloat(e.value)||0:0}
function pmInt(id){var e=$(id);return e?parseInt(e.value,10)||0:0}
function pmTxt(id){var e=$(id);return e?e.value.trim():""}
function pmChk(id){var e=$(id);return !!(e&&e.checked)}
var pdata={name:pn,type:$("#pm-type").value,scope:$("#pm-scope").value,
dishNames:pmTxt("#pm-dishes"),
threshold:pmNum("#pm-th"),amount:pmNum("#pm-amt"),
discount:pmNum("#pm-disc"),cap:pmNum("#pm-cap"),
needQty:pmInt("#pm-need"),giftName:pmTxt("#pm-gift"),
giftQty:Math.max(1,pmInt("#pm-giftqty")||1),
couponThreshold:pmNum("#pm-coupon-th"),points:pmInt("#pm-points"),
salePrice:pmNum("#pm-price"),cardUses:pmInt("#pm-uses"),
validDays:pmInt("#pm-valid")||30,code:pmTxt("#pm-code"),
start:$("#pm-start").value,end:$("#pm-end").value,
timeFrom:$("#pm-tf").value,timeTo:$("#pm-tt").value,weekdays:pmTxt("#pm-wd"),
audience:$("#pm-audience").value,level:$("#pm-level").value,
tag:pmTxt("#pm-tag"),rfm:$("#pm-rfm").value,
storeIds:pmTxt("#pm-store")?pmTxt("#pm-store").split(",").filter(Boolean):[],storeScope:(function(){var ids=pmTxt("#pm-store")?pmTxt("#pm-store").split(",").filter(Boolean):[];if(!ids.length||ids.length>=(S.storeAccounts||[]).length)return "全部门店";return ids.map(function(i){var x=(S.storeAccounts||[]).filter(function(a){return a.id===i})[0];return x?(x.storeName||x.name||i):i}).join("、")})(),
budget:pmNum("#pm-budget"),perLimit:pmInt("#pm-limit"),
stockLimit:pmInt("#pm-stock"),dailyLimit:pmInt("#pm-daily"),
stackPromo:pmChk("#pm-stack-promo"),stackCoupon:pmChk("#pm-stack-coupon"),
stackMember:pmChk("#pm-stack-member"),stackAsset:pmChk("#pm-stack-asset"),
stackDish:pmChk("#pm-stack-dish"),autoApply:pmChk("#pm-auto"),
channelStrict:pmChk("#pm-chan-strict"),
channel:pmTxt("#pm-channel")||"堂食",desc:pmTxt("#pm-desc"),
on:!$("#pm-on")||$("#pm-on").checked};
if(promoEditId){var pe=S.promos.filter(function(p){return p.id===promoEditId})[0];
Object.assign(pe,pdata);promoEditId="";log("编辑活动",pn);render();revealId("mktList");
toast("活动已保存"+(pdata.on?"并启用":"（已关闭）")+"："+pn)}
else{S.promos.unshift(Object.assign({id:uid("p"),used:0,claimed:0,views:0,revenue:0,
discountTotal:0,sold:0,progress:0,todayUsed:0,todayDate:""},pdata));
promoDraft=null;log("新建活动",pn);render();revealId("mktList");
toast("活动已新建"+(pdata.on?"并启用":"（已关闭）")+"："+pn)}
break}
case "promo-toggle":{ensureMarketingCfg();
var pp=S.promos.filter(function(p){return p.id===id})[0];if(!pp)break;
pp.on=!pp.on;log(pp.on?"启用活动":"关闭活动",pp.name);
flushSave();render();
toast(pp.name+(pp.on?" 已启用":" 已关闭，结账不再算这个活动"));break}
case "promo-del":{var pd=S.promos.filter(function(p){return p.id===id})[0];
S.promos=S.promos.filter(function(p){return p.id!==id});
if(promoEditId===id)promoEditId="";
render();toast("已删除活动 "+(pd?pd.name:""));break}
case "promo-edit":{promoEditId=id;promoDraft=null;render();
var pef=$("#pm-name");if(pef){pef.scrollIntoView({behavior:"smooth",block:"center"});pef.focus()}break}
case "promo-copy":{ensureMarketingCfg();
var pc=S.promos.filter(function(p){return p.id===id})[0];if(!pc)break;
var pd3=JSON.parse(JSON.stringify(pc));delete pd3.id;delete pd3.plan;
pd3.name=cloneCopyName(S.promos,pc.name);pd3.on=false;
pd3.used=0;pd3.claimed=0;pd3.views=0;pd3.revenue=0;pd3.discountTotal=0;
pd3.sold=0;pd3.progress=0;pd3.todayUsed=0;pd3.todayDate="";
promoEditId="";promoDraft=pd3;render();revealId("mktNew");
var pf3=$("#pm-name");if(pf3)setTimeout(function(){pf3.focus();pf3.select()},350);
toast("已复制整条设置：改名、时间、门店后点保存，保存前不会生效");break}
case "promo-copy-text":{ensureMarketingCfg();
var pt3=S.promos.filter(function(p){return p.id===id})[0];if(!pt3)break;
copyTextAll(promoCopyText(pt3),"活动内容已复制");break}
case "promo-tpl":{ensureMarketingCfg();var pd=PROMO_DEFS[parseInt(id,10)];if(!pd)break;
var np2=promoFromDef(pd);S.promos.unshift(np2);
log("模板建活动",np2.name);render();revealId("mktList");
toast("已创建并启用："+np2.name);break}
case "promo-tpl-fill":{ensureMarketingCfg();var pd2=PROMO_DEFS[parseInt(id,10)];if(!pd2)break;
promoEditId="";promoDraft=promoFromDef(pd2);render();revealId("mktNew");
var pf2=$("#pm-name");if(pf2)setTimeout(function(){pf2.focus()},350);
toast("已填入「"+pd2[0]+"」模板，改好规则点新建");break}
case "promo-filter-cat":mktFilterCat=id;render();revealId("mktList");break;
case "promo-filter-status":mktFilterStatus=id;render();revealId("mktList");break;
case "promo-action":{ensureMarketingCfg();
var pa=S.promos.filter(function(p){return p.id===id})[0];
if(pa)mktPromoAction(pa);break}
case "promo-action-do":{ensureMarketingCfg();
var pad=S.promos.filter(function(p){return p.id===id})[0];
if(pad)mktPromoActionDo(pad);break}
case "promo-plan":{ensureMarketingCfg();var plan=PLAN_TEMPLATES[parseInt(id,10)];
if(!plan)break;
var _pst=planState(plan);
if(_pst.on){
 _pst.list.forEach(function(p){p.on=false});
 S.mktPlans[plan[0]]={on:false};
 log("关闭营销方案",plan[0]);flushSave();render();revealId("mktPlan");
 toast(plan[0]+" 已关闭，配套活动立即失效，结账不再抵扣");
}else if(_pst.list.length){
 _pst.list.forEach(function(p){p.on=true;p.plan=plan[0];
  if(p.end&&p.end<localToday())p.end=daysFromNow(30);
  if(p.start&&p.start>localToday())p.start=daysFromNow(0)});
 S.mktPlans[plan[0]]={on:true};
 log("启用营销方案",plan[0]);flushSave();render();revealId("mktPlan");
 toast(plan[0]+" 已启用，"+_pst.list.length+" 个配套活动生效");
}else{
 plan[2].forEach(function(a){var pp2=promoFromDef(promoDef(a[1]));
  pp2.name=a[0];pp2.plan=plan[0];pp2.desc=plan[0]+" · "+plan[1];
  pp2.threshold=a[2];pp2.amount=a[3];pp2.discount=a[4];pp2.budget=3000;
  pp2.end=daysFromNow(30);S.promos.unshift(pp2)});
 S.mktPlans[plan[0]]={on:true};
 log("启用营销方案",plan[0]);flushSave();render();revealId("mktPlan");
 toast(plan[0]+" 已启用，"+plan[2].length+" 个配套活动全部上线");
}
break}
case "promo-poster":{var ppo=S.promos.filter(function(p){return p.id===id})[0];
var poster=S.store.name+"\n"+promoRuleText(ppo)
+"\n到店报活动名即可参加，扫码点餐自动抵扣！";
showModal("<h2>活动海报</h2>"
+'<div class="tent" style="max-width:460px"><div class="t-name">'+esc(S.store.name)+"</div>"
+'<div class="t-slogan">'+esc(ppo.type)+"</div>"
+'<div class="t-big">'+esc(ppo.name)+"</div>"
+'<div class="t-sub">'+esc(promoRuleText(ppo))+"</div></div>"
+'<label class="f" style="margin-top:16px"><span>推广文案（发朋友圈/小红书/抖音直接粘贴）</span>'
+'<textarea id="poster-text" rows="4">'+esc(poster)+"</textarea></label>"
+'<div class="foot"><button class="btn" data-act="close">关闭</button>'
+'<button class="btn pri big" data-act="promo-poster-copy">复制文案</button></div>');break}
case "promo-poster-copy":{var pt=$("#poster-text");pt.select();
if(navigator.clipboard&&navigator.clipboard.writeText)
navigator.clipboard.writeText(pt.value).then(function(){toast("文案已复制")},
function(){toast("文案已选中，长按复制")});
else toast("文案已选中，长按复制");
break}
 }
}
/* 巨型事件分发拆分：优惠券模块动作（原 switch 内 coupon-* 分支原样搬出） */
