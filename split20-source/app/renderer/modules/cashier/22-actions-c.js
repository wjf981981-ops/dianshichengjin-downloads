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
/* 巨型事件分发拆分第二轮：来电等位助手模块动作（原 switch 内分支原样搬出） */
function handleCallWaitAct(act,el,id,ctx,t,e){
 switch(act){
 case "wizard":wizardModal(0);break;
 case "wizard-step":{
   var wzN=$("#wz-name");if(wzN&&wzN.value.trim())S.store.name=wzN.value.trim();
   var wzM=$("#wz-mode"),wzNext=parseInt(el.getAttribute("data-s"),10);
   if(wzM){requestVerMode(wzM.value,true,"推荐设置",false,wzNext)}
   else wizardModal(wzNext);
   save();break}
 case "wizard-done":closeModal();view="biz";render();toast("设置完成");break;
 case "ai-service":aiServiceModal();break;
 case "ai-ask":aiSend(el.getAttribute("data-q"));break;
 case "ai-send":aiSend($("#aiInput").value);break;
 case "assist-voice-type":{
   var av=ensureVoiceCfg();av.type=el.getAttribute("data-v")||"meadow";
   av.systemVoiceURI="";av.systemVoiceName="";av.systemVoiceLang="";av.lang="zh-CN";
   save();
   if(document.getElementById("voicePanel"))aiServiceModal();else render();
   speak(voicePreviewText(),true);
   toast("音色："+voiceTypeName(av.type));break}
 case "assist-name-color":{
   if(!S.theme)S.theme={};S.theme.assistantNameColor=el.getAttribute("data-v");
   save();applyCat();
   var _pv=document.getElementById("assist-name-preview");
   if(_pv)_pv.style.color=assistantNameColor();
   toast("名字颜色已保存");break}
 case "assist-rename-save":{
   var _an=(($("#assist-name-input")||$("#av-name-input")||{}).value||"").trim();
   if(!_an){toast("先填小助手名字");break}
   if(!S.theme)S.theme={};S.theme.assistantName=_an.slice(0,12);
   save();render();
   if(document.getElementById("voicePanel"))aiServiceModal();
   toast("小助手已改名为："+assistantName());break}
 case "assist-voice-preview":{
   var av2=ensureVoiceCfg();
   if($("#av-rate"))av2.rate=parseFloat($("#av-rate").value)||av2.rate;
   if($("#av-pitch"))av2.pitch=parseFloat($("#av-pitch").value)||1;
   if($("#av-vol"))av2.volume=parseFloat($("#av-vol").value);
   save();speak(voicePreviewText(),true);break}
 case "assist-voice-save":{
   var av3=ensureVoiceCfg();
   if($("#av-rate"))av3.rate=parseFloat($("#av-rate").value)||av3.rate;
   if($("#av-pitch"))av3.pitch=parseFloat($("#av-pitch").value)||1;
   if($("#av-vol"))av3.volume=parseFloat($("#av-vol").value);
   if($("#av-on"))aiVoiceReply=$("#av-on").checked;
   if(!aiVoiceReply)speakStop();
   save();aiServiceModal();
   toast("声音已保存："+voiceNowText().replace(/^当前嗓音：/,"")+(aiVoiceReply?"，语音念步骤开":"，语音念步骤关"));
   if(aiVoiceReply)speak(voicePreviewText(),true);break}
 case "ai-voice-input":{
   var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!SR){toast("不支持语音识别");break}
   var rec=new SR();rec.lang="zh-CN";rec.interimResults=false;
   toast("请说话，正在听…");
   rec.onresult=function(e){aiSend(e.results[0][0].transcript)};
   rec.onerror=function(){toast("没听清，再点一次语音提问")};
   try{rec.start()}catch(e){toast("语音识别启动失败，请打字提问")}
   break}
 case "assistant-guide":assistantGuideModal();break;
 case "guide-go":{var gv=el.getAttribute("data-v"),ga=el.getAttribute("data-anchor");
   if(el.getAttribute("data-step")==="report"){
    if(!S.guideDone)S.guideDone={};S.guideDone.report=true}
   if(ga&&ga.indexOf("stk")===0)stockTab=stockTabOf(ga);
   closeModal();view=gv;curTable=null;preOrderCtx=null;save();render();
   if(ga){var gaEl=document.getElementById(ga);
    if(gaEl){expandFoldAncestors(gaEl);gaEl.scrollIntoView({block:"start"})}}
   break}
 case "call-num":{var num=parseInt(el.getAttribute("data-num"),10);
   var cq=S.queue.filter(function(q){return q.num===num})[0];
   S.queue.forEach(function(q){if(q.num===num){q.status="called";q.calledAt=nowT();q.calledSeq=Date.now()}});
   var linked=callPickup(num,queueInfoOf(cq));render();
   toast(linked?"叫号器已叫 "+num+" 号":"已语音叫 "+num+" 号");break}
 case "call-scan-open":callScanModal();break;
 case "call-scan-go":{var cst=($("#callScanText")||{}).value||"";
   if(!handleCallQr(cst,"手动输入"))
    toast("没认出制作单二维码，扫制作单上那个码");break}
 case "call-scan-input-go":{var cit=($("#call-scan-input")||{}).value||"";
   if(!handleCallQr(cit,"扫码枪"))
    toast("没认出制作单二维码，扫制作单上那个码");break}
 case "wait-open":waitOpenModal(true);break;
 case "wait-register":case "wait-print":{
   var wtName=(($("#wt-name")||{}).value||"").trim()||"客人";
   var wtAhead=(S.waitCall||[]).filter(function(q){return q.status==="waiting"}).length;
   var wt={id:uid("wc"),num:S.seq.waitCall++,name:wtName,
    phone:(($("#wt-phone")||{}).value||"").trim(),
    people:parseInt((($("#wt-people")||{}).value),10)||2,
    time:(($("#wt-time")||{}).value||""),note:(($("#wt-note")||{}).value||"").trim(),
    status:"waiting",createdAt:nowT(),alerted:false};
   S.waitCall.push(wt);
   log("等位取号",wt.num+"号 "+wtName+" "+wt.people+"人"+(wt.time?" 预约"+wt.time:""));
   if(act==="wait-register"){render();waitOpenModal(true);
    toast(wt.num+" 号已登记等位，有桌就叫号");break}
   window._waitTicket={title:"等位号码 "+wt.num+"号",
    content:waitTicketText(wt,wtAhead)};
   enqueuePrint(window._waitTicket.title,window._waitTicket.content,
    "前台","",{ticketType:"wait"});
   render();
   showModal("<h2>等位号码 "+wt.num+" 号</h2>"
    +receiptHtml(window._waitTicket.content)
    +'<div class="foot"><button class="btn" data-act="wait-reprint-last">再打一张</button>'
    +'<button class="btn" data-act="wait-open">继续取号</button>'
    +'<button class="btn pri big" data-act="close">关闭</button></div>');
   renderQrs();
   break}
 case "wait-reprint-last":
   if(window._waitTicket)enqueuePrint(window._waitTicket.title,window._waitTicket.content,"前台","",{ticketType:"wait"});
   break;
 case "wait-reprint":{
   var wr=S.waitCall.filter(function(x){return x.id===id})[0];if(!wr)break;
   var wrAhead=(S.waitCall||[]).filter(function(q){
    return q.status==="waiting"&&q.num<wr.num}).length;
   enqueuePrint("等位号码 "+wr.num+"号",waitTicketText(wr,wrAhead),
    "前台","",{ticketType:"wait"});
   break}
 case "wait-add":{
   var wmode=el.getAttribute("data-mode");
   var wtime=wmode==="time"?($("#wc-time").value||""):"";
   if(wmode==="time"&&!wtime){toast("先选择等位时间，或点立即等位");break}
   var wname=($("#wc-name").value||"").trim()||"客人";
   var wq={id:uid("wc"),num:S.seq.waitCall++,name:wname,
    phone:($("#wc-phone").value||"").trim(),
    people:parseInt($("#wc-people").value,10)||2,
    time:wtime,status:"waiting",createdAt:nowT(),alerted:false};
   S.waitCall.push(wq);
   log("等位取号",wq.num+"号 "+wname+" "+wq.people+"人 "+(wtime?"预约"+wtime:"立即等位"));
   render();
   var _wl=document.getElementById("waitListCard");
   if(_wl){_wl.style.display="";try{_wl.scrollIntoView({block:"start"})}catch(e){}}
   toast(wq.num+" 号已等位"+(wtime?"，预约 "+wtime+"，到时提醒":"，有桌就叫号"));break}
 case "wait-call":{var wq2=S.waitCall.filter(function(x){return x.id===id})[0];
   if(wq2){wq2.status="called";wq2.passed=false;wq2.alerted=true;wq2.calledAt=Date.now();
    announce("call","请 "+wq2.num+" 号 "+wq2.name+" 入座");
    log("等位叫号",wq2.num+"号 "+wq2.name);render();
    if(document.getElementById("waitListInModal"))waitOpenModal();
    toast("已叫 "+wq2.num+" 号 "+wq2.name)}break}
 case "wait-seat":{var wq3=S.waitCall.filter(function(x){return x.id===id})[0];
   if(wq3){wq3.status="seated";log("等位入座",wq3.num+"号 "+wq3.name);
    closeModal();view="biz";curTable=null;render();toast(wq3.num+" 号 "+wq3.name+" 已入座，选桌开台")}break}
 case "wait-cancel":{var wq4=S.waitCall.filter(function(x){return x.id===id})[0];
   if(wq4){wq4.status="cancelled";render();
    if(document.getElementById("waitListInModal"))waitOpenModal();
    toast(wq4.num+" 号已取消等位")}break}
 case "wiz-goto":{
   window._wizStep=parseInt(el.getAttribute("data-v"),10)||0;render();
   var wizTargets=["segCard","apCard","netStatusCard","netDevCard",
    "netPlanCard","netStatusCard"];
   revealCardById(wizTargets[window._wizStep]);
   break}
 case "wiz-prev":
   window._wizStep=Math.max(0,(window._wizStep||0)-1);render();break;
 case "wiz-next":
   window._wizStep=Math.min(5,(window._wizStep||0)+1);render();break;
 case "wiz-done":{
   if(!Array.isArray(S.settings.netWizardDone))S.settings.netWizardDone=[];
   var wi=window._wizStep||0;
   S.settings.netWizardDone[wi]=!S.settings.netWizardDone[wi];
   save();render();
   toast(S.settings.netWizardDone[wi]?"第 "+(wi+1)+" 步已完成":"已取消完成");
   break}
 case "wiz-jump":revealCardById(el.getAttribute("data-v"));break;
 case "assistant-animal":{var av=el.getAttribute("data-v");
   S.theme.assistantAnimal=av;applyCat();save();render();
   toast(assistantName()+"已换成"+assistantAnimalName(av));break}
 case "assistant-name-save":case "assistant-name-reset":{
   var aSrc=el.getAttribute("data-v")==="modal"?"modal":"custom";
   var aInp=$("#assistant-name-"+aSrc);
   var aNm=act==="assistant-name-reset"?"小助手":(((aInp&&aInp.value)||"").trim().slice(0,12));
   if(!aNm){toast("先输入助手名字");if(aInp)aInp.focus();break}
   S.theme.assistantName=aNm;applyCat();save();
   if(aSrc==="modal")aiServiceModal();else render();
   toast("助手已改名："+aNm);break}
 case "call-identify":case "call-simulate":{
  ensureReserveCfg();
  var ci2=ensureDevices().callerid;
  if(!ci2.on){toast("来电显示未启用，在预订电话接口里打开");break}
  var cphone=act==="call-simulate"?"":($("#call-phone").value.trim());
  if(act==="call-simulate"){
   var simCust=S.custFiles.filter(function(c){return c.level==="高价值"})[0]||S.custFiles[0];
   cphone=simCust?simCust.phone:"13800002222"}
  if(!cphone){toast("先输入来电号码");break}
  announce("reserve","来电 "+cphone+"，请接预订");
  incomingCallModal(cphone);break}
 case "call-book":case "call-book-input":{
  ensureReserveCfg();
  var cbPhone=act==="call-book-input"?($("#call-phone")?$("#call-phone").value.trim():"")
   :(el.getAttribute("data-phone")||"");
  var cbCust=(id?S.custFiles.filter(function(x){return x.id===id})[0]:null)
   ||(cbPhone?custByPhoneOrName(cbPhone,""):null);
  if(!cbPhone&&cbCust)cbPhone=cbCust.phone;
  if(!cbPhone){toast("先输入来电号码");break}
  var cbMember=(S.members||[]).filter(function(m){return m.phone===cbPhone})[0];
  rvDraftForm=Object.assign({},rvDraftForm||{},{name:cbCust?cbCust.name:cbMember?cbMember.name:"",
   phone:cbPhone,source:"电话",date:resDate,
   sales:cbCust?cbCust.owner:($("#call-owner")?$("#call-owner").value.trim()||"小王":"小王"),
   note:cbCust?(cbCust.pref||""):"",sign:cbCust?(cbCust.company||""):"",fromCall:true});
  closeModal();preOrderCtx=null;view="reserve";render();
  var cbEl=document.getElementById("resNew");
  if(cbEl)cbEl.scrollIntoView({behavior:"smooth",block:"start"});
  var cbFocus=document.getElementById(rvDraftForm.name?"rv-people":"rv-name");
  if(cbFocus)cbFocus.focus();
  toast("来电 "+cbPhone+" 接预订：填时间人数桌台，可预点菜");break}
 case "call-book-cancel":
  if(rvDraftForm)delete rvDraftForm.fromCall;render();
  var ccEl=document.getElementById("resNew");if(ccEl)ccEl.scrollIntoView({block:"start"});
  toast("已取消来电标记");break;
 case "call-iface-save":{
  var ci3=ensureDevices().callerid;
  ci3.on=$("#ci-on").checked;ci3.popup=$("#ci-popup").checked;
  ci3.member=$("#ci-member").checked;ci3.record=$("#ci-record").checked;
  ci3.line=$("#ci-line").value;ci3.iface=$("#ci-iface").value;
  log("预订电话接口",(ci3.on?"启用":"停用")+" "+ci3.line+" "+ci3.iface+" 弹屏"+(ci3.popup?"开":"关"));
  render();toast("电话接口已保存："+(ci3.on?ci3.line+" · "+ci3.iface+" · 来电弹屏"+(ci3.popup?"开":"关"):"已停用"));
  var ciEl=document.getElementById("resCall");if(ciEl)ciEl.scrollIntoView({block:"start"});
  break}
 case "call-miss":{
  ensureReserveCfg();
  var cm=id?S.custFiles.filter(function(x){return x.id===id})[0]:null;
  var cmPhone=cm?cm.phone:(el.getAttribute("data-phone")||"");
  var cmName=cm?cm.name:(cmPhone||"陌生号码");
  S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:cmPhone,
   name:cmName,result:"未接",note:"来电未接，已生成回拨任务",owner:cm?cm.owner:"小王"});
  S.reserveTasks.unshift({id:uid("rt"),title:"回拨"+cmName+" "+cmPhone+" 确认订座需求",
   type:"回访",cust:cm?cm.name:"",due:today(),owner:cm?cm.owner:"小王",priority:"高",done:false});
  closeModal();render();toast("已记录未接来电并生成回拨任务："+cmName);break}
 case "call-add":{
  ensureReserveCfg();
  var caphone=$("#call-phone").value.trim();if(!caphone){toast("填来电号码");break}
  var cacust=custByPhoneOrName(caphone,"");
  var caresult=$("#call-result").value,caowner=$("#call-owner").value.trim()||"店长";
  S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:caphone,
   name:cacust?cacust.name:"陌生号码",result:caresult,
   note:$("#call-note").value.trim(),owner:caowner});
  if(caresult==="未接")
   S.reserveTasks.unshift({id:uid("rt"),title:"回拨"+(cacust?cacust.name:caphone)+" "+caphone,
    type:"回访",cust:cacust?cacust.name:"",due:today(),owner:caowner,priority:"高",done:false});
  if(caresult==="投诉"){
   S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),
    cust:cacust?cacust.name:caphone,phone:caphone,type:"来电投诉",
    detail:$("#call-note").value.trim()||"客人来电投诉",action:"店长回访处理"});
   S.reserveTasks.unshift({id:uid("rt"),title:"处理"+(cacust?cacust.name:caphone)+"来电投诉",
    type:"风控回访",cust:cacust?cacust.name:"",due:today(),owner:"店长",priority:"高",done:false})}
  render();toast("来电记录已保存："+(cacust?cacust.name:caphone)+" "+caresult);break}
 case "smart-speak":speak("智能中心提醒，请查看页面上的建议",true);break;
 }
}
/* 巨型事件分发拆分第二轮：监控网络模块动作（原 switch 内分支原样搬出） */
function handleMonitorNetAct(act,el,id,ctx,t,e){
 switch(act){
 case "relay-publish":relayPublishMenu().then(function(){tqRerender()})
   .catch(function(e){toast("发布失败："+e.message)});break;
 case "relay-codes":relayGenCodes().then(function(){tqGenerated=true;tqRerender()})
   .catch(function(e){toast("生成失败："+e.message)});break;
 case "sync-now":if(!cloudToken()){toast("先云端登录再云同步");break}
   syncNow().then(function(){toast(syncMsg||"云同步完成");tqRerender()});break;
 case "term-filter":termF=el.getAttribute("data-v")||"all";render();
   var tfEl=document.getElementById("terminalMonitor");
   if(tfEl)tfEl.scrollIntoView({block:"start"});break;
 case "term-search":termQ=($("#term-q")||{}).value?$("#term-q").value.trim():"";render();
   var tsEl=document.getElementById("terminalMonitor");
   if(tsEl)tsEl.scrollIntoView({block:"start"});break;
 case "term-search-clear":termQ="";render();
   var tcEl=document.getElementById("terminalMonitor");
   if(tcEl)tcEl.scrollIntoView({block:"start"});break;
 case "term-monitor":termMonitorModal();break;
 case "term-refresh":{ensureTerminals().forEach(function(x){
    if(x.status!=="offline"){x.lastSeenSec=Math.floor(Math.random()*12);
     x.lastActiveAt=nowT();x.loggedIn=true;
     if(x.battery>0&&x.battery<100&&Math.random()<0.3)x.battery--}
    else x.lastSeenSec=(x.lastSeenSec||0)+15});
   render();var tmEl=document.getElementById("terminalMonitor");
   if(tmEl)tmEl.scrollIntoView({block:"start"});
   toast("终端在线情况已刷新");break}
 case "term-detail":termDetailModal(ensureTerminals().filter(function(x){return x.id===id})[0]);break;
 case "term-table":{var tx=ensureTerminals().filter(function(x){return x.id===id})[0];
   var tt=tx&&tx.table?S.tables.filter(function(t){return t.name===tx.table})[0]:null;
   if(!tt){toast("这台终端当前没绑定桌台");break}
   view="biz";curTable=tt.link||tt.id;render();viewTop();break}
 case "term-remind":{var rx=ensureTerminals().filter(function(x){return x.id===id})[0];
   if(!rx)break;
   log("终端提醒",rx.person+" "+(rx.status==="offline"?"提醒上线":"发提醒"));
   opLog("收银台（老板）","老板",rx.status==="offline"?"提醒上线":"发提醒",
    rx.table||"—",0,"提醒 "+rx.person+"（"+rx.code+"）");
   toast(rx.status==="offline"
     ?"已提醒 "+rx.person+" 上线（手机会收到提醒）"
     :"提醒已发到 "+rx.person+" 手机");save();break}
 case "term-toggle":{var gx=ensureTerminals().filter(function(x){return x.id===id})[0];
   if(!gx)break;
   if(gx.status!=="offline"){gx.status="offline";gx.lastSeenSec=0;
     gx.loggedIn=false;gx.lastActiveAt=nowT();
     gx.activity=gx.role==="客人扫码"?"已断开":"已下线";
     log("终端下线",gx.person+" "+gx.code);
     opLog("收银台（老板）","老板",
      gx.role==="客人扫码"?"断开会话":"强制下线",gx.table||"—",0,
      gx.person+"（"+gx.code+"）被下线");
     toast(gx.person+" 已"+(gx.role==="客人扫码"?"断开会话":"强制下线"))}
   else{gx.status="idle";gx.lastSeenSec=3;gx.loggedIn=true;gx.lastActiveAt=nowT();
     gx.activity=gx.role==="客人扫码"?"在线":"在线空闲";
     if(gx.loginAt==="—")gx.loginAt=nowT();
     log("终端上线",gx.person+" "+gx.code);
     opLog(gx.person,gx.role,"登录",gx.table||"—",0,
      gx.role==="客人扫码"?"重新扫码进入点餐":"手机重新登录点餐");
     toast(gx.person+" 已恢复在线")}
   render();var tmEl2=document.getElementById("terminalMonitor");
   if(tmEl2)tmEl2.scrollIntoView({block:"start"});break}
 case "sim-scan":{var busy=S.tables.filter(function(x){return x.status==="busy"})[0]||S.tables[0];
   announce("scan",busy.name+" 扫码下单");toast(busy.name+" 扫码下单已播报");break}
 case "sim-waiter":{var busy2=S.tables.filter(function(x){return x.status==="busy"})[0]||S.tables[0];
   announce("waiter",busy2.name+" 呼叫服务员");toast(busy2.name+" 呼叫服务员已播报");break}
 case "sim-reserve":announce("reserve","预订客人已到店");toast("预订到店已播报");break;
 case "dvr-save":{ensureDvrs();
   var dv=S.dvrs.filter(function(d){return d.id===window._dvrId})[0];
   if(!dv){dv={id:uid("dvr")};S.dvrs.push(dv);window._dvrId=dv.id}
   dv.name=$("#dvr-name").value.trim()||$("#dvr-brand").value+"录像机";
   dv.brand=$("#dvr-brand").value;dv.ip=$("#dvr-ip").value.trim();
   dv.port=parseInt($("#dvr-port").value,10)||554;
   dv.httpPort=parseInt($("#dvr-http").value,10)||80;
   dv.user=$("#dvr-user").value.trim();
   var _dp=$("#dvr-pass").value;if(_dp)dv.pass=_dp;
   dv.channels=Math.max(1,Math.min(256,
    parseInt($("#dvr-channels").value,10)||8));
   dv.rtspTpl=$("#dvr-rtsp").value.trim();
   dv.hlsTpl=$("#dvr-hls").value.trim();
   log("硬盘录像机","保存 "+dv.name+" "+dv.brand+" "+dv.ip+" "+dv.channels+"路");
   save();render();toast("录像机已保存，"+dv.channels+" 路，RTSP 已自动生成");
   break}
 case "dvr-add":ensureDvrs();
   var nd={id:uid("dvr"),name:"",brand:"海康威视",ip:"",port:554,
    httpPort:80,user:"admin",pass:"",channels:8,rtspTpl:"",hlsTpl:""};
   S.dvrs.push(nd);window._dvrId=nd.id;window._dvrBig=0;
   save();render();toast("已新增录像机，填 IP 账号密码保存");break;
 case "dvr-pick":window._dvrId=id;window._dvrBig=0;window._dvrTest="";
   render();break;
 case "dvr-del":ensureDvrs();
   S.dvrs=S.dvrs.filter(function(d){return d.id!==id});
   window._dvrId=S.dvrs.length?S.dvrs[0].id:null;window._dvrBig=0;
   save();render();toast("录像机已删除");break;
 case "dvr-grid":window._dvrGrid=el.getAttribute("data-v")==="all"
   ?"all":parseInt(el.getAttribute("data-v"),10);
   window._dvrBig=0;render();break;
 case "dvr-big":{var _ch=parseInt(el.getAttribute("data-v"),10);
   window._dvrBig=window._dvrBig===_ch?0:_ch;render();break}
 case "dvr-playback":{ensureDvrs();
   var pd=S.dvrs.filter(function(d){return d.id===window._dvrId})[0];
   if(!pd||!pd.ip){toast("先填录像机 IP 并保存");break}
   dvrPlaybackModal(pd);break}
 case "dvr-test":{ensureDvrs();
   var td=S.dvrs.filter(function(d){return d.id===window._dvrId})[0];
   if(!td||!td.ip){toast("先填录像机 IP 并保存");break}
   window._dvrTest="正在测试 "+td.ip+":"+(td.httpPort||80)+" …";render();
   (function(){
    var done=false;
    var timer=setTimeout(function(){
     if(done)return;done=true;
     window._dvrTest="未连接："+td.ip+" 网页端口无响应，检查录像机开机、网线、IP 是否同一网段";
     render()},4000);
    fetch("http://"+td.ip+":"+(td.httpPort||80)+"/",
     {mode:"no-cors",cache:"no-store"})
     .then(function(){if(done)return;done=true;clearTimeout(timer);
      window._dvrTest="录像机网页端口有响应，可点回放登录；RTSP 播放仍需 HLS 转码";
      render()})
     .catch(function(){if(done)return;done=true;clearTimeout(timer);
      window._dvrTest="未连接：浏览器连不上 "+td.ip
       +"，检查 IP/网段/录像机是否开机（https 页面连 http 设备也可能被浏览器拦截）";
      render()})})();
   break}
 case "camera-save":{ensureCameras();
   var cam=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   if(!cam){cam={id:uid("cam")};S.cameras.push(cam);window._cameraId=cam.id}
   cam.name=$("#cam-name").value.trim()||$("#cam-brand").value+"摄像头";
   cam.brand=$("#cam-brand").value;cam.place=$("#cam-place").value.trim();
   cam.serial=$("#cam-serial").value.trim();cam.ip=$("#cam-ip").value.trim();
   cam.auth=$("#cam-auth").value;
   cam.stream=$("#cam-stream").value.trim();
   cam.playback=$("#cam-playback").value.trim();
   log("监控摄像头","保存 "+cam.name+" "+cam.brand+" "+cam.auth);
   save();render();
   toast(cam.auth==="已授权"&&cam.stream
    ?"摄像头已保存，实时画面已接入"
    :"摄像头已保存，正式使用需完成摄像头授权并填播放地址");break}
 case "camera-add":ensureCameras();window._cameraId="";render();
   toast("填新摄像头信息后保存");break;
 case "camera-pick":window._cameraId=id;render();break;
 case "camera-del":ensureCameras();
   S.cameras=S.cameras.filter(function(c){return c.id!==id});
   window._cameraId=S.cameras.length?S.cameras[0].id:"";
   save();render();toast("摄像头已删除");break;
 case "camera-live":{ensureCameras();
   var lc=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   var lv=$("#camVideo");
   if(lc&&lc.stream&&lv){lv.src=lc.stream;lv.play();toast("实时画面播放中")}
   else toast("先完成摄像头授权并填实时画面地址");break}
 case "camera-playback":{ensureCameras();
   var pc=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   var pv2=$("#camVideo");
   if(pc&&pc.playback&&pv2){pv2.src=pc.playback;pv2.play();
    toast("回放 "+($("#cam-pb-date").value||"")+" "+($("#cam-pb-time").value||""))}
   else toast("先填回放地址（平台授权后返回的回放 HLS 地址）");break}
 case "camera-snapshot":{ensureCameras();
   var sv=$("#camVideo");
   var sc4=S.cameras.filter(function(c){return c.id===window._cameraId})[0];
   if(!sv||!sv.videoWidth){toast("实时画面出来后才能抓拍");break}
   try{
    var cv=document.createElement("canvas");
    cv.width=sv.videoWidth;cv.height=sv.videoHeight;
    cv.getContext("2d").drawImage(sv,0,0);
    var data=cv.toDataURL("image/jpeg",0.82);
    S.cameraSnaps.unshift({id:uid("snap"),
     name:sc4?sc4.name:"摄像头",time:localToday()+" "+nowT(),data:data});
    S.cameraSnaps=S.cameraSnaps.slice(0,30);
    var a=document.createElement("a");
    a.href=data;a.download="抓拍-"+nowT().replace(":","")+".jpg";a.click();
    log("监控抓拍",sc4?sc4.name:"摄像头");save();render();
    toast("抓拍已保存并下载");
   }catch(err){toast("抓拍失败，画面源不允许截图时请在平台里抓拍")}
   break}
 case "net-type":
   S.settings.netType=el.getAttribute("data-v");save();render();
   toast("本机连接已设为"+S.settings.netType);break;
 case "net-real-run":netRun(netTargets());break;
 case "ip-test":{
   var ip=$("#ip-test-host").value.trim();
   window._ipHost=ip;
   var parts=ip.split(".").map(function(x){return parseInt(x,10)});
   var valid=parts.length===4&&parts.every(function(x){
    return !isNaN(x)&&x>=0&&x<=255})
    &&/^\d+\.\d+\.\d+\.\d+$/.test(ip);
   if(!valid){window._ipOut="IP格式不对："+(ip||"（空）")
     +"\n正确格式如 192.168.1.64";render();break}
   var kind=parts[0]===10||(parts[0]===172&&parts[1]>=16&&parts[1]<=31)
     ||(parts[0]===192&&parts[1]===168)?"私网IP（局域网）"
     :parts[0]===127?"回环IP（本机）":"公网IP";
   window._ipOut="正在测试 "+ip+" …";render();
   httpPing("http://"+ip+"/",4,function(times,blocked){
    window._ipOut="IP "+ip+"\n类型 "+kind
     +"\n网段 "+parts[0]+"."+parts[1]+"."+parts[2]+".0/24"
     +(blocked?"\n连通 浏览器拦截：https 页面测不了局域网地址，这不是设备离线。"
       +"\n在电脑 cmd 里测：ping "+ip
      :"\n连通 "+pingSummary(times,4)
       +(times.length?"":"\n测不通：设备可能离线或没开 http 服务，用电脑 连通测试 命令再测"))
     +"\n时间 "+localToday()+" "+nowT();
    render()});
   break}
 case "ip-public":{
   window._ipOut="正在查询本机公网IP…";render();
   fetch("https://api.ipify.org?format=json",{cache:"no-store"})
    .then(function(r){return r.json()})
    .then(function(j){window._ipOut="本机公网IP "+(j.ip||"查不到")
      +"\n时间 "+localToday()+" "+nowT();render()})
    .catch(function(){window._ipOut="公网IP查询失败，检查外网";render()});
   break}
 case "ip-conflict-check":{
   var found=ipConflictList();
   window._ipFixOut=found.length
    ?"检测到 "+found.length+" 处冲突：\n"
     +found.map(function(c){return "· "+c.text}).join("\n")
     +"\n点「自动避开冲突」换空闲IP。"
    :"IP冲突检测完成：无冲突。";
   render();toast(found.length?"发现 "+found.length+" 处IP冲突":"无IP冲突");
   break}
 case "ip-conflict-fix":{
   var plan3=netPlan(),changes=[];
   if(subnetSeg(plan3.storeSubnet)===subnetSeg(plan3.guestSubnet)
    ||String(plan3.storeVlan)===String(plan3.guestVlan)){
    var usedSegs2={};
    allDeviceIps().forEach(function(d){usedSegs2[segOf(d.ip)]=true});
    var sSeg=subnetSeg(plan3.storeSubnet)||"192.168.1";
    var parts3=sSeg.split(".");
    for(var cand3=20;cand3<=250;cand3+=10){
     var seg3=parts3[0]+"."+parts3[1]+"."+cand3;
     if(seg3!==sSeg&&!usedSegs2[seg3]){
      plan3.guestSubnet=seg3+".0/24";plan3.guestGateway=seg3+".1";break}}
    if(String(plan3.storeVlan)===String(plan3.guestVlan))
     plan3.guestVlan=parseInt(plan3.storeVlan,10)+10||20;
    changes.push("客人网段改为 "+plan3.guestSubnet
     +"，客人VLAN改为 "+plan3.guestVlan)}
   var guard=0;
   while(guard++<50){
    var confs=ipConflictList().filter(function(c){return c.obj});
    var dupIps={};
    allDeviceIps().forEach(function(d){
     (dupIps[d.ip]=dupIps[d.ip]||[]).push(d)});
    var target=null;
    Object.keys(dupIps).forEach(function(ip){
     if(!target&&dupIps[ip].length>1){
      var movable=dupIps[ip].filter(function(d){return d.obj});
      if(movable.length>1||(movable.length===1
        &&dupIps[ip].length>movable.length))target=movable[movable.length-1]}});
    if(!target&&confs.length){
     var c0=confs[0];
     target=allDeviceIps().filter(function(d){return d.obj===c0.obj})[0]}
    if(!target)break;
    var used={};
    allDeviceIps().forEach(function(d){used[d.ip]=true});
    var newIp=freeStaticIp(used);
    if(!newIp){changes.push("店面网段没有空闲固定IP了");break}
    changes.push(target.name+"（"+target.type+"）"+target.obj.ip
     +" → "+newIp);
    target.obj.ip=newIp}
   var remain=ipConflictList();
   window._ipFixOut=changes.length
    ?"已自动避开：\n"+changes.map(function(c){return "· "+c}).join("\n")
     +(remain.length?"\n还剩 "+remain.length+" 处需手动处理：\n"
       +remain.map(function(c){return "· "+c.text}).join("\n")
      :"\n现在无IP冲突。")
    :(remain.length?"没有可自动避开的，剩 "+remain.length+" 处：\n"
       +remain.map(function(c){return "· "+c.text}).join("\n")
      :"本来就无IP冲突，不用避开。");
   save();render();
   toast(changes.length?"已自动避开 "+changes.length+" 处冲突":"无可自动避开的冲突");
   break}
 }
}
/* 巨型事件分发拆分第二轮：设备接入模块动作（原 switch 内分支原样搬出） */
function handleDeviceAct(act,el,id,ctx,t,e){
 switch(act){
  case "soft-install":{if(window.dscjTools&&dscjTools.softInstall){toast("正在下载安装包…");dscjTools.softInstall(el.getAttribute("data-v")).then(function(r){toast(r&&r.msg||"已打开安装包")})}else toast("电脑版程序里点这个自动下载安装");break}
  case "driver-run":{if(window.dscjTools&&dscjTools.driverRun){dscjTools.driverRun(el.getAttribute("data-v")).then(function(r){toast(r&&r.msg||"已打开安装包")})}else toast("电脑版程序里点这个直接装，网页版请去官网下载");break}
  case "driver-universal":{if(window.dscjTools&&dscjTools.drivers){toast("正在预装万能驱动…");dscjTools.drivers().then(function(r){toast(r&&r.msg||"预装完成")})}else toast("电脑版程序里点这个不用联网预装");break}
  case "driver-open":{var du=el.getAttribute("data-url");if(du){try{window.open(du,"_blank")}catch(e){}toast("已打开官网驱动页，下载安装后回来测试打印")}break}
 case "dev-tab":deviceTab=el.getAttribute("data-v");render();viewTop();break;
 case "dev-save":{var dk=el.getAttribute("data-k"),dd=ensureDevices(),dv=function(id){return $("#"+id).value},
   dc=function(id){return $("#"+id).checked};
   if(dk==="drawer")Object.assign(dd.drawer,{on:dc("drawer-on"),conn:dv("drawer-conn"),
    cash:dc("drawer-cash"),change:dc("drawer-change"),manual:dc("drawer-manual")});
   else if(dk==="scanner")Object.assign(dd.scanner,{on:dc("scanner-on"),conn:dv("scanner-conn"),
    mode:dv("scanner-mode"),enter:dc("scanner-enter")});
   else if(dk==="display")Object.assign(dd.display,{on:dc("display-on"),type:dv("display-type"),
    conn:dv("display-conn"),amt:dc("display-amt"),change:dc("display-change"),
    welcomeOn:dc("display-welcome-on"),welcome:dv("display-welcome").trim()||"欢迎光临"});
   else if(dk==="bigscreen")Object.assign(dd.bigscreen,{on:dc("bigscreen-on"),mode:dv("bigscreen-mode"),
    conn:dv("bigscreen-conn"),ip:$("#bigscreen-ip")?dv("bigscreen-ip").trim():dd.bigscreen.ip,res:dv("bigscreen-res"),orient:dv("bigscreen-orient"),
    content:dv("bigscreen-content"),font:dv("bigscreen-font"),theme:dv("bigscreen-theme"),
    interval:Math.min(120,Math.max(3,parseInt(dv("bigscreen-interval"),10)||10)),
    brightness:Math.min(100,Math.max(0,parseInt(dv("bigscreen-brightness"),10)||0)),volume:Math.min(100,Math.max(0,parseInt(dv("bigscreen-volume"),10)||0)),
    autoOn:dc("bigscreen-auto"),onTime:dv("bigscreen-on-time")||"08:00",offTime:dv("bigscreen-off-time")||"22:00",
    reconnect:dc("bigscreen-reconnect")});
   else if(dk==="caller")Object.assign(dd.caller,{on:dc("caller-on"),conn:dv("caller-conn"),
    volume:Math.min(100,Math.max(0,parseInt(dv("caller-volume"),10)||0)),voice:dv("caller-voice"),rate:dv("caller-rate"),
    repeat:dv("caller-repeat"),showNum:dc("caller-show-num"),showTable:dc("caller-show-table"),
    showDish:dc("caller-show-dish"),prefix:dv("caller-prefix"),suffix:dv("caller-suffix"),
    ip:dv("caller-ip"),port:dv("caller-port"),com:dv("caller-com"),baud:dv("caller-baud"),usbName:dv("caller-usb"),btName:dv("caller-bt")});
    if($("#caller-scan-qr"))voiceCallCfg().on=dc("caller-scan-qr");
   else if(dk==="card")Object.assign(dd.card,{on:dc("card-on"),type:dv("card-type"),
    conn:dv("card-conn"),auto:dc("card-auto")});
   else if(dk==="paybox")Object.assign(dd.paybox,{on:dc("paybox-on"),brand:dv("paybox-brand"),
    conn:dv("paybox-conn"),no:dv("paybox-no").trim(),wx:dc("paybox-wx"),ali:dc("paybox-ali"),
    union:dc("paybox-union")});
   else if(NEW_DEV[dk]){dd[dk].on=dc(dk+"-on");
    NEW_DEV[dk].fields.forEach(function(f){var fe=$("#"+dk+"-"+f[0]);if(!fe)return;
     if(f[2]==="switch")dd[dk][f[0]]=fe.checked;
     else if(f[2]==="num"||f[2]==="range"){
      var nv=parseFloat(fe.value);if(!isFinite(nv))nv=0;
      if(f[0]==="tmin"||f[0]==="tmax")nv=Math.min(80,Math.max(-50,nv));
      else if(/lowbat|hmax/.test(f[0]))nv=Math.min(100,Math.max(0,nv));
      else if(/warnMin|timeout|keep/.test(f[0]))nv=Math.min(240,Math.max(0,nv));
      else if(f[0]==="interval")nv=Math.min(3600,Math.max(1,nv));
      else nv=Math.min(100,Math.max(0,nv));
      dd[dk][f[0]]=nv}
     else dd[dk][f[0]]=fe.value.trim()})}
   var ifEl=$("#"+dk+"-iface");
   if(ifEl&&dd[dk]){dd[dk].iface=ifEl.value;
    ["ip","port","com","baud","bt"].forEach(function(f){
     var fe2=$("#"+dk+"-"+f);if(fe2)dd[dk][f]=fe2.value.trim()})}
   var dn=(DEVICE_LIST.filter(function(m){return m[0]===dk})[0]||[])[1]||dk;
   log("设备设置",dn);render();toast(dn+"设置已保存");break}
 case "dev-conn-test":{var ck=el.getAttribute("data-k"),cd2=ensureDevices()[ck],snap2=snapForm();
   ["iface","ip","port","com","baud","bt"].forEach(function(f){
    var fe=$("#"+ck+"-"+f);if(fe)cd2[f]=fe.value.trim()});
   var cname=(DEVICE_LIST.filter(function(m){return m[0]===ck})[0]||[])[1]||ck;
   var detail=(cd2.iface==="网口"||cd2.iface==="WiFi")?(cd2.ip?cd2.ip+":"+(cd2.port||"9100"):"")
    :cd2.iface==="串口"?cd2.com+" · "+cd2.baud
    :cd2.iface==="蓝牙"?(cd2.bt||cname+"蓝牙"):"USB";
   var ipBad=(cd2.iface==="网口"||cd2.iface==="WiFi")&&cd2.ip
    &&!/^(\d{1,3}\.){3}\d{1,3}$/.test(cd2.ip);
   var ipOct=true;if((cd2.iface==="网口"||cd2.iface==="WiFi")&&cd2.ip&&!ipBad)ipOct=cd2.ip.split(".").every(function(x){return +x<=255});
   var portN=parseInt(cd2.port,10);
   var portBad=(cd2.iface==="网口"||cd2.iface==="WiFi")&&cd2.port
    &&(!(portN>=1&&portN<=65535));
   devTest[ck+"Conn"]=!devOn(ck)?cname+"未启用"
    :(ipBad||!ipOct&&cd2.ip)?"IP地址格式不对，填如 192.168.1.100"
    :portBad?"端口不对，应在 1-65535 之间"
    :detail?cd2.iface+" · "+detail+" · 已填配置 · "+nowT():"未填IP地址";
   log("接口测试",cname+" "+devTest[ck+"Conn"]);save();render();restoreForm(snap2);
   toast(devTest[ck+"Conn"]);break}
 case "dev-test":{var tk=el.getAttribute("data-k"),td=ensureDevices();
   if(tk==="drawer"){if(td.drawer.on)openCashDrawer();
    devTest.drawer=td.drawer.on?"已发开箱指令到前台打印机 · "+nowT():"钱箱未启用";
    log("钱箱测试",devTest.drawer)}
   else if(tk==="scanner"){var code2=($("#scanner-code").value||"").trim()||"6901234567890";
    if(td.scanner.on&&handleCallQr(code2,"扫码枪")){break}
    devTest.scanner=td.scanner.on?code2:"扫码枪未启用";log("扫码测试",devTest.scanner)}
   else if(tk==="display"){devTest.display=td.display.on
     ?(td.display.welcomeOn?td.display.welcome+" · ":"")+"128.00":"客显未启用";
    log("客显测试",devTest.display)}
   else if(tk==="bigscreen"){devTest.bigscreen=td.bigscreen.on
     ?td.bigscreen.mode+" · "+td.bigscreen.content+" · "+td.bigscreen.conn+" · "+nowT():"显示大屏未启用";
    log("显示大屏测试",devTest.bigscreen)}
   else if(tk==="caller"){var cl2=td.caller;
    var cq3=S.queue.filter(function(q){return q.status==="called"});
    var wq4=S.queue.filter(function(q){return q.status==="waiting"});
    var cn=cq3.length?cq3[cq3.length-1].num:(wq4.length?wq4[0].num:1);
    var ctext=cl2.prefix+cn+cl2.suffix;
    if(cl2.on){try{var vtk=Object.keys(VOICE_TYPES).filter(function(k){return VOICE_TYPES[k].name===cl2.voice})[0];
     var vt2=VOICE_TYPES[vtk]||VOICE_TYPES.meadow,reps=parseInt(cl2.repeat,10)||1;
     var cv2=pickVoice(vtk);
     for(var ri=0;ri<reps;ri++){var u2=new SpeechSynthesisUtterance(ctext);if(cv2)u2.voice=cv2;u2.lang=vt2.lang||"zh-CN";
      u2.volume=cl2.volume/100;u2.pitch=vt2.pitch;
      u2.rate=(cl2.rate==="慢"?0.8:cl2.rate==="快"?1.25:1)*vt2.rateMul;
      speechSynthesis.speak(u2)}}catch(e){}}
    devTest.caller=cl2.on?ctext+" · "+nowT():"叫号器未启用";
    log("叫号测试",devTest.caller)}
   else if(tk==="card"){var mm=S.members[0];
    devTest.card=td.card.on&&mm?mm.cardNo+" · "+mm.name:"读卡器未启用";
    log("读卡测试",devTest.card)}
   else if(NEW_DEV[tk]){var nc=td[tk],nn=NEW_DEV[tk].name;
    if(!nc.on)devTest[tk]=nn+"未启用";
    else if(tk==="facepay")devTest[tk]="刷脸成功 · "+(S.members[0]?S.members[0].name:"会员")+" · "+money(1);
    else if(tk==="alitouch")devTest[tk]="碰一下成功 · "+money(1);
    else if(tk==="aiscale")devTest[tk]=(S.dishes[0]?S.dishes[0].name+" · ":"")
     +(Math.round((0.8+Math.random()*1.8)*100)/100).toFixed(2)+" "+nc.unit;
    else if(tk==="kds")devTest[tk]="后厨单已推送 · "+((S.tables[0]||{}).name||"")+" · "+nc.station;
    else if(tk==="kiosk")devTest[tk]="测试单已生成 · "+nowT();
    else if(tk==="queue"){devTest[tk]="模拟取号（未进真实等位队列）"}
    else if(tk==="callerid")devTest[tk]="来电 13800002222 王总 · "+nowT();
    else if(tk==="robot"){nc.battery=Math.max(0,(nc.battery||86)-1);
     devTest[tk]="送餐中 · "+((S.tables[0]||{}).name||"")+" · 电量 "+nc.battery+"%"}
    else if(tk==="lock")devTest[tk]="已开锁 · "+nc.place+" · "+nowT();
    else if(tk==="sensor"){nc.temp=Math.round((23+Math.random()*3)*10)/10;
     nc.humi=Math.round(48+Math.random()*14);
     devTest[tk]="温度 "+nc.temp+"℃ · 湿度 "+nc.humi+"%"}
    log(nn+"测试",devTest[tk])}
   else if(tk==="paybox"){var pa=parseFloat($("#paybox-amt").value)||0;
    if(!td.paybox.on){devTest.paybox="支付盒未启用";devTest.payboxState=""}
    else if(pa<=0){toast("填测试金额");break}
    else{devTest.paybox="待扫码 · "+money(pa);devTest.payboxState="waiting";devTest.payboxAmt=pa}
    log("支付盒测试",devTest.paybox)}
   else if(tk==="paybox-ok"){devTest.paybox="支付成功 · "+money(devTest.payboxAmt||0);
    devTest.payboxState="";log("支付盒测试",devTest.paybox)}
   var _dk=tk==="paybox-ok"?"paybox":tk;
   if(devTest[_dk]&&tk!=="caller"&&tk!=="scanner"&&tk!=="drawer"
    &&devTest[_dk].indexOf("未启用")<0
    &&devTest[_dk].indexOf("本地模拟")<0)
    devTest[_dk]="本地模拟 · 设备未接通："+devTest[_dk];
   render();toast(devTest[_dk]||"已测试");
   if(tk==="callerid"&&ensureDevices().callerid.on)incomingCallModal("13800002222");
   break}
 case "dns-save":{
   var presetName=$("#dns-preset").value;
   var preset=DNS_PRESETS.filter(function(p){return p[0]===presetName})[0];
   var prim=$("#dns-primary").value.trim()||(preset?preset[1]:"");
   var sec=$("#dns-secondary").value.trim()||(preset?preset[2]:"");
   S.settings.dns={name:prim?presetName:"自动获取（DHCP）",
    primary:prim,secondary:prim?sec:""};
   save();render();toast("DNS已保存："+S.settings.dns.name
    +(prim?" "+prim:""));break}
 case "dns-copy":{
   var cmdEl=$("#dns-cmd");
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(cmdEl.value).then(
     function(){toast("设置命令已复制，粘到管理员终端执行")},
     function(){cmdEl.select();toast("已选中命令，手动复制")});
   else{cmdEl.select();toast("已选中命令，手动复制")}
   break}
 case "dns-auto":{
   toast("正在测速各DNS，自动选最快…");
   var cands=DNS_PRESETS.filter(function(p){return p[3]});
   var results=[],left=cands.length;
   cands.forEach(function(p){
    httpPing(p[3],2,function(times){
     results.push({name:p[0],primary:p[1],secondary:p[2],
      ms:times.length?Math.round(times.reduce(
       function(t,v){return t+v},0)/times.length):null});
     if(--left<=0){
      results.sort(function(x,y){
       return (x.ms==null?1e9:x.ms)-(y.ms==null?1e9:y.ms)});
      S.settings.dnsResults=results;
      var best=results.filter(function(r){return r.ms!=null})[0];
      if(best){S.settings.dns={name:best.name,primary:best.primary,
        secondary:best.secondary};save();render();
       toast("已自动设置最快DNS："+best.name+" "+best.primary
        +"（"+best.ms+" ms）")}
      else{save();render();toast("DNS测速全失败，检查网络后再试")}}})});
   break}
 case "ping-preset":
   window._pingHost=el.getAttribute("data-v");render();break;
 case "ping-run":{
   var host=$("#ping-host").value.trim();
   if(!host){toast("填要连通测试的IP或网址");break}
   window._pingHost=host;window._pingOut="正在连通测试 "+host+" …";render();
   var url=/^https?:\/\//.test(host)?host
    :(/^\d+\.\d+\.\d+\.\d+$/.test(host)?"http://"+host+"/":"https://"+host+"/");
   httpPing(url,4,function(times,blocked){
    window._pingOut=blocked
     ?"ping "+host+"\n浏览器拦截：https 页面测不了局域网 http 地址，这不是设备离线。"
      +"\n在电脑 cmd 里测：ping "+host+"\n时间 "+localToday()+" "+nowT()
     :"ping "+host+"\n"+pingSummary(times,4)
      +"\n时间 "+localToday()+" "+nowT();
    render();toast(blocked?"浏览器拦截，复制 连通测试 命令到电脑测"
     :times.length?"ping通了":"ping不通")});
   break}
 case "netdev-filter":
   window._netDevFilter=el.getAttribute("data-v");render();break;
 case "netdev-add":{
   if(!Array.isArray(S.netDevices))S.netDevices=[];
   var ndName=$("#netdev-name").value.trim();
   if(!ndName){toast("填设备名称");break}
   S.netDevices.push({id:uid("nd"),name:ndName,type:$("#netdev-type").value,
    ip:$("#netdev-ip").value.trim(),place:$("#netdev-place").value.trim(),
    status:""});
   save();render();toast("设备已添加，点一键检测全部在线");break}
 case "netdev-del":
   S.netDevices=(S.netDevices||[]).filter(function(d){return d.id!==id});
   save();render();toast("设备已删除");break;
 case "netdev-test":{
   var ndIp=el.getAttribute("data-v"),ndNm=el.getAttribute("data-name");
   toast("正在测试 "+ndNm+" "+ndIp+" …");
   httpPing("http://"+ndIp+"/",2,function(times,blocked){
    toast(blocked?ndNm+" "+ndIp+"：浏览器拦截，https 页面测不了局域网，用电脑 连通测试 "+ndIp
     :ndNm+" "+ndIp+"："+pingSummary(times,2))});
   break}
 case "netdev-check-all":{
   var jobs=[];
   (S.apDevices||[]).forEach(function(a){if(a.ip)jobs.push([a.ip,
    function(on){a.status=on?"online":"offline";
     a.lastSeen=localToday()+" "+nowT()}])});
   (S.cameras||[]).forEach(function(c){if(c.ip)jobs.push([c.ip,
    function(on){c.netStatus=on?"online":"offline"}])});
   (S.printers||[]).forEach(function(p){if(p.ip)jobs.push([p.ip,
    function(on){p.netStatus=on?"online":"offline"}])});
   (S.netDevices||[]).forEach(function(d){if(d.ip)jobs.push([d.ip,
    function(on){d.status=on?"online":"offline"}])});
   if(!jobs.length){toast("没有带IP的设备可检测");break}
   toast("正在检测 "+jobs.length+" 台设备在线…");
   var leftJobs=jobs.length,blockedJobs=0;
   jobs.forEach(function(job){
    httpPing("http://"+job[0]+"/",1,function(times,blocked){
     if(blocked)blockedJobs++;else job[1](times.length>0);
     if(--leftJobs<=0){save();render();
      toast(blockedJobs
       ?"浏览器拦截：https 页面测不了局域网设备，没把设备标成离线。用本地版或电脑 连通测试 命令测"
       :"全部设备在线检测完成")}})});
   break}
 case "ap-add":{
   if(!Array.isArray(S.apDevices))S.apDevices=[];
   var apName=$("#ap-name").value.trim();
   if(!apName){toast("填AP名称");break}
   var apNumF=function(sel){var v=$(sel).value.trim();
    return v===""?null:parseFloat(v)||0};
   var apData={name:apName,brand:$("#ap-brand").value,
    place:$("#ap-place").value.trim(),ip:$("#ap-ip").value.trim(),
    band:$("#ap-band").value,channel:$("#ap-channel").value.trim(),
    rateDown:apNumF("#ap-rate-down")||0,rateUp:apNumF("#ap-rate-up")||0,
    bandwidth:apNumF("#ap-bandwidth")||0,
    latency:apNumF("#ap-latency"),loss:apNumF("#ap-loss"),
    clients:parseInt($("#ap-clients").value,10)||0,
    maxClients:parseInt($("#ap-max-clients").value,10)||0,
    trafficDown:apNumF("#ap-traffic-down")||0,
    trafficUp:apNumF("#ap-traffic-up")||0,
    signal:parseInt($("#ap-signal").value,10)||0,
    mac:$("#ap-mac").value.trim(),power:$("#ap-power").value,
    ssidStore:$("#ap-ssid-store").value.trim(),
    ssidGuest:$("#ap-ssid-guest").value.trim(),
    roam:$("#ap-roam").value,
    roamDb:$("#ap-roam-db").value.trim()};
   var apExisting=S.apDevices.filter(function(a){
    return a.id===window._apEditId})[0];
   if(apExisting){Object.assign(apExisting,apData);
    window._apEditId=null;save();render();toast("AP网络数据已保存")}
   else{apData.id=uid("ap");apData.status="offline";apData.lastSeen="";
    S.apDevices.push(apData);save();render();
    toast("AP已添加，点刷新网络情况实测延迟丢包")}
   break}
 case "ap-edit":
   window._apEditId=id;render();
   var apCardEl=document.getElementById("apCard");
   if(apCardEl)apCardEl.scrollIntoView({block:"start"});
   toast("改完点保存AP修改");break;
 case "ap-edit-cancel":
   window._apEditId=null;render();break;
 case "ap-del":
   S.apDevices=(S.apDevices||[]).filter(function(a){return a.id!==id});
   if(window._apEditId===id)window._apEditId=null;
   save();render();toast("AP已删除");break;
 case "ap-test":case "ap-refresh":{
   if(!Array.isArray(S.apDevices))S.apDevices=[];
   var targets=act==="ap-test"
    ?S.apDevices.filter(function(a){return a.id===id}):S.apDevices;
   if(!targets.length){toast("先添加AP");break}
   toast("正在实测AP在线、延迟、丢包…");
   var pending=targets.length;
   targets.forEach(function(a){
    var finishAp=function(times){
     a.status=times.length?"online":"offline";
     a.latency=times.length?Math.round(times.reduce(
      function(t,v){return t+v},0)/times.length):null;
     a.loss=Math.round((4-times.length)/4*100);
     a.lastSeen=localToday()+" "+nowT();
     if(--pending<=0){save();render();
      toast("网络情况已刷新：在线 "
       +S.apDevices.filter(function(x){return x.status==="online"}).length
       +" 台，延迟丢包已实测")}};
    if(!a.ip){finishAp([]);return}
    if(lanBlocked("http://"+a.ip+"/")){
     a.status="unknown";a.latency=null;a.loss=null;
     a.lastSeen="浏览器拦截，未实测 "+localToday()+" "+nowT();
     if(--pending<=0){save();render();
      toast("浏览器拦截：https 页面测不了局域网 AP，没标离线。用本地版或电脑 连通测试 AP 的 IP")}
     return}
    var times=[],tries=0;
    var probe=function(){
     if(tries>=4){finishAp(times);return}
     tries++;
     var t0=Date.now(),done=false;
     var ctl=window.AbortController?new AbortController():null;
     var timer=setTimeout(function(){
      if(!done){done=true;if(ctl)ctl.abort();probe()}},1500);
     fetch("http://"+a.ip+"/?t="+t0+"_"+tries,
      {mode:"no-cors",cache:"no-store",signal:ctl?ctl.signal:undefined})
      .then(function(){if(!done){done=true;clearTimeout(timer);
        times.push(Date.now()-t0);probe()}})
      .catch(function(){if(!done){done=true;clearTimeout(timer);probe()}})};
    probe()});
   break}
 }
}
/* 巨型事件分发拆分第二轮：小票设备模块动作（原 switch 内分支原样搬出） */
function handleReceiptDevAct(act,el,id,ctx,t,e){
 switch(act){
 case "scale-auto":{scaleReadReal();break}
 case "scale-zero":{scaleZeroReadback();break}
 case "weigh-add":{var d2=dishById(id),kg=Math.round(scaleToJin(parseFloat($("#weigh-kg").value)||0)*100)/100;
   if(dishPriceBad(d2)){toast(d2.name+" 价格异常，先在菜品设置改价");break}
   if(kg<=0){toast("先称重或填重量");break}
   var _maxJin=(S.settings&&+S.settings.scaleMaxJin)||600;
   if(kg>_maxJin){toast("称重超上限 "+kg+" 斤（上限 "+_maxJin+" 斤），已拦截不入单");break}
   var wdms=dishMarketState(d2,ctxMarketTable(ctx));
   if(!wdms.ok){toast(d2.name+" "+wdms.reason);break}
   addToOrder(orderOf(ctx),d2,1,"称重 "+kg+"斤",kg,null,ctxMarketTable(ctx));closeModal();render();break}
 case "scale-save":S.settings.scaleBrand=$("#scale-brand").value;S.settings.scaleConn=$("#scale-conn").value;
   S.settings.scaleUnit=$("#scale-unit").value;S.settings.scaleAuto=$("#scale-auto").checked;
   S.settings.scaleStable=$("#scale-stable").checked;S.settings.scaleTare=$("#scale-tare").checked;
   var scd=ensureDevices().scale,sif=$("#scale-iface");
   if(sif){scd.iface=sif.value;
    ["ip","port","com","baud","bt"].forEach(function(f){
     var sfe=$("#scale-"+f);if(sfe)scd[f]=sfe.value.trim()})}
   log("电子秤设置",S.settings.scaleBrand+" · "+S.settings.scaleConn+" · "+S.settings.scaleUnit);
   render();toast("电子秤设置已保存");break;
 case "scale-test":{scaleReadReal();break}
 case "scale-test-zero":{scaleZeroReadback();break}
 case "drawer-open":openCashDrawer();break;
 case "sound-record":{
   var rk=el.getAttribute("data-k");
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia
    ||typeof MediaRecorder==="undefined"){
    toast("这台设备不支持录音，可上传音频文件");break}
   navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
    var rec=new MediaRecorder(stream),chunks=[];
    window._recorder=rec;window._recordingKind=rk;
    rec.ondataavailable=function(ev){if(ev.data.size)chunks.push(ev.data)};
    rec.onstop=function(){
     stream.getTracks().forEach(function(tr){tr.stop()});
     window._recordingKind="";window._recorder=null;
     var blob=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
     if(blob.size>1500000){render();toast("录得太长了，录短一点");return}
     var fr=new FileReader();
     fr.onload=function(){
      var cfg=clickSoundCfg();
      if(!cfg.custom)cfg.custom={};
      cfg.custom[rk]={name:"录音 "+nowT(),data:fr.result};
      save();render();toast("录音已保存为音效，试听一下");
      playClickSound(rk)};
     fr.readAsDataURL(blob)};
    rec.start();render();toast("正在录音，说完点停止录制");
   }).catch(function(){toast("没拿到麦克风权限，允许后重试")});
   break}
 case "sound-record-stop":
   if(window._recorder)window._recorder.stop();
   break;
 case "sound-clear-custom":{var sc3=clickSoundCfg();
   if(sc3.custom)delete sc3.custom[el.getAttribute("data-k")];
   save();render();toast("自定义音频已清除，恢复内置音效");break}
 case "sound-save":{var sc=clickSoundCfg();
   sc.on=$("#snd-on").checked;sc.type=$("#snd-type").value;
   sc.volume=(parseInt($("#snd-vol").value,10)||0)/100;
   sc.vibrate=$("#snd-vibrate").checked;
   sc.vibrateLevel=$("#snd-vibrate-level").value;
   save();render();toast("点击音效已保存"+(sc.on?"":"（已关闭）"));break}
 case "sound-test-dish":case "sound-test-pay":case "sound-test-click":{
   var sc2=clickSoundCfg();
   sc2.on=true;sc2.type=$("#snd-type").value;
   sc2.volume=(parseInt($("#snd-vol").value,10)||0)/100;
   var tk2=act==="sound-test-dish"?"dish"
    :act==="sound-test-pay"?"pay":"click";
   sc2.vibrate=$("#snd-vibrate").checked;
   sc2.vibrateLevel=$("#snd-vibrate-level").value;
   if(sc2.type==="none")toast("音效种类：无，不出声");
   playClickSound(tk2);clickVibrate(tk2);break}
 case "ticket-field-up":case "ticket-field-down":{
   var tcF=ensureTicketCfg(ticketEditType);
   tcF.fieldCfg=tcF.fieldCfg||{};
   TICKET_FIELDS.forEach(function(x){
    var eS=document.getElementById("tkf-size-"+x[0]);
    var eT=document.getElementById("tkf-text-"+x[0]);
    var eC=document.getElementById("tk-"+x[0]);
    if(eC)tcF[x[0]]=!!eC.checked;
    var szF=eS?parseInt(eS.value,10)||0:0;
    var txF=eT?eT.value.trim():"";
    if(szF||txF)tcF.fieldCfg[x[0]]={size:szF,text:txF};
    else delete tcF.fieldCfg[x[0]]});
   var seqF=ticketFieldSeq(tcF);
   var keyF=el.getAttribute("data-v"),idxF=seqF.indexOf(keyF);
   var toF=act==="ticket-field-up"?idxF-1:idxF+1;
   if(idxF>=0&&toF>=0&&toF<seqF.length){
    var tmpF=seqF[idxF];seqF[idxF]=seqF[toF];seqF[toF]=tmpF}
   tcF.fieldSeq=seqF;save();render();break}
 case "ticket-tab":ticketEditType=el.getAttribute("data-v")||"bill";
   window._rcptOpen=true;render();
   var rcEl=document.getElementById("receiptCard");
   if(rcEl)rcEl.scrollIntoView({block:"start"});break;
 case "ticket-test-print":{
   var tt2=ticketEditType;
   enqueuePrint(ticketLabel(tt2)+" 测试",ticketSampleText(tt2),
    ensureTicketCfg(tt2).printerKind==="跟随"?"前台":ensureTicketCfg(tt2).printerKind,
    "",{ticketType:tt2,forceAlert:true});
   toast("测试单已送打印机："+ticketLabel(tt2));break}
 case "receipt-save":case "receipt-preview":{window._rcptOpen=true;
   S.store.name=$("#rp-name").value.trim()||S.store.name;
   S.store.phone=$("#rp-phone").value.trim();S.store.address=$("#rp-addr").value.trim();
   S.store.slogan="";
   var tc9=ensureTicketCfg(ticketEditType),rcfg=ensureReceiptCfg();
   function tv(id){var e=document.getElementById(id);return e?e.value:""}
   function tn(id,def){var v=parseFloat(tv(id));return isNaN(v)?def:v}
   function tb(id){var e=document.getElementById(id);return !!(e&&e.checked)}
   tc9.paper=tv("tk-paper")||"80";tc9.font=parseInt(tv("tk-font"),10)||14;
   tc9.titleFont=parseInt(tv("tk-title-font"),10)||20;
   tc9.lineHeight=Math.min(2.4,Math.max(1,tn("tk-line-height",1.6)));
   tc9.marginMm=Math.min(10,Math.max(0,tn("tk-margin",2)));
   tc9.align=tv("tk-align")||"left";tc9.separator=tv("tk-separator")||"-";
   tc9.lang=tv("tk-lang")||"zh";tc9.sortItems=tv("tk-sort")||"order";
   tc9.fieldOrder=tv("tk-field-order").trim()||tc9.fieldOrder;
   tc9.titleCustom=tv("tk-title").trim();tc9.headerText=tv("tk-header").trim();
   tc9.footerText=tv("tk-footer").trim();tc9.adText=tv("tk-ad").trim();
   tc9.storeAlign=tv("tk-store-align")||"center";
   tc9.titleAlign=tv("tk-title-align")||"center";
   tc9.titlePos=tv("tk-title-pos")||"afterStore";
   tc9.storePos=tc9.titlePos==="top"?"afterTitle":"top";
   tc9.qrSize=Math.min(260,Math.max(60,tn("tk-qr-size",118)));
   tc9.logoSize=Math.min(160,Math.max(24,tn("tk-logo-size",58)));
   tc9.qrPos=tv("tk-qr-pos")||"foot";
   tc9.printerKind=tv("tk-printer-kind")||"前台";
   tc9.copies=Math.min(9,Math.max(1,parseInt(tv("tk-copies"),10)||1));
   tc9.cut=tv("tk-cut")||"full";
   tc9.feedLines=Math.min(10,Math.max(0,parseInt(tv("tk-feed"),10)||0));
   tc9.beepTimes=Math.min(5,Math.max(0,parseInt(tv("tk-beep"),10)||0));
   tc9.delaySec=Math.max(0,parseInt(tv("tk-delay"),10)||0);
   tc9.station=tv("tk-station").trim();
   tc9.printerId=tv("tk-printer-id");
   tc9.mergeSame=tv("tk-merge-mode")!=="split";
   tc9.fieldCfg=tc9.fieldCfg||{};
   TICKET_FIELDS.forEach(function(x){
    var sz=parseInt(tv("tkf-size-"+x[0]),10)||0;
    var tx=tv("tkf-text-"+x[0]).trim();
    if(sz||tx)tc9.fieldCfg[x[0]]={size:sz,text:tx};
    else delete tc9.fieldCfg[x[0]]});
   tc9.fieldSeq=ticketFieldSeq(tc9);
   tc9.oneDishPerPaper=tb("tk-one-dish");
   tc9.moveShowItems=tb("tk-move-items");
   ["boldTitle","boldAmount","hideReturned","hideGiftPrice",
    "showStore","showLogo","showPhone","showAddr","showTail","showBillNo",
    "showSeq","showTable","showPeople","showTime","showOpenedAt","showWaiter",
    "showCashier","showMember","showPoints","showBalance","showUnitPrice",
    "showQty","showAmount","showNote","showTaste","showWeight","showDiscount",
    "showCoupon","showPromo","showServiceFee","showTax","showTableware",
    "showPackFee","showDeposit","showPaid","showChange","showPayMethod",
    "showTradeNo","showInvoice","showStation","showReprintMark",
    "showQr","showBarcode","enabled","autoPrint","drawer"].forEach(function(k){
     var idMap={boldTitle:"tk-bold-title",boldAmount:"tk-bold-amount",
      hideReturned:"tk-hide-returned",
      hideGiftPrice:"tk-hide-gift-price",autoPrint:"tk-auto"};
     tc9[k]=tb(idMap[k]||("tk-"+k))});
   /* 结账单参数同步到全局单据配置，旧预览/尾部保持一致 */
   if(ticketEditType==="bill"){
    rcfg.paper=tc9.paper;rcfg.font=tc9.font;rcfg.header=tc9.headerText;
    rcfg.footer=tc9.footerText||"谢谢光临，欢迎再来";
    rcfg.showLogo=tc9.showLogo;rcfg.showQr=tc9.showQr;
    rcfg.showPhone=tc9.showPhone;rcfg.showAddr=tc9.showAddr;
    rcfg.showTail=tc9.showTail;rcfg.logoSize=tc9.logoSize;
    rcfg.qrSize=tc9.qrSize;rcfg.lineHeight=tc9.lineHeight;
    rcfg.marginMm=tc9.marginMm;rcfg.align=tc9.align;rcfg.adText=tc9.adText}
   if(!S.sysBrand)S.sysBrand={name:"点食成金",sub:"收银点餐系统"};
   if(!brandLocked()&&$("#rp-maint"))S.sysBrand.maint=$("#rp-maint").value.trim();
   if(act==="receipt-save"){
    log("单据编辑",ticketLabel(ticketEditType)+" · "+tc9.paper+"mm · "+tc9.font+"px · "+tc9.copies+"份");
    save();render();toast(ticketLabel(ticketEditType)+"参数已保存，右边预览就是打印效果")}
   else{
    showModal("<h2>"+ticketLabel(ticketEditType)+"预览</h2>"
     +receiptHtml(ticketSampleText(ticketEditType),ticketEditType)
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn teal" data-act="ticket-test-print">测试打印这张单</button></div>');renderQrs()}
   break}
 case "receipt-reset":
   S.ticketCfg=S.ticketCfg||{};
   S.ticketCfg[ticketEditType]=ticketDef(ticketEditType);
   if(ticketEditType==="bill")S.receiptCfg=Object.assign({},RECEIPT_DEF);
   log("单据恢复默认",ticketLabel(ticketEditType));
   save();render();toast(ticketLabel(ticketEditType)+"已恢复默认参数");break;
 }
}
/* 巨型事件分发拆分第二轮：系统维护模块动作（原 switch 内分支原样搬出） */
function handleSystemAct(act,el,id,ctx,t,e){
 switch(act){
 case "maint-open":{
   showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">维</div>'
    +"<h2>平台维护进入</h2>"
    +'<p class="logout-sub">罗夏从总账号后台生成一次性维护票据后，在这里验票进入指定商户。'
    +'限时自动退出，每次进入记操作日志，商户端可见。没有票据进不去。</p>'
    +'<label class="f" style="text-align:left"><span>商户ID</span>'
    +'<input id="maint-mid" inputmode="numeric" placeholder="要维护的商户ID" aria-label="维护商户ID"></label>'
    +'<label class="f" style="text-align:left"><span>维护票据码</span>'
    +'<input id="maint-ticket" placeholder="总账号后台生成的一次性票据码" aria-label="维护票据码"></label>'
    +'<div class="logout-actions"><button class="btn big" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="maint-verify">验票进入维护</button></div></div>');
   break}
 case "maint-verify":{
   var mmid=String((($("#maint-mid")||{}).value)||"").trim(),
    mticket=String((($("#maint-ticket")||{}).value)||"").trim();
   if(!mmid||!mticket){toast("填商户ID和维护票据码");break}
   if(mmid===TEST_MERCHANT_ID){toast("测试店不用维护票据，直接用测试账号登录");break}
   toast("正在云端验票…");
   cloudReq("/api/maintenance/verify",{method:"POST",auth:false,
    body:{merchant_id:mmid,ticket:mticket,device_id:cloudDeviceId()}})
   .then(function(d){
    var st=(d&&d.store)||{};
    var target=S.storeAccounts.filter(function(x){
     return String(x.merchantId)===String(st.merchant_id||mmid)
      &&(!st.account||x.account===st.account)})[0];
    if(!target){toast("票据对应的商户不在本机，不能进入");return}
    var exp=Date.parse(d.expires_at||"")||(Date.now()+30*60000);
    exp=Math.min(exp,Date.now()+60*60000);
    if(exp<=Date.now()){toast("维护票据已过期，请在总账号后台重新生成");return}
    var operator=d.operator||"罗夏";
    setMaintSession({merchantId:String(target.merchantId),account:target.account,
     operator:operator,enteredAt:Date.now(),expiresAt:exp,
     ticketId:d.ticket_id||""});
    S.currentStoreId=target.id;
    log("平台维护进入",operator+"（平台总账号）验票进入 "+target.storeName
     +" 商户ID "+target.merchantId+"，限时 "+maintMinutesLeft()+" 分钟，商户可见");
    opLog(operator,"平台总账号","登录","—",0,
     "平台维护进入 "+target.storeName+" 商户ID "+target.merchantId+"，限时自动退出");
    cloudReq("/api/maintenance/log",{method:"POST",auth:false,
     body:{merchant_id:String(target.merchantId),ticket_id:d.ticket_id||"",
      action:"enter",device_id:cloudDeviceId()}}).catch(function(){});
    closeModal();view="home";flushSave();render();viewTop();
    toast("平台维护中 · "+target.storeName+" · 剩余 "+maintMinutesLeft()+" 分钟")})
   .catch(function(e){toast("维护票据验证失败："+(e&&e.message?e.message:"票据无效或已过期"))});
   break}
 case "maint-exit":{
   var me=merchantLoggedStore();
   log("平台维护退出",(maintSession&&maintSession.operator||"罗夏")+" 退出维护"
    +(me?" · "+me.storeName+" 商户ID "+me.merchantId:""));
   opLog(maintSession&&maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护退出，商户可见");
   cloudReq("/api/maintenance/log",{method:"POST",auth:false,
    body:{merchant_id:maintSession?String(maintSession.merchantId):"",
     ticket_id:maintSession?maintSession.ticketId||"":"",action:"exit",
     device_id:cloudDeviceId()}}).catch(function(){});
   setMaintSession(null);setMerchantSession(null);closeModal();view="home";render();
   toast("已退出平台维护");break}
 case "remember-clear":forgetRememberedLogin();loginSetup=null;loginErr="";
  render();toast("已清除记住的账号密码，下次需重新输入");break;
 case "login-profile":loginProfileModal();break;
 case "font-size-step":{
   if(!S.theme)S.theme={};
   var _fs=Math.min(28,Math.max(12,(parseInt(S.theme.dishFont,10)||17)+(parseInt(el.getAttribute("data-v"),10)||0)));
   S.theme.dishFont=_fs;applyTheme();save();
   var _r2=document.getElementById("dish-font-range"),_n2=document.getElementById("dish-font-num");
   if(_r2)_r2.value=_fs;if(_n2)_n2.value=_fs;
   toast("菜单卡字号 "+_fs);break}
 case "app-fullscreen":enterFullscreen(true);break;
 case "app-minimize":{
   var minimized=false;
   try{
    if(window.chrome&&window.chrome.webview&&window.chrome.webview.postMessage){
     window.chrome.webview.postMessage({type:"minimize",action:"minimize"});minimized=true}
    else if(window.electronAPI&&window.electronAPI.minimize){window.electronAPI.minimize();minimized=true}
    else if(window.api&&window.api.minimize){window.api.minimize();minimized=true}
    else if(typeof window.appMinimize==="function"){window.appMinimize();minimized=true}
    else if(window.pywebview&&window.pywebview.api&&window.pywebview.api.minimize){
     window.pywebview.api.minimize();minimized=true}
    else if(window.__TAURI__&&window.__TAURI__.window&&window.__TAURI__.window.appWindow){
     window.__TAURI__.window.appWindow.minimize();minimized=true}
    else if(window.nw&&window.nw.Window){window.nw.Window.get().minimize();minimized=true}
   }catch(eMin){}
   if(!minimized){
    /* 网页版没有窗口可最小化：收起悬浮小助手和引导，不挡界面，再点顶栏小助手恢复 */
    guideEnd(false);
    document.body.classList.add("fab-min");
    toast("已收起悬浮小助手，不挡界面；点顶栏「小助手」恢复")}
   break}
 case "app-quit":{
   /* 登录界面退出：先弹软件内黑金确认窗，确认才真正退出软件 */
   showQuitConfirmModal();
   break}
 case "app-quit-confirm":{
   /* 审计189: 等 IndexedDB flush 真完成才发退出, 保存失败弹三选一不无声丢 */
   (async function(){
    var _quitSaved=false;
    try{_quitSaved=typeof flushSaveDone==="function"?await flushSaveDone():flushSave()}catch(e){}
    if(!_quitSaved){showSaveFailQuitModal();return}
    var quitDone=false;
    try{
     if(window.dscjWindow&&window.dscjWindow.quitConfirmed){window.dscjWindow.quitConfirmed();quitDone=true}
     else if(window.electronAPI&&window.electronAPI.quitConfirmed){window.electronAPI.quitConfirmed();quitDone=true}
     else if(window.nw&&window.nw.App){window.nw.App.quit();quitDone=true}
    }catch(eQuit){}
    if(!quitDone){closeModal();try{window.close()}catch(eClose){}
     toast("网页版请直接关闭浏览器标签页")}
   })();
   break}
 case "app-quit-force":{
   var quitDone2=false;
   try{
    if(window.dscjWindow&&window.dscjWindow.quitForce){window.dscjWindow.quitForce();quitDone2=true}
    else if(window.dscjWindow&&window.dscjWindow.quitConfirmed){window.dscjWindow.quitConfirmed();quitDone2=true}
    else if(window.electronAPI&&window.electronAPI.quitConfirmed){window.electronAPI.quitConfirmed();quitDone2=true}
   }catch(eQuit){}
   if(!quitDone2){closeModal();toast("网页版请直接关闭浏览器标签页")}
   break}
 case "ver":{var vv=el.getAttribute("data-v");verClose();
   if(bizVersion()==="dine"&&vv!=="biz"){toast("快餐版未开启");break}
   view=vv;curTable=null;render();viewTop();break}
 case "ver-toggle":{var vw=$("#verPanelWrap");
   if(vw.classList.contains("show"))verClose();
   else{_verFrom=el.getAttribute("data-from")||"login";
    $("#verPanel").innerHTML=verPanelHtml();vw.classList.add("show")}break}
 case "ver-close":verClose();break;
 case "ver-mode":{var _vf=el.getAttribute("data-from")||"login";
   requestVerMode(el.getAttribute("data-v"),
    _vf==="settings"||_vf==="login"||!merchantLoggedStore(),
    _vf==="login"?"登录页":_vf==="settings"?"系统设置":"系统内");break}
 case "mode-change-cancel":{var _mp=_modePending;_modePending=null;closeModal();
   if(_mp&&_mp.wizardStep!=null)wizardModal(0);
   toast("已取消，业态不变");break}
 case "mode-change-confirm":{var _mc=_modePending;_modePending=null;closeModal();
   if(_mc){applyVerMode(_mc.name,_mc.stay,_mc.source,_mc.goHome);
    if(_mc.wizardStep!=null)wizardModal(_mc.wizardStep)}break}
  case "lite-mode":if(!S.settings)S.settings={};S.settings.liteMode=el.getAttribute("data-v")==="1";
     save();view="home";render();toast(S.settings.liteMode?"已切超轻版":"已切标准版");break;
  case "lite-format":{var f=el.getAttribute("data-v");
      if(S.store.modeChosen&&S.store.mode!==f)
       requestVerMode(f,true,"系统设置·超轻版业态",true);
      else{S.settings.liteFormat=f;applyVerMode(f,true,"系统设置·超轻版业态",true)}
      break}
 case "danger-confirm":{var pe=window._dangerPending;window._dangerPending=null;closeModal();
   if(pe){pe._confirmed=true;pe.click()}break}
 case "close":pendingLink=null;closeModal();break;
 case "service":serviceModal();break;
 case "hq-contact":hqContactModal();break;
 case "hq-copy":{var hc=hqContact(),hv=el.getAttribute("data-v")==="wechat"?hc.wechat:hc.phone;
  if(hv)hqCopy(hv,el.getAttribute("data-v")==="wechat"?"微信号已复制":"电话已复制");break}
 case "hq-qr-clear":if(brandLocked()){toast("已锁定，管理员登录后才能改");break}
  ensureHqContact();S.sysBrand.hqQr="";save();render();toast("总部二维码已去掉");break;
 case "account-logout":{var lg=currentGroup();
   if(lg)opLog(lg.name,"集团账号","退出","—",0,"退出集团账号");
   S.account={role:"merchant",groupId:""};closeModal();
   if(view==="group")view="home";render();
   toast("已退出集团账号");break}
 case "lang-toggle":langMenuOpen=!langMenuOpen;renderLangBar();break;
 case "ui-lang":
   langMenuOpen=false;
   S.uiLang=el.getAttribute("data-v")||"zh";
   ensureHabits().prepay=(S.uiLang==="ko"||S.uiLang==="ja"); /* 中文/英文没有先付费开关，不拦挂单 */
   save();restoreUiLang();render();applyUiLang();
   toast({zh:"已切换简体中文",tw:"已切換繁體中文",en:"Language: English",
    ja:"日本語に切り替えました",ko:"한국어로 전환했습니다"}[S.uiLang]);break;
 case "pw-change":{
   var _acc=merchantLoggedStore();
   if(!_acc){toast("先登录商户账号再改密码");break}
   var _old=$("#pw-old").value,_new=$("#pw-new").value,_new2=$("#pw-new2").value;
   if(_acc.passHash&&!merchantPassVerify(String(_acc.merchantId),_old,_acc.passHash)){
    toast("原密码不对");break}
   if(_new.length<6){toast("新密码至少 6 位");break}
   if(_new!==_new2){toast("两次新密码不一样");break}
   _acc.passHash=merchantPassHash(String(_acc.merchantId),_new);
   log("修改登录密码",_acc.storeName);
   save();render();toast("登录密码已修改，下次登录用新密码");break}
 case "seg-run":{
   var segCfg={
    brand:$("#seg-brand").value,proto:$("#seg-proto").value,
    ip:$("#seg-ip").value.trim(),
    port:parseInt($("#seg-port").value,10)||80,
    user:$("#seg-user").value.trim(),pass:$("#seg-pass").value,
    lan:$("#seg-lan").value.trim()||"lan1",
    dns1:$("#seg-dns1").value.trim(),dns2:$("#seg-dns2").value.trim()};
   if(!ipParts(segCfg.ip)){toast("路由器 IP 填得不对，如 192.168.1.1");break}
   if(segCfg.brand!=="其它"&&(!segCfg.user||!segCfg.pass)){
    toast("填路由器管理员账号和密码再一键划分");break}
   if((segCfg.dns1&&!ipParts(segCfg.dns1))
    ||(segCfg.dns2&&!ipParts(segCfg.dns2))){
    toast("DNS 填得不对，如 223.5.5.5");break}
   var rc=routerCfg();
   rc.brand=segCfg.brand;rc.proto=segCfg.proto;rc.ip=segCfg.ip;
   rc.port=segCfg.port;rc.user=segCfg.user;rc.lan=segCfg.lan;
   save();
   window._segPending=segCfg;
   showModal("<h2>一键自动划分网段</h2>"
    +'<p>向 <b>'+esc(segCfg.brand)+" "+esc(segCfg.ip)+":"+segCfg.port
    +'</b> 下发：VLAN10 店面 192.168.10.0/24、VLAN20 客人 192.168.20.0/24、'
    +'VLAN30 监控 192.168.30.0/24，各带 DHCP/DNS，客人隔离禁访店面和监控。</p>'
    +'<p class="muted">下发后店面网段变成 192.168.10 段，收银机、打印机、摄像头'
    +'的固定 IP 要改到新网段或改自动获取；划分中可能短暂断网，避开营业高峰。'
    +'只有路由器返回成功并验证到三个 VLAN 才算成功，失败会明说原因。</p>'
    +'<div class="foot"><button class="btn big" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="seg-confirm">开始一键划分</button>'
    +"</div>");
   break}
 case "seg-confirm":{
   var pending=window._segPending;window._segPending=null;
   closeModal();
   if(pending)segRun(pending);
   break}
 case "seg-copy-script":{
   var scriptEl=$("#seg-script");
   var brandNow=$("#seg-brand")?$("#seg-brand").value:routerCfg().brand;
   var text=segScript(brandNow);
   if(scriptEl)scriptEl.value=text;
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(
     function(){toast("下发脚本 / 手动步骤已复制")},
     function(){if(scriptEl){scriptEl.select()}toast("已选中，手动复制")});
   else{if(scriptEl)scriptEl.select();toast("已选中，手动复制")}
   break}
 case "ui-font-reset":{if(!S.theme)S.theme={};S.theme.fontsize=16.5;
   applyTheme();save();render();toast("界面字号已恢复默认");break}
 case "upgrade-open":openUpgradeModal();break;
 case "upgrade-check":checkUpgrade(null);break;
 case "upgrade-install-open":{var iu="https://dianshichengjin-downloads.pages.dev/";
  if(window.dscjTools&&dscjTools.openExternal)dscjTools.openExternal(iu);else window.open(iu,"_blank");break}
 case "upgrade-install-copy":{var ic="https://dianshichengjin-downloads.pages.dev/";
  if(navigator.clipboard&&navigator.clipboard.writeText)
   navigator.clipboard.writeText(ic).then(function(){toast("已复制："+ic)},
    function(){toast(ic)});else toast(ic);break}
 case "upgrade-now":startUpgradeNow();break;
 case "upgrade-cancel":cancelUpgrade();break;
 case "db-cleanup-images":{
   if(!(window.dscjDb&&window.dscjDb.cleanupImages)){
    toast("清理图片只在电脑版程序可用");break}
   if(!confirm("清理没用的图片？只删7天前存下、现在没被任何地方引用的图片，在用的不动。"))break;
   toast("正在清理没用的图片…");
   window.dscjDb.cleanupImages(7).then(function(r){
    if(r&&r.ok){toast("已清理 "+r.removed+" 张没用的图片，释放 "
      +dbFmtSize(r.bytes)+"；在用图片 "+r.referenced+" 张保留");dbInfoFill()}
    else toast(r&&r.error==="ipc_not_allowed"?"只有老板/店长能清理图片"
      :"清理失败："+((r&&r.error)||"未知原因"))})
   .catch(function(){toast("清理失败")});
   break}
 case "backup-export":{var _bd=new Date();
   download(S.store.name+"-备份-不含会员-"+_bd.getFullYear()+String(_bd.getMonth()+1).padStart(2,"0")
    +String(_bd.getDate()).padStart(2,"0")+"-"+String(_bd.getHours()).padStart(2,"0")
    +String(_bd.getMinutes()).padStart(2,"0")+".json",
    JSON.stringify(backupPayload("full"),null,2),"application/json");
   toast(window._lastBackupMissingImages
    ?"备份已导出（不含会员），但有"+window._lastBackupMissingImages+"张图片本机缺失没带上，换电脑后这些图会缺"
    :"备份已导出（不含会员，含图片），换电脑时在新电脑登录页导入这个文件");break}
 case "backup-mail-save":{
   var bm1=ensureBackupMail();
   bm1.email=($("#bm-email").value||"").trim();
   bm1.freq=$("#bm-freq").value;bm1.weekday=parseInt($("#bm-weekday").value,10);
   bm1.time=$("#bm-time").value||"23:30";bm1.method=$("#bm-method").value;
   bm1.apiUrl=($("#bm-api").value||"").trim();
   if(bm1.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(bm1.email)){
    toast("客户邮箱格式不对");break}
   save();render();toast("邮箱备份设置已保存");break}
 case "backup-mail-open":
   showModal('<h2>管理员开通邮箱备份</h2>'
    +'<p>开通后按设定周期定时把备份文件发送到客户邮箱，会员数据不备份。</p>'
    +'<label class="f"><span>管理员姓名</span><input id="bm-admin" aria-label="管理员姓名" placeholder="管理员姓名"></label>'
    +'<label class="f"><span>客户邮箱</span><input id="bm-open-email" type="email" aria-label="客户邮箱" value="'
    +esc(ensureBackupMail().email||"")+'" placeholder="客户邮箱"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="backup-mail-open-do">确认开通</button></div>');
   break;
 case "backup-mail-open-do":{
   var bm2=ensureBackupMail();
   var adminName=($("#bm-admin").value||"").trim();
   var openEmail=($("#bm-open-email").value||"").trim();
   if(!adminName){toast("填管理员姓名");break}
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(openEmail)){
    toast("客户邮箱格式不对");break}
   bm2.enabled=true;bm2.email=openEmail;bm2.openedBy=adminName;
   bm2.openedAt=localToday()+" "+nowT();
   log("邮箱备份开通","管理员 "+adminName+" 开通 → "+openEmail);
   closeModal();save();render();toast("邮箱定时备份已开通");break}
 case "backup-mail-close":
   showModal('<h2>管理员关闭邮箱备份？</h2>'
    +'<p>关闭后不再定时发送备份到客户邮箱。</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger" data-act="backup-mail-close-do">确认关闭</button></div>');
   break;
 case "backup-mail-close-do":{
   var bm3=ensureBackupMail();bm3.enabled=false;
   log("邮箱备份关闭","管理员关闭");closeModal();save();render();
   toast("邮箱定时备份已关闭");break}
 case "backup-mail-send":sendBackupMail(true);break;
 case "lic-activate":{
   var _lx=merchantLoggedStore()||currentStore();
   if(!_lx){toast("先登录商户账号");break}
   var _from=el.getAttribute("data-from")||"lic-sys";
   var _code=(($("#"+_from+"-code")||{}).value||"").trim();
   if(!_code){toast("先输入授权码");break}
   var _lv=licVerify(_code,_lx.merchantId);
   if(!_lv.ok){log("授权激活失败",_lx.storeName+" "+_lv.reason);save();
    toast(_lv.reason);break}
   _lx.license=_code;_lx.licRequired=true;_lx.expire=_lv.exp;
   _lx.autoDisabledFor="";_lx.remindLoggedFor="";
   if(_lx.status==="disabled"&&!_lx.disableAt)_lx.status="active";
   log("离线授权激活",_lx.storeName+" 商户号 "+_lx.merchantId+" 到期 "+_lv.exp
    +(_lv.grace?" 宽限"+_lv.grace+"天":""));
   save();render();
   toast(licToday()>=licAddDays(_lv.exp,1+_lv.grace)
    ?"授权码已保存，但已过到期日，请联系服务商续费"
    :"授权激活成功 · 到期 "+_lv.exp);break}
 case "backup-import-do":{
   var _pd=window._pendingImport;
   if(!_pd){closeModal();break}
   var _accts=(S.storeAccounts||[]).filter(function(a){return a.passHash&&a.passHash!=="server-verified"});
   if(_accts.length){
    var _pw=(($("#backup-import-pw")||{}).value||"");
    if(!_accts.some(function(a){return merchantPassVerify(String(a.merchantId),_pw,a.passHash)})){
     toast("本机商户登录密码不对，已拦截导入覆盖");break}}
   else if(!(($("#backup-import-confirm")||{}).checked)){
    toast("先勾选确认覆盖本机数据");break}
   if(backupChecksumState(_pd)==="missing"){
    if(!(($("#backup-import-nock")||{}).checked)){
     toast("先勾选确认旧备份无校验和的风险");break}
    _pd._noChecksumConfirmed=true}
   if(!(($("#backup-import-nomember")||{}).checked)){
    toast("先勾选确认：JSON备份不恢复会员，恢复0人");break}
   window._pendingImport=null;
   if(!applyImportedBackup(_pd)){closeModal();
    toast(window._lastImportError==="checksum"
     ?"备份文件校验失败：文件被改过或已损坏，已拒绝导入，本机数据没动"
     :"备份文件不对，导入失败");break}
   curTable=null;closeModal();
   flushSaveDone().then(function(_savedOk){ /* 105: 真落库才报成功 */
    if(!_savedOk){render();toast("导入数据未保存成功，按顶部横幅处理后再营业");return}
    var _sess=null;try{_sess=JSON.parse(sessionStorage.getItem("dscj_merchant_session")||"null")}catch(e){}
    var _still=_sess&&(S.storeAccounts||[]).some(function(a){
     return String(a.merchantId)===String(_sess.merchantId)&&a.account===_sess.account});
    if(!_still){try{sessionStorage.removeItem("dscj_merchant_session")}catch(e){}
     merchantSession=null;view="home"}
    render();
    var _rp=window._lastImportReport||{};
    showModal('<h2>备份导入恢复报告</h2><div id="import-report" style="line-height:2">'
     +(_still?"备份导入成功":"备份导入成功，用商户ID、账号登录（新电脑首次登录自设密码）")+"<br>"
     +'<span style="color:#c93b32;font-weight:900">会员恢复 0 人（JSON备份不支持恢复会员）</span>，本机保留 '
     +(_rp.membersKept||0)+" 人，余额积分不动<br>"
     +"菜品 "+(_rp.dishes||0)+" 道 · 桌台 "+(_rp.tables||0)+" 桌 · 账单 "+(_rp.bills||0)+" 单<br>"
     +"图片带入 "+(_rp.imagesApplied||0)+" 张"
     +(_rp.missingImages?"，缺 "+_rp.missingImages+" 张":"")
     +"<br>新电脑会员为空时，请在会员模块另行导入会员。</div>"
     +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')});
   break}
 }
}
/* 巨型事件分发拆分第二轮：报表数据模块动作（原 switch 内分支原样搬出） */
function handleReportDataAct(act,el,id,ctx,t,e){
 switch(act){
 case "today-reset":{if(!S.theme)S.theme={};
   S.theme.today={show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322};S.theme.userColor20261219=1;S.theme.beigeFix20261219v2=1;
   save();render();toast("今日营业数据已恢复默认");break}
 case "data-range":{var drm=el.getAttribute("data-v");
   dataRangeMode=drm;
   var _now=new Date();
   dataRange=drm==="month"?parseInt(localToday().slice(8),10)
    :drm==="week"?((_now.getDay()+6)%7)+1
    :drm==="year"?Math.floor((_now-new Date(_now.getFullYear(),0,1))/86400000)+1
    :drm==="all"?3650:parseInt(drm,10)||1;
   render();toast("已按"+repRangeLabel()+"统计");break}
 case "data-filter":{
   dataPayF=($("#data-pay-f")||{}).value||"";
   dataCtxF=($("#data-ctx-f")||{}).value||"";
   render();toast("报表已按筛选统计");break}
 case "data-filter-clear":dataPayF="";dataCtxF="";render();break;
 case "data-custom":{var df=($("#data-from")||{}).value||"",
    dt=($("#data-to")||{}).value||"";
   if(!df||!dt){toast("先选开始和结束日期");break}
   if(dt<df){var tmp=df;df=dt;dt=tmp}
   dataFrom=df;dataTo=dt;dataRangeMode="custom";render();
   toast("已按 "+df+" 至 "+dt+" 查询");break}
 case "data-report-export":{var dr=window._dataReport;
   if(!dr){toast("先打开营业报表再导出");break}
   var rrows=[["营业报表",dr.label],["实收营业额",Math.round(dr.rev*100)/100],
    ["挂账应收（不计实收）",Math.round((dr.creditOwed||0)*100)/100],
    ["订单",dr.orders],["客单价",Math.round(dr.avg*100)/100],
    ["日报明细","订单","实收营业额","挂账应收","客单价","优惠让利","退单"]];
   dr.dayRows.forEach(function(d){rrows.push([d.date,d.n,
    Math.round(d.rev*100)/100,Math.round((d.credit||0)*100)/100,
    Math.round((d.n?d.rev/d.n:0)*100)/100,
    Math.round(d.disc*100)/100,d.vn])});
   rrows.push(["月报汇总","订单","营业额","客单价","退单"]);
   dr.monthRows.forEach(function(m){rrows.push([m.month,m.n,
    Math.round(m.rev*100)/100,Math.round((m.n?m.rev/m.n:0)*100)/100,m.vn])});
   rrows.push(["支付汇总","笔数","金额","退款笔数","退款金额","退单","退单金额"]);
   Object.keys(dr.payMap).forEach(function(k){var p=dr.payMap[k],
    rf=dr.refundMap[k]||{n:0,amt:0},vd=dr.voidMap[k]||{n:0,amt:0};
    rrows.push([k,p.n,Math.round(p.amt*100)/100,rf.n,
     Math.round(rf.amt*100)/100,vd.n,Math.round(vd.amt*100)/100])});
   rrows.push(["折扣与让利","金额"]);
   dr.discRows.forEach(function(r){rrows.push([r[0],
    typeof r[1]==="number"?Math.round(r[1]*100)/100:r[1]])});
   rrows.push(["销售排行","分类","销量","销售额","成本","毛利率%"]);
   dr.dishes.forEach(function(d){rrows.push([d.name,d.cat,d.qty,
    Math.round(d.rev*100)/100,Math.round(d.cost*100)/100,d.margin.toFixed(1)])});
   rrows.push(["分类销售","销量","销售额"]);
   dr.cats.forEach(function(c){rrows.push([c.name,c.qty,
    Math.round(c.rev*100)/100])});
   rrows.push(["退菜份数",dr.retN],["退菜金额",Math.round(dr.retAmt*100)/100],
    ["赠菜份数",dr.giftN],["赠菜金额",Math.round(dr.giftAmt*100)/100],
    ["分时营业额","订单","金额"]);
   Object.keys(dr.hourMap).sort().forEach(function(hh){
    rrows.push([hh+":00",dr.hourMap[hh].n,
     Math.round(dr.hourMap[hh].amt*100)/100])});
   rrows.push(["财务利润"],["实收营业额",Math.round(dr.rev*100)/100],
    ["菜品原价合计",Math.round(dr.itemRev*100)/100],
    ["食材成本",Math.round(dr.itemCost*100)/100],
    ["毛利",Math.round(dr.grossProfit*100)/100],
    ["库存损耗金额",Math.round(dr.lossAmt*100)/100],
    ["采购入库金额",Math.round(dr.purchaseAmt*100)/100],
    ["利润测算",Math.round(dr.netProfit*100)/100],
    ["员工交班","交班人","接班人","订单","实收","现金","差额"]);
   dr.handovers.forEach(function(x){rrows.push([x.date+" "+(x.time||""),
    x.from||"",x.to||"",x.orders||0,x.paid||0,x.cashAmt||0,x.diff||0])});
   rrows.push(["收银业绩","结账单数","结账金额"]);
   dr.cashierRows.forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.amt*100)/100])});
   rrows.push(["服务员业绩","订单","营业额"]);
   dr.waiterRows.forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.amt*100)/100])});
   rrows.push(["周报汇总","订单","营业额","客单价","退单"]);
   (dr.weekRows||[]).forEach(function(w){rrows.push([w.week,w.n,
    Math.round(w.rev*100)/100,Math.round((w.n?w.rev/w.n:0)*100)/100,w.vn])});
   rrows.push(["年报汇总","订单","营业额","客单价","退单"]);
   (dr.yearRows||[]).forEach(function(y){rrows.push([y.year,y.n,
    Math.round(y.rev*100)/100,Math.round((y.n?y.rev/y.n:0)*100)/100,y.vn])});
   rrows.push(["市别报表","订单","营业额"]);
   (dr.shiftRows||[]).forEach(function(r){rrows.push([r.name,r.n,
    Math.round(r.rev*100)/100])});
   rrows.push(["渠道占比","订单","金额"]);
   (dr.chanRows||[]).forEach(function(r){rrows.push([r[0],r[1],
    Math.round(r[2]*100)/100])});
   rrows.push(["翻台率(次/桌/天)",(dr.turnRate||0).toFixed(2)],
    ["人均消费",Math.round((dr.perCapita||0)*100)/100],
    ["就餐人数",dr.peopleSum||0],
    ["座位利用率%",(dr.seatRate||0).toFixed(1)],
    ["去年同期营业额",Math.round((dr.yoyRev||0)*100)/100],
    ["反结账记录次数",dr.reverseN||0],["滞销菜品","分类","销量","销售额"]);
   (dr.lowSale||[]).forEach(function(d){rrows.push([d.name,d.cat,d.qty,
    Math.round(d.rev*100)/100])});
   rrows.push(["零销量菜品",(dr.zeroSale||[]).map(function(d){
     return d.name}).join("、")]);
   impDownloadXlsx(rrows,"营业报表-"+today()+".xlsx","营业报表");
   toast("营业报表已导出（"+dr.label+"，只含统计）");break}
 case "rep-cat":{window.__repCat=el.getAttribute("data-v");render();break}
 case "rep-sub":{var _rcat=el.getAttribute("data-cat"),_rv=el.getAttribute("data-v");
   repSubByCat[_rcat]=_rv;
   if(["member","finance","stock"].indexOf(_rcat)>=0){
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel[_rcat==="member"?"members":_rcat]="报表"}
   if(_rcat==="biz"){var _rc3=(window._repCatsBiz||[]).filter(function(c){
       return c[1].indexOf(_rv)>=0})[0];
    var _cur3=(window._repCatsBiz||[]).filter(function(c){
       return c[0]===window.__repCat&&c[1].indexOf(_rv)>=0})[0];
    var _pick3=_cur3||_rc3;
    if(_pick3){window.__repCat=_pick3[0];catOpen["rep:biz"]=_pick3[0]}}
   render();toast("已切换到"+_rv);break}
 case "rep-jump":{var _rj=el.getAttribute("data-v");
   repSubByCat.biz=_rj;
   var _rc2=(window._repCatsBiz||[]).filter(function(c){
     return c[1].indexOf(_rj)>=0})[0];
   if(_rc2){window.__repCat=_rc2[0];catOpen["rep:biz"]=_rc2[0]}
   render();revealId("repSec-biz");break}
 case "rep-fav":{if(!Array.isArray(S.repFavorites))S.repFavorites=[];
   var _fk=el.getAttribute("data-cat")+":"+el.getAttribute("data-v");
   var _fi=S.repFavorites.indexOf(_fk);
   if(_fi>=0)S.repFavorites.splice(_fi,1);
   else S.repFavorites.push(_fk);
   save();render();break}
 case "memrep-level-rep":memRepLevel=id;render();
   revealId("repSec-member");break;
 case "memrep-store-rep":memRepStore=id;render();
   revealId("repSec-member");break;
 case "rep-sort":{var _rid=el.getAttribute("data-v");
   var _ci=parseInt(el.getAttribute("data-i"),10);
   var _cur=repSortById[_rid];
   repSortById[_rid]={i:_ci,dir:(_cur&&_cur.i===_ci)?-_cur.dir:-1};
   render();toast("已按该列"+(repSortById[_rid].dir>0?"升序":"降序")+"排序");break}
 case "rep-export":{var _rt=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rt){toast("先打开报表再导出");break}
   if(/RFM|消费排行|客户档案|客户价值|客户风控|名下客户|生日会员|沉睡|标签人群|会员画像|会员名单|会员列表/.test(_rt.title)
    ||(_rt.cols||[]).some(function(c){return /手机号|会员电话/.test(c)})){
    toast("含会员手机号的报表商家端不导出，只能打印");break}
   if(_rt.title!==el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点导出");render();break}
   var _rows=[[S.store.name||"",_rt.title],["日期范围",_rt.range],
    ["生成时间",today()+" "+nowT()],["序号"].concat(_rt.cols)]
    .concat(_rt.rows.map(function(r,i){return [i+1].concat(r)}))
    .concat(_rt.total?[[""].concat(_rt.total)]:[]);
   impDownloadXlsx(_rows,_rt.title+"-"+today()+".xlsx",_rt.title,{titleRows:3,headerRow:3});
   toast(_rt.title+"已导出");break}
 case "rep-print":{var _rp=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rp){toast("先打开报表再打印");break}
   if(_rp.title!==el.getAttribute("data-v").split("-").slice(1).join("-")){
    toast("报表已切换，请重新点打印");render();break}
   var _paper=ensureTicketCfg("report").paper||"80";
   showModal("<h2>打印预览 · "+esc(_rp.title)+"</h2>"
    +'<div class="row" style="gap:8px;margin-bottom:10px">'
    +["80","58"].map(function(p){
       return '<button class="btn'+(p===_paper?" pri":"")
        +'" data-act="rep-print-paper" data-v="'+el.getAttribute("data-v")
        +'" data-paper="'+p+'">'+p+"mm 热敏纸</button>"}).join("")
    +"</div>"+receiptHtml(repThermalText(_rp,_paper),"report")
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rep-print-do" data-v="'
    +el.getAttribute("data-v")+'" data-paper="'+_paper+'">按 '+_paper+'mm 打印</button></div>',true);
   break}
 case "rep-print-paper":{
   ensureTicketCfg("report").paper=el.getAttribute("data-paper");save();
   var _b=document.querySelector('[data-act="rep-print"][data-v="'
     +el.getAttribute("data-v")+'"]');if(_b)_b.click();break}
 case "rep-print-do":{var _rp2=(window._repTables||{})[el.getAttribute("data-v")];
   if(!_rp2){toast("先打开报表再打印");break}
   var _pp=el.getAttribute("data-paper")||"80";
   ensureTicketCfg("report").paper=_pp;save();closeModal();
   var _job=enqueuePrint(_rp2.title,repThermalText(_rp2,_pp),"前台","",
     {ticketType:"report"});
   toast(_job&&_job.status==="failed"
     ?"打印失败，已进补打队列（打印机设置里可补打）"
     :"报表已按 "+_pp+"mm 送打印："+_rp2.title);break}
 case "data-refresh":render();toast("实时数据已刷新");break;
 case "data-table":dataTableModal(tableById(id));break;
 case "data-table-order":{var dt=tableById(id);if(!dt)break;
   closeModal();view="biz";curTable=dt.link||dt.id;render();viewTop();break}
 case "data-table-open":{var dt2=tableById(id);if(!dt2)break;
   view="biz";curTable=null;render();openTableModal(dt2);break}
 case "export-csv":{
   var _expBills=repBills(false).concat(repBills(true));
   csvDownload("账单导出.csv",[["单号","流水号","日期","营业日","时间","桌台","渠道","状态","收银员","会员","会员卡号","手机号","菜品明细","原价","优惠","应收","实收","退款","支付方式","组合明细","余额抵扣","积分抵扣","挂账","实收现金","找零","交易号"]]
    .concat(_expBills.map(function(b){
     return [b.id,b.seqNo||"",b.date,billBizDate(b),b.time,b.label,b.ctx||"table",
      b.voided?"已作废":"正常",b.cashier||"",b.memberName||"",b.memberCardNo||"",
      b.memberPhone||"",
      (b.items||[]).map(function(i){return i.name+"×"+i.qty}).join("；"),
      b.subtotal!=null?b.subtotal:"",(Math.round(((b.discAmt||0)+(b.coupon||0)
       +(b.promoOff||0)+(b.memberSave||0))*100)/100),
      b.payable!=null?b.payable:b.paid,b.paid,b.refundAmt||0,b.method,
      (b.comboPays||[]).map(function(x){return x.method+x.amount}).join("；"),
      b.balUsed||0,b.pointsAmt||0,creditAmtOf(b),b.received||0,b.change||0,
      b.payTradeNo||b.payOutTradeNo||""]})));
   toast("账单已导出 Excel（按当前筛选 "+_expBills.length+" 单）");break}
 case "daily-report":dailyModal();break;
 case "daily-print":printDaily();break;
 case "today-print-pick":todayPrintPickModal();break;
 case "today-print-do":{
   var sel=[].slice.call(document.querySelectorAll(".tp-item:checked"))
    .map(function(x){return x.value});
   if(!sel.length){toast("至少勾选一项");break}
   closeModal();
   enqueuePrint("营业数据",todayPrintText(sel),"前台","",{ticketType:"report"});
   break}
 case "biz-report-print":printBizReportToday();break;
 case "biz-report-range-print":{
   var rtxt=window._bizReportText||bizReportText(dayStats(today()),"今日 "+today());
   enqueuePrint("营业报表",rtxt,"前台","");break}
 case "daily-lock":{
   if(dayCloseOf(today())){closeModal();render();
    toast("今日已日结，一天只日结一次；要补打日结单到打印记录里重打");break}
   if(unsettledModal("daily"))break;
   var drec=lockDayClose(false);
   autoBackupOnHandover("日结自动备份");
   printDaily();
   closeModal();render();
   toast("日结完成，日结单已打印，实收 "+money(drec.snapshot.paid));break}
 case "daily-unlock":{
   if(el.getAttribute("data-confirm")!=="1"){
    el.setAttribute("data-confirm","1");el.textContent="再点一次确认解锁";
    toast("解锁后当天账单可改，再点一次确认");break}
   ensureDayClose();
   S.dayCloses=S.dayCloses.filter(function(x){return x.date!==today()});
   S.dayLockedDates=(S.dayLockedDates||[]).filter(function(d){return d!==today()});
   log("解锁日结",today());save();closeModal();render();
   toast("今日日结已解锁");break}
case "finance-extra-save":{if(!S.financeExtra)S.financeExtra={};
var fx2=S.financeExtra;
if($("#split-name")){fx2.splitName=$("#split-name").value.trim();
 fx2.splitPct=parseFloat($("#split-pct").value)||0;
 fx2.splitCycle=$("#split-cycle").value;fx2.splitOn=$("#split-on").checked}
if($("#inv-taxno")){fx2.taxNo=$("#inv-taxno").value.trim();
 fx2.invTitle=$("#inv-title").value.trim();
 fx2.taxRate=parseFloat($("#inv-rate").value)||0;
 fx2.eReceipt=$("#ereceipt-on").checked;fx2.eInvoice=$("#einv-on").checked;
 ensureInvoiceCfg();var _ch=fx2.invoiceChannel;
 if($("#invch-provider")){_ch.provider=$("#invch-provider").value;
  _ch.type=$("#invch-type").value;_ch.apiUrl=$("#invch-url").value.trim();
  _ch.appKey=$("#invch-key").value.trim();
  if($("#invch-secret").value.trim())_ch.appSecret=$("#invch-secret").value.trim();
  _ch.auto=$("#invch-auto").checked}}
save();render();toast("已保存");break}
 case "memrep-range":memRepRange=id;render();revealId("memberReport");break;
 case "memrep-level":memRepLevel=id;render();revealId("memberReport");break;
 case "inbound-export":{
   var rows=[["入库单号","状态","供应商","时间","原料","数量","单位","单价","金额","单据金额"]];
   (S.inboundDocs||[]).forEach(function(d){
    (d.lines||d.draftLines||[]).forEach(function(x){
     rows.push([d.no,d.status||"",d.supplier||"",d.postedAt||d.updatedAt||"",
      x.name,x.qty,x.unit||"",x.price||0,x.amount||0,d.total||0])})});
   impDownloadXlsx(rows,"入库单列表.xlsx");toast("入库单列表已导出Excel");break}
 case "inbound-doc-export":{var _ed=(S.inboundDocs||[]).filter(function(d){
    return d.id===id})[0];if(!_ed)break;
   var rows2=[["入库单号",_ed.no],["状态",_ed.status||""],
    ["供应商",_ed.supplier||""],["时间",_ed.postedAt||_ed.updatedAt||""],
    ["原料","数量","单位","单价","金额"]];
   (_ed.lines||_ed.draftLines||[]).forEach(function(x){
    rows2.push([x.name,x.qty,x.unit||"",x.price||0,x.amount||0])});
   rows2.push(["合计","","","",_ed.total||0]);
   impDownloadXlsx(rows2,_ed.no+".xlsx");toast("入库单已导出Excel");break}
 case "ledger-export-xlsx":{ensureStockCfg();
   var rows3=[["单号","时间","类型","原料","数量","金额","备注"]];
   (S.stockLedger||[]).forEach(function(x){
    rows3.push([x.no||"",x.time||"",x.type||"",x.name||x.itemName||"",
     x.qty||0,x.amount||x.amt||0,x.note||""])});
   impDownloadXlsx(rows3,"出入库单据.xlsx");toast("出入库单据已导出Excel");break}
 case "cost-card":costCardModal(id);break;
 case "count-view":countSheetModal(id);break;
 case "loss-export":{ensureStockCfg();
   var lossRows=[["报损单号","时间","原料","数量","单位","金额","原因"]];
   S.stockLedger.filter(function(x){return x.type==="损耗"})
    .forEach(function(x){var inv=invByName(x.name);
     lossRows.push([x.no||"",x.time,x.name,-x.qty,x.unit||"",
      x.amt!=null?-x.amt:r2(-x.qty*(inv?inv.cost||0:0)),x.note||""])});
   csvDownload("报损单-"+today()+".csv",lossRows);
   toast("报损单已导出 "+(lossRows.length-1)+" 笔");break}
 case "loss-open":{var lossId=$("#loss-item").value;
   var lossBtn=document.createElement("button");
   lossBtn.setAttribute("data-act","stock-move");
   lossBtn.setAttribute("data-kind","loss");
   lossBtn.setAttribute("data-id",lossId);
   document.body.appendChild(lossBtn);lossBtn.click();
   lossBtn.remove();break}
 case "ledger-filter":ledgerQ=$("#led-q").value.trim();
   ledgerType=$("#led-type").value;
   ledgerFrom=($("#led-from")||{}).value||"";
   ledgerTo=($("#led-to")||{}).value||"";
   ledgerBy=($("#led-by")||{}).value||"全部";
   ledgerWh=($("#led-wh")||{}).value||"全部";
   ledgerN=50;render();break;
 case "ledger-more":ledgerN+=50;render();break;
 case "recon-export":{ensureStockCfg();
   var rcsv="供应商,账期,采购单数,累计采购,已退货,已付,未付应付,待供应商退款\n"
    +supplierRecon().map(function(x){
      return[x.s.name,x.s.terms||"",x.n,x.bought,x.returned,
       x.paid,x.owe,x.refundDue||0].map(function(v){
        return csvCell(v)
       }).join(",")}).join("\n");
   impDownloadXlsxFromCsv(rcsv,"供应商对账单-"+today()+".xlsx");
   toast("对账单已导出");break}
 case "stkrep-range":stkRepRange=id;render();revealId("stkReport2");break;
 case "ledger-export":{ensureStockCfg();
   var ledRows=ledgerFiltered();
   var lcsv2="单号,时间,类型,原料,数量,单位,金额,操作人,仓库,说明,结余\n"
    +ledRows.map(function(x){
      var invE=invById(x.invId)||invByName(x.name);
      return[x.no||"",x.time,x.type,x.name,x.qty,x.unit,
       x.amt!=null?x.amt:r2(x.qty*(invE?invE.cost||0:0)),
       x.by||"",x.wh||(invE?invE.warehouse:"")||"",x.note,x.balance]
       .map(csvCell).join(",")}).join("\n");
   impDownloadXlsxFromCsv(lcsv2,"出入库流水-"+today()+".xlsx");
   toast("流水已导出 "+ledRows.length+" 条");break}
 case "biz-set-save":{
   var _bz=bizSettings();
   _bz.openTime=$("#bz-open").value||"09:00";
   _bz.closeTime=$("#bz-close").value||"22:00";
   _bz.serviceFeePct=Math.max(0,parseFloat($("#bz-fee").value)||0);
   _bz.roundMode=$("#bz-round").value;
   _bz.defaultPeople=Math.max(1,parseInt($("#bz-people").value,10)||2);
   _bz.defaultDeposit=Math.max(0,parseFloat($("#bz-deposit").value)||0);
   _bz.reserveRemindMin=Math.max(0,parseInt($("#bz-reserve").value,10)||0);
   _bz.autoClearTable=$("#bz-clear").checked;
   _bz.autoPrintBill=$("#bz-print").checked;
   _bz.stockWarn=$("#bz-stock").checked;
   _bz.showWaitTopBtn=$("#bz-waittop").checked;
   log("营业设置","保存营业设置 服务费"+_bz.serviceFeePct+"%");
   save();render();toast("营业设置已保存");break}
 case "ana-range":anaRange=parseInt(el.getAttribute("data-v"),10)||7;render();break;
 case "today-biz-toggle":{todayBizOpen=!todayBizOpen;var tsAside=document.querySelector(".today-side");if(tsAside){tsAside.classList.toggle("open",todayBizOpen);el.setAttribute("aria-expanded",todayBizOpen?"true":"false")}break}
 }
}
/* 巨型事件分发拆分第二轮：烘焙供应模块动作（原 switch 内分支原样搬出） */
function handleBakeryCcAct(act,el,id,ctx,t,e){
 switch(act){
 case "bakery-cake-add":{
   var bb=ensureBakery();
   var cust=($("#bk-customer").value||"").trim();
   if(!cust){toast("填客户姓名");break}
   var bkCakeObj=bb.cakes.filter(function(c){return c.name===$("#bk-cake").value})[0];
    var bkAmtIn=Math.max(0,parseFloat($("#bk-amount").value)||0);
    var bkSizeM=bkCakeObj?String(bkCakeObj.sizes||"").match(new RegExp(String($("#bk-size").value).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[^0-9]*(\\d+(?:\\.\\d+)?)")):null;
    var bkAmt=(bkAmtIn===128||!bkAmtIn)&&bkSizeM?parseFloat(bkSizeM[1]):bkAmtIn;
    bb.reservations.unshift({id:uid("bkr"),customer:cust,
    phone:($("#bk-phone").value||"").trim(),cake:$("#bk-cake").value,
    size:$("#bk-size").value,flavor:$("#bk-flavor").value,
    plaque:($("#bk-plaque").value||"").trim(),candle:$("#bk-candle").value,
    sugar:Math.max(0,parseInt($("#bk-sugar").value,10)||0),
    ice:Math.max(0,parseInt($("#bk-ice").value,10)||0),
    pickupDate:$("#bk-date").value||localToday(),
    pickupTime:$("#bk-time").value||"17:00",
    amount:bkAmt,deposit:Math.min(bkAmt,Math.max(0,parseFloat(($("#bk-deposit")||{}).value)||0)),tailInCart:false,
    note:($("#bk-note").value||"").trim(),status:"待制作"});
   log("蛋糕预订",cust+" "+$("#bk-cake").value+" "+$("#bk-size").value);
   save();render();toast("蛋糕预订已保存");break}
 case "bakery-cake-next":{
   var br=ensureBakery().reservations.filter(function(r){
    return r.id===id})[0];
   if(br){br.status=br.status==="待制作"?"制作中"
     :br.status==="制作中"?"待取货":"已取货";
    log("蛋糕预订",br.customer+" "+br.cake+" → "+br.status);
    save();render();toast(br.cake+"："+br.status)}break}
 case "bakery-cake-cancel":{
   var bc=ensureBakery().reservations.filter(function(r){
    return r.id===id})[0];
   if(bc){bc.status="已取消";save();render();toast("蛋糕预订已取消")}break}
 case "bakery-bake-add":{
   var bb2=ensureBakery();
   var itemName=($("#bk-bake-item").value||"").trim();
   if(!itemName){toast("填现烤产品");break}
   var days=Math.max(0,parseFloat($("#bk-bake-days").value)||0);
   var baked=new Date(),expire=new Date(baked.getTime()+days*86400000);
   var fmt=function(d){return d.getFullYear()+"-"
    +String(d.getMonth()+1).padStart(2,"0")+"-"
    +String(d.getDate()).padStart(2,"0")+" "
    +String(d.getHours()).padStart(2,"0")+":"
    +String(d.getMinutes()).padStart(2,"0")};
   bb2.batches.unshift({id:uid("bkb"),item:itemName,
    qty:Math.max(1,parseInt($("#bk-bake-qty").value,10)||1),
    bakedAt:fmt(baked),expireAt:fmt(expire),shelfDays:days,status:"在售"});
   log("现烤出炉",itemName+" 保质期 "+days+" 天");
   save();render();toast(itemName+" 已出炉登记");break}
 case "bakery-batch-sold":{
   var bs=ensureBakery().batches.filter(function(x){return x.id===id})[0];
   if(bs){bs.status="已售完";save();render();toast(bs.item+" 已售完")}break}
 case "bakery-batch-del":{
   var bd=ensureBakery();
   bd.batches=bd.batches.filter(function(x){return x.id!==id});
   save();render();toast("批次已下架");break}
 case "bakery-slice-weight":
   $("#bk-slice-weight").value=el.getAttribute("data-v");
   bakerySliceTotal();break;
 case "bakery-slice-add":{
   var sName=$("#bk-slice-item").value;
   var sPrice=Math.max(0,parseFloat($("#bk-slice-price").value)||0);
   var sWeight=parseFloat($("#bk-slice-weight").value)||0;
   var sCount=parseInt($("#bk-slice-count").value,10)||1;
   if(sWeight<=0){toast("填称重重量");break}
   var sTotal=Math.round(sPrice*sWeight*100)/100;
   S.fastCart.push({key:uid("i"),dishId:"",name:sName+"切片",
    price:sTotal,qty:1,note:sWeight+"斤 · 切"+sCount+"片",status:"new"});
   log("切片称重",sName+" "+sWeight+"斤 "+money(sTotal));
   save();view="fast";render();
   toast(sName+"切片 "+sWeight+"斤 "+money(sTotal)+" 已加入收银");break}
 case "bakery-cake-menu-add":{
   var bb3=ensureBakery();
   var nc=($("#bk-new-cake").value||"").trim();
   if(!nc){toast("填新蛋糕名");break}
   bb3.cakes.push({id:uid("ck"),name:nc,
    sizes:($("#bk-new-sizes").value||"").trim()||"6寸",
    price:parseFloat($("#bk-new-price").value)||0,
    shelfDays:parseFloat($("#bk-new-days").value)||2});
   save();render();toast(nc+" 已加入蛋糕价目");break}
 case "supplier-add":{ensureStockCfg();var supn=$("#sup-name").value.trim();
   if(!supn){toast("填供应商名");break}
   S.suppliers.unshift({id:uid("sup"),name:supn,contact:$("#sup-contact").value.trim(),
    phone:$("#sup-phone").value.trim(),cats:$("#sup-cats").value.trim(),terms:$("#sup-terms").value});
   render();toast("供应商已新增："+supn);break}
 case "supplier-del":{ensureStockCfg();
   var supDel=S.suppliers.filter(function(x){return x.id===id})[0];
   if(supDel){
    var supUsed=S.inventory.filter(function(i){
     return i.supplier===supDel.name}).length;
    var supPending=S.purchaseOrders.filter(function(p){
     return p.supplier===supDel.name
      &&(p.status==="待到货"||p.status==="部分到货")}).length;
    if(supUsed||supPending){
     toast(supDel.name+" 还供着 "+supUsed+" 种原料"
      +(supPending?"、有 "+supPending+" 张待到货采购单":"")
      +"，先改掉再删");break}}
   S.suppliers=S.suppliers.filter(function(x){return x.id!==id});
   save();render();toast("供应商已删除");break}
 case "cc-add-row":
   $("#ccRows").insertAdjacentHTML("beforeend",ccRowHtml({}));
   ccRefresh();break;
 case "cc-del-row":{var crow=el.closest(".cc-item");
   if(crow)crow.remove();
   if(!$$("#ccRows .cc-item").length)
    $("#ccRows").insertAdjacentHTML("beforeend",ccRowHtml({}));
   ccRefresh();break}
 case "cc-add-new":{ensureStockCfg();
   var cnn=$("#cc-new-name").value.trim();
   if(!cnn){toast("填新原料名");break}
   if(invByName(cnn)){toast("库存里已有 "+cnn+"，直接在上面选");break}
   var cni={id:uid("s"),name:cnn,cat:"其他",cat1:"其他",
    cat2:"其他",cat3:"其他",qty:0,
    unit:$("#cc-new-unit").value.trim()||"份",warn:0,
    cost:parseFloat($("#cc-new-price").value)||0,supplier:"",
    expire:"",location:"",loss:0,batches:[]};
   S.inventory.push(cni);save();
   $("#ccRows").insertAdjacentHTML("beforeend",
    ccRowHtml({invId:cni.id,name:cnn,qty:""}));
   ccRefresh();toast("原料已加到库存："+cnn);break}
 case "cc-save":{ensureStockCfg();
   var ccd=dishById(id);if(!ccd)break;
   var card=ccCollect();
   var merged={};
   card.items.forEach(function(x){
    var m=merged[x.invId];
    if(m){var inv0=invById(x.invId);
     var r1=unitRate(m.unit,inv0.unit,inv0)||1;
     var r2v=unitRate(x.unit,inv0.unit,inv0)||1;
     m.qty=r2(m.qty+x.qty*r2v/r1)}
    else merged[x.invId]=x});
   card.items=Object.keys(merged).map(function(k){return merged[k]});
   var calc=costCardCalc(ccd,card);
   if(!card.items.length||calc.total<=0){
    toast("先绑定原料并填每份用量");break}
   ccd.costCard={items:card.items,seasoning:card.seasoning,
    labor:card.labor,other:card.other,updated:localToday()};
   ccd.cost=calc.total;
   var crec=S.recipes.filter(function(r){return r.dish===ccd.name})[0];
   if(!crec){crec={id:uid("rc"),dish:ccd.name,items:[]};
    S.recipes.unshift(crec)}
   crec.items=card.items.map(function(x){
    var inv=invById(x.invId);
    return {invId:x.invId,name:inv?inv.name:x.name,
     qty:Math.round(ccEffQty(x)*1000)/1000,unit:inv?inv.unit:x.unit}});
   log("成本卡",ccd.name+" 每份成本 "+money(calc.total)
    +" 毛利率 "+calc.margin+"%");
   save();closeModal();stockTab="cost";render();
   toast("成本卡已保存："+ccd.name+" 每份成本 "+money(calc.total)
    +"，毛利率 "+calc.margin+"%");break}
 case "cc-clear":{ensureStockCfg();
   var ccl=dishById(id);if(!ccl)break;
   delete ccl.costCard;
   S.recipes=S.recipes.filter(function(r){return r.dish!==ccl.name});
   save();closeModal();stockTab="cost";render();
   toast("成本卡已清空："+ccl.name);break}
 case "cc-cat":ccCat=id;render();revealId("stkRecipe");break;
 case "cc-filter-btn":ccQ=$("#cc-q").value.trim();
   ccFilter=$("#cc-filter").value;render();break;
 case "cc-export":{ensureStockCfg();
   var ccsv="菜名,分类,售价,原料成本,调料成本,人工成本,其他成本,每份总成本,毛利额,毛利率,原料明细\n"
    +S.dishes.map(function(d){
      var card=costCardOf(d),c=costCardCalc(d,card);
      return[d.name,d.cat,d.price,c.material,c.seasoning,c.labor,
       c.other,c.total,r2(d.price-c.total),c.margin+"%",
       card.items.map(function(x){
        return x.name+(x.bound?"":"（未绑定）")+" 净"+x.qty+x.unit
         +(x.loss?" 损耗"+x.loss+"%":"")
         +(x.yield&&x.yield!==100?" 出成率"+x.yield+"%":"")
         +" 扣"+(Math.round(ccEffQty(x)*1000)/1000)
         +(x.inv?x.inv.unit:"")+" 单价"+x.price+"/"+x.unit
         +(x.priceLock!=null?"锁定价":"跟随库存价")}).join("、")]
       .map(csvCell).join(",")}).join("\n");
   impDownloadXlsxFromCsv(ccsv,"成本卡-"+today()+".xlsx");
   toast("成本卡已导出 "+S.dishes.length+" 道菜");break}
 case "supplier-open":supplierModal(id);break;
 case "supplier-save":{ensureStockCfg();
   var supName=$("#sup-name").value.trim();
   if(!supName){toast("填供应商名");break}
   var supOld=id?S.suppliers.filter(function(x){
    return x.id===id})[0]:null;
   if(S.suppliers.some(function(x){
     return x.name===supName&&(!supOld||x.id!==supOld.id)})){
    toast("已有这个供应商");break}
   var supData={name:supName,contact:$("#sup-contact").value.trim(),
    phone:$("#sup-phone").value.trim(),
    address:($("#sup-address")||{}).value?$("#sup-address").value.trim():"",
    cats:$("#sup-cats").value.trim(),terms:$("#sup-terms").value,
    qual:($("#sup-qual")||{}).value?$("#sup-qual").value.trim():"",
    qualExpire:($("#sup-qual-exp")||{}).value||"",
    score:parseFloat(($("#sup-score")||{}).value)||""};
   if(supOld){
    if(supOld.name!==supName){
     S.inventory.forEach(function(i){
      if(i.supplier===supOld.name)i.supplier=supName});
     S.purchaseOrders.forEach(function(p){
      if(p.supplier===supOld.name)p.supplier=supName})}
    Object.assign(supOld,supData)}
   else S.suppliers.unshift(Object.assign({id:uid("sup")},supData));
   save();closeModal();if(stockTab!=="set")stockTab="sup";render();
   toast("供应商已保存："+supName);break}
 case "issue-open":issueModal();break;
 case "issue-row-add":
   $("#issueRows").insertAdjacentHTML("beforeend",issueRowHtml());break;
 case "issue-row-del":{var irow=el.closest(".issue-item");
   if(irow)irow.remove();
   if(!$$("#issueRows .issue-item").length)
    $("#issueRows").insertAdjacentHTML("beforeend",issueRowHtml());
   break}
 case "issue-save":{ensureStockCfg();if(stockLockedBlock())break;
   var issueDept=$("#issue-dept").value.trim();
   if(!issueDept){toast("填领料部门 / 门店");break}
   var issueItems=[],issueBad="",issueSum={};
   $$("#issueRows .issue-item").forEach(function(row){
    var inv=invById(row.querySelector(".issue-name").value);
    var q=parseFloat(row.querySelector(".issue-qty").value)||0;
    if(!inv||q<=0)return;
    /* 同一原料多行先汇总再校验，重复行不能绕过库存扣成负数 */
    issueSum[inv.id]=r3((issueSum[inv.id]||0)+q);
    if(issueSum[inv.id]>inv.qty+0.0001)
     issueBad=inv.name+" 只有 "+inv.qty+inv.unit
      +"，领料合计 "+issueSum[inv.id]+inv.unit;
    issueItems.push({inv:inv,qty:q})});
   if(issueBad){toast(issueBad);break}
   if(!issueItems.length){toast("填领料数量");break}
   var issueNo="LL"+localToday().replace(/-/g,"")
    +String((S.issueSheets||[]).length+1).padStart(2,"0");
   var issueAmt=0;
   var issueDocItems=issueItems.map(function(x){
    var amt=r2(invConsume(x.inv,x.qty));
    issueAmt+=amt;
    stockLedgerAdd("领料出库",x.inv,-x.qty,
     "领料 "+issueNo+" · "+issueDept,-amt,
     {by:($("#issue-by")||{}).value.trim()||undefined});
    return {invId:x.inv.id,name:x.inv.name,qty:x.qty,
     unit:x.inv.unit,amt:amt}});
   S.issueSheets.unshift({id:uid("ll"),no:issueNo,
    time:localToday()+" "+nowT(),dept:issueDept,
    by:$("#issue-by").value.trim(),note:$("#issue-note").value.trim(),
    items:issueDocItems,amt:r2(issueAmt)});
   log("领料",issueNo+" "+issueDept+" "+issueDocItems.length
    +" 种 "+money(issueAmt));
   save();closeModal();stockTab="transfer";render();
   toast("领料单 "+issueNo+" 已出库，金额 "+money(issueAmt));break}
 case "semi-open":semiModal();break;
 case "semi-row-add":
   $("#semiRows").insertAdjacentHTML("beforeend",semiRowHtml());break;
 case "semi-row-del":{var srow=el.closest(".semi-item");
   if(srow)srow.remove();
   if(!$$("#semiRows .semi-item").length)
    $("#semiRows").insertAdjacentHTML("beforeend",semiRowHtml());
   break}
 case "semi-save":{ensureStockCfg();if(stockLockedBlock())break;
   var semiName=$("#semi-name").value.trim();
   var semiOut=parseFloat($("#semi-out").value)||0;
   var semiUnit=$("#semi-unit").value.trim()||"份";
   if(!semiName){toast("填半成品名");break}
   if(semiOut<=0){toast("填产出数量");break}
   var semiItems=[],semiCost=0,semiInQty=0,semiBad="";
   $$("#semiRows .semi-item").forEach(function(row){
    var q=parseFloat(row.querySelector(".semi-qty").value)||0;
    var inv=invById(row.querySelector(".semi-name").value);
    var nm=inv?inv.name:"";
    if(!inv||q<=0)return;
    if(q>inv.qty)semiBad=nm+" 库存只有 "+inv.qty+inv.unit;
    semiItems.push({invId:inv.id,name:nm,qty:q,unit:inv.unit,inv:inv});
    semiCost+=q*(inv.cost||0);semiInQty+=q});
   if(semiBad){toast(semiBad);break}
   if(!semiItems.length){toast("填领用原料数量");break}
   semiItems.forEach(function(x){
    var samt=invConsume(x.inv,x.qty);
    stockLedgerAdd("出库",x.inv,-x.qty,"半成品加工领料 · "+semiName,-samt)});
   var semiItem=invByName(semiName);
   if(!semiItem){
    semiItem={id:uid("s"),name:semiName,cat:"自制半成品",
     cat1:"半成品",cat2:"自制半成品",cat3:"酱料半成品",qty:0,
     unit:semiUnit,warn:0,maxQty:0,cost:0,barcode:"",
     warehouse:"后厨仓",buyUnit:semiUnit,buyRate:1,
     shelfDays:parseInt($("#semi-shelf").value,10)||3,
     supplier:"",expire:"",location:"",loss:0,batches:[]};
    S.inventory.unshift(semiItem)}
   semiItem.cat1="半成品";semiItem.cat2=semiItem.cat2||"自制半成品";
   semiItem.cat3=semiItem.cat3||"酱料半成品";semiItem.cat=semiItem.cat2;
   semiItem.semiRecipe={outQty:semiOut,unit:semiUnit,
    items:semiItems.map(function(x){
     return {invId:x.invId,name:x.name,qty:x.qty,unit:x.unit}}),
    updated:localToday()};
   var semiUnitCost=r2(semiCost/semiOut);
   invAdd(semiItem,semiOut,semiUnitCost,
    daysFromNow(parseInt($("#semi-shelf").value,10)||3));
   stockLedgerAdd("入库",semiItem,semiOut,
    "半成品加工入库 · 单位成本 "+money(semiUnitCost),r2(semiCost));
   var semiJob={id:uid("bj"),
    no:"BJ"+localToday().replace(/-/g,"")
     +String(S.semiJobs.length+1).padStart(2,"0"),
    time:localToday()+" "+nowT(),name:semiName,outQty:semiOut,
    unit:semiUnit,unitCost:semiUnitCost,
    yieldRate:semiInQty?Math.round(semiOut/semiInQty*1000)/10:0,
    items:semiItems.map(function(x){
     return {invId:x.invId,name:x.name,qty:x.qty,unit:x.unit}})};
   S.semiJobs.unshift(semiJob);
   log("半成品加工",semiJob.no+" "+semiName+" "+semiOut+semiUnit
    +" 出成率 "+semiJob.yieldRate+"%");
   save();closeModal();stockTab="transfer";render();
   toast("半成品已入库："+semiName+" "+semiOut+semiUnit
    +"，出成率 "+semiJob.yieldRate+"%，单位成本 "
    +money(semiUnitCost));break}
 }
}
