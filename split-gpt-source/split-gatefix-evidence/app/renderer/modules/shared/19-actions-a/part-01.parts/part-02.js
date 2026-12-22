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
