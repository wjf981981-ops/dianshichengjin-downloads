(function(){
if(window.__dscjTip)return;window.__dscjTip=1;
/* 手工词典：键 = #id / act:data-act+data-v / label:中文标签。只写中文，
   显示时按当前语言现译；定稿译文放 TIP_DICT_I18N[key]={en,ja,ko}。 */
var TIP_DICT={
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
};
var TIP_DICT_I18N={};
var GENERIC_LABELS={"启用":1,"显示":1,"使用":1,"设置":1};
var SEL="button,[role=button],input,select,textarea,label.switch,label.f,a[href]";
var EXCL=".dish,.table-card,.gresults,#kb,#toast,#clock,#dscjTip,.tile-tools";
var tip=null,curAnchor=null,curCtrl=null,showT=null,hideT=null,lastHideAt=0;
var suppressClickUntil=0,lp=null,longShown=false;
var titleStash=new WeakMap();
function clean(s){return String(s||"").replace(/\s+/g," ").trim()}
function lang(){return (typeof S!=="undefined"&&S.uiLang)||"zh"}
function origText(el){ /* 还原中文原文（切语言后查词典用） */
 var out="",w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n;
 while((n=w.nextNode()))out+=(typeof i18nOrig!=="undefined"&&i18nOrig.get(n))||n.nodeValue;
 return clean(out)}
function headText(h){if(!h)return "";
 var out="";h.childNodes.forEach(function(n){
  if(n.nodeType===3)out+=n.nodeValue;
  else if(n.tagName!=="BUTTON")out+=n.textContent});
 return clean(out)}
function scopeOf(el){
 var m=el.closest(".modal");if(m){var h2=m.querySelector("h2");
  if(h2&&headText(h2))return headText(h2)}
 var card=el.closest(".card");
 if(card){var h3=card.querySelector("h3");if(h3&&headText(h3))return headText(h3)}
 var sec=el.closest(".sec-title");if(sec&&headText(sec))return headText(sec);
 if(typeof MODULE_VIEWS!=="undefined"&&typeof view!=="undefined"&&MODULE_VIEWS[view])
  return trZh(MODULE_VIEWS[view],null); /* 模块名是中文常量，非中文时现译 */
 return ""}
function labelSrc(ctrl,anchor){
 var lab=ctrl.closest?ctrl.closest("label.f,label.switch"):null;
 if(lab&&lab.classList.contains("f")){
  var sp=lab.querySelector("span");if(sp)return sp}
 if(lab)return lab;
 if(ctrl.tagName==="BUTTON"||ctrl.getAttribute("role")==="button")return ctrl;
 return null}
function labelOf(ctrl,anchor){
 var src=labelSrc(ctrl,anchor),cur="",zh="";
 if(src){cur=clean(src.textContent);zh=origText(src)}
 if(!cur){cur=clean(ctrl.getAttribute("aria-label")||ctrl.getAttribute("placeholder")||"");
  var ao=(typeof i18nAttrOrig!=="undefined"&&i18nAttrOrig.get(ctrl))||{};
  zh=clean(ao["aria-label"]||ao.placeholder||cur)}
 if(!zh)zh=cur;
 var strip=function(x){return x.replace(/^[^\w\u4e00-\u9fff]+/,"").replace(/[▾▼]+$/,"").trim()};
 return{cur:strip(cur),zh:strip(zh)}}
function keysOf(ctrl,labelZh){
 var ks=[];
 if(ctrl.id)ks.push("#"+ctrl.id);
 var act=ctrl.getAttribute&&ctrl.getAttribute("data-act");
 if(act)ks.push("act:"+act+(ctrl.getAttribute("data-v")?"+"+ctrl.getAttribute("data-v"):""));
 if(labelZh)ks.push("label:"+labelZh.replace(/（[^）]*）/g,"").trim());
 return ks}
function trZh(text,key){ /* 中文说明 -> 当前语言 */
 var lg=lang();if(lg==="zh")return text;
 if(lg==="tw")return typeof toTraditional==="function"?toTraditional(text):text;
 var fixed=key&&TIP_DICT_I18N[key]&&TIP_DICT_I18N[key][lg];
 if(fixed)return fixed;
 return typeof translateText==="function"?translateText(text,lg):text}
var TPL={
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
};
function zhSwitch(l,s){ /* 开关语义语法（简/繁标签都认） */
 var m;
 if((m=l.match(/^(?:自动|自動)(.+)/)))return "开后自动"+m[1]+"，不用手动；关后需手动处理。";
 if((m=l.match(/^(?:显示|顯示)(.+)/)))return "开后显示"+m[1]+"；关后隐藏（不删数据）。";
 if((m=l.match(/^(?:允许|允許)(.+)/)))return "开后允许"+m[1]+"；关后禁止。";
 if((m=l.match(/^(?:启用|啟用|开启|開啟)(.+)/)))return "开后"+m[1]+"生效；关后停用。";
 return TPL.zh.sw(l,s)}
function zhBtn(l,s){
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
 for(var i=0;i<rules.length;i++)if(rules[i][0].test(l))return rules[i][1];
 return null}
function resolve(ctrl,anchor){
 var lg=lang(),lab=labelOf(ctrl,anchor),scope=scopeOf(ctrl);
 var base=lab.cur.replace(/（[^）]*）/g,"").trim()||lab.cur;
 var zhBase=lab.zh.replace(/（[^）]*）/g,"").trim()||lab.zh;
 var keys=keysOf(ctrl,lab.zh),i,text,tier="C",generic=false;
 var explicit=ctrl.getAttribute("data-tip")||(anchor&&anchor.getAttribute("data-tip"));
 /* 非中文且无定稿译文时不用机译长句（translateText是词组替换，长句会乱），
    落到自动模板保证整句当前语言；定稿译文补进 TIP_DICT_I18N 后自动优先 */
 if(explicit&&(lg==="zh"||lg==="tw")){text=trZh(clean(explicit),null);tier="A"}
 if(!text)for(i=0;i<keys.length;i++)if(TIP_DICT[keys[i]]){
  var fixed=TIP_DICT_I18N[keys[i]]&&TIP_DICT_I18N[keys[i]][lg];
  if(lg!=="zh"&&lg!=="tw"&&!fixed)continue;
  text=fixed||trZh(TIP_DICT[keys[i]],keys[i]);tier="A";
  if(GENERIC_LABELS[zhBase]&&scope&&(lg==="zh"||lg==="tw"))
   text+=trZh("（影响："+scope+"）",null);
  break}
 if(!text){ /* B：已有 title / 括号解释 / aria-label */
  var title=clean(titleStash.get(ctrl)||ctrl.getAttribute("title")||"");
  if(title&&title!==lab.cur&&title.length>1){
   text=(lg!=="zh"&&/[\u4e00-\u9fff]/.test(title))?trZh(title,null):title;tier="B"}}
 if(!text&&(lg==="zh"||lg==="tw")){var paren=lab.zh.match(/（([^）]{4,})）/);
  if(paren){text=trZh(zhBase+"："+paren[1]+"。",null);tier="B"}}
 if(!text){ /* C：自动语法 */
  var t=TPL[lg]||TPL.zh,type=(ctrl.getAttribute("type")||"").toLowerCase();
  var isSwitch=ctrl.type==="checkbox"||ctrl.getAttribute("role")==="switch";
  if(isSwitch)text=(lg==="zh"||lg==="tw")?zhSwitch(base,scope):t.sw(base,scope);
  else if(ctrl.tagName==="SELECT")text=t.sel(base,scope);
  else if(type==="range")text=t.rng(base,scope);
  else if(type==="color")text=t.col(base);
  else if(type==="date"||type==="time"||type==="datetime-local")text=t.dat(base,scope);
  else if(type==="file")text=t.file(base);
  else if(type==="password")text=t.pwd(base);
  else if(type==="search")text=t.search(base);
  else if(type==="radio")text=t.radio(base,scope);
  else if(ctrl.tagName==="INPUT"||ctrl.tagName==="TEXTAREA")text=t.inp(base,scope);
  else if(ctrl.getAttribute("data-act")==="go"||
   (ctrl.closest&&ctrl.closest(".tabs,.cx-tabs,#nav,.fold-rail,[role=tablist]")))
   text=t.tab(base);
  else{var zb=zhBtn(zhBase,scope); /* 动词语法按中文标签判，全语言生效 */
   if(zb)text=(lg==="zh")?zb:(lg==="tw"?trZh(zb,null):t.btn(base,scope));
   else{text=t.btn(base,scope);generic=true}}}
 /* 当前状态/值 */
 var tt=TPL[lg]||TPL.zh;
 if(ctrl.type==="checkbox"||ctrl.getAttribute("role")==="switch")
  text+=ctrl.checked||ctrl.getAttribute("aria-checked")==="true"?tt.on:tt.off;
 else if(ctrl.tagName==="SELECT"&&ctrl.selectedOptions&&ctrl.selectedOptions[0])
  text+=tt.cur(clean(ctrl.selectedOptions[0].textContent));
 else if(ctrl.type==="range")
  text+=tt.cur(ctrl.value+(ctrl.min!==""&&ctrl.max!==""?"（"+ctrl.min+"–"+ctrl.max+"）":""));
 if(ctrl.disabled)text+=tt.dis;
 if(!base&&tier==="C"){generic=true; /* 无标签控件：用类型兜底并标 generic 待补词典 */
  text=(TPL[lang()]||TPL.zh).sel(trZh("选项",null),scope)+text}
 return{text:clean(text),tier:tier,generic:generic,label:lab.cur,zh:lab.zh,scope:scope,key:keys[0]||""}}
function ensureTip(){
 if(tip)return tip;
 tip=document.createElement("div");tip.id="dscjTip";
 tip.setAttribute("role","tooltip");tip.setAttribute("data-no-i18n","");
 document.body.appendChild(tip);return tip}
function stripTitle(el){
 [el].concat([].slice.call(el.querySelectorAll?el.querySelectorAll("[title]"):[]))
 .forEach(function(n){var v=n.getAttribute&&n.getAttribute("title");
  if(v){titleStash.set(n,v);n.removeAttribute("title")}})}
function restoreTitle(el){
 if(!el)return;
 [el].concat([].slice.call(el.querySelectorAll?el.querySelectorAll("*"):[]))
 .forEach(function(n){var v=titleStash.get(n);
  if(v&&!n.getAttribute("title"))n.setAttribute("title",v)})}
function show(anchor,ctrl){
 var r=resolve(ctrl,anchor);if(!r.text)return;
 ensureTip();tip.textContent=r.text;
 curAnchor=anchor;curCtrl=ctrl;
 var rect=anchor.getBoundingClientRect();
 tip.classList.add("show");
 var w=tip.offsetWidth,h=tip.offsetHeight;
 var x=Math.max(8,Math.min(rect.left+rect.width/2-w/2,window.innerWidth-w-8));
 var y=rect.top-h-8;
 if(y<8)y=rect.bottom+8;
 if(y+h>window.innerHeight-8)y=Math.max(8,window.innerHeight-h-8);
 tip.style.left=x+"px";tip.style.top=y+"px";
 if(ctrl.setAttribute)ctrl.setAttribute("aria-describedby","dscjTip")}
function hide(){
 clearTimeout(showT);clearTimeout(hideT);showT=hideT=null;
 if(tip)tip.classList.remove("show");
 if(curCtrl&&curCtrl.removeAttribute)curCtrl.removeAttribute("aria-describedby");
 if(curAnchor)lastHideAt=Date.now();
 curAnchor=null;curCtrl=null;longShown=false}
function schedule(anchor,ctrl,delay){
 clearTimeout(showT);clearTimeout(hideT);
 stripTitle(ctrl);if(anchor!==ctrl)stripTitle(anchor);
 showT=setTimeout(function(){show(anchor,ctrl)},delay)}
function findHit(e){
 var t=e.target;if(!t||!t.closest||t.closest(EXCL))return null;
 var lab=t.closest("label.switch,label.f"),ctrl=t.closest(SEL);
 if(lab&&(!ctrl||lab.contains(ctrl)))
  ctrl=lab.querySelector("input,select,textarea,button")||lab;
 if(!ctrl&&e.clientX!=null){ /* disabled 控件不发事件，探针兜底 */
  var p=document.elementFromPoint(e.clientX,e.clientY);
  if(p&&p!==t&&p.matches&&p.matches(SEL)&&!p.closest(EXCL))ctrl=p}
 if(!ctrl||(ctrl.closest&&ctrl.closest(EXCL)))return null;
 var span=t.closest? t.closest("label.f>span"):null;
 var anchor=(lab&&lab.classList.contains("switch"))?lab:(span||ctrl);
 var r=anchor.getBoundingClientRect();
 if(!r.width&&!r.height)return null;
 return{anchor:anchor,ctrl:ctrl}}
document.addEventListener("pointerover",function(e){
 if(e.pointerType==="touch")return;
 var hit=findHit(e);if(!hit)return;
 if(hit.anchor===curAnchor)return;
 schedule(hit.anchor,hit.ctrl,Date.now()-lastHideAt<300?120:450)});
document.addEventListener("pointerout",function(e){
 if(!curAnchor&&!showT)return;
 var from=e.target&&e.target.closest?e.target.closest(SEL+",label.switch,label.f"):null;
 if(from&&e.relatedTarget&&from.contains(e.relatedTarget))return;
 clearTimeout(showT);showT=null;
 hideT=setTimeout(function(){var a=curAnchor,c=curCtrl;hide();
  restoreTitle(c);restoreTitle(a)},80)});
document.addEventListener("pointerdown",function(e){
 var hit=findHit(e);
 if(e.pointerType==="touch"||e.pointerType==="pen"){
  if(!hit)return;
  var type=(hit.ctrl.getAttribute("type")||"").toLowerCase();
  if(hit.ctrl.tagName==="TEXTAREA"||type==="text"||type==="password"||
     type==="search"||type==="tel"||type==="number")return; /* 文本框保留粘贴菜单 */
  stripTitle(hit.ctrl);
  lp={id:e.pointerId,x:e.clientX,y:e.clientY,anchor:hit.anchor,ctrl:hit.ctrl,
   timer:setTimeout(function(){longShown=true;show(hit.anchor,hit.ctrl)},420)};
