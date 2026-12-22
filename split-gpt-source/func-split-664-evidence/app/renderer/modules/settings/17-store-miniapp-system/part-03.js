/* split-deep2: modules/settings/17-store-miniapp-system.js 第1570-2295行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function miniGuestPreviewHtml(over){
 over=over||{};
 var d=ensureMiniDecor(),mo=ensureMiniOrder(),L=lotteryCfg();
 var theme=over.theme||d.theme;
 var th=DECOR_THEMES[theme]||DECOR_THEMES.blackgold;
 var colors=decorColors(d,over);
 var st=decorStyle(d,over);
 var heroBg="linear-gradient(145deg,"+colors.primary+","+colors.accent+")";
 var name=over.name||mo.name||S.store.name;
 var showMember=over.showMember!=null?over.showMember:d.showMember;
 var showPromo=over.showPromo!=null?over.showPromo:d.showPromo;
 var lotOn=over.lotOn!=null?over.lotOn:L.enabled;
 var joinOn=over.joinOn!=null?over.joinOn:!(S.store.tableQr&&S.store.tableQr.memberOn===false);
 var carousel=(over.carousel||d.carousel||[]).map(function(c,i){
  return c||(d.carousel||[])[i]||{title:"",sub:""}});
 var slide=carousel[window._decorSlide||0]||carousel[0]||{title:"",sub:""};
 var notice=over.notice!=null?over.notice:d.notice;
 var cats=S.cats.filter(function(c){
  if(d.hiddenCats.indexOf(c)>=0)return false;
  if(d.hideEmptyCats&&!S.dishes.some(function(x){return x.cat===c&&!x.soldout}))
   return false;return true});
 var dishes=S.dishes.filter(function(x){
  return !x.soldout&&cats.indexOf(x.cat)>=0});
 var promo=(S.promos||[]).filter(function(x){return x.on})[0];
 var page=window._miniPhonePage||"home";
 var logo=d.logo?'<img class="gp-logo" src="'+esc(d.logo)+'" alt="">'
  :'<span class="gp-logo">'+esc((S.store.name||"店").charAt(0))+'</span>';
 var hero='<div class="gp-hero" style="background:'+heroBg+'">'
  +'<span class="gp-wm">'+esc((S.store.name||"店").charAt(0))+'</span>'
  +'<div class="gp-brand">'+logo+'<span><span class="gp-store">'+esc(name)+'</span>'
  +'<span class="gp-mode" style="display:block">'+esc(S.store.mode||"中餐")+'</span></span>'
  +'<span class="gp-table">A1桌</span></div>'
  +'<h4 style="'+miniTextStyleCss(miniTextCfg())+miniTextAnimCss(miniTextCfg())+'">'
  +esc(over.bannerTitle||d.bannerTitle||slide.title||miniTextCfg().text||"欢迎光临")+'</h4>'
  +'<span class="gp-sub">'+esc(over.bannerSub||slide.sub||d.bannerSub||"扫码点餐 · 免排队")+'</span>'
  +'<button class="gp-cta" data-mini-phone-page="order">立即点餐</button></div>'
  +'<div class="pp-dots">'+carousel.map(function(c,i){
     return '<button data-act="decor-slide" data-i="'+i+'" class="'
      +((window._decorSlide||0)===i?"on":"")+'" aria-label="轮播 '+(i+1)+'"></button>'}).join("")+'</div>';
 var member=showMember?'<div class="gp-member"><span class="gp-ava">会</span>'
  +'<span><b>请登录，享会员福利</b><span>卡券 · 积分 · 余额</span></span>'
  +'<button style="background:'+colors.button+';color:'+colors.btnText+'" data-mini-phone-page="join">登录/注册</button></div>':"";
 var entries='<div class="gp-entries">'
  +'<button data-mini-phone-page="order"><i style="background:'+colors.primary+';color:'+colors.btnText+'">点</i>点餐<small>扫码下单</small></button>'
  +'<button data-mini-phone-page="join"><i style="background:'+colors.accent+';color:'+colors.btnText+'">会</i>办会员<small>'
  +(joinOn?"入会得券":"暂未开启")+'</small></button>'
  +'<button data-mini-phone-page="lottery"><i style="background:'+colors.primary+';color:'+colors.btnText+'">奖</i>抽奖领券<small>'
  +(lotOn?esc((L.prizes&&L.prizes[0]&&L.prizes[0].name)||"领券"):"暂未开启")+'</small></button></div>';
 var act=(showPromo&&lotOn)?'<div class="gp-act">'
  +'<div><b>'+esc(over.lotTitle||L.title||"扫码抽奖 · 领券")+'</b>'
  +'<span>'+esc((L.prizes||[]).slice(0,2).map(function(x){return x.name}).join(" · "))+'</span>'
  +'<button data-mini-phone-page="lottery">立即参加</button></div>'
  +'<div><b>招牌推荐</b><span>'
  +esc(dishes.slice(0,2).map(function(x){return x.name}).join(" · ")||"暂无菜品")+'</span>'
  +'<button data-mini-phone-page="order">去点餐</button></div></div>':"";
 var rec='<div class="pp-sec-t">推荐菜<span>全部菜品</span></div>'
  +'<div class="gp-rec">'+(dishes.length?dishes.slice(0,4).map(function(x){
     return '<div class="gp-dish"><b>'+esc(x.name)+'</b>'
      +'<div class="pd-price">'+money(x.price)
      +(x.member&&x.member<x.price?' <span class="pd-tag">会员 '+money(x.member)+'</span>':"")
      +'</div></div>'}).join(""):'<div class="pp-notice">暂无在售菜品</div>')+'</div>';
 var compOrder=decorCompNorm(over.components||decorCurComps(d));
 var homeParts={banner:hero,member:member,quick:entries,
  promo:act,coupon:act,notice:notice?'<div class="pp-notice">'+esc(notice)+'</div>':"",
  dishes:rec,cats:'<div class="pp-cats">'+cats.map(function(c){return '<span>'+esc(c)+'</span>'}).join("")+'</div>',
  pickup:'<div class="pp-pickup"><div class="psub">取餐号</div><div class="code">—</div><div class="psub">下单后看这里</div></div>'};
 var home="";
 compOrder.forEach(function(c){
  var part;
  if(DECOR_SERVICE[c.type])part=decorServiceHtml(c.type,c.name,c.icon,c.img);
  else if(["text","image","button","page"].indexOf(c.type)>=0)
   part=decorGenericHtml(c);
  else part=(decorCompTopImg(c)+(homeParts[c.type]||""))||"";
  if(!part)return;
  var sel=window._decorSel===c.id;
  home+='<div class="gp-comp'+(sel?" sel":"")+'" data-phone-comp="'+c.id+'" data-phone-type="'+c.type+'" data-cstyle="'+(c.style||st.compStyle)+'" style="'+decorCompStyle(c,st.opacity)+'" title="双击改名字">'
   +'<span class="gp-cname">'+esc(c.name)+'</span>'
   +'<button class="gp-grip" data-phone-grip="'+c.id+'" aria-label="按住拖动">⠿</button>'
   +part
   +'<button class="gp-resize" data-phone-resize="'+c.id+'" aria-label="拖动缩放">↘</button></div>'});
 if(!home)home='<div class="pp-notice">暂无组件</div>';
 var order='<div class="pp-sec-t">点餐<span>A1桌</span></div>'
  +'<div class="pp-cats">'+cats.map(function(c,i){
     return '<span class="'+(i===0?"on":"")+'"'
      +(i===0?' style="background:'+th[1]+'"':"")+">"+esc(c)+"</span>"}).join("")+'</div>'
  +'<div class="pp-dishes lay-'+(d.layout||"list")+'">'+(dishes.length?dishes.slice(0,6).map(function(x){
     return '<div class="pp-dish">'+((x.img&&/^(https?:|data:|dscj-img:)/.test(x.img))?'<img class="pd-img" src="'+esc(x.img)+'" alt="">':'<span class="pd-ic">🍽️</span>')+'<span><b>'+esc(x.name)+'</b>'
      +'<span class="pd-price">'+money(x.price)+'</span></span>'
      +'<span class="pp-add">＋</span></div>'}).join("")
    :'<div class="pp-notice">暂无在售菜品</div>')+'</div>';
 var join='<div class="gp-form"><h4>办会员</h4>'
  +'<label>姓名<div class="gp-in">请输入姓名</div></label>'
  +'<label>手机号<div class="gp-in">请输入手机号</div></label>'
  +'<label>生日（选填）<div class="gp-in">选择生日</div></label>'
  +'<button class="gp-submit">提交办会员</button></div>'
  +member;
 var lottery='<div class="gp-hero" style="background:'+heroBg+';min-height:150px">'
  +'<div class="gp-brand">'+logo+'<span class="gp-store">'+esc(name)+'</span></div>'
  +'<h4>'+esc(over.lotTitle||L.title||"扫码抽奖 · 领券")+'</h4>'
  +'<span class="gp-sub">'+(lotOn?"发布后抽奖领券":"活动暂未开启")+'</span></div>'
  +(L.prizes||[]).map(function(x){
     return '<div class="gp-prize"><b>'+esc(x.name)+'</b><span>满'
      +esc(x.threshold||0)+'减'+esc(x.amount||0)+'</span></div>'}).join("")
  +'<button class="gp-submit" style="background:'+th[1]
  +';border:0;border-radius:999px;padding:14px;color:#fff;font-size:16px;font-weight:850;cursor:pointer">我已发布，抽奖领券</button>';
 var mine=member+'<div class="gp-form"><h4>我的</h4>'
  +'<label>门店<div class="gp-in">'+esc(S.store.name)+' · A1桌</div></label>'
  +'<label>我的券<div class="gp-in">暂无优惠券</div></label>'
  +'<label>订单<div class="gp-in">暂无订单</div></label></div>';
 var svc=window._miniService||"reserve";
 var service='<div class="gp-form"><h4>'+esc((DECOR_SERVICE[svc]||[])[0]||"预订")+'</h4>'
  +'<label>姓名<div class="gp-in">请输入姓名</div></label>'
  +'<label>手机号<div class="gp-in">请输入手机号</div></label>'
  +'<label>人数<div class="gp-in">2 人</div></label>'
  +(svc==="reserve"?'<label>到店时间<div class="gp-in">选择日期时间</div></label>':"")
  +'<label>备注<div class="gp-in">选填</div></label>'
  +'<button class="gp-submit" data-service-submit="'+svc+'">提交'+esc((DECOR_SERVICE[svc]||[])[0]||"")+'</button></div>';
 var curPg=decorCurPage(d);
 var custom="";
 if(curPg){
  var pgBg=curPg.bgImg?"background-image:url("+curPg.bgImg+");background-size:cover;background-position:center;"
   :(curPg.bg?"background:"+curPg.bg+";":"");
  custom='<div style="'+pgBg+'border-radius:18px;padding:6px">'
   +'<div style="display:flex;align-items:center;gap:10px;padding:8px 6px">'
   +'<button data-phone-back="1" style="border:0;background:var(--gp-card,#fff);color:var(--gp-text,#191b20);border-radius:999px;padding:8px 14px;font-weight:900;cursor:pointer">‹ 返回</button>'
   +'<b style="font-size:18px;color:var(--gp-text,#191b20)">'+esc(curPg.name)+'</b></div>'
   +home+'</div>'}
 var body=page==="order"?order:page==="join"?join:page==="lottery"?lottery
  :page==="mine"?mine:page==="service"?service
  :(page==="custom"&&curPg)?custom:home;
 var navItems=st.navItems.filter(function(x){return x.show});
 if(!navItems.length)navItems=st.navItems;
 var foot=navItems.map(function(x){
   return '<button data-mini-phone-page="'+x.key+'" class="'
    +(page===x.key?"on":"")+'">'
    +(x.icon?'<span class="pp-nav-ic">'+esc(x.icon)+'</span>':"")
    +esc(x.label)+'</button>'}).join("");
 var turnCls=(window._miniTurnAnim&&st.pageTurn!=="none")
   ?" pp-turn-"+st.pageTurn:"";
 window._miniTurnAnim=false;
 var pop=st.popup;
 var popupHtml=(pop.on&&page==="home"&&!window._miniPopupHide)
  ?'<div class="gp-popup-mask" data-popup-mask="1"><div class="gp-popup" style="width:'
   +pop.w+'%;'+(pop.h?"height:"+pop.h+"px;":"")+'border-radius:'+pop.r+'px">'
   +'<button class="x" data-popup-close="1" aria-label="关闭弹窗">×</button>'
   +(pop.img?'<img src="'+esc(pop.img)+'" alt="'+esc(pop.title)+'">'
     :'<div class="gp-popup-txt"><b>'+esc(pop.title)+'</b><span>'
      +esc(pop.sub)+'</span><button class="go" data-popup-link="'
      +esc(pop.link)+'">立即查看</button></div>')
   +(pop.img?'<div class="gp-popup-txt"><b>'+esc(pop.title)+'</b><span>'
     +esc(pop.sub)+'</span><button class="go" data-popup-link="'
     +esc(pop.link)+'">立即查看</button></div>':"")
   +'</div></div>':"";
 return '<div class="phone-preview" data-home="'+(d.homeStyle||"hero")
  +'" data-order="'+(d.orderStyle||"bigimg")
  +'" data-compstyle="'+st.compStyle+'" data-iconstyle="'+st.iconStyle
  +'" data-navstyle="'+st.navStyle+'" data-effect="'+st.effect
  +'" data-pageturn="'+st.pageTurn+'" style="'+decorColorStyle(colors)
  +";--gp-font:"+decorFontStack(st.font)
  +";--gp-fs:"+(st.fontScale/100)
  +";--gp-fw:"+(st.fontWeight==="bolder"?"900":st.fontWeight==="bold"?"700":"400")
  +";--gp-opacity:"+(st.opacity/100)
  +";--gp-icon-size:"+st.iconSize+"px"
  +";--gp-nav-opacity:"+(st.navOpacity/100)
  +";--gp-nav-icon:"+st.navIconSize+"px"
  +";--gp-nav-fs:"+st.navFontSize+"px"
  +";--gp-turn-ms:"+st.turnMs+"ms"
  +(d.bgImg&&page==="home"?";background-image:url("+d.bgImg+");background-size:cover;background-position:center":"")
  +'">'+decorFxHtml(st)
  +'<div class="pp-body'+turnCls+'">'+body+'</div>'
  +'<div class="pp-foot" style="grid-template-columns:repeat('
  +Math.max(1,navItems.length)+',1fr)">'+foot+'</div>'
  +decorFloatHtml(st)+popupHtml+'</div>'}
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
document.addEventListener("input",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(id.indexOf("dp-")!==0)return;
 var c=decorSelComp();if(!c)return;
 var v=e.target.value;
 if(id==="dp-name")c.name=String(v).slice(0,30);
 if(id==="dp-w"||id==="dp-w-n")c.w=Math.min(100,Math.max(40,Math.round(+v||100)));
 if(id==="dp-h"||id==="dp-h-n")c.h=Math.min(600,Math.max(0,Math.round(+v||0)));
 if(id==="dp-r"||id==="dp-r-n")c.r=Math.min(80,Math.max(0,Math.round(+v||0)));
 if(id==="dp-shape")c.shape=v;
 if(id==="dp-sub")c.sub=String(v).slice(0,120);
 if(id==="dp-text")c.text=String(v).slice(0,500);
 if(id==="dp-link")c.link=String(v).slice(0,80);
 if(id==="dp-opacity"||id==="dp-opacity-n")c.opacity=Math.min(100,Math.max(0,Math.round(+v||0)));
 if(id==="dp-style")c.style=v;
 if(id==="dp-icon")c.icon=String(v).slice(0,2);
 if(id==="dp-fontScale"||id==="dp-fontScale-n")c.fontScale=Math.min(140,Math.max(0,Math.round(+v||0)));
 decorParamSync(c);miniPhoneRefresh()},true);
document.addEventListener("change",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(id.indexOf("dp-")!==0)return;
 readMiniDecor();save();miniPhoneRefresh();scheduleMiniAutoPublish();
 toast("组件已改，自动发布中")},true);
var _compResize=null;
document.addEventListener("pointerdown",function(e){
 if(view!=="miniapp")return;
 var h=e.target.closest?e.target.closest("[data-phone-resize]"):null;
 if(!h)return;
 var comp=h.closest("[data-phone-comp]");if(!comp)return;
 e.preventDefault();e.stopPropagation();
 var d=ensureMiniDecor();
 var c=decorFindComp(d,h.getAttribute("data-phone-resize"));if(!c)return;
 window._decorSel=c.id;decorParamSync(c);
 var parent=comp.parentNode,pr=parent.getBoundingClientRect();
 var cs=getComputedStyle(parent);
 var inner=pr.width-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
 _compResize={c:c,el:comp,x:e.clientX,y:e.clientY,
  w:c.w,h:c.h||Math.round(comp.getBoundingClientRect().height),
  inner:Math.max(1,inner)};
 comp.classList.add("sel");
 try{h.setPointerCapture(e.pointerId)}catch(err){}},true);
document.addEventListener("pointermove",function(e){
 if(!_compResize)return;
 var r=_compResize;
 r.c.w=Math.min(100,Math.max(40,Math.round(
  r.w+(e.clientX-r.x)/r.inner*100)));
 r.c.h=Math.min(600,Math.max(40,Math.round(r.h+(e.clientY-r.y))));
 r.el.style.width=r.c.w+"%";
 r.el.style.minHeight=r.c.h+"px";
 decorParamSync(r.c)},true);
document.addEventListener("pointerup",function(e){
 if(!_compResize)return;
 _compResize=null;readMiniDecor();save();miniPhoneRefresh();scheduleMiniAutoPublish();
 toast("组件大小已改，自动发布中")},true);
document.addEventListener("click",function(e){
 if(view==="miniapp"){
  var pgRow=e.target.closest?e.target.closest("[data-decor-page],[data-decor-page-home]"):null;
  if(pgRow&&!e.target.closest("[data-act]")){
   e.preventDefault();e.stopPropagation();
   window._decorPageId=pgRow.hasAttribute("data-decor-page-home")
    ?null:pgRow.getAttribute("data-decor-page");
   window._decorSel=null;window._miniLiveComps=null;
   window._miniPhonePage=window._decorPageId?"custom":"home";
   readMiniDecor();render();decorStay();return}
  var lk=e.target.closest?e.target.closest("[data-phone-link]"):null;
  if(lk){e.preventDefault();e.stopPropagation();
   var v=lk.getAttribute("data-phone-link")||"";
   if(v.indexOf("page:")===0){window._decorPageId=v.slice(5);
    window._miniPhonePage="custom";render();decorStay()}
   else if(v==="reserve"||v==="queue"){window._miniService=v;
    window._miniPhonePage="service";miniPhoneRefresh()}
   else if(v){window._miniTurnAnim=true;window._miniPhonePage=(v==="member"||v==="login")?"join":v;miniPhoneRefresh()}
   return}
  var bk=e.target.closest?e.target.closest("[data-phone-back]"):null;
  if(bk){e.preventDefault();e.stopPropagation();
   var d=ensureMiniDecor(),cur=decorCurPage(d);
   window._decorPageId=cur&&cur.parent?cur.parent:null;
   window._miniPhonePage=window._decorPageId?"custom":"home";
   render();decorStay();return}}
  var fl=e.target.closest?e.target.closest("[data-float-link]"):null;
  if(fl){e.preventDefault();e.stopPropagation();
   var fv=fl.getAttribute("data-float-link")||"lottery";
   if(fv.indexOf("page:")===0){window._decorPageId=fv.slice(5);
    window._miniPhonePage="custom";render();decorStay()}
   else if(fv==="reserve"||fv==="queue"){window._miniService=fv;
    window._miniPhonePage="service";miniPhoneRefresh()}
   else{window._miniTurnAnim=true;
    window._miniPhonePage=(fv==="member"||fv==="login")?"join"
     :(fv==="dinein"||fv==="takeaway"||fv==="pickup")?"order":fv;
    miniPhoneRefresh()}
   return}
  var pc=e.target.closest?e.target.closest("[data-popup-close]"):null;
 if(pc){e.preventDefault();e.stopPropagation();
  window._miniPopupHide=true;miniPhoneRefresh();return}
 var pl=e.target.closest?e.target.closest("[data-popup-link]"):null;
 if(pl){e.preventDefault();e.stopPropagation();
  window._miniPopupHide=true;window._miniTurnAnim=true;
  var lv=pl.getAttribute("data-popup-link")||"join";
  if(lv==="reserve"||lv==="queue"){window._miniService=lv;
   window._miniPhonePage="service"}
  else window._miniPhonePage=(lv==="member"||lv==="login")?"join":lv;
  miniPhoneRefresh();return}
 var dsb=e.target.closest?e.target.closest("[data-mini-decor-sub]"):null;
 if(dsb){e.preventDefault();e.stopPropagation();
  window._miniDecorSub=dsb.getAttribute("data-mini-decor-sub");
  decorSubApply();return}
 var b=e.target.closest?e.target.closest("[data-mini-cat]"):null;
 if(b){e.preventDefault();e.stopPropagation();
  var _cat=b.getAttribute("data-mini-cat");
  if(_cat==="miniDecorCard"){
   if(miniappSel()==="miniDecorCard"){
    window._miniDecorOpen=window._miniDecorOpen===false?true:false;
    render();return}
   window._miniCatSel=_cat;window._miniDecorOpen=true;
   render();viewTop();return}
  miniappApplyCat(_cat);viewTop();return}
 var pg=e.target.closest?e.target.closest("[data-mini-phone-page]"):null;
 if(pg){e.preventDefault();e.stopPropagation();
  window._miniTurnAnim=true;
  window._miniPhonePage=pg.getAttribute("data-mini-phone-page");
  miniPhoneRefresh()}},true);
document.addEventListener("input",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 var ck=e.target.getAttribute&&e.target.getAttribute("data-md-color");
 if(ck){var hx=document.getElementById("md-color-hex-"+ck);
  if(hx)hx.value=e.target.value.toUpperCase()}
 var hk=e.target.getAttribute&&e.target.getAttribute("data-md-color-hex");
 if(hk&&decorColorOk(e.target.value.trim())){
  var cp=document.getElementById("md-color-"+hk);
  if(cp)cp.value=e.target.value.trim().toLowerCase()}
 if(/^(ms-|mp-)/.test(id)){
  window._miniPopupHide=false;
  try{var _sd=ensureMiniDecor();_sd.style=decorStyleFromDom(_sd.style)}catch(e){}
  var pair=id.endsWith("-n")?id.slice(0,-2):id+"-n";
  var pe=document.getElementById(pair);
  if(pe&&e.target.type==="range"||pe&&id.endsWith("-n"))pe.value=e.target.value}
 if(id==="md-banner-title")window._miniLiveBanner=e.target.value.trim();
 if(id==="md-banner-sub")window._miniLiveBannerSub=e.target.value.trim();
 if(id==="md-page-bgcolor"){var _pg=decorCurPage(ensureMiniDecor());
  if(_pg)_pg.bg=e.target.value.toLowerCase()}
 if(/^(md-|mo-name|lot-|ms-|mp-)/.test(id))miniPhoneRefresh()},true);
document.addEventListener("change",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(/^(md-|mo-name|lot-|dp-|ms-|mp-)/.test(id)
  ||e.target.hasAttribute&&e.target.hasAttribute("data-md-cat")){
  miniPhoneRefresh();scheduleMiniAutoPublish()}},true);
document.addEventListener("change",function(e){
 var el=e.target.closest?e.target.closest("[data-mini-feat]"):null;if(!el)return;
 var k=el.getAttribute("data-mini-feat"),on=el.checked;
 var mo=ensureMiniOrder(),d=ensureMiniDecor();
 if(k==="order")mo.enabled=on;
 else if(k==="autoOpen")mo.autoOpen=on;
 else if(k==="payFirst")mo.payFirst=on;
 else if(k==="allowAdd")mo.allowAdd=on;
 else if(k==="allowCall")mo.allowCall=on;
 else if(k==="join"){if(!S.store.tableQr)S.store.tableQr={};S.store.tableQr.memberOn=on}
 else if(k==="lottery")lotteryCfg().enabled=on;
 else if(k==="showMember")d.showMember=on;
 else if(k==="showPromo")d.showPromo=on;
 else return;
 save();render();revealId("miniFeatCard");
 toast("小程序功能已"+(on?"开启":"关闭"))},true);
function __fsc4545(L){
L.h=("");
L.h+='<div class="card" id="storeInfoCard"><h3>店名地址电话</h3><div class="cols">'
  +'<label class="f"><span>店名</span><input id="sys-name" value="'+esc(S.store.name)+'"></label>'
  +'<label class="f"><span>电话</span><input id="sys-phone" value="'+esc(S.store.phone)+'"></label>'
  +'<label class="f"><span>地址</span><input id="sys-addr" value="'+esc(S.store.address)+'"></label>'
  +'</div>'
  +'<div class="row" style="justify-content:flex-end"><button class="btn pri big" data-act="store-save">保存店面信息</button></div></div>';
ensureDayClose();
L.h+='<div class="card" id="dayCloseCard"><h3>日结设置</h3>'
  +'<label class="switch"><input type="checkbox" id="dc-show" '
  +(S.settings.dayCloseShow!==false?"checked":"")
  +'> 显示日结交班入口</label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>日结方式</span><select id="dc-mode">'
  +'<option value="manual"'+(S.settings.dayCloseMode!=="auto"?" selected":"")+'>手动日结</option>'
  +'<option value="auto"'+(S.settings.dayCloseMode==="auto"?" selected":"")+'>自动日结（定时锁定）</option>'
  +'</select></label>'
  +'<label class="f"><span>自动日结时间</span><input id="dc-time" type="time" value="'
  +esc(S.settings.dayCloseTime||"23:30")+'"></label>'
  +'<label class="f"><span>营业日切换时间</span><input id="dc-cutoff" type="time" value="'
  +esc(S.settings.bizDayCutoff||"00:00")+'"></label></div>'
  +'<button class="btn pri big" data-act="dayclose-settings-save">保存日结设置</button>'
  +(dayCloseOf(today())?' <span class="badge b-res">今日已日结锁定 '
    +esc(dayCloseOf(today()).lockedAt)+'</span>':"")
  +'</div>';
if(!Array.isArray(S.comboCats))S.comboCats=["套餐"];
L.h+='<div class="card" id="catCard" style="border:2px solid var(--primary)">'
  +'<div class="row"><h3 style="font-size:20px;margin:0">菜品分类设置（'+S.cats.length+' 个分类）</h3><span class="grow"></span>'
  +(isFastFoodMode()?'<button class="btn pri" data-act="fast-cat-seed">套用快餐分类</button>':"")
  +bulkBtn("cat")+'</div>'
  +S.cats.map(function(c,i){
    var cnt=S.dishes.filter(function(d){return d.cat===c}).length;
    var isCombo=S.comboCats.indexOf(c)>=0;
    return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
     +'<b style="font-size:17px">'+(i+1)+'. '+esc(c)+'</b>'
     +'<span class="muted">'+cnt+' 道菜</span>'
     +(isCombo?'<span class="badge b-free">套餐分类</span>':"")
     +'<input id="cat-name-'+i+'" value="'+esc(c)+'" style="width:130px" aria-label="分类新名称">'
     +'<button class="mini" data-act="cat-rename" data-i="'+i+'">改名</button>'
     +'<button class="mini" data-act="cat-up" data-i="'+i+'"'+(i===0?" disabled":"")+'>↑ 上移</button>'
     +'<button class="mini" data-act="cat-down" data-i="'+i+'"'+(i===S.cats.length-1?" disabled":"")+'>↓ 下移</button>'
     +'<button class="mini'+(isCombo?"":" red")+'" data-act="cat-combo" data-i="'+i+'">'
     +(isCombo?"取消套餐分类":"设为套餐分类")+'</button>'
     +'<button class="mini" data-act="cat-add-dish" data-i="'+i+'">＋ '+(isCombo?"套餐菜品":"菜品")+'</button>'
     +'<span class="grow"></span>'
     +'<button class="mini red" data-act="cat-del" data-i="'+i+'">删除分类</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px"><input id="cat-new" class="grow" placeholder="新分类名，如 时令菜 / 套餐 / 酒水">'
  +'<label class="switch"><input type="checkbox" id="cat-new-combo"> 套餐分类</label>'
  +'<button class="btn pri big" data-act="cat-add">＋ 添加分类</button></div></div>';
L.h+='<div class="card" id="dishCard"><h3>菜品设置（'+S.dishes.length+' 道）</h3>'+missingDishImagesHtml()
  +'<div class="row" style="margin-bottom:10px"><button class="btn pri" data-act="dish-add">＋ 新增菜品</button>'
  +'<button class="btn" data-act="batch-price">批量改价</button>'
  +'<span class="muted">价格/会员价点开直接改</span>'
  +'<button class="btn" data-act="batch-soldout">批量沽清/恢复 <small>Ctrl+Shift+S</small></button>'
  +bulkBtn("dish")
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="dish-export">导出菜品</button>'
  +'<button class="btn" data-act="dish-template">下载导入模板</button>'
  +'<label class="btn teal">导入菜品（Excel/CSV）'
  +'<input type="file" id="dish-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
  +'<table><tr><th>菜名</th><th>分类</th><th>价格</th><th>会员价</th><th>状态</th><th>操作</th></tr>'
  +S.dishes.map(function(d){return "<tr><td>"+esc(d.name)+(d.weighed?' <span class="badge b-res">称重</span>':"")+(d.combo?' <span class="badge b-free">套餐</span>':"")
   +"</td><td>"+esc(d.cat)+"</td>"
   +'<td><span class="dish-price-edit"><input type="number" class="dish-quick-price" data-id="'+esc(d.id)+'" data-kind="price" min="0" step="0.01" inputmode="decimal" value="'+d.price+'" aria-label="'+esc(d.name)+'价格"></span></td>'
   +'<td><span class="dish-price-edit"><input type="number" class="dish-quick-price" data-id="'+esc(d.id)+'" data-kind="member" min="0" step="0.01" inputmode="decimal" value="'+d.member+'" aria-label="'+esc(d.name)+'会员价"></span></td><td>'
   +(d.soldout?'<span class="badge" style="background:#fee4e2;color:#b42318">沽清</span>':"在售")+"</td><td>"
   +'<button class="mini" data-act="dish-up" data-id="'+d.id+'" aria-label="上移菜品">↑ 上移</button>'
   +'<button class="mini" data-act="dish-down" data-id="'+d.id+'" aria-label="下移菜品">↓ 下移</button>'
   +'<button class="mini" data-act="dish-edit" data-id="'+d.id+'">编辑</button>'
   +'<button class="mini" data-act="dish-soldout" data-id="'+d.id+'">'+(d.soldout?"恢复":"沽清")+"</button>"
   +'<button class="mini red" data-act="dish-del" data-id="'+d.id+'">删除</button></td></tr>'}).join("")+"</table></div>";
L.h+=memberPriceHtml();
}
function __fsc4546(L){
if(!isFastFoodMode()){
 L.h+='<div class="cols"><div class="card"><div class="row"><h3 style="margin:0">饭店区域</h3><span class="grow"></span>'+bulkBtn("area")+'</div>'
  +S.areas.map(function(a,i){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="grow"><b>'+esc(a)
    +'</b> <span class="muted">'+S.tables.filter(function(t){return t.area===a}).length+' 桌</span></span>'
    +'<button class="mini" data-act="area-up" data-i="'+i+'" aria-label="上移区域">↑</button>'
    +'<button class="mini" data-act="area-down" data-i="'+i+'" aria-label="下移区域">↓</button>'
    +'<button class="mini red" data-act="area-del" data-a="'+esc(a)+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:10px"><input id="area-new" placeholder="新区域" class="grow">'
  +'<button class="btn pri" data-act="area-add">添加区域</button></div></div>';
 L.h+='<div class="card"><div class="row"><h3 style="margin:0">桌台类型</h3><span class="grow"></span>'+bulkBtn("type")+'</div>'
  +S.types.map(function(t,i){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="font-size:20px">'+t.shape
    +'</span><span class="grow"><b>'+esc(t.name)+'</b> <span class="muted">'+t.seats+"人"+(t.min?" · 低消"+money(t.min):"")+(t.fee?" · 服务费"+money(t.fee):"")+' · '+S.tables.filter(function(x){return x.type===t.name}).length+' 桌</span></span>'
    +'<button class="mini" data-act="type-edit" data-i="'+i+'">编辑</button>'
    +'<button class="mini red" data-act="type-del" data-i="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:10px"><input id="type-new" placeholder="新类型" class="grow">'
  +'<input id="type-seats" type="number" placeholder="人数" style="width:80px">'
  +'<button class="btn pri" data-act="type-add">添加类型</button></div></div></div>';
 L.tbCfg=(tbRuleCfg());
 L.h+='<div class="card" id="tableCard"><h3>桌台设置 · 桌台管理（'+S.tables.length+' 桌）</h3>'
  +'<div class="row" style="margin-bottom:12px"><b>桌台卡进入方式</b>'
  +'<button class="btn'+(tableClickMode()==="single"?" pri":"")+'" data-act="table-click-mode" data-m="single" aria-pressed="'+(tableClickMode()==="single")+'">单击进入</button>'
  +'<button class="btn'+(tableClickMode()==="double"?" pri":"")+'" data-act="table-click-mode" data-m="double" aria-pressed="'+(tableClickMode()==="double")+'">双击进入</button>'
  +'<span class="muted">单击进入：点桌台卡直接进点餐；双击进入：单击只选中（结账/预结单/清台），双击进点餐</span></div>'
  +tableCardSizeHtml()
  +'<div class="row" style="margin-bottom:10px"><b>批量建桌 · 编号规则</b>'
  +'<span class="muted">桌号可避开 4 和 7；单桌桌号在下面列表点「编辑」自定义改。</span>'
  +'<span class="grow"></span>'
  +bulkBtn("table")
  +'<button class="btn" data-act="table-add">＋ 新增桌台（自定义桌号）</button></div>'
  +'<div class="row" style="margin-bottom:6px">'
  +'<label>前缀 <input id="tb-prefix" value="'+esc(L.tbCfg.prefix)+'" placeholder="如 A / 包间，可空" style="width:130px"></label>'
  +'<label>起始号 <input id="tb-start" type="number" min="0" value="'+L.tbCfg.start+'" style="width:90px"></label>'
  +'<label>数量 <input id="tb-count" type="number" min="1" max="100" value="'+L.tbCfg.count+'" style="width:80px"></label>'
  +'<label>位数 <select id="tb-digits">'
  +[[0,"自动（不补零）"],[1,"1 位"],[2,"2 位（01）"],[3,"3 位（001）"],[4,"4 位（0001）"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(L.tbCfg.digits===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label>跳过规则 <select id="tb-skip">'
  +[["none","不跳过"],["4","跳过含4"],["7","跳过含7"],["47","跳过含4和7"],["custom","自定义跳过数字"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(L.tbCfg.skip===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +pickChecks("tb-skip-custom","自定义跳过数字",["0","1","2","3","4","5","6","7","8","9","13","44"],L.tbCfg.custom,true)
  +'<label>区域 <select id="tb-area">'+S.areas.map(function(a){return "<option>"+esc(a)+"</option>"}).join("")+"</select></label>"
  +'<label>类型 <select id="tb-type">'+S.types.map(function(t){return "<option>"+esc(t.name)+"</option>"}).join("")+"</select></label>"
  +'<button class="btn pri big" data-act="table-batch">按预览批量生成桌台</button></div>'
  +'<div class="tb-preview" id="tb-preview">'+tbPreviewHtml(L.tbCfg)+'</div>'
  +'<table><tr><th>桌号</th><th>区域</th><th>类型</th><th>座位</th><th>状态</th><th>操作</th></tr>'
  +S.tables.map(function(t){return "<tr><td>"+shapeOf(t)+" <b>"+esc(t.name)+"</b></td><td>"+esc(t.area)+"</td><td>"
     +esc(t.type)+"</td><td>"+t.seats+'人桌</td><td>'
     +(t.status==="busy"?'<span class="badge b-busy">营业中</span>':t.status==="reserved"?'<span class="badge b-res">已预订</span>':'<span class="badge b-free">空闲</span>')
     +'</td><td><button class="mini" data-act="table-edit" data-id="'+t.id+'">编辑</button>'
     +'<button class="mini red" data-act="table-del" data-id="'+t.id+'">删除</button></td></tr>'}).join("")+"</table>";
 L.h+="</div>"; /* 桌码已移入「小程序」模块，桌台设置只留桌台 */
 L.h+='<div class="card" id="marketCard"><div class="row"><h3 style="margin:0">市别设置</h3><span class="grow"></span>'+bulkBtn("market")+'</div>'
  +'<div id="mk-rows">'+marketList().map(mkRowHtml).join("")+'</div>'
  +'<div class="row" style="margin-bottom:14px"><button class="btn" data-act="market-add">＋ 加一个市别</button>'
  +'<label class="switch"><input type="checkbox" id="mk-market-on"'+(ensurePriceCfg().marketOn?" checked":"")+'> 启用市别价</label>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="market-save">保存市别设置</button></div></div>';}
L.h+='<div class="card" id="tempCard"><h3>临时菜设置</h3>'
  +'<label class="switch"><input type="checkbox" id="set-temp" '+(S.settings.tempDish?"checked":"")+'> 允许点菜界面加临时菜</label>'
  +'<h3 style="margin:16px 0 10px">预设临时菜模板</h3>'
  +'<div id="tp-rows">'
  +(tempPresets().length?tempPresets().map(tpRowHtml).join(""):tpRowHtml(null))
  +'</div>'
  +'<div class="row"><button class="btn" data-act="temp-preset-add">＋ 加一个预设</button>'+bulkBtn("temp")
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="temp-settings-save">保存临时菜设置</button></div></div>';
return {__r:1,v:(L.h)}
}
function vStore(){var L={__this:this,__args:arguments};var __hs=[__fsc4545,__fsc4546];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* ---------- 批量建桌编号规则：起始号/前缀/位数/跳过含4含7/自定义跳过，生成前预览 ---------- */
function tbRuleCfg(){
 var c=(S.settings&&S.settings.tableNumRule)||{};
 return{prefix:c.prefix||"",start:c.start==null?1:c.start,
  count:c.count||10,digits:c.digits||0,skip:c.skip||"47",custom:c.custom||""}}
function tbReadCfg(){
 if(!document.getElementById("tb-prefix"))return tbRuleCfg();
 return{prefix:$("#tb-prefix").value.trim(),
  start:parseInt($("#tb-start").value,10),
  count:parseInt($("#tb-count").value,10),
  digits:parseInt($("#tb-digits").value,10)||0,
  skip:$("#tb-skip").value,custom:$("#tb-skip-custom").value.trim()}}
function tbSkipTokens(cfg){
 if(cfg.skip==="4")return["4"];
 if(cfg.skip==="7")return["7"];
 if(cfg.skip==="47")return["4","7"];
 if(cfg.skip==="custom")
  return cfg.custom.split(/[,，、\s]+/).filter(function(x){return /^\d+$/.test(x)});
 return[]}
function tbGenNames(cfg){
 var out={names:[],skipRule:[],skipExist:[],error:""};
 if(isNaN(cfg.start)||cfg.start<0){out.error="起始号填 0 或更大的整数，如 1 或 101";return out}
 if(isNaN(cfg.count)||cfg.count<1||cfg.count>100){out.error="数量填 1-100";return out}
 var tokens=tbSkipTokens(cfg);
 if(cfg.skip==="custom"&&!tokens.length){out.error="自定义跳过：勾选要跳过的数字";return out}
 var exist={};S.tables.forEach(function(t){exist[t.name]=1});
 var n=cfg.start,guard=cfg.count*100+2000;
 while(out.names.length<cfg.count&&guard-->0){
  var raw=String(n);
  var num=cfg.digits>0?raw.padStart(cfg.digits,"0"):raw;
  var name=cfg.prefix+num;
  if(tokens.some(function(k){return raw.indexOf(k)>=0}))out.skipRule.push(name);
  else if(exist[name])out.skipExist.push(name);
  else out.names.push(name);
  n++}
 if(out.names.length<cfg.count)
  out.error="跳过规则把号码都跳过了，换个起始号或少跳几个数字";
 return out}
function tbPreviewHtml(cfg){
 var g=tbGenNames(cfg);
 if(g.error)return '<b>编号预览</b>　<span style="color:#d95d00">'+esc(g.error)+'</span>';
 function chips(list,cls){
  return list.slice(0,40).map(function(x){
   return '<span class="tb-chip'+(cls?" "+cls:"")+'">'+esc(x)+'</span>'}).join("")
   +(list.length>40?'<span class="muted">…共 '+list.length+' 个</span>':"")}
 var h='<b>编号预览 · 将生成 '+g.names.length+' 桌</b><br>'+chips(g.names,"");
 if(g.skipRule.length)h+='<br><span class="muted">按规则跳过：</span>'+chips(g.skipRule,"skip");
 if(g.skipExist.length)h+='<br><span class="muted">桌号已存在，自动跳过：</span>'+chips(g.skipExist,"skip");
 h+='<br><span class="muted">生成后营业界面、桌码列表同步这些桌号。</span>';
 return h}
function tbPreviewRefresh(){
 var box=document.getElementById("tb-preview");if(!box)return;
 var cfg=tbReadCfg();
 var cu=document.getElementById("tb-skip-custom");
 if(cu){cu.disabled=cfg.skip!=="custom";cu.style.opacity=cu.disabled?".45":""}
 box.innerHTML=tbPreviewHtml(cfg)}
function tableEditModal(t){
 var isNew=!t;
 if(isNew)t={id:"",name:"",area:S.areas[0]||"大厅",
  type:(S.types[0]||{}).name||"四人桌",seats:(S.types[0]||{}).seats||4};
 showModal("<h2>"+(isNew?"新增桌台 · 自定义桌号":"编辑桌台 · "+esc(t.name))+"</h2>"
 +'<label class="f"><span>桌号（自定义，如 888 / VIP1 / 窗边1）</span>'
 +'<input id="te-name" value="'+esc(t.name)+'" placeholder="填桌号"></label>'
 +(isNew?"":'<p class="muted">改桌号后营业界面、预订、桌码列表同步新桌号；已贴的旧桌码贴纸要按新桌号重新打印。</p>')
 +'<div class="cols"><label class="f"><span>区域</span><select id="te-area">'
 +S.areas.map(function(a){return "<option "+(t.area===a?"selected":"")+">"+esc(a)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>类型</span><select id="te-type">'
 +S.types.map(function(x){return "<option "+(t.type===x.name?"selected":"")+">"+esc(x.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>座位数</span><input id="te-seats" type="number" min="1" value="'+t.seats+'"></label></div>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="'+(isNew?"table-create":"table-save")+'" data-id="'+t.id+'">保存</button></div>');
}
