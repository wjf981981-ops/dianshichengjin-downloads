/* split-deep2: modules/cashier/22-actions-c.js 第2-768行 (part 1/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 点食成金主脚本模块 22-actions-c.js：动作分发C(装修~分类沽清)（原 index.html 59166-61938 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* 巨型事件分发拆分第二轮：界面装修模块动作（原 switch 内分支原样搬出） */
function handleDecorUiAct(act,el,id,ctx,t,e){
 switch(act){
 case "hero-reset":{if(!S.theme)S.theme={};
   S.theme.hero={show:heroCfg().show!==false,bg:"#F5EFE6",fg:"#191b20",scale:100,w:100};S.theme.userColor20261219=1;S.theme.beigeFix20261219v2=1;
   save();render();toast("店名块已恢复默认米色");break}
 case "lp-emoji":{var lpr=loginProfile();if(!lpr)break;
   lpr.emoji=el.getAttribute("data-v")||"";
   $$("#modalBox [data-act='lp-emoji']").forEach(function(b){
    b.classList.toggle("on",b===el)});
   lpPreviewRefresh();renderLoginChip();save();break}
 case "lp-emoji-custom":{var lpr2=loginProfile();if(!lpr2)break;
   var le=($("#lp-emoji-custom").value||"").trim();
   if(!le){toast("先输入表情");break}
   lpr2.emoji=le;lpPreviewRefresh();renderLoginChip();save();
   toast("表情已设为 "+le);break}
 case "lp-avatar-clear":{var lpr3=loginProfile();if(!lpr3)break;
   lpr3.avatar="";lpPreviewRefresh();renderLoginChip();save();
   toast("头像已去掉");break}
 case "lp-save":{var lpr4=loginProfile();if(!lpr4)break;
   lpr4.name=($("#lp-name").value||"").trim();
   lpr4.font=$("#lp-font").value;lpr4.fx=$("#lp-fx").value;
   lpr4.color=$("#lp-color").value;
   lpr4.size=parseInt($("#lp-size").value,10)||24;
   flushSave();closeModal();renderLoginChip();render();
   toast("登录人已保存："+loginPersonName());break}
 case "fab-restore":{document.body.classList.remove("fab-min");if(S.theme&&S.theme.catMode==="off"){S.theme.catMode="auto";applyCat();save()}aiServiceModal();break}
 case "mini-jump":{
   var mj=document.getElementById("miniOrderCard");
   if(mj)mj.scrollIntoView({block:"start",behavior:"smooth"});break}
 case "mini-save":{
   var moLink=($("#mo-link").value||"").trim();
   var moApp=($("#mo-appid").value||"").trim();
   if(moLink&&!/^https?:\/\//i.test(moLink)&&!/^pages\//.test(moLink)){
    toast("扫码点餐链接要填 http/https 链接或小程序页面路径");break}
   if(moApp&&!/^wx[0-9a-f]{16}$/i.test(moApp)){
    toast("小程序 AppID 格式不对，应是 wx 开头 18 位");break}
   var mo1=ensureMiniOrder();
   mo1.enabled=$("#mo-enabled").checked;
   mo1.name=($("#mo-name").value||"").trim();
   mo1.autoOpen=$("#mo-auto-open").checked;
   mo1.payFirst=$("#mo-pay-first").checked;
   mo1.allowAdd=$("#mo-allow-add").checked;
   mo1.allowCall=$("#mo-allow-call").checked;
   S.wechat.miniAppId=($("#mo-appid").value||"").trim();
   if(($("#mo-secret").value||"").trim())S.wechat.miniSecret=($("#mo-secret").value||"").trim();
   S.store.orderLink=($("#mo-link").value||"").trim();
   log("扫码小程序设置",(mo1.enabled?"已启用（未验证开通）":"已关闭")
    +(S.wechat.miniAppId?" · AppID "+S.wechat.miniAppId:""));
   save();render();
   toast(mo1.enabled?"扫码点餐小程序设置已保存":"扫码点餐小程序已关闭");break}
 case "mini-check":{
   var mo2=ensureMiniOrder();
   var checks=[
    ["小程序开关",mo2.enabled],
    ["小程序 AppID",/^wx[0-9a-f]{16}$/i.test(S.wechat.miniAppId||"")],
    ["小程序密钥",(S.wechat.miniSecret||"").length>=16],
    ["扫码点餐链接",!!S.store.orderLink],
    ["桌台数量",S.tables.length>0]];
   var okN=checks.filter(function(c){return c[1]}).length;
   showModal('<h2>扫码点餐小程序检测</h2><div class="upgrade-status">'
    +checks.map(function(c){
      return (c[1]?"✓ ":"✗ ")+c[0]}).join("<br>")
    +'<br><b>'+okN+" / "+checks.length+" 项就绪</b>"
    +(okN===checks.length?"，配置已填齐；还需小程序发布上线并接通云端中继，客人扫桌码才能真下单到收银台。":"，补齐打叉项再生成桌码。")
    +'</div><div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="tq-jump-close">去生成桌码</button></div>');
   break}
 case "tbl-pick-open":tablePickModal(el.getAttribute("data-m"));break;
 case "tbl-pick-card":{var pm2=el.getAttribute("data-m"),ptb=tableById(id);
   if(!ptb)break;
   if(el.getAttribute("aria-disabled")==="true"){
    toast(ptb.link?ptb.name+" 已联台，先解除联台再选"
     :pm2==="link"?ptb.name+" 已预订，不能联台"
     :pm2==="clear"?ptb.name+" 是空闲桌，不用清台"
     :(pm2==="checkout"||pm2==="prebill")?ptb.name+" 不在营业中，选营业中的桌"
     :ptb.name+" 不在营业中，"+(pm2==="merge"?"并台":pm2==="split"?"拆台":"结账")+"选营业中的桌");
    break}
   if(pm2==="merge"||pm2==="link"){
    var si2=tblPickSel.indexOf(id);
    if(si2>=0)tblPickSel.splice(si2,1);else tblPickSel.push(id);
    tablePickModalKeep(pm2);break}
   closeModal();tablePickAction(pm2,ptb);break}
 case "tbl-pick-ok":{var pm3=el.getAttribute("data-m");
   if(tblPickSel.length<2){toast("至少选 2 桌");break}
   mergeMode=pm3;mergeSel=tblPickSel.slice();tblPickSel=[];
   closeModal();
   var okBtn=document.createElement("button");
   okBtn.setAttribute("data-act","table-mode-ok");
   document.body.appendChild(okBtn);okBtn.click();okBtn.remove();
   break}
 case "mini-icon-open":{readMiniDecor();showModal(miniIconPickerHtml(),true);break}
 case "mini-icon-pick":{readMiniDecor();var _d=ensureMiniDecor();
   _d.style=decorStyleNorm(_d.style);_d.style.floatBtn.icon=el.getAttribute("data-v");
   _d.style.floatBtn.img="";_d.style.floatBtn.on=true;
   save();closeModal();render();decorStay();
   scheduleMiniAutoPublish();toast("图标已换，右边预览已更新");break}
 case "mini-tutor-go":{var _tg=["miniBindCard","miniDecorCard","miniDecorCard","miniFeatCard","miniBindCard","miniTableQrCard"];
   window._miniTutorStep=parseInt(el.getAttribute("data-v"),10)||0;
   miniappApplyCat(_tg[window._miniTutorStep]);break}
 case "mini-tutor-prev":{window._miniTutorStep=Math.max(0,(window._miniTutorStep||0)-1);render();break}
 case "mini-tutor-next":{var _tn=["miniBindCard","miniDecorCard","miniDecorCard","miniFeatCard","miniBindCard","miniTableQrCard"];
   var _cur=Math.min(5,Math.max(0,window._miniTutorStep||0));
   if(_cur>=5){miniappApplyCat("miniTableQrCard");break}
   window._miniTutorStep=_cur+1;miniappApplyCat(_tn[_cur+1]);
   toast("第 "+(_cur+2)+" 步");break}
 case "custom-text-save":{ensureCustomText();
   var sn2=$("#br-name")?($("#br-name").value||"").trim():"";
   if(sn2)syncBrandStoreName(sn2);
   var bn=($("#txt-brand").value||"").trim();
   if(bn){if(!S.sysBrand)S.sysBrand={name:bn,sub:"收银点餐系统"};
    S.sysBrand.name=bn}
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
   applyBrand();save();render();toast("品牌个性化已保存");break}
 case "custom-text-reset":
   S.customLabels={modules:{},buttons:{}};
   applyBrand();save();render();toast("已恢复默认文字");break;
 case "top-edit":jigEnter("top");viewTop();toast("顶部菜单抖动中：按住拖动换位置，拖右下角改大小");break;
 case "top-reset":S.topLayout={order:[],sizes:{}};applyTopLayout();save();toast("顶部菜单已恢复默认");break;
 case "plan-save":{
   var p=netPlan();
   p.storeVlan=$("#plan-store-vlan").value.trim()||p.storeVlan;
   p.storeSubnet=$("#plan-store-subnet").value.trim()||p.storeSubnet;
   p.storeGateway=$("#plan-store-gateway").value.trim()||p.storeGateway;
   p.storeSsid=$("#plan-store-ssid").value.trim()||p.storeSsid;
   p.storeDhcpStart=parseInt($("#plan-store-dhcp-start").value,10)||p.storeDhcpStart;
   p.storeDhcpEnd=parseInt($("#plan-store-dhcp-end").value,10)||p.storeDhcpEnd;
   p.guestVlan=$("#plan-guest-vlan").value.trim()||p.guestVlan;
   p.guestSubnet=$("#plan-guest-subnet").value.trim()||p.guestSubnet;
   p.guestGateway=$("#plan-guest-gateway").value.trim()||p.guestGateway;
   p.guestSsid=$("#plan-guest-ssid").value.trim()||p.guestSsid;
   p.guestDhcpStart=parseInt($("#plan-guest-dhcp-start").value,10)||p.guestDhcpStart;
   p.guestDhcpEnd=parseInt($("#plan-guest-dhcp-end").value,10)||p.guestDhcpEnd;
   p.guestIsolation=$("#plan-guest-isolation").checked;
   p.camVlan=$("#plan-cam-vlan").value.trim()||p.camVlan;
   p.camSubnet=$("#plan-cam-subnet").value.trim()||p.camSubnet;
   p.camGateway=$("#plan-cam-gateway").value.trim()||p.camGateway;
   p.camDhcpStart=parseInt($("#plan-cam-dhcp-start").value,10)||p.camDhcpStart;
   p.camDhcpEnd=parseInt($("#plan-cam-dhcp-end").value,10)||p.camDhcpEnd;
   save();render();toast("网段规划已保存");break}
 case "plan-auto":{
   var p2=netPlan();
   var usedSegs={};
   allDeviceIps().forEach(function(d){usedSegs[segOf(d.ip)]=true});
   var storeSeg=subnetSeg(p2.storeSubnet)||"192.168.1";
   p2.storeSubnet=storeSeg+".0/24";p2.storeGateway=storeSeg+".1";
   if(String(p2.storeVlan)===String(p2.guestVlan))
    p2.guestVlan=parseInt(p2.storeVlan,10)+10||20;
   var guestSeg=subnetSeg(p2.guestSubnet);
   if(!guestSeg||guestSeg===storeSeg||usedSegs[guestSeg]){
    var base=storeSeg.split(".");
    for(var cand=20;cand<=250;cand+=10){
     var seg=base[0]+"."+base[1]+"."+cand;
     if(seg!==storeSeg&&!usedSegs[seg]){guestSeg=seg;break}}}
   p2.guestSubnet=guestSeg+".0/24";p2.guestGateway=guestSeg+".1";
   p2.guestIsolation=true;
   var camSeg=subnetSeg(p2.camSubnet);
   if(!camSeg||camSeg===storeSeg||camSeg===guestSeg||usedSegs[camSeg]){
    var base2=storeSeg.split(".");
    for(var cand2=30;cand2<=250;cand2+=10){
     var seg2=base2[0]+"."+base2[1]+"."+cand2;
     if(seg2!==storeSeg&&seg2!==guestSeg&&!usedSegs[seg2]){
      camSeg=seg2;break}}
    if(camSeg){p2.camSubnet=camSeg+".0/24";p2.camGateway=camSeg+".1"}}
   if(String(p2.camVlan)===String(p2.storeVlan)
    ||String(p2.camVlan)===String(p2.guestVlan))p2.camVlan=30;
   save();render();
   toast("已自动规划：店面 "+p2.storeSubnet+" VLAN"+p2.storeVlan
    +"，客人 "+p2.guestSubnet+" VLAN"+p2.guestVlan
    +"，监控 "+p2.camSubnet+" VLAN"+p2.camVlan);
   break}
 case "plan-copy":{
   var cfgEl=$("#plan-config");
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(cfgEl.value).then(
     function(){toast("路由器配置说明已复制")},
     function(){cfgEl.select();toast("已选中，手动复制")});
   else{cfgEl.select();toast("已选中，手动复制")}
   break}
 case "tbl-field-up":case "tbl-field-down":{var cfgF=tableFieldsCfg(),idxF=-1;
   cfgF.forEach(function(f,i){if(f.k===el.getAttribute("data-k"))idxF=i});
   var toF=idxF+(act==="tbl-field-up"?-1:1);
   if(idxF>=0&&toF>=0&&toF<cfgF.length){
    var tmpF=cfgF[idxF];cfgF[idxF]=cfgF[toF];cfgF[toF]=tmpF;save();render()}break}
 case "glow-pick":{var gv=el.getAttribute("data-v");S.theme.glowStyle=gv;
   if(gv==="default")S.theme.shineFx=true;
   if(gv==="off")S.theme.shineFx=false;
   applyTheme();save();render();
   toast(gv==="off"?"发光特效：无，已关":gv==="default"?"已切默认流光发光"
    :"发光已切换："+((glowStyleById(gv)||[])[1]||gv));break}
 case "island-mode":{S.theme.islandMode=el.getAttribute("data-v");
   applyTheme();save();render();toast("灵动岛颜色模式已切换并保存");break}
 case "outfit-pick":{var ov=el.getAttribute("data-v");S.theme.animalOutfit=ov;
   applyCat();save();render();
   var oo=ANIMAL_OUTFITS.filter(function(x){return x[0]===ov})[0];
   toast(ov==="none"?"动物打扮已去掉":"动物已打扮："+(oo?oo[1]:ov));break}
 case "tbl-layout":{var lk=el.getAttribute("data-k"),lv=el.getAttribute("data-v");
   if(!S.theme.tableLayout)S.theme.tableLayout={};
   S.theme.tableLayout[lk]=(lk==="cols"||lk==="rows")?parseInt(lv,10)||0:lv;
   save();render();toast("桌台卡排列已保存");break}
 case "namebg-preset":nameBgCfg().preset=el.getAttribute("data-v");
   save();applyNameBg();render();break;
 case "namebg-reset":S.theme.nameBg={};save();applyNameBg();render();
   toast("用户名字背景已恢复默认");break;
 case "tbl-size-reset":{if(!S.theme.tableLayout)S.theme.tableLayout={};
   delete S.theme.tableLayout.cardW;delete S.theme.tableLayout.cardH;
   save();render();toast("桌台卡已恢复自动大小");break}
 case "tbl-font-reset":{if(!S.theme)S.theme={};S.theme.tblFont=112;
   applyTheme();save();render();toast("桌台卡字大小已恢复默认");break}
 case "tbl-bg-mode":{var bgK=el.getAttribute("data-k"),bgV=el.getAttribute("data-v");
   if(!S.theme.tableBg)S.theme.tableBg={};
   if(!S.theme.tableBg[bgK])S.theme.tableBg[bgK]={};
   S.theme.tableBg[bgK].mode=bgV;
   applyTheme();save();render();
   toast("桌台卡背景已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[bgK]||bgK)
    +" · "+({rainbow:"彩虹",solid:"单色",none:"无"}[bgV]||bgV));break}
 case "tbl-border-mode":{var bdK=el.getAttribute("data-k"),bdV=el.getAttribute("data-v");
   if(!S.theme.tableBorder)S.theme.tableBorder={};
   S.theme.tableBorder[bdK]=bdV;
   applyTheme();save();render();
   toast("桌台边框已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[bdK]||bdK)
    +" · "+({rainbow:"彩虹边",solid:"颜色边",none:"无边"}[bdV]||bdV));break}
 case "tbl-bg-all":{var bgAllV=el.getAttribute("data-v");
   if(!S.theme.tableBg)S.theme.tableBg={};
   ["free","busy","prebill","reserved","paid"].forEach(function(k){
    if(!S.theme.tableBg[k])S.theme.tableBg[k]={};
    S.theme.tableBg[k].mode=bgAllV});
   applyTheme();save();render();
   toast(bgAllV==="rainbow"?"桌台卡背景已全部彩虹":"桌台卡背景已全部单色");break}
 case "tbl-border-all":{var bdAllV=el.getAttribute("data-v");
   if(!S.theme.tableBorder)S.theme.tableBorder={};
   ["free","busy","prebill","reserved","paid"].forEach(function(k){
    S.theme.tableBorder[k]=bdAllV});
   applyTheme();save();render();
   toast(bdAllV==="rainbow"?"桌台边框已全部彩虹边":"桌台边框已全部颜色边");break}
 case "rp-logo-clear":S.store.logo="";render();toast("店标已去掉");break;
 case "rp-qr-clear":S.store.qr="";render();toast("已改回自动生成办会员二维码");break;
 case "pack-add":{ensureMemberCfg();
   var _npk={id:uid("pk"),name:"新建储值套餐",tag:"新建",amt:500,gift:30,points:500,on:false};
   S.rechargePacks.push(_npk);
   render();flushSave();revealId("pack-"+_npk.id);
   toast("已新建储值套餐（未启用），改名填好保存后再打开启用开关");break}
 case "pack-copy":{ensureMemberCfg();
  if(copyLockHit("pack:"+id))break;
  var pkc=S.rechargePacks.filter(function(x){return x.id===id})[0];if(!pkc)break;
  var pkd=JSON.parse(JSON.stringify(pkc));pkd.id=uid("pk");pkd.on=false;
  pkd.name=cloneCopyName(S.rechargePacks,pkc.name,
   "充"+(pkc.amt||0)+"送"+(pkc.gift||0));
  S.rechargePacks.splice(S.rechargePacks.indexOf(pkc)+1,0,pkd);
  log("复制储值套餐",pkd.name);render();flushSave();revealId("pack-"+pkd.id);
  var pn2=document.getElementById("pk-name-"+pkd.id);
  if(pn2)setTimeout(function(){pn2.focus();pn2.select()},350);
  toast("已复制套餐（已关闭）：改名、时间、门店后点保存，再打开启用开关");break}
 case "pack-copy-text":{ensureMemberCfg();
  var pkt2=S.rechargePacks.filter(function(x){return x.id===id})[0];if(!pkt2)break;
  copyTextAll(packCopyText(pkt2),"套餐内容已复制");break}
 case "pack-clear-closed":{ensureMemberCfg();
  var _closed=S.rechargePacks.filter(function(x){return !x.on});
  if(!_closed.length){toast("没有已关闭的储值套餐");break}
  if(!confirm("批量清除 "+_closed.length+" 个已关闭储值套餐？\n"
   +_closed.map(function(x){return x.name||("充"+x.amt+"送"+x.gift)}).join("、")))break;
  S.rechargePacks=S.rechargePacks.filter(function(x){return x.on});
  log("批量清已关闭储值套餐",_closed.length+"个");
  render();flushSave();revealId("memberPacks");
  toast("已清除 "+_closed.length+" 个已关闭储值套餐");break}
 case "pack-edit-toggle":
   window._packEdit=window._packEdit===id?"":id;render();
   revealId("pack-"+id);break;
 case "pack-toggle":{ensureMemberCfg();
   var pkt=S.rechargePacks.filter(function(x){return x.id===id})[0];
   if(pkt){pkt.on=!pkt.on;render();
    toast("储值套餐充"+pkt.amt+"送"+pkt.gift+(pkt.on?" 已启用":" 已关闭"))}break}
 case "pack-save":{ensureMemberCfg();
   var pks=S.rechargePacks.filter(function(x){return x.id===id})[0];
   if(pks){var pv=function(k){var e=document.getElementById("pk-"+k+"-"+id);
      return e?e.value:""};
    var pn=function(k){return parseFloat(pv(k))||0};
    var _pkAmt=pn("amt"),_pkGift=pn("gift"),
     _pkPts=parseInt(pv("points"),10)||0;
    if(!(_pkAmt>0)||_pkAmt>100000){toast("储值额要大于0、最多100000，先改对再保存");break}
    if(_pkGift<0||_pkGift>100000){toast("赠送额不能是负数、最多100000，先改对再保存");break}
    if(_pkPts<0||_pkPts>1000000){toast("赠积分不能是负数、最多1000000，先改对再保存");break}
    pks.name=pv("name").trim();pks.amt=_pkAmt;pks.gift=_pkGift;
    pks.points=_pkPts;
    pks.giftMode=pv("giftmode");pks.giftRatio=pn("giftratio");
    pks.pointsMode=pv("pointsmode");pks.pointsRatio=pn("pointsratio");
    pks.giftDays=pn("giftdays");pks.balanceValidDays=pn("baldays");
    pks.level=pv("level");pks.storeScope=pv("store");
    pks.storeUniversal=pv("universal")!=="0";
    pks.couponId=pv("coupon");pks.couponQty=Math.max(1,pn("couponqty")||1);
    var pkDish=dishById(pv("dish"));
    pks.giftDishId=pv("dish");pks.giftDishName=pkDish?pkDish.name:"";
    pks.perLimit=pn("perlimit");pks.maxRechargeTimes=pn("maxtimes");
    pks.firstRechargeOnly=pv("firstonly")==="1";
    pks.start=pv("start");pks.end=pv("end");
    pks.showCycle=pv("showcycle");
    pks.showDay=pv("showday")===""?null:parseInt(pv("showday"),10);
    pks.refundRule=pv("refundrule");pks.consumeOrder=pv("order");
    pks.invoice=pv("invoice")!=="0";
    pks.multipleRule=Math.min(5,Math.max(0,pn("multiple")));
    pks.firstUsePct=pn("firstusepct");
    pks.autoMatchDown=pv("automatch")!=="0";
    pks.tag=pv("tag").trim();pks.sort=pn("sort");
    render();flushSave();toast("储值套餐已保存")}break}
 case "pack-del":{ensureMemberCfg();
   S.rechargePacks=S.rechargePacks.filter(function(x){return x.id!==id});
   render();toast("套餐已删除");break}
 }
}
/* 巨型事件分发拆分第二轮：主题界面模块动作（原 switch 内分支原样搬出） */
function handleThemeUiAct(act,el,id,ctx,t,e){
 switch(act){
 case "habit-prepay":{
   var hb1=ensureHabits();hb1.prepay=!hb1.prepay;save();render();
   toast(hb1.prepay?"先付费已开：先结账再出餐":"已改后付费");break}
 case "habit-bell":{
   var hb2=ensureHabits();hb2.bellCount++;hb2.lastBell=nowT();
   try{var AC=window.AudioContext||window.webkitAudioContext;
    if(AC){var ctx=new AC(),o=ctx.createOscillator(),g=ctx.createGain();
     o.frequency.value=1568;o.connect(g);g.connect(ctx.destination);
     g.gain.setValueAtTime(0.25,ctx.currentTime);
     g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.9);
     o.start();o.stop(ctx.currentTime+0.9)}}catch(e){}
   log("服务铃","呼叫服务员 第 "+hb2.bellCount+" 次");
   save();render();toast("🔔 服务铃：服务员马上到");break}
 case "habit-ticket-issue":{
   var hb3=ensureHabits();
   if(!S.fastCart.length){toast("订单是空的，先选餐再发行餐券");break}
   var tAmt=orderTotal(S.fastCart);
   var tCode="食券-"+String(hb3.tickets.length+1).padStart(3,"0");
   hb3.tickets.unshift({id:uid("tk"),code:tCode,amount:tAmt,
    status:"未使用",time:nowT(),
    items:S.fastCart.map(function(i){return i.name+"×"+i.qty}).join("、")});
   S.fastCart=[];log("餐券",tCode+" "+money(tAmt));
   save();render();toast("餐券 "+tCode+" 已发行 "+money(tAmt));break}
 case "habit-ticket-redeem":{
   var tk=ensureHabits().tickets.filter(function(t){return t.id===id})[0];
   if(tk){tk.status="已核销";log("餐券核销",tk.code+" "+money(tk.amount));
    save();render();toast(tk.code+" 已核销，出餐")}break}
 case "habit-tax":{
   var hb4=ensureHabits();
   var rateEl=document.getElementById("habit-tax-rate");
   hb4.taxRate=parseFloat(rateEl?rateEl.value:hb4.taxRate)||0;
   S.fastCart=S.fastCart.filter(function(i){
    return i.name.indexOf("税费")!==0});
   var taxAmt=Math.round(habitBaseTotal()*hb4.taxRate)/100;
   if(taxAmt>0)S.fastCart.push({key:uid("i"),dishId:"",
    name:"税费 Tax "+hb4.taxRate+"%",price:taxAmt,qty:1,note:"",status:"new"});
   save();render();toast("税费 "+money(taxAmt)+" 已加入");break}
 case "habit-tip":{
   var hb5=ensureHabits();
   hb5.tipPct=parseInt(el.getAttribute("data-v"),10)||18;
   S.fastCart=S.fastCart.filter(function(i){
    return i.name.indexOf("小费")!==0});
   var tipAmt=Math.round(habitBaseTotal()*hb5.tipPct)/100;
   if(tipAmt>0)S.fastCart.push({key:uid("i"),dishId:"",
    name:"小费 Tip "+hb5.tipPct+"%",price:tipAmt,qty:1,note:"",status:"new"});
   save();render();toast("小费 "+hb5.tipPct+"% "+money(tipAmt)+" 已加入");break}
 case "habit-split":
   ensureHabits().splitN=parseInt(el.getAttribute("data-v"),10)||2;
   save();render();break;
 case "gift":{var _go=orderOf(ctx),_gi=_go.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(_gi&&!isGiftItem(_gi)){
    var _gAmt=Math.round((orderGiftTotal(_go)+(_gi.price||0)*(_gi.qty||0))*100)/100;
    var _gMsg=limitCheck("giftAmt",_gAmt,"赠菜");
    if(_gMsg){var _gk=_gi.key,_gctx=ctx;
     supAuthModal("赠菜超限",_gMsg+"。本单赠菜合计 "+money(_gAmt),
      function(){authLog("赠菜超限","本单赠菜合计 "+money(_gAmt));doGiftDish(_gctx,_gk)});
     break}}
   doGiftDish(ctx,el.getAttribute("data-k"));
   if(el.getAttribute("data-from")==="gift-list"){
    var _glb=document.querySelector('[data-act="gift-list"]');if(_glb)_glb.click()}
   break}
 case "gift-list":{if(!t)break;var gis=(t.order||[]).filter(function(i){return i.status!=="returned"
    &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee});
   var _giftSel=cartSelKeys(t);
   if(_giftSel.length){var _gis2=gis.filter(function(i){return _giftSel.indexOf(i.key)>=0});
    if(_gis2.length)gis=_gis2}
   if(!gis.length){toast("本桌没有可赠的菜");break}
   showModal("<h2>赠菜 · "+esc(tableLabel(t))+"</h2>"
    +'<p class="muted">'+(_giftSel.length?'已勾选：'+cartMixText(gis)+'。':'')
    +'待下单、已下单、已上菜都能赠菜，已下单赠菜后厨照做、账单不收费；已退菜不在这里</p>'
    +gis.map(function(i){return '<div class="row" style="padding:8px 0;border-bottom:1px solid #e5d9bd"><b class="grow">'+esc(i.name)+'</b><span class="muted">x'+i.qty+" · "+cartStateText(i)+'</span><span class="money">'+money(i.price*i.qty)+'</span><button class="btn" data-act="gift" data-from="gift-list" data-ctx="table" data-k="'+esc(i.key)+'">'+(isGiftItem(i)?"取消赠菜":"赠菜")+'</button></div>'}).join("")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   break}
 case "retail-scan":{var _rs=$("#fastSearch");if(_rs){_rs.focus();_rs.select()}toast("扫码枪扫商品条码，或输条码回车");break}
 case "retail-weigh":{var _rw=$("#mo-ret-grams");if(_rw){_rw.focus();_rw.select();_rw.scrollIntoView({block:"center"})}else toast("先选称重商品");break}
 case "retail-bag":{var _bp=modeCfg().bagPrice==null?0.5:+modeCfg().bagPrice;
   moAddItem(S.fastCart,"购物袋",_bp,1,"购物袋");save();render();toast("购物袋 "+money(_bp)+" 已加入");break}
 case "retail-heat":{var _hi=S.fastCart.filter(function(i){return i.status!=="returned"&&i.name!=="购物袋"}).slice(-1)[0];
   if(!_hi){toast("先扫一件要加热的商品");break}
   if((_hi.note||"").indexOf("加热")<0)_hi.note=((_hi.note||"")+" 加热").trim();
   save();render();toast(_hi.name+" 已标记加热");break}
 case "retail-price":showModal("<h2>查价</h2>"
   +'<div class="row"><input id="retail-price-q" class="grow" placeholder="扫条码或输商品名">'
   +'<button class="btn pri big" data-act="retail-price-go">查价</button></div>'
   +'<div id="retail-price-r" style="margin-top:12px"></div>'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
   {var _rp=$("#retail-price-q");if(_rp)_rp.focus()}break;
 case "retail-price-go":{var _q=(($("#retail-price-q")||{}).value||"").trim();
   var _d=S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===_q})[0]
    ||S.dishes.filter(function(x){return x.name.indexOf(_q)>=0})[0];
   var _r=$("#retail-price-r");
   if(_r)_r.innerHTML=_d?'<div class="info-grid"><div><span>商品</span><b>'+esc(_d.name)+'</b></div>'
    +'<div><span>零售价</span><b>'+money(_d.price)+'</b></div>'
    +'<div><span>会员价</span><b>'+((_d.member||_d.memberPrice)?money(_d.member||_d.memberPrice):"—")+'</b></div>'
    +'<div><span>条码</span><b>'+esc(_d.barcode||"未绑")+'</b></div></div>'
    :'<p class="muted">没找到这个商品</p>';break}
 case "retail-reprint":{var _lb=(S.bills||[])[0];
   if(_lb)receiptModal(_lb);else toast("还没有已结账小票");break}
 case "verify-coupon":couponVerifyFromInput("checkout","手动输入");break;
 case "verify-coupon2":couponVerifyFromInput("marketing","手动输入");break;
case "groupbuy-sell":{ensureMemberCfg();ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
var gbT=S.coupons.filter(function(c){return c.id===$("#gb-coupon").value})[0];
var gbM=memberById($("#gb-member").value);
var gbPrice=parseFloat($("#gb-price").value)||0,gbFace=parseFloat($("#gb-face").value)||0;
S.mktExtra.gbCoupon=gbT?gbT.id:"";S.mktExtra.gbPrice=gbPrice;S.mktExtra.gbFace=gbFace;
if(!gbT||!gbM){toast("选团购券和会员");break}
var gbTpl=Object.assign({},gbT,{amount:gbFace,price:gbPrice,type:"团购券"});
if(!couponIssueLimited(gbT,[gbM],"团购活动",gbTpl)){toast("超限领或库存不足");break}
S.mktExtra.gbRevenue=(S.mktExtra.gbRevenue||0)+gbPrice;
S.mktExtra.gbOff=(S.mktExtra.gbOff||0)+Math.max(0,gbFace-gbPrice);
S.mktExtra.gbSold=(S.mktExtra.gbSold||0)+1;
memberLedger(gbM,"团购活动",gbPrice,0,gbT.name+" 实收"+money(gbPrice)+" 优惠"+money(Math.max(0,gbFace-gbPrice)));
log("团购活动",gbM.name+" "+gbT.name+" 实收"+money(gbPrice));
render();revealId("mktCouponOps");
toast("团购券已售：实收 "+money(gbPrice)+"，优惠 "+money(Math.max(0,gbFace-gbPrice)));break}
 case "theme-preset":S.theme.userColor20261219=1;S.theme.primary=el.getAttribute("data-p");S.theme.side=el.getAttribute("data-s");
   S.theme.bg=el.getAttribute("data-b");if(el.getAttribute("data-bd"))S.theme.border=el.getAttribute("data-bd");
   if(el.getAttribute("data-a"))S.theme.accent=el.getAttribute("data-a");
   applyTheme();save();render();toast("主题已切换并保存");break;
 case "theme-save":customSaveAll();break;
 case "theme-reset":{var keepEmoji={storeEmoji:S.theme.storeEmoji,moduleEmoji:S.theme.moduleEmoji,tableEmoji:S.theme.tableEmoji};
   S.theme={primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",bgOpacity:0.35,bgBlur:0,
    fontWeight:600,fontStyle:"normal",letterSpacing:0.01,fontEffect:"none",emojiEffect:"none",shineFx:true,glassStyle:"frost",glassBlur:18,glassAlpha:58,iconShape:"round",iconScale:100,glassBtn:true,glassIcon:true,
    hero:{bg:"#F5EFE6",fg:"#191b20",scale:100,w:100},today:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322},
    beigeFix20261219v2:1,userColor20261219:1,beigeBlocks20261219:1,tableColors20261219b:1,rainbowRestore20261219:1,colorWideBorder20261219:1,todayGold20261219:1,
    storeEmoji:keepEmoji.storeEmoji||"",moduleEmoji:keepEmoji.moduleEmoji||{},tableEmoji:keepEmoji.tableEmoji||{}};
   applyTheme();save();render();toast("已恢复默认主题");break}
 case "emoji-store":ensureCustomText();
   S.theme.storeEmoji=el.getAttribute("data-v")||"";
   applyTheme();applyBrand();save();render();
   toast(S.theme.storeEmoji?"店名表情已设为 "+S.theme.storeEmoji:"店名表情已去掉");break;
 case "emoji-store-custom":{ensureCustomText();
   var ec=($("#emoji-store-custom").value||"").trim();
   if(!ec){toast("先输入表情");break}
   S.theme.storeEmoji=ec;applyTheme();applyBrand();save();render();
   toast("店名表情已设为 "+ec);break}
 case "emoji-module":{ensureCustomText();
   var emv=$("#emoji-module").value;window._emojiModule=emv;
   var em=el.getAttribute("data-v")||"";
   if(em)S.theme.moduleEmoji[emv]=em;else delete S.theme.moduleEmoji[emv];
   save();render();toast(em?"模块表情已设为 "+em:"模块表情已去掉");break}
 case "emoji-module-custom":{ensureCustomText();
   var emv2=$("#emoji-module").value;window._emojiModule=emv2;
   var ec2=($("#emoji-module-custom").value||"").trim();
   if(!ec2){toast("先输入表情");break}
   S.theme.moduleEmoji[emv2]=ec2;save();render();
   toast("模块表情已设为 "+ec2);break}
 case "emoji-clear-all":ensureCustomText();
   S.theme.storeEmoji="";S.theme.moduleEmoji={};
   S.theme.tableEmoji={free:"none",busy:"none",reserved:"none",scroll:"none"};
   applyBrand();save();render();toast("全部表情已清除");break;
 case "tile-edit":window._tileEdit=true;render();
   toast("拖动磁贴移动，放大缩小改大小，改完保存布局");break;
 case "tile-edit-home":window._tileEdit=true;view="home";curTable=null;render();
   viewTop();
   toast("拖动磁贴移动，放大缩小改大小，改完保存布局");break;
 case "tile-save":window._tileEdit=false;save();render();
   toast("磁贴布局已保存");break;
 case "tile-reset":
   S.moduleLayout={order:[],sizes:{},iconSizes:{}};
   S.buttonLayout={order:[],sizes:{},iconSizes:{}};window._tileEdit=false;
   save();render();toast("磁贴布局已恢复默认");break;
 case "tile-size":{
   if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
   var sizes=["s","m","l","w"],tk=el.getAttribute("data-v");
   var cur=S.moduleLayout.sizes[tk]||"m";
   var ni=Math.min(3,Math.max(0,sizes.indexOf(cur)
    +parseInt(el.getAttribute("data-d"),10)));
   S.moduleLayout.sizes[tk]=sizes[ni];save();render();break}
 case "tile-move":{
   if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
   var mk=el.getAttribute("data-v"),ord=S.moduleLayout.order;
   if(ord.indexOf(mk)<0)$$("#tileGrid [data-tile]").forEach(function(x){
    var kk=x.getAttribute("data-tile");
    if(ord.indexOf(kk)<0)ord.push(kk)});
   var mi=ord.indexOf(mk),mj=mi+parseInt(el.getAttribute("data-d"),10);
   if(mi>=0&&mj>=0&&mj<ord.length){
    ord.splice(mi,1);ord.splice(mj,0,mk);save();render()}break}
 case "tile-icon":{
   if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{},iconSizes:{}};
   if(!S.moduleLayout.iconSizes)S.moduleLayout.iconSizes={};
   var ik=el.getAttribute("data-v");
   var icur=S.moduleLayout.iconSizes[ik]||1;
   S.moduleLayout.iconSizes[ik]=Math.round(Math.min(1.8,Math.max(0.6,
    icur+parseInt(el.getAttribute("data-d"),10)*0.15))*100)/100;
   save();render();break}
 case "btile-size":{
   if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
   var bsizes=["s","m","l","w"],bk=el.getAttribute("data-v");
   var bcur=S.buttonLayout.sizes[bk]||"m";
   var bni=Math.min(3,Math.max(0,bsizes.indexOf(bcur)
    +parseInt(el.getAttribute("data-d"),10)));
   S.buttonLayout.sizes[bk]=bsizes[bni];save();render();break}
 case "btile-move":{
   if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
   var bmk=el.getAttribute("data-v"),bord=S.buttonLayout.order;
   var bmi=bord.indexOf(bmk),bmj=bmi+parseInt(el.getAttribute("data-d"),10);
   if(bmi>=0&&bmj>=0&&bmj<bord.length){
    bord.splice(bmi,1);bord.splice(bmj,0,bmk);save();render()}break}
 case "btile-icon":{
   if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
   if(!S.buttonLayout.iconSizes)S.buttonLayout.iconSizes={};
   var bik=el.getAttribute("data-v");
   var bicur=S.buttonLayout.iconSizes[bik]||1;
   S.buttonLayout.iconSizes[bik]=Math.round(Math.min(1.8,Math.max(0.6,
    bicur+parseInt(el.getAttribute("data-d"),10)*0.15))*100)/100;
   save();render();break}
 case "emoji-table-pick":{ensureCustomText();
   var tst=el.getAttribute("data-st"),tv=el.getAttribute("data-v")||"";
   S.theme.tableEmoji[tst]=tv;
   var trow=TABLE_EMOJI_ROWS.filter(function(r){return r[0]===tst})[0];
   save();render();
   toast((trow?trow[1]:"桌台表情")
    +(tv==="none"?"已去掉":tv?"已设为 "+tv:"已跟随营业中表情"));break}
 case "emoji-table-save":{ensureCustomText();
   var prevTE=S.theme.tableEmoji||{};
   var readTE=function(id,key){
    var v=($(id).value||"").trim();
    return v||(prevTE[key]==="none"?"none":"")};
   S.theme.tableEmoji={
    free:readTE("#emoji-table-free","free"),
    busy:readTE("#emoji-table-busy","busy"),
    reserved:readTE("#emoji-table-reserved","reserved"),
    scroll:readTE("#emoji-table-scroll","scroll")};
   save();render();toast("桌台动态表情已保存");break}
 case "theme-shape":S.theme.shape=el.getAttribute("data-v");applyTheme();save();render();toast("形状已切换并保存");break;
 case "theme-glass":S.theme.glassStyle=el.getAttribute("data-v");applyTheme();save();render();
   toast(S.theme.glassStyle==="none"?"毛玻璃/透明：无，已关（经典实色）"
    :S.theme.glassStyle==="frost"?"已切换毛玻璃风格，全界面生效"
    :S.theme.glassStyle==="clear"?"已切换透明风格，全界面生效":"已切换经典实色风格");break;
 case "theme-perf":S.theme.perfMode=el.getAttribute("data-v");applyTheme();save();render();
   toast(S.theme.perfMode==="none"?"无特效：动态/发光/流光/毛玻璃/霓虹全关"
    :S.theme.perfMode==="fast"?"超级流畅已开：动态毛玻璃特效已关"
    :S.theme.perfMode==="full"?"高清特效已开":"流畅模式自动：低配自动关动态毛玻璃降特效");break;
 case "theme-icon-shape":S.theme.iconShape=el.getAttribute("data-v");applyTheme();save();render();
   toast("图标形状已切换并保存");break;
 case "theme-suite":applyBgSuite(el.getAttribute("data-v"));break;
 case "theme-suite-scope":S.theme.suiteScope=el.getAttribute("data-v");save();render();break;
 case "theme-wallpaper":{var _wp=EDGE_WALLPAPERS.filter(function(x){return x[0]===el.getAttribute("data-v")})[0];if(_wp){S.theme.wallpaper=_wp[0];S.theme.bgImage="";if((S.theme.bgOpacity==null?0.35:S.theme.bgOpacity)<0.85)S.theme.bgOpacity=0.9;applyTheme();save();render();toast(_wp[1]+"已应用并保存")}break}  case "theme-bg-clear":S.theme.suite="";S.theme.suiteHome="";S.theme.suiteModule="";S.theme.bgImage="";S.theme.wallpaper="";applyTheme();save();render();toast("背景图已清除");break;
 case "preview-join":joinDone=null;view="join";render();break;
 case "cardq-go":cardQueryDo(($("#cardq-input")||{}).value||"");break;
 case "cardq-scan":cardScanStart();break;
 case "cardq-gun-go":{var cg=($("#cardq-gun")||{}).value||"";
   cardScanStop();closeModal();cardQueryDo(cg);break}
 }
}
/* 巨型事件分发拆分第二轮：营销装修模块动作（原 switch 内分支原样搬出） */
function handleMktDecorAct(act,el,id,ctx,t,e){
 switch(act){
 case "text-tpl":applyTextTpl(el.getAttribute("data-v"));break;
 case "text-tpl-cat":ttCat=el.getAttribute("data-v")||"全部";render();break;
 case "text-tt-tab":ttTab=el.getAttribute("data-v")||"tpl";render();break;
 case "text-tt-font":{if(!S.brand)S.brand={name:"",font:"serif"};
   S.brand.font=el.getAttribute("data-v")||"serif";applyBrand();save();render();
   toast("店名字体已切换并保存");break}
 case "text-tt-style":{S.theme.fontEffect=el.getAttribute("data-v")||"none";
   if(S.theme.fontEffect!=="none")S.theme.dynFx=true;applyTheme();save();render();
   toast("文字样式已切换并保存");break}
 case "text-tt-anim":{if(!S.brand)S.brand={name:"",font:"serif"};
   S.brand.textAnim=el.getAttribute("data-v")||"none";applyBrand();save();render();
   toast(S.brand.textAnim==="none"?"文字动画已关闭":"文字动画已开启并保存");break}
 case "text-tpl-size-reset":if(!S.brand)S.brand={name:"",font:"serif"};S.brand.textTplSize=100;applyBrand();save();render();break;
 case "fold-toggle":{
   var fc=el.closest(".card.fold-card");
   if(fc)setFold(fc,fc.classList.contains("fold-closed"));break}
 case "fold-all":case "fold-none":{
   var _fsel=(window._foldCatSel||{})[view];
   $$("#view .card.fold-card").forEach(function(c){
    if(act==="fold-all"&&_fsel&&c._foldCat===_fsel)c.style.display="";
    setFold(c,act==="fold-all")});break}
case "mkt-extra-save":{ensureMarketingCfg();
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
save();render();revealId("mktCouponOps");toast("已保存");break}
case "mkt-rules-save":{ensureMarketingCfg();
S.mktRules={stackMember:$("#mr-stack-member").checked,
stackCoupon:$("#mr-stack-coupon").checked,stackGroup:$("#mr-stack-group").checked,
stackAsset:!$("#mr-stack-asset")||$("#mr-stack-asset").checked,
stackDish:!$("#mr-stack-dish")||$("#mr-stack-dish").checked,
budgetWarn:$("#mr-budget-warn").checked,autoOnline:$("#mr-auto").checked,
maxOff:parseFloat($("#mr-maxoff").value)||0,
remindDays:parseInt($("#mr-remind").value,10)||3};
$$(".mr-chan").forEach(function(el){S.mktChannels[el.getAttribute("data-c")]=el.checked});
log("活动规则设置","叠加会员"+(S.mktRules.stackMember?"可":"否")+" 叠加券"+(S.mktRules.stackCoupon?"可":"否"));
render();toast("活动规则已保存");break}
case "mkt-export":{ensureMarketingCfg();
var mcsv="活动名,分类,类型,状态,参与次数,领取发放,售卖,累计让利,带动营收,预算,剩余限量,规则\n"
+S.promos.map(function(p){return[p.name,promoCat(p),p.type,promoActiveNow(p)?"已启用·进行中":p.on?"已启用·未生效":"已关闭",
p.used||0,p.claimed||0,p.sold||0,p.discountTotal||0,p.revenue||0,p.budget||0,
promoStockLeft(p)===null?"不限":promoStockLeft(p),promoRuleText(p)].map(function(v){
return csvCell(v)}).join(",")}).join("\n")
+"\n\n优惠券,类型,库存,已发,已用\n"
+S.coupons.map(function(c){return[c.name,c.type,c.stock,c.issued,c.used].map(csvCell).join(",")}).join("\n");
impDownloadXlsxFromCsv(mcsv,"营销活动报表-"+today()+".xlsx");
toast("活动报表已导出");break}
 case "mpg-all":document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=true});mpgSelCount();break;
 case "mpg-none":document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=false});mpgSelCount();break;
 case "mpg-invert":document.querySelectorAll(".mpg-dish").forEach(function(x){x.checked=!x.checked});mpgSelCount();break;
 case "mpg-cat-all":case "mpg-cat-none":{var on=act==="mpg-cat-all";
   document.querySelectorAll("#mpg-dish-list label[data-mpg-cat]").forEach(function(l){
    if(l.getAttribute("data-mpg-cat")===el.getAttribute("data-v"))l.querySelector(".mpg-dish").checked=on});
   mpgSelCount();break}
 case "mpg-search-check":{var q2=((document.getElementById("mpg-search")||{}).value||"").trim();
   document.querySelectorAll("#mpg-dish-list label[data-mpg-name]").forEach(function(l){
    if(!q2||l.getAttribute("data-mpg-name").indexOf(q2)>=0)l.querySelector(".mpg-dish").checked=true});
   mpgSelCount();toast("搜到的菜已全勾上，点保存勾选生效");break}
 case "mpg-dishes-save":{var ge=mpGroups().filter(function(g){return g.id===id})[0];if(!ge)break;
   ge.dishIds=[...document.querySelectorAll(".mpg-dish:checked")].map(function(x){return x.value});
   log("会员价分组",ge.name+" 打折菜 "+ge.dishIds.length+" 道");save();render();revealId("memberPrice");
   toast(ge.name+" 已保存："+ge.dishIds.length+" 道菜按 "+ge.rate+" 折，没勾的用原会员价");break}
 case "mt-tab":case "mt-sub":case "mt-cat":case "mt-font":case "mt-align":case "mt-animkind":case "mt-anim":case "mt-phrase":{
   readMiniDecor();var _t=miniTextCfg(),_v=el.getAttribute("data-v");
   if(act==="mt-tab")_t.tab=_v;else if(act==="mt-sub")_t.sub=_v;
   else if(act==="mt-cat")_t.cat=_v;else if(act==="mt-font")_t.font=_v;
   else if(act==="mt-align")_t.align=_v;else if(act==="mt-animkind")_t.animKind=_v;
   else if(act==="mt-anim")_t.anim=_v;else if(act==="mt-phrase")_t.text=_v;
   save();render();decorStay();miniPhoneRefresh();break}
 case "mt-bold":case "mt-italic":{readMiniDecor();var _t2=miniTextCfg();
   if(act==="mt-bold")_t2.bold=!_t2.bold;else _t2.italic=!_t2.italic;
   save();render();decorStay();miniPhoneRefresh();break}
 case "mt-flower":{readMiniDecor();var _t3=miniTextCfg();
   var _fl=[["#b8860b","#fff3cf"],["#a4001d","#ffe9a8"],["#d6336c","#ffe3ee"],["#0b7285","#d3f9f5"],["#5f3dc4","#e5dbff"],["#191b20","#ffffff"]];
   var _f=_fl[parseInt(el.getAttribute("data-v"),10)||0];
   _t3.color=_f[0];_t3.bg=_f[1];_t3.bgOn=true;_t3.glowOn=true;_t3.glow=_f[0];
   save();render();decorStay();miniPhoneRefresh();break}
 case "mt-tpl":{readMiniDecor();var _t4=miniTextCfg();
   var _cols=["#7a1f1f","#b8860b","#0b7285","#d6336c","#5f3dc4","#191b20"];
   _t4.color=_cols[parseInt(el.getAttribute("data-v"),10)||0];
   _t4.text=_t4.cat+" · "+(ensureMiniDecor().bannerTitle||"今日招牌");
   save();render();decorStay();miniPhoneRefresh();toast("已套用"+_t4.cat+"模板");break}
 case "mt-fav":{readMiniDecor();var _t5=miniTextCfg();
   if(_t5.fav.indexOf(_t5.anim)<0)_t5.fav.push(_t5.anim);
   save();render();decorStay();toast("已收藏动画："+_t5.anim);break}
 case "global-go":{
   if(el.getAttribute("data-anchor")==="assistantGuide"){
    renderGlobalResults("");
    var gsA=$("#globalSearch");if(gsA)gsA.value="";
    assistantGuideModal();break}
   if(el.getAttribute("data-anchor")==="upgradeModal"){
    renderGlobalResults("");
    var gsU=$("#globalSearch");if(gsU)gsU.value="";
    openUpgradeModal();break}
   var gKind=el.getAttribute("data-kind"),gQ=el.getAttribute("data-q")||"";
   view=el.getAttribute("data-v");if(view==="supply"){view="group";grpTab="supply"}
   if(view!=="biz"){curTable=null;mergeMode="";mergeSel=[]}
   if(gKind==="dish"){dishQ=gQ;catF=""}
   if(gKind==="member")memSearchQ=gQ;
   if(gKind==="stock"){stockQ=gQ;stockCat="全部";stockStatus="全部"}
   renderGlobalResults("");
   var gsInput=$("#globalSearch");if(gsInput)gsInput.value="";
   var gAnchor=el.getAttribute("data-anchor");
   if(gAnchor&&gAnchor.indexOf("stk")===0)stockTab=stockTabOf(gAnchor);
   if(gKind==="stock")stockTab="list";
   render();viewTop();
   if(gAnchor)setTimeout(function(){
    var ga=document.getElementById(gAnchor);
    if(ga){expandFoldAncestors(ga);ga.scrollIntoView({block:"start"})}},60);
   if(gKind==="member")setTimeout(function(){
    var ml=document.getElementById("memberList");
    if(ml)ml.scrollIntoView({block:"start"})},60);
   if(gKind==="dish")toast("菜品「"+gQ+"」已带到营业点菜搜索");
   if(gKind==="stock")toast("库存「"+gQ+"」已筛选");
   break}
 case "pre-back":{
  var wasDraft=!!(preOrderCtx&&preOrderCtx.draft),pr=wasDraft?null:preRes();
  var fromBiz=!!(preOrderCtx&&preOrderCtx.from==="biz");
  if(pr){syncPreOrder(pr);log("预点菜",pr.name+" "+pr.table+" "+(pr.preOrder||"无")+" "+money(pr.preAmount))}
  preOrderCtx=null;
  if(fromBiz&&pr){view="biz";render();
   reservedInfoModal(S.tables.filter(function(x){return x.name===pr.table})[0]||null,pr)}
  else render();
  var backEl=document.getElementById(wasDraft?"resNew":"resMap");
  if(backEl)backEl.scrollIntoView({block:"start"});
  toast(wasDraft?(rvDraftPre.length?"已预点 "+preOrderText(rvDraftPre)+" · "+money(orderTotal(rvDraftPre))+"，点添加预订一起保存":"还没预点菜")
   :pr?pr.table+" "+pr.name+" 预点菜已保存："+(pr.preOrder||"无")+(pr.preAmount?" · "+money(pr.preAmount):""):"已返回预订");
  break}
 case "pre-clear":{var pcItems=preItems();pcItems.length=0;
  if(preRes())syncPreOrder(preRes());render();toast("预点菜已清空");break}
 case "pre-draft-clear":{captureRvForm();rvDraftPre=[];render();
  var dcEl=document.getElementById("resNew");if(dcEl)dcEl.scrollIntoView({block:"start"});
  toast("预点菜已清空");break}
 case "pre-new-res":{
  var pnr=preRes();if(!pnr)break;
  rvDraftForm=Object.assign({},rvDraftForm||{},{table:pnr.table,date:resDate});
  preOrderCtx=null;render();
  var pnEl=document.getElementById("resNew");if(pnEl)pnEl.scrollIntoView({block:"start"});
  toast(pnr.table+" 再加一单：填客人时间，别和 "+pnr.time+" 那单撞上");break}
 case "cal-quick":window._calQuickDate=el.getAttribute("data-date");render();break;
 case "cal-day":resDate=el.getAttribute("data-date");resMonth=resDate.slice(0,7);render();break;
 case "cal-period":window._resPeriod=el.getAttribute("data-v");window._resSlot=null;render();break;
 case "cal-slot":{window._resSlot=el.getAttribute("data-v");window._resSlotDate=resDate;
   rvDraftForm=Object.assign({},rvDraftForm||{},{date:resDate,time:window._resSlot});
   render();toast("已选 "+resDate+" "+window._resSlot+"，点新增预订填客人");break}
 case "cal-new-at":{var _pr=resPeriods().filter(function(x){return x.id===window._resPeriod})[0];
   var _t=(window._resSlot&&window._resSlotDate===resDate)?window._resSlot
    :(_pr?resSlots(_pr)[0]:"18:30");
   window._resSlot=_t;window._resSlotDate=resDate;
   rvDraftForm=Object.assign({},rvDraftForm||{},{date:resDate,time:_t});
   window._resGroupOpen="日常预订";window._resSel="resNew";render();
   setTimeout(function(){var nb=document.getElementById("resNew");
    if(nb)nb.scrollIntoView({behavior:"smooth",block:"start"});
    var nm=document.getElementById("rv-name");if(nm)nm.focus()},60);
   break}
 case "cal-today":resDate=localToday();resMonth=resDate.slice(0,7);render();break;
 case "cal-prev":case "cal-next":{var cm=new Date(parseInt(resMonth.slice(0,4),10),
   parseInt(resMonth.slice(5,7),10)-1+(act==="cal-next"?1:-1),1);
   resMonth=cm.getFullYear()+"-"+String(cm.getMonth()+1).padStart(2,"0");render();break}
 case "scheme-add":{ensureMemberCfg();
   S.memberCardSchemes.push({id:uid("sc"),name:"新会员卡方案",
    level:memberLevelsSorted()[0].name,price:0,giftCoupon:0,
    giftThreshold:0,giftPoints:0,giftBalance:0,on:false});
   render();toast("已新增方案，填好赠送内容再启用");break}
 case "scheme-toggle":{ensureMemberCfg();
   var sct=S.memberCardSchemes.filter(function(x){return x.id===id})[0];
   if(sct){sct.on=!sct.on;log("会员卡方案",(sct.on?"启用 ":"关闭 ")+sct.name);
    render();toast(sct.name+(sct.on?" 已启用，办会员自动送":" 已关闭"))}break}
 case "scheme-save":{ensureMemberCfg();
   var scs=S.memberCardSchemes.filter(function(x){return x.id===id})[0];
   if(scs){var gv=function(k){var e=document.getElementById("sc-"+k+"-"+id);
      return e?e.value:""};
    scs.name=gv("name")||scs.name;scs.level=gv("level")||scs.level;
    scs.price=parseFloat(gv("price"))||0;
    scs.giftCoupon=parseFloat(gv("coupon"))||0;
    scs.giftThreshold=parseFloat(gv("th"))||0;
    scs.giftPoints=parseInt(gv("points"),10)||0;
    scs.giftBalance=parseFloat(gv("balance"))||0;
    render();toast("会员卡方案已保存")}break}
 case "scheme-del":{ensureMemberCfg();
   S.memberCardSchemes=S.memberCardSchemes.filter(function(x){return x.id!==id});
   render();toast("方案已删除");break}
 }
}
