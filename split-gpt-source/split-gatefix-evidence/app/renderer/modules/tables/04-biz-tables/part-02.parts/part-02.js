function memBarInner(ctx,selId){
 var m=selId?memberById(selId):null;
 if(m){var _same=m.phone?S.members.filter(function(x){
   return x.id!==m.id&&x.phone===m.phone}):[];
  if(ctx==="table"||ctx==="co"){
   var _tb=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
   var _off=ctx==="co"?!!(typeof co!=="undefined"&&co&&co.noMemberPrice):!!(_tb&&_tb.noMemberPrice);
   var _coupons=(m.coupons||[]).filter(function(c){return !c.used&&c.status!=="已使用"&&c.status!=="已过期"});
   if(m.coupon&&!m.coupon.used&&!_coupons.some(function(c){return c.id===m.coupon.id}))_coupons=[m.coupon].concat(_coupons);
   return '<div class="mem-box"><div class="mem-box-head"><b>'+esc(m.name)+'</b>'
    +'<span>'+esc(maskPhone(m.phone))+'</span><span class="badge b-res">'+esc(m.level)+'</span>'
    +(ctx==="co"?'<span>'+(m.cardNo?"卡号 "+esc(m.cardNo)+" · ":"")+"余额 "+money(m.balance)+" · 积分 "+(m.points||0)+'</span>':"")
    +'<button class="btn mem-exit" data-act="mem-clear" data-ctx="'+ctx+'">退出登录</button></div>'
    +(ctx==="co"?"":'<div class="mem-box-info">'+(m.cardNo?"卡号 "+esc(m.cardNo)+" · ":"")
    +"余额 "+money(m.balance)+" · 积分 "+(m.points||0)+"</div>")
    +'<div class="mem-box-btns">'
    +'<button class="btn" data-act="mem-box-coupons" data-ctx="'+ctx+'" data-id="'+m.id+'">优惠券<small>'
    +(_coupons.length?"可使用 "+_coupons.length+" 张":"暂无可用券")+'</small></button>'
    +'<button class="btn" data-act="mem-box-points" data-ctx="'+ctx+'" data-id="'+m.id+'">积分<small>'
    +((m.points||0)>0?"可抵扣 · "+m.points+" 分":"0 分")+'</small></button>'
    +'<button class="btn'+(_off?" on":"")+'" data-act="mem-box-price" data-ctx="'+ctx+'" data-id="'+m.id+'">'
    +(_off?"恢复会员价":"取消会员价")+'<small>'+(_off?(ctx==="co"?"本单已取消":"本桌已取消"):(ctx==="co"?"本单按原价":"本桌按原价"))+'</small></button>'
    +'</div>'
    +(ctx==="co"?'<label class="switch" style="display:flex;margin-top:10px;white-space:nowrap;align-items:center;gap:8px"><input type="checkbox" id="co-use-balance"> 用会员余额抵扣 <small>5</small></label>':"")
    +'<div id="memBoxDetail-'+ctx+'" style="display:none;margin-top:8px"></div>'
    +(_same.length?'<div class="mem-res"><span class="muted">同手机号其他卡，点一下直接换卡：</span>'
     +_same.map(function(x){
      return '<button data-act="mem-pick" data-ctx="'+ctx+'" data-id="'+x.id+'"><b>'+esc(x.name)
       +'</b><span class="badge b-res">'+esc(x.level)+'</span><span>'+esc(maskPhone(x.phone))
       +(x.cardNo?" · 卡号 "+esc(x.cardNo):"")+"</span>"
       +'<span class="muted">余额 '+money(x.balance)+" · 积分 "+x.points+"</span></button>"}).join("")+"</div>":"")
    +'</div>'}
  return '<div class="row"><span class="mem-tag">会员</span>'
  +'<span class="mem-sel"><b>'+memInfo(m)+"</b></span>"
  +'<span class="grow"></span><button class="btn" data-act="mem-clear" data-ctx="'+ctx+'">取消选择</button></div>'
   +memberCouponsHtml(m)
  +(_same.length?'<div class="mem-res"><span class="muted">同手机号其他卡，点一下直接换卡：</span>'
   +_same.map(function(x){
    return '<button data-act="mem-pick" data-ctx="'+ctx+'" data-id="'+x.id+'"><b>'+esc(x.name)
     +'</b><span class="badge b-res">'+esc(x.level)+'</span><span>'+esc(maskPhone(x.phone))
     +(x.cardNo?" · 卡号 "+esc(x.cardNo):"")+"</span>"
     +'<span class="muted">余额 '+money(x.balance)+" · 积分 "+x.points+"</span></button>"}).join("")+"</div>":"")}
 return '<div class="row"><span class="mem-tag">选会员</span>'
  +'<input data-mem-q="'+ctx+'" inputmode="tel" autocomplete="off" placeholder="选会员手机号" aria-label="选会员手机号" value="'+esc(memQ[ctx]||"")+'">'
  +'</div><div id="memRes-'+ctx+'">'+memResultsHtml(ctx)+"</div>"}
function memBarHtml(ctx,selId){
 return '<div class="mem-bar'+(selId?" mem-selected":"")+'" id="memBar-'+ctx+'">'+memBarInner(ctx,selId)+"</div>"}
/* 并台/联台：联台成员 link 指向主桌，订单/人数/押金都在主桌 */
function linkMembers(t){if(!t||!t.id)return[];
 return S.tables.filter(function(x){return x.link===t.id})}
function fmtOpenedAt(v,date){if(!v)return"";var t=String(v);
 if(/T/.test(t)){var d=new Date(t);if(!isNaN(d.getTime()))
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"
   +String(d.getDate()).padStart(2,"0")+" "
   +String(d.getHours()).padStart(2,"0")+":"
   +String(d.getMinutes()).padStart(2,"0")}
 if(/^\d{4}-\d{2}-\d{2}/.test(t))return t.slice(0,16).replace("T"," ");
 return (date?date+" ":"")+t.slice(0,5)}
function tableLabel(t){var ms=linkMembers(t);
 return t.name+(ms.length?"+"+ms.map(function(x){return x.name}).join("+"):"")}
function tableMemberOwners(t){
 if(!t)return[];
 if(Array.isArray(t.memberOwners)&&t.memberOwners.length)
  return t.memberOwners.filter(function(o){return o&&o.memberId})
   .map(function(o){return{memberId:o.memberId,tableName:o.tableName||t.name||"",
    amt:Math.round((+o.amt||0)*100)/100}});
 return t.memberId?[{memberId:t.memberId,tableName:t.name||"",
  amt:Math.round(orderTotal(t.order||[])*100)/100}]:[]}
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
function mergeGuardReason(main,others){
 if(!main)return "主桌不存在";
 if(main.status!=="busy")return main.name+" 不在营业中，不能并台";
 if(main.link)return main.name+" 已联台，先解除联台再并台";
 if(main.locked)return main.name+" 已锁台，先解锁再并台";
 if(tableCheckoutBusy(main))return main.name+" 正在结账，先结完或关结账窗再并台";
 var seen={},bad="";
 (others||[]).forEach(function(x){
  if(bad||!x||x===main||seen[x.id])return;seen[x.id]=1;
  if(x.status==="paid")bad=x.name+" 已结账待清台，先清台再并台（防重复营业额）";
  else if(x.status==="reserved")bad=x.name+" 已预订，不能并台";
  else if(x.status!=="busy")bad=x.name+" 不在营业中，不能并台";
  else if(x.link)bad=x.name+" 已联台，先解除联台再并台";
  else if(linkMembers(x).length)bad=x.name+" 是联台主桌，先解除联台再并台";
  else if(x.locked)bad=x.name+" 已锁台，先解锁再并台";
  else if(tableCheckoutBusy(x))bad=x.name+" 正在结账，先结完再并台"});
 return bad}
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
