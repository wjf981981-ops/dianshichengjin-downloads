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
