function __fsc100947(__fsL100878){
fetch(__fsL100878.__up.mmHostBase()+"/mm/events",{headers:{"Authorization":"Bearer "+__fsL100878.__up.MM.cfg.token,
    "X-Device-Id":__fsL100878.__up.MM.cfg.deviceId||""},
    signal:__fsL100878.ctrl?__fsL100878.ctrl.signal:undefined}).then(function(r){
    if(!r.ok||!r.body)throw new Error("sse_"+r.status);
    __fsL100878.__up.mmSetConnected(true);
    var reader=r.body.getReader(),dec=new TextDecoder(),buf="";
    function pump(){return reader.read().then(function(x){
      if(x.done)throw new Error("sse_closed");
      buf+=dec.decode(x.value,{stream:true});
      var parts=buf.split("\n\n");buf=parts.pop();
      parts.forEach(function(p){
        var line=p.split("\n").find(function(l){return l.indexOf("data:")===0});
        if(!line)return;
        try{var msg=JSON.parse(line.slice(5).trim());
          if(msg.type==="changed"&&msg.from!==__fsL100878.__up.MM.cfg.deviceId){
            __fsL100878.__up.MM.lastPushAt=Date.now();__fsL100878.__up.mmPull(msg.fields&&msg.fields.length?msg.fields:null)}
        }catch(e){}});
      return pump()})}
    return pump();
  }).catch(function(){
    if(__fsL100878.__up.MM.sseAbort===__fsL100878.ctrl){__fsL100878.__up.mmSetConnected(false);
      setTimeout(__fsL100878.__up.mmSseConnect,3000)}});
}
function __fsd100945(Lup,__this,__args){var __fsL100878={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100946,__fsc100947];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100951(__fsL100878){
__fsL100878.st=(null);
if(__fsL100878.payload){try{__fsL100878.st=JSON.parse(__fsL100878.payload)}catch(e){}}
if(__fsL100878.st&&__fsL100878.st.tables&&!(window.S.tables&&window.S.tables.length)){
      __fsL100878.sec=(window.S.sec);
      Object.keys(__fsL100878.st).forEach(function(k){if(k!=="sec")window.S[k]=__fsL100878.st[k]});
      if(__fsL100878.sec)window.S.sec=__fsL100878.sec;
      try{if(typeof repairState==="function")repairState(window.S)}catch(e){}
    }
__fsL100878.__up.__up.MM.cfg.role="host";
__fsL100878.__up.__up.MM.cfg.token="";
__fsL100878.__up.__up.mmCfgSaveLocal();
__fsL100878.__up.__up.MM.mode=(window.dscjMm)?"local":"http";
__fsL100878.__up.__up.MM.base={};
__fsL100878.__up.__up.MM.baseHash={};
__fsL100878.__up.__up.mmFields().forEach(function(f){__fsL100878.__up.__up.MM.base[f]=__fsL100878.__up.__up.mmJson(f)});
try{if(typeof flushSave==="function")flushSave()}catch(e){}
}
function __fsc100952(__fsL100878){
try{if(typeof render==="function")render()}catch(e){}
__fsL100878.__up.__up.mmToast("已顶替为主机，数据以本机为准");
__fsL100878.__up.__up.mmChip();
__fsL100878.__up.__up.mmStartLoops();
return {__r:1,v:(true)};
}
function __fsd100950(Lup,__this,__args,payload){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.payload=payload;var __hs=[__fsc100951,__fsc100952];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100949(__fsL100878){return (function (payload){return __fsd100950(__fsL100878,this,arguments,payload)})}
function __fsc100953(__fsL100878){
return {__r:1,v:((__fsL100878.__up.mmSnapshotLoad()).then(__fsp100949(__fsL100878)))};
}
function __fsd100948(Lup,__this,__args){var __fsL100878={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100953];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100960(__fsL100878){
if(!__fsL100878.r||!__fsL100878.r.ok)throw new Error("snapshot_failed");
__fsL100878.st=(__fsL100878.r.payload?JSON.parse(__fsL100878.r.payload):{});
__fsL100878.sec=(window.S.sec);__fsL100878.fields=({});__fsL100878.hashes=(__fsL100878.r.hashes||{});
Object.keys(__fsL100878.st).forEach(function(k){
        if(!__fsL100878.__up.__up.__up.MM_EXCLUDE[k])__fsL100878.fields[k]=__fsL100878.st[k]});
__fsL100878.finish=(function(){
        if(__fsL100878.sec)window.S.sec=__fsL100878.sec;
        __fsL100878.__up.__up.__up.MM.rev=__fsL100878.r.rev||0;__fsL100878.__up.__up.__up.mmSetConnected(true);
        try{if(typeof repairState==="function")repairState(window.S)}catch(e){}
        try{if(typeof render==="function")render()}catch(e){}
        __fsL100878.__up.__up.__up.mmSnapshotSave(__fsL100878.r.payload,__fsL100878.r.at||Date.now());
        __fsL100878.__up.__up.__up.mmPersistBaseSoon();
        __fsL100878.__up.__up.__up.mmSseConnect();__fsL100878.__up.__up.__up.mmStartLoops();__fsL100878.__up.__up.__up.mmMaybeRotateToken();
        return true;
      });
}
function __fsc100961(__fsL100878){
if(!__fsL100878.__up.__up.hadToken){
        /* 首次配对连主机: 以主机全量为准(本机旧数据不合并进来),
           旧未确认批次/base 是上一台主机的, 一并清掉防串账 */
        __fsL100878.__up.__up.__up.mmUnackedSave(null);__fsL100878.__up.__up.__up.mmClearPersistedBase();
        __fsL100878.__up.__up.__up.MM.base={};__fsL100878.__up.__up.__up.MM.baseHash={};
        Object.keys(__fsL100878.fields).forEach(function(f){window.S[f]=__fsL100878.fields[f];
          __fsL100878.__up.__up.__up.MM.base[f]=JSON.stringify(__fsL100878.fields[f]);
          if(f in __fsL100878.hashes)__fsL100878.__up.__up.__up.MM.baseHash[f]=__fsL100878.hashes[f]});
        return {__r:1,v:(__fsL100878.finish())};
      }
return {__r:1,v:(__fsL100878.__up.__up.__up.mmLoadPersistedBase().then(function(saved){
        if(saved){
          __fsL100878.__up.__up.__up.MM.base=saved.base||{};__fsL100878.__up.__up.__up.MM.baseHash=saved.baseHash||{};
          Object.keys(__fsL100878.__up.__up.__up.MM.base).forEach(function(f){
            if(!(f in __fsL100878.fields)&&!__fsL100878.__up.__up.__up.MM_EXCLUDE[f]&&__fsL100878.__up.__up.__up.mmJson(f)===__fsL100878.__up.__up.__up.MM.base[f]){
              delete window.S[f];delete __fsL100878.__up.__up.__up.MM.base[f];delete __fsL100878.__up.__up.__up.MM.baseHash[f]}});
          __fsL100878.__up.__up.__up.mmApplyRemote(__fsL100878.fields,__fsL100878.hashes,true);
          var done=__fsL100878.finish();
          if(__fsL100878.__up.__up.__up.mmUnackedLoad()||Object.keys(__fsL100878.__up.__up.__up.mmDirtyFields()).length)
            setTimeout(function(){__fsL100878.__up.__up.__up.mmPush()},30);
          return done;
        }
        var unacked=__fsL100878.__up.__up.__up.mmUnackedLoad();
        __fsL100878.__up.__up.__up.MM.base={};__fsL100878.__up.__up.__up.MM.baseHash={};
        Object.keys(__fsL100878.fields).forEach(function(f){window.S[f]=__fsL100878.fields[f];
          __fsL100878.__up.__up.__up.MM.base[f]=JSON.stringify(__fsL100878.fields[f]);
          if(f in __fsL100878.hashes)__fsL100878.__up.__up.__up.MM.baseHash[f]=__fsL100878.hashes[f]});
        var done2=__fsL100878.finish();
        if(unacked)setTimeout(function(){__fsL100878.__up.__up.__up.mmPush()},30);
        return done2;
      }))};
}
function __fsd100959(Lup,__this,__args,r){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.r=r;var __hs=[__fsc100960,__fsc100961];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100958(__fsL100878){return (function (r){return __fsd100959(__fsL100878,this,arguments,r)})}
function __fsp100957(__fsL100878){return ((__fsL100878.__up.__up.mmApi("/mm/snapshot",{key:__fsL100878.__up.__up.mmKey()})).then(__fsp100958(__fsL100878)))}
function __fsc100962(__fsL100878){
if(!__fsL100878.ok||!__fsL100878.__up.__up.MM.cfg.token){__fsL100878.__up.__up.mmSetConnected(false);return {__r:1,v:(false)};}
return {__r:1,v:(__fsp100957(__fsL100878).catch((function(){__fsL100878.__up.__up.mmSetConnected(false);__fsL100878.__up.__up.mmStartLoops();return false})))};
}
function __fsd100956(Lup,__this,__args,ok){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.ok=ok;var __hs=[__fsc100962];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp100955(__fsL100878){return (function (ok){return __fsd100956(__fsL100878,this,arguments,ok)})}
function __fsc100963(__fsL100878){
__fsL100878.__up.MM.mode="http";
__fsL100878.hadToken=(!!__fsL100878.__up.MM.cfg.token);
return {__r:1,v:((__fsL100878.__up.mmPairIfNeeded()).then(__fsp100955(__fsL100878)))};
}
function __fsd100954(Lup,__this,__args){var __fsL100878={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100963];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100965(__fsL100878){
__fsL100878.chip=(document.getElementById("mmChip"));
if(!__fsL100878.chip){
    __fsL100878.top=(document.getElementById("top"));if(!__fsL100878.top)return {__r:1,v:undefined};
    __fsL100878.chip=document.createElement("button");
    __fsL100878.chip.id="mmChip";__fsL100878.chip.className="btn";__fsL100878.chip.type="button";
    __fsL100878.chip.style.cssText="font-weight:800;white-space:nowrap";
    __fsL100878.chip.onclick=function(){try{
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
    __fsL100878.login=(document.getElementById("loginChip"));
    if(__fsL100878.login&&__fsL100878.login.parentNode)__fsL100878.login.parentNode.insertBefore(__fsL100878.chip,__fsL100878.login);
    else __fsL100878.top.appendChild(__fsL100878.chip);
  }
}
function __fsc100966(__fsL100878){
if(!__fsL100878.__up.MM.cfg)return {__r:1,v:undefined};
__fsL100878.dot=(function(st){return '<span aria-hidden="true" style="display:inline-block;'
    +'width:10px;height:10px;border-radius:50%;margin-right:7px;vertical-align:1px;'
    +'box-sizing:border-box;background:'
    +(st==="on"?"#22c55e":st==="red"?"#e53935":"#9aa0a6")+";border:"
    +(st==="red"?"1px solid #fff":"1px solid rgba(0,0,0,.18)")+";box-shadow:"
    +(st==="on"?"0 0 8px 2px rgba(34,197,94,.65)"
      :st==="red"?"0 0 8px 2px rgba(229,57,53,.8)"
      :"inset 0 0 2px rgba(0,0,0,.35)")
    +'"></span>'});
if(__fsL100878.__up.MM.cfg.role==="client"){
    __fsL100878.chip.innerHTML=__fsL100878.dot(__fsL100878.__up.MM.connected?"on":"red")
      +(__fsL100878.__up.MM.connected?"副机 · 已连主机":"副机 · 与主机断开");
    __fsL100878.chip.style.background=__fsL100878.__up.MM.connected?"":"#c93b32";
    __fsL100878.chip.style.color=__fsL100878.__up.MM.connected?"":"#fff";
  }else{
    __fsL100878.n=((__fsL100878.__up.MM.hostDevices||[]).filter(function(d){
      return Date.now()-(d.lastSeen||0)<120000}).length);
    __fsL100878.chip.innerHTML=__fsL100878.dot(__fsL100878.n>0?"on":"off")+"主机"+(__fsL100878.n?" · 副机"+__fsL100878.n+"台":"");
    __fsL100878.chip.style.background="";__fsL100878.chip.style.color="";
  }
}
function __fsd100964(Lup,__this,__args){var __fsL100878={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100965,__fsc100966];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100968(__fsL100878){
window.dscjMm.config().then(function(r){
      if(!r||!r.ok)return;
      __fsL100878.__up.MM.pairCode=r.pairCode||"";
      __fsL100878.__up.MM.pairingEnabled=!!r.pairingEnabled;
      __fsL100878.__up.MM.hostDevices=r.devices||[];
      __fsL100878.__up.MM.localIps=r.localIps||[];
      var pc=document.getElementById("mm-pair-code");
      if(pc)pc.textContent=__fsL100878.__up.MM.pairCode||"未开启配对";
      var pt=document.getElementById("mm-pair-toggle");
      if(pt)pt.textContent=__fsL100878.__up.MM.pairingEnabled?"关闭配对":"开启配对";
      var ips=document.getElementById("mm-local-ips");
      if(ips)ips.textContent=(__fsL100878.__up.MM.localIps.join(" / ")||"—");
      var dv=document.getElementById("mm-devices");
      if(dv)dv.innerHTML=__fsL100878.__up.mmDevicesHtml();
      __fsL100878.__up.mmChip();
    }).catch(function(){});
}
function __fsc100970(__fsL100878){
if(window.dscjMm&&window.dscjMm.config){var __fso100969=__fsc100968(__fsL100878);if(__fso100969&&(__fso100969.__r||__fso100969.__b||__fso100969.__c))return __fso100969;}
__fsL100878.st=(document.getElementById("mm-conn-state"));
if(__fsL100878.st)__fsL100878.st.textContent=__fsL100878.__up.MM.connected?"已连主机":"与主机断开";
}
function __fsd100967(Lup,__this,__args){var __fsL100878={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100970];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100972(__fsL100878){
__fsL100878.__up.MM.base={};
__fsL100878.__up.MM.baseHash={};
__fsL100878.__up.mmPairIfNeeded().then(function(ok){
      if(ok){__fsL100878.__up.mmPull().then(function(){__fsL100878.__up.mmPush()});__fsL100878.__up.mmSseConnect();__fsL100878.__up.mmStartLoops()}
    });
}
function __fsc100974(__fsL100878){
if(window.dscjMm&&window.dscjMm.hashes)
      window.dscjMm.hashes(__fsL100878.__up.mmKey()).then(function(r){
        if(r&&r.ok){__fsL100878.__up.MM.baseHash=r.hashes||{};__fsL100878.__up.MM.rev=r.rev||0}}).catch(function(){});
}
function __fsc100975(__fsL100878){
if(window.dscjMmPush&&window.dscjMmPush.onChanged&&!__fsL100878.__up.MM._pushHooked){
      __fsL100878.__up.MM._pushHooked=true;
      window.dscjMmPush.onChanged(function(msg){
        if(msg&&msg.from&&msg.from!=="host")__fsL100878.__up.mmPull(msg.fields||null)});
    }
__fsL100878.__up.mmStartLoops();
}
function __fsc100977(__fsL100878){
__fsL100878.__up.MM.mode=__fsL100878.__up.MM.cfg.hostAddr?"http":"local";
__fsL100878.__up.MM.base={};
__fsL100878.__up.MM.baseHash={};
__fsL100878.__up.mmFields().forEach(function(f){__fsL100878.__up.MM.base[f]=__fsL100878.__up.mmJson(f)});
if(__fsL100878.__up.MM.mode==="http"){var __fso100973=__fsc100972(__fsL100878);if(__fso100973&&(__fso100973.__r||__fso100973.__b||__fso100973.__c))return __fso100973;}else{var __fso100976=__fsc100974(__fsL100878);if(!__fso100976)__fso100976=__fsc100975(__fsL100878);if(__fso100976&&(__fso100976.__r||__fso100976.__b||__fso100976.__c))return __fso100976;}
__fsL100878.__up.mmCardFill();
__fsL100878.__up.mmChip();
}
function __fsd100971(Lup,__this,__args){var __fsL100878={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100977];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100979(__fsL100878){
window.dscjMm.config().then(function(r){
      if(r&&r.ok){
        __fsL100878.__up.MM.cfg.role=r.role||__fsL100878.__up.MM.cfg.role;
        __fsL100878.__up.MM.cfg.hostAddr=r.hostAddr||__fsL100878.__up.MM.cfg.hostAddr;
        __fsL100878.__up.MM.cfg.token=r.token||__fsL100878.__up.MM.cfg.token;
        __fsL100878.__up.MM.cfg.deviceId=r.deviceId||__fsL100878.__up.MM.cfg.deviceId;
        __fsL100878.__up.MM.cfg.deviceName=r.deviceName||__fsL100878.__up.MM.cfg.deviceName;
        __fsL100878.__up.MM.cfg.startView=r.startView||__fsL100878.__up.MM.cfg.startView;
        __fsL100878.__up.MM.pairCode=r.pairCode||"";__fsL100878.__up.MM.hostDevices=r.devices||[];
        __fsL100878.__up.MM.localIps=r.localIps||[];
      }
      __fsL100878.boot();
    }).catch(__fsL100878.boot);
}
function __fsc100981(__fsL100878){
__fsL100878.boot();
}
function __fsc100983(__fsL100878){
if(__fsL100878.__up.MM.started)return {__r:1,v:undefined};
__fsL100878.__up.MM.started=true;
__fsL100878.__up.MM.cfg=Object.assign({role:"host",hostAddr:"",token:"",deviceName:"",
    startView:""},__fsL100878.__up.mmCfgLocal());
if(!__fsL100878.__up.MM.cfg.deviceId)__fsL100878.__up.MM.cfg.deviceId="mm-"+Date.now().toString(36)
    +Math.random().toString(36).slice(2,8);
__fsL100878.__up.mmSeedFromUrl();
try{__fsL100878.__up.MM.snapAt=+localStorage.getItem("dscj_mm_snap_at")||0}catch(e){}
}
function __fsc100984(__fsL100878){
__fsL100878.boot=(function(){
    __fsL100878.__up.mmHookSave();__fsL100878.__up.mmHookPrint();__fsL100878.__up.mmChip();
    if(__fsL100878.__up.MM.cfg.role==="client"&&(__fsL100878.__up.MM.cfg.hostAddr||__fsL100878.__up.MM.cfg.token)){
      __fsL100878.__up.mmConnectClient();
    }else if(__fsL100878.__up.MM.cfg.role==="client"){
      __fsL100878.__up.MM.mode="http";__fsL100878.__up.mmSetConnected(false);__fsL100878.__up.mmStartLoops();
    }else __fsL100878.__up.mmInitHost();
    /* 开机直达 */
    if(__fsL100878.__up.MM.cfg.startView){
      var tries=0;
      var iv=setInterval(function(){
        tries++;
        try{if(typeof merchantLoggedStore==="function"&&merchantLoggedStore()){
          clearInterval(iv);
          if(window.view==="home"||!window.view){
            window.view=__fsL100878.__up.MM.cfg.startView;render()}}
        }catch(e){}
        if(tries>40)clearInterval(iv);
      },500);
    }
    window.__mmReady=true;
  });
}
function __fsc100985(__fsL100878){
if(window.dscjMm&&window.dscjMm.config&&!new URLSearchParams(location.search).get("mm_role")){var __fso100980=__fsc100979(__fsL100878);if(__fso100980&&(__fso100980.__r||__fso100980.__b||__fso100980.__c))return __fso100980;}else{var __fso100982=__fsc100981(__fsL100878);if(__fso100982&&(__fso100982.__r||__fso100982.__b||__fso100982.__c))return __fso100982;}
}
function __fsd100978(Lup,__this,__args){var __fsL100878={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc100983,__fsc100984,__fsc100985];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsc100986(__fsL100878){
__fsL100878.mmEsc=function mmEsc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
__fsL100878.mmToast=function mmToast(t){try{if(typeof toast==="function")toast(t)}catch(e){}};
__fsL100878.mmFields=function mmFields(){return Object.keys(window.S||{}).filter(function(f){return !__fsL100878.MM_EXCLUDE[f]})};
__fsL100878.mmJson=function mmJson(f){try{return JSON.stringify(window.S[f])}catch(e){return undefined}};
__fsL100878.mmEq=function mmEq(a,b){return JSON.stringify(a)===JSON.stringify(b)};
__fsL100878.mmClone=function mmClone(v){return v===undefined?undefined:JSON.parse(JSON.stringify(v))};
__fsL100878.mmEntId=function mmEntId(o){if(!o||typeof o!=="object")return null;
  var v=o.id!=null?o.id:(o.key!=null?o.key:null);
  return v==null||v===""?null:String(v)};
__fsL100878.mmMerge3=function mmMerge3(base,server,local,path,conf){return __fsd100879(__fsL100878,this,arguments,base,server,local,path,conf)};
__fsL100878.mmDedupeBills=function mmDedupeBills(bills,conf){return __fsd100893(__fsL100878,this,arguments,bills,conf)};
__fsL100878.mmCfgLocal=function mmCfgLocal(){
  try{return JSON.parse(localStorage.getItem("dscj_mm_cfg")||"{}")}catch(e){return{}}};
}
function __fsc100987(__fsL100878){
__fsL100878.mmCfgSaveLocal=function mmCfgSaveLocal(){
  try{localStorage.setItem("dscj_mm_cfg",JSON.stringify(__fsL100878.MM.cfg))}catch(e){}
  if(window.dscjMm&&window.dscjMm.setConfig){
    window.dscjMm.setConfig({role:__fsL100878.MM.cfg.role,hostAddr:__fsL100878.MM.cfg.hostAddr||"",
      token:__fsL100878.MM.cfg.token||"",deviceName:__fsL100878.MM.cfg.deviceName||"",
      startView:__fsL100878.MM.cfg.startView||""}).catch(function(){})}
};
__fsL100878.mmMaybeRotateToken=function mmMaybeRotateToken(force){return __fsd100899(__fsL100878,this,arguments,force)};
}
function __fsc100988(__fsL100878){
__fsL100878.mmSeedFromUrl=function mmSeedFromUrl(){
  try{var q=new URLSearchParams(location.search);
    if(q.get("mm_role"))__fsL100878.MM.cfg.role=q.get("mm_role");
    if(q.get("mm_host"))__fsL100878.MM.cfg.hostAddr=q.get("mm_host");
    if(q.get("mm_code"))__fsL100878.MM.cfg._code=q.get("mm_code");
    if(q.get("mm_name"))__fsL100878.MM.cfg.deviceName=q.get("mm_name");
    if(q.get("mm_start"))__fsL100878.MM.cfg.startView=q.get("mm_start");
  }catch(e){}
};
__fsL100878.mmHostBase=function mmHostBase(){
  var a=String(__fsL100878.MM.cfg.hostAddr||"").trim().replace(/\/+$/,"");
  if(!a)return "";
  if(!/^https?:\/\//i.test(a))a="http://"+a;
  try{var u=new URL(a);if(!u.port)u.port="17888";return u.origin}catch(e){return a}
};
}
function __fsc100989(__fsL100878){
__fsL100878.mmApi=function mmApi(path,body){
  return fetch(__fsL100878.mmHostBase()+path,{method:"POST",
    headers:{"Content-Type":"application/json",
      "Authorization":"Bearer "+(__fsL100878.MM.cfg.token||""),
      "X-Device-Id":__fsL100878.MM.cfg.deviceId||""}, /* T650 token绑设备 */
    body:JSON.stringify(body||{})}).then(function(r){
      return r.json().then(function(j){j._status=r.status;return j})});
};
__fsL100878.mmKey=function mmKey(){return window.testMode?"pcpos_test_v1":"pcpos_v1"};
}
function __fsc100990(__fsL100878){
__fsL100878.mmPersistBaseSoon=function mmPersistBaseSoon(){
  if(__fsL100878.MM.cfg&&__fsL100878.MM.cfg.role!=="client")return;
  clearTimeout(__fsL100878._mmBasePersistT);
  __fsL100878._mmBasePersistT=setTimeout(function(){
    try{
      var payload=JSON.stringify({base:__fsL100878.MM.base,baseHash:__fsL100878.MM.baseHash,at:Date.now()});
      try{localStorage.setItem("dscj_mm_base",payload);return}catch(e){}
      if(window.dscjDb&&window.dscjDb.save){
        try{window.dscjDb.save("pcpos_mm_base",payload,0,"mm-base",true);return}catch(e){}}
      if(window.dscjIdb&&window.dscjIdb.put)
        window.dscjIdb.put("pcpos_mm_base",{rev:__fsL100878.MM.rev,writer:"mm-base",
          updatedAt:Date.now(),payload:payload}).catch(function(){});
    }catch(e){}
  },1200);
};
__fsL100878.mmLoadPersistedBase=function mmLoadPersistedBase(){return __fsd100902(__fsL100878,this,arguments)};
__fsL100878.mmClearPersistedBase=function mmClearPersistedBase(){
  try{localStorage.removeItem("dscj_mm_base")}catch(e){}
};
}
function __fsc100991(__fsL100878){
__fsL100878.mmRebind=function mmRebind(){
  try{if(window.curTable&&window.S&&Array.isArray(S.tables)){
    var id=window.curTable.id;
    var t=S.tables.find(function(x){return x.id===id});
    if(t)window.curTable=t}}catch(e){}
};
__fsL100878.mmLedgerAppliedDelta=function mmLedgerAppliedDelta(fields){return __fsd100905(__fsL100878,this,arguments,fields)};
__fsL100878.mmKeepLocalSecrets=function mmKeepLocalSecrets(oldV,newV,depth){return __fsd100908(__fsL100878,this,arguments,oldV,newV,depth)};
__fsL100878.mmHandleConflicts=function mmHandleConflicts(conf){return __fsd100912(__fsL100878,this,arguments,conf)};
__fsL100878.mmApplyRemote=function mmApplyRemote(fields,hashes,force){return __fsd100919(__fsL100878,this,arguments,fields,hashes,force)};
__fsL100878.mmDirtyFields=function mmDirtyFields(){
  var dirty={};
  __fsL100878.mmFields().forEach(function(f){
    if(__fsL100878.MM_HOST_ONLY[f])return;
    var j=__fsL100878.mmJson(f);
    if(j!==__fsL100878.MM.base[f])dirty[f]={baseHash:(f in __fsL100878.MM.baseHash?__fsL100878.MM.baseHash[f]:null),
      value:window.S[f],_json:j}});
  return dirty;
};
__fsL100878.mmEnqueue=function mmEnqueue(fn){
  var run=function(){return fn()};
  __fsL100878.mmSyncChain=__fsL100878.mmSyncChain.then(run,run);
  return __fsL100878.mmSyncChain;
};
__fsL100878.mmPush=function mmPush(){return __fsL100878.mmEnqueue(function(){return __fsL100878.mmPushInner(0)})};
__fsL100878.mmUnackedLoad=function mmUnackedLoad(){
  try{var u=JSON.parse(localStorage.getItem("dscj_mm_unacked")||"null");
    return u&&u.batchId&&u.jsons?u:null}catch(e){return null}};
}
function __fsc100992(__fsL100878){
__fsL100878.mmUnackedSave=function mmUnackedSave(u){
  try{if(u)localStorage.setItem("dscj_mm_unacked",JSON.stringify(u));
    else localStorage.removeItem("dscj_mm_unacked")}catch(e){}};
__fsL100878.mmPushInner=function mmPushInner(round){return __fsd100927(__fsL100878,this,arguments,round)};
}
function __fsc100993(__fsL100878){
__fsL100878.mmPushAfter=function mmPushAfter(r,dirty,round){
    if(r.rejectedBills&&r.rejectedBills.length)
     __fsL100878.mmToast("未来日期账单已拒绝不入账："+r.rejectedBills.join("、"));
    (r.applied||[]).forEach(function(f){
      if(!dirty[f])return;
      __fsL100878.MM.base[f]=dirty[f]._json;
      if(r.hashes&&f in r.hashes)__fsL100878.MM.baseHash[f]=r.hashes[f]});
    var confFields=r.conflicts||{};
    if(Object.keys(confFields).length){
      var fields={},hashes={};
      Object.keys(confFields).forEach(function(f){
        fields[f]=confFields[f].value;hashes[f]=confFields[f].hash});
      __fsL100878.mmApplyRemote(fields,hashes,true);
      if(round<12)return new Promise(function(res){setTimeout(function(){res(__fsL100878.mmPushInner(round+1))},30+Math.random()*80)});
    }
    __fsL100878.mmChip();
    if(round<12&&Object.keys(__fsL100878.mmDirtyFields()).length)
      return new Promise(function(res){setTimeout(function(){res(__fsL100878.mmPushInner(round+1))},30+Math.random()*80)});
    if(__fsL100878.MM.pullAgain){__fsL100878.MM.pullAgain=false;
      setTimeout(function(){__fsL100878.mmPull()},60)}
    __fsL100878.mmPersistBaseSoon();
    return true;
};
__fsL100878.mmPull=function mmPull(onlyFields){
  return __fsL100878.mmEnqueue(function(){return __fsL100878.mmPullInner(onlyFields)})};
__fsL100878.mmPullInner=function mmPullInner(onlyFields){return __fsd100935(__fsL100878,this,arguments,onlyFields)};
}
function __fsc100994(__fsL100878){
__fsL100878.mmSetConnected=function mmSetConnected(on){
  if(__fsL100878.MM.connected===on){__fsL100878.mmChip();return}
  __fsL100878.MM.connected=on;__fsL100878.mmChip();
  if(__fsL100878.MM.cfg&&__fsL100878.MM.cfg.role==="client")
    __fsL100878.mmToast(on?"已连上主机":"与主机断开，数据先存本机，连上自动补同步");
};
__fsL100878.mmSseConnect=function mmSseConnect(){return __fsd100945(__fsL100878,this,arguments)};
__fsL100878.mmSnapshotSave=function mmSnapshotSave(payload,at){
  __fsL100878.MM.snapAt=at||Date.now();
  try{localStorage.setItem("dscj_mm_snap_at",String(__fsL100878.MM.snapAt))}catch(e){}
  if(window.dscjDb&&window.dscjDb.save){
    try{window.dscjDb.save("pcpos_mm_snapshot",payload,0,"mm-snapshot",true)}catch(e){}
    return Promise.resolve(true)}
  if(window.dscjIdb&&window.dscjIdb.put){
    return window.dscjIdb.put("pcpos_mm_snapshot",
      {rev:__fsL100878.MM.rev,writer:"mm-snapshot",updatedAt:__fsL100878.MM.snapAt,payload:payload})
      .then(function(){return true}).catch(function(){return false})}
  try{localStorage.setItem("pcpos_mm_snapshot",payload);return Promise.resolve(true)}
  catch(e){return Promise.resolve(false)}
};
}
