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
