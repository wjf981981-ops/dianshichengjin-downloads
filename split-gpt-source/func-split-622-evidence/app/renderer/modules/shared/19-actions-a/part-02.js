/* split-deep2: modules/shared/19-actions-a.js 第689-1485行 (part 2/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：工具模块动作（原 switch 内 tool-* 分支原样搬出） */
function __fsc4761(L){
toolSel=L.el.getAttribute("data-v")||"calc";
barPrintMode=false;
notePrintMode=false;
if(view!=="tools")view="tools";
render();
viewTop();
if(toolSel==="weather"&&!wxData&&!wxBusy)wxQuery(S.settings.weatherCity);
if(toolSel==="sysinfo")ensureDiskInfo();
return null
}
function __fsh4760(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4761];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4763(L){
toolSel="";
barPrintMode=false;
notePrintMode=false;
render();
viewTop();
return null
}
function __fsh4762(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4763];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4765(L){
toolShot(false);
return null
}
function __fsh4764(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4765];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4767(L){
toolShot(true);
return null
}
function __fsh4766(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4767];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4769(L){
shotDelete(L.el.getAttribute("data-v")||"");
return null
}
function __fsh4768(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4769];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4771(L){
if(window.dscjTools&&dscjTools.shotOpenFolder)
   dscjTools.shotOpenFolder().then(function(r){toast(r&&r.ok?"已打开截图文件夹":"打开文件夹没成功")})
   .catch(function(){toast("打开文件夹没成功")});
return null
}
function __fsh4770(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4771];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4773(L){
if(!shotUrl){toast("先截一张图");return null}
if(navigator.clipboard&&window.ClipboardItem){
    fetch(shotUrl).then(function(r){return r.blob()}).then(function(b){
     return navigator.clipboard.write([new ClipboardItem({"image/png":b})])})
    .then(function(){toast("截图已复制，去微信粘贴发送")},
     function(){toast("复制失败")});
   }else toast("复制失败");
return null
}
function __fsh4772(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4773];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4775(L){
L.rcode=(($("#tool-remote-code").value||"").trim());
remotePass=($("#tool-remote-pass").value||"").trim();
if(!L.rcode){toast("先填向日葵显示的本机识别码");$("#tool-remote-code").focus();return null}
S.settings.sunloginCode=L.rcode;
flushSave();
L.rtxt=("向日葵远程协助\n本机识别码："+L.rcode
    +(remotePass?"\n验证码："+remotePass:"")+"\n店名："+(S.store.name||""));
if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(L.rtxt).then(function(){
     render();toast("识别码已保存并复制")},
     function(){render();toast("识别码已保存")});
   else{render();toast("识别码已保存，把识别码发给客服")}
return null
}
function __fsh4774(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4775];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4777(L){
ipSelId=L.id;
render();
L.td2=($("#toolDetail"));
if(L.td2)L.td2.scrollIntoView({behavior:"smooth",block:"start"});
return null
}
function __fsh4776(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4777];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4779(L){
L.ipr=(ipPrinter());
if(!L.ipr){toast("先选一台打印机");return null}
L.newIp=(($("#tool-ip-new").value||"").trim());
L.newGw=(($("#tool-ip-gw").value||"").trim());
L.newMask=(($("#tool-ip-mask").value||"").trim()||"255.255.255.0");
L.newPort=(parseInt($("#tool-ip-port").value,10)||9100);
L.np=(ipParts(L.newIp));L.gp=(ipParts(L.newGw));L.mp=(ipParts(L.newMask));
if(!L.np||L.np.some(function(x){return x>255})||L.np[3]<1||L.np[3]>254){
    toast("新 IP 格式不对，如 192.168.1.105，末尾不能是 0 或 255");
    $("#tool-ip-new").focus();return null}
if(!L.gp||L.gp.some(function(x){return x>255})){
    toast("网关格式不对，如 192.168.1.1");$("#tool-ip-gw").focus();return null}
}
function __fsc4780(L){
if(!L.mp||L.mp.some(function(x){return x>255})){
    toast("子网掩码格式不对，如 255.255.255.0");$("#tool-ip-mask").focus();return null}
if(L.newPort<1||L.newPort>65535){toast("端口不对，网口打印机一般 9100");return null}
L.clash=(S.printers.filter(function(x){return x.id!==L.ipr.id&&x.ip===L.newIp})[0]);
if(L.clash){toast("这个 IP 已被「"+L.clash.name+"」占用，换一个");return null}
L.oldIp=(L.ipr.ip);
L.ipr.ip=L.newIp;
L.ipr.gateway=L.newGw;
L.ipr.mask=L.newMask;
L.ipr.port=L.newPort;
log("打印机IP修改",L.ipr.name+" "+L.oldIp+" → "+L.newIp+" 网关 "+L.newGw);
flushSave();
render();
toast(L.ipr.name+" 本机记录 IP 已改为 "+L.newIp+"（未下发打印机，未验证连接）"
    +(L.np.slice(0,3).join(".")!==L.gp.slice(0,3).join(".")
      ?"（注意：IP 和网关不在同一网段，确认路由器网段）":""));
return null
}
function __fsh4778(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4779,__fsc4780];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4782(L){
L.ou=(($("#tool-url").value||"").trim());
if(!L.ou){toast("先输网址");$("#tool-url").focus();return null}
if(!/^https?:\/\//i.test(L.ou))L.ou="https://"+L.ou;
window.open(L.ou,"_blank","noopener");
return null
}
function __fsh4781(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4782];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4784(L){
netRun(netTargets());
return null
}
function __fsh4783(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4784];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4786(L){
L.nh=(($("#tool-net-host").value||"").trim());
if(!L.nh){toast("先填要测的网址");$("#tool-net-host").focus();return null}
if(!/^https?:\/\//i.test(L.nh))L.nh="https://"+L.nh;
netRun(netTargets().concat([[L.nh.replace(/^https?:\/\//i,"").split("/")[0],L.nh]]));
return null
}
function __fsh4785(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4786];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4788(L){
L.gw2=("192.168.1.1");
if(S.printers.length){L.__up.pp2=(ipParts(S.printers[0].ip));
    if(L.__up.pp2)L.gw2=L.__up.pp2[0]+"."+L.__up.pp2[1]+"."+L.__up.pp2[2]+".1"}
toolCopy("ping "+L.gw2+"\n"
    +S.printers.map(function(p){return "ping "+p.ip}).join("\n")
    +(S.printers.length?"\n":"")+"ping www.baidu.com\nipconfig",
    "ping 命令已复制，去 cmd 里逐行粘贴");
return null
}
function __fsh4787(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4788];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4790(L){
qrGen.type="text";
qrGen.text=L.el.getAttribute("data-v")||"";
qrGen.done="";
render();
toast("已填入链接，点生成二维码");
return null
}
function __fsh4789(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4790];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4792(L){
L.qt2=($("#qr-text"));
if(L.qt2)qrGen.text=L.qt2.value;
qrGen.size=parseInt(($("#qr-size")||{}).value,10)||320;
qrGen.label=(($("#qr-label")||{}).value||"").trim();
L.qc=(qrGenContent());
if(!L.qc){toast(qrGen.type==="wifi"?"先填 WiFi 名称"
     :qrGen.type==="tel"?"先填电话号码":"先填网址或文字");return null}
if(L.qc.length>800){toast("内容太长，二维码装不下，缩短一点");return null}
qrGen.done=L.qc;
render();
toast("二维码已生成，扫一下试试");
return null
}
function __fsh4791(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4792];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4794(L){
toolCopy(qrGen.done,"二维码内容已复制");
return null
}
function __fsh4793(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4794];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4796(L){
L.qbox=($("#qrGenBox"));L.qimg=(L.qbox?L.qbox.querySelector("img"):null);L.qcv=(L.qbox?L.qbox.querySelector("canvas"):null);
L.qsrc=((L.qimg&&L.qimg.src&&L.qimg.src.indexOf("data:")===0)?L.qimg.src
    :(L.qcv?L.qcv.toDataURL("image/png"):""));
if(!L.qsrc){toast("先生成二维码再下载");return null}
L.qim=(new Image());
L.qim.onload=function(){
    var pad=28,lh=qrGen.label?54:0;
    var cv2=document.createElement("canvas");
    cv2.width=L.qim.width+pad*2;cv2.height=L.qim.height+pad*2+lh;
    var cx2=cv2.getContext("2d");
    cx2.fillStyle="#ffffff";cx2.fillRect(0,0,cv2.width,cv2.height);
    cx2.drawImage(L.qim,pad,pad);
    if(qrGen.label){cx2.fillStyle="#191b20";cx2.font="bold 30px sans-serif";
     cx2.textAlign="center";cx2.fillText(qrGen.label,cv2.width/2,L.qim.height+pad+40)}
    toolDownloadUrl(cv2.toDataURL("image/png"),
     "二维码-"+(qrGen.label||"点食成金")+".png");
    toast("二维码图片已下载")};
L.qim.onerror=function(){toast("下载没成功，截图保存也可以")};
L.qim.src=L.qsrc;
return null
}
function __fsh4795(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4796];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4798(L){
barReadInputs();
L.br=(barcodeResult());
if(!L.br){toast("先填条码内容");return null}
barGen.done=L.br.bits?L.br.code:"";
render();
toast(L.br.bits?"条码已生成，点「打印条码」就能打":L.br.err);
return null
}
function __fsh4797(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4798];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4800(L){
barReadInputs();
L.brp=(barcodeResult());
if(!L.brp){toast("先填条码内容");return null}
if(!L.brp.bits){barGen.done="";render();toast(L.brp.err);return null}
barGen.done=L.brp.code;
barPrintMode=true;
render();
viewTop();
return null
}
function __fsh4799(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4800];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4802(L){
barPrintMode=false;
render();
return null
}
function __fsh4801(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4802];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4804(L){
barReadInputs();
L.brs=(barcodeResult());
if(!L.brs||!L.brs.bits){toast(L.brs&&L.brs.err?L.brs.err:"先生成条码再打印");return null}
barGen.done=L.brs.code;
render();
enqueuePrint("条码标签 "+L.brs.code+" ×"+barGen.copies,
    (barGen.label?barGen.label+"\n":"")+L.brs.code+"\n"
    +(barGen.type==="ean13"?"EAN-13":"Code39")+" · "+barGen.size+"mm 标签 ×"
    +barGen.copies+" 张","标签");
return null
}
function __fsh4803(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4804];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4806(L){
L.br2=(barcodeResult());
if(!L.br2||!L.br2.bits){toast("先生成条码再下载");return null}
L.unit=(4);L.quiet=(48);L.bh=(150);
L.cv3=(document.createElement("canvas"));
L.cv3.width=L.br2.bits.length*L.unit+L.quiet*2;
L.cv3.height=L.bh+(barGen.label?96:64);
L.cx3=(L.cv3.getContext("2d"));
L.cx3.fillStyle="#ffffff";
L.cx3.fillRect(0,0,L.cv3.width,L.cv3.height);
L.cx3.fillStyle="#111111";
for(L.bi=(0);L.bi<L.br2.bits.length;L.bi++)
    if(L.br2.bits[L.bi]==="1")L.cx3.fillRect(L.quiet+L.bi*L.unit,16,L.unit,L.bh);
L.cx3.textAlign="center";
L.cx3.font="30px Consolas,monospace";
L.cx3.fillText(L.br2.code,L.cv3.width/2,L.bh+52);
if(barGen.label){L.cx3.font="24px sans-serif";L.cx3.fillStyle="#555555";
    L.cx3.fillText(barGen.label,L.cv3.width/2,L.bh+86)}
toolDownloadUrl(L.cv3.toDataURL("image/png"),"条码-"+L.br2.code+".png");
toast("条码图片已下载");
return null
}
function __fsh4805(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4806];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4808(L){
L.nn=({id:uid("nt"),title:"新记事",body:"",updated:""});
S.toolNotes.unshift(L.nn);
noteSelId=L.nn.id;
flushSave();
render();
L.nt=($("#note-title"));
if(L.nt){L.nt.focus();L.nt.select()}
return null
}
function __fsh4807(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4808];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4810(L){
noteSelId=L.id;
render();
return null
}
function __fsh4809(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4810];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4812(L){
L.nc=(noteCur());
if(!L.nc)return null
L.nc.title=(($("#note-title")||{}).value||"").trim()||"无标题";
L.nc.body=($("#note-body")||{}).value||"";
L.nc.updated=new Date().toLocaleString("zh-CN",{hour12:false});
flushSave();
render();
toast("记事已保存");
return null
}
function __fsh4811(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4812];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4814(L){
L.np=(noteCur());
if(!L.np){toast("先新建一条记事");return null}
L.np.title=(($("#note-title")||{}).value||L.np.title||"").trim()||"无标题";
L.np.body=($("#note-body")||{}).value!=null?$("#note-body").value:(L.np.body||"");
flushSave();
notePrintMode=true;
render();
viewTop();
return null
}
function __fsh4813(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4814];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4816(L){
notePrintMode=false;
render();
return null
}
function __fsh4815(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4816];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4818(L){
L.ns=(noteCur());
if(!L.ns)return null
enqueuePrint("记事 "+(L.ns.title||"无标题"),
    (L.ns.title||"无标题")+"\n"+(S.store.name||"")
    +(L.ns.updated?" · "+L.ns.updated:"")+"\n------------------------------\n"
    +(L.ns.body||""),"前台");
return null
}
function __fsh4817(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4818];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4820(L){
L.nc2=(noteCur());
if(!L.nc2)return null
toolCopy((($("#note-title")||{}).value||L.nc2.title)+"\n"
    +(($("#note-body")||{}).value||L.nc2.body),"记事全文已复制");
return null
}
function __fsh4819(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4820];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4822(L){
L.nc3=(noteCur());
if(!L.nc3)return null
download((L.nc3.title||"记事")+".txt",
    L.nc3.title+"\n"+L.nc3.body+"\n","text/plain;charset=utf-8");
toast("记事已导出 txt");
return null
}
function __fsh4821(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4822];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4824(L){
L.nc4=(noteCur());
if(!L.nc4)return null
showModal("<h2>删除记事 · "+esc(L.nc4.title)+"</h2><p class='muted'></p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="tool-note-del-do" data-id="'+L.nc4.id+'">删除</button></div>');
return null
}
function __fsh4823(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4824];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4826(L){
S.toolNotes=S.toolNotes.filter(function(n){return n.id!==L.id});
noteSelId=S.toolNotes.length?S.toolNotes[0].id:"";
closeModal();
flushSave();
render();
toast("记事已删除");
return null
}
function __fsh4825(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4826];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4828(L){
L.ln=((($("#link-name")||{}).value||"").trim());L.lu=((($("#link-url")||{}).value||"").trim());L.lnote=((($("#link-note")||{}).value||"").trim());
if(!L.ln){toast("填网址名称");$("#link-name").focus();return null}
if(!L.lu){toast("填网址");$("#link-url").focus();return null}
if(!/^https?:\/\//i.test(L.lu))L.lu="https://"+L.lu;
S.toolLinks.push({id:uid("lk"),name:L.ln,url:L.lu,note:L.lnote});
flushSave();
render();
toast("常用网址已添加："+L.ln);
return null
}
function __fsh4827(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4828];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4830(L){
L.lk=(S.toolLinks.filter(function(x){return x.id===L.id})[0]);
if(L.lk)toolCopy(L.lk.url,"网址已复制："+L.lk.url);
return null
}
function __fsh4829(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4830];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4832(L){
L.lk2=(S.toolLinks.filter(function(x){return x.id===L.id})[0]);
S.toolLinks=S.toolLinks.filter(function(x){return x.id!==L.id});
flushSave();
render();
toast("已删除"+(L.lk2?"："+L.lk2.name:""));
return null
}
function __fsh4831(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4832];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4834(L){
diskInfo=null;
diskErr=false;
ensureDiskInfo(true);
render();
toast("正在重新读取存储剩余容量");
return null
}
function __fsh4833(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4834];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4836(L){
toolCopy("【系统信息】"+(S.store.name||"")+"\n"
    +sysInfoRows().map(function(r){return r[0]+"："+r[1]}).join("\n"),
    "系统信息已复制，粘贴发给客服");
return null
}
function __fsh4835(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4836];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4838(L){
calcHist=[];
shotUrl="";
try{L.__up._msKeep=(sessionStorage.getItem("dscj_merchant_session"));sessionStorage.clear();if(L.__up._msKeep)sessionStorage.setItem("dscj_merchant_session",L.__up._msKeep)}catch(e){}
L.doneCache=(function(msg){
    cacheInfo=msg;log("清理缓存",msg);flushSave();
    if(view==="tools"&&toolSel==="cache")render();
    toast("缓存已清理，营业数据没动")});
if(window.caches&&caches.keys){
    caches.keys().then(function(keys){
     return Promise.all(keys.map(function(k){return caches.delete(k)}))
      .then(function(){L.doneCache(keys.length
        ?"已清 "+keys.length+" 个浏览器缓存"
        :"浏览器缓存本来就是空的，已清临时记录")})})
    .catch(function(){L.doneCache("已清临时记录（计算器/截图预览）")});
   }else L.doneCache("已清临时记录（计算器/截图预览）");
return null
}
function __fsh4837(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4838];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4840(L){
logKind=L.el.getAttribute("data-v")||"all";
render();
return null
}
function __fsh4839(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4840];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4842(L){
L.lrows=(logRows());
if(!L.lrows.length){toast("这个分类下没有日志可导出");return null}
L.kindName=({all:"全部日志",sys:"系统日志",ops:"账号操作记录",print:"打印故障"}[logKind]);
if(L.act==="tool-log-csv"){
    L.__up.csv=("时间,分类,人员/设备,操作,详情\n"+L.lrows.map(function(r){
     return [r.t,r.kind,r.who,r.act,r.detail].map(function(v){
      return csvCell(v)}).join(",")}).join("\n"));
    impDownloadXlsxFromCsv(L.__up.csv,(S.store.name||"点食成金")+"-"+L.kindName+"-"+today()+".xlsx");
    toast("日志已导出 Excel，共 "+L.lrows.length+" 条")}
   else{
    L.__up.txt=((S.store.name||"")+" "+L.kindName+"（导出于 "
     +new Date().toLocaleString("zh-CN",{hour12:false})+"，共 "+L.lrows.length+" 条）\n"
     +L.lrows.map(function(r){
        return r.t+" ["+r.kind+"] "+(r.who?r.who+" ":"")+r.act
         +(r.detail?" · "+r.detail:"")}).join("\n"));
    if(L.act==="tool-log-copy")toolCopy(L.__up.txt,"日志已复制，共 "+L.lrows.length+" 条");
    else{download((S.store.name||"点食成金")+"-"+L.kindName+"-"+today()+".txt",
      L.__up.txt,"text/plain;charset=utf-8");
     toast("日志已导出 txt，共 "+L.lrows.length+" 条")}}
return null
}
function __fsh4841(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4842];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4844(L){
wxQuery(($("#wx-city")||{}).value);
return null
}
function __fsh4843(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4844];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleToolAct=Object.create(null);
__T_handleToolAct["tool-open"]=function(Lup,act,el,id){return __fsh4760(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-back"]=function(Lup,act,el,id){return __fsh4762(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot"]=function(Lup,act,el,id){return __fsh4764(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot-region"]=function(Lup,act,el,id){return __fsh4766(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot-del"]=function(Lup,act,el,id){return __fsh4768(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot-folder"]=function(Lup,act,el,id){return __fsh4770(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-shot-copy"]=function(Lup,act,el,id){return __fsh4772(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-remote-copy"]=function(Lup,act,el,id){return __fsh4774(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-ip-pick"]=function(Lup,act,el,id){return __fsh4776(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-ip-save"]=function(Lup,act,el,id){return __fsh4778(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-open-url"]=function(Lup,act,el,id){return __fsh4781(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-net-run"]=function(Lup,act,el,id){return __fsh4783(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-net-custom"]=function(Lup,act,el,id){return __fsh4785(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-net-copy"]=function(Lup,act,el,id){return __fsh4787(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-qr-preset"]=function(Lup,act,el,id){return __fsh4789(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-qr-make"]=function(Lup,act,el,id){return __fsh4791(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-qr-copy"]=function(Lup,act,el,id){return __fsh4793(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-qr-download"]=function(Lup,act,el,id){return __fsh4795(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-make"]=function(Lup,act,el,id){return __fsh4797(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-print"]=function(Lup,act,el,id){return __fsh4799(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-print-back"]=function(Lup,act,el,id){return __fsh4801(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-print-send"]=function(Lup,act,el,id){return __fsh4803(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-bar-download"]=function(Lup,act,el,id){return __fsh4805(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-new"]=function(Lup,act,el,id){return __fsh4807(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-note-open"]=function(Lup,act,el,id){return __fsh4809(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-save"]=function(Lup,act,el,id){return __fsh4811(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-print"]=function(Lup,act,el,id){return __fsh4813(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-print-back"]=function(Lup,act,el,id){return __fsh4815(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-print-send"]=function(Lup,act,el,id){return __fsh4817(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-copy"]=function(Lup,act,el,id){return __fsh4819(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-export"]=function(Lup,act,el,id){return __fsh4821(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-note-del"]=function(Lup,act,el,id){return __fsh4823(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-note-del-do"]=function(Lup,act,el,id){return __fsh4825(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-link-add"]=function(Lup,act,el,id){return __fsh4827(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-link-copy"]=function(Lup,act,el,id){return __fsh4829(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-link-del"]=function(Lup,act,el,id){return __fsh4831(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-disk-refresh"]=function(Lup,act,el,id){return __fsh4833(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-sys-copy"]=function(Lup,act,el,id){return __fsh4835(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-cache-clear"]=function(Lup,act,el,id){return __fsh4837(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-log-kind"]=function(Lup,act,el,id){return __fsh4839(Lup,this,arguments,act,el,id)};
__T_handleToolAct["tool-log-copy"]=function(Lup,act,el,id){return __fsh4841(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-wx-query"]=function(Lup,act,el,id){return __fsh4843(Lup,this,arguments,act,el,id)};__T_handleToolAct["tool-log-txt"]=__T_handleToolAct["tool-log-copy"];__T_handleToolAct["tool-log-csv"]=__T_handleToolAct["tool-log-copy"];
function handleToolAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleToolAct,L.act)?__T_handleToolAct[L.act]:__T_handleToolAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
document.addEventListener("click",function(e){
 var el=e.target.closest("[data-act]");if(!el)return;
 var act=el.getAttribute("data-act");
 if(/^(reserve|res)-/.test(act)
  &&["reserve-trial","reserve-pay","reserve-unlock","res-group","res-jump","res-alldates","res-rep-query","res-rep-range","res-rep-reset"].indexOf(act)<0
  &&typeof reserveAccess==="function"&&!reserveAccess()){
  e.stopPropagation();e.preventDefault();
  toast("预订是收费模块，先试用或解锁");return}
 if(_rolePreview&&/^(pay-|backup-|brand-|cloud-backup|db-backup|db-restore|save-conflict-force|app-quit-force|gap-save-pay)/.test(act)){
  e.stopPropagation();e.preventDefault();
  toast("职务预览中不能改支付/备份/品牌设置，退出预览后操作");return}
 var key=permActKey(act);
 if(!key)return;
 if(!permCan(key)){
  e.stopPropagation();e.preventDefault();
  toast("当前职务「"+currentRoleName()+"」没有这个权限，请店长在人员角色里勾选");
  try{secEvent("权限拦截",currentRoleName()+" 尝试 "+act)}catch(x){}}},true);
function salesManagers(){
 var names={};
 try{cxEnsure().people.forEach(function(p){
  var r=personRole(p);
  if(r&&r.name==="销售经理")names[p.name]=1;
  if(p.title==="销售经理")names[p.name]=1})}catch(e){}
 salesStaffList().forEach(function(n){names[n]=1});
 return Object.keys(names)}
function canManagePeople(){return !!currentGroup()||permCan("op_people")}
function staffRolesHtml(){
 var canP=canManagePeople();
 var roles=staffRolesEnsure();
 var h='<div class="card" id="staffRoles"><div class="row"><h3 style="margin:0">角色设置（职务默认权限，可再改）</h3><span class="grow"></span>'+bulkBtn("role")+'</div>'
  +'<p class="muted">'
  +"勾选即保存；"
  +"当前登录职务：<b>"+esc(currentRoleName())+"</b></p>"
  +'<div class="row"><input id="role-new-name" placeholder="自定义角色名，如 迎宾" '
  +'aria-label="自定义角色名"><button class="btn pri" data-act="role-add"'+(canP?"":" disabled")+'>＋ 新建自定义角色</button></div>';
 roles.forEach(function(r){
  h+='<div style="padding:16px 0;border-bottom:1px solid var(--line)">'
   +'<div class="row"><b style="font-size:17px">'+esc(r.name)+"</b>"
   +(r.builtin?'<span class="badge">职务默认</span>':'<span class="badge b-free">自定义</span>')
   +'<span class="muted">绑此角色 '
   +cxEnsure().people.filter(function(p){
      var pr=personRole(p);return pr&&pr.id===r.id}).length+" 人</span>"
   +'<span class="grow"></span>'
   +'<button class="btn" data-act="role-use" data-id="'+r.id+'"'+(canP?"":" disabled")+'>以此职务登录预览</button>'
   +(r.builtin?"":'<button class="mini red" data-act="role-del" data-id="'+r.id+'"'+(canP?"":" disabled")+'>删除角色</button>')
   +"</div>"
   +'<p class="muted" style="margin:10px 0 4px"><b>模块可见</b></p><div class="row" style="flex-wrap:wrap">'
   +PERM_MODULES.map(function(m){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-role-perm="'
      +r.id+'" data-k="mod_'+m[0]+'"'+(r.perms["mod_"+m[0]]?" checked":"")+(canP?"":" disabled")+"> "+m[1]+"</label>"}).join("")
   +'</div><p class="muted" style="margin:10px 0 4px"><b>操作权限</b></p><div class="row" style="flex-wrap:wrap">'
   +PERM_OPS.map(function(o){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-role-perm="'
      +r.id+'" data-k="op_'+o[0]+'"'+(r.perms["op_"+o[0]]?" checked":"")+(canP?"":" disabled")+"> "+o[1]+"</label>"}).join("")
   +'</div><p class="muted" style="margin:10px 0 4px"><b>折扣 · 抹零 · 赠菜 · 退菜 · 免单权限大小</b>（空=不限）</p>'
   +'<div class="row" style="flex-wrap:wrap">'
   +'<label class="muted">最低折扣% <input type="number" min="1" max="100" step="1" style="width:90px" data-role-limit="'+r.id+'" data-k="discMin" value="'+(((r.limits||{}).discMin)!=null?(r.limits||{}).discMin:"")+'" placeholder="80=8折" aria-label="'+esc(r.name)+' 最低折扣"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">折扣金额上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="discAmt" value="'+(((r.limits||{}).discAmt)!=null?(r.limits||{}).discAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 折扣金额上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">抹零上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="roundAmt" value="'+(((r.limits||{}).roundAmt)!=null?(r.limits||{}).roundAmt:"")+'" placeholder="0=不许抹零" aria-label="'+esc(r.name)+' 抹零上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">赠菜上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="giftAmt" value="'+(((r.limits||{}).giftAmt)!=null?(r.limits||{}).giftAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 赠菜上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">退菜上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="retAmt" value="'+(((r.limits||{}).retAmt)!=null?(r.limits||{}).retAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 退菜上限"'+(canP?"":" disabled")+'></label>'
   +'<label class="muted">免单上限/单 <input type="number" min="0" step="0.01" style="width:110px" data-role-limit="'+r.id+'" data-k="freeAmt" value="'+(((r.limits||{}).freeAmt)!=null?(r.limits||{}).freeAmt:"")+'" placeholder="空=不限" aria-label="'+esc(r.name)+' 免单上限"'+(canP?"":" disabled")+'></label>'
   +"</div></div>"});
 return h+"</div>"}
/* 人员工号:自动生成001/002…,可手动改,不能重复;旧人员自动补号 */
function empNoFmt(n){return n<1000?("00"+n).slice(-3):String(n)}
function empNoEnsure(people){
 if(!Array.isArray(people))return people;
 var used={},max=0;
 people.forEach(function(p){
  var v=String(p.empNo||"").trim();
  if(v&&!used[v]){used[v]=1;p.empNo=v;
   var n=parseInt(v.replace(/\D/g,""),10);if(n>max)max=n}
  else p.empNo=""});
 people.forEach(function(p){
  if(!p.empNo){do{max++}while(used[empNoFmt(max)]);
   p.empNo=empNoFmt(max);used[p.empNo]=1}});
 return people}
function nextEmpNo(people){
 empNoEnsure(people);
 var used={},max=0;
 (people||[]).forEach(function(p){used[p.empNo]=1;
  var n=parseInt(String(p.empNo).replace(/\D/g,""),10);if(n>max)max=n});
 do{max++}while(used[empNoFmt(max)]);
 return empNoFmt(max)}
function empNoByName(name){
 try{var p=cxEnsure().people.filter(function(x){return x.name===name})[0];
  return p&&p.empNo?p.empNo:""}catch(_e){return""}}
var grpPeopleQ="";
function __fsc105927(__fsL105926){
__fsL105926.opts=function opts(list,cur){
  var all=list.indexOf(cur)>=0?list:[cur].concat(list);
  return all.map(function(o){return '<option value="'+esc(o)+'"'
   +(o===cur?" selected":"")+">"+esc(o)+"</option>"}).join("")};
}
function __fsp105938(__fsL105926){return ('<div style="padding:14px 0;border-bottom:1px solid var(--line)">'
     +'<div class="row"><b style="font-size:16.5px">'+esc(__fsL105926.p.name)+'</b>'
     +'<span class="badge">工号 '+esc(__fsL105926.p.empNo||"")+'</span>'
     +(__fsL105926.p.admin?'<span class="badge b-free">管理员</span>':"")
     +(__fsL105926.p.disabled?'<span class="badge b-risk">已停用</span>':"")
     +'<span class="badge '+(__fsL105926.p.online?"b-free":"b-off")+'">'
     +(__fsL105926.p.online?"在线":"离线")+'</span>'
     +'<span class="muted">'+esc(__fsL105926.p.phone||"未留号码")+(__fsL105926.p.contact?" · "+esc(__fsL105926.p.contact):"")+'</span>'
     +'<span class="badge '+(__fsL105926.p.passHash?"b-free":"b-off")+'">'+(__fsL105926.p.passHash?"已设密码":"未设密码")+'</span><span class="grow"></span>'
     +(__fsL105926.p.id!=="me"?'<button class="btn" data-act="grp-person-disable" data-id="'+__fsL105926.p.id+'"'
       +(__fsL105926.__up.canPpl?"":" disabled")+'>'+(__fsL105926.p.disabled?"启用账号":"停用账号")+'</button>'
       +'<button class="btn" data-act="grp-person-del" data-id="'+__fsL105926.p.id+'"'
       +(__fsL105926.__up.canPpl?"":" disabled")+'>离职移除</button>':"")+"</div>"
     +'<div class="row" style="margin-top:10px">'
     +'<label class="muted">门店 <select data-grp-person-field="store" data-id="'+__fsL105926.p.id
     +'" aria-label="'+esc(__fsL105926.p.name)+' 所属门店"'+(__fsL105926.__up.canPpl?"":" disabled")+">"
     +__fsL105926.__up.opts(__fsL105926.__up.storeOpts,__fsL105926.p.store||__fsL105926.__up.hq)+"</select></label>"
     +'<label class="muted">部门 <select data-grp-person-field="dept" data-id="'+__fsL105926.p.id
     +'" aria-label="'+esc(__fsL105926.p.name)+' 部门"'+(__fsL105926.__up.canPpl?"":" disabled")+">"
     +__fsL105926.__up.opts(__fsL105926.__up.depts,__fsL105926.p.dept||"前厅")+"</select></label>"
     +'<label class="muted">职位 <select data-grp-person-field="title" data-id="'+__fsL105926.p.id
     +'" aria-label="'+esc(__fsL105926.p.name)+' 职位"'+(__fsL105926.__up.canPpl?"":" disabled")+">"
     +__fsL105926.__up.opts(__fsL105926.__up.titles,__fsL105926.p.title||"服务员")+"</select></label>"
     +'<label class="muted">绑定角色 <select data-grp-person-role="'+__fsL105926.p.id
     +'" aria-label="'+esc(__fsL105926.p.name)+' 绑定角色"'+((__fsL105926.__up.c.logged||canManagePeople())?"":" disabled")+'>'
     +'<option value="">按职位</option>'
     +staffRolesEnsure().map(function(r){
       return '<option value="'+r.id+'"'
        +((__fsL105926.p.roleId===r.id)?" selected":"")+">"+esc(r.name)+"</option>"}).join("")
     +"</select></label>"
     +'<label class="switch" style="padding:0"><input type="checkbox" data-grp-person-admin="'
     +__fsL105926.p.id+'" aria-label="'+esc(__fsL105926.p.name)+' 管理员"'+(__fsL105926.p.admin?" checked":"")
     +(__fsL105926.__up.c.logged&&__fsL105926.p.id!=="me"?"":" disabled")+'> 管理员</label>'
     +'</div><div class="row" style="margin-top:10px;flex-wrap:wrap">'
     +'<label class="muted">工号 <input data-grp-person-field="empNo" data-id="'+__fsL105926.p.id+'" value="'+esc(__fsL105926.p.empNo||"")+'" aria-label="'+esc(__fsL105926.p.name)+' 工号" style="width:90px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">手机号 <input type="tel" data-grp-person-field="phone" data-id="'+__fsL105926.p.id+'" value="'+esc(__fsL105926.p.phone||"")+'" placeholder="登录号码" aria-label="'+esc(__fsL105926.p.name)+' 手机号" style="width:150px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">联系方式 <input data-grp-person-field="contact" data-id="'+__fsL105926.p.id+'" value="'+esc(__fsL105926.p.contact||"")+'" placeholder="微信/备用电话" aria-label="'+esc(__fsL105926.p.name)+' 联系方式" style="width:170px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">登录密码 <input type="password" data-grp-person-pass="'+__fsL105926.p.id+'" placeholder="'+(__fsL105926.p.passHash?"输新密码改，空=不改":"设密码，至少6位")+'" aria-label="'+esc(__fsL105926.p.name)+' 登录密码" style="width:180px" autocomplete="new-password"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">KDS划单密码 <input type="password" data-grp-person-field="kdsPin" data-id="'+__fsL105926.p.id+'" value="" placeholder="'+(__fsL105926.p.kdsPinSet?"已设，输新密码改（至少4位），输清空取消":"设密码才能登录KDS（至少4位）")+'" aria-label="'+esc(__fsL105926.p.name)+' KDS划单密码" style="width:190px" autocomplete="new-password"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">负责区域 <input data-grp-person-field="waiterAreasText" data-id="'+__fsL105926.p.id+'" value="'+esc((__fsL105926.p.waiterAreas||[]).join("、"))+'" placeholder="空=全店，如 A区、B区" aria-label="'+esc(__fsL105926.p.name)+' 负责区域" style="width:170px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">负责桌台 <input data-grp-person-field="waiterTablesText" data-id="'+__fsL105926.p.id+'" value="'+esc((__fsL105926.p.waiterTables||[]).join("、"))+'" placeholder="空=不限，如 A1、A2" aria-label="'+esc(__fsL105926.p.name)+' 负责桌台" style="width:190px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">最低折扣% <input type="number" min="1" max="100" data-grp-person-field="discMin" data-id="'+__fsL105926.p.id+'" value="'+(__fsL105926.p.discMin!=null?__fsL105926.p.discMin:"")+'" placeholder="80=8折，空=按角色" aria-label="'+esc(__fsL105926.p.name)+' 最低折扣" style="width:130px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">折扣上限/单 <input type="number" min="0" step="0.01" data-grp-person-field="discAmt" data-id="'+__fsL105926.p.id+'" value="'+(__fsL105926.p.discAmt!=null?__fsL105926.p.discAmt:"")+'" placeholder="空=按角色" aria-label="'+esc(__fsL105926.p.name)+' 折扣金额上限" style="width:120px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'<label class="muted">抹零上限/单 <input type="number" min="0" step="0.01" data-grp-person-field="roundAmt" data-id="'+__fsL105926.p.id+'" value="'+(__fsL105926.p.roundAmt!=null?__fsL105926.p.roundAmt:"")+'" placeholder="0=不许抹零" aria-label="'+esc(__fsL105926.p.name)+' 抹零上限" style="width:120px"'+(__fsL105926.__up.canPpl?"":" disabled")+'></label>'
     +'</div><details style="margin-top:8px"><summary class="muted" style="cursor:pointer">选负责桌台（勾选多选，空=不限）')}
function __fsp105939(__fsL105926){return ((__fsL105926.p.waiterTables||[]).length?"："+esc((__fsL105926.p.waiterTables||[]).join("、")):"")}
function __fsp105937(__fsL105926){return ((__fsp105938(__fsL105926) + __fsp105939(__fsL105926)))}
function __fsp105936(__fsL105926){return ((__fsp105937(__fsL105926) + ('</summary>')))}
function __fsp105935(__fsL105926){return ((__fsp105936(__fsL105926) + ('<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">')))}
function __fsp105940(__fsL105926){return ((S.tables||[]).length?(S.tables||[]).map(function(tb){
        return '<label class="switch" style="padding:4px 8px"><input type="checkbox" data-grp-person-table="'+__fsL105926.p.id+'" value="'+esc(tb.name)+'" aria-label="'+esc(__fsL105926.p.name)+' 负责桌台 '+esc(tb.name)+'"'+(((__fsL105926.p.waiterTables||[]).indexOf(tb.name)>=0)?" checked":"")+(__fsL105926.__up.canPpl?"":" disabled")+'> '+esc(tb.name)+'</label>'}).join("")
       :'<span class="muted">暂无桌台，先在桌台设置里建桌，或在上面输入桌号</span>')}
function __fsp105934(__fsL105926){return ((__fsp105935(__fsL105926) + __fsp105940(__fsL105926)))}
function __fsc105941(__fsL105926){
return {__r:1,v:((__fsp105934(__fsL105926) + ("</div></details></div>")))};
}
function __fsd105933(Lup,__this,__args,p){var __fsL105926={__up:Lup,__this:__this,__args:__args};__fsL105926.p=p;var __hs=[__fsc105941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105926);if(__o&&__o.__r)return __o.v}}
function __fsp105932(__fsL105926){return (function (p){return __fsd105933(__fsL105926,this,arguments,p)})}
function __fsp105931(__fsL105926){return ((__fsL105926.people).map(__fsp105932(__fsL105926)))}
function __fsp105930(__fsL105926){return (__fsp105931(__fsL105926).join(("")))}
function __fsp105929(__fsL105926){return ((('<div class="card"><div class="row"><h3 style="margin:0">人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）</h3><span class="grow"></span>'
  +'<input id="grp-people-q" placeholder="搜姓名 / 工号 / 手机号" aria-label="搜人员" value="'+esc(grpPeopleQ)+'" style="width:200px">'
  +'<button class="btn" data-act="grp-people-search">搜索</button>'
  +'<button class="btn" data-act="go" data-v="security">安全防护</button>'
  +bulkBtn("people")+'</div>'
  +(__fsL105926.people.length?"":'<p class="muted">没找到人员，换个姓名或工号搜</p>')) + __fsp105930(__fsL105926)))}
function __fsp105928(__fsL105926){return ((__fsp105929(__fsL105926) + ('<div class="row" style="margin-top:14px"><button class="btn big" data-act="go" data-v="chat">通讯中心（群聊 / 考勤 / 审批 / 排班）</button></div></div>')))}
function __fsc105942(__fsL105926){
__fsL105926.comm=(cxEnsure());
__fsL105926._curRec=((S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]);
__fsL105926._curName=(__fsL105926._curRec?(__fsL105926._curRec.storeName||"本店"):(S.store.name||"本店"));
__fsL105926.own=(__fsL105926.c.own.length?__fsL105926.c.own:[{storeName:__fsL105926._curName}]);
__fsL105926.hq=(__fsL105926.c.g?__fsL105926.c.g.name+"总部":__fsL105926._curName);
empNoEnsure(__fsL105926.comm.people);
__fsL105926.canPpl=(__fsL105926.c.logged||canManagePeople());
__fsL105926.people=(__fsL105926.comm.people.filter(function(p){return __fsL105926.c.logged
  ?(p.store===__fsL105926.hq||!p.store||__fsL105926.own.some(function(x){return x.storeName===p.store}))
  :(p.store===__fsL105926._curName||!p.store||p.id==="me")}));
__fsL105926._pq=(grpPeopleQ.trim());
}
function __fsc105943(__fsL105926){
if(__fsL105926._pq)__fsL105926.people=__fsL105926.people.filter(function(p){
  return p.name.indexOf(__fsL105926._pq)>=0||String(p.empNo||"").indexOf(__fsL105926._pq)>=0
   ||String(p.phone||"").indexOf(__fsL105926._pq)>=0});
__fsL105926.storeOpts=(__fsL105926.c.logged?[__fsL105926.hq].concat(__fsL105926.own.map(function(x){return x.storeName})
   .filter(function(x){return x!==__fsL105926.hq})):[__fsL105926._curName]);
__fsL105926.titles=(["运营总监","店长","收银","服务员","后厨","库管","财务","销售经理","前厅主管","后厨主管","厨师","采购经理","财务主管"]);
__fsL105926.depts=(["集团总部","门店管理","前厅","后厨","财务部","供应链部"]);
__fsL105926.adminN=(__fsL105926.people.filter(function(p){return p.admin}).length);
__fsL105926.h=('<div class="kpi">'
  +'<div class="card"><div class="l">集团人员</div><div class="v">'+__fsL105926.people.length
  +' 人</div><div class="s">'+(__fsL105926.c.g?"总部 + ":"本店 ")+__fsL105926.own.length+' 家门店</div></div>'
  +'<div class="card"><div class="l">管理员</div><div class="v">'+__fsL105926.adminN+' 人</div></div>'
  +'<div class="card"><div class="l">在线</div><div class="v">'
  +__fsL105926.people.filter(function(p){return p.online}).length+' 人</div></div></div>');
__fsL105926.h+='<div class="card"><h3>添加人员</h3><div class="row">'
  +'<input id="grp-p-name" placeholder="姓名" aria-label="人员姓名" style="width:150px">'
  +'<input id="grp-p-empno" placeholder="工号" aria-label="人员工号" value="'
  +nextEmpNo(__fsL105926.comm.people)+'" style="width:90px">'
  +'<select id="grp-p-store" aria-label="所属门店">'+__fsL105926.opts(__fsL105926.storeOpts,__fsL105926.c.logged?__fsL105926.hq:__fsL105926._curName)+"</select>"
  +'<select id="grp-p-dept" aria-label="部门">'+__fsL105926.opts(__fsL105926.depts,"前厅")+"</select>"
  +'<select id="grp-p-title" aria-label="职位">'+__fsL105926.opts(__fsL105926.titles,"服务员")+"</select>"
  +'<select id="grp-p-role" aria-label="绑定角色">'
  +staffRolesEnsure().map(function(r){
    return '<option value="'+r.id+'"'+(r.name==="服务员"?" selected":"")+'>角色：'+esc(r.name)+"</option>"}).join("")+"</select>"
  +'<input id="grp-p-phone" type="tel" placeholder="手机号（登录号码）" aria-label="人员手机号" style="width:170px">'
  +'<input id="grp-p-contact" placeholder="联系方式（微信/备用电话）" aria-label="人员联系方式" style="width:190px">'
  +'<input id="grp-p-pass" type="password" placeholder="登录密码（至少6位）" aria-label="人员登录密码" style="width:170px" autocomplete="new-password">'
  +'<input id="grp-p-discmin" type="number" min="1" max="100" placeholder="最低折扣% 80=8折" aria-label="最低折扣" style="width:150px">'
  +'<input id="grp-p-discamt" type="number" min="0" step="0.01" placeholder="折扣上限/单" aria-label="折扣金额上限" style="width:140px">'
  +'<input id="grp-p-roundamt" type="number" min="0" step="0.01" placeholder="抹零上限/单" aria-label="抹零上限" style="width:140px">'
  +'<input id="grp-p-waitertables" placeholder="负责桌台 空=不限，如 A1、A2" aria-label="负责桌台" style="width:210px">'
  +'<button class="btn pri big" data-act="grp-person-add"'+(__fsL105926.canPpl?"":" disabled")
  +'>＋ 添加人员</button></div>'
  +(__fsL105926.canPpl?"":'<p class="muted">当前职务没有人员管理权限，请老板在角色权限里勾选</p>')+"</div>";
void((__fsL105926.h += __fsp105928(__fsL105926)));
__fsL105926.h+=staffRolesHtml();
return {__r:1,v:(__fsL105926.h)};
}
function grpPeopleHtml(c,st){var __fsL105926={__this:this,__args:arguments};__fsL105926.c=c;__fsL105926.st=st;var __hs=[__fsc105927,__fsc105942,__fsc105943];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105926);if(__o&&__o.__r)return __o.v}}
/* 集团组织/下发/巡检/结算：借鉴奥琦玮组织中心、客如云三层管控、哗啦啦集团菜谱发布 */
function grpOps(){if(!S.groupOps||typeof S.groupOps!=="object")S.groupOps={};
 var o=S.groupOps;
 if(!Array.isArray(o.regions))o.regions=["总部直管"];
 if(!Array.isArray(o.brands))o.brands=[];
 if(!o.storeMeta||typeof o.storeMeta!=="object")o.storeMeta={};
 if(!Array.isArray(o.publish))o.publish=[];
 if(!Array.isArray(o.inspect))o.inspect=[];
 if(!o.alert)o.alert={returnRate:3,giftRate:2,voidCount:3,expireDays:30};
 if(!o.settle)o.settle={brandRate:3,supplyRate:0,profitRate:0,approveAmt:5000};
 if(!Array.isArray(o.settlements))o.settlements=[];
 return o}
function __fsc105945(__fsL105944){
S._grpLockDefaultFix=1;
Object.keys(__fsL105944.o.storeMeta).forEach(function(k){var m=__fsL105944.o.storeMeta[k];
   if(m&&m.control!=="强管控"&&m.locks&&m.locks.menu&&m.locks.price&&m.locks.member
    &&!m.locks.activity&&!m.locks.cashier&&!m.locks.stock)
    m.locks={menu:false,price:false,member:false,activity:false,cashier:false,stock:false}});
}
function __fsc105946(__fsL105944){
(S.groups||[]).forEach(function(g){
   if(g.sync&&g.sync.menu&&g.sync.marketing&&g.sync.member&&!g.sync.stock){
    g.sync.menu=false;g.sync.marketing=false}})
}
function __fsc105948(__fsL105944){
__fsL105944.o=(grpOps());
if(!__fsL105944.o.storeMeta[__fsL105944.x.id])__fsL105944.o.storeMeta[__fsL105944.x.id]=
 {brand:"",region:"总部直管",kind:"直营",control:"标准管控",area:0,address:"",manager:"",
  locks:{menu:false,price:false,member:false,activity:false,cashier:false,stock:false}};
if(!S._grpLockDefaultFix){var __fso105947=__fsc105945(__fsL105944);if(!__fso105947)__fso105947=__fsc105946(__fsL105944);if(__fso105947&&(__fso105947.__r||__fso105947.__b||__fso105947.__c))return __fso105947;}
return {__r:1,v:(__fsL105944.o.storeMeta[__fsL105944.x.id])};
}
function grpMeta(x){var __fsL105944={__this:this,__args:arguments};__fsL105944.x=x;var __hs=[__fsc105948];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105944);if(__o&&__o.__r)return __o.v}}
var GRP_LOCK_ACTS={
 menu:/^(dish-add|dish-edit|dish-save|dish-del|cat-add|cat-rename|cat-del|recipe-add|recipe-del|cc-save|cc-clear)$/,
 price:/^(batch-price|batch-price-do|member-price-save|member-price-batch|dl-dish-price|price-params-save)$/,
 member:/^(member-rule-save|member-add|member-del-do|member-balance-adjust-do|member-points-adjust-do)$/,
 activity:/^(promo-add|promo-edit|promo-del|promo-toggle|coupon-add|coupon-edit|coupon-del|coupon-toggle)$/,
 cashier:/^(pay-save|pay-add|pay-del|pay-edit-save|pay-gateway-save|printer-add|printer-del|printer-edit-save|ticket-field-up|ticket-field-down)$/,
 stock:/^(stock-add|stock-edit|stock-edit-do|stock-del|stock-move|stock-move-do|stock-loss-do|stock-rules-save|po-save|po-approve|cnt-submit|cnt-approve|stk2-doc-save|stk2-doc-del|cc-save)$/};
var GRP_LOCK_NAME={menu:"菜单",price:"价格",member:"会员",activity:"活动",
 cashier:"收银设置",stock:"库存采购"};
function __fsc105950(__fsL105949){
if(typeof currentGroup==="function"&&currentGroup())return {__r:1,v:(null)};
__fsL105949.rec=((S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]);
if(!__fsL105949.rec||!__fsL105949.rec.groupId)return {__r:1,v:(null)};
__fsL105949.locks=(Object.assign({},grpMeta(__fsL105949.rec).locks||{}));
__fsL105949.g=((S.groups||[]).filter(function(x){return x.id===__fsL105949.rec.groupId})[0]);
__fsL105949.syncLock=({menu:"menu",marketing:"activity",stock:"stock"});
}
function __fsc105951(__fsL105949){
Object.keys(__fsL105949.syncLock).forEach(function(k){
  if(__fsL105949.g&&__fsL105949.g.sync&&__fsL105949.g.sync[k]===true){
   var sel=__fsL105949.g.syncStores&&__fsL105949.g.syncStores[k];
   if(!Array.isArray(sel)||sel.indexOf(__fsL105949.rec.id)>=0)__fsL105949.locks[__fsL105949.syncLock[k]]=true}});
for(__fsL105949.k in GRP_LOCK_ACTS)
  if(__fsL105949.locks[__fsL105949.k]&&GRP_LOCK_ACTS[__fsL105949.k].test(__fsL105949.act))return {__r:1,v:(__fsL105949.k)};
return {__r:1,v:(null)};
}
function grpLockBlocked(act){var __fsL105949={__this:this,__args:arguments};__fsL105949.act=act;var __hs=[__fsc105950,__fsc105951];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105949);if(__o&&__o.__r)return __o.v}}
var GRP_PUB_SRC={"集团菜谱":["recipes"],"菜单价格":["dishes","cats"],
 "营销活动":["promos","coupons","memberPromos"],"会员政策":["memberRules","memberLevels"],
 "收银设置":["payCfg","ticketCfg","settings"],"外卖规则":["delivery"],
 "财务科目":["financeExtra"],"供应链价格":["suppliers"]};
var GRP_PUB_KEYNAME={recipes:"菜谱",dishes:"菜品",cats:"菜品分类",promos:"活动",
 coupons:"优惠券",memberPromos:"会员活动",memberRules:"会员规则",memberLevels:"会员等级",
 payCfg:"支付设置",ticketCfg:"小票设置",settings:"系统设置",delivery:"外卖规则",
 financeExtra:"财务科目",suppliers:"供应商"};
function grpClone(x){return x==null?x:JSON.parse(JSON.stringify(x))}
function grpPubSnapshot(kind){var out={};
 (GRP_PUB_SRC[kind]||[]).forEach(function(k){out[k]=grpClone(S[k])});return out}
function grpPubSummary(job){
 if(!job.payload)return "旧记录无内容，未应用";
 return Object.keys(job.payload).map(function(k){
  var v=job.payload[k];
  return (GRP_PUB_KEYNAME[k]||k)+(Array.isArray(v)?" "+v.length+" 条":"")}).join("、")}
function grpPubMerge(cur,inc,mode){
 if(!Array.isArray(cur)||!Array.isArray(inc))
  return mode==="合并·忽略同名"&&cur!=null?cur:grpClone(inc);
 if(mode==="完全替换")return grpClone(inc);
 var key=function(x){return x&&typeof x==="object"?(x.id||x.name):x};
 var seen={};cur.forEach(function(x){seen[key(x)]=1});
 var out=cur.map(function(x){
  var hit=inc.filter(function(y){return key(y)===key(x)})[0];
  return hit&&mode==="合并·覆盖同名"?grpClone(hit):x});
 inc.forEach(function(y){if(!seen[key(y)])out.push(grpClone(y))});
 return out}
function grpPubApply(job){
 var changed=0;job.before={};
 Object.keys(job.payload||{}).forEach(function(k){
  job.before[k]=grpClone(S[k]);
  var next=grpPubMerge(S[k],job.payload[k],job.mode);
  if(JSON.stringify(next)!==JSON.stringify(S[k]))changed++;
  S[k]=next});
 job.appliedAt=new Date().toLocaleString("zh-CN",{hour12:false});return changed}
function grpPubRollback(job){
 var skipped=[];
 Object.keys(job.before||{}).forEach(function(k){
  var applied=grpPubMerge(job.before[k],(job.payload||{})[k],job.mode);
  if(JSON.stringify(S[k])===JSON.stringify(applied))S[k]=grpClone(job.before[k]);
  else skipped.push(GRP_PUB_KEYNAME[k]||k)});
 return skipped}
function grpPubTick(){
 if(typeof S==="undefined"||!S||!S.groupOps)return;
 var o=grpOps(),dirty=false;
 o.publish.forEach(function(p){
  if(p.status!=="待生效"||!p.at)return;
  if(new Date(p.at.replace(" ","T"))>new Date())return;
  var cur=(p.targets||[]).filter(function(t){return t.id===S.currentStoreId})[0];
  if(cur&&p.payload){grpPubApply(p);cur.state="已生效（本机）"}
  (p.targets||[]).forEach(function(t){
   if(t.id!==S.currentStoreId)t.state="待门店同步（无回执）"});
  p.status="已下发";dirty=true;
  log("集团下发",p.kind+" "+p.name+" 到时生效（本机）")});
 if(dirty){save();if(view==="group")render()}}
function grpOpts(list,cur){var all=list.indexOf(cur)>=0?list:[cur].concat(list);
 return all.map(function(v){return '<option value="'+esc(v)+'"'+(v===cur?" selected":"")+">"+esc(v)+"</option>"}).join("")}
function grpOrgHtml(c,st){var o=grpOps();var brands=o.brands.slice();
 c.own.forEach(function(x){var b=grpMeta(x).brand;if(b&&brands.indexOf(b)<0)brands.push(b)});
 if(!brands.length)brands=[c.g?c.g.name:"主品牌"];
 var dis=c.logged?"":" disabled";
 var h='<div class="kpi"><div class="card"><div class="l">组织层级</div><div class="v" style="font-size:20px">总部 → 区域 → 品牌 → 门店</div></div>'
  +'<div class="card"><div class="l">区域</div><div class="v">'+o.regions.length+' 个</div></div>'
  +'<div class="card"><div class="l">品牌</div><div class="v">'+brands.length+' 个</div></div>'
  +'<div class="card"><div class="l">直营 / 加盟</div><div class="v">'
  +c.own.filter(function(x){return grpMeta(x).kind==="直营"}).length+" / "
  +c.own.filter(function(x){return grpMeta(x).kind!=="直营"}).length+'</div></div></div>';
 h+='<div class="card"><h3>区域与品牌</h3><div class="row">'
  +'<input id="grp-region-new" placeholder="新区域，如：辽宁区" aria-label="新区域"'+dis+'>'
  +'<button class="btn pri" data-act="grp-region-add"'+dis+'>添加区域</button>'
  +'<input id="grp-brand-new" placeholder="新品牌" aria-label="新品牌"'+dis+'>'
  +'<button class="btn pri" data-act="grp-brand-add"'+dis+'>添加品牌</button></div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'+o.regions.map(function(r){
   return '<span class="badge b-free">'+esc(r)+'</span><button class="btn" data-act="grp-region-del" data-v="'+esc(r)+'"'+dis+'>删</button>'}).join("")
  +brands.map(function(b){return '<span class="badge">'+esc(b)+'</span><button class="btn" data-act="grp-brand-del" data-v="'+esc(b)+'"'+dis+'>删</button>'}).join("")
  +'</div></div>';
 h+='<div class="card"><h3>门店档案与管控力度</h3>'
  +(c.own.length?c.own.map(function(x){var m=grpMeta(x);
   return '<div style="padding:14px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow" style="font-size:16.5px">'+esc(x.storeName)+'</b>'
   +'<span class="badge '+(storeState(x)==="active"?"b-free":"b-res")+'">'+(storeState(x)==="active"?"营业中":storeState(x)==="expired"?"已到期":"已停用")+'</span>'
   +'<span class="muted">到期 '+esc(x.expire||"—")+'</span></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +'<label class="muted">品牌 <select data-grp-meta="brand" data-id="'+x.id+'"'+dis+'>'+grpOpts(brands,m.brand||brands[0])+'</select></label>'
   +'<label class="muted">区域 <select data-grp-meta="region" data-id="'+x.id+'"'+dis+'>'+grpOpts(o.regions,m.region)+'</select></label>'
   +'<label class="muted">类型 <select data-grp-meta="kind" data-id="'+x.id+'"'+dis+'>'+grpOpts(["直营","加盟","联营"],m.kind)+'</select></label>'
   +'<label class="muted">管控 <select data-grp-meta="control" data-id="'+x.id+'"'+dis+'>'+grpOpts(["强管控","标准管控","弱管控"],m.control)+'</select></label>'
   +'<label class="muted">面积㎡ <input type="number" min="0" data-grp-meta="area" data-id="'+x.id+'" value="'+(m.area||"")+'" style="width:90px"'+dis+'></label>'
   +'<label class="muted">店长 <input data-grp-meta="manager" data-id="'+x.id+'" value="'+esc(m.manager||"")+'" style="width:110px"'+dis+'></label>'
   +'<label class="muted">地址 <input data-grp-meta="address" data-id="'+x.id+'" value="'+esc(m.address||"")+'" style="width:220px"'+dis+'></label></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><span class="muted">总部锁定：</span>'
   +[["menu","菜单"],["price","价格"],["member","会员"],["activity","活动"],["cashier","收银设置"],["stock","库存采购"]].map(function(k){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-lock="'+k[0]+'" data-id="'+x.id+'"'+(m.locks[k[0]]?" checked":"")+dis+'> '+k[1]+'</label>'}).join("")
   +'</div></div>'}).join(""):'<p class="muted">暂无门店</p>')+'</div>';
 return h}
function grpPublishHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled";
 var kinds=["集团菜谱","菜单价格","营销活动","会员政策","收银设置","外卖规则","财务科目","供应链价格"];
 var h='<div class="card"><h3>新建下发</h3><div class="row" style="flex-wrap:wrap">'
  +'<select id="grp-pub-kind" aria-label="下发类型"'+dis+'>'+grpOpts(kinds,kinds[0])+'</select>'
  +'<input id="grp-pub-name" placeholder="下发名称，如：冬季菜单" aria-label="下发名称" class="grow"'+dis+'>'
  +'<select id="grp-pub-mode" aria-label="发布方式"'+dis+'>'+grpOpts(["合并·覆盖同名","合并·忽略同名","完全替换"],"合并·覆盖同名")+'</select>'
  +'<label class="muted">生效 <input id="grp-pub-at" type="datetime-local" aria-label="生效时间"'+dis+'></label>'
  +'<button class="btn pri big" data-act="grp-publish-create"'+dis+'>下发到勾选门店</button></div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap"><span class="muted">目标门店：</span>'
  +c.own.map(function(x){return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-pub-store value="'+x.id+'" checked'+dis+'> '+esc(x.storeName)+'</label>'}).join("")
  +'</div><p class="muted">下发内容为当前本机数据快照；当前门店立即应用（可取消回滚），其他门店待同步，联网回执前不算到店。</p></div>';
 h+='<div class="card"><h3>下发记录（'+o.publish.length+'）</h3>'
  +(o.publish.length?o.publish.map(function(p){
   return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow">'+esc(p.kind)+" · "+esc(p.name)+'</b>'
   +'<span class="badge '+(p.status==="已取消"?"b-off":p.status==="待生效"?"b-res":"b-free")+'">'+esc(p.status)+'</span>'
   +'<span class="muted">'+esc(p.mode)+" · "+esc(p.at||"立即")+" · "+esc(p.createdAt)+'</span>'
   +(p.status!=="已取消"?'<button class="btn" data-act="grp-publish-retry" data-id="'+p.id+'"'+dis+'>重新下发</button>'
     +'<button class="btn danger" data-act="grp-publish-cancel" data-id="'+p.id+'"'+dis+'>取消</button>':"")
   +'</div><div class="muted" style="margin-top:6px">内容：'+esc(grpPubSummary(p))+'</div>'
   +'<div class="row" style="margin-top:8px;flex-wrap:wrap">'
   +(p.targets||[]).map(function(t){return '<span class="badge '+(String(t.state).indexOf("已生效")===0?"b-free":"b-res")+'">'+esc(t.name)+"："+esc(t.state)+'</span>'}).join("")
   +'</div></div>'}).join(""):'<p class="muted">暂无下发记录</p>')+'</div>';
 return h}
function __fsc105953(__fsL105952){
__fsL105952.o=(grpOps());__fsL105952.out=([]);
__fsL105952.tb=((S.bills||[]).filter(function(b){return billBizDate(b)===bizToday()}));
__fsL105952.rev=(__fsL105952.tb.filter(function(b){return !b.voided}).reduce(function(s,b){return s+(b.paid||0)},0));
__fsL105952.ret=(0);__fsL105952.gift=(0);
__fsL105952.tb.forEach(function(b){(b.items||[]).forEach(function(i){
  if(i.status==="returned")__fsL105952.ret+=(i.price||0)*(i.qty||0);
  if(isGiftItem(i))__fsL105952.gift+=(i.price||0)*(i.qty||0)})});
__fsL105952.voids=(__fsL105952.tb.filter(function(b){return b.voided}).length);
if(__fsL105952.rev>0&&__fsL105952.ret/__fsL105952.rev*100>__fsL105952.o.alert.returnRate)__fsL105952.out.push(["退菜偏高","退菜 "+money(__fsL105952.ret)+"，占营收 "+(__fsL105952.ret/__fsL105952.rev*100).toFixed(1)+"%"]);
}
function __fsc105954(__fsL105952){
if(__fsL105952.rev>0&&__fsL105952.gift/__fsL105952.rev*100>__fsL105952.o.alert.giftRate)__fsL105952.out.push(["赠菜偏高","赠菜 "+money(__fsL105952.gift)+"，占营收 "+(__fsL105952.gift/__fsL105952.rev*100).toFixed(1)+"%"]);
if(__fsL105952.voids>__fsL105952.o.alert.voidCount)__fsL105952.out.push(["退单偏多","今日退单 "+__fsL105952.voids+" 单"]);
if(__fsL105952.st.low.length)__fsL105952.out.push(["低库存",__fsL105952.st.low.length+" 项低于预警线"]);
if(__fsL105952.st.soldout.length)__fsL105952.out.push(["已沽清",__fsL105952.st.soldout.length+" 道菜沽清"]);
__fsL105952.c.own.forEach(function(x){if(x.expire){var d=Math.ceil((new Date(x.expire)-new Date(today()))/86400000);
  if(d<=__fsL105952.o.alert.expireDays)__fsL105952.out.push(["到期提醒",x.storeName+(d<0?" 已到期":" 还有 "+d+" 天到期")])}});
return {__r:1,v:({out:__fsL105952.out,ret:__fsL105952.ret,gift:__fsL105952.gift,voids:__fsL105952.voids,rev:__fsL105952.rev})};
}
function grpAnomalies(c,st){var __fsL105952={__this:this,__args:arguments};__fsL105952.c=c;__fsL105952.st=st;var __hs=[__fsc105953,__fsc105954];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105952);if(__o&&__o.__r)return __o.v}}
function grpInspectHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled",an=grpAnomalies(c,st);
 var items=["食品安全","前厅服务","后厨出品","卫生清洁","设备运行","库存效期","收银规范","会员活动执行"];
 var h='<div class="kpi"><div class="card"><div class="l">经营异动</div><div class="v">'+an.out.length+' 项</div><div class="s">退菜 '+money(an.ret)+" · 赠菜 "+money(an.gift)+" · 退单 "+an.voids+' 单</div></div>'
  +'<div class="card"><div class="l">巡检任务</div><div class="v">'+o.inspect.filter(function(x){return x.status!=="已完成"}).length+' 个待办</div></div>'
  +'<div class="card"><div class="l">门店健康</div><div class="v">'+(an.out.length?"需关注":"正常")+'</div><div class="s">人效/坪效/品效见集团报表诊断</div></div></div>';
 h+='<div class="card"><h3>异动预警</h3>'+(an.out.length?an.out.map(function(x){
   return '<div class="row" style="margin-bottom:10px"><span class="badge b-busy">'+esc(x[0])+'</span><span class="grow">'+esc(x[1])+'</span></div>'}).join("")
  :'<p class="muted">暂无超过阈值的异动</p>')
  +'<div class="row" style="flex-wrap:wrap"><label class="muted">退菜率% <input id="grp-al-ret" type="number" step="0.1" value="'+o.alert.returnRate+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">赠菜率% <input id="grp-al-gift" type="number" step="0.1" value="'+o.alert.giftRate+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">退单数 <input id="grp-al-void" type="number" value="'+o.alert.voidCount+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">到期提醒天 <input id="grp-al-exp" type="number" value="'+o.alert.expireDays+'" style="width:80px"'+dis+'></label>'
  +'<button class="btn pri" data-act="grp-alert-save"'+dis+'>保存阈值</button></div></div>';
 h+='<div class="card"><h3>新建巡检</h3><div class="row" style="flex-wrap:wrap">'
  +'<select id="grp-ins-store" aria-label="巡检门店"'+dis+'>'+c.own.map(function(x){return '<option value="'+x.id+'">'+esc(x.storeName)+'</option>'}).join("")+'</select>'
  +'<input id="grp-ins-name" placeholder="巡检名称，如：月度巡检" aria-label="巡检名称" class="grow"'+dis+'>'
  +'<input id="grp-ins-due" type="date" aria-label="整改期限"'+dis+'>'
  +'<button class="btn pri big" data-act="grp-inspect-create"'+dis+'>派发巡检</button></div>'
  +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'+items.map(function(i){
   return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-ins-item value="'+i+'" checked'+dis+'> '+i+'</label>'}).join("")+'</div></div>';
 h+='<div class="card"><h3>巡检与整改（'+o.inspect.length+'）</h3>'
  +(o.inspect.length?o.inspect.map(function(x){
   return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow">'+esc(x.storeName)+" · "+esc(x.name)+'</b>'
   +'<span class="badge '+(x.status==="已完成"?"b-free":x.status==="待整改"?"b-busy":"b-res")+'">'+esc(x.status)+'</span>'
   +'<span class="muted">期限 '+esc(x.due||"—")+" · "+esc(x.createdAt)+'</span></div>'
   +'<div class="muted" style="margin:8px 0">'+(x.items||[]).map(esc).join("、")+(x.note?" · 整改："+esc(x.note):"")+'</div>'
   +(x.status!=="已完成"?'<div class="row"><input id="grp-ins-note-'+x.id+'" placeholder="整改说明" aria-label="整改说明" class="grow"'+dis+'>'
     +'<button class="btn" data-act="grp-inspect-rectify" data-id="'+x.id+'"'+dis+'>提交整改</button>'
     +'<button class="btn pri" data-act="grp-inspect-done" data-id="'+x.id+'"'+dis+'>验收完成</button></div>':"")
   +'</div>'}).join(""):'<p class="muted">暂无巡检任务</p>')+'</div>';
 return h}
function grpSettleRev(mon,storeId){
 var end=mon+"-31",cap=today()<end?today():end,has=false,rev=0;
 (S.bills||[]).forEach(function(b){
  var sid=b.storeId||S.currentStoreId;
  if(sid!==storeId||b.voided)return;
  var d=billBizDate(b);if(d<mon+"-01"||d>cap)return;
  has=true;rev+=b.paid||0});
 return (storeId===S.currentStoreId||has)?Math.round(rev*100)/100:null}
function __fsc105956(__fsL105955){
__fsL105955.slot=function slot(id){return __fsL105955.per[id]=__fsL105955.per[id]||
   {principalIn:0,principalOut:0,couponIn:0,couponOut:0,giftBear:0}};
}
function __fsp105957(__fsL105955){return (S.bills||[])}
function __fsc105960(__fsL105955){
if(__fsL105955.b.voided||!__fsL105955.b.memberId)return {__r:1,v:undefined};
__fsL105955.d=(billBizDate(__fsL105955.b));
if(__fsL105955.d<__fsL105955.__up.mon+"-01"||__fsL105955.d>__fsL105955.__up.cap)return {__r:1,v:undefined};
__fsL105955.mem=(__fsL105955.__up.byId[__fsL105955.b.memberId]);__fsL105955.home=(__fsL105955.mem&&__fsL105955.mem.storeId);__fsL105955.used=(__fsL105955.b.storeId||S.currentStoreId);
if(!__fsL105955.home||__fsL105955.home===__fsL105955.used)return {__r:1,v:undefined};
__fsL105955.principal=(Math.max(0,(__fsL105955.b.balUsed||0)-(__fsL105955.b.giftUsed||0)));
__fsL105955.__up.slot(__fsL105955.used).principalIn+=__fsL105955.principal;
__fsL105955.__up.slot(__fsL105955.home).principalOut+=__fsL105955.principal;
__fsL105955.__up.slot(__fsL105955.used).couponIn+=__fsL105955.b.memberCouponAmt||0;
__fsL105955.__up.slot(__fsL105955.home).couponOut+=__fsL105955.b.memberCouponAmt||0;
}
function __fsc105961(__fsL105955){
__fsL105955.__up.slot(__fsL105955.home).giftBear+=__fsL105955.b.giftUsed||0
}
function __fsd105959(Lup,__this,__args,b){var __fsL105955={__up:Lup,__this:__this,__args:__args};__fsL105955.b=b;var __hs=[__fsc105960,__fsc105961];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105955);if(__o&&__o.__r)return __o.v}}
function __fsp105958(__fsL105955){return (function (b){return __fsd105959(__fsL105955,this,arguments,b)})}
function __fsc105962(__fsL105955){
__fsL105955.byId=({});
(S.members||[]).forEach(function(m){__fsL105955.byId[m.id]=m});
__fsL105955.per=({});
__fsL105955.end=(__fsL105955.mon+"-31");__fsL105955.cap=(today()<__fsL105955.end?today():__fsL105955.end);
void(__fsp105957(__fsL105955).forEach(__fsp105958(__fsL105955)));
Object.keys(__fsL105955.per).forEach(function(k){var p=__fsL105955.per[k];
  ["principalIn","principalOut","couponIn","couponOut","giftBear"].forEach(function(f){
   p[f]=Math.round(p[f]*100)/100})});
return {__r:1,v:(__fsL105955.per)};
}
function grpCrossClear(mon){var __fsL105955={__this:this,__args:arguments};__fsL105955.mon=mon;var __hs=[__fsc105956,__fsc105962];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105955);if(__o&&__o.__r)return __o.v}}
function grpSettleHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled";
 var h='<div class="card"><h3>分账规则</h3><div class="row" style="flex-wrap:wrap">'
  +'<label class="muted">品牌使用费% <input id="grp-set-brand" type="number" step="0.1" value="'+o.settle.brandRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">供应链服务费（按营收%） <input id="grp-set-supply" type="number" step="0.1" value="'+o.settle.supplyRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">利润分成（按营收%） <input id="grp-set-profit" type="number" step="0.1" value="'+o.settle.profitRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">审批线 <input id="grp-set-approve" type="number" value="'+o.settle.approveAmt+'" style="width:110px"'+dis+'></label>'
  +'<button class="btn pri" data-act="grp-settle-save"'+dis+'>保存规则</button>'
  +'<button class="btn pri big" data-act="grp-settle-gen"'+dis+'>生成本月结算单</button></div>'
  +'<p class="muted">只生成结算单和审批记录；真转账走商家自己的银行/支付账户，本系统不代收代付。营收＝本月至今实收（不含未来日期）；跨店清分只含本机账单可算部分，对方店数据待同步，未到账。</p></div>';
 h+='<div class="card"><h3>结算单（'+o.settlements.length+'）</h3>'
  +(function(){var _mon=today().slice(0,7);
    var _pend=c.own.filter(function(x){return grpSettleRev(_mon,x.id)===null});
    return _pend.length?'<p class="muted">待同步（本机无该店账单，不生成结算单）：'
     +_pend.map(function(x){return esc(x.storeName)}).join("、")+'</p>':""})()
  +(o.settlements.length?'<table><tr><th>月份</th><th>门店</th><th>营收</th><th>品牌费</th><th>供应链服务费</th><th>利润分成</th><th>跨店清分（净）</th><th>赠送承担</th><th>应结</th><th>状态</th><th>操作</th></tr>'
   +o.settlements.map(function(x){return '<tr><td>'+esc(x.month)+'</td><td><b>'+esc(x.storeName)+'</b></td><td class="money">'+money(x.rev)
    +'</td><td class="money">'+money(x.brand)+'</td><td class="money">'+money(x.supply)+'</td><td class="money">'+money(x.profit)
    +'</td><td class="money">'+money(x.crossNet||0)+'</td><td class="money">'+money(x.giftBear||0)
    +'</td><td class="money">'+money(x.total)+'</td><td>'+esc(x.status)
    +(x.recalcAt?'<div class="muted">重算 '+esc(x.recalcAt)+'</div>':"")+'</td><td>'
    +(x.status==="待审批"?'<button class="btn" data-act="grp-settle-approve" data-id="'+x.id+'"'+dis+'>审批</button>':"")
    +(x.status==="待付款"?'<button class="btn pri" data-act="grp-settle-pay" data-id="'+x.id+'"'+dis+'>记已付</button>':"")
    +((x.status==="待审批"||x.status==="待付款")?'<button class="btn danger" data-act="grp-settle-void" data-id="'+x.id+'"'+dis+'>作废</button>':"")
    +'</td></tr>'}).join("")+'</table>'
   :'<p class="muted">暂无结算单，点上面生成本月结算单</p>')+'</div>';
 return h}
function grpAccountHtml(c,st){
 if(!c.logged){
  var h='<div class="card" data-keep-visible="1" style="max-width:640px"><h3>集团账号登录</h3>'
   +'<p class="muted">首次登录请自设密码（至少 6 位）</p>'
   +'<div class="cols"><label class="f"><span>集团账号手机号</span>'
   +'<input id="grp-login-phone" type="tel" placeholder="手机号" aria-label="集团账号手机号" value=""></label>'
   +'<label class="f"><span>密码</span>'
   +'<input id="grp-login-pass" type="password" placeholder="密码" aria-label="集团账号密码"></label></div>'
   +'<div class="row"><button class="btn pri big" data-act="group-login">登录集团管理</button></div></div>'
   +'<div class="card" data-keep-visible="1" style="max-width:640px"><h3>还没有账号？申请开通</h3>'
   +'<div class="row"><button class="btn pri big" data-act="apply-open" data-t="group">申请开通集团账号</button>'
   +'<button class="btn big" data-act="apply-open" data-t="store">申请单独门店账号</button></div></div>'
   +'<div class="card" data-keep-visible="1" style="max-width:640px"><h3>云端账号（可选）</h3>'+cloudLoginHtml()+'</div>';
  return h}
 var h=cloudLoginHtml();
 var g=c.g;
 h+='<div class="card"><h3>集团账号</h3>'
  +'<p class="muted">'+esc(g.name)+' · 联系人 '+esc(g.contact||"—")
  +' · 账号手机 '+esc(maskPhone(g.phone))+' · 状态 '
  +(g.status==="active"?"正常":"已停用")+' · 到期 '+esc(g.expire||"—")
  +' · 旗下 '+c.own.length+' 家门店</p>'
  +'<div class="cols"><label class="f"><span>联系人</span>'
  +'<input id="grp-contact-edit" value="'+esc(g.contact||"")+'" aria-label="集团联系人"></label>'
  +'<label class="f"><span>修改密码</span>'
  +'<input id="grp-pass-edit" type="password" placeholder="新密码" aria-label="修改集团密码"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="group-profile-save">保存集团资料</button>'
  +'<button class="btn danger" data-act="account-logout">退出集团账号</button></div></div>';
 h+='<div class="card"><h3>集团统一设置（勾选适用门店）</h3>'
    +GRP_SYNC_DEFS.map(function(o){return grpSyncPickerHtml(c,o[0])}).join("")
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="group-sync-save">保存集团统一设置</button></div></div>';
 return h}

var peopleTab="archive";
var PEOPLE_CATS=[["员工档案",[["archive","员工档案"]]],
 ["账号权限",[["roles","角色权限"]]],
 ["排班考勤",[["shift","排班"],["attend","考勤打卡"],["approve","请假审批"]]],
 ["提成工资",[["pay","提成工资"]]],
 ["操作记录",[["ops","操作记录"]]],
 ["人员报表",[["report","人员报表"]]],
 ["设置",[["set","人员设置"]]]];
function __fsc4759(L){
L.c=(grpCtx());L.st=(grpStats());
L.h=('<div class="hero hero-row" style="margin-bottom:14px"><div class="h-store">人员</div></div>');
L.h+='<div class="mod-layout">'+catRailHtml("people",PEOPLE_CATS,peopleTab,"people-tab")+'<div class="mod-main">';
if(peopleTab==="roles")L.h+=staffRolesHtml();
 else if(peopleTab==="shift")L.h+=cxShiftHtml();
 else if(peopleTab==="attend")L.h+=cxAttendHtml();
 else if(peopleTab==="approve")L.h+=cxApproveHtml();
 else if(peopleTab==="pay"){
  L.h+='<div class="card"><h3>提成工资</h3>'
   +repSectionHtml("staff","提成工资",["服务员综合报表","服务员绩效","收银绩效"])
   +'<div class="row"><button class="btn big" data-act="go" data-v="finance">财务日结交班</button></div></div>'}
 else if(peopleTab==="ops"){
  L.ops=((typeof ensureAccountOps==="function")?ensureAccountOps().slice(0,50):[]);
  L.h+='<div class="card"><h3>操作记录</h3>'
   +(L.ops.length?'<table><tr><th>时间</th><th>人员</th><th>操作</th><th>详情</th></tr>'
     +L.ops.map(function(o){return "<tr><td>"+esc((o.date?o.date+" ":"")+(o.time||""))+"</td><td><b>"+esc(o.person||"")
       +"</b></td><td>"+esc(o.type||"")+"</td><td>"+esc(o.detail||"")+"</td></tr>"}).join("")+"</table>"
     :'<p class="muted">暂无操作记录</p>')+'</div>'}
 else if(peopleTab==="report")
  L.h+=repSectionHtml("staff","人员报表",["考勤报表","交班记录","操作日志"]);
 else if(peopleTab==="set")
  L.h+='<div class="card"><h3>人员设置</h3><div class="row">'
   +'<button class="btn big" data-act="people-tab" data-v="archive">员工档案与账号</button>'
   +'<button class="btn big" data-act="people-tab" data-v="roles">角色权限</button>'
   +'<button class="btn big" data-act="go" data-v="security">安全防护</button></div></div>';
 else L.h+=grpPeopleHtml(L.c,L.st);
return {__r:1,v:(L.h+"</div></div>")}
}
function vPeople(){var L={__this:this,__args:arguments};var __hs=[__fsc4759];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
