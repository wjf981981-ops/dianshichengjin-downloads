/* 新增预订 */
var banquets=["散客","生日宴","婚宴","订婚宴","商务宴请","满月酒","寿宴","公司聚餐","谢师宴","乔迁宴"];
var sources=["电话","微信","小程序","美团","抖音","大众点评","销售邀约","到店","老客转介绍"];
var rvF=rvDraftForm||{};
h+='<div class="card res-sec" id="resNew"><h3>新增预订</h3>'
 +(rvF.fromCall?'<div class="row" style="margin-bottom:12px"><span class="badge b-res">📞 来电接预订</span>'
   +'<b>'+esc(maskPhone(rvF.phone||""))+'</b>'+(rvF.name?'<span>'+esc(rvF.name)+"</span>":"")
   +'<span class="muted">填时间人数桌台，可先预点菜，再点添加预订</span>'
   +'<button class="mini" data-act="call-book-cancel">取消来电标记</button></div>':"")
 +'<div class="grid2">'
 +'<label class="f"><span>客人姓名</span><input id="rv-name" value="'+esc(rvF.name||"")+'" placeholder=""></label>'
 +'<label class="f"><span>联系电话（输电话查老客）</span><input id="rv-phone" value="'+esc(rvF.phone||"")+'" placeholder="手机号" oninput="rvPhoneLookup(this.value)"></label>'
 +'<label class="f"><span>称呼</span><select id="rv-gender">'
 +["","先生","女士"].map(function(g){return '<option value="'+g+'"'+selA(g,rvF.gender)+">"+(g||"请选择")+"</option>"}).join("")+"</select></label>"
 +'<div id="rv-cust-hint" style="grid-column:1/-1"></div>'
 +'<label class="f"><span>预订日期</span><input id="rv-date" type="date" value="'+esc(rvF.date||resDate)+'"></label>'
 +'<label class="f"><span>到店时间</span><input id="rv-time" type="time" value="'+esc(rvF.time||"18:30")+'"></label>'
 +'<label class="f"><span>人数</span><input id="rv-people" type="number" value="'+esc(rvF.people||"4")+'" min="1"></label>'
 +'<label class="f"><span>摆台桌数</span><input id="rv-tablecount" type="number" min="1" value="'+esc(rvF.tableCount||"1")+'"></label>'
 +'<label class="f"><span>桌台</span><select id="rv-table">'
 +S.tables.map(function(t){return "<option"+selA(t.name,rvF.table)+">"+esc(t.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>客户分类</span><select id="rv-custlevel">'
 +["普通","重要","高价值"].map(function(g){return "<option"+selA(g,rvF.custLevel)+">"+g+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>餐单类型</span><select id="rv-menutype">'
 +["普通用餐","宴会套餐","商务套餐","生日套餐","婚宴套餐","自助餐"].map(function(g){return "<option"+selA(g,rvF.menuType)+">"+g+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>客户单位</span><input id="rv-unit" value="'+esc(rvF.unit||"")+'" placeholder="请输入/选择"></label>'
 +'<label class="f"><span>部门</span><input id="rv-dept" value="'+esc(rvF.dept||"")+'" placeholder="请输入"></label>'
 +'<label class="f"><span>职务</span><input id="rv-title" value="'+esc(rvF.title||"")+'" placeholder="请输入"></label>'
 +'<label class="f"><span>宴会类型</span><select id="rv-banquet">'
 +banquets.map(function(b){return "<option"+selA(b,rvF.banquet)+">"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>来源渠道</span><select id="rv-source">'
 +sources.map(function(b){return "<option"+selA(b,rvF.source)+">"+b+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>订台销售 / 销售经理</span><select id="rv-sales">'
  +(function(){var _smMe=salesMgrLockedMe();
    var sms=_smMe?[_smMe]:salesManagers();
    var cur=_smMe||rvF.sales||sms[0]||"小王";
    if(sms.indexOf(cur)<0)sms=[cur].concat(sms);
    return sms.map(function(n){
     return '<option'+(n===cur?" selected":"")+">"+esc(n)+"</option>"}).join("")})()
  +'</select></label>'
 +'<label class="f"><span>押金（元）</span><input id="rv-deposit" type="number" value="'+esc(rvF.deposit||"0")+'" min="0"></label>'
 +'<label class="f"><span>押金状态</span><select id="rv-deposit-status">'
 +"<option"+selA("未收",rvF.depositStatus)+">未收</option><option"+selA("已收",rvF.depositStatus)+">已收</option></select></label>"
 +'<label class="f"><span>押金方式</span><select id="rv-deposit-method"><option>现金</option><option>微信</option><option>支付宝</option><option>刷卡</option></select></label>'
 +'<label class="f"><span>押金交易号</span><input id="rv-deposit-trade" placeholder="交易号"></label>'
 +'<label class="f"><span>预估消费（元）</span><input id="rv-est" type="number" value="'+esc(rvF.est||"")+'" placeholder=""></label>'
 +'<label class="f"><span>预点菜</span><input id="rv-preorder" readonly value="'+esc(preOrderText(rvDraftPre))+'" placeholder="点下面预点菜选菜"></label>'
 +'<label class="f"><span>预点菜金额（元）</span><input id="rv-preamount" type="number" readonly value="'+orderTotal(rvDraftPre)+'" min="0"></label>'
 +'<label class="f"><span>签单单位</span><input id="rv-sign" value="'+esc(rvF.sign||"")+'" placeholder=""></label>'
 +'<label class="f"><span>备注</span><input id="rv-note" value="'+esc(rvF.note||"")+'" placeholder="备注"></label>'
 +'</div><div class="row" style="margin-top:12px">'
 +'<button class="btn teal big" data-act="reserve-preorder-draft">预点菜（像开台一样选菜）</button>'
 +(rvDraftPre.length?'<span><b>已预点 '+rvDraftPre.reduce(function(n,i){return n+i.qty},0)+' 份 · '
   +money(orderTotal(rvDraftPre))+'</b> <span class="muted">'+esc(preOrderText(rvDraftPre))+'</span></span>'
   +'<button class="btn" data-act="pre-draft-clear">清空预点菜</button>':"")
 +'</div><div class="row" style="margin-top:12px;flex-wrap:wrap;gap:10px">'
 +'<button class="btn pri big" data-act="reserve-add">预订</button>'
 +'<button class="btn big" data-act="reserve-add-sms">预订并短信（短信未接通·入队列）</button>'
 +'<button class="btn big" data-act="reserve-form-cancel">取消</button>'
 +'<button class="btn" data-act="reserve-dupcheck">防撞单</button></div></div>';
/* 客情提醒 */
var reminds=[];
var nowD=new Date();
resScope(S.custFiles,"owner").forEach(function(c){
 if(c.anniversary){
  var parts=c.anniversary.split("-");
  var ann=new Date(nowD.getFullYear(),parseInt(parts[0],10)-1,parseInt(parts[1],10));
  var diff=Math.ceil((ann-nowD)/86400000);
  if(diff>=0&&diff<=7)reminds.push(""+c.name+" 纪念日/生日 "+c.anniversary+"（"+diff+"天后），归属 "+c.owner+"")}
 if(c.level==="高价值"&&c.lastVisit){
  var gap=Math.floor((nowD-new Date(c.lastVisit))/86400000);
  if(gap>=15)reminds.push("高价值客户 "+c.name+" 已 "+gap+" 天未到店（累计消费 "+money(c.totalSpent)+"），归属 "+c.owner+"")}});
pendingToday.forEach(function(r){
 reminds.push("今日预订 "+r.time+" "+r.name+" "+r.people+"人 "+r.table+"（"+r.banquet+"，销售 "+r.sales+"）"
  +(r.depositStatus==="未收"&&r.deposit>0?"，押金 "+money(r.deposit)+" 待收":"")
  +(r.preOrder?"，预点菜："+r.preOrder:""))});
pendingAll.filter(function(r){return r.date===resDateOffset(1)&&r.banquet!=="散客"}).forEach(function(r){
 reminds.push("明日宴会 "+r.time+" "+r.name+" "+r.banquet+" "+r.table+"")});
overdue.forEach(function(t){reminds.push("逾期任务："+t.title+"（"+t.owner+"，应于 "+t.due+" 完成）")});
if(idleTonight.idleRooms.length&&cfg.idlePush)
 reminds.push("闲钟："+idleTonight.idleRooms.map(function(t){return t.name}).join("、")
  +" 未订满");
signDue.forEach(function(r){
 reminds.push("签单待结："+r.signUnit+" "+r.name+" "+r.date+" 预估 "+money(r.estAmount)+"")});
h+='<div class="card res-sec" id="resRemind"><h3>客情提醒（'+reminds.length+' 条）</h3>'
 +(reminds.length?reminds.map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)">'+esc(x)+"</div>"}).join("")
  :'<p class="muted">暂无提醒</p>')+resDeepParts().cust+"</div>";
/* 客户档案 */
h+='<div class="card res-sec" id="resCust"><h3>客户档案（'+resScope(S.custFiles,"owner").length
 +' 位）</h3>'
 +'<table><tr><th>客户</th><th>电话/来源</th><th>等级标签</th><th>消费/到店</th><th>信用/风控</th>'
 +'<th>忌口偏好</th><th>纪念日</th><th>归属</th><th>最近到店/跟进</th><th>操作</th></tr>'
 +resScope(S.custFiles,"owner").slice().sort(function(a,b){return (b.totalSpent||0)-(a.totalSpent||0)}).map(function(c){
  var lab=custRiskLabel(c);
  return "<tr><td><b>"+esc(c.name)+"</b>"
   +(c.company?"<br><span class=\"muted\">"+esc(c.company)+(c.title?" · "+esc(c.title):"")+"</span>":"")
   +"</td><td>"+esc(maskPhone(c.phone))+"<br><span class=\"muted\">"+esc(c.source)+"</span></td>"
   +"<td>"+(c.level==="高价值"?'<span class="badge b-res">高价值</span>':esc(c.level))
   +"<br><span class=\"muted\">"+esc(c.tags||"—")+"</span></td>"
   +"<td>"+money(c.totalSpent)+"<br><span class=\"muted\">到店 "+c.visitCount+" 次</span></td>"
   +"<td>信用 "+c.credit+" 分<br><span class=\"badge "+lab[1]+"\">"+lab[0]+"</span>"
   +"<br><span class=\"muted\">爽约 "+c.noShow+" · 取消 "+c.cancelCount+"</span></td>"
   +"<td>"+esc(c.taboo||"—")+"<br><span class=\"muted\">"+esc(c.pref||"—")+"</span></td>"
   +"<td>"+esc(c.anniversary||"—")+"</td><td>"+esc(c.owner)+"</td>"
   +"<td>"+esc(c.lastVisit||"—")+(c.lastFollow?"<br><span class=\"muted\">跟进 "+esc(c.lastFollow)+"</span>":"")+"</td>"
   +'<td><button class="mini" data-act="cust-book" data-id="'+c.id+'">订座</button>'
   +'<button class="mini" data-act="cust-follow" data-id="'+c.id+'">跟进任务</button>'
   +'<button class="mini" data-act="cust-sms" data-id="'+c.id+'">发邀约短信</button>'
   +(lab[0]==="黑名单"
     ?'<button class="mini" data-act="cust-unblack" data-id="'+c.id+'">解除黑名单</button>'
     :'<button class="mini red" data-act="cust-black" data-id="'+c.id+'">拉黑</button>')
   +"</td></tr>"}).join("")+"</table>"
 +'<div class="grid2" style="margin-top:16px">'
 +'<label class="f"><span>客户姓名</span><input id="cf-name"></label>'
 +'<label class="f"><span>手机号</span><input id="cf-phone"></label>'
 +'<label class="f"><span>公司/单位</span><input id="cf-company" placeholder="签单单位"></label>'
 +'<label class="f"><span>职称</span><input id="cf-title" placeholder="职称"></label>'
 +'<label class="f"><span>等级</span><select id="cf-level"><option>普通</option><option>重要</option><option>高价值</option></select></label>'
 +'<label class="f"><span>标签</span><input id="cf-tags" placeholder="标签"></label>'
 +'<label class="f"><span>纪念日/生日</span><input id="cf-ann" placeholder="12-20"></label>'
 +'<label class="f"><span>忌口</span><input id="cf-taboo" placeholder="忌口"></label>'
 +'<label class="f"><span>偏好</span><input id="cf-pref" placeholder="备注"></label>'
 +'<label class="f"><span>归属员工</span><input id="cf-owner" placeholder="小王" value="'+esc(salesMgrLockedMe())+'"></label>'
 +'<label class="f"><span>来源</span><select id="cf-source">'
 +sources.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>信用分</span><input id="cf-credit" type="number" value="90" min="0" max="100"></label>'
 +'</div><div class="row"><button class="btn pri" data-act="cust-add">保存客户档案</button></div>'
 +'<h3 style="font-size:15px;margin-top:22px">客户资源回收</h3>'
 +''
 +'<div class="row"><label>离职员工 <input id="cf-leaver" placeholder="姓名"></label>'
 +'<label>回收到 <input id="cf-receiver" placeholder="职称"></label>'
 +'<button class="btn danger" data-act="cust-reclaim">回收客户资源</button></div>'
 +(resScope(S.reclaimLogs,"receiver").length?'<div style="margin-top:12px">'
   +resScope(S.reclaimLogs,"receiver").slice(0,5).map(function(x){
     return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">'
      +esc(x.time)+" · "+esc(x.leaver)+" → "+esc(x.receiver)+" · "+esc(x.detail)+"</div>"}).join("")
   +"</div>":"")
 +"</div>";
/* 销售业绩 */
var staff=salesStaffList().map(salesStats)
 .filter(function(x){return !salesMgrLockedMe()||x.name===salesMgrLockedMe()})
 .sort(function(a,b){return b.bookAmt-a.bookAmt});
var maxBook=Math.max.apply(null,staff.map(function(x){return x.bookAmt}).concat([1]));
h+='<div class="card res-sec" id="resSales"><h3>销售业绩 · 订台排行（提成率 '+cfg.commissionRate+'%）</h3>'
 +'<table><tr><th>销售</th><th>订台</th><th>待到店/已到店</th><th>订台额（预估）</th><th>到店营收</th>'
 +'<th>押金已收</th><th>爽约</th><th>名下客户</th><th>任务完成</th><th>月目标完成率</th><th>预估提成</th></tr>'
 +staff.map(function(x,i){
  return "<tr><td><b>"+(i===0?"👑 ":"")+esc(x.name)+"</b></td><td>"+x.total+" 单</td>"
   +"<td>"+x.pending+" / "+x.arrived+"</td>"
   +"<td>"+money(x.bookAmt)+'<div class="bar" style="width:'
   +Math.max(4,Math.round(x.bookAmt/maxBook*130))+'px;margin-top:6px"></div></td>'
   +"<td>"+money(x.arrivedAmt)+"</td><td>"+money(x.deposit)+"</td>"
   +"<td>"+x.noshow+" 单</td><td>"+x.custs+" 位</td>"
   +"<td>"+x.tasksDone+"/"+x.tasksAll+"</td>"
   +"<td>"+x.rate+"%<br><span class=\"muted\">目标 "+money(x.target)+"</span></td>"
   +"<td>"+money(x.commission)+"</td></tr>"}).join("")+"</table>"
 +'<div class="grid2" style="margin-top:16px">'
 +resScope(S.salesTargets,"name").map(function(x){
   return '<label class="f"><span>'+esc(x.name)+' 月订台目标（元）</span>'
    +'<input data-sales-target="'+esc(x.name)+'" type="number" value="'+x.target+'"></label>'}).join("")
 +'</div><div class="row"><button class="btn pri" data-act="sales-target-save">保存销售目标</button></div></div>';
/* 客户风控 */
h+='<div class="card res-sec" id="resRisk"><h3>客户风控</h3>'
 +'<div class="row" style="margin-bottom:14px"><button class="btn pri" data-act="risk-scan">一键风控扫描</button>'
 +'<span class="badge b-black">黑名单 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="黑名单"}).length+' 位</span>'
 +'<span class="badge b-risk">关注 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="关注"}).length+' 位</span>'
 +'<span class="badge b-ok">正常 '+resScope(S.custFiles,"owner").filter(function(c){return custRiskLabel(c)[0]==="正常"}).length+' 位</span></div>'
 +(riskCusts.length?'<table><tr><th>客户</th><th>电话</th><th>信用分</th><th>爽约/取消</th><th>风控等级</th><th>归属</th><th>处置</th></tr>'
   +riskCusts.map(function(c){var lab=custRiskLabel(c);
    return "<tr><td><b>"+esc(c.name)+"</b></td><td>"+esc(maskPhone(c.phone))+"</td><td>"+c.credit+"</td>"
     +"<td>"+c.noShow+" / "+c.cancelCount+"</td>"
     +'<td><span class="badge '+lab[1]+'">'+lab[0]+"</span></td><td>"+esc(c.owner)+"</td>"
     +'<td><button class="mini" data-act="cust-follow" data-id="'+c.id+'">生成回访任务</button>'
     +(lab[0]==="黑名单"
       ?'<button class="mini" data-act="cust-unblack" data-id="'+c.id+'">解除黑名单</button>'
       :'<button class="mini red" data-act="cust-black" data-id="'+c.id+'">拉黑</button>')
     +"</td></tr>"}).join("")+"</table>"
  :'<p class="muted">暂无风控客户</p>')
 +'<h3 style="font-size:15px;margin-top:20px">风控记录</h3>'
 +(resScopeNamed(S.riskLogs,"cust").length?resScopeNamed(S.riskLogs,"cust").slice(0,8).map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +"<b>"+esc(x.cust)+"</b> · "+esc(x.type)+" · "+esc(x.detail)
    +'<br><span class="muted">'+esc(x.time)+" · 处置："+esc(x.action)+"</span></span></div>"}).join("")
  :'<p class="muted">暂无风控记录</p>')
 +"</div>";
/* 押金签单 */
h+='<div class="card res-sec" id="resMoney"><h3>押金签单</h3>'
 +'<div class="info-grid">'
 +'<div><div class="l">押金已收（待抵扣）</div><div class="v">'+money(depositHeld)+'</div></div>'
 +'<div><div class="l">押金待收</div><div class="v">'+depositDue.length+' 单 · '
 +money(depositDue.reduce(function(s,r){return s+r.deposit},0))+'</div></div>'
 +'<div><div class="l">签单待结</div><div class="v">'+signDue.length+' 单 · '
 +money(signDue.reduce(function(s,r){return s+(r.estAmount||0)},0))+'</div></div>'
 +'<div><div class="l">预点菜金额（待到店）</div><div class="v">'
 +money(pendingAll.reduce(function(s,r){return s+(r.preAmount||0)},0))+'</div></div></div>'
 +(depositDue.length?'<h3 style="font-size:15px">押金待收</h3>'
   +depositDue.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
      +esc(r.date)+" "+esc(r.time)+" <b>"+esc(r.name)+"</b> "+esc(r.table)+" 押金 "+money(r.deposit)
      +'</span><span class="grow"></span><button class="mini" data-act="reserve-deposit" data-id="'
      +r.id+'">确认收押金</button></div>'}).join(""):"")
 +(signDue.length?'<h3 style="font-size:15px;margin-top:16px">签单待结</h3>'
   +signDue.map(function(r){
     return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
      +"<b>"+esc(r.signUnit)+"</b> · "+esc(r.name)+" · "+esc(r.date)+" "+esc(r.table)
      +" · 预估 "+money(r.estAmount)+" · 销售 "+esc(r.sales)
      +'</span><span class="grow"></span><button class="mini" data-act="sign-settle" data-id="'
      +r.id+'">标记已结清</button></div>'}).join("")
  :'<p class="muted">暂无签单待结</p>')
 +"</div>";
/* 任务中心 */
var taskTypes=["回访","确认菜单","生日布置","闲钟邀约","风控回访","签单对账","邀约订座","离职交接"];
var sortedTasks=resScope(S.reserveTasks,"owner").slice().sort(function(a,b){
 return (a.done-b.done)||(a.due<b.due?-1:1)});
h+='<div class="card res-sec" id="resTask"><h3>任务中心（待办 '
 +resScope(S.reserveTasks,"owner").filter(function(t){return !t.done}).length+" · 逾期 "+overdue.length
 +" · 已完成 "+resScope(S.reserveTasks,"owner").filter(function(t){return t.done}).length+"）</h3>"
 +(sortedTasks.length?sortedTasks.map(function(t){
   var od=!t.done&&t.due<todayS;
   return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>'
    +(t.done?"✓ ":"")+"<b>"+esc(t.title)+"</b>"
    +'<br><span class="muted">'+esc(t.type)+(t.cust?" · 客户 "+esc(t.cust):"")
    +" · "+esc(t.owner)+" · 截止 "+esc(t.due)+" · "+esc(t.priority)+"优先级</span>"
    +(od?' <span class="badge b-black">已逾期</span>':"")+"</span>"
    +(t.done?'<span class="badge ok">已完成</span>'
      :'<span><button class="mini" data-act="task-done" data-id="'+t.id+'">完成</button>'
       +'<button class="mini red" data-act="task-del" data-id="'+t.id+'">删除</button></span>')
    +"</div>"}).join("")
  :'<p class="muted">暂无任务</p>')
 +'<div class="grid2" style="margin-top:16px">'
 +'<label class="f"><span>任务内容</span><input id="tk-title" placeholder=""></label>'
 +'<label class="f"><span>任务类型</span><select id="tk-type">'
 +taskTypes.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>关联客户</span><input id="tk-cust" placeholder="客户姓名"></label>'
 +'<label class="f"><span>负责人</span><input id="tk-owner" placeholder="小王" value="'+esc(salesMgrLockedMe())+'"></label>'
 +'<label class="f"><span>截止日期</span><input id="tk-due" type="date" value="'+todayS+'"></label>'
 +'<label class="f"><span>优先级</span><select id="tk-priority"><option>普通</option><option>高</option><option>低</option></select></label>'
 +'</div><div class="row"><button class="btn pri" data-act="task-add">添加任务</button></div></div>';
