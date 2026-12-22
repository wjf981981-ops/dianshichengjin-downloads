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
