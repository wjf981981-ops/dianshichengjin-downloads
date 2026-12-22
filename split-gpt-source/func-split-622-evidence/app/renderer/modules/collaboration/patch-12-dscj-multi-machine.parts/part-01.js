/* 点食成金补丁层 patch-12-dscj-multi-machine.js（原 index.html 78335 行，须在主脚本后按序加载） */
/* ===== 多机: 主机权威 + 副机完整系统, 字段级同步, SSE瞬间推送 =====
   副机不锁迎宾: 登录账号决定权限(员工营业/预定, 老板全功能)。
   任一台改数据立刻推送主机, 主机广播所有副机当场刷新; 轮询只兜底。
   副机定时拉全量快照存本机灾备(只在本机恢复用, 不生成导出文件);
   主机坏了副机一键顶替为主机。平时以主机为总账, 不各记各的。 */
function __fsc100880(__fsL100878){
__fsL100878.delta=(__fsL100878.local-__fsL100878.base);__fsL100878.parts=(__fsL100878.path.split("."));
if(__fsL100878.__up.mmAppliedDelta&&__fsL100878.parts[0]==="members"&&__fsL100878.parts.length>=3
       &&__fsL100878.__up.mmAppliedDelta[__fsL100878.parts[1]]&&typeof __fsL100878.__up.mmAppliedDelta[__fsL100878.parts[1]][__fsL100878.key]==="number")
      __fsL100878.delta-=__fsL100878.__up.mmAppliedDelta[__fsL100878.parts[1]][__fsL100878.key];
__fsL100878.merged=(Math.round((__fsL100878.server+__fsL100878.delta)*100)/100);
}
function __fsc100881(__fsL100878){
if(__fsL100878.merged<0&&(/^(members)\./.test(__fsL100878.path)
       &&(__fsL100878.key==="balance"||__fsL100878.key==="giftBalance"||__fsL100878.key==="points"||__fsL100878.key==="totalSpent")
       ||/^(pointsGifts|coupons)\./.test(__fsL100878.path)&&__fsL100878.key==="stock")){
      __fsL100878.conf.push(__fsL100878.path+"(合并超扣/超卖 "+__fsL100878.merged+",已钳制为0,超额"+(-__fsL100878.merged)+"已挂账追回)");
      return {__r:1,v:(0)};}
return {__r:1,v:(__fsL100878.merged)};
}
function __fsc100883(__fsL100878){
__fsL100878.out2=({});__fsL100878.keys=({});
[__fsL100878.base,__fsL100878.server,__fsL100878.local].forEach(function(o){Object.keys(o).forEach(function(k){__fsL100878.keys[k]=1})});
Object.keys(__fsL100878.keys).forEach(function(k){
      var inB=k in __fsL100878.base,inS=k in __fsL100878.server,inL=k in __fsL100878.local;
      if(inB&&!inL){if(inS&&!__fsL100878.__up.mmEq(__fsL100878.server[k],__fsL100878.base[k])){
        __fsL100878.conf.push(__fsL100878.path+"."+k+"(本机删/主机改,保留主机)");__fsL100878.out2[k]=__fsL100878.__up.mmClone(__fsL100878.server[k])}return}
      if(inB&&!inS){if(inL&&!__fsL100878.__up.mmEq(__fsL100878.local[k],__fsL100878.base[k])){
        __fsL100878.conf.push(__fsL100878.path+"."+k+"(主机删/本机改,保留本机)");__fsL100878.out2[k]=__fsL100878.__up.mmClone(__fsL100878.local[k])}return}
      if(!inB){__fsL100878.out2[k]=__fsL100878.__up.mmMerge3(undefined,__fsL100878.server[k],__fsL100878.local[k],__fsL100878.path+"."+k,__fsL100878.conf);return}
      __fsL100878.out2[k]=__fsL100878.__up.mmMerge3(__fsL100878.base[k],__fsL100878.server[k],__fsL100878.local[k],__fsL100878.path+"."+k,__fsL100878.conf)});
return {__r:1,v:(__fsL100878.out2)};
}
function __fsc100885(__fsL100878){
__fsL100878.key=(__fsL100878.path.split(".").pop());
if(__fsL100878.key==="usesLeft"&&/^members\..*\.cards\./.test(__fsL100878.path)
     &&typeof __fsL100878.base==="number"&&typeof __fsL100878.server==="number"&&typeof __fsL100878.local==="number"){
    if(__fsL100878.server===__fsL100878.local&&__fsL100878.server>__fsL100878.base)return {__r:1,v:(__fsL100878.server)};
    __fsL100878.mergedUses=(__fsL100878.server+(__fsL100878.local-__fsL100878.base));
    if(__fsL100878.mergedUses<0){__fsL100878.conf.push(__fsL100878.path+"(权益卡次数超额核销 合并后"+__fsL100878.mergedUses
      +"次,已钳制为0,超额"+(-__fsL100878.mergedUses)+"次已记应补偿)");return {__r:1,v:(0)};}
    return {__r:1,v:(__fsL100878.mergedUses)};}
}
function __fsc100886(__fsL100878){
if(__fsL100878.key==="n"&&/\.dailyUsed\.n$/.test(__fsL100878.path)
     &&typeof __fsL100878.base==="number"&&typeof __fsL100878.server==="number"&&typeof __fsL100878.local==="number"){
    if(__fsL100878.server<__fsL100878.base&&__fsL100878.local<__fsL100878.base)return {__r:1,v:(Math.max(__fsL100878.server,__fsL100878.local))};
    return {__r:1,v:(Math.max(0,__fsL100878.server+(__fsL100878.local-__fsL100878.base)))};}
if(__fsL100878.key==="used"&&/^members\..*\.coupons\./.test(__fsL100878.path)
     &&__fsL100878.base===false&&__fsL100878.server===true&&__fsL100878.local===true){
    __fsL100878.conf.push(__fsL100878.path+"(同一优惠券两台同时核销,后单已自动退单追回)");return {__r:1,v:(true)};}
}
function __fsc100887(__fsL100878){
if(__fsL100878.key==="creditPaid"&&/^bills\./.test(__fsL100878.path)
     &&typeof __fsL100878.base==="number"&&typeof __fsL100878.server==="number"&&typeof __fsL100878.local==="number"
     &&__fsL100878.server!==__fsL100878.base&&__fsL100878.local!==__fsL100878.base)
    return {__r:1,v:(Math.max(0,Math.round((__fsL100878.server+(__fsL100878.local-__fsL100878.base))*100)/100))};
}
function __fsc100888(__fsL100878){
if(typeof __fsL100878.base==="number"&&typeof __fsL100878.server==="number"&&typeof __fsL100878.local==="number"
     &&__fsL100878.__up.MM_DELTA[__fsL100878.key]&&/(members|inventory|dishes|pointsGifts|coupons)/.test(__fsL100878.path)
     &&__fsL100878.server!==__fsL100878.base&&__fsL100878.local!==__fsL100878.base){var __fso100882=__fsc100880(__fsL100878);if(!__fso100882)__fso100882=__fsc100881(__fsL100878);if(__fso100882&&(__fso100882.__r||__fso100882.__b||__fso100882.__c))return __fso100882;}
}
function __fsc100889(__fsL100878){
if(__fsL100878.__up.mmEq(__fsL100878.local,__fsL100878.base))return {__r:1,v:(__fsL100878.__up.mmClone(__fsL100878.server))};
if(__fsL100878.__up.mmEq(__fsL100878.server,__fsL100878.base))return {__r:1,v:(__fsL100878.__up.mmClone(__fsL100878.local))};
if(__fsL100878.__up.mmEq(__fsL100878.server,__fsL100878.local)&&!(__fsL100878.server&&typeof __fsL100878.server==="object"))
    return {__r:1,v:(__fsL100878.__up.mmClone(__fsL100878.server))};
if(typeof __fsL100878.base==="number"&&typeof __fsL100878.server==="number"&&typeof __fsL100878.local==="number"
     &&/^seq\./.test(__fsL100878.path))return {__r:1,v:(Math.max(__fsL100878.server,__fsL100878.local))};
}
function __fsc100890(__fsL100878){
if(Array.isArray(__fsL100878.base)&&Array.isArray(__fsL100878.server)&&Array.isArray(__fsL100878.local)){
    __fsL100878.allEnt=([__fsL100878.base,__fsL100878.server,__fsL100878.local].every(function(a){
      return a.every(function(o){return __fsL100878.__up.mmEntId(o)!=null})}));
    if(__fsL100878.allEnt){
      __fsL100878.bMap=({});__fsL100878.sMap=({});__fsL100878.lMap=({});
      __fsL100878.base.forEach(function(o){__fsL100878.bMap[__fsL100878.__up.mmEntId(o)]=o});
      __fsL100878.server.forEach(function(o){__fsL100878.sMap[__fsL100878.__up.mmEntId(o)]=o});
      __fsL100878.local.forEach(function(o){__fsL100878.lMap[__fsL100878.__up.mmEntId(o)]=o});
      __fsL100878.out=([]);__fsL100878.seen=({});
      __fsL100878.server.forEach(function(o){var id=__fsL100878.__up.mmEntId(o);__fsL100878.seen[id]=1;
        if(!(id in __fsL100878.lMap)){ /* 本机删了 */
          if(id in __fsL100878.bMap&&__fsL100878.__up.mmEq(o,__fsL100878.bMap[id]))return; /* 主机没改, 删除生效 */
          if(id in __fsL100878.bMap)__fsL100878.conf.push(__fsL100878.path+"#"+id+"(本机删/主机改,保留主机)");
          __fsL100878.out.push(__fsL100878.__up.mmClone(o));return}
        __fsL100878.out.push(__fsL100878.__up.mmMerge3(__fsL100878.bMap[id],o,__fsL100878.lMap[id],__fsL100878.path+"."+id,__fsL100878.conf))});
      __fsL100878.local.forEach(function(o){var id=__fsL100878.__up.mmEntId(o);if(__fsL100878.seen[id])return;
        if(id in __fsL100878.bMap){ /* 主机删了 */
          if(__fsL100878.__up.mmEq(o,__fsL100878.bMap[id]))return;
          __fsL100878.conf.push(__fsL100878.path+"#"+id+"(主机删/本机改,保留本机)");__fsL100878.out.push(__fsL100878.__up.mmClone(o));return}
        __fsL100878.out.push(__fsL100878.__up.mmClone(o))});
      return {__r:1,v:(__fsL100878.out)};
    }
    __fsL100878.conf.push(__fsL100878.path+"(两边都改,以主机为准)");return {__r:1,v:(__fsL100878.__up.mmClone(__fsL100878.server))};
  }
}
function __fsc100891(__fsL100878){
if(__fsL100878.base&&__fsL100878.server&&__fsL100878.local&&typeof __fsL100878.base==="object"&&typeof __fsL100878.server==="object"
     &&typeof __fsL100878.local==="object"&&!Array.isArray(__fsL100878.base)&&!Array.isArray(__fsL100878.server)&&!Array.isArray(__fsL100878.local)){var __fso100884=__fsc100883(__fsL100878);if(__fso100884&&(__fso100884.__r||__fso100884.__b||__fso100884.__c))return __fso100884;}
}
function __fsc100892(__fsL100878){
if(__fsL100878.key==="price"&&typeof __fsL100878.server==="number"&&typeof __fsL100878.local==="number")
   __fsL100878.conf.push(__fsL100878.path+"(改价冲突 主机"+__fsL100878.server+" 副机"+__fsL100878.local+" 以主机为准,已记审计待人工确认)");
  else __fsL100878.conf.push(__fsL100878.path+"(两边都改,以主机为准)");
return {__r:1,v:(__fsL100878.__up.mmClone(__fsL100878.server))};
}
function __fsd100879(Lup,__this,__args,base,server,local,path,conf){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.base=base;__fsL100878.server=server;__fsL100878.local=local;__fsL100878.path=path;__fsL100878.conf=conf;var __hs=[__fsc100885,__fsc100886,__fsc100887,__fsc100888,__fsc100889,__fsc100890,__fsc100891,__fsc100892];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100896(__fsL100878){
if(!__fsL100878.b||typeof __fsL100878.b!=="object"){__fsL100878.__up.out.push(__fsL100878.b);return {__r:1,v:undefined};}
if(__fsL100878.b.id!=null&&__fsL100878.__up.seenId[String(__fsL100878.b.id)]){
      __fsL100878.__up.conf.push("bills(同单号重复,只留一单)");return {__r:1,v:undefined};}
__fsL100878.ck=(__fsL100878.b.checkoutKey||(__fsL100878.b.tableId&&__fsL100878.b.openedAt?__fsL100878.b.tableId+"|"+__fsL100878.b.openedAt:""));
if(__fsL100878.ck&&!__fsL100878.b.split&&!__fsL100878.b.voided&&__fsL100878.__up.seenCk[__fsL100878.ck]){
      __fsL100878.b.voided=true;__fsL100878.b.dupCheckout=true; /* 留审计不计营业额, 不删单 */
      __fsL100878.__up.conf.push("bills(同桌重复结账,重复单已作废)");__fsL100878.__up.out.push(__fsL100878.b);return {__r:1,v:undefined};}
__fsL100878.trade=(__fsL100878.b.payTradeNo||__fsL100878.b.payOutTradeNo||"");
}
function __fsc100897(__fsL100878){
if(__fsL100878.trade&&!__fsL100878.b.voided&&__fsL100878.__up.seenTrade[__fsL100878.trade]){
      __fsL100878.b.voided=true;__fsL100878.b.dupCheckout=true;
      __fsL100878.__up.conf.push("bills(同支付交易号重复,重复单已作废)");__fsL100878.__up.out.push(__fsL100878.b);return {__r:1,v:undefined};}
if(__fsL100878.b.id!=null)__fsL100878.__up.seenId[String(__fsL100878.b.id)]=1;
if(__fsL100878.ck&&!__fsL100878.b.split&&!__fsL100878.b.voided)__fsL100878.__up.seenCk[__fsL100878.ck]=1;
if(__fsL100878.trade&&!__fsL100878.b.voided)__fsL100878.__up.seenTrade[__fsL100878.trade]=1;
__fsL100878.__up.out.push(__fsL100878.b)
}
function __fsd100895(Lup,__this,__args,b){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.b=b;var __hs=[__fsc100896,__fsc100897];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100894(__fsL100878){return (function (b){return __fsd100895(__fsL100878,this,arguments,b)})}
function __fsc100898(__fsL100878){
if(!Array.isArray(__fsL100878.bills))return {__r:1,v:(__fsL100878.bills)};
__fsL100878.out=([]);__fsL100878.seenId=({});__fsL100878.seenCk=({});__fsL100878.seenTrade=({});
void((__fsL100878.bills).forEach(__fsp100894(__fsL100878)));
return {__r:1,v:(__fsL100878.out)};
}
function __fsd100893(Lup,__this,__args,bills,conf){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.bills=bills;__fsL100878.conf=conf;var __hs=[__fsc100898];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100900(__fsL100878){
if(__fsL100878.__up._mmRotating||!__fsL100878.__up.MM.cfg||__fsL100878.__up.MM.cfg.role!=="client"||!__fsL100878.__up.MM.cfg.token||__fsL100878.__up.MM.mode!=="http")
    return {__r:1,v:(Promise.resolve(false))};
__fsL100878.exp=(+__fsL100878.__up.MM.cfg.tokenExpiresAt||0);
if(!__fsL100878.force&&__fsL100878.exp&&__fsL100878.exp-Date.now()>7*86400000)return {__r:1,v:(Promise.resolve(false))};
if(!__fsL100878.force&&Date.now()-__fsL100878.__up._mmRotateCheckedAt<3600000)return {__r:1,v:(Promise.resolve(false))};
__fsL100878.__up._mmRotateCheckedAt=Date.now();
__fsL100878.__up._mmRotating=true;
}
function __fsc100901(__fsL100878){
return {__r:1,v:(__fsL100878.__up.mmApi("/mm/rotate",{}).then(function(r){
    __fsL100878.__up._mmRotating=false;
    if(r&&r.ok&&r.token){
      __fsL100878.__up.MM.cfg.token=r.token;__fsL100878.__up.MM.cfg.tokenExpiresAt=r.tokenExpiresAt||0;
      if(r.deviceId)__fsL100878.__up.MM.cfg.deviceId=r.deviceId;
      __fsL100878.__up.mmCfgSaveLocal();__fsL100878.__up.mmSseConnect();
      return true}
    return false}).catch(function(){__fsL100878.__up._mmRotating=false;return false}))};
}
function __fsd100899(Lup,__this,__args,force){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.force=force;var __hs=[__fsc100900,__fsc100901];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100903(__fsL100878){
__fsL100878.parse=(function(p){try{var o=typeof p==="string"?JSON.parse(p):p;
    return o&&o.base&&typeof o.base==="object"?o:null}catch(e){return null}});
try{__fsL100878.o=(__fsL100878.parse(localStorage.getItem("dscj_mm_base")));if(__fsL100878.o)return {__r:1,v:(Promise.resolve(__fsL100878.o))};}catch(e){}
if(window.dscjDb&&window.dscjDb.load){
    try{__fsL100878.r=(window.dscjDb.load("pcpos_mm_base"));
      if(__fsL100878.r&&__fsL100878.r.ok&&__fsL100878.r.payload){__fsL100878.o2=(__fsL100878.parse(__fsL100878.r.payload));if(__fsL100878.o2)return {__r:1,v:(Promise.resolve(__fsL100878.o2))};}}catch(e){}}
}
function __fsc100904(__fsL100878){
if(window.dscjIdb&&window.dscjIdb.get)
    return {__r:1,v:(window.dscjIdb.get("pcpos_mm_base").then(function(rec){
      return __fsL100878.parse(rec&&(rec.payload||null))}).catch(function(){return null}))};
return {__r:1,v:(Promise.resolve(null))};
}
function __fsd100902(Lup,__this,__args){var __fsL100878={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100903,__fsc100904];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100906(__fsL100878){
if(!__fsL100878.fields||!Array.isArray(__fsL100878.fields.memberLedger))return {__r:1,v:(null)};
__fsL100878.baseLed=([]);
try{__fsL100878.baseLed=__fsL100878.__up.MM.base.memberLedger?JSON.parse(__fsL100878.__up.MM.base.memberLedger):[]}catch(e){}
__fsL100878.baseIds=({});__fsL100878.serverIds=({});
(Array.isArray(__fsL100878.baseLed)?__fsL100878.baseLed:[]).forEach(function(x){if(x&&x.id!=null)__fsL100878.baseIds[x.id]=1});
__fsL100878.fields.memberLedger.forEach(function(x){if(x&&x.id!=null)__fsL100878.serverIds[x.id]=1});
__fsL100878.balTypes=({"储值":1,"储值赠送":1,"储值消费":1,"退款退余额":1,"储值调整":1,
    "活动赠余额":1,"开卡礼余额":1,"入会赠送":1,"积分兑换":1,"储值助力返现":1,
    "储值分销佣金":1,"赠余额回收":1,"导入覆盖":1,"导入累加":1,"导入开卡":1});
__fsL100878.giftTypes=({"储值赠送":1,"活动赠余额":1,"开卡礼余额":1,"入会赠送":1,
    "储值助力返现":1,"储值分销佣金":1});
__fsL100878.out=({});__fsL100878.found=(false);
}
function __fsc100907(__fsL100878){
(window.S.memberLedger||[]).forEach(function(x){
    if(!x||x.id==null||__fsL100878.baseIds[x.id]||!__fsL100878.serverIds[x.id])return;
    __fsL100878.found=true;
    var d=__fsL100878.out[x.memberId]||(__fsL100878.out[x.memberId]={balance:0,giftBalance:0,points:0});
    if(__fsL100878.balTypes[x.type])d.balance=Math.round((d.balance+(+x.amount||0))*100)/100;
    if(__fsL100878.giftTypes[x.type])d.giftBalance=Math.round((d.giftBalance+(+x.amount||0))*100)/100;
    d.points+=(+x.points||0)});
return {__r:1,v:(__fsL100878.found?__fsL100878.out:null)};
}
function __fsd100905(Lup,__this,__args,fields){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.fields=fields;var __hs=[__fsc100906,__fsc100907];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100909(__fsL100878){
if(!__fsL100878.oldV||!__fsL100878.newV||typeof __fsL100878.oldV!=="object"||typeof __fsL100878.newV!=="object"||(__fsL100878.depth||0)>12)return {__r:1,v:(__fsL100878.newV)};
__fsL100878.SEC=({kdsPin:1,passHash:1,pass:1,pinHash:1,miniSecret:1,mpSecret:1,mpToken:1,secret:1,appSecret:1,apiKey:1,api_key:1,unlockCode:1,managerCode:1,credential:1,password:1});
}
function __fsc100910(__fsL100878){
if(Array.isArray(__fsL100878.oldV)&&Array.isArray(__fsL100878.newV)){
    __fsL100878.byId=({});__fsL100878.oldV.forEach(function(o){if(o&&typeof o==="object"&&o.id!=null)__fsL100878.byId[String(o.id)]=o});
    __fsL100878.newV.forEach(function(n,i){var o=(n&&typeof n==="object"&&n.id!=null&&__fsL100878.byId[String(n.id)])||__fsL100878.oldV[i];
      if(o)__fsL100878.__up.mmKeepLocalSecrets(o,n,(__fsL100878.depth||0)+1)});
    return {__r:1,v:(__fsL100878.newV)};}
}
function __fsc100911(__fsL100878){
if(Array.isArray(__fsL100878.oldV)||Array.isArray(__fsL100878.newV))return {__r:1,v:(__fsL100878.newV)};
Object.keys(__fsL100878.oldV).forEach(function(k){
    if((__fsL100878.SEC[k]||/Secret$/.test(k))&&!(k in __fsL100878.newV))__fsL100878.newV[k]=__fsL100878.oldV[k];
    else if(k in __fsL100878.newV)__fsL100878.__up.mmKeepLocalSecrets(__fsL100878.oldV[k],__fsL100878.newV[k],(__fsL100878.depth||0)+1)});
return {__r:1,v:(__fsL100878.newV)};
}
function __fsd100908(Lup,__this,__args,oldV,newV,depth){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.oldV=oldV;__fsL100878.newV=newV;__fsL100878.depth=depth;var __hs=[__fsc100909,__fsc100910,__fsc100911];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100915(__fsL100878){
__fsL100878.id=("mm-anom-"+__fsL100878.c.replace(/[^A-Za-z0-9_.-]/g,"").slice(0,90));
if(S.mmAnomalies.some(function(a){return a.id===__fsL100878.id}))return {__r:1,v:undefined};
S.mmAnomalies.unshift({id:__fsL100878.id,detail:__fsL100878.c,at:new Date().toLocaleString("zh-CN",{hour12:false}),
   status:"待追回/补偿"});
__fsL100878.m=(/^members\.([^.]+)\.(balance|giftBalance|points)\(合并超扣\/超卖 (-?[0-9.]+)/.exec(__fsL100878.c));
if(__fsL100878.m){__fsL100878.amt=(Math.abs(parseFloat(__fsL100878.m[3]))||0);
   __fsL100878.mem=((S.members||[]).filter(function(x){return String(x.id)===__fsL100878.m[1]})[0]);
   if(__fsL100878.mem&&__fsL100878.amt){__fsL100878.mem.overdraftDebt=Math.round(((+__fsL100878.mem.overdraftDebt||0)+__fsL100878.amt)*100)/100;
    __fsL100878.mem.anomaly="多机超扣挂账追回 "+__fsL100878.mem.overdraftDebt;
    if(!S.memberLedger.some(function(x){return x.id===__fsL100878.id}))
     S.memberLedger.unshift({id:__fsL100878.id,memberId:__fsL100878.mem.id,type:"超扣追回挂账",
      amount:__fsL100878.m[2]==="points"?0:-__fsL100878.amt,points:__fsL100878.m[2]==="points"?-__fsL100878.amt:0,at:Date.now()})}}
__fsL100878.s=(/^(coupons|pointsGifts)\.([^.]+)\.stock\(合并超扣\/超卖 (-?[0-9.]+)/.exec(__fsL100878.c));
}
function __fsc100916(__fsL100878){
if(__fsL100878.s){__fsL100878.arr=(__fsL100878.s[1]==="coupons"?S.coupons:S.pointsGifts);
   __fsL100878.g=((__fsL100878.arr||[]).filter(function(x){return String(x.id)===__fsL100878.s[2]})[0]);
   if(__fsL100878.g)__fsL100878.g.oversoldDebt=(+__fsL100878.g.oversoldDebt||0)+Math.abs(parseFloat(__fsL100878.s[3])||0)}
__fsL100878.card=(/^members\.([^.]+)\.cards\.([^.]+)\.usesLeft\(权益卡次数超额核销/.exec(__fsL100878.c));
if(__fsL100878.card){__fsL100878.cm=((S.members||[]).filter(function(x){return String(x.id)===__fsL100878.card[1]})[0]);
   if(__fsL100878.cm){__fsL100878.cm.cardCompensationDue=(+__fsL100878.cm.cardCompensationDue||0)+1;
    if(!S.memberLedger.some(function(x){return x.id===__fsL100878.id}))
     S.memberLedger.unshift({id:__fsL100878.id,memberId:__fsL100878.cm.id,type:"权益卡超额补偿待补",
      amount:0,points:0,at:Date.now()})}
   if(typeof markCardOverUseBill==="function")markCardOverUseBill(__fsL100878.card[2])}
}
function __fsc100917(__fsL100878){
if(/改价冲突/.test(__fsL100878.c)&&typeof log==="function")log("多机改价冲突审计",__fsL100878.c);
}
function __fsd100914(Lup,__this,__args,c){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.c=c;var __hs=[__fsc100915,__fsc100916,__fsc100917];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100913(__fsL100878){return (function (c){return __fsd100914(__fsL100878,this,arguments,c)})}
function __fsc100918(__fsL100878){
if(!__fsL100878.conf||!__fsL100878.conf.length||typeof S==="undefined"||!S)return {__r:1,v:undefined};
if(!Array.isArray(S.mmAnomalies))S.mmAnomalies=[];
if(!Array.isArray(S.memberLedger))S.memberLedger=[];
void((__fsL100878.conf).forEach(__fsp100913(__fsL100878)));
S.mmAnomalies=S.mmAnomalies.slice(0,200)
}
function __fsd100912(Lup,__this,__args,conf){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.conf=conf;var __hs=[__fsc100918];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100920(__fsL100878){return (Object.keys(__fsL100878.fields||{}))}
function __fsc100923(__fsL100878){
if(__fsL100878.__up.__up.MM_EXCLUDE[__fsL100878.f])return {__r:1,v:undefined};
if(!__fsL100878.__up.force&&__fsL100878.__up.__up.MM.base[__fsL100878.f]!=null&&__fsL100878.__up.__up.mmJson(__fsL100878.f)!==__fsL100878.__up.__up.MM.base[__fsL100878.f]
       &&JSON.stringify(__fsL100878.__up.fields[__fsL100878.f]===undefined?null:__fsL100878.__up.fields[__fsL100878.f])!==__fsL100878.__up.__up.mmJson(__fsL100878.f)){
      __fsL100878.__up.__up.MM.pullAgain=true;return {__r:1,v:undefined};}
__fsL100878.serverVal=(__fsL100878.__up.__up.mmKeepLocalSecrets(window.S[__fsL100878.f],__fsL100878.__up.fields[__fsL100878.f]));
__fsL100878.serverJson=(JSON.stringify(__fsL100878.serverVal===undefined?null:__fsL100878.serverVal));
__fsL100878.localJson=(__fsL100878.__up.__up.mmJson(__fsL100878.f));
if(__fsL100878.serverJson===__fsL100878.localJson&&__fsL100878.__up.__up.MM.base[__fsL100878.f]===__fsL100878.localJson){
      __fsL100878.__up.__up.MM.base[__fsL100878.f]=__fsL100878.serverJson;
      if(__fsL100878.__up.hashes&&__fsL100878.f in __fsL100878.__up.hashes)__fsL100878.__up.__up.MM.baseHash[__fsL100878.f]=__fsL100878.__up.hashes[__fsL100878.f];return {__r:1,v:undefined};}
__fsL100878.baseVal=__fsL100878.baseVal;
try{__fsL100878.baseVal=__fsL100878.__up.__up.MM.base[__fsL100878.f]!==undefined?JSON.parse(__fsL100878.__up.__up.MM.base[__fsL100878.f]):undefined}catch(e){}
if(__fsL100878.f==="members")__fsL100878.__up.__up.mmAppliedDelta=__fsL100878.__up.appliedDelta;
__fsL100878.merged=(__fsL100878.__up.__up.MM_HOST_ONLY[__fsL100878.f]?__fsL100878.__up.__up.mmClone(__fsL100878.serverVal)
      :__fsL100878.__up.__up.mmMerge3(__fsL100878.baseVal,__fsL100878.serverVal,window.S[__fsL100878.f],__fsL100878.f,__fsL100878.__up.conf));
__fsL100878.__up.__up.mmAppliedDelta=null;
if(__fsL100878.f==="bills")__fsL100878.merged=__fsL100878.__up.__up.mmDedupeBills(__fsL100878.merged,__fsL100878.__up.conf);
}
function __fsc100924(__fsL100878){
if(__fsL100878.f==="members"&&Array.isArray(__fsL100878.merged))__fsL100878.merged.forEach(function(m){
      if(!m)return;
      if(m.balance<0)m.balance=0;
      if(m.points<0)m.points=0;
      if((m.giftBalance||0)>m.balance)m.giftBalance=m.balance;
      if(m.giftBalance<0)m.giftBalance=0});
}
function __fsc100925(__fsL100878){
if((__fsL100878.f==="pointsGifts"||__fsL100878.f==="coupons")&&Array.isArray(__fsL100878.merged))
      __fsL100878.merged.forEach(function(g){if(g&&g.stock<0)g.stock=0});
window.S[__fsL100878.f]=__fsL100878.merged;
__fsL100878.__up.__up.MM.base[__fsL100878.f]=__fsL100878.serverJson;
if(__fsL100878.__up.hashes&&__fsL100878.f in __fsL100878.__up.hashes)__fsL100878.__up.__up.MM.baseHash[__fsL100878.f]=__fsL100878.__up.hashes[__fsL100878.f];
__fsL100878.__up.changed.push(__fsL100878.f);
}
function __fsd100922(Lup,__this,__args,f){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.f=f;var __hs=[__fsc100923,__fsc100924,__fsc100925];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100921(__fsL100878){return (function (f){return __fsd100922(__fsL100878,this,arguments,f)})}
function __fsc100926(__fsL100878){
__fsL100878.changed=([]);__fsL100878.conf=([]);
__fsL100878.appliedDelta=(__fsL100878.__up.mmLedgerAppliedDelta(__fsL100878.fields));
void(__fsp100920(__fsL100878).forEach(__fsp100921(__fsL100878)));
try{if(Array.isArray(window.S&&S.bills))flagDupCouponBills(S.bills);
   __fsL100878.__up.mmHandleConflicts(__fsL100878.conf)}catch(e){}
if(__fsL100878.conf.length){__fsL100878.__up.MM.conflicts=__fsL100878.conf.slice(0,8);
    __fsL100878.__up.mmToast("多机同步冲突已按主机为准处理："+__fsL100878.conf[0])}
try{__fsL100878.__up.mmExecPrintJobs()}catch(e){}
if(__fsL100878.changed.length){__fsL100878.__up.mmRebind();
    try{if(typeof ledgerArchiveOverflow==="function"){
      ledgerArchiveOverflow("memberLedger","memberLedgerArchive",30000);
      ledgerArchiveOverflow("stockLedger","stockLedgerArchive",20000)}}catch(e){}
    try{if(typeof repairState==="function")repairState(window.S)}catch(e){}
    try{if(typeof render==="function")render()}catch(e){}
    __fsL100878.__up.MM.lastSyncAt=Date.now();__fsL100878.__up.mmChip()}
__fsL100878.__up.mmPersistBaseSoon();
return {__r:1,v:(__fsL100878.changed)};
}
function __fsd100919(Lup,__this,__args,fields,hashes,force){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.fields=fields;__fsL100878.hashes=hashes;__fsL100878.force=force;var __hs=[__fsc100926];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100931(__fsL100878){
__fsL100878.rej=(__fsL100878.r.rejected.slice());
return {__r:1,v:(__fsL100878.__up.__up.mmApi("/mm/fields",{key:__fsL100878.__up.__up.mmKey(),fields:__fsL100878.rej}).then(function(rf){
       __fsL100878.rej.forEach(function(f){
         if(rf&&rf.fields&&f in rf.fields){
           if(rf.fields[f]===null||rf.fields[f]===undefined){
             delete window.S[f];delete __fsL100878.__up.__up.MM.base[f];delete __fsL100878.__up.__up.MM.baseHash[f];
           }else{
             window.S[f]=__fsL100878.__up.__up.mmKeepLocalSecrets(window.S[f],rf.fields[f]);
             __fsL100878.__up.__up.MM.base[f]=JSON.stringify(rf.fields[f]);
             if(rf.hashes&&f in rf.hashes)__fsL100878.__up.__up.MM.baseHash[f]=rf.hashes[f];
           }
         }else if(__fsL100878.__up.dirty[f]){ /* 拉不到主机值: 退回 base, 不留脏值 */
           try{window.S[f]=__fsL100878.__up.__up.MM.base[f]!==undefined?JSON.parse(__fsL100878.__up.__up.MM.base[f]):window.S[f]}catch(e){}
         }
       });
       try{if(typeof render==="function")render()}catch(e){}
       __fsL100878.__up.__up.mmPersistBaseSoon();
       __fsL100878.__up.__up.mmToast("副机无权改这些字段，已按主机为准："+__fsL100878.rej.join("、")
        +(__fsL100878.r.memberGuardErr?"（会员增额无流水被拦）":""));
       return __fsL100878.__up.__up.mmPushAfter(__fsL100878.r,__fsL100878.__up.dirty,__fsL100878.__up.round);
     }).catch(function(){return __fsL100878.__up.__up.mmPushAfter(__fsL100878.r,__fsL100878.__up.dirty,__fsL100878.__up.round)}))};
}
function __fsc100933(__fsL100878){
__fsL100878.__up.__up.MM.pushing=false;
if(!__fsL100878.r||!__fsL100878.r.ok)throw new Error((__fsL100878.r&&__fsL100878.r.error)||"push_failed");
__fsL100878.__up.__up.mmUnackedSave(null);
__fsL100878.__up.__up.MM.connected=true;
__fsL100878.__up.__up.MM.rev=__fsL100878.r.rev||__fsL100878.__up.__up.MM.rev;
__fsL100878.__up.__up.MM.lastSyncAt=Date.now();
if(__fsL100878.r.rejected&&__fsL100878.r.rejected.length){var __fso100932=__fsc100931(__fsL100878);if(__fso100932&&(__fso100932.__r||__fso100932.__b||__fso100932.__c))return __fso100932;}
return {__r:1,v:(__fsL100878.__up.__up.mmPushAfter(__fsL100878.r,__fsL100878.__up.dirty,__fsL100878.__up.round))};
}
function __fsd100930(Lup,__this,__args,r){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.r=r;var __hs=[__fsc100933];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100929(__fsL100878){return (function (r){return __fsd100930(__fsL100878,this,arguments,r)})}
function __fsp100928(__fsL100878){return ((__fsL100878.__up.mmApi("/mm/push",{key:__fsL100878.__up.mmKey(),fields:__fsL100878.payload,batchId:__fsL100878.batchId})).then(__fsp100929(__fsL100878)))}
function __fsc100934(__fsL100878){
__fsL100878.round=__fsL100878.round||0;
if(__fsL100878.__up.MM.mode!=="http")return {__r:1,v:(Promise.resolve(false))};
__fsL100878.unacked=(__fsL100878.__up.mmUnackedLoad());__fsL100878.dirty=__fsL100878.dirty;__fsL100878.names=__fsL100878.names;__fsL100878.batchId=__fsL100878.batchId;
if(__fsL100878.unacked){
    __fsL100878.batchId=__fsL100878.unacked.batchId;__fsL100878.dirty={};
    Object.keys(__fsL100878.unacked.jsons).forEach(function(f){
      if(__fsL100878.__up.MM_EXCLUDE[f])return;
      __fsL100878.dirty[f]={baseHash:__fsL100878.unacked.baseHashes?__fsL100878.unacked.baseHashes[f]:null,
        value:JSON.parse(__fsL100878.unacked.jsons[f]),_json:__fsL100878.unacked.jsons[f]}});
    __fsL100878.names=Object.keys(__fsL100878.dirty);
    if(!__fsL100878.names.length){__fsL100878.__up.mmUnackedSave(null);return {__r:1,v:(__fsL100878.__up.mmPushInner(__fsL100878.round))};}
  }else{
    __fsL100878.dirty=__fsL100878.__up.mmDirtyFields();__fsL100878.names=Object.keys(__fsL100878.dirty);
    if(!__fsL100878.names.length)return {__r:1,v:(Promise.resolve(true))};
    __fsL100878.batchId="mmb"+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
    __fsL100878.jsons=({});__fsL100878.baseHashes=({});
    __fsL100878.names.forEach(function(f){__fsL100878.jsons[f]=__fsL100878.dirty[f]._json;__fsL100878.baseHashes[f]=__fsL100878.dirty[f].baseHash});
    __fsL100878.__up.mmUnackedSave({batchId:__fsL100878.batchId,jsons:__fsL100878.jsons,baseHashes:__fsL100878.baseHashes,at:Date.now()});
  }
__fsL100878.__up.MM.pushing=true;
__fsL100878.payload=({});
__fsL100878.names.forEach(function(f){
    __fsL100878.payload[f]={baseHash:__fsL100878.dirty[f].baseHash,value:__fsL100878.dirty[f].value}});
return {__r:1,v:(__fsp100928(__fsL100878).catch((function(e){__fsL100878.__up.MM.pushing=false;__fsL100878.__up.mmSetConnected(false);return false})))};
}
function __fsd100927(Lup,__this,__args,round){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.round=round;var __hs=[__fsc100934];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100939(__fsL100878){
if(!__fsL100878.r||!__fsL100878.r.ok)throw new Error("hashes_failed");
__fsL100878.__up.__up.MM.connected=true;
__fsL100878.__up.__up.MM.rev=__fsL100878.r.rev||__fsL100878.__up.__up.MM.rev;
__fsL100878.want=(Object.keys(__fsL100878.r.hashes||{}).filter(function(f){
        return __fsL100878.r.hashes[f]!==__fsL100878.__up.__up.MM.baseHash[f]
          &&(!__fsL100878.__up.onlyFields||__fsL100878.__up.onlyFields.indexOf(f)>=0)}));
if(__fsL100878.__up.onlyFields)__fsL100878.__up.onlyFields.forEach(function(f){
        if(__fsL100878.want.indexOf(f)<0&&f in (__fsL100878.r.hashes||{}))__fsL100878.want.push(f)});
if(!__fsL100878.want.length){__fsL100878.__up.__up.mmChip();return {__r:1,v:([])};}
}
function __fsc100940(__fsL100878){
return {__r:1,v:(__fsL100878.__up.__up.mmApi("/mm/fields",{key:__fsL100878.__up.__up.mmKey(),fields:__fsL100878.want}).then(function(r2){
        if(!r2||!r2.ok)throw new Error("fields_failed");
        var ch=__fsL100878.__up.__up.mmApplyRemote(r2.fields,r2.hashes);
        __fsL100878.__up.__up.mmChip();
        if(Object.keys(__fsL100878.__up.__up.mmDirtyFields()).length)__fsL100878.__up.__up.mmPush();
        return ch}))};
}
function __fsd100938(Lup,__this,__args,r){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.r=r;var __hs=[__fsc100939,__fsc100940];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100937(__fsL100878){return (function (r){return __fsd100938(__fsL100878,this,arguments,r)})}
function __fsp100936(__fsL100878){return ((__fsL100878.__up.mmApi("/mm/hashes",{key:__fsL100878.__up.mmKey()})).then(__fsp100937(__fsL100878)))}
function __fsc100941(__fsL100878){
return {__r:1,v:(__fsp100936(__fsL100878).catch((function(){__fsL100878.__up.mmSetConnected(false);return []})))};
}
function __fsc100943(__fsL100878){
if(__fsL100878.__up.MM.mode==="http"&&__fsL100878.onlyFields&&__fsL100878.onlyFields.length){
    return {__r:1,v:(__fsL100878.__up.mmApi("/mm/fields",{key:__fsL100878.__up.mmKey(),fields:__fsL100878.onlyFields}).then(function(r2){
      if(!r2||!r2.ok)throw new Error("fields_failed");
      __fsL100878.__up.MM.connected=true;
      var ch=__fsL100878.__up.mmApplyRemote(r2.fields,r2.hashes);
      __fsL100878.__up.mmChip();
      if(Object.keys(__fsL100878.__up.mmDirtyFields()).length)
        setTimeout(function(){__fsL100878.__up.mmPush()},30);
      return ch;
    }).catch(function(){__fsL100878.__up.mmSetConnected(false);return []}))};
  }
if(__fsL100878.__up.MM.mode==="http"){var __fso100942=__fsc100941(__fsL100878);if(__fso100942&&(__fso100942.__r||__fso100942.__b||__fso100942.__c))return __fso100942;}
}
function __fsc100944(__fsL100878){
if(window.dscjMm&&window.dscjMm.hashes){
    return {__r:1,v:(window.dscjMm.hashes(__fsL100878.__up.mmKey()).then(function(r){
      if(!r||!r.ok)return[];
      __fsL100878.__up.MM.rev=r.rev||__fsL100878.__up.MM.rev;
      var want=Object.keys(r.hashes||{}).filter(function(f){
        return r.hashes[f]!==__fsL100878.__up.MM.baseHash[f]
          &&(!__fsL100878.onlyFields||__fsL100878.onlyFields.indexOf(f)>=0)});
      if(!want.length)return[];
      return window.dscjMm.fields(__fsL100878.__up.mmKey(),want).then(function(r2){
        if(!r2||!r2.ok)return[];
        return __fsL100878.__up.mmApplyRemote(r2.fields,r2.hashes)});
    }).catch(function(){return[]}))};
  }
return {__r:1,v:(Promise.resolve([]))};
}
function __fsd100935(Lup,__this,__args,onlyFields){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.onlyFields=onlyFields;var __hs=[__fsc100943,__fsc100944];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100946(__fsL100878){
if(__fsL100878.__up.MM.mode!=="http"||!__fsL100878.__up.MM.cfg.token)return {__r:1,v:undefined};
if(__fsL100878.__up.MM.sseAbort)try{__fsL100878.__up.MM.sseAbort.abort()}catch(e){}
__fsL100878.ctrl=(("AbortController" in window)?new AbortController():null);
__fsL100878.__up.MM.sseAbort=__fsL100878.ctrl;
}
