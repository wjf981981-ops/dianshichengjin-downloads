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

