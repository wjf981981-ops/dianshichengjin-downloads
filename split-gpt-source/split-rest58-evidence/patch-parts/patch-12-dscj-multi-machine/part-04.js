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

