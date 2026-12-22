/* split-deep2: modules/settings/17-store-miniapp-system.js 第776-1569行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function ensureMiniDecor(){
 if(!S.miniDecor)S.miniDecor={};
 var d=S.miniDecor;
 if(!d.theme)d.theme="kfc";
 if(d.templateId==null)d.templateId="";
 if(!d.homeStyle)d.homeStyle="hero";
 if(!d.orderStyle)d.orderStyle="bigimg";
 if(!d.layout)d.layout="grid";
 if(d.showMember==null)d.showMember=true;
 if(d.showPromo==null)d.showPromo=true;
 if(d.hideEmptyCats==null)d.hideEmptyCats=true;
 if(!Array.isArray(d.components))
  d.components=["banner","quick","coupon","member","cats","dishes","pickup","notice"];
 if(d.components.some(function(c){return !c||typeof c==="string"
   ||!c.id||!DECOR_COMPS[c.type]||c.name==null||c.w==null||c.h==null
   ||c.r==null||!c.shape||c.text==null||c.link==null||c.opacity==null||c.style==null||c.icon==null||c.fontScale==null}))
  d.components=decorCompNorm(d.components);
 if(!Array.isArray(d.hiddenCats))d.hiddenCats=[];
 if(!Array.isArray(d.carousel)||!d.carousel.length)
  d.carousel=[{title:"今日招牌套餐",sub:"大图轮播 · 领券立减 · 扫码点餐"},
   {title:"领券中心",sub:"新客立减 · 满减券先领后用"},
   {title:"会员日专享",sub:"积分兑换 · 会员专属价"}];
 if(!d.tags)d.tags="招牌,热卖,新品";
 if(d.notice==null)d.notice="";
 if(d.bannerTitle==null)d.bannerTitle="";
 if(d.bannerSub==null)d.bannerSub="";
 if(!d.colors||typeof d.colors!=="object")d.colors={};
 if(d.bgImg==null)d.bgImg="";
 if(!Array.isArray(d.pages)||d.pages.some(function(pg){
   return !pg||!pg.id||pg.name==null||pg.parent==null||pg.bg==null
    ||pg.bgImg==null||!Array.isArray(pg.components)
    ||pg.components.some(function(c){return !c||typeof c==="string"
      ||!c.id||!DECOR_COMPS[c.type]||c.text==null||c.link==null||c.opacity==null||c.icon==null})}))
  d.pages=decorPagesNorm(d.pages);
 if(!Array.isArray(d.myTemplates))d.myTemplates=[];
 d.style=decorStyleNorm(d.style);
 return d}
function decorPagesNorm(list){
 if(!Array.isArray(list))return[];
 var seen={},out=[];
 list.slice(0,200).forEach(function(pg){
  if(!pg||typeof pg!=="object")return;
  var id=String(pg.id||decorCompId()).replace(/[^\w-]/g,"").slice(0,40);
  if(!id||seen[id])id=decorCompId();seen[id]=1;
  out.push({id:id,name:String(pg.name||"自定义页").slice(0,30),
   parent:String(pg.parent||"").replace(/[^\w-]/g,"").slice(0,40),
   bg:decorColorOk(pg.bg)?pg.bg.toLowerCase():"",
   bgImg:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(pg.bgImg||"")
     &&String(pg.bgImg).length<=140000)?String(pg.bgImg):"",
   components:decorCompNorm(pg.components)})});
 var ids={};out.forEach(function(pg){ids[pg.id]=1});
 out.forEach(function(pg){if(pg.parent&&!ids[pg.parent])pg.parent=""});
 /* 防环：沿 parent 走超过页数就断开 */
 out.forEach(function(pg){var cur=pg,steps=0;
  while(cur&&cur.parent&&steps<=out.length){steps++;
   cur=out.filter(function(x){return x.id===cur.parent})[0]}
  if(steps>out.length)pg.parent=""});
 return out}
function decorPageById(d,id){
 return (d.pages||[]).filter(function(pg){return pg.id===id})[0]||null}
function decorCurPage(d){
 return window._decorPageId?decorPageById(d,window._decorPageId):null}
function decorCurComps(d){
 var pg=decorCurPage(d);return pg?pg.components:d.components}
function decorFindComp(d,id){
 var all=[d.components].concat((d.pages||[]).map(function(pg){return pg.components}));
 for(var i=0;i<all.length;i++){
  var c=all[i].filter(function(x){return x.id===id})[0];if(c)return c}
 return null}
function decorPageDepth(d,pg){
 var n=0,cur=pg;
 while(cur&&cur.parent&&n<50){n++;cur=decorPageById(d,cur.parent)}
 return n}
function decorGenericHtml(c){
 var pic=decorCompImgOk(c);
 if(c.type==="text")return '<div style="padding:16px 18px;background:var(--gp-card,#fff);color:var(--gp-text,#191b20)">'
  +(pic?'<img data-comp-img="1" src="'+esc(pic)+'" alt="'+esc(c.name)
     +'" style="display:block;width:calc(100% + 36px);height:140px;object-fit:cover;margin:-16px -18px 12px">':"")
  +'<b style="display:block;font-size:18px">'+esc(c.name)+'</b>'
  +(c.text?'<span style="display:block;margin-top:6px;line-height:1.7;color:var(--gp-muted,#9a917e)">'+esc(c.text)+'</span>':"")+'</div>';
 if(c.type==="image")return c.img
  ?'<img data-comp-img="1" src="'+esc(c.img)+'" alt="'+esc(c.name)+'" style="display:block;width:100%;object-fit:cover">'
  :'<div style="padding:34px 16px;text-align:center;background:var(--gp-card,#fff);color:var(--gp-muted,#9a917e)"><b>'+esc(c.name)+'</b><span style="display:block;margin-top:6px">上传图片后显示</span></div>';
 if(c.type==="button"||c.type==="page")
  return '<button data-phone-link="'+esc(c.link||(c.type==="page"?"":"order"))+'" style="width:100%;border:0;padding:18px;background:var(--gp-button,#e4002b);color:var(--gp-btn-text,#fff);font-size:18px;font-weight:900;cursor:pointer">'
   +(pic?'<img data-comp-img="1" src="'+esc(pic)+'" alt="'+esc(c.name)
      +'" style="display:block;width:calc(100% + 36px);height:120px;object-fit:cover;margin:-18px -18px 12px">':"")
   +(c.icon?esc(c.icon)+" ":"")+esc(c.name)+(c.sub?'<small style="display:block;font-size:13px;font-weight:700;opacity:.85;margin-top:4px">'+esc(c.sub)+'</small>':"")+'</button>';
 return ""}

function decorStyleFromDom(base){
 var st=decorStyleNorm(base),g=function(id){var e=document.getElementById(id);
  return e?e.value:null},v;
 if((v=g("ms-compStyle"))!=null)st.compStyle=v;
 if((v=g("ms-opacity"))!=null)st.opacity=+v;
 if((v=g("ms-iconStyle"))!=null)st.iconStyle=v;
 if((v=g("ms-iconSize"))!=null)st.iconSize=+v;
 if((v=g("ms-font"))!=null)st.font=v;
 if((v=g("ms-fontScale"))!=null)st.fontScale=+v;
 if((v=g("ms-fontWeight"))!=null)st.fontWeight=v;
 if((v=g("ms-navStyle"))!=null)st.navStyle=v;
 if((v=g("ms-navOpacity"))!=null)st.navOpacity=+v;
 if((v=g("ms-navIconSize"))!=null)st.navIconSize=+v;
 if((v=g("ms-navFontSize"))!=null)st.navFontSize=+v;
 st.navItems=st.navItems.map(function(it){
  var lb=g("ms-nav-label-"+it.key),ic=g("ms-nav-icon-"+it.key),
   sh=document.getElementById("ms-nav-show-"+it.key);
  return{key:it.key,label:lb==null?it.label:lb,
   icon:ic==null?it.icon:ic,show:sh?sh.checked:it.show}});
 if((v=g("ms-effect"))!=null)st.effect=v;
 if((v=g("ms-effectCount"))!=null)st.effectCount=+v;
 if((v=g("ms-pageTurn"))!=null)st.pageTurn=v;
 if((v=g("ms-turnMs"))!=null)st.turnMs=+v;
 var pop=Object.assign({},st.popup),on=document.getElementById("mp-on");
 if(on)pop.on=on.checked;
 if((v=g("mp-title"))!=null)pop.title=v;
 if((v=g("mp-sub"))!=null)pop.sub=v;
 if((v=g("mp-w"))!=null)pop.w=+v;
 if((v=g("mp-h"))!=null)pop.h=+v;
 if((v=g("mp-r"))!=null)pop.r=+v;
 if((v=g("mp-freq"))!=null)pop.freq=v;
 if((v=g("mp-delay"))!=null)pop.delay=+v;
 if((v=g("mp-link"))!=null)pop.link=v;
 st.popup=pop;
 var fb2=Object.assign({},st.floatBtn),fon=document.getElementById("mp-float-on");
 if(fon)fb2.on=fon.checked;
 if((v=g("mp-float-text"))!=null)fb2.text=v;
 if((v=g("mp-float-badge"))!=null)fb2.badge=v;
 if((v=g("mp-float-tag"))!=null)fb2.tag=v;
 if((v=g("mp-float-icon"))!=null)fb2.icon=v;
 if((v=g("mp-float-side"))!=null)fb2.side=v;
 if((v=g("mp-float-bottom"))!=null)fb2.bottom=+v;
 if((v=g("mp-float-size"))!=null)fb2.size=+v;
 if((v=g("mp-float-anim"))!=null)fb2.anim=v;
 if((v=g("mp-float-link"))!=null)fb2.link=v;
 st.floatBtn=fb2;
 return decorStyleNorm(st)}
function decorStyleHtml(d){
 var st=decorStyle(d);
 var sel=function(id,label,opts,val){
  return '<label>'+label+'<select id="'+id+'" aria-label="'+label+'">'
   +opts.map(function(o){return '<option value="'+o[0]+'" '
     +(val===o[0]?"selected":"")+'>'+o[1]+'</option>'}).join("")
   +'</select></label>'};
 var rng=function(id,label,val,lo,hi,unit){
  return '<label>'+label+'<span class="dp-row">'
   +'<input type="range" id="'+id+'" min="'+lo+'" max="'+hi+'" value="'+val+'">'
   +'<input type="number" id="'+id+'-n" min="'+lo+'" max="'+hi+'" value="'+val+'">'
   +'<span>'+unit+'</span></span></label>'};
 var h=decorSec("color",'<b style="display:block;margin:16px 0 4px">组件风格 · 透明度 · 图标 · 字体</b>'
  +'<div class="decor-style-grid">'
  +sel("ms-compStyle","组件风格",[["card","卡片"],["flat","扁平"],["glass","玻璃"],["outline","描边"],["shadow","阴影"],["gradient","渐变"]],st.compStyle)
  +rng("ms-opacity","组件透明度",st.opacity,20,100,"%")
  +sel("ms-iconStyle","图标风格",[["solid","实心"],["round","圆形"],["square","方形"],["outline","描边"],["soft","浅色"]],st.iconStyle)
  +rng("ms-iconSize","图标大小",st.iconSize,32,72,"px")
  +sel("ms-font","字体",[["system","系统默认"],["serif","衬线"],["rounded","圆体"],["song","宋体"],["hei","黑体"]],st.font)
  +rng("ms-fontScale","字体大小",st.fontScale,85,125,"%")
  +sel("ms-fontWeight","字体粗细",[["normal","正常"],["bold","加粗"],["bolder","特粗"]],st.fontWeight)
  +'</div>')
  +decorSec("nav",'<b style="display:block;margin:16px 0 4px">底部导航</b>'
  +'<div class="decor-style-grid">'
  +sel("ms-navStyle","导航样式",[["bar","普通栏"],["floating","悬浮胶囊"],["pill","选中胶囊"],["dark","深色"],["glass","玻璃"],["line","顶部线"]],st.navStyle)
  +rng("ms-navOpacity","导航透明度",st.navOpacity,30,100,"%")
  +rng("ms-navIconSize","导航图标大小",st.navIconSize,14,30,"px")
  +rng("ms-navFontSize","导航字体大小",st.navFontSize,10,18,"px")
  +'</div>'
  +st.navItems.map(function(it){
    return '<div class="row" style="flex-wrap:wrap;align-items:center">'
     +'<label class="switch"><input type="checkbox" id="ms-nav-show-'+it.key+'" '
     +(it.show?"checked":"")+'> 显示</label>'
     +'<label>名称 <input id="ms-nav-label-'+it.key+'" value="'+esc(it.label)
     +'" maxlength="6" style="width:90px"></label>'
     +'<label>图标 <input id="ms-nav-icon-'+it.key+'" value="'+esc(it.icon)
     +'" maxlength="2" style="width:60px"></label></div>'}).join(""))
  +decorSec("fx",'<b style="display:block;margin:16px 0 4px">特效 · 翻页</b>'
  +'<div class="decor-style-grid">'
  +sel("ms-effect","页面特效",[["none","无特效"],["snow","飘雪"],["petals","花瓣"],["sparkle","星光"],["bubbles","气泡"],["confetti","彩带"]],st.effect)
  +rng("ms-effectCount","特效数量",st.effectCount,8,60,"个")
  +sel("ms-pageTurn","翻页方式",[["slide","滑动"],["fade","淡入"],["flip","翻书"],["zoom","缩放"],["none","无动画"]],st.pageTurn)
  +rng("ms-turnMs","翻页速度",st.turnMs,120,900,"ms")
  +'</div>'
  +'<b style="display:block;margin:16px 0 4px">弹窗广告</b>'
  +'<div class="row"><label class="switch"><input type="checkbox" id="mp-on" '
  +(st.popup.on?"checked":"")+'> 开启弹窗广告</label>'
  +'<label class="btn">上传弹窗图片<input type="file" id="md-popup-img" accept="image/*" style="display:none"></label>'
  +(st.popup.img?'<img src="'+esc(st.popup.img)+'" alt="弹窗图片" style="width:72px;height:48px;object-fit:cover;border-radius:10px">'
    +'<button class="btn" data-act="decor-popup-img-clear">去掉弹窗图片</button>':"")
  +'</div><div class="decor-style-grid">'
  +'<label>弹窗标题<input id="mp-title" value="'+esc(st.popup.title)+'" maxlength="40"></label>'
  +'<label>弹窗副标题<input id="mp-sub" value="'+esc(st.popup.sub)+'" maxlength="120"></label>'
  +rng("mp-w","弹窗宽度",st.popup.w,50,100,"%")
  +rng("mp-h","弹窗高度（0自动）",st.popup.h,0,640,"px")
  +rng("mp-r","弹窗圆角",st.popup.r,0,60,"px")
  +sel("mp-freq","弹出频率",[["once","只弹一次"],["daily","每天一次"],["always","每次打开"]],st.popup.freq)
  +rng("mp-delay","延迟弹出",st.popup.delay,0,10,"秒")
  +sel("mp-link","点击去向",[["member","登录注册/办会员"],["order","点餐"],["lottery","抽奖"],["mine","我的"],["pickup","自提"],["takeaway","外卖"],["reserve","预订"],["queue","排队"]],st.popup.link)
  +'</div>')
  +decorSec("float",'<b style="display:block;margin:16px 0 4px">悬浮动按钮</b>'
  +'<div class="row"><label class="switch"><input type="checkbox" id="mp-float-on" '
  +(st.floatBtn.on?"checked":"")+'> 开启悬浮动按钮</label>'
  +'<label class="btn">上传按钮图片<input type="file" id="md-float-img" accept="image/*" style="display:none"></label>'
  +(st.floatBtn.img?'<img src="'+esc(st.floatBtn.img)+'" alt="悬浮按钮图片" style="width:52px;height:52px;object-fit:cover;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #111">'
    +'<button class="btn" data-act="decor-float-img-clear">去掉按钮图片</button>':"")
  +'</div><div class="decor-style-grid">'
  +'<label>按钮文字<input id="mp-float-text" value="'+esc(st.floatBtn.text)+'" maxlength="8"></label>'
  +'<label>角标文字<input id="mp-float-badge" value="'+esc(st.floatBtn.badge)+'" maxlength="10"></label>'
  +'<label>旁边标签<input id="mp-float-tag" value="'+esc(st.floatBtn.tag)+'" maxlength="16"></label>'
  +'<label>图标<button type="button" class="btn" data-act="mini-icon-open" style="width:100%;height:46px;font-size:22px;color:#7a5a24">'
  +(st.floatBtn.img?'<img src="'+esc(st.floatBtn.img)+'" alt="当前图标" style="width:34px;height:34px;object-fit:cover;border-radius:50%;vertical-align:middle">':esc(st.floatBtn.icon))
  +' 点选图标</button></label>'
  +sel("mp-float-side","位置",[["right","右边"],["left","左边"]],st.floatBtn.side)
  +rng("mp-float-bottom","距底部",st.floatBtn.bottom,148,420,"px")
  +rng("mp-float-size","按钮大小",st.floatBtn.size,56,116,"px")
  +sel("mp-float-anim","动画",[["bob","上下跳动"],["breath","放大呼吸"],["none","不动"]],st.floatBtn.anim)
  +sel("mp-float-link","点击去向",[["lottery","抽奖领券"],["member","登录注册/办会员"],["order","点餐"],["dinein","堂食"],["takeaway","外卖"],["pickup","自提"],["reserve","预订"],["queue","排队"],["mine","我的"],["home","首页"]]
    .concat((d.pages||[]).map(function(pg){return["page:"+pg.id,"自定义页："+pg.name]})),st.floatBtn.link)
  +'</div>');
 return h}
function readMiniDecor(){
 var d=ensureMiniDecor(),mo=ensureMiniOrder();
 if(!document.getElementById("md-name"))return d;
 mo.name=($("#md-name").value||"").trim();
 d.bannerTitle=($("#md-banner-title").value||"").trim();
 d.bannerSub=($("#md-banner-sub").value||"").trim();
 d.notice=($("#md-notice").value||"").trim();
 d.tags=($("#md-tags").value||"").trim();
 d.layout=$("#md-layout").value;
 d.showMember=$("#md-member").checked;
 d.showPromo=$("#md-promo").checked;
 d.hideEmptyCats=$("#md-hide-empty").checked;
 d.theme=$("#md-theme").value;
 if(!d.colors)d.colors={};
 DECOR_COLORS.forEach(function(c){var e=document.getElementById("md-color-"+c[0]);
  if(e&&decorColorOk(e.value))d.colors[c[0]]=e.value.toLowerCase()});
 d.carousel=[0,1,2].map(function(i){
  return {title:(document.getElementById("md-car-t-"+i).value||"").trim(),
   sub:(document.getElementById("md-car-s-"+i).value||"").trim()}});
 d.hiddenCats=$$("[data-md-cat]").filter(function(c){return c.checked})
  .map(function(c){return c.getAttribute("data-md-cat")});
 if(document.getElementById("ms-compStyle"))d.style=decorStyleFromDom(d.style);
 return d}
function miniPreviewHtml(){
 var d=ensureMiniDecor(),mo=ensureMiniOrder();
 var th=DECOR_THEMES[d.theme]||DECOR_THEMES.blackgold;
 var colors=decorColors(d);
 var name=mo.name||(S.store.name+"点餐");
 var slide=d.carousel[window._decorSlide||0]||d.carousel[0]||{title:"",sub:""};
 var tags=String(d.tags||"").split(/[,，]/).map(function(t){return t.trim()})
  .filter(Boolean);
 var cats=S.cats.filter(function(c){
  if(d.hiddenCats.indexOf(c)>=0)return false;
  if(d.hideEmptyCats&&!S.dishes.some(function(x){return x.cat===c&&!x.soldout}))
   return false;
  return true});
 var dishes=S.dishes.filter(function(x){
  return !x.soldout&&cats.indexOf(x.cat)>=0}).slice(0,6);
 var promo=(S.promos||[]).filter(function(x){return x.on})[0];
 var coupons=(S.coupons||[]).slice(0,3);
 var lastBill=(S.bills||[]).filter(function(b){return b.queueNum}).slice(-1)[0];
 var parts={
  banner:'<div class="pp-hero" style="background:linear-gradient(145deg,'+colors.primary+','+colors.accent+')">'
   +'<span class="pp-hero-ic">🍽️</span><b>'
   +esc(slide.title||d.bannerTitle||name)+'</b><span>'
   +esc(slide.sub||d.bannerSub||"扫码点餐 · 免排队")+'</span>'
   +'<span class="pp-cta">立即点餐 →</span></div>'
   +'<div class="pp-dots">'+d.carousel.map(function(c,i){
      return '<button data-act="decor-slide" data-i="'+i+'" class="'
       +((window._decorSlide||0)===i?"on":"")+'" aria-label="轮播 '+(i+1)+'"></button>'}).join("")+'</div>',
  quick:'<div class="pp-quick">'
   +[["点","点餐"],["券","领券"],["会","会员"],["取","取餐"]].map(function(q){
      return "<div><i>"+q[0]+"</i>"+q[1]+"</div>"}).join("")+"</div>",
  coupon:'<div class="pp-sec-t">领券中心<span>先领券，再下单</span></div>'
   +'<div class="pp-coupons">'
   +(coupons.length?coupons.map(function(c){
      return '<div class="pp-coupon"><span class="amt"><small></small>'+esc(c.amount)+"</span>"
       +"<span><b>"+esc(c.name)+'</b><span class="csub">满 '+esc(c.threshold)
       +" 元可用</span></span><button>立即领取</button></div>"}).join("")
     :'<div class="pp-notice">暂无可领优惠券，在营销活动里加券后这里自动显示</div>')
   +"</div>",
  notice:d.notice?'<div class="pp-notice">📢 '+esc(d.notice)+'</div>':"",
  member:d.showMember?'<div class="pp-member"><b>会员中心</b><span>扫码办会员立得券 · 会员专属价</span>'
   +'<div class="pp-member-stats"><div><b>积分</b><span>积分兑换</span></div>'
   +'<div><b>储值</b><span>余额抵扣</span></div>'
   +'<div><b>券包</b><span>我的优惠券</span></div></div></div>':"",
  promo:(d.showPromo&&promo)?'<div class="pp-promo">🎉 '+esc(promo.name)
   +(promo.desc?" · "+esc(promo.desc):"")+'</div>':"",
  cats:'<div class="pp-sec-t">点餐<span>选分类下单</span></div>'
   +'<div class="pp-cats">'+cats.map(function(c,i){
    return '<span class="'+(i===0?"on":"")+'"'
     +(i===0?' style="background:'+th[1]+'"':"")+">"+esc(c)+"</span>"}).join("")+'</div>',
  dishes:'<div class="pp-dishes lay-'+d.layout+'">'
   +(dishes.length?dishes.map(function(x,i){
      return '<div class="pp-dish">'+((x.img&&/^(https?:|data:|dscj-img:)/.test(x.img))?'<img class="pd-img" src="'+esc(x.img)+'" alt="">':'<span class="pd-ic">🍽️</span>')+'<span><b>'
       +esc(x.name)+(tags.length?'<span class="pd-tag">'
        +esc(tags[i%tags.length])+"</span>":"")+'</b>'
       +'<span class="pd-price">'+money(x.price)+"</span>"
       +(x.member&&x.member<x.price?' <span class="pd-tag">会员 '+money(x.member)+"</span>":"")
       +'</span><span class="pp-add">＋</span></div>'}).join("")
     :'<div class="pp-notice">暂无在售菜品</div>')+'</div>',
  dinein:decorServiceHtml("dinein"),takeaway:decorServiceHtml("takeaway"),
  reserve:decorServiceHtml("reserve"),queue:decorServiceHtml("queue"),
  pickup:decorServiceHtml("pickup")||'<div class="pp-sec-t">取餐<span>下单后看这里</span></div>'
   +'<div class="pp-pickup"><div class="psub">取餐号</div><div class="code">'
   +(lastBill?esc(lastBill.queueNum):"—")+'</div>'
   +'<div class="psub">'+(lastBill?"叫到号到柜台取餐":"下单付款后，这里显示你的取餐号")+"</div>"
   +'<div class="pp-steps"><b>已下单</b><span>制作中</span><span>请取餐</span></div></div>'};
 return '<div class="phone-preview" style="'+decorColorStyle(colors)+'"><div class="pp-head" style="background:linear-gradient(145deg,'+colors.primary+','+colors.accent+')">'
  +'<div class="pp-store">'
  +(d.logo?'<img class="pp-logo" src="'+esc(d.logo)+'" alt="小程序店标">'
    :'<span class="pp-logo">'+esc(name.charAt(0)||"店")+'</span>')
  +'<span><span class="pp-name">'+esc(name)+'</span>'
  +'<span class="pp-sub" style="display:block">'+esc(S.store.name)
  +' · 扫码点餐</span></span><span class="pp-mode">堂食自提</span></div></div>'
  +'<div class="pp-body">'
  +d.components.map(function(c){return parts[c.type]?'<div style="'+decorCompStyle(c)+';overflow:hidden;margin:0 auto">'+parts[c.type]+'</div>':""}).join("")
  +'</div><div class="pp-foot"><b>首页</b><span>点餐</span><span>取餐</span><span>会员</span><span>我的</span></div></div>'}
function decorApplyExtracted(x,srcLabel){
 var d=ensureMiniDecor();
 if(x.colors&&typeof x.colors==="object"){
  DECOR_COLORS.forEach(function(c){
   if(decorColorOk(x.colors[c[0]]))d.colors[c[0]]=x.colors[c[0]].toLowerCase()})}
 if(["hero","member","duo","coupon","minimal","dark","guochao","fresh","magazine","neon"].indexOf(x.homeStyle)>=0)
  d.homeStyle=x.homeStyle;
 if(["bigimg","list","grid","compact","darkcard","magazine"].indexOf(x.orderStyle)>=0)
  d.orderStyle=x.orderStyle;
 if(["list","grid","card"].indexOf(x.layout)>=0)d.layout=x.layout;
 if(Array.isArray(x.components)&&x.components.length)
  d.components=decorCompNorm(x.components);
 d.templateId="";window._decorPageId=null;window._miniPhonePage="home";
 save();render();decorStay();scheduleMiniAutoPublish();
 toast("已识别"+srcLabel+"版式配色并套用，logo 还是商家自己的，自动发布中")}
function decorCopyFromLink(url){
 toast("识别中…");
 cloudReq("/api/template/extract",{relay:true,method:"POST",body:{url:url}})
 .then(function(x){decorApplyExtracted(x,"链接")})
 .catch(function(e){
  toast("识别失败："+(e.message==="no_cloud"||!cloudToken()
   ?"先在绑定开通里云端登录再识别":"链接打不开或不是网页，换链接试试"))})}
