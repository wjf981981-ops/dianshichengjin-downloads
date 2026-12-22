/* split-deep2: modules/tables/10-home-reserve-delivery.js 第1542-2277行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function dlOrderModal(){
 ensureDelivery();
 var goods=dlCart.reduce(function(s,i){return s+i.price*i.qty},0);
 var prev={};
 ["dl-o-platform","dl-o-customer","dl-o-phone","dl-o-address",
  "dl-o-fee","dl-o-note"].forEach(function(id){
   var el=document.getElementById(id);if(el)prev[id]=el.value});
 showModal("<h2>手工录外卖单</h2>"
  +'<div class="mp-form">'
  +'<label class="f"><span>平台</span><select id="dl-o-platform" aria-label="外卖平台">'
  +DL_PLATFORMS.concat((S.delivery.self&&S.delivery.self.on)
     ?[["self","自营外卖"]]:[]).map(function(p){
    return '<option value="'+p[0]+'"'
     +(prev["dl-o-platform"]===p[0]?" selected":"")+">"+p[1]+"</option>"}).join("")
  +"</select></label>"
  +'<label class="f"><span>客人姓名</span><input id="dl-o-customer" aria-label="客人姓名" value="'
  +esc(prev["dl-o-customer"]||"")+'"></label>'
  +'<label class="f"><span>客人手机号</span><input id="dl-o-phone" aria-label="客人手机号" value="'
  +esc(prev["dl-o-phone"]||"")+'"></label>'
  +'<label class="f wide"><span>送餐地址</span><input id="dl-o-address" aria-label="送餐地址" value="'
  +esc(prev["dl-o-address"]||"")+'"></label></div>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">'
  +'<select id="dl-o-dish" aria-label="外卖菜品" style="min-width:200px">'
  +S.dishes.filter(function(d){return d.deliveryOn!==false}).map(function(d){
    var dp=d.deliveryPrice!=null?d.deliveryPrice:d.price;
    return '<option value="'+d.id+'">'+esc(d.name)+" · "+esc(d.cat)
     +" · "+money(dp)+"</option>"}).join("")
  +"</select>"
  +'<input id="dl-o-qty" type="number" min="1" value="1" aria-label="数量" style="width:80px">'
  +'<button class="btn pri" data-act="dl-cart-add">加入订单</button></div>'
  +(dlCart.length?dlCart.map(function(i,idx){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(i.name)
      +" ×"+i.qty+'</b><div class="muted">'+money(i.price)+" / 份</div></div>"
      +'<span class="money">'+money(i.price*i.qty)+"</span>"
      +'<button class="mini red" data-act="dl-cart-del" data-id="'+idx+'">删</button></div>'}).join("")
   :'<p class="muted">还没加菜，选菜品点「加入订单」</p>')
  +'<div class="mp-form" style="margin-top:10px">'
  +'<label class="f"><span>配送费（元）</span><input id="dl-o-fee" type="number" step="0.5" min="0" aria-label="配送费" value="'
  +esc(prev["dl-o-fee"]||"3")+'"></label>'
  +'<label class="f wide"><span>备注</span><input id="dl-o-note" aria-label="订单备注" value="'
  +esc(prev["dl-o-note"]||"")+'" placeholder="少辣 / 不要香菜"></label></div>'
  +'<p style="font-size:18px">菜品合计 <b class="money">'+money(goods)+"</b></p>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="dl-order-save">保存订单 · 待接单</button></div>',true)}
function dlFindOrder(id){
 ensureDelivery();
 return S.delivery.orders.filter(function(o){return o.id===id})[0]}
/* 预订补深：防撞单查重/客情画像/AI提醒/爽约风险/价值分层/自动分配/
   不重叠/离职回收/服务等级/任务流/闲钟邀约/远期宴会/宴会全流程/联动收银 */
/* ---------- 预订冲突统一口径：桌台 × 占用时段 ----------
   普通单默认占用120分钟、宴会180分钟（reserveCfg 可配 durationMin/
   banquetDurationMin）；宴会与普通单同一张表按区间重叠防撞，
   新增/宴会/改期/查重/候补分桌全部走 resClash 一套口径。 */
function resTimeMin(t){
 var a=String(t||"").split(":");return (+a[0]||0)*60+(+a[1]||0)}
function resMealPeriod(t){
 var m=resTimeMin(t);return m<630?"早市":m<900?"午市":"晚市"}
function resIsBanquet(r){
 return !!r&&((r.banquet&&r.banquet!=="散客")||r.source==="宴会预订")}
function resDurationMin(r){
 if(r&&r.durationMin>0)return r.durationMin;
 var cfg=S.reserveCfg||{};
 return resIsBanquet(r)?(cfg.banquetDurationMin||180):(cfg.durationMin||120)}
function resOccupy(r){
 var st=resTimeMin(r&&r.time);
 return{start:st,end:st+resDurationMin(r),period:resMealPeriod(r&&r.time)}}
function resOverlap(a,b){
 if(!a||!b||a.date!==b.date||!a.table||a.table!==b.table)return false;
 var x=resOccupy(a),y=resOccupy(b);
 return x.start<y.end&&y.start<x.end}
function resClash(date,time,table,banquet,excludeId){
 var cand={date:date,time:time,table:table,banquet:banquet||"散客"};
 return (S.reservations||[]).filter(function(x){
  return x.id!==excludeId
   &&(x.status==="待到店"||x.status==="已到店")
   &&resOverlap(cand,x)})[0]||null}
function resConflicts(){
 var out=[],list=resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"});
 for(var i=0;i<list.length;i++)for(var j=i+1;j<list.length;j++){
  var a=list[i],b=list[j];
  if(a.date!==b.date)continue;
  var ta=resTimeMin(a.time),tb=resTimeMin(b.time);
  if(resOverlap(a,b))
   out.push({type:"撞单",text:a.date+" "+a.table+"（"+resMealPeriod(a.time)
    +"）："+a.name+" "+a.time+" 占用"+resDurationMin(a)+"分钟 与 "
    +b.name+" "+b.time+" 占用"+resDurationMin(b)+"分钟 重叠"});
  else if(a.phone&&a.phone===b.phone&&Math.abs(ta-tb)<180)
   out.push({type:"重复预订",text:a.date+" "+a.name+" "+a.phone
    +" 同日两单："+a.time+" "+a.table+" / "+b.time+" "+b.table})}
 var seen={};
 resScope(S.custFiles,"owner").forEach(function(c){
  if(!c.phone||c.phone.indexOf("*")>=0)return;
  if(seen[c.phone]&&seen[c.phone].owner!==c.owner)
   out.push({type:"客户重叠",text:c.name+" "+c.phone+" 同时归属 "
    +seen[c.phone].owner+" 和 "+c.owner});
  else seen[c.phone]=c});
 return out}
function custValueTier(c){
 var score=(c.totalSpent||0)/100+(c.visitCount||0)*3+(c.credit||90)/5
  -(c.noShow||0)*20-(c.cancelCount||0)*5;
 if(c.level==="高价值"||score>=160)return["S级·高价值",Math.round(score)];
 if(c.level==="重要"||score>=90)return["A级·重要",Math.round(score)];
 if(score>=45)return["B级·普通",Math.round(score)];
 return["C级·待培育",Math.round(score)]}
function resNoShowRisk(r){
 var c=custByPhoneOrName(r.phone,r.name);
 var risk=10;
 if(!c)risk+=15;
 else{risk+=(c.noShow||0)*25+(c.cancelCount||0)*10;
  risk+=Math.max(0,90-(c.credit||90));
  if(c.level==="高价值")risk-=10}
 if(!r.deposit||r.depositStatus==="未收")risk+=15;
 if(r.source==="美团"||r.source==="抖音")risk+=5;
 risk=Math.max(2,Math.min(95,risk));
 return risk}
function resServiceLevel(r){
 var c=custByPhoneOrName(r.phone,r.name);
 var tier=c?custValueTier(c)[0]:"B级·普通";
 if(tier.indexOf("S级")===0||r.banquet==="婚宴"||r.people>=10)
  return["店长接待","包间优先·专人服务·提前布置"];
 if(tier.indexOf("A级")===0||r.banquet!=="散客")
  return["主管接待","优先选桌·菜品预留·生日/宴会布置"];
 return["服务员接待","标准接待·偏好提醒"]}
var RES_FLOW=["待确认","已确认","菜单确认","布置准备","到店接待","回访完成"];
function __fsc107644(__fsL107643){
ensureReserveCfg();
__fsL107643.conflicts=(resConflicts());
__fsL107643.pending=(resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1}));
__fsL107643.far=(__fsL107643.pending.filter(function(r){return r.date>resDateOffset(30)}));
__fsL107643.tiers=({"S级·高价值":0,"A级·重要":0,"B级·普通":0,"C级·待培育":0});
resScope(S.custFiles,"owner").forEach(function(c){__fsL107643.tiers[custValueTier(c)[0]]++});
__fsL107643.ai=([]);
resScope(S.custFiles,"owner").forEach(function(c){
  var tier=custValueTier(c);
  if(c.anniversary){
   var p=c.anniversary.split("-");
   var ann=new Date(new Date().getFullYear(),parseInt(p[0],10)-1,parseInt(p[1],10));
   var diff=Math.ceil((ann-new Date())/86400000);
   if(diff>=0&&diff<=14)__fsL107643.ai.push(c.name+" 纪念日/生日 "+c.anniversary+"（"+diff
    +"天后），"+tier[0]+"，建议"+c.owner+"提前邀约订包间")}
  if(c.lastVisit){
   var gap=Math.floor((new Date()-new Date(c.lastVisit))/86400000);
   if(tier[0].indexOf("S级")===0&&gap>=10)
    __fsL107643.ai.push(c.name+" "+gap+"天未到店，累计消费"+money(c.totalSpent)
     +"，偏好"+(c.pref||"—")+"，建议闲钟邀约")}
  if((c.noShow||0)>=1)__fsL107643.ai.push(c.name+" 爽约"+c.noShow+"次信用"+c.credit
   +"分，下次订座先收押金并电话确认")});
__fsL107643.pending.slice(0,8).forEach(function(r){
  var risk=resNoShowRisk(r);
  if(risk>=45)__fsL107643.ai.push(r.date+" "+r.time+" "+r.name+" 爽约风险"+risk
   +"%，建议收押金+提前2小时电话确认")});
__fsL107643.cust=('<div class="row" style="flex-wrap:wrap;margin-top:12px">'
  +'<button class="btn teal" data-act="res-idle-invite-all">闲钟邀约高价值客</button></div>');
__fsL107643.banq=('<div class="row" style="flex-wrap:wrap;margin-top:12px">'
  +'<button class="btn" data-act="res-flow-gen">生成宴会任务流</button></div>');
__fsL107643.sales=('<div class="row" style="flex-wrap:wrap;margin-top:12px">'
  +'<button class="btn" data-act="res-auto-assign">自动分配销售（不重叠）</button></div>');
__fsL107643.cust+='<h3 style="margin-top:18px">AI客情提醒</h3>'
  +(__fsL107643.ai.length?__fsL107643.ai.slice(0,12).map(function(x){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +esc(x)+"</div>"}).join("")
    :'<p class="muted">暂无提醒</p>');
}
function __fsc107645(__fsL107643){
__fsL107643.cust+='<h3 style="margin-top:18px">客户价值分层 · 客情画像</h3>'
  +'<p class="muted">S级 '+__fsL107643.tiers["S级·高价值"]+" · A级 "+__fsL107643.tiers["A级·重要"]
  +" · B级 "+__fsL107643.tiers["B级·普通"]+" · C级 "+__fsL107643.tiers["C级·待培育"]+"</p>"
  +'<div style="overflow-x:auto"><table><tr><th>客户</th><th>分层/价值分</th>'
  +"<th>标签</th><th>偏好/忌口</th><th>纪念日</th><th>归属销售</th><th>服务等级</th></tr>"
  +resScope(S.custFiles,"owner").slice().sort(function(a,b){
     return custValueTier(b)[1]-custValueTier(a)[1]}).slice(0,15).map(function(c){
    var t=custValueTier(c);
    return "<tr><td><b>"+esc(c.name)+"</b><div class=\"muted\">"+esc(maskPhone(c.phone))
     +"</div></td><td>"+esc(t[0])+" · "+t[1]+"分</td><td>"+esc(c.tags||"—")
     +"</td><td>"+esc(c.pref||"—")+" / "+esc(c.taboo||"—")+"</td><td>"
     +esc(c.anniversary||"—")+"</td><td>"+esc(c.owner)+"</td><td>"
     +(t[0].indexOf("S级")===0?"店长接待":t[0].indexOf("A级")===0?"主管接待":"服务员接待")
     +"</td></tr>"}).join("")+"</table></div>";
__fsL107643.banq+='<h3 style="margin-top:18px">待到店预订 · 爽约风险 / 服务等级 / 宴会流程</h3>'
  +(__fsL107643.pending.length?'<div style="overflow-x:auto"><table><tr><th>预订</th><th>爽约风险</th>'
   +"<th>服务等级匹配</th><th>宴会流程</th><th>预点菜/押金/签单</th><th>操作</th></tr>"
   +__fsL107643.pending.slice(0,15).map(function(r){
     var risk=resNoShowRisk(r),svc=resServiceLevel(r);
     var flow=r.flow||"待确认";
     return "<tr><td><b>"+esc(r.name)+"</b> "+esc(r.date)+" "+esc(r.time)
      +"<div class=\"muted\">"+esc(r.table)+" · "+r.people+"人 · "+esc(r.banquet)
      +" · 销售 "+esc(r.sales)+"</div></td>"
      +'<td><span class="badge '+(risk>=45?"b-risk":risk>=25?"b-res":"b-ok")+'">'
      +risk+"%</span></td><td>"+esc(svc[0])+"<div class=\"muted\">"+esc(svc[1])
      +"</div></td><td>"+esc(flow)+"</td><td>"
      +(r.preOrder?"预点 "+money(r.preAmount):"未预点")+" · 押金 "
      +(r.deposit?money(r.deposit)+esc(r.depositStatus):"未收")
      +(r.signUnit?" · 签单 "+esc(r.signUnit):"")+"</td><td>"
      +'<button class="mini" data-act="res-flow-next" data-id="'+r.id+'">推进流程</button>'
      +'<button class="mini" data-act="reserve-arrive" data-id="'+r.id+'">到店开台结账</button>'
      +"</td></tr>"}).join("")+"</table></div>"
   :'<p class="muted">暂无待到店预订</p>');
__fsL107643.banq+='<h3 style="margin-top:18px">远期宴会（30天后）</h3>'
  +(__fsL107643.far.length?__fsL107643.far.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+esc(r.date)+" "+esc(r.name)+"</b>"+esc(r.banquet)+" · "+esc(r.table)
      +" · "+r.people+"人 · 预估"+money(r.estAmount)+" · 销售"+esc(r.sales)
      +'<span class="grow"></span><button class="mini" data-act="res-far-task" data-id="'
      +r.id+'">生成跟进任务</button></div>'}).join("")
   :'<p class="muted">暂无远期宴会，新增预订选30天后日期即进入远期宴会跟进。</p>');
return {__r:1,v:({cust:__fsL107643.cust+resLostHtml(),banq:__fsL107643.banq,sales:__fsL107643.sales,channel:resChannelHtml(),wait:resWaitlistHtml()})};
}
function resDeepParts(){var __fsL107643={__this:this,__args:arguments};var __hs=[__fsc107644,__fsc107645];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107643);if(__o&&__o.__r)return __o.v}}
/* 预订再补：全渠道汇总/自动分桌/候补/改期/定金退款/宴会合同/回访/流失挽回 */
function resChannelHtml(){
 var map={};
 resScope(S.reservations,"sales").forEach(function(r){
  if(r.status==="已取消")return;
  var m=map[r.source]=map[r.source]||{n:0,arrived:0,noshow:0,amt:0,deposit:0};
  m.n++;m.amt+=r.estAmount||0;
  if(r.status==="已到店")m.arrived++;
  if(r.status==="爽约")m.noshow++;
  if(r.depositStatus==="已收"||r.depositStatus==="抵扣")m.deposit+=r.deposit||0});
 var keys=Object.keys(map).sort(function(a,b){return map[b].n-map[a].n});
 return '<h3 style="margin-top:18px">全渠道汇总</h3>'
  +(keys.length?'<div style="overflow-x:auto"><table><tr><th>渠道</th><th>预订</th>'
   +"<th>到店</th><th>爽约</th><th>预估营收</th><th>押金已收</th></tr>"
   +keys.map(function(k){var m=map[k];
     return "<tr><td><b>"+esc(k)+"</b></td><td>"+m.n+"</td><td>"+m.arrived
      +"</td><td>"+m.noshow+"</td><td>"+money(m.amt)+"</td><td>"
      +money(m.deposit)+"</td></tr>"}).join("")+"</table></div>"
   :'<p class="muted">暂无渠道数据</p>')}
function resWaitlistHtml(){
 if(!Array.isArray(S.resWaitlist))S.resWaitlist=[];
 return '<h3 style="margin-top:18px">候补名单（'+resScope(S.resWaitlist,"owner").length+'）</h3>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<input id="wl-name" placeholder="客人姓名" aria-label="候补姓名">'
  +'<input id="wl-phone" placeholder="手机号" aria-label="候补手机号">'
  +'<input id="wl-date" type="date" value="'+esc(resDate)+'" aria-label="候补日期">'
  +'<input id="wl-time" type="time" value="18:30" aria-label="候补时间">'
  +'<input id="wl-people" type="number" value="4" min="1" style="width:90px" aria-label="候补人数">'
  +'<button class="btn pri" data-act="res-wait-add">加入候补</button></div>'
  +(resScope(S.resWaitlist,"owner").length?resScope(S.resWaitlist,"owner").map(function(w,i){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+(i+1)+". "+esc(w.name)+"</b>"+esc(maskPhone(w.phone))+" · "+esc(w.date)+" "
      +esc(w.time)+" · "+w.people+"人"
      +'<span class="grow"></span>'
      +'<button class="mini" data-act="res-wait-promote" data-id="'+w.id+'">有空桌转预订</button>'
      +'<button class="mini red" data-act="res-wait-del" data-id="'+w.id+'">删除</button></div>'}).join("")
   :'<p class="muted">暂无候补，包间订满时把客人加进来，有退订自动优先。</p>')}
function resLostHtml(){
 var lost=resScope(S.custFiles,"owner").filter(function(c){
  if(!c.lastVisit)return false;
  var gap=Math.floor((new Date()-new Date(c.lastVisit))/86400000);
  return gap>=30&&custRiskLabel(c)[0]!=="黑名单"});
 return '<h3 style="margin-top:18px">流失挽回（30天未到店 '+lost.length+' 位）</h3>'
  +(lost.length?lost.slice(0,12).map(function(c){
     var gap=Math.floor((new Date()-new Date(c.lastVisit))/86400000);
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+esc(c.name)+"</b>"+esc(custValueTier(c)[0])+" · "+gap+"天未到店 · 累计"
      +money(c.totalSpent)+" · 归属"+esc(c.owner)
      +'<span class="grow"></span>'
      +'<button class="mini" data-act="cust-sms" data-id="'+c.id+'">发挽回短信</button>'
      +'<button class="mini" data-act="cust-follow" data-id="'+c.id+'">回访任务</button></div>'}).join("")
   :'<p class="muted">暂无流失客户</p>')}
function resContractText(r){
 return "宴会预订合同\n甲方（客人）："+r.name+" "+(r.phone||"")
  +"\n乙方（门店）："+(S.store.name||"本店")+(S.store.phone?" "+S.store.phone:"")
  +"\n宴会类型："+r.banquet+"\n日期时间："+r.date+" "+r.time
  +"\n桌位人数："+r.table+" · "+r.people+"人"
  +"\n预点菜："+(r.preOrder||"到店点菜")+(r.preAmount?"（"+money(r.preAmount)+"）":"")
  +"\n预估消费："+money(r.estAmount)
  +"\n定金/押金："+(r.deposit?money(r.deposit)+"（"+r.depositStatus+"）":"未收")
  +(r.signUnit?"\n签单单位："+r.signUnit:"")
  +"\n订台销售："+r.sales
  +"\n约定：提前"+(S.reserveCfg.cancelFreeHours||4)
  +"小时取消可退定金；爽约未到店定金不退；到店定金抵扣消费。"
  +"\n备注："+(r.note||"无")+"\n甲方签字：______  乙方签字：______  日期："+today()}
/* 销售经理工作台（预订模块显眼入口）：名下客户/预订/宴会/跟进/业绩提成/
   排行/任务/邀约/回访/离职回收；销售经理登录只能看自己 */
var salesMgrSel="";
function salesMgrCurrent(){
 var role="";try{role=currentRoleName()}catch(e){}
 if(role==="销售经理"){
  var me="";try{me=loginPersonName()}catch(e){}
  return me||salesMgrSel||salesManagers()[0]||""}
 return salesMgrSel||salesManagers()[0]||""}
function salesMgrLockedMe(){var role="";try{role=currentRoleName()}catch(e){}
 return role==="销售经理"?salesMgrCurrent():""}
function resScope(list,field){var me=salesMgrLockedMe();
 if(!me)return list||[];
 return (list||[]).filter(function(x){return x&&x[field]===me})}
function resScopeNamed(list,field){var me=salesMgrLockedMe();
 if(!me)return list||[];var names={};
 (S.custFiles||[]).forEach(function(c){if(c.owner===me)names[c.name]=1});
 (S.reservations||[]).forEach(function(r){if(r.sales===me)names[r.name]=1});
 return (list||[]).filter(function(x){return x&&names[x[field]]})}
function salesMgrHtml(){
 ensureReserveCfg();
 var role="";try{role=currentRoleName()}catch(e){}
 var locked=role==="销售经理";
 var me=salesMgrCurrent();
 var st=salesStats(me);
 var myCust=S.custFiles.filter(function(c){return c.owner===me});
 var myRes=S.reservations.filter(function(r){return r.sales===me})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1});
 var myBanquet=myRes.filter(function(r){
  return r.banquet&&r.banquet!=="散客"&&r.status==="待到店"});
 var myTasks=S.reserveTasks.filter(function(t){return t.owner===me});
 var myInvites=(S.inviteLogs||[]).filter(function(x){return x.by===me});
 var rank=salesStaffList().map(salesStats)
  .sort(function(a,b){return b.bookAmt-a.bookAmt});
 var h='<div class="card res-sec" id="resSalesMgr" style="border:2px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:20px">销售经理工作台</h3>'
  +(locked?'<span class="badge b-res">只能看自己：'+esc(me)+"</span>":"")
  +'<span class="grow"></span>'
  +(locked?"":'<label>销售经理 <select id="sm-sel" aria-label="选择销售经理">'
    +salesManagers().map(function(n){
      return '<option'+(n===me?" selected":"")+">"+esc(n)+"</option>"}).join("")
    +'</select></label><button class="btn pri" data-act="sm-switch">切换查看</button>')
  +(locked?"":'<button class="btn" data-act="go-people">人员职务配置</button>')+"</div>"
  +(locked&&salesManagers().indexOf(me)<0
    ?'<p class="muted">当前登录人「'+esc(me)+'」不在销售经理名单里，名下客户/业绩为空；请店长在人员里把你的职务设为销售经理，或用销售经理账号登录。</p>':"")
  +'<div class="kpi" style="margin-top:14px">'
  +'<div class="card"><div class="l">名下客户</div><div class="v">'+myCust.length+' 位</div></div>'
  +'<div class="card"><div class="l">待到店预订</div><div class="v">'+st.pending+' 单</div></div>'
  +'<div class="card"><div class="l">待办宴会</div><div class="v">'+myBanquet.length+' 场</div></div>'
  +'<div class="card"><div class="l">订台额/目标</div><div class="v">'+money(st.bookAmt)
  +'</div><div class="s">目标 '+money(st.target)+" · "+st.rate+"%</div></div>"
  +'<div class="card"><div class="l">预估提成</div><div class="v">'+money(st.commission)
  +'</div><div class="s">提成率 '+S.reserveCfg.commissionRate+"%</div></div>"
  +'<div class="card"><div class="l">任务完成</div><div class="v">'+st.tasksDone+"/"+st.tasksAll+'</div></div></div>'
  +'<div class="row" style="flex-wrap:wrap">'
  +'<button class="btn pri" data-act="sm-invite">邀约名下客户</button>'
  +'<button class="btn" data-act="sm-follow">生成回访任务</button>'
  +'<button class="btn danger" data-act="sm-reclaim">离职回收（转出名下）</button>'
  +'<label>月目标 <input id="sm-target" type="number" min="0" value="'+st.target
  +'" style="width:120px" aria-label="销售月目标"></label>'
  +'<button class="btn pri" data-act="sm-target-save">保存月目标</button></div>'+resDeepParts().sales;
 h+='<h3 style="margin-top:18px">名下客户</h3>'
  +(myCust.length?'<div style="overflow-x:auto"><table><tr><th>客户</th><th>分层</th>'
   +"<th>标签/偏好</th><th>纪念日</th><th>累计消费</th><th>最近到店</th><th>操作</th></tr>"
   +myCust.map(function(c){
     return "<tr><td><b>"+esc(c.name)+"</b><div class=\"muted\">"+esc(maskPhone(c.phone))
      +"</div></td><td>"+esc(custValueTier(c)[0])+"</td><td>"+esc(c.tags||"—")
      +" / "+esc(c.pref||"—")+"</td><td>"+esc(c.anniversary||"—")+"</td><td>"
      +money(c.totalSpent)+"</td><td>"+esc(c.lastVisit||"—")+"</td><td>"
      +'<button class="mini" data-act="cust-book" data-id="'+c.id+'">订座</button>'
      +'<button class="mini" data-act="cust-sms" data-id="'+c.id+'">邀约短信</button>'
      +'<button class="mini" data-act="cust-follow" data-id="'+c.id+'">回访</button>'
      +"</td></tr>"}).join("")+"</table></div>"
   :'<p class="muted">名下暂无客户，自动分配销售可把客户分过来。</p>');
 h+='<h3 style="margin-top:18px">名下预订 / 宴会</h3>'
  +(myRes.length?myRes.slice(0,15).map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+esc(r.date)+" "+esc(r.time)+" "+esc(r.name)+"</b>"+esc(r.banquet)
      +" · "+esc(r.table)+" · "+r.people+"人 · 预估"+money(r.estAmount)
      +" · "+esc(r.status)+(r.flow?" · "+esc(r.flow):"")
      +'<span class="grow"></span>'
      +(r.status==="待到店"
        ?'<button class="mini" data-act="reserve-invite" data-id="'+r.id+'">邀请函</button>'
         +'<button class="mini" data-act="res-flow-next" data-id="'+r.id+'">推进流程</button>':"")
      +"</div>"}).join("")
   :'<p class="muted">名下暂无预订</p>');
 h+='<h3 style="margin-top:18px">跟进任务 / 邀约记录</h3>'
  +(myTasks.length?myTasks.slice(0,10).map(function(t){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +(t.done?"✓ ":"")+esc(t.title)+'<span class="muted">'+esc(t.type)+" · 截止"
      +esc(t.due)+"</span>"
      +(t.done?"":'<span class="grow"></span><button class="mini" data-act="task-done" data-id="'
        +t.id+'">完成</button>')+"</div>"}).join("")
   :'<p class="muted">暂无任务</p>')
  +(myInvites.length?'<p class="muted">邀约记录：'+myInvites.slice(0,6).map(function(x){
     return esc(x.cust)+" "+esc(x.event)+" "+esc(x.status)}).join("；")+"</p>":"");
 h+='<h3 style="margin-top:18px">业绩提成排行</h3>'
  +'<div style="overflow-x:auto"><table><tr><th>名次</th><th>销售</th><th>订台额</th>'
  +"<th>到店营收</th><th>名下客户</th><th>预估提成</th></tr>"
  +(locked?rank.filter(function(x){return x.name===me}):rank).map(function(x,i){
    return "<tr"+(x.name===me?' style="font-weight:700"':"")+"><td>"+(i+1)
     +"</td><td>"+esc(x.name)+(x.name===me?"（我）":"")+"</td><td>"+money(x.bookAmt)
     +"</td><td>"+money(x.arrivedAmt)+"</td><td>"+x.custs+"</td><td>"
     +money(x.commission)+"</td></tr>"}).join("")+"</table></div>";
 return h+"</div>"}
/* 预订菜单顺序：直接拖动换位/长按置顶，S.reserveMenuOrder 持久化 */
var RES_MENU_DEF=[["resMap","前台迎宾"],["resCal","日历"],["resNew","新增预订"],["resList","预订列表"],
 ["resRemind","客情提醒"],["resCust","客户档案"],["resMoney","押金签单"],["resSalesMgr","销售经理"],["resSales","销售业绩"],
 ["resTask","任务中心"],["resRisk","客户风控"],["resIdle","闲钟空档"],["resConflict","防撞单"],["resInvite","邀请函"],
 ["resCall","来电记录"],["resBanquetBook","宴会预订"],["resBanquetMenu","宴会菜单"],["resBanquetSched","宴会排期"],["resBanquetFollow","宴会跟进"], ["resSms","短信队列"],["resReport","预订报表"],
 ["resTableCfg","桌台设置"],["resCfg","预订设置"]];
function resMenuOrder(){
 var ids=RES_MENU_DEF.map(function(t){return t[0]});
 var cur=Array.isArray(S.reserveMenuOrder)?S.reserveMenuOrder.filter(function(id){return ids.indexOf(id)>=0}):[];
 ids.forEach(function(id){if(cur.indexOf(id)<0)cur.push(id)});
 var _fi=cur.indexOf("resMap");if(_fi>0){cur.splice(_fi,1);cur.unshift("resMap")}
 var _ci=cur.indexOf("resCal");if(_ci>1){cur.splice(_ci,1);cur.splice(1,0,"resCal")}/* 日历固定在前台迎宾下面 */
 S.reserveMenuOrder=cur;return cur}
function resMenuSetOrder(ids){
 var all=RES_MENU_DEF.map(function(t){return t[0]});
 var o=(ids||[]).filter(function(id){return all.indexOf(id)>=0});
 all.forEach(function(id){if(o.indexOf(id)<0)o.push(id)});
 S.reserveMenuOrder=o;flushSave();render()}
function conflictHtml(){
 var list=resConflicts();
 return '<div class="card res-sec" id="resConflict"><h3>防撞单（冲突 '
  +list.length+' 处）</h3>'
  +'<p class="muted">同桌台按占用时段防撞（普通单120分钟、宴会180分钟，宴会与普通单同表）；同客人同日重复预订、客户归属重叠都在这里查；新增、宴会、改期重叠直接拦截。</p>'
  +(list.length?list.map(function(x){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +'<span class="badge b-risk">'+esc(x.type)+"</span>"+esc(x.text)+"</div>"}).join("")
    :'<p class="muted">没有撞单、重复预订和客户重叠。</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="res-deep-dup">重新查重</button></div></div>'}
function banquetList(){
 return resScope(S.reservations,"sales").filter(function(r){
  return r.status!=="已取消"&&(r.banquet&&r.banquet!=="散客"||r.people>=10)})
  .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})}

/* 宴会点菜：整桌起叫为主，单菜可单独改；一键所有桌台起叫 */
function bqDraft(){if(!window._bq)window._bq={id:null,cat:"",tables:10,serve:"18:00",
 call:{mode:"after",mins:10,clock:"18:10"},items:{},timing:{}};return window._bq}
function bqAddMins(t,m){var p=String(t||"18:00").split(":");var v=(parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0)+(parseInt(m,10)||0);
 v=((v%1440)+1440)%1440;return ("0"+Math.floor(v/60)).slice(-2)+":"+("0"+(v%60)).slice(-2)}
function bqCallTime(timing,serve){if(!timing)return serve;
 if(timing.mode==="at")return serve;
 if(timing.mode==="clock")return timing.clock||serve;
 return bqAddMins(serve,timing.mins)}
function bqTimingLabel(timing,serve){if(!timing)return "开席时 "+serve;
 if(timing.mode==="at")return "开席时 "+serve;
 if(timing.mode==="clock")return "指定 "+(timing.clock||serve);
 return "开席后"+(parseInt(timing.mins,10)||0)+"分钟 "+bqAddMins(serve,timing.mins)}
function bqPerTable(d){var t=0;Object.keys(d.items).forEach(function(id){
 var dish=dishById(id);if(dish)t+=dish.price*d.items[id]});return Math.round(t*100)/100}
function bqCaptureForm(){var d=bqDraft();d.form=d.form||{};
 ["name","phone","date","time","type","table","people","deposit"].forEach(function(k){
  var el=document.getElementById("bq-"+k);if(el)d.form[k]=el.value})}
function bqFormVal(k,def){var d=bqDraft();return esc(d.form&&d.form[k]!=null?d.form[k]:def)}
function bqField(k,v){bqCaptureForm();var d=bqDraft();
 if(k==="tables")d.tables=Math.max(1,parseInt(v,10)||1);
 else if(k==="serve")d.serve=v||"18:00";
 else if(k==="callMode")d.call.mode=v;
 else if(k==="callMins")d.call.mins=Math.max(0,parseInt(v,10)||0);
 else if(k==="callClock")d.call.clock=v||d.serve;
 render()}
/* split-gpt: bqDishTiming 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function bqMenuOf(r){return r&&r.banquetMenu&&r.banquetMenu.items&&r.banquetMenu.items.length?r.banquetMenu:null}
function bqMenuText(r){var m=bqMenuOf(r);if(!m)return esc(r.preOrder||"未定菜单");
 return m.items.map(function(it){return esc(it.name)+"×"+it.qty
  +"（起叫 "+esc(it.callTime)+"）"}).join("、")
  +"<div class=\"muted\">每桌 "+money(m.perTable)+" × "+m.tables+"桌 = "+money(m.total)
  +" · 开席 "+esc(m.serve)+" · 整桌起叫 "+esc(bqTimingLabel(m.call,m.serve))+"</div>"
  +(m.calledAt?"<div><span class=\"badge b-ok\">已起叫 "+esc(m.calledAt)
   +" · "+m.tables+"桌全起叫</span></div>":"")}
function bqApplyTo(r){var d=bqDraft();var items=Object.keys(d.items).map(function(id){
  var dish=dishById(id);if(!dish)return null;
  var t=d.timing[id]||null;
  return {id:id,name:dish.name,price:dish.price,qty:d.items[id],timing:t,
   callTime:bqCallTime(t||d.call,d.serve)}}).filter(Boolean);
 var per=bqPerTable(d),total=Math.round(per*d.tables*100)/100;
 var old=bqMenuOf(r);
 r.banquetMenu={tables:d.tables,serve:d.serve,call:{mode:d.call.mode,mins:d.call.mins,clock:d.call.clock},
  items:items,perTable:per,total:total,
  calledAt:old?old.calledAt||"":"",calledTables:old?old.calledTables||0:0};
 r.preOrder=items.map(function(it){return it.name+"×"+it.qty+"（起叫"+it.callTime+"）"}).join("、");
 r.preAmount=total;r.estAmount=total;return r.banquetMenu}
function bqTimingCtl(prefix,timing,serve,allowTable){
 var mode=timing?timing.mode:(allowTable?"table":"after");
 var mins=timing?timing.mins:10,clock=timing?timing.clock:bqAddMins(serve,10);
 var on=allowTable?("bqDishTiming('"+prefix+"','mode',this.value)")
  :"bqField('callMode',this.value)";
 var onM=allowTable?("bqDishTiming('"+prefix+"','mins',this.value)")
  :"bqField('callMins',this.value)";
 var onC=allowTable?("bqDishTiming('"+prefix+"','clock',this.value)")
  :"bqField('callClock',this.value)";
 var h='<select onchange="'+on+'" aria-label="起叫方式">'
  +(allowTable?'<option value="table"'+(mode==="table"?" selected":"")+'>跟整桌</option>':"")
  +'<option value="at"'+(mode==="at"?" selected":"")+'>开席时</option>'
  +'<option value="after"'+(mode==="after"?" selected":"")+'>开席后分钟</option>'
  +'<option value="clock"'+(mode==="clock"?" selected":"")+'>指定钟点</option></select>';
 if(mode==="after")h+=' <select onchange="'+onM+'" aria-label="开席后分钟">'
  +[0,5,10,15,20,30,45,60,90,120].map(function(m){
    return '<option value="'+m+'"'+(m===mins?" selected":"")+'>'+m+'分钟</option>'}).join("")
  +'</select> <input type="number" min="0" value="'+mins+'" style="width:76px" onchange="'+onM+'" aria-label="分钟数">';
 if(mode==="clock")h+=' <input type="time" value="'+esc(clock)+'" onchange="'+onC+'" aria-label="起叫钟点">';
 return h}
function bqOrderHtml(){var d=bqDraft();
 var cats=[];S.dishes.forEach(function(x){if(cats.indexOf(x.cat)<0)cats.push(x.cat)});
 var per=bqPerTable(d),total=Math.round(per*d.tables*100)/100;
 var target=d.id?S.reservations.filter(function(r){return r.id===d.id})[0]:null;
 var h='<h3 style="margin-top:20px">宴会点菜（每桌一份菜单）'
  +(target?" · "+esc(target.name)+" "+esc(target.banquet):" · 新建宴会时一起保存")+'</h3>'
  +'<div class="grid2">'
  +'<label class="f"><span>桌数</span><input type="number" min="1" value="'+d.tables
  +'" onchange="bqField(\'tables\',this.value)"></label>'
  +'<label class="f"><span>开席时间</span><input type="time" value="'+esc(d.serve)
  +'" onchange="bqField(\'serve\',this.value)"></label></div>'
  +'<div class="row" style="flex-wrap:wrap;margin-top:10px"><b>整桌起叫</b>'
  +bqTimingCtl("",d.call,d.serve,false)
  +'<span class="badge b-res">整桌起叫 '+esc(bqCallTime(d.call,d.serve))+'</span></div>'
  +'<div style="margin-top:12px">'+cats.map(function(c){
    var inCat=S.dishes.filter(function(x){return x.cat===c});
    var selN=0;inCat.forEach(function(x){selN+=d.items[x.id]||0});
    var open=d.cat===c;
    var hh='<button class="btn'+(open?" pri":"")+'" data-act="banquet-cat" data-v="'+esc(c)
     +'" style="display:flex;width:100%;justify-content:space-between;align-items:center;'
     +'text-align:left;margin-top:8px;padding:12px 16px;font-size:16px;font-weight:700">'
     +'<span>'+esc(c)+'（'+inCat.length+'道）'
     +(selN?' <span class="badge b-ok">已选 '+selN+'</span>':"")+'</span>'
     +'<span>'+(open?"▾ 收起":"▸ 展开")+'</span></button>';
    if(open)hh+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px">'
     +inCat.map(function(x){var q=d.items[x.id]||0;
       return '<button class="btn'+(q?" pri":"")+'" data-act="banquet-dish" data-id="'+x.id+'">'
        +esc(x.name)+" "+money(x.price)+(q?" ×"+q:"")+'</button>'}).join("")+'</div>';
    return hh}).join("")+'</div>';
 var ids=Object.keys(d.items);
 h+='<h3 style="margin-top:16px">已选菜单（每桌）</h3>'
  +(ids.length?ids.map(function(id){var dish=dishById(id);if(!dish)return "";
    var t=d.timing[id]||null;
    return '<div class="row" style="flex-wrap:wrap;padding:7px 0;border-bottom:1px solid var(--line)">'
     +'<b>'+esc(dish.name)+'</b><span>'+money(dish.price)+'</span>'
     +'<button class="mini" data-act="banquet-qty" data-id="'+id+'" data-v="-1">−</button>'
     +'<b>×'+d.items[id]+'</b>'
     +'<button class="mini" data-act="banquet-qty" data-id="'+id+'" data-v="1">＋</button>'
     +'<span>'+money(dish.price*d.items[id])+'</span>'
     +bqTimingCtl(id,t,d.serve,true)
     +'<span class="badge b-res">起叫 '+esc(bqCallTime(t||d.call,d.serve))+'</span></div>'}).join("")
   :'<p class="muted">未选菜</p>')
  +'<div class="row" style="margin-top:12px"><b>每桌 '+money(per)+' × '+d.tables
  +'桌 = 总预估 '+money(total)+'</b></div>'
  +'<div class="row" style="flex-wrap:wrap;margin-top:10px">'
  +(target?'<button class="btn pri big" data-act="banquet-menu-apply">保存菜单到这场宴会</button>'
    +bqCallAllBtn(target)
   :'<span class="muted">填好上面客户信息点「新建宴会预订」，菜单一起保存；已有宴会点列表里的「点菜/改菜单」</span>')
  +'<button class="btn" data-act="banquet-draft-clear">清空点菜</button></div>';
 return h}
function bqCallAllBtn(r){var m=bqMenuOf(r);if(!m)return "";
 if(m.calledAt)return '<span class="badge b-ok">已起叫 '+esc(m.calledAt)+' · '+m.tables+'桌</span>';
 return '<button class="btn pri big" data-act="banquet-call-all" data-id="'+r.id
  +'">一键所有桌台起叫（'+m.tables+'桌）</button>'}
function banquetHtml(){
 var list=banquetList(),pending=list.filter(function(r){return r.status==="待到店"});
 var h='<div class="card res-sec" id="resBanquetBook"><h3>宴会预订（'
  +pending.length+' 单待到店）</h3>'
  +'<table><tr><th>日期时间</th><th>客户</th><th>宴会类型</th><th>桌台</th>'
  +'<th>人数</th><th>押金</th><th>菜单</th><th>销售</th><th>状态</th><th>操作</th></tr>'
  +(list.length?list.slice(0,30).map(function(r){
     return "<tr><td>"+esc(r.date)+" "+esc(r.time)+"</td><td><b>"+esc(r.name)
      +"</b><div class=\"muted\">"+esc(maskPhone(r.phone||""))+"</div></td><td>"
      +esc(r.banquet)+"</td><td>"+esc(r.table)+"</td><td>"+r.people
      +"人</td><td>"+(r.deposit?money(r.deposit)+esc(r.depositStatus):"未收")
      +"</td><td>"+bqMenuText(r)+"</td><td>"+esc(r.sales)+"</td><td>"+esc(r.status)
      +"</td><td><button class=\"mini\" data-act=\"banquet-order\" data-id=\""+r.id
      +"\">点菜/改菜单</button>"+bqCallAllBtn(r)+"</td></tr>"}).join("")
    :'<tr><td colspan="10" class="muted">暂无宴会预订，在下面新建</td></tr>')
  +"</table>"
  +'<div class="grid2" style="margin-top:16px">'
  +'<label class="f"><span>客户姓名</span><input id="bq-name" value="'+bqFormVal("name","")+'"></label>'
  +'<label class="f"><span>电话</span><input id="bq-phone" value="'+bqFormVal("phone","")+'"></label>'
  +'<label class="f"><span>日期</span><input id="bq-date" type="date" value="'+bqFormVal("date",localToday())+'"></label>'
  +'<label class="f"><span>时间</span><input id="bq-time" type="time" value="'+bqFormVal("time","18:00")+'"></label>'
  +'<label class="f"><span>宴会类型</span><select id="bq-type">'
  +["婚宴","寿宴","满月酒","升学宴","公司年会","生日宴","商务宴请"].map(function(x){
     return "<option"+(bqFormVal("type","婚宴")===x?" selected":"")+">"+x+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>桌台/包间</span><input id="bq-table" placeholder="如 宴会厅A" value="'+bqFormVal("table","")+'"></label>'
  +'<label class="f"><span>人数</span><input id="bq-people" type="number" value="'+bqFormVal("people","20")+'" min="1"></label>'
  +'<label class="f"><span>押金（元）</span><input id="bq-deposit" type="number" value="'+bqFormVal("deposit","0")+'" min="0"></label>'
  +'<label class="f"><span>押金方式</span><select id="bq-deposit-method"><option>现金</option><option>微信</option><option>支付宝</option><option>刷卡</option></select></label>'
  +'<label class="f"><span>押金交易号</span><input id="bq-deposit-trade" placeholder="交易号"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="banquet-add">新建宴会预订</button></div>'
  +bqOrderHtml()+'</div>';
 h+='<div class="card res-sec" id="resBanquetMenu"><h3>宴会菜单</h3>'
  +'<table><tr><th>宴会</th><th>菜单/预点菜</th><th>预估金额</th><th>状态</th></tr>'
  +(pending.length?pending.slice(0,30).map(function(r){
     return "<tr><td><b>"+esc(r.name)+"</b> "+esc(r.date)+" "+esc(r.banquet)
      +"</td><td>"+bqMenuText(r)+"</td><td>"
      +(r.preAmount?money(r.preAmount):"—")+"</td><td>"
      +(bqMenuOf(r)?"已定菜单":"待定菜单")
      +" <button class=\"mini\" data-act=\"banquet-order\" data-id=\""+r.id+"\">点菜/改菜单</button>"
      +bqCallAllBtn(r)+"</td></tr>"}).join("")
    :'<tr><td colspan="4" class="muted">暂无待到店宴会</td></tr>')
  +"</table>"
  +'</div>';
 var byDate={};
 pending.forEach(function(r){(byDate[r.date]=byDate[r.date]||[]).push(r)});
 h+='<div class="card res-sec" id="resBanquetSched"><h3>宴会排期（未来待到店）</h3>'
  +(Object.keys(byDate).sort().length?Object.keys(byDate).sort().map(function(d){
     return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
      +"<b>"+esc(d)+"</b><span>"+byDate[d].length+" 场 · "
      +byDate[d].map(function(r){return esc(r.time+" "+r.name+" "+r.banquet
        +" "+r.table+" "+r.people+"人")}).join("；")+"</span></div>"}).join("")
    :'<p class="muted">未来暂无宴会排期</p>')+"</div>";
 var tasks=resScope(S.reserveTasks||[],"owner").filter(function(t){return !t.done});
 h+='<div class="card res-sec" id="resBanquetFollow"><h3>宴会跟进（待办 '
  +tasks.length+' 条）</h3>'
  +(tasks.length?tasks.slice(0,30).map(function(t){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'
      +esc(t.due)+" · "+esc(t.title)+"（"+esc(t.owner)+"）</div>"}).join("")
    :'<p class="muted">暂无跟进待办</p>')
  +'<div class="grid2" style="margin-top:16px">'
  +'<label class="f"><span>跟进事项</span><input id="bqf-title" placeholder="如 确认婚宴菜单和桌数"></label>'
  +'<label class="f"><span>跟进人</span><input id="bqf-owner" placeholder="小王"></label>'
  +'<label class="f"><span>到期日期</span><input id="bqf-due" type="date" value="'+localToday()+'"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="banquet-follow-add">新建跟进</button></div>'+resDeepParts().banq+'</div>';
 return h}

/* 前台迎宾页：迎宾站门口一屏看全，复用预订单/等位/桌台真数据与到店开台逻辑 */
window._fdQ=window._fdQ||"";
window.fdSearch=function(v){window._fdQ=String(v||"");render();
 var q=document.getElementById("fd-q");if(q){q.focus();
  try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}};


/* 客必得对齐：核餐/客到/客户标签历史 */
function tableByName(n){return S.tables.filter(function(x){return x.name===n})[0]}
function resTablesOf(r){return r&&r.tables&&r.tables.length?r.tables:(r&&r.table?[r.table]:[])}
function resCompleteForTable(t,amt){try{
 var rr=t&&t.resId?S.reservations.filter(function(x){return x.id===t.resId})[0]:null;
 if(!rr&&t)rr=S.reservations.filter(function(x){return x.table===t.name&&x.date===localToday()
  &&(x.status==="已核销"||x.status==="已到店")})[0];
 if(rr&&rr.status!=="已完成"){rr.status="已完成";rr.completedAt=nowT();
  if(amt!=null)rr.actualAmount=Math.round(amt*100)/100;
  log("预订完成回写",rr.name+" "+rr.table+" 结账清台，已完成")}
 if(t)t.resId="";
}catch(e){}}
function resCustOf(r){return custByPhoneOrName(r.phone,r.name)}
function custTagLabel(c,r){
 if(!c)return "新客";
 var act=c.lastVisit?"活跃":"新客";
 return "["+act+"-"+(c.level==="高价值"?"可发展-超级VIP":c.level==="重要"?"高价值-超级VIP":c.level||"普通")+"]"}
function custHistText(c,r){
 if(!c)return "暂无历史消费";
 var hist=S.reservations.filter(function(x){return x.id!==(r&&r.id)
   &&((r&&r.phone&&x.phone===r.phone)||x.name===c.name)});
 var d60=hist.filter(function(x){return x.date>=resDateOffset(-60)});
 var cancel=d60.filter(function(x){return x.status==="已取消"||x.status==="爽约"}).length;
 var last=hist.slice().sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1})[0];
 var avg=c.visitCount?Math.round((c.totalSpent||0)/c.visitCount):0;
 return (last?("最近一单 "+last.date+" "+last.time+" "+last.people+"人("+last.table+") "+money(last.estAmount||0)+" "+(last.sales||"")+"接单"):"暂无历史订单")
  +"；最近60天 订"+d60.length+"/撤"+cancel+" 人均"+money(avg)+" 桌均"+money(avg)
  +"；累计到店"+(c.visitCount||0)+"次 消费"+money(c.totalSpent||0)}
function resCheckBadge(r){
 if(r.status!=="待到店")return "";
 if(r.checkStatus==="已确认")return '<span class="badge b-ok">核餐：已确认</span>';
 var diff=0;try{var pp=String(r.time).split(":");diff=(+pp[0])*60+(+pp[1])
  -((+nowT().slice(0,2))*60+(+nowT().slice(3,5)))}catch(e){}
 return '<span class="badge b-risk">未核餐</span>'
  +(r.date===localToday()&&diff<=120&&diff>=-30
    ?' <span class="badge b-busy">待核餐·餐前确认</span>':"")}
function resStar(r){var c=resCustOf(r);
 return c&&(c.level==="高价值"||c.level==="重要")?' <span style="color:#c62828;font-size:18px">☆</span>':""}
window.rvPhoneLookup=function(v){
 var box=document.getElementById("rv-cust-hint");if(!box)return;
 var q=String(v||"").trim();
 if(q.length<4){box.innerHTML="";return}
 var ms=S.custFiles.filter(function(c){return (c.phone||"").indexOf(q)>=0
   ||(c.name||"").indexOf(q)>=0}).slice(0,5);
 if(!ms.length){box.innerHTML='<span class="muted">系统内没查到这个客人，新客直接填姓名就行</span>';return}
 box.innerHTML=ms.map(function(c){
  return '<div style="padding:8px 10px;border:1px solid #c9a86a;border-radius:10px;margin-top:6px;background:#fff8e6">'
   +'<b>'+esc(c.name)+'</b> '+esc(c.gender||"")+' <span style="color:#c62828">'+esc(custTagLabel(c))+'</span>'
   +' 维护人 '+esc(c.owner||"")+'<br><span class="muted">'+esc(custHistText(c,null))+'</span>'
   +' <button type="button" class="mini" onclick="rvPickCust(\''+escJs(c.id)+'\')">带入这位客人</button></div>'}).join("")};
window.rvPickCust=function(id){
 var c=S.custFiles.filter(function(x){return x.id===id})[0];if(!c)return;
 function set(i,v){var e=document.getElementById(i);if(e&&v!=null)e.value=v}
 set("rv-name",c.name);set("rv-phone",c.phone);set("rv-gender",c.gender||"");
 set("rv-unit",c.company||"");set("rv-dept",c.dept||"");set("rv-title",c.title||"");
 set("rv-custlevel",c.level||"普通");set("rv-sign",c.company||"");
 if(c.owner)set("rv-sales",c.owner);
 var box=document.getElementById("rv-cust-hint");
 if(box)box.innerHTML='<b>'+esc(c.name)+'</b> <span style="color:#c62828">'+esc(custTagLabel(c))
  +'</span> 已带入<br><span class="muted">'+esc(custHistText(c,null))+'</span>'};
/* 桌位看板：按区域分组，颜色沿用桌台规则 空闲米/占用红/预结浅粉/预订蓝/已结账绿 */
function __fsc107649(__fsL107646){
if(__fsL107646.__up._fdArea!=="全部"&&__fsL107646.area!==__fsL107646.__up._fdArea)return {__r:1,v:undefined};
__fsL107646.list=(S.tables.filter(function(t){return t.area===__fsL107646.area
    &&(!__fsL107646.__up._fdFree||tableNeonState(t,__fsL107646.__up.byTable[t.name])==="free")}));
if(!__fsL107646.list.length)return {__r:1,v:undefined};
}
function __fsc107650(__fsL107646){
__fsL107646.__up.h+='<div style="font-weight:800;font-size:17px;margin:12px 0 8px">'+esc(__fsL107646.area)+'</div>'
   +'<div style="display:grid;gap:10px;'+tblArrangeStyle(reserveTableCfg().layout,150)+'">'
   +__fsL107646.list.map(function(t){
     var r=__fsL107646.__up.byTable[t.name],st=tableNeonState(t,r);
     if(st==="reserved"&&r&&r.guestArrived)st="arrived";
     var sel=window._fdSelTable===t.name;
     var dark=(st==="busy"||sel);
     var cap=t.seats?(Math.max(2,t.seats-2)+"~"+t.seats+"人"):"";
     var sub=(st==="reserved"||st==="arrived")&&r?esc(r.name)+"("+r.people+"人)<br>"
       +esc(r.sales||"")+"订 · "+esc(r.time)+(r.preOrder?" · 已预点菜":"")
       +"<br>"+(r.checkStatus==="已确认"?"核餐已确认":"未核餐")
      :st==="busy"||st==="prebill"?(t.people?t.people+"人 · ":"")
       +money(orderTotal(t.order||[]))
      :st==="paid"?"待清台":cap;
     return '<button data-act="fd-table" data-name="'+esc(t.name)+'" '
      +'style="position:relative;text-align:center;border:1.5px solid #c9a86a;border-radius:8px;'
      +'padding:12px 14px;min-height:104px;cursor:pointer;background:'+(sel?__fsL107646.__up.bg.sel:__fsL107646.__up.bg[st])
      +';color:'+(dark?"#fff":"#191b20")+'" aria-label="'+esc(t.name)+" "+__fsL107646.__up.lb[st]+'">'
      +((st==="reserved"||st==="arrived")
        ?'<span style="position:absolute;top:6px;right:6px;background:'+(st==="arrived"?"#7c3aed":"#c62828")
         +';color:#fff;border-radius:4px;padding:1px 6px;font-size:13px;font-weight:800">'
         +(st==="arrived"?"到":"订")+'</span>':"")
      +'<b style="font-size:22px">'+esc(t.name)+'</b>'+(r?resStar(r):"")
      +(st==="arrived"?' <span style="color:#7c3aed;font-weight:900">✓</span>':"")
      +'<div style="font-size:15px;margin-top:6px;line-height:1.45">'+sub+'</div>'
      +'</button>'}).join("")
   +'</div>'
}
function __fsd107648(Lup,__this,__args,area){var __fsL107646={__up:Lup,__this:__this,__args:__args};__fsL107646.area=area;var __hs=[__fsc107649,__fsc107650];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107646);if(__o&&__o.__r)return __o.v}}
function __fsp107647(__fsL107646){return (function (area){return __fsd107648(__fsL107646,this,arguments,area)})}
function __fsc107651(__fsL107646){
__fsL107646.byTable=({});
__fsL107646.pend.forEach(function(r){resTablesOf(r).forEach(function(tn){if(tn&&!__fsL107646.byTable[tn])__fsL107646.byTable[tn]=r})});
__fsL107646.areas=(S.areas.slice());
S.tables.forEach(function(t){if(__fsL107646.areas.indexOf(t.area)<0)__fsL107646.areas.push(t.area)});
__fsL107646.bg=({free:"#ffffff",busy:"#ef4444",prebill:"#fbcfe8",
  reserved:"#f8c9d4",arrived:"#d9c7f5",paid:"#22c55e",sel:"#10b981"});
__fsL107646.lb=({free:"空闲",busy:"占用",prebill:"预结",reserved:"已预订未客到",arrived:"客已到",paid:"已结账"});
__fsL107646.cnt=({free:0,busy:0,prebill:0,reserved:0,paid:0});
__fsL107646.cnt.arrived=0;
S.tables.forEach(function(t){var _st=tableNeonState(t,__fsL107646.byTable[t.name]);if(_st==="reserved"&&__fsL107646.byTable[t.name]&&__fsL107646.byTable[t.name].guestArrived)_st="arrived";__fsL107646.cnt[_st]=(__fsL107646.cnt[_st]||0)+1});
__fsL107646._fdArea=(window._fdArea||"全部");__fsL107646._fdFree=(!!window._fdFreeOnly);
__fsL107646._wd=(["周日","周一","周二","周三","周四","周五","周六"][new Date().getDay()]);
__fsL107646.h=('<h3 style="margin-top:18px">占座看板</h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px">'
  +'<span class="badge b-res" style="font-size:16px;padding:8px 14px">'+esc(localToday())+' '+__fsL107646._wd+' '
  +esc(typeof marketNameAt==="function"?marketNameAt(nowT()):"")+' '+esc(nowT())+'</span>'
  +'<button class="btn'+(__fsL107646._fdFree?' pri':'')+'" data-act="fd-freeonly">只看空台'+(__fsL107646._fdFree?' ✓':'')+'</button>'
  +'<span class="muted">粉红=已预订未客到 · 紫色=客已到 · 绿色=选中</span></div>'
  +'<div class="tabs" style="margin-bottom:8px">'
  +["全部"].concat(__fsL107646.areas).map(function(a){
    return '<button class="'+(__fsL107646._fdArea===a?"on":"")+'" data-act="fd-area" data-v="'+esc(a)+'">'+esc(a)+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="flex-wrap:wrap;gap:14px;font-size:15px;margin-bottom:8px">'
  +["free","reserved","arrived","busy","prebill","paid"].map(function(k){
    return '<span><i style="display:inline-block;width:16px;height:16px;'
     +'border-radius:4px;vertical-align:-2px;background:'+__fsL107646.bg[k]
     +';box-shadow:inset 0 0 0 1px #cdbb92"></i> '+__fsL107646.lb[k]+' '+__fsL107646.cnt[k]+' 桌</span>'}).join("")
  +'</div>');
void((__fsL107646.areas).forEach(__fsp107647(__fsL107646)));
if(window._fdSelTable)__fsL107646.h+='<div class="row" style="gap:10px;margin-top:12px;flex-wrap:wrap">'
  +'<span><b>已选 '+esc(window._fdSelTable)+'</b></span>'
  +'<button class="btn pri big" data-act="fd-book-sel">占座预订</button>'
  +'<button class="btn big" data-act="fd-walkin">散客开台</button>'
  +'<button class="btn big" data-act="fd-sel-cancel">取消</button></div>';
return {__r:1,v:(__fsL107646.h)};
}
function fdBoardHtml(pend){var __fsL107646={__this:this,__args:arguments};__fsL107646.pend=pend;var __hs=[__fsc107651];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL107646);if(__o&&__o.__r)return __o.v}}
