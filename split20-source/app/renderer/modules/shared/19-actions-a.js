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
/* 巨型事件分发拆分：工具模块动作（原 switch 内 tool-* 分支原样搬出） */
function handleToolAct(act,el,id){
 switch(act){
 case "tool-open":{toolSel=el.getAttribute("data-v")||"calc";barPrintMode=false;notePrintMode=false;
   if(view!=="tools")view="tools";
   render();viewTop();
   if(toolSel==="weather"&&!wxData&&!wxBusy)wxQuery(S.settings.weatherCity);
   if(toolSel==="sysinfo")ensureDiskInfo();
   break}
 case "tool-back":toolSel="";barPrintMode=false;notePrintMode=false;render();viewTop();break;
 case "tool-shot":toolShot(false);break;
 case "tool-shot-region":toolShot(true);break;
 case "tool-shot-del":shotDelete(el.getAttribute("data-v")||"");break;
 case "tool-shot-folder":{if(window.dscjTools&&dscjTools.shotOpenFolder)
   dscjTools.shotOpenFolder().then(function(r){toast(r&&r.ok?"已打开截图文件夹":"打开文件夹没成功")})
   .catch(function(){toast("打开文件夹没成功")});break}
 case "tool-shot-copy":{
   if(!shotUrl){toast("先截一张图");break}
   if(navigator.clipboard&&window.ClipboardItem){
    fetch(shotUrl).then(function(r){return r.blob()}).then(function(b){
     return navigator.clipboard.write([new ClipboardItem({"image/png":b})])})
    .then(function(){toast("截图已复制，去微信粘贴发送")},
     function(){toast("复制失败")});
   }else toast("复制失败");break}
 case "tool-remote-copy":{
   var rcode=($("#tool-remote-code").value||"").trim();
   remotePass=($("#tool-remote-pass").value||"").trim();
   if(!rcode){toast("先填向日葵显示的本机识别码");$("#tool-remote-code").focus();break}
   S.settings.sunloginCode=rcode;flushSave();
   var rtxt="向日葵远程协助\n本机识别码："+rcode
    +(remotePass?"\n验证码："+remotePass:"")+"\n店名："+(S.store.name||"");
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(rtxt).then(function(){
     render();toast("识别码已保存并复制")},
     function(){render();toast("识别码已保存")});
   else{render();toast("识别码已保存，把识别码发给客服")}
   break}
 case "tool-ip-pick":ipSelId=id;render();
   var td2=$("#toolDetail");if(td2)td2.scrollIntoView({behavior:"smooth",block:"start"});break;
 case "tool-ip-save":{
   var ipr=ipPrinter();if(!ipr){toast("先选一台打印机");break}
   var newIp=($("#tool-ip-new").value||"").trim();
   var newGw=($("#tool-ip-gw").value||"").trim();
   var newMask=($("#tool-ip-mask").value||"").trim()||"255.255.255.0";
   var newPort=parseInt($("#tool-ip-port").value,10)||9100;
   var np=ipParts(newIp),gp=ipParts(newGw),mp=ipParts(newMask);
   if(!np||np.some(function(x){return x>255})||np[3]<1||np[3]>254){
    toast("新 IP 格式不对，如 192.168.1.105，末尾不能是 0 或 255");
    $("#tool-ip-new").focus();break}
   if(!gp||gp.some(function(x){return x>255})){
    toast("网关格式不对，如 192.168.1.1");$("#tool-ip-gw").focus();break}
   if(!mp||mp.some(function(x){return x>255})){
    toast("子网掩码格式不对，如 255.255.255.0");$("#tool-ip-mask").focus();break}
   if(newPort<1||newPort>65535){toast("端口不对，网口打印机一般 9100");break}
   var clash=S.printers.filter(function(x){return x.id!==ipr.id&&x.ip===newIp})[0];
   if(clash){toast("这个 IP 已被「"+clash.name+"」占用，换一个");break}
   var oldIp=ipr.ip;
   ipr.ip=newIp;ipr.gateway=newGw;ipr.mask=newMask;ipr.port=newPort;
   log("打印机IP修改",ipr.name+" "+oldIp+" → "+newIp+" 网关 "+newGw);
   flushSave();render();
   toast(ipr.name+" 本机记录 IP 已改为 "+newIp+"（未下发打印机，未验证连接）"
    +(np.slice(0,3).join(".")!==gp.slice(0,3).join(".")
      ?"（注意：IP 和网关不在同一网段，确认路由器网段）":""));
   break}
 case "tool-open-url":{
   var ou=($("#tool-url").value||"").trim();
   if(!ou){toast("先输网址");$("#tool-url").focus();break}
   if(!/^https?:\/\//i.test(ou))ou="https://"+ou;
   window.open(ou,"_blank","noopener");break}
 case "tool-net-run":netRun(netTargets());break;
 case "tool-net-custom":{
   var nh=($("#tool-net-host").value||"").trim();
   if(!nh){toast("先填要测的网址");$("#tool-net-host").focus();break}
   if(!/^https?:\/\//i.test(nh))nh="https://"+nh;
   netRun(netTargets().concat([[nh.replace(/^https?:\/\//i,"").split("/")[0],nh]]));break}
 case "tool-net-copy":{
   var gw2="192.168.1.1";
   if(S.printers.length){var pp2=ipParts(S.printers[0].ip);
    if(pp2)gw2=pp2[0]+"."+pp2[1]+"."+pp2[2]+".1"}
   toolCopy("ping "+gw2+"\n"
    +S.printers.map(function(p){return "ping "+p.ip}).join("\n")
    +(S.printers.length?"\n":"")+"ping www.baidu.com\nipconfig",
    "ping 命令已复制，去 cmd 里逐行粘贴");break}
 case "tool-qr-preset":qrGen.type="text";qrGen.text=el.getAttribute("data-v")||"";
  qrGen.done="";render();toast("已填入链接，点生成二维码");break;
 case "tool-qr-make":{
   var qt2=$("#qr-text");if(qt2)qrGen.text=qt2.value;
   qrGen.size=parseInt(($("#qr-size")||{}).value,10)||320;
   qrGen.label=(($("#qr-label")||{}).value||"").trim();
   var qc=qrGenContent();
   if(!qc){toast(qrGen.type==="wifi"?"先填 WiFi 名称"
     :qrGen.type==="tel"?"先填电话号码":"先填网址或文字");break}
   if(qc.length>800){toast("内容太长，二维码装不下，缩短一点");break}
   qrGen.done=qc;render();toast("二维码已生成，扫一下试试");break}
 case "tool-qr-copy":toolCopy(qrGen.done,"二维码内容已复制");break;
 case "tool-qr-download":{
   var qbox=$("#qrGenBox"),qimg=qbox?qbox.querySelector("img"):null,
    qcv=qbox?qbox.querySelector("canvas"):null;
   var qsrc=(qimg&&qimg.src&&qimg.src.indexOf("data:")===0)?qimg.src
    :(qcv?qcv.toDataURL("image/png"):"");
   if(!qsrc){toast("先生成二维码再下载");break}
   var qim=new Image();
   qim.onload=function(){
    var pad=28,lh=qrGen.label?54:0;
    var cv2=document.createElement("canvas");
    cv2.width=qim.width+pad*2;cv2.height=qim.height+pad*2+lh;
    var cx2=cv2.getContext("2d");
    cx2.fillStyle="#ffffff";cx2.fillRect(0,0,cv2.width,cv2.height);
    cx2.drawImage(qim,pad,pad);
    if(qrGen.label){cx2.fillStyle="#191b20";cx2.font="bold 30px sans-serif";
     cx2.textAlign="center";cx2.fillText(qrGen.label,cv2.width/2,qim.height+pad+40)}
    toolDownloadUrl(cv2.toDataURL("image/png"),
     "二维码-"+(qrGen.label||"点食成金")+".png");
    toast("二维码图片已下载")};
   qim.onerror=function(){toast("下载没成功，截图保存也可以")};
   qim.src=qsrc;break}
 case "tool-bar-make":{
   barReadInputs();
   var br=barcodeResult();
   if(!br){toast("先填条码内容");break}
   barGen.done=br.bits?br.code:"";render();
   toast(br.bits?"条码已生成，点「打印条码」就能打":br.err);break}
 case "tool-bar-print":{
   barReadInputs();
   var brp=barcodeResult();
   if(!brp){toast("先填条码内容");break}
   if(!brp.bits){barGen.done="";render();toast(brp.err);break}
   barGen.done=brp.code;barPrintMode=true;render();viewTop();break}
 case "tool-bar-print-back":barPrintMode=false;render();break;
 case "tool-bar-print-send":{
   barReadInputs();
   var brs=barcodeResult();
   if(!brs||!brs.bits){toast(brs&&brs.err?brs.err:"先生成条码再打印");break}
   barGen.done=brs.code;render();
   enqueuePrint("条码标签 "+brs.code+" ×"+barGen.copies,
    (barGen.label?barGen.label+"\n":"")+brs.code+"\n"
    +(barGen.type==="ean13"?"EAN-13":"Code39")+" · "+barGen.size+"mm 标签 ×"
    +barGen.copies+" 张","标签");
   break}
 case "tool-bar-download":{
   var br2=barcodeResult();
   if(!br2||!br2.bits){toast("先生成条码再下载");break}
   var unit=4,quiet=48,bh=150;
   var cv3=document.createElement("canvas");
   cv3.width=br2.bits.length*unit+quiet*2;
   cv3.height=bh+(barGen.label?96:64);
   var cx3=cv3.getContext("2d");
   cx3.fillStyle="#ffffff";cx3.fillRect(0,0,cv3.width,cv3.height);
   cx3.fillStyle="#111111";
   for(var bi=0;bi<br2.bits.length;bi++)
    if(br2.bits[bi]==="1")cx3.fillRect(quiet+bi*unit,16,unit,bh);
   cx3.textAlign="center";cx3.font="30px Consolas,monospace";
   cx3.fillText(br2.code,cv3.width/2,bh+52);
   if(barGen.label){cx3.font="24px sans-serif";cx3.fillStyle="#555555";
    cx3.fillText(barGen.label,cv3.width/2,bh+86)}
   toolDownloadUrl(cv3.toDataURL("image/png"),"条码-"+br2.code+".png");
   toast("条码图片已下载");break}
 case "tool-note-new":{
   var nn={id:uid("nt"),title:"新记事",body:"",updated:""};
   S.toolNotes.unshift(nn);noteSelId=nn.id;flushSave();render();
   var nt=$("#note-title");if(nt){nt.focus();nt.select()}break}
 case "tool-note-open":noteSelId=id;render();break;
 case "tool-note-save":{
   var nc=noteCur();if(!nc)break;
   nc.title=(($("#note-title")||{}).value||"").trim()||"无标题";
   nc.body=($("#note-body")||{}).value||"";
   nc.updated=new Date().toLocaleString("zh-CN",{hour12:false});
   flushSave();render();toast("记事已保存");break}
 case "tool-note-print":{
   var np=noteCur();if(!np){toast("先新建一条记事");break}
   np.title=(($("#note-title")||{}).value||np.title||"").trim()||"无标题";
   np.body=($("#note-body")||{}).value!=null?$("#note-body").value:(np.body||"");
   flushSave();notePrintMode=true;render();viewTop();break}
 case "tool-note-print-back":notePrintMode=false;render();break;
 case "tool-note-print-send":{
   var ns=noteCur();if(!ns)break;
   enqueuePrint("记事 "+(ns.title||"无标题"),
    (ns.title||"无标题")+"\n"+(S.store.name||"")
    +(ns.updated?" · "+ns.updated:"")+"\n------------------------------\n"
    +(ns.body||""),"前台");
   break}
 case "tool-note-copy":{
   var nc2=noteCur();if(!nc2)break;
   toolCopy((($("#note-title")||{}).value||nc2.title)+"\n"
    +(($("#note-body")||{}).value||nc2.body),"记事全文已复制");break}
 case "tool-note-export":{
   var nc3=noteCur();if(!nc3)break;
   download((nc3.title||"记事")+".txt",
    nc3.title+"\n"+nc3.body+"\n","text/plain;charset=utf-8");
   toast("记事已导出 txt");break}
 case "tool-note-del":{
   var nc4=noteCur();if(!nc4)break;
   showModal("<h2>删除记事 · "+esc(nc4.title)+"</h2><p class='muted'></p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="tool-note-del-do" data-id="'+nc4.id+'">删除</button></div>');break}
 case "tool-note-del-do":
   S.toolNotes=S.toolNotes.filter(function(n){return n.id!==id});
   noteSelId=S.toolNotes.length?S.toolNotes[0].id:"";
   closeModal();flushSave();render();toast("记事已删除");break;
 case "tool-link-add":{
   var ln=(($("#link-name")||{}).value||"").trim(),
    lu=(($("#link-url")||{}).value||"").trim(),
    lnote=(($("#link-note")||{}).value||"").trim();
   if(!ln){toast("填网址名称");$("#link-name").focus();break}
   if(!lu){toast("填网址");$("#link-url").focus();break}
   if(!/^https?:\/\//i.test(lu))lu="https://"+lu;
   S.toolLinks.push({id:uid("lk"),name:ln,url:lu,note:lnote});
   flushSave();render();toast("常用网址已添加："+ln);break}
 case "tool-link-copy":{
   var lk=S.toolLinks.filter(function(x){return x.id===id})[0];
   if(lk)toolCopy(lk.url,"网址已复制："+lk.url);break}
 case "tool-link-del":{
   var lk2=S.toolLinks.filter(function(x){return x.id===id})[0];
   S.toolLinks=S.toolLinks.filter(function(x){return x.id!==id});
   flushSave();render();toast("已删除"+(lk2?"："+lk2.name:""));break}
 case "tool-disk-refresh":
   diskInfo=null;diskErr=false;ensureDiskInfo(true);render();
   toast("正在重新读取存储剩余容量");break;
 case "tool-sys-copy":
   toolCopy("【系统信息】"+(S.store.name||"")+"\n"
    +sysInfoRows().map(function(r){return r[0]+"："+r[1]}).join("\n"),
    "系统信息已复制，粘贴发给客服");break;
 case "tool-cache-clear":{
   calcHist=[];shotUrl="";
   try{var _msKeep=sessionStorage.getItem("dscj_merchant_session");sessionStorage.clear();if(_msKeep)sessionStorage.setItem("dscj_merchant_session",_msKeep)}catch(e){}
   var doneCache=function(msg){
    cacheInfo=msg;log("清理缓存",msg);flushSave();
    if(view==="tools"&&toolSel==="cache")render();
    toast("缓存已清理，营业数据没动")};
   if(window.caches&&caches.keys){
    caches.keys().then(function(keys){
     return Promise.all(keys.map(function(k){return caches.delete(k)}))
      .then(function(){doneCache(keys.length
        ?"已清 "+keys.length+" 个浏览器缓存"
        :"浏览器缓存本来就是空的，已清临时记录")})})
    .catch(function(){doneCache("已清临时记录（计算器/截图预览）")});
   }else doneCache("已清临时记录（计算器/截图预览）");
   break}
 case "tool-log-kind":logKind=el.getAttribute("data-v")||"all";render();break;
 case "tool-log-txt":case "tool-log-csv":case "tool-log-copy":{
   var lrows=logRows();
   if(!lrows.length){toast("这个分类下没有日志可导出");break}
   var kindName={all:"全部日志",sys:"系统日志",ops:"账号操作记录",print:"打印故障"}[logKind];
   if(act==="tool-log-csv"){
    var csv="时间,分类,人员/设备,操作,详情\n"+lrows.map(function(r){
     return [r.t,r.kind,r.who,r.act,r.detail].map(function(v){
      return csvCell(v)}).join(",")}).join("\n");
    impDownloadXlsxFromCsv(csv,(S.store.name||"点食成金")+"-"+kindName+"-"+today()+".xlsx");
    toast("日志已导出 Excel，共 "+lrows.length+" 条")}
   else{
    var txt=(S.store.name||"")+" "+kindName+"（导出于 "
     +new Date().toLocaleString("zh-CN",{hour12:false})+"，共 "+lrows.length+" 条）\n"
     +lrows.map(function(r){
        return r.t+" ["+r.kind+"] "+(r.who?r.who+" ":"")+r.act
         +(r.detail?" · "+r.detail:"")}).join("\n");
    if(act==="tool-log-copy")toolCopy(txt,"日志已复制，共 "+lrows.length+" 条");
    else{download((S.store.name||"点食成金")+"-"+kindName+"-"+today()+".txt",
      txt,"text/plain;charset=utf-8");
     toast("日志已导出 txt，共 "+lrows.length+" 条")}}
   break}
 case "tool-wx-query":wxQuery(($("#wx-city")||{}).value);break;
 }
}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-act]");if(!el)return;
 var act=el.getAttribute("data-act");
 if(/^(reserve|res)-/.test(act)
  &&["reserve-trial","reserve-pay","reserve-unlock","res-group","res-jump","res-alldates","res-rep-query","res-rep-range","res-rep-reset"].indexOf(act)<0
  &&typeof reserveAccess==="function"&&!reserveAccess()){
  e.stopPropagation();e.preventDefault();
  toast("预订是收费模块，先试用或解锁");return}
 if(_rolePreview&&/^(pay-|backup-|brand-|cloud-backup|db-backup|db-restore|save-conflict-force|app-quit-force|gap-save-pay)/.test(act)){
  e.stopPropagation();e.preventDefault();
  toast("职务预览中不能改支付/备份/品牌设置，退出预览后操作");return}
 var key=permActKey(act);
 if(!key)return;
 if(!permCan(key)){
  e.stopPropagation();e.preventDefault();
  toast("当前职务「"+currentRoleName()+"」没有这个权限，请店长在人员角色里勾选");
  try{secEvent("权限拦截",currentRoleName()+" 尝试 "+act)}catch(x){}}},true);
function salesManagers(){
 var names={};
 try{cxEnsure().people.forEach(function(p){
  var r=personRole(p);
  if(r&&r.name==="销售经理")names[p.name]=1;
  if(p.title==="销售经理")names[p.name]=1})}catch(e){}
 salesStaffList().forEach(function(n){names[n]=1});
 return Object.keys(names)}
function canManagePeople(){return !!currentGroup()||permCan("op_people")}
function staffRolesHtml(){
 var canP=canManagePeople();
 var roles=staffRolesEnsure();
 var h='<div class="card" id="staffRoles"><div class="row"><h3 style="margin:0">角色设置（职务默认权限，可再改）</h3><span class="grow"></span>'+bulkBtn("role")+'</div>'
  +'<p class="muted">'
  +"勾选即保存；"
  +"当前登录职务：<b>"+esc(currentRoleName())+"</b></p>"
  +'<div class="row"><input id="role-new-name" placeholder="自定义角色名，如 迎宾" '
  +'aria-label="自定义角色名"><button class="btn pri" data-act="role-add"'+(canP?"":" disabled")+'>＋ 新建自定义角色</button></div>';
 roles.forEach(function(r){
  h+='<div style="padding:16px 0;border-bottom:1px solid var(--line)">'
   +'<div class="row"><b style="font-size:17px">'+esc(r.name)+"</b>"
   +(r.builtin?'<span class="badge">职务默认</span>':'<span class="badge b-free">自定义</span>')
   +'<span class="muted">绑此角色 '
   +cxEnsure().people.filter(function(p){
      var pr=personRole(p);return pr&&pr.id===r.id}).length+" 人</span>"
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="role-use" data-id="'+r.id+'"'+(canP?"":" disabled")+'>以此职务登录预览</button>'
   +(r.builtin?"":'<button class="mini red" data-act="role-del" data-id="'+r.id+'"'+(canP?"":" disabled")+'>删除角色</button>')
   +"</div>"
   +'<p class="muted" style="margin:10px 0 4px"><b>模块可见</b></p><div class="row" style="flex-wrap:wrap">'
   +PERM_MODULES.map(function(m){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-role-perm="'
      +r.id+'" data-k="mod_'+m[0]+'"'+(r.perms["mod_"+m[0]]?" checked":"")+(canP?"":" disabled")+"> "+m[1]+"</label>"}).join("")
   +'</div><p class="muted" style="margin:10px 0 4px"><b>操作权限</b></p><div class="row" style="flex-wrap:wrap">'
   +PERM_OPS.map(function(o){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-role-perm="'
      +r.id+'" data-k="op_'+o[0]+'"'+(r.perms["op_"+o[0]]?" checked":"")+(canP?"":" disabled")+"> "+o[1]+"</label>"}).join("")
   +'</div><p class="muted" style="margin:10px 0 4px"><b>折扣 · 抹零 · 赠菜 · 退菜 · 免单权限大小</b>（空=不限）</p>'
   +'<div class="row" style="flex-wrap:wrap">'
   +'<label class="muted">最低折扣% <input type="number" min="1" max="100" step="1" style="width:90px" data-role-limit="'+r.id+'" data-k="discMin" value="'+(((r.limits||{}).discMin)!=null?(r.limits||{}).discMin:"")+'" placeholder="80=8折" aria-label="'+esc(r.name)+' 最低折扣"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">折扣金额上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="discAmt" value="'+(((r.limits||{}).discAmt)!=null?(r.limits||{}).discAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 折扣金额上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">抹零上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="roundAmt" value="'+(((r.limits||{}).roundAmt)!=null?(r.limits||{}).roundAmt:"")+'" placeholder="0=不许抹零" aria-label="'+esc(r.name)+' 抹零上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">赠菜上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="giftAmt" value="'+(((r.limits||{}).giftAmt)!=null?(r.limits||{}).giftAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 赠菜上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">退菜上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="retAmt" value="'+(((r.limits||{}).retAmt)!=null?(r.limits||{}).retAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 退菜上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">免单上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="freeAmt" value="'+(((r.limits||{}).freeAmt)!=null?(r.limits||{}).freeAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 免单上限"'+(canP?"":" disabled")+'></label>'
   +"</div></div>"});
 return h+"</div>"}
/* 人员工号:自动生成001/002…,可手动改,不能重复;旧人员自动补号 */
function empNoFmt(n){return n<1000?("00"+n).slice(-3):String(n)}
function empNoEnsure(people){
 if(!Array.isArray(people))return people;
 var used={},max=0;
 people.forEach(function(p){
  var v=String(p.empNo||"").trim();
  if(v&&!used[v]){used[v]=1;p.empNo=v;
   var n=parseInt(v.replace(/\D/g,""),10);if(n>max)max=n}
  else p.empNo=""});
 people.forEach(function(p){
  if(!p.empNo){do{max++}while(used[empNoFmt(max)]);
   p.empNo=empNoFmt(max);used[p.empNo]=1}});
 return people}
function nextEmpNo(people){
 empNoEnsure(people);
 var used={},max=0;
 (people||[]).forEach(function(p){used[p.empNo]=1;
  var n=parseInt(String(p.empNo).replace(/\D/g,""),10);if(n>max)max=n});
 do{max++}while(used[empNoFmt(max)]);
 return empNoFmt(max)}
function empNoByName(name){
 try{var p=cxEnsure().people.filter(function(x){return x.name===name})[0];
  return p&&p.empNo?p.empNo:""}catch(_e){return""}}
var grpPeopleQ="";
function grpPeopleHtml(c,st){
 var comm=cxEnsure();
 var _curRec=(S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0];
 var _curName=_curRec?(_curRec.storeName||"本店"):(S.store.name||"本店");
 var own=c.own.length?c.own:[{storeName:_curName}];
 var hq=c.g?c.g.name+"总部":_curName;
 empNoEnsure(comm.people);
 var canPpl=c.logged||canManagePeople();
 var people=comm.people.filter(function(p){return c.logged
  ?(p.store===hq||!p.store||own.some(function(x){return x.storeName===p.store}))
  :(p.store===_curName||!p.store||p.id==="me")});
 var _pq=grpPeopleQ.trim();
 if(_pq)people=people.filter(function(p){
  return p.name.indexOf(_pq)>=0||String(p.empNo||"").indexOf(_pq)>=0
   ||String(p.phone||"").indexOf(_pq)>=0});
 var storeOpts=c.logged?[hq].concat(own.map(function(x){return x.storeName})
   .filter(function(x){return x!==hq})):[_curName];
 var titles=["运营总监","店长","收银","服务员","后厨","库管","财务","销售经理","前厅主管","后厨主管","厨师","采购经理","财务主管"];
 var depts=["集团总部","门店管理","前厅","后厨","财务部","供应链部"];
 function opts(list,cur){
  var all=list.indexOf(cur)>=0?list:[cur].concat(list);
  return all.map(function(o){return '<option value="'+esc(o)+'"'
   +(o===cur?" selected":"")+">"+esc(o)+"</option>"}).join("")}
 var adminN=people.filter(function(p){return p.admin}).length;
 var h='<div class="kpi">'
  +'<div class="card"><div class="l">集团人员</div><div class="v">'+people.length
  +' 人</div><div class="s">'+(c.g?"总部 + ":"本店 ")+own.length+' 家门店</div></div>'
  +'<div class="card"><div class="l">管理员</div><div class="v">'+adminN+' 人</div></div>'
  +'<div class="card"><div class="l">在线</div><div class="v">'
  +people.filter(function(p){return p.online}).length+' 人</div></div></div>';
 h+='<div class="card"><h3>添加人员</h3><div class="row">'
  +'<input id="grp-p-name" placeholder="姓名" aria-label="人员姓名" style="width:150px">'
  +'<input id="grp-p-empno" placeholder="工号" aria-label="人员工号" value="'
  +nextEmpNo(comm.people)+'" style="width:90px">'
  +'<select id="grp-p-store" aria-label="所属门店">'+opts(storeOpts,c.logged?hq:_curName)+"</select>"
  +'<select id="grp-p-dept" aria-label="部门">'+opts(depts,"前厅")+"</select>"
  +'<select id="grp-p-title" aria-label="职位">'+opts(titles,"服务员")+"</select>"
  +'<select id="grp-p-role" aria-label="绑定角色">'
  +staffRolesEnsure().map(function(r){
    return '<option value="'+r.id+'"'+(r.name==="服务员"?" selected":"")+'>角色：'+esc(r.name)+"</option>"}).join("")+"</select>"
  +'<input id="grp-p-phone" type="tel" placeholder="手机号（登录号码）" aria-label="人员手机号" style="width:170px">'
  +'<input id="grp-p-contact" placeholder="联系方式（微信/备用电话）" aria-label="人员联系方式" style="width:190px">'
  +'<input id="grp-p-pass" type="password" placeholder="登录密码（至少6位）" aria-label="人员登录密码" style="width:170px" autocomplete="new-password">'
  +'<input id="grp-p-discmin" type="number" min="1" max="100" placeholder="最低折扣% 80=8折" aria-label="最低折扣" style="width:150px">'
  +'<input id="grp-p-discamt" type="number" min="0" step="0.01" placeholder="折扣上限/单" aria-label="折扣金额上限" style="width:140px">'
  +'<input id="grp-p-roundamt" type="number" min="0" step="0.01" placeholder="抹零上限/单" aria-label="抹零上限" style="width:140px">'
  +'<input id="grp-p-waitertables" placeholder="负责桌台 空=不限，如 A1、A2" aria-label="负责桌台" style="width:210px">'
  +'<button class="btn pri big" data-act="grp-person-add"'+(canPpl?"":" disabled")
  +'>＋ 添加人员</button></div>'
  +(canPpl?"":'<p class="muted">当前职务没有人员管理权限，请老板在角色权限里勾选</p>')+"</div>";
 h+='<div class="card"><div class="row"><h3 style="margin:0">人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）</h3><span class="grow"></span>'
  +'<input id="grp-people-q" placeholder="搜姓名 / 工号 / 手机号" aria-label="搜人员" value="'+esc(grpPeopleQ)+'" style="width:200px">'
  +'<button class="btn" data-act="grp-people-search">搜索</button>'
  +'<button class="btn" data-act="go" data-v="security">安全防护</button>'
  +bulkBtn("people")+'</div>'
  +(people.length?"":'<p class="muted">没找到人员，换个姓名或工号搜</p>')
  +people.map(function(p){
    return '<div style="padding:14px 0;border-bottom:1px solid var(--line)">'
     +'<div class="row"><b style="font-size:16.5px">'+esc(p.name)+'</b>'
     +'<span class="badge">工号 '+esc(p.empNo||"")+'</span>'
     +(p.admin?'<span class="badge b-free">管理员</span>':"")
     +(p.disabled?'<span class="badge b-risk">已停用</span>':"")
     +'<span class="badge '+(p.online?"b-free":"b-off")+'">'
     +(p.online?"在线":"离线")+'</span>'
     +'<span class="muted">'+esc(p.phone||"未留号码")+(p.contact?" · "+esc(p.contact):"")+'</span>'
     +'<span class="badge '+(p.passHash?"b-free":"b-off")+'">'+(p.passHash?"已设密码":"未设密码")+'</span><span class="grow"></span>'
     +(p.id!=="me"?'<button class="btn" data-act="grp-person-disable" data-id="'+p.id+'"'
       +(canPpl?"":" disabled")+'>'+(p.disabled?"启用账号":"停用账号")+'</button>'
       +'<button class="btn" data-act="grp-person-del" data-id="'+p.id+'"'
       +(canPpl?"":" disabled")+'>离职移除</button>':"")+"</div>"
     +'<div class="row" style="margin-top:10px">'
     +'<label class="muted">门店 <select data-grp-person-field="store" data-id="'+p.id
     +'" aria-label="'+esc(p.name)+' 所属门店"'+(canPpl?"":" disabled")+">"
     +opts(storeOpts,p.store||hq)+"</select></label>"
     +'<label class="muted">部门 <select data-grp-person-field="dept" data-id="'+p.id
     +'" aria-label="'+esc(p.name)+' 部门"'+(canPpl?"":" disabled")+">"
     +opts(depts,p.dept||"前厅")+"</select></label>"
     +'<label class="muted">职位 <select data-grp-person-field="title" data-id="'+p.id
     +'" aria-label="'+esc(p.name)+' 职位"'+(canPpl?"":" disabled")+">"
     +opts(titles,p.title||"服务员")+"</select></label>"
     +'<label class="muted">绑定角色 <select data-grp-person-role="'+p.id
     +'" aria-label="'+esc(p.name)+' 绑定角色"'+((c.logged||canManagePeople())?"":" disabled")+'>'
     +'<option value="">按职位</option>'
     +staffRolesEnsure().map(function(r){
       return '<option value="'+r.id+'"'
        +((p.roleId===r.id)?" selected":"")+">"+esc(r.name)+"</option>"}).join("")
     +"</select></label>"
     +'<label class="switch" style="padding:0"><input type="checkbox" data-grp-person-admin="'
     +p.id+'" aria-label="'+esc(p.name)+' 管理员"'+(p.admin?" checked":"")
     +(c.logged&&p.id!=="me"?"":" disabled")+'> 管理员</label>'
     +'</div><div class="row" style="margin-top:10px;flex-wrap:wrap">'
     +'<label class="muted">工号 <input data-grp-person-field="empNo" data-id="'+p.id+'" value="'+esc(p.empNo||"")+'" aria-label="'+esc(p.name)+' 工号" style="width:90px"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">手机号 <input type="tel" data-grp-person-field="phone" data-id="'+p.id+'" value="'+esc(p.phone||"")+'" placeholder="登录号码" aria-label="'+esc(p.name)+' 手机号" style="width:150px"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">联系方式 <input data-grp-person-field="contact" data-id="'+p.id+'" value="'+esc(p.contact||"")+'" placeholder="微信/备用电话" aria-label="'+esc(p.name)+' 联系方式" style="width:170px"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">登录密码 <input type="password" data-grp-person-pass="'+p.id+'" placeholder="'+(p.passHash?"输新密码改，空=不改":"设密码，至少6位")+'" aria-label="'+esc(p.name)+' 登录密码" style="width:180px" autocomplete="new-password"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">KDS划单密码 <input type="password" data-grp-person-field="kdsPin" data-id="'+p.id+'" value="" placeholder="'+(p.kdsPinSet?"已设，输新密码改（至少4位），输清空取消":"设密码才能登录KDS（至少4位）")+'" aria-label="'+esc(p.name)+' KDS划单密码" style="width:190px" autocomplete="new-password"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">负责区域 <input data-grp-person-field="waiterAreasText" data-id="'+p.id+'" value="'+esc((p.waiterAreas||[]).join("、"))+'" placeholder="空=全店，如 A区、B区" aria-label="'+esc(p.name)+' 负责区域" style="width:170px"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">负责桌台 <input data-grp-person-field="waiterTablesText" data-id="'+p.id+'" value="'+esc((p.waiterTables||[]).join("、"))+'" placeholder="空=不限，如 A1、A2" aria-label="'+esc(p.name)+' 负责桌台" style="width:190px"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">最低折扣% <input type="number" min="1" max="100" data-grp-person-field="discMin" data-id="'+p.id+'" value="'+(p.discMin!=null?p.discMin:"")+'" placeholder="80=8折，空=按角色" aria-label="'+esc(p.name)+' 最低折扣" style="width:130px"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">折扣上限/单 <input type="number" min="0" step="0.01" data-grp-person-field="discAmt" data-id="'+p.id+'" value="'+(p.discAmt!=null?p.discAmt:"")+'" placeholder="空=按角色" aria-label="'+esc(p.name)+' 折扣金额上限" style="width:120px"'+(canPpl?"":" disabled")+'></label>'
     +'<label class="muted">抹零上限/单 <input type="number" min="0" step="0.01" data-grp-person-field="roundAmt" data-id="'+p.id+'" value="'+(p.roundAmt!=null?p.roundAmt:"")+'" placeholder="0=不许抹零" aria-label="'+esc(p.name)+' 抹零上限" style="width:120px"'+(canPpl?"":" disabled")+'></label>'
     +'</div><details style="margin-top:8px"><summary class="muted" style="cursor:pointer">选负责桌台（勾选多选，空=不限）'+((p.waiterTables||[]).length?"："+esc((p.waiterTables||[]).join("、")):"")+'</summary>'
     +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">'
     +((S.tables||[]).length?(S.tables||[]).map(function(tb){
        return '<label class="switch" style="padding:4px 8px"><input type="checkbox" data-grp-person-table="'+p.id+'" value="'+esc(tb.name)+'" aria-label="'+esc(p.name)+' 负责桌台 '+esc(tb.name)+'"'+(((p.waiterTables||[]).indexOf(tb.name)>=0)?" checked":"")+(canPpl?"":" disabled")+'> '+esc(tb.name)+'</label>'}).join("")
       :'<span class="muted">暂无桌台，先在桌台设置里建桌，或在上面输入桌号</span>')
     +"</div></details></div>"}).join("")
  +'<div class="row" style="margin-top:14px"><button class="btn big" data-act="go" data-v="chat">通讯中心（群聊 / 考勤 / 审批 / 排班）</button></div></div>';
 h+=staffRolesHtml();
 return h}
/* 集团组织/下发/巡检/结算：借鉴奥琦玮组织中心、客如云三层管控、哗啦啦集团菜谱发布 */
function grpOps(){if(!S.groupOps||typeof S.groupOps!=="object")S.groupOps={};
 var o=S.groupOps;
 if(!Array.isArray(o.regions))o.regions=["总部直管"];
 if(!Array.isArray(o.brands))o.brands=[];
 if(!o.storeMeta||typeof o.storeMeta!=="object")o.storeMeta={};
 if(!Array.isArray(o.publish))o.publish=[];
 if(!Array.isArray(o.inspect))o.inspect=[];
 if(!o.alert)o.alert={returnRate:3,giftRate:2,voidCount:3,expireDays:30};
 if(!o.settle)o.settle={brandRate:3,supplyRate:0,profitRate:0,approveAmt:5000};
 if(!Array.isArray(o.settlements))o.settlements=[];
 return o}
function grpMeta(x){var o=grpOps();if(!o.storeMeta[x.id])o.storeMeta[x.id]=
 {brand:"",region:"总部直管",kind:"直营",control:"标准管控",area:0,address:"",manager:"",
  locks:{menu:false,price:false,member:false,activity:false,cashier:false,stock:false}};
 /* 旧默认锁(menu/price/member)以前只是装饰从未拦截,变真拦截前清掉,防误锁商家;
    总部真要锁在组织页重新勾选或选强管控 */
 if(!S._grpLockDefaultFix){S._grpLockDefaultFix=1;
  Object.keys(o.storeMeta).forEach(function(k){var m=o.storeMeta[k];
   if(m&&m.control!=="强管控"&&m.locks&&m.locks.menu&&m.locks.price&&m.locks.member
    &&!m.locks.activity&&!m.locks.cashier&&!m.locks.stock)
    m.locks={menu:false,price:false,member:false,activity:false,cashier:false,stock:false}});
  (S.groups||[]).forEach(function(g){
   if(g.sync&&g.sync.menu&&g.sync.marketing&&g.sync.member&&!g.sync.stock){
    g.sync.menu=false;g.sync.marketing=false}})}
 return o.storeMeta[x.id]}
var GRP_LOCK_ACTS={
 menu:/^(dish-add|dish-edit|dish-save|dish-del|cat-add|cat-rename|cat-del|recipe-add|recipe-del|cc-save|cc-clear)$/,
 price:/^(batch-price|batch-price-do|member-price-save|member-price-batch|dl-dish-price|price-params-save)$/,
 member:/^(member-rule-save|member-add|member-del-do|member-balance-adjust-do|member-points-adjust-do)$/,
 activity:/^(promo-add|promo-edit|promo-del|promo-toggle|coupon-add|coupon-edit|coupon-del|coupon-toggle)$/,
 cashier:/^(pay-save|pay-add|pay-del|pay-edit-save|pay-gateway-save|printer-add|printer-del|printer-edit-save|ticket-field-up|ticket-field-down)$/,
 stock:/^(stock-add|stock-edit|stock-edit-do|stock-del|stock-move|stock-move-do|stock-loss-do|stock-rules-save|po-save|po-approve|cnt-submit|cnt-approve|stk2-doc-save|stk2-doc-del|cc-save)$/};
var GRP_LOCK_NAME={menu:"菜单",price:"价格",member:"会员",activity:"活动",
 cashier:"收银设置",stock:"库存采购"};
function grpLockBlocked(act){
 if(typeof currentGroup==="function"&&currentGroup())return null;
 var rec=(S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0];
 if(!rec||!rec.groupId)return null;
 var locks=Object.assign({},grpMeta(rec).locks||{});
 var g=(S.groups||[]).filter(function(x){return x.id===rec.groupId})[0];
 var syncLock={menu:"menu",marketing:"activity",stock:"stock"};
 Object.keys(syncLock).forEach(function(k){
  if(g&&g.sync&&g.sync[k]===true){
   var sel=g.syncStores&&g.syncStores[k];
   if(!Array.isArray(sel)||sel.indexOf(rec.id)>=0)locks[syncLock[k]]=true}});
 for(var k in GRP_LOCK_ACTS)
  if(locks[k]&&GRP_LOCK_ACTS[k].test(act))return k;
 return null}
var GRP_PUB_SRC={"集团菜谱":["recipes"],"菜单价格":["dishes","cats"],
 "营销活动":["promos","coupons","memberPromos"],"会员政策":["memberRules","memberLevels"],
 "收银设置":["payCfg","ticketCfg","settings"],"外卖规则":["delivery"],
 "财务科目":["financeExtra"],"供应链价格":["suppliers"]};
var GRP_PUB_KEYNAME={recipes:"菜谱",dishes:"菜品",cats:"菜品分类",promos:"活动",
 coupons:"优惠券",memberPromos:"会员活动",memberRules:"会员规则",memberLevels:"会员等级",
 payCfg:"支付设置",ticketCfg:"小票设置",settings:"系统设置",delivery:"外卖规则",
 financeExtra:"财务科目",suppliers:"供应商"};
function grpClone(x){return x==null?x:JSON.parse(JSON.stringify(x))}
function grpPubSnapshot(kind){var out={};
 (GRP_PUB_SRC[kind]||[]).forEach(function(k){out[k]=grpClone(S[k])});return out}
function grpPubSummary(job){
 if(!job.payload)return "旧记录无内容，未应用";
 return Object.keys(job.payload).map(function(k){
  var v=job.payload[k];
  return (GRP_PUB_KEYNAME[k]||k)+(Array.isArray(v)?" "+v.length+" 条":"")}).join("、")}
function grpPubMerge(cur,inc,mode){
 if(!Array.isArray(cur)||!Array.isArray(inc))
  return mode==="合并·忽略同名"&&cur!=null?cur:grpClone(inc);
 if(mode==="完全替换")return grpClone(inc);
 var key=function(x){return x&&typeof x==="object"?(x.id||x.name):x};
 var seen={};cur.forEach(function(x){seen[key(x)]=1});
 var out=cur.map(function(x){
  var hit=inc.filter(function(y){return key(y)===key(x)})[0];
  return hit&&mode==="合并·覆盖同名"?grpClone(hit):x});
 inc.forEach(function(y){if(!seen[key(y)])out.push(grpClone(y))});
 return out}
function grpPubApply(job){
 var changed=0;job.before={};
 Object.keys(job.payload||{}).forEach(function(k){
  job.before[k]=grpClone(S[k]);
  var next=grpPubMerge(S[k],job.payload[k],job.mode);
  if(JSON.stringify(next)!==JSON.stringify(S[k]))changed++;
  S[k]=next});
 job.appliedAt=new Date().toLocaleString("zh-CN",{hour12:false});return changed}
function grpPubRollback(job){
 var skipped=[];
 Object.keys(job.before||{}).forEach(function(k){
  var applied=grpPubMerge(job.before[k],(job.payload||{})[k],job.mode);
  if(JSON.stringify(S[k])===JSON.stringify(applied))S[k]=grpClone(job.before[k]);
  else skipped.push(GRP_PUB_KEYNAME[k]||k)});
 return skipped}
function grpPubTick(){
 if(typeof S==="undefined"||!S||!S.groupOps)return;
 var o=grpOps(),dirty=false;
 o.publish.forEach(function(p){
  if(p.status!=="待生效"||!p.at)return;
  if(new Date(p.at.replace(" ","T"))>new Date())return;
  var cur=(p.targets||[]).filter(function(t){return t.id===S.currentStoreId})[0];
  if(cur&&p.payload){grpPubApply(p);cur.state="已生效（本机）"}
  (p.targets||[]).forEach(function(t){
   if(t.id!==S.currentStoreId)t.state="待门店同步（无回执）"});
  p.status="已下发";dirty=true;
  log("集团下发",p.kind+" "+p.name+" 到时生效（本机）")});
 if(dirty){save();if(view==="group")render()}}
function grpOpts(list,cur){var all=list.indexOf(cur)>=0?list:[cur].concat(list);
 return all.map(function(v){return '<option value="'+esc(v)+'"'+(v===cur?" selected":"")+">"+esc(v)+"</option>"}).join("")}
function grpOrgHtml(c,st){var o=grpOps();var brands=o.brands.slice();
 c.own.forEach(function(x){var b=grpMeta(x).brand;if(b&&brands.indexOf(b)<0)brands.push(b)});
 if(!brands.length)brands=[c.g?c.g.name:"主品牌"];
 var dis=c.logged?"":" disabled";
 var h='<div class="kpi"><div class="card"><div class="l">组织层级</div><div class="v" style="font-size:20px">总部 → 区域 → 品牌 → 门店</div></div>'
  +'<div class="card"><div class="l">区域</div><div class="v">'+o.regions.length+' 个</div></div>'
  +'<div class="card"><div class="l">品牌</div><div class="v">'+brands.length+' 个</div></div>'
  +'<div class="card"><div class="l">直营 / 加盟</div><div class="v">'
  +c.own.filter(function(x){return grpMeta(x).kind==="直营"}).length+" / "
  +c.own.filter(function(x){return grpMeta(x).kind!=="直营"}).length+'</div></div></div>';
 h+='<div class="card"><h3>区域与品牌</h3><div class="row">'
  +'<input id="grp-region-new" placeholder="新区域，如：辽宁区" aria-label="新区域"'+dis+'>'
  +'<button class="btn pri" data-act="grp-region-add"'+dis+'>添加区域</button>'
  +'<input id="grp-brand-new" placeholder="新品牌" aria-label="新品牌"'+dis+'>'
  +'<button class="btn pri" data-act="grp-brand-add"'+dis+'>添加品牌</button></div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'+o.regions.map(function(r){
   return '<span class="badge b-free">'+esc(r)+'</span><button class="btn" data-act="grp-region-del" data-v="'+esc(r)+'"'+dis+'>删</button>'}).join("")
  +brands.map(function(b){return '<span class="badge">'+esc(b)+'</span><button class="btn" data-act="grp-brand-del" data-v="'+esc(b)+'"'+dis+'>删</button>'}).join("")
  +'</div></div>';
 h+='<div class="card"><h3>门店档案与管控力度</h3>'
  +(c.own.length?c.own.map(function(x){var m=grpMeta(x);
   return '<div style="padding:14px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow" style="font-size:16.5px">'+esc(x.storeName)+'</b>'
   +'<span class="badge '+(storeState(x)==="active"?"b-free":"b-res")+'">'+(storeState(x)==="active"?"营业中":storeState(x)==="expired"?"已到期":"已停用")+'</span>'
   +'<span class="muted">到期 '+esc(x.expire||"—")+'</span></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +'<label class="muted">品牌 <select data-grp-meta="brand" data-id="'+x.id+'"'+dis+'>'+grpOpts(brands,m.brand||brands[0])+'</select></label>'
   +'<label class="muted">区域 <select data-grp-meta="region" data-id="'+x.id+'"'+dis+'>'+grpOpts(o.regions,m.region)+'</select></label>'
   +'<label class="muted">类型 <select data-grp-meta="kind" data-id="'+x.id+'"'+dis+'>'+grpOpts(["直营","加盟","联营"],m.kind)+'</select></label>'
   +'<label class="muted">管控 <select data-grp-meta="control" data-id="'+x.id+'"'+dis+'>'+grpOpts(["强管控","标准管控","弱管控"],m.control)+'</select></label>'
   +'<label class="muted">面积㎡ <input type="number" min="0" data-grp-meta="area" data-id="'+x.id+'" value="'+(m.area||"")+'" style="width:90px"'+dis+'></label>'
   +'<label class="muted">店长 <input data-grp-meta="manager" data-id="'+x.id+'" value="'+esc(m.manager||"")+'" style="width:110px"'+dis+'></label>'
   +'<label class="muted">地址 <input data-grp-meta="address" data-id="'+x.id+'" value="'+esc(m.address||"")+'" style="width:220px"'+dis+'></label></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><span class="muted">总部锁定：</span>'
   +[["menu","菜单"],["price","价格"],["member","会员"],["activity","活动"],["cashier","收银设置"],["stock","库存采购"]].map(function(k){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-lock="'+k[0]+'" data-id="'+x.id+'"'+(m.locks[k[0]]?" checked":"")+dis+'> '+k[1]+'</label>'}).join("")
   +'</div></div>'}).join(""):'<p class="muted">暂无门店</p>')+'</div>';
 return h}
function grpPublishHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled";
 var kinds=["集团菜谱","菜单价格","营销活动","会员政策","收银设置","外卖规则","财务科目","供应链价格"];
 var h='<div class="card"><h3>新建下发</h3><div class="row" style="flex-wrap:wrap">'
  +'<select id="grp-pub-kind" aria-label="下发类型"'+dis+'>'+grpOpts(kinds,kinds[0])+'</select>'
  +'<input id="grp-pub-name" placeholder="下发名称，如：冬季菜单" aria-label="下发名称" class="grow"'+dis+'>'
  +'<select id="grp-pub-mode" aria-label="发布方式"'+dis+'>'+grpOpts(["合并·覆盖同名","合并·忽略同名","完全替换"],"合并·覆盖同名")+'</select>'
  +'<label class="muted">生效 <input id="grp-pub-at" type="datetime-local" aria-label="生效时间"'+dis+'></label>'
  +'<button class="btn pri big" data-act="grp-publish-create"'+dis+'>下发到勾选门店</button></div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap"><span class="muted">目标门店：</span>'
  +c.own.map(function(x){return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-pub-store value="'+x.id+'" checked'+dis+'> '+esc(x.storeName)+'</label>'}).join("")
  +'</div><p class="muted">下发内容为当前本机数据快照；当前门店立即应用（可取消回滚），其他门店待同步，联网回执前不算到店。</p></div>';
 h+='<div class="card"><h3>下发记录（'+o.publish.length+'）</h3>'
  +(o.publish.length?o.publish.map(function(p){
   return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow">'+esc(p.kind)+" · "+esc(p.name)+'</b>'
   +'<span class="badge '+(p.status==="已取消"?"b-off":p.status==="待生效"?"b-res":"b-free")+'">'+esc(p.status)+'</span>'
   +'<span class="muted">'+esc(p.mode)+" · "+esc(p.at||"立即")+" · "+esc(p.createdAt)+'</span>'
   +(p.status!=="已取消"?'<button class="btn" data-act="grp-publish-retry" data-id="'+p.id+'"'+dis+'>重新下发</button>'
     +'<button class="btn danger" data-act="grp-publish-cancel" data-id="'+p.id+'"'+dis+'>取消</button>':"")
   +'</div><div class="muted" style="margin-top:6px">内容：'+esc(grpPubSummary(p))+'</div>'
   +'<div class="row" style="margin-top:8px;flex-wrap:wrap">'
   +(p.targets||[]).map(function(t){return '<span class="badge '+(String(t.state).indexOf("已生效")===0?"b-free":"b-res")+'">'+esc(t.name)+"："+esc(t.state)+'</span>'}).join("")
   +'</div></div>'}).join(""):'<p class="muted">暂无下发记录</p>')+'</div>';
 return h}
function grpAnomalies(c,st){var o=grpOps(),out=[];
 var tb=(S.bills||[]).filter(function(b){return billBizDate(b)===bizToday()});
 var rev=tb.filter(function(b){return !b.voided}).reduce(function(s,b){return s+(b.paid||0)},0);
 var ret=0,gift=0;tb.forEach(function(b){(b.items||[]).forEach(function(i){
  if(i.status==="returned")ret+=(i.price||0)*(i.qty||0);
  if(isGiftItem(i))gift+=(i.price||0)*(i.qty||0)})});
 var voids=tb.filter(function(b){return b.voided}).length;
 if(rev>0&&ret/rev*100>o.alert.returnRate)out.push(["退菜偏高","退菜 "+money(ret)+"，占营收 "+(ret/rev*100).toFixed(1)+"%"]);
 if(rev>0&&gift/rev*100>o.alert.giftRate)out.push(["赠菜偏高","赠菜 "+money(gift)+"，占营收 "+(gift/rev*100).toFixed(1)+"%"]);
 if(voids>o.alert.voidCount)out.push(["退单偏多","今日退单 "+voids+" 单"]);
 if(st.low.length)out.push(["低库存",st.low.length+" 项低于预警线"]);
 if(st.soldout.length)out.push(["已沽清",st.soldout.length+" 道菜沽清"]);
 c.own.forEach(function(x){if(x.expire){var d=Math.ceil((new Date(x.expire)-new Date(today()))/86400000);
  if(d<=o.alert.expireDays)out.push(["到期提醒",x.storeName+(d<0?" 已到期":" 还有 "+d+" 天到期")])}});
 return{out:out,ret:ret,gift:gift,voids:voids,rev:rev}}
function grpInspectHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled",an=grpAnomalies(c,st);
 var items=["食品安全","前厅服务","后厨出品","卫生清洁","设备运行","库存效期","收银规范","会员活动执行"];
 var h='<div class="kpi"><div class="card"><div class="l">经营异动</div><div class="v">'+an.out.length+' 项</div><div class="s">退菜 '+money(an.ret)+" · 赠菜 "+money(an.gift)+" · 退单 "+an.voids+' 单</div></div>'
  +'<div class="card"><div class="l">巡检任务</div><div class="v">'+o.inspect.filter(function(x){return x.status!=="已完成"}).length+' 个待办</div></div>'
  +'<div class="card"><div class="l">门店健康</div><div class="v">'+(an.out.length?"需关注":"正常")+'</div><div class="s">人效/坪效/品效见集团报表诊断</div></div></div>';
 h+='<div class="card"><h3>异动预警</h3>'+(an.out.length?an.out.map(function(x){
   return '<div class="row" style="margin-bottom:10px"><span class="badge b-busy">'+esc(x[0])+'</span><span class="grow">'+esc(x[1])+'</span></div>'}).join("")
  :'<p class="muted">暂无超过阈值的异动</p>')
  +'<div class="row" style="flex-wrap:wrap"><label class="muted">退菜率% <input id="grp-al-ret" type="number" step="0.1" value="'+o.alert.returnRate+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">赠菜率% <input id="grp-al-gift" type="number" step="0.1" value="'+o.alert.giftRate+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">退单数 <input id="grp-al-void" type="number" value="'+o.alert.voidCount+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">到期提醒天 <input id="grp-al-exp" type="number" value="'+o.alert.expireDays+'" style="width:80px"'+dis+'></label>'
  +'<button class="btn pri" data-act="grp-alert-save"'+dis+'>保存阈值</button></div></div>';
 h+='<div class="card"><h3>新建巡检</h3><div class="row" style="flex-wrap:wrap">'
  +'<select id="grp-ins-store" aria-label="巡检门店"'+dis+'>'+c.own.map(function(x){return '<option value="'+x.id+'">'+esc(x.storeName)+'</option>'}).join("")+'</select>'
  +'<input id="grp-ins-name" placeholder="巡检名称，如：月度巡检" aria-label="巡检名称" class="grow"'+dis+'>'
  +'<input id="grp-ins-due" type="date" aria-label="整改期限"'+dis+'>'
  +'<button class="btn pri big" data-act="grp-inspect-create"'+dis+'>派发巡检</button></div>'
  +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'+items.map(function(i){
   return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-ins-item value="'+i+'" checked'+dis+'> '+i+'</label>'}).join("")+'</div></div>';
 h+='<div class="card"><h3>巡检与整改（'+o.inspect.length+'）</h3>'
  +(o.inspect.length?o.inspect.map(function(x){
   return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow">'+esc(x.storeName)+" · "+esc(x.name)+'</b>'
   +'<span class="badge '+(x.status==="已完成"?"b-free":x.status==="待整改"?"b-busy":"b-res")+'">'+esc(x.status)+'</span>'
   +'<span class="muted">期限 '+esc(x.due||"—")+" · "+esc(x.createdAt)+'</span></div>'
   +'<div class="muted" style="margin:8px 0">'+(x.items||[]).map(esc).join("、")+(x.note?" · 整改："+esc(x.note):"")+'</div>'
   +(x.status!=="已完成"?'<div class="row"><input id="grp-ins-note-'+x.id+'" placeholder="整改说明" aria-label="整改说明" class="grow"'+dis+'>'
     +'<button class="btn" data-act="grp-inspect-rectify" data-id="'+x.id+'"'+dis+'>提交整改</button>'
     +'<button class="btn pri" data-act="grp-inspect-done" data-id="'+x.id+'"'+dis+'>验收完成</button></div>':"")
   +'</div>'}).join(""):'<p class="muted">暂无巡检任务</p>')+'</div>';
 return h}
function grpSettleRev(mon,storeId){
 var end=mon+"-31",cap=today()<end?today():end,has=false,rev=0;
 (S.bills||[]).forEach(function(b){
  var sid=b.storeId||S.currentStoreId;
  if(sid!==storeId||b.voided)return;
  var d=billBizDate(b);if(d<mon+"-01"||d>cap)return;
  has=true;rev+=b.paid||0});
 return (storeId===S.currentStoreId||has)?Math.round(rev*100)/100:null}
function grpCrossClear(mon){
 var byId={};(S.members||[]).forEach(function(m){byId[m.id]=m});
 var per={};function slot(id){return per[id]=per[id]||
   {principalIn:0,principalOut:0,couponIn:0,couponOut:0,giftBear:0}}
 var end=mon+"-31",cap=today()<end?today():end;
 (S.bills||[]).forEach(function(b){
  if(b.voided||!b.memberId)return;
  var d=billBizDate(b);if(d<mon+"-01"||d>cap)return;
  var mem=byId[b.memberId],home=mem&&mem.storeId,used=b.storeId||S.currentStoreId;
  if(!home||home===used)return;
  var principal=Math.max(0,(b.balUsed||0)-(b.giftUsed||0));
  slot(used).principalIn+=principal;slot(home).principalOut+=principal;
  slot(used).couponIn+=b.memberCouponAmt||0;
  slot(home).couponOut+=b.memberCouponAmt||0;
  slot(home).giftBear+=b.giftUsed||0});
 Object.keys(per).forEach(function(k){var p=per[k];
  ["principalIn","principalOut","couponIn","couponOut","giftBear"].forEach(function(f){
   p[f]=Math.round(p[f]*100)/100})});
 return per}
function grpSettleHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled";
 var h='<div class="card"><h3>分账规则</h3><div class="row" style="flex-wrap:wrap">'
  +'<label class="muted">品牌使用费% <input id="grp-set-brand" type="number" step="0.1" value="'+o.settle.brandRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">供应链服务费（按营收%） <input id="grp-set-supply" type="number" step="0.1" value="'+o.settle.supplyRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">利润分成（按营收%） <input id="grp-set-profit" type="number" step="0.1" value="'+o.settle.profitRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">审批线 <input id="grp-set-approve" type="number" value="'+o.settle.approveAmt+'" style="width:110px"'+dis+'></label>'
  +'<button class="btn pri" data-act="grp-settle-save"'+dis+'>保存规则</button>'
  +'<button class="btn pri big" data-act="grp-settle-gen"'+dis+'>生成本月结算单</button></div>'
  +'<p class="muted">只生成结算单和审批记录；真转账走商家自己的银行/支付账户，本系统不代收代付。营收＝本月至今实收（不含未来日期）；跨店清分只含本机账单可算部分，对方店数据待同步，未到账。</p></div>';
 h+='<div class="card"><h3>结算单（'+o.settlements.length+'）</h3>'
  +(function(){var _mon=today().slice(0,7);
    var _pend=c.own.filter(function(x){return grpSettleRev(_mon,x.id)===null});
    return _pend.length?'<p class="muted">待同步（本机无该店账单，不生成结算单）：'
     +_pend.map(function(x){return esc(x.storeName)}).join("、")+'</p>':""})()
  +(o.settlements.length?'<table><tr><th>月份</th><th>门店</th><th>营收</th><th>品牌费</th><th>供应链服务费</th><th>利润分成</th><th>跨店清分（净）</th><th>赠送承担</th><th>应结</th><th>状态</th><th>操作</th></tr>'
   +o.settlements.map(function(x){return '<tr><td>'+esc(x.month)+'</td><td><b>'+esc(x.storeName)+'</b></td><td class="money">'+money(x.rev)
    +'</td><td class="money">'+money(x.brand)+'</td><td class="money">'+money(x.supply)+'</td><td class="money">'+money(x.profit)
    +'</td><td class="money">'+money(x.crossNet||0)+'</td><td class="money">'+money(x.giftBear||0)
    +'</td><td class="money">'+money(x.total)+'</td><td>'+esc(x.status)
    +(x.recalcAt?'<div class="muted">重算 '+esc(x.recalcAt)+'</div>':"")+'</td><td>'
    +(x.status==="待审批"?'<button class="btn" data-act="grp-settle-approve" data-id="'+x.id+'"'+dis+'>审批</button>':"")
    +(x.status==="待付款"?'<button class="btn pri" data-act="grp-settle-pay" data-id="'+x.id+'"'+dis+'>记已付</button>':"")
    +((x.status==="待审批"||x.status==="待付款")?'<button class="btn danger" data-act="grp-settle-void" data-id="'+x.id+'"'+dis+'>作废</button>':"")
    +'</td></tr>'}).join("")+'</table>'
   :'<p class="muted">暂无结算单，点上面生成本月结算单</p>')+'</div>';
 return h}
function grpAccountHtml(c,st){
 if(!c.logged){
  var h='<div class="card" data-keep-visible="1" style="max-width:640px"><h3>集团账号登录</h3>'
   +'<p class="muted">首次登录请自设密码（至少 6 位）</p>'
   +'<div class="cols"><label class="f"><span>集团账号手机号</span>'
   +'<input id="grp-login-phone" type="tel" placeholder="手机号" aria-label="集团账号手机号" value=""></label>'
   +'<label class="f"><span>密码</span>'
   +'<input id="grp-login-pass" type="password" placeholder="密码" aria-label="集团账号密码"></label></div>'
   +'<div class="row"><button class="btn pri big" data-act="group-login">登录集团管理</button></div></div>'
   +'<div class="card" data-keep-visible="1" style="max-width:640px"><h3>还没有账号？申请开通</h3>'
   +'<div class="row"><button class="btn pri big" data-act="apply-open" data-t="group">申请开通集团账号</button>'
   +'<button class="btn big" data-act="apply-open" data-t="store">申请单独门店账号</button></div></div>'
   +'<div class="card" data-keep-visible="1" style="max-width:640px"><h3>云端账号（可选）</h3>'+cloudLoginHtml()+'</div>';
  return h}
 var h=cloudLoginHtml();
 var g=c.g;
 h+='<div class="card"><h3>集团账号</h3>'
  +'<p class="muted">'+esc(g.name)+' · 联系人 '+esc(g.contact||"—")
  +' · 账号手机 '+esc(maskPhone(g.phone))+' · 状态 '
  +(g.status==="active"?"正常":"已停用")+' · 到期 '+esc(g.expire||"—")
  +' · 旗下 '+c.own.length+' 家门店</p>'
  +'<div class="cols"><label class="f"><span>联系人</span>'
  +'<input id="grp-contact-edit" value="'+esc(g.contact||"")+'" aria-label="集团联系人"></label>'
  +'<label class="f"><span>修改密码</span>'
  +'<input id="grp-pass-edit" type="password" placeholder="新密码" aria-label="修改集团密码"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="group-profile-save">保存集团资料</button>'
  +'<button class="btn danger" data-act="account-logout">退出集团账号</button></div></div>';
 h+='<div class="card"><h3>集团统一设置（勾选适用门店）</h3>'
    +GRP_SYNC_DEFS.map(function(o){return grpSyncPickerHtml(c,o[0])}).join("")
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="group-sync-save">保存集团统一设置</button></div></div>';
 return h}

var peopleTab="archive";
var PEOPLE_CATS=[["员工档案",[["archive","员工档案"]]],
 ["账号权限",[["roles","角色权限"]]],
 ["排班考勤",[["shift","排班"],["attend","考勤打卡"],["approve","请假审批"]]],
 ["提成工资",[["pay","提成工资"]]],
 ["操作记录",[["ops","操作记录"]]],
 ["人员报表",[["report","人员报表"]]],
 ["设置",[["set","人员设置"]]]];
function vPeople(){
 var c=grpCtx(),st=grpStats();
 var h='<div class="hero hero-row" style="margin-bottom:14px"><div class="h-store">人员</div></div>';
 h+='<div class="mod-layout">'+catRailHtml("people",PEOPLE_CATS,peopleTab,"people-tab")+'<div class="mod-main">';
 if(peopleTab==="roles")h+=staffRolesHtml();
 else if(peopleTab==="shift")h+=cxShiftHtml();
 else if(peopleTab==="attend")h+=cxAttendHtml();
 else if(peopleTab==="approve")h+=cxApproveHtml();
 else if(peopleTab==="pay"){
  h+='<div class="card"><h3>提成工资</h3>'
   +repSectionHtml("staff","提成工资",["服务员综合报表","服务员绩效","收银绩效"])
   +'<div class="row"><button class="btn big" data-act="go" data-v="finance">财务日结交班</button></div></div>'}
 else if(peopleTab==="ops"){
  var ops=(typeof ensureAccountOps==="function")?ensureAccountOps().slice(0,50):[];
  h+='<div class="card"><h3>操作记录</h3>'
   +(ops.length?'<table><tr><th>时间</th><th>人员</th><th>操作</th><th>详情</th></tr>'
     +ops.map(function(o){return "<tr><td>"+esc((o.date?o.date+" ":"")+(o.time||""))+"</td><td><b>"+esc(o.person||"")
       +"</b></td><td>"+esc(o.type||"")+"</td><td>"+esc(o.detail||"")+"</td></tr>"}).join("")+"</table>"
     :'<p class="muted">暂无操作记录</p>')+'</div>'}
 else if(peopleTab==="report")
  h+=repSectionHtml("staff","人员报表",["考勤报表","交班记录","操作日志"]);
 else if(peopleTab==="set")
  h+='<div class="card"><h3>人员设置</h3><div class="row">'
   +'<button class="btn big" data-act="people-tab" data-v="archive">员工档案与账号</button>'
   +'<button class="btn big" data-act="people-tab" data-v="roles">角色权限</button>'
   +'<button class="btn big" data-act="go" data-v="security">安全防护</button></div></div>';
 else h+=grpPeopleHtml(c,st);
 return h+"</div></div>"}
function vGroup(){
 var c=grpCtx();
 if(!c.logged){
  return '<div class="hero hero-row" style="margin-bottom:14px">'
   +'<div class="h-store">集团管理</div>'
   +'<div class="hero-stats">'
   +'<div><div class="v gold">'+(S.storeAccounts?S.storeAccounts.length:0)+' 家</div><div class="l">本机门店</div></div>'
   +'<div><div class="v">未登录</div><div class="l">集团账号</div></div>'
   +'</div></div>'
   +grpAccountHtml(c,null)}
 var st=grpStats();
 var name=c.g?c.g.name:"集团管理";
 var h='<div class="hero hero-row" style="margin-bottom:14px">'
  +'<div class="h-store">集团管理 · '+esc(name)+"</div>"
  +'<div class="hero-stats">'
  +'<div><div class="v gold">'+c.own.length+' 家</div><div class="l">旗下门店</div></div>'
  +'<div><div class="v">'+money(st.todayRev)+'</div><div class="l">今日营收 · '
  +st.todayOrders+' 单</div></div>'
  +'<div><div class="v">'+st.members+' 人</div><div class="l">集团会员</div></div>'
  +'<div><div class="v">'+(c.logged?"已登录":"未登录")+'</div><div class="l">'
  +(c.logged?esc(c.g.contact||"集团账号"):"功能可看可进，改设置先登录")+"</div></div>"
  +"</div></div>";
 h+='<div class="mod-layout">'+grpTabsHtml(c,st)+'<div class="mod-main">';
 if(grpTab==="stores")h+=grpStoresHtml(c,st);
 else if(grpTab==="recipe")h+=grpRecipeHtml(c,st);
 else if(grpTab==="people")h+=grpPeopleHtml(c,st);
 else if(grpTab==="menu")h+=grpMenuHtml(c,st);
 else if(grpTab==="members")h+=grpMembersHtml(c,st);
 else if(grpTab==="marketing")h+=grpMarketingHtml(c,st);
 else if(grpTab==="stock")h+=grpStockHtml(c,st);
 else if(grpTab==="report")h+=grpReportHtml(c,st)
  +repSectionHtml("group","集团报表",GRP_REP_SUBS);
 else if(grpTab==="supply")h+='<div class="sec-title"><b>供应链</b></div>'+vSupply();
 else if(grpTab==="chat")h+=grpChatHtml(c,st);
 else if(grpTab==="org")h+=grpOrgHtml(c,st);
 else if(grpTab==="publish")h+=grpPublishHtml(c,st);
 else if(grpTab==="inspect")h+=grpInspectHtml(c,st);
 else if(grpTab==="settle")h+=grpSettleHtml(c,st);
 else if(grpTab==="account")h+=grpAccountHtml(c,st);
 else h+=grpOverviewHtml(c,st);
 return h+"</div></div>"}
/* ---------- 申请开通：客户申请集团账号 / 单独门店账号，提交后待审核 ----------
   这里只有客户申请和本机申请记录；审核开通在商家系统之外处理，
   平台总账号不进商家系统。客户集团管理账号只管自己旗下门店。 */
function applyRecords(){if(!Array.isArray(S.applications))S.applications=[];
 S.applications.forEach(function(r){
  if(r.status==="pending"&&!r.cloud)r.status="local"});
 return S.applications}
function applyTypeName(t){return {group:"集团账号",store:"单独门店账号",sub_admin:"子管理员",agent:"代理"}[t]||"单独门店账号"}
function applyStatusBadge(st){
 if(st==="local")return '<span class="badge b-risk">未提交</span>';
 if(st==="approved")return '<span class="badge b-ok">已开通</span>';
 if(st==="rejected")return '<span class="badge b-black">未通过</span>';
 return '<span class="badge b-pending">待审核</span>'}
function captureApplyDraft(){
 var ids={phone:"ap-phone",name:"ap-name",city:"ap-city",storeCount:"ap-count",
  mode:"ap-mode",contact:"ap-contact",note:"ap-note"};
 Object.keys(ids).forEach(function(k){
  var el=document.getElementById(ids[k]);if(el)applyDraft[k]=el.value})}
function vApply(){
 var recs=applyRecords(),d=applyDraft||{};
 var done=applyDoneId?recs.filter(function(r){return r.id===applyDoneId})[0]:null;
 var modes=VER_MODES.map(function(m){return m[0]}).concat(["其他"]);
 var h='<div class="hero hero-row" style="margin-bottom:14px"><div class="h-store">申请开通账号</div></div>';
 if(done){
  h+='<div class="card apply-ok"><div class="apply-ok-mark">'+(done.cloud?"✓":"!")+'</div>'
   +'<h3 style="font-size:22px;margin:14px 0 6px">'
   +(done.cloud?"已提交 · 待审核":"未提交到云端")+'</h3>'
   +'<p class="muted" style="font-size:14.5px">'+applyTypeName(done.type)+'「'+esc(done.name)
   +'」申请编号 <b>'+esc(done.code)+'</b>。<br>'
   +(done.cloud
     ?'审核开通后，用手机号 <b>'+esc(maskPhone(done.phone))+'</b> 登录即可；状态在下方「我的申请记录」里看。'
     :'云端连接失败，这条申请只保存在本机，未提交到云端。检查网络后点「重新提交到云端」。')
   +'</p>'
   +'<div class="row" style="justify-content:center;margin-top:16px">'
   +(done.cloud?"":'<button class="btn pri big" data-act="apply-retry" data-id="'+done.id+'">重新提交到云端</button>')
   +'<button class="btn pri big" data-act="apply-again">再申请一份</button>'
   +'<button class="btn big" data-act="go" data-v="home">返回首页</button></div></div>';
 }else{
  h+='<div class="card"><h3>1 · 选账号类型</h3><div class="apply-types">'
   +'<button class="apply-type'+(applyType==="group"?" on":"")+'" data-act="apply-type" data-t="group" aria-pressed="'+(applyType==="group")+'">'
   +'<b>集团账号</b><span>连锁多门店 · 集团总部统一管旗下门店、菜单、会员、营销，只管自己旗下门店</span></button>'
   +'<button class="apply-type'+(applyType==="store"?" on":"")+'" data-act="apply-type" data-t="store" aria-pressed="'+(applyType==="store")+'">'
   +'<b>单独门店账号</b><span>一家店独立使用 · 收银、点餐、会员、库存、预订全套</span></button>'
   +'</div>'
   +'<h3 style="margin-top:24px">2 · 填申请资料</h3>'
   +'<div class="grid2">'
   +'<label class="f"><span>手机号 *</span><input id="ap-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="11位手机号" value="'+esc(d.phone||"")+'"></label>'
   +'<label class="f"><span>'+(applyType==="group"?"集团名称 *":"门店名称 *")+'</span><input id="ap-name" placeholder="'+(applyType==="group"?"如：川香餐饮集团":"如：川香小馆")+'" value="'+esc(d.name||"")+'"></label>'
   +'<label class="f"><span>城市 *</span><input id="ap-city" placeholder="" value="'+esc(d.city||"")+'"></label>'
   +'<label class="f"><span>门店数 *</span><input id="ap-count" type="number" min="1" max="999" placeholder="'+(applyType==="group"?"集团旗下门店数":"单店填 1")+'" value="'+esc(d.storeCount||(applyType==="store"?"1":""))+'"></label>'
   +'<label class="f"><span>业态 *</span><select id="ap-mode" aria-label="业态">'
   +modes.map(function(m){return '<option'+(d.mode===m?" selected":"")+'>'+m+'</option>'}).join("")
   +'</select></label>'
   +'<label class="f"><span>联系人 *</span><input id="ap-contact" placeholder="联系人" value="'+esc(d.contact||"")+'"></label>'
   +'</div>'
   +'<label class="f"><span>备注</span><textarea id="ap-note" rows="2" placeholder="备注">'+esc(d.note||"")+'</textarea></label>'
   +'<div class="row"><button class="btn pri big grow" data-act="apply-submit">提交申请</button>'
   +'<button class="btn big" data-act="go" data-v="home">返回首页</button></div>'
   +'<p class="muted" style="margin-top:12px"></p></div>';
 }
 h+='<div class="card" id="applyRecords"><h3>我的申请记录（'+recs.length+'）</h3>'
  +'<div class="row" style="margin-bottom:12px"><input id="ap-status-phone" type="tel" class="grow" placeholder="手机号" aria-label="查申请进度手机号" value="'+esc(cloudStatusPhone)+'">'
  +'<button class="btn pri" data-act="apply-status">查申请进度</button>'
  +(cloudApplyMsg?'<span class="muted">'+esc(cloudApplyMsg)+'</span>':"")+'</div>'
  +(cloudApplyItems?cloudApplyItems.map(function(it){
     return '<div class="apply-rec"><div class="grow" style="min-width:0">'
      +'<b>申请编号 '+esc(it.id)+'</b> <span class="badge b-res">'
      +applyTypeName(it.type)+'</span>'+applyStatusBadge(it.status)
      +'<div class="muted" style="margin-top:5px">'
      +esc(it.created_at?new Date(it.created_at*1000).toLocaleString("zh-CN",{hour12:false}):"")
      +'</div></div></div>'}).join(""):"")
  +(recs.length?recs.map(function(r){
     return '<div class="apply-rec"><div class="grow" style="min-width:0">'
      +'<div class="row" style="gap:8px"><b>'+esc(r.name)+'</b>'
      +'<span class="badge b-res">'+applyTypeName(r.type)+'</span>'+applyStatusBadge(r.status)
      +(r.cloud?'<span class="badge b-ok">云端已提交</span>'
        :r.status==="local"?"":'<span class="badge b-risk">未提交到云端</span>')+'</div>'
      +'<div class="muted" style="margin-top:5px">编号 '+esc(r.code)+' · '+esc(maskPhone(r.phone))
      +' · 联系人 '+esc(r.contact)+' · '+esc(r.city)+' · '+esc(r.mode)
      +' · '+r.storeCount+' 家门店 · '+esc(r.createdAt)
      +(r.note?' · 备注：'+esc(r.note):"")+'</div></div>'
      +'<button class="mini red" data-act="apply-del" data-id="'+r.id+'">删掉</button></div>'}).join("")
    :'<div class="muted">暂无申请记录</div>')
  +'</div>';
 return h;
}
/* ---------- 终端监控（系统设置内，老板/PC 看所有手机点菜在线情况） ---------- */
function termSeen(x){
 var sec=x.lastSeenSec||0;
 if(x.status!=="offline"&&sec<15)return "刚刚";
 if(sec<60)return sec+" 秒前";
 if(sec<3600)return Math.round(sec/60)+" 分钟前";
 return Math.round(sec/360)/10+" 小时前"}
function termStatusBadge(x){
 if(x.status==="ordering")return '<span class="badge b-busy">正在点菜</span>';
 if(x.status==="idle")return '<span class="badge b-free">在线空闲</span>';
 return '<span class="badge b-off">离线</span>'}
function termOnlineCount(){
 return ensureTerminals().filter(function(x){return x.status!=="offline"}).length}
function termMonitorBtnHtml(){
 return '<button class="btn" data-act="term-monitor">终端监控'
  +'<span class="term-badge" aria-label="在线终端数">'+termOnlineCount()+'</span></button>'}
function termMonitorModal(){
 var list=ensureTerminals();
 var online=list.filter(function(x){return x.status!=="offline"});
 var offline=list.filter(function(x){return x.status==="offline"});
 var ops=ensureAccountOps().slice(0,15);
 function termRow(x){
  var staff=x.role!=="客人扫码";
  return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line);align-items:flex-start">'
   +'<span class="term-dot'+(x.status==="ordering"?"":x.status==="idle"?" idle":" off")+'"></span>'
   +'<div class="grow" style="min-width:0"><b>'+esc(x.person)+'</b> '
   +'<span class="badge b-res">'+esc(x.role)+'</span> '+termStatusBadge(x)
   +'<div class="muted" style="margin-top:3px">'+esc(x.code)+' · '+esc(x.device)
   +' · '+esc(x.os)+'<br>账号：'+(staff?"员工账号（不显示）":esc(x.account||"—"))
   +' · 区域/桌台：'+esc(x.area||"—")+(x.table?" · "+esc(x.table):"")
   +'<br>当前：'+esc(x.activity||"—")+' · 最后活跃 '+esc(x.lastActiveAt||"—")
   +'（'+termSeen(x)+'）· 登录 '+esc(x.loginAt||"—")
   +(x.cartCount?' · 购物车 '+x.cartCount+' 件 '+money(x.cartAmount):"")
   +'</div></div></div>'}
 showModal("<h2>终端监控</h2>"
  +'<p class="muted">在线 '+online.length+' 台 · 离线 '+offline.length
  +' 台 · 共 '+list.length+' 台。员工账号不显示，只看姓名、角色和设备。</p>'
  +'<h3 style="margin:14px 0 4px">在线终端</h3>'
  +(online.length?online.map(termRow).join(""):'<p class="muted">暂无在线终端</p>')
  +'<h3 style="margin:16px 0 4px">离线终端</h3>'
  +(offline.length?offline.map(termRow).join(""):'<p class="muted">暂无离线终端</p>')
  +'<h3 style="margin:16px 0 8px">最近操作记录</h3>'
  +(ops.length?'<table><tr><th>时间</th><th>人员</th><th>操作</th><th>桌台</th><th>金额</th><th>详情</th></tr>'
    +ops.map(function(o){return "<tr><td>"+esc((o.date?o.date+" ":"")+(o.time||""))+"</td><td><b>"+esc(o.person)
      +"</b> "+esc(o.role||"")+"</td><td>"+opTypeBadge(o.type)+"</td><td>"
      +esc(o.table||"—")+"</td><td>"+(o.amount?money(o.amount):"—")
      +"</td><td>"+esc(o.detail||"")+"</td></tr>"}).join("")+"</table>"
    :'<p class="muted">暂无操作记录</p>')
  +'<div class="foot"><button class="btn" data-act="term-monitor">刷新</button>'
  +'<button class="btn pri big" data-act="close">关闭</button></div>',true)}
function terminalHtml(){
 var list=ensureTerminals();
 var online=list.filter(function(x){return x.status!=="offline"});
 var ordering=list.filter(function(x){return x.status==="ordering"});
 var offline=list.filter(function(x){return x.status==="offline"});
 var staffOn=online.filter(function(x){return x.role!=="客人扫码"}).length;
 var guestOn=online.filter(function(x){return x.role==="客人扫码"}).length;
 var loggedIn=list.filter(function(x){return x.loggedIn}).length;
 var notLogged=list.filter(function(x){return !x.loggedIn});
 var todayOrders=list.reduce(function(a,x){return a+(x.todayOrders||0)},0);
 var todayAmt=list.reduce(function(a,x){return a+(x.todayAmount||0)},0);
 var alerts=[];
 offline.forEach(function(x){if(x.role!=="客人扫码"&&x.cartCount>0)
  alerts.push(x.person+" 离线 · "+(x.table||"")+" · 购物车 "+x.cartCount+" 件")});
 notLogged.forEach(function(x){if(x.role!=="客人扫码")
  alerts.push(x.person+" 未登录")});
 online.forEach(function(x){if(x.battery>0&&x.battery<=20)
  alerts.push(x.person+" 电量 "+x.battery+"%")});
 var filters=[["all","全部 "+list.length],["online","在线 "+online.length],
  ["ordering","正在点菜 "+ordering.length],["idle","在线空闲 "+(online.length-ordering.length)],
  ["offline","离线 "+offline.length],["notlogin","未登录 "+notLogged.length],
  ["staff","员工手机"],
  ["guest","客人扫码"]];
 var show=list.filter(function(x){
  if(termF==="online"&&x.status==="offline")return false;
  if(termF==="ordering"&&x.status!=="ordering")return false;
  if(termF==="idle"&&x.status!=="idle")return false;
  if(termF==="offline"&&x.status!=="offline")return false;
  if(termF==="notlogin"&&x.loggedIn)return false;
  if(termF==="staff"&&x.role==="客人扫码")return false;
  if(termF==="guest"&&x.role!=="客人扫码")return false;
  if(termQ){var q=termQ.toLowerCase();
   var hay=(x.person+" "+x.role+" "+x.table+" "+x.area+" "+x.device+" "+x.code).toLowerCase();
   if(hay.indexOf(q)<0)return false}
  return true});
 var h='<div class="card" id="terminalMonitor" style="border:1px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0" class="grow">终端监控</h3>'
  +'<span class="badge b-free"><span class="live-dot"></span> 在线 '+online.length+" / "+list.length+'</span>'
  +'<button class="btn pri" data-act="term-refresh">刷新在线情况</button></div>'
  +'<p class="muted" style="margin-top:10px"></p>'
  +'<div class="info-grid" style="margin-top:14px">'
  +'<div><div class="l">终端总数</div><div class="v">'+list.length+' 台</div></div>'
  +'<div><div class="l">在线</div><div class="v">'+online.length+' 台</div></div>'
  +'<div><div class="l">正在点菜</div><div class="v">'+ordering.length+' 台</div></div>'
  +'<div><div class="l">离线</div><div class="v">'+offline.length+' 台</div></div>'
  +'<div><div class="l">员工手机在线</div><div class="v">'+staffOn+' 台</div></div>'
  +'<div><div class="l">客人扫码在线</div><div class="v">'+guestOn+' 台</div></div>'
  +'<div><div class="l">已登录</div><div class="v">'+loggedIn+' 台</div></div>'
  +'<div><div class="l">未登录</div><div class="v">'+notLogged.length+' 台</div></div>'
  +'<div><div class="l">今日手机下单</div><div class="v">'+todayOrders+' 单 · '+money(todayAmt)+'</div></div>'
  +'</div>'
  +(alerts.length?'<div class="row" style="margin-bottom:14px">'
     +alerts.map(function(a){return '<span class="badge b-off">提醒：'+esc(a)+'</span>'}).join("")+'</div>':"")
  +'<div class="tabs" style="margin-bottom:12px">'
  +filters.map(function(f){return '<button data-act="term-filter" data-v="'+f[0]+'" class="'
     +(termF===f[0]?"on":"")+'" aria-pressed="'+(termF===f[0])+'">'+f[1]+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin-bottom:16px">'
  +'<input id="term-q" class="grow" placeholder="姓名 / 桌号 / 区域 / 设备" aria-label="搜索终端" value="'+esc(termQ)+'">'
  +'<button class="btn" data-act="term-search">搜索</button>'
  +(termQ?'<button class="btn" data-act="term-search-clear">清除</button>':"")
  +'<span class="muted">显示 '+show.length+' / '+list.length+' 台</span></div>';
 if(!show.length)h+='<p class="muted">暂无终端</p>';
 else h+='<div class="term-grid">'+show.map(function(x){
   var tb=x.table?S.tables.filter(function(t){return t.name===x.table})[0]:null;
   var dot=x.status==="ordering"?"":x.status==="idle"?" idle":" off";
   return '<div class="term-card'+(x.status==="ordering"?" ordering":x.status==="offline"?" off":"")+'">'
    +'<div class="term-head"><span class="term-dot'+dot+'"></span>'
    +'<div class="grow" style="min-width:0"><b style="font-size:16.5px">'+esc(x.person)+'</b> '
    +'<span class="badge b-res">'+esc(x.role)+'</span> '+termStatusBadge(x)+' '
    +(x.loggedIn?'<span class="badge b-ok">已登录</span>':'<span class="badge b-off">未登录</span>')
    +'<div class="muted" style="margin-top:3px">'+esc(x.code)+' · '+esc(x.device)+' · '+esc(x.os)+'</div></div></div>'
    +'<div class="term-act">当前：'+esc(x.activity||"—")+'</div>'
    +'<div class="term-meta">'
    +'<div><span>区域/桌台</span><b>'+esc(x.area||"—")+(x.table?" · "+esc(x.table):"")+'</b></div>'
    +'<div><span>购物车</span><b>'+(x.cartCount?x.cartCount+" 件 · "+money(x.cartAmount):"空")+'</b></div>'
    +'<div><span>最后活跃</span><b>'+esc(x.lastActiveAt||"—")+'（'+termSeen(x)+'）</b></div>'
    +'<div><span>登录时间</span><b>'+esc(x.loginAt||"—")+'</b></div>'
    +'<div><span>网络</span><b>'+esc(x.network||"—")+(x.signal&&x.signal!=="—"?" · 信号"+esc(x.signal):"")+'</b></div>'
    +'<div><span>IP/会话</span><b>'+esc(x.ip||"—")+'</b></div>'
    +'<div><span>今日下单</span><b>'+(x.todayOrders||0)+' 单 · '+money(x.todayAmount||0)+'</b></div>'
    +'<div><span>账号</span><b>'+(x.role==="客人扫码"?esc(x.account||"—"):"员工账号（不显示）")+'</b></div>'
    +'</div>'
    +(x.battery>0?'<div class="row" style="gap:8px;margin-bottom:14px"><span class="muted">电量</span>'
       +'<span class="term-batt'+(x.battery<=20?" low":"")+'"><i style="width:'+Math.min(100,x.battery)+'%"></i></span>'
       +'<b>'+x.battery+'%</b></div>':"")
    +'<div class="row">'
    +'<button class="btn" data-act="term-detail" data-id="'+x.id+'">查看详情</button>'
    +(tb?'<button class="btn" data-act="term-table" data-id="'+x.id+'">查看该桌</button>':"")
    +(x.role!=="客人扫码"
      ?'<button class="btn" data-act="term-remind" data-id="'+x.id+'">'
        +(x.status==="offline"?"提醒上线":"发提醒")+'</button>'
      :"")
    +'<button class="btn'+(x.status!=="offline"?" danger":"")+'" data-act="term-toggle" data-id="'+x.id+'">'
    +(x.status!=="offline"
      ?(x.role==="客人扫码"?"断开会话":"强制下线")
      :(x.role==="客人扫码"?"允许重新扫码":"允许上线"))
    +'</button></div></div>'}).join("")+'</div>';
 h+=accountOpsHtml();
 h+='</div>';
 return h}
function termDetailModal(x){
 if(!x)return;
 var sync=(S.waiterSync||[]).filter(function(r){
  return r.waiter===x.person||(x.table&&String(r.table).indexOf(x.table)>=0)}).slice(0,6);
 showModal("<h2>终端详情 · "+esc(x.person)+"</h2>"
  +'<div class="row" style="margin-bottom:12px"><span class="badge b-res">'+esc(x.role)+'</span>'
  +termStatusBadge(x)+'<span class="muted">'+esc(x.code)+' · '+esc(x.device)+' · '+esc(x.os)+'</span></div>'
  +'<p><b>当前状态：</b>'+esc(x.activity||"—")+'</p>'
  +'<div class="info-grid">'
  +'<div><div class="l">区域 / 桌台</div><div class="v">'+esc(x.area||"—")+(x.table?" · "+esc(x.table):"")+'</div></div>'
  +'<div><div class="l">购物车</div><div class="v">'+(x.cartCount?x.cartCount+" 件 · "+money(x.cartAmount):"空")+'</div></div>'
  +'<div><div class="l">登录状态</div><div class="v">'+(x.loggedIn?"已登录":"未登录")+'</div></div>'
  +'<div><div class="l">最后活跃</div><div class="v">'+esc(x.lastActiveAt||"—")+'（'+termSeen(x)+'）</div></div>'
  +'<div><div class="l">登录时间</div><div class="v">'+esc(x.loginAt||"—")+'</div></div>'
  +'<div><div class="l">网络 / IP</div><div class="v">'+esc(x.network||"—")+' · '+esc(x.ip||"—")+'</div></div>'
  +'<div><div class="l">电量</div><div class="v">'+(x.battery>0?x.battery+"%":"—")+'</div></div>'
  +'<div><div class="l">今日下单</div><div class="v">'+(x.todayOrders||0)+' 单 · '+money(x.todayAmount||0)+'</div></div>'
  +'<div><div class="l">账号</div><div class="v">'+(x.role==="客人扫码"?esc(x.account||"—"):"员工账号（不显示）")+'</div></div>'
  +'</div>'
  +'<h3 style="font-size:15px">最近同步下单</h3>'
  +(sync.length?sync.map(function(r){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>'
     +esc(r.time)+" · "+esc(r.waiter)+" · "+esc(r.table)+" · "+esc(r.items)
     +'</span><span class="badge b-free">'+r.latency+' ms 已同步</span></div>'}).join("")
    :'<p class="muted">暂无下单记录</p>')
  +'<div class="foot"><button class="btn pri big" data-act="close">关闭</button></div>',true)}

/* ---------- 退出系统黑金确认窗（登录页退出软件 / 窗口关闭都走这里） ---------- */
function showQuitConfirmModal(){
 showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">点</div>'
  +"<h2>退出系统</h2>"
  +'<p class="logout-sub">确定退出点食成金吗？</p>'
  +'<p class="logout-safe">✓ 营业数据保存在本机，退出不会丢</p>'
  +'<button class="btn big" data-act="upgrade-open" style="width:100%;min-height:56px;font-size:17px;border-radius:16px;margin:0 0 12px;background:#fff;color:#b8860b;border:1.5px solid #c9a86a;font-weight:900">点我升级</button>'
  +'<div class="logout-actions"><button class="btn pri big" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="app-quit-confirm">退出系统</button></div></div>')}
window.__dscjShowQuitConfirm=showQuitConfirmModal;
/* 保存失败阻止退出: 重试/导出/仍要退出三选一, 不无声丢内存数据 */
function showSaveFailQuitModal(){
 showModal("<h2>保存失败，不能直接退出</h2>"
  +"<p>最新营业数据还没保存成功，现在退出会丢。先重试保存，或导出本窗口备份留底。</p>"
  +'<div class="foot"><button class="btn" data-act="close">取消退出</button>'
  +'<button class="btn" data-act="save-conflict-export">导出本窗口备份</button>'
  +'<button class="btn pri big" data-act="app-quit-confirm">重试保存并退出</button>'
  +'<button class="btn danger" data-act="app-quit-force">仍要退出（丢未保存数据）</button></div>',true)}
window.__dscjShowSaveFailQuit=showSaveFailQuitModal;
try{
 if(window.dscjWindow&&window.dscjWindow.onQuitRequest)
  window.dscjWindow.onQuitRequest(showQuitConfirmModal);
 else if(window.electronAPI&&window.electronAPI.onQuitRequest)
  window.electronAPI.onQuitRequest(showQuitConfirmModal);
}catch(e){}
/* ---------- 数据与备份：清除演示 / 正式营业 / 恢复演示 / 完全重置 ----------
   状态机：演示状态 →(清除)→ 已清除演示 →(正式营业)→ 已正式营业（清除/正式/恢复按钮全隐藏）
   恢复演示数据只在完全重置后的空白状态出现；完全重置是唯一能带出恢复按钮的路。
   四个危险按钮都要认证：清除/正式/恢复=当前账号+密码；完全重置=输入
   「我已经了解必须重置系统」+账号+密码。认证连续错 5 次锁定 5 分钟（持久化）。
   每次操作记独立审计（dangerAudit），清除/重置/导入备份都删不掉、改不掉。 */
function canClearDemoData(){
 var rn="";try{rn=currentRoleName()}catch(e){}
 return rn==="集团总经理"||rn==="店长"||!!(typeof currentGroup==="function"&&currentGroup())}
var DEMO_SEED_PROMOS=["工作日午市8.8折","生日赠冰粉","周末满200减40","新客立减10元","饮品第二杯半价","周三招牌菜特价","双人套餐立减30","抖音双人团购餐","外卖满35减8","评价有礼赠冰粉","老带新双方得券","节假日满300减50","1元秒杀冰粉","三人拼团8折","签到7天送凉菜","直播间专享满150减25","开卡送满50减10券","消费满100送满100减15券","集满8点送凉菜","会员日8.8折","生日当天满100减20","一键领满100减15券","储值套餐充1000送120","500积分兑满50减10券","圈人发满100减15券","每满100减15","买招牌菜赠凉菜","凉菜3件50元","学生证8.5折","老人专享8.8折","企业团餐满500减60","消费满100抽奖","签到7天送凉菜","10次卡售价399","礼品卡面额200","限时领满150减30券"];
var DEMO_SEED_COUPONS=["满100减15","新客立减10","满200减30","满300减50","生日专享券","饮品兑换券","外卖满35减8券","老客回头券","9折折扣券","包间专享券"];
var DEMO_SEED_MEMBER_PROMOS=["会员日双倍积分","充值赠送","会员生日礼","老会员回头券","金卡专享满减","积分兑换日"];
var DEMO_SEED_DISHES={d0:"招牌水煮鱼",d1:"毛血旺",d2:"辣子鸡",d3:"回锅肉",d4:"麻婆豆腐",
 d5:"鱼香肉丝",d6:"宫保鸡丁",d7:"干煸豆角",d8:"蒜蓉西兰花",d9:"清炒时蔬",d10:"凉拌黄瓜",
 d11:"夫妻肺片",d12:"口水鸡",d13:"番茄蛋汤",d14:"酸辣汤",d15:"米饭",d16:"担担面",
 d17:"手工水饺",d18:"冰粉",d19:"酸梅汤",d20:"可乐",d21:"鲜榨橙汁",
 dw:"现称活鱼（称重）",dc1:"双人套餐（固定+随机）",dc2:"四人家庭套餐"};
var DEMO_SEED_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐"];
var DEMO_SEED_AREAS=["一楼大厅","二楼包间","露台区","吧台区"];
var DEMO_SEED_TYPES=["散台","圆桌","包间","卡座","吧台","雅间"];
var DEMO_SEED_PRINTERS={"收银台打印机":"192.168.1.101","后厨热菜打印机":"192.168.1.102",
 "凉菜打印机":"192.168.1.103","标签打印机":"192.168.1.104"};
var DEMO_SEED_PEOPLE={hq1:"王总",hq2:"林财务",hq3:"高采购",
 p0_0:"李建国",p0_1:"王小梅",p0_2:"张大厨",p0_3:"刘芳",p0_4:"陈强",p0_5:"赵磊",
 p1_0:"周敏",p1_1:"吴刚",p1_2:"郑师傅",p1_3:"孙丽",p1_4:"钱进",p1_5:"冯雪",
 p2_0:"何勇",p2_1:"褚兰",p2_2:"卫东",p2_3:"蒋欣",p2_4:"沈括",p2_5:"韩梅"};
var DEMO_SEED_STORES={st1:{storeName:"川香小馆（总店）",phone:"13800002222",expire:"2027-12-31"},
 st2:{storeName:"川香小馆（二店）",phone:"13800003333",expire:"2026-12-31"},
 st3:{storeName:"老街面馆",phone:"13700004444",expire:"2027-06-30"}};
var DEMO_DEFAULT_PASSHASH="h:fc83f5dc"; /* 种子演示店出厂默认密码哈希，非真实自设密码 */
function demoArr(k){return Array.isArray(S[k])?S[k]:[]}
function isDemoMember(m){
 if(!m)return false;
 if(String(m.phone||"").indexOf("****")>=0)return true;
 return /^HY100000(0[1-9]|1[0-2])$/.test(String(m.cardNo||""))}
function isSeedDish(d){return !!d&&DEMO_SEED_DISHES[d.id]===d.name}
function isSeedTable(t){
 if(!t)return false;
 var m=/^A([1-8])$/.exec(t.name||"");
 if(m)return t.area==="一楼大厅"&&t.type===(+m[1]%3?"散台":"圆桌");
 if(/^B[1-4]包间$/.test(t.name||""))return t.area==="二楼包间"&&t.type==="包间";
 if(/^C[1-3]$/.test(t.name||""))return t.area==="露台区"&&t.type==="卡座";
 if(/^吧[1-3]$/.test(t.name||""))return t.area==="吧台区"&&t.type==="吧台";
 return false}
function isSeedPrinter(p){return !!p&&DEMO_SEED_PRINTERS[p.name]===p.ip}
function isSeedPerson(p){
 if(!p||p.id==="me")return false;
 if(DEMO_SEED_PEOPLE[p.id]&&DEMO_SEED_PEOPLE[p.id]===p.name)return true;
 return /^p\d+_\d+$/.test(p.id||"")&&/^员工\d+-\d+$/.test(p.name||"")}
function dangerLoginPersonName(){
 /* 只认登录账号自己的名字（资料名/联系人），不认集团联系人，避免把种子人员误留 */
 try{var x=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
  if(x)return (x.profile&&x.profile.name)||x.contact||x.ownerName||"";
  return ""}catch(e){return ""}}
function isSeedStoreAcct(x){
 var s=x&&DEMO_SEED_STORES[x.id];
 return !!s&&x.storeName===s.storeName
  &&(x.phone===s.phone||x.account===s.phone)}
function storeHasRealAuth(x){
 if(!x)return false;
 if(x.license||x.cloudLicense||x.licRequired||x.cloudLicRequired)return true;
 if(x.passHash&&x.passHash!==DEMO_DEFAULT_PASSHASH&&!x._defaultPass
  &&x.passHash!=="server-verified")return true;
 return false}
function isSeedGroup(g){
 return !!g&&g.id==="g1"&&g.name==="川香餐饮集团"&&g.phone==="13800002222"}
function dangerState(){
 if(S.formalBiz)return "formal";
 if(S.afterFullReset)return "reset";
 if(S._demoClearedV1)return "cleared";
 return "demo"}
function dangerStatusText(){
 return {demo:"演示状态",cleared:"已清除演示",formal:"已正式营业",
  reset:"已完全重置待恢复演示"}[dangerState()]}
function dangerAuditEnsure(){
 if(!Array.isArray(S.dangerAudit))S.dangerAudit=[];
 return S.dangerAudit}
function dangerAuditAdd(op,account,count){
 dangerAuditEnsure().unshift({t:localToday()+" "+nowT(),
  account:account||"",op:op,count:count||0});
 S.dangerAudit=S.dangerAudit.slice(0,100)}
function dangerAuthEnsure(){
 if(!S.dangerAuth||typeof S.dangerAuth!=="object")
  S.dangerAuth={fails:0,lockUntil:0};
 return S.dangerAuth}
function dangerLockLeftMs(){
 var a=dangerAuthEnsure();
 return Math.max(0,(a.lockUntil||0)-Date.now())}
function dangerLockText(){
 var ms=dangerLockLeftMs();
 if(!ms)return "";
 var s=Math.ceil(ms/1000);
 return "认证已锁定，还剩 "+Math.floor(s/60)+" 分 "+(s%60)
  +" 秒，锁定期间正确密码也不能执行。"}
function dangerIdentity(){
 var g=(typeof currentGroup==="function")?currentGroup():null;
 var ms=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 if(g&&!ms)return{kind:"group",account:g.phone||"",group:g,
  hasPass:!!g.pass,
  verify:function(pw){var ok=!!g.pass&&passVerify(pw,g.pass);if(ok&&pwNeedsUpgrade(g.pass)){g.pass=passHash(pw);save()}return ok}};
 var x=ms||((typeof currentStore==="function")?currentStore():null);
 if(!x)return null;
 return{kind:"merchant",account:x.account||"",store:x,
  hasPass:!!x.passHash&&x.passHash!=="server-verified",
  verify:function(pw){
   var ok=!!x.passHash&&x.passHash!=="server-verified"
    &&merchantPassVerify(String(x.merchantId),pw,x.passHash);
   if(ok&&pwNeedsUpgrade(x.passHash)){x.passHash=merchantPassHash(String(x.merchantId),pw);save()}
   return ok}}}
/* 认证：账号必须与当前登录账号一致，密码按现有哈希校验。
   连续错 5 次锁定 5 分钟（计数/锁定持久化，刷新绕不过）；成功一次清零。 */
function dangerVerifyAuth(account,pw){
 var left=dangerLockLeftMs();
 if(left)return{ok:false,locked:true,msg:dangerLockText()};
 var id=dangerIdentity();
 if(!id||!id.account)return{ok:false,msg:"没找到当前登录账号，先重新登录"};
 if(!id.hasPass)return{ok:false,
  msg:"当前账号还没设置登录密码，先设置登录密码再操作"};
 var acc=typeof normLoginId==="function"?normLoginId(account)
  :String(account||"").replace(/\s+/g,"");
 var a=dangerAuthEnsure();
 if(acc!==id.account||!id.verify(pw||"")){
  a.fails=(a.fails||0)+1;
  if(a.fails>=5){a.lockUntil=Date.now()+5*60000;a.fails=0;
   flushSave();
   return{ok:false,locked:true,
    msg:"账号或密码不对，已连续错 5 次，认证锁定 5 分钟"}}
  flushSave();
  return{ok:false,msg:"账号或密码不对（连续错 "+a.fails+" 次，错 5 次锁定 5 分钟）"}}
 a.fails=0;a.lockUntil=0;flushSave();
 return{ok:true,account:id.account}}
function dangerAuthFieldsHtml(){
 var id=dangerIdentity();
 var lock=dangerLockText();
 return '<div class="cols" style="margin-top:12px">'
  +'<label class="f"><span>当前账号</span><input id="dg-account" autocomplete="username" placeholder="输入当前登录账号" aria-label="当前账号"></label>'
  +'<label class="f"><span>账号密码</span><input id="dg-pass" type="password" autocomplete="current-password" placeholder="输入登录密码" aria-label="账号密码"></label></div>'
  +(id&&id.account?'<p class="muted">当前登录账号：'+esc(id.account)+'</p>':"")
  +(lock?'<p style="color:#c0392b" id="dg-lock">'+esc(lock)+'</p>':"")}
function dangerBackupHtml(){
 return '<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:12px">'
  +'<button class="btn" data-act="backup-export">先导出备份（不含会员）</button>'
  +'<label class="switch"><input type="checkbox" id="dg-backup-ok"> 我已备份或不需要备份</label></div>'}
function dangerReadAuth(){
 var acc=(($ ("#dg-account")||{}).value||"");
 var pw=(($ ("#dg-pass")||{}).value||"");
 return dangerVerifyAuth(acc,pw)}
function dangerBackupChecked(){
 return !!(($ ("#dg-backup-ok")||{}).checked)}
function dangerThemeDefault(){
 return{primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",
  border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,
  shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",
  bgOpacity:0.35,bgBlur:0,glassStyle:"frost",glassBlur:18,glassAlpha:58,
  iconShape:"round",iconScale:100,glassBtn:true,glassIcon:true,
  perfMode:"auto",shineFx:true,
  dishHover:{on:true,preset:"rainbow",
   colors:["#ff3b30","#ff9500","#ffcc00","#34c759","#00c7be","#007aff",
    "#5856d6","#af52de","#ff2d55"]}}}
function demoCustomCount(){
 var n=0,t=S.theme||{},d=dangerThemeDefault();
 ["primary","accent","side","bg","border","text","muted"].forEach(function(k){
  if(t[k]&&t[k]!==d[k])n++});
 if(S.brand&&S.brand.textTpl&&S.brand.textTpl!=="none")n++;
 if(S.brand&&S.brand.name==="川香小馆")n++;
 if(S.customLabels&&((S.customLabels.modules
   &&Object.keys(S.customLabels.modules).length)
  ||(S.customLabels.buttons
   &&Object.keys(S.customLabels.buttons).length)))n++;
 return n}
function demoSettingsCount(){
 var n=0;
 if(S.store&&S.store.name==="川香小馆")n++;
 if(S.smsAccount&&(S.smsAccount.balance||S.smsAccount.totalRecharged))n++;
 if(demoArr("applications").some(isDemoApplication))n++;
 return n}
function isDemoApplication(a){
 if(!a)return false;
 var phones=["13800002222","13800003333","13700004444"];
 var names=["川香小馆（总店）","川香小馆（二店）","老街面馆","川香餐饮集团"];
 return phones.indexOf(a.phone)>=0||names.indexOf(a.storeName)>=0
  ||names.indexOf(a.name)>=0}
function demoAuthCount(){
 var cur=(typeof currentStore==="function")?currentStore():null;
 var cg=(typeof currentGroup==="function")?currentGroup():null;
 var n=demoArr("storeAccounts").filter(function(x){
  return isSeedStoreAcct(x)&&(!cur||x.id!==cur.id)&&!storeHasRealAuth(x)}).length;
 n+=demoArr("groups").filter(function(g){
  return isSeedGroup(g)&&(!cg||g.id!==cg.id)&&!g.pass}).length;
 if(cur&&isSeedStoreAcct(cur)&&!cur.license&&!cur.cloudLicense
  &&cur.expire===DEMO_SEED_STORES[cur.id].expire)n++;
 return n}
function demoPeopleCount(){
 var keepName=dangerLoginPersonName();
 var people=(S.comm&&Array.isArray(S.comm.people))?S.comm.people:[];
 return people.filter(function(p){
  return isSeedPerson(p)&&p.name!==keepName}).length}
function demoClearStats(){
 var dl=(S.delivery&&Array.isArray(S.delivery.orders))?S.delivery.orders:[];
 var bk=(S.bakery&&Array.isArray(S.bakery.reservations))?S.bakery.reservations:[];
 var stockRec=demoArr("stockLedger").length+demoArr("purchaseOrders").length
  +demoArr("inboundDocs").length+demoArr("countSheets").length
  +demoArr("transfers").length+demoArr("issueSheets").length
  +demoArr("stockCloses").length+demoArr("semiJobs").length
  +((S.supply&&Array.isArray(S.supply.orders))?S.supply.orders.length:0);
 var logN=demoArr("logs").length+demoArr("accountOps").length
  +((S.sec&&Array.isArray(S.sec.events))?S.sec.events.length:0)
  +demoArr("couponLog").length+demoArr("couponUseLog").length
  +demoArr("couponVerifyLog").length+demoArr("groupBuyLog").length
  +demoArr("callLogs").length+demoArr("inviteLogs").length
  +demoArr("riskLogs").length+demoArr("reclaimLogs").length
  +demoArr("waiterSync").length+demoArr("reviews").length
  +demoArr("douyinQueue").length
  +((S.wechat&&Array.isArray(S.wechat.pushLog))?S.wechat.pushLog.length:0);
 var seedTpl=demoArr("promos").filter(function(x){return DEMO_SEED_PROMOS.indexOf(x.name)>=0}).length
  +demoArr("coupons").filter(function(x){return DEMO_SEED_COUPONS.indexOf(x.name)>=0}).length
  +demoArr("memberPromos").filter(function(x){return DEMO_SEED_MEMBER_PROMOS.indexOf(x.name)>=0}).length;
 return [
  ["演示菜品",demoArr("dishes").filter(isSeedDish).length],
  ["演示桌台",demoArr("tables").filter(isSeedTable).length],
  ["占用桌台（自建桌恢复空闲）",demoArr("tables").filter(function(t){
    return !isSeedTable(t)
     &&(t.status!=="free"||(t.order&&t.order.length)||t.link)}).length],
  ["演示打印机",demoArr("printers").filter(isSeedPrinter).length],
  ["演示人员",demoPeopleCount()],
  ["演示授权（集团/门店/到期）",demoAuthCount()],
  ["演示系统设置（恢复默认）",demoSettingsCount()],
  ["演示自定义设置（恢复默认黑金）",demoCustomCount()],
  ["账单",demoArr("bills").length],
  ["预订",demoArr("reservations").length+bk.length],
  ["挂单",demoArr("holds").length],
  ["排队 / 等位",demoArr("queue").length+demoArr("waitCall").length+demoArr("resWaitlist").length],
  ["演示会员",demoArr("members").filter(isDemoMember).length],
  ["会员流水",demoArr("memberLedger").length],
  ["有库存数量的原料（清零）",demoArr("inventory").filter(function(i){
    return (i.qty||0)>0||(i.loss||0)>0||(i.batches&&i.batches.length)}).length],
  ["库存流水 / 采购验收等记录",stockRec],
  ["外卖订单",dl.length],
  ["交班 / 日结 / 支付记录",demoArr("handovers").length+demoArr("dayCloses").length+demoArr("payRecords").length],
  ["打印队列 / 记录 / 故障",demoArr("printQueue").length+demoArr("printRecords").length+demoArr("printFaults").length],
  ["日志 / 操作记录",logN],
  ["种子活动 / 优惠券模板",seedTpl],
  ["短信演示充值 / 队列",demoArr("smsRecharges").length+demoArr("smsQueue").length],
  ["演示终端",demoArr("terminals").length]]}
function demoClearTotal(){
 return demoClearStats().reduce(function(n,r){return n+r[1]},0)}
/* 演示系统设置恢复默认：支付商户号/密钥、真实对接凭据、用户录音/自定义语音名、
   管理员授权码、市别绑定一律保留；种子店名清掉，用户改过的真实店名/电话/地址保留。 */
function resetDemoSystemSettings(){
 var seedSt=seed();
 if(S.store&&S.store.name==="川香小馆")S.store.name="";
 if(S.store){
  if(S.store.joinPoints===100)S.store.joinPoints=100;
  if(S.store.tableQr&&S.store.tableQr.title==="扫码点餐"
   &&S.store.tableQr.template==="blackgold")
   S.store.tableQr=JSON.parse(JSON.stringify(seedSt.store.tableQr))}
 var keepVoice=null;
 if(S.settings&&S.settings.voice){
  var v=S.settings.voice;
  keepVoice={recordings:v.recordings||[],customNames:v.customNames||{},
   customCats:v.customCats||{},exportKeys:v.exportKeys||[],
   activeRecordingId:v.activeRecordingId||"",
   systemVoiceURI:v.systemVoiceURI||"",
   systemVoiceName:v.systemVoiceName||"",
   systemVoiceLang:v.systemVoiceLang||""}}
 var keepSettings={};
 if(S.settings){
  ["serviceLink","serviceMeeting","serviceQr","weatherCity"].forEach(function(k){
   if(S.settings[k])keepSettings[k]=S.settings[k]})}
 S.settings=JSON.parse(JSON.stringify(seedSt.settings));
 Object.keys(keepSettings).forEach(function(k){S.settings[k]=keepSettings[k]});
 if(keepVoice)Object.assign(S.settings.voice,keepVoice);
 if(typeof bizSettings==="function"){
  S.settings.biz={openTime:"09:00",closeTime:"22:00",serviceFeePct:0,
   roundMode:"none",autoClearTable:true,autoPrintBill:true,
   defaultPeople:2,defaultDeposit:0,stockWarn:true,reserveRemindMin:120}}
 if(S.priceCfg){
  var markets=S.priceCfg.markets;
  S.priceCfg={decimals:2,activityOn:true,groupOn:true,specOn:true,
   marketOn:false,lunchStart:"10:30",lunchEnd:"14:00",dinnerStart:"17:00",
   dinnerEnd:"21:00",nightStart:"21:00",nightEnd:"02:00",
   packOn:true,packPer:"item",taxRate:0,taxIncluded:true,
   minQtyOn:true,maxQtyOn:true,priceOrder:"activity-market-spec-base",
   memberStack:true,roundPrice:"none",showMemberPrice:true,
   showBasePrice:true};
  if(Array.isArray(markets)&&markets.length)S.priceCfg.markets=markets}
 if(S.checkoutCfg){
  var mgr=S.checkoutCfg.managerCode||"";
  S.checkoutCfg={allowCombo:true,allowSplit:true,allowAA:true,
   allowFree:true,allowCredit:true,allowPoints:true,pointsPerYuan:100,
   pointsMaxPct:50,allowPrepaid:false,allowInvoice:true,
   minDiscount:0,managerCode:mgr,freeNeedReason:true,creditNeedName:true,
   creditLimit:0,cashRequireReceived:false,defaultPrint:true,
   defaultCopies:1,defaultDrawer:true,roundDefault:"biz",
   serviceFeeBase:"subtotal",
   payMethods:"微信,支付宝,现金,刷卡,签单,挂账,团购验券,会员余额,免单"}}
 var cur=(typeof currentStore==="function")?currentStore():null;
 var licOn=!!(cur&&(cur.license||cur.licRequired||cur.cloudLicense
  ||cur.cloudLicRequired));
 S.expiryCfg={remind30:true,remind7:true,remind1:true,
  autoDisable:true,graceDays:licOn?0:(S.expiryCfg?S.expiryCfg.graceDays||0:0)};
 S.cleanup={enabled:true,keepDays:30,lastRun:"",lastCount:0};
 /* 微信/抖音：有真实凭据保留；只有演示默认配置时恢复默认 */
 if(S.wechat&&!S.wechat.miniAppId&&!S.wechat.mpAppId
  &&!S.wechat.miniSecret&&!S.wechat.mpSecret)
  S.wechat={miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",
   tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]};
 if(S.douyin&&!S.douyin.appId&&!S.douyin.secret&&!S.douyin.account)
  S.douyin={appId:"",secret:"",account:"",autoPublish:true,
   publishTime:"11:30",template:"{店名} 扫码点餐",autoActivity:true,
   coupon:20,leads:true};
 S.smsAccount={balance:0,totalRecharged:0,totalUsed:0};
 if(S.backupMail&&!S.backupMail.enabled&&!S.backupMail.email)
  S.backupMail={enabled:false,email:"",freq:"daily",time:"23:30",
   weekday:1,method:"draft",apiUrl:"",openedBy:"",openedAt:"",
   lastSent:"",lastStatus:""}}
/* 演示自定义设置恢复默认黑金：用户上传 logo、自改品牌名保留（不在这里动）。 */
function resetDemoCustomSettings(){
 var brandName=(S.brand&&S.brand.name&&S.brand.name!=="川香小馆")
  ?S.brand.name:"";
 var maint=(S.sysBrand&&S.sysBrand.maint)||"";
 var hqPhone=S.sysBrand?S.sysBrand.hqPhone:undefined,
  hqWechat=S.sysBrand?S.sysBrand.hqWechat:undefined,
  hqQr=S.sysBrand?S.sysBrand.hqQr:undefined;
 S.brand={name:brandName,slogan:"",font:"serif",tone:"elegant",welcome:"",
  textTpl:"none",textTplSize:100,nameSize:27,nameColor:"",style:"default"};
 S.theme=dangerThemeDefault();
 S.customLabels={modules:{},buttons:{}};
 S.topLayout={order:[],sizes:{}};
 S.moduleLayout={order:[],sizes:{},iconSizes:{}};
 S.buttonLayout={order:[],sizes:{},iconSizes:{}};
 S.cardSizes={dish:{},table:{}};
 S.sysBrand={name:"点食成金",sub:"收银点餐系统",maint:maint,
  hqPhone:hqPhone,hqWechat:hqWechat,hqQr:hqQr};
 if(typeof applyTheme==="function")try{applyTheme()}catch(e){}
 if(typeof applyBrand==="function")try{applyBrand()}catch(e){}}
function cleanPrinterRefs(removedIds){
 if(!removedIds.length)return;
 function bad(id){return removedIds.indexOf(id)>=0}
 if(S.printCfg)["defaultFront","defaultKitchen","backupFront",
  "backupKitchen"].forEach(function(k){
   if(bad(S.printCfg[k]))S.printCfg[k]=""});
 if(S.ticketCfg)Object.keys(S.ticketCfg).forEach(function(k){
  var tc=S.ticketCfg[k];
  if(tc&&bad(tc.printerId))tc.printerId=""});
 if(S.delivery&&S.delivery.printer
  &&bad(S.delivery.printer.printerId))
  S.delivery.printer.printerId=""}
function cleanCommRefs(removedIds){
 if(!S.comm||!removedIds.length)return;
 var c=S.comm;
 function keep(id){return removedIds.indexOf(id)<0}
 c.groups=(c.groups||[]).filter(function(g){
  g.members=(g.members||[]).filter(keep);
  g.admins=(g.admins||[]).filter(keep);
  if(!keep(g.owner))g.owner="me";
  return g.members.length>0||g.id==="gall"});
 Object.keys(c.msgs||{}).forEach(function(k){
  if(k.indexOf("p:")===0&&!keep(k.slice(2))){delete c.msgs[k];return}
  c.msgs[k]=(c.msgs[k]||[]).filter(function(m){return keep(m.from)});
  c.msgs[k].forEach(function(m){
   m.readBy=(m.readBy||[]).filter(keep);
   m.at=(m.at||[]).filter(keep)})});
 c.contactGroups=(c.contactGroups||[]).map(function(g){
  g.members=(g.members||[]).filter(keep);return g})
  .filter(function(g){return g.members.length>0});
 c.tasks=(c.tasks||[]).filter(function(t){
  return keep(t.from)||(t.to||[]).some(keep)}).map(function(t){
  t.to=(t.to||[]).filter(keep);
  t.doneBy=(t.doneBy||[]).filter(keep);return t});
 c.attend=(c.attend||[]).filter(function(a){return keep(a.personId)});
 c.approvals=(c.approvals||[]).filter(function(a){return keep(a.personId)});
 c.shifts=(c.shifts||[]).filter(function(a){return keep(a.personId)})}
/* 执行清除（认证已在确认窗完成）；正式营业后直接调用被拒。 */
function executeClearDemo(account,noAudit){
 if(!canClearDemoData()){toast("当前职务没有清除演示数据的权限");return -1}
 if(S.formalBiz){toast("已正式营业，不能再清除演示数据");return -1}
 var total=demoClearTotal();
 /* 演示菜品/分类：只删种子 id+种子名，自建与改名保留 */
 S.dishes=demoArr("dishes").filter(function(d){return !isSeedDish(d)});
 var usedCats={};S.dishes.forEach(function(d){usedCats[d.cat]=1});
 S.cats=demoArr("cats").filter(function(c){
  return DEMO_SEED_CATS.indexOf(c)<0||usedCats[c]});
 /* 演示桌台/区域/类型：只删种子组合，自建保留并恢复空闲 */
 S.tables=demoArr("tables").filter(function(t){return !isSeedTable(t)});
 S.tables.forEach(function(t){
  t.status="free";t.order=[];t.people=0;t.deposit=0;t.waiter="";
  t.openedAt="";t.openedAtISO="";t.memberId="";t.member="";t.link="";
  t.paidAt="";t.prebillAt="";t.prebillSig="";t.reserveId="";
  t.reservationId=""});
 var usedAreas={},usedTypes={};
 S.tables.forEach(function(t){usedAreas[t.area]=1;usedTypes[t.type]=1});
 S.areas=demoArr("areas").filter(function(a){
  return DEMO_SEED_AREAS.indexOf(a)<0||usedAreas[a]});
 S.types=demoArr("types").filter(function(t){
  return DEMO_SEED_TYPES.indexOf(t.name)<0||usedTypes[t.name]});
 /* 演示打印机：名称+IP 都对上才删，悬空绑定清掉 */
 var removedPrinters=demoArr("printers").filter(isSeedPrinter)
  .map(function(p){return p.id});
 S.printers=demoArr("printers").filter(function(p){return !isSeedPrinter(p)});
 cleanPrinterRefs(removedPrinters);
 /* 演示人员：种子人员删，当前登录人与自加人员、角色模板保留 */
 if(S.comm&&Array.isArray(S.comm.people)){
  var keepName=dangerLoginPersonName();
  var removedPeople=S.comm.people.filter(function(p){
   return isSeedPerson(p)&&p.name!==keepName}).map(function(p){return p.id});
  S.comm.people=S.comm.people.filter(function(p){
   return removedPeople.indexOf(p.id)<0});
  if(!S.comm.people.some(function(p){return p.id==="me"}))
   S.comm.people.unshift({id:"me",name:keepName||"罗夏",nick:keepName||"罗夏",
    store:"",dept:"",title:currentRoleName(),phone:"",sign:"",avatar:"",
    color:"#141519",online:true,admin:true});
  cleanCommRefs(removedPeople)}
 /* 演示授权：种子集团/门店删（当前登录/真实授权保留），演示到期清掉 */
 var cur=(typeof currentStore==="function")?currentStore():null;
 var cg=(typeof currentGroup==="function")?currentGroup():null;
 S.storeAccounts=demoArr("storeAccounts").filter(function(x){
  if(!isSeedStoreAcct(x))return true;
  if(cur&&x.id===cur.id)return true;
  return storeHasRealAuth(x)});
 S.groups=demoArr("groups").filter(function(g){
  if(!isSeedGroup(g))return true;
  if(cg&&g.id===cg.id)return true;
  return !!g.pass});
 var groupIds={};S.groups.forEach(function(g){groupIds[g.id]=1});
 S.storeAccounts.forEach(function(x){
  if(x.groupId&&!groupIds[x.groupId])x.groupId="";
  if(isSeedStoreAcct(x)&&cur&&x.id===cur.id
   &&!x.license&&!x.cloudLicense
   &&x.expire===DEMO_SEED_STORES[x.id].expire){
   x.expire="";x.remindLoggedFor="";x.autoDisabledFor=""}});
 S.groups.forEach(function(g){
  if(g.syncStores)Object.keys(g.syncStores).forEach(function(k){
   if(Array.isArray(g.syncStores[k]))
    g.syncStores[k]=g.syncStores[k].filter(function(id){
     return S.storeAccounts.some(function(x){return x.id===id})})})});
 if(!S.storeAccounts.some(function(x){return x.id===S.currentStoreId}))
  S.currentStoreId=cur?cur.id:(S.storeAccounts[0]||{}).id;
 if(S.account&&S.account.role==="group"
  &&!S.groups.some(function(g){return g.id===S.account.groupId}))
  S.account={role:"merchant",groupId:""};
 S.applications=demoArr("applications").filter(function(a){
  return !isDemoApplication(a)});
 /* 交易 / 营业记录全清 */
 ["bills","holds","queue","waitCall","resWaitlist","reservations","memberLedger",
  "logs","accountOps","terminals","waiterSync","printQueue","printRecords",
  "printFaults","handovers","handoversArchive","dayCloses","dayLockedDates","payRecords","payRecordsArchive","logsArchive","couponLog","couponUseLog",
  "couponVerifyLog","groupBuyLog","callLogs","inviteLogs","riskLogs",
  "reclaimLogs","reserveTasks","reviews","douyinQueue","fastCart",
  "stockLedger","purchaseOrders","inboundDocs","countSheets","transfers",
  "issueSheets","stockCloses","semiJobs","smsQueue","smsRecharges"
 ].forEach(function(k){S[k]=[]});
 if(S.delivery&&typeof S.delivery==="object"){S.delivery.orders=[];S.delivery.seq=1}
 if(S.bakery&&typeof S.bakery==="object"){S.bakery.reservations=[];S.bakery.batches=[]}
 if(S.supply&&typeof S.supply==="object")S.supply.orders=[];
 if(S.wechat&&typeof S.wechat==="object")S.wechat.pushLog=[];
 if(S.sec&&typeof S.sec==="object")S.sec.events=[];
 if(S.gap2&&typeof S.gap2==="object")
  ["locks","shopCards","giftPacks","splitTables","transferDish","cold",
   "marinate","blindRecords","freezeRecords"].forEach(function(k){S.gap2[k]=[]});
 if(S.gap2&&typeof S.gap2==="object")S.gap2.credit={};
 if(S.gap3&&typeof S.gap3==="object")
  ["reviews","stallOrders","banquetSplit"].forEach(function(k){S.gap3[k]=[]});
 if(S.assetStock&&typeof S.assetStock==="object")
  Object.keys(S.assetStock).forEach(function(k){S.assetStock[k]=0});
 S.stockOpening={};
 S.members=demoArr("members").filter(function(m){return !isDemoMember(m)});
 var seedCustIds=["cf1","cf2","cf3"];
 var seedCustPhones=["13800002222","139****6666","13700004444","13500001111",
  "13600002222","13700003333","13800004444","13900005555","13100006666","13200007777"];
 S.custFiles=demoArr("custFiles").filter(function(c){
  return seedCustIds.indexOf(c.id)<0&&seedCustPhones.indexOf(c.phone)<0});
 S.salesTargets=demoArr("salesTargets").filter(function(x){
  return !(x.name==="小王"&&x.target===30000)
   &&!(x.name==="小李"&&x.target===25000)
   &&!(x.name==="小张"&&x.target===20000)});
 demoArr("inventory").forEach(function(i){
  i.qty=0;i.loss=0;i.batches=[];i.expire=""});
 S.promos=demoArr("promos").filter(function(x){return DEMO_SEED_PROMOS.indexOf(x.name)<0});
 S.promos.forEach(function(x){x.used=0;x.claimed=0;x.revenue=0;x.sold=0;
  x.discountTotal=0;x.todayUsed=0;x.todayDate=""});
 S.coupons=demoArr("coupons").filter(function(x){return DEMO_SEED_COUPONS.indexOf(x.name)<0});
 S.coupons.forEach(function(x){x.issued=0;x.used=0});
 S.memberPromos=demoArr("memberPromos").filter(function(x){
  return DEMO_SEED_MEMBER_PROMOS.indexOf(x.name)<0});
 /* 演示系统设置 / 自定义设置恢复默认 */
 resetDemoSystemSettings();
 resetDemoCustomSettings();
 if(!S.seq||typeof S.seq!=="object")S.seq={};
 S.seq.bill=1001;S.seq.queue=1;S.seq.hold=1;S.seq.waitCall=1;
 S.demoFillV1=true;S._demoClearedV1=1;S._mktSeeded=1;S._mktSeeded2=1;
 S._seedPromoOffV1=1;S._stockSeeded=1;S.reserveV2Seeded=true;
 if(typeof curTable!=="undefined")curTable=null;
 if(!noAudit)dangerAuditAdd("一键清除演示数据",account,total);
 return total}
function demoClearConfirm(){
 if(!canClearDemoData()){toast("当前职务没有清除演示数据的权限");return}
 if(S.formalBiz){toast("已正式营业，不能再清除演示数据");return}
 var rows=demoClearStats();
 var total=rows.reduce(function(n,r){return n+r[1]},0);
 showModal('<h2>一键清除演示数据？</h2>'
  +'<p>将清除以下演示 / 测试数据，共 <b>'+total+'</b> 条：</p>'
  +'<div style="line-height:1.9;max-height:38vh;overflow:auto">'
  +rows.map(function(r){return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:3px 0"><span>'+esc(r[0])+'</span><b>'+r[1]+'</b></div>'}).join("")
  +'</div>'
  +'<p style="margin-top:12px">演示菜品、演示桌台、演示打印机、演示人员、演示授权会删掉，演示系统设置和演示自定义设置恢复默认（黑金）。</p>'
  +'<p><b>保留：</b>用户自建的菜品、桌台、打印机、人员，真实会员，账号授权、真实凭据和自己改的店名/logo/录音。</p>'
  +'<p class="muted">注意：已营业的真实账单、预订和库存数量也会被清掉，不能恢复。怕误删，先导出备份再清。</p>'
  +dangerBackupHtml()
  +dangerAuthFieldsHtml()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="demo-clear-do">确认清除演示数据</button></div>',true)}
function doClearDemoData(){
 if(!dangerBackupChecked()){toast("先勾选「我已备份或不需要备份」");return 0}
 var auth=dangerReadAuth();
 if(!auth.ok){toast(auth.msg);return 0}
 var total=executeClearDemo(auth.account);
 if(total<0)return 0;
 closeModal();flushSave();render();
 toast("演示数据已清除，共 "+total+" 条；自建菜品桌台打印机人员、真实会员和授权都保留");
 return total}
/* ---------- 正式营业 ---------- */
function executeFormal(account,clearFirst){
 if(!canClearDemoData()){toast("当前职务没有正式营业的权限");return false}
 if(S.formalBiz){toast("已经正式营业");return false}
 var cleared=0;
 if(clearFirst){
  cleared=executeClearDemo(account,true);
  if(cleared<0)return false}
 S.formalBiz=true;
 S.formalBizAt=localToday()+" "+nowT();
 S.afterFullReset=false;
 dangerAuditAdd(clearFirst?"先清除演示数据并正式营业":"正式营业",
  account,cleared);
 return true}
function formalBizConfirm(){
 if(!canClearDemoData()){toast("当前职务没有正式营业的权限");return}
 if(S.formalBiz){toast("已经正式营业");return}
 var total=demoClearTotal();
 var h='<h2>正式营业？</h2>'
  +'<p>正式营业后，「一键清除演示数据」「正式营业」「恢复演示数据」按钮都会隐藏，刷新、重开、升级后也不再出现，不能再清演示数据。</p>';
 if(total>0){
  h+='<p style="color:#c0392b"><b>还有 '+total+' 条演示数据没清。</b>直接正式营业会把演示数据留下来一起营业。</p>'
   +dangerBackupHtml()
   +dangerAuthFieldsHtml()
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn" data-act="formal-direct-do">直接正式营业</button>'
   +'<button class="btn pri big" data-act="formal-clear-do">先清除演示数据并正式营业</button></div>'}
 else{
  h+='<p>演示数据已清完。确认正式营业吗？</p>'
   +dangerAuthFieldsHtml()
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="formal-direct-do">确认正式营业</button></div>'}
 showModal(h,true)}
function doFormalBiz(clearFirst){
 if(clearFirst&&!dangerBackupChecked()){
  toast("先勾选「我已备份或不需要备份」");return false}
 var auth=dangerReadAuth();
 if(!auth.ok){toast(auth.msg);return false}
 if(!executeFormal(auth.account,clearFirst))return false;
 closeModal();flushSave();render();
 toast("已正式营业，清除演示数据按钮已隐藏");
 return true}
/* ---------- 完全重置 / 恢复演示数据 ---------- */
function dangerPreservedShell(){
 var cur=(typeof currentStore==="function")?currentStore():null;
 var cg=(typeof currentGroup==="function")?currentGroup():null;
 return{store:cur?JSON.parse(JSON.stringify(cur)):null,
  group:cg?JSON.parse(JSON.stringify(cg)):null,
  account:S.account?JSON.parse(JSON.stringify(S.account)):null,
  currentStoreId:S.currentStoreId,
  audit:dangerAuditEnsure().slice(),
  dangerAuth:JSON.parse(JSON.stringify(dangerAuthEnsure())),
  seedLoginReset:S._seedLoginResetV1||1,
  rev:S._rev||0,role:(S.sec&&S.sec.role)||""}}
function dangerRestoreShell(keep,ns,keepAllGroupStores){
 if(keep.store){
  var idx=-1;
  ns.storeAccounts.forEach(function(x,i){if(x.id===keep.store.id)idx=i});
  if(idx>=0)ns.storeAccounts[idx]=keep.store;
  else if(keepAllGroupStores)ns.storeAccounts.unshift(keep.store);
  else ns.storeAccounts=[keep.store];
  ns.currentStoreId=keep.store.id}
 if(keep.group){
  var gi=-1;
  ns.groups.forEach(function(g,i){if(g.id===keep.group.id)gi=i});
  if(gi>=0)ns.groups[gi]=keep.group;
  else ns.groups.unshift(keep.group)}
 ns.account=keep.account||{role:"merchant",groupId:""};
 if(ns.account.role==="group"
  &&!ns.groups.some(function(g){return g.id===ns.account.groupId}))
  ns.account={role:"merchant",groupId:""};
 ns.dangerAudit=keep.audit;
 ns.dangerAuth=keep.dangerAuth;
 ns._seedLoginResetV1=keep.seedLoginReset;
 ns._rev=keep.rev;
 if(keep.role){if(!ns.sec)ns.sec={};ns.sec.role=keep.role}
 return ns}
function executeFullReset(account){
 if(!canClearDemoData()){toast("当前职务没有完全重置的权限");return false}
 var keep=dangerPreservedShell();
 var ns=seed();
 /* 空白初始：业务数据全空，系统/自定义恢复默认黑金，店名空白 */
 ["dishes","cats","tables","areas","types","printers","members","bills",
  "holds","queue","fastCart","memberLedger","coupons","promos","inventory",
  "reservations","logs","terminals","accountOps","applications",
  "memberPromos","custFiles","salesTargets","handovers","handoversArchive","dayCloses","dayLockedDates",
  "payRecords","payRecordsArchive","logsArchive","printQueue","printRecords","printFaults","waiterSync",
  "stockLedger","purchaseOrders","inboundDocs","countSheets","transfers",
  "issueSheets","stockCloses","semiJobs","smsQueue","smsRecharges",
  "douyinQueue","waitCall","resWaitlist","couponLog","couponUseLog",
  "couponVerifyLog","groupBuyLog","callLogs","inviteLogs","riskLogs",
  "reclaimLogs","reserveTasks","reviews"].forEach(function(k){ns[k]=[]});
 ns.store={name:"",phone:"",address:"",mode:"正餐+快餐",slogan:"",logo:"",
  qr:"",memberLink:"",orderLink:"",joinPoints:100,joinCoupon:10,
  joinCouponThreshold:50,
  tableQr:{template:"blackgold",size:"standard",title:"扫码点餐",sub:"",
   showSlogan:false,showPerk:true,showPhone:false}};
 ns.smsAccount={balance:0,totalRecharged:0,totalUsed:0};
 ns.wechat={miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",mpToken:"",
  tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]};
 ns.douyin={appId:"",secret:"",account:"",autoPublish:true,
  publishTime:"11:30",template:"{店名} 扫码点餐",autoActivity:true,
  coupon:20,leads:true};
 ns.groups=[];ns.storeAccounts=[];
 ns.seq={bill:1001,queue:1,hold:1,waitCall:1};
 var loginName=keep.store
  ?((keep.store.profile&&keep.store.profile.name)
   ||keep.store.contact||keep.store.ownerName||"罗夏"):"罗夏";
 ns.comm={people:[{id:"me",name:loginName,nick:loginName,store:"",dept:"",
   title:"集团总经理",phone:"",sign:"",avatar:"",color:"#141519",
   online:true,admin:true}],
  groups:[{id:"gall",name:"集团全员群",kind:"all",members:["me"],
   owner:"me",admins:[],notice:"",pinned:""}],
  msgs:{},contactGroups:[],tasks:[],attend:[],approvals:[],shifts:[]};
 ns.formalBiz=false;ns.formalBizAt="";
 ns.afterFullReset=true;
 ns._demoClearedV1=1;ns.demoFillV1=true;ns._mktSeeded=1;ns._mktSeeded2=1;
 ns._seedPromoOffV1=1;ns._stockSeeded=1;ns.reserveV2Seeded=true;
 S=dangerRestoreShell(keep,ns,false);
 /* 当前登录门店若是种子演示店：保留登录壳，清演示到期（真实授权不动） */
 var cur=(typeof currentStore==="function")?currentStore():null;
 if(cur&&isSeedStoreAcct(cur)&&!cur.license&&!cur.cloudLicense
  &&cur.expire===DEMO_SEED_STORES[cur.id].expire){
  cur.expire="";cur.remindLoggedFor="";cur.autoDisabledFor=""}
 if(cur&&cur.groupId
  &&!S.groups.some(function(g){return g.id===cur.groupId}))
  cur.groupId="";
 resetDemoCustomSettings();
 if(typeof curTable!=="undefined")curTable=null;
 dangerAuditAdd("完全重置",account,0);
 return true}
function fullResetConfirm(){
 if(!canClearDemoData()){toast("当前职务没有完全重置的权限");return}
 showModal('<h2>完全重置？</h2>'
  +'<p style="color:#c0392b"><b>本机全部业务数据、会员、菜品、桌台、打印机、人员、系统设置、自定义设置都会清掉，恢复空白，不能恢复。</b></p>'
  +'<p>真实授权、登录账号密码和当前会话保留，不会被清掉。怕误删，先导出备份。</p>'
  +'<p>重置后会出现「恢复演示数据」按钮，这是唯一能恢复演示数据的路。</p>'
  +dangerBackupHtml()
  +'<label class="f" style="margin-top:12px"><span>输入文字：我已经了解必须重置系统</span>'
  +'<input id="dg-phrase" placeholder="我已经了解必须重置系统" aria-label="输入确认文字"></label>'
  +dangerAuthFieldsHtml()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="full-reset-do">确认完全重置</button></div>',true)}
function doFullReset(){
 if(!dangerBackupChecked()){toast("先勾选「我已备份或不需要备份」");return false}
 var phrase=(($ ("#dg-phrase")||{}).value||"");
 if(phrase!=="我已经了解必须重置系统"){
  toast("输入文字不对，要原样输入：我已经了解必须重置系统");return false}
 var auth=dangerReadAuth();
 if(!auth.ok){toast(auth.msg);return false}
 if(!executeFullReset(auth.account))return false;
 closeModal();flushSave();render();
 toast("已完全重置，恢复演示数据按钮已出现");
 return true}
function executeRestoreDemo(account){
 if(!canClearDemoData()){toast("当前职务没有恢复演示数据的权限");return false}
 if(S.formalBiz){toast("已正式营业，不能恢复演示数据");return false}
 if(!S.afterFullReset){
  toast("恢复演示数据只能在完全重置后使用");return false}
 var keep=dangerPreservedShell();
 var ns=seed();
 ns.formalBiz=false;ns.formalBizAt="";ns.afterFullReset=false;
 S=dangerRestoreShell(keep,ns,true);
 /* 当前登录门店若是种子演示店，登录壳已覆盖种子记录，真实授权不被演示覆盖 */
 if(typeof ensureMarketingCfg==="function")try{ensureMarketingCfg()}catch(e){}
 if(typeof ensureStockCfg==="function")try{ensureStockCfg()}catch(e){}
 if(typeof ensureReserveCfg==="function")try{ensureReserveCfg()}catch(e){}
 if(typeof fillReportsMembers==="function")try{fillReportsMembers()}catch(e){}
 if(typeof cxEnsure==="function")try{cxEnsure()}catch(e){}
 resetDemoCustomSettings();
 /* 自定义恢复默认会动品牌名；演示店名恢复为种子店名 */
 if(S.store&&!S.store.name)S.store.name="川香小馆";
 if(typeof curTable!=="undefined")curTable=null;
 dangerAuditAdd("恢复演示数据",account,
  demoArr("dishes").length+demoArr("tables").length);
 return true}
function restoreDemoConfirm(){
 if(!canClearDemoData()){toast("当前职务没有恢复演示数据的权限");return}
 if(S.formalBiz){toast("已正式营业，不能恢复演示数据");return}
 if(!S.afterFullReset){
  toast("恢复演示数据只能在完全重置后使用");return}
 showModal('<h2>恢复演示数据？</h2>'
  +'<p>把完整演示数据装回来：演示菜品、桌台、打印机、人员、会员、账单、预订、库存、日志、演示授权门店，系统与自定义恢复默认。</p>'
  +'<p>真实授权和当前登录保留，不被演示数据覆盖。恢复后「恢复演示数据」按钮消失。</p>'
  +dangerAuthFieldsHtml()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="demo-restore-do">确认恢复演示数据</button></div>',true)}
function doRestoreDemo(){
 var auth=dangerReadAuth();
 if(!auth.ok){toast(auth.msg);return false}
 if(!executeRestoreDemo(auth.account))return false;
 closeModal();flushSave();render();
 toast("演示数据已恢复");
 return true}
/* 数据与备份卡：状态行 + 四个危险按钮 + 最近审计记录 */
function dangerCardHtml(){
 var can=canClearDemoData();
 var h='<p style="margin:10px 0"><b>当前状态：'+dangerStatusText()+'</b>'
  +(S.formalBiz&&S.formalBizAt?' <span class="muted">（'+esc(S.formalBizAt)+'）</span>':"")
  +'</p>';
 if(can){
  h+='<div class="row" style="flex-wrap:wrap;gap:10px">';
  if(!S.formalBiz){
   h+='<button class="btn danger" data-act="demo-clear">一键清除演示数据</button>'
    +'<button class="btn pri" data-act="formal-biz">正式营业</button>';
   if(S.afterFullReset)
    h+='<button class="btn" data-act="demo-restore">恢复演示数据</button>'}
  h+='<button class="btn danger" data-act="full-reset">完全重置</button>'
   +'</div>';
  var audit=dangerAuditEnsure().slice(0,5);
  if(audit.length){
   h+='<div style="margin-top:12px"><b>最近操作记录</b>'
    +audit.map(function(a){
      return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:4px 0">'
       +'<span>'+esc(a.t)+' · '+esc(a.op)+'</span>'
       +'<span class="muted">'+esc(a.account||"")
       +(a.count?' · 清除 '+a.count+' 条':"")+'</span></div>'}).join("")
    +'</div>'}}
 return h}


/* 数据库卡：系统设置数据安全，真路径/大小/图片数/最近备份/立即备份/打开文件夹/保留天数 */
var _brandUnlocked=false;
function brandLocked(){return !_brandUnlocked}
function brandLockAttr(){return brandLocked()?' disabled style="opacity:.55;background:#eee"':''}
function liteMode(){return !!(S.settings&&S.settings.liteMode)}
var LITE_VIEWS=["home","biz","fast","bills","members","store","system","printers"];
function liteAllowed(v){return !liteMode()||LITE_VIEWS.indexOf(v)>=0}
/* 安卓版优化（老公2026-12-21）：集团/预订等高级模块安卓默认不显示，
   首页点「＋」可逐个恢复，恢复后不再自动隐藏；电脑版不受影响。
   安卓同时关动画/阴影/模糊特效，低端机更流畅。 */
function isAndroidApp(){try{return /Android/i.test(navigator.userAgent)&&!window.electronAPI}catch(e){return false}}
/* 同行安卓端只留门店高频：营业/快餐/外卖/会员/店面/库存/报表/客服/设备/打印/系统；
   集团总部、预订配套、等位、营销/小程序装修、财务、人员配置等安卓默认隐藏（老公2026-12-21等位也去掉） */
var ANDROID_HIDE_DEFAULT=[["group","集团管理"],["reserve","预订"],["call","等位"],["smart","智能中心"],
 ["monitor","网络监控"],["chat","通讯中心"],["security","安全防护"],["apply","申请开通"],
 ["marketing","营销活动"],["miniapp","小程序"],["finance","财务"],["people","人员"],["tools","工具"]];
function androidHideSeed(){
 if(!isAndroidApp()||!S)return;
 var m=menuHiddenMap();if(!Array.isArray(m.tile))m.tile=[];
 /* v2补种：已种过v1的安卓只补等位，不把用户已恢复的其他模块重新隐藏 */
 var list=!S._androidHideSeeded?ANDROID_HIDE_DEFAULT
  :((S._androidHideSeededV||1)<2?[["call","等位"]]:[]);
 if(!list.length)return;
 list.forEach(function(x){
  if(m.tile.indexOf(x[0])<0)m.tile.push(x[0]);
  S.menuHiddenLabels["tile|"+x[0]]=x[1]});
 S._androidHideSeeded=true;S._androidHideSeededV=2;
 try{flushSave()}catch(e){}}
function dbCardHtml(){
 var days=(S.settings&&S.settings.dbRetentionDays)||30;
 return '<div class="card" id="dbCard"><h3>数据库</h3>'
  +'<div id="dbInfoBox"><p class="muted">正在读取数据库信息…</p></div>'
  +'<div class="row" style="margin-top:12px;gap:12px">'
  +'<button class="btn pri big grow" style="font-size:19px;padding:16px" data-act="db-backup-now">立即备份</button>'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="backup-export">导出备份</button>'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="db-open-folder">打开数据文件夹</button></div>'
  +'<div class="row" style="margin-top:12px;gap:12px">'
  +'<button class="btn danger big grow" style="font-size:19px;padding:16px" data-act="db-restore-list">恢复备份</button>'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="db-cleanup-images">清理没用的图片</button></div>'
  +'<p class="muted">清理没用的图片：只删 7 天前存下、现在没有任何菜品/头像/店标在用的图片，在用的和刚换下的不动。</p>'
  +'<div class="row" style="margin-top:12px;gap:12px">'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="cloud-backup-up">云备份</button>'
  +'<button class="btn big grow" style="font-size:19px;padding:16px" data-act="cloud-backup-restore">云恢复最新备份</button></div>'
  +'<div class="row" style="margin-top:12px;align-items:end">'
  +'<label class="f" style="margin:0"><span>备份保留天数</span>'
  +'<input id="db-retention" type="number" min="1" max="365" value="'+days+'" style="width:110px"></label>'
  +'<button class="btn big" data-act="db-retention-save">保存保留天数</button>'
  +'</div></div>'}
function dbFmtSize(n){n=+n||0;
 if(n>=1073741824)return (n/1073741824).toFixed(2)+" GB";
 if(n>=1048576)return (n/1048576).toFixed(2)+" MB";
 if(n>=1024)return (n/1024).toFixed(1)+" KB";return n+" B"}
function dbInfoFill(){
 var box=document.getElementById("dbInfoBox");if(!box)return;
 if(!(window.dscjDb&&window.dscjDb.info)){
  box.innerHTML='<p class="muted">当前是浏览器/安卓版，没有本地数据库文件；电脑版程序数据库在 D:\\点石成金数据\\点石成金.db（没有D盘时在数据文件夹里），装电脑版程序后这里显示真实路径、大小和备份。</p>';
  return}
 window.dscjDb.info().then(function(r){
  var b=document.getElementById("dbInfoBox");if(!b)return;
  if(!r||!r.ok){b.innerHTML='<p class="muted">数据库没打开：'
   +esc((r&&r.error)||"未知原因")+'。数据暂存浏览器存储，建议重启软件再看。</p>';return}
  var last=r.lastBackup?String(r.lastBackup).replace("T"," ").slice(0,19)
   :(r.backups&&r.backups.length?r.backups[r.backups.length-1]:"还没备份过");
  b.innerHTML='<div class="cols">'
   +'<div><div class="muted">数据库位置</div><b style="word-break:break-all">'+esc(r.dbPath)+'</b></div>'
   +'<div><div class="muted">数据库大小</div><b>'+dbFmtSize(r.size)+'</b></div>'
   +'<div><div class="muted">图片</div><b>'+(r.imgCount||0)+' 张（'+dbFmtSize(r.imgSize)+'）</b>'
   +(r.missingImages?'<div style="color:#c93b32;font-weight:800">有 '+r.missingImages+' 张图片文件丢了，菜品/店标图会显示不出来，请从备份恢复图片</div>':'')+'</div>'
   +'<div><div class="muted">最近备份</div><b>'+esc(last)+'</b></div>'
   +'<div><div class="muted">备份文件</div><b>'+((r.backups||[]).length)+' 份</b>'
   +'<div class="muted" style="word-break:break-all">'+esc(r.backupDir||"")+'</div></div>'
   +'</div>'}).catch(function(e){
  var b=document.getElementById("dbInfoBox");
  if(b)b.innerHTML='<p class="muted">读取数据库信息失败：'+esc(String(e&&e.message||e))+'</p>'})}
function vSystem(){
 var st=S.settings;
 var sb2=S.sysBrand||{name:"点食成金",sub:"收银点餐系统"};
 var h='<div class="card" style="border:1px solid var(--primary)"><h3>开始营业</h3>'
  +'<p class="muted">进入营业界面，店面和会员数据不会被清除。</p>'
  +'<button class="btn pri big" data-act="start-biz">开始营业</button></div>';
 {var _ufs=(S.theme&&S.theme.fontsize)||16.5;
  h+='<div class="card" id="uiFontCard"><h3>界面字号</h3>'
  +'<div style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">'
  +'<div style="flex:1;min-width:260px"><div class="row" style="align-items:center">'
  +'<input type="range" id="ui-font-range" min="13" max="20" step="0.5" value="'+_ufs+'" aria-label="界面字号" style="flex:1;min-width:160px">'
  +'<input type="number" id="ui-font-num" min="13" max="20" step="0.5" value="'+_ufs+'" aria-label="界面字号数字" style="width:80px"><span>px</span>'
  +'<button class="btn" data-act="ui-font-reset">恢复默认</button></div>'
  +'<p class="muted">左右拉调全系统界面文字（模块、按钮、左栏、正文），自动保存。桌台卡、菜单卡字号各自单独调。</p></div>'
  +'<div id="uiFontPreview" style="min-width:230px;border:1.5px solid #c9a86a;border-radius:16px;padding:16px 18px;background:var(--surface);box-shadow:0 0 0 2px #fff">'
  +'<b style="font-size:1.15em">营业</b><div style="margin-top:8px">A1桌 · 6人桌 · 128.00</div>'
  +'<div class="row" style="margin-top:12px"><button class="btn pri">送单</button><button class="btn">结账</button></div>'
  +'<div class="muted" style="margin-top:8px">会员查询 · 储值套餐</div></div>'
  +'</div></div>'}
 h+=smsCardHtml();
 {var mq=S.mobileQuota||{limit:0,used:0};
  h+='<div class="card" id="mobileQuotaCard"><h3>移动端（手机/平板点餐端）</h3>'
   +'<div class="info-grid"><div><div class="l">已开通</div><div class="v">'+(mq.used||0)+' 台</div></div>'
   +'<div><div class="l">可开通上限</div><div class="v">'+(mq.limit||0)+' 台</div></div></div>'
   +'<p class="muted">移动端台数由总部后台按商家开通，商家端不能自己改数量；要加台数联系总部。真云端校验未接通，当前为本机显示。</p></div>'}
 h+=terminalHtml();
 h+=(window.mmCardHtml?window.mmCardHtml():"");
 h+='<div class="card"><h3>系统品牌 '+(brandLocked()?'🔒 已锁定':'🔓 管理员已解锁')+'</h3>'
   +'<p class="muted">'+(brandLocked()?'商家账号只能看不能改，管理员登录后才能修改。':'管理员已登录，可以修改。')+'</p>'
  +''
  +'<div class="cols"><label class="f"><span>品牌名</span><input id="sys-brand-name"'+brandLockAttr()+' value="'+esc(sb2.name)+'"></label>'
  +'<label class="f"><span>系统名</span><input id="sys-brand-sub"'+brandLockAttr()+' value="'+esc(sb2.sub)+'"></label>'
  +'<label class="f"><span>系统维护联系方式（印在结账单尾部）</span><input id="sys-brand-maint"'+brandLockAttr()+' value="'+esc(sb2.maint||"")+'" placeholder="如 维护电话 186xxxxxxxx / 微信 xxxx"></label>'
   +'<label class="f"><span>总部电话（登录页「联系总部」）</span><input id="sys-brand-hq-phone"'+brandLockAttr()+' value="'+esc(sb2.hqPhone===undefined?"18641257928":sb2.hqPhone)+'" placeholder="总部电话"></label>'
   +'<label class="f"><span>总部微信号</span><input id="sys-brand-hq-wechat"'+brandLockAttr()+' value="'+esc(sb2.hqWechat===undefined?"18641257928":sb2.hqWechat)+'" placeholder="总部微信号"></label>'
   +'<div><span class="muted">总部微信二维码</span><div class="row" style="align-items:center;gap:12px;margin-top:6px">'
   +(safeQr(sb2.hqQr===undefined?HQ_QR_DEFAULT:sb2.hqQr)
     ?'<img src="'+esc(safeQr(sb2.hqQr===undefined?HQ_QR_DEFAULT:sb2.hqQr))+'" alt="总部微信二维码" style="width:96px;height:96px;background:#fff;padding:6px;border-radius:10px">'
     :'<span class="muted">未配置</span>')
   +(brandLocked()?""
     :'<label class="btn">上传二维码<input type="file" id="sys-brand-hq-qr" accept="image/*" style="display:none"></label>'
      +(safeQr(sb2.hqQr)?'<button class="btn" data-act="hq-qr-clear">去掉二维码</button>':""))
      +'</div></div></div>'
  +(brandLocked()
     ?'<button class="btn pri big" data-act="brand-admin-login">管理员登录解锁</button></div>'
     :'<button class="btn pri" data-act="sys-brand-save">保存品牌名</button>'
      +'<button class="btn" data-act="brand-admin-lock">锁定</button></div>');
 h+='<div class="card"><h3>下载中心</h3>'
  +'<label class="switch"><input type="checkbox" id="auto-update-on" checked> 打开软件检查新版（只提示）</label>'
  +'<p class="muted" id="auto-update-note">打开软件只检查并提示新版，不自动下载、不自动升级；点「升级」手动下载安装。</p>'
  +'<p class="muted" id="dl-ver">正在读取最新版本…</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:12px">'
  +'<button class="btn pri big" data-act="dl-open" data-v="pc">PC完整安装包</button>'
  +'<button class="btn pri big" data-act="dl-open" data-v="android">安卓版APK</button>'
  +'<button class="btn pri big" data-act="dl-open" data-v="mobile">手机APP版</button></div></div>';
  setTimeout(function(){var au=document.querySelector("#auto-update-on");
   if(au){if(window.dscjUpdate&&window.dscjUpdate.getAuto){
     window.dscjUpdate.getAuto().then(function(on){au.checked=!!on}).catch(function(){});
     au.onchange=function(){window.dscjUpdate.setAuto(au.checked).then(function(on){
       au.checked=!!on;toast(on?"打开软件检查新版已开":"打开软件检查新版已关")}).catch(function(){})};
    }else{au.disabled=true;var an=document.querySelector("#auto-update-note");
     if(an)an.textContent="检查新版只在电脑版程序可用；当前版本请点下载按钮手动更新。";}}
   var el=document.querySelector("#dl-ver");if(!el)return;
   (function(){var urls=["https://dianshichengjin-downloads.pages.dev/updates/android/version.json",
     "https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/android/version.json"];
    var tryNext=function(i){if(i>=urls.length){el.textContent="最新版本读取失败，点按钮直达下载目录";return}
     fetch(urls[i]).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){
      window._dlAndroid=j.apkUrl;el.textContent="最新版本 "+j.versionName+"（点下面按钮下载）"})
     .catch(function(){tryNext(i+1)})};tryNext(0)})()},50);
 h+='<div class="card" id="autostartCard"><h3>开机自启动</h3>'
  +'<label class="switch"><input type="checkbox" id="autostart-on"> 开机自动打开本软件</label>'
  +'<p class="muted" id="autostart-note">默认关。打开后电脑开机自动进软件；异常关闭或断电后重启会自动恢复数据库，不会自动重复结账或支付。只有老板/店长能改。</p></div>';
 setTimeout(function(){var au2=document.querySelector("#autostart-on");if(!au2)return;
  if(window.dscjAutostart&&window.dscjAutostart.get){
   window.dscjAutostart.get().then(function(r){
    au2.checked=!!(r&&r.enabled);
    if(r&&r.lastExitAbnormal){var an2=document.querySelector("#autostart-note");
     if(an2)an2.textContent="上次异常关闭（崩溃或断电），本次已自动恢复数据库，没有自动重复结账或支付。"+an2.textContent}
   }).catch(function(){});
   au2.onchange=function(){window.dscjAutostart.set(au2.checked).then(function(r){
     if(r&&r.ok){au2.checked=!!r.enabled;
      toast(r.enabled?"开机自启动已开":"开机自启动已关")}
     else{au2.checked=!au2.checked;
      toast(r&&r.error==="ipc_not_allowed"?"只有老板/店长能改开机自启动":"开机自启动设置失败")}
    }).catch(function(){au2.checked=!au2.checked;toast("开机自启动设置失败")})};
  }else{au2.disabled=true;var an3=document.querySelector("#autostart-note");
   if(an3)an3.textContent="开机自启动只在电脑版程序可用，当前版本没有这个开关。"}},50);
 h+='<div class="card"><h3>超轻版 / 标准版</h3>'
  +'<p class="muted">超轻版只有桌台、点菜、结账、账单、菜品、会员、扫码点餐、打印设置、基本设置，其它模块全部隐藏；切回标准版数据不丢。</p>'
  +'<div class="row"><button class="btn big'+(liteMode()?" pri":"")+'" data-act="lite-mode" data-v="1">超轻版'+(liteMode()?" ✓":"")+'</button>'
  +'<button class="btn big'+(!liteMode()?" pri":"")+'" data-act="lite-mode" data-v="0">标准版'+(!liteMode()?" ✓":"")+'</button></div>'
  +(liteMode()?'<h3 style="margin-top:14px">超轻版业态</h3><div class="row">'
    +["中餐","奶茶","咖啡","自助餐"].map(function(f){
      var on=(S.settings.liteFormat||"中餐")===f;
      return '<button class="btn big'+(on?" pri":"")+'" data-act="lite-format" data-v="'+f+'">'+f+(on?" ✓":"")+'</button>'}).join("")
    +'</div><p class="muted">奶茶：杯型/甜度/冰量/加料；自助餐：按人收费、计时。</p>':"")
  +'</div>';
var cgS=currentGroup();
 {var _mx2=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
  h+='<div class="card"><h3>客户集团管理账号</h3>'
  +'<div class="info-grid">'
  +'<div><div class="l">本店</div><div class="v">'+esc(_mx2?_mx2.storeName:(S.store.name||"—"))+'</div></div>'
  +'<div><div class="l">商户ID</div><div class="v">'+esc(_mx2?_mx2.merchantId:"—")+'</div></div>'
  +'<div><div class="l">账号</div><div class="v">'+esc(_mx2?_mx2.account:"—")+'</div></div>'
  +'<div><div class="l">到期</div><div class="v">'+esc(_mx2?(_mx2.expire||"—"):"—")+'</div></div>'
  +'<div><div class="l">集团状态</div><div class="v">'+(cgS?esc(cgS.name)+" · "+groupStores(cgS).length+" 家门店":"未登录集团")+'</div></div>'
  +'</div><div class="row" style="margin-top:14px"><button class="btn" data-act="go" data-v="group">'
  +(cgS?"进入集团管理":"集团账号登录")+'</button>'
  +'<button class="btn pri" data-act="apply-open">申请开通</button></div></div>'}
 {var ec=ensureExpiryCfg(),ecs=currentStore(),ecdl=expiryDaysLeft(ecs),ecLicOn=!!(ecs&&(ecs.license||ecs.licRequired||ecs.cloudLicRequired||ecs.cloudLicense));
  h+='<div class="card" id="expiryCard" style="border:1px solid var(--primary)">'
   +'<h3>到期提醒与自动停用</h3>'
   +'<p class="muted">本店 '+(ecs?esc(ecs.storeName):"")+' · 到期日 '
   +(ecs&&ecs.expire?esc(ecs.expire):"未设置")
   +(ecdl===null?"":ecdl>=0?" · 还剩 "+ecdl+" 天":" · 已到期 "+(-ecdl)+" 天")
   +' · 当前状态 '+(ecs?(storeState(ecs)==="expired"?"已到期自动停用"
      :storeState(ecs)==="disabled"?"已停用"
      :ecdl!==null&&ecdl<0?((ec.autoDisable||(ecs&&(ecs.license||ecs.licRequired)))?"宽限期中":"已到期未停用"):"正常"):"—")
   +'</p>'
   +'<p class="muted">授权：'+(ecs?esc(licStatusText(ecs)):"—")
   +' · 商户号 '+(ecs?esc(ecs.merchantId||""):"")+'</p>'
   +licActivateRow("lic-sys")
   +'<div class="row" style="flex-wrap:wrap;gap:14px;margin-top:12px">'
   +'<label class="switch"><input type="checkbox" id="ec-remind30"'+(ec.remind30?" checked":"")+'> 提前30天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-remind7"'+(ec.remind7?" checked":"")+'> 提前7天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-remind1"'+(ec.remind1?" checked":"")+'> 提前1天提醒</label>'
   +'<label class="switch"><input type="checkbox" id="ec-auto"'+((ec.autoDisable||ecLicOn)?" checked":"")+(ecLicOn?" disabled":"")+'> 到期自动停用'+(ecLicOn?"（授权决定，不能关）":"")+'</label>'
   +'</div>'
   +'<div class="cols" style="margin-top:10px"><label class="f"><span>宽限天数（到期后多用几天再停用）</span>'
   +'<select id="ec-grace" aria-label="宽限天数"'+(ecLicOn?" disabled":"")+'>'
   +[0,3,7,15,30].map(function(d){return '<option value="'+d+'"'
      +(parseInt(ec.graceDays,10)===d?" selected":"")+">"
      +(d===0?"0 天（到期次日停用）":"宽限 "+d+" 天")+"</option>"}).join("")
   +'</select></label></div>'
   +'<p class="muted">自动停用开着：到停用日账号自动关闭，登录和营业都进不去，续费顺延到期日后立即恢复；'
   +'关掉后到期只在首页和顶栏提醒，不停用。手动停用的账号不受这里影响。</p>'
   +S.storeAccounts.map(function(x){var d=expiryDaysLeft(x),st=storeState(x);
     return '<div class="row" style="padding:6px 0;border-top:1px solid var(--line)">'
      +'<b class="grow">'+esc(x.storeName)+'</b>'
      +'<span class="muted">到期 '+esc(x.expire||"—")
      +(d===null?"":d>=0?" · 还剩 "+d+" 天":" · 已到期 "+(-d)+" 天")+'</span>'
      +'<span class="badge '+(st==="active"?(d!==null&&d<0?"b-busy":"b-free"):"b-res")+'">'
      +(st==="expired"?"已自动停用":st==="disabled"?"已停用"
        :d!==null&&d<0?((ec.autoDisable||(ecs&&(ecs.license||ecs.licRequired)))?"宽限期中":"到期未停用"):"正常")
      +'</span></div>'}).join("")
   +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="expiry-cfg-save">保存到期设置</button></div>'
   +'</div>'}
 h+='<div class="card" style="border:1px solid var(--primary)"><h3>触摸屏</h3>'
  +'<p class="muted" style="font-size:14px"></p>'
  +'<p>当前识别：<b>'+(isTouchDevice()?"触摸屏（大按钮 + 触摸键盘）":"普通电脑（鼠标键盘）")+'</b></p></div>';
 h+='<div class="card" id="payMethodCard"><h3>支付方式</h3>'
  +payListEnsure().map(function(x,i){
     return '<div class="row" style="padding:7px 0;border-top:1px solid var(--line)">'
      +'<b class="grow" style="font-size:16px">'+esc(x.name)+'</b>'
      +'<button class="mini" data-act="pay-up" data-i="'+i+'">↑</button>'
      +'<button class="mini" data-act="pay-down" data-i="'+i+'">↓</button>'
      +'<button class="mini" data-act="pay-edit" data-i="'+i+'">编辑</button>'
      +'<label class="switch"><input type="checkbox" data-pay-toggle="'+i+'" '+(x.on?"checked":"")+'> '+(x.on?"启用":"停用")+'</label></div>'}).join("")
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px">'
  +["现金","微信","支付宝","刷卡","会员余额","挂账","团购核销","抖音团购","美团团购","储值卡","签单","代金券"].map(function(n){
     return '<button class="btn" data-act="pay-add" data-name="'+n+'">＋'+n+'</button>'}).join("")+'</div>'
  +'<div class="row" style="gap:8px;margin-top:10px"><input id="pay-custom-name" class="grow" placeholder="自定义支付方式名称">'
  +'<button class="btn pri" data-act="pay-add-custom">＋新增支付方式</button></div>' 
  +'<label class="switch"><input type="checkbox" id="sys-tableware" '+(st.tableware?"checked":"")+'> 开台添加餐具（</label>'
  +'<label class="f"><span>餐具费（元/人）</span><input id="sys-tableware-price" type="number" min="0" step="0.5" value="'+(st.tablewarePrice||0)+'"></label>'
  +'<button class="btn pri" data-act="pay-save">保存支付设置</button></div>';
 h+='<div class="card"><h3>已开通支付方式</h3><p class="muted">'
  +payNamesOn().join("、")+'</p><p class="muted">支付通道由总部后台统一配置开通，商家端不填通道商户号和密钥。</p></div>';
 h+=payGatewayCardHtml();
 {var bz=bizSettings();
  h+='<div class="card"><h3>营业设置</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>开店时间</span><input id="bz-open" type="time" value="'+esc(bz.openTime)+'" aria-label="开店时间"></label>'
  +'<label class="f"><span>打烊时间</span><input id="bz-close" type="time" value="'+esc(bz.closeTime)+'" aria-label="打烊时间"></label>'
  +'<label class="f"><span>服务费（%）</span><input id="bz-fee" type="number" min="0" step="0.5" value="'+bz.serviceFeePct+'" aria-label="服务费百分比"></label>'
  +'<label class="f"><span>抹零方式</span><select id="bz-round" aria-label="抹零方式">'
  +[["none","不自动抹零"],["floorYuan","抹到元"],["floorJiao","抹到角"],["roundJiao","四舍五入到角"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(bz.roundMode===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>开台默认人数</span><input id="bz-people" type="number" min="1" value="'+bz.defaultPeople+'" aria-label="开台默认人数"></label>'
  +'<label class="f"><span>开台默认押金（元）</span><input id="bz-deposit" type="number" min="0" value="'+bz.defaultDeposit+'" aria-label="开台默认押金"></label>'
  +'<label class="f"><span>预订提前提醒（分钟）</span><input id="bz-reserve" type="number" min="0" step="10" value="'+bz.reserveRemindMin+'" aria-label="预订提前提醒分钟"></label>'
  +'</div><div class="row" style="flex-wrap:wrap;gap:14px;margin:8px 0">'
  +'<label class="switch"><input type="checkbox" id="bz-clear"'+(bz.autoClearTable?" checked":"")+'> 结账后自动清台</label>'
  +'<label class="switch"><input type="checkbox" id="bz-print"'+(bz.autoPrintBill?" checked":"")+'> 结账自动打印结账单</label>'
  +'<label class="switch"><input type="checkbox" id="bz-stock"'+(bz.stockWarn?" checked":"")+'> 库存不足语音预警</label>'
  +'<label class="switch"><input type="checkbox" id="bz-waittop"'+(bz.showWaitTopBtn?" checked":"")+'> 主界面显示等位取号按钮</label>'
  +'</div><button class="btn pri big" data-act="biz-set-save">保存营业设置</button>'
  +'<h3 style="margin-top:22px">修改登录密码</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>原密码</span><input id="pw-old" type="password" aria-label="原密码"></label>'
  +'<label class="f"><span>新密码（至少6位）</span><input id="pw-new" type="password" aria-label="新密码"></label>'
  +'<label class="f"><span>再输一次新密码</span><input id="pw-new2" type="password" aria-label="确认新密码"></label></div>'
  +'<button class="btn pri" data-act="pw-change">修改登录密码</button></div>'}
 {var pc9=ensurePriceCfg(),cc9=ensureCheckoutCfg();
  h+='<div class="card" id="priceParamsCard"><h3>价格参数</h3>'
  +'<div class="param-grid">'
  +tf("pp-decimals","金额小数位",pc9.decimals,"sel",[[2,"2位（分）"],[1,"1位（角）"],[0,"0位（元）"]])
  +tf("pp-tax-rate","全局税率（%）",pc9.taxRate,"number")
  +"</div>"
  +"<div class=\"param-switches\">"
  +tsw("pp-activity","启用活动价",pc9.activityOn)
  +tsw("pp-group","启用团购价",pc9.groupOn)
  +tsw("pp-spec","启用规格价（小/中/大）",pc9.specOn)
  +tsw("pp-pack","结账自动带打包费",pc9.packOn)
  +tsw("pp-tax-included","价格含税（结账不再另加税费）",pc9.taxIncluded)
  +tsw("pp-min-qty","启用起售数量",pc9.minQtyOn)
  +tsw("pp-max-qty","启用限购数量",pc9.maxQtyOn)
  +tsw("pp-show-member","点菜显示会员价",pc9.showMemberPrice)
  +"</div>"
  +'<div class="row"><button class="btn pri big" data-act="price-params-save">保存价格参数</button>'
  +'<button class="btn" data-act="go" data-v="store">去菜品编辑逐道设价</button></div></div>';
  h+='<div class="card" id="checkoutParamsCard"><h3>结账参数</h3>'
  +'<p class="muted">结账窗口的折扣、券、活动、积分、预付、押金、余额、服务费、税费、餐具费、打包费、配送费、小费、抹零、组合支付、分单、AA、免单、挂账、发票、打印份数都在这里管开关和上限。</p>'
  +'<div class="param-grid">'
  +tf("cp-points-rate","积分抵扣（多少分=1元）",cc9.pointsPerYuan,"number")
  +tf("cp-points-max","积分最多抵应收（%）",cc9.pointsMaxPct,"number")
  +tf("cp-min-discount","最低折扣（%，0=不限，如70=最低7折）",cc9.minDiscount,"number")
  +'<label class="f"><span>店长授权码（超折扣时输）</span><input id="cp-manager" type="password" value="'+esc(cc9.managerCode||"")+'" aria-label="店长授权码"></label>'
  +tf("cp-credit-limit","单人挂账信用额度（元，0=不限）",cc9.creditLimit||0,"number")
  +tf("cp-copies","结账单默认打印份数",cc9.defaultCopies,"number")
  +tf("cp-round","默认抹零",cc9.roundDefault,"sel",
    [["biz","按营业设置"],["none","不抹零"],["floorYuan","抹到元"],["floorJiao","抹到角"],["roundJiao","四舍五入到角"]])
  +"</div><div class=\"param-switches\">"
  +tsw("cp-combo","允许组合支付",cc9.allowCombo)
  +tsw("cp-split","允许分单结账",cc9.allowSplit)
  +tsw("cp-aa","允许AA分摊",cc9.allowAA)
  +tsw("cp-free","允许免单",cc9.allowFree)
  +tsw("cp-credit","允许挂账",cc9.allowCredit)
  +tsw("cp-points","允许积分抵扣",cc9.allowPoints)
  +tsw("cp-prepaid","允许预付抵扣",cc9.allowPrepaid)
  +tsw("cp-invoice","允许开具发票",cc9.allowInvoice)
  +tsw("cp-free-reason","免单必填原因",cc9.freeNeedReason)
  +tsw("cp-credit-name","签单/挂账必填人/单位",cc9.creditNeedName)
  +tsw("cp-cash-received","现金实收不够不让结账",cc9.cashRequireReceived)
  +tsw("cp-print","结账默认打印",cc9.defaultPrint)
  +tsw("cp-drawer","结账默认弹钱箱",cc9.defaultDrawer)
  +"</div>"
  +'<div class="row"><button class="btn pri big" data-act="checkout-params-save">保存结账参数</button></div>'
  +'<h3 style="margin:16px 0 8px">预付款账户</h3>'
  +'<div class="param-grid">'
  +'<label class="f"><span>客户姓名</span><input id="pp-name" placeholder="姓名"></label>'
  +'<label class="f"><span>手机号</span><input id="pp-phone" placeholder="手机号"></label>'
  +'<label class="f"><span>预付金额（元）</span><input id="pp-amount" type="number" min="0" step="0.01" value="0"></label>'
  +'<label class="f"><span>收款方式</span><select id="pp-method"><option>现金</option><option>微信</option><option>支付宝</option><option>刷卡</option></select></label>'
  +'<label class="f"><span>交易号</span><input id="pp-trade" placeholder="交易号"></label>'
  +"</div>"
  +'<div class="row"><button class="btn pri" data-act="prepaid-acct-add">收预付款</button></div>'
  +(prepaidAccounts().length?prepaidAccounts().map(function(a){
     return '<div class="row" style="padding:6px 0"><span class="grow"><b>'
      +esc(a.name)+"</b>"+(a.phone?" "+esc(a.phone):"")
      +" · 余额 "+money(a.balance||0)
      +(a.method?" · "+esc(a.method):"")
      +(a.tradeNo?" · 交易号 "+esc(a.tradeNo):"")
      +(a.status&&a.status!=="正常"?" · "+esc(a.status):"")
      +'</span>'+((+a.balance||0)>0
       ?'<button class="mini" data-act="prepaid-acct-refund" data-id="'
        +esc(a.id)+'">退预付</button>':"")+"</div>"}).join("")
    :'<p class="muted">暂无预付款账户</p>')
  +"</div>"}
 h+='<div class="card" id="voiceCard"><h3>语音播报 · 小助手</h3>'
  +'<label class="switch"><input type="checkbox" id="vc-on" '+(st.voice.on?"checked":"")+'> 语音播报</label>'
  +'<p class="muted" id="voiceNow">'+esc(voiceNowText())+'</p>'
  +'<div class="row" style="gap:8px;margin:10px 0"><label class="f" style="margin:0"><span>小助手名字</span>'
  +'<input id="assist-name-input" value="'+esc(assistantName())+'" maxlength="12" aria-label="小助手名字"></label>'
  +'<button class="btn pri" data-act="assist-rename-save">保存名字</button></div>'
  +assistantNameStyleHtml()
  +'<h3 style="margin:14px 0 8px">选择语音包（22个音色角色，点选试听）</h3>'
  +voiceChipsHtml("assist-voice-type",ensureVoiceCfg().type)
  +systemVoicePickerHtml("vc")
  +'<div class="cols"><label class="f"><span>音量</span><input type="range" id="vc-vol" min="0" max="1" step="0.05" value="'+st.voice.volume+'" aria-label="音量"></label>'
  +'<label class="f"><span>语速 <b id="vc-rate-val">'+Number(st.voice.rate).toFixed(2)+'</b></span><input type="range" id="vc-rate" min="0.6" max="1.4" step="0.02" value="'+st.voice.rate+'" aria-label="语速" oninput="document.getElementById(\'vc-rate-val\').textContent=Number(this.value).toFixed(2)" onchange="voiceSliderPreview()"></label>'
  +'<label class="f"><span>音调 <b id="vc-pitch-val">'+Number(st.voice.pitch||1).toFixed(2)+'</b></span><input type="range" id="vc-pitch" min="0.7" max="1.4" step="0.02" value="'+(st.voice.pitch||1)+'" aria-label="音调" oninput="document.getElementById(\'vc-pitch-val\').textContent=Number(this.value).toFixed(2)" onchange="voiceSliderPreview()"></label></div>'
  +'<div class="row"><button class="btn teal big" data-act="voice-preview">▶ 试听小助手</button>'
  +'<button class="btn pri big" data-act="voice-save">保存播报设置</button></div>'
  +'<div class="row" style="margin-top:8px">'
  +[["pay","收款到账"],["scan","客人扫码下单"],["waiter","呼叫服务员"],["call","等位到时"],["reserve","预订到店"],["stock","沽清/库存预警"],["print","打印故障"]].map(function(ev){
     return '<label class="switch"><input type="checkbox" id="vc-ev-'+ev[0]+'" '+(st.voice.events[ev[0]]?"checked":"")+"> "+ev[1]+"</label>"}).join("")
  +'</div>'
  +(function(){var cc=voiceCallCfg();return ''
   +'<h3 style="margin:18px 0 8px">扫码叫号 · 读客户信息</h3>'
   +'<div class="row">'
   +'<label class="switch"><input type="checkbox" id="vc-callbtn-on" '+(fastCallBtnOn()?"checked":"")+' onchange="setFastCallBtn(this.checked)"> 显示叫号按钮（当前业态：'+esc(S.store.mode)+'）</label>'
   +'<label class="switch"><input type="checkbox" id="vc-callqr-on" '+(cc.on?"checked":"")+'> 扫制作单二维码自动叫号</label>'
   +'<label class="switch"><input type="checkbox" id="vc-print-qr" '+(cc.printQr?"checked":"")+'> 制作单/后厨单带二维码</label>'
   +'<label class="switch"><input type="checkbox" id="vc-read-customer" '+(cc.readCustomer?"checked":"")+'> 叫号时读客户信息</label>'
   +'</div><div class="cols">'
   +'<label class="f"><span>手机号怎么读</span><select id="vc-call-phone" aria-label="手机号怎么读">'
   +[["tail","只读尾号"],["full","读完整手机号"],["none","不读手机号"]]
     .map(function(o){return '<option value="'+o[0]+'" '+(cc.phone===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>快餐叫号读法（{号码}{姓名}{手机}{菜品}{店名}）</span>'
   +'<input id="vc-call-template" value="'+esc(cc.template)+'" aria-label="快餐叫号读法"></label>'
   +'<label class="f"><span>桌台叫号读法（{桌台}{姓名}{人数}{菜品}）</span>'
   +'<input id="vc-table-template" value="'+esc(cc.templateTable)+'" aria-label="桌台叫号读法"></label>'
   +'</div><div class="row">'
   +'<button class="btn teal" data-act="voice-call-preview">▶ 试听叫号读法</button>'
   +'<button class="btn" data-act="call-scan-open">📷 扫制作单叫号</button>'
   +'<span class="muted">扫制作单二维码自动叫号</span>'
   +'</div>'})()
  +'<div class="row" style="margin-top:8px">'
  +'<button class="btn" data-act="sim-scan">客人扫码下单</button>'
  +'<button class="btn" data-act="sim-waiter">呼叫服务员</button>'
  +'<button class="btn" data-act="sim-reserve">预订到店</button></div></div>';
 h+='<div class="card"><h3>自带输入法</h3>'
  +'<div class="row"><select id="ime-default" aria-label="默认输入法">'
  +[["pinyin","中文 · 全拼"],["shuangpin","中文 · 双拼"],["wubi","中文 · 五笔"],["hand","中文 · 手写"],
    ["en","英文"],["ja","日文"],["ko","韩文"]].map(function(l){
     return '<option value="'+l[0]+'" '+(S.settings.ime===l[0]?"selected":"")+">"+l[1]+"</option>"}).join("")
  +'</select><button class="btn pri" data-act="ime-save">保存默认输入法</button></div>'
  +'<div class="row" style="margin-top:14px"><label class="f" style="margin:0"><span>屏幕键盘</span>'
  +'<select id="screen-kb-mode" aria-label="屏幕键盘">'
  +[["auto","自动（触摸屏弹出）"],["on","总是弹出"],["off","关闭（用系统键盘）"]].map(function(o){
     return '<option value="'+o[0]+'" '+(kbScreenMode()===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<input id="ime-test-num" type="number" min="0" step="0.01" placeholder="金额" aria-label="金额小键盘测试" style="width:150px"></div>'
  +'<div class="row" style="margin-top:14px"><input id="ime-test" class="grow" placeholder="输入" aria-label="输入法测试">'
  +'<button class="btn teal" data-act="ime-open">打开输入法</button></div></div>';
 {
 h+='<div class="card"><h3>微信对接 <span class="badge b-busy">未接通</span></h3>'
  +''
  +'<div class="cols"><div><h3 style="font-size:15px">小程序</h3>'
  +'<label class="f"><span>小程序 AppID</span><input id="wx-mini-id" value="'+esc(S.wechat.miniAppId)+'" placeholder="wx 开头 18 位" aria-label="小程序 AppID"></label>'
  +'<label class="f"><span>小程序 AppSecret</span><input id="wx-mini-secret" type="password" value="" placeholder="'+(S.wechat.miniSecret?"已保存，不回显；要改才填新的":"32 位密钥")+'" aria-label="小程序密钥"></label>'
  +'<p class="muted">扫码点餐入口：<b>pages/order/index?table=桌号</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/order/index?table=A1">复制示例路径</button><br>'
  +'会员入口：<b>pages/member/index</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/member/index">复制</button><br>'
  +'</p></div>'
  +'<div><h3 style="font-size:15px">公众号</h3>'
  +'<label class="f"><span>公众号 AppID</span><input id="wx-mp-id" value="'+esc(S.wechat.mpAppId)+'" placeholder="wx 开头 18 位" aria-label="公众号 AppID"></label>'
  +'<label class="f"><span>公众号 AppSecret</span><input id="wx-mp-secret" type="password" value="" placeholder="'+(S.wechat.mpSecret?"已保存，不回显；要改才填新的":"32 位密钥")+'" aria-label="公众号密钥"></label>'
  +'<label class="f"><span>服务器 Token</span><input id="wx-mp-token" type="password" value="" placeholder="'+(S.wechat.mpToken?"已保存，不回显；要改才填新的":"Token")+'" aria-label="公众号 Token"></label>'
  +"</div></div>"
  +'<h3 style="font-size:15px;margin-top:8px">消息模板推送</h3><div class="cols">'
  +'<label class="f"><span>下单成功模板 ID</span><input id="wx-tpl-order" value="'+esc(S.wechat.tplOrder)+'" aria-label="下单模板 ID"></label>'
  +'<label class="f"><span>支付成功模板 ID</span><input id="wx-tpl-pay" value="'+esc(S.wechat.tplPay)+'" aria-label="支付模板 ID"></label>'
  +'<label class="f"><span>会员办卡/积分模板 ID</span><input id="wx-tpl-member" value="'+esc(S.wechat.tplMember)+'" aria-label="会员模板 ID"></label>'
  +'<label class="f"><span>叫号提醒模板 ID</span><input id="wx-tpl-queue" value="'+esc(S.wechat.tplQueue)+'" aria-label="叫号模板 ID"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="wechat-save">保存对接配置</button>'
  +'<button class="btn" data-act="wechat-test">检测配置</button>'
  +'<span class="muted">测试推送（未接通）：</span>'
  +'<button class="btn" data-act="wechat-push" data-kind="下单成功">下单通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="支付成功">支付通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="会员办卡">会员通知</button>'
  +'<button class="btn" data-act="wechat-push" data-kind="叫号提醒">叫号通知</button></div>'
  +(S.wechat.pushLog.length?'<p class="muted" style="margin-top:12px">推送队列记录：'
    +S.wechat.pushLog.slice(0,5).map(function(x){return esc(x.t)+" "+esc(x.kind)}).join(" · ")+"</p>":"")
  +"</div>";
 }
{var dy=S.douyin;
  h+='<div class="card"><h3>抖音对接 <span class="badge b-busy">未接通</span></h3>'
   +''
   +'<div class="grid2"><label class="f"><span>抖音开放平台 AppID</span><input id="dy-appid" aria-label="抖音AppID" value="'+esc(dy.appId)+'"></label>'
   +'<label class="f"><span>AppSecret</span><input id="dy-secret" aria-label="抖音Secret" type="password" value="" placeholder="'+(dy.secret?"已保存，不回显；要改才填新的":"AppSecret")+'"></label>'
   +'<label class="f"><span>抖音号</span><input id="dy-account" aria-label="抖音号" value="'+esc(dy.account)+'" placeholder="门店抖音号"></label>'
   +'<label class="f"><span>自动发布时间</span><input id="dy-time" aria-label="自动发布时间" type="time" value="'+esc(dy.publishTime)+'"></label>'
   +'<label class="f"><span>视频文案模板</span><input id="dy-template" aria-label="视频文案模板" value="'+esc(dy.template)+'"></label>'
   +'<label class="f"><span>自动活动新客券（元）</span><input id="dy-coupon" aria-label="新客券金额" type="number" value="'+dy.coupon+'"></label></div>'
   +'<div class="row" style="margin-top:10px">'
   +'<label class="switch"><input type="checkbox" id="dy-auto" '+(dy.autoPublish?"checked":"")+'> 自动发布宣传视频</label>'
   +'<label class="switch"><input type="checkbox" id="dy-act" '+(dy.autoActivity?"checked":"")+'> 自动活动</label>'
   +'<label class="switch"><input type="checkbox" id="dy-leads" '+(dy.leads?"checked":"")+'> 获客线索同步到会员</label></div>'
   +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="douyin-save">保存抖音配置</button>'
   +'<button class="btn" data-act="douyin-publish">立即发布宣传视频</button>'
   +'<button class="btn" data-act="douyin-activity">创建自动活动</button></div>'
   +'<p class="muted">发布队列：'+(S.douyinQueue.length
     ?S.douyinQueue.slice(0,5).map(function(q){return esc(q.time)+" "+esc(q.title)+"（"+esc(q.status)+"）"}).join("；")
     :"暂无")+"</p></div>"}
 var bm=ensureBackupMail();
 h+=dbCardHtml();
 h+='<div class="card" id="dataBackupCard"><h3>数据与备份</h3>'
  +'<div class="row"><button class="btn" data-act="backup-export">导出备份（不含会员）</button>'
  +'<label class="btn">导入备份<input type="file" id="backup-file" accept=".json" style="display:none"></label>'
   +'</div>'
   +dangerCardHtml()
   +'<p class="muted" style="margin-top:10px">删除店面/会员数据联系服务商</p>'
   +'<h3 style="margin-top:22px">换电脑重新安装</h3>'
   +'<div style="line-height:1.95;padding-left:4px">'
   +'1. 旧电脑：导出备份（不含会员），存 U 盘/微信/邮箱。<br>'
   +'2. 新电脑：登录页「换电脑导入备份」。<br>'
   +'3. 原商户ID、账号登录。<br>'
   +'4. 逐个测试打印机/电子秤/扫码枪/钱箱。<br>'
   +'5. 核对桌台/菜品/账单。会员需另行导入。</div>'
   +'<h3 style="margin-top:22px">数据保存在云端吗</h3>'
   +'<div style="line-height:1.95;padding-left:4px">'
   +'云端账号、申请开通记录、操作日志：<b>保存在云端</b>'
   +(cloudToken()?'（这台电脑已云端登录）':'（这台电脑还没云端登录）')+'。<br>'
   +'菜品、桌台、会员、账单、订单、预订、库存和全部设置：<b>保存在本机 · 未接云端自动保存</b>。会员不随备份迁移。</div>'
  +'<h3 style="margin-top:22px">备份定时发送客户邮箱 '
  +(bm.enabled?'<span class="badge b-ok">已开通</span>'
    :'<span class="badge b-pending">未开通 · 管理员开通</span>')+'</h3>'
  +'<p class="muted">定时发送备份到客户邮箱 · 不含会员</p>'
  +'<div class="cols">'
  +'<label class="f"><span>客户邮箱</span><input id="bm-email" type="email" aria-label="客户邮箱" value="'
  +esc(bm.email||"")+'" placeholder="客户邮箱，如 boss@example.com"></label>'
  +'<label class="f"><span>发送周期</span><select id="bm-freq" aria-label="发送周期">'
  +[["daily","每天"],["weekly","每周"],["monthly","每月1号"]].map(function(o){
     return '<option value="'+o[0]+'" '+(bm.freq===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>每周几（每周发送时）</span><select id="bm-weekday" aria-label="每周几">'
  +[["1","周一"],["2","周二"],["3","周三"],["4","周四"],["5","周五"],["6","周六"],["0","周日"]].map(function(o){
     return '<option value="'+o[0]+'" '+(String(bm.weekday==null?1:bm.weekday)===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>发送时间</span><input id="bm-time" type="time" aria-label="发送时间" value="'
  +esc(bm.time||"23:30")+'"></label>'
  +'<label class="f"><span>发送方式</span><select id="bm-method" aria-label="发送方式">'
  +[["draft","打开邮箱发送（备份文件作附件）"],["api","邮件接口自动发送"]].map(function(o){
     return '<option value="'+o[0]+'" '+(bm.method===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>邮件接口地址（自动发送时填）</span><input id="bm-api" aria-label="邮件接口地址" value="'
  +esc(bm.apiUrl||"")+'" placeholder="https://…"></label></div>'
  +(bm.enabled&&bm.openedBy?'<p class="muted">管理员 '+esc(bm.openedBy)+' 开通'
    +(bm.openedAt?" · "+esc(bm.openedAt):"")+'</p>':"")
  +(bm.lastSent?'<p class="muted">上次发送：'+esc(bm.lastSent)
    +(bm.lastStatus?" · "+esc(bm.lastStatus):"")+'</p>':"")
  +'<div class="row">'
  +(bm.enabled
    ?'<button class="btn danger" data-act="backup-mail-close">管理员关闭</button>'
    :'<button class="btn pri" data-act="backup-mail-open">管理员开通</button>')
  +'<button class="btn" data-act="backup-mail-save">保存邮箱备份设置</button>'
  +'<button class="btn pri big" data-act="backup-mail-send">立即发送备份到邮箱</button>'
  +'</div></div>';
 var cu=ensureCleanup();
 h+='<div class="card"><h3>动态清理无用数据</h3>'
  +'<p class="muted">日志、缓存、过期临时数据自动清理；账单、会员、日结、库存流水不删。</p>'
  +'<label class="switch"><input type="checkbox" id="cl-enabled" '
  +(cu.enabled?"checked":"")+'> 自动清理</label>'
  +'<div class="cols"><label class="f"><span>保留天数</span>'
  +'<select id="cl-days" aria-label="保留天数">'
  +[7,15,30,60,90,180].map(function(d){
     return '<option value="'+d+'" '+(parseInt(cu.keepDays,10)===d?"selected":"")
      +">保留 "+d+" 天</option>"}).join("")
  +'</select></label></div>'
  +(cu.lastRun?'<p class="muted">上次清理：'+esc(cu.lastRun)
    +' · 清理 '+(cu.lastCount||0)+' 条</p>':"")
  +'<div class="row"><button class="btn" data-act="cleanup-save">保存清理设置</button>'
  +'<button class="btn pri big" data-act="cleanup-now">立即清理</button></div></div>';
 h+='<div class="card"><h3>业态变更日志</h3>'
    +'<p class="muted">客户改业态都在这里记一条（时间、账号、原业态→新业态、入口）；'
    +'云端登录后提交云端审计，总账号后台可查，未同步的如实标待同步。</p>'
    +((S.modeAudit||[]).length?S.modeAudit.slice(0,20).map(function(r){
       return '<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)">'
        +'<span class="muted">'+esc(r.t)+'</span><b>'+esc(r.from)+" → "+esc(r.to)+'</b>'
        +'<span>'+esc(r.account)+' · 入口：'+esc(r.source)+'</span>'
        +'<span class="muted">'+esc(r.cloud)+"</span></div>"}).join("")
     :'<div class="muted">暂无业态变更记录</div>')+"</div>";
 h+='<div class="card"><h3>操作日志</h3>' 
  +(S.logs.length?S.logs.slice(0,30).map(function(l){return '<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="muted">'+esc(l.t)+'</span><b>'+esc(l.act)+'</b><span>'+esc(l.detail)+"</span></div>"}).join("")
    :'<div class="muted">暂无记录</div>')+"</div>";
 /* 自定义系统并入系统设置（左侧分类「自定义系统」），不再单独占磁贴 */
 h+='<div id="customInSystem">'+vCustom(true)+'</div>';
 return h;
}
function wizardModal(step){
 step=step||0;
 var steps=[
  ["选择业态","先选店的类型，系统按业态推荐桌台和菜品模板。",'<select id="wz-mode" style="width:100%">'+VER_MODES.map(function(mm){var m=mm[0];return "<option"+(S.store.mode===m?" selected":"")+">"+m+"</option>"}).join("")+"</select>"],
  ["店名","客人小票和叫号屏上显示的名字。",'<input id="wz-name" style="width:100%" value="'+esc(S.store.name)+'">'],
  ["桌台","推荐：一楼大厅8桌、二楼包间4间、露台3桌、吧台3位，可在店面设置里批量增减。",""],
  ["菜品","已备好川菜演示菜单，在店面设置里改成你的菜和价格，支持称重菜和套餐组合。",""],
  ["支付","微信、支付宝、现金、刷卡、签单、团购验券在系统设置里开关；真支付在系统设置「真支付」填服务商接口和商户号开通，结账扫客人付款码到账才结账。",""],
  ["打印","打印机在打印模块绑定真打印通道：USB直连、蓝牙、串口选一次设备，网口走本机打印助手，装驱动的选 Windows驱动；绑好打测试页验证。",""],
  ["电子秤","称重设备在首页「设备」模块的「电子秤」里：选品牌（默认顶尖）、连接方式、称重单位，称重菜点单自动取重。",""],
  ["会员","等级、活动、报表、查询、会员卡、会员价、储值、积分、优惠券、生日、短信、导入都在会员模块。",""],
  ["完成","设置好了，回到营业界面单击选桌、双击桌台就能开台点菜。祝生意兴隆！",""]];
 var s=steps[step];
 showModal("<h2>推荐设置 · 第 "+(step+1)+" / "+steps.length+" 步："+s[0]+"</h2><p>"+s[1]+"</p>"+s[2]
  +'<div class="foot">'+(step>0?'<button class="btn" data-act="wizard-step" data-s="'+(step-1)+'">上一步</button>':"")
  +'<button class="btn" data-act="close">跳过</button>'
  +(step<steps.length-1?'<button class="btn pri big" data-act="wizard-step" data-s="'+(step+1)+'">下一步</button>'
    :'<button class="btn pri big" data-act="wizard-done">完成</button>')+"</div>");
}

