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
function handleCouponAct(act,el,id){
 switch(act){
 case "coupon-scan-cam":couponScanStart(el.getAttribute("data-ctx")||"marketing");break;
 case "coupon-scan-gun":couponGunReady(el.getAttribute("data-ctx")||"marketing");break;
 case "coupon-scan-close":{couponScanStop();
   var _csb=$(el.getAttribute("data-ctx")==="checkout"?"#co-coupon-scan":"#tg-scan");
   if(_csb)_csb.innerHTML="";break}
 case "coupon-scan-go":couponVerify(($("#couponScanText")||{}).value||"",
   el.getAttribute("data-ctx")||"marketing","扫码枪/手动");break;
 case "coupon-confirm":{if(!_couponPending){toast("先扫码或输券码验券");break}
   if(_couponPending.r.unverified&&!(($("#coupon-manual-ok")||{}).checked)){
    toast("先在平台后台核对券码，勾选后再确认");break}
   var _camt=parseFloat(($("#coupon-pending-amt")||{}).value)||0;
   if(!(_camt>0)){toast("填券面抵扣金额");break}
   if(_camt>10000){toast("金额太大，核对券面再填");break}
   var _pr=_couponPending.r,_pctx=_couponPending.ctx;_couponPending=null;
   _pr.amount=_camt;_pr.ok=true;_pr.pending=false;
   if(_pctx==="marketing"){var _ta=$("#tg-amt");if(_ta)_ta.value=_camt}
   if(_pctx==="checkout"&&co){co._pendingCoupon=_pr;_pr.status="待结账核销";
    _pr.reason="查券通过，确认收款成功后自动核销，取消结账券不作废";
    var _ae2=$("#co-coupon-amt");
    if(_ae2){_ae2.value=_camt;_coCouponAutoAmt=_camt}
    couponShowResult(_pr,_pctx);coRecalc();
    toast("查券通过，抵扣 "+money(_camt)+"，确认收款后核销");break}
   couponRedeem(_pr,_pctx);break}
case "coupon-add":{ensureMarketingCfg();var cn=$("#cp-name").value.trim();if(!cn){toast("填券名");break}
if(S.coupons.some(function(c){return c.name===cn
  &&!(couponDraft&&couponDraft._editId&&c.id===couponDraft._editId)})){
toast("已有同名优惠券，换个名字再保存");$("#cp-name").focus();break}
if(!((parseFloat($("#cp-amt").value)||0)>0
  ||((parseFloat(($("#cp-rate")||{}).value)||0)>0))){
toast("填抵扣金额（折扣券填折扣率）");$("#cp-amt").focus();break}
if(!((parseInt($("#cp-stock").value,10)||0)>0)
  &&!(couponDraft&&couponDraft._editId)){
toast("填发行库存");$("#cp-stock").focus();break}
var _dishId=$("#cp-dish")?$("#cp-dish").value:"";
var _dish=S.dishes.filter(function(d){return d.id===_dishId})[0];
var _chans=Array.from(document.querySelectorAll(".cp-chan:checked")).map(function(x){return x.value});
var _wds=Array.from(document.querySelectorAll(".cp-wd:checked")).map(function(x){return x.value});
var _cpData={name:cn,type:$("#cp-type").value,
level:($("#cp-level")||{}).value||"全部会员",
threshold:Math.max(0,parseFloat($("#cp-th").value)||0),amount:Math.max(0,parseFloat($("#cp-amt").value)||0),
discountRate:parseFloat(($("#cp-rate")||{}).value)||0,
maxOff:parseFloat(($("#cp-maxoff")||{}).value)||0,
dishId:_dishId,dishName:_dish?_dish.name:"",
cat:$("#cp-cat")?$("#cp-cat").value:"",
channels:_chans.length?_chans.join(","):"堂食,外卖,自提",
timeFrom:($("#cp-tfrom")||{}).value||"",timeTo:($("#cp-tto")||{}).value||"",
weekdays:_wds.length===7?"":_wds.join(","),
perOrderLimit:parseInt(($("#cp-perorder")||{}).value,10)||1,
delayDays:parseInt(($("#cp-delay")||{}).value,10)||0,
expireRemindDays:parseInt(($("#cp-remind")||{}).value,10)||3,
phoneLimit:parseInt(($("#cp-phonelimit")||{}).value,10)||1,
price:parseFloat(($("#cp-price")||{}).value)||0,
grabStart:($("#cp-grab")||{}).value||"",
grabDailyLimit:parseInt(($("#cp-grablimit")||{}).value,10)||0,
desc:(($("#cp-desc")||{}).value||"").trim(),
stackable:!$("#cp-stack")||$("#cp-stack").checked,
refundReturn:!$("#cp-refund")||$("#cp-refund").checked,
transferable:!!($("#cp-transfer")||{}).checked,
stock:Math.max(0,parseInt($("#cp-stock").value,10)||0),days:Math.max(1,parseInt($("#cp-days").value,10)||30),
perLimit:Math.max(1,parseInt($("#cp-limit").value,10)||1),
storeIds:couponDraft&&Array.isArray(couponDraft.storeIds)?couponDraft.storeIds.slice():undefined,
scope:couponDraft?couponDraft.scope||"全场":"全场",
on:!!($("#cp-on")||{}).checked};
if(couponDraft&&couponDraft._editId){
 var _cpEdit=S.coupons.filter(function(c){return c.id===couponDraft._editId})[0];
 if(!_cpEdit){toast("这张券已被删除，不能保存修改");break}
 Object.assign(_cpEdit,_cpData);
 couponDraft=null;log("修改优惠券",cn);flushSave();render();revealId("mktCoupon");
 toast("优惠券已修改："+cn+"（已发出的券按发放时规则不变）");break}
S.coupons.unshift(Object.assign({id:uid("c"),issued:0,used:0},_cpData));
couponDraft=null;log("新建优惠券",cn);flushSave();render();revealId("mktCoupon");
toast("优惠券已建："+cn);break}
case "coupon-copy":{ensureMarketingCfg();
var cc=S.coupons.filter(function(c){return c.id===id})[0];if(!cc)break;
var cd2=JSON.parse(JSON.stringify(cc));delete cd2.id;
cd2.name=cloneCopyName(S.coupons,cc.name);cd2.on=false;
cd2.issued=0;cd2.used=0;
var grabPast=cd2.grabStart&&cd2.grabStart<new Date().toISOString().slice(0,16);
if(grabPast)cd2.grabStart="";
couponDraft=cd2;render();revealId("mktCoupon");
var cf2=$("#cp-name");if(cf2)setTimeout(function(){cf2.focus();cf2.select()},350);
toast("已复制整条设置：改名、库存、时间后点保存"
 +(grabPast?"；原开抢时间已过，已清空请重设":"")
 +(Array.isArray(cc.storeIds)&&cc.storeIds.length
  ?"；适用门店已带过来，改门店在集团设置里勾":""));break}
case "coupon-copy-text":{ensureMarketingCfg();
var ct3=S.coupons.filter(function(c){return c.id===id})[0];if(!ct3)break;
copyTextAll(couponRuleText(ct3),"优惠券内容已复制");break}
case "coupon-copy-cancel":couponDraft=null;render();revealId("mktCoupon");break;
case "coupon-edit":{ensureMarketingCfg();
var ce=S.coupons.filter(function(c){return c.id===id})[0];if(!ce)break;
var ced=JSON.parse(JSON.stringify(ce));ced._editId=ce.id;
couponDraft=ced;render();revealId("mktCoupon");
var cf3=$("#cp-name");if(cf3)setTimeout(function(){cf3.focus();cf3.select()},350);
toast("正在修改「"+ce.name+"」：改完点保存修改，已发出的券不变");break}
case "coupon-del":S.coupons=S.coupons.filter(function(c){return c.id!==id});render();toast("优惠券已删除");break;
case "coupon-toggle":{ensureMarketingCfg();
var ctg=S.coupons.filter(function(c){return c.id===id})[0];if(!ctg)break;
ctg.on=!ctg.on;log(ctg.on?"启用优惠券":"关闭优惠券",ctg.name);
flushSave();render();
toast(ctg.name+(ctg.on?" 已启用":" 已关闭，不能发券、结账不能用"));break}
case "coupon-restock":{var crs=S.coupons.filter(function(c){return c.id===id})[0];
crs.stock+=100;render();toast(crs.name+" 库存已补到 "+crs.stock+" 张");break}
case "coupon-issue":{ensureMemberCfg();ensureMarketingCfg();
var ctpl=S.coupons.filter(function(c){return c.id===id})[0];
if(!ctpl.on){toast("这张券已关闭，先启用再发券");break}
if(!S.members.length){toast("暂无会员");break}
var ctplN=couponIssueLimited(ctpl,S.members,"全部会员");
log("发券",ctpl.name+" "+ctplN+"人");
render();toast(ctplN?"已发给 "+ctplN+" 位会员"
 +(ctplN<S.members.length?"，其余超每人限领或库存不足":"")
 :"没发出去：都超每人限领或库存不足");break}
case "coupon-issue-level":{ensureMemberCfg();ensureMarketingCfg();
var cil=S.coupons.filter(function(c){return c.id===id})[0];
if(!cil||!cil.on){toast("这张券已关闭，先启用再发券");break}
showModal("<h2>按等级发券 · "+esc(cil.name)+"</h2>"
+'<label class="f"><span>发给哪个等级</span><select id="cil-level">'
+memberLevelsSorted().map(function(l){
var n=S.members.filter(function(m){return m.level===l.name}).length;
return '<option value="'+esc(l.name)+'">'+esc(l.name)+"（"+n+" 位会员）</option>"}).join("")
+"</select></label>"
+'<p class="muted">券库存 '+cil.stock+' 张</p>'
+'<div class="foot"><button class="btn" data-act="close">取消</button>'
+'<button class="btn pri big" data-act="coupon-issue-level-do" data-id="'+id+'">确认发券</button></div>');break}
case "coupon-issue-level-do":{ensureMemberCfg();
var cild=S.coupons.filter(function(c){return c.id===id})[0];
var lvName=$("#cil-level").value;
var targets=S.members.filter(function(m){return m.level===lvName});
if(!targets.length){toast(lvName+" 还没有会员");break}
var cildN=couponIssueLimited(cild,targets,lvName);
log("按等级发券",cild.name+" → "+lvName+" "+cildN+"人");
closeModal();render();toast(cildN?"已发给 "+lvName+" "+cildN+" 位会员"
 +(cildN<targets.length?"，其余超每人限领或库存不足":"")
 :"没发出去：都超每人限领或库存不足");break}
case "coupon-issue-target":{ensureMemberCfg();ensureMarketingCfg();
var cit=S.coupons.filter(function(c){return c.id===id})[0];
if(!cit||!cit.on){toast("这张券已关闭，先启用再发券");break}
showModal("<h2>指定会员发券 · "+esc(cit.name)+"</h2>"
+pickChecks("cit-who","选会员（可多选）",S.members.map(function(m){return [m.phone,m.name+" "+m.phone]}),"",true)
+'<label class="f"><span>或按标签发</span><select id="cit-tag"><option value="">不按标签</option>'
+Array.from(new Set(S.members.flatMap(function(m){return m.tags||[]})))
 .map(function(t){return "<option>"+esc(t)+"</option>"}).join("")+"</select></label>"
+'<p class="muted">券库存 '+cit.stock+' 张 · 每人限领 '+(cit.perLimit||1)+' 张 · 同手机号限领 '+(cit.phoneLimit||1)+' 张</p>'
+'<div class="foot"><button class="btn" data-act="close">取消</button>'
+'<button class="btn pri big" data-act="coupon-issue-target-do" data-id="'+id+'">确认发券</button></div>');break}
case "coupon-issue-target-do":{ensureMemberCfg();ensureMarketingCfg();
var citd=S.coupons.filter(function(c){return c.id===id})[0];
var who=(($("#cit-who")||{}).value||"").split(/[,，\s]+/).filter(Boolean);
var tag=($("#cit-tag")||{}).value||"";
var tgts=S.members.filter(function(m){
 return who.indexOf(m.phone)>=0||who.indexOf(m.name)>=0
  ||(tag&&(m.tags||[]).indexOf(tag)>=0)});
if(!tgts.length){toast("没找到会员，先勾选会员或选标签");break}
var doneN=couponIssueLimited(citd,tgts,"指定会员发券");
closeModal();render();toast("已发 "+doneN+" 张"+(doneN<tgts.length?"，其余超限领或库存不足":""));break}
case "coupon-qr":{ensureMarketingCfg();
var cqr=S.coupons.filter(function(c){return c.id===id})[0];if(!cqr)break;
showModal("<h2>"+esc(S.store.name||"")+" · 扫码领券</h2>"
+'<div style="text-align:center"><div data-qr="COUPON:'+cqr.id+":"+esc(cqr.name)
 +'" data-size="240" style="display:inline-block"></div>'
 +'<div style="font-size:20px;font-weight:700;margin-top:12px">'+esc(cqr.name)+"</div>"
 +(cqr.desc?'<div class="muted">'+esc(cqr.desc)+"</div>":"")
 +'<div class="muted">有效期 '+cqr.days+' 天 · 每人限领 '+(cqr.perLimit||1)+" 张</div></div>"
 +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
 +'<button class="btn pri" data-act="coupon-poster-print">打印领券海报</button></div>');break}
case "coupon-poster-print":window.print();break;
case "coupon-pack-issue":{ensureMemberCfg();ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
S.mktExtra.packName=$("#pack-name").value.trim()||"会员权益包";
S.mktExtra.packC1=$("#pack-c1").value;S.mktExtra.packC2=$("#pack-c2").value;
S.mktExtra.packC3=$("#pack-c3").value;
var packTpls=[S.mktExtra.packC1,S.mktExtra.packC2,S.mktExtra.packC3].filter(Boolean)
 .map(function(x){return S.coupons.filter(function(c){return c.id===x})[0]}).filter(Boolean);
if(!packTpls.length){toast("选包内券");break}
var packWho=$("#pack-member").value;
var packTgts=packWho==="all"?S.members:S.members.filter(function(m){return m.id===packWho});
var packN=0;
packTpls.forEach(function(t){packN+=couponIssueLimited(t,packTgts,S.mktExtra.packName)});
log("券包发放",S.mktExtra.packName+" "+packN+"张");
render();revealId("mktCouponOps");toast(S.mktExtra.packName+" 已发 "+packN+" 张");break}
case "coupon-points-exchange":{ensureMemberCfg();ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
var exM=memberById($("#ex-member").value);
var exT=S.coupons.filter(function(c){return c.id===$("#ex-coupon").value})[0];
var exP=parseInt($("#ex-points").value,10)||0;
if(!(exP>0)){toast("填兑换所需积分（正数）");break}
S.mktExtra.exCoupon=exT?exT.id:"";S.mktExtra.exPoints=exP;
if(!exM||!exT){toast("选会员和兑换券");break}
if((exM.points||0)<exP){toast(exM.name+" 积分不够，还差 "+(exP-(exM.points||0))+" 分");break}
if(!couponIssueLimited(exT,[exM],"积分兑券")){toast("超限领或库存不足");break}
exM.points-=exP;memberLedger(exM,"积分兑券",0,-exP,exT.name);
render();revealId("mktCouponOps");toast(exM.name+" 已用 "+exP+" 积分兑 "+exT.name);break}
case "coupon-stamp-exchange":{ensureMemberCfg();ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
var stM=memberById($("#ex-member").value);
var stT=S.coupons.filter(function(c){return c.id===$("#ex-coupon").value})[0];
var stN=parseInt($("#ex-stamps").value,10)||0;
if(!(stN>0)){toast("填兑换所需集点（正数）");break}
S.mktExtra.exStamps=stN;
if(!stM||!stT){toast("选会员和兑换券");break}
var stHave=Object.values(stM.stamps||{}).reduce(function(a,b){return a+(b||0)},0);
if(stHave<stN){toast(stM.name+" 集点不够，已集 "+stHave+" 点");break}
if(!couponIssueLimited(stT,[stM],"集点兑券")){toast("超限领或库存不足");break}
var stLeft=stN;
Object.keys(stM.stamps||{}).forEach(function(k){
 var take=Math.min(stM.stamps[k]||0,stLeft);stM.stamps[k]-=take;stLeft-=take});
memberLedger(stM,"集点兑券",0,0,stT.name+" · 用"+stN+"点");
render();revealId("mktCouponOps");toast(stM.name+" 已用 "+stN+" 集点兑 "+stT.name);break}
case "coupon-buy":{ensureMemberCfg();ensureMarketingCfg();
var buyM=memberById($("#ex-member").value);
var buyT=S.coupons.filter(function(c){return c.id===$("#ex-coupon").value})[0];
if(!buyM||!buyT){toast("选会员和券");break}
if(!(buyT.price>0)){toast("这张券没设售价，先在新建券里填售价");break}
if(!couponIssueLimited(buyT,[buyM],"付费买券")){toast("超限领或库存不足");break}
if(!S.mktExtra)S.mktExtra={};
S.mktExtra.couponSales=(S.mktExtra.couponSales||0)+buyT.price;
memberLedger(buyM,"付费买券",buyT.price,0,buyT.name+" 售价"+money(buyT.price));
log("付费买券",buyM.name+" "+buyT.name+" "+money(buyT.price));
render();revealId("mktCouponOps");toast(buyM.name+" 已买 "+buyT.name+"，收 "+money(buyT.price));break}
case "coupon-grab":{ensureMemberCfg();ensureMarketingCfg();
var grM=memberById($("#ex-member").value);
var grT=S.coupons.filter(function(c){return c.id===$("#ex-coupon").value})[0];
if(!grM||!grT){toast("选会员和券");break}
if(grT.grabStart&&new Date()<new Date(grT.grabStart)){
 toast(grT.grabStart.replace("T"," ")+" 才开抢");break}
if(grT.grabDailyLimit>0){
 var grToday=(S.couponLog||[]).filter(function(x){
  return x.name===grT.name&&x.way==="限时抢券"
   &&String(x.time).slice(0,10)===localToday()})
  .reduce(function(a,x){return a+(x.n||0)},0);
 if(grToday>=grT.grabDailyLimit){toast("今天抢完了，明天再来");break}}
if(!couponIssueLimited(grT,[grM],"限时抢券")){toast("超限领或库存不足");break}
render();revealId("mktCouponOps");toast(grM.name+" 抢到 "+grT.name);break}
case "coupon-inflate":{ensureMemberCfg();ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
var inT=S.coupons.filter(function(c){return c.id===$("#inflate-coupon").value})[0];
var inM=memberById($("#inflate-member").value);
var inStep=parseFloat($("#inflate-step").value)||0;
var inMax=parseFloat($("#inflate-max").value)||0;
var inHelp=parseInt($("#inflate-helpers").value,10)||0;
S.mktExtra.inflateCoupon=inT?inT.id:"";S.mktExtra.inflateStep=inStep;S.mktExtra.inflateMax=inMax;
if(!inT||!inM){toast("选基础券和会员");break}
var inAmt=Math.min(inMax||1e9,(inT.amount||0)+inStep*inHelp);
var inTpl=Object.assign({},inT,{amount:inAmt,name:inT.name+"·膨胀礼包"});
if(!couponIssueLimited(inT,[inM],"膨胀大礼包",inTpl)){toast("超限领或库存不足");break}
render();revealId("mktCouponOps");
toast(inM.name+" 膨胀券已发，面额 "+money(inAmt));break}
case "coupon-gift-blast":{ensureMemberCfg();ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
var gfT=S.coupons.filter(function(c){return c.id===$("#gift-coupon").value})[0];
var gfAud=$("#gift-audience").value;
S.mktExtra.giftCoupon=gfT?gfT.id:"";
if(!gfT){toast("选礼品券");break}
var gfTgts=gfAud==="all"?S.members
 :S.members.filter(function(m){return m.level===gfAud.slice(6)});
var gfN=couponIssueLimited(gfT,gfTgts,"群发礼品");
log("群发礼品",gfT.name+" "+gfN+"人");
render();revealId("mktCouponOps");toast("礼品券已群发 "+gfN+" 张");break}
case "coupon-log-export":{ensureMarketingCfg();
var clRows=[["时间","券名","类型","会员","手机号","抵扣金额","账单号","来源"]];
(S.couponUseLog||[]).forEach(function(x){clRows.push([x.time,x.name,x.type||"",
 x.member,x.phone||"",x.amount,x.billId||"",x.source||""])});
csvDownload("优惠券核销记录-"+today()+".csv",clRows);
toast("核销记录已导出");break}
case "coupon-expire-sms":{ensureMemberCfg();ensureMarketingCfg();ensureSmsAccount();
var esN=0,esSkip=0;
S.members.forEach(function(m){(m.coupons||[]).forEach(function(c){
 if(c.used||!c.expireAt||!m.phone)return;
 var dleft=Math.round((new Date(c.expireAt)-new Date(localToday()))/86400000);
 if(dleft>=0&&dleft<=(c.expireRemindDays||3)){
  var _esTxt=(S.store.name||"")+"提醒：您的"+c.name+"将于"+c.expireAt+"过期，请尽快使用";
  if((S.smsQueue||[]).some(function(q){return q.phone===m.phone&&q.text===_esTxt
    &&String(q.time||"").slice(0,10)===today()})){esSkip++;return}
  S.smsQueue.unshift({id:uid("sms"),time:today()+" "+nowT(),phone:m.phone,
   text:_esTxt,status:"待发送（短信未接通）"});esN++}})});
save();render();revealId("mktCouponLog");
toast(esN?("已排 "+esN+" 条过期提醒短信（短信通道未接通，待发送）"+(esSkip?"，今天已排过跳过 "+esSkip+" 条":""))
 :(esSkip?"今天已排过临期提醒，不重复排":"暂无临期券"));break}
case "coupon-transfer":{ensureMemberCfg();ensureMarketingCfg();
var trVal=($("#transfer-coupon")||{}).value||"";
var trPhone=(($("#transfer-phone")||{}).value||"").trim();
if(!trVal){toast("暂无可转赠的券");break}
var trFrom=memberById(trVal.split("|")[0]);
var trTo=S.members.filter(function(m){return m.phone===trPhone})[0];
if(!trFrom||!trTo){toast("接收会员手机号不对");break}
var trIdx=(trFrom.coupons||[]).findIndex(function(c){return c.id===trVal.split("|")[1]});
if(trIdx<0){toast("这张券不在了");break}
var trC=trFrom.coupons.splice(trIdx,1)[0];
trC.phone=trTo.phone;trC.source="转赠自"+trFrom.name;
trTo.coupons.unshift(trC);trTo.coupon=trC;
memberLedger(trFrom,"券转赠",0,0,trC.name+" → "+trTo.name);
memberLedger(trTo,"券转赠",0,0,trC.name+" ← "+trFrom.name);
render();revealId("mktCouponLog");toast(trC.name+" 已转赠给 "+trTo.name);break}
case "coupon-focus":{if(couponDraft){couponDraft=null;render()}
var cf=$("#cp-name");if(cf){cf.scrollIntoView({behavior:"smooth",block:"center"});cf.focus()}break}
 case "coupon-import-template":
   csvDownload("会员优惠券导入模板.csv",couponImpTplRows());
   toast("会员优惠券导入模板已下载，手机号或会员卡号二选一必填，并填优惠券名称");break;
 case "coupon-import-template-xlsx":
   impDownloadXlsx(couponImpTplRows(),"会员优惠券导入模板.xlsx");
   toast("会员优惠券导入模板已下载，手机号或会员卡号二选一必填，并填优惠券名称");break;
 case "coupon-phones-template":
   csvDownload("优惠券手机号卡号名单模板.csv",couponPhonesTplRows());
   toast("手机号/卡号名单模板已下载，手机号或会员卡号二选一必填");break;
 case "coupon-phones-template-xlsx":
   impDownloadXlsx(couponPhonesTplRows(),"优惠券手机号卡号名单模板.xlsx");
   toast("手机号/卡号名单模板已下载，手机号或会员卡号二选一必填");break;
 }
}
/* 巨型事件分发拆分：打印机模块动作（原 switch 内 printer-* 分支原样搬出） */
function handlePrinterAct(act,el,id){
 switch(act){
 case "printer-add":{var pn2=$("#pr-name").value.trim();if(!pn2){toast("填打印机名");break}
   var manualIp=$("#pr-ip").value.trim();
   if(manualIp&&S.printers.some(function(x){return x.ip===manualIp})){
    toast("IP 已占用");break}
   var newPr={id:uid("pr"),name:pn2,kind:$("#pr-kind").value,ip:manualIp,port:9100,on:true,areas:[],
    interface:($("#pr-interface")||{}).value||"网口",
    paper:($("#pr-paper")||{}).value||"80",fault:"正常",cats:[]};
   ensurePrinterMeta(newPr);
   S.printers.push(newPr);
   if(!manualIp)autoAssignPrinters(true);
   else autoAssignPrinters(true);
   render();toast("打印机已添加："+newPr.code+" · "+newPr.ip);break}
 case "printer-scan":{var baseIp=$("#pr-base").value.trim();
   if(!ipParts(baseIp)){toast("号段起点格式不对，如 192.168.1.200");break}
   S.settings.printerBase=baseIp;
   var changed=autoAssignPrinters(false);
   log("打印机归号段",changed.join("；")||"无变化");
   render();toast(changed.length?"已自动分配 "+changed.length+" 台打印机号段":"号段无变化");break}
 case "printer-search":{var bs=$("#pr-base");
   if(bs&&ipParts(bs.value.trim()))S.settings.printerBase=bs.value.trim();
   searchNetworkPrinters();break}
 case "printer-search-usb":{
   if(!(navigator.usb&&navigator.usb.requestDevice)){
    toast("此浏览器不支持 USB 识别，用 Chrome 打开再试");break}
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
   break}
 case "printer-search-bt":{
   if(!(navigator.bluetooth&&navigator.bluetooth.requestDevice)){
    toast("此浏览器不支持蓝牙识别，用 Chrome 打开再试");break}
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
   break}
 case "printer-driver":{var dp=S.printers.filter(function(x){return x.id===id})[0];
   if(!dp)break;ensurePrinterMeta(dp);
   var db=PRINTER_BRANDS.filter(function(x){return x.brand===dp.brand})[0];
   showModal("<h2>驱动 · "+esc(dp.name)+"</h2>"
    +'<p class="muted">识别结果：'+esc(printerMetaText(dp))+"</p>"
    +'<label class="f"><span>品牌（自动识别，可改）</span><select id="pd-brand" aria-label="驱动品牌">'
    +'<option value="">待识别品牌</option>'
    +PRINTER_BRANDS.map(function(b){
      return '<option'+(dp.brand===b.brand?" selected":"")+">"+esc(b.brand)+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>型号</span><input id="pd-model" aria-label="驱动型号" value="'+esc(dp.model||"")
    +'" placeholder="如 XP-80C / GP-1324D，填了自动识别品牌"></label>'
    +'<label class="f"><span>接口</span><select id="pd-interface" aria-label="驱动接口">'
    +["网口","USB","蓝牙","WiFi","串口"].map(function(x){
      return '<option'+(dp.interface===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>端口（网口一般 9100）</span><input id="pd-port" aria-label="驱动端口" type="number" value="'
    +(dp.port||9100)+'"></label>'
    +'<p class="muted">驱动状态：'+esc(dp.driver)
    +(db&&db.driver?"，点下面去官网下载安装，装好回来测试打印。"
      :dp.brand?"，去工具「驱动」或品牌官网下载安装，装好回来测试打印。"
      :"，先填型号识别品牌，再下对应驱动。")+"</p>"
    +'<div class="foot">'
    +(db&&db.driver?toolLink(db.driver,"官网下载驱动",true):"")
    +'<button class="btn" data-act="printer-test" data-id="'+dp.id+'">测试打印</button>'
    +'<button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="printer-driver-save" data-id="'+dp.id+'">保存识别</button></div>');
   break}
 case "printer-driver-save":{var sp=S.printers.filter(function(x){return x.id===id})[0];
   if(!sp)break;
   sp.model=$("#pd-model").value.trim();
   sp.brand=$("#pd-brand").value;
   if(!sp.brand){var hit2=recognizeBrand(sp.name+" "+sp.model);
    sp.brand=hit2?hit2.brand:""}
   sp.interface=$("#pd-interface").value;
   sp.port=parseInt($("#pd-port").value,10)||9100;
   sp.driver="";
   ensurePrinterMeta(sp);
   log("打印机驱动识别",sp.name+" · "+printerMetaText(sp));
   closeModal();save();render();
   toast("已保存识别："+printerMetaText(sp));break}
 case "printer-fix":{var fixed=autoAssignPrinters(true);
   log("打印机冲突修复",fixed.join("；"));render();
   toast(fixed.length?"冲突已修复："+fixed.join("；"):"没有冲突");break}
 case "printer-assign":{var pa=S.printers.filter(function(x){return x.id===id})[0];
   if(pa){pa.ip="";autoAssignPrinters(true);render();toast(pa.name+" 已分配 "+pa.code+" · "+pa.ip)}break}
 case "printer-edit":{var ep=S.printers.filter(function(x){return x.id===id})[0];
   if(!ep)break;ensurePrinterMeta(ep);
   showModal("<h2>打印机编辑 · "+esc(ep.name)+"</h2>"
    +'<p class="muted">'+esc(ep.code||"未编号")+" · "+esc(printerMetaText(ep))+"</p>"
    +'<div class="cols"><label class="f"><span>打印机名</span><input id="pe-name" aria-label="打印机名" value="'+esc(ep.name)+'"></label>'
    +'<label class="f"><span>类型</span><select id="pe-kind" aria-label="打印机类型">'
    +["收银","前台","后厨","厨房","凉菜","吧台","标签"].map(function(k){
      return '<option'+(ep.kind===k?" selected":"")+">"+k+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>IP（留空自动分配号段）</span><input id="pe-ip" aria-label="打印机IP" value="'+esc(ep.ip||"")+'" placeholder="192.168.1.200"></label>'
    +'<label class="f"><span>端口</span><input id="pe-port" aria-label="打印机端口" type="number" value="'+(ep.port||9100)+'"></label>'
    +'<label class="f"><span>接口</span><select id="pe-interface" aria-label="打印机接口">'
    +["网口","USB","蓝牙","WiFi","串口"].map(function(x){
      return '<option'+(ep.interface===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>状态</span><select id="pe-fault" aria-label="打印机状态编辑">'
    +["正常","缺纸","卡纸","离线","网络不通"].map(function(f){
      return '<option'+((ep.fault||"正常")===f?" selected":"")+">"+f+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>品牌</span><select id="pe-brand" aria-label="打印机品牌"><option value="">待识别品牌</option>'
    +PRINTER_BRANDS.map(function(b){
      return '<option'+(ep.brand===b.brand?" selected":"")+">"+esc(b.brand)+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>型号</span><input id="pe-model" aria-label="打印机型号" value="'+esc(ep.model||"")+'" placeholder="如 XP-80C"></label>'
    +'<label class="f"><span>序列号</span><input id="pe-serial" aria-label="打印机序列号" value="'+esc(ep.serial||"")+'"></label>'
    +'<label class="f"><span>子网掩码</span><input id="pe-mask" aria-label="子网掩码" value="'+esc(ep.mask||"255.255.255.0")+'"></label>'
    +'<label class="f"><span>网关</span><input id="pe-gateway" aria-label="网关" value="'+esc(ep.gateway||"")+'" placeholder="192.168.1.1"></label>'
    +'<label class="f"><span>DNS</span><input id="pe-dns" aria-label="DNS" value="'+esc(ep.dns||"")+'"></label>'
    +'<label class="f"><span>MAC 地址</span><input id="pe-mac" aria-label="MAC地址" value="'+esc(ep.mac||"")+'"></label>'
    +'<label class="f"><span>摆放位置</span><input id="pe-place" aria-label="摆放位置" value="'+esc(ep.place||"")+'" placeholder="收银台/后厨/吧台"></label>'
    +'<label class="f"><span>驱动名称</span><input id="pe-driver-name" aria-label="驱动名称" value="'+esc(ep.driverName||"")+'"></label>'
    +'<label class="f"><span>驱动版本</span><input id="pe-driver-ver" aria-label="驱动版本" value="'+esc(ep.driverVer||"")+'"></label>'
    +'<label class="f"><span>备注</span><input id="pe-note" aria-label="打印机备注" value="'+esc(ep.note||"")+'"></label></div>'
    +printerEditChannelHtml(ep)
    +'<label class="switch"><input type="checkbox" id="pe-on"'+(ep.on?" checked":"")+'> 已连接（启用这台打印机）</label>'
    +'<div class="foot"><button class="btn" data-act="printer-edit-reset" data-id="'+ep.id+'">恢复默认</button>'
    +'<button class="btn" data-act="printer-driver" data-id="'+ep.id+'">驱动</button>'
    +'<button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="printer-edit-save" data-id="'+ep.id+'">保存打印机编辑</button></div>',true);
   break}
 case "printer-edit-save":{var vp=S.printers.filter(function(x){return x.id===id})[0];
   if(!vp)break;
   var vName=$("#pe-name").value.trim();if(!vName){toast("填打印机名");break}
   var vIp=$("#pe-ip").value.trim();
   if(vIp&&!ipParts(vIp)){toast("IP 格式不对，如 192.168.1.200");break}
   if(vIp&&S.printers.some(function(x){return x.id!==id&&x.ip===vIp})){
    toast("IP 已被其他打印机占用");break}
   var vPort=parseInt($("#pe-port").value,10)||9100;
   if(vPort<1||vPort>65535){toast("端口不对，网口打印机一般 9100");break}
   vp.name=vName;vp.kind=$("#pe-kind").value;vp.ip=vIp;vp.port=vPort;
   vp.interface=$("#pe-interface").value;vp.fault=$("#pe-fault").value;
   vp.model=$("#pe-model").value.trim();vp.brand=$("#pe-brand").value;
   if(!vp.brand){var hit3=recognizeBrand(vp.name+" "+vp.model);
    vp.brand=hit3?hit3.brand:""}
   vp.driver="";vp.on=$("#pe-on").checked;
   vp.channel=$("#pe-channel").value;vp.paper=$("#pe-paper").value;
   vp.baud=parseInt($("#pe-baud").value,10)||9600;
   vp.cut=$("#pe-cut").checked;vp.drawer=$("#pe-drawer").checked;
   vp.serial=$("#pe-serial").value.trim();vp.mask=$("#pe-mask").value.trim();
   vp.gateway=$("#pe-gateway").value.trim();vp.dns=$("#pe-dns").value.trim();
   vp.mac=$("#pe-mac").value.trim();vp.place=$("#pe-place").value.trim();
   vp.driverName=$("#pe-driver-name").value.trim();
   vp.driverVer=$("#pe-driver-ver").value.trim();
   vp.note=$("#pe-note").value.trim();
   vp.paperType=$("#pe-paper-type").value;vp.com=$("#pe-com").value;
   vp.dataBits=parseInt($("#pe-data-bits").value,10)||8;
   vp.stopBits=parseInt($("#pe-stop-bits").value,10)||1;
   vp.parity=$("#pe-parity").value;vp.flow=$("#pe-flow").value;
   vp.density=Math.min(8,Math.max(1,parseInt($("#pe-density").value,10)||4));
   vp.speed=parseInt($("#pe-speed").value,10)||"";
   vp.cutMode=$("#pe-cut-mode").value;
   vp.beepTimes=$("#pe-beep").value===""?"":parseInt($("#pe-beep").value,10)||0;
   vp.drawerPin=parseInt($("#pe-drawer-pin").value,10)||0;
   vp.cloudId=$("#pe-cloud-id").value.trim();
   vp.wifiSsid=$("#pe-wifi-ssid").value.trim();
   vp.btMac=$("#pe-bt-mac").value.trim();
   vp.cats=$$(".pe-cat").filter(function(x){return x.checked})
    .map(function(x){return x.value});
   vp.isDefault=$("#pe-default").checked;vp.isBackup=$("#pe-backup").checked;
   vp.autoReconnect=$("#pe-auto-reconnect").checked;
   if(vp.isDefault)S.printers.forEach(function(x){
    if(x.id!==vp.id&&printerCat(x.kind).cat===printerCat(vp.kind).cat)x.isDefault=false});
   if(vp.isBackup)S.printers.forEach(function(x){
    if(x.id!==vp.id&&printerCat(x.kind).cat===printerCat(vp.kind).cat)x.isBackup=false});
   ensurePrinterMeta(vp);autoAssignPrinters(true);
   log("打印机编辑",vp.name+" · "+printerMetaText(vp));
   closeModal();save();render();
   toast("打印机已保存："+vp.code+" "+vp.name+" · "+printerMetaText(vp));break}
 case "printer-edit-reset":{var rp2=S.printers.filter(function(x){return x.id===id})[0];
   if(!rp2)break;
   rp2.ip="";rp2.port=9100;rp2.interface="网口";rp2.fault="正常";rp2.on=true;
   rp2.brand="";rp2.model="";rp2.driver="";
   ensurePrinterMeta(rp2);autoAssignPrinters(true);
   log("打印机恢复默认",rp2.name+" · "+printerMetaText(rp2));
   closeModal();save();render();
   toast(rp2.name+" 已恢复本机默认记录（未下发打印机、未验证连接）");break}
 case "printer-toggle":{var pr=S.printers.filter(function(p){return p.id===id})[0];pr.on=!pr.on;render();break}
 case "printer-del":S.printers=S.printers.filter(function(p){return p.id!==id});render();break;
 case "printer-test":{var pr2=S.printers.filter(function(p){return p.id===id})[0];
   if(pr2){closeModal();enqueueTestPrint(pr2);if(view==="printers")render()}
   break}
 case "printer-area":{var pb=S.printers.filter(function(x){return x.id===id})[0];
   if(pb){pb.areas=pb.areas||[];var ba=el.getAttribute("data-a"),bi=pb.areas.indexOf(ba);
    if(bi>=0){pb.areas.splice(bi,1);log("打印机解绑区域",pb.name+" / "+ba);
     render();toast(pb.name+" 已取消绑定 "+ba+(pb.areas.length?"":"（全部区域）"))}
    else{pb.areas.push(ba);log("打印机绑定区域",pb.name+" / "+ba);
     render();toast(pb.name+" 已绑定 "+ba)}}break}
 case "printer-area-all":{var pa2=S.printers.filter(function(x){return x.id===id})[0];
   if(pa2){pa2.areas=[];log("打印机绑定区域",pa2.name+" / 全部区域");
    render();toast(pa2.name+" 已设为全部区域")}break}
 case "printer-bind-usb":case "printer-bind-bt":case "printer-bind-serial":{
   var bp=S.printers.filter(function(x){return x.id===id})[0];
   if(!bp)break;
   var bindFn=act==="printer-bind-usb"?bindPrinterUsb
    :act==="printer-bind-bt"?bindPrinterBt:bindPrinterSerial;
   bindFn(bp).then(function(){
    save();closeModal();render();
    toast(bp.name+" 已绑定（"+printerChannelLabel(bp)+"），正在打测试页");
    enqueueTestPrint(bp)})
   .catch(function(e){
    if(e&&e.name==="NotFoundError")toast("没选设备，绑定取消");
    else toast("绑定失败："+((e&&e.message)||e))});
   break}
 }
}
