function gap8Html(where){
 var g=gapEnsure(),h="";
 if(where==="print"){
  var unbound=S.dishes.filter(function(d){
   return !d.printerId&&!d.station});
  h+='<div class="card" id="gapPrint"><h3>备打与品项关联反查</h3>'
   +'<div class="mp-form"><label class="f"><span>备打打印机（主打异常自动转）</span>'
   +'<select id="gap-backup">'
   +S.printers.map(function(pr){
     return '<option value="'+pr.id+'"'
      +(g.backupPrinter===pr.id?" selected":"")+">"
      +esc(pr.name)+"</option>"}).join("")+"</select></label></div>"
   +'<p class="muted">打印份数设 0 = 不打印（单据设置里改）。</p>'
   +'<h3 style="margin-top:14px">未关联打印机/档口品项（'
   +unbound.length+'）</h3>'
   +(unbound.length?'<p>'+unbound.slice(0,40).map(function(d){
      return esc(d.name)}).join("、")+"</p>"
     :'<p class="muted">全部品项已关联</p>')
   +'<div class="row"><button class="btn pri" data-act="gap-save-print">保存备打设置</button></div></div>'}
 if(where==="store"){
  var _bzAC=bizSettings();
  h+='<div class="card" id="gapPanel-autoclear" data-foldcat="营业规则"><h3>自动清台</h3>'
   +'<div class="row" style="flex-wrap:wrap;gap:14px;align-items:center">'
   +'<label class="switch"><input type="checkbox" id="ac-on"'+(_bzAC.autoClearTable?" checked":"")+'> 结账后自动清台</label>'
   +'<label class="f"><span>延迟清台（分钟，0=结账立即清）</span><select id="ac-delay">'
   +[0,1,3,5,10,15,30].map(function(m){return '<option value="'+m+'"'+((+_bzAC.autoClearDelayMin||0)===m?" selected":"")+">"+(m===0?"立即":m+" 分钟")+"</option>"}).join("")
   +'</select></label>'
   +'<button class="btn pri" data-act="gap-autoclear-save">保存自动清台</button></div></div>';
  var areas=[...new Set(S.tables.map(function(t){
   return t.area||"厅面"}))];
  h+='<div class="card" id="gapDish"><h3>厅面楼层价 / 各客菜 / 品项恢复</h3>'
   +areas.map(function(a){
     return '<label class="f"><span>'+esc(a)
      +' 价格系数（1=原价）</span><input class="gap-area-rate" data-a="'
      +esc(a)+'" type="number" step="0.01" value="'
      +(g.areaRate[a]||1)+'"></label>'}).join("")
   +'<h3 style="margin-top:14px">各客菜（下单按人数弹窗输数量）</h3>'
   +S.dishes.slice(0,30).map(function(d){
     return '<label class="switch"><input type="checkbox" class="gap-perguest" data-id="'
      +d.id+'"'+(g.perGuest[d.id]?" checked":"")+"> "
      +esc(d.name)+"</label>"}).join("")
   +'<h3 style="margin-top:14px">品项恢复管理（已删 '
   +S.dishTrash.length+'）</h3>'
   +(S.dishTrash.length?S.dishTrash.map(function(d,i){
      return '<div class="mp-row"><div class="mp-main"><b>'
       +esc(d.name)+'</b></div><button class="btn" data-act="gap-dish-restore" data-id="'
       +i+'">恢复</button></div>'}).join("")
     :'<p class="muted">暂无已删品项</p>')
   +'<div class="row"><button class="btn pri" data-act="gap-save-dish">保存品项设置</button></div></div>'
   +'<div class="card" id="gapBiz"><h3>经营小开关</h3><div class="mp-form">'
   +'<label class="f"><span>结账零头怎么处理？</span><select id="gap-round">'
   +["不抹零","抹角","抹元","四舍五入到角","四舍五入到元"].map(function(o){
     return "<option"+(g.roundMode===o?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>不吉利尾数（逗号分开，如 4,14）</span><input id="gap-unlucky" value="'
   +esc(g.unlucky)+'"></label>'
   +'<label class="f"><span>营业日结算时间</span><input id="gap-settle" type="time" value="'
   +esc(g.settleTime)+'"></label>'
   +'<label class="switch"><input type="checkbox" id="gap-autoclear"'
   +(bizSettings().autoClearTable?" checked":"")+'> 结账后是否自动清台？</label>'
   +["退菜","赠菜","反结账","转菜","免单","打折"].map(function(t){
     return '<label class="f"><span>'+t+'备注预设</span><input class="gap-note" data-t="'
      +t+'" value="'+esc(g.notePreset[t]||"")+'"></label>'}).join("")
   +'</div><div class="row"><button class="btn pri" data-act="gap-save-biz">保存经营开关</button>'
   +'<button class="btn" data-act="gap-cache">更新本地缓存</button></div></div>'
   +'<div class="card" id="gapPay"><h3>结账方式（默认项只能禁用不能删）</h3>'
   +["现金","微信","支付宝","刷卡","会员余额","挂账","免单"].map(function(m){
     return '<label class="switch"><input type="checkbox" class="gap-payoff" data-m="'
      +m+'"'+(g.payOff[m]?"":" checked")+"> "+m
      +'（默认项）</label>'}).join("")
   +'<div class="row"><button class="btn pri" data-act="gap-save-pay">保存结账方式</button></div></div>'}
 if(where==="reserve"){
  var res=resScope(S.reservations||[],"sales").filter(function(r){
   return r.deposit||r.depositAmt||g.deposit[r.id]});
  h+='<div class="card" id="gapDeposit"><h3>订金审核 / 交账 / 核销</h3>'
   +(res.length?res.map(function(r){
     var st=g.deposit[r.id]||"待审核";
     return '<div class="mp-row"><div class="mp-main"><b>'
      +esc(r.name||"")+" "+esc(r.date||"")+" "+esc(r.table||"")
      +'</b><div class="muted">订金 '+(r.deposit||r.depositAmt||0)
      +" · "+st+'</div></div>'
      +["审核","交账","核销","退款"].map(function(a){
        return '<button class="btn" data-act="gap-deposit" data-id="'
         +r.id+'" data-v="'+a+'">'+a+"</button>"}).join("")
      +"</div>"}).join("")
     :'<p class="muted">暂无订金预订（预订填订金后出现）</p>')
   +'<div class="row"><button class="btn" data-act="gap-guest-list">打印带客单（今日预订）</button></div></div>'}
 if(where==="members"){
  h+='<div class="card" id="gapLevel"><h3>会员升降级规则</h3>'
   +'<div class="mp-form"><label class="f"><span>升级按什么算？（五选一）</span>'
   +'<select id="gap-level-basis">'
   +["累计消费金额","累计消费次数","累计充值金额","积分","成长值"].map(function(o){
     return "<option"+(g.levelBasis===o?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>降级保级周期（天）</span><input id="gap-level-days" type="number" value="'
   +g.levelDays+'"></label></div>'
   +'<p class="muted">降级后从降级时点重算累计。余额按充值/赠送等比扣除。</p>'
   +'<div class="row"><button class="btn pri" data-act="gap-save-level">保存升降级规则</button></div></div>'}
 if(where==="stock"){/* 库存档位已进基础设置自动扣库存卡，此处不再重复 */}
 return h}
function gapAct(act,el,id){
 var g=gapEnsure(),v=el.getAttribute("data-v")||"";
 function val(sel){var e=$(sel);return e?e.value.trim():""}
 if(act==="gap-autoclear-save"){var _bz2=bizSettings();
  _bz2.autoClearTable=$("#ac-on").checked;
  _bz2.autoClearDelayMin=parseInt($("#ac-delay").value,10)||0;
  g.autoClear=_bz2.autoClearTable;
  log("自动清台设置",(_bz2.autoClearTable?"开":"关")+" 延迟"+_bz2.autoClearDelayMin+"分钟");
  save();render();toast("自动清台已保存："+(_bz2.autoClearTable?("开，"+(_bz2.autoClearDelayMin?_bz2.autoClearDelayMin+"分钟后清":"结账立即清")):"关，手动清台"));return}
 if(act==="gap-save-print"){g.backupPrinter=val("#gap-backup");
  save();toast("备打打印机已保存");return}
 if(act==="gap-save-dish"){
  $$(".gap-area-rate").forEach(function(i){
   g.areaRate[i.dataset.a]=parseFloat(i.value)||1});
  g.perGuest={};$$(".gap-perguest").forEach(function(i){
   if(i.checked)g.perGuest[i.dataset.id]=1});
  save();toast("厅面楼层价/各客菜已保存");return}
 if(act==="gap-dish-restore"){
  var d=S.dishTrash.splice(+id,1)[0];
  if(d){S.dishes.push(d);save();render();toast("品项已恢复："+d.name)}
  return}
 if(act==="gap-save-biz"){
  g.roundMode=val("#gap-round");g.unlucky=val("#gap-unlucky");
  g.settleTime=val("#gap-settle")||"00:00";
  g.autoClear=$("#gap-autoclear").checked;bizSettings().autoClearTable=g.autoClear;
  $$(".gap-note").forEach(function(i){
   g.notePreset[i.dataset.t]=i.value});
  save();toast("经营开关已保存");return}
 if(act==="gap-cache"){save();render();
  toast("本地缓存已更新，设置已生效");return}
 if(act==="gap-save-pay"){
  g.payOff={};$$(".gap-payoff").forEach(function(i){
   if(!i.checked)g.payOff[i.dataset.m]=1});
  save();toast("结账方式已保存（默认项只能禁用）");return}
 if(act==="gap-deposit"){
  var cur=g.deposit[id]||"待审核";
  var next={"审核":"已审核","交账":"已交账","核销":"已核销","退款":"已退款"}[v];
  if(v==="交账"&&cur!=="已审核"){toast("先审核再交账");return}
  if((v==="核销"||v==="退款")&&cur!=="已交账"){
   toast("交账后才能核销/退款");return}
  g.deposit[id]=next;save();render();
  toast("订金状态："+next);return}
 if(act==="gap-guest-list"){
  var todayRes=(S.reservations||[]).filter(function(r){
   return r.date===localToday()});
  showModal("<h2>带客单 · 今日预订</h2>"
   +(todayRes.length?todayRes.map(function(r){
      return '<div class="mp-row"><div class="mp-main"><b>'
       +esc(r.time||"")+" "+esc(r.name||"")+" "+esc(r.table||"")
       +'</b><div class="muted">'+(r.people||0)+" 人 · "
       +esc(maskPhone(r.phone||""))+"</div></div></div>"}).join("")
     :'<p class="muted">今日暂无预订</p>')
   +'<div class="row"><button class="btn pri" onclick="window.print()">打印</button></div>');
  return}
 if(act==="gap-save-level"){
  g.levelBasis=val("#gap-level-basis");
  g.levelDays=parseInt(val("#gap-level-days"),10)||365;
  save();toast("升降级规则已保存：按"+g.levelBasis);return}
 if(act==="gap-save-stockmode"){
  g.stockMode=val("#gap-stock-mode");save();render();
  toast("库存档位："+g.stockMode);return}
}
function mini2Html(){
 var m=mini2Ensure();
 return '<div class="card" id="mini2Card" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">微信管理 · 公众号 / 小程序设置</h3>'
  +'<div class="mini2-layout"><div class="mini2-menu">'
  +mini2MenuHtml(m)
  +'</div><div class="mini2-prev">'+mini2PreviewHtml()
  +'</div><div class="mini2-right">'+mini2RightHtml()+"</div></div></div>"}
function mini2Act(act,el,id){
 var m=mini2Ensure();var v=el.getAttribute("data-v")||"";
 function val(sel){var e=$(sel);return e?e.value.trim():""}
 if(act==="mini2-cat"){
  var _m2y=el.getBoundingClientRect?el.getBoundingClientRect().top:null;
  if(!window._mini2Cats)window._mini2Cats={};
  window._mini2Cats[v]=window._mini2Cats[v]?0:1;
  window._mini2Cat=window._mini2Cats[v]?v:null;
  if(window._mini2Cats[v]){
   var _mc=[["公众号设置",MINI2_ITEMS.slice(0,1)],
    ["小程序设置",MINI2_ITEMS.slice(1,25)],
    ["商城与发布",MINI2_ITEMS.slice(25)]]
    .filter(function(c){return c[0]===v})[0];
   if(_mc&&_mc[1].length)m.cur=_mc[1][0][1]}
  save();render();
  /* 内层菜单点下面分类，上面展开组不收回，点中按钮锚回原位 */
  if(_m2y!=null){
   var _m2fix=function(){
    var hb=$$(".mini2-menu button").filter(function(b){
     return b.getAttribute("data-act")==="mini2-cat"
      &&b.getAttribute("data-v")===v})[0];
    if(!hb)return;
    var d=hb.getBoundingClientRect().top-_m2y;
    if(Math.abs(d)<=1)return;
    var sc=hb.parentElement;
    while(sc&&sc!==document.body){
     if(sc.scrollHeight>sc.clientHeight+4
      &&/(auto|scroll)/.test(getComputedStyle(sc).overflowY))break;
     sc=sc.parentElement}
    if(sc&&sc!==document.body)sc.scrollTop+=d;
    else window.scrollBy(0,d)};
   requestAnimationFrame(_m2fix);
   setTimeout(_m2fix,80);setTimeout(_m2fix,250);setTimeout(_m2fix,500)}
  return}
 if(act==="mini2-pick"){m.cur=v;save();render();
  return}
 if(act==="mini2-preview"){render();

  toast("预览已刷新（本地预览，未发布）");return}
 if(act==="mini2-save"){
  var cfg=m.cfg[v]||(m.cfg[v]={});
  $$(".mini2-f").forEach(function(inp){if(inp.type==="password"&&!inp.value)return;cfg[inp.dataset.k]=inp.value});
  if(window._mini2Img){cfg.img=window._mini2Img;window._mini2Img=null}
  save();render();toast("设置已保存（本地）");return}
 if(act==="mini2-transfer-save"){
  var t=m.cfg.transfer||(m.cfg.transfer={});
  if(!t.bgImg&&!window._mini2Bg){toast("背景图必填，先上传背景图");return}
  if(window._mini2Bg){t.bgImg=window._mini2Bg;window._mini2Bg=null}
  t.src=val("#m2-tr-src");t.pos=val("#m2-tr-pos");t.tpl=val("#m2-tr-tpl");
  t.showLogo=val("#m2-tr-logo");t.table=val("#m2-tr-table");
  t.tableColor=val("#m2-tr-tcolor");
  t.tableSize=parseFloat(val("#m2-tr-tsize"))||34;
  t.store=val("#m2-tr-store");t.storeColor=val("#m2-tr-scolor");
  t.storeSize=parseFloat(val("#m2-tr-ssize"))||18;
  t.mainEvent=val("#m2-tr-main");t.subEvent=val("#m2-tr-sub");
  if(!t.mainEvent){toast("主事件必填，至少添加1个");return}
  save();render();toast("中转页已保存");return}
 if(act==="mini2-bg-del"){
  if(m.cfg.transfer)m.cfg.transfer.bgImg="";
  window._mini2Bg=null;save();render();return}
 if(act==="mini2-comp-add"){
  var c={id:uid("mc"),type:v,title:v,link:"点餐",show:1};
  m.decor.comps.push(c);window._mini2Sel=c.id;
  save();render();toast("已添加组件 "+v);return}
 if(act==="mini2-comp-pick"){window._mini2Sel=id;render();
  return}
 if(act==="mini2-comp-save"){
  var c4=m.decor.comps.filter(function(x){return x.id===id})[0];if(!c4)return;
  c4.title=val("#m2-comp-title");c4.link=val("#m2-comp-link");
  c4.show=val("#m2-comp-show")==="1"?1:0;
  save();render();toast("组件已保存");return}
 if(act==="mini2-comp-copy"){
  var c5=m.decor.comps.filter(function(x){return x.id===id})[0];if(!c5)return;
  var cp=JSON.parse(JSON.stringify(c5));cp.id=uid("mc");
  m.decor.comps.splice(m.decor.comps.indexOf(c5)+1,0,cp);
  window._mini2Sel=cp.id;save();render();return}
 if(act==="mini2-comp-del"){
  m.decor.comps=m.decor.comps.filter(function(x){return x.id!==id});
  window._mini2Sel=null;save();render();return}
 if(act==="mini2-comp-up"||act==="mini2-comp-down"){
  var i=m.decor.comps.findIndex(function(x){return x.id===id});
  var j=act==="mini2-comp-up"?i-1:i+1;
  if(i<0||j<0||j>=m.decor.comps.length)return;
  var tmp=m.decor.comps[i];m.decor.comps[i]=m.decor.comps[j];
  m.decor.comps[j]=tmp;save();render();return}
 if(act==="mini2-decor-save"){
  m.decor.title=val("#m2-page-title");
  m.decor.theme=val("#m2-page-theme");m.decor.bg=val("#m2-page-bg");
  if(window._mini2Logo){m.decor.logo=window._mini2Logo;window._mini2Logo=null}
  m.tabStyle=val("#m2-tab-style");m.tabColor=val("#m2-tab-color");
  $$(".m2-tab-name").forEach(function(inp){
   m.tabbar[+inp.dataset.i].name=inp.value});
  $$(".m2-tab-icon").forEach(function(inp){
   m.tabbar[+inp.dataset.i].icon=inp.value});
  $$(".m2-tab-iconon").forEach(function(inp){
   m.tabbar[+inp.dataset.i].iconOn=inp.value});
  $$(".m2-tab-link").forEach(function(inp){
   m.tabbar[+inp.dataset.i].link=inp.value});
  $$(".m2-tab-hide").forEach(function(inp){
   m.tabbar[+inp.dataset.i].hide=inp.checked?1:0});
  save();render();toast("小程序装修已保存（本地，未发布）");return}
}
function miniOrderHtml(){
 var mo=ensureMiniOrder();
 var ready=mo.enabled&&/^wx[0-9a-f]{16}$/i.test(S.wechat.miniAppId||"")
  &&!!S.store.orderLink;
 var h='<div class="card" id="miniOrderCard" style="border:2px solid var(--primary);scroll-margin-top:175px">'
  +'<h3 style="font-size:20px">扫码点餐小程序设置 '
  +(ready?'<span class="badge b-ok">配置已填 · 未验证开通</span>'
    :'<span class="badge b-pending">待完善</span>')+'</h3>'
  +'<label class="switch"><input type="checkbox" id="mo-enabled" '
  +(mo.enabled?"checked":"")+'> 启用扫码点餐小程序（需小程序发布并接通云端后客人才能扫桌码点餐）</label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>小程序名称</span><input id="mo-name" aria-label="小程序名称" value="'
  +esc(mo.name||"")+'" placeholder="'+esc(S.store.name)+'点餐"></label>'
  +'<label class="f"><span>小程序 AppID</span><input id="mo-appid" aria-label="小程序 AppID" value="'
  +esc(S.wechat.miniAppId||"")+'" placeholder="wx 开头 18 位"></label>'
  +'<label class="f"><span>小程序 AppSecret</span><input id="mo-secret" type="password" aria-label="小程序 AppSecret" value="" placeholder="'
  +(S.wechat.miniSecret?"已保存，不回显；要改才填新的":"32 位密钥")+'"></label>'
  +'<label class="f"><span>扫码点餐链接</span><input id="mo-link" aria-label="扫码点餐链接" value="'
  +esc(S.store.orderLink||"")+'" placeholder="点餐链接，桌码自动带桌号"></label></div>'
  +'<p class="muted">扫码入口路径：<b>pages/order/index?table=桌号</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/order/index?table=A1">复制示例路径</button>'
  +' · 会员入口：<b>pages/member/index</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/member/index">复制</button></p>'
  +'<div class="row">'
  +'<label class="switch"><input type="checkbox" id="mo-auto-open" '
  +(mo.autoOpen?"checked":"")+'> 扫码自动开台</label>'
  +'<label class="switch"><input type="checkbox" id="mo-pay-first" '
  +(mo.payFirst?"checked":"")+'> 先付款后下单</label>'
  +'<label class="switch"><input type="checkbox" id="mo-allow-add" '
  +(mo.allowAdd?"checked":"")+'> 允许扫码加菜</label>'
  +'<label class="switch"><input type="checkbox" id="mo-allow-call" '
  +(mo.allowCall?"checked":"")+'> 允许扫码呼叫服务员</label></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="mini-save">保存扫码小程序设置</button>'
  +'<button class="btn big" data-act="mini-check">检测配置</button>'
  +'<button class="btn teal big" data-act="tq-jump">去生成桌码</button>'
  +'</div></div>';
 return h}

/* 小程序装修：模板市场一键套用 / 拖拽组件 / 轮播招牌标签 / 隐藏空分类 / 手机预览 / 同步 */
var DECOR_THEMES={
 kfc:["快餐大图红","#e4002b","#e4002b","linear-gradient(145deg,#f40009,#c4001d 72%)"],
 blackgold:["黑金高级","#141519","#b98a45","linear-gradient(140deg,#2b2c35,#141519 62%,#1d1a13)"],
 mint:["清新薄荷","#009e6b","#00a870","linear-gradient(140deg,#0f6b4a,#009e6b)"],
 orange:["暖橙食欲","#f26d0d","#ff7a1a","linear-gradient(140deg,#c25100,#f26d0d)"],
 blue:["雾蓝简约","#3182f6","#5b7a99","linear-gradient(140deg,#1b64d8,#3182f6)"],
 red:["川味红金","#b32418","#e3c98f","linear-gradient(140deg,#7c130d,#b32418)"],
 cream:["烘焙奶油","#b07a45","#d9a05b","linear-gradient(140deg,#8a5a2b,#c98d4e)"]};
var DECOR_TEMPLATES=[
 ["kfc","快餐大图·领券会员","grid",["banner","quick","coupon","member","cats","dishes","pickup","notice"]],
 ["blackgold","黑金高级","list",["banner","notice","member","promo","cats","dishes"]],
 ["mint","清新薄荷","grid",["banner","cats","dishes","member","promo","notice"]],
 ["orange","暖橙食欲","card",["promo","banner","cats","dishes","notice","member"]],
 ["blue","雾蓝简约","list",["notice","banner","cats","dishes","member","promo"]],
 ["red","川味红金","card",["banner","promo","member","cats","dishes","notice"]],
 ["cream","烘焙奶油","grid",["banner","notice","cats","dishes","promo","member"]]];
/* 业态模板库：10业态×10套市面流行整体风格（首页+点菜界面一键套用） */
var DECOR_ARCH=[
 {home:"hero",order:"bigimg",layout:"card",label:"大图轮播 · 大图菜卡",comps:["banner","member","quick","promo","dishes","cats"],r:24},
 {home:"member",order:"list",layout:"list",label:"会员卡优先 · 左图列表",comps:["banner","member","coupon","quick","dishes","cats"],r:20},
 {home:"duo",order:"grid",layout:"grid",label:"堂食自提 · 双列点菜",comps:["banner","dinein","takeaway","pickup","member","dishes"],r:22},
 {home:"coupon",order:"grid",layout:"grid",label:"活动券包 · 双列点菜",comps:["promo","coupon","banner","quick","member","dishes"],r:18},
 {home:"minimal",order:"compact",layout:"list",label:"极简首页 · 紧凑列表",comps:["notice","banner","cats","dishes","member"],r:12},
 {home:"dark",order:"darkcard",layout:"card",label:"深色高级 · 大卡菜品",comps:["banner","member","promo","dishes","cats"],r:26},
 {home:"guochao",order:"list",layout:"list",label:"国潮首页 · 左图列表",comps:["banner","promo","member","quick","dishes","cats"],r:14},
 {home:"fresh",order:"grid",layout:"grid",label:"清新卡片 · 双列点菜",comps:["banner","quick","cats","dishes","coupon","member"],r:28},
 {home:"magazine",order:"magazine",layout:"card",label:"杂志推荐 · 编辑排版",comps:["banner","dishes","promo","member","cats"],r:8},
 {home:"neon",order:"darkcard",layout:"grid",label:"霓虹夜场 · 深色菜卡",comps:["promo","banner","quick","coupon","dishes","member"],r:24}];
