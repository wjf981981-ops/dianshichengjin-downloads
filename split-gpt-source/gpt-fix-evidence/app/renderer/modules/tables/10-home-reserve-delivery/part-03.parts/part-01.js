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
