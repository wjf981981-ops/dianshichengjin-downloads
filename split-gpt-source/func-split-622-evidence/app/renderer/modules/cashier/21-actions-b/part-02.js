/* split-deep2: modules/cashier/21-actions-b.js 第739-1230行 (part 2/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：数据库模块动作（原 switch 内 db- 分支原样搬出） */
function __fsc1916(L){
if(!(window.dscjDb&&window.dscjDb.backupNow)){toast("当前版本没有本地数据库，电脑版程序才能立即备份");return null}
if(!flushSave()){toast("备份失败：数据未保存成功，先处理保存再备份");return null}
toast("正在备份数据库…");
}
function __fsc1917(L){
window.dscjDb.backupNow((S.settings&&S.settings.dbRetentionDays)||30).then(function(r){
    if(r&&r.ok){toast("备份完成："+(r.file||""));dbInfoFill()}
    else toast("备份失败："+((r&&r.error)||"未知原因"))})
   .catch(function(e){toast("备份失败："+String(e&&e.message||e))});
return null
}
function __fsh1915(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1916,__fsc1917];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1919(L){
if(!(window.dscjDb&&window.dscjDb.info&&window.dscjDb.restoreBackup)){
    toast("当前版本没有本地数据库恢复，电脑版程序才能从备份恢复");return null}
window.dscjDb.info().then(function(r){
    var list=(r&&r.backups)||[];
    if(!list.length){toast("备份目录里还没有备份，先点立即备份");return}
    showModal("<h2>恢复备份</h2><p>选一份备份恢复整库（含会员和图片）。恢复前当前数据会自动另存一份「恢复前」备份留后路。恢复后软件重新加载，请核对账单会员再营业。</p>"
     +list.slice().reverse().map(function(n){
       return '<div class="row" style="justify-content:space-between;padding:8px 0">'
        +"<b>"+esc(n)+"</b>"
        +'<button class="btn danger" data-act="db-restore-do" data-id="'+esc(n)+'">恢复这份</button></div>'}).join("")
     +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true)})
   .catch(function(e){toast("读取备份列表失败："+String(e&&e.message||e))});
return null
}
function __fsh1918(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1919];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1921(L){
L._bkName=(L.id||L.el.getAttribute("data-id")||"");
if(!L._bkName)return null
if(!confirm("用「"+L._bkName+"」恢复整库？当前数据会被覆盖（恢复前会自动另存一份留后路），单号不会重复发放。"))return null
if(!flushSave()){toast("恢复已取消：当前数据未保存成功，先处理保存");return null}
_seqHighWaterSave();
toast("正在恢复备份…");
}
function __fsc1922(L){
window.dscjDb.restoreBackup(L._bkName).then(function(r){
    if(r&&r.ok){
     try{var _k=testMode?"pcpos_test_v1":"pcpos_v1";
      localStorage.removeItem(_k);localStorage.removeItem(_k+"_rev");
      localStorage.removeItem("dscj_ls_fallback")}catch(e){}
     toast("备份恢复完成，正在重新加载核对数据");
     setTimeout(function(){location.reload()},600)}
    else toast("恢复失败："+((r&&r.error)||"未知原因")+"，当前数据未动")})
   .catch(function(e){toast("恢复失败："+String(e&&e.message||e))});
return null
}
function __fsh1920(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1921,__fsc1922];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1924(L){
if(window.dscjDb&&window.dscjDb.openFolder){
    window.dscjDb.openFolder().then(function(r){
     if(!(r&&r.ok))toast("打开文件夹失败："+((r&&r.error)||"未知原因"))})
    .catch(function(e){toast("打开文件夹失败："+String(e&&e.message||e))})}
   else toast("当前版本打不开数据文件夹，电脑版程序可以");
return null
}
function __fsh1923(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1924];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1926(L){
L.dv=(parseInt(($("#db-retention")||{}).value,10));
if(!(L.dv>=1&&L.dv<=365)){toast("保留天数填1到365");return null}
S.settings.dbRetentionDays=L.dv;
save();
toast("备份保留 "+L.dv+" 天，已保存");
if(window.dscjDb&&window.dscjDb.setRetention)
    window.dscjDb.setRetention(L.dv).then(function(){dbInfoFill()}).catch(function(){});
return null
}
function __fsh1925(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1926];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1928(L){
L._d=(ensureDianbao());
L._d.base={type:$("#db-base-type").value,ssid:$("#db-base-ssid").value.trim(),
    ip:$("#db-base-ip").value.trim(),port:parseInt($("#db-base-port").value,10)||8899,
    channel:$("#db-base-channel").value,com:$("#db-base-com").value,
    baud:$("#db-base-baud").value,power:$("#db-base-power").value};
log("点菜宝基站","保存基站设置 "+L._d.base.type+" "+(L._d.base.ip||L._d.base.com));
save();
render();
toast("基站设置已保存");
return null
}
function __fsh1927(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1928];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1930(L){
L._b=(ensureDianbao().base);
if(L._b.type==="rf433"||L._b.type==="bt"){
    window._dbBaseMsg="串口/蓝牙基站在本地版里测，网页版测不了硬件串口；频道 "+L._b.channel+"、"+L._b.com+"、波特率 "+L._b.baud+" 已保存";
    render();toast(window._dbBaseMsg);return null}
if(!L._b.ip){toast("先填基站 IP");return null}
window._dbBaseMsg="正在测基站 "+L._b.ip+":"+L._b.port+" …";
render();
}
function __fsc1931(L){
(function(ip,port){
    var done=false;
    var timer=setTimeout(function(){if(done)return;done=true;
     window._dbBaseMsg="基站 "+ip+":"+port+" 没连上，检查基站通电、网线和 IP；网页版会被浏览器拦局域网，本地版再测一次";
     if(view==="tools"&&toolSel==="dianbao")render()},3500);
    fetch("http://"+ip+":"+port+"/",{mode:"no-cors"}).then(function(){
     if(done)return;done=true;clearTimeout(timer);
     window._dbBaseMsg="基站 "+ip+":"+port+" 能连通";
     if(view==="tools"&&toolSel==="dianbao")render();
     toast(window._dbBaseMsg)}).catch(function(){
     if(done)return;done=true;clearTimeout(timer);
     window._dbBaseMsg="基站 "+ip+":"+port+" 没连上，检查基站通电、网线和 IP；网页版会被浏览器拦局域网，本地版再测一次";
     if(view==="tools"&&toolSel==="dianbao")render()});
   })(L._b.ip,L._b.port);
return null
}
function __fsh1929(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1930,__fsc1931];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1933(L){
dbBrandSel=L.el.getAttribute("data-v")||"self";
render();
return null
}
function __fsh1932(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1933];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1935(L){
L._d2=(ensureDianbao());
L._d2.brands[dbBrandSel]={storeId:$("#db-brand-store").value.trim(),
    appId:$("#db-brand-app").value.trim(),key:$("#db-brand-key").value.trim(),
    server:$("#db-brand-server").value.trim()};
L._bn=((DB_BRANDS.filter(function(x){return x[0]===dbBrandSel})[0]||[])[1]||dbBrandSel);
log("点菜宝对接",L._bn+" 配置已保存");
save();
render();
toast(L._bn+" 对接配置已保存");
return null
}
function __fsh1934(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1935];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1937(L){
L._proto=($("#db-proto").value);
if(L._proto==="tcp"||L._proto==="http"){
    window._dbFrame=dbOrderJson("A1",[{dish:"回锅肉",qty:1}],"小王");
    window._dbFrameMsg=L._proto==="http"
     ?"HTTP 报文：POST /api/order，Content-Type application/json"
     :"TCP JSON 报文，发到基站 IP 和端口即可";
   }else{
    L.__up._fr=(dbBuildFrame(parseInt($("#db-devnum").value,10)||1,
     $("#db-cmd").value,$("#db-data").value,$("#db-chk").value));
    window._dbFrame=dbBytesHex(L.__up._fr);
    window._dbFrameMsg="已生成 "+dbCmdName($("#db-cmd").value)+" 帧，发给基站串口/网口";
   }
render();
return null
}
function __fsh1936(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1937];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1939(L){
window._dbFrame=dbOrderJson("A1",[{dish:"回锅肉",qty:1},{dish:"米饭",qty:2}],"小王");
window._dbFrameMsg="点菜 JSON：桌号、服务员、菜品数量，TCP 和 HTTP 都用这个格式";
render();
return null
}
function __fsh1938(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1939];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1941(L){
L._txt=(($("#db-frame")||{}).value||"");
window._dbFrame=L._txt;
if(L._txt.trim().charAt(0)==="{"){
    try{L.__up._j=(JSON.parse(L._txt));
     window._dbFrameMsg="JSON 报文：命令 "+(L.__up._j.cmd||"")+"，桌号 "+(L.__up._j.table||"")
      +"，菜品 "+((L.__up._j.items||[]).map(function(i){return i.dish+" x"+i.qty}).join("、")||"无");
    }catch(e){window._dbFrameMsg="JSON 格式不对，检查括号和引号"}
   }else{
    L.__up._r=(dbParseFrame(L._txt,$("#db-chk").value));
    window._dbFrameMsg=L.__up._r.dev!==undefined
     ?("设备 "+L.__up._r.dev+" 号，命令 "+L.__up._r.cmd+" "+L.__up._r.cmdName+"，数据 "+(L.__up._r.data||"无")+"，"+L.__up._r.msg)
     :L.__up._r.msg;
   }
render();
return null
}
function __fsh1940(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1943(L){
L._d3=(ensureDianbao());
L._no=(($("#db-dev-no").value||"").trim()||((L._d3.devices.length+1)+"号机"));
L._d3.devices.push({id:uid("db"),no:L._no,brand:$("#db-dev-brand").value,
    waiter:$("#db-dev-waiter").value.trim()});
log("点菜宝","添加 "+L._no);
save();
render();
toast("点菜宝 "+L._no+" 已添加");
return null
}
function __fsh1942(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1943];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1945(L){
L._d4=(ensureDianbao());
L._d4.devices=L._d4.devices.filter(function(x){return x.id!==L.id});
save();
render();
toast("点菜宝已删除");
return null
}
function __fsh1944(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1945];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleDbAct=Object.create(null);
__T_handleDbAct["db-backup-now"]=function(Lup,act,el,id){return __fsh1915(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-restore-list"]=function(Lup,act,el,id){return __fsh1918(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-restore-do"]=function(Lup,act,el,id){return __fsh1920(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-open-folder"]=function(Lup,act,el,id){return __fsh1923(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-retention-save"]=function(Lup,act,el,id){return __fsh1925(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-base-save"]=function(Lup,act,el,id){return __fsh1927(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-base-test"]=function(Lup,act,el,id){return __fsh1929(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-brand-pick"]=function(Lup,act,el,id){return __fsh1932(Lup,this,arguments,act,el,id)};
__T_handleDbAct["db-brand-save"]=function(Lup,act,el,id){return __fsh1934(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-frame-build"]=function(Lup,act,el,id){return __fsh1936(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-json-build"]=function(Lup,act,el,id){return __fsh1938(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-frame-parse"]=function(Lup,act,el,id){return __fsh1940(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-dev-add"]=function(Lup,act,el,id){return __fsh1942(Lup,this,arguments,act,el,id)};__T_handleDbAct["db-dev-del"]=function(Lup,act,el,id){return __fsh1944(Lup,this,arguments,act,el,id)};
function handleDbAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleDbAct,L.act)?__T_handleDbAct[L.act]:__T_handleDbAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：盘点模块动作（原 switch 内 cnt- 分支原样搬出） */
function __fsc1879(L){
ensureStockCfg();
L.cntDraft=((S.countSheets||[]).filter(function(x){
    return cntStatus(x)==="草稿"||cntStatus(x)==="待审核"})[0]);
if(L.cntDraft){cntActiveId=L.cntDraft.id;stockTab="count";render();
    revealId("cntEntry");
    toast("接着盘没盘完的 "+L.cntDraft.no);return null}
L.cntQ=(cntCreateSheet({level:"全部原料",
    counter:loginPersonName()||"",blind:false,audit:false}));
cntActiveId=L.cntQ.id;
cntShowNew=false;
cntRecountOnly=false;
log("一键盘点",L.cntQ.no+" "+L.cntQ.items.length+" 项");
save();
stockTab="count";
render();
revealId("cntEntry");
toast("盘点单 "+L.cntQ.no+" 已建，"+L.cntQ.items.length
    +" 项，逐项填实盘数，没差异的点未盘按账面");
return null
}
function __fsh1878(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1879];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1881(L){
cntShowNew=!cntShowNew;
render();
if(cntShowNew)revealId("cntNew");
return null
}
function __fsh1880(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1881];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1883(L){
ensureStockCfg();
L.cntSheet=(cntCreateSheet({level:$("#cnt-level").value,
    c1:$("#cnt-c1").value,c2:$("#cnt-c2").value,c3:$("#cnt-c3").value,
    counter:$("#cnt-counter").value.trim(),
    blind:$("#cnt-blind").checked,audit:$("#cnt-audit").checked}));
cntActiveId=L.cntSheet.id;
cntShowNew=false;
cntRecountOnly=false;
log("新建盘点单",L.cntSheet.no+" "+L.cntSheet.scopeLabel+" "
    +L.cntSheet.items.length+" 项"+(L.cntSheet.blind?" 盲盘":"")
    +(L.cntSheet.audit?" 要审核":""));
save();
stockTab="count";
render();
revealId("cntEntry");
toast("盘点单 "+L.cntSheet.no+" 已建，"+L.cntSheet.items.length
    +" 项，填实盘数就行");
return null
}
function __fsh1882(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1883];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1885(L){
L.cntOpen=(cntSheetById(L.id));
if(L.cntOpen){cntActiveId=L.id;cntRecountOnly=false;stockTab="count";
    render();revealId("cntEntry")}
return null
}
function __fsh1884(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1885];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1887(L){
L.cntSh=(cntActiveSheet());
if(!L.cntSh)return null
L.cntFilled=(0);
cntItems(L.cntSh).forEach(function(x){
    if(x.actual==null){x.actual=x.book;L.cntFilled++}});
L.cntSh.updatedAt=localToday()+" "+nowT();
save();
render();
toast(L.cntFilled?"未盘 "+L.cntFilled+" 项已按账面填好":"没有未盘的了");
return null
}
function __fsh1886(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1887];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1889(L){
L.cntSh2=(cntActiveSheet());
if(!L.cntSh2)return null
L.cntSh2.updatedAt=localToday()+" "+nowT();
save();
toast("草稿已保存，关掉页面回来能接着盘");
return null
}
function __fsh1888(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1889];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1891(L){
if(stockLockedBlock())return null
L.cntSh3=(cntActiveSheet());
if(!L.cntSh3)return null
L.cntO=(cntSummary(L.cntSh3));
if(L.cntO.uncounted>0){
    toast("还有 "+L.cntO.uncounted+" 项没盘，盘完或点「未盘按账面」再提交");return null}
if(L.cntSh3.audit&&cntStatus(L.cntSh3)==="草稿"){
    L.cntSh3.status="待审核";
    L.cntSh3.submittedAt=localToday()+" "+nowT();
    log("盘点提交审核",L.cntSh3.no+" 差异 "+L.cntO.diffN+" 项");
    save();render();
    toast("已提交审核，库存还没动，审核确认后才调整");return null}
cntApplySheet(L.cntSh3);
cntActiveId="";
cntRecountOnly=false;
save();
render();
toast(L.cntO.diffN?"盘点确认：差异 "+L.cntO.diffN+" 项已调整库存，净差异 "
     +money(L.cntO.diffVal):"盘点确认：账实相符，没有差异");
return null
}
function __fsh1890(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1891];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1893(L){
if(stockLockedBlock())return null
L.cntSh4=(cntActiveSheet());
if(!L.cntSh4)return null
L.cntO4=(cntSummary(L.cntSh4));
if(L.cntO4.uncounted>0){toast("还有未盘项，不能审核确认");return null}
cntApplySheet(L.cntSh4);
cntActiveId="";
cntRecountOnly=false;
save();
render();
toast("审核确认，库存已按盘点单 "+L.cntSh4.no+" 调整");
return null
}
function __fsh1892(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1893];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1895(L){
L.cntSh5=(cntActiveSheet());
if(!L.cntSh5)return null
L.cntSh5.status="草稿";
save();
render();
toast("已退回草稿，接着盘");
return null
}
function __fsh1894(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1895];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1897(L){
L.cntSh6=(cntSheetById(L.id));
if(!L.cntSh6)return null
if(cntStatus(L.cntSh6)==="已确认"){toast("已确认的盘点单不能作废");return null}
L.cntSh6.status="已作废";
if(cntActiveId===L.id)cntActiveId="";
log("作废盘点单",L.cntSh6.no);
save();
render();
toast("盘点单 "+L.cntSh6.no+" 已作废，库存没动");
return null
}
function __fsh1896(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1897];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1899(L){
L.cntSh7=(cntSheetById(L.id));
if(!L.cntSh7)return null
if(cntStatus(L.cntSh7)==="已确认"||cntStatus(L.cntSh7)==="待审核"){
    toast("这张单不能删");return null}
S.countSheets=S.countSheets.filter(function(x){return x.id!==L.id});
if(cntActiveId===L.id)cntActiveId="";
save();
render();
toast("盘点单已删除");
return null
}
function __fsh1898(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1899];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1901(L){
cntRecountOnly=!cntRecountOnly;
render();
revealId("cntEntry");
return null
}
function __fsh1900(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1901];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1903(L){
L.cntSh8=(cntActiveSheet());
if(!L.cntSh8)return null
L.cntReN=(0);
cntItems(L.cntSh8).forEach(function(x,idx){
    var reEl=document.getElementById("cnt-re-"+idx);
    if(!reEl||reEl.value.trim()==="")return;
    var reV=parseFloat(reEl.value);
    if(isNaN(reV))return;
    x.recount=reV;x.actual=reV;L.cntReN++});
cntRecountOnly=false;
save();
render();
revealId("cntEntry");
toast(L.cntReN?"复盘数已应用 "+L.cntReN+" 项":"没填复盘数");
return null
}
function __fsh1902(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1903];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1905(L){
L.cntSh9=(cntSheetById(L.id)||cntActiveSheet());
if(!L.cntSh9){toast("没有盘点单");return null}
impDownloadXlsx(cntExportRows(L.cntSh9),"盘点单-"+L.cntSh9.no+".xlsx","盘点单");
toast("盘点单 "+L.cntSh9.no+" 已导出");
return null
}
function __fsh1904(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1905];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1907(L){
L.cntShA=(cntSheetById(L.id)||cntActiveSheet());
if(!L.cntShA){toast("没有盘点单");return null}
L.cntOA=(cntSummary(L.cntShA));
L.cntLines=([(S.store&&S.store.name?S.store.name+" · ":"")+"盘点单 "+L.cntShA.no,
    cntStatus(L.cntShA)+" · 范围 "+cntScopeLabel(L.cntShA)
     +" · 盘点人 "+(L.cntShA.counter||"未填"),
    "应盘 "+L.cntOA.scope+" · 已盘 "+L.cntOA.counted+" · 未盘 "+L.cntOA.uncounted
     +" · 盘盈 "+L.cntOA.gainN+"项 "+money(L.cntOA.gainVal)
     +" · 盘亏 "+L.cntOA.lossN+"项 "+money(L.cntOA.lossVal)
     +" · 净差异 "+money(L.cntOA.diffVal),
    "------------------------------","原料 | 账面 | 实盘 | 差异 | 原因"]);
cntItems(L.cntShA).forEach(function(x){
    var d=cntDiff(x);
    L.cntLines.push(x.name+" | "+x.book+x.unit+" | "
     +(x.actual==null?"未盘":x.actual+x.unit)+" | "
     +(d==null?"未盘":d===0?"无差异":(d>0?"盘盈 +":"盘亏 ")+d+x.unit
       +" "+money(r2(d*(x.cost||0))))
     +" | "+(x.reason||"")+(x.note?" "+x.note:""))});
enqueuePrint("盘点单 "+L.cntShA.no,L.cntLines.join("\n"),"前台","");
toast("盘点单已送打印");
return null
}
function __fsh1906(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1907];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1909(L){
ensureStockCfg();
S.stockRules.countCycle=$("#cnt-cycle").value;
log("盘点周期",S.stockRules.countCycle);
save();
render();
toast("盘点周期已保存："+S.stockRules.countCycle);
return null
}
function __fsh1908(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1909];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1911(L){
cntRecQ=$("#cnt-rec-q").value.trim();
cntRecStatus=$("#cnt-rec-status").value;
render();
return null
}
function __fsh1910(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1911];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1913(L){
ensureStockCfg();
L.cntShB=(cntActiveSheet());
if(!L.cntShB){toast("先新建盘点单再扫码定位");return null}
L.scanQ=($("#cnt-scan").value.trim());
if(!L.scanQ){toast("扫条码或输原料名");return null}
L.cntIdx=(-1);
cntItems(L.cntShB).forEach(function(x,idx){
    if(L.cntIdx>=0)return;
    var inv=invById(x.invId);
    if((inv&&inv.barcode&&inv.barcode===L.scanQ)||x.name===L.scanQ)L.cntIdx=idx});
if(L.cntIdx<0)cntItems(L.cntShB).forEach(function(x,idx){
    if(L.cntIdx<0&&x.name.indexOf(L.scanQ)>=0)L.cntIdx=idx});
if(L.cntIdx<0){toast("这张盘点单里没找到："+L.scanQ);return null}
if(cntRecountOnly){cntRecountOnly=false;render()}
}
function __fsc1914(L){
setTimeout(function(){
    var cntEl=document.getElementById("cnt-in-"+L.cntIdx);
    if(cntEl){cntEl.scrollIntoView({block:"center"});
     cntEl.focus();cntEl.select()}},60);
toast("已定位："+cntItems(L.cntShB)[L.cntIdx].name+"，填实盘数");
return null
}
function __fsh1912(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1913,__fsc1914];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCntAct=Object.create(null);
__T_handleCntAct["cnt-quick"]=function(Lup,act,el,id){return __fsh1878(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-new-toggle"]=function(Lup,act,el,id){return __fsh1880(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-create"]=function(Lup,act,el,id){return __fsh1882(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-open"]=function(Lup,act,el,id){return __fsh1884(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-fill-book"]=function(Lup,act,el,id){return __fsh1886(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-save-draft"]=function(Lup,act,el,id){return __fsh1888(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-submit"]=function(Lup,act,el,id){return __fsh1890(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-approve"]=function(Lup,act,el,id){return __fsh1892(Lup,this,arguments,act,el,id)};
__T_handleCntAct["cnt-back-draft"]=function(Lup,act,el,id){return __fsh1894(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-void"]=function(Lup,act,el,id){return __fsh1896(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-del"]=function(Lup,act,el,id){return __fsh1898(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-recount-toggle"]=function(Lup,act,el,id){return __fsh1900(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-recount-apply"]=function(Lup,act,el,id){return __fsh1902(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-export"]=function(Lup,act,el,id){return __fsh1904(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-print"]=function(Lup,act,el,id){return __fsh1906(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-cycle-save"]=function(Lup,act,el,id){return __fsh1908(Lup,this,arguments,act,el,id)};
__T_handleCntAct["cnt-rec-search"]=function(Lup,act,el,id){return __fsh1910(Lup,this,arguments,act,el,id)};__T_handleCntAct["count-scan"]=function(Lup,act,el,id){return __fsh1912(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-scan"]=__T_handleCntAct["count-scan"];
function handleCntAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleCntAct,L.act)?__T_handleCntAct[L.act]:__T_handleCntAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：库存原料模块动作（原 switch 内 stk- 分支原样搬出） */
function __fsc1818(L){
sbiOpen(false);
return null
}
function __fsh1817(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1818];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1820(L){
sbiSaveDraft(false);
return null
}
function __fsh1819(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1820];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1822(L){
sbiSyncHead();
if(sbi&&sbiFilled().length)sbiSaveDraft(true);
sbi=sbiBlank();
sbiOpen(true);
toast("已新建入库单 "+sbi.no);
return null
}
function __fsh1821(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1822];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1824(L){
sbiPost();
return null
}
function __fsh1823(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1824];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1826(L){
sbiSyncHead();
if(!sbiFilled().length){toast("先填至少一种原料数量");return null}
if(sbi.type==="采购入库"&&!sbi.supplier){toast("选供应商再提交审核");return null}
L._sd=(sbiSaveDraft(true));
L._sd.status="待审核";
save();
closeModal();
stockTab="buy";
view="stock";
render();
setTimeout(function(){var de=document.getElementById("doc-"+L._sd.id);
    if(de)de.scrollIntoView({block:"center"})},80);
toast("入库单 "+L._sd.no+" 已提交审核，审核通过才加库存");
return null
}
function __fsh1825(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1826];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1828(L){
L._edoc=((S.inboundDocs||[]).filter(function(d){
    return d.id===L.id})[0]);
if(!L._edoc)return null
if(stockDocLocked(L._edoc)){toast("会计期已结账锁定，不能改单据；先反月结");return null}
if(L._edoc.status!=="待审核"){toast("已审核的单先反审核才能编辑");return null}
sbiLoadDoc(L._edoc);
sbi.editId=L._edoc.id;
sbiOpen(true);
return null
}
function __fsh1827(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1828];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1830(L){
sbiSyncHead();
if(!sbi||!sbi.editId)return null
if(!sbiFilled().length){toast("先填至少一种原料数量");return null}
if(sbi.type==="采购入库"&&!sbi.supplier){toast("选供应商再保存");return null}
L._esd=(sbiSaveDraft(true));
L._esd.status="待审核";
save();
closeModal();
sbi=null;
stockTab="buy";
view="stock";
render();
setTimeout(function(){var de=document.getElementById("doc-"+L._esd.id);
    if(de)de.scrollIntoView({block:"center"})},80);
toast("入库单 "+L._esd.no+" 已保存，仍是待审核，库存没变");
return null
}
function __fsh1829(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1830];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1832(L){
L._ad=((S.inboundDocs||[]).filter(function(d){
    return d.id===L.id&&d.status==="待审核"})[0]);
if(!L._ad){toast("这单不在待审核");return null}
if(stockDocLocked(L._ad)){toast("会计期已结账锁定，不能改单据；先反月结");return null}
sbiLoadDoc(L._ad);
sbiPost();
return null
}
function __fsh1831(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1832];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1834(L){
L._vd=((S.inboundDocs||[]).filter(function(d){
    return d.id===L.id&&d.status==="已过账"})[0]);
if(!L._vd){toast("这单不是已审核状态");return null}
if(stockDocLocked(L._vd)){toast("会计期已结账锁定，不能改单据；先反月结");return null}
(L._vd.lines||[]).forEach(function(x){var i=invById(x.invId)||invByName(x.name);
    if(i){invConsume(i,x.stockQty||x.qty);
     stockLedgerAdd("入库反审核",i,-(x.stockQty||x.qty),
      L._vd.no+" 反审核扣回",-(x.amount||0),{no:L._vd.no,docId:L._vd.id})}});
}
function __fsc1835(L){
if(L._vd.sourcePoId){L.__up._rpo=(poById(L._vd.sourcePoId));
    if(L.__up._rpo){(L._vd.lines||[]).forEach(function(x){
      var _it=(L.__up._rpo.items||[]).filter(function(y){return y.name===x.name})[0];
      if(_it)_it.receivedQty=Math.max(0,r3((_it.receivedQty||0)-(x.stockQty||x.qty)))});
     if(Array.isArray(L.__up._rpo.acceptances))
      L.__up._rpo.acceptances=L.__up._rpo.acceptances.filter(function(a){return a.docNo!==L._vd.no});
     L.__up._anyIn=(L.__up._rpo.items.some(function(y){return (y.receivedQty||0)>0}));
     L.__up._rpo.status=L.__up._anyIn?"部分到货":"待到货";
     if(!L.__up._anyIn)delete L.__up._rpo.receivedAt}}
L._vd.status="待审核";
L._vd.reversedAt=localToday()+" "+nowT();
log("入库反审核",L._vd.no+" 库存已扣回，回待审核");
save();
render();
toast("已反审核 "+L._vd.no+"，库存扣回，回到待审核");
return null
}
function __fsh1833(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1834,__fsc1835];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1837(L){
stockTab="list";
render();
setTimeout(function(){var e=$("#stk-scan");if(e)e.focus()},60);
return null
}
function __fsh1836(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1837];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1839(L){
ensureStockCfg();
L.scanQ2=((($("#stk-scan")||{}).value||"").trim());
if(!L.scanQ2){toast("先扫条码或输原料名");return null}
L.scanInv=(S.inventory.filter(function(i){
     return i.barcode&&i.barcode===L.scanQ2})[0]
    ||invByName(L.scanQ2)
    ||S.inventory.filter(function(i){
      return i.name.indexOf(L.scanQ2)>=0})[0]);
if(!L.scanInv){
    toast("没这个原料，填好资料新增，条码已带上");
    L.__up.addBtn=(document.createElement("button"));
    L.__up.addBtn.setAttribute("data-act","stock-add-open");
    document.body.appendChild(L.__up.addBtn);L.__up.addBtn.click();L.__up.addBtn.remove();
    L.__up.bc=($("#st-barcode"));if(L.__up.bc)L.__up.bc.value=L.scanQ2;
    L.__up.nm=($("#st-name"));if(L.__up.nm&&!/^\d+$/.test(L.scanQ2))L.__up.nm.value=L.scanQ2;
    return null}
L.inBtn=(document.createElement("button"));
L.inBtn.setAttribute("data-act","stock-move");
L.inBtn.setAttribute("data-kind","in");
L.inBtn.setAttribute("data-id",L.scanInv.id);
document.body.appendChild(L.inBtn);
L.inBtn.click();
L.inBtn.remove();
setTimeout(function(){var q=$("#sm-qty");
    if(q){q.focus();q.select()}},60);
return null
}
function __fsh1838(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1839];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1841(L){
ensureStockCfg();
if(S.stockPeriod.closed){toast("已结账锁定，先反月结再改会计期");return null}
L._pn=($("#per-name").value.trim());L._ps=($("#per-start").value);L._pe=($("#per-end").value);
if(!L._pn||!L._ps||!L._pe||L._pe<L._ps){toast("会计期名称和起止日期填对");return null}
S.stockPeriod={name:L._pn,start:L._ps,end:L._pe,closed:false};
save();
render();
toast("会计期已保存："+L._pn+" "+L._ps+" 至 "+L._pe);
return null
}
function __fsh1840(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1841];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1843(L){
ensureStockCfg();
if(S.stockPeriod.closed){toast("已经月结锁定");return null}
if(localToday()<S.stockPeriod.end){
    toast("未到会计期末（"+S.stockPeriod.end+"），不能提前月结锁定");return null}
L._cm=(S.stockPeriod.start.slice(0,7));
L._cc=(stockCloseCalc(L._cm));
L._cd=(Object.assign({id:uid("yj"),no:"YJ"+L._cm.replace("-",""),
    time:localToday()+" "+nowT(),period:S.stockPeriod.name,
    start:S.stockPeriod.start,end:S.stockPeriod.end},L._cc));
S.stockCloses=(S.stockCloses||[]).filter(function(c){return c.month!==L._cm});
S.stockCloses.unshift(L._cd);
S.stockPeriod.closed=true;
log("月结",L._cd.no+" "+S.stockPeriod.name+" 期末库存值 "+money(L._cd.closing));
save();
render();
toast("已月结，会计期 "+S.stockPeriod.name+" 锁定，单据不能改");
return null
}
function __fsh1842(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1843];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1845(L){
ensureStockCfg();
S.stockPeriod.closed=false;
S.stockCloses=(S.stockCloses||[]).filter(function(c){
    return !(c.period===S.stockPeriod.name&&c.start===S.stockPeriod.start)});
log("反月结",S.stockPeriod.name);
save();
render();
toast("已反月结，会计期解锁");
return null
}
function __fsh1844(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1845];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1847(L){
ensureStockCfg();
L._dn=($("#stk-dept-new").value.trim());
if(!L._dn){toast("填部门名");return null}
if(S.stockDepts.indexOf(L._dn)>=0){toast("已有这个部门");return null}
S.stockDepts.push(L._dn);
save();
render();
toast("部门已新增："+L._dn);
return null
}
function __fsh1846(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1847];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1849(L){
ensureStockCfg();
L._di=(+L.id);L._dinput=(document.querySelector('.stk-dept-name[data-i="'+L._di+'"]'));
L._dn2=(L._dinput?L._dinput.value.trim():"");
if(!L._dn2){toast("部门名不能为空");return null}
if(S.stockDepts.some(function(d,i){return d===L._dn2&&i!==L._di})){
    toast("已有这个部门");return null}
S.stockDepts[L._di]=L._dn2;
save();
render();
toast("部门已保存："+L._dn2);
return null
}
function __fsh1848(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1849];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1851(L){
ensureStockCfg();
L._dd=(S.stockDepts[+L.id]);
S.stockDepts.splice(+L.id,1);
save();
render();
toast("部门已删除："+L._dd);
return null
}
function __fsh1850(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1851];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1853(L){
L._lv=(L.el.getAttribute("data-lv"));L._cv2=(L.el.getAttribute("data-v"));
if(!window._catSel)window._catSel={};
if(L._lv==="一级分类"){window._catSel.c1=L._cv2;window._catSel.c2="";window._catSel.c3=""}
   else if(L._lv==="二级分类"){window._catSel.c2=L._cv2;window._catSel.c3=""}
   else window._catSel.c3=L._cv2;
render();
return null
}
function __fsh1852(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1853];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1855(L){
ensureStockCfg();
L._lv2=(L.el.getAttribute("data-lv"));
L._nv=(($("#stk-cat-new-"+L._lv2)||{}).value);
L._nv=(L._nv||"").trim();
if(!L._nv){toast("填类别名");return null}
L._t=(stockCatTreeFull());L._cs2=(window._catSel||{});
if(L._lv2==="一级分类"){
    if(L._t[L._nv]){toast("已有这个类别");return null}
    L._t[L._nv]={"其他":["其他"]};window._catSel={c1:L._nv,c2:"其他",c3:"其他"}}
   else if(L._lv2==="二级分类"){
    if(L._t[L._cs2.c1][L._nv]){toast("已有这个类别");return null}
    L._t[L._cs2.c1][L._nv]=["其他"];L._cs2.c2=L._nv;L._cs2.c3="其他"}
   else{
    if(L._t[L._cs2.c1][L._cs2.c2].indexOf(L._nv)>=0){toast("已有这个类别");return null}
    L._t[L._cs2.c1][L._cs2.c2].push(L._nv);L._cs2.c3=L._nv}
save();
render();
toast("原料类别已新增："+L._nv);
return null
}
function __fsh1854(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1855];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1857(L){
if(L._rv!==L._cs3.c1&&L._t2[L._rv]){toast("已有这个类别");return null}
L._nt=({});
Object.keys(L._t2).forEach(function(k){
     L._nt[k===L._cs3.c1?L._rv:k]=L._t2[k]});
L._nt._full=1;
S.stockCatTree=L._nt;
S.inventory.forEach(function(i){if(i.cat1===L._cs3.c1)i.cat1=L._rv});
L._cs3.c1=L._rv
}
function __fsc1861(L){
if(L._lv3==="二级分类"){
    if(L._rv!==L._cs3.c2&&L._t2[L._cs3.c1][L._rv]){toast("已有这个类别");return null}
    L.__up._nt2=({});Object.keys(L._t2[L._cs3.c1]).forEach(function(k){
     L.__up._nt2[k===L._cs3.c2?L._rv:k]=L._t2[L._cs3.c1][k]});
    L._t2[L._cs3.c1]=L.__up._nt2;
    S.inventory.forEach(function(i){
     if(i.cat1===L._cs3.c1&&i.cat2===L._cs3.c2){i.cat2=L._rv;i.cat=L._rv}});
    L._cs3.c2=L._rv}
   else{
    L.__up._arr=(L._t2[L._cs3.c1][L._cs3.c2]);L.__up._ix=(L.__up._arr.indexOf(L._cs3.c3));
    if(L._rv!==L._cs3.c3&&L.__up._arr.indexOf(L._rv)>=0){toast("已有这个类别");return null}
    if(L.__up._ix>=0)L.__up._arr[L.__up._ix]=L._rv;
    S.inventory.forEach(function(i){
     if(i.cat1===L._cs3.c1&&i.cat2===L._cs3.c2&&i.cat3===L._cs3.c3)i.cat3=L._rv});
    L._cs3.c3=L._rv}
}
function __fsc1865(L){
ensureStockCfg();
L._lv3=(L.el.getAttribute("data-lv"));
L._rv=(($("#stk-cat-ren-"+L._lv3)||{}).value);
L._rv=(L._rv||"").trim();
if(!L._rv){toast("类别名不能为空");return null}
L._t2=(stockCatTreeFull());L._cs3=(window._catSel||{});
}
function __fsc1866(L){
if(L._lv3==="一级分类"){var __fshs1859=[__fsc1857],__fso1858=null;for(var __fsi1860=0;__fsi1860<__fshs1859.length;__fsi1860++){__fso1858=__fshs1859[__fsi1860](L);if(__fso1858)break}if(__fso1858){if(__fso1858.__r)return __fso1858;}}else{var __fshs1863=[__fsc1861],__fso1862=null;for(var __fsi1864=0;__fsi1864<__fshs1863.length;__fsi1864++){__fso1862=__fshs1863[__fsi1864](L);if(__fso1862)break}if(__fso1862){if(__fso1862.__r)return __fso1862;}}
save();
render();
toast("原料类别已改名："+L._rv);
return null
}
function __fsh1856(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1865,__fsc1866];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1868(L){
ensureStockCfg();
L._lv4=(L.el.getAttribute("data-lv"));L._t3=(stockCatTreeFull());L._cs4=(window._catSel||{});
L._used=(S.inventory.some(function(i){
    return L._lv4==="一级分类"?i.cat1===L._cs4.c1
     :L._lv4==="二级分类"?(i.cat1===L._cs4.c1&&i.cat2===L._cs4.c2)
     :(i.cat1===L._cs4.c1&&i.cat2===L._cs4.c2&&i.cat3===L._cs4.c3)}));
if(L._used){toast("有原料在用这个类别，不能删");return null}
if(L._lv4==="一级分类"){delete L._t3[L._cs4.c1];window._catSel={}}
   else if(L._lv4==="二级分类"){delete L._t3[L._cs4.c1][L._cs4.c2];L._cs4.c2="";L._cs4.c3=""}
   else{L.__up._a3=(L._t3[L._cs4.c1][L._cs4.c2]);
    L.__up._a3.splice(L.__up._a3.indexOf(L._cs4.c3),1);L._cs4.c3=""}
save();
render();
toast("原料类别已删除");
return null
}
function __fsh1867(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1868];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1870(L){
L.moveKeys=function moveKeys(obj,key){
    var ks=Object.keys(obj).filter(function(k){return k!=="_full"});
    var ix=ks.indexOf(key),jx=ix+L.__up._dir;
    if(ix<0||jx<0||jx>=ks.length)return obj;
    var tmp=ks[ix];ks[ix]=ks[jx];ks[jx]=tmp;
    var out={};ks.forEach(function(k){out[k]=obj[k]});
    if(obj._full)out._full=1;return out};
}
function __fsc1871(L){
ensureStockCfg();
L._lv5=(L.el.getAttribute("data-lv"));L._mv=(L.el.getAttribute("data-v"));L._dir=(L.act==="stk-cat-up"?-1:1);L._t4=(stockCatTreeFull());L._cs5=(window._catSel||{});
if(L._lv5==="一级分类")S.stockCatTree=L.moveKeys(L._t4,L._mv);
   else if(L._lv5==="二级分类")L._t4[L._cs5.c1]=L.moveKeys(L._t4[L._cs5.c1],L._mv);
   else{L.__up._a4=(L._t4[L._cs5.c1][L._cs5.c2]);L.__up._ix4=(L.__up._a4.indexOf(L._mv));L.__up._jx4=(L.__up._ix4+L._dir);
    if(L.__up._ix4>=0&&L.__up._jx4>=0&&L.__up._jx4<L.__up._a4.length){
     L.__up._tmp4=(L.__up._a4[L.__up._ix4]);L.__up._a4[L.__up._ix4]=L.__up._a4[L.__up._jx4];L.__up._a4[L.__up._jx4]=L.__up._tmp4}}
save();
render();
return null
}
function __fsh1869(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1870,__fsc1871];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1873(L){
ensureStockCfg();
L._ei=(invById(L.id));
if(!L._ei)return null
L._ei.enabled=L._ei.enabled===false?true:false;
save();
render();
toast(L._ei.name+(L._ei.enabled?" 已启用":" 已停用，入库和成本卡选不到，历史单据保留"));
return null
}
function __fsh1872(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1873];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1875(L){
ensureStockCfg();
S.stockRules.costMode=$("#acct-cost").value;
S.stockRules.allowNegative=$("#acct-neg").checked;
save();
render();
toast("核算设置已保存：计价方法 "+S.stockRules.costMode);
return null
}
function __fsh1874(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1875];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1877(L){
ensureStockCfg();
L._erows=([["原料","一级分类","二级分类","三级分类小类","规格","单位","仓库","数量","成本价","供应商","批次效期","安全库存","条码","启用状态"]]);
S.inventory.forEach(function(i){invCatMigrate(i);
    L._erows.push([i.name,i.cat1||"",i.cat2||"",i.cat3||"",i.spec||"",i.unit||"",
     i.warehouse||"",i.qty||0,i.cost||0,i.supplier||"",i.expire||"",
     i.warn||0,i.barcode||"",i.enabled===false?"停用":"启用"])});
impDownloadXlsx(L._erows,"原料导出.xlsx");
toast("原料已导出 Excel，共 "+S.inventory.length+" 种");
return null
}
function __fsh1876(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1877];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleStkAct=Object.create(null);
__T_handleStkAct["stk-sbi-open"]=function(Lup,act,el,id){return __fsh1817(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-draft"]=function(Lup,act,el,id){return __fsh1819(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-new"]=function(Lup,act,el,id){return __fsh1821(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-post"]=function(Lup,act,el,id){return __fsh1823(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-submit"]=function(Lup,act,el,id){return __fsh1825(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-edit"]=function(Lup,act,el,id){return __fsh1827(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-edit-save"]=function(Lup,act,el,id){return __fsh1829(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-approve"]=function(Lup,act,el,id){return __fsh1831(Lup,this,arguments,act,el,id)};
__T_handleStkAct["stk-sbi-reverse"]=function(Lup,act,el,id){return __fsh1833(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-scan-go"]=function(Lup,act,el,id){return __fsh1836(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-scan-in"]=function(Lup,act,el,id){return __fsh1838(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-period-save"]=function(Lup,act,el,id){return __fsh1840(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-period-close"]=function(Lup,act,el,id){return __fsh1842(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-period-reopen"]=function(Lup,act,el,id){return __fsh1844(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-dept-add"]=function(Lup,act,el,id){return __fsh1846(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-dept-save"]=function(Lup,act,el,id){return __fsh1848(Lup,this,arguments,act,el,id)};
__T_handleStkAct["stk-dept-del"]=function(Lup,act,el,id){return __fsh1850(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-pick"]=function(Lup,act,el,id){return __fsh1852(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-add"]=function(Lup,act,el,id){return __fsh1854(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-rename"]=function(Lup,act,el,id){return __fsh1856(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-del"]=function(Lup,act,el,id){return __fsh1867(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-down"]=function(Lup,act,el,id){return __fsh1869(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-item-enable"]=function(Lup,act,el,id){return __fsh1872(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-acct-save"]=function(Lup,act,el,id){return __fsh1874(Lup,this,arguments,act,el,id)};
__T_handleStkAct["stk-export-xlsx"]=function(Lup,act,el,id){return __fsh1876(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-up"]=__T_handleStkAct["stk-cat-down"];
function handleStkAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleStkAct,L.act)?__T_handleStkAct[L.act]:__T_handleStkAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
