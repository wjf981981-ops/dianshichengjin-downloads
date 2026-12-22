function __fsh2658(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2659];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2661(L){
couponVerifyFromInput("marketing","手动输入");
return null
}
function __fsh2660(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2661];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2663(L){
ensureMemberCfg();
ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
L.gbT=(S.coupons.filter(function(c){return c.id===$("#gb-coupon").value})[0]);
L.gbM=(memberById($("#gb-member").value));
L.gbPrice=(parseFloat($("#gb-price").value)||0);L.gbFace=(parseFloat($("#gb-face").value)||0);
S.mktExtra.gbCoupon=L.gbT?L.gbT.id:"";
S.mktExtra.gbPrice=L.gbPrice;
S.mktExtra.gbFace=L.gbFace;
if(!L.gbT||!L.gbM){toast("选团购券和会员");return null}
L.gbTpl=(Object.assign({},L.gbT,{amount:L.gbFace,price:L.gbPrice,type:"团购券"}));
if(!couponIssueLimited(L.gbT,[L.gbM],"团购活动",L.gbTpl)){toast("超限领或库存不足");return null}
S.mktExtra.gbRevenue=(S.mktExtra.gbRevenue||0)+L.gbPrice;
S.mktExtra.gbOff=(S.mktExtra.gbOff||0)+Math.max(0,L.gbFace-L.gbPrice);
S.mktExtra.gbSold=(S.mktExtra.gbSold||0)+1;
memberLedger(L.gbM,"团购活动",L.gbPrice,0,L.gbT.name+" 实收"+money(L.gbPrice)+" 优惠"+money(Math.max(0,L.gbFace-L.gbPrice)));
log("团购活动",L.gbM.name+" "+L.gbT.name+" 实收"+money(L.gbPrice));
render();
revealId("mktCouponOps");
toast("团购券已售：实收 "+money(L.gbPrice)+"，优惠 "+money(Math.max(0,L.gbFace-L.gbPrice)));
return null
}
function __fsh2662(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2663];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2665(L){
S.theme.userColor20261219=1;
S.theme.primary=L.el.getAttribute("data-p");
S.theme.side=L.el.getAttribute("data-s");
S.theme.bg=L.el.getAttribute("data-b");
if(L.el.getAttribute("data-bd"))S.theme.border=L.el.getAttribute("data-bd");
if(L.el.getAttribute("data-a"))S.theme.accent=L.el.getAttribute("data-a");
applyTheme();
save();
render();
toast("主题已切换并保存");
return null
}
function __fsh2664(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2665];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2667(L){
customSaveAll();
return null
}
function __fsh2666(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2667];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2669(L){
L.keepEmoji=({storeEmoji:S.theme.storeEmoji,moduleEmoji:S.theme.moduleEmoji,tableEmoji:S.theme.tableEmoji});
S.theme={primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",bgOpacity:0.35,bgBlur:0,
    fontWeight:600,fontStyle:"normal",letterSpacing:0.01,fontEffect:"none",emojiEffect:"none",shineFx:true,glassStyle:"frost",glassBlur:18,glassAlpha:58,iconShape:"round",iconScale:100,glassBtn:true,glassIcon:true,
    hero:{bg:"#F5EFE6",fg:"#191b20",scale:100,w:100},today:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322},
    beigeFix20261219v2:1,userColor20261219:1,beigeBlocks20261219:1,tableColors20261219b:1,rainbowRestore20261219:1,colorWideBorder20261219:1,todayGold20261219:1,
    storeEmoji:L.keepEmoji.storeEmoji||"",moduleEmoji:L.keepEmoji.moduleEmoji||{},tableEmoji:L.keepEmoji.tableEmoji||{}};
applyTheme();
save();
render();
toast("已恢复默认主题");
return null
}
function __fsh2668(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2669];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2671(L){
ensureCustomText();
S.theme.storeEmoji=L.el.getAttribute("data-v")||"";
applyTheme();
applyBrand();
save();
render();
toast(S.theme.storeEmoji?"店名表情已设为 "+S.theme.storeEmoji:"店名表情已去掉");
return null
}
function __fsh2670(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2671];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2673(L){
ensureCustomText();
L.ec=(($("#emoji-store-custom").value||"").trim());
if(!L.ec){toast("先输入表情");return null}
S.theme.storeEmoji=L.ec;
applyTheme();
applyBrand();
save();
render();
toast("店名表情已设为 "+L.ec);
return null
}
function __fsh2672(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2673];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2675(L){
ensureCustomText();
L.emv=($("#emoji-module").value);
window._emojiModule=L.emv;
L.em=(L.el.getAttribute("data-v")||"");
if(L.em)S.theme.moduleEmoji[L.emv]=L.em;else delete S.theme.moduleEmoji[L.emv];
save();
render();
toast(L.em?"模块表情已设为 "+L.em:"模块表情已去掉");
return null
}
function __fsh2674(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2675];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2677(L){
ensureCustomText();
L.emv2=($("#emoji-module").value);
window._emojiModule=L.emv2;
L.ec2=(($("#emoji-module-custom").value||"").trim());
if(!L.ec2){toast("先输入表情");return null}
S.theme.moduleEmoji[L.emv2]=L.ec2;
save();
render();
toast("模块表情已设为 "+L.ec2);
return null
}
function __fsh2676(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2677];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2679(L){
ensureCustomText();
S.theme.storeEmoji="";
S.theme.moduleEmoji={};
S.theme.tableEmoji={free:"none",busy:"none",reserved:"none",scroll:"none"};
applyBrand();
save();
render();
toast("全部表情已清除");
return null
}
function __fsh2678(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2679];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2681(L){
window._tileEdit=true;
render();
toast("拖动磁贴移动，放大缩小改大小，改完保存布局");
return null
}
function __fsh2680(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2681];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2683(L){
window._tileEdit=true;
view="home";
curTable=null;
render();
viewTop();
toast("拖动磁贴移动，放大缩小改大小，改完保存布局");
return null
}
function __fsh2682(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2683];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2685(L){
window._tileEdit=false;
save();
render();
toast("磁贴布局已保存");
return null
}
function __fsh2684(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2685];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2687(L){
S.moduleLayout={order:[],sizes:{},iconSizes:{}};
S.buttonLayout={order:[],sizes:{},iconSizes:{}};
window._tileEdit=false;
save();
render();
toast("磁贴布局已恢复默认");
return null
}
function __fsh2686(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2687];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2689(L){
if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
L.sizes=(["s","m","l","w"]);L.tk=(L.el.getAttribute("data-v"));
L.cur=(S.moduleLayout.sizes[L.tk]||"m");
L.ni=(Math.min(3,Math.max(0,L.sizes.indexOf(L.cur)
    +parseInt(L.el.getAttribute("data-d"),10))));
S.moduleLayout.sizes[L.tk]=L.sizes[L.ni];
save();
render();
return null
}
function __fsh2688(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2689];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2691(L){
if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
L.mk=(L.el.getAttribute("data-v"));L.ord=(S.moduleLayout.order);
if(L.ord.indexOf(L.mk)<0)$$("#tileGrid [data-tile]").forEach(function(x){
    var kk=x.getAttribute("data-tile");
    if(L.ord.indexOf(kk)<0)L.ord.push(kk)});
L.mi=(L.ord.indexOf(L.mk));L.mj=(L.mi+parseInt(L.el.getAttribute("data-d"),10));
if(L.mi>=0&&L.mj>=0&&L.mj<L.ord.length){
    L.ord.splice(L.mi,1);L.ord.splice(L.mj,0,L.mk);save();render()}
return null
}
function __fsh2690(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2691];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2693(L){
if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{},iconSizes:{}};
if(!S.moduleLayout.iconSizes)S.moduleLayout.iconSizes={};
L.ik=(L.el.getAttribute("data-v"));
L.icur=(S.moduleLayout.iconSizes[L.ik]||1);
S.moduleLayout.iconSizes[L.ik]=Math.round(Math.min(1.8,Math.max(0.6,
    L.icur+parseInt(L.el.getAttribute("data-d"),10)*0.15))*100)/100;
save();
render();
return null
}
function __fsh2692(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2693];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2695(L){
if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
L.bsizes=(["s","m","l","w"]);L.bk=(L.el.getAttribute("data-v"));
L.bcur=(S.buttonLayout.sizes[L.bk]||"m");
L.bni=(Math.min(3,Math.max(0,L.bsizes.indexOf(L.bcur)
    +parseInt(L.el.getAttribute("data-d"),10))));
S.buttonLayout.sizes[L.bk]=L.bsizes[L.bni];
save();
render();
return null
}
function __fsh2694(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2695];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2697(L){
if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
L.bmk=(L.el.getAttribute("data-v"));L.bord=(S.buttonLayout.order);
L.bmi=(L.bord.indexOf(L.bmk));L.bmj=(L.bmi+parseInt(L.el.getAttribute("data-d"),10));
if(L.bmi>=0&&L.bmj>=0&&L.bmj<L.bord.length){
    L.bord.splice(L.bmi,1);L.bord.splice(L.bmj,0,L.bmk);save();render()}
return null
}
function __fsh2696(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2697];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2699(L){
if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
if(!S.buttonLayout.iconSizes)S.buttonLayout.iconSizes={};
L.bik=(L.el.getAttribute("data-v"));
L.bicur=(S.buttonLayout.iconSizes[L.bik]||1);
S.buttonLayout.iconSizes[L.bik]=Math.round(Math.min(1.8,Math.max(0.6,
    L.bicur+parseInt(L.el.getAttribute("data-d"),10)*0.15))*100)/100;
save();
render();
return null
}
function __fsh2698(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2699];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2701(L){
ensureCustomText();
L.tst=(L.el.getAttribute("data-st"));L.tv=(L.el.getAttribute("data-v")||"");
S.theme.tableEmoji[L.tst]=L.tv;
L.trow=(TABLE_EMOJI_ROWS.filter(function(r){return r[0]===L.tst})[0]);
save();
render();
toast((L.trow?L.trow[1]:"桌台表情")
    +(L.tv==="none"?"已去掉":L.tv?"已设为 "+L.tv:"已跟随营业中表情"));
return null
}
function __fsh2700(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2701];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2703(L){
ensureCustomText();
L.prevTE=(S.theme.tableEmoji||{});
L.readTE=(function(id,key){
    var v=($(id).value||"").trim();
    return v||(L.prevTE[key]==="none"?"none":"")});
S.theme.tableEmoji={
    free:L.readTE("#emoji-table-free","free"),
    busy:L.readTE("#emoji-table-busy","busy"),
    reserved:L.readTE("#emoji-table-reserved","reserved"),
    scroll:L.readTE("#emoji-table-scroll","scroll")};
save();
render();
toast("桌台动态表情已保存");
return null
}
function __fsh2702(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2703];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2705(L){
S.theme.shape=L.el.getAttribute("data-v");
applyTheme();
save();
render();
toast("形状已切换并保存");
return null
}
function __fsh2704(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2705];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2707(L){
S.theme.glassStyle=L.el.getAttribute("data-v");
applyTheme();
save();
render();
toast(S.theme.glassStyle==="none"?"毛玻璃/透明：无，已关（经典实色）"
    :S.theme.glassStyle==="frost"?"已切换毛玻璃风格，全界面生效"
    :S.theme.glassStyle==="clear"?"已切换透明风格，全界面生效":"已切换经典实色风格");
return null
}
function __fsh2706(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2707];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2709(L){
S.theme.perfMode=L.el.getAttribute("data-v");
applyTheme();
save();
render();
toast(S.theme.perfMode==="none"?"无特效：动态/发光/流光/毛玻璃/霓虹全关"
    :S.theme.perfMode==="fast"?"超级流畅已开：动态毛玻璃特效已关"
    :S.theme.perfMode==="full"?"高清特效已开":"流畅模式自动：低配自动关动态毛玻璃降特效");
return null
}
function __fsh2708(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2709];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2711(L){
S.theme.iconShape=L.el.getAttribute("data-v");
applyTheme();
save();
render();
toast("图标形状已切换并保存");
return null
}
function __fsh2710(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2711];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2713(L){
applyBgSuite(L.el.getAttribute("data-v"));
return null
}
function __fsh2712(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2713];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2715(L){
S.theme.suiteScope=L.el.getAttribute("data-v");
save();
render();
return null
}
function __fsh2714(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2715];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2717(L){
L._wp=(EDGE_WALLPAPERS.filter(function(x){return x[0]===L.el.getAttribute("data-v")})[0]);
if(L._wp){S.theme.wallpaper=L._wp[0];S.theme.bgImage="";if((S.theme.bgOpacity==null?0.35:S.theme.bgOpacity)<0.85)S.theme.bgOpacity=0.9;applyTheme();save();render();toast(L._wp[1]+"已应用并保存")}
return null
}
function __fsh2716(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2717];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2719(L){
S.theme.suite="";
S.theme.suiteHome="";
S.theme.suiteModule="";
S.theme.bgImage="";
S.theme.wallpaper="";
applyTheme();
save();
render();
toast("背景图已清除");
return null
}
function __fsh2718(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2719];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2721(L){
joinDone=null;
view="join";
render();
return null
}
function __fsh2720(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2721];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2723(L){
cardQueryDo(($("#cardq-input")||{}).value||"");
return null
}
function __fsh2722(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2723];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2725(L){
cardScanStart();
return null
}
function __fsh2724(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2725];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2727(L){
L.cg=(($("#cardq-gun")||{}).value||"");
cardScanStop();
closeModal();
cardQueryDo(L.cg);
return null
}
function __fsh2726(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2727];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleThemeUiAct=Object.create(null);
__T_handleThemeUiAct["habit-prepay"]=function(Lup,act,el,id,ctx,t,e){return __fsh2626(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["habit-bell"]=function(Lup,act,el,id,ctx,t,e){return __fsh2628(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["habit-ticket-issue"]=function(Lup,act,el,id,ctx,t,e){return __fsh2630(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["habit-ticket-redeem"]=function(Lup,act,el,id,ctx,t,e){return __fsh2632(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["habit-tax"]=function(Lup,act,el,id,ctx,t,e){return __fsh2634(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["habit-tip"]=function(Lup,act,el,id,ctx,t,e){return __fsh2636(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["habit-split"]=function(Lup,act,el,id,ctx,t,e){return __fsh2638(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["gift"]=function(Lup,act,el,id,ctx,t,e){return __fsh2640(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleThemeUiAct["gift-list"]=function(Lup,act,el,id,ctx,t,e){return __fsh2642(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["retail-scan"]=function(Lup,act,el,id,ctx,t,e){return __fsh2644(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["retail-weigh"]=function(Lup,act,el,id,ctx,t,e){return __fsh2646(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["retail-bag"]=function(Lup,act,el,id,ctx,t,e){return __fsh2648(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["retail-heat"]=function(Lup,act,el,id,ctx,t,e){return __fsh2650(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["retail-price"]=function(Lup,act,el,id,ctx,t,e){return __fsh2652(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["retail-price-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2654(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["retail-reprint"]=function(Lup,act,el,id,ctx,t,e){return __fsh2656(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleThemeUiAct["verify-coupon"]=function(Lup,act,el,id,ctx,t,e){return __fsh2658(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["verify-coupon2"]=function(Lup,act,el,id,ctx,t,e){return __fsh2660(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["groupbuy-sell"]=function(Lup,act,el,id,ctx,t,e){return __fsh2662(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-preset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2664(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2666(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2668(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["emoji-store"]=function(Lup,act,el,id,ctx,t,e){return __fsh2670(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["emoji-store-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh2672(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleThemeUiAct["emoji-module"]=function(Lup,act,el,id,ctx,t,e){return __fsh2674(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["emoji-module-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh2676(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["emoji-clear-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh2678(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["tile-edit"]=function(Lup,act,el,id,ctx,t,e){return __fsh2680(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["tile-edit-home"]=function(Lup,act,el,id,ctx,t,e){return __fsh2682(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["tile-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2684(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["tile-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2686(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["tile-size"]=function(Lup,act,el,id,ctx,t,e){return __fsh2688(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleThemeUiAct["tile-move"]=function(Lup,act,el,id,ctx,t,e){return __fsh2690(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["tile-icon"]=function(Lup,act,el,id,ctx,t,e){return __fsh2692(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["btile-size"]=function(Lup,act,el,id,ctx,t,e){return __fsh2694(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["btile-move"]=function(Lup,act,el,id,ctx,t,e){return __fsh2696(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["btile-icon"]=function(Lup,act,el,id,ctx,t,e){return __fsh2698(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["emoji-table-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2700(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["emoji-table-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2702(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-shape"]=function(Lup,act,el,id,ctx,t,e){return __fsh2704(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleThemeUiAct["theme-glass"]=function(Lup,act,el,id,ctx,t,e){return __fsh2706(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-perf"]=function(Lup,act,el,id,ctx,t,e){return __fsh2708(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-icon-shape"]=function(Lup,act,el,id,ctx,t,e){return __fsh2710(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-suite"]=function(Lup,act,el,id,ctx,t,e){return __fsh2712(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-suite-scope"]=function(Lup,act,el,id,ctx,t,e){return __fsh2714(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-wallpaper"]=function(Lup,act,el,id,ctx,t,e){return __fsh2716(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["theme-bg-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2718(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["preview-join"]=function(Lup,act,el,id,ctx,t,e){return __fsh2720(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleThemeUiAct["cardq-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2722(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["cardq-scan"]=function(Lup,act,el,id,ctx,t,e){return __fsh2724(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleThemeUiAct["cardq-gun-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2726(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleThemeUiAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleThemeUiAct,L.act)?__T_handleThemeUiAct[L.act]:__T_handleThemeUiAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：营销装修模块动作（原 switch 内分支原样搬出） */
function __fsc2548(L){
applyTextTpl(L.el.getAttribute("data-v"));
return null
}
function __fsh2547(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2548];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2550(L){
ttCat=L.el.getAttribute("data-v")||"全部";
render();
return null
}
function __fsh2549(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2550];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2552(L){
ttTab=L.el.getAttribute("data-v")||"tpl";
render();
return null
}
function __fsh2551(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2552];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2554(L){
if(!S.brand)S.brand={name:"",font:"serif"};
S.brand.font=L.el.getAttribute("data-v")||"serif";
applyBrand();
save();
render();
toast("店名字体已切换并保存");
return null
}
function __fsh2553(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2554];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2556(L){
S.theme.fontEffect=L.el.getAttribute("data-v")||"none";
if(S.theme.fontEffect!=="none")S.theme.dynFx=true;
applyTheme();
save();
render();
toast("文字样式已切换并保存");
return null
}
