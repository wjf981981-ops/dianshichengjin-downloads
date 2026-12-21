/* 点食成金补丁层 patch-21-dscj-checkout-mempay-js.js（原 index.html 80516 行，须在主脚本后按序加载） */
(function(){
 /* 桌台没输入会员,结账不显示会员界面(老公2026-12-21);输入/办了会员自动显示 */
 setInterval(function(){try{
  var hb=document.getElementById("memBar-co");if(!hb)return;
  var has=typeof co!=="undefined"&&co&&co.memberId;
  var want=has?"":"none";
  if(hb.style.display!==want)hb.style.display=want;
  hb.classList.toggle("mem-selected",!!has);
 }catch(e){}},300);
 function member(){return (typeof co!=="undefined"&&co&&co.memberId&&typeof memberById==="function")
  ?memberById(co.memberId):null}
 function closeDlg(){var m=document.getElementById("co-mempay-mask");if(m)m.remove()}
 var _panel="";
 function usableCoupons(m){var seen={},list=(m.coupons||[]).filter(function(c){
   if(c.used||(typeof couponTplOn==="function"&&!couponTplOn(c)))return false;
   if(c.id&&seen[c.id])return false;if(c.id)seen[c.id]=1;return true});
  var seen2={},cards=(m.cards||[]).filter(function(card){
   if(typeof memCardUsable==="function"&&!memCardUsable(card))return false;
   if(card.id&&seen2[card.id])return false;if(card.id)seen2[card.id]=1;return true});
  return{list:list,cards:cards}}
 function entriesHtml(m,c){
  var u=usableCoupons(m),n=u.list.length+u.cards.length;
  var off=!!(typeof co!=="undefined"&&co&&co.noMemberPrice);
  var h='<div class="cmp-entries">'
   +'<button class="btn cmp-entry'+(_panel==="coupons"?" on":"")+'" data-cmp="coupons">优惠券<small>'
   +(n?"可用 "+n+" 张":"暂无可用券")+((c.coupon||0)>0.005?" · 已抵 "+money(c.coupon):"")+'</small></button>'
   +'<button class="btn cmp-entry'+(_panel==="points"?" on":"")+'" data-cmp="points">积分<small>'
   +((m.points||0)>0?(m.points||0)+" 分":"0 分")+((c.pointsAmt||0)>0.005?" · 已抵 "+money(c.pointsAmt):"")+'</small></button>'
   +'<button class="btn cmp-entry'+(off?" on":"")+'" data-cmp="price">'+(off?"恢复会员价":"取消会员价")
   +'<small>'+(off?"本单已取消":"本单按原价")+'</small></button></div>';
  if(_panel==="coupons"){
   var checked={};document.querySelectorAll(".co-member-coupon-check").forEach(function(x){
    if(x.checked)checked[x.value]=1});
   h+='<div class="cmp-sub" id="cmp-sub">';
   if(!n)h+='<div class="muted">暂无可用优惠券/权益卡</div>';
   h+=u.cards.map(function(card){var v="card:"+card.id;
    return '<label class="row"><input type="checkbox" class="cmp-coupon-check" value="'+esc(v)+'"'
     +(checked[v]?" checked":"")+'><span class="grow">'+esc(card.kind||"权益卡")+" · "+esc(card.name)+"（"
     +(card.discount>0&&card.discount<10?card.discount+"折":"满"+(card.threshold||0)+"减"+(card.amount||0))
     +"，剩"+(card.usesLeft==null?"不限":card.usesLeft)+"次）</span></label>"}).join("");
   h+=u.list.map(function(cp){var it=(typeof coItems==="function")?coItems():[];
     var ck=(typeof couponCheck==="function")?couponCheck(cp,it,orderTotal(it),co.ctx,0):{ok:true};
     return '<label class="row"><input type="checkbox" class="cmp-coupon-check" value="'+esc(cp.id)+'"'
      +(checked[cp.id]?" checked":"")+'><span class="grow">'+esc(cp.type||"优惠券")+" · "+esc(cp.name)+"（"
      +(cp.type==="折扣券"&&cp.discountRate?cp.discountRate+"折"
        :cp.threshold?"满"+cp.threshold+"减"+cp.amount:"减"+cp.amount)
      +(cp.expireAt?"，"+esc(cp.expireAt)+"到期":"")+(ck.ok?"":"，"+esc(ck.reason||""))+"）</span></label>"}).join("");
   if(n)h+='<div class="muted">勾选要用的券，应付立即重算。</div>';
   h+='</div>';
  }else if(_panel==="points"){
   var cc=(typeof ensureCheckoutCfg==="function")?ensureCheckoutCfg():{};
   var cur=document.getElementById("co-points");
   var curV=cur?Math.floor(parseFloat(cur.value)||0):(c.pointsUsed||0);
   h+='<div class="cmp-sub" id="cmp-sub"><div style="font-size:17px">积分 <b>'+(m.points||0)
    +'</b> 分 · '+(cc.pointsPerYuan||100)+' 积分抵 1 元</div>';
   if(cc.allowPoints===false||!cur){
    h+='<div class="muted" style="margin-top:6px">积分抵扣未开启</div>';
   }else{
    h+='<div class="row" style="display:flex;gap:8px;align-items:center;margin-top:8px">'
     +'<input id="cmp-points" inputmode="numeric" autocomplete="off" value="'+(curV||"")
     +'" placeholder="抵扣积分（分）" style="flex:1;min-width:0;height:52px;font-size:20px">'
     +'<button class="btn big" data-cmp="points-all">全部抵扣</button>'
     +'<button class="btn pri big" data-cmp="points-do">用积分抵扣</button></div>'
     +((c.pointsAmt||0)>0.005?'<div class="muted" style="margin-top:6px">已用 '+(c.pointsUsed||0)
       +' 分抵 '+money(c.pointsAmt)+'，填 0 可取消。</div>':"");
   }
   h+='</div>';
  }
  return h}
 function openDlg(){
  closeDlg();
  var m=member(),c=(typeof coCalc==="function")?coCalc():{payable:0,balUsed:0};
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
    +entriesHtml(m,c)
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
 }
 function pickMember(m){
  co.memberId=m.id;co.noMemberPrice=false;
  var t=(co.tableId&&typeof tableById==="function")?tableById(co.tableId):null;
  if(t)t.memberId=m.id;
  var hb=document.getElementById("memBar-co");
  if(hb){hb.innerHTML=memBarInner("co",m.id);hb.style.display=""}
  var cw=document.getElementById("co-coupon-wrap");
  if(cw&&typeof coCouponHtml==="function")cw.innerHTML=coCouponHtml();
  if(typeof coClaimMemberLock==="function")coClaimMemberLock();
  save();if(typeof coRecalc==="function")coRecalc();
 }
 document.addEventListener("click",function(e){
  var pay=e.target.closest?e.target.closest('.modal.co-modal [data-act="pay-method"][data-p="会员支付"]'):null;
  if(pay){e.preventDefault();e.stopPropagation();_panel="";openDlg();return}
  if(e.target.id==="co-mempay-mask"){closeDlg();return}
  var btn=e.target.closest?e.target.closest("#co-mempay-mask [data-cmp]"):null;
  if(btn){e.preventDefault();e.stopPropagation();
   var act=btn.getAttribute("data-cmp");
   try{
    if(act==="close")closeDlg();
    else if(act==="coupons"||act==="points"){_panel=(_panel===act?"":act);openDlg();
     var pi=document.getElementById("cmp-points");if(pi){pi.focus();pi.select()}}
    else if(act==="price"){
     co.noMemberPrice=!co.noMemberPrice;
     var tb=co.tableId&&typeof tableById==="function"?tableById(co.tableId):null;
     if(tb){tb.noMemberPrice=co.noMemberPrice;save()}
     var hb2=document.getElementById("memBar-co");
     if(hb2&&typeof memBarInner==="function")hb2.innerHTML=memBarInner("co",co.memberId);
     if(typeof coRecalc==="function")coRecalc();
     toast(co.noMemberPrice?"本单已取消会员价，按原价结账":"本单已恢复会员价");
     openDlg()}
    else if(act==="points-all"||act==="points-do"){
     var mm=member();if(!mm){toast("先选会员");return}
     var inp=document.getElementById("cmp-points"),target=document.getElementById("co-points");
     if(!target){toast("积分抵扣未开启");return}
     var v=act==="points-all"?(mm.points||0):Math.floor(parseFloat(inp?inp.value:0)||0);
     if(v<0)v=0;
     if(v>(mm.points||0)){v=mm.points||0;toast("最多可用 "+v+" 分")}
     target.value=v||0;
     target.dispatchEvent(new Event("input",{bubbles:true}));
     target.dispatchEvent(new Event("change",{bubbles:true}));
     if(typeof coRecalc==="function")coRecalc();
     openDlg()}
    else if(act==="change"){co.memberId="";_panel="";openDlg()}
    else if(act==="join"){closeDlg();
     var jb=document.querySelector('.modal.co-modal [data-act="co-join-member"]');
     if(jb)jb.click()}
    else if(act==="find"){
     var q=String((document.getElementById("cmp-q")||{}).value||"").trim();
     if(!q){toast("输入会员手机号或卡号");return}
     var ms=(S.members||[]).filter(function(x){
      return x.phone===q||String(x.cardNo||"")===q||(x.phone&&x.phone.slice(-4)===q)});
     if(!ms.length){toast("没找到这个会员，核对手机号或先办会员");return}
     if(ms.length>1){toast("找到 "+ms.length+" 位会员，输完整手机号");return}
     pickMember(ms[0]);openDlg()}
    else if(act==="confirm"){
     var m=member();if(!m){toast("先选会员");return}
     var box=document.getElementById("co-use-balance");
     if(box&&!box.checked){box.checked=true;
      box.dispatchEvent(new Event("change",{bubbles:true}))}
     if(typeof coRecalc==="function")coRecalc();
     var c=coCalc(),left=Math.round((c.payable||0)*100)/100;
     if((c.balUsed||0)<=0.005){toast("会员余额不足，不能会员支付");return}
     if(left<=0.005){co.method="会员支付";
      document.querySelectorAll("#co-pays .btn").forEach(function(b){
       b.classList.toggle("pri",b.getAttribute("data-p")==="会员支付")});
      closeDlg();toast("会员支付 "+money(c.balUsed)+"，点确认收款结账")}
     else{co.method="现金";
      document.querySelectorAll("#co-pays .btn").forEach(function(b){
       b.classList.toggle("pri",b.getAttribute("data-p")==="现金")});
      closeDlg();toast("会员已付 "+money(c.balUsed)+"，还需支付 "+money(left)+"，选其他支付方式收尾款")}
     if(typeof coPayNoteUpdate==="function")coPayNoteUpdate();
     if(typeof coRecalc==="function")coRecalc();
    }
   }catch(err){toast("会员支付失败："+err.message)}
   return}
  /* 会员支付没付清不许确认收款,防假支付 */
  var conf=e.target.closest?e.target.closest('.modal.co-modal [data-act="co-confirm"]'):null;
  if(conf&&typeof co!=="undefined"&&co&&co.method==="会员支付"){
   var c2=(typeof coCalc==="function")?coCalc():null;
   if(c2&&((c2.payable||0)>0.005||(c2.balUsed||0)<=0.005)){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    toast("会员支付还没付清，先点会员支付确认，或换其他支付方式");openDlg()}}
 },true);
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
  openDlg();
 },true);
 document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&document.getElementById("co-mempay-mask")){
   e.preventDefault();e.stopPropagation();closeDlg()}
  if(e.key==="Enter"&&e.target&&e.target.id==="cmp-q"){
   e.preventDefault();var f=document.querySelector('[data-cmp="find"]');if(f)f.click()}
 },true);
})();

/* 主屏幕磁贴大小恢复1.0.88(老公2026-12-22):一次性恢复默认大小/图标大小,顺序隐藏不动 */
(function(){var tries=0;var iv=setInterval(function(){tries++;if(tries>2000){clearInterval(iv);return}
 try{if(typeof S==="undefined"||!S||typeof S!=="object")return;if(S._tileSize88Restored)return;
  if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{},iconSizes:{}};
  var had=Object.keys(S.moduleLayout.sizes||{}).length+Object.keys(S.moduleLayout.iconSizes||{}).length;
  S.moduleLayout.sizes={};S.moduleLayout.iconSizes={};S._tileSize88Restored=true;
  try{if(typeof flushSave==="function")flushSave();else if(typeof save==="function")save()}catch(e){}
  if(had&&typeof view!=="undefined"&&view==="home"&&typeof render==="function")render();
 }catch(e){}},300);})();
