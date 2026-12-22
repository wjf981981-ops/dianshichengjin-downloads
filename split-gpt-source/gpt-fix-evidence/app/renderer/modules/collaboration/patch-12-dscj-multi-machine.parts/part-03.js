function __fsc100995(__fsL100878){
__fsL100878.mmSnapshotPull=function mmSnapshotPull(){
  if(__fsL100878.MM.mode!=="http")return Promise.resolve(false);
  return __fsL100878.mmApi("/mm/snapshot",{key:__fsL100878.mmKey()}).then(function(r){
    if(!r||!r.ok||!r.payload)throw new Error("snapshot_failed");
    return __fsL100878.mmSnapshotSave(r.payload,r.at||Date.now()).then(function(){__fsL100878.mmChip();return true});
  }).catch(function(){return false});
};
}
function __fsc100996(__fsL100878){
__fsL100878.mmSnapshotLoad=function mmSnapshotLoad(){
  if(window.dscjDb&&window.dscjDb.load){
    try{var r=window.dscjDb.load("pcpos_mm_snapshot");
      if(r&&r.ok&&r.payload)return Promise.resolve(r.payload)}catch(e){}}
  if(window.dscjIdb&&window.dscjIdb.get){
    return window.dscjIdb.get("pcpos_mm_snapshot").then(function(rec){
      return rec?(rec.payload||(rec.state?JSON.stringify(rec.state):null)):null})
      .catch(function(){return null})}
  try{return Promise.resolve(localStorage.getItem("pcpos_mm_snapshot"))}
  catch(e){return Promise.resolve(null)}
};
__fsL100878.mmTakeover=function mmTakeover(){return __fsd100948(__fsL100878,this,arguments)};
}
function __fsc100997(__fsL100878){
__fsL100878.mmPairIfNeeded=function mmPairIfNeeded(){
  if(__fsL100878.MM.cfg.token)return Promise.resolve(true);
  var code=__fsL100878.MM.cfg._code||"";
  if(!code)return Promise.resolve(false);
  return fetch(__fsL100878.mmHostBase()+"/mm/pair",{method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({code:code,deviceId:__fsL100878.MM.cfg.deviceId,
      name:__fsL100878.MM.cfg.deviceName||"副机",storeKey:__fsL100878.mmKey(),
      role:(typeof isBossRole==="function"&&isBossRole())?"boss":"staff"})})
    .then(function(r){return r.json()})
    .then(function(j){
      if(j&&j.ok){__fsL100878.MM.cfg.token=j.token;__fsL100878.MM.cfg.deviceId=j.deviceId;
        __fsL100878.MM.cfg.tokenExpiresAt=j.tokenExpiresAt||0;
        __fsL100878.MM.cfg.storeName=j.store_name||"";__fsL100878.mmCfgSaveLocal();return true}
      __fsL100878.mmToast("连接码不对，连不上主机");return false})
    .catch(function(){return false});
};
__fsL100878.mmConnectClient=function mmConnectClient(){return __fsd100954(__fsL100878,this,arguments)};
}
function __fsc100998(__fsL100878){
__fsL100878.mmStartLoops=function mmStartLoops(){
  if(__fsL100878.MM.pullTimer)clearInterval(__fsL100878.MM.pullTimer);
  __fsL100878.MM.pullTimer=setInterval(function(){__fsL100878.mmPull();__fsL100878.mmMaybeRotateToken()},5000); /* 兜底轮询+token临期轮换(内部限频) */
  if(__fsL100878.MM.snapTimer)clearInterval(__fsL100878.MM.snapTimer);
  if(__fsL100878.MM.cfg&&__fsL100878.MM.cfg.role==="client")
    __fsL100878.MM.snapTimer=setInterval(function(){__fsL100878.mmSnapshotPull()},600000);
};
__fsL100878.mmChip=function mmChip(){return __fsd100964(__fsL100878,this,arguments)};
__fsL100878.mmPrinters=function mmPrinters(){if(!Array.isArray(window.S.mmPrinters))window.S.mmPrinters=[];
  return window.S.mmPrinters};
__fsL100878.mmPrintJobs=function mmPrintJobs(){if(!Array.isArray(window.S.mmPrintJobs))window.S.mmPrintJobs=[];
  return window.S.mmPrintJobs};
}
function __fsc100999(__fsL100878){
__fsL100878.mmPrint=function mmPrint(title,content,printerId,kind){
  var pr=__fsL100878.mmPrinters().find(function(x){return x.id===printerId});
  if(!pr||pr.ip||!pr.deviceId||pr.deviceId===__fsL100878.MM.cfg.deviceId){
    if(typeof enqueuePrint==="function")
      return enqueuePrint(title,content,kind||"前台");
    return null}
  var job={id:"mpj"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),
    title:title,content:content,kind:kind||"前台",printerId:pr.id,
    printerName:pr.name,targetDeviceId:pr.deviceId,
    targetDeviceName:pr.deviceName||"",status:"pending",
    from:__fsL100878.MM.cfg.deviceName||(__fsL100878.MM.cfg.role==="host"?"主机":"副机"),
    createdAt:Date.now()};
  __fsL100878.mmPrintJobs().unshift(job);
  if(typeof save==="function")save();
  __fsL100878.mmToast("打印任务已发给"+(pr.deviceName||"对方机器")+"的"+pr.name);
  return job;
};
}
function __fsc101000(__fsL100878){
__fsL100878.mmExecPrintJobs=function mmExecPrintJobs(){
  var jobs=__fsL100878.mmPrintJobs(),did=false;
  jobs.forEach(function(j){
    if(j.status!=="pending"||j.targetDeviceId!==__fsL100878.MM.cfg.deviceId)return;
    j.status="done";j.doneAt=Date.now();did=true;
    try{if(typeof enqueuePrint==="function")
      enqueuePrint(j.title,j.content,j.kind||"前台")}catch(e){}
  });
  if(did&&typeof save==="function")save();
  return did;
};
}
function __fsc101001(__fsL100878){
__fsL100878.mmPrinterHtml=function mmPrinterHtml(){
  var list=__fsL100878.mmPrinters(),jobs=__fsL100878.mmPrintJobs();
  var pending=jobs.filter(function(j){return j.status==="pending"});
  var h='<h3 style="margin-top:16px">全店打印机</h3>';
  if(!list.length)h+='<p class="muted">还没有登记打印机</p>';
  h+=list.map(function(p){
    var where=p.ip?("网口 "+p.ip+":"+(p.port||9100))
      :(p.deviceName||p.deviceId||"本机");
    var isDef=__fsL100878.MM.cfg.defaultPrinterId===p.id;
    return '<div class="row" style="align-items:center;gap:12px;padding:6px 0;flex-wrap:wrap">'
      +'<b>'+__fsL100878.mmEsc(p.name)+'</b><span class="muted">'+__fsL100878.mmEsc(p.loc||"")+" · "
      +__fsL100878.mmEsc(p.kind||"")+" · 挂在 "+__fsL100878.mmEsc(where)+'</span>'
      +(isDef?'<span style="font-weight:800;color:#16a34a">本机结账默认</span>'
        :'<button class="btn" data-mm-act="printer-default" data-v="'+__fsL100878.mmEsc(p.id)+'">设为本机结账默认</button>')
      +'<button class="btn" data-mm-act="printer-test" data-v="'+__fsL100878.mmEsc(p.id)+'">打测试单</button>'
      +'<button class="btn danger" data-mm-act="printer-del" data-v="'+__fsL100878.mmEsc(p.id)+'">删除</button></div>';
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
};
__fsL100878.mmDevicesHtml=function mmDevicesHtml(){
  var list=__fsL100878.MM.hostDevices||[];
  if(!list.length)return '<p class="muted">还没有副机连上</p>';
  return list.map(function(d){
    var on=Date.now()-(d.lastSeen||0)<120000;
    return '<div class="row" style="align-items:center;gap:12px;padding:6px 0">'
      +'<b>'+__fsL100878.mmEsc(d.name||d.id)+'</b><span class="muted">'+__fsL100878.mmEsc(d.ip||"")+'</span>'
      +'<span style="font-weight:800;color:'+(on?"#16a34a":"#c93b32")+'">'
      +(on?"已连机":"已断开")+'</span>'
      +'<button class="btn danger" data-mm-act="revoke" data-v="'+__fsL100878.mmEsc(d.id)+'">断开</button></div>';
  }).join("");
};
__fsL100878.mmCardFill=function mmCardFill(){return __fsd100967(__fsL100878,this,arguments)};
}
function __fsc101002(__fsL100878){
__fsL100878.mmHookPrint=function mmHookPrint(){
  if(typeof enqueuePrint!=="function"||enqueuePrint._mmHooked)return;
  var orig=enqueuePrint;
  enqueuePrint=function(title,content,kind,area,opts){
    try{
      var pid=__fsL100878.MM.cfg&&__fsL100878.MM.cfg.defaultPrinterId;
      if(pid&&!/后厨|凉菜|标签/.test(String(kind||""))){
        var pr=__fsL100878.mmPrinters().find(function(x){return x.id===pid});
        if(pr&&pr.deviceId&&pr.deviceId!==__fsL100878.MM.cfg.deviceId&&!pr.ip)
          return __fsL100878.mmPrint(title,content,pid,kind);
      }
    }catch(e){}
    return orig.apply(this,arguments)};
  enqueuePrint._mmHooked=true;
};
}
function __fsc101003(__fsL100878){
__fsL100878.mmHookSave=function mmHookSave(){
  if(typeof flushSave!=="function"||flushSave._mmHooked)return;
  var orig=flushSave;
  flushSave=function(){
    var r=orig.apply(this,arguments);
    try{
      if(__fsL100878.MM.mode==="http"){
        clearTimeout(__fsL100878.mmPushT);__fsL100878.mmPushT=setTimeout(function(){__fsL100878.mmPush()},50);
      }else{
        var changed=Object.keys(__fsL100878.mmDirtyFields());
        changed.forEach(function(f){__fsL100878.MM.base[f]=__fsL100878.mmJson(f)});
        if(changed.length&&window.dscjMmPush&&window.dscjMmPush.notify)
          window.dscjMmPush.notify(changed).catch(function(){});
      }
    }catch(e){}
    return r};
  flushSave._mmHooked=true;
};
__fsL100878.mmInitHost=function mmInitHost(){return __fsd100971(__fsL100878,this,arguments)};
__fsL100878.mmInit=function mmInit(){return __fsd100978(__fsL100878,this,arguments)};
}
function __fsc101006(__fsL100878){
__fsL100878.__up.MM.cfg.role=__fsL100878.act==="role-host"?"host":"client";
if(__fsL100878.act==="role-host")__fsL100878.__up.MM.cfg.token="";
__fsL100878.__up.mmCfgSaveLocal();
__fsL100878.__up.mmToast(__fsL100878.act==="role-host"?"本机已设为主机":"本机已设为副机，填主机地址和连接码连接");
try{render()}catch(err){}
if(__fsL100878.act==="role-host")__fsL100878.__up.mmInitHost();
}
function __fsc101008(__fsL100878){
__fsL100878.__up.MM.cfg.hostAddr=(document.getElementById("mm-host-addr")||{}).value||"";
__fsL100878.__up.MM.cfg._code=(document.getElementById("mm-code")||{}).value||"";
__fsL100878.__up.MM.cfg.deviceName=(document.getElementById("mm-name")||{}).value||"副机";
__fsL100878.__up.MM.cfg.token="";
__fsL100878.__up.mmCfgSaveLocal();
__fsL100878.__up.mmConnectClient().then(function(ok){
      __fsL100878.__up.mmToast(ok?"已连上主机":"没连上，检查主机地址和连接码");
      try{render()}catch(err){}});
}
function __fsc101010(__fsL100878){
__fsL100878.box=(document.getElementById("mm-discovered"));
if(window.dscjMm&&window.dscjMm.discover){
      window.dscjMm.discover().then(function(r){
        var hosts=(r&&r.hosts)||[];
        if(__fsL100878.box)__fsL100878.box.innerHTML=hosts.length?hosts.map(function(x){
          return '<div class="row" style="gap:10px;align-items:center;padding:6px 0">'
            +'<b>'+__fsL100878.__up.mmEsc(x.store_name||"主机")+'</b><span>'+__fsL100878.__up.mmEsc(x.ip)+'</span>'
            +'<button class="btn pri" data-mm-act="pick-host" data-v="'+__fsL100878.__up.mmEsc(x.ip)+'">选这台</button></div>';
        }).join(""):'<p class="muted">没找到主机，确认主机已开机且同一网络，或手填地址</p>';
      }).catch(function(){});
    }else if(__fsL100878.box)__fsL100878.box.innerHTML='<p class="muted">当前版本不能自动找，请手填主机地址</p>';
}
function __fsc101012(__fsL100878){
__fsL100878.inp=(document.getElementById("mm-host-addr"));
if(__fsL100878.inp)__fsL100878.inp.value=__fsL100878.el.getAttribute("data-v")||"";
}
function __fsc101014(__fsL100878){
if(window.dscjMm&&window.dscjMm.setConfig)
      window.dscjMm.setConfig({pairingEnabled:!__fsL100878.__up.MM.pairingEnabled}).then(function(r){
        if(r&&r.ok){__fsL100878.__up.MM.pairingEnabled=!!r.pairingEnabled;
         __fsL100878.__up.mmToast(__fsL100878.__up.MM.pairingEnabled?"配对已开启，把连接码填到副机":"配对已关闭，新副机连不进来");
         __fsL100878.__up.mmCardFill()}
        else __fsL100878.__up.mmToast("配对开关失败，先用老板账号登录")}).catch(function(){
        __fsL100878.__up.mmToast("配对开关失败，先用老板账号登录")});
}
function __fsc101016(__fsL100878){
if(window.dscjMm&&window.dscjMm.revoke)
      window.dscjMm.revoke(__fsL100878.el.getAttribute("data-v")).then(function(){
        __fsL100878.__up.mmToast("已断开这台副机");__fsL100878.__up.mmCardFill()});
}
function __fsc101018(__fsL100878){
__fsL100878.__up.mmSnapshotPull().then(function(ok){
      __fsL100878.__up.mmToast(ok?"快照已备份到本机":"快照备份失败，先确认已连主机");
      try{render()}catch(err){}});
}
function __fsc101020(__fsL100878){
__fsL100878.c=(__fsL100878.__up.MM.cfg||{});
__fsL100878.html=('<h3>副机连接</h3>'
      +'<div class="cols" style="margin-top:12px">'
      +'<label class="f"><span>主机地址</span><input id="mm-host-addr" value="'
      +__fsL100878.__up.mmEsc(__fsL100878.c.hostAddr||"")+'" placeholder="如 192.168.1.10"></label>'
      +'<label class="f"><span>连接码</span><input id="mm-code" inputmode="numeric" placeholder="主机设置→多机里的6位连接码"></label>'
      +'<label class="f"><span>本机名字</span><input id="mm-name" value="'
      +__fsL100878.__up.mmEsc(__fsL100878.c.deviceName||"")+'" placeholder="如 前台迎宾"></label></div>'
      +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:14px">'
      +'<button class="btn pri big" data-mm-act="login-connect-go">连接主机</button>'
      +'<button class="btn big" data-mm-act="discover">自动找主机</button>'
      +'<span style="font-weight:800">'+(__fsL100878.__up.MM.connected?"已连主机":"")+'</span></div>'
      +'<div id="mm-discovered"></div>');
if(typeof showModal==="function")showModal(__fsL100878.html);
}
function __fsc101022(__fsL100878){
__fsL100878.__up.MM.cfg.role="client";
__fsL100878.__up.MM.cfg.hostAddr=(document.getElementById("mm-host-addr")||{}).value||"";
__fsL100878.__up.MM.cfg._code=(document.getElementById("mm-code")||{}).value||"";
__fsL100878.__up.MM.cfg.deviceName=(document.getElementById("mm-name")||{}).value||"副机";
__fsL100878.__up.MM.cfg.token="";
__fsL100878.__up.mmCfgSaveLocal();
__fsL100878.__up.mmConnectClient().then(function(ok){
      __fsL100878.__up.mmToast(ok?"已连上主机，用账号登录即可":"没连上，检查主机地址和连接码");
      if(ok&&typeof closeModal==="function")closeModal();
      try{render()}catch(err){}});
}
function __fsc101024(__fsL100878){
__fsL100878.name=((document.getElementById("mm-pr-name")||{}).value||"");
if(!__fsL100878.name){__fsL100878.__up.mmToast("先填打印机名称");return {__r:1,v:undefined};}
__fsL100878.where=((document.getElementById("mm-pr-where")||{}).value||"self");
__fsL100878.ip=((document.getElementById("mm-pr-ip")||{}).value||"");
__fsL100878.__up.mmPrinters().push({id:"mpr"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
      name:__fsL100878.name,loc:(document.getElementById("mm-pr-loc")||{}).value||"",
      kind:(document.getElementById("mm-pr-kind")||{}).value||"收银",
      deviceId:__fsL100878.where==="ip"?"":__fsL100878.__up.MM.cfg.deviceId,
      deviceName:__fsL100878.where==="ip"?"":(__fsL100878.__up.MM.cfg.deviceName||(__fsL100878.__up.MM.cfg.role==="host"?"主机":"副机")),
      ip:__fsL100878.where==="ip"?__fsL100878.ip:"",port:9100});
}
function __fsc101025(__fsL100878){
if(typeof save==="function")save();
__fsL100878.__up.mmToast("打印机已登记，全店都能看到");
try{render()}catch(err){}
}
function __fsc101027(__fsL100878){
if(__fsL100878.act==="printer-del"){
    window.S.mmPrinters=__fsL100878.__up.mmPrinters().filter(function(x){
      return x.id!==__fsL100878.el.getAttribute("data-v")});
    if(typeof save==="function")save();
    try{render()}catch(err){}
  }
  else if(__fsL100878.act==="printer-default"){
    __fsL100878.__up.MM.cfg.defaultPrinterId=__fsL100878.el.getAttribute("data-v")||"";
    __fsL100878.__up.mmCfgSaveLocal();__fsL100878.__up.mmToast("本机结账默认打印机已保存");
    try{render()}catch(err){}
  }
  else if(__fsL100878.act==="printer-test"){
    __fsL100878.__up.mmPrint("打印机测试单","多机打印测试\n机器："
      +(__fsL100878.__up.MM.cfg.deviceName||__fsL100878.__up.MM.cfg.role)+"\n时间："+new Date().toLocaleString("zh-CN",{hour12:false}),
      __fsL100878.el.getAttribute("data-v"),"前台");
  }
  else if(__fsL100878.act==="takeover"){
    if(confirm("确认顶替为主机？之后数据以本机为准，其他副机改连本机。"))
      __fsL100878.__up.mmTakeover();
  }
}
function __fsc101029(__fsL100878){
if(__fsL100878.act==="printer-add"){var __fso101026=__fsc101024(__fsL100878);if(!__fso101026)__fso101026=__fsc101025(__fsL100878);if(__fso101026&&(__fso101026.__r||__fso101026.__b||__fso101026.__c))return __fso101026;}else{var __fso101028=__fsc101027(__fsL100878);if(__fso101028&&(__fso101028.__r||__fso101028.__b||__fso101028.__c))return __fso101028;}
}
function __fsc101031(__fsL100878){
if(__fsL100878.act==="login-connect-go"){var __fso101023=__fsc101022(__fsL100878);if(__fso101023&&(__fso101023.__r||__fso101023.__b||__fso101023.__c))return __fso101023;}else{var __fso101030=__fsc101029(__fsL100878);if(__fso101030&&(__fso101030.__r||__fso101030.__b||__fso101030.__c))return __fso101030;}
}
function __fsc101033(__fsL100878){
if(__fsL100878.act==="login-connect"){var __fso101021=__fsc101020(__fsL100878);if(__fso101021&&(__fso101021.__r||__fso101021.__b||__fso101021.__c))return __fso101021;}else{var __fso101032=__fsc101031(__fsL100878);if(__fso101032&&(__fso101032.__r||__fso101032.__b||__fso101032.__c))return __fso101032;}
}
function __fsc101035(__fsL100878){
if(__fsL100878.act==="snapshot"){var __fso101019=__fsc101018(__fsL100878);if(__fso101019&&(__fso101019.__r||__fso101019.__b||__fso101019.__c))return __fso101019;}else{var __fso101034=__fsc101033(__fsL100878);if(__fso101034&&(__fso101034.__r||__fso101034.__b||__fso101034.__c))return __fso101034;}
}
function __fsc101037(__fsL100878){
if(__fsL100878.act==="revoke"){var __fso101017=__fsc101016(__fsL100878);if(__fso101017&&(__fso101017.__r||__fso101017.__b||__fso101017.__c))return __fso101017;}else{var __fso101036=__fsc101035(__fsL100878);if(__fso101036&&(__fso101036.__r||__fso101036.__b||__fso101036.__c))return __fso101036;}
}
function __fsc101039(__fsL100878){
if(__fsL100878.act==="pair-toggle"){var __fso101015=__fsc101014(__fsL100878);if(__fso101015&&(__fso101015.__r||__fso101015.__b||__fso101015.__c))return __fso101015;}else{var __fso101038=__fsc101037(__fsL100878);if(__fso101038&&(__fso101038.__r||__fso101038.__b||__fso101038.__c))return __fso101038;}
}
function __fsc101041(__fsL100878){
if(__fsL100878.act==="pick-host"){var __fso101013=__fsc101012(__fsL100878);if(__fso101013&&(__fso101013.__r||__fso101013.__b||__fso101013.__c))return __fso101013;}else{var __fso101040=__fsc101039(__fsL100878);if(__fso101040&&(__fso101040.__r||__fso101040.__b||__fso101040.__c))return __fso101040;}
}
function __fsc101043(__fsL100878){
if(__fsL100878.act==="discover"){var __fso101011=__fsc101010(__fsL100878);if(__fso101011&&(__fso101011.__r||__fso101011.__b||__fso101011.__c))return __fso101011;}else{var __fso101042=__fsc101041(__fsL100878);if(__fso101042&&(__fso101042.__r||__fso101042.__b||__fso101042.__c))return __fso101042;}
}
function __fsc101045(__fsL100878){
if(__fsL100878.act==="connect"){var __fso101009=__fsc101008(__fsL100878);if(__fso101009&&(__fso101009.__r||__fso101009.__b||__fso101009.__c))return __fso101009;}else{var __fso101044=__fsc101043(__fsL100878);if(__fso101044&&(__fso101044.__r||__fso101044.__b||__fso101044.__c))return __fso101044;}
}
function __fsc101047(__fsL100878){
__fsL100878.el=(__fsL100878.e.target.closest("[data-mm-act]"));
if(!__fsL100878.el)return {__r:1,v:undefined};
__fsL100878.act=(__fsL100878.el.getAttribute("data-mm-act"));
if(__fsL100878.act==="role-host"||__fsL100878.act==="role-client"){var __fso101007=__fsc101006(__fsL100878);if(__fso101007&&(__fso101007.__r||__fso101007.__b||__fso101007.__c))return __fso101007;}else{var __fso101046=__fsc101045(__fsL100878);if(__fso101046&&(__fso101046.__r||__fso101046.__b||__fso101046.__c))return __fso101046;}
}
function __fsd101005(Lup,__this,__args,e){var __fsL100878={__up:Lup,__this:__this,__args:__args};__fsL100878.e=e;var __hs=[__fsc101047];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}}
function __fsp101004(__fsL100878){return (function (e){return __fsd101005(__fsL100878,this,arguments,e)})}
function __fsc101048(__fsL100878){
"use strict";
__fsL100878.MM_EXCLUDE=({_rev:1,_writer:1,_updatedAt:1,_bigData:1,sec:1,printers:1,printQueue:1,printRecords:1,printFaults:1,printCfg:1,logs:1,accountOps:1,theme:1,memberLedgerArchive:1,stockLedgerArchive:1,handoversArchive:1,logsArchive:1,payRecordsArchive:1});
__fsL100878.MM_HOST_ONLY=({storeAccounts:1,account:1,groups:1,employees:1,staffRoles:1,currentStoreId:1,dangerAuth:1,dangerAudit:1});
__fsL100878.MM=({cfg:null,mode:"local",connected:false,base:{},baseHash:{},rev:0,
  pushing:false,pullTimer:null,sseAbort:null,conflicts:[],lastSyncAt:0,
  snapAt:0,started:false,hostDevices:[],pairCode:"",localIps:[],discovered:[]});
window.__mm=__fsL100878.MM;
__fsL100878.MM_DELTA=({balance:1,giftBalance:1,points:1,totalSpent:1,qty:1,stock:1});
__fsL100878.mmAppliedDelta=(null);
__fsL100878.MM.merge3=__fsL100878.mmMerge3;
__fsL100878.MM.dedupeBills=__fsL100878.mmDedupeBills;
__fsL100878._mmRotating=(false);__fsL100878._mmRotateCheckedAt=(0);
__fsL100878.MM.maybeRotateToken=__fsL100878.mmMaybeRotateToken;
__fsL100878._mmBasePersistT=(null);
__fsL100878.mmSyncChain=(Promise.resolve());
__fsL100878.MM.push=__fsL100878.mmPush;
__fsL100878.MM.pull=__fsL100878.mmPull;
__fsL100878.MM.snapshot=__fsL100878.mmSnapshotPull;
__fsL100878.MM.takeover=__fsL100878.mmTakeover;
__fsL100878.MM.connect=__fsL100878.mmConnectClient;
window.mmChipRefresh=__fsL100878.mmChip;
window.mmPrint=__fsL100878.mmPrint;
__fsL100878.MM.execPrintJobs=__fsL100878.mmExecPrintJobs;
window.mmCardHtml=function(){
  var c=__fsL100878.MM.cfg||{role:"host"};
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
      +__fsL100878.mmEsc((__fsL100878.MM.localIps||[]).join(" / ")||"读取中")+'</div></div>'
      +'<div><div class="l">连接码</div><div class="v" id="mm-pair-code" style="font-size:26px;letter-spacing:4px">'
      +__fsL100878.mmEsc(__fsL100878.MM.pairCode||"未开启配对")+'</div>'
      +'<button class="btn" data-mm-act="pair-toggle" id="mm-pair-toggle">'
      +(__fsL100878.MM.pairingEnabled?"关闭配对":"开启配对")+'</button></div></div>'
      +'<h3 style="margin-top:14px">已连副机</h3><div id="mm-devices">'
      +__fsL100878.mmDevicesHtml()+'</div>';
  }else{
    h+='<div class="cols" style="margin-top:12px">'
      +'<label class="f"><span>主机地址</span><input id="mm-host-addr" value="'
      +__fsL100878.mmEsc(c.hostAddr||"")+'" placeholder="如 192.168.1.10"></label>'
      +'<label class="f"><span>连接码</span><input id="mm-code" inputmode="numeric" placeholder="主机设置里的6位连接码"></label>'
      +'<label class="f"><span>本机名字</span><input id="mm-name" value="'
      +__fsL100878.mmEsc(c.deviceName||"")+'" placeholder="如 前台迎宾"></label></div>'
      +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:10px">'
      +'<button class="btn pri big" data-mm-act="connect">连接主机</button>'
      +'<button class="btn big" data-mm-act="discover">自动找主机</button>'
      +'<span id="mm-conn-state" style="font-weight:800">'
      +(__fsL100878.MM.connected?"已连主机":"与主机断开")+'</span></div>'
      +'<div id="mm-discovered"></div>'
      +'<div class="row" style="flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center">'
      +'<span>本机灾备快照：<b id="mm-snap-at">'
      +(__fsL100878.MM.snapAt?new Date(__fsL100878.MM.snapAt).toLocaleString("zh-CN",{hour12:false}):"还没有")+'</b></span>'
      +'<button class="btn" data-mm-act="snapshot">立即备份快照</button>'
      +'<button class="btn danger" data-mm-act="takeover">主机坏了，顶替为主机</button></div>';
  }
  try{h+=__fsL100878.mmPrinterHtml()}catch(e){}
  h+='</div>';
  setTimeout(__fsL100878.mmCardFill,60);
  return h;
};
void((document).addEventListener(("click"),__fsp101004(__fsL100878)));
document.addEventListener("change",function(e){
  if(e.target&&e.target.id==="mm-start-view"){
    __fsL100878.MM.cfg.startView=e.target.value;__fsL100878.mmCfgSaveLocal();
    __fsL100878.mmToast("开机直达已保存")}});
}
function __fsc101049(__fsL100878){
document.addEventListener("click",function(e){
  if(!__fsL100878.MM.cfg||__fsL100878.MM.cfg.role!=="client")return;
  try{if(typeof isBossRole==="function"&&isBossRole())return}catch(err){}
  var el=e.target.closest("[data-act]");if(!el)return;
  var act=el.getAttribute("data-act")||"";
  if(/(^|-)del($|-)|delete|wipe|clear-all|reset-all|pay-channel|brand-save|data-clear/.test(act)){
    e.stopPropagation();e.preventDefault();
    __fsL100878.mmToast("副机员工账号不能做这个操作，请老板账号处理")}
},true);
__fsL100878.mmPushT=(null);
__fsL100878.mmWait=(setInterval(function(){
  if(window.S&&typeof render==="function"&&typeof flushSave==="function"){
    clearInterval(__fsL100878.mmWait);__fsL100878.mmInit()}
},300));
setTimeout(function(){clearInterval(__fsL100878.mmWait)},30000);
}
(function (){var __fsL100878={__this:this,__args:arguments};var __hs=[__fsc100986,__fsc100987,__fsc100988,__fsc100989,__fsc100990,__fsc100991,__fsc100992,__fsc100993,__fsc100994,__fsc100995,__fsc100996,__fsc100997,__fsc100998,__fsc100999,__fsc101000,__fsc101001,__fsc101002,__fsc101003,__fsc101048,__fsc101049];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL100878);if(__o&&__o.__r)return __o.v}})();
