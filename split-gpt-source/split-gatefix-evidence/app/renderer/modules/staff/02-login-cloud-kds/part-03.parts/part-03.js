function applyRetailTerms(root){
 root=root||document.body;if(!root||!root.querySelectorAll)return;
 var terms=modeTerms();
 if(terms){
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
   var par=n.parentNode;if(!par)return NodeFilter.FILTER_REJECT;
   var tag=par.nodeName;
   if(tag==="SCRIPT"||tag==="STYLE"||tag==="TEXTAREA")return NodeFilter.FILTER_REJECT;
   if(tag==="OPTION"&&!par.hasAttribute("value"))return NodeFilter.FILTER_REJECT;
   if(par.closest&&par.closest("[data-no-term]"))return NodeFilter.FILTER_REJECT;
   return TERM_RE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(function(n){var v=retailText(n.nodeValue);
   if(v!==n.nodeValue)n.nodeValue=v})}
 Array.prototype.forEach.call(
  root.querySelectorAll("[placeholder],[title],[aria-label],[alt]"),function(el){
   if(el.closest&&el.closest("[data-no-term]"))return;
   ["placeholder","title","aria-label","alt"].forEach(function(attr){
    var cur=el.getAttribute(attr);if(cur==null)return;
    var key="termOrig"+attr.replace(/-([a-z])/g,function(m,c){return c.toUpperCase()});
    if(el.dataset[key]==null){if(!TERM_RE.test(cur))return;el.dataset[key]=cur}
    var want=terms?retailText(el.dataset[key]):el.dataset[key];
    if(cur!==want)el.setAttribute(attr,want)})})}
var _termQueued=false;
function queueRetailTerms(){if(_termQueued||!modeTerms())return;_termQueued=true;
 setTimeout(function(){_termQueued=false;applyRetailTerms(document.body)},0)}
if(window.MutationObserver&&document.body){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++){
   var t=muts[i].target;
   if(t&&t.id!=="clock"&&!(t.closest&&t.closest("#clock"))){
    queueRetailTerms();return}}}).observe(document.body,{childList:true,subtree:true})}
function toast(msg){var t=$("#toast");
 /* 写失败时界面不报成功: 保存没落盘, 成功类提示改成未保存警告 */
 if(window._saveFailed&&/成功|已保存|保存完成|备份完成|恢复完成|导入成功/.test(String(msg||""))
  &&!/未保存|没保存|失败/.test(String(msg||"")))
  msg="⚠数据未保存成功："+msg+"（先按顶部横幅处理保存）";
 t.textContent=(typeof translateText==="function"&&typeof S!=="undefined"&&S&&S.uiLang&&S.uiLang!=="zh")
  ?translateText(retailText(msg),S.uiLang):retailText(msg);t.style.display="block";
 clearTimeout(t._h);t._h=setTimeout(function(){t.style.display="none"},2600);
 try{var m=String(msg||"");
  if(/失败|错误|不够|不见了|没找到|不能|没开|未开|填客人|先填|请填|要填/.test(m))
   window._catSurpriseUntil=Date.now()+2600;
  else if(/成功|完成|到账|已保存|已切换|已打扮|已去掉|已选|已开|已关|好了/.test(m))
   window._catHappyUntil=Date.now()+2600;
  if(typeof applyCat==="function")applyCat()}catch(e){}}
/* 钱类硬伤: 负数/零/极大值输入全拦截。合法负数字段(增减调整/盘点差异/min<0)
   放行; 零只拦 min>0 与储值额等必须>0的字段(赠送额/库存等0是合法值)。
   失焦(change)拦截并清空+提示, 保存类按钮点击再扫一遍同容器可见数字框,
   防绕过失焦直接保存落账。极大值上限: 一般1千万/积分1亿/套餐额10万。 */
function numGuardAllowNeg(el){
 var id=el.id||"";
 if(el.min!==""&&el.min!=null&&parseFloat(el.min)<0)return true;
 return id==="ba-amt"||id==="pa-pts"||/(^|[-_])(diff|delta)([-_]|$)/.test(id)}
function numGuardCap(el){
 var id=el.id||"";
 if(/^pk-(amt|gift)-/.test(id))return 100000;
 if(/^pk-points-/.test(id))return 1000000;
 if(/points|pts|积分/.test(id))return 100000000;
 return 10000000}
function numGuardZeroBad(el){
 if(/^pk-amt-/.test(el.id||""))return true;
 return el.min!==""&&el.min!=null&&parseFloat(el.min)>0}
function numGuardBad(el){
 if(!el||el.type!=="number"||el.disabled||el.readOnly)return "";
 if(el.dataset&&el.dataset.numInvalid)return "刚才填的数字不对，先改对再保存";
 if(el.value===""||el.value==null)
  return numGuardZeroBad(el)?"这一项要填大于0的数字":"";
 var v=parseFloat(el.value);
 if(!isFinite(v))return "数字填得不对";
 var cap=numGuardCap(el);
 if(el.max!==""&&el.max!=null&&isFinite(parseFloat(el.max)))
  cap=Math.min(cap,parseFloat(el.max));
 if(v>cap)return "数字太大了（最多 "+cap+"），检查是不是多填了0";
 if(v<0&&!numGuardAllowNeg(el))return "不能填负数";
 if(v<0&&v<-cap)return "数字太大了，检查是不是多填了0";
 if(v===0&&numGuardZeroBad(el))return "这一项要大于0，不能填0";
 if(el.min!==""&&el.min!=null&&v<parseFloat(el.min))
  return "不能小于 "+el.min;
 return ""}
document.addEventListener("input",function(e){
 var el=e.target;
 if(el&&el.type==="number"&&el.dataset)delete el.dataset.numInvalid},true);
document.addEventListener("change",function(e){
 var el=e.target;
 if(!el||el.type!=="number")return;
 var bad=numGuardBad(el);
 if(bad){el.value="";if(el.dataset)el.dataset.numInvalid="1";
  e.stopPropagation();
  try{toast(bad+"，已清空没保存")}catch(_e){}}},true);
document.addEventListener("click",function(e){
 var btn=e.target&&e.target.closest?e.target.closest("button"):null;
 if(!btn)return;
 var act=btn.getAttribute("data-act")||"";
 if(!/(save|confirm|submit|-do$|add|create)/.test(act)
  &&!/保存|确认|提交/.test(btn.textContent||""))return;
 if(/(close|cancel|go|back|del|toggle)/.test(act))return;
 var scope=btn.closest("#modalBox")||document.querySelector("#view")||document;
 var inps=scope.querySelectorAll('input[type="number"]');
 for(var i=0;i<inps.length;i++){var el=inps[i];
  if(!el.getClientRects||!el.getClientRects().length)continue;
  var bad=numGuardBad(el);
  if(bad){e.preventDefault();e.stopPropagation();
   try{toast(bad+"，先改对再保存")}catch(_e){}
   try{el.focus();el.select()}catch(_e){}
   return}}},true);
/* safeQr 已前移至 01-core-state.js(拆分提升) */
function safeLink(v){return /^https?:\/\//i.test(v||"")?v:""}
function logScrub(v){return String(v==null?"":v)
 .replace(/1[3-9]\d{9}/g,function(m){return m.slice(0,3)+"****"+m.slice(7)})
 .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi,"$1***")
 .replace(/\bsecret[-_\w]*/gi,"***").replace(/\b[0-9a-f]{40,}\b/gi,"***")}
function log(act,detail){if(!Array.isArray(S.logs))S.logs=[];
 S.logs.unshift({id:uid("log"),t:new Date().toLocaleString("zh-CN",{hour12:false}),act:logScrub(act),detail:logScrub(detail||"")});
 /* 主表留最新500(与清理上限一致), 更旧归档不删, 追查可查全量(审计53) */
 if(typeof archiveOverflow==="function")archiveOverflow("logs","logsArchive",500)}
function tableById(id){return S.tables.filter(function(t){return t.id===id})[0]}
/* split-gpt: dishById 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function isGiftItem(i){return !!i&&(i.gift===true||i.status==="gift")}
function orderTotal(order){return order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+i.price*i.qty},0)}
function showModal(html,wide,cls){/* 圆X与自带返回/关闭重复,全系统去掉;没自带出口的弹窗补←返回,不用圆X */if(!window._mustChangePass&&html.indexOf('data-act="close"')<0&&html.indexOf("← 返回")<0&&html.indexOf(">返回<")<0&&html.indexOf(">关闭<")<0)html='<div class="row" style="margin-bottom:12px"><button class="btn" data-act="go-back" style="font-weight:800">← 返回</button></div>'+html;var b=$("#modalBox");b.className="modal"+(wide?" wide":"")+(cls?" "+cls:"");b.innerHTML=html;b.scrollTop=0;applyRetailTerms(b);try{applyUiLang()}catch(e){}$("#mask").classList.add("show");try{renderQrs()}catch(e){}try{requestAnimationFrame(fitTableCards)}catch(e){}}
function closeModal(){
 if(window._mustChangePass){toast("先改默认密码，改完才能关");return}
 if(typeof coJoinReturn!=="undefined"&&coJoinReturn
  &&document.getElementById("mb-name")
  &&typeof coJoinRestore==="function"){coJoinRestore("");return}
 if(typeof co!=="undefined"&&co&&!co._done&&document.getElementById("co-pay-panel")
  &&(co._payBusy||co._payOrder||co._payVerified)){
  try{toast("真支付处理中，先查付款状态或取消支付，不能直接关窗，避免已付未记账")}catch(e){}
  return}
 try{if(typeof payStopPoll==="function")payStopPoll()}catch(e){}try{if(typeof cxEndCall==="function"&&window._cxInCall)cxEndCall()}catch(e){}try{voiceStop()}catch(e){}try{callScanStop()}catch(e){}try{couponScanStop()}catch(e){}try{cardScanStop()}catch(e){}$("#mask").classList.remove("show");$("#modalBox").innerHTML=""}
$("#mask").addEventListener("click",function(e){if(e.target===this)closeModal()});
var _chipAt=0;
