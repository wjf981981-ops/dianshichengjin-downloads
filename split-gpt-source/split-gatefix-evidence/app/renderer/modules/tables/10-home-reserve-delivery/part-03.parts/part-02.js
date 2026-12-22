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
