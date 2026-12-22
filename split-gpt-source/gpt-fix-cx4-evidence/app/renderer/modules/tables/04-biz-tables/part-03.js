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
/* split-gpt: dishHoverCfg 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
/* split-gpt: dishHoverGradient 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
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
function __fsc107470(__fsL107439){
if(__fsL107439.ctx.headName)return {__r:1,v:(null)};
return {__r:1,v:({html:(__fsL107439.pre?'<span class="muted">'+__fsL107439.pre+'</span>':"")
   +'<b class="tbl-name">'+esc(__fsL107439.t.name)+'</b> '})};
}
function __fsf107455(__fsL107439){var __fso107471=__fsc107470(__fsL107439);if(__fso107471){if(__fso107471.__r||__fso107471.__c)return __fso107471;if(__fso107471.__b)return {__m:1}}return __fsf107456(__fsL107439);}
function __fsc107472(__fsL107439){
__fsL107439.ns=(tableNeonState(__fsL107439.t,__fsL107439.r));
__fsL107439.idleRes=(__fsL107439.t.status!=="busy"&&!__fsL107439.t.paidAt&&(__fsL107439.t.status==="reserved"||!!__fsL107439.r));
return {__r:1,v:({html:(__fsL107439.pre?'<span class="muted">'+__fsL107439.pre+'</span>':"")
   +tableStatusEmoji(__fsL107439.ns)
   +(__fsL107439.ns==="prebill"?'<span class="badge b-prebill">已打预结单</span>'
    :__fsL107439.ns==="busy"?'<span class="badge b-busy">营业中</span>'
    :__fsL107439.idleRes?'<span class="badge b-free">空闲</span> '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>'
    :__fsL107439.ns==="paid"?'<span class="badge b-paid">已结账</span>'
     +((__fsL107439.t.status==="reserved"||__fsL107439.r)?' '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>':"")
    :'<span class="badge b-free">空闲</span>')
   +(__fsL107439.ns==="prebill"&&__fsL107439.t.prebillAt?'<div class="muted" style="margin-top:6px">预结单 '+esc(__fsL107439.t.prebillAt)+' 打</div>'
    :__fsL107439.ns==="paid"&&__fsL107439.t.paidAt?'<div class="muted" style="margin-top:6px">结账完 '+esc(__fsL107439.t.paidAt)+' · 待清台</div>':"")
   +(__fsL107439.busy&&__fsL107439.mm?' <span class="badge b-member">会员 '+esc(__fsL107439.mm.name)+'</span>':"")
   +((__fsL107439.ctx.ms&&__fsL107439.ctx.ms.length)||__fsL107439.ctx.main?' <span class="badge b-res">联台</span>':"")
   +(__fsL107439.ctx.main?'<div style="margin-top:6px">主桌 '+esc(__fsL107439.ctx.main.name)+'</div>'
    :__fsL107439.ctx.ms&&__fsL107439.ctx.ms.length?'<div style="margin-top:6px">联 '
     +__fsL107439.ctx.ms.map(function(x){return esc(x.name)}).join("、")+'</div>':"")})};
}
function __fsf107456(__fsL107439){var __fso107473=__fsc107472(__fsL107439);if(__fso107473){if(__fso107473.__r||__fso107473.__c)return __fso107473;if(__fso107473.__b)return {__m:1}}return __fsf107457(__fsL107439);}
function __fsc107474(__fsL107439){
return {__r:1,v:(__fsL107439.t.seats?{html:'<div class="muted">'+__fsL107439.pre+__fsL107439.t.seats+'人桌</div>'}:null)};
}
function __fsf107457(__fsL107439){var __fso107475=__fsc107474(__fsL107439);if(__fso107475){if(__fso107475.__r||__fso107475.__c)return __fso107475;if(__fso107475.__b)return {__m:1}}return __fsf107458(__fsL107439);}
function __fsc107476(__fsL107439){
return {__r:1,v:(__fsL107439.t.type?{html:'<div class="muted">'+__fsL107439.pre+esc(__fsL107439.t.type)+'</div>'}:null)};
}
function __fsf107458(__fsL107439){var __fso107477=__fsc107476(__fsL107439);if(__fso107477){if(__fso107477.__r||__fso107477.__c)return __fso107477;if(__fso107477.__b)return {__m:1}}return __fsf107459(__fsL107439);}
function __fsc107478(__fsL107439){
return {__r:1,v:(__fsL107439.t.area?{html:'<div class="muted">'+__fsL107439.pre+esc(__fsL107439.t.area)+'</div>'}:null)};
}
function __fsf107459(__fsL107439){var __fso107479=__fsc107478(__fsL107439);if(__fso107479){if(__fso107479.__r||__fso107479.__c)return __fso107479;if(__fso107479.__b)return {__m:1}}return __fsf107460(__fsL107439);}
function __fsc107480(__fsL107439){
return {__r:1,v:(__fsL107439.busy?{html:'<div class="money tbl-amt" style="margin-top:6px">'
   +(__fsL107439.pre?'<span class="muted">'+__fsL107439.pre+'</span>':"")
   +(__fsL107439.ctx.amountText||money(orderTotal(__fsL107439.t.order||[])))+'</div>'}:null)};
}
function __fsf107460(__fsL107439){var __fso107481=__fsc107480(__fsL107439);if(__fso107481){if(__fso107481.__r||__fso107481.__c)return __fso107481;if(__fso107481.__b)return {__m:1}}return __fsf107461(__fsL107439);}
function __fsc107482(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.mm?{island:1,text:__fsL107439.f.label+" "+__fsL107439.mm.name}:null)};
}
function __fsf107461(__fsL107439){var __fso107483=__fsc107482(__fsL107439);if(__fso107483){if(__fso107483.__r||__fso107483.__c)return __fso107483;if(__fso107483.__b)return {__m:1}}return __fsf107462(__fsL107439);}
function __fsc107484(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.mm&&__fsL107439.mm.phone?{island:1,text:__fsL107439.f.label+" "+__fsL107439.mm.phone}:null)};
}
function __fsf107462(__fsL107439){var __fso107485=__fsc107484(__fsL107439);if(__fso107485){if(__fso107485.__r||__fso107485.__c)return __fso107485;if(__fso107485.__b)return {__m:1}}return __fsf107463(__fsL107439);}
function __fsc107486(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.people?{island:1,text:(__fsL107439.pre?__fsL107439.f.label+" ":"")+__fsL107439.t.people+"人"}:null)};
}
function __fsf107463(__fsL107439){var __fso107487=__fsc107486(__fsL107439);if(__fso107487){if(__fso107487.__r||__fso107487.__c)return __fso107487;if(__fso107487.__b)return {__m:1}}return __fsf107464(__fsL107439);}
function __fsc107488(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.openedAt?{island:1,text:__fsL107439.f.label+" "+__fsL107439.t.openedAt}:null)};
}
function __fsf107464(__fsL107439){var __fso107489=__fsc107488(__fsL107439);if(__fso107489){if(__fso107489.__r||__fso107489.__c)return __fso107489;if(__fso107489.__b)return {__m:1}}return __fsf107465(__fsL107439);}
function __fsc107490(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.openedAt?{island:1,text:(__fsL107439.pre?__fsL107439.f.label+" ":"已用")+elapsedText(__fsL107439.t.openedAtISO||__fsL107439.t.openedAt)}:null)};
}
function __fsf107465(__fsL107439){var __fso107491=__fsc107490(__fsL107439);if(__fso107491){if(__fso107491.__r||__fso107491.__c)return __fso107491;if(__fso107491.__b)return {__m:1}}return __fsf107466(__fsL107439);}
function __fsc107492(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.waiter?{island:1,text:__fsL107439.f.label+" "+__fsL107439.t.waiter}:null)};
}
function __fsf107466(__fsL107439){var __fso107493=__fsc107492(__fsL107439);if(__fso107493){if(__fso107493.__r||__fso107493.__c)return __fso107493;if(__fso107493.__b)return {__m:1}}return __fsf107467(__fsL107439);}
function __fsc107494(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.deposit?{island:1,text:__fsL107439.f.label+" "+money(__fsL107439.t.deposit)}:null)};
}
function __fsf107467(__fsL107439){var __fso107495=__fsc107494(__fsL107439);if(__fso107495){if(__fso107495.__r||__fso107495.__c)return __fso107495;if(__fso107495.__b)return {__m:1}}return __fsf107468(__fsL107439);}
function __fsc107496(__fsL107439){
if(__fsL107439.t.status==="busy")return {__r:1,v:(null)};
__fsL107439._ri=(__fsL107439.r?["预订 "+(__fsL107439.r.time||""),__fsL107439.r.name||"",__fsL107439.r.people?__fsL107439.r.people+"人":"",
     __fsL107439.r.phone||"",__fsL107439.r.banquet||"",__fsL107439.r.sales?"销售 "+__fsL107439.r.sales:"",
     __fsL107439.r.deposit?"押金 "+money(__fsL107439.r.deposit):"",
     __fsL107439.r.note||""].filter(Boolean).join(" · "):"");
if(__fsL107439.t.paidAt)return {__r:1,v:({island:1,reserve:!!(__fsL107439.t.status==="reserved"||__fsL107439.r),
    text:__fsL107439._ri?"已结账 · "+__fsL107439._ri:(__fsL107439.t.status==="reserved"?"已结账 · 已预订 · 未登记客人信息":"已结账")})};
if(__fsL107439.r)return {__r:1,v:({island:1,reserve:1,text:__fsL107439._ri})};
if(__fsL107439.t.status==="reserved")
    return {__r:1,v:({island:1,reserve:1,text:"已预订 · 未登记客人信息"})};
return {__r:1,v:({island:1,text:"空闲"})};
}
function __fsc107498(__fsL107439){
return {__r:1,v:(null)};
}
function __fsf107468(__fsL107439){var __fso107497=__fsc107496(__fsL107439);if(__fso107497){if(__fso107497.__r||__fso107497.__c)return __fso107497;if(__fso107497.__b)return {__m:1}}var __fso107499=__fsc107498(__fsL107439);if(__fso107499){if(__fso107499.__r||__fso107499.__c)return __fso107499;if(__fso107499.__b)return {__m:1}}return {__m:1};}
function __fsc107500(__fsL107439){
return {__r:1,v:(null)};
}
function __fsdf107469(__fsL107439){var __fso107501=__fsc107500(__fsL107439);if(__fso107501){if(__fso107501.__r||__fso107501.__c)return __fso107501;if(__fso107501.__b)return {__m:1}}return {__m:1};}
function __fsc107502(__fsL107439){
if(__fsL107439.ctx.headName)return {__r:1,v:(null)};
return {__r:1,v:({html:(__fsL107439.pre?'<span class="muted">'+__fsL107439.pre+'</span>':"")
   +'<b class="tbl-name">'+esc(__fsL107439.t.name)+'</b> '})};
}
function __fsg107441(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "name":{__m=1;var __fso107503=__fsc107502(__fsL107439);if(__fso107503){if(__fso107503.__r||__fso107503.__c)return __fso107503;if(__fso107503.__b)return {__m:1}}return __fsf107456(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107456(__fsL107439);if(__m)return {__m:1};return __fsg107442(__fsL107439);}
function __fsc107504(__fsL107439){
__fsL107439.ns=(tableNeonState(__fsL107439.t,__fsL107439.r));
__fsL107439.idleRes=(__fsL107439.t.status!=="busy"&&!__fsL107439.t.paidAt&&(__fsL107439.t.status==="reserved"||!!__fsL107439.r));
return {__r:1,v:({html:(__fsL107439.pre?'<span class="muted">'+__fsL107439.pre+'</span>':"")
   +tableStatusEmoji(__fsL107439.ns)
   +(__fsL107439.ns==="prebill"?'<span class="badge b-prebill">已打预结单</span>'
    :__fsL107439.ns==="busy"?'<span class="badge b-busy">营业中</span>'
    :__fsL107439.idleRes?'<span class="badge b-free">空闲</span> '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>'
    :__fsL107439.ns==="paid"?'<span class="badge b-paid">已结账</span>'
     +((__fsL107439.t.status==="reserved"||__fsL107439.r)?' '+tableStatusEmoji("reserved")+'<span class="badge b-res">已预订</span>':"")
    :'<span class="badge b-free">空闲</span>')
   +(__fsL107439.ns==="prebill"&&__fsL107439.t.prebillAt?'<div class="muted" style="margin-top:6px">预结单 '+esc(__fsL107439.t.prebillAt)+' 打</div>'
    :__fsL107439.ns==="paid"&&__fsL107439.t.paidAt?'<div class="muted" style="margin-top:6px">结账完 '+esc(__fsL107439.t.paidAt)+' · 待清台</div>':"")
   +(__fsL107439.busy&&__fsL107439.mm?' <span class="badge b-member">会员 '+esc(__fsL107439.mm.name)+'</span>':"")
   +((__fsL107439.ctx.ms&&__fsL107439.ctx.ms.length)||__fsL107439.ctx.main?' <span class="badge b-res">联台</span>':"")
   +(__fsL107439.ctx.main?'<div style="margin-top:6px">主桌 '+esc(__fsL107439.ctx.main.name)+'</div>'
    :__fsL107439.ctx.ms&&__fsL107439.ctx.ms.length?'<div style="margin-top:6px">联 '
     +__fsL107439.ctx.ms.map(function(x){return esc(x.name)}).join("、")+'</div>':"")})};
}
function __fsg107442(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "status":{__m=1;var __fso107505=__fsc107504(__fsL107439);if(__fso107505){if(__fso107505.__r||__fso107505.__c)return __fso107505;if(__fso107505.__b)return {__m:1}}return __fsf107457(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107457(__fsL107439);if(__m)return {__m:1};return __fsg107443(__fsL107439);}
function __fsc107506(__fsL107439){
return {__r:1,v:(__fsL107439.t.seats?{html:'<div class="muted">'+__fsL107439.pre+__fsL107439.t.seats+'人桌</div>'}:null)};
}
function __fsg107443(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "seats":{__m=1;var __fso107507=__fsc107506(__fsL107439);if(__fso107507){if(__fso107507.__r||__fso107507.__c)return __fso107507;if(__fso107507.__b)return {__m:1}}return __fsf107458(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107458(__fsL107439);if(__m)return {__m:1};return __fsg107444(__fsL107439);}
function __fsc107508(__fsL107439){
return {__r:1,v:(__fsL107439.t.type?{html:'<div class="muted">'+__fsL107439.pre+esc(__fsL107439.t.type)+'</div>'}:null)};
}
function __fsg107444(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "type":{__m=1;var __fso107509=__fsc107508(__fsL107439);if(__fso107509){if(__fso107509.__r||__fso107509.__c)return __fso107509;if(__fso107509.__b)return {__m:1}}return __fsf107459(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107459(__fsL107439);if(__m)return {__m:1};return __fsg107445(__fsL107439);}
function __fsc107510(__fsL107439){
return {__r:1,v:(__fsL107439.t.area?{html:'<div class="muted">'+__fsL107439.pre+esc(__fsL107439.t.area)+'</div>'}:null)};
}
function __fsg107445(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "area":{__m=1;var __fso107511=__fsc107510(__fsL107439);if(__fso107511){if(__fso107511.__r||__fso107511.__c)return __fso107511;if(__fso107511.__b)return {__m:1}}return __fsf107460(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107460(__fsL107439);if(__m)return {__m:1};return __fsg107446(__fsL107439);}
function __fsc107512(__fsL107439){
return {__r:1,v:(__fsL107439.busy?{html:'<div class="money tbl-amt" style="margin-top:6px">'
   +(__fsL107439.pre?'<span class="muted">'+__fsL107439.pre+'</span>':"")
   +(__fsL107439.ctx.amountText||money(orderTotal(__fsL107439.t.order||[])))+'</div>'}:null)};
}
function __fsg107446(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "amount":{__m=1;var __fso107513=__fsc107512(__fsL107439);if(__fso107513){if(__fso107513.__r||__fso107513.__c)return __fso107513;if(__fso107513.__b)return {__m:1}}return __fsf107461(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107461(__fsL107439);if(__m)return {__m:1};return __fsg107447(__fsL107439);}
function __fsc107514(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.mm?{island:1,text:__fsL107439.f.label+" "+__fsL107439.mm.name}:null)};
}
function __fsg107447(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "member":{__m=1;var __fso107515=__fsc107514(__fsL107439);if(__fso107515){if(__fso107515.__r||__fso107515.__c)return __fso107515;if(__fso107515.__b)return {__m:1}}return __fsf107462(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107462(__fsL107439);if(__m)return {__m:1};return __fsg107448(__fsL107439);}
function __fsc107516(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.mm&&__fsL107439.mm.phone?{island:1,text:__fsL107439.f.label+" "+__fsL107439.mm.phone}:null)};
}
function __fsg107448(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "phone":{__m=1;var __fso107517=__fsc107516(__fsL107439);if(__fso107517){if(__fso107517.__r||__fso107517.__c)return __fso107517;if(__fso107517.__b)return {__m:1}}return __fsf107463(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107463(__fsL107439);if(__m)return {__m:1};return __fsg107449(__fsL107439);}
function __fsc107518(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.people?{island:1,text:(__fsL107439.pre?__fsL107439.f.label+" ":"")+__fsL107439.t.people+"人"}:null)};
}
function __fsg107449(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "people":{__m=1;var __fso107519=__fsc107518(__fsL107439);if(__fso107519){if(__fso107519.__r||__fso107519.__c)return __fso107519;if(__fso107519.__b)return {__m:1}}return __fsf107464(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107464(__fsL107439);if(__m)return {__m:1};return __fsg107450(__fsL107439);}
function __fsc107520(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.openedAt?{island:1,text:__fsL107439.f.label+" "+__fsL107439.t.openedAt}:null)};
}
function __fsg107450(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "opened":{__m=1;var __fso107521=__fsc107520(__fsL107439);if(__fso107521){if(__fso107521.__r||__fso107521.__c)return __fso107521;if(__fso107521.__b)return {__m:1}}return __fsf107465(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107465(__fsL107439);if(__m)return {__m:1};return __fsg107451(__fsL107439);}
function __fsc107522(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.openedAt?{island:1,text:(__fsL107439.pre?__fsL107439.f.label+" ":"已用")+elapsedText(__fsL107439.t.openedAtISO||__fsL107439.t.openedAt)}:null)};
}
function __fsg107451(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "elapsed":{__m=1;var __fso107523=__fsc107522(__fsL107439);if(__fso107523){if(__fso107523.__r||__fso107523.__c)return __fso107523;if(__fso107523.__b)return {__m:1}}return __fsf107466(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107466(__fsL107439);if(__m)return {__m:1};return __fsg107452(__fsL107439);}
function __fsc107524(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.waiter?{island:1,text:__fsL107439.f.label+" "+__fsL107439.t.waiter}:null)};
}
function __fsg107452(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "waiter":{__m=1;var __fso107525=__fsc107524(__fsL107439);if(__fso107525){if(__fso107525.__r||__fso107525.__c)return __fso107525;if(__fso107525.__b)return {__m:1}}return __fsf107467(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107467(__fsL107439);if(__m)return {__m:1};return __fsg107453(__fsL107439);}
function __fsc107526(__fsL107439){
return {__r:1,v:(__fsL107439.busy&&__fsL107439.t.deposit?{island:1,text:__fsL107439.f.label+" "+money(__fsL107439.t.deposit)}:null)};
}
function __fsg107453(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "deposit":{__m=1;var __fso107527=__fsc107526(__fsL107439);if(__fso107527){if(__fso107527.__r||__fso107527.__c)return __fso107527;if(__fso107527.__b)return {__m:1}}return __fsf107468(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return __fsf107468(__fsL107439);if(__m)return {__m:1};return __fsg107454(__fsL107439);}
function __fsc107528(__fsL107439){
if(__fsL107439.t.status==="busy")return {__r:1,v:(null)};
__fsL107439._ri=(__fsL107439.r?["预订 "+(__fsL107439.r.time||""),__fsL107439.r.name||"",__fsL107439.r.people?__fsL107439.r.people+"人":"",
     __fsL107439.r.phone||"",__fsL107439.r.banquet||"",__fsL107439.r.sales?"销售 "+__fsL107439.r.sales:"",
     __fsL107439.r.deposit?"押金 "+money(__fsL107439.r.deposit):"",
     __fsL107439.r.note||""].filter(Boolean).join(" · "):"");
if(__fsL107439.t.paidAt)return {__r:1,v:({island:1,reserve:!!(__fsL107439.t.status==="reserved"||__fsL107439.r),
    text:__fsL107439._ri?"已结账 · "+__fsL107439._ri:(__fsL107439.t.status==="reserved"?"已结账 · 已预订 · 未登记客人信息":"已结账")})};
if(__fsL107439.r)return {__r:1,v:({island:1,reserve:1,text:__fsL107439._ri})};
if(__fsL107439.t.status==="reserved")
    return {__r:1,v:({island:1,reserve:1,text:"已预订 · 未登记客人信息"})};
return {__r:1,v:({island:1,text:"空闲"})};
}
function __fsg107454(__fsL107439){var __m=0;switch(__fsL107439.__fsdisc107440){case "reserve":{__m=1;var __fso107529=__fsc107528(__fsL107439);if(__fso107529){if(__fso107529.__r||__fso107529.__c)return __fso107529;if(__fso107529.__b)return {__m:1}}return __fsdf107469(__fsL107439)}}if(__m===3)return __fsdf107469(__fsL107439);if(__m===2)return null;if(__m)return {__m:1};return null;}
function __fsc107531(__fsL107439){
__fsL107439.ctx=__fsL107439.ctx||{};
__fsL107439.mm=(__fsL107439.t.memberId?memberById(__fsL107439.t.memberId):null);__fsL107439.busy=(__fsL107439.t.status==="busy"&&!__fsL107439.ctx.main);
__fsL107439.defLb=((TABLE_FIELDS_DEF.filter(function(d){return d[0]===__fsL107439.f.k})[0]||[])[1]);
__fsL107439.pre=(__fsL107439.f.label!==__fsL107439.defLb?esc(__fsL107439.f.label)+" ":"");
__fsL107439.__fsdisc107440=(__fsL107439.f.k);var __fso107530=__fsg107441(__fsL107439);if(__fso107530&&(__fso107530.__r||__fso107530.__c))return __fso107530;if(!__fso107530){__fso107530=__fsdf107469(__fsL107439);if(__fso107530&&(__fso107530.__r||__fso107530.__c))return __fso107530;}
}
function tableFieldValue(f,t,r,ctx){var __fsL107439={__this:this,__args:arguments};__fsL107439.f=f;__fsL107439.t=t;__fsL107439.r=r;__fsL107439.ctx=ctx;var __hs=[__fsc107531];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107439);if(__o&&__o.__r)return __o.v}}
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

