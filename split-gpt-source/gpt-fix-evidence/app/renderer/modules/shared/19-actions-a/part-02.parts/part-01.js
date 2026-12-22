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
