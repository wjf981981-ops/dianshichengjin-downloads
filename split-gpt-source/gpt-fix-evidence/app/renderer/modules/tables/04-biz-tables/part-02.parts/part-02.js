function mergeOwnersInto(main,x){
 var list=[];
 [main,x].forEach(function(t){
  tableMemberOwners(t).forEach(function(o){
   var ex=list.filter(function(y){return y.memberId===o.memberId})[0];
   if(ex){ex.amt=Math.round((ex.amt+o.amt)*100)/100;
    if(o.tableName&&ex.tableName.indexOf(o.tableName)<0)
     ex.tableName+=(ex.tableName?"+":"")+o.tableName}
   else list.push({memberId:o.memberId,tableName:o.tableName,amt:o.amt})})});
 return list}
function memberOwnersNoteHtml(t){
 var owners=tableMemberOwners(t).filter(function(o){return memberById(o.memberId)});
 if(owners.length<2)return"";
 return '<div class="muted" style="margin:0 0 10px">并台会员归属：'
  +owners.map(function(o){return esc(memberById(o.memberId).name)
   +"（"+esc(o.tableName||"")+" "+money(o.amt)+"）"}).join("、")
  +"。积分和累计消费按各桌金额比例分配，主会员为上方所选会员，不静默丢弃其他会员。</div>"}
function releaseLinks(t){linkMembers(t).forEach(function(x){
 x.link="";x.status="free";x.order=[];x.people=0;x.deposit=0;x.waiter="";x.openedAt="";x.openedAtISO="";x.memberId="";x.memberOwners=[];x.prebillAt="";x.prebillSig=""})}
function applyLink(main,members,fromOpen){
 members.forEach(function(x){
  var _owners=mergeOwnersInto(main,x);
  main.order=main.order.concat(x.order);repairOrderKeys(main.order);
  if(!fromOpen)main.people+=x.people||0;
  if(x.deposit>0){depositTransferLedger(x,main,x.deposit,"联台押金转主桌");
   main.deposit+=x.deposit}
  if(!main.memberId&&x.memberId)main.memberId=x.memberId;
  main.memberOwners=_owners;
  x.order=[];x.people=0;x.deposit=0;x.status="busy";x.link=main.id;x.memberId="";x.memberOwners=[];x.paidAt="";x.prebillAt="";x.prebillSig="";
  if(!main.waiter)main.waiter=x.waiter;if(!main.openedAt)main.openedAt=x.openedAt})}
function tableCheckoutBusy(t){return !!(t&&typeof co!=="undefined"&&co&&!co._done&&co.tableId===t.id)}
function __fsc107433(__fsL107432){
if(!__fsL107432.main)return {__r:1,v:("主桌不存在")};
if(__fsL107432.main.status!=="busy")return {__r:1,v:(__fsL107432.main.name+" 不在营业中，不能并台")};
if(__fsL107432.main.link)return {__r:1,v:(__fsL107432.main.name+" 已联台，先解除联台再并台")};
if(__fsL107432.main.locked)return {__r:1,v:(__fsL107432.main.name+" 已锁台，先解锁再并台")};
if(tableCheckoutBusy(__fsL107432.main))return {__r:1,v:(__fsL107432.main.name+" 正在结账，先结完或关结账窗再并台")};
__fsL107432.seen=({});__fsL107432.bad=("");
}
function __fsc107434(__fsL107432){
(__fsL107432.others||[]).forEach(function(x){
  if(__fsL107432.bad||!x||x===__fsL107432.main||__fsL107432.seen[x.id])return;__fsL107432.seen[x.id]=1;
  if(x.status==="paid")__fsL107432.bad=x.name+" 已结账待清台，先清台再并台（防重复营业额）";
  else if(x.status==="reserved")__fsL107432.bad=x.name+" 已预订，不能并台";
  else if(x.status!=="busy")__fsL107432.bad=x.name+" 不在营业中，不能并台";
  else if(x.link)__fsL107432.bad=x.name+" 已联台，先解除联台再并台";
  else if(linkMembers(x).length)__fsL107432.bad=x.name+" 是联台主桌，先解除联台再并台";
  else if(x.locked)__fsL107432.bad=x.name+" 已锁台，先解锁再并台";
  else if(tableCheckoutBusy(x))__fsL107432.bad=x.name+" 正在结账，先结完再并台"});
return {__r:1,v:(__fsL107432.bad)};
}
function mergeGuardReason(main,others){var __fsL107432={__this:this,__args:arguments};__fsL107432.main=main;__fsL107432.others=others;var __hs=[__fsc107433,__fsc107434];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107432);if(__o&&__o.__r)return __o.v}}
function mergeInto(main,others){
 var _seen={},_others=(others||[]).filter(function(x){
  if(!x||x===main||_seen[x.id])return false;_seen[x.id]=1;return true});
 var _bad=mergeGuardReason(main,_others);
 if(_bad){if(typeof toast==="function")toast(_bad);return false}
 _others.forEach(function(x){
  var _owners=mergeOwnersInto(main,x);
  main.order=main.order.concat(x.order);repairOrderKeys(main.order);
  main.people+=x.people||0;
  if(x.deposit>0){depositTransferLedger(x,main,x.deposit,"并台押金转主桌");
   main.deposit+=x.deposit}
  if(!main.memberId&&x.memberId)main.memberId=x.memberId;
  main.memberOwners=_owners;
  x.order=[];x.people=0;x.deposit=0;x.status="free";x.waiter="";x.openedAt="";x.openedAtISO="";x.link="";x.memberId="";x.memberOwners=[];x.paidAt="";x.prebillAt="";x.prebillSig=""});
 main.prebillAt="";main.prebillSig="";return true}
/* 桌台动态信息：开台计时 / 金额 / 状态表情 */
function elapsedText(openedAt){
 if(!openedAt)return"";
 var diff;
 if(/T/.test(String(openedAt))){var st=new Date(openedAt);
  diff=isNaN(st.getTime())?0:Math.max(0,Math.floor((Date.now()-st.getTime())/60000))}
 else{var p=String(openedAt).split(":");
  var start=parseInt(p[0],10)*60+parseInt(p[1],10);
  var now=new Date(),cur=now.getHours()*60+now.getMinutes();
  diff=cur-start;if(diff<0)diff+=1440}
 if(diff<60)return diff+"分钟";
 return Math.floor(diff/60)+"小时"+(diff%60?diff%60+"分":"")}
/* 桌台动态表情：空闲 / 营业中 / 已预订 / 滚动条，自定义里点选或自己输入；
   空值用默认表情，"none" 表示不显示，滚动条空值跟随营业中表情 */
var TABLE_EMOJI_DEF={free:"🐰",busy:"🐼",reserved:"🦊",prebill:"🐱",paid:"🐶",scroll:"🐱"};
var TABLE_ANIMALS=["🐇","🐈","🐈‍⬛","🐕","🐻","🦌","🐅","🐆","🐎","🐖","🐄","🐑","🐐","🦙","🦔","🐿️","🦦","🦥","🦨","🦡","🦘","🐘","🦒","🦓","🦛","🦏","🐪","🐫","🐒","🦍","🦧","🐢","🦎","🐊","🦢","🦩","🦚","🦜","🐓","🦃","🦆","🕊️","🐧","🦉","🦇","🐺","🦝","🦫","🦭","🐬","🐳","🦈","🐙","🦀","🦞","🦐","🐌","🦋","🐝","🐞"];
var TABLE_FACE_TO_BODY={"🐰":"🐇","🐼":"🐻","🦊":"🦌","🐱":"🐈","🐶":"🐕","🐯":"🐅","🦁":"🐆","🐵":"🐒","🐷":"🐖","🐸":"🐢","🐨":"🦥","🦄":"🦓","🐹":"🐿️","🐻‍❄️":"🐻","🐮":"🐄","🐴":"🐎","🐑":"🐑","🐔":"🐓","🐦":"🕊️","🐧":"🐧"};
var TABLE_EMOJI_BASE=["🐰","🐼","🦊","🐱","🐶","🐯","🦁","🐵","🐷","🐸"];
var TABLE_EMOJI_PICK=TABLE_EMOJI_BASE.concat(EMOJI_ICON_PICK.filter(function(e){
 return TABLE_EMOJI_BASE.indexOf(e)<0})); /* 与表情图标一致，再保留原有动物 */
var TABLE_EMOJI_ROWS=[
 ["free","空闲表情",TABLE_EMOJI_PICK],
 ["busy","营业中表情",TABLE_EMOJI_PICK],
 ["reserved","已预订表情",TABLE_EMOJI_PICK],
 ["prebill","已打预结单表情",TABLE_EMOJI_PICK],
 ["paid","结账完表情",TABLE_EMOJI_PICK],
 ["scroll","滚动条表情",TABLE_EMOJI_PICK]];
function tableEmojiRaw(status){
 ensureCustomText();
 var v=(S.theme.tableEmoji||{})[status];
 if(v==="none")return "";
 if(v){var rev={};Object.keys(TABLE_FACE_TO_BODY).forEach(function(k){
   if(!rev[TABLE_FACE_TO_BODY[k]])rev[TABLE_FACE_TO_BODY[k]]=k});
  if(rev[v])v=rev[v]}
 return v||TABLE_EMOJI_DEF[status]||""}
function tableStatusEmoji(status){
 var e=tableEmojiRaw(status);
 return e?dressedAnimalHtml(e,"tbl-emo st-"+status)+" ":""}
function tableScrollEmojiHtml(){
 ensureCustomText();
 var v=(S.theme.tableEmoji||{}).scroll;
 var e=v==="none"?"":(v||tableEmojiRaw("busy"));
 return e?dressedAnimalHtml(e,"")+" ":""}
/* 桌台灵动岛开关：总开关 + 开台/空闲/已预订各一个，关了该状态不显示灵动岛 */
function islandShowCfg(){
 var c=(S.theme&&S.theme.islandShow)||{};
 return{busy:c.busy===true,free:c.free===true,reserved:c.reserved===true}}
function islandKindOn(kind){
 if(S.theme.tableScroll!==true)return false;
 var c=islandShowCfg();
 if(kind==="free")return c.free;
 if(kind==="reserved")return c.reserved;
 return c.busy}
/* 桌台灵动岛：黑胶囊滚动会员名/电话/开台时间；开关关了不显示 */
function tableLayoutCfg(){
 var c=(S.theme&&S.theme.tableLayout)||{};
 var w=parseInt(c.cardW,10)||0,h=parseInt(c.cardH,10)||0;
 return{dir:c.dir==="col"?"col":"row",
  cols:Math.max(0,Math.min(20,parseInt(c.cols,10)||0)),
  rows:Math.max(0,Math.min(20,parseInt(c.rows,10)||0)),
  size:["s","m","l","xl"].indexOf(c.size)>=0?c.size:"m",
  cardW:w?Math.max(120,Math.min(360,w)):0,
  cardH:h?Math.max(80,Math.min(280,h)):0}}
/* 排列数量优先：横排每行/纵排每列设了数量就按数量排，卡片宽自适应；
   卡片长度(cardW)/卡片大小只在没设数量时决定每行几个 */
function tblArrangeStyle(lay,min){
 if(lay.dir==="col"){
  var cw=lay.cardW||min;
  return "grid-auto-flow:column;grid-template-rows:repeat("+(lay.rows||4)
   +",auto);grid-template-columns:none;grid-auto-columns:minmax(min(150px,100%),"
   +cw+"px);justify-content:start;overflow-x:auto;padding-bottom:6px"}
 if(lay.cols)return "grid-template-columns:repeat("+lay.cols+",minmax(0,1fr))";
 if(lay.cardW)return "grid-template-columns:repeat(auto-fill,minmax(min("
  +lay.cardW+"px,100%),"+lay.cardW+"px));justify-content:start";
 return "grid-template-columns:repeat(auto-fill,minmax("+min+"px,1fr))"}
function tableGridStyle(){
 var c=tableLayoutCfg();
 var min={s:138,m:176,l:218,xl:264}[c.size];
 var st=tblArrangeStyle(c,min);
 if(c.cardH)st+=";--tbl-card-h:"+c.cardH+"px";
 return st}
/* 桌台卡长宽自定义：桌台设置与自定义系统共用同一配置 S.theme.tableLayout.cardW/cardH */
function tableCardSizeHtml(){
 var c=tableLayoutCfg();
 var w=c.cardW||220,h=c.cardH||180;
 function row(k,label,val,min,max){
  return '<div class="row" style="align-items:center;margin-top:10px"><b>'+label+'</b>'
   +'<input type="range" min="'+min+'" max="'+max+'" step="2" value="'+val
   +'" data-tbl-size="'+k+'" aria-label="'+label+'" style="flex:1;min-width:140px">'
   +'<input type="number" min="'+min+'" max="'+max+'" step="2" value="'+val
   +'" data-tbl-size-num="'+k+'" aria-label="'+label+'数字" style="width:90px"><span>px</span></div>'}
 var tf=Math.min(160,Math.max(80,parseInt((S.theme||{}).tblFont,10)||112));
 return '<div class="tbl-size-box"><div class="row" style="align-items:center"><b>桌台卡长度</b>'
  +'<span class="muted">宽和高分别调，拖动实时预览</span><span class="grow"></span>'
  +'<button class="btn" data-act="tbl-size-reset">恢复自动大小</button></div>'
  +row("cardW","长度（宽）",w,120,360)
  +row("cardH","高度",h,80,280)
  +'<div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;margin-top:14px">'
  +'<div style="flex:1;min-width:240px"><div class="row" style="align-items:center"><b>桌台卡字大小</b>'
  +'<span class="muted">左右拉，右边实时演示，只影响桌台卡</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px">'
  +'<input type="range" min="80" max="160" step="2" value="'+tf+'" data-tbl-font="1" aria-label="桌台卡字大小" style="flex:1;min-width:140px">'
  +'<input type="number" min="80" max="160" step="2" value="'+tf+'" data-tbl-font-num="1" aria-label="桌台卡字大小数字" style="width:80px"><span>%</span>'
  +'<button class="btn" data-act="tbl-font-reset">恢复默认</button></div></div>'
  +'<div class="tbl-size-preview grid-tables tbl-'+c.size+'" style="overflow-x:auto;'+tableGridStyle()+'">'
  +'<button type="button" class="table-card busy tbl-size-demo" style="width:'+w+'px;height:auto;min-height:'+h+'px;max-height:none;box-sizing:border-box"><div class="tbl-head">'+shapeHtml({name:"A1"})+'<b class="tbl-name">A1</b></div>'
  +'<div class="tbl-body"><div class="muted">大厅 · 营业中</div><div class="muted">6人桌</div><div class="money">128.00</div><div class="muted">已开台 32分钟</div></div></button></div></div></div>'}
function tableCardSizeApply(k,v){
 if(!S.theme.tableLayout)S.theme.tableLayout={};
 var lim=k==="cardW"?[120,360]:[80,280];
 /* 另一维没设过时按预览默认值固定，避免调宽时高度塌陷、调高时宽度塌陷 */
 if(!S.theme.tableLayout.cardW)S.theme.tableLayout.cardW=220;
 if(!S.theme.tableLayout.cardH)S.theme.tableLayout.cardH=180;
 S.theme.tableLayout[k]=Math.max(lim[0],Math.min(lim[1],parseInt(v,10)||lim[0]));
 var c=tableLayoutCfg();
 $$("[data-tbl-size],[data-tbl-size-num]").forEach(function(x){
  var kk=x.getAttribute("data-tbl-size")||x.getAttribute("data-tbl-size-num");
  if(c[kk])x.value=c[kk]});
 $$(".tbl-size-demo").forEach(function(x){
  x.style.width=c.cardW+"px";x.style.height="auto";x.style.minHeight=c.cardH+"px";x.style.maxHeight="none";
  if(x.parentElement)x.parentElement.style.cssText="overflow-x:auto;"+tableGridStyle()});
 islMeasureAll();save()}


/* 用户名字背景：预设/取色/渐变双色 + 文字颜色 */
var NAME_BG_PRESETS=[["mainbg","主界面色","#F5EFE6","#7a5a24"],["blackgold","黑金","linear-gradient(150deg,#34353f,#141519 62%,#241c10)","#f5f1e6"],
 ["darkred","深红","linear-gradient(150deg,#7a1622,#3d0a10)","#ffe9e4"],
 ["darkblue","深蓝","linear-gradient(150deg,#173a6e,#0a1c38)","#e4f0ff"],
 ["darkgreen","墨绿","linear-gradient(150deg,#14532d,#07271a)","#e2ffe9"],
 ["purple","紫","linear-gradient(150deg,#5b21b6,#2a0a52)","#f1e8ff"],
 ["gold","鎏金","linear-gradient(150deg,#f0d9a0,#b98a45)","#241a08"],
 ["white","米白","linear-gradient(150deg,#fffaf0,#e8dfc8)","#241a08"],
 ["transparent","透明","transparent","#f5f1e6"]];
function nameBgCfg(){
 if(!S.theme.nameBg||typeof S.theme.nameBg!=="object")S.theme.nameBg={};
 var c=S.theme.nameBg;
 if(!c.preset)c.preset="mainbg";
 if(c.preset==="blackgold"&&!S.theme.nameBgMain20261220){c.preset="mainbg";S.theme.nameBgMain20261220=1}
 else if(c.preset!=="blackgold")S.theme.nameBgMain20261220=1;
 if(!c.c1)c.c1="#34353f";if(!c.c2)c.c2="#241c10";
 if(!c.text)c.text="";if(c.grad===undefined)c.grad=true;
 return c}
function nameBgValue(){
 var c=nameBgCfg();
 if(c.preset==="mainbg")return /^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6";
 if(c.preset==="custom")
  return c.grad?("linear-gradient(150deg,"+c.c1+","+c.c2+")"):c.c1;
 var pr=NAME_BG_PRESETS.filter(function(x){return x[0]===c.preset})[0];
 return pr?pr[2]:NAME_BG_PRESETS[0][2]}
function applyNameBg(){
 var c=nameBgCfg(),r=document.documentElement;
 r.style.setProperty("--name-bg",nameBgValue());
 var fg=c.text;
 if(!fg){var pr=NAME_BG_PRESETS.filter(function(x){
   return x[0]===c.preset})[0];fg=pr?pr[3]:"#7a5a24"}
 r.style.setProperty("--name-fg",fg)}
function nameBgHtml(){
 var c=nameBgCfg();
 return '<div class="card" id="nameBgCard"><h3>用户名字背景</h3>'
  +'<div class="row" style="align-items:center;flex-wrap:wrap">'
  +NAME_BG_PRESETS.map(function(pr){
    return '<button class="btn'+(c.preset===pr[0]?" pri":"")
     +'" data-act="namebg-preset" data-v="'+pr[0]+'" aria-pressed="'
     +(c.preset===pr[0])+'" style="background:'+pr[2]+';color:'+pr[3]
     +'">'+pr[1]+(c.preset===pr[0]?" · 已选":"")+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;flex-wrap:wrap;margin-top:12px">'
  +'<b>自定义颜色</b><input type="color" value="'+c.c1+'" data-namebg="c1" aria-label="背景颜色一">'
  +'<input type="color" value="'+c.c2+'" data-namebg="c2" aria-label="背景颜色二">'
  +'<label class="switch"><input type="checkbox" data-namebg-grad'
  +(c.grad?" checked":"")+'> 渐变双色</label>'
  +'<b>名字文字颜色</b><input type="color" value="'+(c.text||"#f5f1e6")
  +'" data-namebg="text" aria-label="名字文字颜色">'
  +'<button class="btn" data-act="namebg-reset">恢复默认</button></div>'
  +'<div style="margin-top:14px"><span style="display:inline-flex;align-items:center;gap:10px;'
  +'padding:8px 24px 8px 10px;border-radius:999px;border:2px solid rgba(227,201,143,.9);'
  +'background:'+nameBgValue()+'"><span class="lc-avatar">罗</span>'
  +'<span style="font-size:30px;font-weight:900;letter-spacing:.1em;color:'
  +(c.text||"#f5f1e6")+'">罗夏</span></span></div></div>'}
function tableIslandHtml(info,kind){
 if(!String(info||"").trim())return "";
 /* 灵动岛没打开：桌台信息按普通文字显示在桌台卡上 */
 if(!islandKindOn(kind||"busy")){
  if(info==="空闲"||info==="已结账")return "";/* 徽章已写，不重复 */
  return '<div class="tbl-info-text">'+esc(info)+"</div>"}
 var emoH=((S.theme.tableEmoji||{}).scroll?tableScrollEmojiHtml():tableStatusEmoji(kind||"busy"));
 /* 动态效果关了也保留灵动岛胶囊，只停动画，不降成普通文字。
    短不滚/长完整滚由 islMeasureAll 按实测像素判, 不按字符数 */
 var _one='<span class="isl-copy">'+emoH+esc(info)+'</span>';
 return '<div class="tbl-scroll island-'+(kind||"busy")+islInClass(kind||"busy",info)+'" aria-label="'+esc(info)+'">'
  +'<span class="island-dot" aria-hidden="true"></span>'
  +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
  +_one+'<span class="isl-copy" aria-hidden="true">'+emoH+esc(info)+'</span>'
  +"</span></span></div>"}
/* 灵动岛恒定像素/秒: 时长=实测一份宽度/速度, 所有桌同速; 停顿1.4s后滚完整圈再循环;
   相位锚全局时钟, 整页重渲染不跳回开头 */
var _islSeen={};
function islInClass(kind,info){var k=kind+"|"+info;
 if(_islSeen[k])return "";_islSeen[k]=1;return " isl-in"}
function islSpeedPx(){var v=parseInt(S.theme&&S.theme.tableScrollSpeed,10)||12;
 return Math.max(12,Math.min(160,Math.round(540/v)))}/* 旧秒/圈->px/s, 默认12->45 */
var ISL_PAUSE_MS=1400;
function islMeasureAll(){
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 if(document.body.classList.contains("dyn-off")
   &&!document.body.classList.contains("tbl-island-on"))return;
 var speed=islSpeedPx(),jobs=[];
 $$(".tbl-scroll").forEach(function(box){
  var mask=box.querySelector(".tbl-scroll-mask"),
      inner=box.querySelector(".tbl-scroll-inner"),
      copy=box.querySelector(".isl-copy");
  if(!mask||!inner||!copy)return;
  jobs.push({box:box,inner:inner,
   copyW:copy.offsetWidth,viewW:mask.clientWidth})});/* 先批量读 */
 jobs.forEach(function(j){/* 再批量写 */
  (j.inner.getAnimations?j.inner.getAnimations():[])
   .forEach(function(a){a.cancel()});
  if(!j.copyW||!j.viewW)return;/* 隐藏中, 等下次 */
  var gap=36;
  j.box.dataset.islCopyW=j.copyW;
  j.box.dataset.islSpeed=speed;
  if(j.copyW-gap<=j.viewW+2){j.box.classList.add("island-static");
   j.box.dataset.islMode="static";j.box.dataset.islCycleMs=0;return}
  j.box.classList.remove("island-static");
  var scrollMs=j.copyW/speed*1000,cycleMs=ISL_PAUSE_MS+scrollMs;
  var anim=j.inner.animate([
   {transform:"translateX(0)",offset:0},
   {transform:"translateX(0)",offset:ISL_PAUSE_MS/cycleMs},
   {transform:"translateX("+(-j.copyW)+"px)",offset:1}],
   {duration:cycleMs,iterations:Infinity,easing:"linear"});
  anim.currentTime=performance.now()%cycleMs;/* 全局时钟相位, 重渲染不重置 */
  j.box.dataset.islMode="scroll";
  j.box.dataset.islCycleMs=Math.round(cycleMs)})}
window.addEventListener("resize",function(){
 clearTimeout(window._islRz);window._islRz=setTimeout(islMeasureAll,150)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){islMeasureAll()});
/* 桌台显示信息全可改：字段开关 / 顺序 / 名称（自定义系统里改，立即生效） */
var TABLE_FIELDS_DEF=[["name","桌台名",1],["status","状态",1],["seats","座位数",1],
 ["amount","金额",1],["member","会员",1],["phone","电话",1],["people","人数",1],
 ["opened","开台时间",1],["elapsed","已用时间",1],["reserve","预订",1],
 ["waiter","服务员",0],["type","桌台类型",0],["area","区域",0],["deposit","押金",0]];
function tableFieldsCfg(){
 var saved=Array.isArray(S.theme.tableFields)?S.theme.tableFields:[];
 var out=[],seen={};
 saved.forEach(function(f){
  var def=TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0];
  if(def&&!seen[f.k]){seen[f.k]=1;
   out.push({k:f.k,on:f.on!==false,label:f.label||def[1]})}});
 TABLE_FIELDS_DEF.forEach(function(d){
  if(!seen[d[0]])out.push({k:d[0],on:!!d[2],label:d[1]})});
 S.theme.tableFields=out;return out}
/* 桌台霓虹状态：开台 busy / 已打预结单 prebill / 预订 reserved / 结账完 paid；空闲 free 不显示霓虹特效。
   预结单绑订单签名，加菜退菜后自动变回开台色；联台成员跟随主桌 */
var TABLE_NEON_DEF={busy:"#ff5a1f",prebill:"#e0218a",reserved:"#2f7bff",paid:"#00c853",free:"#22c55e"};
/* 桌台卡背景：每种状态 彩虹/单色/无 + 单色颜色，存 S.theme.tableBg */
var TABLE_BG_DEF={free:{mode:"solid",color:"#F5EFE6"},busy:{mode:"rainbow",color:"#ffd9c2"},
 prebill:{mode:"rainbow",color:"#f9cfe6"},reserved:{mode:"rainbow",color:"#c9defc"},
 paid:{mode:"rainbow",color:"#c8eed6"}};
function tableBgCfg(){var c=(S.theme&&S.theme.tableBg)||{},out={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  var v=c[k]||{},d=TABLE_BG_DEF[k];
  out[k]={mode:["rainbow","solid","none"].indexOf(v.mode)>=0?v.mode:d.mode,
   color:/^#[0-9a-fA-F]{6}$/.test(v.color||"")?v.color:d.color}});
 return out}
function tableNeonColors(){
 var c=(S.theme&&S.theme.tableNeonColors)||{},out={};
 ["busy","prebill","reserved","paid","free"].forEach(function(k){
  out[k]=/^#[0-9a-fA-F]{6}$/.test(c[k]||"")?c[k]:TABLE_NEON_DEF[k]});
 return out}

/* 桌台边框：颜色边 / 彩虹边 / 无边，存 S.theme.tableBorder，默认状态色宽边、空闲无宽边 */
var TABLE_BORDER_DEF={free:"none",busy:"solid",prebill:"solid",reserved:"solid",paid:"solid"};
function tableBorderCfg(){var c=(S.theme&&S.theme.tableBorder)||{},out={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  out[k]=["rainbow","solid","none"].indexOf(c[k])>=0?c[k]:TABLE_BORDER_DEF[k]});
 return out}
/* 预订桌台独立设置：与营业桌台分开存 S.theme.reserveTable，
   首次按当前自定义桌台设置抄一份，之后在预订系统里改只影响预订桌台 */
var RES_TABLE_FIELDS_DEF=[["time","预订时间",1],["name","客人姓名",1],["people","人数",1],
 ["amount","金额",1],["banquet","宴会类型",1],["sales","销售",1],["deposit","押金",1],
 ["note","备注",1]];/* 桌台卡不显示预点菜内容（罗夏 2026-12-19） */
function __fsc107436(__fsL107435){
if(!S.theme)S.theme={};
if(!S.theme.reserveTable){
  __fsL107435.lay=(tableLayoutCfg());
  S.theme.reserveTable={bg:tableBgCfg(),border:tableBorderCfg(),neon:tableNeonColors(),
   neonOn:S.theme.tableNeon!==false,fontSize:17,textAuto:true,textColor:"#ffffff",
   layout:{dir:__fsL107435.lay.dir,cols:__fsL107435.lay.cols,rows:__fsL107435.lay.rows,size:__fsL107435.lay.size,cardW:__fsL107435.lay.cardW,cardH:__fsL107435.lay.cardH},
   showGraphic:true,showSeats:true,
   island:{on:false,free:false,reserved:false,busy:false,
    speed:S.theme.tableScrollSpeed||12,mode:S.theme.islandMode||"classic",
    colors:islandCustomColors()}}}
__fsL107435.c=(S.theme.reserveTable);
if(!__fsL107435.c.bg)__fsL107435.c.bg={};
if(!__fsL107435.c.border)__fsL107435.c.border={};
if(!__fsL107435.c.neon)__fsL107435.c.neon={};
["free","busy","prebill","reserved","paid"].forEach(function(k){
  var v=__fsL107435.c.bg[k]||{},d=TABLE_BG_DEF[k];
  __fsL107435.c.bg[k]={mode:["rainbow","solid","none"].indexOf(v.mode)>=0?v.mode:d.mode,
   color:/^#[0-9a-fA-F]{6}$/.test(v.color||"")?v.color:d.color};
  if(["rainbow","solid","none"].indexOf(__fsL107435.c.border[k])<0)__fsL107435.c.border[k]=TABLE_BORDER_DEF[k];
  if(!/^#[0-9a-fA-F]{6}$/.test(__fsL107435.c.neon[k]||""))__fsL107435.c.neon[k]=TABLE_NEON_DEF[k]});
}
function __fsc107437(__fsL107435){
if(__fsL107435.c.neonOn===undefined)__fsL107435.c.neonOn=true;
__fsL107435.c.fontSize=Math.max(12,Math.min(26,parseInt(__fsL107435.c.fontSize,10)||17));
if(__fsL107435.c.textAuto===undefined)__fsL107435.c.textAuto=true;
if(!/^#[0-9a-fA-F]{6}$/.test(__fsL107435.c.textColor||""))__fsL107435.c.textColor="#ffffff";
if(!__fsL107435.c.layout)__fsL107435.c.layout={};
__fsL107435.l=(__fsL107435.c.layout);
__fsL107435.l.dir=__fsL107435.l.dir==="col"?"col":"row";
__fsL107435.l.cols=Math.max(0,Math.min(20,parseInt(__fsL107435.l.cols,10)||0));
__fsL107435.l.rows=Math.max(0,Math.min(20,parseInt(__fsL107435.l.rows,10)||0));
if(["s","m","l","xl"].indexOf(__fsL107435.l.size)<0)__fsL107435.l.size="m";
__fsL107435.l.cardW=__fsL107435.l.cardW?Math.max(120,Math.min(360,parseInt(__fsL107435.l.cardW,10)||0)):0;
__fsL107435.l.cardH=__fsL107435.l.cardH?Math.max(80,Math.min(320,parseInt(__fsL107435.l.cardH,10)||0)):0;
if(__fsL107435.c.showGraphic===undefined)__fsL107435.c.showGraphic=true;
}
function __fsc107438(__fsL107435){
if(__fsL107435.c.showSeats===undefined)__fsL107435.c.showSeats=true;
if(!__fsL107435.c.island)__fsL107435.c.island={};
__fsL107435.isl=(__fsL107435.c.island);
["on","free","reserved","busy"].forEach(function(k){__fsL107435.isl[k]=__fsL107435.isl[k]===true});
__fsL107435.isl.speed=Math.max(4,Math.min(30,parseInt(__fsL107435.isl.speed,10)||12));
if(!ISLAND_MODES.some(function(m){return m[0]===__fsL107435.isl.mode}))__fsL107435.isl.mode="classic";
__fsL107435.isl.colors=Object.assign({bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",
  glow:"#c9a86a",border:"rgba(255,255,255,.18)"},__fsL107435.isl.colors||{});
return {__r:1,v:(__fsL107435.c)};
}
function reserveTableCfg(){var __fsL107435={__this:this,__args:arguments};var __hs=[__fsc107436,__fsc107437,__fsc107438];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107435);if(__o&&__o.__r)return __o.v}}
function reserveTableFieldsCfg(){
 var c=reserveTableCfg();
 var saved=Array.isArray(c.fields)?c.fields:[],out=[],seen={};
 saved.forEach(function(f){
  var def=RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0];
  if(def&&!seen[f.k]){seen[f.k]=1;
   out.push({k:f.k,on:f.on!==false,label:f.label||def[1]})}});
 RES_TABLE_FIELDS_DEF.forEach(function(d){
  if(!seen[d[0]])out.push({k:d[0],on:!!d[2],label:d[1]})});
 c.fields=out;return out}
function reserveIslandColors(){
 var isl=reserveTableCfg().island;
 if(isl.mode==="custom")return isl.colors;
 var m=ISLAND_MODES.filter(function(x){return x[0]===isl.mode})[0];
 return (m&&m[2])||ISLAND_MODES[1][2]}
