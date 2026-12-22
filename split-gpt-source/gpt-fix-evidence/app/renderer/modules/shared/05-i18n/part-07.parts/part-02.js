function __fsc105900(__fsL105864){
__fsL105864.labelSrc=function labelSrc(ctrl,anchor){
 var lab=ctrl.closest?ctrl.closest("label.f,label.switch"):null;
 if(lab&&lab.classList.contains("f")){
  var sp=lab.querySelector("span");if(sp)return sp}
 if(lab)return lab;
 if(ctrl.tagName==="BUTTON"||ctrl.getAttribute("role")==="button")return ctrl;
 return null};
}
function __fsc105901(__fsL105864){
__fsL105864.labelOf=function labelOf(ctrl,anchor){
 var src=__fsL105864.labelSrc(ctrl,anchor),cur="",zh="";
 if(src){cur=__fsL105864.clean(src.textContent);zh=__fsL105864.origText(src)}
 if(!cur){cur=__fsL105864.clean(ctrl.getAttribute("aria-label")||ctrl.getAttribute("placeholder")||"");
  var ao=(typeof i18nAttrOrig!=="undefined"&&i18nAttrOrig.get(ctrl))||{};
  zh=__fsL105864.clean(ao["aria-label"]||ao.placeholder||cur)}
 if(!zh)zh=cur;
 var strip=function(x){return x.replace(/^[^\w\u4e00-\u9fff]+/,"").replace(/[▾▼]+$/,"").trim()};
 return{cur:strip(cur),zh:strip(zh)}};
}
function __fsc105902(__fsL105864){
__fsL105864.keysOf=function keysOf(ctrl,labelZh){
 var ks=[];
 if(ctrl.id)ks.push("#"+ctrl.id);
 var act=ctrl.getAttribute&&ctrl.getAttribute("data-act");
 if(act)ks.push("act:"+act+(ctrl.getAttribute("data-v")?"+"+ctrl.getAttribute("data-v"):""));
 if(labelZh)ks.push("label:"+labelZh.replace(/（[^）]*）/g,"").trim());
 return ks};
__fsL105864.trZh=function trZh(text,key){ /* 中文说明 -> 当前语言 */
 var lg=__fsL105864.lang();if(lg==="zh")return text;
 if(lg==="tw")return typeof toTraditional==="function"?toTraditional(text):text;
 var fixed=key&&__fsL105864.TIP_DICT_I18N[key]&&__fsL105864.TIP_DICT_I18N[key][lg];
 if(fixed)return fixed;
 return typeof translateText==="function"?translateText(text,lg):text};
}
function __fsc105903(__fsL105864){
__fsL105864.zhSwitch=function zhSwitch(l,s){ /* 开关语义语法（简/繁标签都认） */
 var m;
 if((m=l.match(/^(?:自动|自動)(.+)/)))return "开后自动"+m[1]+"，不用手动；关后需手动处理。";
 if((m=l.match(/^(?:显示|顯示)(.+)/)))return "开后显示"+m[1]+"；关后隐藏（不删数据）。";
 if((m=l.match(/^(?:允许|允許)(.+)/)))return "开后允许"+m[1]+"；关后禁止。";
 if((m=l.match(/^(?:启用|啟用|开启|開啟)(.+)/)))return "开后"+m[1]+"生效；关后停用。";
 return __fsL105864.TPL.zh.sw(l,s)};
__fsL105864.zhBtn=function zhBtn(l,s){
 var rules=[
  [/删除|^删$|移除/,"删除该项；删除后通常不能撤销，以弹窗确认说明为准。"],
  [/保存|确定保存/,"保存当前填写/修改"+(s?"到「"+s+"」":"")+"。"],
  [/新增|新建|添加/,"新增一条"+(s?"到「"+s+"」":"")+"，填完保存后生效。"],
  [/编辑|修改/,"打开编辑，改完保存后生效。"],
  [/查询|搜索|查找/,"按当前条件查询"+(s?"「"+s+"」":"")+"，不改数据。"],
  [/打印|补打/,"把当前单据/报表打到打印机。"],
  [/导出/,"把当前数据导出成文件保存/发送。"],
  [/导入/,"从文件导入数据，导入前先确认文件内容。"],
  [/恢复默认|重置/,"把当前这组设置恢复成默认，自定义改动会被清掉。"],
  [/清空/,"清掉当前列表/输入内容；是否影响已保存数据以弹窗确认说明为准。"],
  [/关闭|取消|返回/,"关闭/返回，不保存本次未确认的改动。"],
  [/查看|详情/,"打开查看详情，不改数据。"],
  [/确认|确定/,"确认执行当前操作"+(s?"（"+s+"）":"")+"。"],
  [/测试/,"发送一次测试，检查连接/打印/声音是否正常。"],
  [/同步/,"立即与云端/其他终端同步数据。"],
  [/备份/,"把当前数据备份一份，恢复时可用。"],
  [/发送/,"把当前内容发送出去。"],
  [/入库|出库|领料|调拨|盘点|退货|报损|月结/,"打开「"+l+"」办理，保存/确认后才记账。"],
  [/(表|单|管理|设置|模板|汇总|分析|排行|预警|记录|总览|流程图|中心|首页)$/,
   "打开「"+l+"」查看/办理，只切换页面，不改数据。"]];
 for(__fsL105864.i=(0);__fsL105864.i<rules.length;__fsL105864.i++)if(rules[__fsL105864.i][0].test(l))return rules[__fsL105864.i][1];
 return null};
__fsL105864.resolve=function resolve(ctrl,anchor){return __fsd105865(__fsL105864,this,arguments,ctrl,anchor)};
__fsL105864.ensureTip=function ensureTip(){
 if(__fsL105864.tip)return __fsL105864.tip;
 __fsL105864.tip=document.createElement("div");__fsL105864.tip.id="dscjTip";
 __fsL105864.tip.setAttribute("role","tooltip");__fsL105864.tip.setAttribute("data-no-i18n","");
 document.body.appendChild(__fsL105864.tip);return __fsL105864.tip};
__fsL105864.stripTitle=function stripTitle(el){
 [el].concat([].slice.call(el.querySelectorAll?el.querySelectorAll("[title]"):[]))
 .forEach(function(n){var v=n.getAttribute&&n.getAttribute("title");
  if(v){__fsL105864.titleStash.set(n,v);n.removeAttribute("title")}})};
__fsL105864.restoreTitle=function restoreTitle(el){
 if(!el)return;
 [el].concat([].slice.call(el.querySelectorAll?el.querySelectorAll("*"):[]))
 .forEach(function(n){var v=__fsL105864.titleStash.get(n);
  if(v&&!n.getAttribute("title"))n.setAttribute("title",v)})};
}
function __fsc105904(__fsL105864){
__fsL105864.show=function show(anchor,ctrl){
 var r=__fsL105864.resolve(ctrl,anchor);if(!r.text)return;
 __fsL105864.ensureTip();__fsL105864.tip.textContent=r.text;
 __fsL105864.curAnchor=anchor;__fsL105864.curCtrl=ctrl;
 var rect=anchor.getBoundingClientRect();
 __fsL105864.tip.classList.add("show");
 var w=__fsL105864.tip.offsetWidth,h=__fsL105864.tip.offsetHeight;
 var x=Math.max(8,Math.min(rect.left+rect.width/2-w/2,window.innerWidth-w-8));
 var y=rect.top-h-8;
 if(y<8)y=rect.bottom+8;
 if(y+h>window.innerHeight-8)y=Math.max(8,window.innerHeight-h-8);
 __fsL105864.tip.style.left=x+"px";__fsL105864.tip.style.top=y+"px";
 if(ctrl.setAttribute)ctrl.setAttribute("aria-describedby","dscjTip")};
__fsL105864.hide=function hide(){
 clearTimeout(__fsL105864.showT);clearTimeout(__fsL105864.hideT);__fsL105864.showT=__fsL105864.hideT=null;
 if(__fsL105864.tip)__fsL105864.tip.classList.remove("show");
 if(__fsL105864.curCtrl&&__fsL105864.curCtrl.removeAttribute)__fsL105864.curCtrl.removeAttribute("aria-describedby");
 if(__fsL105864.curAnchor)__fsL105864.lastHideAt=Date.now();
 __fsL105864.curAnchor=null;__fsL105864.curCtrl=null;__fsL105864.longShown=false};
__fsL105864.schedule=function schedule(anchor,ctrl,delay){
 clearTimeout(__fsL105864.showT);clearTimeout(__fsL105864.hideT);
 __fsL105864.stripTitle(ctrl);if(anchor!==ctrl)__fsL105864.stripTitle(anchor);
 __fsL105864.showT=setTimeout(function(){__fsL105864.show(anchor,ctrl)},delay)};
__fsL105864.findHit=function findHit(e){return __fsd105894(__fsL105864,this,arguments,e)};
__fsL105864.lpEnd=function lpEnd(e){
 if(!__fsL105864.lp||e.pointerId!==__fsL105864.lp.id)return;
 clearTimeout(__fsL105864.lp.timer);
 if(__fsL105864.longShown){__fsL105864.suppressClickUntil=Date.now()+350;
  var a=__fsL105864.lp.anchor,c=__fsL105864.lp.ctrl;
  __fsL105864.hideT=setTimeout(function(){__fsL105864.hide();__fsL105864.restoreTitle(c);__fsL105864.restoreTitle(a)},1600)}
 __fsL105864.lp=null};
}
function __fsc105905(__fsL105864){
if(window.__dscjTip)return {__r:1,v:undefined};
window.__dscjTip=1;
__fsL105864.TIP_DICT=({
 "label:允许负库存":"开后库存可卖成负数先记账、后补入库；关后库存不足时不能售卖/出库。影响库存与收银扣料。",
 "label:成本卡售出自动扣料":"开后菜品售出即按成本卡配方扣减原料库存；关后需手动出库扣料。",
 "label:盲盘":"开后盘点时不显示账面数量、盘完再对差异；关后盘点时能看到账面数。",
 "label:开启分账":"开后订单金额按分账规则拆给各方；关后全额进本店账户。",
 "label:支付自动最优核销优惠券":"开后结账自动挑最划算的可用券核销；关后需手动选券。",
 "label:自动加菜可减":"开后自动加的项目（如餐具/茶位）可手动减掉；关后不能减。",
 "label:断货自动沽清关联菜品":"开后原料断货时关联菜品自动标沽清停售；关后需手动沽清。",
 "label:接单自动打印":"开后新订单自动打到对应打印机；关后需手动补打。",
 "label:扫码自动开台":"开后客人扫桌码即自动开台；关后需店员确认开台。",
 "label:允许扫码加菜":"开后客人扫码可继续加菜；关后客人扫码不能加菜，需服务员点菜。",
 "label:启用市别价":"开后按市别（时段）价售卖；关后全天用基础价。",
 "label:到期自动停用":"到期后自动停用该项；标注“授权决定”时不能关。",
 "label:打开软件检查新版（只提示）":"开后启动软件时只检查并提示新版，不自动下载升级；点升级手动安装。",
 "label:结账后自动清台":"开后结账完成桌台自动恢复空闲；关后需手动清台。",
 "label:弹钱箱":"结账时是否自动弹出钱箱；关后需手动开钱箱。",
 "label:预订确认短信":"开后预订成功时给客人发确认短信（需短信服务已开通）；关后不发。",
 "label:启用":"开后该项生效参与营业；关后停用，但不删除已填内容。",
 "label:显示":"开后在对应界面显示该项；关后隐藏，不删数据。",
 "label:我已备份或不需要备份":"勾选表示确认已备份或放弃备份，之后才能继续覆盖/恢复类操作。",
 "label:我确认用这份备份覆盖本机数据":"勾选后恢复将用备份覆盖本机现有数据，覆盖后不能撤销。",
 "label:恢复默认":"把当前这组设置恢复成默认，自定义改动会被清掉。",
 "label:清空":"清掉当前列表/输入内容；是否影响已保存数据以弹窗确认说明为准。",
 "act:upgrade-open":"打开升级，检查并安装新版本；升级前建议先备份数据。",
 "#exitBtn":"退出登录回到登录页，不删数据。",
 "#bellBtn":"打开消息/通讯中心查看未读消息。",
 "#termTopBtn":"查看各点餐终端的在线状态。",
 "#ot-tableware":"开后开台按人数自动加餐具费；关后不自动加。",
 "act:lang-toggle":"切换界面语言（简体/繁體/英文/日文/韩文），整页文字随之切换。",
 "act:wait-open":"给客人取等位号并打印号码。",
 "label:快速键盘":"打开触摸快速键盘，方便触屏输入；再点关闭。",
 "#aiFab":"打开小助手，一步步引导操作。",
 "#gap-q-type":"选择要登记的记录类型（质检/留样/消毒/晨检）。",
 "#g3-fr-grade":"选择鲜品等级，影响定价与售卖标识。"
});
__fsL105864.TIP_DICT_I18N=({});
__fsL105864.GENERIC_LABELS=({"启用":1,"显示":1,"使用":1,"设置":1});
__fsL105864.SEL=("button,[role=button],input,select,textarea,label.switch,label.f,a[href]");
__fsL105864.EXCL=(".dish,.table-card,.gresults,#kb,#toast,#clock,#dscjTip,.tile-tools");
__fsL105864.tip=(null);__fsL105864.curAnchor=(null);__fsL105864.curCtrl=(null);__fsL105864.showT=(null);__fsL105864.hideT=(null);__fsL105864.lastHideAt=(0);
__fsL105864.suppressClickUntil=(0);__fsL105864.lp=(null);__fsL105864.longShown=(false);
__fsL105864.titleStash=(new WeakMap());
}
function __fsc105906(__fsL105864){
__fsL105864.TPL=({
 zh:{on:"当前：已开。",off:"当前：已关。",dis:"当前不可用。",
  sw:function(l,s){return "开后启用「"+l+"」，关后停用"+(s?"，影响「"+s+"」":"")+"。"},
  sel:function(l,s){return "从下拉里选「"+l+"」"+(s?"，影响「"+s+"」":"")+"。"},
  inp:function(l,s){return "填写「"+l+"」"+(s?"，供「"+s+"」使用":"")+"。"},
  btn:function(l,s){return "点击执行「"+l+"」"+(s?"（"+s+"）":"")+"。"},
  tab:function(l){return "打开「"+l+"」，只切换显示，不改数据。"},
  rng:function(l,s){return "拖动调整「"+l+"」"+(s?"，影响「"+s+"」":"")+"。"},
  col:function(l){return "点选「"+l+"」的颜色。"},
  dat:function(l,s){return "选择「"+l+"」的日期/时间"+(s?"，用于「"+s+"」":"")+"。"},
  file:function(l){return "选择要导入/上传的文件（"+l+"）。"},
  pwd:function(l){return "输入「"+l+"」，不会明文显示。"},
  search:function(l){return "输入关键词筛选"+(l?"「"+l+"」":"")+"，清空恢复全部。"},
  radio:function(l,s){return "选中「"+l+"」"+(s?"，用于「"+s+"」":"")+"。"},
  cur:function(v){return "当前："+v+"。"}},
 en:{on:"Currently on. ",off:"Currently off. ",dis:"Currently unavailable. ",
  sw:function(l,s){return "Turn on to enable \""+l+"\""+(s?" in "+s:"")+"; turn off to disable it. "},
  sel:function(l,s){return "Choose \""+l+"\" from the list"+(s?"; affects "+s:"")+". "},
  inp:function(l,s){return "Enter \""+l+"\""+(s?" for "+s:"")+". "},
  btn:function(l,s){return "Tap to run \""+l+"\""+(s?" ("+s+")":"")+". "},
  tab:function(l){return "Open \""+l+"\"; only switches the view, changes no data. "},
  rng:function(l,s){return "Drag to adjust \""+l+"\""+(s?"; affects "+s:"")+". "},
  col:function(l){return "Pick the color for \""+l+"\". "},
  dat:function(l,s){return "Pick the date/time for \""+l+"\""+(s?" in "+s:"")+". "},
  file:function(l){return "Choose a file to import/upload ("+l+"). "},
  pwd:function(l){return "Enter \""+l+"\"; it is not shown in plain text. "},
  search:function(l){return "Type to filter"+(l?" "+l:"")+"; clear to show all. "},
  radio:function(l,s){return "Select \""+l+"\""+(s?" for "+s:"")+". "},
  cur:function(v){return "Current: "+v+". "}},
 ja:{on:"現在：オン。",off:"現在：オフ。",dis:"現在利用できません。",
  sw:function(l,s){return "オンで「"+l+"」を有効化、オフで無効化"+(s?"（"+s+"に影響）":"")+"。"},
  sel:function(l,s){return "リストから「"+l+"」を選択"+(s?"（"+s+"に影響）":"")+"。"},
  inp:function(l,s){return "「"+l+"」を入力"+(s?"（"+s+"用）":"")+"。"},
  btn:function(l,s){return "タップで「"+l+"」を実行"+(s?"（"+s+"）":"")+"。"},
  tab:function(l){return "「"+l+"」を開く。表示切替のみでデータは変わりません。"},
  rng:function(l,s){return "ドラッグで「"+l+"」を調整"+(s?"（"+s+"に影響）":"")+"。"},
  col:function(l){return "「"+l+"」の色を選択。"},
  dat:function(l,s){return "「"+l+"」の日付/時刻を選択"+(s?"（"+s+"用）":"")+"。"},
  file:function(l){return "取り込むファイルを選択（"+l+"）。"},
  pwd:function(l){return "「"+l+"」を入力。平文表示されません。"},
  search:function(l){return "キーワードで絞り込み。空にすると全件表示。"},
  radio:function(l,s){return "「"+l+"」を選択"+(s?"（"+s+"用）":"")+"。"},
  cur:function(v){return "現在："+v+"。"}},
 ko:{on:"현재: 켜짐. ",off:"현재: 꺼짐. ",dis:"현재 사용할 수 없음. ",
  sw:function(l,s){return "켜면 \""+l+"\" 활성화, 끄면 비활성화"+(s?" ("+s+"에 영향)":"")+". "},
  sel:function(l,s){return "목록에서 \""+l+"\" 선택"+(s?" ("+s+"에 영향)":"")+". "},
  inp:function(l,s){return "\""+l+"\" 입력"+(s?" ("+s+"용)":"")+". "},
  btn:function(l,s){return "눌러서 \""+l+"\" 실행"+(s?" ("+s+")":"")+". "},
  tab:function(l){return "\""+l+"\" 열기. 화면만 전환되고 데이터는 바뀌지 않음. "},
  rng:function(l,s){return "드래그로 \""+l+"\" 조정"+(s?" ("+s+"에 영향)":"")+". "},
  col:function(l){return "\""+l+"\" 색상 선택. "},
  dat:function(l,s){return "\""+l+"\" 날짜/시간 선택"+(s?" ("+s+"용)":"")+". "},
  file:function(l){return "가져올 파일 선택 ("+l+"). "},
  pwd:function(l){return "\""+l+"\" 입력. 평문으로 표시되지 않음. "},
  search:function(l){return "키워드로 필터링. 비우면 전체 표시. "},
  radio:function(l,s){return "\""+l+"\" 선택"+(s?" ("+s+"용)":"")+". "},
  cur:function(v){return "현재: "+v+". "}}
});
document.addEventListener("pointerover",function(e){
 if(e.pointerType==="touch")return;
 var hit=__fsL105864.findHit(e);if(!hit)return;
 if(hit.anchor===__fsL105864.curAnchor)return;
 __fsL105864.schedule(hit.anchor,hit.ctrl,Date.now()-__fsL105864.lastHideAt<300?120:450)});
document.addEventListener("pointerout",function(e){
 if(!__fsL105864.curAnchor&&!__fsL105864.showT)return;
 var from=e.target&&e.target.closest?e.target.closest(__fsL105864.SEL+",label.switch,label.f"):null;
 if(from&&e.relatedTarget&&from.contains(e.relatedTarget))return;
 clearTimeout(__fsL105864.showT);__fsL105864.showT=null;
 __fsL105864.hideT=setTimeout(function(){var a=__fsL105864.curAnchor,c=__fsL105864.curCtrl;__fsL105864.hide();
  __fsL105864.restoreTitle(c);__fsL105864.restoreTitle(a)},80)});
}
function __fsc105907(__fsL105864){
document.addEventListener("pointerdown",function(e){
 var hit=__fsL105864.findHit(e);
 if(e.pointerType==="touch"||e.pointerType==="pen"){
  if(!hit)return;
  var type=(hit.ctrl.getAttribute("type")||"").toLowerCase();
  if(hit.ctrl.tagName==="TEXTAREA"||type==="text"||type==="password"||
     type==="search"||type==="tel"||type==="number")return; /* 文本框保留粘贴菜单 */
  __fsL105864.stripTitle(hit.ctrl);
  __fsL105864.lp={id:e.pointerId,x:e.clientX,y:e.clientY,anchor:hit.anchor,ctrl:hit.ctrl,
   timer:setTimeout(function(){__fsL105864.longShown=true;__fsL105864.show(hit.anchor,hit.ctrl)},420)};
 }else __fsL105864.hide()});
}
function __fsc105908(__fsL105864){
document.addEventListener("pointermove",function(e){
 if(__fsL105864.lp&&e.pointerId===__fsL105864.lp.id&&
    Math.abs(e.clientX-__fsL105864.lp.x)+Math.abs(e.clientY-__fsL105864.lp.y)>10){
  clearTimeout(__fsL105864.lp.timer);__fsL105864.lp=null;if(__fsL105864.longShown)__fsL105864.hide()}},{passive:true});
document.addEventListener("pointerup",__fsL105864.lpEnd);
document.addEventListener("pointercancel",__fsL105864.lpEnd);
document.addEventListener("click",function(e){
 if(Date.now()<__fsL105864.suppressClickUntil){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener("contextmenu",function(e){
 if(__fsL105864.longShown)e.preventDefault()});
document.addEventListener("focusin",function(e){
 var el=e.target;
 if(!el.matches||!el.matches(__fsL105864.SEL)||el.closest(__fsL105864.EXCL))return;
 var ok=false;try{ok=el.matches(":focus-visible")}catch(_e){}
 if(ok)__fsL105864.schedule(el,el,300)});
document.addEventListener("focusout",function(){__fsL105864.hide()});
document.addEventListener("keydown",function(e){
 if(e.key==="Escape")__fsL105864.hide()});
document.addEventListener("scroll",function(){__fsL105864.hide()},{capture:true,passive:true});
window.addEventListener("wheel",function(){__fsL105864.hide()},{passive:true});
window.addEventListener("resize",function(){__fsL105864.hide()});
}
function __fsc105909(__fsL105864){
new MutationObserver(function(){
 if(!__fsL105864.curAnchor)return;
 var pin=document.getElementById("menuPinPop");
 if(!__fsL105864.curAnchor.isConnected||document.body.classList.contains("jiggle-on")||
    (pin&&pin.classList.contains("show")))__fsL105864.hide();
}).observe(document.body,{childList:true,subtree:true,attributes:true,
 attributeFilter:["class"]});
window.__dscjTipResolve=function(el){return __fsL105864.resolve(el,el)};
window.__dscjTipShow=function(el){__fsL105864.stripTitle(el);__fsL105864.show(el,el)};
window.__dscjTipHide=__fsL105864.hide;
}
function __fsc105910(__fsL105864){
window.__dscjTipAudit=function(root){
 root=root||document;
 var seen=new Set(),rows=[];
 root.querySelectorAll(__fsL105864.SEL).forEach(function(el){
  if(el.closest(__fsL105864.EXCL))return;
  var lab=el.closest("label.switch,label.f");
  var ctrl=lab?(lab.querySelector("input,select,textarea,button")||lab):el;
  if(seen.has(ctrl))return;seen.add(ctrl);
  var r=ctrl.getBoundingClientRect();
  if(!r.width&&!r.height)return; /* 只审当前可见 */
  var res=__fsL105864.resolve(ctrl,lab&&lab.classList.contains("switch")?lab:ctrl);
  rows.push({label:res.label,zh:res.zh,scope:res.scope,key:res.key,
   tier:res.tier,generic:res.generic,text:res.text})});
 var tiers={A:0,B:0,C:0,D:0};
 rows.forEach(function(r){tiers[r.tier]++});
 return{view:(typeof view!=="undefined"?view:""),lang:__fsL105864.lang(),total:rows.length,
  tiers:tiers,
  uncovered:rows.filter(function(r){return r.tier==="D"}),
  generic:rows.filter(function(r){return r.generic}),
  tooLong:rows.filter(function(r){return r.text.length>90}),
  residualZh:__fsL105864.lang()==="zh"||__fsL105864.lang()==="tw"?[]:
   rows.filter(function(r){return /[\u4e00-\u9fff]/.test(r.text)}),
  rows:rows}};
}
(function (){var __fsL105864={__this:this,__args:arguments};var __hs=[__fsc105898,__fsc105899,__fsc105900,__fsc105901,__fsc105902,__fsc105903,__fsc105904,__fsc105905,__fsc105906,__fsc105907,__fsc105908,__fsc105909,__fsc105910];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105864);if(__o&&__o.__r)return __o.v}})();

function __fsc4550(L){
L.b=(ensureBakery());
L.todayRes=(L.b.reservations.filter(function(r){
  return r.pickupDate===localToday()&&r.status!=="已取消"}));
L.waiting=(L.b.reservations.filter(function(r){
  return r.status==="待制作"||r.status==="制作中"||r.status==="待取货"}));
L.warn=(L.b.batches.filter(function(x){
  return bakeryExpireState(x)[0].indexOf("临期")===0
   ||bakeryExpireState(x)[0]==="已过期"}));
L.h=('<div class="sec-title"><b>烘焙中心</b></div>');
L.h+='<div class="kpi">'
  +'<div class="card"><div class="l">今日蛋糕预订</div><div class="v">'+L.todayRes.length+' 单</div></div>'
  +'<div class="card"><div class="l">待制作 / 待取货</div><div class="v">'+L.waiting.length+' 单</div></div>'
  +'<div class="card"><div class="l">现烤批次</div><div class="v">'+L.b.batches.length+' 批</div></div>'
  +'<div class="card"><div class="l">保质期预警</div><div class="v"'
  +(L.warn.length?' style="color:#c93b32"':"")+'>'+L.warn.length+' 批</div></div></div>';
}
function __fsc4551(L){
L.h+='<div class="card" id="bakeryCakeCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:19px">蛋糕预订（牌子 · 蜡烛 · 糖 · 冰）</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>客户姓名</span><input id="bk-customer" aria-label="客户姓名" placeholder="客户姓名"></label>'
  +'<label class="f"><span>客户电话</span><input id="bk-phone" type="tel" aria-label="客户电话" placeholder="手机号"></label>'
  +'<label class="f"><span>蛋糕</span><select id="bk-cake" aria-label="蛋糕">'
  +L.b.cakes.map(function(c){return '<option value="'+esc(c.name)+'">'
     +esc(c.name)+" · "+esc(c.sizes)+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>尺寸</span><select id="bk-size" aria-label="蛋糕尺寸">'
  +["6寸","8寸","10寸","12寸","双层"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>口味</span><select id="bk-flavor" aria-label="蛋糕口味">'
  +["原味奶油","芒果","草莓","巧克力","抹茶","榴莲","低糖"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>牌子文字（生日牌）</span><input id="bk-plaque" aria-label="牌子文字" placeholder="如 生日快乐"></label>'
  +'<label class="f"><span>蜡烛</span><select id="bk-candle" aria-label="蜡烛">'
  +["数字蜡烛","普通蜡烛 5 支","普通蜡烛 10 支","不要蜡烛"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>糖包（包）</span><input id="bk-sugar" type="number" min="0" aria-label="糖包数量" value="'
  +L.b.accessories.sugar+'"></label>'
  +'<label class="f"><span>冰袋（个）</span><input id="bk-ice" type="number" min="0" aria-label="冰袋数量" value="'
  +L.b.accessories.ice+'"></label>'
  +'<label class="f"><span>取货日期</span><input id="bk-date" type="date" aria-label="取货日期" value="'
  +localToday()+'"></label>'
  +'<label class="f"><span>取货时间</span><input id="bk-time" type="time" aria-label="取货时间" value="17:00"></label>'
  +'<label class="f"><span>金额（元）</span><input id="bk-amount" type="number" min="0" aria-label="蛋糕金额" value="128"></label>'
   +'<label class="f"><span>订金已收（元）</span><input id="bk-deposit" type="number" min="0" aria-label="蛋糕订金" value="0"></label>'
  +'<label class="f"><span>备注</span><input id="bk-note" aria-label="蛋糕备注" placeholder="少糖 / 写字 / 配送"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="bakery-cake-add">新增蛋糕预订</button></div>'
  +(L.b.reservations.length?'<div style="margin-top:16px">'
    +L.b.reservations.slice().sort(function(a,c){
       return (a.pickupDate+a.pickupTime)<(c.pickupDate+c.pickupTime)?-1:1})
     .map(function(r){
      return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b>'+esc(r.cake)+' '+esc(r.size)+' · '+esc(r.flavor)+'</b>'
       +' <span class="badge '+(r.status==="已取货"?"b-free":r.status==="已取消"?"b-off":"b-busy")+'">'
       +esc(r.status)+'</span><br><span class="muted">'
       +esc(r.customer)+' '+esc(maskPhone(r.phone))+' · 取货 '+esc(r.pickupDate)+' '+esc(r.pickupTime)
       +' · '+money(r.amount)
       +(r.plaque?' · 牌子「'+esc(r.plaque)+'」':"")
       +' · 蜡烛 '+esc(r.candle)+' · 糖包 '+r.sugar+' · 冰袋 '+r.ice
       +(r.note?" · "+esc(r.note):"")
        +' · 订金 '+money(r.deposit||0)+' · 尾款 '+money(Math.max(0,(r.amount||0)-(r.deposit||0)))
        +(r.tailInCart?"（已入收银）":"")+'</span></span>'
        +(r.status!=="已取货"&&r.status!=="已取消"&&Math.max(0,(r.amount||0)-(r.deposit||0))>0&&!r.tailInCart
          ?'<button class="btn" data-mact="bakery-tail" data-id="'+r.id+'">尾款入收银</button>':"")
       +(r.status!=="已取货"&&r.status!=="已取消"
         ?'<button class="btn" data-act="bakery-cake-next" data-id="'+r.id+'">'
          +(r.status==="待制作"?"开始制作":r.status==="制作中"?"制作完成":"确认取货")
          +'</button><button class="mini red" data-act="bakery-cake-cancel" data-id="'
          +r.id+'">取消</button>':"")
       +'</div>'}).join("")+'</div>'
    :'<p class="muted">暂无蛋糕预订</p>')
  +'</div>';
L.h+='<div class="card" id="bakeryBakeCard"><h3 style="font-size:19px">现烤出炉 · 保质期</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>产品</span><input id="bk-bake-item" aria-label="现烤产品" placeholder="如 现烤吐司 / 牛角包"></label>'
  +'<label class="f"><span>数量</span><input id="bk-bake-qty" type="number" min="1" aria-label="出炉数量" value="20"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="bk-bake-days" type="number" min="0" step="0.5" aria-label="保质期天数" value="3"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="bakery-bake-add">现烤出炉登记</button>'
  +'<span class="muted">出炉时间按现在记，到期自动算，临期 6 小时预警。</span></div>'
  +(L.b.batches.length?'<div style="margin-top:16px">'
    +L.b.batches.slice().sort(function(a,c){
       return String(a.expireAt)<String(c.expireAt)?-1:1})
     .map(function(x){
      var st=bakeryExpireState(x);
      return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b>'+esc(x.item)+' × '+x.qty+'</b> '
       +'<span class="badge '+st[1]+'">'+st[0]+'</span><br>'
       +'<span class="muted">出炉 '+esc(x.bakedAt)+' · 到期 '+esc(x.expireAt)
       +' · 保质期 '+x.shelfDays+' 天</span></span>'
       +(x.status!=="已售完"
         ?'<button class="btn" data-act="bakery-batch-sold" data-id="'+x.id+'">已售完</button>'
          +'<button class="mini red" data-act="bakery-batch-del" data-id="'+x.id+'">下架</button>'
         :"")
       +'</div>'}).join("")+'</div>'
    :'<p class="muted">暂无出炉批次，烤好一炉点上面登记。</p>')
  +'</div>';
}
function __fsc4552(L){
L.h+='<div class="card" id="bakerySliceCard"><h3 style="font-size:19px">切片称重</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>产品</span><select id="bk-slice-item" aria-label="切片产品">'
  +L.b.cakes.map(function(c){return '<option value="'+esc(c.name)+'">'
     +esc(c.name)+"</option>"}).join("")
  +'<option>切片蛋糕</option><option>现烤吐司切片</option></select></label>'
  +'<label class="f"><span>单价（元/斤）</span><input id="bk-slice-price" type="number" min="0" step="0.1" aria-label="切片单价" value="68"></label>'
  +'<label class="f"><span>重量（斤）</span><input id="bk-slice-weight" type="number" min="0" step="0.05" aria-label="切片重量" value="0.5"></label>'
  +'<label class="f"><span>切片数</span><input id="bk-slice-count" type="number" min="1" aria-label="切片数" value="4"></label>'
  +'</div><div class="row">'
  +[0.5,1,1.5,2].map(function(w){
     return '<button class="btn" data-act="bakery-slice-weight" data-v="'+w+'">'+w+' 斤</button>'}).join("")
  +'<span class="grow"></span><span>称重金额 <b class="money" id="bk-slice-total" style="font-size:22px">'
  +money(34)+'</b></span></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="bakery-slice-add">切片称重加入收银</button>'
  +'<span class="muted">到烘焙收银结账</span></div></div>';
L.h+='<div class="card"><h3>蛋糕价目 · 保质期</h3>'
  +L.b.cakes.map(function(c){
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(c.name)+'</b> <span class="muted">'+esc(c.sizes)
      +' · 保质期 '+c.shelfDays+' 天</span></span>'
      +'<span class="money">'+money(c.price)+' 起</span></div>'}).join("")
  +'<div class="cols" style="margin-top:14px">'
  +'<label class="f"><span>新蛋糕名</span><input id="bk-new-cake" aria-label="新蛋糕名" placeholder="如 榴莲千层"></label>'
  +'<label class="f"><span>规格价格</span><input id="bk-new-sizes" aria-label="新蛋糕规格" placeholder="6寸 168 / 8寸 208"></label>'
  +'<label class="f"><span>起价（元）</span><input id="bk-new-price" type="number" min="0" aria-label="新蛋糕起价" value="168"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="bk-new-days" type="number" min="0" step="0.5" aria-label="新蛋糕保质期" value="2"></label></div>'
  +'<button class="btn" data-act="bakery-cake-menu-add">添加蛋糕到价目</button></div>';
return {__r:1,v:(L.h)}
}
function vBakery(){var L={__this:this,__args:arguments};var __hs=[__fsc4550,__fsc4551,__fsc4552];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 桌台卡进入方式：默认双击进入（单击只选中），桌台设置可改单击进入 */
function tableClickMode(){return (S.settings&&S.settings.tableClickMode)==="single"?"single":"double"}
function enterTable(tb){
 if(!tb)return;selTableId=tb.id;expandedTableId="";lastTableClick={id:"",at:0};
 if(tb.locked||(tb.link&&tableById(tb.link)&&tableById(tb.link).locked)){
  toast(tb.name+" 已锁台，先点工具栏「锁台」解锁");render();return}
 if(tb.link){curTable=tb.link;render();return}
 if(tb.status==="busy"){curTable=tb.id;render()}
 else if(tb.status==="reserved"||todayResOfTable(tb.name).length)
  reservedInfoModal(tb,null);
 else openTableModal(tb)}
