/* split-deep2: modules/settings/17-store-miniapp-system.js 第776-1569行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsp105316(__fsL105313){return (!__fsL105313.c||typeof __fsL105313.c==="string"
   ||!__fsL105313.c.id||!DECOR_COMPS[__fsL105313.c.type]||__fsL105313.c.name==null||__fsL105313.c.w==null||__fsL105313.c.h==null
   ||__fsL105313.c.r==null||!__fsL105313.c.shape||__fsL105313.c.text==null||__fsL105313.c.link==null||__fsL105313.c.opacity==null||__fsL105313.c.style==null)}
function __fsp105315(__fsL105313){return ((__fsp105316(__fsL105313) || (__fsL105313.c.icon==null)))}
function __fsc105317(__fsL105313){
return {__r:1,v:((__fsp105315(__fsL105313) || (__fsL105313.c.fontScale==null)))};
}
function __fsd105314(Lup,__this,__args,c){var __fsL105313={__up:Lup,__this:__this,__args:__args};__fsL105313.c=c;var __hs=[__fsc105317];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105313);if(__o&&__o.__r)return __o.v}}
function __fsc105318(__fsL105313){
__fsL105313.d.components=decorCompNorm(__fsL105313.d.components);
}
function __fsp105321(__fsL105313){return (!__fsL105313.pg||!__fsL105313.pg.id||__fsL105313.pg.name==null||__fsL105313.pg.parent==null||__fsL105313.pg.bg==null
    ||__fsL105313.pg.bgImg==null||!Array.isArray(__fsL105313.pg.components))}
function __fsp105322(__fsL105313){return (__fsL105313.pg.components.some(function(c){return !c||typeof c==="string"
      ||!c.id||!DECOR_COMPS[c.type]||c.text==null||c.link==null||c.opacity==null||c.icon==null}))}
function __fsc105323(__fsL105313){
return {__r:1,v:((__fsp105321(__fsL105313) || __fsp105322(__fsL105313)))};
}
function __fsd105320(Lup,__this,__args,pg){var __fsL105313={__up:Lup,__this:__this,__args:__args};__fsL105313.pg=pg;var __hs=[__fsc105323];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105313);if(__o&&__o.__r)return __o.v}}
function __fsc105324(__fsL105313){
__fsL105313.d.pages=decorPagesNorm(__fsL105313.d.pages);
}
function __fsc105326(__fsL105313){
if(!S.miniDecor)S.miniDecor={};
__fsL105313.d=(S.miniDecor);
if(!__fsL105313.d.theme)__fsL105313.d.theme="kfc";
if(__fsL105313.d.templateId==null)__fsL105313.d.templateId="";
if(!__fsL105313.d.homeStyle)__fsL105313.d.homeStyle="hero";
if(!__fsL105313.d.orderStyle)__fsL105313.d.orderStyle="bigimg";
if(!__fsL105313.d.layout)__fsL105313.d.layout="grid";
if(__fsL105313.d.showMember==null)__fsL105313.d.showMember=true;
if(__fsL105313.d.showPromo==null)__fsL105313.d.showPromo=true;
if(__fsL105313.d.hideEmptyCats==null)__fsL105313.d.hideEmptyCats=true;
if(!Array.isArray(__fsL105313.d.components))
  __fsL105313.d.components=["banner","quick","coupon","member","cats","dishes","pickup","notice"];
}
function __fsc105327(__fsL105313){
if(__fsL105313.d.components.some(function (c){return __fsd105314(__fsL105313,this,arguments,c)})){var __fso105319=__fsc105318(__fsL105313);if(__fso105319&&(__fso105319.__r||__fso105319.__b||__fso105319.__c))return __fso105319;}
if(!Array.isArray(__fsL105313.d.hiddenCats))__fsL105313.d.hiddenCats=[];
if(!Array.isArray(__fsL105313.d.carousel)||!__fsL105313.d.carousel.length)
  __fsL105313.d.carousel=[{title:"今日招牌套餐",sub:"大图轮播 · 领券立减 · 扫码点餐"},
   {title:"领券中心",sub:"新客立减 · 满减券先领后用"},
   {title:"会员日专享",sub:"积分兑换 · 会员专属价"}];
if(!__fsL105313.d.tags)__fsL105313.d.tags="招牌,热卖,新品";
if(__fsL105313.d.notice==null)__fsL105313.d.notice="";
if(__fsL105313.d.bannerTitle==null)__fsL105313.d.bannerTitle="";
if(__fsL105313.d.bannerSub==null)__fsL105313.d.bannerSub="";
}
function __fsc105328(__fsL105313){
if(!__fsL105313.d.colors||typeof __fsL105313.d.colors!=="object")__fsL105313.d.colors={};
if(__fsL105313.d.bgImg==null)__fsL105313.d.bgImg="";
if(!Array.isArray(__fsL105313.d.pages)||__fsL105313.d.pages.some(function (pg){return __fsd105320(__fsL105313,this,arguments,pg)})){var __fso105325=__fsc105324(__fsL105313);if(__fso105325&&(__fso105325.__r||__fso105325.__b||__fso105325.__c))return __fso105325;}
if(!Array.isArray(__fsL105313.d.myTemplates))__fsL105313.d.myTemplates=[];
__fsL105313.d.style=decorStyleNorm(__fsL105313.d.style);
return {__r:1,v:(__fsL105313.d)};
}
function ensureMiniDecor(){var __fsL105313={__this:this,__args:arguments};var __hs=[__fsc105326,__fsc105327,__fsc105328];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105313);if(__o&&__o.__r)return __o.v}}
function __fsc105330(__fsL105329){
if(!Array.isArray(__fsL105329.list))return {__r:1,v:([])};
__fsL105329.seen=({});__fsL105329.out=([]);
__fsL105329.list.slice(0,200).forEach(function(pg){
  if(!pg||typeof pg!=="object")return;
  var id=String(pg.id||decorCompId()).replace(/[^\w-]/g,"").slice(0,40);
  if(!id||__fsL105329.seen[id])id=decorCompId();__fsL105329.seen[id]=1;
  __fsL105329.out.push({id:id,name:String(pg.name||"自定义页").slice(0,30),
   parent:String(pg.parent||"").replace(/[^\w-]/g,"").slice(0,40),
   bg:decorColorOk(pg.bg)?pg.bg.toLowerCase():"",
   bgImg:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(pg.bgImg||"")
     &&String(pg.bgImg).length<=140000)?String(pg.bgImg):"",
   components:decorCompNorm(pg.components)})});
__fsL105329.ids=({});
__fsL105329.out.forEach(function(pg){__fsL105329.ids[pg.id]=1});
__fsL105329.out.forEach(function(pg){if(pg.parent&&!__fsL105329.ids[pg.parent])pg.parent=""});
}
function __fsc105331(__fsL105329){
__fsL105329.out.forEach(function(pg){var cur=pg,steps=0;
  while(cur&&cur.parent&&steps<=__fsL105329.out.length){steps++;
   cur=__fsL105329.out.filter(function(x){return x.id===cur.parent})[0]}
  if(steps>__fsL105329.out.length)pg.parent=""});
return {__r:1,v:(__fsL105329.out)};
}
function decorPagesNorm(list){var __fsL105329={__this:this,__args:arguments};__fsL105329.list=list;var __hs=[__fsc105330,__fsc105331];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105329);if(__o&&__o.__r)return __o.v}}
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

function __fsc105333(__fsL105332){
__fsL105332.st=(decorStyleNorm(__fsL105332.base));__fsL105332.g=(function(id){var e=document.getElementById(id);
  return e?e.value:null});__fsL105332.v=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-compStyle"))!=null)__fsL105332.st.compStyle=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-opacity"))!=null)__fsL105332.st.opacity=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-iconStyle"))!=null)__fsL105332.st.iconStyle=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-iconSize"))!=null)__fsL105332.st.iconSize=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-font"))!=null)__fsL105332.st.font=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-fontScale"))!=null)__fsL105332.st.fontScale=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-fontWeight"))!=null)__fsL105332.st.fontWeight=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-navStyle"))!=null)__fsL105332.st.navStyle=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-navOpacity"))!=null)__fsL105332.st.navOpacity=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-navIconSize"))!=null)__fsL105332.st.navIconSize=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-navFontSize"))!=null)__fsL105332.st.navFontSize=+__fsL105332.v;
__fsL105332.st.navItems=__fsL105332.st.navItems.map(function(it){
  var lb=__fsL105332.g("ms-nav-label-"+it.key),ic=__fsL105332.g("ms-nav-icon-"+it.key),
   sh=document.getElementById("ms-nav-show-"+it.key);
  return{key:it.key,label:lb==null?it.label:lb,
   icon:ic==null?it.icon:ic,show:sh?sh.checked:it.show}});
if((__fsL105332.v=__fsL105332.g("ms-effect"))!=null)__fsL105332.st.effect=__fsL105332.v;
}
function __fsc105334(__fsL105332){
if((__fsL105332.v=__fsL105332.g("ms-effectCount"))!=null)__fsL105332.st.effectCount=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-pageTurn"))!=null)__fsL105332.st.pageTurn=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("ms-turnMs"))!=null)__fsL105332.st.turnMs=+__fsL105332.v;
__fsL105332.pop=(Object.assign({},__fsL105332.st.popup));__fsL105332.on=(document.getElementById("mp-on"));
if(__fsL105332.on)__fsL105332.pop.on=__fsL105332.on.checked;
if((__fsL105332.v=__fsL105332.g("mp-title"))!=null)__fsL105332.pop.title=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-sub"))!=null)__fsL105332.pop.sub=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-w"))!=null)__fsL105332.pop.w=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-h"))!=null)__fsL105332.pop.h=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-r"))!=null)__fsL105332.pop.r=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-freq"))!=null)__fsL105332.pop.freq=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-delay"))!=null)__fsL105332.pop.delay=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-link"))!=null)__fsL105332.pop.link=__fsL105332.v;
__fsL105332.st.popup=__fsL105332.pop;
__fsL105332.fb2=(Object.assign({},__fsL105332.st.floatBtn));__fsL105332.fon=(document.getElementById("mp-float-on"));
}
function __fsc105335(__fsL105332){
if(__fsL105332.fon)__fsL105332.fb2.on=__fsL105332.fon.checked;
if((__fsL105332.v=__fsL105332.g("mp-float-text"))!=null)__fsL105332.fb2.text=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-float-badge"))!=null)__fsL105332.fb2.badge=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-float-tag"))!=null)__fsL105332.fb2.tag=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-float-icon"))!=null)__fsL105332.fb2.icon=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-float-side"))!=null)__fsL105332.fb2.side=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-float-bottom"))!=null)__fsL105332.fb2.bottom=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-float-size"))!=null)__fsL105332.fb2.size=+__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-float-anim"))!=null)__fsL105332.fb2.anim=__fsL105332.v;
if((__fsL105332.v=__fsL105332.g("mp-float-link"))!=null)__fsL105332.fb2.link=__fsL105332.v;
__fsL105332.st.floatBtn=__fsL105332.fb2;
return {__r:1,v:(decorStyleNorm(__fsL105332.st))};
}
function decorStyleFromDom(base){var __fsL105332={__this:this,__args:arguments};__fsL105332.base=base;var __hs=[__fsc105333,__fsc105334,__fsc105335];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105332);if(__o&&__o.__r)return __o.v}}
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
function __fsc105337(__fsL105336){
__fsL105336.d=(ensureMiniDecor());__fsL105336.mo=(ensureMiniOrder());
__fsL105336.th=(DECOR_THEMES[__fsL105336.d.theme]||DECOR_THEMES.blackgold);
__fsL105336.colors=(decorColors(__fsL105336.d));
__fsL105336.name=(__fsL105336.mo.name||(S.store.name+"点餐"));
__fsL105336.slide=(__fsL105336.d.carousel[window._decorSlide||0]||__fsL105336.d.carousel[0]||{title:"",sub:""});
__fsL105336.tags=(String(__fsL105336.d.tags||"").split(/[,，]/).map(function(t){return t.trim()})
  .filter(Boolean));
__fsL105336.cats=(S.cats.filter(function(c){
  if(__fsL105336.d.hiddenCats.indexOf(c)>=0)return false;
  if(__fsL105336.d.hideEmptyCats&&!S.dishes.some(function(x){return x.cat===c&&!x.soldout}))
   return false;
  return true}));
__fsL105336.dishes=(S.dishes.filter(function(x){
  return !x.soldout&&__fsL105336.cats.indexOf(x.cat)>=0}).slice(0,6));
__fsL105336.promo=((S.promos||[]).filter(function(x){return x.on})[0]);
}
function __fsc105338(__fsL105336){
__fsL105336.coupons=((S.coupons||[]).slice(0,3));
__fsL105336.lastBill=((S.bills||[]).filter(function(b){return b.queueNum}).slice(-1)[0]);
__fsL105336.parts=({
  banner:'<div class="pp-hero" style="background:linear-gradient(145deg,'+__fsL105336.colors.primary+','+__fsL105336.colors.accent+')">'
   +'<span class="pp-hero-ic">🍽️</span><b>'
   +esc(__fsL105336.slide.title||__fsL105336.d.bannerTitle||__fsL105336.name)+'</b><span>'
   +esc(__fsL105336.slide.sub||__fsL105336.d.bannerSub||"扫码点餐 · 免排队")+'</span>'
   +'<span class="pp-cta">立即点餐 →</span></div>'
   +'<div class="pp-dots">'+__fsL105336.d.carousel.map(function(c,i){
      return '<button data-act="decor-slide" data-i="'+i+'" class="'
       +((window._decorSlide||0)===i?"on":"")+'" aria-label="轮播 '+(i+1)+'"></button>'}).join("")+'</div>',
  quick:'<div class="pp-quick">'
   +[["点","点餐"],["券","领券"],["会","会员"],["取","取餐"]].map(function(q){
      return "<div><i>"+q[0]+"</i>"+q[1]+"</div>"}).join("")+"</div>",
  coupon:'<div class="pp-sec-t">领券中心<span>先领券，再下单</span></div>'
   +'<div class="pp-coupons">'
   +(__fsL105336.coupons.length?__fsL105336.coupons.map(function(c){
      return '<div class="pp-coupon"><span class="amt"><small></small>'+esc(c.amount)+"</span>"
       +"<span><b>"+esc(c.name)+'</b><span class="csub">满 '+esc(c.threshold)
       +" 元可用</span></span><button>立即领取</button></div>"}).join("")
     :'<div class="pp-notice">暂无可领优惠券，在营销活动里加券后这里自动显示</div>')
   +"</div>",
  notice:__fsL105336.d.notice?'<div class="pp-notice">📢 '+esc(__fsL105336.d.notice)+'</div>':"",
  member:__fsL105336.d.showMember?'<div class="pp-member"><b>会员中心</b><span>扫码办会员立得券 · 会员专属价</span>'
   +'<div class="pp-member-stats"><div><b>积分</b><span>积分兑换</span></div>'
   +'<div><b>储值</b><span>余额抵扣</span></div>'
   +'<div><b>券包</b><span>我的优惠券</span></div></div></div>':"",
  promo:(__fsL105336.d.showPromo&&__fsL105336.promo)?'<div class="pp-promo">🎉 '+esc(__fsL105336.promo.name)
   +(__fsL105336.promo.desc?" · "+esc(__fsL105336.promo.desc):"")+'</div>':"",
  cats:'<div class="pp-sec-t">点餐<span>选分类下单</span></div>'
   +'<div class="pp-cats">'+__fsL105336.cats.map(function(c,i){
    return '<span class="'+(i===0?"on":"")+'"'
     +(i===0?' style="background:'+__fsL105336.th[1]+'"':"")+">"+esc(c)+"</span>"}).join("")+'</div>',
  dishes:'<div class="pp-dishes lay-'+__fsL105336.d.layout+'">'
   +(__fsL105336.dishes.length?__fsL105336.dishes.map(function(x,i){
      return '<div class="pp-dish">'+((x.img&&/^(https?:|data:|dscj-img:)/.test(x.img))?'<img class="pd-img" src="'+esc(x.img)+'" alt="">':'<span class="pd-ic">🍽️</span>')+'<span><b>'
       +esc(x.name)+(__fsL105336.tags.length?'<span class="pd-tag">'
        +esc(__fsL105336.tags[i%__fsL105336.tags.length])+"</span>":"")+'</b>'
       +'<span class="pd-price">'+money(x.price)+"</span>"
       +(x.member&&x.member<x.price?' <span class="pd-tag">会员 '+money(x.member)+"</span>":"")
       +'</span><span class="pp-add">＋</span></div>'}).join("")
     :'<div class="pp-notice">暂无在售菜品</div>')+'</div>',
  dinein:decorServiceHtml("dinein"),takeaway:decorServiceHtml("takeaway"),
  reserve:decorServiceHtml("reserve"),queue:decorServiceHtml("queue"),
  pickup:decorServiceHtml("pickup")||'<div class="pp-sec-t">取餐<span>下单后看这里</span></div>'
   +'<div class="pp-pickup"><div class="psub">取餐号</div><div class="code">'
   +(__fsL105336.lastBill?esc(__fsL105336.lastBill.queueNum):"—")+'</div>'
   +'<div class="psub">'+(__fsL105336.lastBill?"叫到号到柜台取餐":"下单付款后，这里显示你的取餐号")+"</div>"
   +'<div class="pp-steps"><b>已下单</b><span>制作中</span><span>请取餐</span></div></div>'});
return {__r:1,v:('<div class="phone-preview" style="'+decorColorStyle(__fsL105336.colors)+'"><div class="pp-head" style="background:linear-gradient(145deg,'+__fsL105336.colors.primary+','+__fsL105336.colors.accent+')">'
  +'<div class="pp-store">'
  +(__fsL105336.d.logo?'<img class="pp-logo" src="'+esc(__fsL105336.d.logo)+'" alt="小程序店标">'
    :'<span class="pp-logo">'+esc(__fsL105336.name.charAt(0)||"店")+'</span>')
  +'<span><span class="pp-name">'+esc(__fsL105336.name)+'</span>'
  +'<span class="pp-sub" style="display:block">'+esc(S.store.name)
  +' · 扫码点餐</span></span><span class="pp-mode">堂食自提</span></div></div>'
  +'<div class="pp-body">'
  +__fsL105336.d.components.map(function(c){return __fsL105336.parts[c.type]?'<div style="'+decorCompStyle(c)+';overflow:hidden;margin:0 auto">'+__fsL105336.parts[c.type]+'</div>':""}).join("")
  +'</div><div class="pp-foot"><b>首页</b><span>点餐</span><span>取餐</span><span>会员</span><span>我的</span></div></div>')};
}
function miniPreviewHtml(){var __fsL105336={__this:this,__args:arguments};var __hs=[__fsc105337,__fsc105338];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105336);if(__o&&__o.__r)return __o.v}}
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
function __fsp105345(__fsL105339){return ('<div class="card" id="miniDecorCard" style="border:2px solid var(--primary);scroll-margin-top:175px">'
  +'<h3 style="font-size:20px">小程序装修设置'
  +(__fsL105339.d.syncedAt?' <span class="badge b-ok">已同步 '+esc(__fsL105339.d.syncedAt)+'</span>':"")
  +'</h3><div>'
  +decorSec("tpl",'<label class="f" style="display:block;margin-bottom:14px"><span>小程序名称</span>'
  +'<input id="md-name" aria-label="小程序名称" value="'+esc(__fsL105339.mo.name||"")
  +'" placeholder="'+esc(S.store.name)+'点餐"></label>'
  +'<b>业态模板库（每业态10套 · 首页+点菜整套一键套用）</b>'
  +'<div class="tpl-fmt-bar">'+Object.keys(DECOR_FMT_TPL).map(function(f){
     var cur=(window._decorTplFmt||S.store.mode||"中餐")===f;
     return '<button class="'+(cur?"on":"")+'" data-act="decor-tpl-fmt" data-v="'+f+'">'
      +f+(f===(S.store.mode||"中餐")?" · 本店":"")+'</button>'}).join("")+'</div>'
  +'<div class="tpl-market">'
  +decorFormatTemplates(window._decorTplFmt||S.store.mode||"中餐").map(function(t){
     var on=__fsL105339.d.templateId===t.id;
     return '<button class="decor-tpl'+(on?" on":"")
      +'" data-act="decor-ftemplate" data-v="'+t.id+'">'
      +'<span class="dt-mock"><i style="background:linear-gradient(150deg,'+t.colors.primary+','+t.colors.accent+')"></i>'
      +'<i style="background:'+t.colors.bg+';border:1px solid rgba(128,128,128,.3)"></i></span>'
      +'<b>'+t.name+'</b>'+(on?' <span class="badge b-free">使用中</span>':"")
      +'<span class="dt-sub">'+t.label+'</span>'
      +'<span class="dt-apply">'+(on?"已套用":"一键套用")+'</span></button>'}).join("")+'</div>'
  +'<div class="cols">'
  +'<label class="f"><span>主题</span><select id="md-theme" aria-label="小程序主题">'
  +Object.keys(DECOR_THEMES).map(function(k){
     return '<option value="'+k+'" '+(__fsL105339.d.theme===k?"selected":"")+">"
      +DECOR_THEMES[k][0]+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>布局</span><select id="md-layout" aria-label="小程序布局">'
  +[["list","列表"],["grid","双列网格"],["card","大卡片"]].map(function(o){
     return '<option value="'+o[0]+'" '+(__fsL105339.d.layout===o[0]?"selected":"")+">"
      +o[1]+"</option>"}).join("")+'</select></label></div>')
  +decorSec("color",'<b style="display:block;margin:14px 0 4px">全域颜色</b>'
  +'<div class="decor-colors">'
  +DECOR_COLORS.map(function(c){var v=decorColors(__fsL105339.d)[c[0]];
     return '<label class="decor-color"><b>'+c[1]+'</b>'
      +'<input type="color" id="md-color-'+c[0]+'" data-md-color="'+c[0]
      +'" aria-label="'+c[1]+'" value="'+v+'">'
      +'<input type="text" id="md-color-hex-'+c[0]+'" data-md-color-hex="'+c[0]
      +'" aria-label="'+c[1]+'色值" value="'+v.toUpperCase()+'" maxlength="7"></label>'}).join("")
  +'</div>'
  +'<div class="row"><button class="btn" data-act="decor-colors-reset">恢复模板颜色</button></div>')
  +decorStyleHtml(__fsL105339.d)+decorSec("text",miniTextHtml())
  +decorSec("banner",'<div class="row"><label class="btn">上传店标'
  +'<input type="file" id="md-logo" accept="image/*" style="display:none"></label>'
  +(__fsL105339.d.logo?'<img src="'+esc(__fsL105339.d.logo)+'" alt="小程序店标" style="width:44px;height:44px;object-fit:cover;border-radius:12px">'
    +'<button class="btn" data-act="decor-logo-clear">去掉 店标</button>':"")
  +'</div>'
  +'<div class="cols" style="margin-top:14px">'
  +'<label class="f"><span>横幅标题</span><input id="md-banner-title" aria-label="横幅标题" value="'
  +esc(__fsL105339.d.bannerTitle||"")+'" placeholder="今日招牌"></label>'
  +'<label class="f"><span>横幅副标题</span><input id="md-banner-sub" aria-label="横幅副标题" value="'
  +esc(__fsL105339.d.bannerSub||"")+'" placeholder="扫码点餐 · 免排队"></label>'
  +'<label class="f"><span>公告</span><input id="md-notice" aria-label="公告" value="'
  +esc(__fsL105339.d.notice||"")+'" placeholder="如 今日营业至 22:00"></label>'
  +pickChecks("md-tags","招牌标签",["招牌","热卖","新品","必点","限量","主厨推荐","老字号"],__fsL105339.d.tags||"",true)+"</div>"
  +'<b style="display:block;margin:8px 0">轮播横幅（3 张）</b>'
  +[0,1,2].map(function(i){
     var c=__fsL105339.d.carousel[i]||{title:"",sub:""};
     return '<div class="cols"><label class="f"><span>轮播 '+(i+1)+' 标题</span>'
      +'<input id="md-car-t-'+i+'" aria-label="轮播 '+(i+1)+' 标题" value="'+esc(c.title)+'"></label>'
      +'<label class="f"><span>轮播 '+(i+1)+' 副标题</span>'
      +'<input id="md-car-s-'+i+'" aria-label="轮播 '+(i+1)+' 副标题" value="'+esc(c.sub)+'"></label></div>'}).join("")
  +'<div class="row">'
  +'<label class="switch"><input type="checkbox" id="md-member" '
  +(__fsL105339.d.showMember?"checked":"")+'> 显示会员卡</label>'
  +'<label class="switch"><input type="checkbox" id="md-promo" '
  +(__fsL105339.d.showPromo?"checked":"")+'> 显示活动</label>'
  +'<label class="switch"><input type="checkbox" id="md-hide-empty" '
  +(__fsL105339.d.hideEmptyCats?"checked":"")+'> 隐藏空分类</label></div>'
  +multiPickHtml("md-cat-pick","隐藏分类",S.cats,__fsL105339.d.hiddenCats,
    '<span style="display:none">'+S.cats.map(function(c){
      return '<input type="checkbox" data-md-cat="'+esc(c)+'" value="'+esc(c)+'" '
       +(__fsL105339.d.hiddenCats.indexOf(c)>=0?"checked":"")+">"}).join("")+"</span>")))}
function __fsp105348(__fsL105339){return ((function(){var cur=decorCurPage(__fsL105339.d);
    var rows='<div class="decor-comp'+(!cur?" sel":"")+'" data-decor-page-home="1" style="cursor:pointer">'
     +'<span class="dc-grip">⌂</span><b class="dc-name">首页</b>'
     +'<span class="dc-type">一级页 · '+__fsL105339.d.components.length+' 个组件</span></div>';
    /* 树形顺序：父页后跟子页，无限层级 */
    var ordered=[],walk=function(parent,depth){
     __fsL105339.d.pages.filter(function(pg){return (pg.parent||"")===parent})
      .forEach(function(pg){ordered.push({pg:pg,depth:depth});
       walk(pg.id,depth+1)})};
    walk("",1);
    rows+=ordered.map(function(x){var pg=x.pg;
     return '<div class="decor-comp'+(cur&&cur.id===pg.id?" sel":"")
      +'" data-decor-page="'+pg.id+'" title="双击改名字" style="cursor:pointer;margin-left:'
      +Math.min(120,x.depth*24)+'px">'
      +'<span class="dc-grip">'+(x.depth===1?"二":x.depth===2?"三":x.depth+"")+'级</span>'
      +'<b class="dc-name">'+esc(pg.name)+'</b>'
      +'<span class="dc-type">'+pg.components.length+' 个组件</span>'
      +'<button class="mini" data-act="decor-page-copy" data-v="'+pg.id+'">复制页</button>'
      +'<button class="mini red" data-act="decor-page-del" data-v="'+pg.id+'">删除</button></div>'}).join("");
    return '<b style="display:block;margin:16px 0 10px">页面（无限添加 · 二级三级任意层 · 双击改名）</b>'
     +rows
     +'<div class="row" style="margin-top:8px;flex-wrap:wrap">'
     +'<button class="btn" data-act="decor-page-add" data-v="root">＋ 新建二级页</button>'
     +'<button class="btn" data-act="decor-page-add" data-v="sub" '+(cur?"":"disabled")+'>＋ 在当前页下新建子页</button>'
     +'<span class="muted">当前编辑：<b>'+esc(cur?cur.name:"首页")+'</b>，右边手机实时预览</span></div>'
     +'<b style="display:block;margin:16px 0 10px">背景</b>'
     +'<div class="row" style="flex-wrap:wrap;align-items:center">'
     +'<label class="btn">上传首页背景图<input type="file" id="md-bg" accept="image/*" style="display:none"></label>'
     +(__fsL105339.d.bgImg?'<img src="'+esc(__fsL105339.d.bgImg)+'" alt="首页背景" style="width:64px;height:40px;object-fit:cover;border-radius:10px">'
       +'<button class="btn" data-act="decor-bg-clear">去掉首页背景</button>':"")
     +(cur?'<label class="btn">上传当前页背景图<input type="file" id="md-page-bg" accept="image/*" style="display:none"></label>'
       +(cur.bgImg?'<img src="'+esc(cur.bgImg)+'" alt="页背景" style="width:64px;height:40px;object-fit:cover;border-radius:10px">'
         +'<button class="btn" data-act="decor-page-bg-clear">去掉页背景</button>':"")
       +'<label>当前页背景色 <input type="color" id="md-page-bgcolor" value="'+(cur.bg||"#f7f4ec")+'"></label>':"")
     +'</div>'
     +'<b style="display:block;margin:16px 0 10px">模板复制</b>'
     +'<div class="row" style="flex-wrap:wrap">'
     +'<button class="btn" data-act="decor-tpl-copy">一键复制当前模板</button>'
     +'<label class="btn">导入装修配置<input type="file" id="decor-import-file" accept=".json,application/json" style="display:none"></label>'
     +'<label class="btn">上传二维码识别<input type="file" id="decor-qr-file" accept="image/*" style="display:none"></label></div>'
     +(__fsL105339.d.myTemplates.length?'<div class="decor-add" style="margin-top:8px">'
       +__fsL105339.d.myTemplates.map(function(t,i){
        return '<span><button class="btn" data-act="decor-mytemplate" data-v="'+i+'">套用「'+esc(t.name)+'」</button>'
         +'<button class="mini red" data-act="decor-mytemplate-del" data-v="'+i+'">删</button></span>'}).join("")+'</div>':"")
     +'<div class="row" style="margin-top:8px;flex-wrap:wrap">'
     +'<input id="decor-link-input" placeholder="粘贴别的品牌小程序链接，识别版式配色（logo 用商家自己的）" style="flex:1;min-width:260px;padding:11px;border-radius:12px">'
     +'<button class="btn pri" data-act="decor-link-copy">识别并复制版式</button></div>'
     +'<div class="row" style="margin-top:8px"><span class="badge b-free" id="miniAutoPub">'
     +esc(window._miniAutoPubMsg||"改完自动发布")+'</span></div>'})()
  +'<b style="display:block;margin:16px 0 10px">组件（拖动排序 · 双击改名 · 右侧手机拖角缩放）</b>'
  +'<div class="decor-add">'+Object.keys(DECOR_COMPS).map(function(k){
     return '<button class="btn" data-act="decor-comp-add" data-v="'+k+'">＋ '+DECOR_COMPS[k]+'</button>'}).join("")+'</div>'
  +(decorCurComps(__fsL105339.d).length?decorCurComps(__fsL105339.d).map(function(c){
     var sel=decorCompSel(__fsL105339.d)&&decorCompSel(__fsL105339.d).id===c.id;
     return '<div class="decor-comp'+(sel?" sel":"")+'" draggable="true" data-decor-comp="'+c.id+'" data-decor-type="'+c.type+'">'
      +'<span class="dc-grip">⠿</span><b class="dc-name" data-decor-name="'+c.id+'" title="双击改名字">'+esc(c.name)+'</b>'
      +'<span class="dc-type">'+DECOR_COMPS[c.type]+' · '+c.w+'%'+(c.h?" · "+c.h+"px":"")+'</span>'
      +'<button class="mini" data-act="decor-comp-move" data-v="'+c.id+'" data-d="-1">↑</button>'
      +'<button class="mini" data-act="decor-comp-move" data-v="'+c.id+'" data-d="1">↓</button>'
      +'<button class="mini" data-act="decor-comp-del" data-v="'+c.id+'">删除</button></div>'}).join("")
    :'<div class="pp-notice">暂无组件，点上面添加</div>'))}
function __fsp105349(__fsL105339){return ((function(){var c=decorCompSel(__fsL105339.d);if(!c)return "";
    return '<div class="decor-params" id="decorParams">'
     +'<label>组件名字<input id="dp-name" value="'+esc(c.name)+'" maxlength="30"></label>'
     +'<label>宽度 %<span class="dp-row"><input type="range" id="dp-w" min="40" max="100" value="'+c.w+'"><input type="number" id="dp-w-n" min="40" max="100" value="'+c.w+'"></span></label>'
     +'<label>高度 px（0自动）<span class="dp-row"><input type="range" id="dp-h" min="0" max="600" step="5" value="'+c.h+'"><input type="number" id="dp-h-n" min="0" max="600" value="'+c.h+'"></span></label>'
     +'<label>圆角 px<span class="dp-row"><input type="range" id="dp-r" min="0" max="80" value="'+c.r+'"><input type="number" id="dp-r-n" min="0" max="80" value="'+c.r+'"></span></label>'
     +'<label>形状<select id="dp-shape">'
     +[["round","圆角"],["square","直角"],["pill","胶囊"],["circle","圆形"]].map(function(o){
        return '<option value="'+o[0]+'" '+(c.shape===o[0]?"selected":"")+'>'+o[1]+'</option>'}).join("")
     +'</select></label>'
     +'<label>透明度 %（0跟随全局）<span class="dp-row"><input type="range" id="dp-opacity" min="0" max="100" value="'+(c.opacity||0)+'"><input type="number" id="dp-opacity-n" min="0" max="100" value="'+(c.opacity||0)+'"></span></label>'
     +'<label>组件风格<select id="dp-style">'
     +[["","跟随全局"],["card","卡片"],["flat","扁平"],["glass","玻璃"],["outline","描边"],["shadow","阴影"],["gradient","渐变"]].map(function(o){
        return '<option value="'+o[0]+'" '+((c.style||"")===o[0]?"selected":"")+'>'+o[1]+'</option>'}).join("")
     +'</select></label>'
     +'<label>图标（1-2字）<input id="dp-icon" value="'+esc(c.icon||"")+'" maxlength="2" placeholder="如 餐"></label>'
     +'<label>字体大小 %（0跟随）<span class="dp-row"><input type="range" id="dp-fontScale" min="0" max="140" value="'+(c.fontScale||0)+'"><input type="number" id="dp-fontScale-n" min="0" max="140" value="'+(c.fontScale||0)+'"></span></label>'
     +'<label>副标题<input id="dp-sub" value="'+esc(c.sub||"")+'" maxlength="120"></label>'
     +'<label>文字内容<textarea id="dp-text" rows="3" maxlength="500">'+esc(c.text||"")+'</textarea></label>'
     +'<label>点击去向<select id="dp-link">'
     +'<option value="">不跳转</option>'
     +[["order","点餐"],["member","办会员"],["lottery","抽奖"],["mine","我的"],
       ["dinein","堂食"],["takeaway","外卖"],["pickup","自提"],
       ["reserve","预订"],["queue","排队"],["login","登录注册"]].map(function(o){
        return '<option value="'+o[0]+'" '+(c.link===o[0]?"selected":"")+'>'+o[1]+'</option>'}).join("")
     +__fsL105339.d.pages.map(function(pg){
        return '<option value="page:'+pg.id+'" '+(c.link==="page:"+pg.id?"selected":"")+'>页面 · '+esc(pg.name)+'</option>'}).join("")
     +'</select></label>'
     +'<label class="btn">'+(c.img?"更换组件图片":"上传组件图片")+'<input type="file" id="md-comp-img" accept="image/*" style="display:none"></label>'
     +(c.img?'<img src="'+esc(c.img)+'" alt="组件图片" style="width:72px;height:48px;object-fit:cover;border-radius:10px">'
       +'<button class="btn" data-act="decor-comp-img-clear">去掉图片</button>':"")
     +'</div>'})())}
function __fsp105347(__fsL105339){return ((__fsp105348(__fsL105339) + __fsp105349(__fsL105339)))}
function __fsp105346(__fsL105339){return ((decorSec)(("page"),__fsp105347(__fsL105339)))}
function __fsp105344(__fsL105339){return ((__fsp105345(__fsL105339) + __fsp105346(__fsL105339)))}
function __fsp105343(__fsL105339){return ((__fsp105344(__fsL105339) + ('<div class="row" style="margin-top:16px">')))}
function __fsp105342(__fsL105339){return ((__fsp105343(__fsL105339) + ('<button class="btn big" data-act="decor-save">保存并预览</button>')))}
function __fsp105341(__fsL105339){return ((__fsp105342(__fsL105339) + ('<button class="btn pri big" data-act="decor-sync">同步到小程序</button>')))}
function __fsp105340(__fsL105339){return ((__fsp105341(__fsL105339) + ('<button class="btn big" data-act="decor-export">导出装修配置</button>')))}
function __fsc105350(__fsL105339){
__fsL105339.d=(ensureMiniDecor());__fsL105339.mo=(ensureMiniOrder());
__fsL105339.h=((__fsp105340(__fsL105339) + ('</div></div></div>')));
return {__r:1,v:(__fsL105339.h)};
}
function miniDecorHtml(){var __fsL105339={__this:this,__args:arguments};var __hs=[__fsc105350];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105339);if(__o&&__o.__r)return __o.v}}

/* ---------- 小程序独立模块：装修/模板/功能开关/绑定开通/桌码/抽奖/办会员 ---------- */
function miniFeatHtml(){
 var mo=ensureMiniOrder(),d=ensureMiniDecor(),L=lotteryCfg();
 if(!S.store.tableQr)S.store.tableQr={};
 var cfg=S.store.tableQr;
 function sw(key,label,on){
  return '<label class="switch" style="display:flex;align-items:center;gap:8px;padding:12px 14px;border:1px solid var(--line);border-radius:14px">'
   +'<input type="checkbox" data-mini-feat="'+key+'" '+(on?"checked":"")+'> <b>'+label+'</b>'
   +'<span class="badge '+(on?"b-free":"b-gray")+'">'+(on?"已开启":"已关闭")+'</span></label>'}
 return '<div class="card" id="miniFeatCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">功能开关</h3>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px">'
  +sw("order","扫码点餐",mo.enabled)
  +sw("autoOpen","扫码自动开台",mo.autoOpen)
  +sw("payFirst","先付款后下单",mo.payFirst)
  +sw("allowAdd","扫码加菜",mo.allowAdd)
  +sw("allowCall","呼叫服务员",mo.allowCall)
  +sw("join","扫码办会员",cfg.memberOn!==false)
  +sw("lottery","活动抽奖",L.enabled)
  +sw("showMember","首页会员卡",d.showMember)
  +sw("showPromo","首页活动",d.showPromo)
  +'</div></div>'}


var MINI_ICON_CATS=[["热门","热门推荐 爆款 人气","★ ☆ ✦ ✧ ✪ ✫ ✬ ✭ ✮ ✯ ⚑ ⚐ ♛ ♜ ♞ ♥ ♡ ♦"],["标题","标题 招牌 店名","♣ ♠ ● ○ ◎ ◉ ◆ ◇ ■ □ ▲ △ ▼ ▽ ✚ ✜ ✢ ✣"],["促销","促销 打折 特价 优惠","✤ ✥ ❀ ❁ ❂ ❃ ❄ ❅ ❆ ✿ ❈ ❉ ❊ ❋ ✾ ✽ ✼ ✻"],["节日","节日 春节 中秋 圣诞","✺ ✹ ✸ ✷ ✶ ✵ ✴ ✳ ✲ ✱ ♔ ♕ ♖ ♗ ♘ ♙ ⚜ ♚"],["餐饮","餐饮 菜品 美食","♝ ♟ ⛉ ⛊ ⛋ ⛌ ⛍ ⛎ ⛏ ⛐ ⛑ ⛒ ⛓ ⛔ ⛕ ⛖ ⛗ ⛘"],["会员","会员 储值 积分","⛙ ⛚ ⛛ ⛜ ⛝ ⛞ ⛟ ⛠ ⛡ ⛢ ⛣ ⛤ ⛥ ⛦ ⛧ ⛨ ⛩ ⛪"],["活动","活动 抽奖 领券","⛫ ⛬ ⛭ ⛮ ⛯ ⛰ ⛱ ⛲ ⛳ ⛴ ⛵ ⛶ ⛷ ♨ ☀ ☁ ☂ ☃"],["新品","新品 上新 首发","☄ ☇ ☈ ☉ ☊ ☋ ☌ ☍ ☎ ☏ ☐ ☑ ☒ ☓ ☔ ☕ ☖ ☗"],["限时","限时 秒杀 倒计时","☘ ☙ ☚ ☛ ☜ ☝ ☞ ☟ ☠ ☡ ☢ ☣ ☤ ☥ ☦ ☧ ☨ ☩"],["生日","生日 蛋糕 寿星","☪ ☫ ☬ ☭ ☮ ☯ ☰ ☱ ☲ ☳ ☴ ☵ ☶ ☷ ☸ ☹ ☺ ☻"],["开业","开业 周年 庆典","☼ ☽ ☾ ☿ ♀ ♁ ♂ ♃ ♄ ♅ ♆ ♇ ♈ ♉ ♊ ♋ ♌ ♍"],["饮品","饮品 奶茶 咖啡 酒水","♎ ♏ ♐ ♑ ♒ ♓ ♤ ♧ ♩ ♪ ♫ ♬ ♭ ♮ ♯ ♰ ♱ ♲"],["外卖","外卖 配送 自提","♳ ♴ ♵ ♶ ♷ ♸ ♹ ♺ ♻ ♼ ♽ ♾ ♿ ⚀ ⚁ ⚂ ⚃ ⚄"],["服务","服务 预订 排队","⚅ ⚆ ⚇ ⚈ ⚉ ⚊ ⚋ ⚌ ⚍ ⚎ ⚏ ⚒ ⚓ ⚔ ⚕ ⚖ ⚗ ⚘"]];
function miniIconPickerHtml(){
 var cur=ensureMiniDecor().style.floatBtn.icon;
 return '<h3>选悬浮按钮图标</h3>'
  +'<div class="row" style="gap:12px;margin-bottom:12px">'
  +'<input id="mini-icon-q" placeholder="搜索：促销 / 会员 / 奶茶…" aria-label="搜索图标" style="flex:1;min-width:200px" oninput="miniIconFilter()">'
  +'<label class="btn">上传图片<input type="file" id="md-float-img2" accept="image/*" style="display:none"></label></div>'
  +'<div id="miniIconGrid" style="max-height:52vh;overflow:auto;padding-right:4px">'
  +MINI_ICON_CATS.map(function(c){
    return '<div class="mini-icon-cat" data-kw="'+c[0]+" "+c[1]+'"><b style="display:block;margin:14px 0 8px">'+c[0]+'</b>'
     +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:10px">'
     +c[2].split(" ").map(function(ic){
       return '<button type="button" class="mini-icon-pick" data-act="mini-icon-pick" data-v="'+ic+'" data-kw="'+c[0]+" "+c[1]+" "+ic
        +'" title="'+c[0]+'" style="height:58px;border-radius:14px;font-size:26px;cursor:pointer;'
        +(ic===cur?'border:2.5px solid #b98a45;background:rgba(201,168,106,.2)':'border:1.5px solid var(--line);background:var(--surface)')
        +';color:#7a5a24">'+ic+'</button>'}).join("")
     +'</div></div>'}).join("")
  +'</div>'}
function miniIconFilter(){
 var q=(document.getElementById("mini-icon-q").value||"").trim();
 $$(".mini-icon-pick").forEach(function(b){
  b.style.display=(!q||b.getAttribute("data-kw").indexOf(q)>=0)?"":"none"});
 $$(".mini-icon-cat").forEach(function(c){
  var any=[].some.call(c.querySelectorAll(".mini-icon-pick"),function(b){return b.style.display!=="none"});
  c.style.display=any?"":"none"})}

var MINI_TEXT_CATS=["亲子", "浪漫", "新中式", "气泡", "知识", "标签", "长文", "美妆", "穿搭", "复古", "简约", "新闻", "季节", "旅行", "好物种草", "美食", "片尾谢幕", "科技感", "时间地点", "人物名片", "水印", "运动", "3D立体", "秋日", "片头标题", "综艺情绪", "节日", "手写字", "跨年", "冬日", "圣诞", "电商", "互动引导", "可爱", "动物"];
var MINI_TEXT_FONTS=[["system","系统黑体",""], ["yahei","微软雅黑","'Microsoft YaHei',sans-serif"],
 ["song","宋体","SimSun,serif"],["kai","楷体","KaiTi,serif"],["round","圆体","'Yuanti SC','Microsoft YaHei',sans-serif"],
 ["hei","粗黑","'Arial Black','Microsoft YaHei',sans-serif"],["serif","衬线","Georgia,SimSun,serif"]];
var MINI_TEXT_PHRASES=["今日招牌 · 必点","扫码点餐 免排队","新品上市 快来尝鲜","会员专享价","满100减20","生日快乐","开业大吉","限时特惠","老字号 好味道","夜宵营业中","第二份半价","储值送好礼"];
var MINI_TEXT_ANIMS={fav:[],in:["淡入","上浮","左滑","右滑","放大","缩小","旋转入","弹跳入"],
 out:["淡出","下沉","左出","右出","缩小出","旋转出"],loop:["呼吸","跳动","摇摆","闪烁","流光","上下浮"]};
function miniTextCfg(){
 var d=ensureMiniDecor();
 if(!d.textStyle||typeof d.textStyle!=="object")d.textStyle={};
 var t=d.textStyle;
 var def={text:"今日招牌 · 必点",tab:"tpl",sub:"text",cat:"美食",font:"hei",color:"#7a1f1f",
  stroke:"#ffffff",strokeOn:true,glow:"#e3c98f",glowOn:false,bg:"#fff3cf",bgOn:false,
  shadow:"#000000",shadowOn:true,bend:0,align:"center",bold:true,italic:false,
  size:30,opacity:100,animKind:"loop",anim:"呼吸",speed:50,fav:[]};
 Object.keys(def).forEach(function(k){if(t[k]==null)t[k]=def[k]});
 if(!Array.isArray(t.fav))t.fav=[];
 return t}
function miniTextStyleCss(t){
 var f=(MINI_TEXT_FONTS.filter(function(x){return x[0]===t.font})[0]||[])[2]||"";
 var sh=[];
 if(t.shadowOn)sh.push("2px 3px 6px "+t.shadow);
 if(t.glowOn)sh.push("0 0 12px "+t.glow,"0 0 24px "+t.glow);
 return "font-size:"+t.size+"px;opacity:"+(t.opacity/100)+";color:"+t.color
  +";font-weight:"+(t.bold?"900":"500")+";font-style:"+(t.italic?"italic":"normal")
  +(f?";font-family:"+f:"")+";text-align:"+t.align
  +(t.strokeOn?";-webkit-text-stroke:1.5px "+t.stroke:"")
  +(sh.length?";text-shadow:"+sh.join(","):"")
  +(t.bgOn?";background:"+t.bg+";padding:6px 16px;border-radius:14px":"")
  +";transform:rotate("+t.bend+"deg);display:inline-block;line-height:1.35"}
function miniTextAnimCss(t){
 var dur=(2.6-(t.speed/100)*2).toFixed(2)+"s";
 var map={"呼吸":"mtBreath","跳动":"mtBounce","摇摆":"mtSwing","闪烁":"mtBlink","流光":"mtGlow","上下浮":"mtFloat",
  "淡入":"mtFadeIn","上浮":"mtUp","左滑":"mtLeft","右滑":"mtRight","放大":"mtZoomIn","缩小":"mtZoomOut","旋转入":"mtSpinIn","弹跳入":"mtBounce",
  "淡出":"mtFadeOut","下沉":"mtDown","左出":"mtLeft","右出":"mtRight","缩小出":"mtZoomOut","旋转出":"mtSpinOut"};
 var n=map[t.anim];if(!n)return "";
 return "animation:"+n+" "+dur+" ease-in-out "+(t.animKind==="loop"?"infinite":"1 both")+";"}
function miniTextHtml(){
 var t=miniTextCfg();
 var tabs=[["phrase","文案推荐"],["font","字体"],["style","样式"],["flower","花字"],["tpl","文字模板"],["anim","动画"]];
 var h='<div id="miniTextCard" style="margin-top:20px;border:1.5px solid #c9a86a;border-radius:18px;padding:18px;background:var(--surface);box-shadow:0 0 0 2px #fff">'
  +'<b style="font-size:19px">文字设置</b>'
  +'<div style="text-align:'+t.align+';padding:22px 14px;margin:14px 0;border-radius:16px;background:linear-gradient(150deg,#f7ecd2,#ecd9ae);overflow:hidden">'
  +'<span style="'+miniTextStyleCss(t)+miniTextAnimCss(t)+'">'+esc(t.text)+'</span></div>'
  +'<label class="f" style="display:block"><span>文字内容</span>'
  +'<input id="mt-text" value="'+esc(t.text)+'" maxlength="40" aria-label="文字内容"></label>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;margin:14px 0 4px">'
  +tabs.map(function(x){return '<button class="btn'+(t.tab===x[0]?" pri":"")+'" data-act="mt-tab" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")
  +'</div>';
 if(t.tab==="phrase"){
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-top:12px">'
   +MINI_TEXT_PHRASES.map(function(x){return '<button class="btn" data-act="mt-phrase" data-v="'+esc(x)+'" style="min-height:52px;font-weight:800">'+esc(x)+'</button>'}).join("")+'</div>'}
 else if(t.tab==="font"){
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:12px">'
   +MINI_TEXT_FONTS.map(function(x){return '<button class="btn'+(t.font===x[0]?" pri":"")+'" data-act="mt-font" data-v="'+x[0]
     +'" style="min-height:56px;font-size:19px;'+(x[2]?"font-family:"+x[2]:"")+'">'+x[1]+'</button>'}).join("")+'</div>'}
 else if(t.tab==="flower"){
  var fl=[["金色花字","#b8860b","#fff3cf"],["红金花字","#a4001d","#ffe9a8"],["粉色花字","#d6336c","#ffe3ee"],
   ["青绿花字","#0b7285","#d3f9f5"],["紫色花字","#5f3dc4","#e5dbff"],["黑白花字","#191b20","#ffffff"]];
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:12px">'
   +fl.map(function(x,i){return '<button class="btn" data-act="mt-flower" data-v="'+i+'" style="min-height:60px;font-size:19px;font-weight:900;color:'
     +x[1]+';background:'+x[2]+'">'+x[0]+'</button>'}).join("")+'</div>'}
 else if(t.tab==="anim"){
  var kinds=[["fav","收藏"],["in","入场"],["out","出场"],["loop","循环"]];
  var opts=t.animKind==="fav"?(t.fav.length?t.fav:[]):MINI_TEXT_ANIMS[t.animKind];
  h+='<div class="row" style="gap:8px;margin-top:12px">'
   +kinds.map(function(x){return '<button class="btn'+(t.animKind===x[0]?" pri":"")+'" data-act="mt-animkind" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")
   +'<button class="btn" data-act="mt-fav">☆ 收藏当前动画</button></div>'
   +(opts.length?'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-top:12px">'
     +opts.map(function(x){return '<button class="btn'+(t.anim===x?" pri":"")+'" data-act="mt-anim" data-v="'+x+'" style="min-height:52px">'+x+'</button>'}).join("")+'</div>'
     :'<p class="muted" style="margin-top:12px">还没有收藏，选一个动画点「收藏当前动画」</p>')
   +'<div class="row" style="align-items:center;margin-top:16px"><b>快慢</b>'
   +'<span class="muted">慢</span><input type="range" id="mt-speed" min="0" max="100" value="'+t.speed+'" aria-label="动画快慢" style="flex:1;min-width:160px"><span class="muted">快</span>'
   +'<b>'+t.speed+'</b></div>'}
 else if(t.tab==="style"){
  var subs=[["text","文本"],["stroke","描边"],["glow","发光"],["bg","背景"],["shadow","阴影"],["bend","弯曲"],["align","排列"],["bi","粗斜体"]];
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">'
   +subs.map(function(x){return '<button class="btn'+(t.sub===x[0]?" pri":"")+'" data-act="mt-sub" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'
   +'<div style="margin-top:16px">';
  if(t.sub==="bend"){
   h+='<div class="row" style="align-items:center"><b>弯曲角度</b>'
    +'<input type="range" id="mt-bend" min="-30" max="30" value="'+t.bend+'" aria-label="弯曲" style="flex:1;min-width:160px"><b>'+t.bend+'°</b></div>'}
  else if(t.sub==="align"){
   h+='<div class="row" style="gap:8px">'+[["left","左对齐"],["center","居中"],["right","右对齐"]].map(function(x){
     return '<button class="btn'+(t.align===x[0]?" pri":"")+'" data-act="mt-align" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'}
  else if(t.sub==="bi"){
   h+='<div class="row" style="gap:8px">'
    +'<button class="btn'+(t.bold?" pri":"")+'" data-act="mt-bold" style="font-weight:900">粗体 B</button>'
    +'<button class="btn'+(t.italic?" pri":"")+'" data-act="mt-italic" style="font-style:italic">斜体 I</button></div>'}
  else{
   var key=t.sub,onKey=key==="text"?null:key+"On";
   h+='<div class="row" style="align-items:center;gap:14px">'
    +(onKey?'<label class="switch"><input type="checkbox" id="mt-on" '+(t[onKey]?"checked":"")+'> 开启</label>':"")
    +'<b>颜色</b><input type="color" id="mt-color" value="'+t[key]+'" aria-label="颜色" style="width:64px;height:44px">'
    +'<b>'+t[key]+'</b></div>'}
  h+='</div>'}
 else{
  h+='<div style="display:flex;gap:8px;overflow-x:auto;padding:12px 2px 6px;scrollbar-width:none">'
   +MINI_TEXT_CATS.map(function(c){return '<button class="btn'+(t.cat===c?" pri":"")+'" data-act="mt-cat" data-v="'+c
     +'" style="flex:none;min-height:46px">'+c+'</button>'}).join("")+'</div>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-top:10px">'
   +[0,1,2,3,4,5].map(function(i){
     var cols=["#7a1f1f","#b8860b","#0b7285","#d6336c","#5f3dc4","#191b20"];
     return '<button class="btn" data-act="mt-tpl" data-v="'+i+'" style="min-height:64px;font-size:18px;font-weight:900;color:'
      +cols[i]+'">'+t.cat+"标题"+(i+1)+'</button>'}).join("")+'</div>'}
 h+='<div class="row" style="align-items:center;margin-top:18px"><b style="min-width:52px">字号</b>'
  +'<input type="range" id="mt-size" min="16" max="48" value="'+t.size+'" aria-label="字号" style="flex:1;min-width:150px"><b>'+t.size+'px</b></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b style="min-width:52px">透明度</b>'
  +'<input type="range" id="mt-opacity" min="20" max="100" value="'+t.opacity+'" aria-label="透明度" style="flex:1;min-width:150px"><b>'+t.opacity+'%</b></div>'
  +'</div>';
 return h}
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
function __fsc105352(__fsL105351){
__fsL105351.d0style=(function(){return ensureMiniDecor().style});
__fsL105351.o=({});__fsL105351.g=(function(id){var e=document.getElementById(id);return e?e.value:null});
__fsL105351.v=__fsL105351.v;
if((__fsL105351.v=__fsL105351.g("md-name"))!=null)__fsL105351.o.name=__fsL105351.v.trim();
if((__fsL105351.v=__fsL105351.g("mo-name"))!=null&&__fsL105351.v.trim())__fsL105351.o.name=__fsL105351.v.trim();
if((__fsL105351.v=__fsL105351.g("md-theme"))!=null)__fsL105351.o.theme=__fsL105351.v;
if(window._miniLiveComps)__fsL105351.o.components=window._miniLiveComps.slice();
__fsL105351.o.colors={};
DECOR_COLORS.forEach(function(c){
  var e=document.getElementById("md-color-"+c[0]);
  if(e&&decorColorOk(e.value))__fsL105351.o.colors[c[0]]=e.value});
if(window._miniLiveBanner!=null)__fsL105351.o.bannerTitle=window._miniLiveBanner;
if(window._miniLiveBannerSub!=null)__fsL105351.o.bannerSub=window._miniLiveBannerSub;
if((__fsL105351.v=__fsL105351.g("md-notice"))!=null)__fsL105351.o.notice=__fsL105351.v.trim();
__fsL105351.e=__fsL105351.e;
if((__fsL105351.e=document.getElementById("md-member")))__fsL105351.o.showMember=__fsL105351.e.checked;
if((__fsL105351.e=document.getElementById("md-promo")))__fsL105351.o.showPromo=__fsL105351.e.checked;
}
function __fsc105353(__fsL105351){
__fsL105351.o.carousel=[0,1,2].map(function(i){
  var t=__fsL105351.g("md-car-t-"+i),sb=__fsL105351.g("md-car-s-"+i);
  return (t==null&&sb==null)?null:{title:(t||"").trim(),sub:(sb||"").trim()}});
if(__fsL105351.o.carousel.every(function(c){return !c}))delete __fsL105351.o.carousel;
if((__fsL105351.v=__fsL105351.g("lot-title"))!=null)__fsL105351.o.lotTitle=__fsL105351.v.trim();
if((__fsL105351.e=document.getElementById("lot-on")))__fsL105351.o.lotOn=__fsL105351.e.checked;
if(document.getElementById("ms-compStyle"))__fsL105351.o.style=decorStyleFromDom(__fsL105351.d0style());
$$("[data-mini-feat]").forEach(function(x){
  var k=x.getAttribute("data-mini-feat");
  if(k==="lottery")__fsL105351.o.lotOn=x.checked;
  if(k==="showMember")__fsL105351.o.showMember=x.checked;
  if(k==="showPromo")__fsL105351.o.showPromo=x.checked;
  if(k==="join")__fsL105351.o.joinOn=x.checked;
  if(k==="order")__fsL105351.o.orderOn=x.checked});
return {__r:1,v:(__fsL105351.o)};
}
function miniPhoneOver(){var __fsL105351={__this:this,__args:arguments};var __hs=[__fsc105352,__fsc105353];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105351);if(__o&&__o.__r)return __o.v}}
function miniPhoneRefresh(){
 var box=document.getElementById("miniPhonePreview");
 if(box)box.innerHTML=miniGuestPreviewHtml(miniPhoneOver())}
