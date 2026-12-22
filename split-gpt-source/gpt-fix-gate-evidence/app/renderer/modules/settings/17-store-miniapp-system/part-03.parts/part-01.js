/* split-deep2: modules/settings/17-store-miniapp-system.js 第1570-2295行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc105355(__fsL105354){
__fsL105354.over=__fsL105354.over||{};
__fsL105354.d=(ensureMiniDecor());__fsL105354.mo=(ensureMiniOrder());__fsL105354.L=(lotteryCfg());
__fsL105354.theme=(__fsL105354.over.theme||__fsL105354.d.theme);
__fsL105354.th=(DECOR_THEMES[__fsL105354.theme]||DECOR_THEMES.blackgold);
__fsL105354.colors=(decorColors(__fsL105354.d,__fsL105354.over));
__fsL105354.st=(decorStyle(__fsL105354.d,__fsL105354.over));
__fsL105354.heroBg=("linear-gradient(145deg,"+__fsL105354.colors.primary+","+__fsL105354.colors.accent+")");
__fsL105354.name=(__fsL105354.over.name||__fsL105354.mo.name||S.store.name);
__fsL105354.showMember=(__fsL105354.over.showMember!=null?__fsL105354.over.showMember:__fsL105354.d.showMember);
__fsL105354.showPromo=(__fsL105354.over.showPromo!=null?__fsL105354.over.showPromo:__fsL105354.d.showPromo);
__fsL105354.lotOn=(__fsL105354.over.lotOn!=null?__fsL105354.over.lotOn:__fsL105354.L.enabled);
__fsL105354.joinOn=(__fsL105354.over.joinOn!=null?__fsL105354.over.joinOn:!(S.store.tableQr&&S.store.tableQr.memberOn===false));
__fsL105354.carousel=((__fsL105354.over.carousel||__fsL105354.d.carousel||[]).map(function(c,i){
  return c||(__fsL105354.d.carousel||[])[i]||{title:"",sub:""}}));
}
function __fsc105356(__fsL105354){
__fsL105354.slide=(__fsL105354.carousel[window._decorSlide||0]||__fsL105354.carousel[0]||{title:"",sub:""});
__fsL105354.notice=(__fsL105354.over.notice!=null?__fsL105354.over.notice:__fsL105354.d.notice);
__fsL105354.cats=(S.cats.filter(function(c){
  if(__fsL105354.d.hiddenCats.indexOf(c)>=0)return false;
  if(__fsL105354.d.hideEmptyCats&&!S.dishes.some(function(x){return x.cat===c&&!x.soldout}))
   return false;return true}));
__fsL105354.dishes=(S.dishes.filter(function(x){
  return !x.soldout&&__fsL105354.cats.indexOf(x.cat)>=0}));
__fsL105354.promo=((S.promos||[]).filter(function(x){return x.on})[0]);
__fsL105354.page=(window._miniPhonePage||"home");
__fsL105354.logo=(__fsL105354.d.logo?'<img class="gp-logo" src="'+esc(__fsL105354.d.logo)+'" alt="">'
  :'<span class="gp-logo">'+esc((S.store.name||"店").charAt(0))+'</span>');
}
function __fsc105357(__fsL105354){
__fsL105354.hero=('<div class="gp-hero" style="background:'+__fsL105354.heroBg+'">'
  +'<span class="gp-wm">'+esc((S.store.name||"店").charAt(0))+'</span>'
  +'<div class="gp-brand">'+__fsL105354.logo+'<span><span class="gp-store">'+esc(__fsL105354.name)+'</span>'
  +'<span class="gp-mode" style="display:block">'+esc(S.store.mode||"中餐")+'</span></span>'
  +'<span class="gp-table">A1桌</span></div>'
  +'<h4 style="'+miniTextStyleCss(miniTextCfg())+miniTextAnimCss(miniTextCfg())+'">'
  +esc(__fsL105354.over.bannerTitle||__fsL105354.d.bannerTitle||__fsL105354.slide.title||miniTextCfg().text||"欢迎光临")+'</h4>'
  +'<span class="gp-sub">'+esc(__fsL105354.over.bannerSub||__fsL105354.slide.sub||__fsL105354.d.bannerSub||"扫码点餐 · 免排队")+'</span>'
  +'<button class="gp-cta" data-mini-phone-page="order">立即点餐</button></div>'
  +'<div class="pp-dots">'+__fsL105354.carousel.map(function(c,i){
     return '<button data-act="decor-slide" data-i="'+i+'" class="'
      +((window._decorSlide||0)===i?"on":"")+'" aria-label="轮播 '+(i+1)+'"></button>'}).join("")+'</div>');
__fsL105354.member=(__fsL105354.showMember?'<div class="gp-member"><span class="gp-ava">会</span>'
  +'<span><b>请登录，享会员福利</b><span>卡券 · 积分 · 余额</span></span>'
  +'<button style="background:'+__fsL105354.colors.button+';color:'+__fsL105354.colors.btnText+'" data-mini-phone-page="join">登录/注册</button></div>':"");
}
function __fsc105358(__fsL105354){
__fsL105354.entries=('<div class="gp-entries">'
  +'<button data-mini-phone-page="order"><i style="background:'+__fsL105354.colors.primary+';color:'+__fsL105354.colors.btnText+'">点</i>点餐<small>扫码下单</small></button>'
  +'<button data-mini-phone-page="join"><i style="background:'+__fsL105354.colors.accent+';color:'+__fsL105354.colors.btnText+'">会</i>办会员<small>'
  +(__fsL105354.joinOn?"入会得券":"暂未开启")+'</small></button>'
  +'<button data-mini-phone-page="lottery"><i style="background:'+__fsL105354.colors.primary+';color:'+__fsL105354.colors.btnText+'">奖</i>抽奖领券<small>'
  +(__fsL105354.lotOn?esc((__fsL105354.L.prizes&&__fsL105354.L.prizes[0]&&__fsL105354.L.prizes[0].name)||"领券"):"暂未开启")+'</small></button></div>');
__fsL105354.act=((__fsL105354.showPromo&&__fsL105354.lotOn)?'<div class="gp-act">'
  +'<div><b>'+esc(__fsL105354.over.lotTitle||__fsL105354.L.title||"扫码抽奖 · 领券")+'</b>'
  +'<span>'+esc((__fsL105354.L.prizes||[]).slice(0,2).map(function(x){return x.name}).join(" · "))+'</span>'
  +'<button data-mini-phone-page="lottery">立即参加</button></div>'
  +'<div><b>招牌推荐</b><span>'
  +esc(__fsL105354.dishes.slice(0,2).map(function(x){return x.name}).join(" · ")||"暂无菜品")+'</span>'
  +'<button data-mini-phone-page="order">去点餐</button></div></div>':"");
__fsL105354.rec=('<div class="pp-sec-t">推荐菜<span>全部菜品</span></div>'
  +'<div class="gp-rec">'+(__fsL105354.dishes.length?__fsL105354.dishes.slice(0,4).map(function(x){
     return '<div class="gp-dish"><b>'+esc(x.name)+'</b>'
      +'<div class="pd-price">'+money(x.price)
      +(x.member&&x.member<x.price?' <span class="pd-tag">会员 '+money(x.member)+'</span>':"")
      +'</div></div>'}).join(""):'<div class="pp-notice">暂无在售菜品</div>')+'</div>');
__fsL105354.compOrder=(decorCompNorm(__fsL105354.over.components||decorCurComps(__fsL105354.d)));
__fsL105354.homeParts=({banner:__fsL105354.hero,member:__fsL105354.member,quick:__fsL105354.entries,
  promo:__fsL105354.act,coupon:__fsL105354.act,notice:__fsL105354.notice?'<div class="pp-notice">'+esc(__fsL105354.notice)+'</div>':"",
  dishes:__fsL105354.rec,cats:'<div class="pp-cats">'+__fsL105354.cats.map(function(c){return '<span>'+esc(c)+'</span>'}).join("")+'</div>',
  pickup:'<div class="pp-pickup"><div class="psub">取餐号</div><div class="code">—</div><div class="psub">下单后看这里</div></div>'});
__fsL105354.home=("");
}
function __fsc105359(__fsL105354){
__fsL105354.compOrder.forEach(function(c){
  var part;
  if(DECOR_SERVICE[c.type])part=decorServiceHtml(c.type,c.name,c.icon,c.img);
  else if(["text","image","button","page"].indexOf(c.type)>=0)
   part=decorGenericHtml(c);
  else part=(decorCompTopImg(c)+(__fsL105354.homeParts[c.type]||""))||"";
  if(!part)return;
  var sel=window._decorSel===c.id;
  __fsL105354.home+='<div class="gp-comp'+(sel?" sel":"")+'" data-phone-comp="'+c.id+'" data-phone-type="'+c.type+'" data-cstyle="'+(c.style||__fsL105354.st.compStyle)+'" style="'+decorCompStyle(c,__fsL105354.st.opacity)+'" title="双击改名字">'
   +'<span class="gp-cname">'+esc(c.name)+'</span>'
   +'<button class="gp-grip" data-phone-grip="'+c.id+'" aria-label="按住拖动">⠿</button>'
   +part
   +'<button class="gp-resize" data-phone-resize="'+c.id+'" aria-label="拖动缩放">↘</button></div>'});
if(!__fsL105354.home)__fsL105354.home='<div class="pp-notice">暂无组件</div>';
__fsL105354.order=('<div class="pp-sec-t">点餐<span>A1桌</span></div>'
  +'<div class="pp-cats">'+__fsL105354.cats.map(function(c,i){
     return '<span class="'+(i===0?"on":"")+'"'
      +(i===0?' style="background:'+__fsL105354.th[1]+'"':"")+">"+esc(c)+"</span>"}).join("")+'</div>'
  +'<div class="pp-dishes lay-'+(__fsL105354.d.layout||"list")+'">'+(__fsL105354.dishes.length?__fsL105354.dishes.slice(0,6).map(function(x){
     return '<div class="pp-dish">'+((x.img&&/^(https?:|data:|dscj-img:)/.test(x.img))?'<img class="pd-img" src="'+esc(x.img)+'" alt="">':'<span class="pd-ic">🍽️</span>')+'<span><b>'+esc(x.name)+'</b>'
      +'<span class="pd-price">'+money(x.price)+'</span></span>'
      +'<span class="pp-add">＋</span></div>'}).join("")
    :'<div class="pp-notice">暂无在售菜品</div>')+'</div>');
__fsL105354.join=('<div class="gp-form"><h4>办会员</h4>'
  +'<label>姓名<div class="gp-in">请输入姓名</div></label>'
  +'<label>手机号<div class="gp-in">请输入手机号</div></label>'
  +'<label>生日（选填）<div class="gp-in">选择生日</div></label>'
  +'<button class="gp-submit">提交办会员</button></div>'
  +__fsL105354.member);
}
function __fsc105360(__fsL105354){
__fsL105354.lottery=('<div class="gp-hero" style="background:'+__fsL105354.heroBg+';min-height:150px">'
  +'<div class="gp-brand">'+__fsL105354.logo+'<span class="gp-store">'+esc(__fsL105354.name)+'</span></div>'
  +'<h4>'+esc(__fsL105354.over.lotTitle||__fsL105354.L.title||"扫码抽奖 · 领券")+'</h4>'
  +'<span class="gp-sub">'+(__fsL105354.lotOn?"发布后抽奖领券":"活动暂未开启")+'</span></div>'
  +(__fsL105354.L.prizes||[]).map(function(x){
     return '<div class="gp-prize"><b>'+esc(x.name)+'</b><span>满'
      +esc(x.threshold||0)+'减'+esc(x.amount||0)+'</span></div>'}).join("")
  +'<button class="gp-submit" style="background:'+__fsL105354.th[1]
  +';border:0;border-radius:999px;padding:14px;color:#fff;font-size:16px;font-weight:850;cursor:pointer">我已发布，抽奖领券</button>');
__fsL105354.mine=(__fsL105354.member+'<div class="gp-form"><h4>我的</h4>'
  +'<label>门店<div class="gp-in">'+esc(S.store.name)+' · A1桌</div></label>'
  +'<label>我的券<div class="gp-in">暂无优惠券</div></label>'
  +'<label>订单<div class="gp-in">暂无订单</div></label></div>');
__fsL105354.svc=(window._miniService||"reserve");
__fsL105354.service=('<div class="gp-form"><h4>'+esc((DECOR_SERVICE[__fsL105354.svc]||[])[0]||"预订")+'</h4>'
  +'<label>姓名<div class="gp-in">请输入姓名</div></label>'
  +'<label>手机号<div class="gp-in">请输入手机号</div></label>'
  +'<label>人数<div class="gp-in">2 人</div></label>'
  +(__fsL105354.svc==="reserve"?'<label>到店时间<div class="gp-in">选择日期时间</div></label>':"")
  +'<label>备注<div class="gp-in">选填</div></label>'
  +'<button class="gp-submit" data-service-submit="'+__fsL105354.svc+'">提交'+esc((DECOR_SERVICE[__fsL105354.svc]||[])[0]||"")+'</button></div>');
__fsL105354.curPg=(decorCurPage(__fsL105354.d));
__fsL105354.custom=("");
if(__fsL105354.curPg){
  __fsL105354.pgBg=(__fsL105354.curPg.bgImg?"background-image:url("+__fsL105354.curPg.bgImg+");background-size:cover;background-position:center;"
   :(__fsL105354.curPg.bg?"background:"+__fsL105354.curPg.bg+";":""));
  __fsL105354.custom='<div style="'+__fsL105354.pgBg+'border-radius:18px;padding:6px">'
   +'<div style="display:flex;align-items:center;gap:10px;padding:8px 6px">'
   +'<button data-phone-back="1" style="border:0;background:var(--gp-card,#fff);color:var(--gp-text,#191b20);border-radius:999px;padding:8px 14px;font-weight:900;cursor:pointer">‹ 返回</button>'
   +'<b style="font-size:18px;color:var(--gp-text,#191b20)">'+esc(__fsL105354.curPg.name)+'</b></div>'
   +__fsL105354.home+'</div>'}
__fsL105354.body=(__fsL105354.page==="order"?__fsL105354.order:__fsL105354.page==="join"?__fsL105354.join:__fsL105354.page==="lottery"?__fsL105354.lottery
  :__fsL105354.page==="mine"?__fsL105354.mine:__fsL105354.page==="service"?__fsL105354.service
  :(__fsL105354.page==="custom"&&__fsL105354.curPg)?__fsL105354.custom:__fsL105354.home);
__fsL105354.navItems=(__fsL105354.st.navItems.filter(function(x){return x.show}));
}
function __fsc105361(__fsL105354){
if(!__fsL105354.navItems.length)__fsL105354.navItems=__fsL105354.st.navItems;
__fsL105354.foot=(__fsL105354.navItems.map(function(x){
   return '<button data-mini-phone-page="'+x.key+'" class="'
    +(__fsL105354.page===x.key?"on":"")+'">'
    +(x.icon?'<span class="pp-nav-ic">'+esc(x.icon)+'</span>':"")
    +esc(x.label)+'</button>'}).join(""));
__fsL105354.turnCls=((window._miniTurnAnim&&__fsL105354.st.pageTurn!=="none")
   ?" pp-turn-"+__fsL105354.st.pageTurn:"");
window._miniTurnAnim=false;
__fsL105354.pop=(__fsL105354.st.popup);
__fsL105354.popupHtml=((__fsL105354.pop.on&&__fsL105354.page==="home"&&!window._miniPopupHide)
  ?'<div class="gp-popup-mask" data-popup-mask="1"><div class="gp-popup" style="width:'
   +__fsL105354.pop.w+'%;'+(__fsL105354.pop.h?"height:"+__fsL105354.pop.h+"px;":"")+'border-radius:'+__fsL105354.pop.r+'px">'
   +'<button class="x" data-popup-close="1" aria-label="关闭弹窗">×</button>'
   +(__fsL105354.pop.img?'<img src="'+esc(__fsL105354.pop.img)+'" alt="'+esc(__fsL105354.pop.title)+'">'
     :'<div class="gp-popup-txt"><b>'+esc(__fsL105354.pop.title)+'</b><span>'
      +esc(__fsL105354.pop.sub)+'</span><button class="go" data-popup-link="'
      +esc(__fsL105354.pop.link)+'">立即查看</button></div>')
   +(__fsL105354.pop.img?'<div class="gp-popup-txt"><b>'+esc(__fsL105354.pop.title)+'</b><span>'
     +esc(__fsL105354.pop.sub)+'</span><button class="go" data-popup-link="'
     +esc(__fsL105354.pop.link)+'">立即查看</button></div>':"")
   +'</div></div>':"");
return {__r:1,v:('<div class="phone-preview" data-home="'+(__fsL105354.d.homeStyle||"hero")
  +'" data-order="'+(__fsL105354.d.orderStyle||"bigimg")
  +'" data-compstyle="'+__fsL105354.st.compStyle+'" data-iconstyle="'+__fsL105354.st.iconStyle
  +'" data-navstyle="'+__fsL105354.st.navStyle+'" data-effect="'+__fsL105354.st.effect
  +'" data-pageturn="'+__fsL105354.st.pageTurn+'" style="'+decorColorStyle(__fsL105354.colors)
  +";--gp-font:"+decorFontStack(__fsL105354.st.font)
  +";--gp-fs:"+(__fsL105354.st.fontScale/100)
  +";--gp-fw:"+(__fsL105354.st.fontWeight==="bolder"?"900":__fsL105354.st.fontWeight==="bold"?"700":"400")
  +";--gp-opacity:"+(__fsL105354.st.opacity/100)
  +";--gp-icon-size:"+__fsL105354.st.iconSize+"px"
  +";--gp-nav-opacity:"+(__fsL105354.st.navOpacity/100)
  +";--gp-nav-icon:"+__fsL105354.st.navIconSize+"px"
  +";--gp-nav-fs:"+__fsL105354.st.navFontSize+"px"
  +";--gp-turn-ms:"+__fsL105354.st.turnMs+"ms"
  +(__fsL105354.d.bgImg&&__fsL105354.page==="home"?";background-image:url("+__fsL105354.d.bgImg+");background-size:cover;background-position:center":"")
  +'">'+decorFxHtml(__fsL105354.st)
  +'<div class="pp-body'+__fsL105354.turnCls+'">'+__fsL105354.body+'</div>'
  +'<div class="pp-foot" style="grid-template-columns:repeat('
  +Math.max(1,__fsL105354.navItems.length)+',1fr)">'+__fsL105354.foot+'</div>'
  +decorFloatHtml(__fsL105354.st)+__fsL105354.popupHtml+'</div>')};
}
function miniGuestPreviewHtml(over){var __fsL105354={__this:this,__args:arguments};__fsL105354.over=over;var __hs=[__fsc105355,__fsc105356,__fsc105357,__fsc105358,__fsc105359,__fsc105360,__fsc105361];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105354);if(__o&&__o.__r)return __o.v}}
function decorFloatHtml(st){
 var fb=st&&st.floatBtn;if(!fb||!fb.on)return "";
 return '<div class="gp-float-wrap '+fb.side+'" style="bottom:'+Math.max(148,fb.bottom||168)+'px">'
  +(fb.tag?'<span class="gp-float-tag">'+esc(fb.tag)+' ›</span>':"")
  +'<button class="gp-float anim-'+fb.anim+'" data-float-link="'+esc(fb.link)
  +'" style="width:'+Math.min(72,fb.size)+'px;height:'+Math.min(72,fb.size)+'px" aria-label="'+esc(fb.text)+'">'
  +(fb.badge?'<span class="gf-badge">'+esc(fb.badge)+'</span>':"")
  +(fb.img?'<img class="gf-img" src="'+esc(fb.img)+'" alt="">'
    +'<span class="gf-txt on-img">'+esc(fb.text)+'</span>'
    :'<span class="gf-ic">'+esc(fb.icon)+'</span>'
     +'<span class="gf-txt">'+esc(fb.text)+'</span>')
  +'</button></div>'}
function __fsc4547(L){
if(tqPrintMode)return {__r:1,v:(tqPrintHtml())}
window._miniLiveBanner=null;
window._miniLiveBannerSub=null;
L.sel=(miniappSel());
L.rail=('<div class="cat-rail miniapp-rail">'+MINIAPP_CATS.map(function(c){
   var h='<button class="cat-btn'+(c[1]===L.sel?" on":"")
    +'" data-mini-cat="'+c[1]+'"'+railAttrs(c[0])+">"
    +railLabel(c[0])+(c[1]==="miniDecorCard"?(L.sel==="miniDecorCard"&&window._miniDecorOpen!==false?" ▾":" ▸"):"")+"</button>";
   if(c[1]==="miniDecorCard"&&L.sel==="miniDecorCard"&&window._miniDecorOpen!==false)
    h+=MINI_DECOR_SUBS.map(function(x){
     return '<button class="cat-btn mini-decor-sub'+(miniDecorSub()===x[0]?" on":"")
      +'" data-mini-decor-sub="'+x[0]+'" style="padding-left:38px!important;text-align:left!important;justify-content:flex-start!important;font-size:15px!important;min-height:44px">'
      +'　　'+x[1]+"</button>"}).join("");
   return h}).join("")+'</div>');
L.cards=(miniTutorHtml()+miniBindHtml()+miniFeatHtml()+miniDecorHtml()+miniOrderHtml()
  +'<div class="card" id="miniTableQrCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">桌码 · 办会员</h3>'+tqSectionHtml()+'</div>'
  +lotteryHtml()+mini2Html());
MINIAPP_CATS.forEach(function(c){
  if(c[1]===L.sel)return;
  L.cards=L.cards.replace('id="'+c[1]+'"','id="'+c[1]+'" data-mini-hidden="1"')});
return {__r:1,v:('<div class="miniapp-layout">'+L.rail
  +'<div class="miniapp-main">'+L.cards+'</div>'
  +'<div class="miniapp-phone-col"><div class="miniapp-phone-title">手机预览</div>'
  +'<div id="miniPhonePreview">'+miniGuestPreviewHtml()+'</div></div></div>')}
}
function vMiniapp(){var L={__this:this,__args:arguments};var __hs=[__fsc4547];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 小程序组件按住拖动改位置：手机预览里拖、左边列表同步、实时预览 */
function miniCompSync(order){
 var d=ensureMiniDecor(),by={},list=decorCurComps(d);
 list.forEach(function(c){by[c.id]=c});
 var next=order.map(function(id){return by[id]}).filter(Boolean)
  .concat(list.filter(function(c){return order.indexOf(c.id)<0}));
 list.splice.apply(list,[0,list.length].concat(next));
 window._miniLiveComps=list.slice();
 var list=$$("[data-decor-comp]");
 if(list.length&&list[0].parentNode){
  var by={};list.forEach(function(el){by[el.getAttribute("data-decor-comp")]=el});
  var parent=list[0].parentNode,anchor=list[list.length-1].nextSibling;
  order.forEach(function(k){if(by[k])parent.insertBefore(by[k],anchor)})}
 miniPhoneRefresh()}
var _phoneDrag=null;
document.addEventListener("pointerdown",function(e){
 if(view!=="miniapp")return;
 var grip=e.target.closest?e.target.closest("[data-phone-grip]"):null;
 if(!grip)return;
 var comp=grip.closest("[data-phone-comp]");if(!comp)return;
 e.preventDefault();e.stopPropagation();
 _phoneDrag={key:grip.getAttribute("data-phone-grip"),el:comp,
  startY:e.clientY,lastY:e.clientY,moved:false};
 comp.classList.add("dragging");
 try{grip.setPointerCapture(e.pointerId)}catch(err){}},true);
document.addEventListener("pointermove",function(e){
 if(!_phoneDrag)return;
 var dy=e.clientY-_phoneDrag.startY;
 if(Math.abs(dy)>4)_phoneDrag.moved=true;
 _phoneDrag.el.style.transform="translateY("+dy+"px)";
 var body=_phoneDrag.el.parentNode;
 var sibs=Array.prototype.slice.call(body.querySelectorAll("[data-phone-comp]"));
 var rect=_phoneDrag.el.getBoundingClientRect();
 var mid=rect.top+rect.height/2;
 for(var i=0;i<sibs.length;i++){
  var sib=sibs[i];if(sib===_phoneDrag.el)continue;
  var r=sib.getBoundingClientRect(),sm=r.top+r.height/2;
  var before=_phoneDrag.el.compareDocumentPosition(sib)&4;
  if((before&&mid>sm)||(!before&&mid<sm)){
   if(before)body.insertBefore(_phoneDrag.el,sib.nextSibling);
   else body.insertBefore(_phoneDrag.el,sib);
   _phoneDrag.startY=e.clientY;
   _phoneDrag.el.style.transform="";
   var order=Array.prototype.slice.call(
     body.querySelectorAll("[data-phone-comp]"))
    .map(function(x){return x.getAttribute("data-phone-comp")});
   /* 手机里没出现的组件（领券/取餐等）保持原相对位置接在后面 */
   var _pd=ensureMiniDecor(),_by={},_list=decorCurComps(_pd);
   _list.forEach(function(c){_by[c.id]=c});
   var _next=order.map(function(id){return _by[id]}).filter(Boolean)
    .concat(_list.filter(function(c){return order.indexOf(c.id)<0}));
   _list.splice.apply(_list,[0,_list.length].concat(_next));
   window._miniLiveComps=_list.slice();
   var list=$$("[data-decor-comp]");
   if(list.length&&list[0].parentNode){
    var by={};list.forEach(function(el){by[el.getAttribute("data-decor-comp")]=el});
    var parent=list[0].parentNode,anchor=list[list.length-1].nextSibling;
    order.forEach(function(k){if(by[k])parent.insertBefore(by[k],anchor)})}
   break}}},true);
document.addEventListener("pointerup",function(e){
 if(!_phoneDrag)return;
 var wasMoved=_phoneDrag.moved;
 _phoneDrag.el.classList.remove("dragging");
 _phoneDrag.el.style.transform="";
 _phoneDrag=null;
 if(wasMoved){readMiniDecor();save();miniPhoneRefresh();scheduleMiniAutoPublish();
  toast("组件位置已改，自动发布中")}},true);
/* 组件编辑：选中 / 双击改名 / 参数 / 手机拖角缩放，实时预览 */
function decorSelComp(){
 var d=ensureMiniDecor();return decorCompSel(d)}
function decorParamSync(c){
 var set=function(id,v){var e=document.getElementById(id);if(e)e.value=v};
 set("dp-name",c.name);set("dp-w",c.w);set("dp-w-n",c.w);
 set("dp-h",c.h);set("dp-h-n",c.h);set("dp-r",c.r);set("dp-r-n",c.r);
 set("dp-shape",c.shape);set("dp-sub",c.sub||"");
 set("dp-opacity",c.opacity||0);set("dp-opacity-n",c.opacity||0);
 set("dp-style",c.style||"");set("dp-icon",c.icon||"");
 set("dp-fontScale",c.fontScale||0);set("dp-fontScale-n",c.fontScale||0);
 set("dp-text",c.text||"");set("dp-link",c.link||"");
 var row=document.querySelector('[data-decor-comp="'+c.id+'"] .dc-name');
 if(row)row.textContent=c.name}
document.addEventListener("click",function(e){
 if(view!=="miniapp")return;
 var row=e.target.closest?e.target.closest("[data-decor-comp]"):null;
 if(row&&!e.target.closest("[data-act]")){
  window._decorSel=row.getAttribute("data-decor-comp");
  $$(".decor-comp").forEach(function(x){
   x.classList.toggle("sel",x===row)});
  var c=decorSelComp();if(c)decorParamSync(c);
  miniPhoneRefresh();return}
 var grip=e.target.closest?e.target.closest("[data-phone-grip]"):null;
 if(grip){window._decorSel=grip.getAttribute("data-phone-grip");
  var c2=decorSelComp();if(c2)decorParamSync(c2)}},true);
document.addEventListener("click",function(e){
 if(view!=="miniapp")return;
 var sb=e.target.closest?e.target.closest("[data-service]"):null;
 if(sb){e.preventDefault();e.stopPropagation();
  var st=sb.getAttribute("data-service");
  window._miniService=st;
  window._miniTurnAnim=true;
  window._miniPhonePage=(st==="reserve"||st==="queue")?"service":st==="login"?"join":"order";
  miniPhoneRefresh();
  toast((DECOR_SERVICE[st]||[])[0]+"：客人点这里"+((st==="reserve"||st==="queue")?"填表提交到商家":st==="login"?"登录注册办会员":"进点餐"));
  return}
 var ss=e.target.closest?e.target.closest("[data-service-submit]"):null;
 if(ss){e.preventDefault();e.stopPropagation();
  toast("预览提交成功，客人页真提交到商家端")}},true);
document.addEventListener("dblclick",function(e){
 if(view!=="miniapp")return;
 var pgEl=e.target.closest?e.target.closest("[data-decor-page]"):null;
 if(pgEl&&!e.target.closest("[data-act]")){
  e.preventDefault();e.stopPropagation();
  var d0=ensureMiniDecor(),pg=decorPageById(d0,pgEl.getAttribute("data-decor-page"));
  if(!pg)return;
  var pn=prompt("页面名字",pg.name);
  if(pn==null)return;pn=pn.trim().slice(0,30);
  if(!pn){toast("名字不能为空");return}
  pg.name=pn;readMiniDecor();save();render();decorStay();
  scheduleMiniAutoPublish();toast("页面已改名「"+pn+"」");return}
 var el=e.target.closest?e.target.closest("[data-decor-comp],[data-phone-comp]"):null;
 if(!el)return;
 e.preventDefault();e.stopPropagation();
 var id=el.getAttribute("data-decor-comp")||el.getAttribute("data-phone-comp");
 var d=ensureMiniDecor();
 var c=decorFindComp(d,id);if(!c)return;
 window._decorSel=id;
 var name=prompt("组件名字",c.name);
 if(name==null)return;
 name=name.trim().slice(0,30);
 if(!name){toast("名字不能为空");return}
 c.name=name;readMiniDecor();save();render();decorStay();
 scheduleMiniAutoPublish();
 toast("已改名「"+name+"」，自动发布中")},true);
function __fsc105363(__fsL105362){
if(view!=="miniapp")return {__r:1,v:undefined};
__fsL105362.id=(__fsL105362.e.target&&__fsL105362.e.target.id||"");
if(__fsL105362.id.indexOf("dp-")!==0)return {__r:1,v:undefined};
__fsL105362.c=(decorSelComp());
if(!__fsL105362.c)return {__r:1,v:undefined};
__fsL105362.v=(__fsL105362.e.target.value);
if(__fsL105362.id==="dp-name")__fsL105362.c.name=String(__fsL105362.v).slice(0,30);
if(__fsL105362.id==="dp-w"||__fsL105362.id==="dp-w-n")__fsL105362.c.w=Math.min(100,Math.max(40,Math.round(+__fsL105362.v||100)));
if(__fsL105362.id==="dp-h"||__fsL105362.id==="dp-h-n")__fsL105362.c.h=Math.min(600,Math.max(0,Math.round(+__fsL105362.v||0)));
}
function __fsc105364(__fsL105362){
if(__fsL105362.id==="dp-r"||__fsL105362.id==="dp-r-n")__fsL105362.c.r=Math.min(80,Math.max(0,Math.round(+__fsL105362.v||0)));
if(__fsL105362.id==="dp-shape")__fsL105362.c.shape=__fsL105362.v;
if(__fsL105362.id==="dp-sub")__fsL105362.c.sub=String(__fsL105362.v).slice(0,120);
if(__fsL105362.id==="dp-text")__fsL105362.c.text=String(__fsL105362.v).slice(0,500);
if(__fsL105362.id==="dp-link")__fsL105362.c.link=String(__fsL105362.v).slice(0,80);
if(__fsL105362.id==="dp-opacity"||__fsL105362.id==="dp-opacity-n")__fsL105362.c.opacity=Math.min(100,Math.max(0,Math.round(+__fsL105362.v||0)));
if(__fsL105362.id==="dp-style")__fsL105362.c.style=__fsL105362.v;
if(__fsL105362.id==="dp-icon")__fsL105362.c.icon=String(__fsL105362.v).slice(0,2);
}
