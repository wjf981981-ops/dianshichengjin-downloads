function __fsc100795(__fsL100715){
__fsL100715.reason=((document.getElementById("bk-ret-reason")||{}).value||"其他");
S._bkVoidReason=__fsL100715.reason;
save();
__fsL100715.bill=((S.bills||[]).filter(function(x){
   return x.id===__fsL100715.el.getAttribute("data-id")})[0]);
if(__fsL100715.bill)billVoidModal(__fsL100715.bill)
}
function __fsc100797(__fsL100715){
if(__fsL100715.a==="cfg-save"){
  __fsL100715.c=(__fsL100715.__up.bkCfg());
  __fsL100715.c.nearHours=Math.max(1,parseFloat((document.getElementById("bk-near-hours")||{}).value)||6);
  __fsL100715.c.nearDisc=Math.min(10,Math.max(1,parseFloat((document.getElementById("bk-near-disc")||{}).value)||7));
  __fsL100715.c.depositPct=Math.min(100,Math.max(0,parseFloat((document.getElementById("bk-dep-pct")||{}).value)||0));
  save();render();toast("烘焙规则已保存")}
}
function __fsc100799(__fsL100715){
if(__fsL100715.a==="return-pick"||__fsL100715.a==="return-all"){var __fso100796=__fsc100795(__fsL100715);if(__fso100796&&(__fso100796.__r||__fso100796.__b||__fso100796.__c))return __fso100796;}else{var __fso100798=__fsc100797(__fsL100715);if(__fso100798&&(__fso100798.__r||__fso100798.__b||__fso100798.__c))return __fso100798;}
}
function __fsc100801(__fsL100715){
if(__fsL100715.a==="return-search"){var __fso100794=__fsc100793(__fsL100715);if(__fso100794&&(__fso100794.__r||__fso100794.__b||__fso100794.__c))return __fso100794;}else{var __fso100800=__fsc100799(__fsL100715);if(__fso100800&&(__fso100800.__r||__fso100800.__b||__fso100800.__c))return __fso100800;}
}
function __fsc100803(__fsL100715){
if(__fsL100715.a==="return-open"){var __fso100792=__fsc100791(__fsL100715);if(__fso100792&&(__fso100792.__r||__fso100792.__b||__fso100792.__c))return __fso100792;}else{var __fso100802=__fsc100801(__fsL100715);if(__fso100802&&(__fso100802.__r||__fso100802.__b||__fso100802.__c))return __fso100802;}
}
function __fsc100805(__fsL100715){
if(__fsL100715.a==="batch-sold"||__fsL100715.a==="batch-del"){var __fso100790=__fsc100789(__fsL100715);if(__fso100790&&(__fso100790.__r||__fso100790.__b||__fso100790.__c))return __fso100790;}else{var __fso100804=__fsc100803(__fsL100715);if(__fso100804&&(__fso100804.__r||__fso100804.__b||__fso100804.__c))return __fso100804;}
}
function __fsc100807(__fsL100715){
if(__fsL100715.a==="batch-add"){var __fso100788=__fsc100787(__fsL100715);if(__fso100788&&(__fso100788.__r||__fso100788.__b||__fso100788.__c))return __fso100788;}else{var __fso100806=__fsc100805(__fsL100715);if(__fso100806&&(__fso100806.__r||__fso100806.__b||__fso100806.__c))return __fso100806;}
}
function __fsc100809(__fsL100715){
if(__fsL100715.a==="batch-register"){var __fso100786=__fsc100785(__fsL100715);if(__fso100786&&(__fso100786.__r||__fso100786.__b||__fso100786.__c))return __fso100786;}else{var __fso100808=__fsc100807(__fsL100715);if(__fso100808&&(__fso100808.__r||__fso100808.__b||__fso100808.__c))return __fso100808;}
}
function __fsc100811(__fsL100715){
if(__fsL100715.a==="batch-open"){var __fso100784=__fsc100783(__fsL100715);if(__fso100784&&(__fso100784.__r||__fso100784.__b||__fso100784.__c))return __fso100784;}else{var __fso100810=__fsc100809(__fsL100715);if(__fso100810&&(__fso100810.__r||__fso100810.__b||__fso100810.__c))return __fso100810;}
}
function __fsc100813(__fsL100715){
if(__fsL100715.a==="res-next"||__fsL100715.a==="res-cancel"){var __fso100782=__fsc100781(__fsL100715);if(__fso100782&&(__fso100782.__r||__fso100782.__b||__fso100782.__c))return __fso100782;}else{var __fso100812=__fsc100811(__fsL100715);if(__fso100812&&(__fso100812.__r||__fso100812.__b||__fso100812.__c))return __fso100812;}
}
function __fsc100815(__fsL100715){
if(__fsL100715.a==="res-tail"){var __fso100780=__fsc100779(__fsL100715);if(__fso100780&&(__fso100780.__r||__fso100780.__b||__fso100780.__c))return __fso100780;}else{var __fso100814=__fsc100813(__fsL100715);if(__fso100814&&(__fso100814.__r||__fso100814.__b||__fso100814.__c))return __fso100814;}
}
function __fsc100817(__fsL100715){
if(__fsL100715.a==="bookings-open"){var __fso100778=__fsc100777(__fsL100715);if(__fso100778&&(__fso100778.__r||__fso100778.__b||__fso100778.__c))return __fso100778;}else{var __fso100816=__fsc100815(__fsL100715);if(__fso100816&&(__fso100816.__r||__fso100816.__b||__fso100816.__c))return __fso100816;}
}
function __fsc100819(__fsL100715){
if(__fsL100715.a==="cake-save"){var __fso100776=__fsc100775(__fsL100715);if(__fso100776&&(__fso100776.__r||__fso100776.__b||__fso100776.__c))return __fso100776;}else{var __fso100818=__fsc100817(__fsL100715);if(__fso100818&&(__fso100818.__r||__fso100818.__b||__fso100818.__c))return __fso100818;}
}
function __fsc100821(__fsL100715){
if(__fsL100715.a==="cake-open"){var __fso100774=__fsc100773(__fsL100715);if(__fso100774&&(__fso100774.__r||__fso100774.__b||__fso100774.__c))return __fso100774;}else{var __fso100820=__fsc100819(__fsL100715);if(__fso100820&&(__fso100820.__r||__fso100820.__b||__fso100820.__c))return __fso100820;}
}
function __fsc100823(__fsL100715){
if(__fsL100715.a==="drink-do"){var __fso100772=__fsc100771(__fsL100715);if(__fso100772&&(__fso100772.__r||__fso100772.__b||__fso100772.__c))return __fso100772;}else{var __fso100822=__fsc100821(__fsL100715);if(__fso100822&&(__fso100822.__r||__fso100822.__b||__fso100822.__c))return __fso100822;}
}
function __fsc100825(__fsL100715){
if(__fsL100715.a==="drink-opt"){var __fso100770=__fsc100769(__fsL100715);if(__fso100770&&(__fso100770.__r||__fso100770.__b||__fso100770.__c))return __fso100770;}else{var __fso100824=__fsc100823(__fsL100715);if(__fso100824&&(__fso100824.__r||__fso100824.__b||__fso100824.__c))return __fso100824;}
}
function __fsc100827(__fsL100715){
if(__fsL100715.a==="pair-add"){var __fso100768=__fsc100767(__fsL100715);if(__fso100768&&(__fso100768.__r||__fso100768.__b||__fso100768.__c))return __fso100768;}else{var __fso100826=__fsc100825(__fsL100715);if(__fso100826&&(__fso100826.__r||__fso100826.__b||__fso100826.__c))return __fso100826;}
}
function __fsc100829(__fsL100715){
if(__fsL100715.a==="weigh-do"){var __fso100766=__fsc100765(__fsL100715);if(__fso100766&&(__fso100766.__r||__fso100766.__b||__fso100766.__c))return __fso100766;}else{var __fso100828=__fsc100827(__fsL100715);if(__fso100828&&(__fso100828.__r||__fso100828.__b||__fso100828.__c))return __fso100828;}
}
function __fsc100831(__fsL100715){
if(__fsL100715.a==="weigh-quick"){var __fso100764=__fsc100763(__fsL100715);if(__fso100764&&(__fso100764.__r||__fso100764.__b||__fso100764.__c))return __fso100764;}else{var __fso100830=__fsc100829(__fsL100715);if(__fso100830&&(__fso100830.__r||__fso100830.__b||__fso100830.__c))return __fso100830;}
}
function __fsc100833(__fsL100715){
if(__fsL100715.a==="mem-clear"){var __fso100762=__fsc100761(__fsL100715);if(__fso100762&&(__fso100762.__r||__fso100762.__b||__fso100762.__c))return __fso100762;}else{var __fso100832=__fsc100831(__fsL100715);if(__fso100832&&(__fso100832.__r||__fso100832.__b||__fso100832.__c))return __fso100832;}
}
function __fsc100835(__fsL100715){
if(__fsL100715.a==="mem-pick"){var __fso100760=__fsc100759(__fsL100715);if(__fso100760&&(__fso100760.__r||__fso100760.__b||__fso100760.__c))return __fso100760;}else{var __fso100834=__fsc100833(__fsL100715);if(__fso100834&&(__fso100834.__r||__fso100834.__b||__fso100834.__c))return __fso100834;}
}
function __fsc100837(__fsL100715){
if(__fsL100715.a==="seed-apply"){var __fso100758=__fsc100757(__fsL100715);if(__fso100758&&(__fso100758.__r||__fso100758.__b||__fso100758.__c))return __fso100758;}else{var __fso100836=__fsc100835(__fsL100715);if(__fso100836&&(__fso100836.__r||__fso100836.__b||__fso100836.__c))return __fso100836;}
}
function __fsc100839(__fsL100715){
if(__fsL100715.a==="seed-open"){var __fso100756=__fsc100755(__fsL100715);if(__fso100756&&(__fso100756.__r||__fso100756.__b||__fso100756.__c))return __fso100756;}else{var __fso100838=__fsc100837(__fsL100715);if(__fso100838&&(__fso100838.__r||__fso100838.__b||__fso100838.__c))return __fso100838;}
}
function __fsc100841(__fsL100715){
if(!__fsL100715.__up.bkOn())return {__r:1,v:undefined};
__fsL100715.actEl=(__fsL100715.e.target.closest?__fsL100715.e.target.closest("[data-act]"):null);
__fsL100715.act=(__fsL100715.actEl?__fsL100715.actEl.getAttribute("data-act"):"");
if(__fsL100715.act==="fast-hold"){
  __fsL100715.snap=({memberId:S.bakeryMemberId||"",note:S.fastNote||"",
   holds:(S.holds||[]).map(function(h){return h.id})});
  setTimeout(function(){
   var nh=(S.holds||[]).filter(function(h){
    return __fsL100715.snap.holds.indexOf(h.id)<0&&h.fast})[0];
   if(nh){nh.memberId=__fsL100715.snap.memberId;nh.fastNote=__fsL100715.snap.note;
    nh.bakery=true;S.bakeryMemberId="";save()}},0)}
}
function __fsc100842(__fsL100715){
if(__fsL100715.act==="hold-resume"){
  __fsL100715.hid=(__fsL100715.actEl.getAttribute("data-id"));
  __fsL100715.hd=((S.holds||[]).filter(function(h){return h.id===__fsL100715.hid})[0]);
  if(__fsL100715.hd&&__fsL100715.hd.fast)setTimeout(function(){
   if(__fsL100715.hd.memberId)S.bakeryMemberId=__fsL100715.hd.memberId;
   if(__fsL100715.hd.fastNote!=null)S.fastNote=__fsL100715.hd.fastNote;
   save();render()},0)}
}
function __fsc100843(__fsL100715){
if(__fsL100715.act==="add-fast"&&__fsL100715.actEl){
  __fsL100715.d0=(dishById(__fsL100715.actEl.getAttribute("data-id")));
  if(__fsL100715.d0&&(__fsL100715.d0.weighed||__fsL100715.__up.bkIsDrinkDish(__fsL100715.d0)||__fsL100715.__up.bkExpiredOnly(__fsL100715.d0))){
   __fsL100715.e.stopPropagation();__fsL100715.e.preventDefault();
   if(__fsL100715.__up.bkExpiredOnly(__fsL100715.d0)){toast(__fsL100715.d0.name+" 批次已过期，不能售卖，先下架");return {__r:1,v:undefined};}
   if(__fsL100715.d0.weighed)__fsL100715.__up.bkWeighOpen(__fsL100715.d0);else __fsL100715.__up.bkDrinkOpen(__fsL100715.d0);
   return {__r:1,v:undefined};}}
__fsL100715.el=(__fsL100715.e.target.closest?__fsL100715.e.target.closest("[data-bk-act]"):null);
if(!__fsL100715.el)return {__r:1,v:undefined};
__fsL100715.a=(__fsL100715.el.getAttribute("data-bk-act"));
__fsL100715.e.stopPropagation();
__fsL100715.e.preventDefault();
}
function __fsc100844(__fsL100715){
if(__fsL100715.a==="plu-go"){var __fso100754=__fsc100753(__fsL100715);if(__fso100754&&(__fso100754.__r||__fso100754.__b||__fso100754.__c))return __fso100754;}else{var __fso100840=__fsc100839(__fsL100715);if(__fso100840&&(__fso100840.__r||__fso100840.__b||__fso100840.__c))return __fso100840;}
}
function __fsd100752(Lup,__this,__args,e){var __fsL100715={__up:Lup,__this:__this,__args:__args};__fsL100715.e=e;var __hs=[__fsc100841,__fsc100842,__fsc100843,__fsc100844];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsp100751(__fsL100715){return (function (e){return __fsd100752(__fsL100715,this,arguments,e)})}
function __fsc100847(__fsL100715){
if(S.bakeryMemberId&&memberById(S.bakeryMemberId)&&!co.memberId){
    co.memberId=S.bakeryMemberId;
    __fsL100715.hb=(document.getElementById("memBar-co"));
    if(__fsL100715.hb)__fsL100715.hb.innerHTML=memBarInner("co",co.memberId);
    ensureMemberCfg();
    __fsL100715.discEl=(document.getElementById("co-disc"));
    if(__fsL100715.discEl)__fsL100715.discEl.value=S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(co.memberId)).discount:100;
    __fsL100715.cw=(document.getElementById("co-coupon-wrap"));
    if(__fsL100715.cw)__fsL100715.cw.innerHTML=coCouponHtml()}
["co-service-pct","co-tableware","co-pack","co-delivery","co-tip"]
    .forEach(function(id){
     var el=document.getElementById(id);
     if(el){el.value=0;var l=el.closest("label");
      if(l)l.style.display="none"}});
__fsL100715.head=(document.querySelector("#modalBox .co-head h2"));
if(__fsL100715.head&&__fsL100715.head.textContent.indexOf("烘焙")<0)
    __fsL100715.head.textContent=__fsL100715.head.textContent+" · 烘焙";
__fsL100715.dep=(__fsL100715.__up.bkCakeLineAmt(__fsL100715.order,"deposit"));__fsL100715.tail=(__fsL100715.__up.bkCakeLineAmt(__fsL100715.order,"tail"));
__fsL100715.noteEl=(document.getElementById("co-note"));
if(__fsL100715.noteEl)__fsL100715.noteEl.value=["烘焙",
    __fsL100715.dep?"蛋糕定金 "+money(__fsL100715.dep):"",
    __fsL100715.tail?"蛋糕尾款 "+money(__fsL100715.tail):"",
    __fsL100715.__up.bkItems(__fsL100715.order).some(__fsL100715.__up.bkIsWeighedLine)?"称重散装":"",
    __fsL100715.__up.bkItems(__fsL100715.order).some(__fsL100715.__up.bkIsDrinkLine)?"现做饮品":"",
    __fsL100715.__up.bkItems(__fsL100715.order).some(function(i){return i.itemDisc})?"临期折扣":"",
    S.fastNote||""].filter(Boolean).join(" · ");
}
function __fsc100848(__fsL100715){
if(typeof coRecalc==="function")coRecalc();
}
function __fsc100850(__fsL100715){
if(__fsL100715.__up.bkOn()&&__fsL100715.ctx==="fast"&&typeof co!=="undefined"&&co){var __fso100849=__fsc100847(__fsL100715);if(!__fso100849)__fso100849=__fsc100848(__fsL100715);if(__fso100849&&(__fso100849.__r||__fso100849.__b||__fso100849.__c))return __fso100849;}
}
function __fsc100853(__fsL100715){
console.error("bk checkout",__fsL100715.e)
}
function __fsc100855(__fsL100715){
__fsL100715.r=(__fsL100715.__up._checkoutModal.apply(__fsL100715.__this,__fsL100715.__args));
try{var __fso100851=__fsc100850(__fsL100715);if(__fso100851&&(__fso100851.__r||__fso100851.__b||__fso100851.__c))return __fso100851;}catch(__fse100852){__fsL100715.e=__fse100852;var __fso100854=__fsc100853(__fsL100715);if(__fso100854&&(__fso100854.__r||__fso100854.__b||__fso100854.__c))return __fso100854;}
return {__r:1,v:(__fsL100715.r)};
}
function __fsd100846(Lup,__this,__args,order,ctx,label,deposit,tableId,holdId){var __fsL100715={__up:Lup,__this:__this,__args:__args};__fsL100715.order=order;__fsL100715.ctx=ctx;__fsL100715.label=label;__fsL100715.deposit=deposit;__fsL100715.tableId=tableId;__fsL100715.holdId=holdId;var __hs=[__fsc100855];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsp100845(__fsL100715){return (function (order,ctx,label,deposit,tableId,holdId){return __fsd100846(__fsL100715,this,arguments,order,ctx,label,deposit,tableId,holdId)})}
function __fsc100858(__fsL100715){
__fsL100715.bill=(S.bills[0]);__fsL100715.items=(__fsL100715.__up.bkItems(__fsL100715.bill.items||[]));
__fsL100715.bill.bakery={items:__fsL100715.__up.bkCount(__fsL100715.bill.items||[]),
    weighed:__fsL100715.items.filter(__fsL100715.__up.bkIsWeighedLine).length,
    drinks:__fsL100715.items.filter(__fsL100715.__up.bkIsDrinkLine).length,
    deposit:__fsL100715.__up.bkCakeLineAmt(__fsL100715.bill.items||[],"deposit"),
    tail:__fsL100715.__up.bkCakeLineAmt(__fsL100715.bill.items||[],"tail"),
    nearDiscAmt:__fsL100715.__up.bkR2(__fsL100715.items.filter(function(i){return i.itemDisc&&i.origPrice})
     .reduce(function(s,i){return s+(i.origPrice-i.price)*i.qty},0)),
    memberId:__fsL100715.bill.memberId||""};
__fsL100715.items.forEach(function(i){
    if(!i.bkResId)return;
    var res=__fsL100715.__up.bkData().reservations.filter(function(x){return x.id===i.bkResId})[0];
    if(!res)return;
    if(i.bkKind==="deposit"){res.depositPaid=true;res.depositInCart=false}
    if(i.bkKind==="tail"){res.tailPaid=true;res.tailInCart=false;
     if(res.status==="制作中")res.status="待取货"}});
}
function __fsc100859(__fsL100715){
__fsL100715.__up.bkData().reservations.forEach(function(res){
    if(res.tailInCart&&__fsL100715.bill.bakery.tail>0
     &&!__fsL100715.items.some(function(i){return i.bkResId===res.id})){
     res.tailPaid=true;res.tailInCart=false}});
S.bakeryMemberId="";
save();
render();
showModal('<div style="text-align:center;padding:18px 8px">'
    +'<div class="muted" style="font-size:17px">收款成功 · 烘焙</div>'
    +'<div style="font-size:64px;font-weight:800;line-height:1.2">'
    +money(__fsL100715.bill.paid)+'</div>'
    +'<div style="font-size:18px">'+__fsL100715.bill.bakery.items+' 件'
    +(__fsL100715.bill.bakery.deposit>0?' · 蛋糕定金 '+money(__fsL100715.bill.bakery.deposit):"")
    +(__fsL100715.bill.bakery.tail>0?' · 蛋糕尾款 '+money(__fsL100715.bill.bakery.tail):"")
    +' · '+esc(__fsL100715.bill.method||"")
    +(__fsL100715.bill.change>0?' · 找零 '+money(__fsL100715.bill.change):"")+'</div>'
    +'<div class="muted" style="margin-top:6px">'+esc(__fsL100715.bill.id)+'</div>'
    +'<div class="foot" style="justify-content:center">'
    +'<button class="btn pri big" data-act="close">下一单</button></div></div>');
setTimeout(function(){
    var mb=document.getElementById("modalBox");
    if(mb&&mb.textContent.indexOf("收款成功 · 烘焙")>=0)closeModal()},3000);
}
function __fsc100861(__fsL100715){
if(__fsL100715.isBk&&(S.bills||[]).length>__fsL100715.before&&S.bills[0]
   &&S.bills[0].id!==__fsL100715.beforeId){var __fso100860=__fsc100858(__fsL100715);if(!__fso100860)__fso100860=__fsc100859(__fsL100715);if(__fso100860&&(__fso100860.__r||__fso100860.__b||__fso100860.__c))return __fso100860;}
}
function __fsc100864(__fsL100715){
console.error("bk finish",__fsL100715.e)
}
function __fsc100866(__fsL100715){
__fsL100715.isBk=(__fsL100715.__up.bkOn()&&typeof co!=="undefined"&&co&&co.ctx==="fast");
__fsL100715.before=(__fsL100715.isBk?(S.bills||[]).length:0);
__fsL100715.beforeId=(__fsL100715.isBk&&S.bills[0]?S.bills[0].id:"");
__fsL100715.r=(__fsL100715.__up._finish.apply(__fsL100715.__this,__fsL100715.__args));
}
function __fsc100867(__fsL100715){
try{var __fso100862=__fsc100861(__fsL100715);if(__fso100862&&(__fso100862.__r||__fso100862.__b||__fso100862.__c))return __fso100862;}catch(__fse100863){__fsL100715.e=__fse100863;var __fso100865=__fsc100864(__fsL100715);if(__fso100865&&(__fso100865.__r||__fso100865.__b||__fso100865.__c))return __fso100865;}
return {__r:1,v:(__fsL100715.r)};
}
function __fsd100857(Lup,__this,__args){var __fsL100715={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100866,__fsc100867];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsp100856(__fsL100715){return (function (){return __fsd100857(__fsL100715,this,arguments)})}
function __fsc100868(__fsL100715){
__fsL100715.BK_HIDE_VIEWS=(["biz","reserve","call","delivery"]);
__fsL100715.BK_HIDE_RE=(/桌台|桌码|等位|外卖|厨房|后厨|KDS|出餐|叫号|取餐|奶茶|珍珠|椰果|芋圆|奶盖|咖啡|拿铁|火锅|锅底|烧烤|酒吧|存酒|自助餐|市别|茶位|开台|厅面|饭店区域|固价菜|套餐子品|业态一键|区域可售|品项推锁|堂食|换货|零售|扫码入单|购物袋/);
__fsL100715.BK_CATS=(["现烤面包","蛋糕西点","甜点","称重散装","现做饮品","饼干礼盒"]);
__fsL100715.BK_MILK_CATS=(["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃"]);
__fsL100715.BK_COFFEE_CATS=(["经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐"]);
__fsL100715.BK_OTHER_CATS=(["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","套餐",
 "人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食","饮料","甜品",
 "烘焙","面包蛋糕","零售","酒水","锅底","蘸料","串类","涮肉","海鲜水产",
 "丸滑","菌菇蔬菜","豆制品","主食小吃","饮品甜品","饮料酒水","零食糖果",
 "方便食品","熟食便当","面包甜品","冷藏冷冻","日用百货","称重生鲜"]
 .concat(__fsL100715.BK_MILK_CATS,__fsL100715.BK_COFFEE_CATS));
__fsL100715._globalSearchIndex=(window.globalSearchIndex);
if(typeof __fsL100715._globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=__fsL100715._globalSearchIndex.apply(this,arguments);
  if(!__fsL100715.bkOn())return idx;
  return idx.filter(function(x){
   if(__fsL100715.BK_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   if(x.group==="桌台")return false;
   var s=(x.name||"")+" "+(x.sub||"");
   if(/烘焙|蛋糕|称重|现烤|面包|甜点|现做饮品/.test(s))return true;
   if(__fsL100715.BK_HIDE_RE.test(s))return false;
   return true})};
__fsL100715.BK_SEED=([
 ["现烤面包",[["现烤吐司",28,"BK1001"],["牛角包",12,"BK1002"],
  ["菠萝包",9,"BK1003"],["红豆包",8,"BK1004"],
  ["全麦面包",16,"BK1005"],["餐包（6个）",18,"BK1006"]]],
 ["蛋糕西点",[["鲜奶油蛋糕",128,"BK2001"],["草莓奶油蛋糕",138,"BK2002"],
  ["芒果慕斯蛋糕",148,"BK2003"],["提拉米苏",158,"BK2004"],
  ["芝士蛋糕块",22,"BK2005"],["瑞士卷",18,"BK2006"]]],
 ["甜点",[["蛋挞",7,"BK3001"],["泡芙",10,"BK3002"],["布丁",12,"BK3003"],
  ["马卡龙（6粒）",36,"BK3004"],["慕斯杯",20,"BK3005"]]],
 ["称重散装",[["散装曲奇",39.8,"20001",1],["散装面包干",29.8,"20002",1],
  ["切片蛋糕",68,"20003",1],["散装麻花",24.8,"20004",1],
  ["散装桃酥",32.8,"20005",1]]],
 ["现做饮品",[["现磨美式",15,"BK5001"],["拿铁",18,"BK5002"],
  ["热牛奶",10,"BK5003"],["鲜榨橙汁",16,"BK5004"],
  ["柠檬茶",13,"BK5005"],["热可可",16,"BK5006"]]],
 ["饼干礼盒",[["手工饼干礼盒",68,"BK6001"],["节日糕点礼盒",128,"BK6002"],
  ["生日蜡烛套装",10,"BK6003"],["蛋糕刀叉套装",6,"BK6004"]]]]);
}
function __fsc100869(__fsL100715){
window.bkMemInput=function(v){
 var box=document.getElementById("bkMemRes");if(!box)return;
 v=String(v||"").trim();
 if(!v){box.innerHTML="";return}
 var list=(typeof memberSearch==="function")?memberSearch(v):[];
 box.innerHTML=list.length?'<div class="mem-res">'+list.map(function(m){
  return '<button data-bk-act="mem-pick" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level||"")+'</span><span>'
   +esc(maskPhone(m.phone||""))+(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+'</span>'
   +'<span class="muted">储值 '+money(m.balance||0)+' · 积分 '+(m.points||0)
   +'</span></button>'}).join("")+'</div>'
  :'<div class="mem-res"><span class="muted">暂无会员</span></div>'};
__fsL100715._bkWeigh=(null);
window.bkWeighCalc=function(){
 var d=dishById(__fsL100715._bkWeigh.id);if(!d)return;
 var jin=Math.max(0,parseFloat((document.getElementById("bk-weigh-jin")||{}).value)||0);
 __fsL100715._bkWeigh.jin=jin;
 var g=document.getElementById("bk-weigh-gram");if(g)g.value=Math.round(jin*500);
 var a=document.getElementById("bk-weigh-amt");if(a)a.textContent=money(__fsL100715.bkR2(d.price*jin))};
}
function __fsc100870(__fsL100715){
window.bkWeighGram=function(){
 var gram=Math.max(0,parseFloat((document.getElementById("bk-weigh-gram")||{}).value)||0);
 var jinEl=document.getElementById("bk-weigh-jin");
 if(jinEl)jinEl.value=Math.round(gram/500*100)/100;
 bkWeighCalc()};
__fsL100715._bkDrink=(null);
}
function __fsc100871(__fsL100715){
window.bkCakeCalc=function(reprice){
 var cake=(document.getElementById("bkc-cake")||{}).value;
 var size=(document.getElementById("bkc-size")||{}).value;
 var amtEl=document.getElementById("bkc-amount");
 var depEl=document.getElementById("bkc-deposit");
 if(reprice&&cake&&size&&amtEl){
  var amt=__fsL100715.bkCakePrice(cake,size);amtEl.value=amt;
  if(depEl)depEl.value=__fsL100715.bkR2(amt*__fsL100715.bkCfg().depositPct/100)}
 var amt2=Math.max(0,parseFloat((amtEl||{}).value)||0);
 var dep2=Math.min(amt2,Math.max(0,parseFloat((depEl||{}).value)||0));
 var tail=document.getElementById("bkc-tail");
 if(tail)tail.textContent=money(__fsL100715.bkR2(amt2-dep2))};
void((document).addEventListener(("click"),__fsp100751(__fsL100715),(true)));
}
function __fsc100872(__fsL100715){
document.addEventListener("keydown",function(e){
 if(!__fsL100715.bkOn()||e.key!=="Enter"||!e.target)return;
 if(e.target.id==="bk-plu"){
  e.preventDefault();e.stopPropagation();
  var v=e.target.value;e.target.value="";__fsL100715.bkPluAdd(v)}
 else if(e.target.id==="bk-ret-q"){
  e.preventDefault();
  document.getElementById("bkRetRes").innerHTML
   =__fsL100715.bkBillRowsHtml(__fsL100715.bkFindBills(e.target.value))}
 else if(e.target.id==="bk-weigh-jin"||e.target.id==="bk-weigh-gram"){
  e.preventDefault();__fsL100715.bkWeighDo()}
},true);
__fsL100715._render=(window.render);
window.render=function(){var r=__fsL100715._render.apply(this,arguments);
 try{__fsL100715.bkDecorate()}catch(e){console.error("bkDecorate",e)}return r};
__fsL100715._checkoutModal=(window.checkoutModal);
void((window.checkoutModal = __fsp100845(__fsL100715)));
__fsL100715._finish=(window.finishCheckoutNow);
void((window.finishCheckoutNow = __fsp100856(__fsL100715)));
__fsL100715._unsettled=(window.unsettledModal);
window.unsettledModal=function(kind){
 if(__fsL100715.bkOn()){
  var s=__fsL100715.bkSummary();
  if(s.holds>0||s.pending>0){
   var isDaily=kind==="daily";
   showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
    +'<p style="font-size:17px">挂单 <b>'+s.holds+' 单</b> · 待制作/待取货蛋糕 <b>'
    +s.pending+' 单</b>。</p>'
    +__fsL100715.bkSummaryHtml()
    +'<p>'+(isDaily
      ?"先处理挂单，再日结；待取货蛋糕交代清楚。"
      :"挂单和待取货蛋糕可带到下个班，不会丢；确认无误可继续交班。")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(isDaily?"":'<button class="btn pri big" data-act="handover-force">确认带到下班，继续交班</button>')
    +'</div>',true);
   return true}
  return false}
 return __fsL100715._unsettled.apply(this,arguments)};
__fsL100715._handoverModal=(window.handoverModal);
}
function __fsc100873(__fsL100715){
window.handoverModal=function(){
 var r=__fsL100715._handoverModal.apply(this,arguments);
 try{
  if(__fsL100715.bkOn()){
   var h2=document.querySelector("#modalBox h2");
   if(h2)h2.insertAdjacentHTML("afterend",__fsL100715.bkSummaryHtml());
   else{var foot=document.querySelector("#modalBox .foot");
    if(foot)foot.insertAdjacentHTML("beforebegin",__fsL100715.bkSummaryHtml())}}
 }catch(e){console.error("bk handover",e)}
 return r};
__fsL100715._handoverText=(window.handoverText);
window.handoverText=function(st,extra){
 var txt=__fsL100715._handoverText.apply(this,arguments);
 try{
  if(__fsL100715.bkOn()){
   var s=__fsL100715.bkSummary();
   txt+="\n烘焙 "+s.orders+"单 "+s.items+"件 "+money(s.amt)
    +"\n称重散装 "+s.weighed+"件 现做饮品 "+s.drinks+"杯 会员单 "+s.memberOrders+"单"
    +"\n蛋糕定金 "+money(s.deposit)+" 尾款 "+money(s.tail)
    +" 今日取货 "+s.bookingsToday+"单 待制作/待取货 "+s.pending+"单"
    +"\n临期批次 "+s.nearBatches+"批 临期让利 "+money(s.nearDiscAmt)
    +" 退单 "+s.returns+"单 "+money(s.returnAmt)+" 挂单 "+s.holds+"单"}
 }catch(e){}
 return txt};
__fsL100715._receiptText=(window.receiptText);
}
function __fsc100874(__fsL100715){
window.receiptText=function(b,skipHead){
 var txt=__fsL100715._receiptText.apply(this,arguments);
 try{
  if(b&&(b.bakery||__fsL100715.bkOn())){
   txt=txt.split("\n").filter(function(l){
    return !/桌台:|堂食/.test(l)}).join("\n");
   var extra="烘焙 "+__fsL100715.bkCount(b.items||[])+" 件"
    +(__fsL100715.bkCakeLineAmt(b.items||[],"deposit")>0
      ?" · 蛋糕定金 "+money(__fsL100715.bkCakeLineAmt(b.items||[],"deposit")):"")
    +(__fsL100715.bkCakeLineAmt(b.items||[],"tail")>0
      ?" · 蛋糕尾款 "+money(__fsL100715.bkCakeLineAmt(b.items||[],"tail")):"");
   if(txt.indexOf(extra)<0)txt=txt.replace(/\n(?=[^\n]*$)/,"\n"+extra+"\n");
   if(b.voidReason&&txt.indexOf("退单原因")<0)
    txt+="\n退单原因："+b.voidReason}
 }catch(e){}
 return txt};
__fsL100715._applyVoid=(window.applyBillVoid);
}
function __fsc100875(__fsL100715){
window.applyBillVoid=function(b,sel,after){
 var r=__fsL100715._applyVoid.apply(this,arguments);
 setTimeout(function(){
  try{
   if(b&&(b.voided||(b.refundAmt||0)>0)&&S._bkVoidReason){
    b.voidReason=S._bkVoidReason;S._bkVoidReason="";save()}
  }catch(e){}
 },50);
 return r};
__fsL100715.st=(document.createElement("style"));
__fsL100715.st.textContent=
"body.bk-on [data-act=go][data-v=biz],body.bk-on [data-act=go][data-v=reserve],"
+"body.bk-on [data-act=go][data-v=call],body.bk-on [data-act=go][data-v=delivery],"
+"body.bk-on #waitTopBtn{display:none!important}"
+".bk-topbar{display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap}"
+".bk-topbar input{min-height:56px;font-size:18px;padding:0 14px;min-width:220px}"
+".bk-code{display:block;font-size:13px;margin-top:4px}"
+".bk-summary .cc-row{display:flex;justify-content:space-between;gap:16px;padding:6px 0;border-bottom:1px solid #eee3cd}"
+".bk-mem{border:1.5px solid #c9a86a;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".bk-mem input{min-height:44px;font-size:16px}"
+".bk-pair{border:1.5px solid #e5d5ae;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fffdf6}"
+".bk-pair .btn{min-height:44px}"
+".bk-disc{color:#b45309;font-weight:700;font-size:14px;margin-top:2px}";
document.head.appendChild(__fsL100715.st);
window.BK={cfg:__fsL100715.bkCfg,pluAdd:__fsL100715.bkPluAdd,summary:__fsL100715.bkSummary,
 seedPlan:__fsL100715.bkSeedPlan,seedApply:__fsL100715.bkSeedApply,catHidden:__fsL100715.bkCatHidden,
 weighOpen:__fsL100715.bkWeighOpen,drinkOpen:__fsL100715.bkDrinkOpen,cakeOpen:__fsL100715.bkCakeOpen,
 bookingsOpen:__fsL100715.bkBookingsOpen,batchOpen:__fsL100715.bkBatchOpen,batchState:__fsL100715.bkBatchState,
 findBills:__fsL100715.bkFindBills,returnOpen:__fsL100715.bkReturnOpen,pending:__fsL100715.bkPending};
try{__fsL100715.bkDecorate()}catch(e){}
setInterval(function(){
 try{
  document.body.classList.toggle("bk-on",__fsL100715.bkOn());
  if(__fsL100715.bkOn()&&typeof view!=="undefined"&&view==="store")__fsL100715.bkIsolate();
 }catch(e){}
},1000);
}
function __fsd100716(Lup,__this,__args){var __fsL100715={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100738,__fsc100739,__fsc100740,__fsc100741,__fsc100742,__fsc100743,__fsc100744,__fsc100745,__fsc100746,__fsc100747,__fsc100748,__fsc100749,__fsc100750,__fsc100868,__fsc100869,__fsc100870,__fsc100871,__fsc100872,__fsc100873,__fsc100874,__fsc100875];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100715);if(__o&&__o.__r)return __o.v}}
function __fsc100876(__fsL100715){
__fsL100715.bkBoot=function bkBoot(){return __fsd100716(__fsL100715,this,arguments)};
}
