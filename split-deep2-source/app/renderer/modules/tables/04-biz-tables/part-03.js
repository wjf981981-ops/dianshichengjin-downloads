/* split-deep2: modules/tables/04-biz-tables.js 第1581-1759行 (part 3/3), 须按 loader 顺序加载, 函数体逐字未改 */
function reserveIslandHtml(info,st,detail){
 var c=reserveTableCfg(),isl=c.island;
 /* 预订灵动岛没打开：没被详情文字覆盖的信息按文字显示在卡上 */
 if(!isl.on||!isl[st])return detail||info==="空闲"?"":'<div class="tbl-info-text">'+esc(info)+"</div>";
 var col=reserveIslandColors();
 var bg=isl.mode==="rainbow"
  ?"background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff,#ff5a1f);background-size:220% 100%"
  :isl.mode==="aurora"
  ?"background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff,#0f3d3e);background-size:220% 100%"
  :"";
 var style="--isl-bg1:"+col.bg1+";--isl-bg2:"+col.bg2+";--isl-text:"+col.text
  +";--isl-dot:"+col.dot+";--isl-glow:"+col.glow+";--isl-border:"+col.border
  +(bg?";"+bg:"");
 var emoH=tableStatusEmoji(st==="busy"?"busy":st==="reserved"?"reserved":"free");
 var _one='<span class="isl-copy">'+emoH+esc(info)+'</span>';
 return '<div class="tbl-scroll island-'+st+islInClass("res-"+st,info)
  +'" style="'+style+'" aria-label="'+esc(info)+'">'
  +'<span class="island-dot" aria-hidden="true"></span>'
  +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
  +_one+'<span class="isl-copy" aria-hidden="true">'+emoH+esc(info)+'</span>'
  +"</span></span></div>"}
/* 菜品卡悬停细边：开关 + 颜色，自定义系统里改，存 S.theme.dishHover{on,preset,colors} */
var DISH_HOVER_DEF=["#ff3b30","#ff9500","#ffcc00","#34c759","#00c7be","#007aff","#5856d6","#af52de","#ff2d55"];
var DISH_HOVER_PRESETS=[
 ["rainbow","彩虹",DISH_HOVER_DEF],
 ["gold","鎏金",["#8a6420","#c9a86a","#ffe9b0","#b98a45","#fff6dd","#a97c3f"]],
 ["neon","霓虹粉青",["#ff2d95","#ff6ec7","#00e5ff","#2979ff","#b45cff","#ff2d95"]],
 ["aurora","极光",["#00c2a8","#34e07a","#4da3ff","#b45cff","#00e5ff","#0f8a70"]],
 ["flame","火焰",["#ff3b30","#ff6a00","#ffb300","#ff2d55","#ff9500","#c81e1e"]],
 ["ice","冰蓝",["#7dd3fc","#38bdf8","#2563eb","#a5f3fc","#818cf8","#e0f2fe"]],
 ["candy","糖果粉紫",["#ff8fab","#ffc2d1","#c77dff","#ff5d8f","#f9c5d5","#9d4edd"]]];
function dishHoverCfg(){
 var c=(S.theme&&S.theme.dishHover)||{};
 var cols=Array.isArray(c.colors)?c.colors.filter(function(x){
  return /^#[0-9a-fA-F]{6}$/.test(x||"")}):[];
 if(cols.length<2)cols=DISH_HOVER_DEF.slice();
 return{on:c.on!==false,preset:c.preset||"rainbow",colors:cols}}
function dishHoverGradient(cfg){
 var cols=(cfg||dishHoverCfg()).colors;
 return cols.concat([cols[0]]).join(",")}
function orderSig(order){return (order||[]).map(function(i){
 return i.key+":"+i.qty+":"+i.status+":"+i.price}).join("|")}
/* 预订提醒时段：预订时间前 2 小时才显示（如 19:00 预订，17:00 起提醒）；
   来人开台了预订灵动岛就取消，营业中灵动岛只滚开台信息，不再带「已预订」 */
function bizSettings(){
 if(!S.settings.biz)S.settings.biz={};
 var b=S.settings.biz;
 var def={openTime:"09:00",closeTime:"22:00",serviceFeePct:0,
  roundMode:"none",autoClearTable:true,autoClearDelayMin:0,autoPrintBill:true,showWaitTopBtn:false,
  defaultPeople:2,defaultDeposit:0,stockWarn:true,reserveRemindMin:120};
 Object.keys(def).forEach(function(k){if(b[k]===undefined)b[k]=def[k]});
 return b}
/* 自动清台延迟：到点且仍是已结账待清状态才清，期间重开台/手动清台不误清 */
setInterval(function(){try{
 if(!S||!S.tables||!bizSettings().autoClearTable)return;
 var changed=false;
 S.tables.forEach(function(t){
  if(t.autoClearAt&&Date.now()>=t.autoClearAt){
   if(t.status==="paid"){resCompleteForTable(t,null);t.status="free";t.order=[];t.people=0;t.deposit=0;t.openedAt="";t.openedAtISO="";t.memberId="";t.memberOwners=[];t.paidAt="";changed=true;log("自动清台",t.name)}
   t.autoClearAt=0;changed=true}});
 if(changed){save();if(view==="biz")render()}
}catch(e){}},5000);
function reserveDue(r){
 if(!r)return false;
 var p=String(r.time||"").split(":");
 var mins=parseInt(p[0],10)*60+parseInt(p[1],10);
 if(isNaN(mins))return true;
 var now=new Date();
 return mins-(now.getHours()*60+now.getMinutes())<=(bizSettings().reserveRemindMin||120)}
function tableNeonState(t,r){
 if(!t)return "free";
 if(t.link){var main=tableById(t.link);if(main&&main!==t)return tableNeonState(main)}
 if(t.status==="busy")
  return (t.prebillAt&&t.prebillSig===orderSig(t.order))?"prebill":"busy";
 if(t.status==="reserved")return "reserved";
 if(t.paidAt)return "paid";
 return reserveDue(r)?"reserved":"free"}
function tableFieldValue(f,t,r,ctx){
 ctx=ctx||{};
 var mm=t.memberId?memberById(t.memberId):null,busy=t.status==="busy"&&!ctx.main;
 var defLb=(TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0]||[])[1];
 var pre=f.label!==defLb?esc(f.label)+" ":"";
 switch(f.k){
  case "name":if(ctx.headName)return null;
   return{html:(pre?'<span class="muted">'+pre+'</span>':"")
   +'<b class="tbl-name">'+esc(t.name)+'</b> '};
  case "status":var ns=tableNeonState(t,r);
   var idleRes=t.status!=="busy"&&!t.paidAt&&(t.status==="reserved"||!!r);
   return{html:(pre?'<span class="muted">'+pre+'</span>':"")
   +tableStatusEmoji(ns)
   +(ns==="prebill"?'<span class="badge b-prebill">已打预结单</span>'
    :ns==="busy"?'<span class="badge b-busy">营业中</span>'
    :idleRes?'<span class="badge b-free">空闲</span> '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>'
    :ns==="paid"?'<span class="badge b-paid">已结账</span>'
     +((t.status==="reserved"||r)?' '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>':"")
    :'<span class="badge b-free">空闲</span>')
   +(ns==="prebill"&&t.prebillAt?'<div class="muted" style="margin-top:6px">预结单 '+esc(t.prebillAt)+' 打</div>'
    :ns==="paid"&&t.paidAt?'<div class="muted" style="margin-top:6px">结账完 '+esc(t.paidAt)+' · 待清台</div>':"")
   +(busy&&mm?' <span class="badge b-member">会员 '+esc(mm.name)+'</span>':"")
   +((ctx.ms&&ctx.ms.length)||ctx.main?' <span class="badge b-res">联台</span>':"")
   +(ctx.main?'<div style="margin-top:6px">主桌 '+esc(ctx.main.name)+'</div>'
    :ctx.ms&&ctx.ms.length?'<div style="margin-top:6px">联 '
     +ctx.ms.map(function(x){return esc(x.name)}).join("、")+'</div>':"")};
  case "seats":return t.seats?{html:'<div class="muted">'+pre+t.seats+'人桌</div>'}:null;
  case "type":return t.type?{html:'<div class="muted">'+pre+esc(t.type)+'</div>'}:null;
  case "area":return t.area?{html:'<div class="muted">'+pre+esc(t.area)+'</div>'}:null;
  case "amount":return busy?{html:'<div class="money tbl-amt" style="margin-top:6px">'
   +(pre?'<span class="muted">'+pre+'</span>':"")
   +(ctx.amountText||money(orderTotal(t.order||[])))+'</div>'}:null;
  case "member":return busy&&mm?{island:1,text:f.label+" "+mm.name}:null;
  case "phone":return busy&&mm&&mm.phone?{island:1,text:f.label+" "+mm.phone}:null;
  case "people":return busy&&t.people?{island:1,text:(pre?f.label+" ":"")+t.people+"人"}:null;
  case "opened":return busy&&t.openedAt?{island:1,text:f.label+" "+t.openedAt}:null;
  case "elapsed":return busy&&t.openedAt?{island:1,text:(pre?f.label+" ":"已用")+elapsedText(t.openedAtISO||t.openedAt)}:null;
  case "waiter":return busy&&t.waiter?{island:1,text:f.label+" "+t.waiter}:null;
  case "deposit":return busy&&t.deposit?{island:1,text:f.label+" "+money(t.deposit)}:null;
  case "reserve":
   /* 来人开台了：预订灵动岛取消，营业中只显示开台信息；
      预订单本身不取消，结账/清台后下一单预订照常显示。
      预订信息必须真显示在桌卡上：时间/客人/人数/电话/类型/销售/备注，
      灵动岛开着滚动显示，关着按普通文字显示（罗夏 2026-12-19） */
   if(t.status==="busy")return null;
   var _ri=r?["预订 "+(r.time||""),r.name||"",r.people?r.people+"人":"",
     r.phone||"",r.banquet||"",r.sales?"销售 "+r.sales:"",
     r.deposit?"押金 "+money(r.deposit):"",
     r.note||""].filter(Boolean).join(" · "):"";/* 桌台卡灵动岛/文字不显示预点菜内容（罗夏 2026-12-19），其余预订信息保留 */
   if(t.paidAt)return{island:1,reserve:!!(t.status==="reserved"||r),
    text:_ri?"已结账 · "+_ri:(t.status==="reserved"?"已结账 · 已预订 · 未登记客人信息":"已结账")};
   if(r)return{island:1,reserve:1,text:_ri};
   if(t.status==="reserved")
    return{island:1,reserve:1,text:"已预订 · 未登记客人信息"};
   return{island:1,text:"空闲"};
  default:return null}}
function tableFieldsHtml(t,r,ctx){
 var html="",parts=[];
 function flush(){
  if(parts.length){var ns2=tableNeonState(t,r);
   /* 预订提醒排在灵动岛最后（营业中已不带预订，见上） */
   var ordered=parts.filter(function(p){return !p.reserve})
    .concat(parts.filter(function(p){return p.reserve}));
   var hasRes=ordered.some(function(p){return p.reserve});
   var kind2=ns2==="paid"||ns2==="free"?(hasRes?"reserved":"free"):ns2;
   html+=tableIslandHtml(ordered.map(function(p){return p.text}).join(" · "),kind2);parts=[]}}
 tableFieldsCfg().forEach(function(f){
  if(!f.on)return;
  var v=tableFieldValue(f,t,r,ctx);
  if(!v)return;
  if(v.island)parts.push(v);
  else{flush();html+=v.html}});
 flush();return html}

/* ---------- 烘焙中心：蛋糕预订 / 现烤出炉 / 保质期 / 切片称重 / 牌子蜡烛糖冰 ---------- */
function ensureBakery(){
 if(!S.bakery)S.bakery={};
 var b=S.bakery;
 if(!Array.isArray(b.cakes)||!b.cakes.length)b.cakes=[
  {id:uid("ck"),name:"鲜奶油蛋糕",sizes:"6寸 128 / 8寸 168 / 10寸 218",price:128,shelfDays:2},
  {id:uid("ck"),name:"芒果慕斯蛋糕",sizes:"6寸 148 / 8寸 188",price:148,shelfDays:2},
  {id:uid("ck"),name:"提拉米苏",sizes:"6寸 158 / 8寸 198",price:158,shelfDays:3},
  {id:uid("ck"),name:"草莓奶油蛋糕",sizes:"6寸 138 / 8寸 178",price:138,shelfDays:2},
  {id:uid("ck"),name:"现烤吐司",sizes:"整条 28 / 切片称重",price:28,shelfDays:3},
  {id:uid("ck"),name:"牛角包",sizes:"单个 12 / 称重",price:12,shelfDays:2}];
 if(!Array.isArray(b.reservations))b.reservations=[];
 if(!Array.isArray(b.batches))b.batches=[];
 if(!b.accessories)b.accessories={plaque:0,candle:3,sugar:1,ice:2};
 return b}
function bakeryExpireState(batch){
 var exp=new Date(String(batch.expireAt).replace(/-/g,"/")).getTime();
 var left=exp-Date.now();
 if(batch.status==="已售完")return["已售完","b-free"];
 if(left<0)return["已过期","b-off"];
 if(left<6*3600000)return["临期 "+Math.max(1,Math.round(left/3600000))+" 小时","b-busy"];
 return["在售 · 剩 "+Math.ceil(left/86400000)+" 天","b-free"]}
function bakerySliceTotal(){
 var p=document.getElementById("bk-slice-price"),
  w=document.getElementById("bk-slice-weight"),
  t=document.getElementById("bk-slice-total");
 if(p&&w&&t)t.textContent=money(
  Math.round((parseFloat(p.value)||0)*(parseFloat(w.value)||0)*100)/100)}

