/* split-deep2: modules/cashier/22-actions-c.js 第2-768行 (part 1/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 22-actions-c.js：动作分发C(装修~分类沽清)（原 index.html 59166-61938 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分第二轮：界面装修模块动作（原 switch 内分支原样搬出） */
function __fsc2729(L){
if(!S.theme)S.theme={};
S.theme.hero={show:heroCfg().show!==false,bg:"#F5EFE6",fg:"#191b20",scale:100,w:100};
S.theme.userColor20261219=1;
S.theme.beigeFix20261219v2=1;
save();
render();
toast("店名块已恢复默认米色");
return null
}
function __fsh2728(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2729];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2731(L){
L.lpr=(loginProfile());
if(!L.lpr)return null
L.lpr.emoji=L.el.getAttribute("data-v")||"";
$$("#modalBox [data-act='lp-emoji']").forEach(function(b){
    b.classList.toggle("on",b===L.el)});
lpPreviewRefresh();
renderLoginChip();
save();
return null
}
function __fsh2730(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2731];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2733(L){
L.lpr2=(loginProfile());
if(!L.lpr2)return null
L.le=(($("#lp-emoji-custom").value||"").trim());
if(!L.le){toast("先输入表情");return null}
L.lpr2.emoji=L.le;
lpPreviewRefresh();
renderLoginChip();
save();
toast("表情已设为 "+L.le);
return null
}
function __fsh2732(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2733];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2735(L){
L.lpr3=(loginProfile());
if(!L.lpr3)return null
L.lpr3.avatar="";
lpPreviewRefresh();
renderLoginChip();
save();
toast("头像已去掉");
return null
}
function __fsh2734(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2735];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2737(L){
L.lpr4=(loginProfile());
if(!L.lpr4)return null
L.lpr4.name=($("#lp-name").value||"").trim();
L.lpr4.font=$("#lp-font").value;
L.lpr4.fx=$("#lp-fx").value;
L.lpr4.color=$("#lp-color").value;
L.lpr4.size=parseInt($("#lp-size").value,10)||24;
flushSave();
closeModal();
renderLoginChip();
render();
toast("登录人已保存："+loginPersonName());
return null
}
function __fsh2736(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2737];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2739(L){
document.body.classList.remove("fab-min");
if(S.theme&&S.theme.catMode==="off"){S.theme.catMode="auto";applyCat();save()}
aiServiceModal();
return null
}
function __fsh2738(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2739];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2741(L){
L.mj=(document.getElementById("miniOrderCard"));
if(L.mj)L.mj.scrollIntoView({block:"start",behavior:"smooth"});
return null
}
function __fsh2740(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2741];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2743(L){
L.moLink=(($("#mo-link").value||"").trim());
L.moApp=(($("#mo-appid").value||"").trim());
if(L.moLink&&!/^https?:\/\//i.test(L.moLink)&&!/^pages\//.test(L.moLink)){
    toast("扫码点餐链接要填 http/https 链接或小程序页面路径");return null}
if(L.moApp&&!/^wx[0-9a-f]{16}$/i.test(L.moApp)){
    toast("小程序 AppID 格式不对，应是 wx 开头 18 位");return null}
L.mo1=(ensureMiniOrder());
L.mo1.enabled=$("#mo-enabled").checked;
L.mo1.name=($("#mo-name").value||"").trim();
L.mo1.autoOpen=$("#mo-auto-open").checked;
L.mo1.payFirst=$("#mo-pay-first").checked;
L.mo1.allowAdd=$("#mo-allow-add").checked;
L.mo1.allowCall=$("#mo-allow-call").checked;
S.wechat.miniAppId=($("#mo-appid").value||"").trim();
if(($("#mo-secret").value||"").trim())S.wechat.miniSecret=($("#mo-secret").value||"").trim();
S.store.orderLink=($("#mo-link").value||"").trim();
log("扫码小程序设置",(L.mo1.enabled?"已启用（未验证开通）":"已关闭")
    +(S.wechat.miniAppId?" · AppID "+S.wechat.miniAppId:""));
save();
render();
toast(L.mo1.enabled?"扫码点餐小程序设置已保存":"扫码点餐小程序已关闭");
return null
}
function __fsh2742(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2743];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2745(L){
L.mo2=(ensureMiniOrder());
L.checks=([
    ["小程序开关",L.mo2.enabled],
    ["小程序 AppID",/^wx[0-9a-f]{16}$/i.test(S.wechat.miniAppId||"")],
    ["小程序密钥",(S.wechat.miniSecret||"").length>=16],
    ["扫码点餐链接",!!S.store.orderLink],
    ["桌台数量",S.tables.length>0]]);
L.okN=(L.checks.filter(function(c){return c[1]}).length);
showModal('<h2>扫码点餐小程序检测</h2><div class="upgrade-status">'
    +L.checks.map(function(c){
      return (c[1]?"✓ ":"✗ ")+c[0]}).join("<br>")
    +'<br><b>'+L.okN+" / "+L.checks.length+" 项就绪</b>"
    +(L.okN===L.checks.length?"，配置已填齐；还需小程序发布上线并接通云端中继，客人扫桌码才能真下单到收银台。":"，补齐打叉项再生成桌码。")
    +'</div><div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="tq-jump-close">去生成桌码</button></div>');
return null
}
function __fsh2744(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2745];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2747(L){
tablePickModal(L.el.getAttribute("data-m"));
return null
}
function __fsh2746(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2747];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2749(L){
L.pm2=(L.el.getAttribute("data-m"));L.ptb=(tableById(L.id));
if(!L.ptb)return null
if(L.el.getAttribute("aria-disabled")==="true"){
    toast(L.ptb.link?L.ptb.name+" 已联台，先解除联台再选"
     :L.pm2==="link"?L.ptb.name+" 已预订，不能联台"
     :L.pm2==="clear"?L.ptb.name+" 是空闲桌，不用清台"
     :(L.pm2==="checkout"||L.pm2==="prebill")?L.ptb.name+" 不在营业中，选营业中的桌"
     :L.ptb.name+" 不在营业中，"+(L.pm2==="merge"?"并台":L.pm2==="split"?"拆台":"结账")+"选营业中的桌");
    return null}
if(L.pm2==="merge"||L.pm2==="link"){
    L.__up.si2=(tblPickSel.indexOf(L.id));
    if(L.__up.si2>=0)tblPickSel.splice(L.__up.si2,1);else tblPickSel.push(L.id);
    tablePickModalKeep(L.pm2);return null}
closeModal();
tablePickAction(L.pm2,L.ptb);
return null
}
function __fsh2748(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2749];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2751(L){
L.pm3=(L.el.getAttribute("data-m"));
if(tblPickSel.length<2){toast("至少选 2 桌");return null}
mergeMode=L.pm3;
mergeSel=tblPickSel.slice();
tblPickSel=[];
closeModal();
L.okBtn=(document.createElement("button"));
L.okBtn.setAttribute("data-act","table-mode-ok");
document.body.appendChild(L.okBtn);
L.okBtn.click();
L.okBtn.remove();
return null
}
function __fsh2750(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2751];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2753(L){
readMiniDecor();
showModal(miniIconPickerHtml(),true);
return null
}
function __fsh2752(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2753];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2755(L){
readMiniDecor();
L._d=(ensureMiniDecor());
L._d.style=decorStyleNorm(L._d.style);
L._d.style.floatBtn.icon=L.el.getAttribute("data-v");
L._d.style.floatBtn.img="";
L._d.style.floatBtn.on=true;
save();
closeModal();
render();
decorStay();
scheduleMiniAutoPublish();
toast("图标已换，右边预览已更新");
return null
}
function __fsh2754(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2755];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2757(L){
L._tg=(["miniBindCard","miniDecorCard","miniDecorCard","miniFeatCard","miniBindCard","miniTableQrCard"]);
window._miniTutorStep=parseInt(L.el.getAttribute("data-v"),10)||0;
miniappApplyCat(L._tg[window._miniTutorStep]);
return null
}
function __fsh2756(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2757];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2759(L){
window._miniTutorStep=Math.max(0,(window._miniTutorStep||0)-1);
render();
return null
}
function __fsh2758(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2759];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2761(L){
L._tn=(["miniBindCard","miniDecorCard","miniDecorCard","miniFeatCard","miniBindCard","miniTableQrCard"]);
L._cur=(Math.min(5,Math.max(0,window._miniTutorStep||0)));
if(L._cur>=5){miniappApplyCat("miniTableQrCard");return null}
window._miniTutorStep=L._cur+1;
miniappApplyCat(L._tn[L._cur+1]);
toast("第 "+(L._cur+2)+" 步");
return null
}
function __fsh2760(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2761];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2763(L){
ensureCustomText();
L.sn2=($("#br-name")?($("#br-name").value||"").trim():"");
if(L.sn2)syncBrandStoreName(L.sn2);
L.bn=(($("#txt-brand").value||"").trim());
if(L.bn){if(!S.sysBrand)S.sysBrand={name:L.bn,sub:"收银点餐系统"};
    S.sysBrand.name=L.bn}
$$("[data-txt-module]").forEach(function(inp){
    var k=inp.getAttribute("data-txt-module"),v=inp.value.trim();
    var def=(ALL_MODULES.filter(function(m){return m[0]===k})[0]||[])[1];
    if(v&&v!==def)S.customLabels.modules[k]=v;
    else delete S.customLabels.modules[k]});
$$("[data-txt-btn]").forEach(function(inp){
    var k=inp.getAttribute("data-txt-btn"),v=inp.value.trim();
    var def=(BTN_LABELS.filter(function(b){return b[0]===k})[0]||[])[1];
    if(v&&v!==def)S.customLabels.buttons[k]=v;
    else delete S.customLabels.buttons[k]});
applyBrand();
save();
render();
toast("品牌个性化已保存");
return null
}
function __fsh2762(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2763];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2765(L){
S.customLabels={modules:{},buttons:{}};
applyBrand();
save();
render();
toast("已恢复默认文字");
return null
}
function __fsh2764(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2765];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2767(L){
jigEnter("top");
viewTop();
toast("顶部菜单抖动中：按住拖动换位置，拖右下角改大小");
return null
}
function __fsh2766(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2767];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2769(L){
S.topLayout={order:[],sizes:{}};
applyTopLayout();
save();
toast("顶部菜单已恢复默认");
return null
}
function __fsh2768(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2769];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2771(L){
L.p=(netPlan());
L.p.storeVlan=$("#plan-store-vlan").value.trim()||L.p.storeVlan;
L.p.storeSubnet=$("#plan-store-subnet").value.trim()||L.p.storeSubnet;
L.p.storeGateway=$("#plan-store-gateway").value.trim()||L.p.storeGateway;
L.p.storeSsid=$("#plan-store-ssid").value.trim()||L.p.storeSsid;
L.p.storeDhcpStart=parseInt($("#plan-store-dhcp-start").value,10)||L.p.storeDhcpStart;
L.p.storeDhcpEnd=parseInt($("#plan-store-dhcp-end").value,10)||L.p.storeDhcpEnd;
L.p.guestVlan=$("#plan-guest-vlan").value.trim()||L.p.guestVlan;
L.p.guestSubnet=$("#plan-guest-subnet").value.trim()||L.p.guestSubnet;
L.p.guestGateway=$("#plan-guest-gateway").value.trim()||L.p.guestGateway;
L.p.guestSsid=$("#plan-guest-ssid").value.trim()||L.p.guestSsid;
L.p.guestDhcpStart=parseInt($("#plan-guest-dhcp-start").value,10)||L.p.guestDhcpStart;
L.p.guestDhcpEnd=parseInt($("#plan-guest-dhcp-end").value,10)||L.p.guestDhcpEnd;
L.p.guestIsolation=$("#plan-guest-isolation").checked;
}
function __fsc2772(L){
L.p.camVlan=$("#plan-cam-vlan").value.trim()||L.p.camVlan;
L.p.camSubnet=$("#plan-cam-subnet").value.trim()||L.p.camSubnet;
L.p.camGateway=$("#plan-cam-gateway").value.trim()||L.p.camGateway;
L.p.camDhcpStart=parseInt($("#plan-cam-dhcp-start").value,10)||L.p.camDhcpStart;
L.p.camDhcpEnd=parseInt($("#plan-cam-dhcp-end").value,10)||L.p.camDhcpEnd;
save();
render();
toast("网段规划已保存");
return null
}
function __fsh2770(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2771,__fsc2772];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2774(L){
L.p2=(netPlan());
L.usedSegs=({});
allDeviceIps().forEach(function(d){L.usedSegs[segOf(d.ip)]=true});
L.storeSeg=(subnetSeg(L.p2.storeSubnet)||"192.168.1");
L.p2.storeSubnet=L.storeSeg+".0/24";
L.p2.storeGateway=L.storeSeg+".1";
if(String(L.p2.storeVlan)===String(L.p2.guestVlan))
    L.p2.guestVlan=parseInt(L.p2.storeVlan,10)+10||20;
L.guestSeg=(subnetSeg(L.p2.guestSubnet));
if(!L.guestSeg||L.guestSeg===L.storeSeg||L.usedSegs[L.guestSeg]){
    L.__up.base=(L.storeSeg.split("."));
    for(L.cand=(20);L.cand<=250;L.cand+=10){
     L.__up.seg=(L.__up.base[0]+"."+L.__up.base[1]+"."+L.cand);
     if(L.__up.seg!==L.storeSeg&&!L.usedSegs[L.__up.seg]){L.guestSeg=L.__up.seg;break}}}
L.p2.guestSubnet=L.guestSeg+".0/24";
L.p2.guestGateway=L.guestSeg+".1";
L.p2.guestIsolation=true;
L.camSeg=(subnetSeg(L.p2.camSubnet));
}
function __fsc2775(L){
if(!L.camSeg||L.camSeg===L.storeSeg||L.camSeg===L.guestSeg||L.usedSegs[L.camSeg]){
    L.__up.base2=(L.storeSeg.split("."));
    for(L.cand2=(30);L.cand2<=250;L.cand2+=10){
     L.__up.seg2=(L.__up.base2[0]+"."+L.__up.base2[1]+"."+L.cand2);
     if(L.__up.seg2!==L.storeSeg&&L.__up.seg2!==L.guestSeg&&!L.usedSegs[L.__up.seg2]){
      L.camSeg=L.__up.seg2;break}}
    if(L.camSeg){L.p2.camSubnet=L.camSeg+".0/24";L.p2.camGateway=L.camSeg+".1"}}
if(String(L.p2.camVlan)===String(L.p2.storeVlan)
    ||String(L.p2.camVlan)===String(L.p2.guestVlan))L.p2.camVlan=30;
save();
render();
toast("已自动规划：店面 "+L.p2.storeSubnet+" VLAN"+L.p2.storeVlan
    +"，客人 "+L.p2.guestSubnet+" VLAN"+L.p2.guestVlan
    +"，监控 "+L.p2.camSubnet+" VLAN"+L.p2.camVlan);
return null
}
function __fsh2773(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2774,__fsc2775];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2777(L){
L.cfgEl=($("#plan-config"));
if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(L.cfgEl.value).then(
     function(){toast("路由器配置说明已复制")},
     function(){L.cfgEl.select();toast("已选中，手动复制")});
   else{L.cfgEl.select();toast("已选中，手动复制")}
return null
}
function __fsh2776(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2777];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2779(L){
L.cfgF=(tableFieldsCfg());L.idxF=(-1);
L.cfgF.forEach(function(f,i){if(f.k===L.el.getAttribute("data-k"))L.idxF=i});
L.toF=(L.idxF+(L.act==="tbl-field-up"?-1:1));
if(L.idxF>=0&&L.toF>=0&&L.toF<L.cfgF.length){
    L.__up.tmpF=(L.cfgF[L.idxF]);L.cfgF[L.idxF]=L.cfgF[L.toF];L.cfgF[L.toF]=L.__up.tmpF;save();render()}
return null
}
function __fsh2778(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2779];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2781(L){
L.gv=(L.el.getAttribute("data-v"));
S.theme.glowStyle=L.gv;
if(L.gv==="default")S.theme.shineFx=true;
if(L.gv==="off")S.theme.shineFx=false;
applyTheme();
save();
render();
toast(L.gv==="off"?"发光特效：无，已关":L.gv==="default"?"已切默认流光发光"
    :"发光已切换："+((glowStyleById(L.gv)||[])[1]||L.gv));
return null
}
function __fsh2780(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2781];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2783(L){
S.theme.islandMode=L.el.getAttribute("data-v");
applyTheme();
save();
render();
toast("灵动岛颜色模式已切换并保存");
return null
}
function __fsh2782(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2783];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2785(L){
L.ov=(L.el.getAttribute("data-v"));
S.theme.animalOutfit=L.ov;
applyCat();
save();
render();
L.oo=(ANIMAL_OUTFITS.filter(function(x){return x[0]===L.ov})[0]);
toast(L.ov==="none"?"动物打扮已去掉":"动物已打扮："+(L.oo?L.oo[1]:L.ov));
return null
}
function __fsh2784(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2785];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2787(L){
L.lk=(L.el.getAttribute("data-k"));L.lv=(L.el.getAttribute("data-v"));
if(!S.theme.tableLayout)S.theme.tableLayout={};
S.theme.tableLayout[L.lk]=(L.lk==="cols"||L.lk==="rows")?parseInt(L.lv,10)||0:L.lv;
save();
render();
toast("桌台卡排列已保存");
return null
}
function __fsh2786(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2787];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2789(L){
nameBgCfg().preset=L.el.getAttribute("data-v");
save();
applyNameBg();
render();
return null
}
function __fsh2788(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2789];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2791(L){
S.theme.nameBg={};
save();
applyNameBg();
render();
toast("用户名字背景已恢复默认");
return null
}
function __fsh2790(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2791];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2793(L){
if(!S.theme.tableLayout)S.theme.tableLayout={};
delete S.theme.tableLayout.cardW;
delete S.theme.tableLayout.cardH;
save();
render();
toast("桌台卡已恢复自动大小");
return null
}
function __fsh2792(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2793];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2795(L){
if(!S.theme)S.theme={};
S.theme.tblFont=112;
applyTheme();
save();
render();
toast("桌台卡字大小已恢复默认");
return null
}
function __fsh2794(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2795];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2797(L){
L.bgK=(L.el.getAttribute("data-k"));L.bgV=(L.el.getAttribute("data-v"));
if(!S.theme.tableBg)S.theme.tableBg={};
if(!S.theme.tableBg[L.bgK])S.theme.tableBg[L.bgK]={};
S.theme.tableBg[L.bgK].mode=L.bgV;
applyTheme();
save();
render();
toast("桌台卡背景已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[L.bgK]||L.bgK)
    +" · "+({rainbow:"彩虹",solid:"单色",none:"无"}[L.bgV]||L.bgV));
return null
}
function __fsh2796(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2797];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2799(L){
L.bdK=(L.el.getAttribute("data-k"));L.bdV=(L.el.getAttribute("data-v"));
if(!S.theme.tableBorder)S.theme.tableBorder={};
S.theme.tableBorder[L.bdK]=L.bdV;
applyTheme();
save();
render();
toast("桌台边框已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[L.bdK]||L.bdK)
    +" · "+({rainbow:"彩虹边",solid:"颜色边",none:"无边"}[L.bdV]||L.bdV));
return null
}
function __fsh2798(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2799];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2801(L){
L.bgAllV=(L.el.getAttribute("data-v"));
if(!S.theme.tableBg)S.theme.tableBg={};
["free","busy","prebill","reserved","paid"].forEach(function(k){
    if(!S.theme.tableBg[k])S.theme.tableBg[k]={};
    S.theme.tableBg[k].mode=L.bgAllV});
applyTheme();
save();
render();
toast(L.bgAllV==="rainbow"?"桌台卡背景已全部彩虹":"桌台卡背景已全部单色");
return null
}
function __fsh2800(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2801];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2803(L){
L.bdAllV=(L.el.getAttribute("data-v"));
if(!S.theme.tableBorder)S.theme.tableBorder={};
["free","busy","prebill","reserved","paid"].forEach(function(k){
    S.theme.tableBorder[k]=L.bdAllV});
applyTheme();
save();
render();
toast(L.bdAllV==="rainbow"?"桌台边框已全部彩虹边":"桌台边框已全部颜色边");
return null
}
function __fsh2802(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2803];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2805(L){
S.store.logo="";
render();
toast("店标已去掉");
return null
}
function __fsh2804(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2805];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2807(L){
S.store.qr="";
render();
toast("已改回自动生成办会员二维码");
return null
}
function __fsh2806(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2807];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2809(L){
ensureMemberCfg();
L._npk=({id:uid("pk"),name:"新建储值套餐",tag:"新建",amt:500,gift:30,points:500,on:false});
S.rechargePacks.push(L._npk);
render();
flushSave();
revealId("pack-"+L._npk.id);
toast("已新建储值套餐（未启用），改名填好保存后再打开启用开关");
return null
}
function __fsh2808(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2809];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2811(L){
ensureMemberCfg();
if(copyLockHit("pack:"+L.id))return null
L.pkc=(S.rechargePacks.filter(function(x){return x.id===L.id})[0]);
if(!L.pkc)return null
L.pkd=(JSON.parse(JSON.stringify(L.pkc)));
L.pkd.id=uid("pk");
L.pkd.on=false;
L.pkd.name=cloneCopyName(S.rechargePacks,L.pkc.name,
   "充"+(L.pkc.amt||0)+"送"+(L.pkc.gift||0));
S.rechargePacks.splice(S.rechargePacks.indexOf(L.pkc)+1,0,L.pkd);
log("复制储值套餐",L.pkd.name);
render();
flushSave();
revealId("pack-"+L.pkd.id);
L.pn2=(document.getElementById("pk-name-"+L.pkd.id));
if(L.pn2)setTimeout(function(){L.pn2.focus();L.pn2.select()},350);
toast("已复制套餐（已关闭）：改名、时间、门店后点保存，再打开启用开关");
return null
}
function __fsh2810(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2811];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2813(L){
ensureMemberCfg();
L.pkt2=(S.rechargePacks.filter(function(x){return x.id===L.id})[0]);
if(!L.pkt2)return null
copyTextAll(packCopyText(L.pkt2),"套餐内容已复制");
return null
}
function __fsh2812(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2813];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2815(L){
ensureMemberCfg();
L._closed=(S.rechargePacks.filter(function(x){return !x.on}));
if(!L._closed.length){toast("没有已关闭的储值套餐");return null}
if(!confirm("批量清除 "+L._closed.length+" 个已关闭储值套餐？\n"
   +L._closed.map(function(x){return x.name||("充"+x.amt+"送"+x.gift)}).join("、")))return null
S.rechargePacks=S.rechargePacks.filter(function(x){return x.on});
log("批量清已关闭储值套餐",L._closed.length+"个");
render();
flushSave();
revealId("memberPacks");
toast("已清除 "+L._closed.length+" 个已关闭储值套餐");
return null
}
function __fsh2814(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2815];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2817(L){
window._packEdit=window._packEdit===L.id?"":L.id;
render();
revealId("pack-"+L.id);
return null
}
function __fsh2816(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2817];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2819(L){
ensureMemberCfg();
L.pkt=(S.rechargePacks.filter(function(x){return x.id===L.id})[0]);
if(L.pkt){L.pkt.on=!L.pkt.on;render();
    toast("储值套餐充"+L.pkt.amt+"送"+L.pkt.gift+(L.pkt.on?" 已启用":" 已关闭"))}
return null
}
function __fsh2818(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2819];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2821(L){
ensureMemberCfg();
L.pks=(S.rechargePacks.filter(function(x){return x.id===L.id})[0]);
if(L.pks){L.__up.pv=(function(k){var e=document.getElementById("pk-"+k+"-"+L.id);
      return e?e.value:""});
    L.__up.pn=(function(k){return parseFloat(L.__up.pv(k))||0});
    L.__up._pkAmt=(L.__up.pn("amt"));L.__up._pkGift=(L.__up.pn("gift"));L.__up._pkPts=(parseInt(L.__up.pv("points"),10)||0);
    if(!(L.__up._pkAmt>0)||L.__up._pkAmt>100000){toast("储值额要大于0、最多100000，先改对再保存");return null}
    if(L.__up._pkGift<0||L.__up._pkGift>100000){toast("赠送额不能是负数、最多100000，先改对再保存");return null}
    if(L.__up._pkPts<0||L.__up._pkPts>1000000){toast("赠积分不能是负数、最多1000000，先改对再保存");return null}
    L.pks.name=L.__up.pv("name").trim();L.pks.amt=L.__up._pkAmt;L.pks.gift=L.__up._pkGift;
    L.pks.points=L.__up._pkPts;
    L.pks.giftMode=L.__up.pv("giftmode");L.pks.giftRatio=L.__up.pn("giftratio");
    L.pks.pointsMode=L.__up.pv("pointsmode");L.pks.pointsRatio=L.__up.pn("pointsratio");
    L.pks.giftDays=L.__up.pn("giftdays");L.pks.balanceValidDays=L.__up.pn("baldays");
    L.pks.level=L.__up.pv("level");L.pks.storeScope=L.__up.pv("store");
    L.pks.storeUniversal=L.__up.pv("universal")!=="0";
    L.pks.couponId=L.__up.pv("coupon");L.pks.couponQty=Math.max(1,L.__up.pn("couponqty")||1);
    L.__up.pkDish=(dishById(L.__up.pv("dish")));
    L.pks.giftDishId=L.__up.pv("dish");L.pks.giftDishName=L.__up.pkDish?L.__up.pkDish.name:"";
    L.pks.perLimit=L.__up.pn("perlimit");L.pks.maxRechargeTimes=L.__up.pn("maxtimes");
    L.pks.firstRechargeOnly=L.__up.pv("firstonly")==="1";
    L.pks.start=L.__up.pv("start");L.pks.end=L.__up.pv("end");
    L.pks.showCycle=L.__up.pv("showcycle");
    L.pks.showDay=L.__up.pv("showday")===""?null:parseInt(L.__up.pv("showday"),10);
    L.pks.refundRule=L.__up.pv("refundrule");L.pks.consumeOrder=L.__up.pv("order");
    L.pks.invoice=L.__up.pv("invoice")!=="0";
    L.pks.multipleRule=Math.min(5,Math.max(0,L.__up.pn("multiple")));
    L.pks.firstUsePct=L.__up.pn("firstusepct");
    L.pks.autoMatchDown=L.__up.pv("automatch")!=="0";
    L.pks.tag=L.__up.pv("tag").trim();L.pks.sort=L.__up.pn("sort");
    render();flushSave();toast("储值套餐已保存")}
return null
}
function __fsh2820(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2821];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2823(L){
ensureMemberCfg();
S.rechargePacks=S.rechargePacks.filter(function(x){return x.id!==L.id});
render();
toast("套餐已删除");
return null
}
function __fsh2822(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2823];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleDecorUiAct=Object.create(null);
__T_handleDecorUiAct["hero-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2728(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["lp-emoji"]=function(Lup,act,el,id,ctx,t,e){return __fsh2730(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["lp-emoji-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh2732(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["lp-avatar-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2734(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["lp-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2736(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["fab-restore"]=function(Lup,act,el,id,ctx,t,e){return __fsh2738(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-jump"]=function(Lup,act,el,id,ctx,t,e){return __fsh2740(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2742(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["mini-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh2744(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-pick-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh2746(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-pick-card"]=function(Lup,act,el,id,ctx,t,e){return __fsh2748(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-pick-ok"]=function(Lup,act,el,id,ctx,t,e){return __fsh2750(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-icon-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh2752(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-icon-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2754(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-tutor-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2756(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["mini-tutor-prev"]=function(Lup,act,el,id,ctx,t,e){return __fsh2758(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["mini-tutor-next"]=function(Lup,act,el,id,ctx,t,e){return __fsh2760(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["custom-text-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2762(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["custom-text-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2764(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["top-edit"]=function(Lup,act,el,id,ctx,t,e){return __fsh2766(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["top-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2768(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["plan-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2770(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["plan-auto"]=function(Lup,act,el,id,ctx,t,e){return __fsh2773(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["plan-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh2776(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["tbl-field-down"]=function(Lup,act,el,id,ctx,t,e){return __fsh2778(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["glow-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2780(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["island-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh2782(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["outfit-pick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2784(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-layout"]=function(Lup,act,el,id,ctx,t,e){return __fsh2786(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["namebg-preset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2788(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["namebg-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2790(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-size-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2792(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["tbl-font-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2794(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-bg-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh2796(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-border-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh2798(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-bg-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh2800(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-border-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh2802(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["rp-logo-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2804(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["rp-qr-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2806(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2808(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleDecorUiAct["pack-copy"]=function(Lup,act,el,id,ctx,t,e){return __fsh2810(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-copy-text"]=function(Lup,act,el,id,ctx,t,e){return __fsh2812(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-clear-closed"]=function(Lup,act,el,id,ctx,t,e){return __fsh2814(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-edit-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2816(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2818(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2820(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["pack-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh2822(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleDecorUiAct["tbl-field-up"]=__T_handleDecorUiAct["tbl-field-down"];
function handleDecorUiAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleDecorUiAct,L.act)?__T_handleDecorUiAct[L.act]:__T_handleDecorUiAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：主题界面模块动作（原 switch 内分支原样搬出） */
function __fsc2627(L){
L.hb1=(ensureHabits());
L.hb1.prepay=!L.hb1.prepay;
save();
render();
toast(L.hb1.prepay?"先付费已开：先结账再出餐":"已改后付费");
return null
}
function __fsh2626(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2627];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2629(L){
L.hb2=(ensureHabits());
L.hb2.bellCount++;
L.hb2.lastBell=nowT();
try{L.__up.AC=(window.AudioContext||window.webkitAudioContext);
    if(L.__up.AC){L.ctx=(new L.__up.AC());L.__up.o=(L.ctx.createOscillator());L.__up.g=(L.ctx.createGain());
     L.__up.o.frequency.value=1568;L.__up.o.connect(L.__up.g);L.__up.g.connect(L.ctx.destination);
     L.__up.g.gain.setValueAtTime(0.25,L.ctx.currentTime);
     L.__up.g.gain.exponentialRampToValueAtTime(0.001,L.ctx.currentTime+0.9);
     L.__up.o.start();L.__up.o.stop(L.ctx.currentTime+0.9)}}catch(e){}
log("服务铃","呼叫服务员 第 "+L.hb2.bellCount+" 次");
save();
render();
toast("🔔 服务铃：服务员马上到");
return null
}
function __fsh2628(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2629];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2631(L){
L.hb3=(ensureHabits());
if(!S.fastCart.length){toast("订单是空的，先选餐再发行餐券");return null}
L.tAmt=(orderTotal(S.fastCart));
L.tCode=("食券-"+String(L.hb3.tickets.length+1).padStart(3,"0"));
L.hb3.tickets.unshift({id:uid("tk"),code:L.tCode,amount:L.tAmt,
    status:"未使用",time:nowT(),
    items:S.fastCart.map(function(i){return i.name+"×"+i.qty}).join("、")});
S.fastCart=[];
log("餐券",L.tCode+" "+money(L.tAmt));
save();
render();
toast("餐券 "+L.tCode+" 已发行 "+money(L.tAmt));
return null
}
function __fsh2630(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2631];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2633(L){
L.tk=(ensureHabits().tickets.filter(function(t){return t.id===L.id})[0]);
if(L.tk){L.tk.status="已核销";log("餐券核销",L.tk.code+" "+money(L.tk.amount));
    save();render();toast(L.tk.code+" 已核销，出餐")}
return null
}
function __fsh2632(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2633];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2635(L){
L.hb4=(ensureHabits());
L.rateEl=(document.getElementById("habit-tax-rate"));
L.hb4.taxRate=parseFloat(L.rateEl?L.rateEl.value:L.hb4.taxRate)||0;
S.fastCart=S.fastCart.filter(function(i){
    return i.name.indexOf("税费")!==0});
L.taxAmt=(Math.round(habitBaseTotal()*L.hb4.taxRate)/100);
if(L.taxAmt>0)S.fastCart.push({key:uid("i"),dishId:"",
    name:"税费 Tax "+L.hb4.taxRate+"%",price:L.taxAmt,qty:1,note:"",status:"new"});
save();
render();
toast("税费 "+money(L.taxAmt)+" 已加入");
return null
}
function __fsh2634(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2635];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2637(L){
L.hb5=(ensureHabits());
L.hb5.tipPct=parseInt(L.el.getAttribute("data-v"),10)||18;
S.fastCart=S.fastCart.filter(function(i){
    return i.name.indexOf("小费")!==0});
L.tipAmt=(Math.round(habitBaseTotal()*L.hb5.tipPct)/100);
if(L.tipAmt>0)S.fastCart.push({key:uid("i"),dishId:"",
    name:"小费 Tip "+L.hb5.tipPct+"%",price:L.tipAmt,qty:1,note:"",status:"new"});
save();
render();
toast("小费 "+L.hb5.tipPct+"% "+money(L.tipAmt)+" 已加入");
return null
}
function __fsh2636(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2637];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2639(L){
ensureHabits().splitN=parseInt(L.el.getAttribute("data-v"),10)||2;
save();
render();
return null
}
function __fsh2638(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2639];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2641(L){
L._go=(orderOf(L.ctx));L._gi=(L._go.filter(function(i){return i.key===L.el.getAttribute("data-k")})[0]);
if(L._gi&&!isGiftItem(L._gi)){
    L.__up._gAmt=(Math.round((orderGiftTotal(L._go)+(L._gi.price||0)*(L._gi.qty||0))*100)/100);
    L.__up._gMsg=(limitCheck("giftAmt",L.__up._gAmt,"赠菜"));
    if(L.__up._gMsg){L.__up._gk=(L._gi.key);L.__up._gctx=(L.ctx);
     supAuthModal("赠菜超限",L.__up._gMsg+"。本单赠菜合计 "+money(L.__up._gAmt),
      function(){authLog("赠菜超限","本单赠菜合计 "+money(L.__up._gAmt));doGiftDish(L.__up._gctx,L.__up._gk)});
     return null}}
doGiftDish(L.ctx,L.el.getAttribute("data-k"));
if(L.el.getAttribute("data-from")==="gift-list"){
    L.__up._glb=(document.querySelector('[data-act="gift-list"]'));if(L.__up._glb)L.__up._glb.click()}
return null
}
function __fsh2640(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2641];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2643(L){
if(!L.t)return null
L.gis=((L.t.order||[]).filter(function(i){return i.status!=="returned"
    &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee}));
L._giftSel=(cartSelKeys(L.t));
if(L._giftSel.length){L.__up._gis2=(L.gis.filter(function(i){return L._giftSel.indexOf(i.key)>=0}));
    if(L.__up._gis2.length)L.gis=L.__up._gis2}
if(!L.gis.length){toast("本桌没有可赠的菜");return null}
showModal("<h2>赠菜 · "+esc(tableLabel(L.t))+"</h2>"
    +'<p class="muted">'+(L._giftSel.length?'已勾选：'+cartMixText(L.gis)+'。':'')
    +'待下单、已下单、已上菜都能赠菜，已下单赠菜后厨照做、账单不收费；已退菜不在这里</p>'
    +L.gis.map(function(i){return '<div class="row" style="padding:8px 0;border-bottom:1px solid #e5d9bd"><b class="grow">'+esc(i.name)+'</b><span class="muted">x'+i.qty+" · "+cartStateText(i)+'</span><span class="money">'+money(i.price*i.qty)+'</span><button class="btn" data-act="gift" data-from="gift-list" data-ctx="table" data-k="'+esc(i.key)+'">'+(isGiftItem(i)?"取消赠菜":"赠菜")+'</button></div>'}).join("")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
return null
}
function __fsh2642(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2643];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2645(L){
L._rs=($("#fastSearch"));
if(L._rs){L._rs.focus();L._rs.select()}
toast("扫码枪扫商品条码，或输条码回车");
return null
}
function __fsh2644(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2645];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2647(L){
L._rw=($("#mo-ret-grams"));
if(L._rw){L._rw.focus();L._rw.select();L._rw.scrollIntoView({block:"center"})}else toast("先选称重商品");
return null
}
function __fsh2646(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2647];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2649(L){
L._bp=(modeCfg().bagPrice==null?0.5:+modeCfg().bagPrice);
moAddItem(S.fastCart,"购物袋",L._bp,1,"购物袋");
save();
render();
toast("购物袋 "+money(L._bp)+" 已加入");
return null
}
function __fsh2648(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2649];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2651(L){
L._hi=(S.fastCart.filter(function(i){return i.status!=="returned"&&i.name!=="购物袋"}).slice(-1)[0]);
if(!L._hi){toast("先扫一件要加热的商品");return null}
if((L._hi.note||"").indexOf("加热")<0)L._hi.note=((L._hi.note||"")+" 加热").trim();
save();
render();
toast(L._hi.name+" 已标记加热");
return null
}
function __fsh2650(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2651];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2653(L){
showModal("<h2>查价</h2>"
   +'<div class="row"><input id="retail-price-q" class="grow" placeholder="扫条码或输商品名">'
   +'<button class="btn pri big" data-act="retail-price-go">查价</button></div>'
   +'<div id="retail-price-r" style="margin-top:12px"></div>'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
L._rp=($("#retail-price-q"));
if(L._rp)L._rp.focus()
return null
}
function __fsh2652(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2653];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2655(L){
L._q=((($("#retail-price-q")||{}).value||"").trim());
L._d=(S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===L._q})[0]
    ||S.dishes.filter(function(x){return x.name.indexOf(L._q)>=0})[0]);
L._r=($("#retail-price-r"));
if(L._r)L._r.innerHTML=L._d?'<div class="info-grid"><div><span>商品</span><b>'+esc(L._d.name)+'</b></div>'
    +'<div><span>零售价</span><b>'+money(L._d.price)+'</b></div>'
    +'<div><span>会员价</span><b>'+((L._d.member||L._d.memberPrice)?money(L._d.member||L._d.memberPrice):"—")+'</b></div>'
    +'<div><span>条码</span><b>'+esc(L._d.barcode||"未绑")+'</b></div></div>'
    :'<p class="muted">没找到这个商品</p>';
return null
}
function __fsh2654(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2655];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2657(L){
L._lb=((S.bills||[])[0]);
if(L._lb)receiptModal(L._lb);else toast("还没有已结账小票");
return null
}
function __fsh2656(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2657];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2659(L){
couponVerifyFromInput("checkout","手动输入");
return null
}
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
function __fsh2555(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2556];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2558(L){
if(!S.brand)S.brand={name:"",font:"serif"};
S.brand.textAnim=L.el.getAttribute("data-v")||"none";
applyBrand();
save();
render();
toast(S.brand.textAnim==="none"?"文字动画已关闭":"文字动画已开启并保存");
return null
}
function __fsh2557(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2558];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2560(L){
if(!S.brand)S.brand={name:"",font:"serif"};
S.brand.textTplSize=100;
applyBrand();
save();
render();
return null
}
function __fsh2559(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2560];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2562(L){
L.fc=(L.el.closest(".card.fold-card"));
if(L.fc)setFold(L.fc,L.fc.classList.contains("fold-closed"));
return null
}
function __fsh2561(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2562];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2564(L){
L._fsel=((window._foldCatSel||{})[view]);
$$("#view .card.fold-card").forEach(function(c){
    if(L.act==="fold-all"&&L._fsel&&c._foldCat===L._fsel)c.style.display="";
    setFold(c,L.act==="fold-all")});
return null
}
function __fsh2563(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2564];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2566(L){
ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
S.mktExtra.claimWd=$("#mx-claim-wd").value.trim();
S.mktExtra.claimLimit=parseInt($("#mx-claim-limit").value,10)||0;
S.mktExtra.accTh=parseFloat($("#mx-acc-th").value)||0;
S.mktExtra.accCoupon=$("#mx-acc-coupon").value;
S.mktExtra.swapDish=$("#mx-swap-dish").value;
S.mktExtra.swapPrice=parseFloat($("#mx-swap-price").value)||0;
S.mktExtra.swapTh=parseFloat($("#mx-swap-th").value)||0;
S.mktExtra.autoDish=$("#mx-auto-dish").value;
S.mktExtra.autoMode=$("#mx-auto-mode").value;
S.mktExtra.autoReducible=$("#mx-auto-reducible").checked;
S.mktExtra.bestCoupon=$("#mx-best-coupon").checked;
save();
render();
revealId("mktCouponOps");
toast("已保存");
return null
}
function __fsh2565(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2566];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2568(L){
ensureMarketingCfg();
S.mktRules={stackMember:$("#mr-stack-member").checked,
stackCoupon:$("#mr-stack-coupon").checked,stackGroup:$("#mr-stack-group").checked,
stackAsset:!$("#mr-stack-asset")||$("#mr-stack-asset").checked,
stackDish:!$("#mr-stack-dish")||$("#mr-stack-dish").checked,
budgetWarn:$("#mr-budget-warn").checked,autoOnline:$("#mr-auto").checked,
maxOff:parseFloat($("#mr-maxoff").value)||0,
remindDays:parseInt($("#mr-remind").value,10)||3};
$$(".mr-chan").forEach(function(el){S.mktChannels[el.getAttribute("data-c")]=el.checked});
log("活动规则设置","叠加会员"+(S.mktRules.stackMember?"可":"否")+" 叠加券"+(S.mktRules.stackCoupon?"可":"否"));
render();
toast("活动规则已保存");
return null
}
function __fsh2567(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2568];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2570(L){
ensureMarketingCfg();
L.mcsv=("活动名,分类,类型,状态,参与次数,领取发放,售卖,累计让利,带动营收,预算,剩余限量,规则\n"
+S.promos.map(function(p){return[p.name,promoCat(p),p.type,promoActiveNow(p)?"已启用·进行中":p.on?"已启用·未生效":"已关闭",
p.used||0,p.claimed||0,p.sold||0,p.discountTotal||0,p.revenue||0,p.budget||0,
promoStockLeft(p)===null?"不限":promoStockLeft(p),promoRuleText(p)].map(function(v){
return csvCell(v)}).join(",")}).join("\n")
+"\n\n优惠券,类型,库存,已发,已用\n"
+S.coupons.map(function(c){return[c.name,c.type,c.stock,c.issued,c.used].map(csvCell).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.mcsv,"营销活动报表-"+today()+".xlsx");
toast("活动报表已导出");
return null
}
function __fsh2569(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2570];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2572(L){
document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=true});
mpgSelCount();
return null
}
function __fsh2571(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2572];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2574(L){
document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=false});
mpgSelCount();
return null
}
function __fsh2573(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2576(L){
document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=!x.checked});
mpgSelCount();
return null
}
function __fsh2575(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2576];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2578(L){
L.on=(L.act==="mpg-cat-all");
document.querySelectorAll("#mpg-dish-list label[data-mpg-cat]").forEach(function(l){
    if(l.getAttribute("data-mpg-cat")===L.el.getAttribute("data-v"))l.querySelector(".mpg-dish").checked=L.on});
mpgSelCount();
return null
}
function __fsh2577(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2578];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2580(L){
L.q2=(((document.getElementById("mpg-search")||{}).value||"").trim());
document.querySelectorAll("#mpg-dish-list label[data-mpg-name]").forEach(function(l){
    if(!L.q2||l.getAttribute("data-mpg-name").indexOf(L.q2)>=0)l.querySelector(".mpg-dish").checked=true});
mpgSelCount();
toast("搜到的菜已全勾上，点保存勾选生效");
return null
}
function __fsh2579(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2580];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2582(L){
L.ge=(mpGroups().filter(function(g){return g.id===L.id})[0]);
if(!L.ge)return null
L.ge.dishIds=[...document.querySelectorAll(".mpg-dish:checked")].map(function(x){return x.value});
log("会员价分组",L.ge.name+" 打折菜 "+L.ge.dishIds.length+" 道");
save();
render();
revealId("memberPrice");
toast(L.ge.name+" 已保存："+L.ge.dishIds.length+" 道菜按 "+L.ge.rate+" 折，没勾的用原会员价");
return null
}
function __fsh2581(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2582];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2584(L){
readMiniDecor();
L._t=(miniTextCfg());L._v=(L.el.getAttribute("data-v"));
if(L.act==="mt-tab")L._t.tab=L._v;else if(L.act==="mt-sub")L._t.sub=L._v;
   else if(L.act==="mt-cat")L._t.cat=L._v;else if(L.act==="mt-font")L._t.font=L._v;
   else if(L.act==="mt-align")L._t.align=L._v;else if(L.act==="mt-animkind")L._t.animKind=L._v;
   else if(L.act==="mt-anim")L._t.anim=L._v;else if(L.act==="mt-phrase")L._t.text=L._v;
save();
render();
decorStay();
miniPhoneRefresh();
return null
}
function __fsh2583(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2584];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2586(L){
readMiniDecor();
L._t2=(miniTextCfg());
if(L.act==="mt-bold")L._t2.bold=!L._t2.bold;else L._t2.italic=!L._t2.italic;
save();
render();
decorStay();
miniPhoneRefresh();
return null
}
function __fsh2585(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2586];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2588(L){
readMiniDecor();
L._t3=(miniTextCfg());
L._fl=([["#b8860b","#fff3cf"],["#a4001d","#ffe9a8"],["#d6336c","#ffe3ee"],["#0b7285","#d3f9f5"],["#5f3dc4","#e5dbff"],["#191b20","#ffffff"]]);
L._f=(L._fl[parseInt(L.el.getAttribute("data-v"),10)||0]);
L._t3.color=L._f[0];
L._t3.bg=L._f[1];
L._t3.bgOn=true;
L._t3.glowOn=true;
L._t3.glow=L._f[0];
save();
render();
decorStay();
miniPhoneRefresh();
return null
}
function __fsh2587(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2588];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2590(L){
readMiniDecor();
L._t4=(miniTextCfg());
L._cols=(["#7a1f1f","#b8860b","#0b7285","#d6336c","#5f3dc4","#191b20"]);
L._t4.color=L._cols[parseInt(L.el.getAttribute("data-v"),10)||0];
L._t4.text=L._t4.cat+" · "+(ensureMiniDecor().bannerTitle||"今日招牌");
save();
render();
decorStay();
miniPhoneRefresh();
toast("已套用"+L._t4.cat+"模板");
return null
}
function __fsh2589(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2590];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2592(L){
readMiniDecor();
L._t5=(miniTextCfg());
if(L._t5.fav.indexOf(L._t5.anim)<0)L._t5.fav.push(L._t5.anim);
save();
render();
decorStay();
toast("已收藏动画："+L._t5.anim);
return null
}
function __fsh2591(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2592];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2594(L){
if(L.el.getAttribute("data-anchor")==="assistantGuide"){
    renderGlobalResults("");
    L.__up.gsA=($("#globalSearch"));if(L.__up.gsA)L.__up.gsA.value="";
    assistantGuideModal();return null}
if(L.el.getAttribute("data-anchor")==="upgradeModal"){
    renderGlobalResults("");
    L.__up.gsU=($("#globalSearch"));if(L.__up.gsU)L.__up.gsU.value="";
    openUpgradeModal();return null}
L.gKind=(L.el.getAttribute("data-kind"));L.gQ=(L.el.getAttribute("data-q")||"");
view=L.el.getAttribute("data-v");
if(view==="supply"){view="group";grpTab="supply"}
if(view!=="biz"){curTable=null;mergeMode="";mergeSel=[]}
if(L.gKind==="dish"){dishQ=L.gQ;catF=""}
if(L.gKind==="member")memSearchQ=L.gQ;
if(L.gKind==="stock"){stockQ=L.gQ;stockCat="全部";stockStatus="全部"}
renderGlobalResults("");
L.gsInput=($("#globalSearch"));
if(L.gsInput)L.gsInput.value="";
L.gAnchor=(L.el.getAttribute("data-anchor"));
}
function __fsc2595(L){
if(L.gAnchor&&L.gAnchor.indexOf("stk")===0)stockTab=stockTabOf(L.gAnchor);
if(L.gKind==="stock")stockTab="list";
render();
viewTop();
if(L.gAnchor)setTimeout(function(){
    var ga=document.getElementById(L.gAnchor);
    if(ga){expandFoldAncestors(ga);ga.scrollIntoView({block:"start"})}},60);
if(L.gKind==="member")setTimeout(function(){
    var ml=document.getElementById("memberList");
    if(ml)ml.scrollIntoView({block:"start"})},60);
if(L.gKind==="dish")toast("菜品「"+L.gQ+"」已带到营业点菜搜索");
if(L.gKind==="stock")toast("库存「"+L.gQ+"」已筛选");
return null
}
function __fsh2593(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2594,__fsc2595];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2597(L){
L.wasDraft=(!!(preOrderCtx&&preOrderCtx.draft));L.pr=(L.wasDraft?null:preRes());
L.fromBiz=(!!(preOrderCtx&&preOrderCtx.from==="biz"));
if(L.pr){syncPreOrder(L.pr);log("预点菜",L.pr.name+" "+L.pr.table+" "+(L.pr.preOrder||"无")+" "+money(L.pr.preAmount))}
preOrderCtx=null;
if(L.fromBiz&&L.pr){view="biz";render();
   reservedInfoModal(S.tables.filter(function(x){return x.name===L.pr.table})[0]||null,L.pr)}
  else render();
L.backEl=(document.getElementById(L.wasDraft?"resNew":"resMap"));
if(L.backEl)L.backEl.scrollIntoView({block:"start"});
toast(L.wasDraft?(rvDraftPre.length?"已预点 "+preOrderText(rvDraftPre)+" · "+money(orderTotal(rvDraftPre))+"，点添加预订一起保存":"还没预点菜")
   :L.pr?L.pr.table+" "+L.pr.name+" 预点菜已保存："+(L.pr.preOrder||"无")+(L.pr.preAmount?" · "+money(L.pr.preAmount):""):"已返回预订");
return null
}
function __fsh2596(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2597];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2599(L){
L.pcItems=(preItems());
L.pcItems.length=0;
if(preRes())syncPreOrder(preRes());
render();
toast("预点菜已清空");
return null
}
function __fsh2598(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2599];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2601(L){
captureRvForm();
rvDraftPre=[];
render();
L.dcEl=(document.getElementById("resNew"));
if(L.dcEl)L.dcEl.scrollIntoView({block:"start"});
toast("预点菜已清空");
return null
}
function __fsh2600(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2601];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2603(L){
L.pnr=(preRes());
if(!L.pnr)return null
rvDraftForm=Object.assign({},rvDraftForm||{},{table:L.pnr.table,date:resDate});
preOrderCtx=null;
render();
L.pnEl=(document.getElementById("resNew"));
if(L.pnEl)L.pnEl.scrollIntoView({block:"start"});
toast(L.pnr.table+" 再加一单：填客人时间，别和 "+L.pnr.time+" 那单撞上");
return null
}
function __fsh2602(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2603];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2605(L){
window._calQuickDate=L.el.getAttribute("data-date");
render();
return null
}
function __fsh2604(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2605];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2607(L){
resDate=L.el.getAttribute("data-date");
resMonth=resDate.slice(0,7);
render();
return null
}
function __fsh2606(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2607];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2609(L){
window._resPeriod=L.el.getAttribute("data-v");
window._resSlot=null;
render();
return null
}
function __fsh2608(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2609];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2611(L){
window._resSlot=L.el.getAttribute("data-v");
window._resSlotDate=resDate;
rvDraftForm=Object.assign({},rvDraftForm||{},{date:resDate,time:window._resSlot});
render();
toast("已选 "+resDate+" "+window._resSlot+"，点新增预订填客人");
return null
}
function __fsh2610(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2611];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2613(L){
L._pr=(resPeriods().filter(function(x){return x.id===window._resPeriod})[0]);
L._t=((window._resSlot&&window._resSlotDate===resDate)?window._resSlot
    :(L._pr?resSlots(L._pr)[0]:"18:30"));
window._resSlot=L._t;
window._resSlotDate=resDate;
rvDraftForm=Object.assign({},rvDraftForm||{},{date:resDate,time:L._t});
window._resGroupOpen="日常预订";
window._resSel="resNew";
render();
setTimeout(function(){var nb=document.getElementById("resNew");
    if(nb)nb.scrollIntoView({behavior:"smooth",block:"start"});
    var nm=document.getElementById("rv-name");if(nm)nm.focus()},60);
return null
}
function __fsh2612(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2613];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2615(L){
resDate=localToday();
resMonth=resDate.slice(0,7);
render();
return null
}
function __fsh2614(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2615];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2617(L){
L.cm=(new Date(parseInt(resMonth.slice(0,4),10),
   parseInt(resMonth.slice(5,7),10)-1+(L.act==="cal-next"?1:-1),1));
resMonth=L.cm.getFullYear()+"-"+String(L.cm.getMonth()+1).padStart(2,"0");
render();
return null
}
function __fsh2616(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2617];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2619(L){
ensureMemberCfg();
S.memberCardSchemes.push({id:uid("sc"),name:"新会员卡方案",
    level:memberLevelsSorted()[0].name,price:0,giftCoupon:0,
    giftThreshold:0,giftPoints:0,giftBalance:0,on:false});
render();
toast("已新增方案，填好赠送内容再启用");
return null
}
function __fsh2618(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2619];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2621(L){
ensureMemberCfg();
L.sct=(S.memberCardSchemes.filter(function(x){return x.id===L.id})[0]);
if(L.sct){L.sct.on=!L.sct.on;log("会员卡方案",(L.sct.on?"启用 ":"关闭 ")+L.sct.name);
    render();toast(L.sct.name+(L.sct.on?" 已启用，办会员自动送":" 已关闭"))}
return null
}
function __fsh2620(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2621];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2623(L){
ensureMemberCfg();
L.scs=(S.memberCardSchemes.filter(function(x){return x.id===L.id})[0]);
if(L.scs){L.__up.gv=(function(k){var e=document.getElementById("sc-"+k+"-"+L.id);
      return e?e.value:""});
    L.scs.name=L.__up.gv("name")||L.scs.name;L.scs.level=L.__up.gv("level")||L.scs.level;
    L.scs.price=parseFloat(L.__up.gv("price"))||0;
    L.scs.giftCoupon=parseFloat(L.__up.gv("coupon"))||0;
    L.scs.giftThreshold=parseFloat(L.__up.gv("th"))||0;
    L.scs.giftPoints=parseInt(L.__up.gv("points"),10)||0;
    L.scs.giftBalance=parseFloat(L.__up.gv("balance"))||0;
    render();toast("会员卡方案已保存")}
return null
}
function __fsh2622(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2623];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2625(L){
ensureMemberCfg();
S.memberCardSchemes=S.memberCardSchemes.filter(function(x){return x.id!==L.id});
render();
toast("方案已删除");
return null
}
function __fsh2624(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc2625];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMktDecorAct=Object.create(null);
__T_handleMktDecorAct["text-tpl"]=function(Lup,act,el,id,ctx,t,e){return __fsh2547(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tpl-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh2549(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tt-tab"]=function(Lup,act,el,id,ctx,t,e){return __fsh2551(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tt-font"]=function(Lup,act,el,id,ctx,t,e){return __fsh2553(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tt-style"]=function(Lup,act,el,id,ctx,t,e){return __fsh2555(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tt-anim"]=function(Lup,act,el,id,ctx,t,e){return __fsh2557(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["text-tpl-size-reset"]=function(Lup,act,el,id,ctx,t,e){return __fsh2559(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["fold-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2561(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMktDecorAct["fold-none"]=function(Lup,act,el,id,ctx,t,e){return __fsh2563(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mkt-extra-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2565(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mkt-rules-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2567(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mkt-export"]=function(Lup,act,el,id,ctx,t,e){return __fsh2569(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh2571(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-none"]=function(Lup,act,el,id,ctx,t,e){return __fsh2573(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-invert"]=function(Lup,act,el,id,ctx,t,e){return __fsh2575(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-cat-none"]=function(Lup,act,el,id,ctx,t,e){return __fsh2577(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMktDecorAct["mpg-search-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh2579(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mpg-dishes-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2581(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-phrase"]=function(Lup,act,el,id,ctx,t,e){return __fsh2583(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-italic"]=function(Lup,act,el,id,ctx,t,e){return __fsh2585(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-flower"]=function(Lup,act,el,id,ctx,t,e){return __fsh2587(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-tpl"]=function(Lup,act,el,id,ctx,t,e){return __fsh2589(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["mt-fav"]=function(Lup,act,el,id,ctx,t,e){return __fsh2591(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["global-go"]=function(Lup,act,el,id,ctx,t,e){return __fsh2593(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMktDecorAct["pre-back"]=function(Lup,act,el,id,ctx,t,e){return __fsh2596(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["pre-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2598(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["pre-draft-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh2600(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["pre-new-res"]=function(Lup,act,el,id,ctx,t,e){return __fsh2602(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-quick"]=function(Lup,act,el,id,ctx,t,e){return __fsh2604(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-day"]=function(Lup,act,el,id,ctx,t,e){return __fsh2606(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-period"]=function(Lup,act,el,id,ctx,t,e){return __fsh2608(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-slot"]=function(Lup,act,el,id,ctx,t,e){return __fsh2610(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleMktDecorAct["cal-new-at"]=function(Lup,act,el,id,ctx,t,e){return __fsh2612(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-today"]=function(Lup,act,el,id,ctx,t,e){return __fsh2614(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["cal-next"]=function(Lup,act,el,id,ctx,t,e){return __fsh2616(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["scheme-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh2618(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["scheme-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh2620(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["scheme-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh2622(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["scheme-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh2624(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleMktDecorAct["fold-all"]=__T_handleMktDecorAct["fold-none"];
__T_handleMktDecorAct["mpg-cat-all"]=__T_handleMktDecorAct["mpg-cat-none"];__T_handleMktDecorAct["mt-tab"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-sub"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-cat"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-font"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-align"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-animkind"]=__T_handleMktDecorAct["mt-phrase"];__T_handleMktDecorAct["mt-anim"]=__T_handleMktDecorAct["mt-phrase"];
__T_handleMktDecorAct["mt-bold"]=__T_handleMktDecorAct["mt-italic"];__T_handleMktDecorAct["cal-prev"]=__T_handleMktDecorAct["cal-next"];
function handleMktDecorAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleMktDecorAct,L.act)?__T_handleMktDecorAct[L.act]:__T_handleMktDecorAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
