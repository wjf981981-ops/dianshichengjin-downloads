function syncPush(){
 if(testMode||_syncBusy||!cloudToken()||!window.S)return Promise.resolve();
 var docs=syncCollect();
 if(!docs.length){if(_syncPendingMeta){syncSaveMeta(_syncPendingMeta);_syncPendingMeta=null}
  return Promise.resolve()}
 _syncBusy=true;
 return cloudReq("/api/sync/push",{relay:true,method:"POST",body:{device_id:cloudDeviceId(),docs:docs}})
 .then(function(d){
  var meta=_syncPendingMeta||syncMeta();
  if(!meta._mbase)meta._mbase={};
  /* 会员基准只在该桶被云端接受后才推进到上传值: 冲突被拒时保留旧基准,
     随后拉取合并才能算出本机未上传增量(基准100本机110云端105→115);
     用上传快照不用当前值, 上传途中新增的变动也不被基准吞掉 */
  var _acc={};(d.accepted||[]).forEach(function(a){_acc[a.key]=1});
  Object.keys(_syncPendingMemberRows).forEach(function(bk){
   var parts=docs.filter(function(doc){
    return doc.key===bk||doc.key.indexOf(bk+"~")===0});
   if(!parts.length||!parts.every(function(doc){return _acc[doc.key]}))return;
   (_syncPendingMemberRows[bk]||[]).forEach(function(m){
    if(m&&m.id!=null)meta._mbase[m.id]=syncMemberBase(m)});
   delete _syncPendingMemberRows[bk]});
  (d.accepted||[]).forEach(function(a){if(meta[a.key]){
   meta[a.key].version=a.version;meta[a.key].updated_at=a.updated_at}});
  var busy=(d.rejected||[]).filter(function(x){return x.reason==="busy_retry"});
  if(!busy.length){syncSaveMeta(meta);_syncPendingMeta=null;_syncRetryN=0}
  syncMsg="云同步完成 "+new Date().toLocaleTimeString("zh-CN",{hour12:false})
   +"（上传 "+(d.accepted||[]).length+" 项"
   +((d.rejected||[]).length?"，冲突拒绝 "+d.rejected.length+" 项以云端最新为准":"")+"）";
  if((d.rejected||[]).length)syncPull(true);
  if(busy.length)throw new Error("busy_retry")})
 .catch(function(){
  /* push 失败不提交 meta, 同批数据保留, 退避重试(5/15/30/60秒), 联网恢复自动补推 */
  syncMsg="云同步失败，自动重试中（本地营业不受影响）";
  _syncRetryN=Math.min(_syncRetryN+1,6);
  if(_syncRetryTimer)clearTimeout(_syncRetryTimer);
  _syncRetryTimer=setTimeout(function(){syncNow()},
   [5000,15000,30000,60000,60000,60000][_syncRetryN-1]||60000)})
 .then(function(){_syncBusy=false})}
try{window.addEventListener("online",function(){syncNow()})}catch(e){}
function syncPull(force){
 if(testMode||!cloudToken()||!window.S)return Promise.resolve();
 var since=0;try{since=force?0:(+localStorage.getItem("dscj_sync_cursor")||0)}catch(e){}
 return cloudReq("/api/sync/pull?since="+since,{relay:true}).then(function(d){
  var meta=syncMeta(),changed=[];
  var _allDocs=syncReassembleChunks(d.docs||[]);
  if(_allDocs._chunkIncomplete&&!force)
   setTimeout(function(){syncPull(true)},300);
  _allDocs.forEach(function(doc){
   if(doc.key==="kds_status"){if(doc.device_id!==cloudDeviceId())kdsApplyStatus(doc.payload);return}
   if(doc.key==="report_today")return;
   var bm=/^(members|bills|memberLedger|stockLedger)#(\d+)$/.exec(doc.key||"");
   if(bm){
    if(S._bigData&&S._bigData.truncated&&bm[1]!=="stockLedger")return; /* 截断缓存不拉全量桶进内存 */
    var field=bm[1];if(!Array.isArray(S[field]))S[field]=[];
    var before=JSON.stringify(S[field]);
    S[field]=syncMergeLocal(field,S[field],doc.payload);
    if(field==="members"){if(!meta._mbase)meta._mbase={};
     /* 基准=云端已知值(拉到的原值), 不是合并后本机值: 合并值还没上传,
        若拿它当基准, 下次上传被拒再拉取时本机增量会被算成零而丢失;
        不在本桶的会员基准不动, 其未上传增量不被这次拉取吞掉 */
     (doc.payload||[]).forEach(function(m){if(m&&m.id!=null&&!m._del)meta._mbase[m.id]=
      syncMemberBase(m)})}
    var touched=JSON.stringify(S[field])!==before;
    meta[doc.key]={version:doc.version,updated_at:doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(doc.payload)))};
    if(touched&&changed.indexOf(field)<0)changed.push(field);
    return}
   if(SYNC_DOC_KEYS.indexOf(doc.key)<0)return;
   var m=meta[doc.key]||{version:0,updated_at:0};
   if(["tables","holds","queue","bills","members","memberLedger","coupons","reservations","creditPayments",
      "stockLedger","purchaseOrders","transfers","countSheets","semiJobs","inboundDocs","issueSheets",
      "suppliers","recipes","warehouses","dayCloses","handovers","couponVerifyLog","groupBuyLog",
      "retailExchanges","custFiles","pointsGifts","invoiceRecords","payRecords","waitCall",
      "reserveTasks","rechargePending","transferShortages","memberCardSchemes"].indexOf(doc.key)>=0
      &&Array.isArray(doc.payload)){
    var before2=JSON.stringify(S[doc.key]||[]);
    S[doc.key]=syncMergeLocal(doc.key,S[doc.key]||[],doc.payload);
    meta[doc.key]={version:doc.version,updated_at:doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(S[doc.key])))};
    if(JSON.stringify(S[doc.key])!==before2)changed.push(doc.key);
    return}
   if(doc.updated_at>=m.updated_at&&doc.device_id!==cloudDeviceId()){
    S[doc.key]=doc.payload;
    meta[doc.key]={version:doc.version,updated_at:doc.updated_at,
     hash:syncHash(JSON.stringify(syncStrip(doc.payload)))};
    changed.push(doc.key)}});
  syncSaveMeta(meta);
  try{localStorage.setItem("dscj_sync_cursor",String(d.cursor||since))}catch(e){}
  if(changed.length){try{ledgerArchiveOverflow("memberLedger","memberLedgerArchive",30000)}catch(e){}
  save();render();toast("已同步云端最新数据："+changed.join("、"))}
 }).catch(function(){})}
function syncNow(){return syncPush().then(function(){return syncPull(false)})}
setInterval(function(){relayPoll()},8000);
/* 客人扫码办会员：云端申请自动拉回本机建会员（同手机号不重复），赠送按会员卡方案 */
var _joinBusy=false;
function memberJoinPoll(){
 if(testMode||_joinBusy||!cloudToken()||!window.S)return;
 _joinBusy=true;
 cloudReq("/api/member/applications",{relay:true}).then(function(d){
  var apps=d.applications||[];if(!apps.length)return;
  var ids=[],added=0;
  apps.forEach(function(ap){
   ids.push(ap.id);
   if((S.members||[]).some(function(m){return m.phone===ap.phone}))return;
   ensureMemberCfg();
   var sc0=typeof memSchemeOn==="function"?memSchemeOn():null;
   var nm={id:uid("m"),name:ap.name||("顾客"+String(ap.phone).slice(-4)),phone:ap.phone,
    level:sc0&&sc0.level?sc0.level:memberLevelsSorted()[0].name,
    balance:0,totalSpent:0,points:0,cardNo:newCardNo(),cardStatus:"正常",
    birthday:ap.birthday||"",
    gender:ap.gender==="先生"?"男":ap.gender==="女士"?"女":(ap.gender||""),
    note:ap.note||"",
    cardFee:(memberLevelsSorted().filter(function(l){
     return l.name===(sc0&&sc0.level?sc0.level:memberLevelsSorted()[0].name)})[0]||{}).cardFee||0,
    source:"扫码办会员",
    joinedAt:today(),storeId:S.currentStoreId||"",coupon:null,coupons:[],tags:[],cards:[],cardType:"个人卡"};
   S.members.unshift(nm);added++;
   if(nm.cardFee>0)try{memberLedger(nm,"开卡费",nm.cardFee,0,"扫码办会员")}catch(e){}
   try{memApplySchemeGift(nm,"扫码办会员")}catch(e){}
   try{mpApplyOpenGift(nm)}catch(e){}
   var og=S.promos&&S.promos.filter(function(x){return x.type==="开卡礼"&&promoActiveNow(x)})[0];
   if(og)try{mktIssueCoupon(og,nm,"开卡礼")}catch(e){}
   log("扫码办会员",nm.name+" "+nm.phone+" "+nm.cardNo);
   try{announce("reserve","新会员 "+nm.name+" 扫码办会员成功")}catch(e){}});
  if(added){save();render();toast("新会员 "+added+" 人已自动开通")}
  return cloudReq("/api/member/applications/ack",{relay:true,method:"POST",body:{ids:ids}});
 }).catch(function(){}).then(function(){_joinBusy=false})}
setInterval(function(){memberJoinPoll()},15000);
/* 客人小程序预订/排队：云端申请自动拉回本机 */
var _guestReqBusy=false;
function guestReqPoll(){
 if(testMode||_guestReqBusy||!cloudToken()||!window.S)return;
 _guestReqBusy=true;
 cloudReq("/api/guest/requests",{relay:true}).then(function(d){
  var reqs=d.requests||[];if(!reqs.length)return;
  var ids=[],added=0;
  if(!Array.isArray(S.reservations))S.reservations=[];
  if(!Array.isArray(S.waitCall))S.waitCall=[];
  if(!S.seq)S.seq={};if(!S.seq.waitCall)S.seq.waitCall=1;
  reqs.forEach(function(r){
   ids.push(r.id);
   if(r.type==="reserve"){
    if(S.reservations.some(function(x){return x.guestReqId===r.id}))return;
    var dt=String(r.at||"").split("T");
    S.reservations.unshift({id:uid("r"),guestReqId:r.id,
     name:r.name,phone:r.phone,date:dt[0]||localToday(),
     time:(dt[1]||"18:30").slice(0,5),people:r.people||2,
     table:"",banquet:"散客",source:"小程序预订",deposit:0,
     depositStatus:"未收",status:"待到店",note:r.note||"",flow:"待确认"});
    added++;log("小程序预订",r.name+" "+r.phone+" "+(r.people||2)+"人");
    try{announce("reserve","新预订 "+r.name)}catch(e){}
   }else if(r.type==="queue"){
    if(S.waitCall.some(function(x){return x.guestReqId===r.id}))return;
    var wt={id:uid("wc"),guestReqId:r.id,num:S.seq.waitCall++,
     name:r.name,phone:r.phone,people:r.people||2,time:"",
     note:r.note||"",status:"waiting",createdAt:nowT(),alerted:false};
    S.waitCall.push(wt);added++;
    log("小程序排队",wt.num+"号 "+r.name+" "+wt.people+"人");
    try{announce("reserve","新排队 "+wt.num+"号 "+r.name)}catch(e){}}});
  if(added){save();render();toast("小程序新申请 "+added+" 条已收到")}
  return cloudReq("/api/guest/requests/ack",{relay:true,method:"POST",body:{ids:ids}});
 }).catch(function(){}).then(function(){_guestReqBusy=false})}
setInterval(function(){guestReqPoll()},15000);
setTimeout(function(){guestReqPoll()},7000);
setTimeout(function(){memberJoinPoll()},6000);
setTimeout(function(){try{rechargeRecoverPending()}catch(e){}
 try{if(typeof memPointsExpireCheck==="function")memPointsExpireCheck(false)}catch(e){}},5000);
setInterval(function(){try{rechargeRecoverPending()}catch(e){}
 try{var _pd=localToday();
  if(window._pointsExpireDay!==_pd){window._pointsExpireDay=_pd;
   if(typeof memPointsExpireCheck==="function")memPointsExpireCheck(false)}}catch(e){}},60000);

setInterval(function(){syncNow()},30000);
setTimeout(function(){relayPoll();syncNow()},4000);
function cloudLoginHtml(){
 var a=cloudAccount();
 if(a&&cloudToken()){
  return '<div class="card" style="max-width:640px"><h3>云端账号</h3>'
   +'<p class="muted"><b>'+esc(a.display_name||a.phone||"")+'</b> · '+esc(maskPhone(a.phone||""))
   +' · '+esc(cloudRoleName(a.role))
   +(a.store_id?' · 门店 '+esc(a.store_id):"")
   +(a.group_id?' · 集团 '+esc(a.group_id):"")+'</p>'
   +'<div class="row"><button class="btn danger" data-act="cloud-logout">退出云端账号</button></div></div>'}
 return '<div class="card" style="max-width:640px"><h3>云端账号登录</h3>'
  +'<div class="cols"><label class="f"><span>手机号</span>'
  +'<input id="cloud-login-phone" type="tel" placeholder="手机号" aria-label="云端账号手机号"></label>'
  +'<label class="f"><span>密码</span>'
  +'<input id="cloud-login-pass" type="password" placeholder="密码" aria-label="云端账号密码"></label></div>'
  +'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap"><button class="btn pri big" data-act="cloud-login">云端登录</button>'
  +'<span class="cloud-login-msg" role="status" style="font-weight:800;font-size:15px"></span></div></div>'}
var termF="all",termQ="",opPerson="全部",opType="全部";
var tqArea="全部",tqPicked=null,tqGenerated=false,tqPrintMode=false;
var mergeMode="",mergeSel=[],pendingLink=null,pickMode="",selTableId="",expandedTableId="",lastTableClick={id:"",at:0};
/* 桌台展开查看：鼠标拿走就恢复原样（选中保留，再点一次仍进入） */
document.addEventListener("mouseout",function(e){
 var card=e.target&&e.target.closest?e.target.closest('.table-card.expanded[data-act="table"]'):null;
 if(!card)return;
 if(e.relatedTarget&&card.contains(e.relatedTarget))return;
 card.classList.remove("expanded");card.classList.remove("expand-left");
 if(expandedTableId===card.getAttribute("data-id"))expandedTableId=""});
var memQ={open:"",table:"",waiter:"",co:""},pendingMemberId="",waiterMemberId="";
var ICONS={
 home:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 9.8V20h11V9.8"/><path d="M10 20v-5h4v5"/>',
 biz:'<path d="M4.5 17.5h15"/><path d="M5.5 17.5a6.5 6.5 0 0 1 13 0"/><path d="M12 11V9"/><circle cx="12" cy="7.2" r="1.3"/><path d="M3 20.5h18"/>',
 fast:'<path d="M13 3 5.2 13H10l-1 8 7.8-10H12l1-8z"/>',
 bills:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8.5h5M9.5 12.5h5"/>',
 holds:'<path d="M7 4h10v16l-5-3.6L7 20z"/>',
 call:'<path d="M4 10.2v3.6h2.8L14 19V5l-7.2 5.2H4z"/><path d="M17.2 9.2a4.2 4.2 0 0 1 0 5.6"/>',
 data:'<path d="M6 20v-6M12 20V5M18 20v-9"/><path d="M3.5 20.5h17"/>',
 finance:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11M9 9.2c.6-1 1.7-1.5 3-1.5 1.7 0 3 .9 3 2.2 0 3-6 1.6-6 4.3 0 1.3 1.3 2.2 3 2.2 1.3 0 2.4-.5 3-1.5"/>',
 reports:'<path d="M5 3.5h11L19.5 7v13.5h-14.5z"/><path d="M15.5 3.5V7.5h4"/><path d="M8.5 17v-4M12 17V9.5M15.5 17v-6"/>',
 marketing:'<path d="M4 4.5h6.8L20 13.7a2 2 0 0 1 0 2.8l-3.5 3.5a2 2 0 0 1-2.8 0L4.5 11V4.5z"/><circle cx="8.3" cy="8.3" r="1.5"/>',
 members:'<circle cx="9.5" cy="8.2" r="3.4"/><path d="M4 20c.6-3.1 2.7-4.8 5.5-4.8s4.9 1.7 5.5 4.8"/><path d="M15.8 5.4a3.4 3.4 0 0 1 0 5.9M17.3 15.5c1.6.7 2.6 2.2 2.9 4.5"/>',
 stock:'<path d="M4 8.2 12 4l8 4.2v7.6L12 20l-8-4.2z"/><path d="M4 8.2 12 12.4l8-4.2M12 12.4V20"/>',
 printers:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7.5" rx="2"/><path d="M7 13h10v7H7z"/>',
 scale:'<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M7.5 9h9"/><path d="M8 15.5h.01M12 15.5h.01M16 15.5h.01" stroke-width="2.6"/>',
 devices:'<path d="M9 3.5v5M15 3.5v5"/><path d="M6.5 8.5h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 17.5v3"/>',
 drawer:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/><path d="M9.5 14h5"/>',
 display:'<rect x="3.5" y="5" width="17" height="11" rx="2"/><path d="M7 9h6M7 12.5h10"/><path d="M9 20h6M12 16v4"/>',
 bigscreen:'<rect x="2.5" y="4.5" width="19" height="12" rx="2"/><path d="M6 8.5h7M6 12h12"/><path d="M9 20.5h6M12 16.5v4"/>',
 caller:'<path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
 cardreader:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17"/><path d="M6.5 14.5h4"/>',
 facepay:'<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="9.5" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="10" r=".9" fill="currentColor" stroke="none"/><path d="M9 14.5c.8.9 1.8 1.3 3 1.3s2.2-.4 3-1.3"/>',
 alitouch:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M10.5 17.8h3"/><path d="M9.8 10.2a3.2 3.2 0 0 1 4.4 0M8.2 7.8a5.6 5.6 0 0 1 7.6 0"/>',
 aiscale:'<rect x="4" y="6" width="16" height="13" rx="2.5"/><path d="M7.5 10h6"/><path d="M8 15.5h.01M12 15.5h.01" stroke-width="2.6"/><path d="M17.8 3.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 kds:'<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M6.5 8.5h7M6.5 12h4.5"/><path d="m15.5 12.8 1.8 1.8 3.2-3.6"/><path d="M9 20.5h6M12 17v3.5"/>',
 kiosk:'<rect x="6" y="3.5" width="12" height="13" rx="2"/><path d="M9 7.5h6M9 11h6"/><path d="M12 16.5V20M8.5 20.5h7"/>',
 queue:'<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M13.5 6v2M13.5 11v2M13.5 16v2"/>',
 dianbao:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 6h3M9.8 11h4.4M9.8 14.5h4.4"/><path d="M3.5 8.5a6 6 0 0 1 2-3.2M20.5 8.5a6 6 0 0 0-2-3.2"/>',
 callerid:'<path d="M5.5 4h4l1.5 4.5L8.8 10a12 12 0 0 0 5.2 5.2l1.5-2.2L20 14.5v4a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 6.2 2 2 0 0 1 5.5 4z"/>',
 robot:'<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 8V4.5"/><circle cx="12" cy="4" r="1.2"/><circle cx="9.3" cy="12.5" r="1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.5" r="1" fill="currentColor" stroke="none"/><path d="M9.5 15.8h5M3.5 12.5v3M20.5 12.5v3"/>',
 lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15" r="1.4"/><path d="M12 16.4v1.6"/>',
 sensor:'<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><circle cx="12" cy="17.5" r="1.6"/><path d="M12 15.9V8"/>',
 monitor:'<rect x="3" y="7" width="13" height="10" rx="2.5"/><path d="m16 10.5 5-2.8v8.6l-5-2.8"/><circle cx="9.5" cy="12" r="2.4"/>',
 camera:'<rect x="3" y="7" width="13" height="10" rx="2.5"/><path d="m16 10.5 5-2.8v8.6l-5-2.8"/><circle cx="9.5" cy="12" r="2.4"/>',
 paybox:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M10.5 7h3"/><circle cx="12" cy="12.5" r="2.6"/><path d="M10.8 17.5h2.4"/>',
 miniapp:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 5.5h3M9.8 10h4.4M9.8 13.5h2.8"/><circle cx="12" cy="18.2" r=".9" fill="currentColor" stroke="none"/>',
 store:'<path d="M4.5 9.5 5.8 5h12.4l1.3 4.5"/><path d="M4.5 9.5a2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 4.6 0 2.6 2.6 0 0 0 5.2 0"/><path d="M6.2 12.4V20h11.6v-7.6"/><path d="M10 20v-4.6h4V20"/>',
 system:'<path d="M4.5 7.5H14M18.5 7.5h1M4.5 12h3M11.5 12h8M4.5 16.5h10.5M19.5 16.5h0"/><circle cx="16.2" cy="7.5" r="2"/><circle cx="9.3" cy="12" r="2"/><circle cx="17.2" cy="16.5" r="2"/>',
 reserve:'<rect x="4" y="6" width="16" height="14" rx="2.5"/><path d="M4 10.5h16M8.2 4v4M15.8 4v4"/>',
 boss:'<path d="M11.5 4.5 13.2 9.8 18.5 11.5 13.2 13.2 11.5 18.5 9.8 13.2 4.5 11.5 9.8 9.8z"/><path d="M18.8 16.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
 smart:'<path d="M11.5 4.5 13.2 9.8 18.5 11.5 13.2 13.2 11.5 18.5 9.8 13.2 4.5 11.5 9.8 9.8z"/><path d="M18.8 16.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
 waiter:'<path d="M3.5 10.5a13 13 0 0 1 17 0M6.2 14a8.6 8.6 0 0 1 11.6 0M9 17.4a4.4 4.4 0 0 1 6 0"/><circle cx="12" cy="20" r="1.15" fill="currentColor" stroke="none"/>',
 group:'<path d="M4 21V8l5-3v16"/><path d="M9 21V11l6-3v13"/><path d="M15 21V13l5-2v10"/><path d="M2.5 21h19"/><path d="M6.5 9h.01M6.5 13h.01M12 12h.01M12 16h.01M17.5 15h.01" stroke-width="2.4"/>',
 apply:'<rect x="6" y="4" width="12" height="17" rx="2.5"/><path d="M9.5 4.5a2.5 2.5 0 0 1 5 0"/><path d="M9.5 10.5h5M9.5 14h3.2"/><path d="m14.6 17.6 1.6 1.6 2.8-3"/>',
 tools:'<path d="M14.7 6.3a4.2 4.2 0 0 0-5.6 5L4 16.4V20h3.6l5.1-5.1a4.2 4.2 0 0 0 5-5.6l-2.9 2.9-2.4-.7-.7-2.4 3-2.8z"/>',
 receipt:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3"/>',
 calc:'<rect x="6" y="3.5" width="12" height="17" rx="2.5"/><path d="M9 7.5h6"/><path d="M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01" stroke-width="2.6"/>',
 shot:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.6"/>',
 remote:'<rect x="3.5" y="5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 17v3.5"/><path d="M8.5 11.2a5 5 0 0 1 7 0M10.4 13.6a2.4 2.4 0 0 1 3.2 0"/><circle cx="12" cy="15.4" r=".9" fill="currentColor" stroke="none"/>',
 ime:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M6.5 13.5h.01M17 13.5h.01" stroke-width="2.4"/><path d="M9.5 13.8h5"/>',
 zip:'<path d="M12 3.5v13M7.5 12 12 16.5 16.5 12"/><path d="M4.5 20.5h15"/>',
 ip:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7.5" rx="2"/><path d="M7 13h10v7H7z"/><circle cx="17.2" cy="11.7" r=".9" fill="currentColor" stroke="none"/>',
 chrome:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/><path d="M12 8.4h7.6M8.9 14.2 5.2 19M15.1 14.2 11.4 20.3"/>',
 music:'<path d="M9.5 18.5V6l10-2v12.5"/><circle cx="6.8" cy="18.5" r="2.7"/><circle cx="16.8" cy="16.5" r="2.7"/>',
 wechat:'<path d="M8.8 5.5C5.6 5.5 3 7.8 3 10.7c0 1.6.9 3.1 2.3 4L4.6 17l2.6-1.3c.5.2 1 .2 1.6.2"/><path d="M21 14.6c0-2.7-2.5-4.9-5.5-4.9S10 11.9 10 14.6s2.5 4.9 5.5 4.9c.5 0 1-.1 1.5-.2l2.4 1.2-.7-2.1c1.4-.8 2.3-2.2 2.3-3.8z"/><path d="M13.4 13.4h.01M17.6 13.4h.01" stroke-width="2.5"/>',
 driver:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>',
 net:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>',
 qrgen:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M13.5 13.5h3v3h-3zM20 16.5v3.5h-3.5M13.5 20h.01" stroke-width="2"/>',
 barcode:'<path d="M5 5v14M8.2 5v14M11 5v14M13 5v14M16.4 5v14M19 5v14" stroke-width="1.9"/>',
 note:'<path d="M6 3.5h9L19.5 8v12.5h-13.5z"/><path d="M14.5 3.5V8.5h5M9 12.5h6M9 16h4.5"/>',
 links:'<path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 1 0-6.4-6.4l-1.5 1.5"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 1 0 6.4 6.4l1.5-1.5"/>',
 sysinfo:'<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/><path d="M12 8v4.2M12 14.8h.01" stroke-width="2.2"/>',
 cache:'<path d="M4.5 6.5h15M9.5 6V4h5v2M6.5 6.5l1 13h9l1-13"/><path d="M10 10.5v5.5M14 10.5v5.5"/>',
 logexp:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8h5M9.5 11.5h5"/><path d="M12 17.5v-4M10.2 15.3 12 13.5l1.8 1.8"/>',
 weather:'<circle cx="8" cy="8" r="3.2"/><path d="M8 2.5v1.6M2.5 8h1.6M4.1 4.1l1.2 1.2M11.9 4.1l-1.2 1.2"/><path d="M10.5 20.5h7.2a3.6 3.6 0 0 0 .6-7.1 5 5 0 0 0-9.6 1.2 3.3 3.3 0 0 0 1.8 5.9z"/>',
 bakery:'<path d="M4 21h16M5 21v-6.5A2.5 2.5 0 0 1 7.5 12h9A2.5 2.5 0 0 1 19 14.5V21"/><path d="M5 16.5c1.8 1.6 3.4 1.6 5 0s3.2-1.6 5 0 2.6 1.4 4 .4"/><path d="M12 12V8.5"/><circle cx="12" cy="6" r="1.6"/>',
 security:'<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4.5"/>',
 chat:'<path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.6"/>',
 supply:'<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
 delivery:'<path d="M3 17h4l2-6h6l3 4h3"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M9 6h5l2 5"/>',
 service:'<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="2"/><rect x="17" y="13" width="4" height="6" rx="2"/><path d="M19 19a3 3 0 0 1-3 3h-3"/>',
 people:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2a5 5 0 0 1 5 4.8"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[k]||ICONS.home)+'</svg>'}
var NAV=[["home","首页","🏠",""],["boss","老板AI管家","✨",""],["biz","营业","🍽️","F2"],["fast","快餐","🍔",""],["bills","账单查询","🧾",""],
 ["holds","挂单","📌",""],["call","等位","📣","F5"],["delivery","外卖","🛵",""],["reports","报表","📊",""],["finance","财务","💰",""],
 ["marketing","营销活动","🎁",""],["members","会员","👥","F7"],["stock","库存","📦",""],
 ["printers","打印","🖨️",""],["devices","设备","🔌",""],["monitor","网络监控","📹",""],["group","集团管理","🏢",""],["chat","通讯中心","💬",""],["security","安全防护","🛡️",""],["apply","申请开通","📝",""],["store","店面设置","🏪",""],["miniapp","小程序","📱",""],["system","系统设置","⚙️",""],["reserve","预订","📅","F6"],["bakery","烘焙","🎂",""],["smart","智能中心","🤖",""],["service","客服","🎧",""],["tools","工具","🧰","F9"]];
/* ---------- 业态术语：按版本自动改叫法，切回餐饮版自动恢复 ----------
   零售=商品/临时商品/赠送/退货；奶茶=饮品；酒吧=酒水；烧烤做法=烤法；
   中餐/快餐/火锅/正餐+快餐用菜品原叫法。版本选择区 data-no-term 豁免，
   选项名（快餐等）保持原样才能切换。 */
function bizModeName(){try{return (S&&S.store&&S.store.mode)||""}catch(e){return ""}}
function isRetailMode(){return bizModeName()==="零售"}
function retailHide(){return isRetailMode()?' style="display:none"':""}
function fastLabel(){var m=bizModeName();
 return (m==="零售"||m==="奶茶"||m==="咖啡")?m:(m==="烘焙"?"烘焙收银":"快餐")}
var MODE_TERMS={
 "快餐":[["退菜","退单"],["上菜","出餐"]],
 "零售":[["临时菜","临时商品"],["预点菜","预订商品"],["菜品","商品"],["菜名","商品名"],
  ["特价菜","特价商品"],["点菜","选购"],["加菜","加购"],["赠菜","赠送"],["退菜","退货"],
  ["搜菜","搜商品"],["上菜","出货"],["道菜","件商品"],["里的菜就是","里的商品就是"],
  ["你的菜和","你的商品和"],["没有的菜","没有的商品"],["口味、做法、图片","口味、图片"],
  ["统一菜单","统一商品"],["演示菜单","演示商品目录"],["点餐","选购"],["用餐中","选购中"],
  ["快餐取餐","零售取货"],["取餐号","取货号"],["取餐","取货"],["快餐","零售"],
  ["堂食桌台","零售"],["堂食","零售"],["后厨","仓库"],["桌码","柜台码"],["桌台","柜台"],
  ["服务员","店员"],["沽清","售罄"],["做法","规格"]],
 "奶茶":[["临时菜","临时饮品"],["预点菜","预订饮品"],["菜品","饮品"],["菜名","饮品名"],
  ["特价菜","特价饮品"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜饮品"],["上菜","出杯"],["道菜","杯饮品"],["里的菜就是","里的饮品就是"],
  ["你的菜和","你的饮品和"],["没有的菜","没有的饮品"],["口味、做法、图片","口味、图片"],
  ["点餐","点单"],["快餐取餐","奶茶取茶"],["取餐号","取茶号"],["取餐","取茶"],
  ["快餐","奶茶"],["后厨","吧台"],["沽清","售罄"],["口味","甜度冰量"],["做法","杯型"]],
 "咖啡":[["临时菜","临时饮品"],["预点菜","预订饮品"],["菜品","饮品"],["菜名","饮品名"],
  ["特价菜","特价饮品"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜饮品"],["上菜","出杯"],["道菜","杯饮品"],["点餐","点单"],
  ["快餐取餐","咖啡取咖"],["取餐号","取咖号"],["取餐","取咖"],
  ["快餐","咖啡"],["后厨","吧台"],["沽清","售罄"],["口味","糖度温度"],["做法","杯型做法"]],
 "酒吧":[["临时菜","临时酒水"],["预点菜","预订酒水"],["菜品","酒水"],["菜名","酒水名"],
  ["特价菜","特价酒水"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜酒水"],["上菜","上酒"],["道菜","瓶酒水"],["里的菜就是","里的酒水就是"],
  ["你的菜和","你的酒水和"],["没有的菜","没有的酒水"],["点餐","点单"],
  ["后厨","吧台"],["沽清","售罄"],["口味","喝法"],["做法","存酒"]],
 "烧烤":[["做法","烤法"]],
 "烘焙":[["临时菜","临时产品"],["菜品","产品"],["菜名","产品名"],["点菜","选购"],
  ["加菜","加购"],["赠菜","赠送"],["退菜","退货"],["搜菜","搜产品"],
  ["上菜","出炉"],["做法","规格"],["后厨","烘焙间"],["口味","甜度"],
  ["快餐","烘焙收银"],["取餐号","取货号"],["取餐","取货"]]};
var MODE_UNIT={"零售":"件","奶茶":"杯","咖啡":"杯","酒吧":"瓶"};
function modeTerms(){return MODE_TERMS[bizModeName()]||null}
function retailText(t){var terms=modeTerms();
 if(!terms||typeof t!=="string")return t;
 terms.forEach(function(x){if(t.indexOf(x[0])>=0)t=t.split(x[0]).join(x[1])});
 var unit=MODE_UNIT[bizModeName()];
 if(unit)t=t.replace(/(\d)\s*道(?=$|[：:，,、）)\s])/g,"$1 "+unit);
 return t}
function retailQueryAlt(q){var terms=modeTerms();if(!terms)return q;
 var rev=terms.slice().sort(function(a,b){return b[1].length-a[1].length});
 rev.forEach(function(x){if(q.indexOf(x[1])>=0)q=q.split(x[1]).join(x[0])});
 return q}
var TERM_RE=/菜|道|快餐|做法|口味|取餐|点餐|堂食|后厨|桌台|桌码|服务员|沽清|用餐|菜单/;
