function handlePrinterAct(act,el,id){
 switch(act){
 case "printer-add":{var pn2=$("#pr-name").value.trim();if(!pn2){toast("填打印机名");break}
   var manualIp=$("#pr-ip").value.trim();
   if(manualIp&&S.printers.some(function(x){return x.ip===manualIp})){
    toast("IP 已占用");break}
   var newPr={id:uid("pr"),name:pn2,kind:$("#pr-kind").value,ip:manualIp,port:9100,on:true,areas:[],
    interface:($("#pr-interface")||{}).value||"网口",
    paper:($("#pr-paper")||{}).value||"80",fault:"正常",cats:[]};
   ensurePrinterMeta(newPr);
   S.printers.push(newPr);
   if(!manualIp)autoAssignPrinters(true);
   else autoAssignPrinters(true);
   render();toast("打印机已添加："+newPr.code+" · "+newPr.ip);break}
 case "printer-scan":{var baseIp=$("#pr-base").value.trim();
   if(!ipParts(baseIp)){toast("号段起点格式不对，如 192.168.1.200");break}
   S.settings.printerBase=baseIp;
   var changed=autoAssignPrinters(false);
   log("打印机归号段",changed.join("；")||"无变化");
   render();toast(changed.length?"已自动分配 "+changed.length+" 台打印机号段":"号段无变化");break}
 case "printer-search":{var bs=$("#pr-base");
   if(bs&&ipParts(bs.value.trim()))S.settings.printerBase=bs.value.trim();
   searchNetworkPrinters();break}
 case "printer-search-usb":{
   if(!(navigator.usb&&navigator.usb.requestDevice)){
    toast("此浏览器不支持 USB 识别，用 Chrome 打开再试");break}
   navigator.usb.requestDevice({filters:[{classCode:7}]})
   .then(function(dev){
    var name=[dev.manufacturerName,dev.productName].filter(Boolean).join(" ")
     ||"USB 打印机";
    var r=addDiscoveredPrinter({name:name,model:dev.productName||"",
     interface:"USB",serial:dev.serialNumber||"",kind:"前台",channel:"usb",
     usbVendorId:dev.vendorId,usbProductId:dev.productId});
    _usbDevs[r.printer.id]=dev;
    printerSearch.msg="USB 识别成功："+name
     +(r.added?"，已自动加入打印机列表。":"，已在列表，不重复加入。")
     +"识别结果："+printerMetaText(r.printer);
    printerSearch.results=[{ip:"",added:r.added,
     text:(r.added?"新发现，已自动加入：":"已在列表：")+r.printer.name
      +" · "+printerMetaText(r.printer)}];
    save();render();toast(printerSearch.msg)})
   .catch(function(e){
    printerSearch.msg="USB 识别未完成："+(e&&e.name==="NotFoundError"
     ?"没选设备，或没找到 USB 打印机（确认打印机已开机、USB 线已插）"
     :(e&&e.message)||"浏览器拒绝");
    render();toast(printerSearch.msg)});
   break}
 case "printer-search-bt":{
   if(!(navigator.bluetooth&&navigator.bluetooth.requestDevice)){
    toast("此浏览器不支持蓝牙识别，用 Chrome 打开再试");break}
   navigator.bluetooth.requestDevice({acceptAllDevices:true,
    optionalServices:BT_SERVICES})
   .then(function(dev){
    var name=dev.name||"蓝牙打印机";
    var r=addDiscoveredPrinter({name:name,model:dev.name||"",
     interface:"蓝牙",serial:"",kind:"前台",channel:"bt",
     btId:dev.id,btName:dev.name||""});
    _btDevs[r.printer.id]=dev;
    printerSearch.msg="蓝牙识别成功："+name
     +(r.added?"，已自动加入打印机列表。":"，已在列表，不重复加入。")
     +"识别结果："+printerMetaText(r.printer);
    printerSearch.results=[{ip:"",added:r.added,
     text:(r.added?"新发现，已自动加入：":"已在列表：")+r.printer.name
      +" · "+printerMetaText(r.printer)}];
    save();render();toast(printerSearch.msg)})
   .catch(function(e){
    printerSearch.msg="蓝牙识别未完成："+(e&&e.name==="NotFoundError"
     ?"没选设备，或附近没搜到蓝牙打印机（确认打印机蓝牙已开）"
     :(e&&e.message)||"浏览器拒绝");
    render();toast(printerSearch.msg)});
   break}
 case "printer-driver":{var dp=S.printers.filter(function(x){return x.id===id})[0];
   if(!dp)break;ensurePrinterMeta(dp);
   var db=PRINTER_BRANDS.filter(function(x){return x.brand===dp.brand})[0];
   showModal("<h2>驱动 · "+esc(dp.name)+"</h2>"
    +'<p class="muted">识别结果：'+esc(printerMetaText(dp))+"</p>"
    +'<label class="f"><span>品牌（自动识别，可改）</span><select id="pd-brand" aria-label="驱动品牌">'
    +'<option value="">待识别品牌</option>'
    +PRINTER_BRANDS.map(function(b){
      return '<option'+(dp.brand===b.brand?" selected":"")+">"+esc(b.brand)+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>型号</span><input id="pd-model" aria-label="驱动型号" value="'+esc(dp.model||"")
    +'" placeholder="如 XP-80C / GP-1324D，填了自动识别品牌"></label>'
    +'<label class="f"><span>接口</span><select id="pd-interface" aria-label="驱动接口">'
    +["网口","USB","蓝牙","WiFi","串口"].map(function(x){
      return '<option'+(dp.interface===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>端口（网口一般 9100）</span><input id="pd-port" aria-label="驱动端口" type="number" value="'
    +(dp.port||9100)+'"></label>'
    +'<p class="muted">驱动状态：'+esc(dp.driver)
    +(db&&db.driver?"，点下面去官网下载安装，装好回来测试打印。"
      :dp.brand?"，去工具「驱动」或品牌官网下载安装，装好回来测试打印。"
      :"，先填型号识别品牌，再下对应驱动。")+"</p>"
    +'<div class="foot">'
    +(db&&db.driver?toolLink(db.driver,"官网下载驱动",true):"")
    +'<button class="btn" data-act="printer-test" data-id="'+dp.id+'">测试打印</button>'
    +'<button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="printer-driver-save" data-id="'+dp.id+'">保存识别</button></div>');
   break}
 case "printer-driver-save":{var sp=S.printers.filter(function(x){return x.id===id})[0];
   if(!sp)break;
   sp.model=$("#pd-model").value.trim();
   sp.brand=$("#pd-brand").value;
   if(!sp.brand){var hit2=recognizeBrand(sp.name+" "+sp.model);
    sp.brand=hit2?hit2.brand:""}
   sp.interface=$("#pd-interface").value;
   sp.port=parseInt($("#pd-port").value,10)||9100;
   sp.driver="";
   ensurePrinterMeta(sp);
   log("打印机驱动识别",sp.name+" · "+printerMetaText(sp));
   closeModal();save();render();
   toast("已保存识别："+printerMetaText(sp));break}
 case "printer-fix":{var fixed=autoAssignPrinters(true);
   log("打印机冲突修复",fixed.join("；"));render();
   toast(fixed.length?"冲突已修复："+fixed.join("；"):"没有冲突");break}
 case "printer-assign":{var pa=S.printers.filter(function(x){return x.id===id})[0];
   if(pa){pa.ip="";autoAssignPrinters(true);render();toast(pa.name+" 已分配 "+pa.code+" · "+pa.ip)}break}
 case "printer-edit":{var ep=S.printers.filter(function(x){return x.id===id})[0];
   if(!ep)break;ensurePrinterMeta(ep);
   showModal("<h2>打印机编辑 · "+esc(ep.name)+"</h2>"
    +'<p class="muted">'+esc(ep.code||"未编号")+" · "+esc(printerMetaText(ep))+"</p>"
    +'<div class="cols"><label class="f"><span>打印机名</span><input id="pe-name" aria-label="打印机名" value="'+esc(ep.name)+'"></label>'
    +'<label class="f"><span>类型</span><select id="pe-kind" aria-label="打印机类型">'
    +["收银","前台","后厨","厨房","凉菜","吧台","标签"].map(function(k){
      return '<option'+(ep.kind===k?" selected":"")+">"+k+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>IP（留空自动分配号段）</span><input id="pe-ip" aria-label="打印机IP" value="'+esc(ep.ip||"")+'" placeholder="192.168.1.200"></label>'
    +'<label class="f"><span>端口</span><input id="pe-port" aria-label="打印机端口" type="number" value="'+(ep.port||9100)+'"></label>'
    +'<label class="f"><span>接口</span><select id="pe-interface" aria-label="打印机接口">'
    +["网口","USB","蓝牙","WiFi","串口"].map(function(x){
      return '<option'+(ep.interface===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>状态</span><select id="pe-fault" aria-label="打印机状态编辑">'
    +["正常","缺纸","卡纸","离线","网络不通"].map(function(f){
      return '<option'+((ep.fault||"正常")===f?" selected":"")+">"+f+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>品牌</span><select id="pe-brand" aria-label="打印机品牌"><option value="">待识别品牌</option>'
    +PRINTER_BRANDS.map(function(b){
      return '<option'+(ep.brand===b.brand?" selected":"")+">"+esc(b.brand)+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>型号</span><input id="pe-model" aria-label="打印机型号" value="'+esc(ep.model||"")+'" placeholder="如 XP-80C"></label>'
    +'<label class="f"><span>序列号</span><input id="pe-serial" aria-label="打印机序列号" value="'+esc(ep.serial||"")+'"></label>'
    +'<label class="f"><span>子网掩码</span><input id="pe-mask" aria-label="子网掩码" value="'+esc(ep.mask||"255.255.255.0")+'"></label>'
    +'<label class="f"><span>网关</span><input id="pe-gateway" aria-label="网关" value="'+esc(ep.gateway||"")+'" placeholder="192.168.1.1"></label>'
    +'<label class="f"><span>DNS</span><input id="pe-dns" aria-label="DNS" value="'+esc(ep.dns||"")+'"></label>'
    +'<label class="f"><span>MAC 地址</span><input id="pe-mac" aria-label="MAC地址" value="'+esc(ep.mac||"")+'"></label>'
    +'<label class="f"><span>摆放位置</span><input id="pe-place" aria-label="摆放位置" value="'+esc(ep.place||"")+'" placeholder="收银台/后厨/吧台"></label>'
    +'<label class="f"><span>驱动名称</span><input id="pe-driver-name" aria-label="驱动名称" value="'+esc(ep.driverName||"")+'"></label>'
    +'<label class="f"><span>驱动版本</span><input id="pe-driver-ver" aria-label="驱动版本" value="'+esc(ep.driverVer||"")+'"></label>'
    +'<label class="f"><span>备注</span><input id="pe-note" aria-label="打印机备注" value="'+esc(ep.note||"")+'"></label></div>'
    +printerEditChannelHtml(ep)
    +'<label class="switch"><input type="checkbox" id="pe-on"'+(ep.on?" checked":"")+'> 已连接（启用这台打印机）</label>'
    +'<div class="foot"><button class="btn" data-act="printer-edit-reset" data-id="'+ep.id+'">恢复默认</button>'
    +'<button class="btn" data-act="printer-driver" data-id="'+ep.id+'">驱动</button>'
    +'<button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="printer-edit-save" data-id="'+ep.id+'">保存打印机编辑</button></div>',true);
   break}
 case "printer-edit-save":{var vp=S.printers.filter(function(x){return x.id===id})[0];
   if(!vp)break;
   var vName=$("#pe-name").value.trim();if(!vName){toast("填打印机名");break}
   var vIp=$("#pe-ip").value.trim();
   if(vIp&&!ipParts(vIp)){toast("IP 格式不对，如 192.168.1.200");break}
   if(vIp&&S.printers.some(function(x){return x.id!==id&&x.ip===vIp})){
    toast("IP 已被其他打印机占用");break}
   var vPort=parseInt($("#pe-port").value,10)||9100;
   if(vPort<1||vPort>65535){toast("端口不对，网口打印机一般 9100");break}
   vp.name=vName;vp.kind=$("#pe-kind").value;vp.ip=vIp;vp.port=vPort;
   vp.interface=$("#pe-interface").value;vp.fault=$("#pe-fault").value;
   vp.model=$("#pe-model").value.trim();vp.brand=$("#pe-brand").value;
   if(!vp.brand){var hit3=recognizeBrand(vp.name+" "+vp.model);
    vp.brand=hit3?hit3.brand:""}
   vp.driver="";vp.on=$("#pe-on").checked;
   vp.channel=$("#pe-channel").value;vp.paper=$("#pe-paper").value;
   vp.baud=parseInt($("#pe-baud").value,10)||9600;
   vp.cut=$("#pe-cut").checked;vp.drawer=$("#pe-drawer").checked;
   vp.serial=$("#pe-serial").value.trim();vp.mask=$("#pe-mask").value.trim();
   vp.gateway=$("#pe-gateway").value.trim();vp.dns=$("#pe-dns").value.trim();
   vp.mac=$("#pe-mac").value.trim();vp.place=$("#pe-place").value.trim();
   vp.driverName=$("#pe-driver-name").value.trim();
   vp.driverVer=$("#pe-driver-ver").value.trim();
   vp.note=$("#pe-note").value.trim();
   vp.paperType=$("#pe-paper-type").value;vp.com=$("#pe-com").value;
   vp.dataBits=parseInt($("#pe-data-bits").value,10)||8;
   vp.stopBits=parseInt($("#pe-stop-bits").value,10)||1;
   vp.parity=$("#pe-parity").value;vp.flow=$("#pe-flow").value;
   vp.density=Math.min(8,Math.max(1,parseInt($("#pe-density").value,10)||4));
   vp.speed=parseInt($("#pe-speed").value,10)||"";
   vp.cutMode=$("#pe-cut-mode").value;
   vp.beepTimes=$("#pe-beep").value===""?"":parseInt($("#pe-beep").value,10)||0;
   vp.drawerPin=parseInt($("#pe-drawer-pin").value,10)||0;
   vp.cloudId=$("#pe-cloud-id").value.trim();
   vp.wifiSsid=$("#pe-wifi-ssid").value.trim();
   vp.btMac=$("#pe-bt-mac").value.trim();
   vp.cats=$$(".pe-cat").filter(function(x){return x.checked})
    .map(function(x){return x.value});
   vp.isDefault=$("#pe-default").checked;vp.isBackup=$("#pe-backup").checked;
   vp.autoReconnect=$("#pe-auto-reconnect").checked;
   if(vp.isDefault)S.printers.forEach(function(x){
    if(x.id!==vp.id&&printerCat(x.kind).cat===printerCat(vp.kind).cat)x.isDefault=false});
   if(vp.isBackup)S.printers.forEach(function(x){
    if(x.id!==vp.id&&printerCat(x.kind).cat===printerCat(vp.kind).cat)x.isBackup=false});
   ensurePrinterMeta(vp);autoAssignPrinters(true);
   log("打印机编辑",vp.name+" · "+printerMetaText(vp));
   closeModal();save();render();
   toast("打印机已保存："+vp.code+" "+vp.name+" · "+printerMetaText(vp));break}
 case "printer-edit-reset":{var rp2=S.printers.filter(function(x){return x.id===id})[0];
   if(!rp2)break;
   rp2.ip="";rp2.port=9100;rp2.interface="网口";rp2.fault="正常";rp2.on=true;
   rp2.brand="";rp2.model="";rp2.driver="";
   ensurePrinterMeta(rp2);autoAssignPrinters(true);
   log("打印机恢复默认",rp2.name+" · "+printerMetaText(rp2));
   closeModal();save();render();
   toast(rp2.name+" 已恢复本机默认记录（未下发打印机、未验证连接）");break}
 case "printer-toggle":{var pr=S.printers.filter(function(p){return p.id===id})[0];pr.on=!pr.on;render();break}
 case "printer-del":S.printers=S.printers.filter(function(p){return p.id!==id});render();break;
 case "printer-test":{var pr2=S.printers.filter(function(p){return p.id===id})[0];
   if(pr2){closeModal();enqueueTestPrint(pr2);if(view==="printers")render()}
   break}
 case "printer-area":{var pb=S.printers.filter(function(x){return x.id===id})[0];
   if(pb){pb.areas=pb.areas||[];var ba=el.getAttribute("data-a"),bi=pb.areas.indexOf(ba);
    if(bi>=0){pb.areas.splice(bi,1);log("打印机解绑区域",pb.name+" / "+ba);
     render();toast(pb.name+" 已取消绑定 "+ba+(pb.areas.length?"":"（全部区域）"))}
    else{pb.areas.push(ba);log("打印机绑定区域",pb.name+" / "+ba);
     render();toast(pb.name+" 已绑定 "+ba)}}break}
 case "printer-area-all":{var pa2=S.printers.filter(function(x){return x.id===id})[0];
   if(pa2){pa2.areas=[];log("打印机绑定区域",pa2.name+" / 全部区域");
    render();toast(pa2.name+" 已设为全部区域")}break}
 case "printer-bind-usb":case "printer-bind-bt":case "printer-bind-serial":{
   var bp=S.printers.filter(function(x){return x.id===id})[0];
   if(!bp)break;
   var bindFn=act==="printer-bind-usb"?bindPrinterUsb
    :act==="printer-bind-bt"?bindPrinterBt:bindPrinterSerial;
   bindFn(bp).then(function(){
    save();closeModal();render();
    toast(bp.name+" 已绑定（"+printerChannelLabel(bp)+"），正在打测试页");
    enqueueTestPrint(bp)})
   .catch(function(e){
    if(e&&e.name==="NotFoundError")toast("没选设备，绑定取消");
    else toast("绑定失败："+((e&&e.message)||e))});
   break}
 }
}
