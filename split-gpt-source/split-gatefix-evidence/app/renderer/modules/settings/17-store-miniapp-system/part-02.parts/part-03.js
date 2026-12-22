function miniTutorHtml(){
 var steps=[["绑定开通","云端登录后绑定开通","miniBindCard"],
  ["选模板","选业态模板","miniDecorCard"],
  ["改颜色/图片/按钮","改主题色/横幅/悬浮按钮","miniDecorCard"],
  ["功能开关","打开需要的功能","miniFeatCard"],
  ["发布菜单","发布菜单到小程序","miniBindCard"],
  ["生成桌码","生成桌码打印贴桌","miniTableQrCard"]];
 var cur=Math.min(steps.length-1,Math.max(0,window._miniTutorStep||0));
 return '<div class="card" id="miniTutorCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">装修教程</h3>'
  +steps.map(function(st,i){
    return '<div style="display:flex;gap:14px;align-items:flex-start;padding:14px 16px;margin-top:10px;border-radius:14px;'
     +(i===cur?'border:2px solid #b98a45;background:rgba(201,168,106,.14)':'border:1.5px solid var(--line)')+'">'
     +'<b style="flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;'
     +(i<cur?'background:#7a5a24;color:#fff':i===cur?'background:linear-gradient(135deg,#e3c98f,#b98a45);color:#1d1a13':'background:var(--surface2);color:var(--muted)')
     +'">'+(i<cur?"✓":i+1)+'</b>'
     +'<div style="flex:1;min-width:0"><b style="font-size:17px">'+st[0]+'</b>'
     +'<div class="muted" style="margin-top:4px;line-height:1.6">'+st[1]+'</div></div>'
     +'<button class="btn'+(i===cur?" pri":"")+'" data-act="mini-tutor-go" data-v="'+i+'">去这一步</button></div>'}).join("")
  +'<div class="row" style="margin-top:16px;gap:12px">'
  +'<button class="btn big" data-act="mini-tutor-prev"'+(cur===0?" disabled":"")+'>上一步</button>'
  +'<button class="btn pri big" data-act="mini-tutor-next">'
  +(cur>=steps.length-1?"完成，去生成桌码":"下一步："+steps[cur+1][0])+'</button></div></div>'}
function miniBindHtml(){
 var a=cloudAccount(),bound=!!(a&&cloudToken());
 var codes=Object.keys(S.store.relayCodes||{}).length;
 return '<div class="card" id="miniBindCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">绑定开通 '
  +(bound?'<span class="badge b-ok">已绑定云端账号</span>'
         :'<span class="badge b-pending">未绑定</span>')+'</h3>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin:14px 0">'
  +[["云端账号",bound?"已登录":"未登录",bound],["云中继桌码",codes+" / "+S.tables.length+" 桌",codes>0],
    ["业态模板",S.store.mode||"中餐",1],["商家品牌",S.store.name,1]].map(function(x){
     return '<div style="border:1.5px solid #c9a86a;border-radius:14px;padding:14px 18px;background:var(--surface);box-shadow:0 0 0 2px #fff">'
      +'<div class="muted" style="font-size:13px">'+x[0]+'</div>'
      +'<b style="font-size:18px;color:'+(x[2]?"#7a5a24":"var(--muted)")+'">'+esc(x[1])+'</b></div>'}).join("")
  +'</div>'
  +cloudLoginHtml()
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-act="relay-publish">发布菜单到小程序</button>'
  +'<button class="btn big" data-act="relay-codes">生成云中继桌码</button>'
  +'<button class="btn big" data-act="sync-now">立即云同步</button>'
  +(relayMsg?'<b>'+esc(relayMsg)+'</b>':"")+(syncMsg?'<span class="muted">'+esc(syncMsg)+'</span>':"")
  +'</div></div>'}
var MINIAPP_CATS=[["装修教程","miniTutorCard"],["绑定开通","miniBindCard"],["功能开关","miniFeatCard"],
 ["小程序装修","miniDecorCard"],["扫码点餐","miniOrderCard"],
 ["桌码办会员","miniTableQrCard"],["活动抽奖","mktLottery"],["微信管理","mini2Card"]];
var MINI_DECOR_SUBS=[["tpl","模板与主题"],["color","颜色与风格"],
 ["nav","底部导航"],["fx","特效与弹窗"],["float","悬浮按钮"],
 ["text","文字设置"],["banner","店标横幅公告"],["page","页面与组件"]];
function miniDecorSub(){
 var k=window._miniDecorSub;
 if(!MINI_DECOR_SUBS.some(function(x){return x[0]===k}))k="tpl";
 window._miniDecorSub=k;return k}
function decorSec(key,html){
 return '<div data-decor-sec="'+key+'"'
  +(miniDecorSub()===key?'':' style="display:none"')+'>'+html+'</div>'}
function decorSubApply(){
 var k=miniDecorSub();
 $$("[data-decor-sec]").forEach(function(x){
  x.style.display=x.getAttribute("data-decor-sec")===k?"":"none"});
 $$("[data-mini-decor-sub]").forEach(function(b){
  b.classList.toggle("on",b.getAttribute("data-mini-decor-sub")===k)})}
/* 装修内点图标/按钮：停在原地，不滚回卡片顶部（界面不跑） */
function decorStay(){decorSubApply()}
function miniappSel(){
 var sel=window._miniCatSel;
 if(!MINIAPP_CATS.some(function(c){return c[1]===sel}))sel=MINIAPP_CATS[0][1];
 window._miniCatSel=sel;return sel}
function miniappApplyCat(sel){
 window._miniCatSel=sel;
 if(sel==="miniDecorCard"){window._miniDecorOpen=true;
  if(view==="miniapp"&&!document.querySelector("[data-mini-decor-sub]")){render();return}}
 $$(".miniapp-rail .cat-btn").forEach(function(b){
  b.classList.toggle("on",b.getAttribute("data-mini-cat")===sel)});
 $$(".miniapp-main > .card").forEach(function(c){
  if(c.id===sel){c.removeAttribute("data-mini-hidden");c.style.display=""}
  else{c.setAttribute("data-mini-hidden","1");c.style.display="none"}})}
function miniappReveal(el){
 var sec=el&&el.closest?el.closest("[data-decor-sec]"):null;
 if(sec)window._miniDecorSub=sec.getAttribute("data-decor-sec");
 var card=el&&el.closest?el.closest(".miniapp-main > .card"):null;
 if(card&&card.id&&(card.hasAttribute("data-mini-hidden")
  ||card.style.display==="none"))miniappApplyCat(card.id);
 if(sec)decorSubApply()}
function miniPhoneOver(){
 var d0style=function(){return ensureMiniDecor().style};
 var o={},g=function(id){var e=document.getElementById(id);return e?e.value:null};
 var v;
 if((v=g("md-name"))!=null)o.name=v.trim();
 if((v=g("mo-name"))!=null&&v.trim())o.name=v.trim();
 if((v=g("md-theme"))!=null)o.theme=v;
 if(window._miniLiveComps)o.components=window._miniLiveComps.slice();
 o.colors={};DECOR_COLORS.forEach(function(c){
  var e=document.getElementById("md-color-"+c[0]);
  if(e&&decorColorOk(e.value))o.colors[c[0]]=e.value});
 if(window._miniLiveBanner!=null)o.bannerTitle=window._miniLiveBanner;
 if(window._miniLiveBannerSub!=null)o.bannerSub=window._miniLiveBannerSub;
 if((v=g("md-notice"))!=null)o.notice=v.trim();
 var e;
 if((e=document.getElementById("md-member")))o.showMember=e.checked;
 if((e=document.getElementById("md-promo")))o.showPromo=e.checked;
 o.carousel=[0,1,2].map(function(i){
  var t=g("md-car-t-"+i),sb=g("md-car-s-"+i);
  return (t==null&&sb==null)?null:{title:(t||"").trim(),sub:(sb||"").trim()}});
 if(o.carousel.every(function(c){return !c}))delete o.carousel;
 if((v=g("lot-title"))!=null)o.lotTitle=v.trim();
 if((e=document.getElementById("lot-on")))o.lotOn=e.checked;
 if(document.getElementById("ms-compStyle"))o.style=decorStyleFromDom(d0style());
 $$("[data-mini-feat]").forEach(function(x){
  var k=x.getAttribute("data-mini-feat");
  if(k==="lottery")o.lotOn=x.checked;
  if(k==="showMember")o.showMember=x.checked;
  if(k==="showPromo")o.showPromo=x.checked;
  if(k==="join")o.joinOn=x.checked;
  if(k==="order")o.orderOn=x.checked});
 return o}
function miniPhoneRefresh(){
 var box=document.getElementById("miniPhonePreview");
 if(box)box.innerHTML=miniGuestPreviewHtml(miniPhoneOver())}
