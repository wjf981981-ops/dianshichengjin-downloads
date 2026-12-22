function payReconParseCsv(text){
 var lines=String(text||"").replace(/^\uFEFF/,"").split(/\r?\n/)
  .filter(function(x){return x.trim()});
 if(!lines.length)return{rows:[],error:"账单内容是空的"};
 var delim=lines[0].indexOf("\t")>=0?"\t":lines[0].indexOf(";")>=0&&lines[0].indexOf(",")<0?";":",";
 var head=payReconSplitLine(lines[0],delim).map(function(h){
  return h.replace(/^"|"$/g,"").trim()});
 var alias={outTradeNo:["outTradeNo","out_trade_no","商户订单号","商户单号","订单号","outtradeno"],
  tradeNo:["tradeNo","trade_no","transactionId","transaction_id","平台交易号","交易号","微信订单号","支付宝交易号","tradeno"],
  amountFen:["amountFen","amount_fen","金额分","amountfen"],
  amount:["amount","金额","交易金额","实收金额","totalAmount","total_amount","订单金额"],
  status:["status","状态","交易状态","支付状态"]};
 var col={};
 Object.keys(alias).forEach(function(k){
  col[k]=head.findIndex(function(h){
   return alias[k].some(function(a){return a.toLowerCase()===h.toLowerCase()})})});
 var hasHead=col.outTradeNo>=0||col.tradeNo>=0||col.amount>=0||col.amountFen>=0;
 if(!hasHead)col={outTradeNo:0,tradeNo:1,amount:2,status:3,amountFen:-1};
 var rows=[];
 lines.slice(hasHead?1:0).forEach(function(line,li){
  var f=payReconSplitLine(line,delim);
  var get=function(k){return col[k]>=0?(f[col[k]]||""):""};
  var fen=null;
  if(get("amountFen")!==""&&isFinite(+get("amountFen")))fen=Math.round(+get("amountFen"));
  else if(get("amount")!==""&&isFinite(parseFloat(String(get("amount")).replace(/[¥,元\s]/g,""))))
   fen=Math.round(parseFloat(String(get("amount")).replace(/[¥,元\s]/g,""))*100);
  rows.push({line:li+(hasHead?2:1),outTradeNo:get("outTradeNo"),
   tradeNo:get("tradeNo"),amountFen:fen,status:get("status")})});
 return{rows:rows,error:""}}
function payReconLocalFen(r){
 if(r.amountFen!=null&&isFinite(+r.amountFen))return Math.round(+r.amountFen);
 return Math.round((+r.amount||0)*100)}
function payReconStatusKind(s){
 s=String(s||"").toLowerCase();
 if(/退款|refunded|refund/.test(s))return"refund";
 if(/失败|关闭|取消|fail|closed|cancel/.test(s))return"failed";
 if(/已支付|支付成功|已到账|paid|success/.test(s))return"paid";
 if(/待支付|待查单|pending|processing/.test(s))return"pending";
 return""}
function payReconcileCsv(text){
 if(typeof payAdminOk==="function"&&!payAdminOk())
  return{ok:false,error:"平台对账仅老板/店长可做"};
 var parsed=payReconParseCsv(text);
 if(parsed.error)return{ok:false,error:parsed.error};
 var locals=payRecordsAll().slice();
 /* 同一商户单号可有多条流水(收款+退款), 逐条匹配不能按单号覆盖;
    旧逻辑 byOut 覆盖+金额取绝对值+不看状态: 平台已退款/失败/重复行
    金额相同全算对上, 对账形同虚设。 */
 var diffs=[],matched=0,seenLocal={};
 function locKey(r){return r.id!=null?String(r.id)
  :(r.outTradeNo||"")+"|"+(r.tradeNo||"")+"|"+(r.status||"")+"|"+payReconLocalFen(r)}
 parsed.rows.forEach(function(pr){
  if(!pr.outTradeNo&&!pr.tradeNo){
   diffs.push({kind:"平台行缺单号",line:pr.line,detail:"第"+pr.line+"行没有商户单号也没有平台交易号，无法比对"});return}
  var prKind=payReconStatusKind(pr.status);
  var cands=locals.filter(function(r){
   return (pr.outTradeNo&&String(r.outTradeNo||"")===pr.outTradeNo)
    ||(pr.tradeNo&&String(r.tradeNo||"")===pr.tradeNo)});
  if(!cands.length){diffs.push({kind:"平台有本地无",outTradeNo:pr.outTradeNo,
    tradeNo:pr.tradeNo,amountFen:pr.amountFen,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 本地没有记录，查是否漏记账/别店单"});return}
  var unused=cands.filter(function(r){return!seenLocal[locKey(r)]});
  if(!unused.length){
   diffs.push({kind:"平台重复行",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    amountFen:pr.amountFen,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 重复出现，本地只有 "
     +cands.length+" 条流水，查是否重复收款/账单重复导入"});return}
  var loc=unused.filter(function(r){
    return prKind&&payReconStatusKind(r.status)===prKind})[0]||unused[0];
  seenLocal[locKey(loc)]=1;
  var bad=false,locKind=payReconStatusKind(loc.status);
  if(pr.outTradeNo&&loc.outTradeNo&&pr.outTradeNo!==String(loc.outTradeNo)){
   diffs.push({kind:"商户单号不一致",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台商户单号 "+pr.outTradeNo+" ≠ 本地 "+loc.outTradeNo});bad=true}
  if(pr.tradeNo&&loc.tradeNo&&pr.tradeNo!==String(loc.tradeNo)){
   diffs.push({kind:"平台交易号不一致",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台交易号 "+pr.tradeNo+" ≠ 本地 "+loc.tradeNo});bad=true}
  if(prKind&&locKind&&prKind!==locKind){
   diffs.push({kind:"状态不一致",outTradeNo:pr.outTradeNo||loc.outTradeNo,
    tradeNo:pr.tradeNo||loc.tradeNo,
    detail:"平台状态「"+(pr.status||"")+"」≠ 本地状态「"+(loc.status||"")
     +"」，单号 "+(pr.outTradeNo||loc.outTradeNo)+" 逐笔核对"});bad=true}
  if(pr.amountFen==null){
   diffs.push({kind:"平台行缺金额",outTradeNo:pr.outTradeNo,tradeNo:pr.tradeNo,
    detail:"平台单 "+(pr.outTradeNo||pr.tradeNo)+" 没有金额，无法核金额"});bad=true}
  else{
   var lf=payReconLocalFen(loc);
   /* 退款行平台金额可正可负, 两边都是退款才比绝对值; 其余带符号比 */
   var amtOk=(prKind==="refund"&&locKind==="refund")
    ?Math.abs(pr.amountFen)===Math.abs(lf):pr.amountFen===lf;
   if(!amtOk){
    diffs.push({kind:"金额不一致",outTradeNo:pr.outTradeNo||loc.outTradeNo,
     tradeNo:pr.tradeNo||loc.tradeNo,amountFen:pr.amountFen,localFen:lf,
     detail:"平台 "+money(pr.amountFen/100)+" 元 ≠ 本地 "+money(lf/100)
      +" 元（差 "+money((pr.amountFen-lf)/100)+" 元）"});bad=true}}
  if(!bad)matched++});
 locals.forEach(function(r){
  if(seenLocal[locKey(r)])return;
  if(["已支付","已退款","已支付未记账"].indexOf(r.status)<0)return;
  diffs.push({kind:"本地有平台无",outTradeNo:r.outTradeNo||"",tradeNo:r.tradeNo||"",
   localFen:payReconLocalFen(r),
   detail:"本地单 "+(r.outTradeNo||r.tradeNo)+"（"+r.status+" "+money(payReconLocalFen(r)/100)
    +" 元）平台账单里没有，查账单日期范围/是否未到账"})});
 var res={ok:true,at:localToday()+" "+nowT(),total:parsed.rows.length,
  matched:matched,diffCount:diffs.length,diffs:diffs.slice(0,500)};
 S.payReconLast={at:res.at,total:res.total,matched:matched,
  diffCount:diffs.length,diffs:diffs.slice(0,200)};
 log("平台对账","导入平台账单 "+res.total+" 笔，对上 "+matched+" 笔，差异 "+diffs.length+" 笔");
 save();return res}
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
function vTools(){
 if(toolSel==="barcode"&&barPrintMode)return barcodePrintHtml();
 if(toolSel==="note"&&notePrintMode)return notePrintHtml();
 /* 点哪个工具直接进入那个工具界面，不在下面再选一次 */
 var cur=TOOLS.filter(function(t){return t[0]===toolSel})[0];
 if(cur){
  return '<div class="sec-title"><b>工具 · '+cur[1]+'</b></div>'
   +'<div class="row" style="margin-bottom:14px">'
   +'<button class="btn big" data-act="tool-back">← 返回工具列表</button></div>'
   +'<div class="card" id="toolDetail">'+toolDetailHtml()+'</div>'}
 return '<div class="sec-title"><b>工具</b></div>'
  +'<div class="tool-grid">'+TOOLS.map(function(t){
    return '<button class="tool-card" data-act="tool-open" data-v="'+t[0]
     +'"><span class="tag">'+t[3]+'</span>'
     +'<div class="mic">'+icon(t[0])+'</div><b>'+t[1]+'</b></button>'}).join("")
  +'</div>'}
/* ----- 计算器：自己写解析，不用 eval ----- */
function calcEval(src){
 var s=String(src||"").replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/\s/g,"");
 if(!s)return null;
 var i=0;
 function peek(){return s.charAt(i)}
 function parseExpr(){var v=parseTerm();
  while(peek()==="+"||peek()==="-"){var op=s.charAt(i++);var r=parseTerm();
   if(v==null||r==null)return null;v=op==="+"?v+r:v-r}
  return v}
 function parseTerm(){var v=parseFactor();
  while(peek()==="*"||peek()==="/"){var op=s.charAt(i++);var r=parseFactor();
   if(v==null||r==null)return null;
   if(op==="/"){if(r===0)return null;v=v/r}else v=v*r}
  return v}
 function parseFactor(){
  if(peek()==="-"){i++;var n=parseFactor();return n==null?null:-n}
  if(peek()==="+"){i++;return parseFactor()}
  var v;
  if(peek()==="("){i++;v=parseExpr();if(peek()!==")")return null;i++}
  else{var m=s.slice(i).match(/^\d*\.?\d+/);if(!m)return null;i+=m[0].length;v=parseFloat(m[0])}
  while(peek()==="%"){i++;v=v/100}
  return v}
 var out=parseExpr();
 if(out==null||i!==s.length||!isFinite(out))return null;
 return out}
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
function calcPress(k){
 if(k==="C"){calcExpr=""}
 else if(k==="⌫"){calcExpr=calcExpr.slice(0,-1)}
 else if(k==="="){var r=calcEval(calcExpr);
  if(r==null){toast("这个式子算不出来，检查一下");return}
  calcHist.unshift({expr:calcExpr,res:calcFmt(r)});calcHist=calcHist.slice(0,30);
  calcExpr=String(Math.round(r*1e10)/1e10)}
 else if(k==="±"){
  var m=calcExpr.match(/(\d*\.?\d+%?)$/);
  if(m){var before=calcExpr.slice(0,calcExpr.length-m[0].length);
   calcExpr=before.endsWith("(-")&&calcExpr.endsWith(")")
    ?before.slice(0,-2)+m[0].slice(0,-1)
    :before+"(-"+m[0]+")"}
  else if(!calcExpr)calcExpr="(-"}
 else if("÷×−+%".indexOf(k)>=0){
  if(!calcExpr&&k!=="−")return;
  if(/[÷×−+%]$/.test(calcExpr))calcExpr=calcExpr.slice(0,-1);
  calcExpr+=k}
 else if(k==="."){
  var seg=calcExpr.split(/[÷×−+()%]/).pop();
  if(seg.indexOf(".")>=0)return;
  calcExpr+=(seg===""?"0.":".")}
 else{ /* 数字 */
  if(calcExpr==="0")calcExpr=k;else calcExpr+=k}
 render()}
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
