/* 点食成金补丁层 patch-21-dscj-checkout-mempay-js.js（原 index.html 80516 行，须在主脚本后按序加载） */
function __fsc104749(__fsL104747){
__fsL104747.seen=({});__fsL104747.list=((__fsL104747.m.coupons||[]).filter(function(c){
   if(c.used||(typeof couponTplOn==="function"&&!couponTplOn(c)))return false;
   if(c.id&&__fsL104747.seen[c.id])return false;if(c.id)__fsL104747.seen[c.id]=1;return true}));
}
function __fsc104750(__fsL104747){
__fsL104747.seen2=({});__fsL104747.cards=((__fsL104747.m.cards||[]).filter(function(card){
   if(typeof memCardUsable==="function"&&!memCardUsable(card))return false;
   if(card.id&&__fsL104747.seen2[card.id])return false;if(card.id)__fsL104747.seen2[card.id]=1;return true}));
return {__r:1,v:({list:__fsL104747.list,cards:__fsL104747.cards})};
}
function __fsd104748(Lup,__this,__args,m){var __fsL104747={__up:Lup,__this:__this,__args:__args};__fsL104747.m=m;var __hs=[__fsc104749,__fsc104750];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104747);if(__o&&__o.__r)return __o.v}}
function __fsc104752(__fsL104747){
__fsL104747.checked=({});
document.querySelectorAll(".co-member-coupon-check").forEach(function(x){
    if(x.checked)__fsL104747.checked[x.value]=1});
__fsL104747.h+='<div class="cmp-sub" id="cmp-sub">';
if(!__fsL104747.n)__fsL104747.h+='<div class="muted">暂无可用优惠券/权益卡</div>';
__fsL104747.h+=__fsL104747.u.cards.map(function(card){var v="card:"+card.id;
    return '<label class="row"><input type="checkbox" class="cmp-coupon-check" value="'+esc(v)+'"'
     +(__fsL104747.checked[v]?" checked":"")+'><span class="grow">'+esc(card.kind||"权益卡")+" · "+esc(card.name)+"（"
     +(card.discount>0&&card.discount<10?card.discount+"折":"满"+(card.threshold||0)+"减"+(card.amount||0))
     +"，剩"+(card.usesLeft==null?"不限":card.usesLeft)+"次）</span></label>"}).join("");
__fsL104747.h+=__fsL104747.u.list.map(function(cp){var it=(typeof coItems==="function")?coItems():[];
     var ck=(typeof couponCheck==="function")?couponCheck(cp,it,orderTotal(it),co.ctx,0):{ok:true};
     return '<label class="row"><input type="checkbox" class="cmp-coupon-check" value="'+esc(cp.id)+'"'
      +(__fsL104747.checked[cp.id]?" checked":"")+'><span class="grow">'+esc(cp.type||"优惠券")+" · "+esc(cp.name)+"（"
      +(cp.type==="折扣券"&&cp.discountRate?cp.discountRate+"折"
        :cp.threshold?"满"+cp.threshold+"减"+cp.amount:"减"+cp.amount)
      +(cp.expireAt?"，"+esc(cp.expireAt)+"到期":"")+(ck.ok?"":"，"+esc(ck.reason||""))+"）</span></label>"}).join("");
if(__fsL104747.n)__fsL104747.h+='<div class="muted">勾选要用的券，应付立即重算。</div>';
__fsL104747.h+='</div>';
}
function __fsc104754(__fsL104747){
if(__fsL104747.__up._panel==="points"){
   __fsL104747.cc=((typeof ensureCheckoutCfg==="function")?ensureCheckoutCfg():{});
   __fsL104747.cur=(document.getElementById("co-points"));
   __fsL104747.curV=(__fsL104747.cur?Math.floor(parseFloat(__fsL104747.cur.value)||0):(__fsL104747.c.pointsUsed||0));
   __fsL104747.h+='<div class="cmp-sub" id="cmp-sub"><div style="font-size:17px">积分 <b>'+(__fsL104747.m.points||0)
    +'</b> 分 · '+(__fsL104747.cc.pointsPerYuan||100)+' 积分抵 1 元</div>';
   if(__fsL104747.cc.allowPoints===false||!__fsL104747.cur){
    __fsL104747.h+='<div class="muted" style="margin-top:6px">积分抵扣未开启</div>';
   }else{
    __fsL104747.h+='<div class="row" style="display:flex;gap:8px;align-items:center;margin-top:8px">'
     +'<input id="cmp-points" inputmode="numeric" autocomplete="off" value="'+(__fsL104747.curV||"")
     +'" placeholder="抵扣积分（分）" style="flex:1;min-width:0;height:52px;font-size:20px">'
     +'<button class="btn big" data-cmp="points-all">全部抵扣</button>'
     +'<button class="btn pri big" data-cmp="points-do">用积分抵扣</button></div>'
     +((__fsL104747.c.pointsAmt||0)>0.005?'<div class="muted" style="margin-top:6px">已用 '+(__fsL104747.c.pointsUsed||0)
       +' 分抵 '+money(__fsL104747.c.pointsAmt)+'，填 0 可取消。</div>':"");
   }
   __fsL104747.h+='</div>';
  }
}
function __fsc104756(__fsL104747){
__fsL104747.u=(__fsL104747.__up.usableCoupons(__fsL104747.m));__fsL104747.n=(__fsL104747.u.list.length+__fsL104747.u.cards.length);
__fsL104747.off=(!!(typeof co!=="undefined"&&co&&co.noMemberPrice));
__fsL104747.h=('<div class="cmp-entries">'
   +'<button class="btn cmp-entry'+(__fsL104747.__up._panel==="coupons"?" on":"")+'" data-cmp="coupons">优惠券<small>'
   +(__fsL104747.n?"可用 "+__fsL104747.n+" 张":"暂无可用券")+((__fsL104747.c.coupon||0)>0.005?" · 已抵 "+money(__fsL104747.c.coupon):"")+'</small></button>'
   +'<button class="btn cmp-entry'+(__fsL104747.__up._panel==="points"?" on":"")+'" data-cmp="points">积分<small>'
   +((__fsL104747.m.points||0)>0?(__fsL104747.m.points||0)+" 分":"0 分")+((__fsL104747.c.pointsAmt||0)>0.005?" · 已抵 "+money(__fsL104747.c.pointsAmt):"")+'</small></button>'
   +'<button class="btn cmp-entry'+(__fsL104747.off?" on":"")+'" data-cmp="price">'+(__fsL104747.off?"恢复会员价":"取消会员价")
   +'<small>'+(__fsL104747.off?"本单已取消":"本单按原价")+'</small></button></div>');
}
function __fsc104757(__fsL104747){
if(__fsL104747.__up._panel==="coupons"){var __fso104753=__fsc104752(__fsL104747);if(__fso104753&&(__fso104753.__r||__fso104753.__b||__fso104753.__c))return __fso104753;}else{var __fso104755=__fsc104754(__fsL104747);if(__fso104755&&(__fso104755.__r||__fso104755.__b||__fso104755.__c))return __fso104755;}
return {__r:1,v:(__fsL104747.h)};
}
function __fsd104751(Lup,__this,__args,m,c){var __fsL104747={__up:Lup,__this:__this,__args:__args};__fsL104747.m=m;__fsL104747.c=c;var __hs=[__fsc104756,__fsc104757];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104747);if(__o&&__o.__r)return __o.v}}
function __fsc104758(__fsL104747){
__fsL104747.member=function member(){return (typeof co!=="undefined"&&co&&co.memberId&&typeof memberById==="function")
  ?memberById(co.memberId):null};
__fsL104747.closeDlg=function closeDlg(){var m=document.getElementById("co-mempay-mask");if(m)m.remove()};
__fsL104747.usableCoupons=function usableCoupons(m){return __fsd104748(__fsL104747,this,arguments,m)};
__fsL104747.entriesHtml=function entriesHtml(m,c){return __fsd104751(__fsL104747,this,arguments,m,c)};
__fsL104747.openDlg=function openDlg(){
  __fsL104747.closeDlg();
  var m=__fsL104747.member(),c=(typeof coCalc==="function")?coCalc():{payable:0,balUsed:0};
  var due=Math.round(((c.payable||0)+(c.balUsed||0))*100)/100;
  var bal=m?Math.max(0,m.balance||0):0;
  var use=m?Math.min(bal,due):0;
  var left=Math.round((due-use)*100)/100;
  var d=document.createElement("div");d.id="co-mempay-mask";
  var html='<div class="cmp-panel"><h2 style="margin:0 0 10px">会员支付</h2>';
  if(!m){
   html+='<label class="f"><span>会员手机号 / 卡号</span>'
    +'<input id="cmp-q" inputmode="tel" autocomplete="off" placeholder="输入手机号或卡号" style="height:58px;font-size:22px"></label>'
    +'<div class="cmp-row"><span>本单应付</span><b class="money cmp-big">'+money(due)+'</b></div>'
    +'<div class="foot" style="margin-top:16px"><button class="btn big" data-cmp="join">办会员</button>'
    +'<button class="btn big" data-cmp="close">取消</button>'
    +'<button class="btn pri big" data-cmp="find">查找会员</button></div>';
  }else{
   html+='<div class="cmp-row"><span><b>'+esc(m.name)+'</b> '+esc(maskPhone(m.phone))
    +' <span class="badge b-res">'+esc(m.level)+'</span>'
    +(m.cardNo?' <span class="muted">卡号 '+esc(m.cardNo)+'</span>':"")+'</span>'
    +'<button class="btn" data-cmp="change">换会员</button></div>'
    +__fsL104747.entriesHtml(m,c)
    +'<div class="cmp-row"><span>会员余额</span><b class="money">'+money(bal)+'</b></div>'
    +'<div class="cmp-row"><span>本单应付</span><b class="money">'+money(due)+'</b></div>'
    +'<div class="cmp-row"><span>本次会员支付</span><b class="money cmp-big">'+money(use)+'</b></div>'
    +'<div class="cmp-row"><span>支付后余额</span><b class="money">'+money(Math.round((bal-use)*100)/100)+'</b></div>'
    +(left>0.005?'<div class="cmp-row" style="color:#b3261e;font-weight:850"><span>余额不足，还需支付</span><b class="money">'+money(left)+'</b></div>':"")
    +'<div class="foot" style="margin-top:16px">'
    +(left>0.005?'<button class="btn big" data-cmp="join">会员充值</button>':"")
    +'<button class="btn big" data-cmp="close">取消</button>'
    +'<button class="btn pri big" data-cmp="confirm"'+(use<=0.005?" disabled":"")+'>确认会员支付</button></div>';
  }
  d.innerHTML=html+'</div>';
  document.body.appendChild(d);
  var q=document.getElementById("cmp-q");if(q)q.focus();
 };
}
function __fsc104759(__fsL104747){
__fsL104747.pickMember=function pickMember(m){
  co.memberId=m.id;co.noMemberPrice=false;
  var t=(co.tableId&&typeof tableById==="function")?tableById(co.tableId):null;
  if(t)t.memberId=m.id;
  var hb=document.getElementById("memBar-co");
  if(hb){hb.innerHTML=memBarInner("co",m.id);hb.style.display=""}
  var cw=document.getElementById("co-coupon-wrap");
  if(cw&&typeof coCouponHtml==="function")cw.innerHTML=coCouponHtml();
  if(typeof coClaimMemberLock==="function")coClaimMemberLock();
  save();if(typeof coRecalc==="function")coRecalc();
 };
}
function __fsc104762(__fsL104747){
__fsL104747.__up.closeDlg();
}
function __fsc104764(__fsL104747){
__fsL104747.__up._panel=(__fsL104747.__up._panel===__fsL104747.act?"":__fsL104747.act);
__fsL104747.__up.openDlg();
__fsL104747.pi=(document.getElementById("cmp-points"));
if(__fsL104747.pi){__fsL104747.pi.focus();__fsL104747.pi.select()}
}
function __fsc104766(__fsL104747){
co.noMemberPrice=!co.noMemberPrice;
__fsL104747.tb=(co.tableId&&typeof tableById==="function"?tableById(co.tableId):null);
if(__fsL104747.tb){__fsL104747.tb.noMemberPrice=co.noMemberPrice;save()}
__fsL104747.hb2=(document.getElementById("memBar-co"));
if(__fsL104747.hb2&&typeof memBarInner==="function")__fsL104747.hb2.innerHTML=memBarInner("co",co.memberId);
if(typeof coRecalc==="function")coRecalc();
toast(co.noMemberPrice?"本单已取消会员价，按原价结账":"本单已恢复会员价");
__fsL104747.__up.openDlg()
}
function __fsc104768(__fsL104747){
__fsL104747.mm=(__fsL104747.__up.member());
if(!__fsL104747.mm){toast("先选会员");return {__r:1,v:undefined};}
__fsL104747.inp=(document.getElementById("cmp-points"));__fsL104747.target=(document.getElementById("co-points"));
if(!__fsL104747.target){toast("积分抵扣未开启");return {__r:1,v:undefined};}
__fsL104747.v=(__fsL104747.act==="points-all"?(__fsL104747.mm.points||0):Math.floor(parseFloat(__fsL104747.inp?__fsL104747.inp.value:0)||0));
if(__fsL104747.v<0)__fsL104747.v=0;
if(__fsL104747.v>(__fsL104747.mm.points||0)){__fsL104747.v=__fsL104747.mm.points||0;toast("最多可用 "+__fsL104747.v+" 分")}
__fsL104747.target.value=__fsL104747.v||0;
__fsL104747.target.dispatchEvent(new Event("input",{bubbles:true}));
__fsL104747.target.dispatchEvent(new Event("change",{bubbles:true}));
if(typeof coRecalc==="function")coRecalc();
__fsL104747.__up.openDlg()
}
function __fsc104770(__fsL104747){
co.memberId="";
__fsL104747.__up._panel="";
__fsL104747.__up.openDlg()
}
function __fsc104772(__fsL104747){
__fsL104747.__up.closeDlg();
__fsL104747.jb=(document.querySelector('.modal.co-modal [data-act="co-join-member"]'));
if(__fsL104747.jb)__fsL104747.jb.click()
}
function __fsc104774(__fsL104747){
__fsL104747.q=(String((document.getElementById("cmp-q")||{}).value||"").trim());
if(!__fsL104747.q){toast("输入会员手机号或卡号");return {__r:1,v:undefined};}
__fsL104747.ms=((S.members||[]).filter(function(x){
      return x.phone===__fsL104747.q||String(x.cardNo||"")===__fsL104747.q||(x.phone&&x.phone.slice(-4)===__fsL104747.q)}));
if(!__fsL104747.ms.length){toast("没找到这个会员，核对手机号或先办会员");return {__r:1,v:undefined};}
if(__fsL104747.ms.length>1){toast("找到 "+__fsL104747.ms.length+" 位会员，输完整手机号");return {__r:1,v:undefined};}
__fsL104747.__up.pickMember(__fsL104747.ms[0]);
__fsL104747.__up.openDlg()
}
function __fsc104776(__fsL104747){
if(__fsL104747.act==="confirm"){
     __fsL104747.m=(__fsL104747.__up.member());if(!__fsL104747.m){toast("先选会员");return {__r:1,v:undefined};}
     __fsL104747.box=(document.getElementById("co-use-balance"));
     if(__fsL104747.box&&!__fsL104747.box.checked){__fsL104747.box.checked=true;
      __fsL104747.box.dispatchEvent(new Event("change",{bubbles:true}))}
     if(typeof coRecalc==="function")coRecalc();
     __fsL104747.c=(coCalc());__fsL104747.left=(Math.round((__fsL104747.c.payable||0)*100)/100);
     if((__fsL104747.c.balUsed||0)<=0.005){toast("会员余额不足，不能会员支付");return {__r:1,v:undefined};}
     if(__fsL104747.left<=0.005){co.method="会员支付";
      document.querySelectorAll("#co-pays .btn").forEach(function(b){
       b.classList.toggle("pri",b.getAttribute("data-p")==="会员支付")});
      __fsL104747.__up.closeDlg();toast("会员支付 "+money(__fsL104747.c.balUsed)+"，点确认收款结账")}
     else{co.method="现金";
      document.querySelectorAll("#co-pays .btn").forEach(function(b){
       b.classList.toggle("pri",b.getAttribute("data-p")==="现金")});
      __fsL104747.__up.closeDlg();toast("会员已付 "+money(__fsL104747.c.balUsed)+"，还需支付 "+money(__fsL104747.left)+"，选其他支付方式收尾款")}
     if(typeof coPayNoteUpdate==="function")coPayNoteUpdate();
     if(typeof coRecalc==="function")coRecalc();
    }
}
function __fsc104778(__fsL104747){
if(__fsL104747.act==="find"){var __fso104775=__fsc104774(__fsL104747);if(__fso104775&&(__fso104775.__r||__fso104775.__b||__fso104775.__c))return __fso104775;}else{var __fso104777=__fsc104776(__fsL104747);if(__fso104777&&(__fso104777.__r||__fso104777.__b||__fso104777.__c))return __fso104777;}
}
function __fsc104780(__fsL104747){
if(__fsL104747.act==="join"){var __fso104773=__fsc104772(__fsL104747);if(__fso104773&&(__fso104773.__r||__fso104773.__b||__fso104773.__c))return __fso104773;}else{var __fso104779=__fsc104778(__fsL104747);if(__fso104779&&(__fso104779.__r||__fso104779.__b||__fso104779.__c))return __fso104779;}
}
function __fsc104782(__fsL104747){
if(__fsL104747.act==="change"){var __fso104771=__fsc104770(__fsL104747);if(__fso104771&&(__fso104771.__r||__fso104771.__b||__fso104771.__c))return __fso104771;}else{var __fso104781=__fsc104780(__fsL104747);if(__fso104781&&(__fso104781.__r||__fso104781.__b||__fso104781.__c))return __fso104781;}
}
function __fsc104784(__fsL104747){
if(__fsL104747.act==="points-all"||__fsL104747.act==="points-do"){var __fso104769=__fsc104768(__fsL104747);if(__fso104769&&(__fso104769.__r||__fso104769.__b||__fso104769.__c))return __fso104769;}else{var __fso104783=__fsc104782(__fsL104747);if(__fso104783&&(__fso104783.__r||__fso104783.__b||__fso104783.__c))return __fso104783;}
}
function __fsc104786(__fsL104747){
if(__fsL104747.act==="price"){var __fso104767=__fsc104766(__fsL104747);if(__fso104767&&(__fso104767.__r||__fso104767.__b||__fso104767.__c))return __fso104767;}else{var __fso104785=__fsc104784(__fsL104747);if(__fso104785&&(__fso104785.__r||__fso104785.__b||__fso104785.__c))return __fso104785;}
}
function __fsc104788(__fsL104747){
if(__fsL104747.act==="coupons"||__fsL104747.act==="points"){var __fso104765=__fsc104764(__fsL104747);if(__fso104765&&(__fso104765.__r||__fso104765.__b||__fso104765.__c))return __fso104765;}else{var __fso104787=__fsc104786(__fsL104747);if(__fso104787&&(__fso104787.__r||__fso104787.__b||__fso104787.__c))return __fso104787;}
}
function __fsc104790(__fsL104747){
if(__fsL104747.act==="close"){var __fso104763=__fsc104762(__fsL104747);if(__fso104763&&(__fso104763.__r||__fso104763.__b||__fso104763.__c))return __fso104763;}else{var __fso104789=__fsc104788(__fsL104747);if(__fso104789&&(__fso104789.__r||__fso104789.__b||__fso104789.__c))return __fso104789;}
}
function __fsc104793(__fsL104747){
toast("会员支付失败："+__fsL104747.err.message)
}
function __fsc104795(__fsL104747){
__fsL104747.e.preventDefault();
__fsL104747.e.stopPropagation();
__fsL104747.act=(__fsL104747.btn.getAttribute("data-cmp"));
try{var __fso104791=__fsc104790(__fsL104747);if(__fso104791&&(__fso104791.__r||__fso104791.__b||__fso104791.__c))return __fso104791;}catch(__fse104792){__fsL104747.err=__fse104792;var __fso104794=__fsc104793(__fsL104747);if(__fso104794&&(__fso104794.__r||__fso104794.__b||__fso104794.__c))return __fso104794;}
return {__r:1,v:undefined};
}
function __fsc104797(__fsL104747){
__fsL104747.pay=(__fsL104747.e.target.closest?__fsL104747.e.target.closest('.modal.co-modal [data-act="pay-method"][data-p="会员支付"]'):null);
if(__fsL104747.pay){__fsL104747.e.preventDefault();__fsL104747.e.stopPropagation();__fsL104747.__up._panel="";__fsL104747.__up.openDlg();return {__r:1,v:undefined};}
if(__fsL104747.e.target.id==="co-mempay-mask"){__fsL104747.__up.closeDlg();return {__r:1,v:undefined};}
__fsL104747.btn=(__fsL104747.e.target.closest?__fsL104747.e.target.closest("#co-mempay-mask [data-cmp]"):null);
if(__fsL104747.btn){var __fso104796=__fsc104795(__fsL104747);if(__fso104796&&(__fso104796.__r||__fso104796.__b||__fso104796.__c))return __fso104796;}
__fsL104747.conf=(__fsL104747.e.target.closest?__fsL104747.e.target.closest('.modal.co-modal [data-act="co-confirm"]'):null);
}
function __fsc104798(__fsL104747){
if(__fsL104747.conf&&typeof co!=="undefined"&&co&&co.method==="会员支付"){
   __fsL104747.c2=((typeof coCalc==="function")?coCalc():null);
   if(__fsL104747.c2&&((__fsL104747.c2.payable||0)>0.005||(__fsL104747.c2.balUsed||0)<=0.005)){
    __fsL104747.e.preventDefault();__fsL104747.e.stopPropagation();__fsL104747.e.stopImmediatePropagation();
    toast("会员支付还没付清，先点会员支付确认，或换其他支付方式");__fsL104747.__up.openDlg()}}
}
function __fsd104761(Lup,__this,__args,e){var __fsL104747={__up:Lup,__this:__this,__args:__args};__fsL104747.e=e;var __hs=[__fsc104797,__fsc104798];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104747);if(__o&&__o.__r)return __o.v}}
function __fsp104760(__fsL104747){return (function (e){return __fsd104761(__fsL104747,this,arguments,e)})}
function __fsc104799(__fsL104747){
setInterval(function(){try{
  var hb=document.getElementById("memBar-co");if(!hb)return;
  var has=typeof co!=="undefined"&&co&&co.memberId;
  var want=has?"":"none";
  if(hb.style.display!==want)hb.style.display=want;
  hb.classList.toggle("mem-selected",!!has);
 }catch(e){}},300);
__fsL104747._panel=("");
void((document).addEventListener(("click"),__fsp104760(__fsL104747),(true)));
}
function __fsc104800(__fsL104747){
document.addEventListener("change",function(e){
  var cb=e.target&&e.target.classList&&e.target.classList.contains("cmp-coupon-check")?e.target:null;
  if(!cb)return;
  var found=false;
  document.querySelectorAll(".co-member-coupon-check").forEach(function(x){
   if(x.value===cb.value){x.checked=cb.checked;found=true}});
  if(!found){var wrap=document.getElementById("co-coupon-wrap");
   if(wrap&&typeof coCouponHtml==="function"){wrap.innerHTML=coCouponHtml();
    document.querySelectorAll(".co-member-coupon-check").forEach(function(x){
     if(x.value===cb.value)x.checked=cb.checked})}}
  if(typeof coRecalc==="function")coRecalc();
  __fsL104747.openDlg();
 },true);
}
function __fsc104801(__fsL104747){
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&document.getElementById("co-mempay-mask")){
   e.preventDefault();e.stopPropagation();__fsL104747.closeDlg()}
  if(e.key==="Enter"&&e.target&&e.target.id==="cmp-q"){
   e.preventDefault();var f=document.querySelector('[data-cmp="find"]');if(f)f.click()}
 },true);
}
(function (){var __fsL104747={__this:this,__args:arguments};var __hs=[__fsc104758,__fsc104759,__fsc104799,__fsc104800,__fsc104801];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104747);if(__o&&__o.__r)return __o.v}})();

/* 主屏幕磁贴大小恢复1.0.88(老公2026-12-22):一次性恢复默认大小/图标大小,顺序隐藏不动 */
function __fsc104805(__fsL104802){
if(typeof S==="undefined"||!S||typeof S!=="object")return {__r:1,v:undefined};
if(S._tileSize88Restored)return {__r:1,v:undefined};
if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{},iconSizes:{}};
__fsL104802.had=(Object.keys(S.moduleLayout.sizes||{}).length+Object.keys(S.moduleLayout.iconSizes||{}).length);
S.moduleLayout.sizes={};
S.moduleLayout.iconSizes={};
S._tileSize88Restored=true;
try{if(typeof flushSave==="function")flushSave();else if(typeof save==="function")save()}catch(e){}
}
function __fsc104806(__fsL104802){
if(__fsL104802.had&&typeof view!=="undefined"&&view==="home"&&typeof render==="function")render();
}
function __fsc104810(__fsL104802){
__fsL104802.__up.tries++;
if(__fsL104802.__up.tries>2000){clearInterval(__fsL104802.__up.iv);return {__r:1,v:undefined};}
try{var __fso104807=__fsc104805(__fsL104802);if(!__fso104807)__fso104807=__fsc104806(__fsL104802);if(__fso104807&&(__fso104807.__r||__fso104807.__b||__fso104807.__c))return __fso104807;}catch(__fse104808){__fsL104802.e=__fse104808;var __fso104809=undefined(__fsL104802);if(__fso104809&&(__fso104809.__r||__fso104809.__b||__fso104809.__c))return __fso104809;}
}
function __fsd104804(Lup,__this,__args){var __fsL104802={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc104810];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104802);if(__o&&__o.__r)return __o.v}}
function __fsp104803(__fsL104802){return (function (){return __fsd104804(__fsL104802,this,arguments)})}
function __fsc104811(__fsL104802){
__fsL104802.tries=(0);
__fsL104802.iv=((setInterval)(__fsp104803(__fsL104802),(300)));
}
(function (){var __fsL104802={__this:this,__args:arguments};var __hs=[__fsc104811];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104802);if(__o&&__o.__r)return __o.v}})();
