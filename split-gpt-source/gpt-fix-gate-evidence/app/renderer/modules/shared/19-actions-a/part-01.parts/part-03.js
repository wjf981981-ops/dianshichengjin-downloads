function __fsh4717(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4718];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4720(L){
csvDownload("优惠券手机号卡号名单模板.csv",couponPhonesTplRows());
toast("手机号/卡号名单模板已下载，手机号或会员卡号二选一必填");
return null
}
function __fsh4719(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4720];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4722(L){
impDownloadXlsx(couponPhonesTplRows(),"优惠券手机号卡号名单模板.xlsx");
toast("手机号/卡号名单模板已下载，手机号或会员卡号二选一必填");
return null
}
function __fsh4721(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4722];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCouponAct=Object.create(null);
__T_handleCouponAct["coupon-scan-cam"]=function(Lup,act,el,id){return __fsh4622(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-scan-gun"]=function(Lup,act,el,id){return __fsh4624(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-scan-close"]=function(Lup,act,el,id){return __fsh4626(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-scan-go"]=function(Lup,act,el,id){return __fsh4628(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-confirm"]=function(Lup,act,el,id){return __fsh4630(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-add"]=function(Lup,act,el,id){return __fsh4633(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-copy"]=function(Lup,act,el,id){return __fsh4660(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-copy-text"]=function(Lup,act,el,id){return __fsh4662(Lup,this,arguments,act,el,id)};
__T_handleCouponAct["coupon-copy-cancel"]=function(Lup,act,el,id){return __fsh4664(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-edit"]=function(Lup,act,el,id){return __fsh4666(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-del"]=function(Lup,act,el,id){return __fsh4668(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-toggle"]=function(Lup,act,el,id){return __fsh4670(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-restock"]=function(Lup,act,el,id){return __fsh4672(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-issue"]=function(Lup,act,el,id){return __fsh4674(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-issue-level"]=function(Lup,act,el,id){return __fsh4676(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-issue-level-do"]=function(Lup,act,el,id){return __fsh4678(Lup,this,arguments,act,el,id)};
__T_handleCouponAct["coupon-issue-target"]=function(Lup,act,el,id){return __fsh4680(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-issue-target-do"]=function(Lup,act,el,id){return __fsh4682(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-qr"]=function(Lup,act,el,id){return __fsh4684(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-poster-print"]=function(Lup,act,el,id){return __fsh4686(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-pack-issue"]=function(Lup,act,el,id){return __fsh4688(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-points-exchange"]=function(Lup,act,el,id){return __fsh4690(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-stamp-exchange"]=function(Lup,act,el,id){return __fsh4692(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-buy"]=function(Lup,act,el,id){return __fsh4694(Lup,this,arguments,act,el,id)};
__T_handleCouponAct["coupon-grab"]=function(Lup,act,el,id){return __fsh4696(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-inflate"]=function(Lup,act,el,id){return __fsh4698(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-gift-blast"]=function(Lup,act,el,id){return __fsh4700(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-log-export"]=function(Lup,act,el,id){return __fsh4702(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-expire-sms"]=function(Lup,act,el,id){return __fsh4704(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-transfer"]=function(Lup,act,el,id){return __fsh4711(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-focus"]=function(Lup,act,el,id){return __fsh4713(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-import-template"]=function(Lup,act,el,id){return __fsh4715(Lup,this,arguments,act,el,id)};
__T_handleCouponAct["coupon-import-template-xlsx"]=function(Lup,act,el,id){return __fsh4717(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-phones-template"]=function(Lup,act,el,id){return __fsh4719(Lup,this,arguments,act,el,id)};__T_handleCouponAct["coupon-phones-template-xlsx"]=function(Lup,act,el,id){return __fsh4721(Lup,this,arguments,act,el,id)};
function handleCouponAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleCouponAct,L.act)?__T_handleCouponAct[L.act]:__T_handleCouponAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：打印机模块动作（原 switch 内 printer-* 分支原样搬出） */
function __fsc4564(L){
L.pn2=($("#pr-name").value.trim());
if(!L.pn2){toast("填打印机名");return null}
L.manualIp=($("#pr-ip").value.trim());
if(L.manualIp&&S.printers.some(function(x){return x.ip===L.manualIp})){
    toast("IP 已占用");return null}
L.newPr=({id:uid("pr"),name:L.pn2,kind:$("#pr-kind").value,ip:L.manualIp,port:9100,on:true,areas:[],
    interface:($("#pr-interface")||{}).value||"网口",
    paper:($("#pr-paper")||{}).value||"80",fault:"正常",cats:[]});
ensurePrinterMeta(L.newPr);
S.printers.push(L.newPr);
if(!L.manualIp)autoAssignPrinters(true);
   else autoAssignPrinters(true);
render();
toast("打印机已添加："+L.newPr.code+" · "+L.newPr.ip);
return null
}
function __fsh4563(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4564];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4566(L){
L.baseIp=($("#pr-base").value.trim());
if(!ipParts(L.baseIp)){toast("号段起点格式不对，如 192.168.1.200");return null}
S.settings.printerBase=L.baseIp;
L.changed=(autoAssignPrinters(false));
log("打印机归号段",L.changed.join("；")||"无变化");
render();
toast(L.changed.length?"已自动分配 "+L.changed.length+" 台打印机号段":"号段无变化");
return null
}
function __fsh4565(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4566];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4568(L){
L.bs=($("#pr-base"));
if(L.bs&&ipParts(L.bs.value.trim()))S.settings.printerBase=L.bs.value.trim();
searchNetworkPrinters();
return null
}
function __fsh4567(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4568];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4570(L){
if(!(navigator.usb&&navigator.usb.requestDevice)){
    toast("此浏览器不支持 USB 识别，用 Chrome 打开再试");return null}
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
return null
}
function __fsh4569(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4570];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4572(L){
if(!(navigator.bluetooth&&navigator.bluetooth.requestDevice)){
    toast("此浏览器不支持蓝牙识别，用 Chrome 打开再试");return null}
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
return null
}
function __fsh4571(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4572];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4574(L){
L.dp=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.dp)return null
ensurePrinterMeta(L.dp);
L.db=(PRINTER_BRANDS.filter(function(x){return x.brand===L.dp.brand})[0]);
showModal("<h2>驱动 · "+esc(L.dp.name)+"</h2>"
    +'<p class="muted">识别结果：'+esc(printerMetaText(L.dp))+"</p>"
    +'<label class="f"><span>品牌（自动识别，可改）</span><select id="pd-brand" aria-label="驱动品牌">'
    +'<option value="">待识别品牌</option>'
    +PRINTER_BRANDS.map(function(b){
      return '<option'+(L.dp.brand===b.brand?" selected":"")+">"+esc(b.brand)+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>型号</span><input id="pd-model" aria-label="驱动型号" value="'+esc(L.dp.model||"")
    +'" placeholder="如 XP-80C / GP-1324D，填了自动识别品牌"></label>'
    +'<label class="f"><span>接口</span><select id="pd-interface" aria-label="驱动接口">'
    +["网口","USB","蓝牙","WiFi","串口"].map(function(x){
      return '<option'+(L.dp.interface===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>端口（网口一般 9100）</span><input id="pd-port" aria-label="驱动端口" type="number" value="'
    +(L.dp.port||9100)+'"></label>'
    +'<p class="muted">驱动状态：'+esc(L.dp.driver)
    +(L.db&&L.db.driver?"，点下面去官网下载安装，装好回来测试打印。"
      :L.dp.brand?"，去工具「驱动」或品牌官网下载安装，装好回来测试打印。"
      :"，先填型号识别品牌，再下对应驱动。")+"</p>"
    +'<div class="foot">'
    +(L.db&&L.db.driver?toolLink(L.db.driver,"官网下载驱动",true):"")
    +'<button class="btn" data-act="printer-test" data-id="'+L.dp.id+'">测试打印</button>'
    +'<button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="printer-driver-save" data-id="'+L.dp.id+'">保存识别</button></div>');
return null
}
function __fsh4573(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4574];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4576(L){
L.sp=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.sp)return null
L.sp.model=$("#pd-model").value.trim();
L.sp.brand=$("#pd-brand").value;
if(!L.sp.brand){L.__up.hit2=(recognizeBrand(L.sp.name+" "+L.sp.model));
    L.sp.brand=L.__up.hit2?L.__up.hit2.brand:""}
L.sp.interface=$("#pd-interface").value;
L.sp.port=parseInt($("#pd-port").value,10)||9100;
L.sp.driver="";
ensurePrinterMeta(L.sp);
log("打印机驱动识别",L.sp.name+" · "+printerMetaText(L.sp));
closeModal();
save();
render();
toast("已保存识别："+printerMetaText(L.sp));
return null
}
function __fsh4575(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4576];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4578(L){
L.fixed=(autoAssignPrinters(true));
log("打印机冲突修复",L.fixed.join("；"));
render();
toast(L.fixed.length?"冲突已修复："+L.fixed.join("；"):"没有冲突");
return null
}
function __fsh4577(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4578];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4580(L){
L.pa=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(L.pa){L.pa.ip="";autoAssignPrinters(true);render();toast(L.pa.name+" 已分配 "+L.pa.code+" · "+L.pa.ip)}
return null
}
function __fsh4579(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4580];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp4601(L){return ("<h2>打印机编辑 · "+esc(L.ep.name)+"</h2>"
    +'<p class="muted">'+esc(L.ep.code||"未编号")+" · "+esc(printerMetaText(L.ep))+"</p>"
    +'<div class="cols"><label class="f"><span>打印机名</span><input id="pe-name" aria-label="打印机名" value="'+esc(L.ep.name)+'"></label>'
    +'<label class="f"><span>类型</span><select id="pe-kind" aria-label="打印机类型">'
    +["收银","前台","后厨","厨房","凉菜","吧台","标签"].map(function(k){
      return '<option'+(L.ep.kind===k?" selected":"")+">"+k+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>IP（留空自动分配号段）</span><input id="pe-ip" aria-label="打印机IP" value="'+esc(L.ep.ip||"")+'" placeholder="192.168.1.200"></label>'
    +'<label class="f"><span>端口</span><input id="pe-port" aria-label="打印机端口" type="number" value="'+(L.ep.port||9100)+'"></label>'
    +'<label class="f"><span>接口</span><select id="pe-interface" aria-label="打印机接口">'
    +["网口","USB","蓝牙","WiFi","串口"].map(function(x){
      return '<option'+(L.ep.interface===x?" selected":"")+">"+x+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>状态</span><select id="pe-fault" aria-label="打印机状态编辑">'
    +["正常","缺纸","卡纸","离线","网络不通"].map(function(f){
      return '<option'+((L.ep.fault||"正常")===f?" selected":"")+">"+f+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>品牌</span><select id="pe-brand" aria-label="打印机品牌"><option value="">待识别品牌</option>'
    +PRINTER_BRANDS.map(function(b){
      return '<option'+(L.ep.brand===b.brand?" selected":"")+">"+esc(b.brand)+"</option>"}).join("")
    +'</select></label>'
    +'<label class="f"><span>型号</span><input id="pe-model" aria-label="打印机型号" value="'+esc(L.ep.model||"")+'" placeholder="如 XP-80C"></label>'
    +'<label class="f"><span>序列号</span><input id="pe-serial" aria-label="打印机序列号" value="'+esc(L.ep.serial||"")+'"></label>'
    +'<label class="f"><span>子网掩码</span><input id="pe-mask" aria-label="子网掩码" value="'+esc(L.ep.mask||"255.255.255.0")+'"></label>'
    +'<label class="f"><span>网关</span><input id="pe-gateway" aria-label="网关" value="'+esc(L.ep.gateway||"")+'" placeholder="192.168.1.1"></label>'
    +'<label class="f"><span>DNS</span><input id="pe-dns" aria-label="DNS" value="'+esc(L.ep.dns||"")+'"></label>'
    +'<label class="f"><span>MAC 地址</span><input id="pe-mac" aria-label="MAC地址" value="'+esc(L.ep.mac||"")+'"></label>'
    +'<label class="f"><span>摆放位置</span><input id="pe-place" aria-label="摆放位置" value="'+esc(L.ep.place||"")+'" placeholder="收银台/后厨/吧台"></label>'
    +'<label class="f"><span>驱动名称</span><input id="pe-driver-name" aria-label="驱动名称" value="'+esc(L.ep.driverName||"")+'"></label>'
    +'<label class="f"><span>驱动版本</span><input id="pe-driver-ver" aria-label="驱动版本" value="')}
function __fsp4602(L){return (esc(L.ep.driverVer||""))}
function __fsp4600(L){return ((__fsp4601(L) + __fsp4602(L)))}
function __fsp4599(L){return ((__fsp4600(L) + ('"></label>')))}
function __fsp4598(L){return ((__fsp4599(L) + ('<label class="f"><span>备注</span><input id="pe-note" aria-label="打印机备注" value="')))}
function __fsp4603(L){return (esc(L.ep.note||""))}
function __fsp4597(L){return ((__fsp4598(L) + __fsp4603(L)))}
function __fsp4596(L){return ((__fsp4597(L) + ('"></label></div>')))}
function __fsp4595(L){return ((__fsp4596(L) + (printerEditChannelHtml(L.ep))))}
function __fsp4594(L){return ((__fsp4595(L) + ('<label class="switch"><input type="checkbox" id="pe-on"')))}
function __fsp4593(L){return ((__fsp4594(L) + (L.ep.on?" checked":"")))}
function __fsp4592(L){return ((__fsp4593(L) + ('> 已连接（启用这台打印机）</label>')))}
function __fsp4591(L){return ((__fsp4592(L) + ('<div class="foot"><button class="btn" data-act="printer-edit-reset" data-id="')))}
function __fsp4590(L){return ((__fsp4591(L) + (L.ep.id)))}
function __fsp4589(L){return ((__fsp4590(L) + ('">恢复默认</button>')))}
function __fsp4588(L){return ((__fsp4589(L) + ('<button class="btn" data-act="printer-driver" data-id="')))}
function __fsp4587(L){return ((__fsp4588(L) + (L.ep.id)))}
function __fsp4586(L){return ((__fsp4587(L) + ('">驱动</button>')))}
function __fsp4585(L){return ((__fsp4586(L) + ('<button class="btn" data-act="close">取消</button>')))}
function __fsp4584(L){return ((__fsp4585(L) + ('<button class="btn pri big" data-act="printer-edit-save" data-id="')))}
function __fsp4583(L){return ((__fsp4584(L) + (L.ep.id)))}
function __fsp4582(L){return ((__fsp4583(L) + ('">保存打印机编辑</button></div>')))}
function __fsc4604(L){
L.ep=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.ep)return null
ensurePrinterMeta(L.ep);
void((showModal)(__fsp4582(L),(true)));
return null
}
function __fsh4581(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4604];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4606(L){
L.vp=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.vp)return null
L.vName=($("#pe-name").value.trim());
if(!L.vName){toast("填打印机名");return null}
L.vIp=($("#pe-ip").value.trim());
if(L.vIp&&!ipParts(L.vIp)){toast("IP 格式不对，如 192.168.1.200");return null}
if(L.vIp&&S.printers.some(function(x){return x.id!==L.id&&x.ip===L.vIp})){
    toast("IP 已被其他打印机占用");return null}
L.vPort=(parseInt($("#pe-port").value,10)||9100);
if(L.vPort<1||L.vPort>65535){toast("端口不对，网口打印机一般 9100");return null}
L.vp.name=L.vName;
L.vp.kind=$("#pe-kind").value;
L.vp.ip=L.vIp;
L.vp.port=L.vPort;
L.vp.interface=$("#pe-interface").value;
L.vp.fault=$("#pe-fault").value;
L.vp.model=$("#pe-model").value.trim();
L.vp.brand=$("#pe-brand").value;
if(!L.vp.brand){L.__up.hit3=(recognizeBrand(L.vp.name+" "+L.vp.model));
    L.vp.brand=L.__up.hit3?L.__up.hit3.brand:""}
L.vp.driver="";
L.vp.on=$("#pe-on").checked;
L.vp.channel=$("#pe-channel").value;
L.vp.paper=$("#pe-paper").value;
L.vp.baud=parseInt($("#pe-baud").value,10)||9600;
L.vp.cut=$("#pe-cut").checked;
L.vp.drawer=$("#pe-drawer").checked;
L.vp.serial=$("#pe-serial").value.trim();
L.vp.mask=$("#pe-mask").value.trim();
L.vp.gateway=$("#pe-gateway").value.trim();
L.vp.dns=$("#pe-dns").value.trim();
L.vp.mac=$("#pe-mac").value.trim();
L.vp.place=$("#pe-place").value.trim();
L.vp.driverName=$("#pe-driver-name").value.trim();
L.vp.driverVer=$("#pe-driver-ver").value.trim();
L.vp.note=$("#pe-note").value.trim();
L.vp.paperType=$("#pe-paper-type").value;
L.vp.com=$("#pe-com").value;
}
function __fsc4607(L){
L.vp.dataBits=parseInt($("#pe-data-bits").value,10)||8;
L.vp.stopBits=parseInt($("#pe-stop-bits").value,10)||1;
L.vp.parity=$("#pe-parity").value;
L.vp.flow=$("#pe-flow").value;
L.vp.density=Math.min(8,Math.max(1,parseInt($("#pe-density").value,10)||4));
L.vp.speed=parseInt($("#pe-speed").value,10)||"";
L.vp.cutMode=$("#pe-cut-mode").value;
L.vp.beepTimes=$("#pe-beep").value===""?"":parseInt($("#pe-beep").value,10)||0;
L.vp.drawerPin=parseInt($("#pe-drawer-pin").value,10)||0;
L.vp.cloudId=$("#pe-cloud-id").value.trim();
L.vp.wifiSsid=$("#pe-wifi-ssid").value.trim();
L.vp.btMac=$("#pe-bt-mac").value.trim();
L.vp.cats=$$(".pe-cat").filter(function(x){return x.checked})
    .map(function(x){return x.value});
L.vp.isDefault=$("#pe-default").checked;
L.vp.isBackup=$("#pe-backup").checked;
L.vp.autoReconnect=$("#pe-auto-reconnect").checked;
if(L.vp.isDefault)S.printers.forEach(function(x){
    if(x.id!==L.vp.id&&printerCat(x.kind).cat===printerCat(L.vp.kind).cat)x.isDefault=false});
if(L.vp.isBackup)S.printers.forEach(function(x){
    if(x.id!==L.vp.id&&printerCat(x.kind).cat===printerCat(L.vp.kind).cat)x.isBackup=false});
ensurePrinterMeta(L.vp);
autoAssignPrinters(true);
log("打印机编辑",L.vp.name+" · "+printerMetaText(L.vp));
closeModal();
save();
render();
toast("打印机已保存："+L.vp.code+" "+L.vp.name+" · "+printerMetaText(L.vp));
return null
}
function __fsh4605(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4606,__fsc4607];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4609(L){
L.rp2=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.rp2)return null
L.rp2.ip="";
L.rp2.port=9100;
L.rp2.interface="网口";
L.rp2.fault="正常";
L.rp2.on=true;
L.rp2.brand="";
L.rp2.model="";
L.rp2.driver="";
ensurePrinterMeta(L.rp2);
autoAssignPrinters(true);
log("打印机恢复默认",L.rp2.name+" · "+printerMetaText(L.rp2));
closeModal();
save();
render();
toast(L.rp2.name+" 已恢复本机默认记录（未下发打印机、未验证连接）");
return null
}
function __fsh4608(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4609];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4611(L){
L.pr=(S.printers.filter(function(p){return p.id===L.id})[0]);
L.pr.on=!L.pr.on;
render();
return null
}
function __fsh4610(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4611];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4613(L){
S.printers=S.printers.filter(function(p){return p.id!==L.id});
render();
return null
}
function __fsh4612(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4613];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4615(L){
L.pr2=(S.printers.filter(function(p){return p.id===L.id})[0]);
if(L.pr2){closeModal();enqueueTestPrint(L.pr2);if(view==="printers")render()}
return null
}
function __fsh4614(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4615];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4617(L){
L.pb=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(L.pb){L.pb.areas=L.pb.areas||[];L.__up.ba=(L.el.getAttribute("data-a"));L.__up.bi=(L.pb.areas.indexOf(L.__up.ba));
    if(L.__up.bi>=0){L.pb.areas.splice(L.__up.bi,1);log("打印机解绑区域",L.pb.name+" / "+L.__up.ba);
     render();toast(L.pb.name+" 已取消绑定 "+L.__up.ba+(L.pb.areas.length?"":"（全部区域）"))}
    else{L.pb.areas.push(L.__up.ba);log("打印机绑定区域",L.pb.name+" / "+L.__up.ba);
     render();toast(L.pb.name+" 已绑定 "+L.__up.ba)}}
return null
}
function __fsh4616(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4617];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4619(L){
L.pa2=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(L.pa2){L.pa2.areas=[];log("打印机绑定区域",L.pa2.name+" / 全部区域");
    render();toast(L.pa2.name+" 已设为全部区域")}
return null
}
function __fsh4618(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4619];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4621(L){
L.bp=(S.printers.filter(function(x){return x.id===L.id})[0]);
if(!L.bp)return null
L.bindFn=(L.act==="printer-bind-usb"?bindPrinterUsb
    :L.act==="printer-bind-bt"?bindPrinterBt:bindPrinterSerial);
L.bindFn(L.bp).then(function(){
    save();closeModal();render();
    toast(L.bp.name+" 已绑定（"+printerChannelLabel(L.bp)+"），正在打测试页");
    enqueueTestPrint(L.bp)})
   .catch(function(e){
    if(e&&e.name==="NotFoundError")toast("没选设备，绑定取消");
    else toast("绑定失败："+((e&&e.message)||e))});
return null
}
function __fsh4620(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc4621];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handlePrinterAct=Object.create(null);
__T_handlePrinterAct["printer-add"]=function(Lup,act,el,id){return __fsh4563(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-scan"]=function(Lup,act,el,id){return __fsh4565(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-search"]=function(Lup,act,el,id){return __fsh4567(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-search-usb"]=function(Lup,act,el,id){return __fsh4569(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-search-bt"]=function(Lup,act,el,id){return __fsh4571(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-driver"]=function(Lup,act,el,id){return __fsh4573(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-driver-save"]=function(Lup,act,el,id){return __fsh4575(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-fix"]=function(Lup,act,el,id){return __fsh4577(Lup,this,arguments,act,el,id)};
__T_handlePrinterAct["printer-assign"]=function(Lup,act,el,id){return __fsh4579(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-edit"]=function(Lup,act,el,id){return __fsh4581(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-edit-save"]=function(Lup,act,el,id){return __fsh4605(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-edit-reset"]=function(Lup,act,el,id){return __fsh4608(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-toggle"]=function(Lup,act,el,id){return __fsh4610(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-del"]=function(Lup,act,el,id){return __fsh4612(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-test"]=function(Lup,act,el,id){return __fsh4614(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-area"]=function(Lup,act,el,id){return __fsh4616(Lup,this,arguments,act,el,id)};
__T_handlePrinterAct["printer-area-all"]=function(Lup,act,el,id){return __fsh4618(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-bind-serial"]=function(Lup,act,el,id){return __fsh4620(Lup,this,arguments,act,el,id)};__T_handlePrinterAct["printer-bind-usb"]=__T_handlePrinterAct["printer-bind-serial"];__T_handlePrinterAct["printer-bind-bt"]=__T_handlePrinterAct["printer-bind-serial"];
function handlePrinterAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handlePrinterAct,L.act)?__T_handlePrinterAct[L.act]:__T_handlePrinterAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
