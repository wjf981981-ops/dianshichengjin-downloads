function __fsc105107(__fsL105100){
if(__fsL105100.pr.amountFen==null){
   __fsL105100.__up.diffs.push({kind:"平台行缺金额",outTradeNo:__fsL105100.pr.outTradeNo,tradeNo:__fsL105100.pr.tradeNo,
    detail:"平台单 "+(__fsL105100.pr.outTradeNo||__fsL105100.pr.tradeNo)+" 没有金额，无法核金额"});__fsL105100.bad=true}
  else{
   __fsL105100.lf=(payReconLocalFen(__fsL105100.loc));
   /* 退款行平台金额可正可负, 两边都是退款才比绝对值; 其余带符号比 */
   __fsL105100.amtOk=((__fsL105100.prKind==="refund"&&__fsL105100.locKind==="refund")
    ?Math.abs(__fsL105100.pr.amountFen)===Math.abs(__fsL105100.lf):__fsL105100.pr.amountFen===__fsL105100.lf);
   if(!__fsL105100.amtOk){
    __fsL105100.__up.diffs.push({kind:"金额不一致",outTradeNo:__fsL105100.pr.outTradeNo||__fsL105100.loc.outTradeNo,
     tradeNo:__fsL105100.pr.tradeNo||__fsL105100.loc.tradeNo,amountFen:__fsL105100.pr.amountFen,localFen:__fsL105100.lf,
     detail:"平台 "+money(__fsL105100.pr.amountFen/100)+" 元 ≠ 本地 "+money(__fsL105100.lf/100)
      +" 元（差 "+money((__fsL105100.pr.amountFen-__fsL105100.lf)/100)+" 元）"});__fsL105100.bad=true}}
if(!__fsL105100.bad)__fsL105100.__up.matched++
}
function __fsd105103(Lup,__this,__args,pr){var __fsL105100={__up:Lup,__this:__this,__args:__args};__fsL105100.pr=pr;var __hs=[__fsc105104,__fsc105105,__fsc105106,__fsc105107];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105100);if(__o&&__o.__r)return __o.v}}
function __fsp105102(__fsL105100){return (function (pr){return __fsd105103(__fsL105100,this,arguments,pr)})}
function __fsc105108(__fsL105100){
if(typeof payAdminOk==="function"&&!payAdminOk())
  return {__r:1,v:({ok:false,error:"平台对账仅老板/店长可做"})};
__fsL105100.parsed=(payReconParseCsv(__fsL105100.text));
if(__fsL105100.parsed.error)return {__r:1,v:({ok:false,error:__fsL105100.parsed.error})};
__fsL105100.locals=(payRecordsAll().slice());
__fsL105100.diffs=([]);__fsL105100.matched=(0);__fsL105100.seenLocal=({});
void((__fsL105100.parsed.rows).forEach(__fsp105102(__fsL105100)));
__fsL105100.locals.forEach(function(r){
  if(__fsL105100.seenLocal[__fsL105100.locKey(r)])return;
  if(["已支付","已退款","已支付未记账"].indexOf(r.status)<0)return;
  __fsL105100.diffs.push({kind:"本地有平台无",outTradeNo:r.outTradeNo||"",tradeNo:r.tradeNo||"",
   localFen:payReconLocalFen(r),
   detail:"本地单 "+(r.outTradeNo||r.tradeNo)+"（"+r.status+" "+money(payReconLocalFen(r)/100)
    +" 元）平台账单里没有，查账单日期范围/是否未到账"})});
__fsL105100.res=({ok:true,at:localToday()+" "+nowT(),total:__fsL105100.parsed.rows.length,
  matched:__fsL105100.matched,diffCount:__fsL105100.diffs.length,diffs:__fsL105100.diffs.slice(0,500)});
S.payReconLast={at:__fsL105100.res.at,total:__fsL105100.res.total,matched:__fsL105100.matched,
  diffCount:__fsL105100.diffs.length,diffs:__fsL105100.diffs.slice(0,200)};
log("平台对账","导入平台账单 "+__fsL105100.res.total+" 笔，对上 "+__fsL105100.matched+" 笔，差异 "+__fsL105100.diffs.length+" 笔");
save();
return {__r:1,v:(__fsL105100.res)};
}
function payReconcileCsv(text){var __fsL105100={__this:this,__args:arguments};__fsL105100.text=text;var __hs=[__fsc105101,__fsc105108];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105100);if(__o&&__o.__r)return __o.v}}
function payReconHtml(){
 var r=S.payReconLast;if(!r)return "";
 return '<div id="payReconBox" style="margin-top:10px;border:1.5px solid '
  +(r.diffCount?"#c93b32":"#00a870")+';border-radius:12px;padding:10px 14px">'
  +'<b>上次对账 '+esc(r.at)+'：平台账单 '+r.total+' 笔，对上 '+r.matched
  +' 笔，差异 '+r.diffCount+' 笔</b>'
  +(r.diffs&&r.diffs.length?r.diffs.map(function(d){
    return '<div style="padding:4px 0;border-top:1px solid var(--line)"><span class="badge b-busy">'
     +esc(d.kind)+'</span> '+esc(d.detail||"")+'</div>'}).join("")
   :'<div class="muted">没有差异，平台与本地逐笔对上。</div>')
  +(r.diffCount>(r.diffs||[]).length?'<div class="muted">差异太多，只列前 '
    +(r.diffs||[]).length+' 笔，共 '+r.diffCount+' 笔</div>':"")
  +'</div>'}
function payAdminOk(){try{var r=currentRoleName();
 return r==="集团总经理"||r==="老板"||r==="店长"}catch(e){return false}}/*auditD-pay*/
function payGatewayCardHtml(){
 var c=ensurePayCfg();
 var ready=payReady();
 if(!payAdminOk())return '<div class="card" id="payGatewayCard"><h3>真支付（微信 / 支付宝）</h3>'
  +'<p class="muted">当前状态：<b>'+(ready?"已开通":"未开通")+'</b> · 支付设置仅老板/店长可查看修改</p></div>';
 return '<div class="card" id="payGatewayCard"><h3>真支付（微信 / 支付宝）</h3>'
  +'<p class="muted">开通后结账扫客人付款码或出示收款码，通道确认到账才结账，'
  +'退款原路退回。费率按服务商给的填（千分之几），只做记录。'
  +(ready?'当前状态：<b style="color:#00a870">已开通</b>'
    :'当前状态：<b>未开通</b>，结账微信/支付宝按线下已收款记账')+"</p>"
  +'<label class="switch"><input type="checkbox" id="pg-enabled"'
  +(c.enabled?" checked":"")+'> 开通真支付</label>'
  +'<div class="cols"><label class="f"><span>通道</span>'
  +'<select id="pg-mode" aria-label="支付通道">'
  +'<option value="provider"'+(c.mode==="provider"?" selected":"")+'>聚合支付服务商接口</option>'
  +'<option value="cloud"'+(c.mode==="cloud"?" selected":"")+'>点食成金云端代签（云端开通商户）</option>'
  +'</select></label>'
  +'<label class="f"><span>服务商接口地址</span><input id="pg-url" value="'
  +esc(c.apiUrl)+'" placeholder="https://服务商接口域名" aria-label="支付接口地址"></label>'
  +'<label class="f"><span>商户号</span><input id="pg-mch" value="'
  +esc(c.mchId)+'" placeholder="服务商给的商户号" aria-label="支付商户号"></label>'
  +'<label class="f"><span>接口密钥</span><input id="pg-secret" type="password" value="" '
  +'placeholder="'+(c.secret?"已保存，不回显；要改才填新的":"服务商给的密钥")
  +'" aria-label="支付接口密钥" autocomplete="off"></label>'
  +'<label class="f"><span>签名方式</span><select id="pg-sign" aria-label="支付签名方式">'
  +'<option value="md5"'+(c.signType==="md5"?" selected":"")+'>MD5（参数排序+key， 大写）</option>'
  +'<option value="none"'+(c.signType==="none"?" selected":"")+'>不签名（接口自带鉴权）</option>'
  +'</select></label>'
  +'<label class="f"><span>费率（千分之）</span><input id="pg-rate" type="number" step="0.1" min="0" value="'
  +esc(c.rate)+'" aria-label="支付费率"></label></div>'
  +'<div class="row"><button class="btn pri big" data-act="pay-gateway-save">保存真支付设置</button>'
  +'<button class="btn" data-act="pay-gateway-test">测试接口连接</button>'
  +'<span class="muted" id="pg-msg"></span></div>'
  +'<p class="muted" style="margin-top:10px">接口约定（给服务商/云端对接）：'
  +'POST 接口地址/create 下单（mchId、outTradeNo、amountFen 分、method wechat/alipay、'
  +'authCode 付款码可空、subject、sign），返回 tradeNo、codeUrl 收款码、status；'
  +'POST /query 查单返回 status=paid/pending/failed；POST /refund 退款；POST /close 关单。'
  +'云端代签模式由云端保管微信/支付宝商户证书签名，本机不存证书，要先云端登录。</p>'
  +(S.payRecords.length
   ?'<h3 style="margin-top:16px">真支付记录</h3>'
    +S.payRecords.slice(0,8).map(function(r){
      return '<div class="row" style="padding:7px 0;border-top:1px solid var(--line)">'
       +'<span class="badge '+(r.status==="已支付"?"b-free"
         :r.status==="已退款"?"b-res":"b-busy")+'">'+esc(r.status)+"</span>"
       +'<span class="grow">'+esc(r.label||"")+" · "
       +(r.method==="alipay"?"支付宝":"微信")+" · "+esc(r.time)
       +(r.tradeNo?'<br><span class="muted">交易号 '+esc(r.tradeNo)+"</span>":"")
       +'</span><b class="money">'+money(r.amount)+"</b></div>"}).join("")
   :'<p class="muted" style="margin-top:10px">暂无真支付记录，开通后每笔到账/退款都记在这里。</p>')
  +'<h3 style="margin-top:16px">平台账单对账</h3>'
  +'<p class="muted">真平台自动下载账单还没接通（要真通道开通后对接）；现在从服务商/微信/支付宝商户后台下载账单 CSV 导入这里，'
  +'按商户单号/平台交易号和金额与本地真支付记录逐笔比对，差异逐条列出。CSV 要有表头：商户订单号,平台交易号,金额,状态（金额单位元；也认 amountFen 分）。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px"><label class="btn pri">导入平台账单 CSV'
  +'<input type="file" id="pay-recon-file" accept=".csv,.tsv,.txt" style="display:none"></label>'
  +'<button class="btn" data-act="pay-recon-run">用下面粘贴的内容对账</button></div>'
  +'<label class="f" style="margin-top:8px"><span>或粘贴平台账单 CSV 内容</span>'
  +'<textarea id="pay-recon-text" rows="4" placeholder="商户订单号,平台交易号,金额,状态"></textarea></label>'
  +payReconHtml()
  +"</div>"}

/* ---------- 工具模块：计算器/截图/向日葵远程/输入法/解压/IP修改/浏览器/音乐/微信/驱动 ----------
   网页里能真做的（计算器、截图、改打印机IP记录）直接做；
   本地 exe（向日葵/搜狗/7-Zip/Chrome/酷狗/微信/驱动）网页不能直接启动，给官方打开/下载入口，不假装已启动。 */
var toolSel="",calcExpr="",calcHist=[],ipSelId="",shotUrl="",remotePass="";
var netBusy=false,netResults=null,qrGen={type:"text",text:"",size:320,label:"",done:""},
 barGen={type:"ean13",code:"690123456789",label:"",done:"",copies:12,size:50},
 barPrintMode=false,notePrintMode=false,
 noteSelId="",logKind="all",wxBusy=false,wxData=null,wxErr="",cacheInfo=null,
 diskInfo=null,diskBusy=false,diskErr=false;
function toolCopy(txt,msg){
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(txt).then(function(){toast(msg||"已复制")},
   function(){toast("复制没成功，手动选文字复制")});
 else toast("复制失败")}
function toolDownloadUrl(url,name){
 var a=document.createElement("a");a.href=url;a.download=name;
 document.body.appendChild(a);a.click();a.remove()}
var TOOLS=[
 ["receipt","单据","结账单/预结单/后厨单等每张单据，字段大小内容排序",""],
 ["calc","计算器","加减乘除、百分比，带历史记录",""],
 ["shot","截图","截当前页面，保存成图片",""],
 ["remote","远程协助","向日葵远程，填识别码给客服","向日葵"],
 ["ime","输入法","搜狗 / 微软拼音 / 系统触摸输入法",""],
 ["zip","解压软件","7-Zip 解 zip / rar / 7z",""],
 ["ip","IP修改","改打印机 IP、网关，同步打印设置",""],
 ["chrome","Google浏览器","Chrome 下载入口、打开网址",""],
 ["music","音乐","连接酷狗音乐听歌","酷狗"],
 ["wechat","微信","微信电脑版下载、扫码登录",""],
 ["driver","驱动","打印机驱动按品牌下载安装",""],
 ["net","网络测试","测外网通不通、延迟多少，附 连通测试 命令",""],
 ["qrgen","二维码生成","网址 / WiFi / 电话生成二维码下载",""],
 ["barcode","条码生成","EAN-13 / Code39 条码生成打印下载",""],
 ["note","记事本","交接班、采购清单，随手记随手存",""],
 ["links","常用网址","商家后台一键打开，可自己加",""],
 ["sysinfo","系统信息","本系统存储剩余容量、浏览器、屏幕、网络一览",""],
 ["cache","清理缓存","清浏览器缓存，不动营业数据",""],
 ["logexp","日志导出","操作日志、账号记录导出文件",""],
 ["weather","天气","查城市实时天气和未来7天",""],
 ["softcenter","软件中心","酷狗/搜狗/向日葵/微信/浏览器/解压/Office 一键安装",""],
 ["dianbao","点菜宝","各品牌点菜宝对接、基站设置",""]];
function toolLink(url,label,pri){
 return '<a class="btn'+(pri?" pri":"")+'" href="'+esc(safeLink(url)||"#")+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>'}
function __fsc4382(L){
if(toolSel==="barcode"&&barPrintMode)return {__r:1,v:(barcodePrintHtml())}
if(toolSel==="note"&&notePrintMode)return {__r:1,v:(notePrintHtml())}
L.cur=(TOOLS.filter(function(t){return t[0]===toolSel})[0]);
if(L.cur){
  return {__r:1,v:('<div class="sec-title"><b>工具 · '+L.cur[1]+'</b></div>'
   +'<div class="row" style="margin-bottom:14px">'
   +'<button class="btn big" data-act="tool-back">← 返回工具列表</button></div>'
   +'<div class="card" id="toolDetail">'+toolDetailHtml()+'</div>')}}
return {__r:1,v:('<div class="sec-title"><b>工具</b></div>'
  +'<div class="tool-grid">'+TOOLS.map(function(t){
    return '<button class="tool-card" data-act="tool-open" data-v="'+t[0]
     +'"><span class="tag">'+t[3]+'</span>'
     +'<div class="mic">'+icon(t[0])+'</div><b>'+t[1]+'</b></button>'}).join("")
  +'</div>')}
}
function vTools(){var L={__this:this,__args:arguments};var __hs=[__fsc4382];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* ----- 计算器：自己写解析，不用 eval ----- */
function __fsc105110(__fsL105109){
__fsL105109.peek=function peek(){return __fsL105109.s.charAt(__fsL105109.i)};
__fsL105109.parseExpr=function parseExpr(){var v=__fsL105109.parseTerm();
  while(__fsL105109.peek()==="+"||__fsL105109.peek()==="-"){var op=__fsL105109.s.charAt(__fsL105109.i++);var r=__fsL105109.parseTerm();
   if(v==null||r==null)return null;v=op==="+"?v+r:v-r}
  return v};
__fsL105109.parseTerm=function parseTerm(){var v=__fsL105109.parseFactor();
  while(__fsL105109.peek()==="*"||__fsL105109.peek()==="/"){var op=__fsL105109.s.charAt(__fsL105109.i++);var r=__fsL105109.parseFactor();
   if(v==null||r==null)return null;
   if(op==="/"){if(r===0)return null;v=v/r}else v=v*r}
  return v};
}
function __fsc105111(__fsL105109){
__fsL105109.parseFactor=function parseFactor(){
  if(__fsL105109.peek()==="-"){__fsL105109.i++;var n=parseFactor();return n==null?null:-n}
  if(__fsL105109.peek()==="+"){__fsL105109.i++;return parseFactor()}
  var v;
  if(__fsL105109.peek()==="("){__fsL105109.i++;v=__fsL105109.parseExpr();if(__fsL105109.peek()!==")")return null;__fsL105109.i++}
  else{var m=__fsL105109.s.slice(__fsL105109.i).match(/^\d*\.?\d+/);if(!m)return null;__fsL105109.i+=m[0].length;v=parseFloat(m[0])}
  while(__fsL105109.peek()==="%"){__fsL105109.i++;v=v/100}
  return v};
}
function __fsc105112(__fsL105109){
__fsL105109.s=(String(__fsL105109.src||"").replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/\s/g,""));
if(!__fsL105109.s)return {__r:1,v:(null)};
__fsL105109.i=(0);
__fsL105109.out=(__fsL105109.parseExpr());
if(__fsL105109.out==null||__fsL105109.i!==__fsL105109.s.length||!isFinite(__fsL105109.out))return {__r:1,v:(null)};
return {__r:1,v:(__fsL105109.out)};
}
function calcEval(src){var __fsL105109={__this:this,__args:arguments};__fsL105109.src=src;var __hs=[__fsc105110,__fsc105111,__fsc105112];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105109);if(__o&&__o.__r)return __o.v}}
function calcFmt(n){
 if(n==null||!isFinite(n))return "—";
 var r=Math.round(n*1e10)/1e10;
 if(Math.abs(r)>=1e15||(r!==0&&Math.abs(r)<1e-9))return String(r);
 return r.toLocaleString("zh-CN",{maximumFractionDigits:10})}
function calcHtml(){
 var res=calcEval(calcExpr);
 var keys=["C","⌫","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","±","0",".","="];
 return '<h3>计算器</h3><div class="calc-wrap"><div>'
  +'<div class="calc-box"><div class="calc-screen">'
  +'<div class="calc-expr">'+esc(calcExpr||"0")+'</div>'
  +'<div class="calc-res">'+(calcExpr?calcFmt(res):"0")+'</div></div>'
  +'<div class="calc-keys">'+keys.map(function(k){
     var cls=k==="="?" eq":("C⌫%÷×−+±".indexOf(k)>=0?" op":"");
     return '<button class="calc-key'+cls+'" data-act="calc-key" data-v="'+k+'" aria-label="计算器 '+k+'">'+k+'</button>'}).join("")
  +'</div></div>'
  +'<div class="row" style="margin-top:14px"><button class="btn pri" data-act="calc-copy">复制结果</button>'
  +'<button class="btn" data-act="calc-clear">清空</button></div></div>'
  +'<div><h3 style="margin-bottom:8px">计算记录</h3>'
  +(calcHist.length?'<div class="calc-hist">'+calcHist.map(function(x){
      return '<div><span class="grow">'+esc(x.expr)+' = <b>'+esc(x.res)+'</b></span>'
       +'<button class="mini" data-act="calc-hist" data-v="'+esc(x.res.replace(/,/g,""))+'">用这个数</button></div>'}).join("")
     +'</div><div class="row" style="margin-top:12px"><button class="btn" data-act="calc-hist-clear">清记录</button></div>'
    :'<p class="muted">暂无记录</p>')
  +'<p class="muted" style="margin-top:14px"></p>'
  +'</div></div>'}
function __fsc105114(__fsL105113){
calcExpr=""
}
function __fsc105116(__fsL105113){
calcExpr=calcExpr.slice(0,-1)
}
function __fsc105118(__fsL105113){
__fsL105113.r=(calcEval(calcExpr));
if(__fsL105113.r==null){toast("这个式子算不出来，检查一下");return {__r:1,v:undefined};}
calcHist.unshift({expr:calcExpr,res:calcFmt(__fsL105113.r)});
calcHist=calcHist.slice(0,30);
calcExpr=String(Math.round(__fsL105113.r*1e10)/1e10)
}
function __fsc105120(__fsL105113){
if(__fsL105113.k==="±"){
  __fsL105113.m=(calcExpr.match(/(\d*\.?\d+%?)$/));
  if(__fsL105113.m){__fsL105113.before=(calcExpr.slice(0,calcExpr.length-__fsL105113.m[0].length));
   calcExpr=__fsL105113.before.endsWith("(-")&&calcExpr.endsWith(")")
    ?__fsL105113.before.slice(0,-2)+__fsL105113.m[0].slice(0,-1)
    :__fsL105113.before+"(-"+__fsL105113.m[0]+")"}
  else if(!calcExpr)calcExpr="(-"}
 else if("÷×−+%".indexOf(__fsL105113.k)>=0){
  if(!calcExpr&&__fsL105113.k!=="−")return {__r:1,v:undefined};
  if(/[÷×−+%]$/.test(calcExpr))calcExpr=calcExpr.slice(0,-1);
  calcExpr+=__fsL105113.k}
 else if(__fsL105113.k==="."){
  __fsL105113.seg=(calcExpr.split(/[÷×−+()%]/).pop());
  if(__fsL105113.seg.indexOf(".")>=0)return {__r:1,v:undefined};
  calcExpr+=(__fsL105113.seg===""?"0.":".")}
 else{ /* 数字 */
  if(calcExpr==="0")calcExpr=__fsL105113.k;else calcExpr+=__fsL105113.k}
}
function __fsc105122(__fsL105113){
if(__fsL105113.k==="="){var __fso105119=__fsc105118(__fsL105113);if(__fso105119&&(__fso105119.__r||__fso105119.__b||__fso105119.__c))return __fso105119;}else{var __fso105121=__fsc105120(__fsL105113);if(__fso105121&&(__fso105121.__r||__fso105121.__b||__fso105121.__c))return __fso105121;}
}
function __fsc105124(__fsL105113){
if(__fsL105113.k==="⌫"){var __fso105117=__fsc105116(__fsL105113);if(__fso105117&&(__fso105117.__r||__fso105117.__b||__fso105117.__c))return __fso105117;}else{var __fso105123=__fsc105122(__fsL105113);if(__fso105123&&(__fso105123.__r||__fso105123.__b||__fso105123.__c))return __fso105123;}
}
function __fsc105126(__fsL105113){
if(__fsL105113.k==="C"){var __fso105115=__fsc105114(__fsL105113);if(__fso105115&&(__fso105115.__r||__fso105115.__b||__fso105115.__c))return __fso105115;}else{var __fso105125=__fsc105124(__fsL105113);if(__fso105125&&(__fso105125.__r||__fso105125.__b||__fso105125.__c))return __fso105125;}
render()
}
function calcPress(k){var __fsL105113={__this:this,__args:arguments};__fsL105113.k=k;var __hs=[__fsc105126];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105113);if(__o&&__o.__r)return __o.v}}
/* ----- 截图：全屏/区域框选，保存后列表可删 -----
   电脑版存「图片/点食成金截图」文件夹（主进程），网页版存本机列表并下载一份。 */
var shotListCache=null,shotListDir="",shotListLoading=false;
function shotName(){
 var d=new Date(),pad=function(n){return (n<10?"0":"")+n};
 return "点食成金截图-"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())
  +"-"+pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds())
  +"-"+Math.floor(Math.random()*900+100)+".png"}
function shotWebList(){
 try{var a=JSON.parse(localStorage.getItem("dscj-shots")||"[]");return Array.isArray(a)?a:[]}
 catch(e){return[]}}
function shotWebSaveList(a){
 try{localStorage.setItem("dscj-shots",JSON.stringify(a.slice(0,12)));return true}
 catch(e){return false}}
function shotRefreshList(){
 if(shotListLoading)return;shotListLoading=true;
 var done=function(items,dir){shotListLoading=false;shotListCache=items;shotListDir=dir||"";
  if(view==="tools"&&toolSel==="shot")render()};
 if(window.dscjTools&&dscjTools.shotList){
  dscjTools.shotList().then(function(r){
   done(r&&r.ok?(r.items||[]):[],r&&r.dir||"")}).catch(function(){done([],"")});
 }else done(shotWebList(),"本机浏览器（下载的图片在下载文件夹）")}
function shotHtml(){
 if(shotListCache===null&&!shotListLoading)setTimeout(shotRefreshList,0);
 var items=shotListCache||[];
 return '<h3>截图</h3>'
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="tool-shot">全屏截图</button>'
  +'<button class="btn big" data-act="tool-shot-region">区域截图</button>'
  +(shotUrl?'<button class="btn" data-act="tool-shot-copy">复制截图</button>':"")
  +((window.dscjTools&&dscjTools.shotOpenFolder)
    ?'<button class="btn" data-act="tool-shot-folder">打开截图文件夹</button>':"")
  +'</div>'
  +(shotListDir?'<p class="muted" style="margin-top:10px">保存位置：'+esc(shotListDir)+'</p>':"")
  +(shotUrl?'<div class="shot-preview"><img src="'+shotUrl+'" alt="刚截的页面截图预览"></div>':"")
  +'<h3 style="margin-top:18px">我的截图'+(items.length?"（"+items.length+" 张）":"")+'</h3>'
  +(items.length
   ?'<div class="shot-list">'+items.map(function(it){
      return '<div class="shot-item">'
       +(it.dataUrl?'<img src="'+it.dataUrl+'" alt="'+esc(it.name)+'">':"")
       +'<div class="shot-meta"><b>'+esc(it.name)+'</b>'
       +(it.size?'<span class="muted">'+Math.max(1,Math.round(it.size/1024))+" KB</span>":"")
       +'</div><div class="row">'
       +(it.dataUrl?'<a class="btn" href="'+it.dataUrl+'" download="'+esc(it.name)+'">保存一份</a>':"")
       +'<button class="btn danger" data-act="tool-shot-del" data-v="'+esc(it.name)+'">删除</button>'
       +'</div></div>'}).join("")+'</div>'
   :'<p class="muted">暂无截图</p>')
}
function shotSave(canvas){
 shotUrl=canvas.toDataURL("image/png");
 var name=shotName();
 if(window.dscjTools&&dscjTools.shotSave){
  dscjTools.shotSave(shotUrl,name).then(function(r){
   if(r&&r.ok){shotListCache=null;render();toast("截图已保存："+r.path)}
   else{toolDownloadUrl(shotUrl,name);render();toast("截图已下载保存")}
  }).catch(function(){toolDownloadUrl(shotUrl,name);render();toast("截图已下载保存")});
  return}
 var a=shotWebList();
 a.unshift({name:name,size:Math.round(shotUrl.length*3/4),mtime:Date.now(),dataUrl:shotUrl});
 if(!shotWebSaveList(a)){a=a.slice(0,4);shotWebSaveList(a)}
 shotListCache=null;
 toolDownloadUrl(shotUrl,name);
 render();toast("截图已保存，列表里可删除")}
function shotDelete(name){
 if(window.dscjTools&&dscjTools.shotDelete){
  dscjTools.shotDelete(name).then(function(r){
   shotListCache=null;
   if(shotUrl&&shotListCache===null)shotUrl="";
   render();toast(r&&r.ok?"截图已删除":"删除没成功")})
  .catch(function(){toast("删除没成功")});
  return}
 var a=shotWebList().filter(function(it){return it.name!==name});
 shotWebSaveList(a);shotListCache=null;shotUrl="";
 render();toast("截图已删除")}
/* 区域框选：在刚截的全屏图上拖框，确定后裁剪保存 */
function shotRegionPick(fullCanvas){
 var url=fullCanvas.toDataURL("image/png");
 var ov=document.createElement("div");ov.id="shotRegionOv";
 ov.style.cssText="position:fixed;inset:0;z-index:99999;background:#111;cursor:crosshair;touch-action:none";
 ov.innerHTML='<img alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none">'
  +'<div id="shotRegionBox" style="position:absolute;border:2px solid #e3c98f;background:rgba(227,201,143,.18);display:none;pointer-events:none"></div>'
  +'<div style="position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:rgba(20,18,12,.92);padding:10px 14px;border-radius:14px">'
  +'<span style="color:#fff3cf;font-size:16px">拖动框选要截的区域</span>'
  +'<button class="btn pri" id="shotRegionOk" disabled>确定截图</button>'
  +'<button class="btn" id="shotRegionCancel">取消</button></div>';
 ov.querySelector("img").src=url;
 document.body.appendChild(ov);
 var box=ov.querySelector("#shotRegionBox"),ok=ov.querySelector("#shotRegionOk");
 var start=null,rect=null;
 function pos(e){var t=e.touches&&e.touches[0]?e.touches[0]:e;return{x:t.clientX,y:t.clientY}}
 function down(e){if(e.target.tagName==="BUTTON")return;start=pos(e);rect=null;
  box.style.display="block";ok.disabled=true;e.preventDefault()}
 function move(e){if(!start)return;var p=pos(e);
  rect={x:Math.min(start.x,p.x),y:Math.min(start.y,p.y),
   w:Math.abs(p.x-start.x),h:Math.abs(p.y-start.y)};
  box.style.left=rect.x+"px";box.style.top=rect.y+"px";
  box.style.width=rect.w+"px";box.style.height=rect.h+"px";e.preventDefault()}
 function up(){if(rect&&rect.w>8&&rect.h>8)ok.disabled=false;start=null}
 ov.addEventListener("mousedown",down);ov.addEventListener("mousemove",move);
 ov.addEventListener("mouseup",up);
 ov.addEventListener("touchstart",down,{passive:false});
 ov.addEventListener("touchmove",move,{passive:false});
 ov.addEventListener("touchend",up);
 ov.querySelector("#shotRegionCancel").onclick=function(){ov.remove();toast("已取消区域截图")};
 ok.onclick=function(){
  if(!rect)return;
  var sx=fullCanvas.width/window.innerWidth,sy=fullCanvas.height/window.innerHeight;
  var cv=document.createElement("canvas");
  cv.width=Math.max(1,Math.round(rect.w*sx));cv.height=Math.max(1,Math.round(rect.h*sy));
  cv.getContext("2d").drawImage(fullCanvas,
   rect.x*sx,rect.y*sy,rect.w*sx,rect.h*sy,0,0,cv.width,cv.height);
  ov.remove();shotSave(cv)}}
function shotFallback(region){
 try{
  var w=Math.min(document.documentElement.scrollWidth,2560);
  var hgt=Math.min(document.documentElement.scrollHeight,4000);
  var clone=document.documentElement.cloneNode(true);
  clone.setAttribute("xmlns","http://www.w3.org/1999/xhtml");
  /* 去掉外链图片/脚本，避免画布被污染导致截图失败 */
  clone.querySelectorAll("img,script,link,iframe,video,canvas").forEach(function(n){n.remove()});
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+hgt+'">'
   +'<foreignObject width="100%" height="100%">'
   +new XMLSerializer().serializeToString(clone)+'</foreignObject></svg>';
  var img=new Image();
  img.onload=function(){
   var cv=document.createElement("canvas");cv.width=w;cv.height=hgt;
   var cx=cv.getContext("2d");cx.fillStyle="#e7e2d5";cx.fillRect(0,0,w,hgt);
   try{cx.drawImage(img,0,0);if(region)shotRegionPick(cv);else shotSave(cv)}
   catch(e){toast("这个浏览器不让网页截图，按 Win+Shift+S 截屏")}
   URL.revokeObjectURL(img.src)};
  img.onerror=function(){toast("截图没成功，按 Win+Shift+S 截屏")};
  img.src=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
 }catch(e){toast("截图没成功，按 Win+Shift+S 截屏")}}
var shotToken=0;
function __fsc105128(__fsL105127){
__fsL105127.my=(++shotToken);__fsL105127.done=(false);
toast(__fsL105127.region?"正在准备区域截图":"正在截图");
__fsL105127.deliver=(function(cv){if(__fsL105127.region)shotRegionPick(cv);else shotSave(cv)});
if(window.dscjTools&&dscjTools.capture){dscjTools.capture().then(function(r){
   if(__fsL105127.done)return;__fsL105127.done=true;
   if(r&&r.ok&&r.dataUrl){var img=new Image();img.onload=function(){
     var cv=document.createElement("canvas");cv.width=img.width;cv.height=img.height;
     cv.getContext("2d").drawImage(img,0,0);__fsL105127.deliver(cv)};
     img.onerror=function(){shotFallback(__fsL105127.region)};img.src=r.dataUrl}
   else shotFallback(__fsL105127.region)}).catch(function(){if(!__fsL105127.done){__fsL105127.done=true;shotFallback(__fsL105127.region)}});return {__r:1,v:undefined};}
setTimeout(function(){if(!__fsL105127.done&&__fsL105127.my===shotToken){__fsL105127.done=true;shotFallback(__fsL105127.region)}},15000);
}
function __fsc105129(__fsL105127){
if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia){
  navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"browser"},audio:false})
  .then(function(stream){
   if(__fsL105127.done){stream.getTracks().forEach(function(t){t.stop()});return}
   __fsL105127.done=true;
   var v=document.createElement("video");v.muted=true;v.srcObject=stream;
   v.onloadedmetadata=function(){v.play().then(function(){
    setTimeout(function(){
     var scale=Math.min(1,2560/v.videoWidth);
     var cv=document.createElement("canvas");
     cv.width=Math.round(v.videoWidth*scale);cv.height=Math.round(v.videoHeight*scale);
     cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height);
     stream.getTracks().forEach(function(t){t.stop()});
     __fsL105127.deliver(cv)},350)}).catch(function(){
      stream.getTracks().forEach(function(t){t.stop()});shotFallback(__fsL105127.region)})};
  }).catch(function(){if(!__fsL105127.done){__fsL105127.done=true;shotFallback(__fsL105127.region)}});
 }else if(!__fsL105127.done){__fsL105127.done=true;shotFallback(__fsL105127.region)}
}
function toolShot(region){var __fsL105127={__this:this,__args:arguments};__fsL105127.region=region;var __hs=[__fsc105128,__fsc105129];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105127);if(__o&&__o.__r)return __o.v}}
