/* split-deep2: modules/print/15-print-pay-tools.js 第3061-3549行 (part 5/5), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsp105152(__fsL105137){return ('<h3>点菜宝</h3>'
  +'<p class="muted">市面上点菜宝分三种接法：安卓点菜宝连店内 WiFi 直接用本系统服务员点餐；'
  +'品牌点菜宝走品牌云接口，在下面选品牌填开通资料；老式 RF433 点菜宝走基站，在基站设置里填串口或 IP。</p>'
  +'<div class="row" style="margin-bottom:14px"><button class="btn pri big" data-act="go" data-v="waiter">打开服务员点餐（点菜宝用）</button></div>'
  +'<h3 style="margin-top:6px">基站设置</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>基站类型</span><select id="db-base-type" aria-label="基站类型">'
  +[["wifi","WiFi 无线基站（AP）"],["lan","网口基站"],["rf433","RF433 基站（串口）"],["bt","蓝牙基站"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(__fsL105137.b.type===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>WiFi 名称（SSID）</span><input id="db-base-ssid" value="'+esc(__fsL105137.b.ssid||"")+'" placeholder="店内 WiFi 名称" aria-label="基站WiFi名称"></label>'
  +'<label class="f"><span>基站 IP</span><input id="db-base-ip" value="'+esc(__fsL105137.b.ip||"")+'" placeholder="192.168.1.10" aria-label="基站IP"></label>'
  +'<label class="f"><span>端口</span><input id="db-base-port" type="number" value="'+(__fsL105137.b.port||8899)+'" aria-label="基站端口"></label>'
  +'<label class="f"><span>频道 / 信道</span><select id="db-base-channel" aria-label="基站频道">'
  +["1","2","3","4","5","6","7","8","9","10","11","自动"].map(function(c){
    return '<option'+(String(__fsL105137.b.channel)===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>串口</span><select id="db-base-com" aria-label="基站串口">'
  +["COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8"].map(function(c){
    return '<option'+(__fsL105137.b.com===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>波特率</span><select id="db-base-baud" aria-label="基站波特率">'
  +["4800","9600","19200","38400","57600","115200"].map(function(c){
    return '<option'+(String(__fsL105137.b.baud)===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>发射功率</span><select id="db-base-power" aria-label="基站功率">'
  +["低","中","高"].map(function(c){
    return '<option'+(__fsL105137.b.power===c?" selected":"")+">"+c+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="db-base-save">保存基站设置</button>'
  +'<button class="btn big" data-act="db-base-test">测试基站连接</button>'
  +'<span class="muted" id="db-base-msg">'+esc(window._dbBaseMsg||"")+"</span></div>"
  +'<h3 style="margin-top:22px">品牌对接</h3>'
  +'<div class="row" style="flex-wrap:wrap;margin-bottom:12px">'
  +DB_BRANDS.map(function(x){
    var on=__fsL105137.d.brands[x[0]]&&(__fsL105137.d.brands[x[0]].storeId||__fsL105137.d.brands[x[0]].appId);
    return '<button class="btn'+(dbBrandSel===x[0]?" pri":"")+'" data-act="db-brand-pick" data-v="'+x[0]+'">'
     +esc(x[1])+(on?" · 已配置":"")+"</button>"}).join("")
  +'</div>'
  +'<div class="card" style="margin:0"><b style="font-size:16px">'+esc(__fsL105137.brand[1])+"</b>"
  +'<p class="muted" style="margin:8px 0">'+esc(__fsL105137.brand[2])+"。"+esc(__fsL105137.brand[3])+"。</p>"
  +'<div class="cols">'
  +'<label class="f"><span>门店ID</span><input id="db-brand-store" value="'+esc(__fsL105137.cfg.storeId||"")+'" placeholder="品牌给的门店ID" aria-label="点菜宝门店ID"></label>'
  +'<label class="f"><span>AppID / 账号</span><input id="db-brand-app" value="'+esc(__fsL105137.cfg.appId||"")+'" placeholder="品牌给的 AppID 或账号" aria-label="点菜宝AppID"></label>'
  +'<label class="f"><span>密钥 / 密码</span><input id="db-brand-key" type="password" value="'+esc(__fsL105137.cfg.key||"")+'" placeholder="品牌给的密钥" aria-label="点菜宝密钥"></label>'
  +'<label class="f"><span>服务器地址</span><input id="db-brand-server" value="'+esc(__fsL105137.cfg.server||"")+'" placeholder="品牌接口地址或收银台局域网地址" aria-label="点菜宝服务器地址"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="db-brand-save">保存对接配置</button>'
  +'<span class="muted">'+((__fsL105137.cfg.storeId||__fsL105137.cfg.appId)?"已配置，保存后按品牌接口同步订单":"还没配置，填开通资料后保存")+"</span></div></div>"
  +'<h3 style="margin-top:22px">协议对接（各品牌基本通用）</h3>'
  +'<p class="muted">点菜宝协议市面上基本就四类，命令都差不多：开台、点菜、加菜、退菜、催菜、结账、叫服务员。'
  +'老式走 RF433/串口帧，安卓走 WiFi 的 TCP JSON 或 HTTP 接口。下面能生成和解析报文，拿真机发一帧贴进来就能验。</p>'
  +'<div class="cols">'
  +'<label class="f"><span>协议类型</span><select id="db-proto" aria-label="点菜宝协议">'
  +'<option value="rf433">RF433 / 串口帧（AA55）</option>'
  +'<option value="tcp">WiFi TCP JSON</option>'
  +'<option value="http">HTTP 接口</option></select></label>'
  +'<label class="f"><span>校验方式</span><select id="db-chk" aria-label="点菜宝校验">'
  +'<option value="xor">异或校验</option><option value="sum">累加校验</option></select></label>'
  +'<label class="f"><span>设备号</span><input id="db-devnum" type="number" value="1" min="1" max="255" aria-label="点菜宝设备号"></label>'
  +'<label class="f"><span>命令</span><select id="db-cmd" aria-label="点菜宝命令">'
  +DB_CMDS.map(function(c){return '<option value="'+c[0]+'">'+c[0]+" "+c[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>数据（十六进制，如桌号人数 01 04）</span><input id="db-data" value="01 04" aria-label="点菜宝数据"></label>'
  +'</div>'
  +'<div class="row"><button class="btn pri" data-act="db-frame-build">生成报文</button>'
  +'<button class="btn" data-act="db-json-build">生成点菜 JSON</button></div>'
  +'<label class="f" style="margin-top:12px"><span>报文（可粘贴真机发来的帧解析）</span>'
  +'<textarea id="db-frame" rows="4" aria-label="点菜宝报文" placeholder="AA 55 …">'+esc(window._dbFrame||"")+"</textarea></label>"
  +'<div class="row"><button class="btn pri" data-act="db-frame-parse">解析报文</button>'
  +'<span class="muted" id="db-frame-msg">')}
function __fsp105153(__fsL105137){return (esc(window._dbFrameMsg||""))}
function __fsp105151(__fsL105137){return ((__fsp105152(__fsL105137) + __fsp105153(__fsL105137)))}
function __fsp105150(__fsL105137){return ((__fsp105151(__fsL105137) + ("</span></div>")))}
function __fsp105149(__fsL105137){return ((__fsp105150(__fsL105137) + ('<p class="muted" style="margin-top:10px">命令表：')))}
function __fsp105148(__fsL105137){return ((__fsp105149(__fsL105137) + (DB_CMDS.map(function(c){return c[0]+" "+c[1]}).join(" · "))))}
function __fsp105147(__fsL105137){return ((__fsp105148(__fsL105137) + ('。HTTP 接口：POST /api/order，报文 {cmd:"order",table:"A1",waiter:"小王",items:[{dish:"回锅肉",qty:1}]}，')))}
function __fsp105146(__fsL105137){return ((__fsp105147(__fsL105137) + ('开台 cmd=open、加菜 cmd=add、退菜 cmd=return、催菜 cmd=urge、结账 cmd=pay、叫服务员 cmd=call。</p>')))}
function __fsp105145(__fsL105137){return ((__fsp105146(__fsL105137) + ('<h3 style="margin-top:22px">我的点菜宝</h3>')))}
function __fsp105154(__fsL105137){return (__fsL105137.d.devices.length?__fsL105137.d.devices.map(function(dev){
     var bn=(DB_BRANDS.filter(function(x){return x[0]===dev.brand})[0]||[])[1]||dev.brand;
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<b>'+esc(dev.no)+'</b><span>'+esc(bn)+'</span>'
      +(dev.waiter?'<span class="muted">服务员 '+esc(dev.waiter)+"</span>":"")
      +'<span class="badge b-free">已登记</span><span class="grow"></span>'
      +'<button class="btn" data-act="go" data-v="waiter">点菜</button>'
      +'<button class="btn danger" data-act="db-dev-del" data-id="'+dev.id+'">删除</button></div>'}).join("")
   :'<p class="muted">还没有登记点菜宝，在下面加一台。</p>')}
function __fsp105144(__fsL105137){return ((__fsp105145(__fsL105137) + __fsp105154(__fsL105137)))}
function __fsp105143(__fsL105137){return ((__fsp105144(__fsL105137) + ('<div class="cols" style="margin-top:12px">')))}
function __fsp105142(__fsL105137){return ((__fsp105143(__fsL105137) + ('<label class="f"><span>点菜宝编号</span><input id="db-dev-no" placeholder="如 1号机" aria-label="点菜宝编号"></label>')))}
function __fsp105141(__fsL105137){return ((__fsp105142(__fsL105137) + ('<label class="f"><span>品牌</span><select id="db-dev-brand" aria-label="点菜宝品牌">')))}
function __fsp105140(__fsL105137){return ((__fsp105141(__fsL105137) + (DB_BRANDS.map(function(x){return '<option value="'+x[0]+'">'+esc(x[1])+"</option>"}).join(""))))}
function __fsp105139(__fsL105137){return ((__fsp105140(__fsL105137) + ('</select></label>')))}
function __fsp105138(__fsL105137){return ((__fsp105139(__fsL105137) + ('<label class="f"><span>服务员</span><input id="db-dev-waiter" placeholder="谁拿这台" aria-label="点菜宝服务员"></label></div>')))}
function __fsc105155(__fsL105137){
__fsL105137.d=(ensureDianbao());__fsL105137.b=(__fsL105137.d.base);
__fsL105137.brand=(DB_BRANDS.filter(function(x){return x[0]===dbBrandSel})[0]||DB_BRANDS[0]);
__fsL105137.cfg=(__fsL105137.d.brands[__fsL105137.brand[0]]||{});
__fsL105137.h=((__fsp105138(__fsL105137) + ('<div class="row"><button class="btn pri big" data-act="db-dev-add">添加点菜宝</button></div>')));
return {__r:1,v:(__fsL105137.h)};
}
function dianbaoHtml(){var __fsL105137={__this:this,__args:arguments};var __hs=[__fsc105155];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105137);if(__o&&__o.__r)return __o.v}}

function softCenterHtml(){
 var items=[
  ["酷狗音乐","店里放歌","open","https://www.kugou.com/download/","打开官网下载"],
  ["搜狗输入法","打字输入","open","https://pinyin.sogou.com/","打开官网下载"],
  ["向日葵远程","远程协助","open","https://sunlogin.oray.com/download","打开官网下载"],
  ["离线万能驱动包","打印机驱动不用联网预装","universal","","一键预装"],
  ["微信","微信电脑版","soft","wechat","一键下载安装"],
  ["谷歌浏览器","Chrome","soft","chrome","一键下载安装"],
  ["解压缩软件 7-Zip","免费，解 zip/rar/7z，已内置","soft","7zip","一键安装（内置）"],
  ["Office 办公（WPS 免费版）","Word/Excel 兼容，老版微软 Office 不免费，用免费 WPS","soft","wps","一键下载安装"]];
 return '<h3>软件中心</h3><p class="muted">点安装自动下载官网安装包并打开安装；标内置的不用联网。</p>'
  +items.map(function(it){
    var act=it[2]==="soft"?'data-act="soft-install" data-v="'+it[3]+'"'
      :it[2]==="universal"?'data-act="driver-universal"'
      :'data-act="driver-open" data-url="'+it[3]+'"';
    return '<div class="row" style="justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)">'
     +'<div><b style="font-size:17px">'+it[0]+'</b><div class="muted">'+it[1]+'</div></div>'
     +'<button class="btn pri big" '+act+'>'+it[4]+'</button></div>'}).join("")}
function toolDetailHtml(){
 return {receipt:receiptSettingsHtml,calc:calcHtml,shot:shotHtml,remote:remoteHtml,ime:imeHtml,zip:zipHtml,
  ip:ipHtml,chrome:chromeHtml,music:musicHtml,wechat:wechatHtml,driver:driverHtml,
  net:netHtml,qrgen:qrGenHtml,barcode:barcodeHtml,note:noteHtml,links:linksHtml,
  sysinfo:sysInfoHtml,cache:cacheHtml,logexp:logExpHtml,weather:weatherHtml,dianbao:dianbaoHtml,softcenter:softCenterHtml}[toolSel]()
  ||calcHtml()}
/* 小票单据设置：放在打印页首，不在系统设置 */
var ticketEditType="bill";
function tf(id,label,val,type,opts){
 if(type==="sel")return '<label class="f"><span>'+label+'</span><select id="'+id+'" aria-label="'+label+'">'
  +opts.map(function(o){return '<option value="'+o[0]+'"'+(String(val)===String(o[0])?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>";
 return '<label class="f"><span>'+label+'</span><input id="'+id+'" aria-label="'+label
  +'" type="'+(type||"text")+'" value="'+esc(val==null?"":val)+'"></label>'}
function tsw(id,label,on){
 return '<label class="switch"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+"> "+label+"</label>"}
function __fsc105157(__fsL105156){
__fsL105156.sec=function sec(title,sub,body,open){
  return '<details class="rcpt-sec"'+(open?" open":"")+'><summary>'+title
   +(sub?'<small>'+sub+"</small>":"")+"</summary>"
   +'<div class="rcpt-body">'+body+"</div></details>"};
__fsL105156.actions=function actions(){
  return '<div class="rcpt-actions"><button class="btn pri big" data-act="receipt-save">保存'
   +ticketLabel(__fsL105156.type)+'设置</button>'
   +'<button class="btn" data-act="receipt-preview">预览单据</button>'
   +'<button class="btn" data-act="ticket-test-print">测试打印</button>'
   +'<button class="btn" data-act="receipt-reset">恢复默认</button></div>'};
}
function __fsc105158(__fsL105156){
__fsL105156.cfg=(ensureReceiptCfg());__fsL105156.type=(ticketEditType);__fsL105156.tc=(ensureTicketCfg(__fsL105156.type));
__fsL105156.groups=([["前台","前台单据"],["厨房","后厨单据"],["标签","标签单据"]]);
__fsL105156.fieldGrp=({showStore:"店面",showLogo:"店面",showPhone:"店面",showAddr:"店面",showTail:"店面",
  showBillNo:"单据",showSeq:"单据",showTable:"单据",showPeople:"单据",showTime:"单据",
  showOpenedAt:"单据",showWaiter:"单据",showCashier:"单据",showStation:"单据",showReprintMark:"单据",
  showUnitPrice:"菜品",showQty:"菜品",showAmount:"菜品",showNote:"菜品",showTaste:"菜品",showWeight:"菜品",
  showMember:"会员",showPoints:"会员",showBalance:"会员"});
__fsL105156.storeBody=('<div class="param-grid">'
  +tf("rp-name","店名",S.store.name)+tf("rp-phone","联系电话",S.store.phone)
  +tf("rp-addr","店铺地址",S.store.address)
  +'<label class="f"><span>系统维护联系方式（总部维护，商家不可改）</span><input id="rp-maint" disabled style="opacity:.55;background:#eee" value="'+esc(hqContact().maint||("维护电话 "+hqContact().phone))+'"></label>' 
  +'</div><div class="row" style="margin-top:12px">'
  +'<label class="btn">上传店标<input type="file" id="rp-logo" accept="image/*" style="display:none"></label>'
  +(safeQr(S.store.logo)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(S.store.logo))+'" alt="店铺店标" style="width:44px;height:44px;object-fit:contain;border-radius:10px"><button class="btn" data-act="rp-logo-clear">去掉店标</button>':"")
  +'<label class="btn">上传二维码<input type="file" id="rp-qr" accept="image/*" style="display:none"></label>'
  +(safeQr(S.store.qr)?'<img loading="lazy" decoding="async" src="'+esc(safeQr(S.store.qr))+'" alt="单据二维码" style="width:44px;height:44px;object-fit:contain;border-radius:10px"><button class="btn" data-act="rp-qr-clear">改回自动生成</button>':"")
  +"</div>");
__fsL105156.layoutBody=('<div class="param-grid">'
  +tf("tk-paper","纸宽",__fsL105156.tc.paper,"sel",[["80","80mm"],["58","58mm"]])
  +tf("tk-font","正文字号",__fsL105156.tc.font,"sel",[12,13,14,15,16,18,20].map(function(n){return[n,n+"px"]}))
  +tf("tk-title-font","标题字号",__fsL105156.tc.titleFont,"sel",[16,18,20,22,24,28].map(function(n){return[n,n+"px"]}))
  +tf("tk-line-height","行距",__fsL105156.tc.lineHeight,"number")
  +tf("tk-margin","边距（mm）",__fsL105156.tc.marginMm,"number")
  +tf("tk-align","对齐",__fsL105156.tc.align,"sel",[["left","左对齐"],["center","居中"]])
  +tf("tk-separator","分隔线",__fsL105156.tc.separator,"sel",[["-","虚线 -"],["=","双线 ="],["*","星线 *"],["·","点线 ·"],["none","无分隔线"]])
  +tf("tk-lang","语言",__fsL105156.tc.lang,"sel",[["zh","中文"],["zh-en","中英双语标题"]])
  +'</div><div class="param-sec">菜品排列</div><div class="param-grid">'
  +tf("tk-sort","菜品排序",__fsL105156.tc.sortItems,"sel",[["order","下单顺序"],["cat","按分类"],["price","按价格"]])
  +tf("tk-merge-mode","相同菜品",__fsL105156.tc.mergeSame?"merge":"split","sel",
    [["merge","合并成一行"],["split","逐行分开"]])
  +tf("tk-field-order","版块顺序",__fsL105156.tc.fieldOrder,"sel",
    [["head,items,fees,discount,pay,member,foot","标准顺序"],
     ["head,member,items,fees,discount,pay,foot","会员在菜品前"],
     ["head,items,discount,fees,pay,member,foot","优惠在费用前"],
     ["head,items,fees,discount,member,pay,foot","会员在支付前"]])
  +'</div><div class="param-switches">'
  +tsw("tk-bold-title","标题加粗",__fsL105156.tc.boldTitle)+tsw("tk-bold-amount","金额加粗",__fsL105156.tc.boldAmount)
  +tsw("tk-hide-returned","隐藏已退菜",__fsL105156.tc.hideReturned)
  +tsw("tk-hide-gift-price","赠菜不显价",__fsL105156.tc.hideGiftPrice)+"</div>");
__fsL105156.titleBody=('<div class="param-grid">'
  +tf("tk-title","单据标题",__fsL105156.tc.titleCustom)
  +tf("tk-header","页眉文字",__fsL105156.tc.headerText)
  +tf("tk-footer","页脚文字",__fsL105156.tc.footerText)
  +tf("tk-ad","广告语",__fsL105156.tc.adText)
  +tf("tk-store-align","店名位置",__fsL105156.tc.storeAlign||"center","sel",[["left","靠左"],["center","居中"],["right","靠右"]])
  +tf("tk-title-align","单据名称位置",__fsL105156.tc.titleAlign||"center","sel",[["left","靠左"],["center","居中"],["right","靠右"]])
  +tf("tk-title-pos","店名/单据名顺序",__fsL105156.tc.titlePos||"afterStore","sel",[["afterStore","店名在上，单据名在下"],["top","单据名在上，店名在下"]])
  +"</div>");
__fsL105156.fieldBody=('<div class="rcpt-field-head"><span>显示字段</span><span>字号</span><span>显示内容</span><span>排序</span></div>'
  +'<div class="rcpt-fields">'
  +ticketFieldSeq(__fsL105156.tc).map(function(key){
    var label=(TICKET_FIELDS.filter(function(x){return x[0]===key})[0]||[])[1]||key;
    var fc=ticketFieldCfg(__fsL105156.tc,key);
    return '<div class="rcpt-field-row">'
     +'<span>'+tsw("tk-"+key,label,__fsL105156.tc[key])
     +'<span class="rcpt-grp">'+(__fsL105156.fieldGrp[key]||"金额")+"</span></span>"
     +'<select id="tkf-size-'+key+'" aria-label="'+label+'字号">'
     +[0,12,14,16,18,20,24,28,32].map(function(n){
       return '<option value="'+n+'"'+(fc.size===n?" selected":"")+">"
        +(n?n+"px":"跟随正文")+"</option>"}).join("")
     +"</select>"
     +'<input type="text" id="tkf-text-'+key+'" aria-label="'+label+'内容" placeholder="留空用默认" value="'+esc(fc.text)+'">'
     +'<span class="rcpt-move"><button class="btn" data-act="ticket-field-up" data-v="'+key+'" aria-label="'+label+'上移">↑</button>'
     +'<button class="btn" data-act="ticket-field-down" data-v="'+key+'" aria-label="'+label+'下移">↓</button></span>'
     +"</div>"}).join("")
  +"</div>");
__fsL105156.qrBody=('<div class="param-switches">'
  +tsw("tk-showQr","显示二维码",__fsL105156.tc.showQr)+tsw("tk-showBarcode","显示条码（单号）",__fsL105156.tc.showBarcode)
  +'</div><div class="param-grid">'
  +tf("tk-qr-size","二维码大小（px）",__fsL105156.tc.qrSize,"number")
  +tf("tk-logo-size","店标大小（px）",__fsL105156.tc.logoSize,"number")
  +tf("tk-qr-pos","二维码位置",__fsL105156.tc.qrPos,"sel",[["foot","尾部"],["head","头部"]])
  +"</div>");
__fsL105156.stationOpts=([["","不指定"],["前台","前台"],["厨房","厨房"],["凉菜","凉菜"],["吧台","吧台"],["面点","面点"],["烧烤","烧烤"],["酒水","酒水"]]);
if(__fsL105156.tc.station&&!__fsL105156.stationOpts.some(function(o){return o[0]===__fsL105156.tc.station}))
  __fsL105156.stationOpts.push([__fsL105156.tc.station,__fsL105156.tc.station]);
}
function __fsc105159(__fsL105156){
__fsL105156.printBody=('<div class="param-switches">'
  +tsw("tk-enabled","启用这张单据",__fsL105156.tc.enabled)
  +tsw("tk-auto","自动打印",__fsL105156.tc.autoPrint)
  +tsw("tk-one-dish","一菜一纸",__fsL105156.tc.oneDishPerPaper)
  +tsw("tk-move-items","转台合台展示菜品",__fsL105156.tc.moveShowItems!==false)
  +tsw("tk-drawer","打印后弹钱箱",__fsL105156.tc.drawer)
  +'</div><div class="param-grid">'
  +tf("tk-printer-kind","打印机类别",__fsL105156.tc.printerKind,"sel",
    [["前台","前台"],["厨房","厨房"],["凉菜","凉菜"],["吧台","吧台"],["标签","标签"],["跟随","跟随下单区域"]])
  +'<label class="f"><span>指定打印机</span>'
  +'<select id="tk-printer-id" aria-label="指定打印机">'
  +'<option value="">按类别自动选</option>'
  +S.printers.map(function(pr){
    return '<option value="'+pr.id+'"'+(__fsL105156.tc.printerId===pr.id?" selected":"")
     +">"+esc((pr.code?pr.code+" ":"")+pr.name)+"</option>"}).join("")
  +"</select></label>"
  +tf("tk-station","档口",__fsL105156.tc.station,"sel",__fsL105156.stationOpts)
  +tf("tk-copies","打印份数",__fsL105156.tc.copies,"number")
  +tf("tk-cut","切纸",__fsL105156.tc.cut,"sel",[["full","全切"],["partial","半切"],["none","不切纸"]])
  +tf("tk-feed","走纸行数",__fsL105156.tc.feedLines,"number")
  +tf("tk-beep","蜂鸣次数",__fsL105156.tc.beepTimes,"number")
  +tf("tk-delay","延迟打印（秒）",__fsL105156.tc.delaySec,"number")
  +"</div>");
__fsL105156.h=('<div class="card" id="receiptCard">'
  +'<h3>单据编辑 · '+ticketLabel(__fsL105156.type)+'</h3>'
  +'<div class="rcpt-head"><span class="sp"></span>'+__fsL105156.actions()+"</div>"
  +'<div class="rcpt-groups">'
  +__fsL105156.groups.map(function(g){
    return '<div class="rcpt-group"><span>'+g[1]+'</span>'
     +'<div class="ticket-tabs" role="group" aria-label="'+g[1]+'">'
     +TICKET_TYPES.filter(function(x){return x[2]===g[0]}).map(function(x){
       return '<button data-act="ticket-tab" data-v="'+x[0]+'" class="'+(__fsL105156.type===x[0]?"on":"")+'">'+x[1]+"</button>"}).join("")
     +"</div></div>"}).join("")
  +"</div>"
  +'<div class="rcpt-layout"><div class="rcpt-main">'
  +__fsL105156.sec("店面信息","所有单据共用",__fsL105156.storeBody)
  +__fsL105156.sec("纸张版式",__fsL105156.tc.paper+"mm · 正文"+__fsL105156.tc.font+"px",__fsL105156.layoutBody)
  +__fsL105156.sec("标题 · 页眉页脚","",__fsL105156.titleBody)
  +__fsL105156.sec("字段设置","显示 · 字号 · 内容 · 排序",__fsL105156.fieldBody)
  +__fsL105156.sec("二维码 · 条码","",__fsL105156.qrBody)
  +__fsL105156.sec("打印动作",__fsL105156.tc.copies+"份 · "+__fsL105156.tc.printerKind,__fsL105156.printBody)
  +__fsL105156.actions()
  +'</div><div class="rcpt-preview"><h4>预览 · '+ticketLabel(__fsL105156.type)+"</h4>"
  +receiptHtml(ticketSampleText(__fsL105156.type),__fsL105156.type)
  +"</div></div></div>");
return {__r:1,v:(__fsL105156.h)};
}
