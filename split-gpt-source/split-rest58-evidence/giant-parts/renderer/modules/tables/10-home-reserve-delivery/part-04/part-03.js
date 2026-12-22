/* 闲钟空档 */
var bookedNames={};
resScope(S.reservations,"sales").filter(function(r){return r.status==="待到店"&&r.date===resDate})
 .forEach(function(r){bookedNames[r.name]=1});
var inviteTargets=resScope(S.custFiles,"owner").filter(function(c){
 return (c.level==="高价值"||c.level==="重要")&&!bookedNames[c.name]
  &&custRiskLabel(c)[0]!=="黑名单"}).slice(0,6);
h+='<div class="card res-sec" id="resIdle"><h3>闲钟空档 · '+esc(resDate)+'</h3>'
 +'<div class="idle-grid">'
 +idleSlots(resDate).map(function(sl){
   return '<div class="idle-card"><b>'+sl.name+" "+sl.time+"</b>"
    +'<div class="info-grid" style="margin-top:12px">'
    +'<div><div class="l">已订桌台</div><div class="v">'+sl.booked+' 桌</div></div>'
    +'<div><div class="l">闲置包间</div><div class="v">'+sl.idleRooms.length+"/"+sl.roomsTotal+' 间</div></div>'
    +'<div><div class="l">闲置桌台</div><div class="v">'+sl.idleAll.length+' 桌</div></div></div>'
    +'<p class="muted">'+(sl.idleRooms.length
      ?"空着："+sl.idleRooms.map(function(t){return esc(t.name)}).join("、")
      :"包间已订满")+"</p>"
    +(sl.idleRooms.length
      ?'<button class="btn pri" data-act="idle-invite" data-v="'+sl.name+" "+sl.time
       +'">邀约老客</button>'
      :'<span class="badge b-ok">已订满</span>')
    +"</div>"}).join("")+"</div>"
 +'<h3 style="font-size:15px;margin-top:20px">可邀约老客</h3>'
 +(inviteTargets.length?inviteTargets.map(function(c){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span><b>'
    +esc(c.name)+"</b> · "+esc(c.level)+" · 累计 "+money(c.totalSpent)
    +" · 偏好 "+esc(c.pref||"—")+" · 归属 "+esc(c.owner)+"</span>"
    +'<span class="grow"></span><button class="mini" data-act="cust-sms" data-id="'+c.id
    +'">发邀约短信</button><button class="mini" data-act="cust-book" data-id="'+c.id
    +'">帮他订座</button></div>'}).join("")
  :'<p class="muted">暂无可邀约老客</p>')
 +"</div>";
/* 邀请函 */
var ivTemplates=["生日宴","婚宴","订婚宴","商务宴请","满月酒","寿宴","公司聚餐"];
h+='<div class="card res-sec" id="resInvite"><h3>邀请函</h3>'
 +'<div class="grid2">'
 +'<label class="f"><span>受邀客人</span><input id="iv-cust" placeholder=""></label>'
 +'<label class="f"><span>宴会类型</span><select id="iv-event">'
 +ivTemplates.map(function(b){return "<option>"+b+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>日期</span><input id="iv-date" type="date" value="'+resDate+'"></label>'
 +'<label class="f"><span>时间</span><input id="iv-time" type="time" value="18:30"></label>'
 +'<label class="f"><span>桌台/包间</span><select id="iv-table">'
 +S.tables.map(function(t){return "<option>"+esc(t.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>邀请人/销售</span><input id="iv-by" value="'+esc(salesMgrLockedMe()||"小王")+'"></label>'
 +'</div><div class="row"><button class="btn pri big" data-act="invite-create">生成邀请函</button></div>';
if(lastInvite){
 var ivt=inviteTextOf(lastInvite);
 h+='<div class="invite-preview" style="margin-top:18px"><div class="iv-k">邀 请 函</div>'
  +'<div class="iv-t">'+esc(ivt.title)+'</div><div class="iv-line"></div>'
  +'<div class="iv-b">'+esc(ivt.body)+"</div></div>"
  +'<label class="f" style="margin-top:14px"><span>邀请函文字（可复制发微信）</span>'
  +'<textarea id="iv-text" rows="7">'+esc(ivt.title+"\n"+ivt.body)+"</textarea></label>"
  +'<div class="row"><button class="btn pri" data-act="invite-copy">复制邀请函</button>'
  +'<button class="btn" data-act="invite-download">下载邀请函</button>'
  +'<button class="btn" data-act="invite-sms">发短信</button></div>'}
h+='<h3 style="font-size:15px;margin-top:20px">邀请函记录</h3>'
 +(resScope(S.inviteLogs,"by").length?resScope(S.inviteLogs,"by").slice(0,8).map(function(x){
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +"<b>"+esc(x.cust)+"</b> · "+esc(x.event)+" · "+esc(x.date)+" "+esc(x.time)
    +" · "+esc(x.table)+" · "+esc(x.template)+"模板</span>"
    +'<span class="grow"></span><span class="badge b-res">'+esc(x.status)+"</span></div>"}).join("")
  :'<p class="muted">暂无邀请函</p>')
 +"</div>";
/* 预订电话接口 · 来电显示 · 接预订 */
var ci=ensureDevices().callerid;
h+='<div class="card res-sec" id="resCall"><h3>预订电话 · 来电显示</h3>'
 +'<div class="row" style="margin-bottom:12px">'
 +'<span class="badge '+(ci.on?"b-free":"b-risk")+'">'+(ci.on?"来电显示已启用":"来电显示未启用")+"</span>"
 +'<span class="muted">来电盒子未接通：真来电不会自动弹屏，可手动录入/模拟来电。'
 +esc(ci.line||"座机")+" · "+esc(ci.iface||"USB")+"接口 · 来电弹屏"+(ci.popup?"开":"关")
 +" · 自动查会员"+(ci.member?"开":"关")+"</span>"
 +'<span class="grow"></span><button class="btn" data-act="go" data-v="devices">设备里设置来电显示盒</button></div>'
 +'<div class="grid2">'
 +'<label class="f"><span>线路</span><select id="ci-line">'
 +["座机","手机","双线"].map(function(x){return "<option"+selA(x,ci.line)+">"+x+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>接口</span><select id="ci-iface">'
 +["USB","串口","网口"].map(function(x){return "<option"+selA(x,ci.iface)+">"+x+"</option>"}).join("")+"</select></label>"
 +"</div>"
 +'<label class="switch"><input type="checkbox" id="ci-on"'+(ci.on?" checked":"")+'> 启用预订电话来电显示</label>'
 +'<label class="switch"><input type="checkbox" id="ci-popup"'+(ci.popup?" checked":"")+'> 来电弹屏接预订</label>'
 +'<label class="switch"><input type="checkbox" id="ci-member"'+(ci.member?" checked":"")+'> 自动查客户/会员</label>'
 +'<label class="switch"><input type="checkbox" id="ci-record"'+(ci.record?" checked":"")+'> 通话录音</label>'
 +'<div class="row" style="margin:12px 0 18px"><button class="btn pri" data-act="call-iface-save">保存电话接口</button>'
 +'<button class="btn" data-act="call-simulate">模拟来电弹屏</button></div>'
 +'<div class="grid2">'
 +'<label class="f"><span>来电号码</span><input id="call-phone" placeholder="手机号"></label>'
 +'<label class="f"><span>接听员工</span><input id="call-owner" value="小王"></label>'
 +'<label class="f"><span>通话结果</span><select id="call-result"><option>已订座</option><option>咨询包间</option>'
 +'<option>未接</option><option>回访</option><option>投诉</option></select></label>'
 +'<label class="f"><span>通话备注</span><input id="call-note" placeholder=""></label>'
 +'</div><div class="row"><button class="btn pri big" data-act="call-book-input">接预订</button>'
 +'<button class="btn" data-act="call-identify">来电显示弹窗</button>'
 +'<button class="btn" data-act="call-add">保存来电记录</button></div>'
 +'<h3 style="font-size:15px;margin-top:20px">最近来电</h3>'
 +(resScope(S.callLogs,"owner").length?resScope(S.callLogs,"owner").slice(0,10).map(function(x){
   var cc=custByPhoneOrName(x.phone,x.name),lab=custRiskLabel(cc);
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>'
    +esc(x.time)+" · <b>"+esc(x.name||"陌生号码")+"</b> "+esc(maskPhone(x.phone))
    +(cc?' <span class="badge b-res">老客 · '+esc(cc.level||"普通")
      +" · 到店"+(cc.visitCount||0)+"次 · 累计"+money(cc.totalSpent||0)+"</span>"
      :' <span class="badge">新客</span>')
    +(lab[0]!=="正常"?' <span class="badge '+lab[1]+'">'+lab[0]+"</span>":"")
    +'<br><span class="muted">'+esc(x.result)+" · "+esc(x.note||"")+" · 接听 "+esc(x.owner)+"</span></span>"
    +'<span class="grow"></span>'
    +'<button class="mini" data-act="call-book" data-id="'+(cc?cc.id:"")+'" data-phone="'+esc(maskPhone(x.phone))+'">接预订</button>'
    +"</div>"}).join("")
  :'<p class="muted">暂无来电记录</p>')
 +"</div>";
/* 短信队列 */
var _smsA=ensureSmsAccount();
if(!Array.isArray(S.smsTemplates)||!S.smsTemplates.length)
 S.smsTemplates=[
  {name:"预订确认",text:"{姓名}您好，您预订的{日期}{时间}{人数}人{桌台}已确认，恭候光临。"},
  {name:"到店提醒",text:"{姓名}您好，您今天{时间}预订的{桌台}已备好，路上注意安全。"},
  {name:"宴会确认",text:"{姓名}您好，{日期}的{宴会}已确认，菜单和桌数我们会提前再核对。"},
  {name:"生日邀约",text:"{姓名}您好，生日快乐！本周到店用餐有专属优惠，欢迎预订。"}];
h+='<div class="card res-sec" id="resSms"><h3>短信队列（'+resScopeNamed(S.smsQueue,"name").length+' 条）</h3>'
 +'<div class="kpi">'
 +'<div class="card"><div class="l">短信余额</div><div class="v">'+_smsA.balance+' 条</div></div>'
 +'<div class="card"><div class="l">累计充值</div><div class="v">'+_smsA.totalRecharged+' 条</div></div>'
 +'<div class="card"><div class="l">累计发送</div><div class="v">'+_smsA.totalUsed+' 条</div></div>'
 +'<div class="card"><div class="l">待发送队列</div><div class="v">'
 +resScopeNamed(S.smsQueue,"name").filter(function(m){return /待发送/.test(m.status||"")}).length+' 条</div></div></div>'
 +'<p class="muted">真短信通道未接通：短信只进队列不真发、不扣余额，接通通道后按队列发送。</p>'
 +'<h3 style="font-size:15px;margin-top:16px">短信模板</h3>'
 +S.smsTemplates.map(function(t,i){
    return '<div class="row" style="gap:8px;align-items:center;padding:6px 0">'
     +"<b>"+esc(t.name)+'</b><input class="sms-tpl grow" data-i="'+i
     +'" value="'+esc(t.text)+'"></div>'}).join("")
 +'<div class="row"><button class="btn pri" data-act="sms-tpl-save">保存模板</button>'
 +'<button class="btn" data-act="go" data-v="system">去系统设置看短信条数</button></div>'
 +'<h3 style="font-size:15px;margin-top:18px">发送队列 / 发送记录</h3>'
 +(resScopeNamed(S.smsQueue,"name").length?'<table><tr><th>时间</th><th>收件人</th><th>内容</th><th>条数</th><th>状态</th></tr>'
   +resScopeNamed(S.smsQueue,"name").slice(0,30).map(function(m){
     return "<tr><td>"+esc(m.time)+"</td><td>"+esc(m.name||"")+" "+esc(maskPhone(m.phone))
      +"</td><td>"+esc(m.text)+"</td><td>"+(m.segments||1)+"</td><td>"
      +esc(m.status)+(m.failReason?"（"+esc(m.failReason)+"）":"")+"</td></tr>"}).join("")
   +"</table>"
  :'<p class="muted">暂无短信记录，预订确认/邀约短信会进这里的队列。</p>')
 +"</div>";
h+=reserveTableSettingsHtml();
/* 预订设置 */
h+='<div class="card res-sec" id="resCfg"><h3>预订设置</h3>'
 +'<div class="grid2">'
 +'<label class="f"><span>散台默认押金（元）</span><input id="rc-deposit" type="number" value="'+cfg.depositPerTable+'"></label>'
 +'<label class="f"><span>宴会/包间默认押金（元）</span><input id="rc-banquet-deposit" type="number" value="'+cfg.banquetDeposit+'"></label>'
 +'<label class="f"><span>爽约几次进黑名单</span><input id="rc-noshow" type="number" value="'+cfg.noShowLimit+'"></label>'
 +'<label class="f"><span>黑名单信用分</span><input id="rc-credit" type="number" value="'+cfg.creditMin+'"></label>'
 +'<label class="f"><span>免费取消提前小时</span><input id="rc-cancel-hours" type="number" value="'+cfg.cancelFreeHours+'"></label>'
 +'<label class="f"><span>销售提成率（%）</span><input id="rc-commission" type="number" step="0.1" value="'+cfg.commissionRate+'"></label>'
 +'</div>'
 +'<label class="switch"><input type="checkbox" id="rc-auto-sms"'+(cfg.autoSms?" checked":"")+'> 预订确认短信</label>'
 +'<label class="switch"><input type="checkbox" id="rc-auto-task"'+(cfg.autoTask?" checked":"")+'> 宴会确认菜单任务</label>'
 +'<label class="switch"><input type="checkbox" id="rc-idle-push"'+(cfg.idlePush?" checked":"")+'> 闲钟提醒</label>'
 +'<div class="row" style="margin-top:12px"><button class="btn pri big" data-act="reserve-cfg-save">保存预订设置</button>'
 +'<button class="btn big" data-act="reserve-export">导出预订客情报表 Excel</button></div></div>';
/* 区块顺序跟随菜单顺序 */
try{
 var _box=document.createElement("div");_box.innerHTML=h;
 var _secs={};
 Array.prototype.forEach.call(_box.querySelectorAll(".res-sec"),function(n){if(n.id)_secs[n.id]=n});
 resMenuOrder().forEach(function(id){
  var n=_secs[id];if(!n)return;_box.appendChild(n);
  var withN=_box.querySelector('[data-sec-with="'+id+'"]');
  if(withN)_box.insertBefore(withN,n.nextSibling)});
 h=_box.innerHTML;
}catch(e){}
return h;
}

var waiterCart=[];var waiterName="";var waiterTable="";var waiterCat="全部";var waiterQ="";
window.dishSearchInput=function(v){dishQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});dishLimit=48;render();
 var q=$("#dishSearch");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}};
window.fastSearchInput=function(v){fastQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});dishLimit=48;render();
 var q=$("#fastSearch");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}};
window.waiterSearch=function(v){waiterQ=String(v||"").replace(/[a-z]/g,function(c){return c.toUpperCase()});var n=$("#w-name");if(n)waiterName=n.value;var t=$("#w-table");if(t)waiterTable=t.value;render();var q=$("#w-q");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}};
function vWaiter(){
 if(!waiterCat)waiterCat="全部";
 var h='<div class="row" style="margin-bottom:12px"><button class="btn" data-act="go" data-v="biz">← 返回营业</button></div>'
  +'<div class="hero hero-row"><div class="h-store">服务员点餐</div>'
  +'<div class="hero-stats"><div><div class="v gold">'
  +(navigator.onLine?"已联网":"离线")+'</div><div class="l">本机网络</div></div>'
  +'<div><div class="v">'+S.waiterSync.length+' 单</div><div class="l">今日同步订单</div></div></div></div>';
 h+='<div class="card"><h3>服务员点餐</h3>'
  +memBarHtml("waiter",waiterMemberId)
  +'<div class="grid2">'
  +'<label class="f"><span>服务员姓名</span><input id="w-name" aria-label="服务员姓名" placeholder="" value="'+esc(waiterName)+'"></label>'
  +'<label class="f"><span>就餐人数（改人数调料同步）</span><input id="w-people" type="number" min="1" value="'+((S.tables.filter(function(t){return t.id===waiterTable})[0]||{}).people||2)+'"></label>'
  +'<label class="f"><span>桌台</span><select id="w-table" aria-label="桌台">'
  +S.tables.map(function(t){return '<option value="'+t.id+'" '+(waiterTable===t.id?"selected":"")+'>'+esc(t.name)+"（"+esc(t.area)
    +(t.status==="busy"?" · 营业中":" · 空闲")+"）</option>"}).join("")+"</select></label></div>"
  +'<div style="margin-top:12px">'+dishSearchUnitHtml("waiter",waiterQ,'<input id="w-q" class="dish-search-big" style="flex:1 1 0;min-width:0" placeholder="🔍 搜菜名 / 拼音字母" value="'+esc(waiterQ)+'" oninput="waiterSearch(this.value)">',"")+'</div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">'
  +(function(){var cs=(S.cats||[]).slice();if(cs.indexOf("全部")<0){var ai=cs.indexOf("套餐");cs.splice(ai>=0?ai+1:cs.length,0,"全部")}return cs})().map(function(c){return '<button class="btn'+(waiterCat===c?" pri":"")+'" data-act="waiter-cat" data-v="'+esc(c)+'">'+esc(c)+(waiterCat===c?" ▾":" ▸")+"</button>"}).join("")
  +'</div>'
  +'<div class="dishes" style="margin-top:14px">'
  +S.dishes.filter(function(d){return waiterQ?dishPyMatch(d,waiterQ):(waiterCat==="全部"||d.cat===waiterCat)}).map(function(d){
    var inCart=waiterCart.filter(function(i){return i.dishId===d.id})[0];
    return '<button class="dish" data-act="waiter-add" data-id="'+d.id+'"'+(d.soldout?" disabled":"")+'><b class="dish-name">'+esc(d.name)
     +'</b><span class="dish-meta">'+(dishPriceBad(d)?'<span style="color:#c93b32;font-weight:800">价格异常</span>':money(d.price))+(d.soldout?" · 已沽清":inCart?" · 已选×"+inCart.qty:"")+"</span></button>"}).join("")+"</div>"
  +'<div style="margin-top:14px">'
  +(waiterCart.length?waiterCart.map(function(i,ix){return '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)"><span>'+esc(i.name)+" "+money(i.price)+'</span><span><button class="btn" data-act="waiter-dec" data-i="'+ix+'">−</button> <b>'+i.qty+'</b> <button class="btn" data-act="waiter-inc" data-i="'+ix+'">＋</button> '+money(i.price*i.qty)+"</span></div>"}).join("")
   +'<div class="row" style="justify-content:space-between;padding:10px 0"><b>合计</b><b>'+money(waiterCart.reduce(function(a,i){return a+i.price*i.qty},0))+"</b></div>"
   :'<span class="muted">已选：暂无</span>')
  +'</div><label class="f"><span>整单备注</span><input id="w-note" placeholder="少辣 / 不要香菜"></label>'
  +'<div class="row" style="margin-top:10px">'
  +'<button class="btn pri big" data-act="waiter-submit">同步下单</button>'
  +'<button class="btn big" data-act="waiter-clear">清空</button></div></div>';
 h+='<div class="card"><h3>实时同步记录</h3>'
  +(S.waiterSync.length?S.waiterSync.slice(0,10).map(function(x){
    return '<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line)"><span>'
     +esc(x.time)+" · "+esc(x.waiter)+" · "+esc(x.table)+" · "+esc(x.items)
     +'</span><span class="badge ok">已同步 · 本机处理 '+x.latency+' ms</span></div>'}).join("")
   :'<p class="muted">暂无同步记录</p>')+"</div>";
 return h}
function vSmart(){
 var low=S.inventory.filter(function(i){return i.qty<=i.warn});
 var sold=S.dishes.filter(function(d){return d.soldout});
 var dc={};S.bills.filter(function(b){return !b.voided}).forEach(function(b){
  b.items.forEach(function(i){if(i.status!=="returned")dc[i.name]=(dc[i.name]||0)+i.qty})});
 var top=Object.keys(dc).sort(function(a,b){return dc[b]-dc[a]})[0];
 var tips=[];
 if(low.length)tips.push("低库存："+low.map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、"));
 if(sold.length)tips.push("已沽清 "+sold.length+" 道菜（"+sold.map(function(d){return d.name}).join("、")+"）");
 if(top)tips.push("今日热卖："+top);
 if(S.holds.length)tips.push("挂单 "+S.holds.length+" 单");
 var waiting=S.reservations.filter(function(r){return r.status==="待到店"&&r.date===localToday()});
 if(waiting.length)tips.push("预订待到店 "+waiting.length+" 单 · "+waiting[0].time+" "+waiting[0].name);
 if(!tips.length)tips.push("暂无异常");
 var bs=bossStatus();
 var h='<button class="boss-banner" data-act="go" data-v="boss"><span class="bb-ic">'+icon("boss")
  +'</span><span><b>老板AI管家</b></span>'
  +'<span class="bb-chip">'+(bs.state==="unlocked"?"已解锁":bs.state==="trial"?"试用中 · 剩 "+bs.daysLeft+" 天"
    :bs.state==="free"?"免费使用":"免费试用 "+S.bossAI.trialDays+" 天")+"</span></button>";
 h+='<div class="card"><h3>智能建议</h3>'
  +tips.map(function(t){return '<div style="padding:10px 0;border-bottom:1px solid var(--line);font-size:15.5px">'+esc(t)+"</div>"}).join("")
  +'<div class="row" style="margin-top:12px"><button class="btn teal" data-act="smart-speak">语音播报建议</button>'
  +''
  +'<button class="btn" data-act="go" data-v="reports">查看营业报表</button></div></div>';
 return h;
}
