function __fsc4219(L){
if(L.total===false||L.total===null)L.total=null;/* null=明确无累计，不自动求和 */
 else if(!L.total&&L.disp.length){
  L.total=L.cols.map(function(c,i){
   if(i===0)return "累计";
   var sum=0,has=false;
   L.disp.forEach(function(r){if(typeof r[i]==="number"&&!/%|率|占比|同比|环比|平均|客单|单价/.test(c)){
    sum+=r[i];has=true}});
   return has?Math.round(sum*100)/100:"—"})}
if(L.total){window._repTables[L.id].total=L.total;
  L.h+='<tr class="rep-total"><td></td>'+L.total.map(L.repTd).join("")+"</tr>"}
L.h+="</table></div>";
if(L.note)L.h+='<p class="muted" style="margin-top:8px">'+esc(L.note)+"</p>";
return {__r:1,v:(L.h)}
}
function repFormal(id,title,cols,rows,total,note){var L={__this:this,__args:arguments};L.id=id;L.title=title;L.cols=cols;L.rows=rows;L.total=total;L.note=note;var __hs=[__fsc4217,__fsc4218,__fsc4219];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4216(L){
return {__r:1,v:('<div class="row" style="margin-bottom:12px"><div class="tabs" style="margin:0">'
  +[["1","今日"],["week","本周"],["7","近7天"],["month","本月"],
    ["30","近30天"],["year","本年"],["all","全部"]].map(function(r){
    return '<button data-act="data-range" data-v="'+r[0]+'" class="'
     +(dataRangeMode===r[0]?"on":"")+'">'+r[1]+"</button>"}).join("")
  +'</div><span class="row" style="gap:6px">'
  +'<input type="date" id="data-from" value="'+esc(dataFrom)
  +'" aria-label="开始日期"><span class="muted">至</span>'
  +'<input type="date" id="data-to" value="'+esc(dataTo)
  +'" aria-label="结束日期">'
  +'<button class="btn" data-act="data-custom">查询</button></span></div>')}
}
function repRangeTabsHtml(){var L={__this:this,__args:arguments};var __hs=[__fsc4216];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
var REP_GROUPS={
 member:[["入会",["会员概览","分门店对比","会员入会报表","新增会员","来源渠道","开卡排行"]],
  ["资产",["会员储值报表","储值积分流水","积分报表","优惠券报表","权益卡礼品卡","跨店券结算"]],
  ["活动",["会员活动效果","复购分析","RFM分群","标签人群"]],
  ["消费",["会员消费排行","会员画像","会员信息报表","会员交易报表"]],
  ["等级",["等级分布","升降级记录","生日会员"]],
  ["统计报表",["来源渠道吸粉表","会员卡年费记录表","会员日变动表","会员卡消费监控表","开卡充值业绩表","优惠券订单抵用表"]]],
 group:[["门店",["集团汇总","门店对比","门店排行","门店营业趋势","同比环比","区域业态汇总"]],
  ["经营",["渠道汇总","支付汇总","菜品销售汇总","分类毛利汇总","档口出品汇总"]],
  ["会员营销",["会员汇总","储值积分负债","优惠券汇总","营销活动汇总"]],
  ["供应人员",["库存汇总","采购供应链汇总","人员考勤汇总"]],
  ["其他",["预订等位汇总","外卖汇总","财务汇总","门店状态到期","统一设置覆盖","菜谱菜单覆盖","集团经营诊断"]],
  ["异常",["异常审计汇总"]]],
 staff:[["服务员",["服务员综合报表","服务员排行","服务员绩效"]],
  ["考勤交班",["考勤报表","收银绩效","交班记录"]],
  ["异常日志",["操作日志"]]],
 stock:[["库存",["库存总览","进销存汇总","低库存预警","临期批次"]],
  ["出入库",["入库明细","出库明细","领料明细","损耗报废","盘点盈亏"]],
  ["成本采购",["菜品成本毛利","原料消耗排行","供应商对账","采购汇总","月结报表"]]]};
function __fsc4215(L){
L.def=(REP_GROUPS[L.cat]);
if(!L.def)return {__r:1,v:([[L.title,L.subs.slice()]])}
L.used=({});L.out=(L.def.map(function(g){
  var list=g[1].filter(function(x){return L.subs.indexOf(x)>=0});
  list.forEach(function(x){L.used[x]=1});return [g[0],list]})
  .filter(function(g){return g[1].length}));
L.rest=(L.subs.filter(function(x){return !L.used[x]}));
if(L.rest.length)L.out.push(["其他",L.rest]);
return {__r:1,v:(L.out.length?L.out:[[L.title,L.subs.slice()]])}
}
function repGroupsFor(cat,title,subs){var L={__this:this,__args:arguments};L.cat=cat;L.title=title;L.subs=subs;var __hs=[__fsc4215];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4214(L){
if(!window._repPick)window._repPick={};
if(!window._repPickData)window._repPickData={};
window._repPickData[L.cat]={title:L.title,subs:L.subs.slice()};
L.groups=(repGroupsFor(L.cat,L.title,L.subs));
L.st=(window._repPick[L.cat]);
if(!L.st||!L.groups.some(function(g){return g[0]===L.st.group})){
  L.cur=(L.groups.filter(function(g){return g[1].indexOf(L.sub)>=0})[0]
   ||L.groups[0]);
  L.st=window._repPick[L.cat]={group:L.cur[0],q:(L.st&&L.st.q)||""}}
return {__r:1,v:({st:L.st,groups:L.groups})}
}
function repPickState(cat,title,subs,sub){var L={__this:this,__args:arguments};L.cat=cat;L.title=title;L.subs=subs;L.sub=sub;var __hs=[__fsc4214];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4213(L){
L.data=(window._repPickData[L.cat]);L.subs=(L.data.subs);
L.sub=(repSubByCat[L.cat]||L.subs[0]);
L.pk=(repPickState(L.cat,L.data.title,L.subs,L.sub));L.st=(L.pk.st);
L.q=((L.st.q||"").trim().toLowerCase());
L.favs=(Array.isArray(S.repFavorites)?S.repFavorites:[]);
L.groupOf=(function(x){var g=L.pk.groups.filter(function(gr){
   return gr[1].indexOf(x)>=0})[0];return g?g[0]:""});
L.list=(L.subs.filter(function(x){
  if(L.q)return x.toLowerCase().indexOf(L.q)>=0
   ||L.groupOf(x).toLowerCase().indexOf(L.q)>=0;
  return L.groupOf(x)===L.st.group}));
L.list=L.list.slice().sort(function(a,b){
  var fa=L.favs.indexOf(L.cat+":"+a)>=0?0:1,
      fb=L.favs.indexOf(L.cat+":"+b)>=0?0:1;
  return fa-fb||L.subs.indexOf(a)-L.subs.indexOf(b)});
if(!L.list.length)return {__r:1,v:('<span class="muted">没有符合的报表</span>')}
return {__r:1,v:(L.list.map(function(x){var on=L.sub===x;
   var fav=L.favs.indexOf(L.cat+":"+x)>=0;
   return '<span style="display:inline-flex;align-items:stretch">'
    +'<button data-act="rep-sub" data-cat="'+L.cat+'" data-v="'+esc(x)
    +'" style="padding:8px 6px 8px 14px;border-radius:999px 0 0 999px;cursor:pointer;font-size:16px;padding-top:10px;padding-bottom:10px;'
    +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")+';border-right:0;background:'+(on?"#d9b96f":"transparent")
    +';color:'+(on?"#1a1408":"inherit")+'">'+esc(x)
    +(L.q&&L.pk.groups.length>1?' <span style="opacity:.65">'+esc(L.groupOf(x))+"</span>":"")
    +"</button>"
    +'<button data-act="rep-fav" data-cat="'+L.cat+'" data-v="'+esc(x)
    +'" title="收藏到常用报表" style="padding:8px 10px 8px 2px;border-radius:0 999px 999px 0;cursor:pointer;font-size:16px;'
    +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")+';border-left:0;background:'+(on?"#d9b96f":"transparent")
    +';color:'+(fav?"#e8a13a":(on?"#1a1408":"inherit"))+'">'+(fav?"★":"☆")+"</button></span>"}).join(""))}
}
function repSubChipsHtml(cat){var L={__this:this,__args:arguments};L.cat=cat;var __hs=[__fsc4213];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4212(L){
L.data=(window._repPickData[L.cat]);
L.sub=(repSubByCat[L.cat]||L.data.subs[0]);
L.pk=(repPickState(L.cat,L.data.title,L.data.subs,L.sub));L.st=(L.pk.st);
return {__r:1,v:('<input type="search" placeholder="搜报表名" aria-label="搜报表名" value="'
  +esc(L.st.q||"")+'" oninput="repPickSearch(\''+escJs(L.cat)+'\',this.value)">'
  +(L.pk.groups.length>1?L.pk.groups.map(function(g){
    return '<button type="button" class="multi-cat'
     +(!L.st.q&&L.st.group===g[0]?" on":"")+'" data-g="'+esc(g[0])
     +'" onclick="repPickGroup(\''+escJs(L.cat)+'\',this.dataset.g)">'
     +esc(g[0])+"（"+g[1].length+"）</button>"}).join(""):""))}
}
function repPickToolsHtml(cat){var L={__this:this,__args:arguments};L.cat=cat;var __hs=[__fsc4212];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4211(L){
L.t=(document.getElementById("repPickTools-"+L.cat));
if(L.t){L.q=(L.t.querySelector("input[type=search]"));
  L.val=(L.q?L.q.value:"");L.focus=(document.activeElement===L.q);
  L.t.innerHTML=repPickToolsHtml(L.cat);
  L.nq=(L.t.querySelector("input[type=search]"));
  if(L.nq){L.nq.value=L.val;if(L.focus){L.nq.focus();
   try{L.nq.setSelectionRange(L.val.length,L.val.length)}catch(e){}}}}
L.list=(document.getElementById("repPickList-"+L.cat));
if(L.list)L.list.innerHTML=repSubChipsHtml(L.cat)
}
function repPickRefresh(cat){var L={__this:this,__args:arguments};L.cat=cat;var __hs=[__fsc4211];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4210(L){
L.st=(window._repPick[L.cat]);
if(L.st)L.st.q=L.v;
L.t=(document.getElementById("repPickTools-"+L.cat));
if(L.t)L.t.querySelectorAll(".multi-cat").forEach(function(b){
  b.classList.toggle("on",!L.v&&b.getAttribute("data-g")===L.st.group)});
L.list=(document.getElementById("repPickList-"+L.cat));
if(L.list)L.list.innerHTML=repSubChipsHtml(L.cat)
}
function repPickSearch(cat,v){var L={__this:this,__args:arguments};L.cat=cat;L.v=v;var __hs=[__fsc4210];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4209(L){
L.st=(window._repPick[L.cat]);
if(L.st){L.st.group=L.g;L.st.q=""}
repPickRefresh(L.cat);
toast("已切换到"+L.g+"分组")
}
function repPickGroup(cat,g){var L={__this:this,__args:arguments};L.cat=cat;L.g=g;var __hs=[__fsc4209];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc4206(L){
L.sub=(repSubByCat[L.cat]||L.subs[0]);
if(L.subs.indexOf(L.sub)<0){
  L._all=((L.cat==="biz"&&window._repCatsBiz)
   ?window._repCatsBiz.reduce(function(a,c){return a.concat(c[1])},[]):L.subs);
  if(L._all.indexOf(L.sub)<0){console.warn("[rep] 无定义报表",L.cat,L.sub);L.sub=L.subs[0]}}
if(!Array.isArray(S.repFavorites))S.repFavorites=[];
L.favs=(S.repFavorites);
L.ordered=(L.subs.slice().sort(function(a,b){
  var fa=L.favs.indexOf(L.cat+":"+a)>=0?0:1,fb=L.favs.indexOf(L.cat+":"+b)>=0?0:1;
  return fa-fb||L.subs.indexOf(a)-L.subs.indexOf(b)}));
L.railCats=(null);
if(L.cat==="biz"&&window._repCatsBiz)
  L.railCats=window._repCatsBiz.map(function(c){
   return [c[0],c[1].map(function(x){return [x,x]})]});
if(L.cat==="group"&&REP_GROUPS.group)
  L.railCats=REP_GROUPS.group.map(function(c){
   return [c[0],c[1].filter(function(x){
     return L.subs.indexOf(x)>=0}).map(function(x){return [x,x]})]})
   .filter(function(c){return c[1].length});
L.t=(repBuildTable(L.cat,L.sub));
L.h=(L.railCats?repRangeTabsHtml()
  :'<div class="card" id="repSec-'+L.cat+'">'
  +(L.cat==="stock"?"":'<h3>'+esc(L.title)+'</h3>')+repRangeTabsHtml());
}
function __fsc4207(L){
if(L.cat==="member"){
  L.h+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">'
   +["全部"].concat(memberLevelsSorted().map(function(l){return l.name}))
    .map(function(n){var on=(memRepLevel||"全部")===n;
     return '<button data-act="memrep-level-rep" data-id="'+esc(n)
      +'" style="padding:7px 14px;border-radius:999px;cursor:pointer;font-size:16px;'
      +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")
      +';background:'+(on?"#d9b96f":"transparent")
      +';color:'+(on?"#1a1408":"inherit")+'">'+esc(n)+"</button>"}).join("")
   +"</div>"
   +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">'
   +[["current","本店"],["all","全部门店"]]
     .concat((S.storeAccounts||[]).filter(function(x){
       return x.id!==S.currentStoreId}).map(function(x){
       return [x.id,x.storeName||x.name||x.id]}))
    .map(function(o){
     var on=((typeof memRepStore!=="undefined"&&memRepStore)||"current")===o[0];
     return '<button data-act="memrep-store-rep" data-id="'+esc(o[0])
      +'" style="padding:7px 14px;border-radius:999px;cursor:pointer;font-size:16px;'
      +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")
      +';background:'+(on?"#d9b96f":"transparent")
      +';color:'+(on?"#1a1408":"inherit")+'">'+esc(o[1])+"</button>"}).join("")
   +"</div>"}
if(L.cat==="member")repPickState(L.cat,L.title,L.subs,L.sub);
if(L.cat==="finance")repPickState(L.cat,L.title,L.subs,L.sub);
}
function __fsc4208(L){
if(L.cat!=="stock"&&L.cat!=="member"&&L.cat!=="finance"&&!L.railCats){repPickState(L.cat,L.title,L.subs,L.sub);
 L.h+='<div class="rep-pick-tools" id="repPickTools-'+L.cat+'">'
  +repPickToolsHtml(L.cat)+"</div>"
  +'<div id="repPickList-'+L.cat
  +'" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">'
  +repSubChipsHtml(L.cat)+"</div>"}
L.h+=repFormal(L.cat+"-"+L.sub,L.sub,L.t.cols,L.t.rows,L.t.total,
  L.t.note||"");
if(L.railCats)return {__r:1,v:('<div class="card" id="repSec-'+L.cat+'">'
  +'<div class="mod-layout">'
  +catRailHtml("rep:"+L.cat,L.railCats,L.sub,"rep-sub",L.cat==="biz"?window.__repCat:null)
  +'<div class="mod-main">'+(L.extraTop||"")+openTabsHtml("rep:"+L.cat,L.sub,"rep-sub")
  +L.h+"</div></div></div>")}
return {__r:1,v:(L.h+"</div>")}
}
function repSectionHtml(cat,title,subs,extraTop){var L={__this:this,__args:arguments};L.cat=cat;L.title=title;L.subs=subs;L.extraTop=extraTop;var __hs=[__fsc4206,__fsc4207,__fsc4208];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* split-gpt: repDishAgg 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function __fsc103677(__fsL103676){
__fsL103676.sum=function sum(rows,i){return rows.reduce(function(a,r){return a+(+r[i]||0)},0)};
}
function __fsc103678(__fsL103676){
__fsL103676.byDay=({});
__fsL103676.dayOf=function dayOf(d){__fsL103676.byDay[d]=__fsL103676.byDay[d]||{newN:0,paid:0,orders:0,bal:0,pts:0};
   return __fsL103676.byDay[d]};
__fsL103676.ms.forEach(function(m){var d=String(m.joinedAt||"").slice(0,10);
   if(d&&repInRange(d))__fsL103676.dayOf(d).newN++});
__fsL103676.mbills.forEach(function(b){var d=String(billBizDate(b)||b.date||"").slice(0,10);
   if(d&&repInRange(d)){var y=__fsL103676.dayOf(d);y.paid+=b.paid||0;y.orders++}});
}
function __fsc103679(__fsL103676){
__fsL103676.led.forEach(function(x){var d=String(x.time||"").slice(0,10);
   if(d&&repInRange(d)){var y=__fsL103676.dayOf(d);
    y.bal+=x.amount||0;y.pts+=x.points||0}});
__fsL103676.rows=(Object.keys(__fsL103676.byDay).sort().map(function(d){
   var y=__fsL103676.byDay[d];return [d,y.newN,y.orders,y.paid,y.bal,y.pts]}));
return {__r:1,v:({cols:["日期","新增会员","会员订单","会员实收金额","储值余额变动","积分变动"],
   rows:__fsL103676.rows,total:["累计",__fsL103676.sum(__fsL103676.rows,1),__fsL103676.sum(__fsL103676.rows,2),__fsL103676.sum(__fsL103676.rows,3),__fsL103676.sum(__fsL103676.rows,4),__fsL103676.sum(__fsL103676.rows,5)],
   note:"会员实收按账单，储值/积分变动按会员流水，分开列不相加，避免同一笔重复计。"})};
}
function __fsc103681(__fsL103676){
if(__fsL103676.sub==="来源渠道吸粉表"){
  function srcKey(x){var k=String((x&&(x.source||x.channel))||"").trim();
   return k||"未填来源"}
  function isFan(k){return k!=="未填来源"&&!/手动添加|手动新增|手工/.test(k)}
  __fsL103676.m=({});__fsL103676.ms.forEach(function(x){
   var k=srcKey(x);
   if(!__fsL103676.m[k])__fsL103676.m[k]={n:0,fan:0,amt:0};
   __fsL103676.m[k].n++;if(isFan(k))__fsL103676.m[k].fan++});
  __fsL103676.mbills.forEach(function(b){
   var mem=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
   var k=srcKey(mem);
   if(!__fsL103676.m[k])__fsL103676.m[k]={n:0,fan:0,amt:0};
   __fsL103676.m[k].amt+=b.paid||0});
  __fsL103676.rows=(Object.keys(__fsL103676.m).map(function(k){
   return [k,__fsL103676.m[k].n,__fsL103676.m[k].fan,__fsL103676.m[k].amt,__fsL103676.m[k].n?__fsL103676.m[k].amt/__fsL103676.m[k].n:0]}));
  return {__r:1,v:({cols:["来源渠道","会员数","吸粉会员数","会员消费金额","人均消费"],
   rows:__fsL103676.rows,total:["累计",__fsL103676.sum(__fsL103676.rows,1),__fsL103676.sum(__fsL103676.rows,2),__fsL103676.sum(__fsL103676.rows,3),0],
   note:"按会员来源字段统计；没填来源标未填来源，手动添加不算吸粉。"})};}
}
function __fsc103682(__fsL103676){
if(__fsL103676.sub==="会员卡年费记录表"){
  __fsL103676.rows=(__fsL103676.led.filter(function(x){return /年费|年卡|续卡/.test(x.type||"")})
   .map(function(x){
    var mem=S.members.filter(function(m){return m.id===x.memberId})[0];
    var _fee=Math.abs(x.amount||0);
    if(!_fee){var _fm=String(x.note||"").match(/续卡价\s*([0-9]+(?:\.[0-9]+)?)/);
     if(_fm)_fee=parseFloat(_fm[1])||0}
    return [x.time||"",mem?mem.name:(x.name||""),mem?mem.phone:(x.phone||""),x.type,
     _fee,x.note||""]}));
  return {__r:1,v:({cols:["时间","会员","手机号","类型","年费金额","备注"],
   rows:__fsL103676.rows,total:["累计","","","",__fsL103676.sum(__fsL103676.rows,4),""]})};}
}
function __fsc103683(__fsL103676){
if(__fsL103676.sub==="会员日变动表"){var __fso103680=__fsc103678(__fsL103676);if(!__fso103680)__fso103680=__fsc103679(__fsL103676);if(__fso103680&&(__fso103680.__r||__fso103680.__b||__fso103680.__c))return __fso103680;}
}
function __fsc103684(__fsL103676){
if(__fsL103676.sub==="会员卡消费监控表"){
  __fsL103676.rows=(__fsL103676.mbills.slice().sort(function(a,b){
   return (b.paid||0)-(a.paid||0)}).map(function(b){
   var mem=S.members.filter(function(m){return m.phone===b.memberPhone})[0];
   return [b.date||"",b.id||"",mem?mem.name:"",b.memberPhone||"",
    b.method||"",b.paid||0,(b.paid||0)>=500?"大额消费":"正常"]}));
  return {__r:1,v:({cols:["日期","单号","会员","手机号","支付方式","消费金额","监控"],
   rows:__fsL103676.rows,total:["累计","","","","",__fsL103676.sum(__fsL103676.rows,5),
    __fsL103676.rows.filter(function(r){return r[6]==="大额消费"}).length+" 笔大额"]})};}
}
function __fsc103685(__fsL103676){
if(__fsL103676.sub==="开卡充值业绩表"){
  __fsL103676.m2=({});
  __fsL103676.led.filter(function(x){return /充值|开卡/.test(x.type||"")
    ||(/储值/.test(x.type||"")&&!/消费|抵扣|退款|调整/.test(x.type||"")&&(x.amount||0)>0)})
   .forEach(function(x){
    var k=x.by||x.operator||"门店";
    if(!__fsL103676.m2[k])__fsL103676.m2[k]={n:0,amt:0};
    __fsL103676.m2[k].n++;__fsL103676.m2[k].amt+=Math.abs(x.amount||0)});
  __fsL103676.rows=(Object.keys(__fsL103676.m2).map(function(k){
   return [k,__fsL103676.m2[k].n,__fsL103676.m2[k].amt]}));
  return {__r:1,v:({cols:["经办人/门店","开卡充值笔数","充值业绩金额"],rows:__fsL103676.rows,
   total:["累计",__fsL103676.sum(__fsL103676.rows,1),__fsL103676.sum(__fsL103676.rows,2)]})};}
}
function __fsc103686(__fsL103676){
if(__fsL103676.sub==="优惠券订单抵用表"){
  __fsL103676.rows=(__fsL103676.cur.filter(function(b){
   return (+b.coupon||0)>0}).map(function(b){
   var mem=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
   return [billBizDate(b)||b.date||"",b.id||"",
    mem?mem.name:(b.memberPhone||""),
    b.couponName||"优惠券",
    +b.coupon||0,b.paid||0]}));
  return {__r:1,v:({cols:["日期","单号","会员","优惠券","抵用金额","实收金额"],
   rows:__fsL103676.rows,total:["累计","","","",__fsL103676.sum(__fsL103676.rows,4),__fsL103676.sum(__fsL103676.rows,5)]})};}
return {__r:1,v:(null)};
}
function memRepExtra(sub,ms,mbills,led,cur){var __fsL103676={__this:this,__args:arguments};__fsL103676.sub=sub;__fsL103676.ms=ms;__fsL103676.mbills=mbills;__fsL103676.led=led;__fsL103676.cur=cur;var __hs=[__fsc103677,__fsc103681,__fsc103682,__fsc103683,__fsc103684,__fsc103685,__fsc103686];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103676);if(__o&&__o.__r)return __o.v}}
