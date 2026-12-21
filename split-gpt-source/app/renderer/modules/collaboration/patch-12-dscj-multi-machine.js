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

/* ---------- 状态应用/推送/拉取 ---------- */
function mmRebind(){
  try{if(window.curTable&&window.S&&Array.isArray(S.tables)){
    var id=window.curTable.id;
    var t=S.tables.find(function(x){return x.id===id});
    if(t)window.curTable=t}}catch(e){}
}
/* 流水对账: 本机新流水id已出现在主机流水里 = 这笔已落主机(响应丢失),
   算出已落的余额/赠送/积分增量, 合并 members 时扣除, 防重复扣款/重复储值 */
function mmLedgerAppliedDelta(fields){
  if(!fields||!Array.isArray(fields.memberLedger))return null;
  var baseLed=[];try{baseLed=MM.base.memberLedger?JSON.parse(MM.base.memberLedger):[]}catch(e){}
  var baseIds={},serverIds={};
  (Array.isArray(baseLed)?baseLed:[]).forEach(function(x){if(x&&x.id!=null)baseIds[x.id]=1});
  fields.memberLedger.forEach(function(x){if(x&&x.id!=null)serverIds[x.id]=1});
  var balTypes={"储值":1,"储值赠送":1,"储值消费":1,"退款退余额":1,"储值调整":1,
    "活动赠余额":1,"开卡礼余额":1,"入会赠送":1,"积分兑换":1,"储值助力返现":1,
    "储值分销佣金":1,"赠余额回收":1,"导入覆盖":1,"导入累加":1,"导入开卡":1};
  var giftTypes={"储值赠送":1,"活动赠余额":1,"开卡礼余额":1,"入会赠送":1,
    "储值助力返现":1,"储值分销佣金":1};
  var out={},found=false;
  (window.S.memberLedger||[]).forEach(function(x){
    if(!x||x.id==null||baseIds[x.id]||!serverIds[x.id])return;
    found=true;
    var d=out[x.memberId]||(out[x.memberId]={balance:0,giftBalance:0,points:0});
    if(balTypes[x.type])d.balance=Math.round((d.balance+(+x.amount||0))*100)/100;
    if(giftTypes[x.type])d.giftBalance=Math.round((d.giftBalance+(+x.amount||0))*100)/100;
    d.points+=(+x.points||0)});
  return found?out:null}
/* T450: 主机下发已剥 passHash/密钥; 本机已有的敏感键保留, 副机登录不被剥空 */
function mmKeepLocalSecrets(oldV,newV,depth){
  if(!oldV||!newV||typeof oldV!=="object"||typeof newV!=="object"||(depth||0)>12)return newV;
  var SEC={kdsPin:1,passHash:1,pass:1,pinHash:1,miniSecret:1,mpSecret:1,mpToken:1,secret:1,appSecret:1,apiKey:1,api_key:1,unlockCode:1,managerCode:1,credential:1,password:1};
  if(Array.isArray(oldV)&&Array.isArray(newV)){
    var byId={};oldV.forEach(function(o){if(o&&typeof o==="object"&&o.id!=null)byId[String(o.id)]=o});
    newV.forEach(function(n,i){var o=(n&&typeof n==="object"&&n.id!=null&&byId[String(n.id)])||oldV[i];
      if(o)mmKeepLocalSecrets(o,n,(depth||0)+1)});
    return newV}
  if(Array.isArray(oldV)||Array.isArray(newV))return newV;
  Object.keys(oldV).forEach(function(k){
    if((SEC[k]||/Secret$/.test(k))&&!(k in newV))newV[k]=oldV[k];
    else if(k in newV)mmKeepLocalSecrets(oldV[k],newV[k],(depth||0)+1)});
  return newV}
function mmHandleConflicts(conf){
 /* T435/T436/T437/T433 冲突落账: 超扣挂账追回(流水幂等)/券超卖挂账/权益卡补偿/改价审计 */
 if(!conf||!conf.length||typeof S==="undefined"||!S)return;
 if(!Array.isArray(S.mmAnomalies))S.mmAnomalies=[];
 if(!Array.isArray(S.memberLedger))S.memberLedger=[];
 conf.forEach(function(c){
  var id="mm-anom-"+c.replace(/[^A-Za-z0-9_.-]/g,"").slice(0,90);
  if(S.mmAnomalies.some(function(a){return a.id===id}))return;
  S.mmAnomalies.unshift({id:id,detail:c,at:new Date().toLocaleString("zh-CN",{hour12:false}),
   status:"待追回/补偿"});
  var m=/^members\.([^.]+)\.(balance|giftBalance|points)\(合并超扣\/超卖 (-?[0-9.]+)/.exec(c);
  if(m){var amt=Math.abs(parseFloat(m[3]))||0;
   var mem=(S.members||[]).filter(function(x){return String(x.id)===m[1]})[0];
   if(mem&&amt){mem.overdraftDebt=Math.round(((+mem.overdraftDebt||0)+amt)*100)/100;
    mem.anomaly="多机超扣挂账追回 "+mem.overdraftDebt;
    if(!S.memberLedger.some(function(x){return x.id===id}))
     S.memberLedger.unshift({id:id,memberId:mem.id,type:"超扣追回挂账",
      amount:m[2]==="points"?0:-amt,points:m[2]==="points"?-amt:0,at:Date.now()})}}
  var s=/^(coupons|pointsGifts)\.([^.]+)\.stock\(合并超扣\/超卖 (-?[0-9.]+)/.exec(c);
  if(s){var arr=s[1]==="coupons"?S.coupons:S.pointsGifts;
   var g=(arr||[]).filter(function(x){return String(x.id)===s[2]})[0];
   if(g)g.oversoldDebt=(+g.oversoldDebt||0)+Math.abs(parseFloat(s[3])||0)}
  var card=/^members\.([^.]+)\.cards\.([^.]+)\.usesLeft\(权益卡次数超额核销/.exec(c);
  if(card){var cm=(S.members||[]).filter(function(x){return String(x.id)===card[1]})[0];
   if(cm){cm.cardCompensationDue=(+cm.cardCompensationDue||0)+1;
    if(!S.memberLedger.some(function(x){return x.id===id}))
     S.memberLedger.unshift({id:id,memberId:cm.id,type:"权益卡超额补偿待补",
      amount:0,points:0,at:Date.now()})}
   if(typeof markCardOverUseBill==="function")markCardOverUseBill(card[2])}
  if(/改价冲突/.test(c)&&typeof log==="function")log("多机改价冲突审计",c);
 });
 S.mmAnomalies=S.mmAnomalies.slice(0,200)}
function mmApplyRemote(fields,hashes,force){
  var changed=[],conf=[];
  var appliedDelta=mmLedgerAppliedDelta(fields);
  Object.keys(fields||{}).forEach(function(f){
    if(MM_EXCLUDE[f])return;
    if(!force&&MM.base[f]!=null&&mmJson(f)!==MM.base[f]
       &&JSON.stringify(fields[f]===undefined?null:fields[f])!==mmJson(f)){
      MM.pullAgain=true;return}
    var serverVal=mmKeepLocalSecrets(window.S[f],fields[f]);
    var serverJson=JSON.stringify(serverVal===undefined?null:serverVal);
    var localJson=mmJson(f);
    if(serverJson===localJson&&MM.base[f]===localJson){
      MM.base[f]=serverJson;
      if(hashes&&f in hashes)MM.baseHash[f]=hashes[f];return}
    /* 两边改成一样但本机还没推: 是两笔独立操作(如各扣余额10),
       走三方合并叠加增量, 不能当已同步 */
    var baseVal;try{baseVal=MM.base[f]!==undefined?JSON.parse(MM.base[f]):undefined}catch(e){}
    if(f==="members")mmAppliedDelta=appliedDelta;
    /* 主机专属字段副机无权改: 本机若被改脏, 以主机为准硬覆盖,
       不能三方合并把本机脏值留下来(还会挡住后续拉取) */
    var merged=MM_HOST_ONLY[f]?mmClone(serverVal)
      :mmMerge3(baseVal,serverVal,window.S[f],f,conf);
    mmAppliedDelta=null;
    if(f==="bills")merged=mmDedupeBills(merged,conf);
    if(f==="members"&&Array.isArray(merged))merged.forEach(function(m){
      if(!m)return;
      if(m.balance<0)m.balance=0;
      if(m.points<0)m.points=0;
      if((m.giftBalance||0)>m.balance)m.giftBalance=m.balance;
      if(m.giftBalance<0)m.giftBalance=0});
    if((f==="pointsGifts"||f==="coupons")&&Array.isArray(merged))
      merged.forEach(function(g){if(g&&g.stock<0)g.stock=0});
    window.S[f]=merged;
    MM.base[f]=serverJson;
    if(hashes&&f in hashes)MM.baseHash[f]=hashes[f];
    changed.push(f);
  });
  try{if(Array.isArray(window.S&&S.bills))flagDupCouponBills(S.bills);
   mmHandleConflicts(conf)}catch(e){}
  if(conf.length){MM.conflicts=conf.slice(0,8);
    mmToast("多机同步冲突已按主机为准处理："+conf[0])}
  try{mmExecPrintJobs()}catch(e){}
  if(changed.length){mmRebind();
    try{if(typeof ledgerArchiveOverflow==="function"){
      ledgerArchiveOverflow("memberLedger","memberLedgerArchive",30000);
      ledgerArchiveOverflow("stockLedger","stockLedgerArchive",20000)}}catch(e){}
    try{if(typeof repairState==="function")repairState(window.S)}catch(e){}
    try{if(typeof render==="function")render()}catch(e){}
    MM.lastSyncAt=Date.now();mmChip()}
  mmPersistBaseSoon();
  return changed;
}
function mmDirtyFields(){
  var dirty={};
  mmFields().forEach(function(f){
    if(MM_HOST_ONLY[f])return;
    var j=mmJson(f);
    if(j!==MM.base[f])dirty[f]={baseHash:(f in MM.baseHash?MM.baseHash[f]:null),
      value:window.S[f],_json:j}});
  return dirty;
}
var mmSyncChain=Promise.resolve();
function mmEnqueue(fn){
  var run=function(){return fn()};
  mmSyncChain=mmSyncChain.then(run,run);
  return mmSyncChain;
}
function mmPush(){return mmEnqueue(function(){return mmPushInner(0)})}
/* 未确认批次持久化: 推送响应丢失/崩溃后重发同一 batchId+同一快照,
   主机已落则回原结果不重复入账; 确认后才推更新的数据 */
function mmUnackedLoad(){
  try{var u=JSON.parse(localStorage.getItem("dscj_mm_unacked")||"null");
    return u&&u.batchId&&u.jsons?u:null}catch(e){return null}}
function mmUnackedSave(u){
  try{if(u)localStorage.setItem("dscj_mm_unacked",JSON.stringify(u));
    else localStorage.removeItem("dscj_mm_unacked")}catch(e){}}
function mmPushInner(round){
  round=round||0;
  if(MM.mode!=="http")return Promise.resolve(false);
  var unacked=mmUnackedLoad(),dirty,names,batchId;
  if(unacked){
    batchId=unacked.batchId;dirty={};
    Object.keys(unacked.jsons).forEach(function(f){
      if(MM_EXCLUDE[f])return;
      dirty[f]={baseHash:unacked.baseHashes?unacked.baseHashes[f]:null,
        value:JSON.parse(unacked.jsons[f]),_json:unacked.jsons[f]}});
    names=Object.keys(dirty);
    if(!names.length){mmUnackedSave(null);return mmPushInner(round)}
  }else{
    dirty=mmDirtyFields();names=Object.keys(dirty);
    if(!names.length)return Promise.resolve(true);
    batchId="mmb"+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
    var jsons={},baseHashes={};
    names.forEach(function(f){jsons[f]=dirty[f]._json;baseHashes[f]=dirty[f].baseHash});
    mmUnackedSave({batchId:batchId,jsons:jsons,baseHashes:baseHashes,at:Date.now()});
  }
  MM.pushing=true;
  var payload={};names.forEach(function(f){
    payload[f]={baseHash:dirty[f].baseHash,value:dirty[f].value}});
  return mmApi("/mm/push",{key:mmKey(),fields:payload,batchId:batchId}).then(function(r){
    MM.pushing=false;
    if(!r||!r.ok)throw new Error((r&&r.error)||"push_failed");
    mmUnackedSave(null);
    MM.connected=true;MM.rev=r.rev||MM.rev;MM.lastSyncAt=Date.now();
    if(r.rejected&&r.rejected.length){
     /* 被拒字段必须真回滚到主机值: 只提示不回滚的话本机脏值一直留着,
        每轮重复推被拒, 还挡住该字段后续拉取(主机改了也拉不进来) */
     var rej=r.rejected.slice();
     return mmApi("/mm/fields",{key:mmKey(),fields:rej}).then(function(rf){
       rej.forEach(function(f){
         if(rf&&rf.fields&&f in rf.fields){
           if(rf.fields[f]===null||rf.fields[f]===undefined){
             delete window.S[f];delete MM.base[f];delete MM.baseHash[f];
           }else{
             window.S[f]=mmKeepLocalSecrets(window.S[f],rf.fields[f]);
             MM.base[f]=JSON.stringify(rf.fields[f]);
             if(rf.hashes&&f in rf.hashes)MM.baseHash[f]=rf.hashes[f];
           }
         }else if(dirty[f]){ /* 拉不到主机值: 退回 base, 不留脏值 */
           try{window.S[f]=MM.base[f]!==undefined?JSON.parse(MM.base[f]):window.S[f]}catch(e){}
         }
       });
       try{if(typeof render==="function")render()}catch(e){}
       mmPersistBaseSoon();
       mmToast("副机无权改这些字段，已按主机为准："+rej.join("、")
        +(r.memberGuardErr?"（会员增额无流水被拦）":""));
       return mmPushAfter(r,dirty,round);
     }).catch(function(){return mmPushAfter(r,dirty,round)});
    }
    return mmPushAfter(r,dirty,round);
  }).catch(function(e){MM.pushing=false;mmSetConnected(false);return false});
}
function mmPushAfter(r,dirty,round){
    if(r.rejectedBills&&r.rejectedBills.length)
     mmToast("未来日期账单已拒绝不入账："+r.rejectedBills.join("、"));
    (r.applied||[]).forEach(function(f){
      if(!dirty[f])return;
      MM.base[f]=dirty[f]._json;
      if(r.hashes&&f in r.hashes)MM.baseHash[f]=r.hashes[f]});
    var confFields=r.conflicts||{};
    if(Object.keys(confFields).length){
      var fields={},hashes={};
      Object.keys(confFields).forEach(function(f){
        fields[f]=confFields[f].value;hashes[f]=confFields[f].hash});
      mmApplyRemote(fields,hashes,true);
      if(round<12)return new Promise(function(res){setTimeout(function(){res(mmPushInner(round+1))},30+Math.random()*80)});
    }
    mmChip();
    if(round<12&&Object.keys(mmDirtyFields()).length)
      return new Promise(function(res){setTimeout(function(){res(mmPushInner(round+1))},30+Math.random()*80)});
    if(MM.pullAgain){MM.pullAgain=false;
      setTimeout(function(){mmPull()},60)}
    mmPersistBaseSoon();
    return true;
}
function mmPull(onlyFields){
  return mmEnqueue(function(){return mmPullInner(onlyFields)})}
function mmPullInner(onlyFields){
  if(MM.mode==="http"&&onlyFields&&onlyFields.length){
    return mmApi("/mm/fields",{key:mmKey(),fields:onlyFields}).then(function(r2){
      if(!r2||!r2.ok)throw new Error("fields_failed");
      MM.connected=true;
      var ch=mmApplyRemote(r2.fields,r2.hashes);
      mmChip();
      if(Object.keys(mmDirtyFields()).length)
        setTimeout(function(){mmPush()},30);
      return ch;
    }).catch(function(){mmSetConnected(false);return []});
  }
  if(MM.mode==="http"){
    return mmApi("/mm/hashes",{key:mmKey()}).then(function(r){
      if(!r||!r.ok)throw new Error("hashes_failed");
      MM.connected=true;MM.rev=r.rev||MM.rev;
      var want=Object.keys(r.hashes||{}).filter(function(f){
        return r.hashes[f]!==MM.baseHash[f]
          &&(!onlyFields||onlyFields.indexOf(f)>=0)});
      if(onlyFields)onlyFields.forEach(function(f){
        if(want.indexOf(f)<0&&f in (r.hashes||{}))want.push(f)});
      if(!want.length){mmChip();return []}
      return mmApi("/mm/fields",{key:mmKey(),fields:want}).then(function(r2){
        if(!r2||!r2.ok)throw new Error("fields_failed");
        var ch=mmApplyRemote(r2.fields,r2.hashes);
        mmChip();
        if(Object.keys(mmDirtyFields()).length)mmPush();
        return ch});
    }).catch(function(){mmSetConnected(false);return []});
  }
  if(window.dscjMm&&window.dscjMm.hashes){
    return window.dscjMm.hashes(mmKey()).then(function(r){
      if(!r||!r.ok)return[];
      MM.rev=r.rev||MM.rev;
      var want=Object.keys(r.hashes||{}).filter(function(f){
        return r.hashes[f]!==MM.baseHash[f]
          &&(!onlyFields||onlyFields.indexOf(f)>=0)});
      if(!want.length)return[];
      return window.dscjMm.fields(mmKey(),want).then(function(r2){
        if(!r2||!r2.ok)return[];
        return mmApplyRemote(r2.fields,r2.hashes)});
    }).catch(function(){return[]});
  }
  return Promise.resolve([]);
}
MM.push=mmPush;MM.pull=mmPull;
function mmSetConnected(on){
  if(MM.connected===on){mmChip();return}
  MM.connected=on;mmChip();
  if(MM.cfg&&MM.cfg.role==="client")
    mmToast(on?"已连上主机":"与主机断开，数据先存本机，连上自动补同步");
}

/* ---------- SSE瞬间推送 ---------- */
function mmSseConnect(){
  if(MM.mode!=="http"||!MM.cfg.token)return;
  if(MM.sseAbort)try{MM.sseAbort.abort()}catch(e){}
  var ctrl=("AbortController" in window)?new AbortController():null;
  MM.sseAbort=ctrl;
  fetch(mmHostBase()+"/mm/events",{headers:{"Authorization":"Bearer "+MM.cfg.token,
    "X-Device-Id":MM.cfg.deviceId||""},
    signal:ctrl?ctrl.signal:undefined}).then(function(r){
    if(!r.ok||!r.body)throw new Error("sse_"+r.status);
    mmSetConnected(true);
    var reader=r.body.getReader(),dec=new TextDecoder(),buf="";
    function pump(){return reader.read().then(function(x){
      if(x.done)throw new Error("sse_closed");
      buf+=dec.decode(x.value,{stream:true});
      var parts=buf.split("\n\n");buf=parts.pop();
      parts.forEach(function(p){
        var line=p.split("\n").find(function(l){return l.indexOf("data:")===0});
        if(!line)return;
        try{var msg=JSON.parse(line.slice(5).trim());
          if(msg.type==="changed"&&msg.from!==MM.cfg.deviceId){
            MM.lastPushAt=Date.now();mmPull(msg.fields&&msg.fields.length?msg.fields:null)}
        }catch(e){}});
      return pump()})}
    return pump();
  }).catch(function(){
    if(MM.sseAbort===ctrl){mmSetConnected(false);
      setTimeout(mmSseConnect,3000)}});
}

/* ---------- 快照灾备/顶替主机 ---------- */
function mmSnapshotSave(payload,at){
  MM.snapAt=at||Date.now();
  try{localStorage.setItem("dscj_mm_snap_at",String(MM.snapAt))}catch(e){}
  if(window.dscjDb&&window.dscjDb.save){
    try{window.dscjDb.save("pcpos_mm_snapshot",payload,0,"mm-snapshot",true)}catch(e){}
    return Promise.resolve(true)}
  if(window.dscjIdb&&window.dscjIdb.put){
    return window.dscjIdb.put("pcpos_mm_snapshot",
      {rev:MM.rev,writer:"mm-snapshot",updatedAt:MM.snapAt,payload:payload})
      .then(function(){return true}).catch(function(){return false})}
  try{localStorage.setItem("pcpos_mm_snapshot",payload);return Promise.resolve(true)}
  catch(e){return Promise.resolve(false)}
}
function mmSnapshotPull(){
  if(MM.mode!=="http")return Promise.resolve(false);
  return mmApi("/mm/snapshot",{key:mmKey()}).then(function(r){
    if(!r||!r.ok||!r.payload)throw new Error("snapshot_failed");
    return mmSnapshotSave(r.payload,r.at||Date.now()).then(function(){mmChip();return true});
  }).catch(function(){return false});
}
MM.snapshot=mmSnapshotPull;
function mmSnapshotLoad(){
  if(window.dscjDb&&window.dscjDb.load){
    try{var r=window.dscjDb.load("pcpos_mm_snapshot");
      if(r&&r.ok&&r.payload)return Promise.resolve(r.payload)}catch(e){}}
  if(window.dscjIdb&&window.dscjIdb.get){
    return window.dscjIdb.get("pcpos_mm_snapshot").then(function(rec){
      return rec?(rec.payload||(rec.state?JSON.stringify(rec.state):null)):null})
      .catch(function(){return null})}
  try{return Promise.resolve(localStorage.getItem("pcpos_mm_snapshot"))}
  catch(e){return Promise.resolve(null)}
}
function mmTakeover(){
  return mmSnapshotLoad().then(function(payload){
    var st=null;
    if(payload){try{st=JSON.parse(payload)}catch(e){}}
    if(st&&st.tables&&!(window.S.tables&&window.S.tables.length)){
      var sec=window.S.sec;
      Object.keys(st).forEach(function(k){if(k!=="sec")window.S[k]=st[k]});
      if(sec)window.S.sec=sec;
      try{if(typeof repairState==="function")repairState(window.S)}catch(e){}
    }
    MM.cfg.role="host";MM.cfg.token="";mmCfgSaveLocal();
    MM.mode=(window.dscjMm)?"local":"http";
    MM.base={};MM.baseHash={};
    mmFields().forEach(function(f){MM.base[f]=mmJson(f)});
    try{if(typeof flushSave==="function")flushSave()}catch(e){}
    try{if(typeof render==="function")render()}catch(e){}
    mmToast("已顶替为主机，数据以本机为准");
    mmChip();mmStartLoops();
    return true});
}
MM.takeover=mmTakeover;

/* ---------- 连接 ---------- */
function mmPairIfNeeded(){
  if(MM.cfg.token)return Promise.resolve(true);
  var code=MM.cfg._code||"";
  if(!code)return Promise.resolve(false);
  return fetch(mmHostBase()+"/mm/pair",{method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({code:code,deviceId:MM.cfg.deviceId,
      name:MM.cfg.deviceName||"副机",storeKey:mmKey(),
      role:(typeof isBossRole==="function"&&isBossRole())?"boss":"staff"})})
    .then(function(r){return r.json()})
    .then(function(j){
      if(j&&j.ok){MM.cfg.token=j.token;MM.cfg.deviceId=j.deviceId;
        MM.cfg.tokenExpiresAt=j.tokenExpiresAt||0;
        MM.cfg.storeName=j.store_name||"";mmCfgSaveLocal();return true}
      mmToast("连接码不对，连不上主机");return false})
    .catch(function(){return false});
}
function mmConnectClient(){
  MM.mode="http";
  var hadToken=!!MM.cfg.token;
  return mmPairIfNeeded().then(function(ok){
    if(!ok||!MM.cfg.token){mmSetConnected(false);return false}
    return mmApi("/mm/snapshot",{key:mmKey()}).then(function(r){
      if(!r||!r.ok)throw new Error("snapshot_failed");
      var st=r.payload?JSON.parse(r.payload):{};
      var sec=window.S.sec,fields={},hashes=r.hashes||{};
      Object.keys(st).forEach(function(k){
        if(!MM_EXCLUDE[k])fields[k]=st[k]});
      var finish=function(){
        if(sec)window.S.sec=sec;
        MM.rev=r.rev||0;mmSetConnected(true);
        try{if(typeof repairState==="function")repairState(window.S)}catch(e){}
        try{if(typeof render==="function")render()}catch(e){}
        mmSnapshotSave(r.payload,r.at||Date.now());
        mmPersistBaseSoon();
        mmSseConnect();mmStartLoops();mmMaybeRotateToken();
        return true;
      };
      if(!hadToken){
        /* 首次配对连主机: 以主机全量为准(本机旧数据不合并进来),
           旧未确认批次/base 是上一台主机的, 一并清掉防串账 */
        mmUnackedSave(null);mmClearPersistedBase();
        MM.base={};MM.baseHash={};
        Object.keys(fields).forEach(function(f){window.S[f]=fields[f];
          MM.base[f]=JSON.stringify(fields[f]);
          if(f in hashes)MM.baseHash[f]=hashes[f]});
        return finish();
      }
      /* 重连(重启/断线恢复): 不能整表覆盖, 副机离线改的单会被冲掉。
         用持久化 base 三方合并主机现值与本机现值, 再补推离线改动;
         无持久化 base(旧版升级)时若有未确认批次, 整表后重放批次恢复。 */
      return mmLoadPersistedBase().then(function(saved){
        if(saved){
          MM.base=saved.base||{};MM.baseHash=saved.baseHash||{};
          Object.keys(MM.base).forEach(function(f){
            if(!(f in fields)&&!MM_EXCLUDE[f]&&mmJson(f)===MM.base[f]){
              delete window.S[f];delete MM.base[f];delete MM.baseHash[f]}});
          mmApplyRemote(fields,hashes,true);
          var done=finish();
          if(mmUnackedLoad()||Object.keys(mmDirtyFields()).length)
            setTimeout(function(){mmPush()},30);
          return done;
        }
        var unacked=mmUnackedLoad();
        MM.base={};MM.baseHash={};
        Object.keys(fields).forEach(function(f){window.S[f]=fields[f];
          MM.base[f]=JSON.stringify(fields[f]);
          if(f in hashes)MM.baseHash[f]=hashes[f]});
        var done2=finish();
        if(unacked)setTimeout(function(){mmPush()},30);
        return done2;
      });
    }).catch(function(){mmSetConnected(false);mmStartLoops();return false});
  });
}
MM.connect=mmConnectClient;
function mmStartLoops(){
  if(MM.pullTimer)clearInterval(MM.pullTimer);
  MM.pullTimer=setInterval(function(){mmPull();mmMaybeRotateToken()},5000); /* 兜底轮询+token临期轮换(内部限频) */
  if(MM.snapTimer)clearInterval(MM.snapTimer);
  if(MM.cfg&&MM.cfg.role==="client")
    MM.snapTimer=setInterval(function(){mmSnapshotPull()},600000);
}

/* ---------- 顶栏状态 ---------- */
function mmChip(){
  var chip=document.getElementById("mmChip");
  if(!chip){
    var top=document.getElementById("top");if(!top)return;
    chip=document.createElement("button");
    chip.id="mmChip";chip.className="btn";chip.type="button";
    chip.style.cssText="font-weight:800;white-space:nowrap";
    chip.onclick=function(){try{
      /* 点主机/副机直接打开双机设置:进系统设置并定位到多机卡 */
      window.view="system";render();
      var card=document.getElementById("mmCard");
      if(card){
        if(!window._foldCatSel)window._foldCatSel={};
        if(!window._foldSelKey)window._foldSelKey={};
        window._foldCatSel.system=card._foldCat||"系统维护";
        if(card._foldKey)window._foldSelKey.system=card._foldKey;
        render();card=document.getElementById("mmCard")}
      if(card){card.style.display="";
        setTimeout(function(){try{
          card.scrollIntoView({block:"start"});
          var old=card.style.boxShadow;
          card.style.boxShadow="0 0 0 3px #c9a86a";
          setTimeout(function(){card.style.boxShadow=old},2500);
        }catch(e){}},80)}
    }catch(e){}};
    var login=document.getElementById("loginChip");
    if(login&&login.parentNode)login.parentNode.insertBefore(chip,login);
    else top.appendChild(chip);
  }
  if(!MM.cfg)return;
  /* 状态灯:连上绿灯,主机没连副机灰灯,副机断线红灯 */
  var dot=function(st){return '<span aria-hidden="true" style="display:inline-block;'
    +'width:10px;height:10px;border-radius:50%;margin-right:7px;vertical-align:1px;'
    +'box-sizing:border-box;background:'
    +(st==="on"?"#22c55e":st==="red"?"#e53935":"#9aa0a6")+";border:"
    +(st==="red"?"1px solid #fff":"1px solid rgba(0,0,0,.18)")+";box-shadow:"
    +(st==="on"?"0 0 8px 2px rgba(34,197,94,.65)"
      :st==="red"?"0 0 8px 2px rgba(229,57,53,.8)"
      :"inset 0 0 2px rgba(0,0,0,.35)")
    +'"></span>'};
  if(MM.cfg.role==="client"){
    chip.innerHTML=dot(MM.connected?"on":"red")
      +(MM.connected?"副机 · 已连主机":"副机 · 与主机断开");
    chip.style.background=MM.connected?"":"#c93b32";
    chip.style.color=MM.connected?"":"#fff";
  }else{
    var n=(MM.hostDevices||[]).filter(function(d){
      return Date.now()-(d.lastSeen||0)<120000}).length;
    chip.innerHTML=dot(n>0?"on":"off")+"主机"+(n?" · 副机"+n+"台":"");
    chip.style.background="";chip.style.color="";
  }
}
window.mmChipRefresh=mmChip;

/* ---------- 全店打印机注册表 + 跨机打印任务 ----------
   注册表 S.mmPrinters 全店共享同步(名称/位置/类型/挂在哪台机器或网口IP);
   每台机器本地打印机设置 S.printers 不同步。任一机器可指定单据打到
   任一打印机: 目标在别的机器上时, 打印任务经主机转给那台机器执行,
   对方在线才打, 离线排队不丢单。默认哪台结账打哪台绑定的, 可改。 */
function mmPrinters(){if(!Array.isArray(window.S.mmPrinters))window.S.mmPrinters=[];
  return window.S.mmPrinters}
function mmPrintJobs(){if(!Array.isArray(window.S.mmPrintJobs))window.S.mmPrintJobs=[];
  return window.S.mmPrintJobs}
function mmPrint(title,content,printerId,kind){
  var pr=mmPrinters().find(function(x){return x.id===printerId});
  if(!pr||pr.ip||!pr.deviceId||pr.deviceId===MM.cfg.deviceId){
    if(typeof enqueuePrint==="function")
      return enqueuePrint(title,content,kind||"前台");
    return null}
  var job={id:"mpj"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),
    title:title,content:content,kind:kind||"前台",printerId:pr.id,
    printerName:pr.name,targetDeviceId:pr.deviceId,
    targetDeviceName:pr.deviceName||"",status:"pending",
    from:MM.cfg.deviceName||(MM.cfg.role==="host"?"主机":"副机"),
    createdAt:Date.now()};
  mmPrintJobs().unshift(job);
  if(typeof save==="function")save();
  mmToast("打印任务已发给"+(pr.deviceName||"对方机器")+"的"+pr.name);
  return job;
}
window.mmPrint=mmPrint;
function mmExecPrintJobs(){
  var jobs=mmPrintJobs(),did=false;
  jobs.forEach(function(j){
    if(j.status!=="pending"||j.targetDeviceId!==MM.cfg.deviceId)return;
    j.status="done";j.doneAt=Date.now();did=true;
    try{if(typeof enqueuePrint==="function")
      enqueuePrint(j.title,j.content,j.kind||"前台")}catch(e){}
  });
  if(did&&typeof save==="function")save();
  return did;
}
MM.execPrintJobs=mmExecPrintJobs;
function mmPrinterHtml(){
  var list=mmPrinters(),jobs=mmPrintJobs();
  var pending=jobs.filter(function(j){return j.status==="pending"});
  var h='<h3 style="margin-top:16px">全店打印机</h3>';
  if(!list.length)h+='<p class="muted">还没有登记打印机</p>';
  h+=list.map(function(p){
    var where=p.ip?("网口 "+p.ip+":"+(p.port||9100))
      :(p.deviceName||p.deviceId||"本机");
    var isDef=MM.cfg.defaultPrinterId===p.id;
    return '<div class="row" style="align-items:center;gap:12px;padding:6px 0;flex-wrap:wrap">'
      +'<b>'+mmEsc(p.name)+'</b><span class="muted">'+mmEsc(p.loc||"")+" · "
      +mmEsc(p.kind||"")+" · 挂在 "+mmEsc(where)+'</span>'
      +(isDef?'<span style="font-weight:800;color:#16a34a">本机结账默认</span>'
        :'<button class="btn" data-mm-act="printer-default" data-v="'+mmEsc(p.id)+'">设为本机结账默认</button>')
      +'<button class="btn" data-mm-act="printer-test" data-v="'+mmEsc(p.id)+'">打测试单</button>'
      +'<button class="btn danger" data-mm-act="printer-del" data-v="'+mmEsc(p.id)+'">删除</button></div>';
  }).join("");
  h+='<div class="cols" style="margin-top:10px">'
    +'<label class="f"><span>打印机名称</span><input id="mm-pr-name" placeholder="如 前台小票机"></label>'
    +'<label class="f"><span>位置</span><input id="mm-pr-loc" placeholder="如 前台/收银台/后厨"></label>'
    +'<label class="f"><span>类型</span><select id="mm-pr-kind">'
    +'<option>收银</option><option>后厨</option><option>凉菜</option><option>标签</option></select></label>'
    +'<label class="f"><span>挂在哪台</span><select id="mm-pr-where">'
    +'<option value="self">本机</option><option value="ip">网口打印机（填IP）</option></select></label>'
    +'<label class="f"><span>网口IP</span><input id="mm-pr-ip" placeholder="网口打印机填，如 192.168.1.201"></label></div>'
    +'<div class="row" style="margin-top:10px"><button class="btn pri" data-mm-act="printer-add">登记打印机</button>'
    +(pending.length?'<span style="font-weight:800;color:#c93b32">待打印任务 '
      +pending.length+' 个（对方机器上线自动打）</span>':"")
    +'</div>';
  return h;
}

/* ---------- 设置卡 ---------- */
window.mmCardHtml=function(){
  var c=MM.cfg||{role:"host"};
  var isClient=c.role==="client";
  var h='<div class="card" id="mmCard"><h3>多机</h3>';
  h+='<div class="row" style="flex-wrap:wrap;gap:10px">'
    +'<button class="btn big'+(!isClient?" pri":"")+'" data-mm-act="role-host">本机是主机（收银台）</button>'
    +'<button class="btn big'+(isClient?" pri":"")+'" data-mm-act="role-client">本机是副机</button>'
    +'<label class="f" style="min-width:180px"><span>开机直达</span>'
    +'<select id="mm-start-view">'
    +[["","首页"],["reserve","迎宾"],["biz","营业"]].map(function(o){
      return '<option value="'+o[0]+'"'+((c.startView||"")===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")
    +'</select></label></div>';
  if(!isClient){
    h+='<div class="info-grid" style="margin-top:12px">'
      +'<div><div class="l">本机地址</div><div class="v" id="mm-local-ips">'
      +mmEsc((MM.localIps||[]).join(" / ")||"读取中")+'</div></div>'
      +'<div><div class="l">连接码</div><div class="v" id="mm-pair-code" style="font-size:26px;letter-spacing:4px">'
      +mmEsc(MM.pairCode||"未开启配对")+'</div>'
      +'<button class="btn" data-mm-act="pair-toggle" id="mm-pair-toggle">'
      +(MM.pairingEnabled?"关闭配对":"开启配对")+'</button></div></div>'
      +'<h3 style="margin-top:14px">已连副机</h3><div id="mm-devices">'
      +mmDevicesHtml()+'</div>';
  }else{
    h+='<div class="cols" style="margin-top:12px">'
      +'<label class="f"><span>主机地址</span><input id="mm-host-addr" value="'
      +mmEsc(c.hostAddr||"")+'" placeholder="如 192.168.1.10"></label>'
      +'<label class="f"><span>连接码</span><input id="mm-code" inputmode="numeric" placeholder="主机设置里的6位连接码"></label>'
      +'<label class="f"><span>本机名字</span><input id="mm-name" value="'
      +mmEsc(c.deviceName||"")+'" placeholder="如 前台迎宾"></label></div>'
      +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:10px">'
      +'<button class="btn pri big" data-mm-act="connect">连接主机</button>'
      +'<button class="btn big" data-mm-act="discover">自动找主机</button>'
      +'<span id="mm-conn-state" style="font-weight:800">'
      +(MM.connected?"已连主机":"与主机断开")+'</span></div>'
      +'<div id="mm-discovered"></div>'
      +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center">'
      +'<span>本机灾备快照：<b id="mm-snap-at">'
      +(MM.snapAt?new Date(MM.snapAt).toLocaleString("zh-CN",{hour12:false}):"还没有")+'</b></span>'
      +'<button class="btn" data-mm-act="snapshot">立即备份快照</button>'
      +'<button class="btn danger" data-mm-act="takeover">主机坏了，顶替为主机</button></div>';
  }
  try{h+=mmPrinterHtml()}catch(e){}
  h+='</div>';
  setTimeout(mmCardFill,60);
  return h;
};
function mmDevicesHtml(){
  var list=MM.hostDevices||[];
  if(!list.length)return '<p class="muted">还没有副机连上</p>';
  return list.map(function(d){
    var on=Date.now()-(d.lastSeen||0)<120000;
    return '<div class="row" style="align-items:center;gap:12px;padding:6px 0">'
      +'<b>'+mmEsc(d.name||d.id)+'</b><span class="muted">'+mmEsc(d.ip||"")+'</span>'
      +'<span style="font-weight:800;color:'+(on?"#16a34a":"#c93b32")+'">'
      +(on?"已连机":"已断开")+'</span>'
      +'<button class="btn danger" data-mm-act="revoke" data-v="'+mmEsc(d.id)+'">断开</button></div>';
  }).join("");
}
function mmCardFill(){
  if(window.dscjMm&&window.dscjMm.config){
    window.dscjMm.config().then(function(r){
      if(!r||!r.ok)return;
      MM.pairCode=r.pairCode||"";
      MM.pairingEnabled=!!r.pairingEnabled;
      MM.hostDevices=r.devices||[];
      MM.localIps=r.localIps||[];
      var pc=document.getElementById("mm-pair-code");
      if(pc)pc.textContent=MM.pairCode||"未开启配对";
      var pt=document.getElementById("mm-pair-toggle");
      if(pt)pt.textContent=MM.pairingEnabled?"关闭配对":"开启配对";
      var ips=document.getElementById("mm-local-ips");
      if(ips)ips.textContent=(MM.localIps.join(" / ")||"—");
      var dv=document.getElementById("mm-devices");
      if(dv)dv.innerHTML=mmDevicesHtml();
      mmChip();
    }).catch(function(){});
  }
  var st=document.getElementById("mm-conn-state");
  if(st)st.textContent=MM.connected?"已连主机":"与主机断开";
}
document.addEventListener("click",function(e){
  var el=e.target.closest("[data-mm-act]");if(!el)return;
  var act=el.getAttribute("data-mm-act");
  if(act==="role-host"||act==="role-client"){
    MM.cfg.role=act==="role-host"?"host":"client";
    if(act==="role-host")MM.cfg.token="";
    mmCfgSaveLocal();
    mmToast(act==="role-host"?"本机已设为主机":"本机已设为副机，填主机地址和连接码连接");
    try{render()}catch(err){}
    if(act==="role-host")mmInitHost();
  }
  else if(act==="connect"){
    MM.cfg.hostAddr=(document.getElementById("mm-host-addr")||{}).value||"";
    MM.cfg._code=(document.getElementById("mm-code")||{}).value||"";
    MM.cfg.deviceName=(document.getElementById("mm-name")||{}).value||"副机";
    MM.cfg.token="";mmCfgSaveLocal();
    mmConnectClient().then(function(ok){
      mmToast(ok?"已连上主机":"没连上，检查主机地址和连接码");
      try{render()}catch(err){}});
  }
  else if(act==="discover"){
    var box=document.getElementById("mm-discovered");
    if(window.dscjMm&&window.dscjMm.discover){
      window.dscjMm.discover().then(function(r){
        var hosts=(r&&r.hosts)||[];
        if(box)box.innerHTML=hosts.length?hosts.map(function(x){
          return '<div class="row" style="gap:10px;align-items:center;padding:6px 0">'
            +'<b>'+mmEsc(x.store_name||"主机")+'</b><span>'+mmEsc(x.ip)+'</span>'
            +'<button class="btn pri" data-mm-act="pick-host" data-v="'+mmEsc(x.ip)+'">选这台</button></div>';
        }).join(""):'<p class="muted">没找到主机，确认主机已开机且同一网络，或手填地址</p>';
      }).catch(function(){});
    }else if(box)box.innerHTML='<p class="muted">当前版本不能自动找，请手填主机地址</p>';
  }
  else if(act==="pick-host"){
    var inp=document.getElementById("mm-host-addr");
    if(inp)inp.value=el.getAttribute("data-v")||"";
  }
  else if(act==="pair-toggle"){
    if(window.dscjMm&&window.dscjMm.setConfig)
      window.dscjMm.setConfig({pairingEnabled:!MM.pairingEnabled}).then(function(r){
        if(r&&r.ok){MM.pairingEnabled=!!r.pairingEnabled;
         mmToast(MM.pairingEnabled?"配对已开启，把连接码填到副机":"配对已关闭，新副机连不进来");
         mmCardFill()}
        else mmToast("配对开关失败，先用老板账号登录")}).catch(function(){
        mmToast("配对开关失败，先用老板账号登录")});
  }
  else if(act==="revoke"){
    if(window.dscjMm&&window.dscjMm.revoke)
      window.dscjMm.revoke(el.getAttribute("data-v")).then(function(){
        mmToast("已断开这台副机");mmCardFill()});
  }
  else if(act==="snapshot"){
    mmSnapshotPull().then(function(ok){
      mmToast(ok?"快照已备份到本机":"快照备份失败，先确认已连主机");
      try{render()}catch(err){}});
  }
  else if(act==="login-connect"){
    var c=MM.cfg||{};
    var html='<h3>副机连接</h3>'
      +'<div class="cols" style="margin-top:12px">'
      +'<label class="f"><span>主机地址</span><input id="mm-host-addr" value="'
      +mmEsc(c.hostAddr||"")+'" placeholder="如 192.168.1.10"></label>'
      +'<label class="f"><span>连接码</span><input id="mm-code" inputmode="numeric" placeholder="主机设置→多机里的6位连接码"></label>'
      +'<label class="f"><span>本机名字</span><input id="mm-name" value="'
      +mmEsc(c.deviceName||"")+'" placeholder="如 前台迎宾"></label></div>'
      +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:14px">'
      +'<button class="btn pri big" data-mm-act="login-connect-go">连接主机</button>'
      +'<button class="btn big" data-mm-act="discover">自动找主机</button>'
      +'<span style="font-weight:800">'+(MM.connected?"已连主机":"")+'</span></div>'
      +'<div id="mm-discovered"></div>';
    if(typeof showModal==="function")showModal(html);
  }
  else if(act==="login-connect-go"){
    MM.cfg.role="client";
    MM.cfg.hostAddr=(document.getElementById("mm-host-addr")||{}).value||"";
    MM.cfg._code=(document.getElementById("mm-code")||{}).value||"";
    MM.cfg.deviceName=(document.getElementById("mm-name")||{}).value||"副机";
    MM.cfg.token="";mmCfgSaveLocal();
    mmConnectClient().then(function(ok){
      mmToast(ok?"已连上主机，用账号登录即可":"没连上，检查主机地址和连接码");
      if(ok&&typeof closeModal==="function")closeModal();
      try{render()}catch(err){}});
  }
  else if(act==="printer-add"){
    var name=(document.getElementById("mm-pr-name")||{}).value||"";
    if(!name){mmToast("先填打印机名称");return}
    var where=(document.getElementById("mm-pr-where")||{}).value||"self";
    var ip=(document.getElementById("mm-pr-ip")||{}).value||"";
    mmPrinters().push({id:"mpr"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
      name:name,loc:(document.getElementById("mm-pr-loc")||{}).value||"",
      kind:(document.getElementById("mm-pr-kind")||{}).value||"收银",
      deviceId:where==="ip"?"":MM.cfg.deviceId,
      deviceName:where==="ip"?"":(MM.cfg.deviceName||(MM.cfg.role==="host"?"主机":"副机")),
      ip:where==="ip"?ip:"",port:9100});
    if(typeof save==="function")save();
    mmToast("打印机已登记，全店都能看到");
    try{render()}catch(err){}
  }
  else if(act==="printer-del"){
    window.S.mmPrinters=mmPrinters().filter(function(x){
      return x.id!==el.getAttribute("data-v")});
    if(typeof save==="function")save();
    try{render()}catch(err){}
  }
  else if(act==="printer-default"){
    MM.cfg.defaultPrinterId=el.getAttribute("data-v")||"";
    mmCfgSaveLocal();mmToast("本机结账默认打印机已保存");
    try{render()}catch(err){}
  }
  else if(act==="printer-test"){
    mmPrint("打印机测试单","多机打印测试\n机器："
      +(MM.cfg.deviceName||MM.cfg.role)+"\n时间："+new Date().toLocaleString("zh-CN",{hour12:false}),
      el.getAttribute("data-v"),"前台");
  }
  else if(act==="takeover"){
    if(confirm("确认顶替为主机？之后数据以本机为准，其他副机改连本机。"))
      mmTakeover();
  }
});
document.addEventListener("change",function(e){
  if(e.target&&e.target.id==="mm-start-view"){
    MM.cfg.startView=e.target.value;mmCfgSaveLocal();
    mmToast("开机直达已保存")}});
 /* 副机敏感操作: 非老板不能删数据/改支付通道等(沿用账号权限) */
document.addEventListener("click",function(e){
  if(!MM.cfg||MM.cfg.role!=="client")return;
  try{if(typeof isBossRole==="function"&&isBossRole())return}catch(err){}
  var el=e.target.closest("[data-act]");if(!el)return;
  var act=el.getAttribute("data-act")||"";
  if(/(^|-)del($|-)|delete|wipe|clear-all|reset-all|pay-channel|brand-save|data-clear/.test(act)){
    e.stopPropagation();e.preventDefault();
    mmToast("副机员工账号不能做这个操作，请老板账号处理")}
},true);

/* ---------- 保存钩子: 改完立刻推 ---------- */
var mmPushT=null;
function mmHookPrint(){
  if(typeof enqueuePrint!=="function"||enqueuePrint._mmHooked)return;
  var orig=enqueuePrint;
  enqueuePrint=function(title,content,kind,area,opts){
    try{
      var pid=MM.cfg&&MM.cfg.defaultPrinterId;
      if(pid&&!/后厨|凉菜|标签/.test(String(kind||""))){
        var pr=mmPrinters().find(function(x){return x.id===pid});
        if(pr&&pr.deviceId&&pr.deviceId!==MM.cfg.deviceId&&!pr.ip)
          return mmPrint(title,content,pid,kind);
      }
    }catch(e){}
    return orig.apply(this,arguments)};
  enqueuePrint._mmHooked=true;
}
function mmHookSave(){
  if(typeof flushSave!=="function"||flushSave._mmHooked)return;
  var orig=flushSave;
  flushSave=function(){
    var r=orig.apply(this,arguments);
    try{
      if(MM.mode==="http"){
        clearTimeout(mmPushT);mmPushT=setTimeout(function(){mmPush()},50);
      }else{
        var changed=Object.keys(mmDirtyFields());
        changed.forEach(function(f){MM.base[f]=mmJson(f)});
        if(changed.length&&window.dscjMmPush&&window.dscjMmPush.notify)
          window.dscjMmPush.notify(changed).catch(function(){});
      }
    }catch(e){}
    return r};
  flushSave._mmHooked=true;
}

/* ---------- 初始化 ---------- */
function mmInitHost(){
  MM.mode=MM.cfg.hostAddr?"http":"local";
  MM.base={};MM.baseHash={};
  mmFields().forEach(function(f){MM.base[f]=mmJson(f)});
  if(MM.mode==="http"){
    MM.base={};MM.baseHash={};
    /* 浏览器版主机(无本地库桥): 经HTTP与主机服务同步 */
    mmPairIfNeeded().then(function(ok){
      if(ok){mmPull().then(function(){mmPush()});mmSseConnect();mmStartLoops()}
    });
  }else{
    if(window.dscjMm&&window.dscjMm.hashes)
      window.dscjMm.hashes(mmKey()).then(function(r){
        if(r&&r.ok){MM.baseHash=r.hashes||{};MM.rev=r.rev||0}}).catch(function(){});
    if(window.dscjMmPush&&window.dscjMmPush.onChanged&&!MM._pushHooked){
      MM._pushHooked=true;
      window.dscjMmPush.onChanged(function(msg){
        if(msg&&msg.from&&msg.from!=="host")mmPull(msg.fields||null)});
    }
    mmStartLoops();
  }
  mmCardFill();mmChip();
}
function mmInit(){
  if(MM.started)return;MM.started=true;
  MM.cfg=Object.assign({role:"host",hostAddr:"",token:"",deviceName:"",
    startView:""},mmCfgLocal());
  if(!MM.cfg.deviceId)MM.cfg.deviceId="mm-"+Date.now().toString(36)
    +Math.random().toString(36).slice(2,8);
  mmSeedFromUrl();
  try{MM.snapAt=+localStorage.getItem("dscj_mm_snap_at")||0}catch(e){}
  var boot=function(){
    mmHookSave();mmHookPrint();mmChip();
    if(MM.cfg.role==="client"&&(MM.cfg.hostAddr||MM.cfg.token)){
      mmConnectClient();
    }else if(MM.cfg.role==="client"){
      MM.mode="http";mmSetConnected(false);mmStartLoops();
    }else mmInitHost();
    /* 开机直达 */
    if(MM.cfg.startView){
      var tries=0;
      var iv=setInterval(function(){
        tries++;
        try{if(typeof merchantLoggedStore==="function"&&merchantLoggedStore()){
          clearInterval(iv);
          if(window.view==="home"||!window.view){
            window.view=MM.cfg.startView;render()}}
        }catch(e){}
        if(tries>40)clearInterval(iv);
      },500);
    }
    window.__mmReady=true;
  };
  if(window.dscjMm&&window.dscjMm.config&&!new URLSearchParams(location.search).get("mm_role")){
    window.dscjMm.config().then(function(r){
      if(r&&r.ok){
        MM.cfg.role=r.role||MM.cfg.role;
        MM.cfg.hostAddr=r.hostAddr||MM.cfg.hostAddr;
        MM.cfg.token=r.token||MM.cfg.token;
        MM.cfg.deviceId=r.deviceId||MM.cfg.deviceId;
        MM.cfg.deviceName=r.deviceName||MM.cfg.deviceName;
        MM.cfg.startView=r.startView||MM.cfg.startView;
        MM.pairCode=r.pairCode||"";MM.hostDevices=r.devices||[];
        MM.localIps=r.localIps||[];
      }
      boot();
    }).catch(boot);
  }else boot();
}
var mmWait=setInterval(function(){
  if(window.S&&typeof render==="function"&&typeof flushSave==="function"){
    clearInterval(mmWait);mmInit()}
},300);
setTimeout(function(){clearInterval(mmWait)},30000);
})();
