/* 点食成金补丁层 patch-12-dscj-multi-machine.js（原 index.html 78335 行，须在主脚本后按序加载） */
/* ===== 多机: 主机权威 + 副机完整系统, 字段级同步, SSE瞬间推送 =====
   副机不锁迎宾: 登录账号决定权限(员工营业/预定, 老板全功能)。
   任一台改数据立刻推送主机, 主机广播所有副机当场刷新; 轮询只兜底。
   副机定时拉全量快照存本机灾备(只在本机恢复用, 不生成导出文件);
   主机坏了副机一键顶替为主机。平时以主机为总账, 不各记各的。 */
(function(){
"use strict";
var MM_EXCLUDE={_rev:1,_writer:1,_updatedAt:1,_bigData:1,sec:1,printers:1,printQueue:1,printRecords:1,printFaults:1,printCfg:1,logs:1,accountOps:1,theme:1,memberLedgerArchive:1,stockLedgerArchive:1,handoversArchive:1,logsArchive:1,payRecordsArchive:1};
/* T446: 账号/人员/集团类主机专属, 副机只拉不推(服务端同样拒绝) */
var MM_HOST_ONLY={storeAccounts:1,account:1,groups:1,employees:1,staffRoles:1,currentStoreId:1,dangerAuth:1,dangerAudit:1};
var MM={cfg:null,mode:"local",connected:false,base:{},baseHash:{},rev:0,
  pushing:false,pullTimer:null,sseAbort:null,conflicts:[],lastSyncAt:0,
  snapAt:0,started:false,hostDevices:[],pairCode:"",localIps:[],discovered:[]};
window.__mm=MM;
function mmEsc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function mmToast(t){try{if(typeof toast==="function")toast(t)}catch(e){}}
function mmFields(){return Object.keys(window.S||{}).filter(function(f){return !MM_EXCLUDE[f]})}
function mmJson(f){try{return JSON.stringify(window.S[f])}catch(e){return undefined}}
function mmEq(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function mmClone(v){return v===undefined?undefined:JSON.parse(JSON.stringify(v))}

/* ---------- 三方合并: base=上次同步, server=主机现值, local=本机现值 ---------- */
var MM_DELTA={balance:1,giftBalance:1,points:1,totalSpent:1,qty:1,stock:1};
/* 本机已落主机的流水增量(mmApplyRemote 按流水id对账填入):
   合并 members 时从本机增量里扣掉, 同一笔不叠加两次 */
var mmAppliedDelta=null;
function mmEntId(o){if(!o||typeof o!=="object")return null;
  var v=o.id!=null?o.id:(o.key!=null?o.key:null);
  return v==null||v===""?null:String(v)}
function mmMerge3(base,server,local,path,conf){
  var key=path.split(".").pop();
  /* 权益卡次数增量合并: 剩1次两台各核销1次 -> 合并-1, 钳0报超额,
     不能两边都变0就当同一笔; 两边同值增加(同一次重置/续卡)不叠加 */
  if(key==="usesLeft"&&/^members\..*\.cards\./.test(path)
     &&typeof base==="number"&&typeof server==="number"&&typeof local==="number"){
    if(server===local&&server>base)return server;
    var mergedUses=server+(local-base);
    if(mergedUses<0){conf.push(path+"(权益卡次数超额核销 合并后"+mergedUses
      +"次,已钳制为0,超额"+(-mergedUses)+"次已记应补偿)");return 0}
    return mergedUses}
  if(key==="n"&&/\.dailyUsed\.n$/.test(path)
     &&typeof base==="number"&&typeof server==="number"&&typeof local==="number"){
    if(server<base&&local<base)return Math.max(server,local);
    return Math.max(0,server+(local-base))}
  /* 同一张券两边都从未用变已用: 重复核销冲突(账单异常标记见 mmApplyRemote) */
  if(key==="used"&&/^members\..*\.coupons\./.test(path)
     &&base===false&&server===true&&local===true){
    conf.push(path+"(同一优惠券两台同时核销,后单已自动退单追回)");return true}
  /* 增量字段先算: 两台各扣10都变990, 不能当同一笔, 要叠加成980;
     但本机这笔流水已在主机流水里(响应丢失重试)时扣掉已落增量, 不重复入账 */
  /* 挂账还款并发增量合并: 两台各还60/40(base0)合并100, 不能主机为准丢40;
     超挂账额由 creditNormalizeBills 封顶并标记 creditOverpaid 待核 */
  if(key==="creditPaid"&&/^bills\./.test(path)
     &&typeof base==="number"&&typeof server==="number"&&typeof local==="number"
     &&server!==base&&local!==base)
    return Math.max(0,Math.round((server+(local-base))*100)/100);
  if(typeof base==="number"&&typeof server==="number"&&typeof local==="number"
     &&MM_DELTA[key]&&/(members|inventory|dishes|pointsGifts|coupons)/.test(path)
     &&server!==base&&local!==base){
    var delta=local-base,parts=path.split(".");
    if(mmAppliedDelta&&parts[0]==="members"&&parts.length>=3
       &&mmAppliedDelta[parts[1]]&&typeof mmAppliedDelta[parts[1]][key]==="number")
      delta-=mmAppliedDelta[parts[1]][key];
    var merged=Math.round((server+delta)*100)/100;
    /* 下限钳制: 两机各扣600余额-200/各兑200分积分-200/礼品券库存超卖,
       钳到0并报冲突, 不让负数账实继续滚 */
    if(merged<0&&(/^(members)\./.test(path)
       &&(key==="balance"||key==="giftBalance"||key==="points"||key==="totalSpent")
       ||/^(pointsGifts|coupons)\./.test(path)&&key==="stock")){
      conf.push(path+"(合并超扣/超卖 "+merged+",已钳制为0,超额"+(-merged)+"已挂账追回)");
      return 0}
    return merged;
  }
  if(mmEq(local,base))return mmClone(server);
  if(mmEq(server,base))return mmClone(local);
  if(mmEq(server,local)&&!(server&&typeof server==="object"))
    return mmClone(server);
  if(typeof base==="number"&&typeof server==="number"&&typeof local==="number"
     &&/^seq\./.test(path))return Math.max(server,local);
  if(Array.isArray(base)&&Array.isArray(server)&&Array.isArray(local)){
    var allEnt=[base,server,local].every(function(a){
      return a.every(function(o){return mmEntId(o)!=null})});
    if(allEnt){
      var bMap={},sMap={},lMap={};
      base.forEach(function(o){bMap[mmEntId(o)]=o});
      server.forEach(function(o){sMap[mmEntId(o)]=o});
      local.forEach(function(o){lMap[mmEntId(o)]=o});
      var out=[],seen={};
      server.forEach(function(o){var id=mmEntId(o);seen[id]=1;
        if(!(id in lMap)){ /* 本机删了 */
          if(id in bMap&&mmEq(o,bMap[id]))return; /* 主机没改, 删除生效 */
          if(id in bMap)conf.push(path+"#"+id+"(本机删/主机改,保留主机)");
          out.push(mmClone(o));return}
        out.push(mmMerge3(bMap[id],o,lMap[id],path+"."+id,conf))});
      local.forEach(function(o){var id=mmEntId(o);if(seen[id])return;
        if(id in bMap){ /* 主机删了 */
          if(mmEq(o,bMap[id]))return;
          conf.push(path+"#"+id+"(主机删/本机改,保留本机)");out.push(mmClone(o));return}
        out.push(mmClone(o))});
      return out;
    }
    conf.push(path+"(两边都改,以主机为准)");return mmClone(server);
  }
  if(base&&server&&local&&typeof base==="object"&&typeof server==="object"
     &&typeof local==="object"&&!Array.isArray(base)&&!Array.isArray(server)&&!Array.isArray(local)){
    var out2={},keys={};
    [base,server,local].forEach(function(o){Object.keys(o).forEach(function(k){keys[k]=1})});
    Object.keys(keys).forEach(function(k){
      var inB=k in base,inS=k in server,inL=k in local;
      if(inB&&!inL){if(inS&&!mmEq(server[k],base[k])){
        conf.push(path+"."+k+"(本机删/主机改,保留主机)");out2[k]=mmClone(server[k])}return}
      if(inB&&!inS){if(inL&&!mmEq(local[k],base[k])){
        conf.push(path+"."+k+"(主机删/本机改,保留本机)");out2[k]=mmClone(local[k])}return}
      if(!inB){out2[k]=mmMerge3(undefined,server[k],local[k],path+"."+k,conf);return}
      out2[k]=mmMerge3(base[k],server[k],local[k],path+"."+k,conf)});
    return out2;
  }
  if(key==="price"&&typeof server==="number"&&typeof local==="number")
   conf.push(path+"(改价冲突 主机"+server+" 副机"+local+" 以主机为准,已记审计待人工确认)");
  else conf.push(path+"(两边都改,以主机为准)");
  return mmClone(server);
}
function mmDedupeBills(bills,conf){
  if(!Array.isArray(bills))return bills;
  /* 只删真重复: 同id/同checkoutKey(同桌同次结账)/同真支付交易号。
     同桌同额同方式10分钟内是快餐奶茶/AA分结的真实账单, 绝不能按金额签名删。 */
  var out=[],seenId={},seenCk={},seenTrade={};
  bills.forEach(function(b){
    if(!b||typeof b!=="object"){out.push(b);return}
    if(b.id!=null&&seenId[String(b.id)]){
      conf.push("bills(同单号重复,只留一单)");return}
    var ck=b.checkoutKey||(b.tableId&&b.openedAt?b.tableId+"|"+b.openedAt:"");
    if(ck&&!b.split&&!b.voided&&seenCk[ck]){
      b.voided=true;b.dupCheckout=true; /* 留审计不计营业额, 不删单 */
      conf.push("bills(同桌重复结账,重复单已作废)");out.push(b);return}
    var trade=b.payTradeNo||b.payOutTradeNo||"";
    if(trade&&!b.voided&&seenTrade[trade]){
      b.voided=true;b.dupCheckout=true;
      conf.push("bills(同支付交易号重复,重复单已作废)");out.push(b);return}
    if(b.id!=null)seenId[String(b.id)]=1;
    if(ck&&!b.split&&!b.voided)seenCk[ck]=1;
    if(trade&&!b.voided)seenTrade[trade]=1;
    out.push(b)});
  return out;
}
MM.merge3=mmMerge3;MM.dedupeBills=mmDedupeBills;

/* ---------- 配置 ---------- */
function mmCfgLocal(){
  try{return JSON.parse(localStorage.getItem("dscj_mm_cfg")||"{}")}catch(e){return{}}}
function mmCfgSaveLocal(){
  try{localStorage.setItem("dscj_mm_cfg",JSON.stringify(MM.cfg))}catch(e){}
  if(window.dscjMm&&window.dscjMm.setConfig){
    window.dscjMm.setConfig({role:MM.cfg.role,hostAddr:MM.cfg.hostAddr||"",
      token:MM.cfg.token||"",deviceName:MM.cfg.deviceName||"",
      startView:MM.cfg.startView||""}).catch(function(){})}
}
/* T673 副机 token 自动轮换: 临近过期(7天内)或旧配对没记过期时间时,
   持现 token 调主机 /mm/rotate 换新, 旧 token 立即作废; 失败保留旧 token 下次再试,
   不断机。轮换后重连 SSE(旧连接用的是旧 token)。 */
var _mmRotating=false,_mmRotateCheckedAt=0;
function mmMaybeRotateToken(force){
  if(_mmRotating||!MM.cfg||MM.cfg.role!=="client"||!MM.cfg.token||MM.mode!=="http")
    return Promise.resolve(false);
  var exp=+MM.cfg.tokenExpiresAt||0;
  if(!force&&exp&&exp-Date.now()>7*86400000)return Promise.resolve(false);
  if(!force&&Date.now()-_mmRotateCheckedAt<3600000)return Promise.resolve(false);
  _mmRotateCheckedAt=Date.now();_mmRotating=true;
  return mmApi("/mm/rotate",{}).then(function(r){
    _mmRotating=false;
    if(r&&r.ok&&r.token){
      MM.cfg.token=r.token;MM.cfg.tokenExpiresAt=r.tokenExpiresAt||0;
      if(r.deviceId)MM.cfg.deviceId=r.deviceId;
      mmCfgSaveLocal();mmSseConnect();
      return true}
    return false}).catch(function(){_mmRotating=false;return false});
}
MM.maybeRotateToken=mmMaybeRotateToken;
function mmSeedFromUrl(){
  try{var q=new URLSearchParams(location.search);
    if(q.get("mm_role"))MM.cfg.role=q.get("mm_role");
    if(q.get("mm_host"))MM.cfg.hostAddr=q.get("mm_host");
    if(q.get("mm_code"))MM.cfg._code=q.get("mm_code");
    if(q.get("mm_name"))MM.cfg.deviceName=q.get("mm_name");
    if(q.get("mm_start"))MM.cfg.startView=q.get("mm_start");
  }catch(e){}
}
function mmHostBase(){
  var a=String(MM.cfg.hostAddr||"").trim().replace(/\/+$/,"");
  if(!a)return "";
  if(!/^https?:\/\//i.test(a))a="http://"+a;
  try{var u=new URL(a);if(!u.port)u.port="17888";return u.origin}catch(e){return a}
}
function mmApi(path,body){
  return fetch(mmHostBase()+path,{method:"POST",
    headers:{"Content-Type":"application/json",
      "Authorization":"Bearer "+(MM.cfg.token||""),
      "X-Device-Id":MM.cfg.deviceId||""}, /* T650 token绑设备 */
    body:JSON.stringify(body||{})}).then(function(r){
      return r.json().then(function(j){j._status=r.status;return j})});
}
function mmKey(){return window.testMode?"pcpos_test_v1":"pcpos_v1"}
/* 多机并发: 上次同步 base 持久化。副机离线改单后重启, 内存 base 已丢,
   没有持久化 base 就分不清"本机离线改的"和"主机新改的", 重连只能整表
   覆盖丢离线单。有 base 才能三方合并补推。 */
var _mmBasePersistT=null;
function mmPersistBaseSoon(){
  if(MM.cfg&&MM.cfg.role!=="client")return;
  clearTimeout(_mmBasePersistT);
  _mmBasePersistT=setTimeout(function(){
    try{
      var payload=JSON.stringify({base:MM.base,baseHash:MM.baseHash,at:Date.now()});
      try{localStorage.setItem("dscj_mm_base",payload);return}catch(e){}
      if(window.dscjDb&&window.dscjDb.save){
        try{window.dscjDb.save("pcpos_mm_base",payload,0,"mm-base",true);return}catch(e){}}
      if(window.dscjIdb&&window.dscjIdb.put)
        window.dscjIdb.put("pcpos_mm_base",{rev:MM.rev,writer:"mm-base",
          updatedAt:Date.now(),payload:payload}).catch(function(){});
    }catch(e){}
  },1200);
}
function mmLoadPersistedBase(){
  var parse=function(p){try{var o=typeof p==="string"?JSON.parse(p):p;
    return o&&o.base&&typeof o.base==="object"?o:null}catch(e){return null}};
  try{var o=parse(localStorage.getItem("dscj_mm_base"));if(o)return Promise.resolve(o)}catch(e){}
  if(window.dscjDb&&window.dscjDb.load){
    try{var r=window.dscjDb.load("pcpos_mm_base");
      if(r&&r.ok&&r.payload){var o2=parse(r.payload);if(o2)return Promise.resolve(o2)}}catch(e){}}
  if(window.dscjIdb&&window.dscjIdb.get)
    return window.dscjIdb.get("pcpos_mm_base").then(function(rec){
      return parse(rec&&(rec.payload||null))}).catch(function(){return null});
  return Promise.resolve(null);
}
function mmClearPersistedBase(){
  try{localStorage.removeItem("dscj_mm_base")}catch(e){}
}

