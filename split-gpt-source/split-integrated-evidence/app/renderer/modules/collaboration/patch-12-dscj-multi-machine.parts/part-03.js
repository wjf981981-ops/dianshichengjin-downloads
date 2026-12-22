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

