/* split-deep2: modules/tables/04-biz-tables.js 第802-1580行 (part 2/3), 须按 loader 顺序加载, 函数体逐字未改 */
function handoverRefresh(){
 var st=shiftStats(),ex=handoverExtra();
 var should=ex.reserve+st.cashAmt,diff=handoverCashDiff(st,ex);
 var chk=$("#ho-check");
 if(chk)chk.innerHTML='<div class="cc-row"><span>本班实收'+(st.shiftFrom?"（"+st.shiftFrom+" 交班后）":"")+'</span><b>'+money(st.paid)+'</b></div>'
  +channelRowsHtml(st)
  +'<div class="cc-row"><span>现金实收（'+st.cashN+' 单）</span><b>'+money(st.cashAmt)+'</b></div>'
  +'<div class="cc-row"><span>备用金</span><b>'+money(ex.reserve)+'</b></div>'
  +'<div class="cc-row"><span>现金退款</span><b>'+money(st.cashRefund||0)+'</b></div>'
  +'<div class="cc-row"><span>现金应交（备用金＋现金实收，退款已从实收扣除）</span><b>'+money(should)+'</b></div>'
  +'<div class="cc-row"><span>现金实交</span><b>'+money(ex.counted)+'</b></div>'
  +'<div class="cc-row"><span>现金差额</span><b class="'
  +(Math.abs(diff)<0.005?"cc-diff-ok":"cc-diff-bad")+'">'
  +(Math.abs(diff)<0.005?"对平 "+money(0):(diff>0?"多 ":"少 ")+money(Math.abs(diff)))
  +'</b></div>';
 var pv=$("#ho-preview");
 if(pv){var _ht=handoverText(st,ex).split("\n");
  while(_ht.length&&(_ht[0].trim()===S.store.name||_ht[0].trim()==="交接单"||!_ht[0].trim()))_ht.shift();
  pv.innerHTML=receiptHtml(_ht.join("\n"),"shift");renderQrs()}}
function saveHandover(printIt,formal){
 ensureDayClose();
 if(formal==null)formal=!!printIt;
 var st=shiftStats(),ex=handoverExtra();
 /* 交班防重: 双击/连调第二次本班已清零, 同实交再交会生成假长款记录。
    正式交班后10分钟内本班无新单无实收且实交相同=重复交班, 拦截;
    只保存记录2秒内同实交同班次也拦。真有新单/实收不拦。 */
 var _lastHo=handoversAll().filter(function(h){
   return h.date===today()&&isFormalHandover(h)})[0];
 if(formal&&_lastHo&&!(st.orders>0)&&!(Math.abs(st.paid||0)>0.005)
  &&ex.counted===_lastHo.counted&&_lastHo.ts
  &&Date.now()-_lastHo.ts<600000){
  toast("刚交过班了，别重复交班（本班还没有新单）");return false}
 if(window._hoSaveAt&&Date.now()-window._hoSaveAt<2000
  &&window._hoSaveKey===(formal?"F":"R")+"|"+st.shiftFrom+"|"+ex.counted){
  toast("交班正在保存，别重复点");return false}
 window._hoSaveAt=Date.now();
 window._hoSaveKey=(formal?"F":"R")+"|"+st.shiftFrom+"|"+ex.counted;
 var text=handoverText(st,ex);
 S.handovers.unshift({id:uid("ho"),date:st.date,time:nowT(),ts:Date.now(),_u:Date.now(),
  formal:!!formal,recordOnly:!formal,shiftNo:shiftNoToday(),
  from:ex.from,to:ex.to,reserve:ex.reserve,counted:ex.counted,
  cashAmt:st.cashAmt,paid:st.paid,gross:st.gross,orders:st.orders,
  dinePaid:st.channels?st.channels.dine.paid:0,fastPaid:st.channels?st.channels.fast.paid:0,
  dineOrders:st.channels?st.channels.dine.orders:0,fastOrders:st.channels?st.channels.fast.orders:0,
  diff:handoverCashDiff(st,ex),note:ex.note,
  cashRefund:st.cashRefund||0,byCashier:st.byCashier||[],
  diffReason:ex.diffReason||"",
  shiftFrom:st.shiftFrom||""});
 archiveOverflow("handovers","handoversArchive",200); /* 超200归档不删, 报表读全量(审计52) */
 log(formal?"交班":"交班记录保存（未交班）",
  "本班实收 "+money(st.paid)+" · 现金 "+money(st.cashAmt)
  +(ex.from?" · 交班人 "+ex.from:"")+(ex.to?" · 接班人 "+ex.to:""));
 save();
 if(printIt)enqueuePrint("交接单",text,"前台","",{ticketType:"shift"});
 else toast("交班记录已保存");
 return true}

/* 日结/交班前检查:未结账桌台+挂单;日结须处理完,交班可带到下个班 */
function isBossRole(){
 try{var r=currentRoleName();return r==="集团总经理"||r==="店长"||r==="老板"}
 catch(e){return true}}
function unsettledList(){
 var busy=S.tables.filter(function(t){return t.status==="busy"&&!t.link});
 var _pendSt=["待支付","待查单","已支付未记账","金额异常待核对","单号异常待核对","退款待确认"];
 var payPend=(typeof payRecordsAll==="function"?payRecordsAll()
   :(S.payRecords||[])).filter(function(r){
    return r&&_pendSt.indexOf(r.status)>=0});
 var syncPend=(typeof _syncBusy!=="undefined"&&!!_syncBusy)
  ||(typeof _syncPendingMeta!=="undefined"&&!!_syncPendingMeta)
  ||(typeof _syncRetryTimer!=="undefined"&&!!_syncRetryTimer)
  ||(typeof _syncRetryN!=="undefined"&&_syncRetryN>0);
 return{busy:busy,holds:S.holds||[],payPend:payPend,syncPend:syncPend,
  pendingAmt:busy.reduce(function(s,t){return s+orderTotal(t.order)},0)}}
function unsettledModal(kind){
 var u=unsettledList();
 if(!u.busy.length&&!u.holds.length&&!u.payPend.length&&!u.syncPend)
  return false;
 var isDaily=kind==="daily";
 showModal("<h2>"+(isDaily?"日结前检查":"交班前检查")+"</h2>"
  +'<p style="font-size:17px">还有 <b>'+u.busy.length+' 桌未结账</b>（待结 '
  +money(u.pendingAmt)+'）、<b>'+u.holds.length+' 单挂单</b>'
  +(u.payPend.length?'、<b>'+u.payPend.length+' 笔支付未完成</b>':"")
  +(u.syncPend?'、<b>云同步未完成</b>':"")+'。</p>'
  +(u.payPend.length?'<p class="muted">未完成支付：'
    +u.payPend.map(function(r){return esc((r.label||"")+" "+r.status
      +" "+(r.outTradeNo||""))}).join("；")
    +"。先到支付记录查单/补单，确认到账或失败再"+(isDaily?"日结":"交班")+"。</p>":"")
  +(u.syncPend?'<p class="muted">云同步还有数据没传完/在重试，等同步完成再'
    +(isDaily?"日结":"交班")+"，免得别机数据后到对不上。</p>":"")
  +(u.busy.length?'<p class="muted">未结桌台：'
    +u.busy.map(function(t){return esc(tableLabel(t))}).join("、")+"</p>":"")
  +(u.holds.length?'<p class="muted">挂单：'
    +u.holds.map(function(h){return esc(h.label||"挂单")}).join("、")+"</p>":"")
  +'<p>'+(isDaily
    ?"日结一天只做一次，晚上打烊才日结。先把未结桌台结账、挂单处理完，再回来点「日结」。"
    :"中午交班不用日结：未结桌台和挂单会带到下个班，不会丢，当天数据累计不清零。确认无误可继续交班。")
  +"</p>"
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn" data-act="unsettled-go-biz">去处理</button>'
  +(isDaily?"":'<button class="btn pri big" data-act="handover-force">继续交班</button>')
  +"</div>",true);
 return true}
function autoBackupOnHandover(reason){
 var why=reason||"交班自动备份";
 if(!flushSave()){log("自动备份失败",why+"前数据未保存，备份未做");
  try{toast(why+"备份失败：数据未保存成功，先处理保存再备份")}catch(e){}
  return false}
 if(window.dscjDb&&window.dscjDb.backupNow){
  window.dscjDb.backupNow((S.settings&&S.settings.dbRetentionDays)||30)
   .then(function(r){
    if(r&&r.ok){S.lastAutoBackup={at:new Date().toLocaleString("zh-CN",{hour12:false}),
      file:r.file||"",images:r.images||0,reason:why};
     log("自动备份",why+"完成 · "+(r.file||"")+" · 图片"+(r.images||0)+"张");save()}
    else{log("自动备份失败",why+"："+((r&&r.error)||"未知原因"));
     try{toast(why+"备份失败："+((r&&r.error)||"未知原因"))}catch(e){}}})
   .catch(function(e){log("自动备份失败",why+"："+String(e&&e.message||e));
    try{toast(why+"备份失败："+String(e&&e.message||e))}catch(_e){}});
  return true}
 /* 无本地数据库(浏览器/安卓): 写浏览器存储, 写成功才记成功 */
 try{var payload=JSON.stringify(backupPayload("handover-auto"));
  localStorage.setItem("dscj_auto_backup",payload);
  S.lastAutoBackup={at:new Date().toLocaleString("zh-CN",{hour12:false}),bytes:payload.length,
   reason:why};
  log("自动备份",why+"完成 · "+Math.round(payload.length/1024)+"KB");
  save();return true}
 catch(e){log("自动备份失败",why+"：浏览器存储写不下");
  try{toast(why+"备份失败：浏览器存储写不下，请导出备份文件")}catch(_e){}
  return false}}
function dailyModal(){
 ensureDayClose();
 var st=dayStats(today()),lock=dayCloseOf(today());
 if(lock){
  var snap=lock.snapshot||st;
  showModal("<h2>日结报表 · 已锁定</h2>"
   +'<p class="muted" style="margin-top:0">'
   +esc(lock.date)+" "+esc(lock.lockedAt)
   +' 已日结锁定，当天账单不可反结账、退单、退菜，也不能再结新账。</p>'
   +(dayCloseDiffText(lock.date)
     ?'<p style="color:#b42318;font-weight:700">⚠ 对账差异：'
       +esc(dayCloseDiffText(lock.date))+"</p>"
     :(lock.adjustedAt?'<p class="muted">快照已同步（'
       +esc(lock.adjustReason||"改账")+" "+esc(lock.adjustedAt)
       +"），与账单重算一致。</p>":""))
   +receiptHtml(dailyText(snap,lock))
   +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
   +'<button class="btn" data-act="daily-unlock">解锁日结</button>'
   +'<button class="btn pri big" data-act="daily-print">日结</button></div>',true);
  renderQrs();return}
 showModal("<h2>日结 · 锁定报表</h2>"
  +'<p class="muted" style="margin-top:0">核对无误后点「日结」，'
  +'锁定后当天账单不可反结账、退单、退菜，也不能再结新账；解锁后才能改。</p>'
  +receiptHtml(dailyText(st,null))
  +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +'<button class="btn pri big" data-act="daily-lock">日结</button></div>',true);
 renderQrs()}
/* 营业右边：今日营业数据卷轴，默认展开直接看，点标题可卷回 */
var todayBizOpen=true;
function todayBizHtml(){
 var tc=todayCfg();if(!tc.show)return "";
 var st=dayStats(today()),tb=st.bills,rev=st.paid,gross=st.gross;
 var lock=dayCloseOf(today());
 var rows=st.pays.map(function(p){
  var _den=rev+(st.balanceUsed||0)+(st.pointsAmt||0);var pct=(p.name==="挂账新增"||_den<=0)?0:Math.min(100,Math.round(p.amt/_den*1000)/10);
  return '<div class="pay-row'+(p.n?"":" zero")+'"><div class="pay-row-top">'
   +'<i style="background:'+p.color+'"></i><span class="pn">'+esc(p.name)+'</span>'
   +'<span class="pc">'+p.n+' 单</span><span class="pa">'+money(p.amt)+'</span></div>'
   +'<div class="pay-bar"><i style="width:'+pct+'%;background:'+p.color+'"></i></div></div>'}).join("");
 return '<aside class="today-side'+(todayBizOpen?" open":"")
  +'" aria-label="今日营业数据" style="--today-bg:'+tc.bg+';--today-fg:'+tc.fg
  +';--today-scale:'+(tc.scale/100)+'">'
  +'<button type="button" class="ts-head" data-act="today-biz-toggle" aria-expanded="'+(todayBizOpen?"true":"false")+'">'
  +'<span class="ts-title">今日营业数据</span>'
  +'<span class="ts-chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 9 7 7 7-7"/></svg></span></button>'
  +'<div class="ts-body"><div class="ts-body-in">'
  +'<div class="ts-rev"><span>今日营业额</span><b>'+money(gross)+'</b></div>'
  +'<div class="ts-paid"><span>今日实收</span><b>'+money(rev)+'</b></div>'
  +((st.fees||0)>0.005?'<div class="ts-orders"><span>其中费用（服务/餐具等）</span><b>'+money(st.fees)+'</b></div>':"")
  +((st.offs||0)>0.005?'<div class="ts-orders"><span>优惠抵扣</span><b>-'+money(st.offs)+'</b></div>':"")
  +((st.receivableNew||0)>0.005?'<div class="ts-orders"><span>挂账未收</span><b>-'+money(st.receivableNew)+'</b></div>':"")
  +((st.creditRepay||0)>0.005?'<div class="ts-orders"><span>含挂账还款</span><b>+'+money(st.creditRepay)+'</b></div>':"")
  +((st.storedIn||0)>0.005?'<div class="ts-orders"><span>储值/开卡收取（不计实收）</span><b>'+money(st.storedIn)+'</b></div>':"")
  +'<div class="ts-orders"><span>今日订单</span><b>'+tb.length+' 单</b></div>'
  +'<div class="ts-orders"><span>营业中桌台</span><b>'+S.tables.filter(function(t){return t.status==="busy"}).length+" / "+S.tables.length+'</b></div>'
  +'<div class="ts-orders"><span>待到店预订</span><b>'+S.reservations.filter(function(r){return r.status==="待到店"&&r.date===localToday()}).length+' 单</b></div>'
  +'<div class="ts-orders"><span>挂单</span><b>'+S.holds.length+' 单</b></div>'
  +channelSplit(st).map(function(r){return '<div class="ts-orders"><span>'+esc(r[0])+' '+r[1].orders+' 单</span><b>'+money(r[1].paid)+'</b></div>'}).join("")
  +(lock?'<div class="ts-lock">已日结锁定 '+esc(lock.lockedAt)
    +'，当天账单不可反结账 / 退单 / 退菜</div>':"")
  +'<div class="ts-pay-title">支付项目</div><div class="pay-list">'+rows+'</div>'
  +'</div></div><div class="ts-rollbar" aria-hidden="true"></div>'
  +'<div class="ts-actions">'
   +'<button class="dc-shift" data-act="go" data-v="bills">账单</button>'
   +(dayCloseShow()?'<button class="dc-shift" data-act="handover">'+esc(btnLabel("handover"))+'</button>'
   +'<button class="dc-shift" data-act="today-print-pick">'+esc(btnLabel("print"))+'</button>'
   +'<button class="dc-day" data-act="daily-report">'+esc(btnLabel("dayClose"))+'</button>':"")
   +'</div>'
  +'</aside>'}
/* 右下角办会员：营业界面直接开卡，不离开桌台/点菜 */
function joinMemberModal(){
 ensureMemberCfg();
 var st=S.store,url=memberJoinUrl();
 var qr=safeQr(st.qr)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(st.qr))+'" alt="办会员二维码" style="width:168px;height:168px;object-fit:contain">'
  :(url?'<div data-qr="'+esc(url)+'" data-size="168"></div>':"");
 var form='<div class="cols">'
  +'<label class="f"><span>姓名</span><input id="mb-name" placeholder="姓名" autocomplete="off"></label>'
  +'<label class="f"><span>手机号</span><input id="mb-phone" placeholder="手机号" inputmode="tel" autocomplete="off"></label>'
  +'<label class="f"><span>会员等级</span><select id="mb-level" aria-label="会员等级">'+memberLevelsSorted().map(function(l){
    return "<option>"+esc(l.name)+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>生日</span><input id="mb-birthday" type="date" aria-label="生日"></label>'
  +'<label class="f"><span>会员价分组</span><select id="mb-mpgroup" aria-label="会员价分组">'+mpGroupOptions("")+'</select></label>'
  +'<label class="f"><span>卡号</span><input id="mb-card" placeholder="六位数字，不填自动生成（100001起）" autocomplete="off"></label>'
   +commissionFieldHtml("mb-commission")+'<label class="f"><span>性别</span><select id="mb-gender" aria-label="性别"><option>男</option><option>女</option></select></label>'
  +'<label class="f"><span>开卡费（元）</span><input id="mb-cardfee" type="number" min="0" step="0.01" placeholder="0" value="'+((memberLevelsSorted()[0]||{}).cardFee||"")+'"></label>'
   +'<label class="f"><span>支付方式</span><select id="mb-paymethod" aria-label="支付方式">'+payMethodOptionsHtml()+'</select></label>'
  +'<label class="f"><span>地址</span><input id="mb-address" placeholder="地址（可不填）" autocomplete="off"></label>'
  +'<label class="f"><span>备注</span><input id="mb-note" placeholder="备注（可不填）" autocomplete="off"></label>'+'</div>';
 showModal("<h2>办会员</h2>"
  +(qr?'<div class="row" style="align-items:flex-start"><div class="grow">'+form+'</div>'
    +'<div style="text-align:center"><div class="qr-box">'+qr+'</div>'
    +'<div class="muted" style="margin-top:8px">扫码办会员</div></div></div>':form)
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="member-add">办会员 <small>Ctrl+Shift+A</small></button>'
  +'<button class="btn big" disabled title="先办会员，办完才能储值" style="opacity:.45;cursor:not-allowed">去储值（先办会员）</button></div>',!!qr);
 renderQrs();
 var nf=$("#mb-name");if(nf)nf.focus()}
function dualOrderBarHtml(cur){
 if(typeof bizVersion!=="function"||bizVersion()!=="both")return "";
 var busy=(S.tables||[]).filter(function(t){return t.status==="busy"&&!t.link});
 var dineAmt=busy.reduce(function(a,t){return a+orderTotal(t.order||[])},0);
 var fastItems=(S.fastCart||[]).filter(function(i){return i.status!=="returned"});
 var fastQty=fastItems.reduce(function(a,i){return a+(i.qty||0)},0);
 function btn(v,label,info){return '<button class="btn'+(cur===v?" pri":"")+'" data-act="go" data-v="'+v+'" style="flex:1;min-height:48px;font-size:16px;font-weight:800">'+label+' <span style="font-weight:700">'+info+'</span></button>'}
 return '<div class="row" style="gap:10px;margin-bottom:12px">'
  +btn("biz","堂食","营业中 "+busy.length+" 桌 · "+money(dineAmt))
  +btn("fast",fastLabel(),"待结 "+fastQty+" 份 · "+money(orderTotal(S.fastCart||[])))
  +'</div>'}
function modeStripHtml(){
 var m=S.store.mode,brand=esc((S.sysBrand||{}).name||"点食成金");
 var info={
  "中餐":["桌台预订、桌码点餐、客情维护，宴请散客都顺手",
   ''],
  "快餐":["快点快付、出号叫号、挂单取单，高峰不排队",
   '<button class="btn" data-act="go" data-v="holds">挂单</button>'],
  "奶茶":["甜度冰量加料按规格选，叫号取茶不拿错杯",
   '<button class="btn" data-act="go" data-v="holds">挂单</button>'],
  "咖啡":["杯型冷热糖度浓度按规格选，叫号取咖不拿错杯",
   '<button class="btn" data-act="go" data-v="holds">挂单</button>'],
  "火锅":["锅底拼锅、蘸料分类、包间预订，翻台快",
   ''],
  "烧烤":["辣度烤法分类选，桌台点串、打包叫号都行",
   ''],
  "酒吧":["吧台桌台、存酒开瓶、点酒结账一气呵成",
   '<button class="btn" data-act="go" data-v="bills">账单查询</button>'],
  "零售":["快捷收银、会员价、称重计价，出单快",
   '<button class="btn" data-act="go" data-v="members">会员</button><button class="btn" data-act="go" data-v="bills">账单查询</button>'],
  "烘焙":["现烤面包蛋糕、预订取货、称重计价，柜台桌台都行",
   '<button class="btn" data-act="go" data-v="reserve">预订取货</button>'],
  "自助餐":["按人收费、限时计时、超时加收，开台填人数自动入单",
    '<button class="btn" data-act="go" data-v="bills">账单查询</button>'],
  "正餐+快餐":["桌台预订、桌码点餐、快餐叫号，一套全包",
   '']}[m];
 if(!info||!info[1])return"";
 return '<div class="row" style="margin-bottom:14px;justify-content:flex-end">'+info[1]+"</div>"}
/* 会员搜索：手机号（或姓名）搜会员，点选绑定桌台 */
function memberById(id){return S.members.filter(function(m){return m.id===id})[0]}
/* 大数据: 会员不全装内存时搜索查本地数据库索引, 命中合并进缓存再选 */
function bigMemberMerge(rows){if(!rows||!rows.length)return;
 var have={};S.members.forEach(function(m){have[m.id]=m});
 rows.forEach(function(r){if(r&&r.id&&!have[r.id]){S.members.push(r);have[r.id]=r}})}
function bigMemberSearchDb(q){try{
  if(window.dscjDb&&window.dscjDb.bigSearch){
   var r=window.dscjDb.bigSearch(testMode?"pcpos_test_v1":"pcpos_v1",q,50);
   if(r&&r.ok)bigMemberMerge(r.rows)}}catch(e){}}
function memberSearch(q){
 q=String(q||"").trim();if(!q)return[];
 bigMemberSearchDb(q);
 var qd=q.replace(/\D/g,"");
 return S.members.filter(function(m){
  if(m.name.indexOf(q)>=0)return true;
  if(m.cardNo&&m.cardNo.toLowerCase().indexOf(q.toLowerCase())>=0)return true;
  if(qd.length<3)return false;
  var pd=String(m.phone||"").replace(/\D/g,"");
  if(String(m.phone||"").indexOf("*")<0)
   return pd.indexOf(qd)===0||pd.slice(-qd.length)===qd;
  var head=pd.slice(0,3),tail=pd.slice(-4);
  return (qd.length<=3&&head.indexOf(qd)===0)
   ||(qd.length===4&&tail===qd)
   ||(qd.length>=7&&head===qd.slice(0,3)&&tail===qd.slice(-4))}).slice(0,6)}
function memInfo(m){return esc(m.name)+" · "+esc(m.level)+" · "+esc(maskPhone(m.phone))
 +(m.cardNo?" · 卡号 "+esc(m.cardNo):"")
 +" · 余额 "+money(m.balance)+" · 积分 "+m.points}
function memResultsHtml(ctx){
 var q=memQ[ctx]||"";
 if(!q.trim())return"";
 var list=memberSearch(q);
 if(!list.length)return '<div class="mem-res"><span class="muted">暂无会员</span></div>';
 return '<div class="mem-res">'+list.map(function(m){
  return '<button data-act="mem-pick" data-ctx="'+ctx+'" data-id="'+m.id+'"><b>'+esc(m.name)
   +'</b><span class="badge b-res">'+esc(m.level)+'</span><span>'+esc(maskPhone(m.phone))
   +(m.cardNo?" · 卡号 "+esc(m.cardNo):"")+"</span>"
   +'<span class="muted">余额 '+money(m.balance)+" · 积分 "+m.points+"</span></button>"}).join("")+"</div>"}
function memberCouponsHtml(m){
 if(!m)return "";
 var list=(m.coupons||[]).filter(function(c){return !c.used&&c.status!=="已使用"&&c.status!=="已过期"});
 var extra=(m.coupon&&!m.coupon.used)?[m.coupon]:[];
 var _seenMC={},all=extra.concat(list).filter(function(c){
  var _k=c.id||"";if(_k&&_seenMC[_k])return false;if(_k)_seenMC[_k]=1;return true});/* m.coupon 是 coupons[0] 别名，不重复显示 */
 if(!all.length)return '<div class="mem-coupons"><span class="muted">优惠券：暂无可用券</span></div>';
 return '<div class="mem-coupons"><span class="muted">优惠券 '+all.length+' 张：</span>'
  +all.map(function(c){
   return '<span class="mem-coupon-chip">'+esc(c.name||("满"+(c.threshold||0)+"减"+(c.amount||0)))
    +(c.amount?" · "+c.amount:"")+(c.expireAt||c.exp?" · 至"+esc(c.expireAt||c.exp):"")+'</span>'}).join("")+"</div>"}
function memBarInner(ctx,selId){
 var m=selId?memberById(selId):null;
 if(m){var _same=m.phone?S.members.filter(function(x){
   return x.id!==m.id&&x.phone===m.phone}):[];
  if(ctx==="table"||ctx==="co"){
   var _tb=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):null;
   var _off=ctx==="co"?!!(typeof co!=="undefined"&&co&&co.noMemberPrice):!!(_tb&&_tb.noMemberPrice);
   var _coupons=(m.coupons||[]).filter(function(c){return !c.used&&c.status!=="已使用"&&c.status!=="已过期"});
   if(m.coupon&&!m.coupon.used&&!_coupons.some(function(c){return c.id===m.coupon.id}))_coupons=[m.coupon].concat(_coupons);
   return '<div class="mem-box"><div class="mem-box-head"><b>'+esc(m.name)+'</b>'
    +'<span>'+esc(maskPhone(m.phone))+'</span><span class="badge b-res">'+esc(m.level)+'</span>'
    +(ctx==="co"?'<span>'+(m.cardNo?"卡号 "+esc(m.cardNo)+" · ":"")+"余额 "+money(m.balance)+" · 积分 "+(m.points||0)+'</span>':"")
    +'<button class="btn mem-exit" data-act="mem-clear" data-ctx="'+ctx+'">退出登录</button></div>'
    +(ctx==="co"?"":'<div class="mem-box-info">'+(m.cardNo?"卡号 "+esc(m.cardNo)+" · ":"")
    +"余额 "+money(m.balance)+" · 积分 "+(m.points||0)+"</div>")
    +'<div class="mem-box-btns">'
    +'<button class="btn" data-act="mem-box-coupons" data-ctx="'+ctx+'" data-id="'+m.id+'">优惠券<small>'
    +(_coupons.length?"可使用 "+_coupons.length+" 张":"暂无可用券")+'</small></button>'
    +'<button class="btn" data-act="mem-box-points" data-ctx="'+ctx+'" data-id="'+m.id+'">积分<small>'
    +((m.points||0)>0?"可抵扣 · "+m.points+" 分":"0 分")+'</small></button>'
    +'<button class="btn'+(_off?" on":"")+'" data-act="mem-box-price" data-ctx="'+ctx+'" data-id="'+m.id+'">'
    +(_off?"恢复会员价":"取消会员价")+'<small>'+(_off?(ctx==="co"?"本单已取消":"本桌已取消"):(ctx==="co"?"本单按原价":"本桌按原价"))+'</small></button>'
    +'</div>'
    +(ctx==="co"?'<label class="switch" style="display:flex;margin-top:10px;white-space:nowrap;align-items:center;gap:8px"><input type="checkbox" id="co-use-balance"> 用会员余额抵扣 <small>5</small></label>':"")
    +'<div id="memBoxDetail-'+ctx+'" style="display:none;margin-top:8px"></div>'
    +(_same.length?'<div class="mem-res"><span class="muted">同手机号其他卡，点一下直接换卡：</span>'
     +_same.map(function(x){
      return '<button data-act="mem-pick" data-ctx="'+ctx+'" data-id="'+x.id+'"><b>'+esc(x.name)
       +'</b><span class="badge b-res">'+esc(x.level)+'</span><span>'+esc(maskPhone(x.phone))
       +(x.cardNo?" · 卡号 "+esc(x.cardNo):"")+"</span>"
       +'<span class="muted">余额 '+money(x.balance)+" · 积分 "+x.points+"</span></button>"}).join("")+"</div>":"")
    +'</div>'}
  return '<div class="row"><span class="mem-tag">会员</span>'
  +'<span class="mem-sel"><b>'+memInfo(m)+"</b></span>"
  +'<span class="grow"></span><button class="btn" data-act="mem-clear" data-ctx="'+ctx+'">取消选择</button></div>'
   +memberCouponsHtml(m)
  +(_same.length?'<div class="mem-res"><span class="muted">同手机号其他卡，点一下直接换卡：</span>'
   +_same.map(function(x){
    return '<button data-act="mem-pick" data-ctx="'+ctx+'" data-id="'+x.id+'"><b>'+esc(x.name)
     +'</b><span class="badge b-res">'+esc(x.level)+'</span><span>'+esc(maskPhone(x.phone))
     +(x.cardNo?" · 卡号 "+esc(x.cardNo):"")+"</span>"
     +'<span class="muted">余额 '+money(x.balance)+" · 积分 "+x.points+"</span></button>"}).join("")+"</div>":"")}
 return '<div class="row"><span class="mem-tag">选会员</span>'
  +'<input data-mem-q="'+ctx+'" inputmode="tel" autocomplete="off" placeholder="选会员手机号" aria-label="选会员手机号" value="'+esc(memQ[ctx]||"")+'">'
  +'</div><div id="memRes-'+ctx+'">'+memResultsHtml(ctx)+"</div>"}
function memBarHtml(ctx,selId){
 return '<div class="mem-bar'+(selId?" mem-selected":"")+'" id="memBar-'+ctx+'">'+memBarInner(ctx,selId)+"</div>"}
/* 并台/联台：联台成员 link 指向主桌，订单/人数/押金都在主桌 */
function linkMembers(t){if(!t||!t.id)return[];
 return S.tables.filter(function(x){return x.link===t.id})}
function fmtOpenedAt(v,date){if(!v)return"";var t=String(v);
 if(/T/.test(t)){var d=new Date(t);if(!isNaN(d.getTime()))
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"
   +String(d.getDate()).padStart(2,"0")+" "
   +String(d.getHours()).padStart(2,"0")+":"
   +String(d.getMinutes()).padStart(2,"0")}
 if(/^\d{4}-\d{2}-\d{2}/.test(t))return t.slice(0,16).replace("T"," ");
 return (date?date+" ":"")+t.slice(0,5)}
function tableLabel(t){var ms=linkMembers(t);
 return t.name+(ms.length?"+"+ms.map(function(x){return x.name}).join("+"):"")}
function tableMemberOwners(t){
 if(!t)return[];
 if(Array.isArray(t.memberOwners)&&t.memberOwners.length)
  return t.memberOwners.filter(function(o){return o&&o.memberId})
   .map(function(o){return{memberId:o.memberId,tableName:o.tableName||t.name||"",
    amt:Math.round((+o.amt||0)*100)/100}});
 return t.memberId?[{memberId:t.memberId,tableName:t.name||"",
  amt:Math.round(orderTotal(t.order||[])*100)/100}]:[]}
function mergeOwnersInto(main,x){
 var list=[];
 [main,x].forEach(function(t){
  tableMemberOwners(t).forEach(function(o){
   var ex=list.filter(function(y){return y.memberId===o.memberId})[0];
   if(ex){ex.amt=Math.round((ex.amt+o.amt)*100)/100;
    if(o.tableName&&ex.tableName.indexOf(o.tableName)<0)
     ex.tableName+=(ex.tableName?"+":"")+o.tableName}
   else list.push({memberId:o.memberId,tableName:o.tableName,amt:o.amt})})});
 return list}
function memberOwnersNoteHtml(t){
 var owners=tableMemberOwners(t).filter(function(o){return memberById(o.memberId)});
 if(owners.length<2)return"";
 return '<div class="muted" style="margin:0 0 10px">并台会员归属：'
  +owners.map(function(o){return esc(memberById(o.memberId).name)
   +"（"+esc(o.tableName||"")+" "+money(o.amt)+"）"}).join("、")
  +"。积分和累计消费按各桌金额比例分配，主会员为上方所选会员，不静默丢弃其他会员。</div>"}
function releaseLinks(t){linkMembers(t).forEach(function(x){
 x.link="";x.status="free";x.order=[];x.people=0;x.deposit=0;x.waiter="";x.openedAt="";x.openedAtISO="";x.memberId="";x.memberOwners=[];x.prebillAt="";x.prebillSig=""})}
function applyLink(main,members,fromOpen){
 members.forEach(function(x){
  var _owners=mergeOwnersInto(main,x);
  main.order=main.order.concat(x.order);repairOrderKeys(main.order);
  if(!fromOpen)main.people+=x.people||0;
  if(x.deposit>0){depositTransferLedger(x,main,x.deposit,"联台押金转主桌");
   main.deposit+=x.deposit}
  if(!main.memberId&&x.memberId)main.memberId=x.memberId;
  main.memberOwners=_owners;
  x.order=[];x.people=0;x.deposit=0;x.status="busy";x.link=main.id;x.memberId="";x.memberOwners=[];x.paidAt="";x.prebillAt="";x.prebillSig="";
  if(!main.waiter)main.waiter=x.waiter;if(!main.openedAt)main.openedAt=x.openedAt})}
function tableCheckoutBusy(t){return !!(t&&typeof co!=="undefined"&&co&&!co._done&&co.tableId===t.id)}
function mergeGuardReason(main,others){
 if(!main)return "主桌不存在";
 if(main.status!=="busy")return main.name+" 不在营业中，不能并台";
 if(main.link)return main.name+" 已联台，先解除联台再并台";
 if(main.locked)return main.name+" 已锁台，先解锁再并台";
 if(tableCheckoutBusy(main))return main.name+" 正在结账，先结完或关结账窗再并台";
 var seen={},bad="";
 (others||[]).forEach(function(x){
  if(bad||!x||x===main||seen[x.id])return;seen[x.id]=1;
  if(x.status==="paid")bad=x.name+" 已结账待清台，先清台再并台（防重复营业额）";
  else if(x.status==="reserved")bad=x.name+" 已预订，不能并台";
  else if(x.status!=="busy")bad=x.name+" 不在营业中，不能并台";
  else if(x.link)bad=x.name+" 已联台，先解除联台再并台";
  else if(linkMembers(x).length)bad=x.name+" 是联台主桌，先解除联台再并台";
  else if(x.locked)bad=x.name+" 已锁台，先解锁再并台";
  else if(tableCheckoutBusy(x))bad=x.name+" 正在结账，先结完再并台"});
 return bad}
function mergeInto(main,others){
 var _seen={},_others=(others||[]).filter(function(x){
  if(!x||x===main||_seen[x.id])return false;_seen[x.id]=1;return true});
 var _bad=mergeGuardReason(main,_others);
 if(_bad){if(typeof toast==="function")toast(_bad);return false}
 _others.forEach(function(x){
  var _owners=mergeOwnersInto(main,x);
  main.order=main.order.concat(x.order);repairOrderKeys(main.order);
  main.people+=x.people||0;
  if(x.deposit>0){depositTransferLedger(x,main,x.deposit,"并台押金转主桌");
   main.deposit+=x.deposit}
  if(!main.memberId&&x.memberId)main.memberId=x.memberId;
  main.memberOwners=_owners;
  x.order=[];x.people=0;x.deposit=0;x.status="free";x.waiter="";x.openedAt="";x.openedAtISO="";x.link="";x.memberId="";x.memberOwners=[];x.paidAt="";x.prebillAt="";x.prebillSig=""});
 main.prebillAt="";main.prebillSig="";return true}
/* 桌台动态信息：开台计时 / 金额 / 状态表情 */
function elapsedText(openedAt){
 if(!openedAt)return"";
 var diff;
 if(/T/.test(String(openedAt))){var st=new Date(openedAt);
  diff=isNaN(st.getTime())?0:Math.max(0,Math.floor((Date.now()-st.getTime())/60000))}
 else{var p=String(openedAt).split(":");
  var start=parseInt(p[0],10)*60+parseInt(p[1],10);
  var now=new Date(),cur=now.getHours()*60+now.getMinutes();
  diff=cur-start;if(diff<0)diff+=1440}
 if(diff<60)return diff+"分钟";
 return Math.floor(diff/60)+"小时"+(diff%60?diff%60+"分":"")}
/* 桌台动态表情：空闲 / 营业中 / 已预订 / 滚动条，自定义里点选或自己输入；
   空值用默认表情，"none" 表示不显示，滚动条空值跟随营业中表情 */
var TABLE_EMOJI_DEF={free:"🐰",busy:"🐼",reserved:"🦊",prebill:"🐱",paid:"🐶",scroll:"🐱"};
var TABLE_ANIMALS=["🐇","🐈","🐈‍⬛","🐕","🐻","🦌","🐅","🐆","🐎","🐖","🐄","🐑","🐐","🦙","🦔","🐿️","🦦","🦥","🦨","🦡","🦘","🐘","🦒","🦓","🦛","🦏","🐪","🐫","🐒","🦍","🦧","🐢","🦎","🐊","🦢","🦩","🦚","🦜","🐓","🦃","🦆","🕊️","🐧","🦉","🦇","🐺","🦝","🦫","🦭","🐬","🐳","🦈","🐙","🦀","🦞","🦐","🐌","🦋","🐝","🐞"];
var TABLE_FACE_TO_BODY={"🐰":"🐇","🐼":"🐻","🦊":"🦌","🐱":"🐈","🐶":"🐕","🐯":"🐅","🦁":"🐆","🐵":"🐒","🐷":"🐖","🐸":"🐢","🐨":"🦥","🦄":"🦓","🐹":"🐿️","🐻‍❄️":"🐻","🐮":"🐄","🐴":"🐎","🐑":"🐑","🐔":"🐓","🐦":"🕊️","🐧":"🐧"};
var TABLE_EMOJI_BASE=["🐰","🐼","🦊","🐱","🐶","🐯","🦁","🐵","🐷","🐸"];
var TABLE_EMOJI_PICK=TABLE_EMOJI_BASE.concat(EMOJI_ICON_PICK.filter(function(e){
 return TABLE_EMOJI_BASE.indexOf(e)<0})); /* 与表情图标一致，再保留原有动物 */
var TABLE_EMOJI_ROWS=[
 ["free","空闲表情",TABLE_EMOJI_PICK],
 ["busy","营业中表情",TABLE_EMOJI_PICK],
 ["reserved","已预订表情",TABLE_EMOJI_PICK],
 ["prebill","已打预结单表情",TABLE_EMOJI_PICK],
 ["paid","结账完表情",TABLE_EMOJI_PICK],
 ["scroll","滚动条表情",TABLE_EMOJI_PICK]];
function tableEmojiRaw(status){
 ensureCustomText();
 var v=(S.theme.tableEmoji||{})[status];
 if(v==="none")return "";
 if(v){var rev={};Object.keys(TABLE_FACE_TO_BODY).forEach(function(k){
   if(!rev[TABLE_FACE_TO_BODY[k]])rev[TABLE_FACE_TO_BODY[k]]=k});
  if(rev[v])v=rev[v]}
 return v||TABLE_EMOJI_DEF[status]||""}
function tableStatusEmoji(status){
 var e=tableEmojiRaw(status);
 return e?dressedAnimalHtml(e,"tbl-emo st-"+status)+" ":""}
function tableScrollEmojiHtml(){
 ensureCustomText();
 var v=(S.theme.tableEmoji||{}).scroll;
 var e=v==="none"?"":(v||tableEmojiRaw("busy"));
 return e?dressedAnimalHtml(e,"")+" ":""}
/* 桌台灵动岛开关：总开关 + 开台/空闲/已预订各一个，关了该状态不显示灵动岛 */
function islandShowCfg(){
 var c=(S.theme&&S.theme.islandShow)||{};
 return{busy:c.busy===true,free:c.free===true,reserved:c.reserved===true}}
function islandKindOn(kind){
 if(S.theme.tableScroll!==true)return false;
 var c=islandShowCfg();
 if(kind==="free")return c.free;
 if(kind==="reserved")return c.reserved;
 return c.busy}
/* 桌台灵动岛：黑胶囊滚动会员名/电话/开台时间；开关关了不显示 */
function tableLayoutCfg(){
 var c=(S.theme&&S.theme.tableLayout)||{};
 var w=parseInt(c.cardW,10)||0,h=parseInt(c.cardH,10)||0;
 return{dir:c.dir==="col"?"col":"row",
  cols:Math.max(0,Math.min(20,parseInt(c.cols,10)||0)),
  rows:Math.max(0,Math.min(20,parseInt(c.rows,10)||0)),
  size:["s","m","l","xl"].indexOf(c.size)>=0?c.size:"m",
  cardW:w?Math.max(120,Math.min(360,w)):0,
  cardH:h?Math.max(80,Math.min(280,h)):0}}
/* 排列数量优先：横排每行/纵排每列设了数量就按数量排，卡片宽自适应；
   卡片长度(cardW)/卡片大小只在没设数量时决定每行几个 */
function tblArrangeStyle(lay,min){
 if(lay.dir==="col"){
  var cw=lay.cardW||min;
  return "grid-auto-flow:column;grid-template-rows:repeat("+(lay.rows||4)
   +",auto);grid-template-columns:none;grid-auto-columns:minmax(min(150px,100%),"
   +cw+"px);justify-content:start;overflow-x:auto;padding-bottom:6px"}
 if(lay.cols)return "grid-template-columns:repeat("+lay.cols+",minmax(0,1fr))";
 if(lay.cardW)return "grid-template-columns:repeat(auto-fill,minmax(min("
  +lay.cardW+"px,100%),"+lay.cardW+"px));justify-content:start";
 return "grid-template-columns:repeat(auto-fill,minmax("+min+"px,1fr))"}
function tableGridStyle(){
 var c=tableLayoutCfg();
 var min={s:138,m:176,l:218,xl:264}[c.size];
 var st=tblArrangeStyle(c,min);
 if(c.cardH)st+=";--tbl-card-h:"+c.cardH+"px";
 return st}
/* 桌台卡长宽自定义：桌台设置与自定义系统共用同一配置 S.theme.tableLayout.cardW/cardH */
function tableCardSizeHtml(){
 var c=tableLayoutCfg();
 var w=c.cardW||220,h=c.cardH||180;
 function row(k,label,val,min,max){
  return '<div class="row" style="align-items:center;margin-top:10px"><b>'+label+'</b>'
   +'<input type="range" min="'+min+'" max="'+max+'" step="2" value="'+val
   +'" data-tbl-size="'+k+'" aria-label="'+label+'" style="flex:1;min-width:140px">'
   +'<input type="number" min="'+min+'" max="'+max+'" step="2" value="'+val
   +'" data-tbl-size-num="'+k+'" aria-label="'+label+'数字" style="width:90px"><span>px</span></div>'}
 var tf=Math.min(160,Math.max(80,parseInt((S.theme||{}).tblFont,10)||112));
 return '<div class="tbl-size-box"><div class="row" style="align-items:center"><b>桌台卡长度</b>'
  +'<span class="muted">宽和高分别调，拖动实时预览</span><span class="grow"></span>'
  +'<button class="btn" data-act="tbl-size-reset">恢复自动大小</button></div>'
  +row("cardW","长度（宽）",w,120,360)
  +row("cardH","高度",h,80,280)
  +'<div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;margin-top:14px">'
  +'<div style="flex:1;min-width:240px"><div class="row" style="align-items:center"><b>桌台卡字大小</b>'
  +'<span class="muted">左右拉，右边实时演示，只影响桌台卡</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px">'
  +'<input type="range" min="80" max="160" step="2" value="'+tf+'" data-tbl-font="1" aria-label="桌台卡字大小" style="flex:1;min-width:140px">'
  +'<input type="number" min="80" max="160" step="2" value="'+tf+'" data-tbl-font-num="1" aria-label="桌台卡字大小数字" style="width:80px"><span>%</span>'
  +'<button class="btn" data-act="tbl-font-reset">恢复默认</button></div></div>'
  +'<div class="tbl-size-preview grid-tables tbl-'+c.size+'" style="overflow-x:auto;'+tableGridStyle()+'">'
  +'<button type="button" class="table-card busy tbl-size-demo" style="width:'+w+'px;height:auto;min-height:'+h+'px;max-height:none;box-sizing:border-box"><div class="tbl-head">'+shapeHtml({name:"A1"})+'<b class="tbl-name">A1</b></div>'
  +'<div class="tbl-body"><div class="muted">大厅 · 营业中</div><div class="muted">6人桌</div><div class="money">128.00</div><div class="muted">已开台 32分钟</div></div></button></div></div></div>'}
function tableCardSizeApply(k,v){
 if(!S.theme.tableLayout)S.theme.tableLayout={};
 var lim=k==="cardW"?[120,360]:[80,280];
 /* 另一维没设过时按预览默认值固定，避免调宽时高度塌陷、调高时宽度塌陷 */
 if(!S.theme.tableLayout.cardW)S.theme.tableLayout.cardW=220;
 if(!S.theme.tableLayout.cardH)S.theme.tableLayout.cardH=180;
 S.theme.tableLayout[k]=Math.max(lim[0],Math.min(lim[1],parseInt(v,10)||lim[0]));
 var c=tableLayoutCfg();
 $$("[data-tbl-size],[data-tbl-size-num]").forEach(function(x){
  var kk=x.getAttribute("data-tbl-size")||x.getAttribute("data-tbl-size-num");
  if(c[kk])x.value=c[kk]});
 $$(".tbl-size-demo").forEach(function(x){
  x.style.width=c.cardW+"px";x.style.height="auto";x.style.minHeight=c.cardH+"px";x.style.maxHeight="none";
  if(x.parentElement)x.parentElement.style.cssText="overflow-x:auto;"+tableGridStyle()});
 islMeasureAll();save()}


/* 用户名字背景：预设/取色/渐变双色 + 文字颜色 */
var NAME_BG_PRESETS=[["mainbg","主界面色","#F5EFE6","#7a5a24"],["blackgold","黑金","linear-gradient(150deg,#34353f,#141519 62%,#241c10)","#f5f1e6"],
 ["darkred","深红","linear-gradient(150deg,#7a1622,#3d0a10)","#ffe9e4"],
 ["darkblue","深蓝","linear-gradient(150deg,#173a6e,#0a1c38)","#e4f0ff"],
 ["darkgreen","墨绿","linear-gradient(150deg,#14532d,#07271a)","#e2ffe9"],
 ["purple","紫","linear-gradient(150deg,#5b21b6,#2a0a52)","#f1e8ff"],
 ["gold","鎏金","linear-gradient(150deg,#f0d9a0,#b98a45)","#241a08"],
 ["white","米白","linear-gradient(150deg,#fffaf0,#e8dfc8)","#241a08"],
 ["transparent","透明","transparent","#f5f1e6"]];
function nameBgCfg(){
 if(!S.theme.nameBg||typeof S.theme.nameBg!=="object")S.theme.nameBg={};
 var c=S.theme.nameBg;
 if(!c.preset)c.preset="mainbg";
 if(c.preset==="blackgold"&&!S.theme.nameBgMain20261220){c.preset="mainbg";S.theme.nameBgMain20261220=1}
 else if(c.preset!=="blackgold")S.theme.nameBgMain20261220=1;
 if(!c.c1)c.c1="#34353f";if(!c.c2)c.c2="#241c10";
 if(!c.text)c.text="";if(c.grad===undefined)c.grad=true;
 return c}
function nameBgValue(){
 var c=nameBgCfg();
 if(c.preset==="mainbg")return /^#[0-9a-f]{6}$/i.test(S.theme.bg||"")?S.theme.bg:"#F5EFE6";
 if(c.preset==="custom")
  return c.grad?("linear-gradient(150deg,"+c.c1+","+c.c2+")"):c.c1;
 var pr=NAME_BG_PRESETS.filter(function(x){return x[0]===c.preset})[0];
 return pr?pr[2]:NAME_BG_PRESETS[0][2]}
function applyNameBg(){
 var c=nameBgCfg(),r=document.documentElement;
 r.style.setProperty("--name-bg",nameBgValue());
 var fg=c.text;
 if(!fg){var pr=NAME_BG_PRESETS.filter(function(x){
   return x[0]===c.preset})[0];fg=pr?pr[3]:"#7a5a24"}
 r.style.setProperty("--name-fg",fg)}
function nameBgHtml(){
 var c=nameBgCfg();
 return '<div class="card" id="nameBgCard"><h3>用户名字背景</h3>'
  +'<div class="row" style="align-items:center;flex-wrap:wrap">'
  +NAME_BG_PRESETS.map(function(pr){
    return '<button class="btn'+(c.preset===pr[0]?" pri":"")
     +'" data-act="namebg-preset" data-v="'+pr[0]+'" aria-pressed="'
     +(c.preset===pr[0])+'" style="background:'+pr[2]+';color:'+pr[3]
     +'">'+pr[1]+(c.preset===pr[0]?" · 已选":"")+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;flex-wrap:wrap;margin-top:12px">'
  +'<b>自定义颜色</b><input type="color" value="'+c.c1+'" data-namebg="c1" aria-label="背景颜色一">'
  +'<input type="color" value="'+c.c2+'" data-namebg="c2" aria-label="背景颜色二">'
  +'<label class="switch"><input type="checkbox" data-namebg-grad'
  +(c.grad?" checked":"")+'> 渐变双色</label>'
  +'<b>名字文字颜色</b><input type="color" value="'+(c.text||"#f5f1e6")
  +'" data-namebg="text" aria-label="名字文字颜色">'
  +'<button class="btn" data-act="namebg-reset">恢复默认</button></div>'
  +'<div style="margin-top:14px"><span style="display:inline-flex;align-items:center;gap:10px;'
  +'padding:8px 24px 8px 10px;border-radius:999px;border:2px solid rgba(227,201,143,.9);'
  +'background:'+nameBgValue()+'"><span class="lc-avatar">罗</span>'
  +'<span style="font-size:30px;font-weight:900;letter-spacing:.1em;color:'
  +(c.text||"#f5f1e6")+'">罗夏</span></span></div></div>'}
function tableIslandHtml(info,kind){
 if(!String(info||"").trim())return "";
 /* 灵动岛没打开：桌台信息按普通文字显示在桌台卡上 */
 if(!islandKindOn(kind||"busy")){
  if(info==="空闲"||info==="已结账")return "";/* 徽章已写，不重复 */
  return '<div class="tbl-info-text">'+esc(info)+"</div>"}
 var emoH=((S.theme.tableEmoji||{}).scroll?tableScrollEmojiHtml():tableStatusEmoji(kind||"busy"));
 /* 动态效果关了也保留灵动岛胶囊，只停动画，不降成普通文字。
    短不滚/长完整滚由 islMeasureAll 按实测像素判, 不按字符数 */
 var _one='<span class="isl-copy">'+emoH+esc(info)+'</span>';
 return '<div class="tbl-scroll island-'+(kind||"busy")+islInClass(kind||"busy",info)+'" aria-label="'+esc(info)+'">'
  +'<span class="island-dot" aria-hidden="true"></span>'
  +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
  +_one+'<span class="isl-copy" aria-hidden="true">'+emoH+esc(info)+'</span>'
  +"</span></span></div>"}
/* 灵动岛恒定像素/秒: 时长=实测一份宽度/速度, 所有桌同速; 停顿1.4s后滚完整圈再循环;
   相位锚全局时钟, 整页重渲染不跳回开头 */
var _islSeen={};
function islInClass(kind,info){var k=kind+"|"+info;
 if(_islSeen[k])return "";_islSeen[k]=1;return " isl-in"}
function islSpeedPx(){var v=parseInt(S.theme&&S.theme.tableScrollSpeed,10)||12;
 return Math.max(12,Math.min(160,Math.round(540/v)))}/* 旧秒/圈->px/s, 默认12->45 */
var ISL_PAUSE_MS=1400;
function islMeasureAll(){
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 if(document.body.classList.contains("dyn-off")
   &&!document.body.classList.contains("tbl-island-on"))return;
 var speed=islSpeedPx(),jobs=[];
 $$(".tbl-scroll").forEach(function(box){
  var mask=box.querySelector(".tbl-scroll-mask"),
      inner=box.querySelector(".tbl-scroll-inner"),
      copy=box.querySelector(".isl-copy");
  if(!mask||!inner||!copy)return;
  jobs.push({box:box,inner:inner,
   copyW:copy.offsetWidth,viewW:mask.clientWidth})});/* 先批量读 */
 jobs.forEach(function(j){/* 再批量写 */
  (j.inner.getAnimations?j.inner.getAnimations():[])
   .forEach(function(a){a.cancel()});
  if(!j.copyW||!j.viewW)return;/* 隐藏中, 等下次 */
  var gap=36;
  j.box.dataset.islCopyW=j.copyW;
  j.box.dataset.islSpeed=speed;
  if(j.copyW-gap<=j.viewW+2){j.box.classList.add("island-static");
   j.box.dataset.islMode="static";j.box.dataset.islCycleMs=0;return}
  j.box.classList.remove("island-static");
  var scrollMs=j.copyW/speed*1000,cycleMs=ISL_PAUSE_MS+scrollMs;
  var anim=j.inner.animate([
   {transform:"translateX(0)",offset:0},
   {transform:"translateX(0)",offset:ISL_PAUSE_MS/cycleMs},
   {transform:"translateX("+(-j.copyW)+"px)",offset:1}],
   {duration:cycleMs,iterations:Infinity,easing:"linear"});
  anim.currentTime=performance.now()%cycleMs;/* 全局时钟相位, 重渲染不重置 */
  j.box.dataset.islMode="scroll";
  j.box.dataset.islCycleMs=Math.round(cycleMs)})}
window.addEventListener("resize",function(){
 clearTimeout(window._islRz);window._islRz=setTimeout(islMeasureAll,150)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){islMeasureAll()});
/* 桌台显示信息全可改：字段开关 / 顺序 / 名称（自定义系统里改，立即生效） */
var TABLE_FIELDS_DEF=[["name","桌台名",1],["status","状态",1],["seats","座位数",1],
 ["amount","金额",1],["member","会员",1],["phone","电话",1],["people","人数",1],
 ["opened","开台时间",1],["elapsed","已用时间",1],["reserve","预订",1],
 ["waiter","服务员",0],["type","桌台类型",0],["area","区域",0],["deposit","押金",0]];
function tableFieldsCfg(){
 var saved=Array.isArray(S.theme.tableFields)?S.theme.tableFields:[];
 var out=[],seen={};
 saved.forEach(function(f){
  var def=TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0];
  if(def&&!seen[f.k]){seen[f.k]=1;
   out.push({k:f.k,on:f.on!==false,label:f.label||def[1]})}});
 TABLE_FIELDS_DEF.forEach(function(d){
  if(!seen[d[0]])out.push({k:d[0],on:!!d[2],label:d[1]})});
 S.theme.tableFields=out;return out}
/* 桌台霓虹状态：开台 busy / 已打预结单 prebill / 预订 reserved / 结账完 paid；空闲 free 不显示霓虹特效。
   预结单绑订单签名，加菜退菜后自动变回开台色；联台成员跟随主桌 */
var TABLE_NEON_DEF={busy:"#ff5a1f",prebill:"#e0218a",reserved:"#2f7bff",paid:"#00c853",free:"#22c55e"};
/* 桌台卡背景：每种状态 彩虹/单色/无 + 单色颜色，存 S.theme.tableBg */
var TABLE_BG_DEF={free:{mode:"solid",color:"#F5EFE6"},busy:{mode:"rainbow",color:"#ffd9c2"},
 prebill:{mode:"rainbow",color:"#f9cfe6"},reserved:{mode:"rainbow",color:"#c9defc"},
 paid:{mode:"rainbow",color:"#c8eed6"}};
function tableBgCfg(){var c=(S.theme&&S.theme.tableBg)||{},out={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  var v=c[k]||{},d=TABLE_BG_DEF[k];
  out[k]={mode:["rainbow","solid","none"].indexOf(v.mode)>=0?v.mode:d.mode,
   color:/^#[0-9a-fA-F]{6}$/.test(v.color||"")?v.color:d.color}});
 return out}
function tableNeonColors(){
 var c=(S.theme&&S.theme.tableNeonColors)||{},out={};
 ["busy","prebill","reserved","paid","free"].forEach(function(k){
  out[k]=/^#[0-9a-fA-F]{6}$/.test(c[k]||"")?c[k]:TABLE_NEON_DEF[k]});
 return out}

/* 桌台边框：颜色边 / 彩虹边 / 无边，存 S.theme.tableBorder，默认状态色宽边、空闲无宽边 */
var TABLE_BORDER_DEF={free:"none",busy:"solid",prebill:"solid",reserved:"solid",paid:"solid"};
function tableBorderCfg(){var c=(S.theme&&S.theme.tableBorder)||{},out={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  out[k]=["rainbow","solid","none"].indexOf(c[k])>=0?c[k]:TABLE_BORDER_DEF[k]});
 return out}
/* 预订桌台独立设置：与营业桌台分开存 S.theme.reserveTable，
   首次按当前自定义桌台设置抄一份，之后在预订系统里改只影响预订桌台 */
var RES_TABLE_FIELDS_DEF=[["time","预订时间",1],["name","客人姓名",1],["people","人数",1],
 ["amount","金额",1],["banquet","宴会类型",1],["sales","销售",1],["deposit","押金",1],
 ["note","备注",1]];/* 桌台卡不显示预点菜内容（罗夏 2026-12-19） */
function reserveTableCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.reserveTable){
  var lay=tableLayoutCfg();
  S.theme.reserveTable={bg:tableBgCfg(),border:tableBorderCfg(),neon:tableNeonColors(),
   neonOn:S.theme.tableNeon!==false,fontSize:17,textAuto:true,textColor:"#ffffff",
   layout:{dir:lay.dir,cols:lay.cols,rows:lay.rows,size:lay.size,cardW:lay.cardW,cardH:lay.cardH},
   showGraphic:true,showSeats:true,
   island:{on:false,free:false,reserved:false,busy:false,
    speed:S.theme.tableScrollSpeed||12,mode:S.theme.islandMode||"classic",
    colors:islandCustomColors()}}}
 var c=S.theme.reserveTable;
 if(!c.bg)c.bg={};if(!c.border)c.border={};if(!c.neon)c.neon={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  var v=c.bg[k]||{},d=TABLE_BG_DEF[k];
  c.bg[k]={mode:["rainbow","solid","none"].indexOf(v.mode)>=0?v.mode:d.mode,
   color:/^#[0-9a-fA-F]{6}$/.test(v.color||"")?v.color:d.color};
  if(["rainbow","solid","none"].indexOf(c.border[k])<0)c.border[k]=TABLE_BORDER_DEF[k];
  if(!/^#[0-9a-fA-F]{6}$/.test(c.neon[k]||""))c.neon[k]=TABLE_NEON_DEF[k]});
 if(c.neonOn===undefined)c.neonOn=true;
 c.fontSize=Math.max(12,Math.min(26,parseInt(c.fontSize,10)||17));
 if(c.textAuto===undefined)c.textAuto=true;
 if(!/^#[0-9a-fA-F]{6}$/.test(c.textColor||""))c.textColor="#ffffff";
 if(!c.layout)c.layout={};
 var l=c.layout;
 l.dir=l.dir==="col"?"col":"row";
 l.cols=Math.max(0,Math.min(20,parseInt(l.cols,10)||0));
 l.rows=Math.max(0,Math.min(20,parseInt(l.rows,10)||0));
 if(["s","m","l","xl"].indexOf(l.size)<0)l.size="m";
 l.cardW=l.cardW?Math.max(120,Math.min(360,parseInt(l.cardW,10)||0)):0;
 l.cardH=l.cardH?Math.max(80,Math.min(320,parseInt(l.cardH,10)||0)):0;
 if(c.showGraphic===undefined)c.showGraphic=true;
 if(c.showSeats===undefined)c.showSeats=true;
 if(!c.island)c.island={};
 var isl=c.island;
 ["on","free","reserved","busy"].forEach(function(k){isl[k]=isl[k]===true});
 isl.speed=Math.max(4,Math.min(30,parseInt(isl.speed,10)||12));
 if(!ISLAND_MODES.some(function(m){return m[0]===isl.mode}))isl.mode="classic";
 isl.colors=Object.assign({bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",
  glow:"#c9a86a",border:"rgba(255,255,255,.18)"},isl.colors||{});
 return c}
function reserveTableFieldsCfg(){
 var c=reserveTableCfg();
 var saved=Array.isArray(c.fields)?c.fields:[],out=[],seen={};
 saved.forEach(function(f){
  var def=RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0];
  if(def&&!seen[f.k]){seen[f.k]=1;
   out.push({k:f.k,on:f.on!==false,label:f.label||def[1]})}});
 RES_TABLE_FIELDS_DEF.forEach(function(d){
  if(!seen[d[0]])out.push({k:d[0],on:!!d[2],label:d[1]})});
 c.fields=out;return out}
function reserveIslandColors(){
 var isl=reserveTableCfg().island;
 if(isl.mode==="custom")return isl.colors;
 var m=ISLAND_MODES.filter(function(x){return x[0]===isl.mode})[0];
 return (m&&m[2])||ISLAND_MODES[1][2]}
