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
