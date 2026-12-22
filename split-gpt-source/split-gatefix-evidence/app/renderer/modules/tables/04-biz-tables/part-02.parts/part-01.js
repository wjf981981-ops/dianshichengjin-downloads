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
