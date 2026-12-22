/* split-deep2: modules/shared/19-actions-a.js 第689-1485行 (part 2/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：工具模块动作（原 switch 内 tool-* 分支原样搬出） */
function handleToolAct(act,el,id){
 switch(act){
 case "tool-open":{toolSel=el.getAttribute("data-v")||"calc";barPrintMode=false;notePrintMode=false;
   if(view!=="tools")view="tools";
   render();viewTop();
   if(toolSel==="weather"&&!wxData&&!wxBusy)wxQuery(S.settings.weatherCity);
   if(toolSel==="sysinfo")ensureDiskInfo();
   break}
 case "tool-back":toolSel="";barPrintMode=false;notePrintMode=false;render();viewTop();break;
 case "tool-shot":toolShot(false);break;
 case "tool-shot-region":toolShot(true);break;
 case "tool-shot-del":shotDelete(el.getAttribute("data-v")||"");break;
 case "tool-shot-folder":{if(window.dscjTools&&dscjTools.shotOpenFolder)
   dscjTools.shotOpenFolder().then(function(r){toast(r&&r.ok?"已打开截图文件夹":"打开文件夹没成功")})
   .catch(function(){toast("打开文件夹没成功")});break}
 case "tool-shot-copy":{
   if(!shotUrl){toast("先截一张图");break}
   if(navigator.clipboard&&window.ClipboardItem){
    fetch(shotUrl).then(function(r){return r.blob()}).then(function(b){
     return navigator.clipboard.write([new ClipboardItem({"image/png":b})])})
    .then(function(){toast("截图已复制，去微信粘贴发送")},
     function(){toast("复制失败")});
   }else toast("复制失败");break}
 case "tool-remote-copy":{
   var rcode=($("#tool-remote-code").value||"").trim();
   remotePass=($("#tool-remote-pass").value||"").trim();
   if(!rcode){toast("先填向日葵显示的本机识别码");$("#tool-remote-code").focus();break}
   S.settings.sunloginCode=rcode;flushSave();
   var rtxt="向日葵远程协助\n本机识别码："+rcode
    +(remotePass?"\n验证码："+remotePass:"")+"\n店名："+(S.store.name||"");
   if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(rtxt).then(function(){
     render();toast("识别码已保存并复制")},
     function(){render();toast("识别码已保存")});
   else{render();toast("识别码已保存，把识别码发给客服")}
   break}
 case "tool-ip-pick":ipSelId=id;render();
   var td2=$("#toolDetail");if(td2)td2.scrollIntoView({behavior:"smooth",block:"start"});break;
 case "tool-ip-save":{
   var ipr=ipPrinter();if(!ipr){toast("先选一台打印机");break}
   var newIp=($("#tool-ip-new").value||"").trim();
   var newGw=($("#tool-ip-gw").value||"").trim();
   var newMask=($("#tool-ip-mask").value||"").trim()||"255.255.255.0";
   var newPort=parseInt($("#tool-ip-port").value,10)||9100;
   var np=ipParts(newIp),gp=ipParts(newGw),mp=ipParts(newMask);
   if(!np||np.some(function(x){return x>255})||np[3]<1||np[3]>254){
    toast("新 IP 格式不对，如 192.168.1.105，末尾不能是 0 或 255");
    $("#tool-ip-new").focus();break}
   if(!gp||gp.some(function(x){return x>255})){
    toast("网关格式不对，如 192.168.1.1");$("#tool-ip-gw").focus();break}
   if(!mp||mp.some(function(x){return x>255})){
    toast("子网掩码格式不对，如 255.255.255.0");$("#tool-ip-mask").focus();break}
   if(newPort<1||newPort>65535){toast("端口不对，网口打印机一般 9100");break}
   var clash=S.printers.filter(function(x){return x.id!==ipr.id&&x.ip===newIp})[0];
   if(clash){toast("这个 IP 已被「"+clash.name+"」占用，换一个");break}
   var oldIp=ipr.ip;
   ipr.ip=newIp;ipr.gateway=newGw;ipr.mask=newMask;ipr.port=newPort;
   log("打印机IP修改",ipr.name+" "+oldIp+" → "+newIp+" 网关 "+newGw);
   flushSave();render();
   toast(ipr.name+" 本机记录 IP 已改为 "+newIp+"（未下发打印机，未验证连接）"
    +(np.slice(0,3).join(".")!==gp.slice(0,3).join(".")
      ?"（注意：IP 和网关不在同一网段，确认路由器网段）":""));
   break}
 case "tool-open-url":{
   var ou=($("#tool-url").value||"").trim();
   if(!ou){toast("先输网址");$("#tool-url").focus();break}
   if(!/^https?:\/\//i.test(ou))ou="https://"+ou;
   window.open(ou,"_blank","noopener");break}
 case "tool-net-run":netRun(netTargets());break;
 case "tool-net-custom":{
   var nh=($("#tool-net-host").value||"").trim();
   if(!nh){toast("先填要测的网址");$("#tool-net-host").focus();break}
   if(!/^https?:\/\//i.test(nh))nh="https://"+nh;
   netRun(netTargets().concat([[nh.replace(/^https?:\/\//i,"").split("/")[0],nh]]));break}
 case "tool-net-copy":{
   var gw2="192.168.1.1";
   if(S.printers.length){var pp2=ipParts(S.printers[0].ip);
    if(pp2)gw2=pp2[0]+"."+pp2[1]+"."+pp2[2]+".1"}
   toolCopy("ping "+gw2+"\n"
    +S.printers.map(function(p){return "ping "+p.ip}).join("\n")
    +(S.printers.length?"\n":"")+"ping www.baidu.com\nipconfig",
    "ping 命令已复制，去 cmd 里逐行粘贴");break}
 case "tool-qr-preset":qrGen.type="text";qrGen.text=el.getAttribute("data-v")||"";
  qrGen.done="";render();toast("已填入链接，点生成二维码");break;
 case "tool-qr-make":{
   var qt2=$("#qr-text");if(qt2)qrGen.text=qt2.value;
   qrGen.size=parseInt(($("#qr-size")||{}).value,10)||320;
   qrGen.label=(($("#qr-label")||{}).value||"").trim();
   var qc=qrGenContent();
   if(!qc){toast(qrGen.type==="wifi"?"先填 WiFi 名称"
     :qrGen.type==="tel"?"先填电话号码":"先填网址或文字");break}
   if(qc.length>800){toast("内容太长，二维码装不下，缩短一点");break}
   qrGen.done=qc;render();toast("二维码已生成，扫一下试试");break}
 case "tool-qr-copy":toolCopy(qrGen.done,"二维码内容已复制");break;
 case "tool-qr-download":{
   var qbox=$("#qrGenBox"),qimg=qbox?qbox.querySelector("img"):null,
    qcv=qbox?qbox.querySelector("canvas"):null;
   var qsrc=(qimg&&qimg.src&&qimg.src.indexOf("data:")===0)?qimg.src
    :(qcv?qcv.toDataURL("image/png"):"");
   if(!qsrc){toast("先生成二维码再下载");break}
   var qim=new Image();
   qim.onload=function(){
    var pad=28,lh=qrGen.label?54:0;
    var cv2=document.createElement("canvas");
    cv2.width=qim.width+pad*2;cv2.height=qim.height+pad*2+lh;
    var cx2=cv2.getContext("2d");
    cx2.fillStyle="#ffffff";cx2.fillRect(0,0,cv2.width,cv2.height);
    cx2.drawImage(qim,pad,pad);
    if(qrGen.label){cx2.fillStyle="#191b20";cx2.font="bold 30px sans-serif";
     cx2.textAlign="center";cx2.fillText(qrGen.label,cv2.width/2,qim.height+pad+40)}
    toolDownloadUrl(cv2.toDataURL("image/png"),
     "二维码-"+(qrGen.label||"点食成金")+".png");
    toast("二维码图片已下载")};
   qim.onerror=function(){toast("下载没成功，截图保存也可以")};
   qim.src=qsrc;break}
 case "tool-bar-make":{
   barReadInputs();
   var br=barcodeResult();
   if(!br){toast("先填条码内容");break}
   barGen.done=br.bits?br.code:"";render();
   toast(br.bits?"条码已生成，点「打印条码」就能打":br.err);break}
 case "tool-bar-print":{
   barReadInputs();
   var brp=barcodeResult();
   if(!brp){toast("先填条码内容");break}
   if(!brp.bits){barGen.done="";render();toast(brp.err);break}
   barGen.done=brp.code;barPrintMode=true;render();viewTop();break}
 case "tool-bar-print-back":barPrintMode=false;render();break;
 case "tool-bar-print-send":{
   barReadInputs();
   var brs=barcodeResult();
   if(!brs||!brs.bits){toast(brs&&brs.err?brs.err:"先生成条码再打印");break}
   barGen.done=brs.code;render();
   enqueuePrint("条码标签 "+brs.code+" ×"+barGen.copies,
    (barGen.label?barGen.label+"\n":"")+brs.code+"\n"
    +(barGen.type==="ean13"?"EAN-13":"Code39")+" · "+barGen.size+"mm 标签 ×"
    +barGen.copies+" 张","标签");
   break}
 case "tool-bar-download":{
   var br2=barcodeResult();
   if(!br2||!br2.bits){toast("先生成条码再下载");break}
   var unit=4,quiet=48,bh=150;
   var cv3=document.createElement("canvas");
   cv3.width=br2.bits.length*unit+quiet*2;
   cv3.height=bh+(barGen.label?96:64);
   var cx3=cv3.getContext("2d");
   cx3.fillStyle="#ffffff";cx3.fillRect(0,0,cv3.width,cv3.height);
   cx3.fillStyle="#111111";
   for(var bi=0;bi<br2.bits.length;bi++)
    if(br2.bits[bi]==="1")cx3.fillRect(quiet+bi*unit,16,unit,bh);
   cx3.textAlign="center";cx3.font="30px Consolas,monospace";
   cx3.fillText(br2.code,cv3.width/2,bh+52);
   if(barGen.label){cx3.font="24px sans-serif";cx3.fillStyle="#555555";
    cx3.fillText(barGen.label,cv3.width/2,bh+86)}
   toolDownloadUrl(cv3.toDataURL("image/png"),"条码-"+br2.code+".png");
   toast("条码图片已下载");break}
 case "tool-note-new":{
   var nn={id:uid("nt"),title:"新记事",body:"",updated:""};
   S.toolNotes.unshift(nn);noteSelId=nn.id;flushSave();render();
   var nt=$("#note-title");if(nt){nt.focus();nt.select()}break}
 case "tool-note-open":noteSelId=id;render();break;
 case "tool-note-save":{
   var nc=noteCur();if(!nc)break;
   nc.title=(($("#note-title")||{}).value||"").trim()||"无标题";
   nc.body=($("#note-body")||{}).value||"";
   nc.updated=new Date().toLocaleString("zh-CN",{hour12:false});
   flushSave();render();toast("记事已保存");break}
 case "tool-note-print":{
   var np=noteCur();if(!np){toast("先新建一条记事");break}
   np.title=(($("#note-title")||{}).value||np.title||"").trim()||"无标题";
   np.body=($("#note-body")||{}).value!=null?$("#note-body").value:(np.body||"");
   flushSave();notePrintMode=true;render();viewTop();break}
 case "tool-note-print-back":notePrintMode=false;render();break;
 case "tool-note-print-send":{
   var ns=noteCur();if(!ns)break;
   enqueuePrint("记事 "+(ns.title||"无标题"),
    (ns.title||"无标题")+"\n"+(S.store.name||"")
    +(ns.updated?" · "+ns.updated:"")+"\n------------------------------\n"
    +(ns.body||""),"前台");
   break}
 case "tool-note-copy":{
   var nc2=noteCur();if(!nc2)break;
   toolCopy((($("#note-title")||{}).value||nc2.title)+"\n"
    +(($("#note-body")||{}).value||nc2.body),"记事全文已复制");break}
 case "tool-note-export":{
   var nc3=noteCur();if(!nc3)break;
   download((nc3.title||"记事")+".txt",
    nc3.title+"\n"+nc3.body+"\n","text/plain;charset=utf-8");
   toast("记事已导出 txt");break}
 case "tool-note-del":{
   var nc4=noteCur();if(!nc4)break;
   showModal("<h2>删除记事 · "+esc(nc4.title)+"</h2><p class='muted'></p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="tool-note-del-do" data-id="'+nc4.id+'">删除</button></div>');break}
 case "tool-note-del-do":
   S.toolNotes=S.toolNotes.filter(function(n){return n.id!==id});
   noteSelId=S.toolNotes.length?S.toolNotes[0].id:"";
   closeModal();flushSave();render();toast("记事已删除");break;
 case "tool-link-add":{
   var ln=(($("#link-name")||{}).value||"").trim(),
    lu=(($("#link-url")||{}).value||"").trim(),
    lnote=(($("#link-note")||{}).value||"").trim();
   if(!ln){toast("填网址名称");$("#link-name").focus();break}
   if(!lu){toast("填网址");$("#link-url").focus();break}
   if(!/^https?:\/\//i.test(lu))lu="https://"+lu;
   S.toolLinks.push({id:uid("lk"),name:ln,url:lu,note:lnote});
   flushSave();render();toast("常用网址已添加："+ln);break}
 case "tool-link-copy":{
   var lk=S.toolLinks.filter(function(x){return x.id===id})[0];
   if(lk)toolCopy(lk.url,"网址已复制："+lk.url);break}
 case "tool-link-del":{
   var lk2=S.toolLinks.filter(function(x){return x.id===id})[0];
   S.toolLinks=S.toolLinks.filter(function(x){return x.id!==id});
   flushSave();render();toast("已删除"+(lk2?"："+lk2.name:""));break}
 case "tool-disk-refresh":
   diskInfo=null;diskErr=false;ensureDiskInfo(true);render();
   toast("正在重新读取存储剩余容量");break;
 case "tool-sys-copy":
   toolCopy("【系统信息】"+(S.store.name||"")+"\n"
    +sysInfoRows().map(function(r){return r[0]+"："+r[1]}).join("\n"),
    "系统信息已复制，粘贴发给客服");break;
 case "tool-cache-clear":{
   calcHist=[];shotUrl="";
   try{var _msKeep=sessionStorage.getItem("dscj_merchant_session");sessionStorage.clear();if(_msKeep)sessionStorage.setItem("dscj_merchant_session",_msKeep)}catch(e){}
   var doneCache=function(msg){
    cacheInfo=msg;log("清理缓存",msg);flushSave();
    if(view==="tools"&&toolSel==="cache")render();
    toast("缓存已清理，营业数据没动")};
   if(window.caches&&caches.keys){
    caches.keys().then(function(keys){
     return Promise.all(keys.map(function(k){return caches.delete(k)}))
      .then(function(){doneCache(keys.length
        ?"已清 "+keys.length+" 个浏览器缓存"
        :"浏览器缓存本来就是空的，已清临时记录")})})
    .catch(function(){doneCache("已清临时记录（计算器/截图预览）")});
   }else doneCache("已清临时记录（计算器/截图预览）");
   break}
 case "tool-log-kind":logKind=el.getAttribute("data-v")||"all";render();break;
 case "tool-log-txt":case "tool-log-csv":case "tool-log-copy":{
   var lrows=logRows();
   if(!lrows.length){toast("这个分类下没有日志可导出");break}
   var kindName={all:"全部日志",sys:"系统日志",ops:"账号操作记录",print:"打印故障"}[logKind];
   if(act==="tool-log-csv"){
    var csv="时间,分类,人员/设备,操作,详情\n"+lrows.map(function(r){
     return [r.t,r.kind,r.who,r.act,r.detail].map(function(v){
      return csvCell(v)}).join(",")}).join("\n");
    impDownloadXlsxFromCsv(csv,(S.store.name||"点食成金")+"-"+kindName+"-"+today()+".xlsx");
    toast("日志已导出 Excel，共 "+lrows.length+" 条")}
   else{
    var txt=(S.store.name||"")+" "+kindName+"（导出于 "
     +new Date().toLocaleString("zh-CN",{hour12:false})+"，共 "+lrows.length+" 条）\n"
     +lrows.map(function(r){
        return r.t+" ["+r.kind+"] "+(r.who?r.who+" ":"")+r.act
         +(r.detail?" · "+r.detail:"")}).join("\n");
    if(act==="tool-log-copy")toolCopy(txt,"日志已复制，共 "+lrows.length+" 条");
    else{download((S.store.name||"点食成金")+"-"+kindName+"-"+today()+".txt",
      txt,"text/plain;charset=utf-8");
     toast("日志已导出 txt，共 "+lrows.length+" 条")}}
   break}
 case "tool-wx-query":wxQuery(($("#wx-city")||{}).value);break;
 }
}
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
