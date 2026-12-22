function __fsc104096(__fsL104082){
try{if(S.mktExtra&&S.mktExtra.accTh>0&&S.mktExtra.accCoupon&&__fsL104082.bill.memberPhone){
  __fsL104082._am=(S.members.filter(function(x){return x.phone===__fsL104082.bill.memberPhone})[0]);
  __fsL104082._at=(S.coupons.filter(function(x){return x.id===S.mktExtra.accCoupon})[0]);
  if(__fsL104082._am&&__fsL104082._at){__fsL104082._tier=(Math.floor((__fsL104082._am.totalSpent||0)/S.mktExtra.accTh));
   __fsL104082._am.accGiftTier=__fsL104082._am.accGiftTier||0;
   if(__fsL104082._tier>__fsL104082._am.accGiftTier){__fsL104082._am.accGiftTier=__fsL104082._tier;
    couponIssueLimited(__fsL104082._at,[__fsL104082._am],"累计赠券")}}}}catch(e){}
ensureMarketingCfg();
__fsL104082.m=((typeof co!=="undefined"&&co&&co.memberId)?memberById(co.memberId):null);
}
function __fsc104097(__fsL104082){
if(!__fsL104082.m)__fsL104082.m=billMemberOf(__fsL104082.bill);
(__fsL104082.c.promoList||[]).forEach(function(x){
  var p=S.promos.filter(function(q){return q.id===x.id})[0];if(!p)return;
  p.used=(p.used||0)+1;p.revenue=(p.revenue||0)+__fsL104082.c.payable;
  p.discountTotal=Math.round(((p.discountTotal||0)+x.off)*100)/100;
  if(__fsL104082.m){if(!__fsL104082.m.promoCounts)__fsL104082.m.promoCounts={};
   __fsL104082.m.promoCounts[p.id]=(__fsL104082.m.promoCounts[p.id]||0)+1}
  if(p.todayDate!==localToday()){p.todayDate=localToday();p.todayUsed=0}
  p.todayUsed=(p.todayUsed||0)+1;
  promoStatRecord("promo",p,x.off,__fsL104082.c.payable,1);
  log("活动参与",p.name+" 抵扣 "+money(x.off)+" · "+__fsL104082.bill.id)});
if(!__fsL104082.m)return {__r:1,v:undefined};
void((S.promos).forEach(__fsp104083(__fsL104082)));
}
function mktAfterCheckout(bill,c){var __fsL104082={__this:this,__args:arguments};__fsL104082.bill=bill;__fsL104082.c=c;var __hs=[__fsc104096,__fsc104097];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104082);if(__o&&__o.__r)return __o.v}}
function __fsc104099(__fsL104098){
__fsL104098.a=([]);
__fsL104098.a.push(promoCat(__fsL104098.p)+" · "+({off:"结账抵扣",dish:"按菜抵扣",coupon:"送券到账",
  points:"积分/集点",claim:"领券发放",game:"互动领奖",card:"售卖卡",
  sell:"售卖核销",recharge:"储值办理"}[promoMode(__fsL104098.p)]||""));
if(__fsL104098.p.threshold)__fsL104098.a.push("满"+__fsL104098.p.threshold+"元");
if(__fsL104098.p.discount>0&&__fsL104098.p.discount<10)__fsL104098.a.push(__fsL104098.p.discount+"折");
 else if(__fsL104098.p.amount)__fsL104098.a.push((promoMode(__fsL104098.p)==="coupon"||promoMode(__fsL104098.p)==="claim"
  ||promoMode(__fsL104098.p)==="game"?"券面/赠":"减/赠")+money(__fsL104098.p.amount));
if(__fsL104098.p.couponThreshold)__fsL104098.a.push("券满"+__fsL104098.p.couponThreshold+"可用");
if(__fsL104098.p.salePrice)__fsL104098.a.push("售价"+money(__fsL104098.p.salePrice));
if(__fsL104098.p.needQty)__fsL104098.a.push("达成"+__fsL104098.p.needQty+({集点:"点",签到有礼:"天",助力领券:"人助力",
  邀请裂变:"人邀请",老带新:"人",拼团:"人成团",砍价:"人帮砍",
  累计次数赠券:"次消费","N件X元":"件",买赠自己:"份",积分商城:"积分",
  储值助力返现:"人助力",储值免单:"元储值"}[__fsL104098.p.type]||""));
if(__fsL104098.p.giftName)__fsL104098.a.push("赠品/奖品："+__fsL104098.p.giftName);
}
function __fsc104100(__fsL104098){
if(__fsL104098.p.giftQty>1)__fsL104098.a.push("发"+__fsL104098.p.giftQty+"张");
if(__fsL104098.p.points)__fsL104098.a.push("赠"+__fsL104098.p.points+"积分");
if(__fsL104098.p.cardUses)__fsL104098.a.push("可用"+__fsL104098.p.cardUses+"次");
if(__fsL104098.p.validDays&&(promoMode(__fsL104098.p)==="card"||promoMode(__fsL104098.p)==="sell"
  ||promoMode(__fsL104098.p)==="coupon"))__fsL104098.a.push("有效期"+__fsL104098.p.validDays+"天");
if(__fsL104098.p.code)__fsL104098.a.push("口令："+__fsL104098.p.code);
if(__fsL104098.p.cap)__fsL104098.a.push("最高减"+money(__fsL104098.p.cap));
if(__fsL104098.p.perLimit)__fsL104098.a.push("每人限"+__fsL104098.p.perLimit+"次");
if(__fsL104098.p.stockLimit)__fsL104098.a.push("总限量"+__fsL104098.p.stockLimit+"（剩"+promoStockLeft(__fsL104098.p)+"）");
if(__fsL104098.p.dailyLimit)__fsL104098.a.push("每日限量"+__fsL104098.p.dailyLimit+"（今日剩"+promoDailyLeft(__fsL104098.p)+"）");
}
function __fsc104101(__fsL104098){
__fsL104098.a.push("人群："+(__fsL104098.p.audience||"全部顾客")
  +(__fsL104098.p.audience==="指定等级"&&__fsL104098.p.level?"·"+__fsL104098.p.level:"")
  +(__fsL104098.p.audience==="指定标签"&&__fsL104098.p.tag?"·"+__fsL104098.p.tag:"")
  +(__fsL104098.p.audience==="RFM人群"&&__fsL104098.p.rfm?"·"+__fsL104098.p.rfm:""));
__fsL104098.a.push("菜品："+(__fsL104098.p.dishNames||__fsL104098.p.scope||"全场"));
__fsL104098.a.push("门店："+(__fsL104098.p.storeScope||"全部门店"));
if(__fsL104098.p.start||__fsL104098.p.end)__fsL104098.a.push((__fsL104098.p.start||"即日")+" 至 "+(__fsL104098.p.end||"长期"));
}
function __fsc104102(__fsL104098){
if(__fsL104098.p.timeFrom&&__fsL104098.p.timeTo)__fsL104098.a.push(__fsL104098.p.timeFrom+"-"+__fsL104098.p.timeTo);
if(__fsL104098.p.weekdays)__fsL104098.a.push("周"+__fsL104098.p.weekdays.split(",").map(function(d){return "日一二三四五六"[+d]}).join("、"));
__fsL104098.a.push("渠道："+(__fsL104098.p.channel||"堂食")+(__fsL104098.p.channelStrict?"（仅限）":""));
__fsL104098.a.push("叠加："+([__fsL104098.p.stackPromo?"可叠活动":null,__fsL104098.p.stackCoupon?"可叠券":null,
  __fsL104098.p.stackMember?"可叠会员价":null,__fsL104098.p.stackAsset?"资产同享":"资产互斥",
  __fsL104098.p.stackDish?"菜品同享":"菜品互斥",__fsL104098.p.autoApply?"自动生效":null]
  .filter(Boolean).join("/")||"不可叠加"));
if(__fsL104098.p.desc)__fsL104098.a.push(__fsL104098.p.desc);
return {__r:1,v:(__fsL104098.a.join(" · "))};
}
function promoRuleText(p){var __fsL104098={__this:this,__args:arguments};__fsL104098.p=p;var __hs=[__fsc104099,__fsc104100,__fsc104101,__fsc104102];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104098);if(__o&&__o.__r)return __o.v}}
function promoRuleShort(p){var a=[promoCat(p)];if(p.threshold)a.push("满"+p.threshold+"元");if(p.discount>0&&p.discount<10)a.push(p.discount+"折");else if(p.amount)a.push("减/赠"+money(p.amount));if(p.timeFrom&&p.timeTo)a.push(p.timeFrom+"-"+p.timeTo);if(p.weekdays)a.push("周"+p.weekdays.split(",").map(function(d){return "日一二三四五六"[+d]}).join("、"));a.push(p.channel||"堂食");return a.join(" · ")}

var PROMO_TEMPLATES=PROMO_DEFS.map(function(d){
 return[d[0],d[3],d[0],d[4],d[5],d[6],d[7]]});
var PLAN_TEMPLATES=[
 ["开业引流方案","开业7天：新客立减+团购套餐+评价有礼，快速拉满人气",
  [["开业新客立减15","新客立减",50,15,0],["开业团购双人餐","团购",0,29,0],["开业评价赠冰粉","评价有礼",0,10,0]]],
 ["节日大促方案","节假日：满减+包间套餐+老带新，宴请订单拉满",
  [["节日满300减50","节日活动",300,50,0],["节日包间套餐立减60","套餐优惠",500,60,0],["节日老带新得券","老带新",100,15,0]]],
 ["淡季填座方案","工作日午市折扣+时段特惠+签到，填平空档时段",
  [["工作日午市8折","时段特惠",0,0,8],["下午茶第二杯半价","第二件半价",0,0,0],["签到7天送凉菜","签到有礼",0,14,0]]],
 ["新客拉新方案","新客券+秒杀+拼团，多渠道拉新进店",
  [["新客立减10","新客立减",50,10,0],["1元秒杀冰粉","秒杀",0,9,0],["3人拼团8折","拼团",0,0,8]]],
 ["老客召回方案","回头券+生日礼+满减，唤醒沉睡会员",
  [["老客回头满100减15","满减",100,15,0],["生日赠冰粉","赠品活动",0,10,0],["会员专享满200减30","满减",200,30,0]]],
 ["外卖冲量方案","外卖满减+套餐优惠+新客立减，冲外卖单量排名",
  [["外卖满35减8","外卖满减",35,8,0],["外卖双人套餐立减20","套餐优惠",88,20,0],["外卖新客立减12","新客立减",30,12,0]]],
 ["直播团购方案","直播专享+团购套餐+秒杀，直播间集中转化",
  [["直播间满150减25","直播专享",150,25,0],["直播团购四人餐","团购",0,60,0],["直播秒杀招牌菜","秒杀",0,30,0]]],
 ["周末爆单方案","周末满减+套餐+抽奖，周末翻台拉满",
  [["周末满200减40","满减",200,40,0],["周末家庭套餐立减40","套餐优惠",238,40,0],["周末满200抽奖","抽奖",200,0,0]]]];
function mktJump(){return '<div class="mem-jump">'
 +[["mktList","活动列表","全部活动启停编辑"],["mktNew","新建活动","类型时间渠道预算"],
    ["mktTpl","活动模板",PROMO_DEFS.length+"种一键创建"],["mktCoupon","优惠券","发券核销库存"],
    ["mktGroup","团购验券","美团抖音核销"],["mktPlan","营销方案","整套方案一键上"],
    ["mktReport","效果复盘","参与核销营收"],["mktRules","活动规则","叠加预算渠道"]]
   .map(function(a){return '<button data-act="mem-scroll" data-t="'+a[0]+'">'+a[1]+"</button>"}).join("")+"</div>"}

/* ---------- 营销启停开关：方案/活动/优惠券统一 已启用绿 / 已关闭灰 ---------- */
function mktSwitchHtml(on,act,id){
 return '<button type="button" class="mkt-sw'+(on?" on":"")+'" data-act="'+act
  +'" data-id="'+esc(id)+'" role="switch" aria-checked="'+(!!on)
  +'" aria-label="'+(on?"已启用，点击关闭":"已关闭，点击启用")+'">'
  +'<span class="mkt-sw-track"><span class="mkt-sw-knob"></span></span>'
  +'<span class="mkt-sw-txt">'+(on?"已启用":"已关闭")+"</span></button>"}
function promoState(p){
 if(!p.on)return{on:false,active:false,label:"已关闭",cls:"b-gray",
  reason:"已关闭，结账不算这个活动"};
 var t=localToday(),n=nowT();
 if(p.start&&t<p.start)return{on:true,active:false,label:"已启用 · 未到开始日期",
  cls:"b-free",reason:p.start+" 开始，到了自动生效"};
 if(p.end&&t>p.end)return{on:true,active:false,label:"已启用 · 已过结束日期",
  cls:"b-free",reason:p.end+" 已结束，改结束日期后自动生效"};
 if(p.weekdays&&p.weekdays.split(",").indexOf(String(new Date().getDay()))<0)
  return{on:true,active:false,label:"已启用 · 今天不适用",cls:"b-free",
   reason:"适用星期：周"+p.weekdays.split(",").map(function(d){
    return "日一二三四五六"[+d]}).join("、")+"，到日子自动生效"};
 if(p.timeFrom&&p.timeTo&&(n<p.timeFrom||n>p.timeTo))
  return{on:true,active:false,label:"已启用 · 不在时段内",cls:"b-free",
   reason:"每天 "+p.timeFrom+"-"+p.timeTo+" 生效，到点自动生效"};
 if(promoStockLeft(p)===0)
  return{on:true,active:false,label:"已启用 · 已领完/售完",cls:"b-free",
   reason:"总限量已用完，加限量后自动生效"};
 if(promoDailyLeft(p)===0)
  return{on:true,active:false,label:"已启用 · 今日已满",cls:"b-free",
   reason:"每日限量已用完，明天自动生效"};
 return{on:true,active:true,label:"已启用 · 进行中",cls:"b-free",
  reason:{off:"正在生效，结账可选抵扣",dish:"正在生效，结账按菜抵扣",
   coupon:"正在生效，结账后自动送券",points:"正在生效，消费集点/积分兑换",
   claim:"正在生效，可发放/领取",game:"正在生效，可登记参与",
   card:"正在生效，可售卖发卡",sell:"正在生效，可售卖核销",
   recharge:"正在生效，办理储值自动赠送"}[promoMode(p)]||"正在生效"}}
function couponTplOn(c){
 ensureMarketingCfg();
 if(c.startAt&&localToday()<c.startAt)return false;
 if(c.expireAt&&localToday()>c.expireAt)return false;
 var tpl=S.coupons.filter(function(x){
  return (c.tplId&&x.id===c.tplId)||x.name===c.name})[0];
 return !tpl||tpl.on!==false}
function planPromos(plan){
 ensureMarketingCfg();
 return S.promos.filter(function(p){
  return p.plan===plan[0]||(p.desc&&p.desc.indexOf(plan[0]+" ·")===0)})}
function planState(plan){
 var list=planPromos(plan);
 var onCount=list.filter(function(p){return p.on}).length;
 var rec=(S.mktPlans||{})[plan[0]];
 var on=list.length?((rec?!rec.on===false:true)&&onCount>0):false;
 if(rec&&rec.on===false)on=false;
 return{list:list,on:on,onCount:onCount,
  activeCount:list.filter(promoActiveNow).length,started:list.length>0}}
function promoActionBtn(p){
 var mode=promoMode(p),label={claim:"发放/领券",game:"登记参与",card:"售卖发卡",
  sell:"售卖",recharge:"办理储值",points:p.type==="积分商城"?"积分兑换":"查看集点",
  coupon:"立即发券"}[mode];
 if(!label)return "";
 return '<button class="btn pri" data-act="promo-action" data-id="'+p.id+'"'
  +(p.on?"":" disabled")+">"+label+"</button>"}

/* 能选不打字：勾选组/下拉，隐藏域存逗号值，原保存代码不用改 */
var _multiSeq=0;
function multiNormItems(opts){return (opts||[]).map(function(o){
 if(Array.isArray(o))return {v:String(o[0]),t:String(o[1]==null?o[0]:o[1]),g:o[2]||""};
 if(o&&typeof o==="object"&&"v" in o)return {v:String(o.v),
  t:String(o.t==null?o.v:o.t),g:o.g||""};
 return {v:String(o),t:String(o),g:""}})}
function multiInferGroups(id,items){
 if(id==="pm-dishes"||id==="pm-gift"||id==="gap-a-dishes"){
  items.forEach(function(it){var d=(S.dishes||[]).filter(function(x){
    return x.name===it.v})[0];
   it.g=d?(d.cat||"其他"):"其他奖品";
   if(d)it.t=d.name+" · "+money(d.price)})}
 else if(id==="g2-my"){items.forEach(function(it){
  var t=(S.tables||[]).filter(function(x){return x.name===it.v})[0];
  it.g=t?(t.area||"未分区域"):""})}
 else if(/family|cit-who/.test(id)){items.forEach(function(it){
  var m=(S.members||[]).filter(function(x){return x.phone===it.v})[0];
  it.g=m?(m.level||"会员"):""})}
 return items}
function multiSummaryHtml(items,sel){
 if(!sel.length)return '<span class="multi-none">未选</span>';
 var labelOf=function(v){var it=items.filter(function(x){return x.v===v})[0];
  return it?it.t.split(" · ")[0]:v};
 var shown=sel.slice(0,8);
 return shown.map(function(v){return '<span class="multi-chip">'+esc(labelOf(v))
   +'<button type="button" data-v="'+esc(v)+'" title="去掉" '
   +'onclick="multiPickRemove(this)">×</button></span>'}).join("")
  +(sel.length>shown.length?'<span class="multi-none">等 '+sel.length+' 项</span>':"")}
function multiPickHtml(id,label,items,sel,hiddenHtml,wide,disabled,extraHtml){
 items=multiNormItems(items);sel=(sel||[]).map(String);
 sel.forEach(function(v){if(!items.some(function(x){return x.v===v}))
  items.push({v:v,t:v,g:"其他"})});
 if(!window._multiPick)window._multiPick={};
 window._multiPick[id]={label:label||"选择",items:items};
 return '<div class="f'+(wide?" wide":"")+' multi-field" data-multi-wrap="'+id+'">'
  +(label?'<span>'+esc(label)+'</span>':"")+(hiddenHtml||"")
  +'<div class="multi-row"><button type="button" class="btn multi-open" '
  +'onclick="openMultiPick(\''+escJs(id)+'\')"'+(disabled?" disabled":"")
  +'>选择（已选 <b data-multi-count>'+sel.length+'</b>）</button>'
  +'<div class="multi-summary" data-multi-summary>'
  +multiSummaryHtml(items,sel)+"</div></div>"+(extraHtml||"")+"</div>"}
function pickChecks(id,label,opts,cur,wide){
 var curList=String(cur==null?"":cur).split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
 var items=multiInferGroups(id,multiNormItems(opts));
 return multiPickHtml(id,label,items,curList,
  '<input type="hidden" id="'+id+'" value="'+esc(curList.join(","))+'">',wide)}
function multiWrapSel(wrap,id){
 var hid=document.getElementById(id);
 if(hid&&hid.type==="hidden")return String(hid.value||"")
  .split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
 if(!wrap)return [];
 return [].slice.call(wrap.querySelectorAll('input[type="checkbox"]:checked'))
  .map(function(c){return c.value})}
function multiSyncWrap(wrap,id,sel){
 var cfg=(window._multiPick||{})[id]||{items:[]};
 var hid=document.getElementById(id);
 if(hid&&hid.type==="hidden")hid.value=sel.join(",");
 if(wrap){wrap.querySelectorAll('input[type="checkbox"]').forEach(function(c){
   c.checked=sel.indexOf(c.value)>=0;
   c.dispatchEvent(new Event("change",{bubbles:true}))});
  var sum=wrap.querySelector("[data-multi-summary]");
  if(sum)sum.innerHTML=multiSummaryHtml(cfg.items,sel);
  var cnt=wrap.querySelector("[data-multi-count]");
  if(cnt)cnt.textContent=sel.length;
  wrap.querySelectorAll(".mk-dish-item").forEach(function(row){
   var c=row.querySelector(".mk-b-dish");
   row.style.display=c&&c.checked?"":"none"})}
 if(id==="tb-skip-custom"&&typeof tbPreviewRefresh==="function")tbPreviewRefresh()}
function multiPickRemove(btn){
 var wrap=btn.closest("[data-multi-wrap]");if(!wrap)return;
 var id=wrap.getAttribute("data-multi-wrap");
 var sel=multiWrapSel(wrap,id).filter(function(v){return v!==btn.getAttribute("data-v")});
 multiSyncWrap(wrap,id,sel)}
function multiPickGroups(cfg){var out=[];
 cfg.items.forEach(function(it){var g=it.g||"";
  if(g&&out.indexOf(g)<0)out.push(g)});return out}
function multiPickVisible(){
 var st=window._multiPickState,cfg=window._multiPick[st.id],q=st.q.trim().toLowerCase();
 return cfg.items.filter(function(it){
  if(q)return (it.t+" "+it.v+" "+(it.g||"")).toLowerCase().indexOf(q)>=0;
  if(st.group==="全部")return true;
  return (it.g||"")===st.group})}
function openMultiPick(id){
 var cfg=(window._multiPick||{})[id];if(!cfg)return;
 var wrap=document.querySelector('[data-multi-wrap="'+id+'"]');
 var groups=multiPickGroups(cfg);
 var sel={};multiWrapSel(wrap,id).forEach(function(v){sel[v]=1});
 window._multiPickState={id:id,q:"",sel:sel,
  group:groups.length?"":"全部"};
 var mask=document.createElement("div");mask.className="multi-mask";
 mask.id="multiPickMask";
 mask.innerHTML='<div class="multi-box" role="dialog" aria-label="'+esc(cfg.label)+'">'
  +"<h2>"+esc(cfg.label)+"</h2>"
  +'<div class="multi-tools"><input type="search" id="multiPickQ" '
  +'placeholder="搜名字" aria-label="搜名字" oninput="multiPickSearch(this.value)">'
  +'<button type="button" class="btn" onclick="multiPickAll(true)">整组全选</button>'
  +'<button type="button" class="btn" onclick="multiPickAll(false)">取消整组</button></div>'
  +'<div class="multi-cats" id="multiPickCats"></div>'
  +'<div class="multi-list" id="multiPickList"></div>'
  +'<div class="multi-foot"><span class="grow" id="multiPickCount"></span>'
  +'<button type="button" class="btn" onclick="multiPickClear()">清空</button>'
  +'<button type="button" class="btn" onclick="multiPickClose()">取消</button>'
  +'<button type="button" class="btn pri big" onclick="multiPickConfirm()">确定</button>'
  +"</div></div>";
 mask.addEventListener("click",function(e){if(e.target===mask)multiPickClose()});
 document.body.appendChild(mask);
 multiPickRender();
 var q=document.getElementById("multiPickQ");if(q)q.focus()}
function multiPickRender(){
 var st=window._multiPickState;if(!st)return;
 var cfg=window._multiPick[st.id],groups=multiPickGroups(cfg);
 var cats=document.getElementById("multiPickCats");
 if(cats){cats.innerHTML=groups.length
  ?groups.map(function(g){
    var n=cfg.items.filter(function(x){return (x.g||"")===g}).length;
    return '<button type="button" class="multi-cat'
     +(!st.q&&st.group===g?" on":"")+'" data-g="'+esc(g)
     +'" onclick="multiPickGroup(this.dataset.g)">'+esc(g)
     +"（"+n+"）"+(!st.q&&st.group===g?" ▾":" ▸")+"</button>"}).join(""):"";
  cats.style.display=groups.length?"":"none"}
 var rows=multiPickVisible(),list=document.getElementById("multiPickList");
 if(list)list.innerHTML=rows.length?rows.map(function(it){
   return '<label class="multi-item"><input type="checkbox" value="'
    +esc(it.v)+'"'+(st.sel[it.v]?" checked":"")
    +' onchange="multiPickToggle(this)"><span class="grow">'+esc(it.t)
    +"</span>"+(it.g&&st.q?'<span class="muted">'+esc(it.g)+"</span>":"")
    +"</label>"}).join("")
  :'<p class="muted" style="padding:14px">'+(st.q?"没有符合的":"点分类展开选")+'</p>';
 var cnt=document.getElementById("multiPickCount");
 if(cnt)cnt.textContent="已选 "+Object.keys(st.sel).length+" 项"}
function multiPickSearch(v){window._multiPickState.q=v;multiPickRender()}
function multiPickGroup(g){var st=window._multiPickState;
 st.group=(st.group===g?"":g);st.q="";var q=document.getElementById("multiPickQ");
 if(q)q.value="";multiPickRender()}
function multiPickMax(){var st=window._multiPickState;
 var m=/最多选(\d+)个/.exec(window._multiPick[st.id].label||"");
 return m?parseInt(m[1],10):0}
function multiPickToggle(el){var st=window._multiPickState;
 if(el.checked){var max=multiPickMax();
  if(max&&Object.keys(st.sel).length>=max){el.checked=false;
   toast("最多选 "+max+" 个");return}
  st.sel[el.value]=1}
 else delete st.sel[el.value];
 var cnt=document.getElementById("multiPickCount");
 if(cnt)cnt.textContent="已选 "+Object.keys(st.sel).length+" 项"}
function multiPickAll(on){var st=window._multiPickState,max=multiPickMax();
 multiPickVisible().forEach(function(it){
  if(on){if(!max||Object.keys(st.sel).length<max)st.sel[it.v]=1}
  else delete st.sel[it.v]});multiPickRender()}
function multiPickClear(){window._multiPickState.sel={};multiPickRender()}
function multiPickClose(){var m=document.getElementById("multiPickMask");
 if(m)m.remove();window._multiPickState=null}
function multiPickConfirm(){var st=window._multiPickState;if(!st)return;
 var cfg=window._multiPick[st.id];
 var sel=cfg.items.filter(function(it){return st.sel[it.v]})
  .map(function(it){return it.v});
 Object.keys(st.sel).forEach(function(v){
  if(sel.indexOf(v)<0)sel.push(v)});
 var wrap=document.querySelector('[data-multi-wrap="'+st.id+'"]');
 multiSyncWrap(wrap,st.id,sel);multiPickClose()}
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&document.getElementById("multiPickMask")){
  e.stopPropagation();multiPickClose()}},true);
