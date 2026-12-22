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
