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
