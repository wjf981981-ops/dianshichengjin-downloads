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
function vMiniapp(){
 if(tqPrintMode)return tqPrintHtml();
 window._miniLiveBanner=null;window._miniLiveBannerSub=null;
 var sel=miniappSel();
 var rail='<div class="cat-rail miniapp-rail">'+MINIAPP_CATS.map(function(c){
   var h='<button class="cat-btn'+(c[1]===sel?" on":"")
    +'" data-mini-cat="'+c[1]+'"'+railAttrs(c[0])+">"
    +railLabel(c[0])+(c[1]==="miniDecorCard"?(sel==="miniDecorCard"&&window._miniDecorOpen!==false?" ▾":" ▸"):"")+"</button>";
   if(c[1]==="miniDecorCard"&&sel==="miniDecorCard"&&window._miniDecorOpen!==false)
    h+=MINI_DECOR_SUBS.map(function(x){
     return '<button class="cat-btn mini-decor-sub'+(miniDecorSub()===x[0]?" on":"")
      +'" data-mini-decor-sub="'+x[0]+'" style="padding-left:38px!important;text-align:left!important;justify-content:flex-start!important;font-size:15px!important;min-height:44px">'
      +'　　'+x[1]+"</button>"}).join("");
   return h}).join("")+'</div>';
 var cards=miniTutorHtml()+miniBindHtml()+miniFeatHtml()+miniDecorHtml()+miniOrderHtml()
  +'<div class="card" id="miniTableQrCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">桌码 · 办会员</h3>'+tqSectionHtml()+'</div>'
  +lotteryHtml()+mini2Html();
 /* 只显示当前分类那张卡,左边点分类切换;手机预览右边常驻 */
 MINIAPP_CATS.forEach(function(c){
  if(c[1]===sel)return;
  cards=cards.replace('id="'+c[1]+'"','id="'+c[1]+'" data-mini-hidden="1"')});
 return '<div class="miniapp-layout">'+rail
  +'<div class="miniapp-main">'+cards+'</div>'
  +'<div class="miniapp-phone-col"><div class="miniapp-phone-title">手机预览</div>'
  +'<div id="miniPhonePreview">'+miniGuestPreviewHtml()+'</div></div></div>'}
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
