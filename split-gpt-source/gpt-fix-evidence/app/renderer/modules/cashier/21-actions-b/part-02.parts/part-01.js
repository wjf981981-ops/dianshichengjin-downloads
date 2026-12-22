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
