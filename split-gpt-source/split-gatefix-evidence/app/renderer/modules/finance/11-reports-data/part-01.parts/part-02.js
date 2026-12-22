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
function repGroupsFor(cat,title,subs){
 var def=REP_GROUPS[cat];
 if(!def)return [[title,subs.slice()]];
 var used={},out=def.map(function(g){
  var list=g[1].filter(function(x){return subs.indexOf(x)>=0});
  list.forEach(function(x){used[x]=1});return [g[0],list]})
  .filter(function(g){return g[1].length});
 var rest=subs.filter(function(x){return !used[x]});
 if(rest.length)out.push(["其他",rest]);
 return out.length?out:[[title,subs.slice()]]}
function repPickState(cat,title,subs,sub){
 if(!window._repPick)window._repPick={};
 if(!window._repPickData)window._repPickData={};
 window._repPickData[cat]={title:title,subs:subs.slice()};
 var groups=repGroupsFor(cat,title,subs);
 var st=window._repPick[cat];
 if(!st||!groups.some(function(g){return g[0]===st.group})){
  var cur=groups.filter(function(g){return g[1].indexOf(sub)>=0})[0]
   ||groups[0];
  st=window._repPick[cat]={group:cur[0],q:(st&&st.q)||""}}
 return {st:st,groups:groups}}
function repSubChipsHtml(cat){
 var data=window._repPickData[cat],subs=data.subs;
 var sub=repSubByCat[cat]||subs[0];
 var pk=repPickState(cat,data.title,subs,sub),st=pk.st;
 var q=(st.q||"").trim().toLowerCase();
 var favs=Array.isArray(S.repFavorites)?S.repFavorites:[];
 var groupOf=function(x){var g=pk.groups.filter(function(gr){
   return gr[1].indexOf(x)>=0})[0];return g?g[0]:""};
 var list=subs.filter(function(x){
  if(q)return x.toLowerCase().indexOf(q)>=0
   ||groupOf(x).toLowerCase().indexOf(q)>=0;
  return groupOf(x)===st.group});
 list=list.slice().sort(function(a,b){
  var fa=favs.indexOf(cat+":"+a)>=0?0:1,
      fb=favs.indexOf(cat+":"+b)>=0?0:1;
  return fa-fb||subs.indexOf(a)-subs.indexOf(b)});
 if(!list.length)return '<span class="muted">没有符合的报表</span>';
 return list.map(function(x){var on=sub===x;
   var fav=favs.indexOf(cat+":"+x)>=0;
   return '<span style="display:inline-flex;align-items:stretch">'
    +'<button data-act="rep-sub" data-cat="'+cat+'" data-v="'+esc(x)
    +'" style="padding:8px 6px 8px 14px;border-radius:999px 0 0 999px;cursor:pointer;font-size:16px;padding-top:10px;padding-bottom:10px;'
    +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")+';border-right:0;background:'+(on?"#d9b96f":"transparent")
    +';color:'+(on?"#1a1408":"inherit")+'">'+esc(x)
    +(q&&pk.groups.length>1?' <span style="opacity:.65">'+esc(groupOf(x))+"</span>":"")
    +"</button>"
    +'<button data-act="rep-fav" data-cat="'+cat+'" data-v="'+esc(x)
    +'" title="收藏到常用报表" style="padding:8px 10px 8px 2px;border-radius:0 999px 999px 0;cursor:pointer;font-size:16px;'
    +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")+';border-left:0;background:'+(on?"#d9b96f":"transparent")
    +';color:'+(fav?"#e8a13a":(on?"#1a1408":"inherit"))+'">'+(fav?"★":"☆")+"</button></span>"}).join("")}
function repPickToolsHtml(cat){
 var data=window._repPickData[cat];
 var sub=repSubByCat[cat]||data.subs[0];
 var pk=repPickState(cat,data.title,data.subs,sub),st=pk.st;
 return '<input type="search" placeholder="搜报表名" aria-label="搜报表名" value="'
  +esc(st.q||"")+'" oninput="repPickSearch(\''+escJs(cat)+'\',this.value)">'
  +(pk.groups.length>1?pk.groups.map(function(g){
    return '<button type="button" class="multi-cat'
     +(!st.q&&st.group===g[0]?" on":"")+'" data-g="'+esc(g[0])
     +'" onclick="repPickGroup(\''+escJs(cat)+'\',this.dataset.g)">'
     +esc(g[0])+"（"+g[1].length+"）</button>"}).join(""):"")}
function repPickRefresh(cat){
 var t=document.getElementById("repPickTools-"+cat);
 if(t){var q=t.querySelector("input[type=search]");
  var val=q?q.value:"",focus=document.activeElement===q;
  t.innerHTML=repPickToolsHtml(cat);
  var nq=t.querySelector("input[type=search]");
  if(nq){nq.value=val;if(focus){nq.focus();
   try{nq.setSelectionRange(val.length,val.length)}catch(e){}}}}
 var list=document.getElementById("repPickList-"+cat);
 if(list)list.innerHTML=repSubChipsHtml(cat)}
function repPickSearch(cat,v){var st=window._repPick[cat];
 if(st)st.q=v;
 var t=document.getElementById("repPickTools-"+cat);
 if(t)t.querySelectorAll(".multi-cat").forEach(function(b){
  b.classList.toggle("on",!v&&b.getAttribute("data-g")===st.group)});
 var list=document.getElementById("repPickList-"+cat);
 if(list)list.innerHTML=repSubChipsHtml(cat)}
function repPickGroup(cat,g){var st=window._repPick[cat];
 if(st){st.group=g;st.q=""}repPickRefresh(cat);toast("已切换到"+g+"分组")}
function repSectionHtml(cat,title,subs,extraTop){
 var sub=repSubByCat[cat]||subs[0];
 if(subs.indexOf(sub)<0){
  var _all=(cat==="biz"&&window._repCatsBiz)
   ?window._repCatsBiz.reduce(function(a,c){return a.concat(c[1])},[]):subs;
  if(_all.indexOf(sub)<0){console.warn("[rep] 无定义报表",cat,sub);sub=subs[0]}}
 if(!Array.isArray(S.repFavorites))S.repFavorites=[];
 var favs=S.repFavorites;
 var ordered=subs.slice().sort(function(a,b){
  var fa=favs.indexOf(cat+":"+a)>=0?0:1,fb=favs.indexOf(cat+":"+b)>=0?0:1;
  return fa-fb||subs.indexOf(a)-subs.indexOf(b)});
 var railCats=null;
 if(cat==="biz"&&window._repCatsBiz)
  railCats=window._repCatsBiz.map(function(c){
   return [c[0],c[1].map(function(x){return [x,x]})]});
 if(cat==="group"&&REP_GROUPS.group)
  railCats=REP_GROUPS.group.map(function(c){
   return [c[0],c[1].filter(function(x){
     return subs.indexOf(x)>=0}).map(function(x){return [x,x]})]})
   .filter(function(c){return c[1].length});
 var t=repBuildTable(cat,sub);
 var h=railCats?repRangeTabsHtml()
  :'<div class="card" id="repSec-'+cat+'">'
  +(cat==="stock"?"":'<h3>'+esc(title)+'</h3>')+repRangeTabsHtml();
 if(cat==="member"){
  h+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">'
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
 if(cat==="member")repPickState(cat,title,subs,sub);
 if(cat==="finance")repPickState(cat,title,subs,sub);
  if(cat!=="stock"&&cat!=="member"&&cat!=="finance"&&!railCats){repPickState(cat,title,subs,sub);
 h+='<div class="rep-pick-tools" id="repPickTools-'+cat+'">'
  +repPickToolsHtml(cat)+"</div>"
  +'<div id="repPickList-'+cat
  +'" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">'
  +repSubChipsHtml(cat)+"</div>"}
 h+=repFormal(cat+"-"+sub,sub,t.cols,t.rows,t.total,
  t.note||"");
 if(railCats)return '<div class="card" id="repSec-'+cat+'">'
  +'<div class="mod-layout">'
  +catRailHtml("rep:"+cat,railCats,sub,"rep-sub",cat==="biz"?window.__repCat:null)
  +'<div class="mod-main">'+(extraTop||"")+openTabsHtml("rep:"+cat,sub,"rep-sub")
  +h+"</div></div></div>";
 return h+"</div>"}
/* split-gpt: repDishAgg 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function memRepExtra(sub,ms,mbills,led,cur){
 function sum(rows,i){return rows.reduce(function(a,r){return a+(+r[i]||0)},0)}
 if(sub==="来源渠道吸粉表"){
  function srcKey(x){var k=String((x&&(x.source||x.channel))||"").trim();
   return k||"未填来源"}
  function isFan(k){return k!=="未填来源"&&!/手动添加|手动新增|手工/.test(k)}
  var m={};ms.forEach(function(x){
   var k=srcKey(x);
   if(!m[k])m[k]={n:0,fan:0,amt:0};
   m[k].n++;if(isFan(k))m[k].fan++});
  mbills.forEach(function(b){
   var mem=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
   var k=srcKey(mem);
   if(!m[k])m[k]={n:0,fan:0,amt:0};
   m[k].amt+=b.paid||0});
  var rows=Object.keys(m).map(function(k){
   return [k,m[k].n,m[k].fan,m[k].amt,m[k].n?m[k].amt/m[k].n:0]});
  return {cols:["来源渠道","会员数","吸粉会员数","会员消费金额","人均消费"],
   rows:rows,total:["累计",sum(rows,1),sum(rows,2),sum(rows,3),0],
   note:"按会员来源字段统计；没填来源标未填来源，手动添加不算吸粉。"}}
 if(sub==="会员卡年费记录表"){
  var rows=led.filter(function(x){return /年费|年卡|续卡/.test(x.type||"")})
   .map(function(x){
    var mem=S.members.filter(function(m){return m.id===x.memberId})[0];
    var _fee=Math.abs(x.amount||0);
    if(!_fee){var _fm=String(x.note||"").match(/续卡价\s*([0-9]+(?:\.[0-9]+)?)/);
     if(_fm)_fee=parseFloat(_fm[1])||0}
    return [x.time||"",mem?mem.name:(x.name||""),mem?mem.phone:(x.phone||""),x.type,
     _fee,x.note||""]});
  return {cols:["时间","会员","手机号","类型","年费金额","备注"],
   rows:rows,total:["累计","","","",sum(rows,4),""]}}
 if(sub==="会员日变动表"){
  var byDay={};
  function dayOf(d){byDay[d]=byDay[d]||{newN:0,paid:0,orders:0,bal:0,pts:0};
   return byDay[d]}
  ms.forEach(function(m){var d=String(m.joinedAt||"").slice(0,10);
   if(d&&repInRange(d))dayOf(d).newN++});
  mbills.forEach(function(b){var d=String(billBizDate(b)||b.date||"").slice(0,10);
   if(d&&repInRange(d)){var y=dayOf(d);y.paid+=b.paid||0;y.orders++}});
  led.forEach(function(x){var d=String(x.time||"").slice(0,10);
   if(d&&repInRange(d)){var y=dayOf(d);
    y.bal+=x.amount||0;y.pts+=x.points||0}});
  var rows=Object.keys(byDay).sort().map(function(d){
   var y=byDay[d];return [d,y.newN,y.orders,y.paid,y.bal,y.pts]});
  return {cols:["日期","新增会员","会员订单","会员实收金额","储值余额变动","积分变动"],
   rows:rows,total:["累计",sum(rows,1),sum(rows,2),sum(rows,3),sum(rows,4),sum(rows,5)],
   note:"会员实收按账单，储值/积分变动按会员流水，分开列不相加，避免同一笔重复计。"}}
 if(sub==="会员卡消费监控表"){
  var rows=mbills.slice().sort(function(a,b){
   return (b.paid||0)-(a.paid||0)}).map(function(b){
   var mem=S.members.filter(function(m){return m.phone===b.memberPhone})[0];
   return [b.date||"",b.id||"",mem?mem.name:"",b.memberPhone||"",
    b.method||"",b.paid||0,(b.paid||0)>=500?"大额消费":"正常"]});
  return {cols:["日期","单号","会员","手机号","支付方式","消费金额","监控"],
   rows:rows,total:["累计","","","","",sum(rows,5),
    rows.filter(function(r){return r[6]==="大额消费"}).length+" 笔大额"]}}
 if(sub==="开卡充值业绩表"){
  var m2={};
  led.filter(function(x){return /充值|开卡/.test(x.type||"")
    ||(/储值/.test(x.type||"")&&!/消费|抵扣|退款|调整/.test(x.type||"")&&(x.amount||0)>0)})
   .forEach(function(x){
    var k=x.by||x.operator||"门店";
    if(!m2[k])m2[k]={n:0,amt:0};
    m2[k].n++;m2[k].amt+=Math.abs(x.amount||0)});
  var rows=Object.keys(m2).map(function(k){
   return [k,m2[k].n,m2[k].amt]});
  return {cols:["经办人/门店","开卡充值笔数","充值业绩金额"],rows:rows,
   total:["累计",sum(rows,1),sum(rows,2)]}}
 if(sub==="优惠券订单抵用表"){
  var rows=cur.filter(function(b){
   return (+b.coupon||0)>0}).map(function(b){
   var mem=S.members.filter(function(x){return x.phone===b.memberPhone})[0];
   return [billBizDate(b)||b.date||"",b.id||"",
    mem?mem.name:(b.memberPhone||""),
    b.couponName||"优惠券",
    +b.coupon||0,b.paid||0]});
  return {cols:["日期","单号","会员","优惠券","抵用金额","实收金额"],
   rows:rows,total:["累计","","","",sum(rows,4),sum(rows,5)]}}
 return null}
