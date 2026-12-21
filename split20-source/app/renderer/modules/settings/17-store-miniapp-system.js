/* 点食成金主脚本模块 17-store-miniapp-system.js：店面设置/微信/小程序/系统设置（原 index.html 44988-47914 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 店面设置 ---------- */
/* 扫码点餐小程序设置：小程序模块 */
function ensureMiniOrder(){
 if(!S.miniOrder)S.miniOrder={enabled:true,name:"",payFirst:false,
  autoOpen:true,allowAdd:true,allowCall:true};
 if(!S.wechat)S.wechat={miniAppId:"",miniSecret:"",mpAppId:"",mpSecret:"",
  mpToken:"",tplOrder:"",tplPay:"",tplMember:"",tplQueue:"",pushLog:[]};
 return S.miniOrder}
/* ---------- 微信管理：公众号/小程序设置（本地配置真存，外部未接通如实标） ---------- */
var MINI2_ITEMS=[
 ["公众号设置","mp","公众号名称|text,公众号AppID|text,公众号AppSecret|password,令牌Token|text,关注回复|text,菜单链接|text"],
 ["小程序授权","auth","授权状态|select:未授权,已授权待验证,授权方|text,授权时间|date"],
 ["小程序参数","params","小程序名称|text,小程序AppID|text,小程序AppSecret|password,点餐路径|text,会员路径|text"],
 ["小程序码","code","码场景|select:门店码,桌台码,活动码,码标题|text,码尺寸|number"],
 ["小程序界面模板","tpl","界面模板|select:黑金高级,快餐大图,清新薄荷,简约白,首页标题|text"],
 ["小程序订阅模板","subtpl","下单通知模板ID|text,支付通知模板ID|text,叫号通知模板ID|text,会员通知模板ID|text"],
 ["小程序图片","imgs","首页横幅标题|text,横幅链接|select:点餐,领券,会员中心,活动"],
 ["小程序色系装修","color","主题色|color,背景色|color,按钮色|color,文字色|color"],
 ["小程序Loading","loading","加载文字|text,加载样式|select:转圈,进度条,店标呼吸"],
 ["小程序事件中心","events","事件名称|text,事件链接|select:点餐,领券,会员中心,排队,活动,启用|select:启用,停用"],
 ["小程序活动管理","acts","活动名称|text,活动类型|select:满减,折扣,领券,抽奖,集点,开始|date,结束|date"],
 ["小程序分享设置","share","分享标题|text,分享文案|text,分享路径|text"],
 ["小程序领取活动","claim","活动名称|text,领取券名|text,每人限领|number"],
 ["小程序底部菜单","tabbar","菜单样式|select:图标加文字,纯文字,纯图标,选中色|color,未选中色|color"],
 ["小程序中转页","transfer",""],
 ["小程序会员中心","member","会员中心标题|text,显示储值|select:显示,隐藏,显示积分|select:显示,隐藏,显示优惠券|select:显示,隐藏"],
 ["通知设置","notice","下单通知|select:开,关,支付通知|select:开,关,叫号通知|select:开,关,生日通知|select:开,关"],
 ["小程序优惠券活动","coupon","活动名称|text,券名|text,发放数量|number"],
 ["门店安全档案","safe","食品安全负责人|text,健康证到期|date,消毒记录|text,溯源承诺|text"],
 ["小程序集点","stamp","集点名称|text,集满点数|number,兑换内容|text"],
 ["小程序界面装修","decor",""],
 ["小程序图文页面","article","页面标题|text,正文|text,链接|select:点餐,领券,会员中心,活动"],
 ["手机号用量充值","phone","充值档位|select:100条,500条,1000条,5000条,剩余用量|number"],
 ["小程序排队介绍","queue","排队标题|text,排队说明|text,远程取号|select:开,关"],
 ["小程序抽奖活动","lottery","活动名称|text,奖品|text,每人次数|number"],
 ["小程序商城","mall","商城名称|text,商城开关|select:开,关"],
 ["品项管理","items","品项分组|text,上架范围|select:全部菜品,招牌菜品,指定分类"],
 ["微信营销","wxmkt","营销标题|text,推送人群|select:全部会员,沉睡会员,生日会员,推送文案|text"],
 ["支付宝小程序","ali","支付宝小程序AppID|text,点餐路径|text,启用|select:启用,停用"],
 ["公众号校验","mpcheck","校验域名|text,校验文件内容|text"],
 ["一键发布","publish","发布版本|text,发布说明|text"]];
function mini2Ensure(){
 if(!S.mini2)S.mini2={cur:"transfer",cfg:{},decor:null,tabbar:null,page:{}};
 if(!S.mini2.cfg)S.mini2.cfg={};
 if(!S.mini2.decor)S.mini2.decor={theme:"#a97c3f",bg:"#141519",
  title:(S.store&&S.store.name)||"",logo:"",comps:[
   {id:uid("mc"),type:"轮播图",title:"招牌推荐",link:"点餐",show:1},
   {id:uid("mc"),type:"图文导航",title:"点餐 / 领券 / 会员",link:"点餐",show:1},
   {id:uid("mc"),type:"菜品排行榜",title:"热销排行",link:"点餐",show:1},
   {id:uid("mc"),type:"会员储值入口",title:"储值有礼",link:"会员中心",show:1}]};
 if(!S.mini2.tabbar)S.mini2.tabbar=[
  {name:"首页",icon:"⌂",iconOn:"⌂",link:"首页",hide:0},
  {name:"点餐",icon:"▦",iconOn:"▦",link:"点餐",hide:0},
  {name:"领券",icon:"🎟",iconOn:"🎟",link:"领券",hide:0},
  {name:"会员",icon:"◉",iconOn:"◉",link:"会员中心",hide:0}];
 if(!S.mini2.page)S.mini2.page={title:"",logo:"",color:"#a97c3f"};
 return S.mini2}
var MINI2_COMPS=["透视轮播","轮播图","图文导航","倒计时","菜品排行榜",
 "瀑布流菜品","标签导航","企微好友/群活码","搜索推荐","积分商城",
 "远程排队取号","会员储值入口","购物车加价换购推荐","支付成功发券分享得券",
 "公告","优惠券","会员中心","图文页面"];
var MINI2_LINKS=["首页","点餐","领券","会员中心","排队","活动","商城","积分商城"];
function mini2PreviewHtml(){
 var m=mini2Ensure(),cfg=m.cfg[m.cur]||{};
 var item=MINI2_ITEMS.filter(function(x){return x[1]===m.cur})[0];
 var title=cfg["分享标题"]||cfg["首页标题"]||cfg["页面标题"]
  ||cfg["会员中心标题"]||cfg["排队标题"]||cfg["活动名称"]
  ||(item?item[0]:"小程序");
 var color=cfg["主题色"]||m.decor.theme||"#a97c3f";
 var bg=cfg["背景色"]||"#fff8ec";
 if(m.cur==="transfer"){
  var t=m.cfg.transfer||{};
  var pos=t.pos==="居中"?"center":"flex-end";
  return '<div class="mini2-phone" style="background:'
   +(safeQr(t.bgImg)?"url("+safeQr(t.bgImg)+") center/cover":"linear-gradient(160deg,#2b2110,#141519)")
   +'"><div class="mini2-trans" style="justify-content:'+pos+'">'
   +(t.showLogo==="显示"?'<div class="mini2-logo">点</div>':"")
   +'<div style="color:'+esc(t.tableColor||"#ffffff")+";font-size:"
   +(t.tableSize||34)+'px;font-weight:900">'+esc(t.table||"A1桌")+"</div>"
   +'<div style="color:'+esc(t.storeColor||"#ffffff")+";font-size:"
   +(t.storeSize||18)+'px">'+esc(t.store||S.store.name)+"</div>"
   +(t.mainEvent?'<button class="mini2-evbtn">'+esc(t.mainEvent)+"</button>":"")
   +(t.subEvent?'<button class="mini2-evbtn sub">'+esc(t.subEvent)+"</button>":"")
   +"</div></div>"}
 if(m.cur==="decor"){
  var d=m.decor;
  return '<div class="mini2-phone" style="background:'+esc(d.bg)+'">'
   +'<div class="mini2-head" style="background:'+esc(d.theme)+'">'
   +(d.logo?'<img src="'+esc(d.logo)+'" style="width:26px;height:26px;border-radius:6px">':"")
   +"<b>"+esc(d.title||S.store.name)+"</b></div>"
   +d.comps.filter(function(c){return c.show}).map(function(c,i){
     return '<div class="mini2-comp'+(window._mini2Sel===c.id?" sel":"")
      +'" data-act="mini2-comp-pick" data-id="'+c.id+'"><span>'
      +esc(c.type)+'</span><b>'+esc(c.title||c.type)+"</b></div>"}).join("")
   +'<div class="mini2-tabbar">'+m.tabbar.filter(function(t){return !t.hide})
     .map(function(t){return "<span>"+esc(t.icon)+" "+esc(t.name)+"</span>"}).join("")
   +"</div></div>"}
 return '<div class="mini2-phone" style="background:'+esc(bg)+'">'
  +'<div class="mini2-head" style="background:'+esc(color)+'"><b>'
  +esc(S.store.name)+"</b></div>"
  +'<div class="mini2-comp"><span>'+esc(item?item[0]:"")+"</span><b>"
  +esc(title)+"</b></div>"
  +(cfg.img?'<img src="'+esc(cfg.img)+'" style="width:100%;border-radius:10px">':"")
  +'<div class="mini2-comp"><span>点餐</span><b>扫码点餐</b></div>'
  +'<div class="mini2-tabbar">'+m.tabbar.filter(function(t){return !t.hide})
    .map(function(t){return "<span>"+esc(t.icon)+" "+esc(t.name)+"</span>"}).join("")
  +"</div></div>"}
function mini2FieldHtml(key,f){
 var m=mini2Ensure(),cfg=m.cfg[key]||{};
 var parts=f.split("|"),name=parts[0],type=parts[1]||"text";
 var val=cfg[name]!=null?cfg[name]:"";
 if(type.indexOf("select:")===0){
  return '<label class="f"><span>'+name+'</span><select class="mini2-f" data-k="'
   +esc(name)+'">'+type.slice(7).split(",").map(function(o){
     return "<option"+(o===val?" selected":"")+">"+esc(o)+"</option>"}).join("")
   +"</select></label>"}
 return '<label class="f"><span>'+name+'</span><input class="mini2-f" data-k="'
  +esc(name)+'" type="'+type+'" value="'+(type==="password"?"":esc(val))+'"'
  +(type==="password"&&val?' placeholder="已保存，不回显；要改才填新的"':"")+'></label>'}
function mini2RightHtml(){
 var m=mini2Ensure(),key=m.cur;
 var item=MINI2_ITEMS.filter(function(x){return x[1]===key})[0];
 if(key==="transfer"){
  var t=m.cfg.transfer||{};
  return '<h3>小程序中转页配置</h3><b>基础设置</b>'
   +'<div class="mp-form"><label class="f"><span>所属来源</span><select id="m2-tr-src">'
   +["点食成金小程序","公众号菜单","桌码扫码","分享链接"].map(function(o){
     return "<option"+(o===t.src?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label><label class="f"><span>内容位置</span><select id="m2-tr-pos">'
   +["居中","居底"].map(function(o){
     return "<option"+(o===(t.pos||"居底")?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label><label class="f"><span>选择模板</span><select id="m2-tr-tpl">'
   +["黑金中转","招牌大图","简约白"].map(function(o){
     return "<option"+(o===t.tpl?" selected":"")+">"+o+"</option>"}).join("")
   +"</select></label></div><b>背景与文字样式</b>"
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0">'
   +'<label class="btn pri">上传背景图（必填）<input type="file" id="mini2-bg-file" accept=".jpg,.jpeg,.png" style="display:none"></label>'
   +'<span class="muted">限1024KB，建议750*1700，jpg/png</span></div>'
   +(t.bgImg?'<img src="'+esc(safeQr(t.bgImg))+'" style="max-width:140px;border-radius:8px">'
     +'<button class="mini red" data-act="mini2-bg-del">删除背景图</button>':"")
   +'<div class="mp-form"><label class="f"><span>显示logo</span><select id="m2-tr-logo">'
   +["显示","不显示"].map(function(o){
     return "<option"+(o===(t.showLogo||"不显示")?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label><label class="f"><span>桌台文字</span><input id="m2-tr-table" value="'
   +esc(t.table||"A1桌")+'"></label>'
   +'<label class="f"><span>桌台颜色</span><input id="m2-tr-tcolor" type="color" value="'
   +esc(t.tableColor||"#ffffff")+'"></label>'
   +'<label class="f"><span>桌台字号</span><input id="m2-tr-tsize" type="number" value="'
   +(t.tableSize||34)+'"></label>'
   +'<label class="f"><span>门店文字</span><input id="m2-tr-store" value="'
   +esc(t.store||S.store.name)+'"></label>'
   +'<label class="f"><span>门店颜色</span><input id="m2-tr-scolor" type="color" value="'
   +esc(t.storeColor||"#ffffff")+'"></label>'
   +'<label class="f"><span>门店字号</span><input id="m2-tr-ssize" type="number" value="'
   +(t.storeSize||18)+'"></label></div><b>事件按钮</b>'
   +'<div class="mp-form"><label class="f"><span>主事件（必填）</span><select id="m2-tr-main">'
   +["","开始点餐","会员中心","领券","排队取号"].map(function(o){
     return '<option value="'+o+'"'+(o===(t.mainEvent||"开始点餐")?" selected":"")+">"
      +(o||"请选择")+"</option>"}).join("")
   +'</select></label><label class="f"><span>次事件（选填）</span><select id="m2-tr-sub">'
   +["","会员中心","领券","排队取号","活动"].map(function(o){
     return '<option value="'+o+'"'+(o===t.subEvent?" selected":"")+">"
      +(o||"无")+"</option>"}).join("")
   +'</select></label></div>'
   +'<div class="row" style="margin-top:14px;gap:8px">'
   +'<button class="btn" data-act="mini2-preview">预览</button>'
   +'<button class="btn pri big" data-act="mini2-transfer-save">保存中转页</button></div>'}
 if(key==="decor"){
  var d=m.decor,sel=d.comps.filter(function(c){
   return c.id===window._mini2Sel})[0];
  return '<h3>小程序界面装修</h3><b>组件库（点添加）</b>'
   +'<div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">'
   +MINI2_COMPS.map(function(c){
     return '<button class="btn" data-act="mini2-comp-add" data-v="'+c+'">＋ '
      +c+"</button>"}).join("")+"</div>"
   +'<b>页面设置</b><div class="mp-form">'
   +'<label class="f"><span>页面标题</span><input id="m2-page-title" value="'
   +esc(d.title||"")+'"></label>'
   +'<label class="f"><span>系统配色</span><select id="m2-page-theme">'
   +[["#a97c3f","黑金"],["#e4002b","快餐红"],["#009e6b","清新绿"],
     ["#2563eb","商务蓝"],["#7c3aed","紫"]].map(function(o){
     return '<option value="'+o[0]+'"'+(o[0]===d.theme?" selected":"")+">"
      +o[1]+"</option>"}).join("")
   +'</select></label><label class="f"><span>背景色</span><input id="m2-page-bg" type="color" value="'
   +esc(d.bg)+'"></label></div>'
   +'<label class="btn">上传logo<input type="file" id="mini2-logo-file" accept="image/*" style="display:none"></label>'
   +(sel?'<div style="margin-top:16px"><b>选中组件：'+esc(sel.type)+"</b>"
     +'<div class="mp-form"><label class="f"><span>标题</span><input id="m2-comp-title" value="'
     +esc(sel.title||"")+'"></label>'
     +'<label class="f"><span>链接</span><select id="m2-comp-link">'
     +MINI2_LINKS.map(function(o){
       return "<option"+(o===sel.link?" selected":"")+">"+o+"</option>"}).join("")
     +'</select></label><label class="f"><span>显示</span><select id="m2-comp-show">'
     +'<option value="1"'+(sel.show?" selected":"")+'>显示</option>'
     +'<option value="0"'+(!sel.show?" selected":"")+'>隐藏</option></select></label></div>'
     +'<div class="row" style="gap:6px;flex-wrap:wrap">'
     +'<button class="btn pri" data-act="mini2-comp-save" data-id="'+sel.id+'">保存组件</button>'
     +'<button class="btn" data-act="mini2-comp-copy" data-id="'+sel.id+'">复制</button>'
     +'<button class="btn" data-act="mini2-comp-up" data-id="'+sel.id+'" aria-label="上移">↑</button>'
     +'<button class="btn" data-act="mini2-comp-down" data-id="'+sel.id+'" aria-label="下移">↓</button>'
     +'<button class="mini red" data-act="mini2-comp-del" data-id="'+sel.id+'">删除</button></div></div>'
    :'<p class="muted" style="margin-top:14px">点中间预览里的组件，右侧出设置。</p>')
   +'<div style="margin-top:16px"><b>底部菜单</b>'
   +m.tabbar.map(function(t,i){
     return '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">'
      +'<input class="m2-tab-name" data-i="'+i+'" value="'+esc(t.name)+'" style="width:90px">'
      +'<input class="m2-tab-icon" data-i="'+i+'" value="'+esc(t.icon)+'" style="width:60px" aria-label="未选中图标">'
      +'<input class="m2-tab-iconon" data-i="'+i+'" value="'+esc(t.iconOn)+'" style="width:60px" aria-label="选中图标">'
      +'<select class="m2-tab-link" data-i="'+i+'">'
      +MINI2_LINKS.map(function(o){
        return "<option"+(o===t.link?" selected":"")+">"+o+"</option>"}).join("")
      +'</select><label class="switch"><input type="checkbox" class="m2-tab-hide" data-i="'
      +i+'"'+(t.hide?" checked":"")+'> 隐藏</label></div>'}).join("")
   +'<div class="mp-form"><label class="f"><span>底部菜单样式</span><select id="m2-tab-style">'
   +["图标加文字","纯文字","纯图标"].map(function(o){
     return "<option"+(o===(m.tabStyle||"图标加文字")?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label><label class="f"><span>文字选中色</span><input id="m2-tab-color" type="color" value="'
   +esc(m.tabColor||"#a97c3f")+'"></label></div></div>'
   +'<div class="row" style="margin-top:14px;gap:8px">'
   +'<button class="btn" data-act="mini2-preview">预览</button>'
   +'<button class="btn pri big" data-act="mini2-decor-save">保存装修</button></div>'}
 var fields=item&&item[2]?item[2].split(","):[];
 var ext=/^(auth|subtpl|publish|mpcheck|phone|mp|params|notice|wxmkt|ali)$/.test(key)
  ?'<p class="muted">本地配置可保存；微信授权/订阅推送/一键发布外部未接通，未发布。</p>':"";
 return "<h3>"+esc(item?item[0]:key)+"</h3>"+ext
  +'<div class="mp-form">'+fields.map(function(f){
    return mini2FieldHtml(key,f)}).join("")+"</div>"
  +'<label class="btn" style="margin-top:10px">上传图片<input type="file" id="mini2-img-file" accept="image/*" style="display:none"></label>'
  +'<div class="row" style="margin-top:14px;gap:8px">'
  +'<button class="btn" data-act="mini2-preview">预览</button>'
  +'<button class="btn pri big" data-act="mini2-save" data-v="'+key+'">保存设置</button></div>'}
function mini2MenuHtml(m){
 var cats=[["公众号设置",MINI2_ITEMS.slice(0,1)],
  ["小程序设置",MINI2_ITEMS.slice(1,25)],
  ["商城与发布",MINI2_ITEMS.slice(25)]];
 /* 多组同时展开：点下面分类不收起上面组，点中按钮原地不动 */
 if(!window._mini2Cats){
  window._mini2Cats={};
  var _seed=window._mini2Cat;
  if(!_seed||!cats.some(function(c){return c[0]===_seed})){
   var cur=cats.filter(function(c){
    return c[1].some(function(x){return x[1]===m.cur})})[0];
   _seed=cur?cur[0]:cats[0][0]}
  window._mini2Cats[_seed]=1}
 return cats.map(function(c){
  var isOpen=!!window._mini2Cats[c[0]];
  var singleSame=c[1].length===1&&c[1][0][0]===c[0];
  return '<button class="cat-btn'+(isOpen?" on":"")
   +'" data-act="mini2-cat" data-v="'+c[0]+'"'+railAttrs(c[0])+">"
   +railLabel(c[0])+'<span>'+(isOpen?"▾":"▸")+"</span></button>"
   +(isOpen&&!singleSame?c[1].map(function(x){
     return '<button class="cat-sub'+(m.cur===x[1]?" on":"")
      +'" data-act="mini2-pick" data-v="'+x[1]+'"'+railAttrs(x[0])+">"
      +railLabel(x[0])+"</button>"}).join(""):"")}).join("")}
function gapEnsure(){
 if(!S.gap)S.gap={};
 var d={backupPrinter:"",areaRate:{},perGuest:{},deposit:{},
  levelBasis:"累计消费金额",levelDays:365,stockMode:"标准库存",
  roundMode:"不抹零",unlucky:"",settleTime:"00:00",autoClear:false,
  notePreset:{},payOff:{},roleOff:{}};
 Object.keys(d).forEach(function(k){if(S.gap[k]==null)S.gap[k]=d[k]});
 if(!Array.isArray(S.dishTrash))S.dishTrash=[];
 return S.gap}
function gap8Html(where){
 var g=gapEnsure(),h="";
 if(where==="print"){
  var unbound=S.dishes.filter(function(d){
   return !d.printerId&&!d.station});
  h+='<div class="card" id="gapPrint"><h3>备打与品项关联反查</h3>'
   +'<div class="mp-form"><label class="f"><span>备打打印机（主打异常自动转）</span>'
   +'<select id="gap-backup">'
   +S.printers.map(function(pr){
     return '<option value="'+pr.id+'"'
      +(g.backupPrinter===pr.id?" selected":"")+">"
      +esc(pr.name)+"</option>"}).join("")+"</select></label></div>"
   +'<p class="muted">打印份数设 0 = 不打印（单据设置里改）。</p>'
   +'<h3 style="margin-top:14px">未关联打印机/档口品项（'
   +unbound.length+'）</h3>'
   +(unbound.length?'<p>'+unbound.slice(0,40).map(function(d){
      return esc(d.name)}).join("、")+"</p>"
     :'<p class="muted">全部品项已关联</p>')
   +'<div class="row"><button class="btn pri" data-act="gap-save-print">保存备打设置</button></div></div>'}
 if(where==="store"){
  var _bzAC=bizSettings();
  h+='<div class="card" id="gapPanel-autoclear" data-foldcat="营业规则"><h3>自动清台</h3>'
   +'<div class="row" style="flex-wrap:wrap;gap:14px;align-items:center">'
   +'<label class="switch"><input type="checkbox" id="ac-on"'+(_bzAC.autoClearTable?" checked":"")+'> 结账后自动清台</label>'
   +'<label class="f"><span>延迟清台（分钟，0=结账立即清）</span><select id="ac-delay">'
   +[0,1,3,5,10,15,30].map(function(m){return '<option value="'+m+'"'+((+_bzAC.autoClearDelayMin||0)===m?" selected":"")+">"+(m===0?"立即":m+" 分钟")+"</option>"}).join("")
   +'</select></label>'
   +'<button class="btn pri" data-act="gap-autoclear-save">保存自动清台</button></div></div>';
  var areas=[...new Set(S.tables.map(function(t){
   return t.area||"厅面"}))];
  h+='<div class="card" id="gapDish"><h3>厅面楼层价 / 各客菜 / 品项恢复</h3>'
   +areas.map(function(a){
     return '<label class="f"><span>'+esc(a)
      +' 价格系数（1=原价）</span><input class="gap-area-rate" data-a="'
      +esc(a)+'" type="number" step="0.01" value="'
      +(g.areaRate[a]||1)+'"></label>'}).join("")
   +'<h3 style="margin-top:14px">各客菜（下单按人数弹窗输数量）</h3>'
   +S.dishes.slice(0,30).map(function(d){
     return '<label class="switch"><input type="checkbox" class="gap-perguest" data-id="'
      +d.id+'"'+(g.perGuest[d.id]?" checked":"")+"> "
      +esc(d.name)+"</label>"}).join("")
   +'<h3 style="margin-top:14px">品项恢复管理（已删 '
   +S.dishTrash.length+'）</h3>'
   +(S.dishTrash.length?S.dishTrash.map(function(d,i){
      return '<div class="mp-row"><div class="mp-main"><b>'
       +esc(d.name)+'</b></div><button class="btn" data-act="gap-dish-restore" data-id="'
       +i+'">恢复</button></div>'}).join("")
     :'<p class="muted">暂无已删品项</p>')
   +'<div class="row"><button class="btn pri" data-act="gap-save-dish">保存品项设置</button></div></div>'
   +'<div class="card" id="gapBiz"><h3>经营小开关</h3><div class="mp-form">'
   +'<label class="f"><span>结账零头怎么处理？</span><select id="gap-round">'
   +["不抹零","抹角","抹元","四舍五入到角","四舍五入到元"].map(function(o){
     return "<option"+(g.roundMode===o?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>不吉利尾数（逗号分开，如 4,14）</span><input id="gap-unlucky" value="'
   +esc(g.unlucky)+'"></label>'
   +'<label class="f"><span>营业日结算时间</span><input id="gap-settle" type="time" value="'
   +esc(g.settleTime)+'"></label>'
   +'<label class="switch"><input type="checkbox" id="gap-autoclear"'
   +(bizSettings().autoClearTable?" checked":"")+'> 结账后是否自动清台？</label>'
   +["退菜","赠菜","反结账","转菜","免单","打折"].map(function(t){
     return '<label class="f"><span>'+t+'备注预设</span><input class="gap-note" data-t="'
      +t+'" value="'+esc(g.notePreset[t]||"")+'"></label>'}).join("")
   +'</div><div class="row"><button class="btn pri" data-act="gap-save-biz">保存经营开关</button>'
   +'<button class="btn" data-act="gap-cache">更新本地缓存</button></div></div>'
   +'<div class="card" id="gapPay"><h3>结账方式（默认项只能禁用不能删）</h3>'
   +["现金","微信","支付宝","刷卡","会员余额","挂账","免单"].map(function(m){
     return '<label class="switch"><input type="checkbox" class="gap-payoff" data-m="'
      +m+'"'+(g.payOff[m]?"":" checked")+"> "+m
      +'（默认项）</label>'}).join("")
   +'<div class="row"><button class="btn pri" data-act="gap-save-pay">保存结账方式</button></div></div>'}
 if(where==="reserve"){
  var res=resScope(S.reservations||[],"sales").filter(function(r){
   return r.deposit||r.depositAmt||g.deposit[r.id]});
  h+='<div class="card" id="gapDeposit"><h3>订金审核 / 交账 / 核销</h3>'
   +(res.length?res.map(function(r){
     var st=g.deposit[r.id]||"待审核";
     return '<div class="mp-row"><div class="mp-main"><b>'
      +esc(r.name||"")+" "+esc(r.date||"")+" "+esc(r.table||"")
      +'</b><div class="muted">订金 '+(r.deposit||r.depositAmt||0)
      +" · "+st+'</div></div>'
      +["审核","交账","核销","退款"].map(function(a){
        return '<button class="btn" data-act="gap-deposit" data-id="'
         +r.id+'" data-v="'+a+'">'+a+"</button>"}).join("")
      +"</div>"}).join("")
     :'<p class="muted">暂无订金预订（预订填订金后出现）</p>')
   +'<div class="row"><button class="btn" data-act="gap-guest-list">打印带客单（今日预订）</button></div></div>'}
 if(where==="members"){
  h+='<div class="card" id="gapLevel"><h3>会员升降级规则</h3>'
   +'<div class="mp-form"><label class="f"><span>升级按什么算？（五选一）</span>'
   +'<select id="gap-level-basis">'
   +["累计消费金额","累计消费次数","累计充值金额","积分","成长值"].map(function(o){
     return "<option"+(g.levelBasis===o?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>降级保级周期（天）</span><input id="gap-level-days" type="number" value="'
   +g.levelDays+'"></label></div>'
   +'<p class="muted">降级后从降级时点重算累计。余额按充值/赠送等比扣除。</p>'
   +'<div class="row"><button class="btn pri" data-act="gap-save-level">保存升降级规则</button></div></div>'}
 if(where==="stock"){/* 库存档位已进基础设置自动扣库存卡，此处不再重复 */}
 return h}
function gapAct(act,el,id){
 var g=gapEnsure(),v=el.getAttribute("data-v")||"";
 function val(sel){var e=$(sel);return e?e.value.trim():""}
 if(act==="gap-autoclear-save"){var _bz2=bizSettings();
  _bz2.autoClearTable=$("#ac-on").checked;
  _bz2.autoClearDelayMin=parseInt($("#ac-delay").value,10)||0;
  g.autoClear=_bz2.autoClearTable;
  log("自动清台设置",(_bz2.autoClearTable?"开":"关")+" 延迟"+_bz2.autoClearDelayMin+"分钟");
  save();render();toast("自动清台已保存："+(_bz2.autoClearTable?("开，"+(_bz2.autoClearDelayMin?_bz2.autoClearDelayMin+"分钟后清":"结账立即清")):"关，手动清台"));return}
 if(act==="gap-save-print"){g.backupPrinter=val("#gap-backup");
  save();toast("备打打印机已保存");return}
 if(act==="gap-save-dish"){
  $$(".gap-area-rate").forEach(function(i){
   g.areaRate[i.dataset.a]=parseFloat(i.value)||1});
  g.perGuest={};$$(".gap-perguest").forEach(function(i){
   if(i.checked)g.perGuest[i.dataset.id]=1});
  save();toast("厅面楼层价/各客菜已保存");return}
 if(act==="gap-dish-restore"){
  var d=S.dishTrash.splice(+id,1)[0];
  if(d){S.dishes.push(d);save();render();toast("品项已恢复："+d.name)}
  return}
 if(act==="gap-save-biz"){
  g.roundMode=val("#gap-round");g.unlucky=val("#gap-unlucky");
  g.settleTime=val("#gap-settle")||"00:00";
  g.autoClear=$("#gap-autoclear").checked;bizSettings().autoClearTable=g.autoClear;
  $$(".gap-note").forEach(function(i){
   g.notePreset[i.dataset.t]=i.value});
  save();toast("经营开关已保存");return}
 if(act==="gap-cache"){save();render();
  toast("本地缓存已更新，设置已生效");return}
 if(act==="gap-save-pay"){
  g.payOff={};$$(".gap-payoff").forEach(function(i){
   if(!i.checked)g.payOff[i.dataset.m]=1});
  save();toast("结账方式已保存（默认项只能禁用）");return}
 if(act==="gap-deposit"){
  var cur=g.deposit[id]||"待审核";
  var next={"审核":"已审核","交账":"已交账","核销":"已核销","退款":"已退款"}[v];
  if(v==="交账"&&cur!=="已审核"){toast("先审核再交账");return}
  if((v==="核销"||v==="退款")&&cur!=="已交账"){
   toast("交账后才能核销/退款");return}
  g.deposit[id]=next;save();render();
  toast("订金状态："+next);return}
 if(act==="gap-guest-list"){
  var todayRes=(S.reservations||[]).filter(function(r){
   return r.date===localToday()});
  showModal("<h2>带客单 · 今日预订</h2>"
   +(todayRes.length?todayRes.map(function(r){
      return '<div class="mp-row"><div class="mp-main"><b>'
       +esc(r.time||"")+" "+esc(r.name||"")+" "+esc(r.table||"")
       +'</b><div class="muted">'+(r.people||0)+" 人 · "
       +esc(maskPhone(r.phone||""))+"</div></div></div>"}).join("")
     :'<p class="muted">今日暂无预订</p>')
   +'<div class="row"><button class="btn pri" onclick="window.print()">打印</button></div>');
  return}
 if(act==="gap-save-level"){
  g.levelBasis=val("#gap-level-basis");
  g.levelDays=parseInt(val("#gap-level-days"),10)||365;
  save();toast("升降级规则已保存：按"+g.levelBasis);return}
 if(act==="gap-save-stockmode"){
  g.stockMode=val("#gap-stock-mode");save();render();
  toast("库存档位："+g.stockMode);return}
}
function mini2Html(){
 var m=mini2Ensure();
 return '<div class="card" id="mini2Card" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">微信管理 · 公众号 / 小程序设置</h3>'
  +'<div class="mini2-layout"><div class="mini2-menu">'
  +mini2MenuHtml(m)
  +'</div><div class="mini2-prev">'+mini2PreviewHtml()
  +'</div><div class="mini2-right">'+mini2RightHtml()+"</div></div></div>"}
function mini2Act(act,el,id){
 var m=mini2Ensure();var v=el.getAttribute("data-v")||"";
 function val(sel){var e=$(sel);return e?e.value.trim():""}
 if(act==="mini2-cat"){
  var _m2y=el.getBoundingClientRect?el.getBoundingClientRect().top:null;
  if(!window._mini2Cats)window._mini2Cats={};
  window._mini2Cats[v]=window._mini2Cats[v]?0:1;
  window._mini2Cat=window._mini2Cats[v]?v:null;
  if(window._mini2Cats[v]){
   var _mc=[["公众号设置",MINI2_ITEMS.slice(0,1)],
    ["小程序设置",MINI2_ITEMS.slice(1,25)],
    ["商城与发布",MINI2_ITEMS.slice(25)]]
    .filter(function(c){return c[0]===v})[0];
   if(_mc&&_mc[1].length)m.cur=_mc[1][0][1]}
  save();render();
  /* 内层菜单点下面分类，上面展开组不收回，点中按钮锚回原位 */
  if(_m2y!=null){
   var _m2fix=function(){
    var hb=$$(".mini2-menu button").filter(function(b){
     return b.getAttribute("data-act")==="mini2-cat"
      &&b.getAttribute("data-v")===v})[0];
    if(!hb)return;
    var d=hb.getBoundingClientRect().top-_m2y;
    if(Math.abs(d)<=1)return;
    var sc=hb.parentElement;
    while(sc&&sc!==document.body){
     if(sc.scrollHeight>sc.clientHeight+4
      &&/(auto|scroll)/.test(getComputedStyle(sc).overflowY))break;
     sc=sc.parentElement}
    if(sc&&sc!==document.body)sc.scrollTop+=d;
    else window.scrollBy(0,d)};
   requestAnimationFrame(_m2fix);
   setTimeout(_m2fix,80);setTimeout(_m2fix,250);setTimeout(_m2fix,500)}
  return}
 if(act==="mini2-pick"){m.cur=v;save();render();
  return}
 if(act==="mini2-preview"){render();

  toast("预览已刷新（本地预览，未发布）");return}
 if(act==="mini2-save"){
  var cfg=m.cfg[v]||(m.cfg[v]={});
  $$(".mini2-f").forEach(function(inp){if(inp.type==="password"&&!inp.value)return;cfg[inp.dataset.k]=inp.value});
  if(window._mini2Img){cfg.img=window._mini2Img;window._mini2Img=null}
  save();render();toast("设置已保存（本地）");return}
 if(act==="mini2-transfer-save"){
  var t=m.cfg.transfer||(m.cfg.transfer={});
  if(!t.bgImg&&!window._mini2Bg){toast("背景图必填，先上传背景图");return}
  if(window._mini2Bg){t.bgImg=window._mini2Bg;window._mini2Bg=null}
  t.src=val("#m2-tr-src");t.pos=val("#m2-tr-pos");t.tpl=val("#m2-tr-tpl");
  t.showLogo=val("#m2-tr-logo");t.table=val("#m2-tr-table");
  t.tableColor=val("#m2-tr-tcolor");
  t.tableSize=parseFloat(val("#m2-tr-tsize"))||34;
  t.store=val("#m2-tr-store");t.storeColor=val("#m2-tr-scolor");
  t.storeSize=parseFloat(val("#m2-tr-ssize"))||18;
  t.mainEvent=val("#m2-tr-main");t.subEvent=val("#m2-tr-sub");
  if(!t.mainEvent){toast("主事件必填，至少添加1个");return}
  save();render();toast("中转页已保存");return}
 if(act==="mini2-bg-del"){
  if(m.cfg.transfer)m.cfg.transfer.bgImg="";
  window._mini2Bg=null;save();render();return}
 if(act==="mini2-comp-add"){
  var c={id:uid("mc"),type:v,title:v,link:"点餐",show:1};
  m.decor.comps.push(c);window._mini2Sel=c.id;
  save();render();toast("已添加组件 "+v);return}
 if(act==="mini2-comp-pick"){window._mini2Sel=id;render();
  return}
 if(act==="mini2-comp-save"){
  var c4=m.decor.comps.filter(function(x){return x.id===id})[0];if(!c4)return;
  c4.title=val("#m2-comp-title");c4.link=val("#m2-comp-link");
  c4.show=val("#m2-comp-show")==="1"?1:0;
  save();render();toast("组件已保存");return}
 if(act==="mini2-comp-copy"){
  var c5=m.decor.comps.filter(function(x){return x.id===id})[0];if(!c5)return;
  var cp=JSON.parse(JSON.stringify(c5));cp.id=uid("mc");
  m.decor.comps.splice(m.decor.comps.indexOf(c5)+1,0,cp);
  window._mini2Sel=cp.id;save();render();return}
 if(act==="mini2-comp-del"){
  m.decor.comps=m.decor.comps.filter(function(x){return x.id!==id});
  window._mini2Sel=null;save();render();return}
 if(act==="mini2-comp-up"||act==="mini2-comp-down"){
  var i=m.decor.comps.findIndex(function(x){return x.id===id});
  var j=act==="mini2-comp-up"?i-1:i+1;
  if(i<0||j<0||j>=m.decor.comps.length)return;
  var tmp=m.decor.comps[i];m.decor.comps[i]=m.decor.comps[j];
  m.decor.comps[j]=tmp;save();render();return}
 if(act==="mini2-decor-save"){
  m.decor.title=val("#m2-page-title");
  m.decor.theme=val("#m2-page-theme");m.decor.bg=val("#m2-page-bg");
  if(window._mini2Logo){m.decor.logo=window._mini2Logo;window._mini2Logo=null}
  m.tabStyle=val("#m2-tab-style");m.tabColor=val("#m2-tab-color");
  $$(".m2-tab-name").forEach(function(inp){
   m.tabbar[+inp.dataset.i].name=inp.value});
  $$(".m2-tab-icon").forEach(function(inp){
   m.tabbar[+inp.dataset.i].icon=inp.value});
  $$(".m2-tab-iconon").forEach(function(inp){
   m.tabbar[+inp.dataset.i].iconOn=inp.value});
  $$(".m2-tab-link").forEach(function(inp){
   m.tabbar[+inp.dataset.i].link=inp.value});
  $$(".m2-tab-hide").forEach(function(inp){
   m.tabbar[+inp.dataset.i].hide=inp.checked?1:0});
  save();render();toast("小程序装修已保存（本地，未发布）");return}
}
function miniOrderHtml(){
 var mo=ensureMiniOrder();
 var ready=mo.enabled&&/^wx[0-9a-f]{16}$/i.test(S.wechat.miniAppId||"")
  &&!!S.store.orderLink;
 var h='<div class="card" id="miniOrderCard" style="border:2px solid var(--primary);scroll-margin-top:175px">'
  +'<h3 style="font-size:20px">扫码点餐小程序设置 '
  +(ready?'<span class="badge b-ok">配置已填 · 未验证开通</span>'
    :'<span class="badge b-pending">待完善</span>')+'</h3>'
  +'<label class="switch"><input type="checkbox" id="mo-enabled" '
  +(mo.enabled?"checked":"")+'> 启用扫码点餐小程序（需小程序发布并接通云端后客人才能扫桌码点餐）</label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>小程序名称</span><input id="mo-name" aria-label="小程序名称" value="'
  +esc(mo.name||"")+'" placeholder="'+esc(S.store.name)+'点餐"></label>'
  +'<label class="f"><span>小程序 AppID</span><input id="mo-appid" aria-label="小程序 AppID" value="'
  +esc(S.wechat.miniAppId||"")+'" placeholder="wx 开头 18 位"></label>'
  +'<label class="f"><span>小程序 AppSecret</span><input id="mo-secret" type="password" aria-label="小程序 AppSecret" value="" placeholder="'
  +(S.wechat.miniSecret?"已保存，不回显；要改才填新的":"32 位密钥")+'"></label>'
  +'<label class="f"><span>扫码点餐链接</span><input id="mo-link" aria-label="扫码点餐链接" value="'
  +esc(S.store.orderLink||"")+'" placeholder="点餐链接，桌码自动带桌号"></label></div>'
  +'<p class="muted">扫码入口路径：<b>pages/order/index?table=桌号</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/order/index?table=A1">复制示例路径</button>'
  +' · 会员入口：<b>pages/member/index</b> '
  +'<button class="mini" data-act="copy-text" data-text="pages/member/index">复制</button></p>'
  +'<div class="row">'
  +'<label class="switch"><input type="checkbox" id="mo-auto-open" '
  +(mo.autoOpen?"checked":"")+'> 扫码自动开台</label>'
  +'<label class="switch"><input type="checkbox" id="mo-pay-first" '
  +(mo.payFirst?"checked":"")+'> 先付款后下单</label>'
  +'<label class="switch"><input type="checkbox" id="mo-allow-add" '
  +(mo.allowAdd?"checked":"")+'> 允许扫码加菜</label>'
  +'<label class="switch"><input type="checkbox" id="mo-allow-call" '
  +(mo.allowCall?"checked":"")+'> 允许扫码呼叫服务员</label></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="mini-save">保存扫码小程序设置</button>'
  +'<button class="btn big" data-act="mini-check">检测配置</button>'
  +'<button class="btn teal big" data-act="tq-jump">去生成桌码</button>'
  +'</div></div>';
 return h}

/* 小程序装修：模板市场一键套用 / 拖拽组件 / 轮播招牌标签 / 隐藏空分类 / 手机预览 / 同步 */
var DECOR_THEMES={
 kfc:["快餐大图红","#e4002b","#e4002b","linear-gradient(145deg,#f40009,#c4001d 72%)"],
 blackgold:["黑金高级","#141519","#b98a45","linear-gradient(140deg,#2b2c35,#141519 62%,#1d1a13)"],
 mint:["清新薄荷","#009e6b","#00a870","linear-gradient(140deg,#0f6b4a,#009e6b)"],
 orange:["暖橙食欲","#f26d0d","#ff7a1a","linear-gradient(140deg,#c25100,#f26d0d)"],
 blue:["雾蓝简约","#3182f6","#5b7a99","linear-gradient(140deg,#1b64d8,#3182f6)"],
 red:["川味红金","#b32418","#e3c98f","linear-gradient(140deg,#7c130d,#b32418)"],
 cream:["烘焙奶油","#b07a45","#d9a05b","linear-gradient(140deg,#8a5a2b,#c98d4e)"]};
var DECOR_TEMPLATES=[
 ["kfc","快餐大图·领券会员","grid",["banner","quick","coupon","member","cats","dishes","pickup","notice"]],
 ["blackgold","黑金高级","list",["banner","notice","member","promo","cats","dishes"]],
 ["mint","清新薄荷","grid",["banner","cats","dishes","member","promo","notice"]],
 ["orange","暖橙食欲","card",["promo","banner","cats","dishes","notice","member"]],
 ["blue","雾蓝简约","list",["notice","banner","cats","dishes","member","promo"]],
 ["red","川味红金","card",["banner","promo","member","cats","dishes","notice"]],
 ["cream","烘焙奶油","grid",["banner","notice","cats","dishes","promo","member"]]];
/* 业态模板库：10业态×10套市面流行整体风格（首页+点菜界面一键套用） */
var DECOR_ARCH=[
 {home:"hero",order:"bigimg",layout:"card",label:"大图轮播 · 大图菜卡",comps:["banner","member","quick","promo","dishes","cats"],r:24},
 {home:"member",order:"list",layout:"list",label:"会员卡优先 · 左图列表",comps:["banner","member","coupon","quick","dishes","cats"],r:20},
 {home:"duo",order:"grid",layout:"grid",label:"堂食自提 · 双列点菜",comps:["banner","dinein","takeaway","pickup","member","dishes"],r:22},
 {home:"coupon",order:"grid",layout:"grid",label:"活动券包 · 双列点菜",comps:["promo","coupon","banner","quick","member","dishes"],r:18},
 {home:"minimal",order:"compact",layout:"list",label:"极简首页 · 紧凑列表",comps:["notice","banner","cats","dishes","member"],r:12},
 {home:"dark",order:"darkcard",layout:"card",label:"深色高级 · 大卡菜品",comps:["banner","member","promo","dishes","cats"],r:26},
 {home:"guochao",order:"list",layout:"list",label:"国潮首页 · 左图列表",comps:["banner","promo","member","quick","dishes","cats"],r:14},
 {home:"fresh",order:"grid",layout:"grid",label:"清新卡片 · 双列点菜",comps:["banner","quick","cats","dishes","coupon","member"],r:28},
 {home:"magazine",order:"magazine",layout:"card",label:"杂志推荐 · 编辑排版",comps:["banner","dishes","promo","member","cats"],r:8},
 {home:"neon",order:"darkcard",layout:"grid",label:"霓虹夜场 · 深色菜卡",comps:["promo","banner","quick","coupon","dishes","member"],r:24}];
var DECOR_FMT_TPL={"中餐":[["老字号大图","#b32418","#e3c98f","#f7efe2","#fffdf7","#332016"],["会员宴请","#8c2b1d","#d9a441","#faf3e7","#ffffff","#3a2118"],["堂食自提","#c2410c","#f59e0b","#fff7ed","#ffffff","#431407"],["宴席券包","#d61f2c","#fbbf24","#fff1f2","#ffffff","#450a0a"],["江南极简","#3f6212","#a3b18a","#f7f8f2","#ffffff","#26331c"],["黑金私宴","#c9a45c","#8a6d2f","#141519","#22232b","#f5f1e6"],["国潮红金","#c81e1e","#eab308","#fdf2e3","#fffaf0","#451a03"],["清新家常","#059669","#f59e0b","#f2fbf6","#ffffff","#17352a"],["主厨杂志","#1f2937","#b45309","#f5f0e8","#fffdf8","#1f2937"],["夜宵霓虹","#f43f5e","#f59e0b","#180b12","#2a1220","#ffe4e6"]],"快餐":[["大图套餐红","#e4002b","#ffb03a","#fff7ed","#ffffff","#3b1206"],["会员省钱卡","#f97316","#facc15","#fffbeb","#ffffff","#431407"],["堂食自提橙","#ea580c","#22c55e","#fff7ed","#ffffff","#431407"],["领券狂欢","#e0231a","#f97316","#fef2f2","#ffffff","#450a0a"],["极简白橙","#ff6b00","#ffd166","#ffffff","#fffaf2","#2b2118"],["黑金汉堡","#f59e0b","#dc2626","#171310","#26201b","#fff7ed"],["国潮快餐","#c81e1e","#eab308","#fdf6e3","#fffdf5","#451a03"],["清新轻食","#16a34a","#facc15","#f0fdf4","#ffffff","#14532d"],["杂志新品","#111827","#f97316","#f8f5ef","#ffffff","#111827"],["夜宵霓虹黄","#facc15","#f43f5e","#191104","#2b1d05","#fef9c3"]],"奶茶":[["大图新品粉","#f2608a","#ffb8cb","#fff4f6","#ffffff","#5b2436"],["会员甜心卡","#ec4899","#fbbf24","#fdf2f8","#ffffff","#500f2e"],["到店自取","#f97316","#fda4af","#fff7ed","#ffffff","#5b2a16"],["第二杯券包","#e11d48","#fb923c","#fff1f2","#ffffff","#4c0519"],["奶油极简","#d97706","#fde68a","#fffbeb","#fffdf5","#57350f"],["黑糖高级","#b45309","#78350f","#1c120b","#2d1d12","#fef3c7"],["国风茶饮","#15803d","#dc2626","#f3f7ec","#fffdf4","#26331c"],["清新果茶","#06b6d4","#a3e635","#effcff","#ffffff","#164e63"],["杂志联名","#7c3aed","#f472b6","#f7f2ff","#ffffff","#3b1470"],["霓虹夜茶","#e879f9","#22d3ee","#190a24","#2c123f","#fae8ff"]],"咖啡":[["大图新品咖","#6f4e37","#c9a86a","#f7f0e6","#ffffff","#332016"],["会员咖啡卡","#3e2723","#c9a86a","#f5efe6","#ffffff","#2b1a12"],["到店自取","#00704a","#cba258","#eef6f1","#ffffff","#123528"],["第二杯券包","#b45309","#f59e0b","#fff7ed","#ffffff","#451a03"],["极简白咖","#111827","#c9a86a","#ffffff","#faf7f0","#1f2937"],["黑金精品咖","#c9a86a","#6f4e37","#14100c","#262019","#fef3c7"],["国风咖啡","#15803d","#b91c1c","#f3f7ec","#fffdf4","#26331c"],["清新果咖","#0891b2","#f59e0b","#effcff","#ffffff","#164e63"],["杂志联名咖","#7c3aed","#f472b6","#f7f2ff","#ffffff","#3b1470"],["霓虹夜咖","#e879f9","#22d3ee","#190a24","#2c123f","#fae8ff"]],"火锅":[["红油大图","#d92323","#ff7a45","#1a0d08","#2b1710","#fff1e6"],["会员沸腾卡","#dc2626","#f59e0b","#fff7ed","#ffffff","#450a0a"],["堂食订座","#ea580c","#dc2626","#fff7ed","#ffffff","#431407"],["锅底券包","#a81c1c","#fbbf24","#fef2f2","#ffffff","#450a0a"],["清汤极简","#0f766e","#99f6e4","#f0fdfa","#ffffff","#134e4a"],["黑金牛油","#d97706","#991b1b","#17100b","#2a1a10","#ffedd5"],["川渝国潮","#c81e1e","#eab308","#fdf2e3","#fffaf0","#451a03"],["菌汤清新","#65a30d","#f59e0b","#f7fee7","#ffffff","#365314"],["杂志锅品","#292524","#dc2626","#f5f0e8","#fffdf8","#292524"],["夜火霓虹","#f43f5e","#fb923c","#1c0710","#33101d","#ffe4e6"]],"烧烤":[["炭火大图","#f06400","#ffb03a","#140d09","#2a1a10","#fff1e0"],["会员撸串卡","#ea580c","#facc15","#1c1005","#2e1c0a","#ffedd5"],["堂食外带","#dc2626","#f97316","#fff7ed","#ffffff","#450a0a"],["串串券包","#e11d48","#fb923c","#fff1f2","#ffffff","#4c0519"],["原木极简","#92400e","#d6a46e","#faf5ec","#fffdf7","#451a03"],["黑金烤场","#d97706","#78716c","#12100e","#24211d","#fef3c7"],["江湖国潮","#b91c1c","#eab308","#fdf2e3","#fffaf0","#451a03"],["海鲜清新","#0891b2","#fb923c","#effcff","#ffffff","#164e63"],["杂志烤品","#1c1917","#f06400","#f5f0e8","#fffdf8","#1c1917"],["夜市霓虹","#facc15","#f43f5e","#180b12","#2a1220","#fef9c3"]],"酒吧":[["霓虹大图紫","#7c3aed","#c084fc","#0d0719","#1e1238","#f3e8ff"],["会员酒卡","#9333ea","#f59e0b","#150a24","#25123f","#f5e9ff"],["订座点酒","#db2777","#8b5cf6","#190a18","#2d1229","#fce7f3"],["畅饮券包","#e11d48","#f59e0b","#1c0710","#33101d","#ffe4e6"],["极简调酒","#0f766e","#a7f3d0","#f0fdfa","#ffffff","#134e4a"],["黑金威士忌","#c9a45c","#92400e","#14110c","#262019","#fef3c7"],["国潮酒馆","#b91c1c","#eab308","#1a0d08","#2e1a10","#ffedd5"],["清新精酿","#16a34a","#facc15","#f0fdf4","#ffffff","#14532d"],["杂志酒单","#111827","#c084fc","#f4f1fa","#ffffff","#1e1b4b"],["赛博霓虹","#22d3ee","#e879f9","#050816","#101736","#e0f2fe"]],"零售":[["大图促销蓝","#1677c8","#38bdf8","#eef6ff","#ffffff","#123a5c"],["会员积分卡","#2563eb","#f59e0b","#eff6ff","#ffffff","#172554"],["到店自提","#059669","#38bdf8","#ecfdf5","#ffffff","#064e3b"],["满减券包","#e11d2e","#f97316","#fef2f2","#ffffff","#450a0a"],["极简货架","#334155","#94a3b8","#f8fafc","#ffffff","#1e293b"],["黑金精品店","#c9a45c","#475569","#111827","#1f2937","#f8fafc"],["国潮便利店","#c81e1e","#16a34a","#fdf6e3","#fffdf5","#451a03"],["生鲜清新","#16a34a","#84cc16","#f0fdf4","#ffffff","#14532d"],["杂志选品","#111827","#1677c8","#f5f5f4","#ffffff","#111827"],["夜店霓虹","#06b6d4","#a855f7","#07111f","#10233d","#e0f2fe"]],"烘焙":[["蛋糕大图","#c98d54","#e0b27e","#fbf3e6","#fffdf8","#5a3a22"],["会员甜品卡","#db2777","#f9a8d4","#fdf2f8","#ffffff","#500f2e"],["预订自取","#b45309","#f59e0b","#fffbeb","#fffdf5","#57350f"],["新人券包","#e11d48","#fb923c","#fff1f2","#ffffff","#4c0519"],["奶油极简","#a16207","#fde68a","#fffdf5","#ffffff","#57350f"],["黑金法甜","#c9a45c","#78350f","#17120d","#2a2118","#fef3c7"],["国风糕点","#b91c1c","#d97706","#fdf2e3","#fffaf0","#451a03"],["清新面包","#65a30d","#fbbf24","#f7fee7","#ffffff","#365314"],["杂志新品","#292524","#db2777","#f8f3ec","#fffdf8","#292524"],["霓虹夜烘焙","#f472b6","#a78bfa","#1d0b1e","#331233","#fce7f3"]],"自助餐":[["海鲜大图","#0d9488","#5eead4","#06201d","#0f3530","#ccfbf1"],["会员畅吃卡","#059669","#f59e0b","#ecfdf5","#ffffff","#064e3b"],["订座取餐","#0891b2","#2dd4bf","#effcff","#ffffff","#164e63"],["双人券包","#cf222e","#f59e0b","#fff7ed","#ffffff","#450a0a"],["极简自助","#0f766e","#99f6e4","#f0fdfa","#ffffff","#134e4a"],["黑金海鲜汇","#c9a45c","#0d9488","#101613","#1d2a26","#fef3c7"],["国潮自助","#c81e1e","#eab308","#fdf2e3","#fffaf0","#451a03"],["清新沙拉吧","#65a30d","#2dd4bf","#f7fee7","#ffffff","#365314"],["杂志餐台","#134e4a","#d97706","#f3f7f2","#fffdf8","#134e4a"],["霓虹夜自助","#2dd4bf","#e879f9","#06181c","#0d2b33","#ccfbf1"]],"正餐+快餐":[["双业态大图","#b32418","#f59e0b","#f7efe2","#fffdf7","#332016"],["会员双享卡","#c2410c","#eab308","#fff7ed","#ffffff","#431407"],["堂食快取","#ea580c","#16a34a","#fff7ed","#ffffff","#431407"],["套餐券包","#d92d20","#fb923c","#fef2f2","#ffffff","#450a0a"],["极简双档","#475569","#f59e0b","#f8fafc","#ffffff","#1e293b"],["黑金双宴","#c9a45c","#b32418","#141519","#22232b","#f5f1e6"],["国潮双拼","#c81e1e","#16a34a","#fdf6e3","#fffdf5","#451a03"],["清新双档","#059669","#fbbf24","#f2fbf6","#ffffff","#17352a"],["杂志双菜单","#1f2937","#ea580c","#f5f0e8","#fffdf8","#1f2937"],["夜宵双场","#f43f5e","#facc15","#180b12","#2a1220","#ffe4e6"]]};
function decorTplDark(hex){var n=parseInt(String(hex).slice(1),16);
 return ((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)<128}
function decorFormatTemplates(fmt){
 var rows=DECOR_FMT_TPL[fmt]||DECOR_FMT_TPL["中餐"];
 return rows.map(function(x,i){var a=DECOR_ARCH[i],dark=decorTplDark(x[3]);
  return{id:fmt+"-"+(i+1),format:fmt,name:x[0],homeStyle:a.home,orderStyle:a.order,
   layout:a.layout,label:a.label,comps:a.comps,radius:a.r,
   colors:{primary:x[1],accent:x[2],bg:x[3],card:x[4],text:x[5],
    button:x[1],btnText:decorTplDark(x[1])?"#ffffff":"#241a08",
    muted:dark?"#b8b0a0":"#8a7d63",nav:x[4],price:x[1]}}})}
function decorAllTemplates(){return Object.keys(DECOR_FMT_TPL)
 .reduce(function(all,f){return all.concat(decorFormatTemplates(f))},[])}
function decorFindTemplate(id){return decorAllTemplates()
 .filter(function(t){return t.id===id})[0]||null}
var DECOR_COMPS={banner:"大图轮播",quick:"快捷入口",dinein:"堂食",
 takeaway:"外卖",pickup:"自提",reserve:"预订",queue:"排队",login:"登录注册",
 coupon:"领券",member:"会员",promo:"活动",cats:"分类",dishes:"点餐菜品",
 notice:"公告",text:"文字",image:"图片",button:"按钮",page:"页面入口"};
var DECOR_SERVICE={dinein:["堂食","扫码点餐 · 到店用餐","堂"],
 takeaway:["外卖","选菜下单 · 配送到家","外"],
 pickup:["自提","提前下单 · 到店取餐","取"],
 login:["登录注册","登录注册 · 会员福利","登"],
 reserve:["预订","订桌订包间 · 到店留位","订"],
 queue:["排队","在线取号 · 有桌叫号","号"]};
function decorCompImgOk(c){
 return c&&c.img&&/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(c.img)
  &&String(c.img).length<=140000?String(c.img):""}
function decorCompTopImg(c){
 var img=decorCompImgOk(c);if(!img)return "";
 return '<img class="gp-comp-img" data-comp-img="1" src="'+esc(img)+'" alt="'+esc(c.name||"")
  +'" style="display:block;width:100%;height:'+(c.type==="banner"?180:140)
  +'px;object-fit:cover">'}
function decorServiceHtml(type,name,icon,img){
 var v=DECOR_SERVICE[type];if(!v)return "";
 var pic=img&&/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(img)
  &&String(img).length<=140000?String(img):"";
 return '<button class="gp-service" data-service="'+type+'" style="width:100%;border:0;text-align:left;display:flex;align-items:center;gap:14px;padding:18px;background:var(--gp-card,#fff);color:var(--gp-text,#191b20);cursor:pointer">'
  +(pic?'<img data-comp-img="1" src="'+esc(pic)+'" alt="'+esc(name||v[0])
     +'" style="width:52px;height:52px;flex:none;border-radius:16px;object-fit:cover">'
    :'<i style="width:52px;height:52px;flex:none;border-radius:16px;display:grid;place-items:center;background:var(--gp-primary,#e4002b);color:var(--gp-btn-text,#fff);font-style:normal;font-size:22px;font-weight:950">'+esc(icon||v[2])+'</i>')
  +'<span style="flex:1"><b style="display:block;font-size:20px">'+esc(name||v[0])+'</b>'
  +'<small style="color:var(--gp-muted,#9a917e);font-weight:750">'+v[1]+'</small></span>'
  +'<b style="font-size:22px">›</b></button>'}
var DECOR_COLORS=[["primary","主色"],["bg","背景色"],["card","卡片色"],
 ["button","按钮色"],["btnText","按钮文字"],["text","文字色"],
 ["muted","副文字"],["accent","点缀色"],["nav","底部导航"],["price","价格色"]];
function decorCompId(){return "c"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function decorCompNorm(list){
 if(!Array.isArray(list))return[];
 var seen={};
 return list.slice(0,30).map(function(c,i){
  if(typeof c==="string")c={type:c};
  if(!c||!DECOR_COMPS[c.type])return null;
  var id=String(c.id||("c"+i+"_"+c.type)).replace(/[^\w-]/g,"").slice(0,40)||decorCompId();
  if(seen[id])id=decorCompId();seen[id]=1;
  var shape=["round","square","pill","circle"].indexOf(c.shape)>=0?c.shape:"round";
  return{id:id,type:c.type,
   name:String(c.name||DECOR_COMPS[c.type]).slice(0,30),
   w:Math.min(100,Math.max(40,Math.round(+c.w||100))),
   h:Math.min(600,Math.max(0,Math.round(+c.h||0))),
   r:Math.min(80,Math.max(0,Math.round(c.r==null?20:+c.r))),
   shape:shape,
   text:String(c.text||"").slice(0,500),
   sub:String(c.sub||"").slice(0,120),
   img:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(c.img||"")
     &&String(c.img).length<=140000)?String(c.img):"",
   opacity:Math.min(100,Math.max(0,Math.round(+c.opacity||0))),style:["","card","flat","glass","outline","shadow","gradient"].indexOf(c.style)>=0?c.style:"",icon:String(c.icon||"").slice(0,2),fontScale:Math.min(140,Math.max(0,Math.round(+c.fontScale||0))),link:String(c.link||"").slice(0,80)}}).filter(Boolean)}
function decorCompRadius(c){
 return c.shape==="square"?"0px":c.shape==="pill"?"999px":
  c.shape==="circle"?"50%":c.r+"px"}
function decorCompStyle(c,globalOpacity){
 var op=c.opacity?c.opacity:(globalOpacity||100);
 return "width:"+c.w+"%;"+(c.h?"min-height:"+c.h+"px;":"")
  +"border-radius:"+decorCompRadius(c)+";opacity:"+(op/100)
  +(c.fontScale?";zoom:"+(c.fontScale/100):"")}
function decorCompSel(d){
 var list=(typeof decorCurComps==="function")?decorCurComps(d):d.components;
 var c=list.filter(function(x){return x.id===window._decorSel})[0]
  ||list[0]||null;
 window._decorSel=c?c.id:null;return c}
function decorColorOk(v){return /^#[0-9a-f]{6}$/i.test(String(v||""))}
function decorDefaultColors(theme){
 var th=DECOR_THEMES[theme]||DECOR_THEMES.blackgold;
 return{primary:th[1],bg:"#f7f4ec",card:"#ffffff",button:th[1],
  btnText:"#ffffff",text:"#191b20",muted:"#9a917e",accent:th[2],
  nav:"#ffffff",price:th[1]}}
function decorColors(d,over){
 var base=decorDefaultColors((over&&over.theme)||(d&&d.theme));
 var saved=(d&&d.colors)||{},live=(over&&over.colors)||{},out={};
 DECOR_COLORS.forEach(function(c){var k=c[0];
  out[k]=decorColorOk(live[k])?live[k].toLowerCase()
   :decorColorOk(saved[k])?saved[k].toLowerCase():base[k]});
 return out}
function decorColorStyle(colors){
 return "--gp-primary:"+colors.primary+";--gp-bg:"+colors.bg
  +";--gp-card:"+colors.card+";--gp-button:"+colors.button
  +";--gp-btn-text:"+colors.btnText+";--gp-text:"+colors.text
  +";--gp-muted:"+colors.muted+";--gp-accent:"+colors.accent
  +";--gp-nav:"+colors.nav+";--gp-price:"+colors.price}

var DECOR_NAV_KEYS=[["home","首页","⌂"],["order","点餐","餐"],["join","办会员","会"],["lottery","抽奖","奖"],["mine","我的","我"]];
function decorStyleNorm(x){
 x=(x&&typeof x==="object")?x:{};
 var pick=function(v,list,def){return list.indexOf(v)>=0?v:def};
 var num=function(v,def,lo,hi){v=Math.round(+v);return isNaN(v)?def:Math.min(hi,Math.max(lo,v))};
 var pop=(x.popup&&typeof x.popup==="object")?x.popup:{};
 var fb=(x.floatBtn&&typeof x.floatBtn==="object")?x.floatBtn:{};
 var navIn=Array.isArray(x.navItems)?x.navItems:[];
 return{
  compStyle:pick(x.compStyle,["card","flat","glass","outline","shadow","gradient"],"card"),
  opacity:num(x.opacity,100,20,100),
  iconStyle:pick(x.iconStyle,["solid","round","square","outline","soft"],"solid"),
  iconSize:num(x.iconSize,50,32,72),
  font:pick(x.font,["system","serif","rounded","song","hei"],"system"),
  fontScale:num(x.fontScale,100,85,125),
  fontWeight:pick(x.fontWeight,["normal","bold","bolder"],"normal"),
  navStyle:pick(x.navStyle,["bar","floating","pill","dark","glass","line"],"bar"),
  navOpacity:num(x.navOpacity,100,30,100),
  navIconSize:num(x.navIconSize,20,14,30),
  navFontSize:num(x.navFontSize,13,10,18),
  navItems:DECOR_NAV_KEYS.map(function(k,i){
   var it=navIn.filter(function(n){return n&&n.key===k[0]})[0]||navIn[i]||{};
   return{key:k[0],label:String(it.label||k[1]).slice(0,6),
    icon:String(it.icon==null?k[2]:it.icon).slice(0,2),show:it.show!==false}}),
  effect:pick(x.effect,["none","snow","petals","sparkle","bubbles","confetti"],"none"),
  effectCount:num(x.effectCount,26,8,60),
  pageTurn:pick(x.pageTurn,["slide","fade","flip","zoom","none"],"slide"),
  turnMs:num(x.turnMs,320,120,900),
  popup:{on:!!pop.on,title:String(pop.title||"新人礼").slice(0,40),
   sub:String(pop.sub||"办会员享会员价").slice(0,120),
   img:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(pop.img||"")
     &&String(pop.img).length<=140000)?String(pop.img):"",
   w:num(pop.w,86,50,100),h:num(pop.h,0,0,640),r:num(pop.r,24,0,60),
   freq:pick(pop.freq,["once","daily","always"],"daily"),
   delay:num(pop.delay,1,0,10),
   link:String(pop.link||"member").slice(0,80)},
  floatBtn:{on:fb.on!==false,
   text:String(fb.text||"领券").slice(0,8),
   badge:String(fb.badge==null?"9.9元":fb.badge).slice(0,10),
   tag:String(fb.tag==null?"新人领券":fb.tag).slice(0,16),
   icon:String(fb.icon||"🎁").slice(0,4),
   img:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(fb.img||"")
     &&String(fb.img).length<=140000)?String(fb.img):"",
   side:pick(fb.side,["right","left"],"right"),
   bottom:num(fb.bottom,168,148,420),size:num(fb.size,68,56,116),
   anim:pick(fb.anim,["bob","breath","none"],"bob"),
   link:String(fb.link||"lottery").slice(0,80)}}}
function decorStyle(d,over){
 var base=decorStyleNorm(d&&d.style);
 if(over&&over.style)return decorStyleNorm(Object.assign({},base,over.style,
  {popup:Object.assign({},base.popup,(over.style||{}).popup||{}),
   floatBtn:Object.assign({},base.floatBtn,(over.style||{}).floatBtn||{})}));
 return base}
function decorFontStack(f){
 return{system:'Microsoft YaHei,PingFang SC,sans-serif',
  serif:'Georgia,Songti SC,SimSun,serif',
  rounded:'PingFang SC,Hiragino Maru Gothic ProN,Microsoft YaHei,sans-serif',
  song:'Songti SC,STSong,SimSun,serif',
  hei:'Heiti SC,Microsoft YaHei,PingFang SC,sans-serif'}[f]||"inherit"}
function decorFxHtml(st){
 if(!st||st.effect==="none")return "";
 var ch={snow:"❄",petals:"❀",sparkle:"✦",bubbles:"○",confetti:"▦"}[st.effect]||"✦";
 var out='<div class="gp-fx" data-fx="'+st.effect+'" aria-hidden="true">';
 for(var i=0;i<st.effectCount;i++){
  var left=(i*37+11)%100,delay=((i*13)%50)/10,dur=6+((i*7)%60)/10,
   size=10+((i*11)%18);
  out+='<i style="left:'+left+'%;font-size:'+size+'px;animation-delay:-'
   +delay+'s;animation-duration:'+dur+'s;opacity:'+(0.45+((i*3)%50)/100)+'">'+ch+'</i>'}
 return out+"</div>"}
function ensureMiniDecor(){
 if(!S.miniDecor)S.miniDecor={};
 var d=S.miniDecor;
 if(!d.theme)d.theme="kfc";
 if(d.templateId==null)d.templateId="";
 if(!d.homeStyle)d.homeStyle="hero";
 if(!d.orderStyle)d.orderStyle="bigimg";
 if(!d.layout)d.layout="grid";
 if(d.showMember==null)d.showMember=true;
 if(d.showPromo==null)d.showPromo=true;
 if(d.hideEmptyCats==null)d.hideEmptyCats=true;
 if(!Array.isArray(d.components))
  d.components=["banner","quick","coupon","member","cats","dishes","pickup","notice"];
 if(d.components.some(function(c){return !c||typeof c==="string"
   ||!c.id||!DECOR_COMPS[c.type]||c.name==null||c.w==null||c.h==null
   ||c.r==null||!c.shape||c.text==null||c.link==null||c.opacity==null||c.style==null||c.icon==null||c.fontScale==null}))
  d.components=decorCompNorm(d.components);
 if(!Array.isArray(d.hiddenCats))d.hiddenCats=[];
 if(!Array.isArray(d.carousel)||!d.carousel.length)
  d.carousel=[{title:"今日招牌套餐",sub:"大图轮播 · 领券立减 · 扫码点餐"},
   {title:"领券中心",sub:"新客立减 · 满减券先领后用"},
   {title:"会员日专享",sub:"积分兑换 · 会员专属价"}];
 if(!d.tags)d.tags="招牌,热卖,新品";
 if(d.notice==null)d.notice="";
 if(d.bannerTitle==null)d.bannerTitle="";
 if(d.bannerSub==null)d.bannerSub="";
 if(!d.colors||typeof d.colors!=="object")d.colors={};
 if(d.bgImg==null)d.bgImg="";
 if(!Array.isArray(d.pages)||d.pages.some(function(pg){
   return !pg||!pg.id||pg.name==null||pg.parent==null||pg.bg==null
    ||pg.bgImg==null||!Array.isArray(pg.components)
    ||pg.components.some(function(c){return !c||typeof c==="string"
      ||!c.id||!DECOR_COMPS[c.type]||c.text==null||c.link==null||c.opacity==null||c.icon==null})}))
  d.pages=decorPagesNorm(d.pages);
 if(!Array.isArray(d.myTemplates))d.myTemplates=[];
 d.style=decorStyleNorm(d.style);
 return d}
function decorPagesNorm(list){
 if(!Array.isArray(list))return[];
 var seen={},out=[];
 list.slice(0,200).forEach(function(pg){
  if(!pg||typeof pg!=="object")return;
  var id=String(pg.id||decorCompId()).replace(/[^\w-]/g,"").slice(0,40);
  if(!id||seen[id])id=decorCompId();seen[id]=1;
  out.push({id:id,name:String(pg.name||"自定义页").slice(0,30),
   parent:String(pg.parent||"").replace(/[^\w-]/g,"").slice(0,40),
   bg:decorColorOk(pg.bg)?pg.bg.toLowerCase():"",
   bgImg:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(pg.bgImg||"")
     &&String(pg.bgImg).length<=140000)?String(pg.bgImg):"",
   components:decorCompNorm(pg.components)})});
 var ids={};out.forEach(function(pg){ids[pg.id]=1});
 out.forEach(function(pg){if(pg.parent&&!ids[pg.parent])pg.parent=""});
 /* 防环：沿 parent 走超过页数就断开 */
 out.forEach(function(pg){var cur=pg,steps=0;
  while(cur&&cur.parent&&steps<=out.length){steps++;
   cur=out.filter(function(x){return x.id===cur.parent})[0]}
  if(steps>out.length)pg.parent=""});
 return out}
function decorPageById(d,id){
 return (d.pages||[]).filter(function(pg){return pg.id===id})[0]||null}
function decorCurPage(d){
 return window._decorPageId?decorPageById(d,window._decorPageId):null}
function decorCurComps(d){
 var pg=decorCurPage(d);return pg?pg.components:d.components}
function decorFindComp(d,id){
 var all=[d.components].concat((d.pages||[]).map(function(pg){return pg.components}));
 for(var i=0;i<all.length;i++){
  var c=all[i].filter(function(x){return x.id===id})[0];if(c)return c}
 return null}
function decorPageDepth(d,pg){
 var n=0,cur=pg;
 while(cur&&cur.parent&&n<50){n++;cur=decorPageById(d,cur.parent)}
 return n}
function decorGenericHtml(c){
 var pic=decorCompImgOk(c);
 if(c.type==="text")return '<div style="padding:16px 18px;background:var(--gp-card,#fff);color:var(--gp-text,#191b20)">'
  +(pic?'<img data-comp-img="1" src="'+esc(pic)+'" alt="'+esc(c.name)
     +'" style="display:block;width:calc(100% + 36px);height:140px;object-fit:cover;margin:-16px -18px 12px">':"")
  +'<b style="display:block;font-size:18px">'+esc(c.name)+'</b>'
  +(c.text?'<span style="display:block;margin-top:6px;line-height:1.7;color:var(--gp-muted,#9a917e)">'+esc(c.text)+'</span>':"")+'</div>';
 if(c.type==="image")return c.img
  ?'<img data-comp-img="1" src="'+esc(c.img)+'" alt="'+esc(c.name)+'" style="display:block;width:100%;object-fit:cover">'
  :'<div style="padding:34px 16px;text-align:center;background:var(--gp-card,#fff);color:var(--gp-muted,#9a917e)"><b>'+esc(c.name)+'</b><span style="display:block;margin-top:6px">上传图片后显示</span></div>';
 if(c.type==="button"||c.type==="page")
  return '<button data-phone-link="'+esc(c.link||(c.type==="page"?"":"order"))+'" style="width:100%;border:0;padding:18px;background:var(--gp-button,#e4002b);color:var(--gp-btn-text,#fff);font-size:18px;font-weight:900;cursor:pointer">'
   +(pic?'<img data-comp-img="1" src="'+esc(pic)+'" alt="'+esc(c.name)
      +'" style="display:block;width:calc(100% + 36px);height:120px;object-fit:cover;margin:-18px -18px 12px">':"")
   +(c.icon?esc(c.icon)+" ":"")+esc(c.name)+(c.sub?'<small style="display:block;font-size:13px;font-weight:700;opacity:.85;margin-top:4px">'+esc(c.sub)+'</small>':"")+'</button>';
 return ""}

function decorStyleFromDom(base){
 var st=decorStyleNorm(base),g=function(id){var e=document.getElementById(id);
  return e?e.value:null},v;
 if((v=g("ms-compStyle"))!=null)st.compStyle=v;
 if((v=g("ms-opacity"))!=null)st.opacity=+v;
 if((v=g("ms-iconStyle"))!=null)st.iconStyle=v;
 if((v=g("ms-iconSize"))!=null)st.iconSize=+v;
 if((v=g("ms-font"))!=null)st.font=v;
 if((v=g("ms-fontScale"))!=null)st.fontScale=+v;
 if((v=g("ms-fontWeight"))!=null)st.fontWeight=v;
 if((v=g("ms-navStyle"))!=null)st.navStyle=v;
 if((v=g("ms-navOpacity"))!=null)st.navOpacity=+v;
 if((v=g("ms-navIconSize"))!=null)st.navIconSize=+v;
 if((v=g("ms-navFontSize"))!=null)st.navFontSize=+v;
 st.navItems=st.navItems.map(function(it){
  var lb=g("ms-nav-label-"+it.key),ic=g("ms-nav-icon-"+it.key),
   sh=document.getElementById("ms-nav-show-"+it.key);
  return{key:it.key,label:lb==null?it.label:lb,
   icon:ic==null?it.icon:ic,show:sh?sh.checked:it.show}});
 if((v=g("ms-effect"))!=null)st.effect=v;
 if((v=g("ms-effectCount"))!=null)st.effectCount=+v;
 if((v=g("ms-pageTurn"))!=null)st.pageTurn=v;
 if((v=g("ms-turnMs"))!=null)st.turnMs=+v;
 var pop=Object.assign({},st.popup),on=document.getElementById("mp-on");
 if(on)pop.on=on.checked;
 if((v=g("mp-title"))!=null)pop.title=v;
 if((v=g("mp-sub"))!=null)pop.sub=v;
 if((v=g("mp-w"))!=null)pop.w=+v;
 if((v=g("mp-h"))!=null)pop.h=+v;
 if((v=g("mp-r"))!=null)pop.r=+v;
 if((v=g("mp-freq"))!=null)pop.freq=v;
 if((v=g("mp-delay"))!=null)pop.delay=+v;
 if((v=g("mp-link"))!=null)pop.link=v;
 st.popup=pop;
 var fb2=Object.assign({},st.floatBtn),fon=document.getElementById("mp-float-on");
 if(fon)fb2.on=fon.checked;
 if((v=g("mp-float-text"))!=null)fb2.text=v;
 if((v=g("mp-float-badge"))!=null)fb2.badge=v;
 if((v=g("mp-float-tag"))!=null)fb2.tag=v;
 if((v=g("mp-float-icon"))!=null)fb2.icon=v;
 if((v=g("mp-float-side"))!=null)fb2.side=v;
 if((v=g("mp-float-bottom"))!=null)fb2.bottom=+v;
 if((v=g("mp-float-size"))!=null)fb2.size=+v;
 if((v=g("mp-float-anim"))!=null)fb2.anim=v;
 if((v=g("mp-float-link"))!=null)fb2.link=v;
 st.floatBtn=fb2;
 return decorStyleNorm(st)}
function decorStyleHtml(d){
 var st=decorStyle(d);
 var sel=function(id,label,opts,val){
  return '<label>'+label+'<select id="'+id+'" aria-label="'+label+'">'
   +opts.map(function(o){return '<option value="'+o[0]+'" '
     +(val===o[0]?"selected":"")+'>'+o[1]+'</option>'}).join("")
   +'</select></label>'};
 var rng=function(id,label,val,lo,hi,unit){
  return '<label>'+label+'<span class="dp-row">'
   +'<input type="range" id="'+id+'" min="'+lo+'" max="'+hi+'" value="'+val+'">'
   +'<input type="number" id="'+id+'-n" min="'+lo+'" max="'+hi+'" value="'+val+'">'
   +'<span>'+unit+'</span></span></label>'};
 var h=decorSec("color",'<b style="display:block;margin:16px 0 4px">组件风格 · 透明度 · 图标 · 字体</b>'
  +'<div class="decor-style-grid">'
  +sel("ms-compStyle","组件风格",[["card","卡片"],["flat","扁平"],["glass","玻璃"],["outline","描边"],["shadow","阴影"],["gradient","渐变"]],st.compStyle)
  +rng("ms-opacity","组件透明度",st.opacity,20,100,"%")
  +sel("ms-iconStyle","图标风格",[["solid","实心"],["round","圆形"],["square","方形"],["outline","描边"],["soft","浅色"]],st.iconStyle)
  +rng("ms-iconSize","图标大小",st.iconSize,32,72,"px")
  +sel("ms-font","字体",[["system","系统默认"],["serif","衬线"],["rounded","圆体"],["song","宋体"],["hei","黑体"]],st.font)
  +rng("ms-fontScale","字体大小",st.fontScale,85,125,"%")
  +sel("ms-fontWeight","字体粗细",[["normal","正常"],["bold","加粗"],["bolder","特粗"]],st.fontWeight)
  +'</div>')
  +decorSec("nav",'<b style="display:block;margin:16px 0 4px">底部导航</b>'
  +'<div class="decor-style-grid">'
  +sel("ms-navStyle","导航样式",[["bar","普通栏"],["floating","悬浮胶囊"],["pill","选中胶囊"],["dark","深色"],["glass","玻璃"],["line","顶部线"]],st.navStyle)
  +rng("ms-navOpacity","导航透明度",st.navOpacity,30,100,"%")
  +rng("ms-navIconSize","导航图标大小",st.navIconSize,14,30,"px")
  +rng("ms-navFontSize","导航字体大小",st.navFontSize,10,18,"px")
  +'</div>'
  +st.navItems.map(function(it){
    return '<div class="row" style="flex-wrap:wrap;align-items:center">'
     +'<label class="switch"><input type="checkbox" id="ms-nav-show-'+it.key+'" '
     +(it.show?"checked":"")+'> 显示</label>'
     +'<label>名称 <input id="ms-nav-label-'+it.key+'" value="'+esc(it.label)
     +'" maxlength="6" style="width:90px"></label>'
     +'<label>图标 <input id="ms-nav-icon-'+it.key+'" value="'+esc(it.icon)
     +'" maxlength="2" style="width:60px"></label></div>'}).join(""))
  +decorSec("fx",'<b style="display:block;margin:16px 0 4px">特效 · 翻页</b>'
  +'<div class="decor-style-grid">'
  +sel("ms-effect","页面特效",[["none","无特效"],["snow","飘雪"],["petals","花瓣"],["sparkle","星光"],["bubbles","气泡"],["confetti","彩带"]],st.effect)
  +rng("ms-effectCount","特效数量",st.effectCount,8,60,"个")
  +sel("ms-pageTurn","翻页方式",[["slide","滑动"],["fade","淡入"],["flip","翻书"],["zoom","缩放"],["none","无动画"]],st.pageTurn)
  +rng("ms-turnMs","翻页速度",st.turnMs,120,900,"ms")
  +'</div>'
  +'<b style="display:block;margin:16px 0 4px">弹窗广告</b>'
  +'<div class="row"><label class="switch"><input type="checkbox" id="mp-on" '
  +(st.popup.on?"checked":"")+'> 开启弹窗广告</label>'
  +'<label class="btn">上传弹窗图片<input type="file" id="md-popup-img" accept="image/*" style="display:none"></label>'
  +(st.popup.img?'<img src="'+esc(st.popup.img)+'" alt="弹窗图片" style="width:72px;height:48px;object-fit:cover;border-radius:10px">'
    +'<button class="btn" data-act="decor-popup-img-clear">去掉弹窗图片</button>':"")
  +'</div><div class="decor-style-grid">'
  +'<label>弹窗标题<input id="mp-title" value="'+esc(st.popup.title)+'" maxlength="40"></label>'
  +'<label>弹窗副标题<input id="mp-sub" value="'+esc(st.popup.sub)+'" maxlength="120"></label>'
  +rng("mp-w","弹窗宽度",st.popup.w,50,100,"%")
  +rng("mp-h","弹窗高度（0自动）",st.popup.h,0,640,"px")
  +rng("mp-r","弹窗圆角",st.popup.r,0,60,"px")
  +sel("mp-freq","弹出频率",[["once","只弹一次"],["daily","每天一次"],["always","每次打开"]],st.popup.freq)
  +rng("mp-delay","延迟弹出",st.popup.delay,0,10,"秒")
  +sel("mp-link","点击去向",[["member","登录注册/办会员"],["order","点餐"],["lottery","抽奖"],["mine","我的"],["pickup","自提"],["takeaway","外卖"],["reserve","预订"],["queue","排队"]],st.popup.link)
  +'</div>')
  +decorSec("float",'<b style="display:block;margin:16px 0 4px">悬浮动按钮</b>'
  +'<div class="row"><label class="switch"><input type="checkbox" id="mp-float-on" '
  +(st.floatBtn.on?"checked":"")+'> 开启悬浮动按钮</label>'
  +'<label class="btn">上传按钮图片<input type="file" id="md-float-img" accept="image/*" style="display:none"></label>'
  +(st.floatBtn.img?'<img src="'+esc(st.floatBtn.img)+'" alt="悬浮按钮图片" style="width:52px;height:52px;object-fit:cover;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #111">'
    +'<button class="btn" data-act="decor-float-img-clear">去掉按钮图片</button>':"")
  +'</div><div class="decor-style-grid">'
  +'<label>按钮文字<input id="mp-float-text" value="'+esc(st.floatBtn.text)+'" maxlength="8"></label>'
  +'<label>角标文字<input id="mp-float-badge" value="'+esc(st.floatBtn.badge)+'" maxlength="10"></label>'
  +'<label>旁边标签<input id="mp-float-tag" value="'+esc(st.floatBtn.tag)+'" maxlength="16"></label>'
  +'<label>图标<button type="button" class="btn" data-act="mini-icon-open" style="width:100%;height:46px;font-size:22px;color:#7a5a24">'
  +(st.floatBtn.img?'<img src="'+esc(st.floatBtn.img)+'" alt="当前图标" style="width:34px;height:34px;object-fit:cover;border-radius:50%;vertical-align:middle">':esc(st.floatBtn.icon))
  +' 点选图标</button></label>'
  +sel("mp-float-side","位置",[["right","右边"],["left","左边"]],st.floatBtn.side)
  +rng("mp-float-bottom","距底部",st.floatBtn.bottom,148,420,"px")
  +rng("mp-float-size","按钮大小",st.floatBtn.size,56,116,"px")
  +sel("mp-float-anim","动画",[["bob","上下跳动"],["breath","放大呼吸"],["none","不动"]],st.floatBtn.anim)
  +sel("mp-float-link","点击去向",[["lottery","抽奖领券"],["member","登录注册/办会员"],["order","点餐"],["dinein","堂食"],["takeaway","外卖"],["pickup","自提"],["reserve","预订"],["queue","排队"],["mine","我的"],["home","首页"]]
    .concat((d.pages||[]).map(function(pg){return["page:"+pg.id,"自定义页："+pg.name]})),st.floatBtn.link)
  +'</div>');
 return h}
function readMiniDecor(){
 var d=ensureMiniDecor(),mo=ensureMiniOrder();
 if(!document.getElementById("md-name"))return d;
 mo.name=($("#md-name").value||"").trim();
 d.bannerTitle=($("#md-banner-title").value||"").trim();
 d.bannerSub=($("#md-banner-sub").value||"").trim();
 d.notice=($("#md-notice").value||"").trim();
 d.tags=($("#md-tags").value||"").trim();
 d.layout=$("#md-layout").value;
 d.showMember=$("#md-member").checked;
 d.showPromo=$("#md-promo").checked;
 d.hideEmptyCats=$("#md-hide-empty").checked;
 d.theme=$("#md-theme").value;
 if(!d.colors)d.colors={};
 DECOR_COLORS.forEach(function(c){var e=document.getElementById("md-color-"+c[0]);
  if(e&&decorColorOk(e.value))d.colors[c[0]]=e.value.toLowerCase()});
 d.carousel=[0,1,2].map(function(i){
  return {title:(document.getElementById("md-car-t-"+i).value||"").trim(),
   sub:(document.getElementById("md-car-s-"+i).value||"").trim()}});
 d.hiddenCats=$$("[data-md-cat]").filter(function(c){return c.checked})
  .map(function(c){return c.getAttribute("data-md-cat")});
 if(document.getElementById("ms-compStyle"))d.style=decorStyleFromDom(d.style);
 return d}
function miniPreviewHtml(){
 var d=ensureMiniDecor(),mo=ensureMiniOrder();
 var th=DECOR_THEMES[d.theme]||DECOR_THEMES.blackgold;
 var colors=decorColors(d);
 var name=mo.name||(S.store.name+"点餐");
 var slide=d.carousel[window._decorSlide||0]||d.carousel[0]||{title:"",sub:""};
 var tags=String(d.tags||"").split(/[,，]/).map(function(t){return t.trim()})
  .filter(Boolean);
 var cats=S.cats.filter(function(c){
  if(d.hiddenCats.indexOf(c)>=0)return false;
  if(d.hideEmptyCats&&!S.dishes.some(function(x){return x.cat===c&&!x.soldout}))
   return false;
  return true});
 var dishes=S.dishes.filter(function(x){
  return !x.soldout&&cats.indexOf(x.cat)>=0}).slice(0,6);
 var promo=(S.promos||[]).filter(function(x){return x.on})[0];
 var coupons=(S.coupons||[]).slice(0,3);
 var lastBill=(S.bills||[]).filter(function(b){return b.queueNum}).slice(-1)[0];
 var parts={
  banner:'<div class="pp-hero" style="background:linear-gradient(145deg,'+colors.primary+','+colors.accent+')">'
   +'<span class="pp-hero-ic">🍽️</span><b>'
   +esc(slide.title||d.bannerTitle||name)+'</b><span>'
   +esc(slide.sub||d.bannerSub||"扫码点餐 · 免排队")+'</span>'
   +'<span class="pp-cta">立即点餐 →</span></div>'
   +'<div class="pp-dots">'+d.carousel.map(function(c,i){
      return '<button data-act="decor-slide" data-i="'+i+'" class="'
       +((window._decorSlide||0)===i?"on":"")+'" aria-label="轮播 '+(i+1)+'"></button>'}).join("")+'</div>',
  quick:'<div class="pp-quick">'
   +[["点","点餐"],["券","领券"],["会","会员"],["取","取餐"]].map(function(q){
      return "<div><i>"+q[0]+"</i>"+q[1]+"</div>"}).join("")+"</div>",
  coupon:'<div class="pp-sec-t">领券中心<span>先领券，再下单</span></div>'
   +'<div class="pp-coupons">'
   +(coupons.length?coupons.map(function(c){
      return '<div class="pp-coupon"><span class="amt"><small></small>'+esc(c.amount)+"</span>"
       +"<span><b>"+esc(c.name)+'</b><span class="csub">满 '+esc(c.threshold)
       +" 元可用</span></span><button>立即领取</button></div>"}).join("")
     :'<div class="pp-notice">暂无可领优惠券，在营销活动里加券后这里自动显示</div>')
   +"</div>",
  notice:d.notice?'<div class="pp-notice">📢 '+esc(d.notice)+'</div>':"",
  member:d.showMember?'<div class="pp-member"><b>会员中心</b><span>扫码办会员立得券 · 会员专属价</span>'
   +'<div class="pp-member-stats"><div><b>积分</b><span>积分兑换</span></div>'
   +'<div><b>储值</b><span>余额抵扣</span></div>'
   +'<div><b>券包</b><span>我的优惠券</span></div></div></div>':"",
  promo:(d.showPromo&&promo)?'<div class="pp-promo">🎉 '+esc(promo.name)
   +(promo.desc?" · "+esc(promo.desc):"")+'</div>':"",
  cats:'<div class="pp-sec-t">点餐<span>选分类下单</span></div>'
   +'<div class="pp-cats">'+cats.map(function(c,i){
    return '<span class="'+(i===0?"on":"")+'"'
     +(i===0?' style="background:'+th[1]+'"':"")+">"+esc(c)+"</span>"}).join("")+'</div>',
  dishes:'<div class="pp-dishes lay-'+d.layout+'">'
   +(dishes.length?dishes.map(function(x,i){
      return '<div class="pp-dish">'+((x.img&&/^(https?:|data:|dscj-img:)/.test(x.img))?'<img class="pd-img" src="'+esc(x.img)+'" alt="">':'<span class="pd-ic">🍽️</span>')+'<span><b>'
       +esc(x.name)+(tags.length?'<span class="pd-tag">'
        +esc(tags[i%tags.length])+"</span>":"")+'</b>'
       +'<span class="pd-price">'+money(x.price)+"</span>"
       +(x.member&&x.member<x.price?' <span class="pd-tag">会员 '+money(x.member)+"</span>":"")
       +'</span><span class="pp-add">＋</span></div>'}).join("")
     :'<div class="pp-notice">暂无在售菜品</div>')+'</div>',
  dinein:decorServiceHtml("dinein"),takeaway:decorServiceHtml("takeaway"),
  reserve:decorServiceHtml("reserve"),queue:decorServiceHtml("queue"),
  pickup:decorServiceHtml("pickup")||'<div class="pp-sec-t">取餐<span>下单后看这里</span></div>'
   +'<div class="pp-pickup"><div class="psub">取餐号</div><div class="code">'
   +(lastBill?esc(lastBill.queueNum):"—")+'</div>'
   +'<div class="psub">'+(lastBill?"叫到号到柜台取餐":"下单付款后，这里显示你的取餐号")+"</div>"
   +'<div class="pp-steps"><b>已下单</b><span>制作中</span><span>请取餐</span></div></div>'};
 return '<div class="phone-preview" style="'+decorColorStyle(colors)+'"><div class="pp-head" style="background:linear-gradient(145deg,'+colors.primary+','+colors.accent+')">'
  +'<div class="pp-store">'
  +(d.logo?'<img class="pp-logo" src="'+esc(d.logo)+'" alt="小程序店标">'
    :'<span class="pp-logo">'+esc(name.charAt(0)||"店")+'</span>')
  +'<span><span class="pp-name">'+esc(name)+'</span>'
  +'<span class="pp-sub" style="display:block">'+esc(S.store.name)
  +' · 扫码点餐</span></span><span class="pp-mode">堂食自提</span></div></div>'
  +'<div class="pp-body">'
  +d.components.map(function(c){return parts[c.type]?'<div style="'+decorCompStyle(c)+';overflow:hidden;margin:0 auto">'+parts[c.type]+'</div>':""}).join("")
  +'</div><div class="pp-foot"><b>首页</b><span>点餐</span><span>取餐</span><span>会员</span><span>我的</span></div></div>'}
function decorApplyExtracted(x,srcLabel){
 var d=ensureMiniDecor();
 if(x.colors&&typeof x.colors==="object"){
  DECOR_COLORS.forEach(function(c){
   if(decorColorOk(x.colors[c[0]]))d.colors[c[0]]=x.colors[c[0]].toLowerCase()})}
 if(["hero","member","duo","coupon","minimal","dark","guochao","fresh","magazine","neon"].indexOf(x.homeStyle)>=0)
  d.homeStyle=x.homeStyle;
 if(["bigimg","list","grid","compact","darkcard","magazine"].indexOf(x.orderStyle)>=0)
  d.orderStyle=x.orderStyle;
 if(["list","grid","card"].indexOf(x.layout)>=0)d.layout=x.layout;
 if(Array.isArray(x.components)&&x.components.length)
  d.components=decorCompNorm(x.components);
 d.templateId="";window._decorPageId=null;window._miniPhonePage="home";
 save();render();decorStay();scheduleMiniAutoPublish();
 toast("已识别"+srcLabel+"版式配色并套用，logo 还是商家自己的，自动发布中")}
function decorCopyFromLink(url){
 toast("识别中…");
 cloudReq("/api/template/extract",{relay:true,method:"POST",body:{url:url}})
 .then(function(x){decorApplyExtracted(x,"链接")})
 .catch(function(e){
  toast("识别失败："+(e.message==="no_cloud"||!cloudToken()
   ?"先在绑定开通里云端登录再识别":"链接打不开或不是网页，换链接试试"))})}
function miniDecorHtml(){
 var d=ensureMiniDecor(),mo=ensureMiniOrder();
 var h='<div class="card" id="miniDecorCard" style="border:2px solid var(--primary);scroll-margin-top:175px">'
  +'<h3 style="font-size:20px">小程序装修设置'
  +(d.syncedAt?' <span class="badge b-ok">已同步 '+esc(d.syncedAt)+'</span>':"")
  +'</h3><div>'
  +decorSec("tpl",'<label class="f" style="display:block;margin-bottom:14px"><span>小程序名称</span>'
  +'<input id="md-name" aria-label="小程序名称" value="'+esc(mo.name||"")
  +'" placeholder="'+esc(S.store.name)+'点餐"></label>'
  +'<b>业态模板库（每业态10套 · 首页+点菜整套一键套用）</b>'
  +'<div class="tpl-fmt-bar">'+Object.keys(DECOR_FMT_TPL).map(function(f){
     var cur=(window._decorTplFmt||S.store.mode||"中餐")===f;
     return '<button class="'+(cur?"on":"")+'" data-act="decor-tpl-fmt" data-v="'+f+'">'
      +f+(f===(S.store.mode||"中餐")?" · 本店":"")+'</button>'}).join("")+'</div>'
  +'<div class="tpl-market">'
  +decorFormatTemplates(window._decorTplFmt||S.store.mode||"中餐").map(function(t){
     var on=d.templateId===t.id;
     return '<button class="decor-tpl'+(on?" on":"")
      +'" data-act="decor-ftemplate" data-v="'+t.id+'">'
      +'<span class="dt-mock"><i style="background:linear-gradient(150deg,'+t.colors.primary+','+t.colors.accent+')"></i>'
      +'<i style="background:'+t.colors.bg+';border:1px solid rgba(128,128,128,.3)"></i></span>'
      +'<b>'+t.name+'</b>'+(on?' <span class="badge b-free">使用中</span>':"")
      +'<span class="dt-sub">'+t.label+'</span>'
      +'<span class="dt-apply">'+(on?"已套用":"一键套用")+'</span></button>'}).join("")+'</div>'
  +'<div class="cols">'
  +'<label class="f"><span>主题</span><select id="md-theme" aria-label="小程序主题">'
  +Object.keys(DECOR_THEMES).map(function(k){
     return '<option value="'+k+'" '+(d.theme===k?"selected":"")+">"
      +DECOR_THEMES[k][0]+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>布局</span><select id="md-layout" aria-label="小程序布局">'
  +[["list","列表"],["grid","双列网格"],["card","大卡片"]].map(function(o){
     return '<option value="'+o[0]+'" '+(d.layout===o[0]?"selected":"")+">"
      +o[1]+"</option>"}).join("")+'</select></label></div>')
  +decorSec("color",'<b style="display:block;margin:14px 0 4px">全域颜色</b>'
  +'<div class="decor-colors">'
  +DECOR_COLORS.map(function(c){var v=decorColors(d)[c[0]];
     return '<label class="decor-color"><b>'+c[1]+'</b>'
      +'<input type="color" id="md-color-'+c[0]+'" data-md-color="'+c[0]
      +'" aria-label="'+c[1]+'" value="'+v+'">'
      +'<input type="text" id="md-color-hex-'+c[0]+'" data-md-color-hex="'+c[0]
      +'" aria-label="'+c[1]+'色值" value="'+v.toUpperCase()+'" maxlength="7"></label>'}).join("")
  +'</div>'
  +'<div class="row"><button class="btn" data-act="decor-colors-reset">恢复模板颜色</button></div>')
  +decorStyleHtml(d)+decorSec("text",miniTextHtml())
  +decorSec("banner",'<div class="row"><label class="btn">上传店标'
  +'<input type="file" id="md-logo" accept="image/*" style="display:none"></label>'
  +(d.logo?'<img src="'+esc(d.logo)+'" alt="小程序店标" style="width:44px;height:44px;object-fit:cover;border-radius:12px">'
    +'<button class="btn" data-act="decor-logo-clear">去掉 店标</button>':"")
  +'</div>'
  +'<div class="cols" style="margin-top:14px">'
  +'<label class="f"><span>横幅标题</span><input id="md-banner-title" aria-label="横幅标题" value="'
  +esc(d.bannerTitle||"")+'" placeholder="今日招牌"></label>'
  +'<label class="f"><span>横幅副标题</span><input id="md-banner-sub" aria-label="横幅副标题" value="'
  +esc(d.bannerSub||"")+'" placeholder="扫码点餐 · 免排队"></label>'
  +'<label class="f"><span>公告</span><input id="md-notice" aria-label="公告" value="'
  +esc(d.notice||"")+'" placeholder="如 今日营业至 22:00"></label>'
  +pickChecks("md-tags","招牌标签",["招牌","热卖","新品","必点","限量","主厨推荐","老字号"],d.tags||"",true)+"</div>"
  +'<b style="display:block;margin:8px 0">轮播横幅（3 张）</b>'
  +[0,1,2].map(function(i){
     var c=d.carousel[i]||{title:"",sub:""};
     return '<div class="cols"><label class="f"><span>轮播 '+(i+1)+' 标题</span>'
      +'<input id="md-car-t-'+i+'" aria-label="轮播 '+(i+1)+' 标题" value="'+esc(c.title)+'"></label>'
      +'<label class="f"><span>轮播 '+(i+1)+' 副标题</span>'
      +'<input id="md-car-s-'+i+'" aria-label="轮播 '+(i+1)+' 副标题" value="'+esc(c.sub)+'"></label></div>'}).join("")
  +'<div class="row">'
  +'<label class="switch"><input type="checkbox" id="md-member" '
  +(d.showMember?"checked":"")+'> 显示会员卡</label>'
  +'<label class="switch"><input type="checkbox" id="md-promo" '
  +(d.showPromo?"checked":"")+'> 显示活动</label>'
  +'<label class="switch"><input type="checkbox" id="md-hide-empty" '
  +(d.hideEmptyCats?"checked":"")+'> 隐藏空分类</label></div>'
  +multiPickHtml("md-cat-pick","隐藏分类",S.cats,d.hiddenCats,
    '<span style="display:none">'+S.cats.map(function(c){
      return '<input type="checkbox" data-md-cat="'+esc(c)+'" value="'+esc(c)+'" '
       +(d.hiddenCats.indexOf(c)>=0?"checked":"")+">"}).join("")+"</span>"))
  +decorSec("page",(function(){var cur=decorCurPage(d);
    var rows='<div class="decor-comp'+(!cur?" sel":"")+'" data-decor-page-home="1" style="cursor:pointer">'
     +'<span class="dc-grip">⌂</span><b class="dc-name">首页</b>'
     +'<span class="dc-type">一级页 · '+d.components.length+' 个组件</span></div>';
    /* 树形顺序：父页后跟子页，无限层级 */
    var ordered=[],walk=function(parent,depth){
     d.pages.filter(function(pg){return (pg.parent||"")===parent})
      .forEach(function(pg){ordered.push({pg:pg,depth:depth});
       walk(pg.id,depth+1)})};
    walk("",1);
    rows+=ordered.map(function(x){var pg=x.pg;
     return '<div class="decor-comp'+(cur&&cur.id===pg.id?" sel":"")
      +'" data-decor-page="'+pg.id+'" title="双击改名字" style="cursor:pointer;margin-left:'
      +Math.min(120,x.depth*24)+'px">'
      +'<span class="dc-grip">'+(x.depth===1?"二":x.depth===2?"三":x.depth+"")+'级</span>'
      +'<b class="dc-name">'+esc(pg.name)+'</b>'
      +'<span class="dc-type">'+pg.components.length+' 个组件</span>'
      +'<button class="mini" data-act="decor-page-copy" data-v="'+pg.id+'">复制页</button>'
      +'<button class="mini red" data-act="decor-page-del" data-v="'+pg.id+'">删除</button></div>'}).join("");
    return '<b style="display:block;margin:16px 0 10px">页面（无限添加 · 二级三级任意层 · 双击改名）</b>'
     +rows
     +'<div class="row" style="margin-top:8px;flex-wrap:wrap">'
     +'<button class="btn" data-act="decor-page-add" data-v="root">＋ 新建二级页</button>'
     +'<button class="btn" data-act="decor-page-add" data-v="sub" '+(cur?"":"disabled")+'>＋ 在当前页下新建子页</button>'
     +'<span class="muted">当前编辑：<b>'+esc(cur?cur.name:"首页")+'</b>，右边手机实时预览</span></div>'
     +'<b style="display:block;margin:16px 0 10px">背景</b>'
     +'<div class="row" style="flex-wrap:wrap;align-items:center">'
     +'<label class="btn">上传首页背景图<input type="file" id="md-bg" accept="image/*" style="display:none"></label>'
     +(d.bgImg?'<img src="'+esc(d.bgImg)+'" alt="首页背景" style="width:64px;height:40px;object-fit:cover;border-radius:10px">'
       +'<button class="btn" data-act="decor-bg-clear">去掉首页背景</button>':"")
     +(cur?'<label class="btn">上传当前页背景图<input type="file" id="md-page-bg" accept="image/*" style="display:none"></label>'
       +(cur.bgImg?'<img src="'+esc(cur.bgImg)+'" alt="页背景" style="width:64px;height:40px;object-fit:cover;border-radius:10px">'
         +'<button class="btn" data-act="decor-page-bg-clear">去掉页背景</button>':"")
       +'<label>当前页背景色 <input type="color" id="md-page-bgcolor" value="'+(cur.bg||"#f7f4ec")+'"></label>':"")
     +'</div>'
     +'<b style="display:block;margin:16px 0 10px">模板复制</b>'
     +'<div class="row" style="flex-wrap:wrap">'
     +'<button class="btn" data-act="decor-tpl-copy">一键复制当前模板</button>'
     +'<label class="btn">导入装修配置<input type="file" id="decor-import-file" accept=".json,application/json" style="display:none"></label>'
     +'<label class="btn">上传二维码识别<input type="file" id="decor-qr-file" accept="image/*" style="display:none"></label></div>'
     +(d.myTemplates.length?'<div class="decor-add" style="margin-top:8px">'
       +d.myTemplates.map(function(t,i){
        return '<span><button class="btn" data-act="decor-mytemplate" data-v="'+i+'">套用「'+esc(t.name)+'」</button>'
         +'<button class="mini red" data-act="decor-mytemplate-del" data-v="'+i+'">删</button></span>'}).join("")+'</div>':"")
     +'<div class="row" style="margin-top:8px;flex-wrap:wrap">'
     +'<input id="decor-link-input" placeholder="粘贴别的品牌小程序链接，识别版式配色（logo 用商家自己的）" style="flex:1;min-width:260px;padding:11px;border-radius:12px">'
     +'<button class="btn pri" data-act="decor-link-copy">识别并复制版式</button></div>'
     +'<div class="row" style="margin-top:8px"><span class="badge b-free" id="miniAutoPub">'
     +esc(window._miniAutoPubMsg||"改完自动发布")+'</span></div>'})()
  +'<b style="display:block;margin:16px 0 10px">组件（拖动排序 · 双击改名 · 右侧手机拖角缩放）</b>'
  +'<div class="decor-add">'+Object.keys(DECOR_COMPS).map(function(k){
     return '<button class="btn" data-act="decor-comp-add" data-v="'+k+'">＋ '+DECOR_COMPS[k]+'</button>'}).join("")+'</div>'
  +(decorCurComps(d).length?decorCurComps(d).map(function(c){
     var sel=decorCompSel(d)&&decorCompSel(d).id===c.id;
     return '<div class="decor-comp'+(sel?" sel":"")+'" draggable="true" data-decor-comp="'+c.id+'" data-decor-type="'+c.type+'">'
      +'<span class="dc-grip">⠿</span><b class="dc-name" data-decor-name="'+c.id+'" title="双击改名字">'+esc(c.name)+'</b>'
      +'<span class="dc-type">'+DECOR_COMPS[c.type]+' · '+c.w+'%'+(c.h?" · "+c.h+"px":"")+'</span>'
      +'<button class="mini" data-act="decor-comp-move" data-v="'+c.id+'" data-d="-1">↑</button>'
      +'<button class="mini" data-act="decor-comp-move" data-v="'+c.id+'" data-d="1">↓</button>'
      +'<button class="mini" data-act="decor-comp-del" data-v="'+c.id+'">删除</button></div>'}).join("")
    :'<div class="pp-notice">暂无组件，点上面添加</div>')
  +(function(){var c=decorCompSel(d);if(!c)return "";
    return '<div class="decor-params" id="decorParams">'
     +'<label>组件名字<input id="dp-name" value="'+esc(c.name)+'" maxlength="30"></label>'
     +'<label>宽度 %<span class="dp-row"><input type="range" id="dp-w" min="40" max="100" value="'+c.w+'"><input type="number" id="dp-w-n" min="40" max="100" value="'+c.w+'"></span></label>'
     +'<label>高度 px（0自动）<span class="dp-row"><input type="range" id="dp-h" min="0" max="600" step="5" value="'+c.h+'"><input type="number" id="dp-h-n" min="0" max="600" value="'+c.h+'"></span></label>'
     +'<label>圆角 px<span class="dp-row"><input type="range" id="dp-r" min="0" max="80" value="'+c.r+'"><input type="number" id="dp-r-n" min="0" max="80" value="'+c.r+'"></span></label>'
     +'<label>形状<select id="dp-shape">'
     +[["round","圆角"],["square","直角"],["pill","胶囊"],["circle","圆形"]].map(function(o){
        return '<option value="'+o[0]+'" '+(c.shape===o[0]?"selected":"")+'>'+o[1]+'</option>'}).join("")
     +'</select></label>'
     +'<label>透明度 %（0跟随全局）<span class="dp-row"><input type="range" id="dp-opacity" min="0" max="100" value="'+(c.opacity||0)+'"><input type="number" id="dp-opacity-n" min="0" max="100" value="'+(c.opacity||0)+'"></span></label>'
     +'<label>组件风格<select id="dp-style">'
     +[["","跟随全局"],["card","卡片"],["flat","扁平"],["glass","玻璃"],["outline","描边"],["shadow","阴影"],["gradient","渐变"]].map(function(o){
        return '<option value="'+o[0]+'" '+((c.style||"")===o[0]?"selected":"")+'>'+o[1]+'</option>'}).join("")
     +'</select></label>'
     +'<label>图标（1-2字）<input id="dp-icon" value="'+esc(c.icon||"")+'" maxlength="2" placeholder="如 餐"></label>'
     +'<label>字体大小 %（0跟随）<span class="dp-row"><input type="range" id="dp-fontScale" min="0" max="140" value="'+(c.fontScale||0)+'"><input type="number" id="dp-fontScale-n" min="0" max="140" value="'+(c.fontScale||0)+'"></span></label>'
     +'<label>副标题<input id="dp-sub" value="'+esc(c.sub||"")+'" maxlength="120"></label>'
     +'<label>文字内容<textarea id="dp-text" rows="3" maxlength="500">'+esc(c.text||"")+'</textarea></label>'
     +'<label>点击去向<select id="dp-link">'
     +'<option value="">不跳转</option>'
     +[["order","点餐"],["member","办会员"],["lottery","抽奖"],["mine","我的"],
       ["dinein","堂食"],["takeaway","外卖"],["pickup","自提"],
       ["reserve","预订"],["queue","排队"],["login","登录注册"]].map(function(o){
        return '<option value="'+o[0]+'" '+(c.link===o[0]?"selected":"")+'>'+o[1]+'</option>'}).join("")
     +d.pages.map(function(pg){
        return '<option value="page:'+pg.id+'" '+(c.link==="page:"+pg.id?"selected":"")+'>页面 · '+esc(pg.name)+'</option>'}).join("")
     +'</select></label>'
     +'<label class="btn">'+(c.img?"更换组件图片":"上传组件图片")+'<input type="file" id="md-comp-img" accept="image/*" style="display:none"></label>'
     +(c.img?'<img src="'+esc(c.img)+'" alt="组件图片" style="width:72px;height:48px;object-fit:cover;border-radius:10px">'
       +'<button class="btn" data-act="decor-comp-img-clear">去掉图片</button>':"")
     +'</div>'})())
  +'<div class="row" style="margin-top:16px">'
  +'<button class="btn big" data-act="decor-save">保存并预览</button>'
  +'<button class="btn pri big" data-act="decor-sync">同步到小程序</button>'
  +'<button class="btn big" data-act="decor-export">导出装修配置</button>'
  +'</div></div></div>';
 return h}

/* ---------- 小程序独立模块：装修/模板/功能开关/绑定开通/桌码/抽奖/办会员 ---------- */
function miniFeatHtml(){
 var mo=ensureMiniOrder(),d=ensureMiniDecor(),L=lotteryCfg();
 if(!S.store.tableQr)S.store.tableQr={};
 var cfg=S.store.tableQr;
 function sw(key,label,on){
  return '<label class="switch" style="display:flex;align-items:center;gap:8px;padding:12px 14px;border:1px solid var(--line);border-radius:14px">'
   +'<input type="checkbox" data-mini-feat="'+key+'" '+(on?"checked":"")+'> <b>'+label+'</b>'
   +'<span class="badge '+(on?"b-free":"b-gray")+'">'+(on?"已开启":"已关闭")+'</span></label>'}
 return '<div class="card" id="miniFeatCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">功能开关</h3>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px">'
  +sw("order","扫码点餐",mo.enabled)
  +sw("autoOpen","扫码自动开台",mo.autoOpen)
  +sw("payFirst","先付款后下单",mo.payFirst)
  +sw("allowAdd","扫码加菜",mo.allowAdd)
  +sw("allowCall","呼叫服务员",mo.allowCall)
  +sw("join","扫码办会员",cfg.memberOn!==false)
  +sw("lottery","活动抽奖",L.enabled)
  +sw("showMember","首页会员卡",d.showMember)
  +sw("showPromo","首页活动",d.showPromo)
  +'</div></div>'}


var MINI_ICON_CATS=[["热门","热门推荐 爆款 人气","★ ☆ ✦ ✧ ✪ ✫ ✬ ✭ ✮ ✯ ⚑ ⚐ ♛ ♜ ♞ ♥ ♡ ♦"],["标题","标题 招牌 店名","♣ ♠ ● ○ ◎ ◉ ◆ ◇ ■ □ ▲ △ ▼ ▽ ✚ ✜ ✢ ✣"],["促销","促销 打折 特价 优惠","✤ ✥ ❀ ❁ ❂ ❃ ❄ ❅ ❆ ✿ ❈ ❉ ❊ ❋ ✾ ✽ ✼ ✻"],["节日","节日 春节 中秋 圣诞","✺ ✹ ✸ ✷ ✶ ✵ ✴ ✳ ✲ ✱ ♔ ♕ ♖ ♗ ♘ ♙ ⚜ ♚"],["餐饮","餐饮 菜品 美食","♝ ♟ ⛉ ⛊ ⛋ ⛌ ⛍ ⛎ ⛏ ⛐ ⛑ ⛒ ⛓ ⛔ ⛕ ⛖ ⛗ ⛘"],["会员","会员 储值 积分","⛙ ⛚ ⛛ ⛜ ⛝ ⛞ ⛟ ⛠ ⛡ ⛢ ⛣ ⛤ ⛥ ⛦ ⛧ ⛨ ⛩ ⛪"],["活动","活动 抽奖 领券","⛫ ⛬ ⛭ ⛮ ⛯ ⛰ ⛱ ⛲ ⛳ ⛴ ⛵ ⛶ ⛷ ♨ ☀ ☁ ☂ ☃"],["新品","新品 上新 首发","☄ ☇ ☈ ☉ ☊ ☋ ☌ ☍ ☎ ☏ ☐ ☑ ☒ ☓ ☔ ☕ ☖ ☗"],["限时","限时 秒杀 倒计时","☘ ☙ ☚ ☛ ☜ ☝ ☞ ☟ ☠ ☡ ☢ ☣ ☤ ☥ ☦ ☧ ☨ ☩"],["生日","生日 蛋糕 寿星","☪ ☫ ☬ ☭ ☮ ☯ ☰ ☱ ☲ ☳ ☴ ☵ ☶ ☷ ☸ ☹ ☺ ☻"],["开业","开业 周年 庆典","☼ ☽ ☾ ☿ ♀ ♁ ♂ ♃ ♄ ♅ ♆ ♇ ♈ ♉ ♊ ♋ ♌ ♍"],["饮品","饮品 奶茶 咖啡 酒水","♎ ♏ ♐ ♑ ♒ ♓ ♤ ♧ ♩ ♪ ♫ ♬ ♭ ♮ ♯ ♰ ♱ ♲"],["外卖","外卖 配送 自提","♳ ♴ ♵ ♶ ♷ ♸ ♹ ♺ ♻ ♼ ♽ ♾ ♿ ⚀ ⚁ ⚂ ⚃ ⚄"],["服务","服务 预订 排队","⚅ ⚆ ⚇ ⚈ ⚉ ⚊ ⚋ ⚌ ⚍ ⚎ ⚏ ⚒ ⚓ ⚔ ⚕ ⚖ ⚗ ⚘"]];
function miniIconPickerHtml(){
 var cur=ensureMiniDecor().style.floatBtn.icon;
 return '<h3>选悬浮按钮图标</h3>'
  +'<div class="row" style="gap:12px;margin-bottom:12px">'
  +'<input id="mini-icon-q" placeholder="搜索：促销 / 会员 / 奶茶…" aria-label="搜索图标" style="flex:1;min-width:200px" oninput="miniIconFilter()">'
  +'<label class="btn">上传图片<input type="file" id="md-float-img2" accept="image/*" style="display:none"></label></div>'
  +'<div id="miniIconGrid" style="max-height:52vh;overflow:auto;padding-right:4px">'
  +MINI_ICON_CATS.map(function(c){
    return '<div class="mini-icon-cat" data-kw="'+c[0]+" "+c[1]+'"><b style="display:block;margin:14px 0 8px">'+c[0]+'</b>'
     +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:10px">'
     +c[2].split(" ").map(function(ic){
       return '<button type="button" class="mini-icon-pick" data-act="mini-icon-pick" data-v="'+ic+'" data-kw="'+c[0]+" "+c[1]+" "+ic
        +'" title="'+c[0]+'" style="height:58px;border-radius:14px;font-size:26px;cursor:pointer;'
        +(ic===cur?'border:2.5px solid #b98a45;background:rgba(201,168,106,.2)':'border:1.5px solid var(--line);background:var(--surface)')
        +';color:#7a5a24">'+ic+'</button>'}).join("")
     +'</div></div>'}).join("")
  +'</div>'}
function miniIconFilter(){
 var q=(document.getElementById("mini-icon-q").value||"").trim();
 $$(".mini-icon-pick").forEach(function(b){
  b.style.display=(!q||b.getAttribute("data-kw").indexOf(q)>=0)?"":"none"});
 $$(".mini-icon-cat").forEach(function(c){
  var any=[].some.call(c.querySelectorAll(".mini-icon-pick"),function(b){return b.style.display!=="none"});
  c.style.display=any?"":"none"})}

var MINI_TEXT_CATS=["亲子", "浪漫", "新中式", "气泡", "知识", "标签", "长文", "美妆", "穿搭", "复古", "简约", "新闻", "季节", "旅行", "好物种草", "美食", "片尾谢幕", "科技感", "时间地点", "人物名片", "水印", "运动", "3D立体", "秋日", "片头标题", "综艺情绪", "节日", "手写字", "跨年", "冬日", "圣诞", "电商", "互动引导", "可爱", "动物"];
var MINI_TEXT_FONTS=[["system","系统黑体",""], ["yahei","微软雅黑","'Microsoft YaHei',sans-serif"],
 ["song","宋体","SimSun,serif"],["kai","楷体","KaiTi,serif"],["round","圆体","'Yuanti SC','Microsoft YaHei',sans-serif"],
 ["hei","粗黑","'Arial Black','Microsoft YaHei',sans-serif"],["serif","衬线","Georgia,SimSun,serif"]];
var MINI_TEXT_PHRASES=["今日招牌 · 必点","扫码点餐 免排队","新品上市 快来尝鲜","会员专享价","满100减20","生日快乐","开业大吉","限时特惠","老字号 好味道","夜宵营业中","第二份半价","储值送好礼"];
var MINI_TEXT_ANIMS={fav:[],in:["淡入","上浮","左滑","右滑","放大","缩小","旋转入","弹跳入"],
 out:["淡出","下沉","左出","右出","缩小出","旋转出"],loop:["呼吸","跳动","摇摆","闪烁","流光","上下浮"]};
function miniTextCfg(){
 var d=ensureMiniDecor();
 if(!d.textStyle||typeof d.textStyle!=="object")d.textStyle={};
 var t=d.textStyle;
 var def={text:"今日招牌 · 必点",tab:"tpl",sub:"text",cat:"美食",font:"hei",color:"#7a1f1f",
  stroke:"#ffffff",strokeOn:true,glow:"#e3c98f",glowOn:false,bg:"#fff3cf",bgOn:false,
  shadow:"#000000",shadowOn:true,bend:0,align:"center",bold:true,italic:false,
  size:30,opacity:100,animKind:"loop",anim:"呼吸",speed:50,fav:[]};
 Object.keys(def).forEach(function(k){if(t[k]==null)t[k]=def[k]});
 if(!Array.isArray(t.fav))t.fav=[];
 return t}
function miniTextStyleCss(t){
 var f=(MINI_TEXT_FONTS.filter(function(x){return x[0]===t.font})[0]||[])[2]||"";
 var sh=[];
 if(t.shadowOn)sh.push("2px 3px 6px "+t.shadow);
 if(t.glowOn)sh.push("0 0 12px "+t.glow,"0 0 24px "+t.glow);
 return "font-size:"+t.size+"px;opacity:"+(t.opacity/100)+";color:"+t.color
  +";font-weight:"+(t.bold?"900":"500")+";font-style:"+(t.italic?"italic":"normal")
  +(f?";font-family:"+f:"")+";text-align:"+t.align
  +(t.strokeOn?";-webkit-text-stroke:1.5px "+t.stroke:"")
  +(sh.length?";text-shadow:"+sh.join(","):"")
  +(t.bgOn?";background:"+t.bg+";padding:6px 16px;border-radius:14px":"")
  +";transform:rotate("+t.bend+"deg);display:inline-block;line-height:1.35"}
function miniTextAnimCss(t){
 var dur=(2.6-(t.speed/100)*2).toFixed(2)+"s";
 var map={"呼吸":"mtBreath","跳动":"mtBounce","摇摆":"mtSwing","闪烁":"mtBlink","流光":"mtGlow","上下浮":"mtFloat",
  "淡入":"mtFadeIn","上浮":"mtUp","左滑":"mtLeft","右滑":"mtRight","放大":"mtZoomIn","缩小":"mtZoomOut","旋转入":"mtSpinIn","弹跳入":"mtBounce",
  "淡出":"mtFadeOut","下沉":"mtDown","左出":"mtLeft","右出":"mtRight","缩小出":"mtZoomOut","旋转出":"mtSpinOut"};
 var n=map[t.anim];if(!n)return "";
 return "animation:"+n+" "+dur+" ease-in-out "+(t.animKind==="loop"?"infinite":"1 both")+";"}
function miniTextHtml(){
 var t=miniTextCfg();
 var tabs=[["phrase","文案推荐"],["font","字体"],["style","样式"],["flower","花字"],["tpl","文字模板"],["anim","动画"]];
 var h='<div id="miniTextCard" style="margin-top:20px;border:1.5px solid #c9a86a;border-radius:18px;padding:18px;background:var(--surface);box-shadow:0 0 0 2px #fff">'
  +'<b style="font-size:19px">文字设置</b>'
  +'<div style="text-align:'+t.align+';padding:22px 14px;margin:14px 0;border-radius:16px;background:linear-gradient(150deg,#f7ecd2,#ecd9ae);overflow:hidden">'
  +'<span style="'+miniTextStyleCss(t)+miniTextAnimCss(t)+'">'+esc(t.text)+'</span></div>'
  +'<label class="f" style="display:block"><span>文字内容</span>'
  +'<input id="mt-text" value="'+esc(t.text)+'" maxlength="40" aria-label="文字内容"></label>'
  +'<div class="row" style="gap:8px;flex-wrap:wrap;margin:14px 0 4px">'
  +tabs.map(function(x){return '<button class="btn'+(t.tab===x[0]?" pri":"")+'" data-act="mt-tab" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")
  +'</div>';
 if(t.tab==="phrase"){
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-top:12px">'
   +MINI_TEXT_PHRASES.map(function(x){return '<button class="btn" data-act="mt-phrase" data-v="'+esc(x)+'" style="min-height:52px;font-weight:800">'+esc(x)+'</button>'}).join("")+'</div>'}
 else if(t.tab==="font"){
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:12px">'
   +MINI_TEXT_FONTS.map(function(x){return '<button class="btn'+(t.font===x[0]?" pri":"")+'" data-act="mt-font" data-v="'+x[0]
     +'" style="min-height:56px;font-size:19px;'+(x[2]?"font-family:"+x[2]:"")+'">'+x[1]+'</button>'}).join("")+'</div>'}
 else if(t.tab==="flower"){
  var fl=[["金色花字","#b8860b","#fff3cf"],["红金花字","#a4001d","#ffe9a8"],["粉色花字","#d6336c","#ffe3ee"],
   ["青绿花字","#0b7285","#d3f9f5"],["紫色花字","#5f3dc4","#e5dbff"],["黑白花字","#191b20","#ffffff"]];
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:12px">'
   +fl.map(function(x,i){return '<button class="btn" data-act="mt-flower" data-v="'+i+'" style="min-height:60px;font-size:19px;font-weight:900;color:'
     +x[1]+';background:'+x[2]+'">'+x[0]+'</button>'}).join("")+'</div>'}
 else if(t.tab==="anim"){
  var kinds=[["fav","收藏"],["in","入场"],["out","出场"],["loop","循环"]];
  var opts=t.animKind==="fav"?(t.fav.length?t.fav:[]):MINI_TEXT_ANIMS[t.animKind];
  h+='<div class="row" style="gap:8px;margin-top:12px">'
   +kinds.map(function(x){return '<button class="btn'+(t.animKind===x[0]?" pri":"")+'" data-act="mt-animkind" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")
   +'<button class="btn" data-act="mt-fav">☆ 收藏当前动画</button></div>'
   +(opts.length?'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-top:12px">'
     +opts.map(function(x){return '<button class="btn'+(t.anim===x?" pri":"")+'" data-act="mt-anim" data-v="'+x+'" style="min-height:52px">'+x+'</button>'}).join("")+'</div>'
     :'<p class="muted" style="margin-top:12px">还没有收藏，选一个动画点「收藏当前动画」</p>')
   +'<div class="row" style="align-items:center;margin-top:16px"><b>快慢</b>'
   +'<span class="muted">慢</span><input type="range" id="mt-speed" min="0" max="100" value="'+t.speed+'" aria-label="动画快慢" style="flex:1;min-width:160px"><span class="muted">快</span>'
   +'<b>'+t.speed+'</b></div>'}
 else if(t.tab==="style"){
  var subs=[["text","文本"],["stroke","描边"],["glow","发光"],["bg","背景"],["shadow","阴影"],["bend","弯曲"],["align","排列"],["bi","粗斜体"]];
  h+='<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">'
   +subs.map(function(x){return '<button class="btn'+(t.sub===x[0]?" pri":"")+'" data-act="mt-sub" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'
   +'<div style="margin-top:16px">';
  if(t.sub==="bend"){
   h+='<div class="row" style="align-items:center"><b>弯曲角度</b>'
    +'<input type="range" id="mt-bend" min="-30" max="30" value="'+t.bend+'" aria-label="弯曲" style="flex:1;min-width:160px"><b>'+t.bend+'°</b></div>'}
  else if(t.sub==="align"){
   h+='<div class="row" style="gap:8px">'+[["left","左对齐"],["center","居中"],["right","右对齐"]].map(function(x){
     return '<button class="btn'+(t.align===x[0]?" pri":"")+'" data-act="mt-align" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'}
  else if(t.sub==="bi"){
   h+='<div class="row" style="gap:8px">'
    +'<button class="btn'+(t.bold?" pri":"")+'" data-act="mt-bold" style="font-weight:900">粗体 B</button>'
    +'<button class="btn'+(t.italic?" pri":"")+'" data-act="mt-italic" style="font-style:italic">斜体 I</button></div>'}
  else{
   var key=t.sub,onKey=key==="text"?null:key+"On";
   h+='<div class="row" style="align-items:center;gap:14px">'
    +(onKey?'<label class="switch"><input type="checkbox" id="mt-on" '+(t[onKey]?"checked":"")+'> 开启</label>':"")
    +'<b>颜色</b><input type="color" id="mt-color" value="'+t[key]+'" aria-label="颜色" style="width:64px;height:44px">'
    +'<b>'+t[key]+'</b></div>'}
  h+='</div>'}
 else{
  h+='<div style="display:flex;gap:8px;overflow-x:auto;padding:12px 2px 6px;scrollbar-width:none">'
   +MINI_TEXT_CATS.map(function(c){return '<button class="btn'+(t.cat===c?" pri":"")+'" data-act="mt-cat" data-v="'+c
     +'" style="flex:none;min-height:46px">'+c+'</button>'}).join("")+'</div>'
   +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-top:10px">'
   +[0,1,2,3,4,5].map(function(i){
     var cols=["#7a1f1f","#b8860b","#0b7285","#d6336c","#5f3dc4","#191b20"];
     return '<button class="btn" data-act="mt-tpl" data-v="'+i+'" style="min-height:64px;font-size:18px;font-weight:900;color:'
      +cols[i]+'">'+t.cat+"标题"+(i+1)+'</button>'}).join("")+'</div>'}
 h+='<div class="row" style="align-items:center;margin-top:18px"><b style="min-width:52px">字号</b>'
  +'<input type="range" id="mt-size" min="16" max="48" value="'+t.size+'" aria-label="字号" style="flex:1;min-width:150px"><b>'+t.size+'px</b></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b style="min-width:52px">透明度</b>'
  +'<input type="range" id="mt-opacity" min="20" max="100" value="'+t.opacity+'" aria-label="透明度" style="flex:1;min-width:150px"><b>'+t.opacity+'%</b></div>'
  +'</div>';
 return h}
function miniTutorHtml(){
 var steps=[["绑定开通","云端登录后绑定开通","miniBindCard"],
  ["选模板","选业态模板","miniDecorCard"],
  ["改颜色/图片/按钮","改主题色/横幅/悬浮按钮","miniDecorCard"],
  ["功能开关","打开需要的功能","miniFeatCard"],
  ["发布菜单","发布菜单到小程序","miniBindCard"],
  ["生成桌码","生成桌码打印贴桌","miniTableQrCard"]];
 var cur=Math.min(steps.length-1,Math.max(0,window._miniTutorStep||0));
 return '<div class="card" id="miniTutorCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">装修教程</h3>'
  +steps.map(function(st,i){
    return '<div style="display:flex;gap:14px;align-items:flex-start;padding:14px 16px;margin-top:10px;border-radius:14px;'
     +(i===cur?'border:2px solid #b98a45;background:rgba(201,168,106,.14)':'border:1.5px solid var(--line)')+'">'
     +'<b style="flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;'
     +(i<cur?'background:#7a5a24;color:#fff':i===cur?'background:linear-gradient(135deg,#e3c98f,#b98a45);color:#1d1a13':'background:var(--surface2);color:var(--muted)')
     +'">'+(i<cur?"✓":i+1)+'</b>'
     +'<div style="flex:1;min-width:0"><b style="font-size:17px">'+st[0]+'</b>'
     +'<div class="muted" style="margin-top:4px;line-height:1.6">'+st[1]+'</div></div>'
     +'<button class="btn'+(i===cur?" pri":"")+'" data-act="mini-tutor-go" data-v="'+i+'">去这一步</button></div>'}).join("")
  +'<div class="row" style="margin-top:16px;gap:12px">'
  +'<button class="btn big" data-act="mini-tutor-prev"'+(cur===0?" disabled":"")+'>上一步</button>'
  +'<button class="btn pri big" data-act="mini-tutor-next">'
  +(cur>=steps.length-1?"完成，去生成桌码":"下一步："+steps[cur+1][0])+'</button></div></div>'}
function miniBindHtml(){
 var a=cloudAccount(),bound=!!(a&&cloudToken());
 var codes=Object.keys(S.store.relayCodes||{}).length;
 return '<div class="card" id="miniBindCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">绑定开通 '
  +(bound?'<span class="badge b-ok">已绑定云端账号</span>'
         :'<span class="badge b-pending">未绑定</span>')+'</h3>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin:14px 0">'
  +[["云端账号",bound?"已登录":"未登录",bound],["云中继桌码",codes+" / "+S.tables.length+" 桌",codes>0],
    ["业态模板",S.store.mode||"中餐",1],["商家品牌",S.store.name,1]].map(function(x){
     return '<div style="border:1.5px solid #c9a86a;border-radius:14px;padding:14px 18px;background:var(--surface);box-shadow:0 0 0 2px #fff">'
      +'<div class="muted" style="font-size:13px">'+x[0]+'</div>'
      +'<b style="font-size:18px;color:'+(x[2]?"#7a5a24":"var(--muted)")+'">'+esc(x[1])+'</b></div>'}).join("")
  +'</div>'
  +cloudLoginHtml()
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
  +'<button class="btn pri big" data-act="relay-publish">发布菜单到小程序</button>'
  +'<button class="btn big" data-act="relay-codes">生成云中继桌码</button>'
  +'<button class="btn big" data-act="sync-now">立即云同步</button>'
  +(relayMsg?'<b>'+esc(relayMsg)+'</b>':"")+(syncMsg?'<span class="muted">'+esc(syncMsg)+'</span>':"")
  +'</div></div>'}
var MINIAPP_CATS=[["装修教程","miniTutorCard"],["绑定开通","miniBindCard"],["功能开关","miniFeatCard"],
 ["小程序装修","miniDecorCard"],["扫码点餐","miniOrderCard"],
 ["桌码办会员","miniTableQrCard"],["活动抽奖","mktLottery"],["微信管理","mini2Card"]];
var MINI_DECOR_SUBS=[["tpl","模板与主题"],["color","颜色与风格"],
 ["nav","底部导航"],["fx","特效与弹窗"],["float","悬浮按钮"],
 ["text","文字设置"],["banner","店标横幅公告"],["page","页面与组件"]];
function miniDecorSub(){
 var k=window._miniDecorSub;
 if(!MINI_DECOR_SUBS.some(function(x){return x[0]===k}))k="tpl";
 window._miniDecorSub=k;return k}
function decorSec(key,html){
 return '<div data-decor-sec="'+key+'"'
  +(miniDecorSub()===key?'':' style="display:none"')+'>'+html+'</div>'}
function decorSubApply(){
 var k=miniDecorSub();
 $$("[data-decor-sec]").forEach(function(x){
  x.style.display=x.getAttribute("data-decor-sec")===k?"":"none"});
 $$("[data-mini-decor-sub]").forEach(function(b){
  b.classList.toggle("on",b.getAttribute("data-mini-decor-sub")===k)})}
/* 装修内点图标/按钮：停在原地，不滚回卡片顶部（界面不跑） */
function decorStay(){decorSubApply()}
function miniappSel(){
 var sel=window._miniCatSel;
 if(!MINIAPP_CATS.some(function(c){return c[1]===sel}))sel=MINIAPP_CATS[0][1];
 window._miniCatSel=sel;return sel}
function miniappApplyCat(sel){
 window._miniCatSel=sel;
 if(sel==="miniDecorCard"){window._miniDecorOpen=true;
  if(view==="miniapp"&&!document.querySelector("[data-mini-decor-sub]")){render();return}}
 $$(".miniapp-rail .cat-btn").forEach(function(b){
  b.classList.toggle("on",b.getAttribute("data-mini-cat")===sel)});
 $$(".miniapp-main > .card").forEach(function(c){
  if(c.id===sel){c.removeAttribute("data-mini-hidden");c.style.display=""}
  else{c.setAttribute("data-mini-hidden","1");c.style.display="none"}})}
function miniappReveal(el){
 var sec=el&&el.closest?el.closest("[data-decor-sec]"):null;
 if(sec)window._miniDecorSub=sec.getAttribute("data-decor-sec");
 var card=el&&el.closest?el.closest(".miniapp-main > .card"):null;
 if(card&&card.id&&(card.hasAttribute("data-mini-hidden")
  ||card.style.display==="none"))miniappApplyCat(card.id);
 if(sec)decorSubApply()}
function miniPhoneOver(){
 var d0style=function(){return ensureMiniDecor().style};
 var o={},g=function(id){var e=document.getElementById(id);return e?e.value:null};
 var v;
 if((v=g("md-name"))!=null)o.name=v.trim();
 if((v=g("mo-name"))!=null&&v.trim())o.name=v.trim();
 if((v=g("md-theme"))!=null)o.theme=v;
 if(window._miniLiveComps)o.components=window._miniLiveComps.slice();
 o.colors={};DECOR_COLORS.forEach(function(c){
  var e=document.getElementById("md-color-"+c[0]);
  if(e&&decorColorOk(e.value))o.colors[c[0]]=e.value});
 if(window._miniLiveBanner!=null)o.bannerTitle=window._miniLiveBanner;
 if(window._miniLiveBannerSub!=null)o.bannerSub=window._miniLiveBannerSub;
 if((v=g("md-notice"))!=null)o.notice=v.trim();
 var e;
 if((e=document.getElementById("md-member")))o.showMember=e.checked;
 if((e=document.getElementById("md-promo")))o.showPromo=e.checked;
 o.carousel=[0,1,2].map(function(i){
  var t=g("md-car-t-"+i),sb=g("md-car-s-"+i);
  return (t==null&&sb==null)?null:{title:(t||"").trim(),sub:(sb||"").trim()}});
 if(o.carousel.every(function(c){return !c}))delete o.carousel;
 if((v=g("lot-title"))!=null)o.lotTitle=v.trim();
 if((e=document.getElementById("lot-on")))o.lotOn=e.checked;
 if(document.getElementById("ms-compStyle"))o.style=decorStyleFromDom(d0style());
 $$("[data-mini-feat]").forEach(function(x){
  var k=x.getAttribute("data-mini-feat");
  if(k==="lottery")o.lotOn=x.checked;
  if(k==="showMember")o.showMember=x.checked;
  if(k==="showPromo")o.showPromo=x.checked;
  if(k==="join")o.joinOn=x.checked;
  if(k==="order")o.orderOn=x.checked});
 return o}
function miniPhoneRefresh(){
 var box=document.getElementById("miniPhonePreview");
 if(box)box.innerHTML=miniGuestPreviewHtml(miniPhoneOver())}
function miniGuestPreviewHtml(over){
 over=over||{};
 var d=ensureMiniDecor(),mo=ensureMiniOrder(),L=lotteryCfg();
 var theme=over.theme||d.theme;
 var th=DECOR_THEMES[theme]||DECOR_THEMES.blackgold;
 var colors=decorColors(d,over);
 var st=decorStyle(d,over);
 var heroBg="linear-gradient(145deg,"+colors.primary+","+colors.accent+")";
 var name=over.name||mo.name||S.store.name;
 var showMember=over.showMember!=null?over.showMember:d.showMember;
 var showPromo=over.showPromo!=null?over.showPromo:d.showPromo;
 var lotOn=over.lotOn!=null?over.lotOn:L.enabled;
 var joinOn=over.joinOn!=null?over.joinOn:!(S.store.tableQr&&S.store.tableQr.memberOn===false);
 var carousel=(over.carousel||d.carousel||[]).map(function(c,i){
  return c||(d.carousel||[])[i]||{title:"",sub:""}});
 var slide=carousel[window._decorSlide||0]||carousel[0]||{title:"",sub:""};
 var notice=over.notice!=null?over.notice:d.notice;
 var cats=S.cats.filter(function(c){
  if(d.hiddenCats.indexOf(c)>=0)return false;
  if(d.hideEmptyCats&&!S.dishes.some(function(x){return x.cat===c&&!x.soldout}))
   return false;return true});
 var dishes=S.dishes.filter(function(x){
  return !x.soldout&&cats.indexOf(x.cat)>=0});
 var promo=(S.promos||[]).filter(function(x){return x.on})[0];
 var page=window._miniPhonePage||"home";
 var logo=d.logo?'<img class="gp-logo" src="'+esc(d.logo)+'" alt="">'
  :'<span class="gp-logo">'+esc((S.store.name||"店").charAt(0))+'</span>';
 var hero='<div class="gp-hero" style="background:'+heroBg+'">'
  +'<span class="gp-wm">'+esc((S.store.name||"店").charAt(0))+'</span>'
  +'<div class="gp-brand">'+logo+'<span><span class="gp-store">'+esc(name)+'</span>'
  +'<span class="gp-mode" style="display:block">'+esc(S.store.mode||"中餐")+'</span></span>'
  +'<span class="gp-table">A1桌</span></div>'
  +'<h4 style="'+miniTextStyleCss(miniTextCfg())+miniTextAnimCss(miniTextCfg())+'">'
  +esc(over.bannerTitle||d.bannerTitle||slide.title||miniTextCfg().text||"欢迎光临")+'</h4>'
  +'<span class="gp-sub">'+esc(over.bannerSub||slide.sub||d.bannerSub||"扫码点餐 · 免排队")+'</span>'
  +'<button class="gp-cta" data-mini-phone-page="order">立即点餐</button></div>'
  +'<div class="pp-dots">'+carousel.map(function(c,i){
     return '<button data-act="decor-slide" data-i="'+i+'" class="'
      +((window._decorSlide||0)===i?"on":"")+'" aria-label="轮播 '+(i+1)+'"></button>'}).join("")+'</div>';
 var member=showMember?'<div class="gp-member"><span class="gp-ava">会</span>'
  +'<span><b>请登录，享会员福利</b><span>卡券 · 积分 · 余额</span></span>'
  +'<button style="background:'+colors.button+';color:'+colors.btnText+'" data-mini-phone-page="join">登录/注册</button></div>':"";
 var entries='<div class="gp-entries">'
  +'<button data-mini-phone-page="order"><i style="background:'+colors.primary+';color:'+colors.btnText+'">点</i>点餐<small>扫码下单</small></button>'
  +'<button data-mini-phone-page="join"><i style="background:'+colors.accent+';color:'+colors.btnText+'">会</i>办会员<small>'
  +(joinOn?"入会得券":"暂未开启")+'</small></button>'
  +'<button data-mini-phone-page="lottery"><i style="background:'+colors.primary+';color:'+colors.btnText+'">奖</i>抽奖领券<small>'
  +(lotOn?esc((L.prizes&&L.prizes[0]&&L.prizes[0].name)||"领券"):"暂未开启")+'</small></button></div>';
 var act=(showPromo&&lotOn)?'<div class="gp-act">'
  +'<div><b>'+esc(over.lotTitle||L.title||"扫码抽奖 · 领券")+'</b>'
  +'<span>'+esc((L.prizes||[]).slice(0,2).map(function(x){return x.name}).join(" · "))+'</span>'
  +'<button data-mini-phone-page="lottery">立即参加</button></div>'
  +'<div><b>招牌推荐</b><span>'
  +esc(dishes.slice(0,2).map(function(x){return x.name}).join(" · ")||"暂无菜品")+'</span>'
  +'<button data-mini-phone-page="order">去点餐</button></div></div>':"";
 var rec='<div class="pp-sec-t">推荐菜<span>全部菜品</span></div>'
  +'<div class="gp-rec">'+(dishes.length?dishes.slice(0,4).map(function(x){
     return '<div class="gp-dish"><b>'+esc(x.name)+'</b>'
      +'<div class="pd-price">'+money(x.price)
      +(x.member&&x.member<x.price?' <span class="pd-tag">会员 '+money(x.member)+'</span>':"")
      +'</div></div>'}).join(""):'<div class="pp-notice">暂无在售菜品</div>')+'</div>';
 var compOrder=decorCompNorm(over.components||decorCurComps(d));
 var homeParts={banner:hero,member:member,quick:entries,
  promo:act,coupon:act,notice:notice?'<div class="pp-notice">'+esc(notice)+'</div>':"",
  dishes:rec,cats:'<div class="pp-cats">'+cats.map(function(c){return '<span>'+esc(c)+'</span>'}).join("")+'</div>',
  pickup:'<div class="pp-pickup"><div class="psub">取餐号</div><div class="code">—</div><div class="psub">下单后看这里</div></div>'};
 var home="";
 compOrder.forEach(function(c){
  var part;
  if(DECOR_SERVICE[c.type])part=decorServiceHtml(c.type,c.name,c.icon,c.img);
  else if(["text","image","button","page"].indexOf(c.type)>=0)
   part=decorGenericHtml(c);
  else part=(decorCompTopImg(c)+(homeParts[c.type]||""))||"";
  if(!part)return;
  var sel=window._decorSel===c.id;
  home+='<div class="gp-comp'+(sel?" sel":"")+'" data-phone-comp="'+c.id+'" data-phone-type="'+c.type+'" data-cstyle="'+(c.style||st.compStyle)+'" style="'+decorCompStyle(c,st.opacity)+'" title="双击改名字">'
   +'<span class="gp-cname">'+esc(c.name)+'</span>'
   +'<button class="gp-grip" data-phone-grip="'+c.id+'" aria-label="按住拖动">⠿</button>'
   +part
   +'<button class="gp-resize" data-phone-resize="'+c.id+'" aria-label="拖动缩放">↘</button></div>'});
 if(!home)home='<div class="pp-notice">暂无组件</div>';
 var order='<div class="pp-sec-t">点餐<span>A1桌</span></div>'
  +'<div class="pp-cats">'+cats.map(function(c,i){
     return '<span class="'+(i===0?"on":"")+'"'
      +(i===0?' style="background:'+th[1]+'"':"")+">"+esc(c)+"</span>"}).join("")+'</div>'
  +'<div class="pp-dishes lay-'+(d.layout||"list")+'">'+(dishes.length?dishes.slice(0,6).map(function(x){
     return '<div class="pp-dish">'+((x.img&&/^(https?:|data:|dscj-img:)/.test(x.img))?'<img class="pd-img" src="'+esc(x.img)+'" alt="">':'<span class="pd-ic">🍽️</span>')+'<span><b>'+esc(x.name)+'</b>'
      +'<span class="pd-price">'+money(x.price)+'</span></span>'
      +'<span class="pp-add">＋</span></div>'}).join("")
    :'<div class="pp-notice">暂无在售菜品</div>')+'</div>';
 var join='<div class="gp-form"><h4>办会员</h4>'
  +'<label>姓名<div class="gp-in">请输入姓名</div></label>'
  +'<label>手机号<div class="gp-in">请输入手机号</div></label>'
  +'<label>生日（选填）<div class="gp-in">选择生日</div></label>'
  +'<button class="gp-submit">提交办会员</button></div>'
  +member;
 var lottery='<div class="gp-hero" style="background:'+heroBg+';min-height:150px">'
  +'<div class="gp-brand">'+logo+'<span class="gp-store">'+esc(name)+'</span></div>'
  +'<h4>'+esc(over.lotTitle||L.title||"扫码抽奖 · 领券")+'</h4>'
  +'<span class="gp-sub">'+(lotOn?"发布后抽奖领券":"活动暂未开启")+'</span></div>'
  +(L.prizes||[]).map(function(x){
     return '<div class="gp-prize"><b>'+esc(x.name)+'</b><span>满'
      +esc(x.threshold||0)+'减'+esc(x.amount||0)+'</span></div>'}).join("")
  +'<button class="gp-submit" style="background:'+th[1]
  +';border:0;border-radius:999px;padding:14px;color:#fff;font-size:16px;font-weight:850;cursor:pointer">我已发布，抽奖领券</button>';
 var mine=member+'<div class="gp-form"><h4>我的</h4>'
  +'<label>门店<div class="gp-in">'+esc(S.store.name)+' · A1桌</div></label>'
  +'<label>我的券<div class="gp-in">暂无优惠券</div></label>'
  +'<label>订单<div class="gp-in">暂无订单</div></label></div>';
 var svc=window._miniService||"reserve";
 var service='<div class="gp-form"><h4>'+esc((DECOR_SERVICE[svc]||[])[0]||"预订")+'</h4>'
  +'<label>姓名<div class="gp-in">请输入姓名</div></label>'
  +'<label>手机号<div class="gp-in">请输入手机号</div></label>'
  +'<label>人数<div class="gp-in">2 人</div></label>'
  +(svc==="reserve"?'<label>到店时间<div class="gp-in">选择日期时间</div></label>':"")
  +'<label>备注<div class="gp-in">选填</div></label>'
  +'<button class="gp-submit" data-service-submit="'+svc+'">提交'+esc((DECOR_SERVICE[svc]||[])[0]||"")+'</button></div>';
 var curPg=decorCurPage(d);
 var custom="";
 if(curPg){
  var pgBg=curPg.bgImg?"background-image:url("+curPg.bgImg+");background-size:cover;background-position:center;"
   :(curPg.bg?"background:"+curPg.bg+";":"");
  custom='<div style="'+pgBg+'border-radius:18px;padding:6px">'
   +'<div style="display:flex;align-items:center;gap:10px;padding:8px 6px">'
   +'<button data-phone-back="1" style="border:0;background:var(--gp-card,#fff);color:var(--gp-text,#191b20);border-radius:999px;padding:8px 14px;font-weight:900;cursor:pointer">‹ 返回</button>'
   +'<b style="font-size:18px;color:var(--gp-text,#191b20)">'+esc(curPg.name)+'</b></div>'
   +home+'</div>'}
 var body=page==="order"?order:page==="join"?join:page==="lottery"?lottery
  :page==="mine"?mine:page==="service"?service
  :(page==="custom"&&curPg)?custom:home;
 var navItems=st.navItems.filter(function(x){return x.show});
 if(!navItems.length)navItems=st.navItems;
 var foot=navItems.map(function(x){
   return '<button data-mini-phone-page="'+x.key+'" class="'
    +(page===x.key?"on":"")+'">'
    +(x.icon?'<span class="pp-nav-ic">'+esc(x.icon)+'</span>':"")
    +esc(x.label)+'</button>'}).join("");
 var turnCls=(window._miniTurnAnim&&st.pageTurn!=="none")
   ?" pp-turn-"+st.pageTurn:"";
 window._miniTurnAnim=false;
 var pop=st.popup;
 var popupHtml=(pop.on&&page==="home"&&!window._miniPopupHide)
  ?'<div class="gp-popup-mask" data-popup-mask="1"><div class="gp-popup" style="width:'
   +pop.w+'%;'+(pop.h?"height:"+pop.h+"px;":"")+'border-radius:'+pop.r+'px">'
   +'<button class="x" data-popup-close="1" aria-label="关闭弹窗">×</button>'
   +(pop.img?'<img src="'+esc(pop.img)+'" alt="'+esc(pop.title)+'">'
     :'<div class="gp-popup-txt"><b>'+esc(pop.title)+'</b><span>'
      +esc(pop.sub)+'</span><button class="go" data-popup-link="'
      +esc(pop.link)+'">立即查看</button></div>')
   +(pop.img?'<div class="gp-popup-txt"><b>'+esc(pop.title)+'</b><span>'
     +esc(pop.sub)+'</span><button class="go" data-popup-link="'
     +esc(pop.link)+'">立即查看</button></div>':"")
   +'</div></div>':"";
 return '<div class="phone-preview" data-home="'+(d.homeStyle||"hero")
  +'" data-order="'+(d.orderStyle||"bigimg")
  +'" data-compstyle="'+st.compStyle+'" data-iconstyle="'+st.iconStyle
  +'" data-navstyle="'+st.navStyle+'" data-effect="'+st.effect
  +'" data-pageturn="'+st.pageTurn+'" style="'+decorColorStyle(colors)
  +";--gp-font:"+decorFontStack(st.font)
  +";--gp-fs:"+(st.fontScale/100)
  +";--gp-fw:"+(st.fontWeight==="bolder"?"900":st.fontWeight==="bold"?"700":"400")
  +";--gp-opacity:"+(st.opacity/100)
  +";--gp-icon-size:"+st.iconSize+"px"
  +";--gp-nav-opacity:"+(st.navOpacity/100)
  +";--gp-nav-icon:"+st.navIconSize+"px"
  +";--gp-nav-fs:"+st.navFontSize+"px"
  +";--gp-turn-ms:"+st.turnMs+"ms"
  +(d.bgImg&&page==="home"?";background-image:url("+d.bgImg+");background-size:cover;background-position:center":"")
  +'">'+decorFxHtml(st)
  +'<div class="pp-body'+turnCls+'">'+body+'</div>'
  +'<div class="pp-foot" style="grid-template-columns:repeat('
  +Math.max(1,navItems.length)+',1fr)">'+foot+'</div>'
  +decorFloatHtml(st)+popupHtml+'</div>'}
function decorFloatHtml(st){
 var fb=st&&st.floatBtn;if(!fb||!fb.on)return "";
 return '<div class="gp-float-wrap '+fb.side+'" style="bottom:'+Math.max(148,fb.bottom||168)+'px">'
  +(fb.tag?'<span class="gp-float-tag">'+esc(fb.tag)+' ›</span>':"")
  +'<button class="gp-float anim-'+fb.anim+'" data-float-link="'+esc(fb.link)
  +'" style="width:'+Math.min(72,fb.size)+'px;height:'+Math.min(72,fb.size)+'px" aria-label="'+esc(fb.text)+'">'
  +(fb.badge?'<span class="gf-badge">'+esc(fb.badge)+'</span>':"")
  +(fb.img?'<img class="gf-img" src="'+esc(fb.img)+'" alt="">'
    +'<span class="gf-txt on-img">'+esc(fb.text)+'</span>'
    :'<span class="gf-ic">'+esc(fb.icon)+'</span>'
     +'<span class="gf-txt">'+esc(fb.text)+'</span>')
  +'</button></div>'}
function vMiniapp(){
 if(tqPrintMode)return tqPrintHtml();
 window._miniLiveBanner=null;window._miniLiveBannerSub=null;
 var sel=miniappSel();
 var rail='<div class="cat-rail miniapp-rail">'+MINIAPP_CATS.map(function(c){
   var h='<button class="cat-btn'+(c[1]===sel?" on":"")
    +'" data-mini-cat="'+c[1]+'"'+railAttrs(c[0])+">"
    +railLabel(c[0])+(c[1]==="miniDecorCard"?(sel==="miniDecorCard"&&window._miniDecorOpen!==false?" ▾":" ▸"):"")+"</button>";
   if(c[1]==="miniDecorCard"&&sel==="miniDecorCard"&&window._miniDecorOpen!==false)
    h+=MINI_DECOR_SUBS.map(function(x){
     return '<button class="cat-btn mini-decor-sub'+(miniDecorSub()===x[0]?" on":"")
      +'" data-mini-decor-sub="'+x[0]+'" style="padding-left:38px!important;text-align:left!important;justify-content:flex-start!important;font-size:15px!important;min-height:44px">'
      +'　　'+x[1]+"</button>"}).join("");
   return h}).join("")+'</div>';
 var cards=miniTutorHtml()+miniBindHtml()+miniFeatHtml()+miniDecorHtml()+miniOrderHtml()
  +'<div class="card" id="miniTableQrCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">桌码 · 办会员</h3>'+tqSectionHtml()+'</div>'
  +lotteryHtml()+mini2Html();
 /* 只显示当前分类那张卡,左边点分类切换;手机预览右边常驻 */
 MINIAPP_CATS.forEach(function(c){
  if(c[1]===sel)return;
  cards=cards.replace('id="'+c[1]+'"','id="'+c[1]+'" data-mini-hidden="1"')});
 return '<div class="miniapp-layout">'+rail
  +'<div class="miniapp-main">'+cards+'</div>'
  +'<div class="miniapp-phone-col"><div class="miniapp-phone-title">手机预览</div>'
  +'<div id="miniPhonePreview">'+miniGuestPreviewHtml()+'</div></div></div>'}
/* 小程序组件按住拖动改位置：手机预览里拖、左边列表同步、实时预览 */
function miniCompSync(order){
 var d=ensureMiniDecor(),by={},list=decorCurComps(d);
 list.forEach(function(c){by[c.id]=c});
 var next=order.map(function(id){return by[id]}).filter(Boolean)
  .concat(list.filter(function(c){return order.indexOf(c.id)<0}));
 list.splice.apply(list,[0,list.length].concat(next));
 window._miniLiveComps=list.slice();
 var list=$$("[data-decor-comp]");
 if(list.length&&list[0].parentNode){
  var by={};list.forEach(function(el){by[el.getAttribute("data-decor-comp")]=el});
  var parent=list[0].parentNode,anchor=list[list.length-1].nextSibling;
  order.forEach(function(k){if(by[k])parent.insertBefore(by[k],anchor)})}
 miniPhoneRefresh()}
var _phoneDrag=null;
document.addEventListener("pointerdown",function(e){
 if(view!=="miniapp")return;
 var grip=e.target.closest?e.target.closest("[data-phone-grip]"):null;
 if(!grip)return;
 var comp=grip.closest("[data-phone-comp]");if(!comp)return;
 e.preventDefault();e.stopPropagation();
 _phoneDrag={key:grip.getAttribute("data-phone-grip"),el:comp,
  startY:e.clientY,lastY:e.clientY,moved:false};
 comp.classList.add("dragging");
 try{grip.setPointerCapture(e.pointerId)}catch(err){}},true);
document.addEventListener("pointermove",function(e){
 if(!_phoneDrag)return;
 var dy=e.clientY-_phoneDrag.startY;
 if(Math.abs(dy)>4)_phoneDrag.moved=true;
 _phoneDrag.el.style.transform="translateY("+dy+"px)";
 var body=_phoneDrag.el.parentNode;
 var sibs=Array.prototype.slice.call(body.querySelectorAll("[data-phone-comp]"));
 var rect=_phoneDrag.el.getBoundingClientRect();
 var mid=rect.top+rect.height/2;
 for(var i=0;i<sibs.length;i++){
  var sib=sibs[i];if(sib===_phoneDrag.el)continue;
  var r=sib.getBoundingClientRect(),sm=r.top+r.height/2;
  var before=_phoneDrag.el.compareDocumentPosition(sib)&4;
  if((before&&mid>sm)||(!before&&mid<sm)){
   if(before)body.insertBefore(_phoneDrag.el,sib.nextSibling);
   else body.insertBefore(_phoneDrag.el,sib);
   _phoneDrag.startY=e.clientY;
   _phoneDrag.el.style.transform="";
   var order=Array.prototype.slice.call(
     body.querySelectorAll("[data-phone-comp]"))
    .map(function(x){return x.getAttribute("data-phone-comp")});
   /* 手机里没出现的组件（领券/取餐等）保持原相对位置接在后面 */
   var _pd=ensureMiniDecor(),_by={},_list=decorCurComps(_pd);
   _list.forEach(function(c){_by[c.id]=c});
   var _next=order.map(function(id){return _by[id]}).filter(Boolean)
    .concat(_list.filter(function(c){return order.indexOf(c.id)<0}));
   _list.splice.apply(_list,[0,_list.length].concat(_next));
   window._miniLiveComps=_list.slice();
   var list=$$("[data-decor-comp]");
   if(list.length&&list[0].parentNode){
    var by={};list.forEach(function(el){by[el.getAttribute("data-decor-comp")]=el});
    var parent=list[0].parentNode,anchor=list[list.length-1].nextSibling;
    order.forEach(function(k){if(by[k])parent.insertBefore(by[k],anchor)})}
   break}}},true);
document.addEventListener("pointerup",function(e){
 if(!_phoneDrag)return;
 var wasMoved=_phoneDrag.moved;
 _phoneDrag.el.classList.remove("dragging");
 _phoneDrag.el.style.transform="";
 _phoneDrag=null;
 if(wasMoved){readMiniDecor();save();miniPhoneRefresh();scheduleMiniAutoPublish();
  toast("组件位置已改，自动发布中")}},true);
/* 组件编辑：选中 / 双击改名 / 参数 / 手机拖角缩放，实时预览 */
function decorSelComp(){
 var d=ensureMiniDecor();return decorCompSel(d)}
function decorParamSync(c){
 var set=function(id,v){var e=document.getElementById(id);if(e)e.value=v};
 set("dp-name",c.name);set("dp-w",c.w);set("dp-w-n",c.w);
 set("dp-h",c.h);set("dp-h-n",c.h);set("dp-r",c.r);set("dp-r-n",c.r);
 set("dp-shape",c.shape);set("dp-sub",c.sub||"");
 set("dp-opacity",c.opacity||0);set("dp-opacity-n",c.opacity||0);
 set("dp-style",c.style||"");set("dp-icon",c.icon||"");
 set("dp-fontScale",c.fontScale||0);set("dp-fontScale-n",c.fontScale||0);
 set("dp-text",c.text||"");set("dp-link",c.link||"");
 var row=document.querySelector('[data-decor-comp="'+c.id+'"] .dc-name');
 if(row)row.textContent=c.name}
document.addEventListener("click",function(e){
 if(view!=="miniapp")return;
 var row=e.target.closest?e.target.closest("[data-decor-comp]"):null;
 if(row&&!e.target.closest("[data-act]")){
  window._decorSel=row.getAttribute("data-decor-comp");
  $$(".decor-comp").forEach(function(x){
   x.classList.toggle("sel",x===row)});
  var c=decorSelComp();if(c)decorParamSync(c);
  miniPhoneRefresh();return}
 var grip=e.target.closest?e.target.closest("[data-phone-grip]"):null;
 if(grip){window._decorSel=grip.getAttribute("data-phone-grip");
  var c2=decorSelComp();if(c2)decorParamSync(c2)}},true);
document.addEventListener("click",function(e){
 if(view!=="miniapp")return;
 var sb=e.target.closest?e.target.closest("[data-service]"):null;
 if(sb){e.preventDefault();e.stopPropagation();
  var st=sb.getAttribute("data-service");
  window._miniService=st;
  window._miniTurnAnim=true;
  window._miniPhonePage=(st==="reserve"||st==="queue")?"service":st==="login"?"join":"order";
  miniPhoneRefresh();
  toast((DECOR_SERVICE[st]||[])[0]+"：客人点这里"+((st==="reserve"||st==="queue")?"填表提交到商家":st==="login"?"登录注册办会员":"进点餐"));
  return}
 var ss=e.target.closest?e.target.closest("[data-service-submit]"):null;
 if(ss){e.preventDefault();e.stopPropagation();
  toast("预览提交成功，客人页真提交到商家端")}},true);
document.addEventListener("dblclick",function(e){
 if(view!=="miniapp")return;
 var pgEl=e.target.closest?e.target.closest("[data-decor-page]"):null;
 if(pgEl&&!e.target.closest("[data-act]")){
  e.preventDefault();e.stopPropagation();
  var d0=ensureMiniDecor(),pg=decorPageById(d0,pgEl.getAttribute("data-decor-page"));
  if(!pg)return;
  var pn=prompt("页面名字",pg.name);
  if(pn==null)return;pn=pn.trim().slice(0,30);
  if(!pn){toast("名字不能为空");return}
  pg.name=pn;readMiniDecor();save();render();decorStay();
  scheduleMiniAutoPublish();toast("页面已改名「"+pn+"」");return}
 var el=e.target.closest?e.target.closest("[data-decor-comp],[data-phone-comp]"):null;
 if(!el)return;
 e.preventDefault();e.stopPropagation();
 var id=el.getAttribute("data-decor-comp")||el.getAttribute("data-phone-comp");
 var d=ensureMiniDecor();
 var c=decorFindComp(d,id);if(!c)return;
 window._decorSel=id;
 var name=prompt("组件名字",c.name);
 if(name==null)return;
 name=name.trim().slice(0,30);
 if(!name){toast("名字不能为空");return}
 c.name=name;readMiniDecor();save();render();decorStay();
 scheduleMiniAutoPublish();
 toast("已改名「"+name+"」，自动发布中")},true);
document.addEventListener("input",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(id.indexOf("dp-")!==0)return;
 var c=decorSelComp();if(!c)return;
 var v=e.target.value;
 if(id==="dp-name")c.name=String(v).slice(0,30);
 if(id==="dp-w"||id==="dp-w-n")c.w=Math.min(100,Math.max(40,Math.round(+v||100)));
 if(id==="dp-h"||id==="dp-h-n")c.h=Math.min(600,Math.max(0,Math.round(+v||0)));
 if(id==="dp-r"||id==="dp-r-n")c.r=Math.min(80,Math.max(0,Math.round(+v||0)));
 if(id==="dp-shape")c.shape=v;
 if(id==="dp-sub")c.sub=String(v).slice(0,120);
 if(id==="dp-text")c.text=String(v).slice(0,500);
 if(id==="dp-link")c.link=String(v).slice(0,80);
 if(id==="dp-opacity"||id==="dp-opacity-n")c.opacity=Math.min(100,Math.max(0,Math.round(+v||0)));
 if(id==="dp-style")c.style=v;
 if(id==="dp-icon")c.icon=String(v).slice(0,2);
 if(id==="dp-fontScale"||id==="dp-fontScale-n")c.fontScale=Math.min(140,Math.max(0,Math.round(+v||0)));
 decorParamSync(c);miniPhoneRefresh()},true);
document.addEventListener("change",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(id.indexOf("dp-")!==0)return;
 readMiniDecor();save();miniPhoneRefresh();scheduleMiniAutoPublish();
 toast("组件已改，自动发布中")},true);
var _compResize=null;
document.addEventListener("pointerdown",function(e){
 if(view!=="miniapp")return;
 var h=e.target.closest?e.target.closest("[data-phone-resize]"):null;
 if(!h)return;
 var comp=h.closest("[data-phone-comp]");if(!comp)return;
 e.preventDefault();e.stopPropagation();
 var d=ensureMiniDecor();
 var c=decorFindComp(d,h.getAttribute("data-phone-resize"));if(!c)return;
 window._decorSel=c.id;decorParamSync(c);
 var parent=comp.parentNode,pr=parent.getBoundingClientRect();
 var cs=getComputedStyle(parent);
 var inner=pr.width-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
 _compResize={c:c,el:comp,x:e.clientX,y:e.clientY,
  w:c.w,h:c.h||Math.round(comp.getBoundingClientRect().height),
  inner:Math.max(1,inner)};
 comp.classList.add("sel");
 try{h.setPointerCapture(e.pointerId)}catch(err){}},true);
document.addEventListener("pointermove",function(e){
 if(!_compResize)return;
 var r=_compResize;
 r.c.w=Math.min(100,Math.max(40,Math.round(
  r.w+(e.clientX-r.x)/r.inner*100)));
 r.c.h=Math.min(600,Math.max(40,Math.round(r.h+(e.clientY-r.y))));
 r.el.style.width=r.c.w+"%";
 r.el.style.minHeight=r.c.h+"px";
 decorParamSync(r.c)},true);
document.addEventListener("pointerup",function(e){
 if(!_compResize)return;
 _compResize=null;readMiniDecor();save();miniPhoneRefresh();scheduleMiniAutoPublish();
 toast("组件大小已改，自动发布中")},true);
document.addEventListener("click",function(e){
 if(view==="miniapp"){
  var pgRow=e.target.closest?e.target.closest("[data-decor-page],[data-decor-page-home]"):null;
  if(pgRow&&!e.target.closest("[data-act]")){
   e.preventDefault();e.stopPropagation();
   window._decorPageId=pgRow.hasAttribute("data-decor-page-home")
    ?null:pgRow.getAttribute("data-decor-page");
   window._decorSel=null;window._miniLiveComps=null;
   window._miniPhonePage=window._decorPageId?"custom":"home";
   readMiniDecor();render();decorStay();return}
  var lk=e.target.closest?e.target.closest("[data-phone-link]"):null;
  if(lk){e.preventDefault();e.stopPropagation();
   var v=lk.getAttribute("data-phone-link")||"";
   if(v.indexOf("page:")===0){window._decorPageId=v.slice(5);
    window._miniPhonePage="custom";render();decorStay()}
   else if(v==="reserve"||v==="queue"){window._miniService=v;
    window._miniPhonePage="service";miniPhoneRefresh()}
   else if(v){window._miniTurnAnim=true;window._miniPhonePage=(v==="member"||v==="login")?"join":v;miniPhoneRefresh()}
   return}
  var bk=e.target.closest?e.target.closest("[data-phone-back]"):null;
  if(bk){e.preventDefault();e.stopPropagation();
   var d=ensureMiniDecor(),cur=decorCurPage(d);
   window._decorPageId=cur&&cur.parent?cur.parent:null;
   window._miniPhonePage=window._decorPageId?"custom":"home";
   render();decorStay();return}}
  var fl=e.target.closest?e.target.closest("[data-float-link]"):null;
  if(fl){e.preventDefault();e.stopPropagation();
   var fv=fl.getAttribute("data-float-link")||"lottery";
   if(fv.indexOf("page:")===0){window._decorPageId=fv.slice(5);
    window._miniPhonePage="custom";render();decorStay()}
   else if(fv==="reserve"||fv==="queue"){window._miniService=fv;
    window._miniPhonePage="service";miniPhoneRefresh()}
   else{window._miniTurnAnim=true;
    window._miniPhonePage=(fv==="member"||fv==="login")?"join"
     :(fv==="dinein"||fv==="takeaway"||fv==="pickup")?"order":fv;
    miniPhoneRefresh()}
   return}
  var pc=e.target.closest?e.target.closest("[data-popup-close]"):null;
 if(pc){e.preventDefault();e.stopPropagation();
  window._miniPopupHide=true;miniPhoneRefresh();return}
 var pl=e.target.closest?e.target.closest("[data-popup-link]"):null;
 if(pl){e.preventDefault();e.stopPropagation();
  window._miniPopupHide=true;window._miniTurnAnim=true;
  var lv=pl.getAttribute("data-popup-link")||"join";
  if(lv==="reserve"||lv==="queue"){window._miniService=lv;
   window._miniPhonePage="service"}
  else window._miniPhonePage=(lv==="member"||lv==="login")?"join":lv;
  miniPhoneRefresh();return}
 var dsb=e.target.closest?e.target.closest("[data-mini-decor-sub]"):null;
 if(dsb){e.preventDefault();e.stopPropagation();
  window._miniDecorSub=dsb.getAttribute("data-mini-decor-sub");
  decorSubApply();return}
 var b=e.target.closest?e.target.closest("[data-mini-cat]"):null;
 if(b){e.preventDefault();e.stopPropagation();
  var _cat=b.getAttribute("data-mini-cat");
  if(_cat==="miniDecorCard"){
   if(miniappSel()==="miniDecorCard"){
    window._miniDecorOpen=window._miniDecorOpen===false?true:false;
    render();return}
   window._miniCatSel=_cat;window._miniDecorOpen=true;
   render();viewTop();return}
  miniappApplyCat(_cat);viewTop();return}
 var pg=e.target.closest?e.target.closest("[data-mini-phone-page]"):null;
 if(pg){e.preventDefault();e.stopPropagation();
  window._miniTurnAnim=true;
  window._miniPhonePage=pg.getAttribute("data-mini-phone-page");
  miniPhoneRefresh()}},true);
document.addEventListener("input",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 var ck=e.target.getAttribute&&e.target.getAttribute("data-md-color");
 if(ck){var hx=document.getElementById("md-color-hex-"+ck);
  if(hx)hx.value=e.target.value.toUpperCase()}
 var hk=e.target.getAttribute&&e.target.getAttribute("data-md-color-hex");
 if(hk&&decorColorOk(e.target.value.trim())){
  var cp=document.getElementById("md-color-"+hk);
  if(cp)cp.value=e.target.value.trim().toLowerCase()}
 if(/^(ms-|mp-)/.test(id)){
  window._miniPopupHide=false;
  try{var _sd=ensureMiniDecor();_sd.style=decorStyleFromDom(_sd.style)}catch(e){}
  var pair=id.endsWith("-n")?id.slice(0,-2):id+"-n";
  var pe=document.getElementById(pair);
  if(pe&&e.target.type==="range"||pe&&id.endsWith("-n"))pe.value=e.target.value}
 if(id==="md-banner-title")window._miniLiveBanner=e.target.value.trim();
 if(id==="md-banner-sub")window._miniLiveBannerSub=e.target.value.trim();
 if(id==="md-page-bgcolor"){var _pg=decorCurPage(ensureMiniDecor());
  if(_pg)_pg.bg=e.target.value.toLowerCase()}
 if(/^(md-|mo-name|lot-|ms-|mp-)/.test(id))miniPhoneRefresh()},true);
document.addEventListener("change",function(e){
 if(view!=="miniapp")return;
 var id=e.target&&e.target.id||"";
 if(/^(md-|mo-name|lot-|dp-|ms-|mp-)/.test(id)
  ||e.target.hasAttribute&&e.target.hasAttribute("data-md-cat")){
  miniPhoneRefresh();scheduleMiniAutoPublish()}},true);
document.addEventListener("change",function(e){
 var el=e.target.closest?e.target.closest("[data-mini-feat]"):null;if(!el)return;
 var k=el.getAttribute("data-mini-feat"),on=el.checked;
 var mo=ensureMiniOrder(),d=ensureMiniDecor();
 if(k==="order")mo.enabled=on;
 else if(k==="autoOpen")mo.autoOpen=on;
 else if(k==="payFirst")mo.payFirst=on;
 else if(k==="allowAdd")mo.allowAdd=on;
 else if(k==="allowCall")mo.allowCall=on;
 else if(k==="join"){if(!S.store.tableQr)S.store.tableQr={};S.store.tableQr.memberOn=on}
 else if(k==="lottery")lotteryCfg().enabled=on;
 else if(k==="showMember")d.showMember=on;
 else if(k==="showPromo")d.showPromo=on;
 else return;
 save();render();revealId("miniFeatCard");
 toast("小程序功能已"+(on?"开启":"关闭"))},true);
function vStore(){
 var h="";
 h+='<div class="card" id="storeInfoCard"><h3>店名地址电话</h3><div class="cols">'
  +'<label class="f"><span>店名</span><input id="sys-name" value="'+esc(S.store.name)+'"></label>'
  +'<label class="f"><span>电话</span><input id="sys-phone" value="'+esc(S.store.phone)+'"></label>'
  +'<label class="f"><span>地址</span><input id="sys-addr" value="'+esc(S.store.address)+'"></label>'
  +'</div>'
  +'<div class="row" style="justify-content:flex-end"><button class="btn pri big" data-act="store-save">保存店面信息</button></div></div>';
 ensureDayClose();
 h+='<div class="card" id="dayCloseCard"><h3>日结设置</h3>'
  +'<label class="switch"><input type="checkbox" id="dc-show" '
  +(S.settings.dayCloseShow!==false?"checked":"")
  +'> 显示日结交班入口</label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>日结方式</span><select id="dc-mode">'
  +'<option value="manual"'+(S.settings.dayCloseMode!=="auto"?" selected":"")+'>手动日结</option>'
  +'<option value="auto"'+(S.settings.dayCloseMode==="auto"?" selected":"")+'>自动日结（定时锁定）</option>'
  +'</select></label>'
  +'<label class="f"><span>自动日结时间</span><input id="dc-time" type="time" value="'
  +esc(S.settings.dayCloseTime||"23:30")+'"></label>'
  +'<label class="f"><span>营业日切换时间</span><input id="dc-cutoff" type="time" value="'
  +esc(S.settings.bizDayCutoff||"00:00")+'"></label></div>'
  +'<button class="btn pri big" data-act="dayclose-settings-save">保存日结设置</button>'
  +(dayCloseOf(today())?' <span class="badge b-res">今日已日结锁定 '
    +esc(dayCloseOf(today()).lockedAt)+'</span>':"")
  +'</div>';
 if(!Array.isArray(S.comboCats))S.comboCats=["套餐"];
 h+='<div class="card" id="catCard" style="border:2px solid var(--primary)">'
  +'<div class="row"><h3 style="font-size:20px;margin:0">菜品分类设置（'+S.cats.length+' 个分类）</h3><span class="grow"></span>'
  +(isFastFoodMode()?'<button class="btn pri" data-act="fast-cat-seed">套用快餐分类</button>':"")
  +bulkBtn("cat")+'</div>'
  +S.cats.map(function(c,i){
    var cnt=S.dishes.filter(function(d){return d.cat===c}).length;
    var isCombo=S.comboCats.indexOf(c)>=0;
    return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
     +'<b style="font-size:17px">'+(i+1)+'. '+esc(c)+'</b>'
     +'<span class="muted">'+cnt+' 道菜</span>'
     +(isCombo?'<span class="badge b-free">套餐分类</span>':"")
     +'<input id="cat-name-'+i+'" value="'+esc(c)+'" style="width:130px" aria-label="分类新名称">'
     +'<button class="mini" data-act="cat-rename" data-i="'+i+'">改名</button>'
     +'<button class="mini" data-act="cat-up" data-i="'+i+'"'+(i===0?" disabled":"")+'>↑ 上移</button>'
     +'<button class="mini" data-act="cat-down" data-i="'+i+'"'+(i===S.cats.length-1?" disabled":"")+'>↓ 下移</button>'
     +'<button class="mini'+(isCombo?"":" red")+'" data-act="cat-combo" data-i="'+i+'">'
     +(isCombo?"取消套餐分类":"设为套餐分类")+'</button>'
     +'<button class="mini" data-act="cat-add-dish" data-i="'+i+'">＋ '+(isCombo?"套餐菜品":"菜品")+'</button>'
     +'<span class="grow"></span>'
     +'<button class="mini red" data-act="cat-del" data-i="'+i+'">删除分类</button></div>'}).join("")
  +'<div class="row" style="margin-top:14px"><input id="cat-new" class="grow" placeholder="新分类名，如 时令菜 / 套餐 / 酒水">'
  +'<label class="switch"><input type="checkbox" id="cat-new-combo"> 套餐分类</label>'
  +'<button class="btn pri big" data-act="cat-add">＋ 添加分类</button></div></div>';
 h+='<div class="card" id="dishCard"><h3>菜品设置（'+S.dishes.length+' 道）</h3>'+missingDishImagesHtml()
  +'<div class="row" style="margin-bottom:10px"><button class="btn pri" data-act="dish-add">＋ 新增菜品</button>'
  +'<button class="btn" data-act="batch-price">批量改价</button>'
  +'<span class="muted">价格/会员价点开直接改</span>'
  +'<button class="btn" data-act="batch-soldout">批量沽清/恢复 <small>Ctrl+Shift+S</small></button>'
  +bulkBtn("dish")
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="dish-export">导出菜品</button>'
  +'<button class="btn" data-act="dish-template">下载导入模板</button>'
  +'<label class="btn teal">导入菜品（Excel/CSV）'
  +'<input type="file" id="dish-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label></div>'
  +'<table><tr><th>菜名</th><th>分类</th><th>价格</th><th>会员价</th><th>状态</th><th>操作</th></tr>'
  +S.dishes.map(function(d){return "<tr><td>"+esc(d.name)+(d.weighed?' <span class="badge b-res">称重</span>':"")+(d.combo?' <span class="badge b-free">套餐</span>':"")
   +"</td><td>"+esc(d.cat)+"</td>"
   +'<td><span class="dish-price-edit"><input type="number" class="dish-quick-price" data-id="'+esc(d.id)+'" data-kind="price" min="0" step="0.01" inputmode="decimal" value="'+d.price+'" aria-label="'+esc(d.name)+'价格"></span></td>'
   +'<td><span class="dish-price-edit"><input type="number" class="dish-quick-price" data-id="'+esc(d.id)+'" data-kind="member" min="0" step="0.01" inputmode="decimal" value="'+d.member+'" aria-label="'+esc(d.name)+'会员价"></span></td><td>'
   +(d.soldout?'<span class="badge" style="background:#fee4e2;color:#b42318">沽清</span>':"在售")+"</td><td>"
   +'<button class="mini" data-act="dish-up" data-id="'+d.id+'" aria-label="上移菜品">↑ 上移</button>'
   +'<button class="mini" data-act="dish-down" data-id="'+d.id+'" aria-label="下移菜品">↓ 下移</button>'
   +'<button class="mini" data-act="dish-edit" data-id="'+d.id+'">编辑</button>'
   +'<button class="mini" data-act="dish-soldout" data-id="'+d.id+'">'+(d.soldout?"恢复":"沽清")+"</button>"
   +'<button class="mini red" data-act="dish-del" data-id="'+d.id+'">删除</button></td></tr>'}).join("")+"</table></div>";
 h+=memberPriceHtml();
 if(!isFastFoodMode()){
 h+='<div class="cols"><div class="card"><div class="row"><h3 style="margin:0">饭店区域</h3><span class="grow"></span>'+bulkBtn("area")+'</div>'
  +S.areas.map(function(a,i){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="grow"><b>'+esc(a)
    +'</b> <span class="muted">'+S.tables.filter(function(t){return t.area===a}).length+' 桌</span></span>'
    +'<button class="mini" data-act="area-up" data-i="'+i+'" aria-label="上移区域">↑</button>'
    +'<button class="mini" data-act="area-down" data-i="'+i+'" aria-label="下移区域">↓</button>'
    +'<button class="mini red" data-act="area-del" data-a="'+esc(a)+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:10px"><input id="area-new" placeholder="新区域" class="grow">'
  +'<button class="btn pri" data-act="area-add">添加区域</button></div></div>';
 h+='<div class="card"><div class="row"><h3 style="margin:0">桌台类型</h3><span class="grow"></span>'+bulkBtn("type")+'</div>'
  +S.types.map(function(t,i){return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="font-size:20px">'+t.shape
    +'</span><span class="grow"><b>'+esc(t.name)+'</b> <span class="muted">'+t.seats+"人"+(t.min?" · 低消"+money(t.min):"")+(t.fee?" · 服务费"+money(t.fee):"")+' · '+S.tables.filter(function(x){return x.type===t.name}).length+' 桌</span></span>'
    +'<button class="mini" data-act="type-edit" data-i="'+i+'">编辑</button>'
    +'<button class="mini red" data-act="type-del" data-i="'+i+'">删除</button></div>'}).join("")
  +'<div class="row" style="margin-top:10px"><input id="type-new" placeholder="新类型" class="grow">'
  +'<input id="type-seats" type="number" placeholder="人数" style="width:80px">'
  +'<button class="btn pri" data-act="type-add">添加类型</button></div></div></div>';
 var tbCfg=tbRuleCfg();
 h+='<div class="card" id="tableCard"><h3>桌台设置 · 桌台管理（'+S.tables.length+' 桌）</h3>'
  +'<div class="row" style="margin-bottom:12px"><b>桌台卡进入方式</b>'
  +'<button class="btn'+(tableClickMode()==="single"?" pri":"")+'" data-act="table-click-mode" data-m="single" aria-pressed="'+(tableClickMode()==="single")+'">单击进入</button>'
  +'<button class="btn'+(tableClickMode()==="double"?" pri":"")+'" data-act="table-click-mode" data-m="double" aria-pressed="'+(tableClickMode()==="double")+'">双击进入</button>'
  +'<span class="muted">单击进入：点桌台卡直接进点餐；双击进入：单击只选中（结账/预结单/清台），双击进点餐</span></div>'
  +tableCardSizeHtml()
  +'<div class="row" style="margin-bottom:10px"><b>批量建桌 · 编号规则</b>'
  +'<span class="muted">桌号可避开 4 和 7；单桌桌号在下面列表点「编辑」自定义改。</span>'
  +'<span class="grow"></span>'
  +bulkBtn("table")
  +'<button class="btn" data-act="table-add">＋ 新增桌台（自定义桌号）</button></div>'
  +'<div class="row" style="margin-bottom:6px">'
  +'<label>前缀 <input id="tb-prefix" value="'+esc(tbCfg.prefix)+'" placeholder="如 A / 包间，可空" style="width:130px"></label>'
  +'<label>起始号 <input id="tb-start" type="number" min="0" value="'+tbCfg.start+'" style="width:90px"></label>'
  +'<label>数量 <input id="tb-count" type="number" min="1" max="100" value="'+tbCfg.count+'" style="width:80px"></label>'
  +'<label>位数 <select id="tb-digits">'
  +[[0,"自动（不补零）"],[1,"1 位"],[2,"2 位（01）"],[3,"3 位（001）"],[4,"4 位（0001）"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(tbCfg.digits===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label>跳过规则 <select id="tb-skip">'
  +[["none","不跳过"],["4","跳过含4"],["7","跳过含7"],["47","跳过含4和7"],["custom","自定义跳过数字"]]
   .map(function(o){return '<option value="'+o[0]+'"'+(tbCfg.skip===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +pickChecks("tb-skip-custom","自定义跳过数字",["0","1","2","3","4","5","6","7","8","9","13","44"],tbCfg.custom,true)
  +'<label>区域 <select id="tb-area">'+S.areas.map(function(a){return "<option>"+esc(a)+"</option>"}).join("")+"</select></label>"
  +'<label>类型 <select id="tb-type">'+S.types.map(function(t){return "<option>"+esc(t.name)+"</option>"}).join("")+"</select></label>"
  +'<button class="btn pri big" data-act="table-batch">按预览批量生成桌台</button></div>'
  +'<div class="tb-preview" id="tb-preview">'+tbPreviewHtml(tbCfg)+'</div>'
  +'<table><tr><th>桌号</th><th>区域</th><th>类型</th><th>座位</th><th>状态</th><th>操作</th></tr>'
  +S.tables.map(function(t){return "<tr><td>"+shapeOf(t)+" <b>"+esc(t.name)+"</b></td><td>"+esc(t.area)+"</td><td>"
     +esc(t.type)+"</td><td>"+t.seats+'人桌</td><td>'
     +(t.status==="busy"?'<span class="badge b-busy">营业中</span>':t.status==="reserved"?'<span class="badge b-res">已预订</span>':'<span class="badge b-free">空闲</span>')
     +'</td><td><button class="mini" data-act="table-edit" data-id="'+t.id+'">编辑</button>'
     +'<button class="mini red" data-act="table-del" data-id="'+t.id+'">删除</button></td></tr>'}).join("")+"</table>";
 h+="</div>"; /* 桌码已移入「小程序」模块，桌台设置只留桌台 */
 h+='<div class="card" id="marketCard"><div class="row"><h3 style="margin:0">市别设置</h3><span class="grow"></span>'+bulkBtn("market")+'</div>'
  +'<div id="mk-rows">'+marketList().map(mkRowHtml).join("")+'</div>'
  +'<div class="row" style="margin-bottom:14px"><button class="btn" data-act="market-add">＋ 加一个市别</button>'
  +'<label class="switch"><input type="checkbox" id="mk-market-on"'+(ensurePriceCfg().marketOn?" checked":"")+'> 启用市别价</label>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="market-save">保存市别设置</button></div></div>';}
 h+='<div class="card" id="tempCard"><h3>临时菜设置</h3>'
  +'<label class="switch"><input type="checkbox" id="set-temp" '+(S.settings.tempDish?"checked":"")+'> 允许点菜界面加临时菜</label>'
  +'<h3 style="margin:16px 0 10px">预设临时菜模板</h3>'
  +'<div id="tp-rows">'
  +(tempPresets().length?tempPresets().map(tpRowHtml).join(""):tpRowHtml(null))
  +'</div>'
  +'<div class="row"><button class="btn" data-act="temp-preset-add">＋ 加一个预设</button>'+bulkBtn("temp")
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="temp-settings-save">保存临时菜设置</button></div></div>';
 /* 小程序已独立成模块，不再放店面设置 */
 return h;
}
/* ---------- 批量建桌编号规则：起始号/前缀/位数/跳过含4含7/自定义跳过，生成前预览 ---------- */
function tbRuleCfg(){
 var c=(S.settings&&S.settings.tableNumRule)||{};
 return{prefix:c.prefix||"",start:c.start==null?1:c.start,
  count:c.count||10,digits:c.digits||0,skip:c.skip||"47",custom:c.custom||""}}
function tbReadCfg(){
 if(!document.getElementById("tb-prefix"))return tbRuleCfg();
 return{prefix:$("#tb-prefix").value.trim(),
  start:parseInt($("#tb-start").value,10),
  count:parseInt($("#tb-count").value,10),
  digits:parseInt($("#tb-digits").value,10)||0,
  skip:$("#tb-skip").value,custom:$("#tb-skip-custom").value.trim()}}
function tbSkipTokens(cfg){
 if(cfg.skip==="4")return["4"];
 if(cfg.skip==="7")return["7"];
 if(cfg.skip==="47")return["4","7"];
 if(cfg.skip==="custom")
  return cfg.custom.split(/[,，、\s]+/).filter(function(x){return /^\d+$/.test(x)});
 return[]}
function tbGenNames(cfg){
 var out={names:[],skipRule:[],skipExist:[],error:""};
 if(isNaN(cfg.start)||cfg.start<0){out.error="起始号填 0 或更大的整数，如 1 或 101";return out}
 if(isNaN(cfg.count)||cfg.count<1||cfg.count>100){out.error="数量填 1-100";return out}
 var tokens=tbSkipTokens(cfg);
 if(cfg.skip==="custom"&&!tokens.length){out.error="自定义跳过：勾选要跳过的数字";return out}
 var exist={};S.tables.forEach(function(t){exist[t.name]=1});
 var n=cfg.start,guard=cfg.count*100+2000;
 while(out.names.length<cfg.count&&guard-->0){
  var raw=String(n);
  var num=cfg.digits>0?raw.padStart(cfg.digits,"0"):raw;
  var name=cfg.prefix+num;
  if(tokens.some(function(k){return raw.indexOf(k)>=0}))out.skipRule.push(name);
  else if(exist[name])out.skipExist.push(name);
  else out.names.push(name);
  n++}
 if(out.names.length<cfg.count)
  out.error="跳过规则把号码都跳过了，换个起始号或少跳几个数字";
 return out}
function tbPreviewHtml(cfg){
 var g=tbGenNames(cfg);
 if(g.error)return '<b>编号预览</b>　<span style="color:#d95d00">'+esc(g.error)+'</span>';
 function chips(list,cls){
  return list.slice(0,40).map(function(x){
   return '<span class="tb-chip'+(cls?" "+cls:"")+'">'+esc(x)+'</span>'}).join("")
   +(list.length>40?'<span class="muted">…共 '+list.length+' 个</span>':"")}
 var h='<b>编号预览 · 将生成 '+g.names.length+' 桌</b><br>'+chips(g.names,"");
 if(g.skipRule.length)h+='<br><span class="muted">按规则跳过：</span>'+chips(g.skipRule,"skip");
 if(g.skipExist.length)h+='<br><span class="muted">桌号已存在，自动跳过：</span>'+chips(g.skipExist,"skip");
 h+='<br><span class="muted">生成后营业界面、桌码列表同步这些桌号。</span>';
 return h}
function tbPreviewRefresh(){
 var box=document.getElementById("tb-preview");if(!box)return;
 var cfg=tbReadCfg();
 var cu=document.getElementById("tb-skip-custom");
 if(cu){cu.disabled=cfg.skip!=="custom";cu.style.opacity=cu.disabled?".45":""}
 box.innerHTML=tbPreviewHtml(cfg)}
function tableEditModal(t){
 var isNew=!t;
 if(isNew)t={id:"",name:"",area:S.areas[0]||"大厅",
  type:(S.types[0]||{}).name||"四人桌",seats:(S.types[0]||{}).seats||4};
 showModal("<h2>"+(isNew?"新增桌台 · 自定义桌号":"编辑桌台 · "+esc(t.name))+"</h2>"
 +'<label class="f"><span>桌号（自定义，如 888 / VIP1 / 窗边1）</span>'
 +'<input id="te-name" value="'+esc(t.name)+'" placeholder="填桌号"></label>'
 +(isNew?"":'<p class="muted">改桌号后营业界面、预订、桌码列表同步新桌号；已贴的旧桌码贴纸要按新桌号重新打印。</p>')
 +'<div class="cols"><label class="f"><span>区域</span><select id="te-area">'
 +S.areas.map(function(a){return "<option "+(t.area===a?"selected":"")+">"+esc(a)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>类型</span><select id="te-type">'
 +S.types.map(function(x){return "<option "+(t.type===x.name?"selected":"")+">"+esc(x.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>座位数</span><input id="te-seats" type="number" min="1" value="'+t.seats+'"></label></div>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="'+(isNew?"table-create":"table-save")+'" data-id="'+t.id+'">保存</button></div>');
}
function dishEditModal(d){
 d=d||{name:"",cat:S.cats[0],price:0,member:0};
 window._deImg=d.img||"";
 var isComboCat=(S.comboCats||[]).indexOf(d.cat)>=0;
 showModal("<h2>"+(d.id?"编辑菜品":"新增菜品")
  +(isComboCat?" · 套餐菜品":"")+"</h2>"
 +'<label class="f"><span>菜名</span><input id="de-name" value="'+esc(d.name)+'"></label>'
 +'<div class="cols"><label class="f"><span>分类</span><select id="de-cat">'+S.cats.map(function(c){
    return "<option "+(d.cat===c?"selected":"")+">"+esc(c)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>价格</span><input id="de-price" type="number" min="0" max="999999.99" step="0.01" inputmode="decimal" value="'+d.price+'"></label>'
 +'<label class="f"><span>会员价</span><input id="de-member" type="number" min="0" max="999999.99" step="0.01" inputmode="decimal" value="'+d.member+'"></label>'
 +'<label class="f"><span>成本价（库存·成本卡自动算，未填按售价35%估算）</span><input id="de-cost" type="number" value="'+(d.cost==null?Math.round(d.price*0.35):d.cost)+'"></label>'
 +'<label class="f"><span>口味</span><input id="de-taste" value="'+esc(d.taste||"")+'" placeholder="微辣 / 麻辣 / 清淡"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><input id="de-method" value="'+esc(d.method||"")+'" placeholder="红烧 / 清蒸 / 干锅"></label></div>'
 +'<label class="f"><span>图片（上传或填图片地址）</span>'
 +'<span class="row"><label class="btn">上传图片<input type="file" id="de-img" accept="image/*" style="display:none"></label>'
 +'<img id="de-img-preview" alt="菜品图片预览" src="'+esc(safeQr(d.img)||"")+'" style="'
 +(safeQr(d.img)?"":"display:none;")+'width:96px;height:64px;object-fit:cover;border-radius:10px">'
 +'<input id="de-img-url" class="grow" value="'+esc(d.img&&!safeQr(d.img)?d.img:"")+'" placeholder="https://… 图片地址"></span></label>'
 +'<div class="param-sec">价格参数</div><div class="cols">'
 +'<label class="f"><span>活动价（0=无）</span><input id="de-activity" type="number" min="0" step="0.01" value="'+(d.activityPrice||0)+'"></label>'
 +'<label class="f"><span>活动开始</span><input id="de-act-start" type="date" value="'+esc(d.activityStart||"")+'"></label>'
 +'<label class="f"><span>活动结束</span><input id="de-act-end" type="date" value="'+esc(d.activityEnd||"")+'"></label>'
 +'<label class="f"><span>团购价（0=无）</span><input id="de-group" type="number" min="0" step="0.01" value="'+(d.groupPrice||0)+'"></label>'
 +'<label class="f"><span>规格价·小份</span><input id="de-spec-s" type="number" min="0" step="0.01" value="'+(d.specSmall||0)+'"></label>'
 +'<label class="f"><span>规格价·中份</span><input id="de-spec-m" type="number" min="0" step="0.01" value="'+(d.specMid||0)+'"></label>'
 +'<label class="f"><span>规格价·大份</span><input id="de-spec-l" type="number" min="0" step="0.01" value="'+(d.specLarge||0)+'"></label>'
 +'<label class="f"><span>加料价（元/份）</span><input id="de-addon" type="number" min="0" step="0.01" value="'+(d.addonFee||0)+'"></label>'
 +'<label class="f"><span>打包费（元/份）</span><input id="de-pack" type="number" min="0" step="0.01" value="'+(d.packFee||0)+'"></label>'
 +marketList().map(function(m){
    var mv=(d.marketPrices&&d.marketPrices[m.id]>0)?d.marketPrices[m.id]
     :(d[m.id+"Price"]||0);
    return '<label class="f"><span>'+esc(m.name)+'价（0=同原价）</span>'
     +'<input class="de-market-price" data-mkid="'+esc(m.id)+'" type="number" min="0" step="0.01" value="'+mv+'"></label>'}).join("")
 +'<label class="f"><span>称重会员单价（0=同会员价）</span><input id="de-weighed-member" type="number" min="0" step="0.01" value="'+(d.weighedMember||0)+'"></label>'
 +'<label class="f"><span>最小称重（斤）</span><input id="de-min-weight" type="number" min="0" step="0.1" value="'+(d.minWeight||0)+'"></label>'
 +'<label class="f"><span>单位</span><input id="de-unit" value="'+esc(d.unit||"份")+'" placeholder="份/斤/瓶/个"></label>'
 +'<label class="f"><span>起售数量</span><input id="de-min-qty" type="number" min="1" value="'+(d.minQty||1)+'"></label>'
 +'<label class="f"><span>限购数量（0=不限）</span><input id="de-max-qty" type="number" min="0" value="'+(d.maxQty||0)+'"></label>'
 +'<label class="f"><span>税率（%，0=跟全局）</span><input id="de-tax" type="number" min="0" step="0.5" value="'+(d.taxRate||0)+'"></label>'
 +'<label class="f"><span>档口</span><input id="de-station" value="'+esc(d.station||"")+'" placeholder="热菜/凉菜/面点"></label>'
 +'<label class="f"><span>条码/PLU（称重商品填5位PLU）</span><input id="de-barcode" value="'+esc(d.barcode||"")+'"></label>'
 +'<label class="f"><span>称重条码格式</span><select id="de-weigh-mode">'
 +[["weight","重量（克）"],["amount","金额（分）"]].map(function(o){
    return '<option value="'+o[0]+'"'+((d.weighCodeMode||"weight")===o[0]?" selected":"")+'>'+o[1]+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>临期特价折扣%（0=无，如70=7折）</span><input id="de-near-off" type="number" min="0" max="99" value="'+(d.nearOff||0)+'"></label>'
 +'</div>'
 +'<div class="muted" id="de-margin"></div>'
 +'<div class="param-switches">'
 +'<label class="switch"><input type="checkbox" id="de-discountable" '+(d.discountable!==false?"checked":"")+'> 参与折扣</label>'
 +'<label class="switch"><input type="checkbox" id="de-couponable" '+(d.couponable!==false?"checked":"")+'> 参与优惠券</label>'
 +'<label class="switch"><input type="checkbox" id="de-pointsable" '+(d.pointsable!==false?"checked":"")+'> 参与积分</label>'
 +'<label class="switch"><input type="checkbox" id="de-serviceable" '+(d.serviceable!==false?"checked":"")+'> 参与服务费</label>'
 +'<label class="switch"><input type="checkbox" id="de-simple-deduct" '+(dishSimpleDeductOn(d)?"checked":"")+'> 酒水扣库存（简易档按酒水绑定扣）</label>'
 +'</div>'
 +'<label class="switch"><input type="checkbox" id="de-weighed" '+(d.weighed?"checked":"")+'> 称重计价</label>'
 +'<label class="f"><span>套餐组合方式'+(isComboCat?"（套餐分类必填）":"")+'</span><select id="de-combo-type">'
 +["","固定套餐","自选几选几","多组组合","固定+随机抽选","加价换菜","人数套餐","时段套餐","团购套餐"].map(function(c){
    return "<option "+((d.comboType||(isComboCat?"固定套餐":""))===c?"selected":"")+">"+c+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>套餐内容（固定菜 / 自选规则 / 随机配菜）</span>'
 +'<textarea id="de-combo" rows="3" placeholder="如 固定：招牌水煮鱼+米饭2份；素菜4选2；饮品2选1；可加价换菜">'
 +esc(d.combo||"")+'</textarea></label>'
 +'<label class="f"><span>套餐配菜方式</span><select id="de-combo-side-mode">'
 +[["random","随机配菜（抽1道，可重抽）"],["fixed","固定配菜（指定哪几道，直接带上）"]].map(function(o){
    return '<option value="'+o[0]+'"'+(((d.comboSideMode||"random")===o[0])?" selected":"")+'>'+o[1]+'</option>'}).join("")
 +'</select></label>'
 +multiPickHtml("de-combo-fixed","固定配菜（选固定配菜时生效，可搜索选菜）",
   S.dishes.filter(function(x){return x.id!==d.id&&!x.combo}).map(function(x){return [x.id,x.name,x.cat||"其他"]}),
   d.comboFixed||[],'<input type="hidden" id="de-combo-fixed" value="'+esc((d.comboFixed||[]).join(","))+'">',true)
 +multiPickHtml("de-combo-items","套餐内固定菜品（主菜/饮品等，点开套餐逐道显示，可搜索选菜）",
   S.dishes.filter(function(x){return x.id!==d.id&&!x.combo}).map(function(x){return [x.id,x.name,x.cat||"其他"]}),
   d.comboItems||[],'<input type="hidden" id="de-combo-items" value="'+esc((d.comboItems||[]).join(","))+'">',true)
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="dish-save" data-id="'+(d.id||"")+'">保存</button></div>');
}
/* ---------- 系统设置 ---------- */
/* ---------- 自定义系统：外观颜色形状边框大小背景字体 ---------- */
/* 自定义只一个保存按键（最下面）：主题/字体/流光/表情/文字/音效一次全保存 */
function customSaveAll(){
 ensureCustomText();S.theme.userColor20261219=1;
 Object.assign(S.theme,{primary:$("#th-primary").value,accent:$("#th-accent").value,
  side:$("#th-side").value,bg:$("#th-bg").value,border:$("#th-border").value,
  text:$("#th-text").value,muted:$("#th-muted").value,
  radius:parseInt($("#th-radius").value,10),fontsize:parseInt($("#th-font").value,10),
  borderWidth:parseInt($("#th-border-width").value,10),btnPad:parseInt($("#th-btn-pad").value,10),
  uiFont:$("#th-ui-font").value,
  fontWeight:parseInt($("#th-font-weight").value,10)||600,
  fontStyle:$("#th-font-style").value,
  letterSpacing:parseFloat($("#th-letter-spacing").value)||0,
  fontEffect:$("#th-font-effect").value,
  emojiEffect:$("#th-emoji-effect").value,
  dynFx:$("#th-dyn-fx").checked,shineFx:$("#th-shine-fx").checked,
  tableScroll:$("#th-table-scroll").checked,
  islandShow:{busy:$("#th-island-busy")?$("#th-island-busy").checked:false,
   free:$("#th-island-free")?$("#th-island-free").checked:false,
   reserved:$("#th-island-reserved")?$("#th-island-reserved").checked:false},
  tableNeon:$("#th-table-neon").checked,
  tableNeonColors:{busy:$("#th-neon-busy").value,prebill:$("#th-neon-prebill").value,
   reserved:$("#th-neon-reserved").value,paid:$("#th-neon-paid").value,
   free:($("#th-neon-free")?$("#th-neon-free").value:tableNeonColors().free)},
  tableScrollSpeed:parseInt($("#th-table-scroll-speed").value,10)||12,
  bgOpacity:parseFloat($("#th-bg-opacity").value),bgBlur:parseInt($("#th-bg-blur").value,10),
  glassBlur:parseInt($("#th-glass-blur").value,10),
  glassAlpha:parseInt($("#th-glass-alpha").value,10),
  iconScale:parseInt($("#th-icon-scale").value,10),
  glassBtn:$("#th-glass-btn").checked,glassIcon:$("#th-glass-icon").checked});
 if($("#th-dish-hover-on")){
  var dhCols=[];
  for(var dhi=0;dhi<6;dhi++){var dhEl=$("#th-dish-hover-c"+dhi);
   if(dhEl)dhCols.push(dhEl.value)}
  var dhPrev=dishHoverCfg();
  S.theme.dishHover={on:$("#th-dish-hover-on").checked,
   preset:dhPrev.preset,
   colors:dhPrev.preset==="custom"&&dhCols.length>=2?dhCols:dhPrev.colors}}
 if($("#isl-bg1"))S.theme.islandColors={bg1:$("#isl-bg1").value,bg2:$("#isl-bg2").value,
  text:$("#isl-text").value,dot:$("#isl-dot").value,glow:$("#isl-glow").value};
 if($("#br-font")){if(!S.brand)S.brand={name:"",font:"serif"};S.brand.font=$("#br-font").value;if($("#br-name-size"))S.brand.nameSize=parseInt($("#br-name-size").value,10)||27;if($("#br-name-color")&&(S.brand.nameColor||$("#br-name-color").value!=="#b98a45"))S.brand.nameColor=$("#br-name-color").value}
 if($("#emoji-table-free")){
  var prevTE=S.theme.tableEmoji||{};
  var readTE=function(id,key){var el2=$(id),v=el2?(el2.value||"").trim():"";
   return v||(prevTE[key]==="none"?"none":"")};
  S.theme.tableEmoji={free:readTE("#emoji-table-free","free"),
   busy:readTE("#emoji-table-busy","busy"),
   reserved:readTE("#emoji-table-reserved","reserved"),
   prebill:readTE("#emoji-table-prebill","prebill"),
   paid:readTE("#emoji-table-paid","paid"),
   scroll:readTE("#emoji-table-scroll","scroll")}}
 if($("#txt-brand")){
  var sn2=$("#br-name")?($("#br-name").value||"").trim():"";
  if(sn2)syncBrandStoreName(sn2);
  var bn=($("#txt-brand").value||"").trim();
  if(bn){if(!S.sysBrand)S.sysBrand={name:bn,sub:"收银点餐系统"};
   S.sysBrand.name=bn}
  $$("[data-txt-module]").forEach(function(inp){
   var k=inp.getAttribute("data-txt-module"),v=inp.value.trim();
   var def=(ALL_MODULES.filter(function(m){return m[0]===k})[0]||[])[1];
   if(v&&v!==def)S.customLabels.modules[k]=v;
   else delete S.customLabels.modules[k]});
  $$("[data-txt-btn]").forEach(function(inp){
   var k=inp.getAttribute("data-txt-btn"),v=inp.value.trim();
   var def=(BTN_LABELS.filter(function(b){return b[0]===k})[0]||[])[1];
   if(v&&v!==def)S.customLabels.buttons[k]=v;
   else delete S.customLabels.buttons[k]})}
 if($("#snd-on")){
  var sc=clickSoundCfg();
  sc.on=$("#snd-on").checked;sc.type=$("#snd-type").value;
  sc.volume=(parseInt($("#snd-vol").value,10)||0)/100;
  sc.vibrate=$("#snd-vibrate").checked;
  sc.vibrateLevel=$("#snd-vibrate-level").value}
 applyTheme();applyBrand();save();render();toast("自定义已保存，全界面生效")}
function vCustom(embedded){
 var th=S.theme;
 var presets=[["高级黑金","深邃黑 · 香槟金 · 暖灰底黑金卡片（默认）","#a97c3f","#141519","#F5EFE6","#cdbb92","#b98a45"],
  ["Toss蓝 · iChef橙","韩国Toss蓝灰 · 台湾iChef暖橙","#3182f6","#191f28","#f2f4f6","#e5e8eb","#ff7a1a"],
  ["iChef暖橙","暖橙主色 · 蓝色点缀","#f26d0d","#2b1a10","#fff8f2","#f3e2d3","#3182f6"],
  ["Toss深色","深海军蓝 · 夜间高级","#4d94ff","#0b0f16","#10151d","#26303f","#ff7a1a"],
  ["清新薄荷","薄荷绿 · 干净留白","#00a870","#0f2420","#f2f7f4","#dcebe2","#ff7a1a"],
  ["雾蓝高级灰","雾蓝 · 高级灰","#5b7a99","#16202b","#f2f4f7","#dfe5ec","#e08a3c"],
  ["黑金深色","深邃黑底 · 金色点缀 · 夜间","#c9a86a","#0b0b0d","#101014","#26262c","#c9a86a"]];
 function colorF(id,label,val){return '<label class="f" style="margin:0;flex:1 1 118px;max-width:172px"><span>'+label
  +'</span><input type="color" id="'+id+'" value="'+val+'" aria-label="'+label+'"></label>'}
 function rangeF(id,label,min,max,val,unit){return '<label class="f" style="margin:0;min-width:150px"><span>'
  +label+' <b id="'+id+'-v">'+val+unit+'</b></span><input type="range" id="'+id+'" aria-label="'+label
  +'" min="'+min+'" max="'+max+'"'+(max===1?' step="0.05"':'')+' value="'+val+'"></label>'}
 var h=embedded?""
  :'<div class="sec-title"><b>自定义系统</b></div>';
 h+=brandPersonalHtml();

 h+=(function(){var hc=heroCfg();
  return '<div class="card" id="heroCard"><h3>店名块（营业页店名那块）</h3>'
   +'<label class="switch"><input type="checkbox" id="hero-show" '
   +(hc.show!==false?"checked":"")+'> 显示店名块</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +colorF("hero-bg","背景颜色",hc.bg)
   +colorF("hero-fg","文字颜色",hc.fg)
   +rangeF("hero-scale","大小",50,150,hc.scale,"%")
   +rangeF("hero-w","宽度",40,100,hc.w,"%")
   +'</div>'
   +'<div class="hero" id="heroPreview" style="--hero-bg:'+hc.bg+';--hero-fg:'+hc.fg
   +';--hero-scale:'+(hc.scale/100)+';width:'+hc.w+'%;margin:14px 0 0'
   +(hc.show===false?';display:none':'')+'">'
   +'<div class="h-store">'+storeNameHtml()+'</div>'
   +'<div class="hero-stats"><div><div class="v">0 / '+S.tables.length
   +'</div><div class="l">营业中桌台</div></div></div></div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="hero-reset">恢复默认米色</button></div></div>'})();
 h+=(function(){var tc=todayCfg();
  return '<div class="card" id="todayCard"><h3>今日营业数据（营业页右边）</h3>'
   +'<label class="switch"><input type="checkbox" id="today-show" '
   +(tc.show?"checked":"")+'> 显示今日营业数据</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +colorF("today-bg","背景颜色",tc.bg)
   +colorF("today-fg","文字颜色",tc.fg)
   +rangeF("today-scale","大小",50,150,tc.scale,"%")
   +rangeF("today-w","宽度",220,460,tc.w,"px")
   +'</div>'
   +'<aside class="today-side open" id="todayPreview" style="position:static;max-height:none;overflow:visible;margin-top:14px;--today-bg:'
   +tc.bg+';--today-fg:'+tc.fg+';--today-scale:'+(tc.scale/100)+'">'
   +'<div class="ts-head"><span class="ts-title">今日营业数据</span></div>'
   +'<div class="ts-rev"><span>今日营业额</span><b>0.00</b></div></aside>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="today-reset">恢复默认</button></div></div>'})();
 h+=(function(){var cc=clockCfg();
  return '<div class="card" id="clockCard"><h3>时间（顶栏时钟）</h3>'
   +'<label class="switch"><input type="checkbox" id="clock-show" '
   +(cc.show?"checked":"")+'> 显示时间</label>'
   +'<div class="row" style="margin-top:14px;align-items:flex-end">'
   +colorF("clock-bg","背景颜色",cc.bg)
   +colorF("clock-fg","文字颜色",cc.fg)
   +rangeF("clock-scale","大小",50,160,cc.scale,"%")
   +'</div>'
   +'<div class="row" style="margin-top:12px">'
   +'<button class="btn" data-act="clock-reset">恢复默认</button></div></div>'})();
 h+='<div class="card"><h3>配色方案</h3><div class="preset-row">'
  +presets.map(function(t){
     return '<button class="preset" data-act="theme-preset" data-p="'+t[2]+'" data-s="'+t[3]
      +'" data-b="'+t[4]+'" data-bd="'+t[5]+'" data-a="'+t[6]+'"><span class="sw"><i style="background:'+t[3]
      +'"></i><i style="background:'+t[4]+'"></i><i style="background:'+t[2]+'"></i><i style="background:'+t[6]
      +'"></i></span><b>'+t[0]+"</b></button>"}).join("")+"</div></div>";
 h+='<div class="card"><h3>毛玻璃 / 透明风格（模块 · 按键 · 图标）</h3>'
  +'<div class="row"><span class="muted">风格</span>'
  +[["none","无"],["classic","经典实色"],["frost","毛玻璃"],["clear","透明"]].map(function(o){
     return '<button class="btn'+((th.glassStyle||"frost")===o[0]?" pri":"")
      +'" data-act="theme-glass" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="row" style="margin-top:16px;align-items:flex-end">'
  +rangeF("th-glass-blur","毛玻璃模糊",0,32,th.glassBlur==null?18:th.glassBlur,"px")
  +rangeF("th-glass-alpha","不透明度",20,92,th.glassAlpha==null?58:th.glassAlpha,"%")
  +rangeF("th-icon-scale","图标大小",70,160,th.iconScale==null?100:th.iconScale,"%")
  +'</div><div class="row" style="margin-top:14px"><span class="muted">图标形状</span>'
  +[["square","方形"],["round","圆角"],["circle","圆形"],["capsule","胶囊"]].map(function(o){
     return '<button class="btn'+((th.iconShape||"round")===o[0]?" pri":"")
      +'" data-act="theme-icon-shape" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div>'
  +'<div class="row" style="margin-top:14px"><span class="muted">流畅模式</span>'
  +[["none","无特效"],["auto","自动（低配关动态毛玻璃）"],["fast","超级流畅"],["full","高清特效"]].map(function(o){
     return '<button class="btn'+((th.perfMode||"auto")===o[0]?" pri":"")
      +'" data-act="theme-perf" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div>'
  +'<label class="switch"><input type="checkbox" id="th-glass-btn" '
  +(th.glassBtn!==false?"checked":"")+'> 按键毛玻璃透明</label>'
  +'<label class="switch"><input type="checkbox" id="th-glass-icon" '
  +(th.glassIcon!==false?"checked":"")+'> 图标毛玻璃透明</label>'
  +'<div class="row" style="margin-top:12px"><span class="glass-preview-ic">'+icon("biz")+'</span>'
  +'<span class="btn pri">主按键</span><span class="btn teal">深色按键</span>'
  +'<span class="btn">普通按键</span><span class="badge b-busy">营业中</span>'
  +'<span class="version-chip">版本 '+APP_VERSION+'</span></div></div>';
 h+='<div class="card"><h3>颜色</h3><div class="row" style="align-items:flex-end">'
  +colorF("th-primary","主色",th.primary)
  +colorF("th-accent","强调色",th.accent||"#b98a45")
  +colorF("th-side","横幅深色",th.side)
  +colorF("th-bg","背景颜色",th.bg)
  +colorF("th-border","边框颜色",th.border)
  +colorF("th-text","文字颜色",th.text||"#191b20")
  +colorF("th-muted","次要文字颜色",th.muted||"#7c7769")
  +"</div></div>";
 h+='<div class="card"><h3>形状</h3>'
  +'<div class="row"><span class="muted">形状</span>'
  +[["square","方形"],["round","圆角"],["capsule","胶囊"]].map(function(o){
     return '<button class="btn'+(th.shape===o[0]?" pri":"")+'" data-act="theme-shape" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="row" style="margin-top:16px;align-items:flex-end">'
  +rangeF("th-radius","卡片圆角",0,32,th.radius,"px")
  +rangeF("th-border-width","边框粗细",0,3,th.borderWidth==null?1:th.borderWidth,"px")
  +rangeF("th-btn-pad","按钮大小",5,18,th.btnPad==null?9:th.btnPad,"px")
  +"</div></div>";
 h+=(function(){var dh=dishHoverCfg();
   var pickCols=dh.colors.slice(0,6);
   while(pickCols.length<6)pickCols.push(pickCols[pickCols.length-1]||"#ff3b30");
   return '<div class="card"><h3>菜品卡悬停边框</h3>'
    +'<label class="switch"><input type="checkbox" id="th-dish-hover-on" '
    +(dh.on?"checked":"")+'> 鼠标放到菜品卡上显示细边</label>'
    +'<div class="row" style="margin-top:12px">'
    +DISH_HOVER_PRESETS.map(function(o){
      var on=dh.preset===o[0];
      return '<button class="btn'+(on?" pri":"")
       +'" data-act="dish-hover-preset" data-v="'+o[0]+'" aria-pressed="'+on+'">'
       +'<span style="display:inline-block;width:34px;height:12px;border-radius:6px;vertical-align:-1px;margin-right:6px;background:linear-gradient(90deg,'
       +o[2].join(",")+')"></span>'+o[1]+(on?" · 已选":"")+'</button>'}).join("")
    +'</div>'
    +'<div class="row" style="align-items:flex-end;margin-top:14px">'
    +pickCols.map(function(c,i){
      return colorF("th-dish-hover-c"+i,"自定义颜色"+(i+1),c)}).join("")
    +'</div>'
    +'<div class="row" style="margin-top:14px;align-items:center">'
    +'<div class="dish dish-hover-preview"><b class="dish-name">菜品名称</b>'
    +'<span class="dish-meta">28</span></div>'
    +'<button class="btn" data-act="dish-hover-reset">恢复彩虹</button>'
    +'</div></div>'})();
 h+='<div class="card"><h3>背景壁纸</h3>'
  +'<div class="row"><span class="muted">应用到</span>'
  +[["all","全部界面"],["home","只主界面"],["module","只模块内"]].map(function(o){
     return '<button class="btn'+((th.suiteScope||"all")===o[0]?" pri":"")
      +'" data-act="theme-suite-scope" data-v="'+o[0]+'">'+o[1]+"</button>"}).join("")
  +'</div><div class="suite-row">'
  +Object.keys(BG_SUITES).map(function(id){var c=BG_SUITES[id];
     var on=th.suiteHome===id||th.suiteModule===id||th.suite===id;
     return '<button type="button" class="suite-card'+(on?" on":"")
      +'" data-act="theme-suite" data-v="'+id+'"><i class="suite-prev '+id
      +'"></i><b>'+c.name+'</b><span>'+c.desc+"</span></button>"}).join("")
  +'</div>'+'<div style="margin-top:14px;font-weight:700">壁纸库</div>'+'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:8px">'+EDGE_WALLPAPERS.map(function(w){var on=th.wallpaper===w[0]&&!th.bgImage;return '<button type="button" data-act="theme-wallpaper" data-v="'+w[0]+'" title="'+w[1]+'" aria-label="'+w[1]+'" style="padding:0;overflow:hidden;border-radius:12px;background:#fff;cursor:pointer;border:'+(on?'3px solid var(--primary,#a97c3f)':'1px solid var(--border,#ddd)')+'">'+'<span style="display:block;width:100%;height:84px;background:'+w[2]+'"></span>'+'<span style="display:block;padding:6px 4px;font-size:13px">'+w[1]+(on?' ✓':'')+'</span></button>'}).join("")+'</div>'
  +'<div class="row" style="align-items:flex-end;margin-top:14px">'
  +'<label class="btn">自定义背景图<input type="file" id="th-bgimg" accept="image/*" style="display:none"></label>'
  +rangeF("th-bg-opacity","背景透明度",0,1,th.bgOpacity,"")
  +rangeF("th-bg-blur","背景模糊",0,20,th.bgBlur,"px")
  +'<button class="btn" data-act="theme-bg-clear">清除背景图</button></div>'
  +'</div>';
 ensureCustomText();
 var fxOpts=[["none","无"],["stroke","描边"],["shadow","阴影"],["glow","发光"],["bounce","跳动"]];
 h+='<div class="card"><h3>动态字体（全界面）</h3><div class="cols">'
  +'<label class="f"><span>界面字体样式</span><select id="th-ui-font" aria-label="界面字体">'
  +[["system","宋体（系统默认）"],["pingfang","苹方 PingFang"],["yahei","微软雅黑"],["songti","宋体"],["kaiti","楷体"],["yuanti","圆体"]]
    .map(function(o){return '<option value="'+o[0]+'" '+((th.uiFont||"songti")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>文字样式</span><select id="th-font-style" aria-label="文字样式">'
  +[["normal","正常"],["italic","斜体"]]
    .map(function(o){return '<option value="'+o[0]+'" '+((th.fontStyle||"normal")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>文字特效</span><select id="th-font-effect" aria-label="文字特效">'
  +fxOpts.map(function(o){return '<option value="'+o[0]+'" '+((th.fontEffect||"none")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>表情特效</span><select id="th-emoji-effect" aria-label="表情特效">'
  +fxOpts.map(function(o){return '<option value="'+o[0]+'" '+((th.emojiEffect||"none")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row" style="align-items:flex-end">'
  +rangeF("th-font","字体大小",12,21,th.fontsize||15,"px")
  +'<label class="f" style="margin:0;min-width:150px"><span>字体粗细 <b id="th-font-weight-v">'
  +(th.fontWeight||600)+'</b></span><input type="range" id="th-font-weight" aria-label="字体粗细" min="300" max="800" step="50" value="'+(th.fontWeight||600)+'"></label>'
  +'<label class="f" style="margin:0;min-width:150px"><span>字间距 <b id="th-letter-spacing-v">'
  +(th.letterSpacing==null?0.01:th.letterSpacing)+'</b></span><input type="range" id="th-letter-spacing" aria-label="字间距" min="-0.02" max="0.12" step="0.01" value="'+(th.letterSpacing==null?0.01:th.letterSpacing)+'"></label>'
  +'</div>'
  +'<label class="switch" style="margin-top:12px"><input type="checkbox" id="th-dyn-fx" '
  +(th.dynFx!==false?"checked":"")
  +'> 动态效果（跳动/发光/桌台动画/滚动，关了恢复静态省电）</label>'
  +'<label class="switch" style="margin-top:12px"><input type="checkbox" id="th-shine-fx" '
  +(th.shineFx!==false?"checked":"")
  +'> 文字流光发光特效（抖音风）</label>'
  +'<p id="thFontPreview" style="font-size:19px;margin:14px 0 2px">'+storeNameHtml()
  +' · 今日实收 <span class="money">12,860</span> · A1桌</p></div>';
 var curGlow=th.glowStyle||"default";
 h+='<div class="card"><h3>发光特效 · 36种</h3>'
  +'<p class="muted" style="margin-top:0">点一种立刻全界面生效：店名、标题、营业额、模块名一起发光，自动保存。</p>'
  +'<div class="glow-grid">'
  +[["off","无","none","#f5f1e6","#f5f1e6"],
    ["default","默认流光（抖音风）","flow","#fff6dd","#ffd76a"]].concat(GLOW_STYLES).map(function(g){
     return '<button class="glow-pick gp-'+g[2]+(curGlow===g[0]?" on":"")
      +'" data-act="glow-pick" data-v="'+g[0]+'" aria-pressed="'+(curGlow===g[0])
      +'" style="--ga:'+g[3]+';--gb:'+g[4]+';--glow-a:'+g[3]+';--glow-b:'+g[4]+'">'
      +'<span class="gp-sample">点食成金 12860</span>'
      +'<span class="gp-name">'+g[1]+(curGlow===g[0]?" · 已选":"")+'</span></button>'}).join("")
  +'</div></div>';
 var curCat=th.catMode||"auto";
 h+='<div class="card"><h3>'+esc(assistantName())
  +(curCat==="off"?' <button class="btn pri" data-act="cat-mode" data-v="auto">打开小助手</button>':"")
  +'</h3>'
  +'<p class="muted" style="margin-top:0">右下角'+esc(assistantName())+'：自动活动休息轮换，或一直活动、一直休息，也可以关掉。点它问问题，名字可以自己改。</p>'
  +'<div class="row" style="margin-bottom:12px;align-items:end"><label class="f" style="margin:0"><span>助手名字</span>'
  +'<input id="assistant-name-custom" maxlength="12" value="'+esc(assistantName())+'" placeholder="小助手" aria-label="助手名字"></label>'
  +'<button class="btn pri" data-act="assistant-name-save" data-v="custom">保存名字</button>'
  +'<button class="btn" data-act="assistant-name-reset" data-v="custom">恢复小助手</button></div>'
  +'<div class="muted" style="margin:2px 0 8px">小助手动物</div>'
  +'<div class="animal-grid">'
  +ASSIST_ANIMALS.map(function(a){var on=assistantAnimalId()===a[0];
     return '<button class="animal-pick'+(on?" on":"")
      +'" data-act="assistant-animal" data-v="'+a[0]+'" aria-pressed="'+on+'">'
      +assistantAnimalSvg(a[0])
      +'<b>'+a[1]+(on?" · 已选":"")+'</b></button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin-bottom:12px"><span class="muted">溜达</span>'
  +[["on","溜达开"],["off","溜达关"]]
   .map(function(o){var on=(th.catWander===true)===(o[0]==="on");
     return '<button class="btn'+(on?" pri":"")
     +'" data-act="cat-wander" data-v="'+o[0]+'" aria-pressed="'+on+'">'
     +o[1]+(on?" · 已选":"")+'</button>'}).join("")
  +'<span class="muted">沿界面边缘走动、停下休息转身，不挡关键按钮；拖动后歇一会再溜达</span></div>'
  +'<div class="row">'
  +[["auto","自动（活动+休息）"],["active","一直活动"],["rest","一直休息"],["off","关闭"]]
   .map(function(o){return '<button class="btn'+(curCat===o[0]?" pri":"")
     +'" data-act="cat-mode" data-v="'+o[0]+'" aria-pressed="'+(curCat===o[0])+'">'
     +o[1]+(curCat===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div>'
  +voicePanelHtml()
  +'</div>';
 var curOutfit=th.animalOutfit||"none";
 h+='<div class="card"><h3>表情</h3>'
  +'<p class="muted" style="margin-top:0">给桌台动物表情和'+esc(assistantName())+'戴配饰，默认不戴，点一种立刻穿上，自动保存。</p>'
  +'<div class="outfit-grid">'
  +ANIMAL_OUTFITS.map(function(o){
     var prev=["🐇","🐈","🐕"].map(function(a){
       return dressedAnimalHtml(a,"",o[0])}).join(" ");
     return '<button class="outfit-pick'+(curOutfit===o[0]?" on":"")
      +'" data-act="outfit-pick" data-v="'+o[0]+'" aria-pressed="'+(curOutfit===o[0])+'">'
      +'<span class="of-animals">'+prev+'</span>'
      +'<b>'+o[1]+(curOutfit===o[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div>';
 var EMOJIS=EMOJI_ICON_PICK;
 h+=''
  +'<p class="muted" style="margin-top:0">店名表情：<b style="font-size:20px">'
  +(th.storeEmoji?'<span class="emo">'+esc(th.storeEmoji)+'</span>':"无")+'</b></p>'
  +'<div class="emoji-grid">'
  +EMOJIS.map(function(e){return '<button data-act="emoji-store" data-v="'+e+'" class="'
    +(th.storeEmoji===e?"on":"")+'" aria-label="店名表情 '+e+'"><span class="emo">'+e+'</span></button>'}).join("")
  +'<button data-act="emoji-store" data-v="" aria-label="去掉店名表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><input id="emoji-store-custom" placeholder="自己输入表情，如 🦞" style="width:190px" aria-label="自定义店名表情">'
  +'<button class="btn" data-act="emoji-store-custom">用这个表情</button></div>'
  +'<div class="cols" style="margin-top:16px"><label class="f"><span>选模块</span>'
  +'<select id="emoji-module" aria-label="选模块">'
  +ALL_MODULES.map(function(m){return '<option value="'+m[0]+'" '
    +((window._emojiModule||"biz")===m[0]?"selected":"")+">"
    +esc(moduleLabel(m[0],m[1]))
    +(th.moduleEmoji[m[0]]?" "+esc(th.moduleEmoji[m[0]]):"")+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>自定义表情</span><input id="emoji-module-custom" placeholder="自己输入表情" aria-label="自定义模块表情"></label></div>'
  +'<div class="emoji-grid">'
  +EMOJIS.map(function(e){return '<button data-act="emoji-module" data-v="'+e+'" aria-label="模块表情 '+e+'"><span class="emo">'+e+'</span></button>'}).join("")
  +'<button data-act="emoji-module" data-v="" aria-label="去掉模块表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><button class="btn" data-act="emoji-module-custom">用自定义表情</button>'
  +'<button class="btn" data-act="emoji-clear-all">清除全部表情</button></div>'
  +'<h3 style="margin-top:20px">桌台动态表情</h3>'
  +TABLE_EMOJI_ROWS.map(function(row){
    var key=row[0],label=row[1],cur=(th.tableEmoji||{})[key]||"";
    var curHtml=cur==="none"?'<span class="tbl-emoji-cur none">无</span>'
     :'<span class="tbl-emoji-cur"><span class="emo">'
      +esc(key==="scroll"?(cur||tableEmojiRaw("busy")):tableEmojiRaw(key))
      +"</span></span>";
    return '<div class="tbl-emoji-row"><div class="tbl-emoji-head"><b>'+label+"</b>"
     +curHtml
     +'<input id="emoji-table-'+key+'" value="'+esc(cur==="none"?"":cur)
     +'" placeholder="自己输入表情" aria-label="'+label+'">'
     +(key==="scroll"?'<span class="muted">不选就跟随营业中表情</span>':"")
     +'</div><div class="emoji-grid tbl-emoji-grid">'
     +row[2].map(function(e){
       return '<button data-act="emoji-table-pick" data-st="'+key+'" data-v="'+e
        +'" class="'+(cur===e?"on":"")+'" aria-label="'+label+" "+e
        +'"><span class="emo">'+e+"</span></button>"}).join("")
     +(key==="scroll"
       ?'<button data-act="emoji-table-pick" data-st="scroll" data-v="" class="tbl-emoji-txt'
        +(cur===""?" on":"")+'">跟随营业中</button>':"")
     +'<button data-act="emoji-table-pick" data-st="'+key+'" data-v="none" class="tbl-emoji-txt'
     +(cur==="none"?" on":"")+'" aria-label="去掉'+label+'">无</button>'
     +"</div></div>"}).join("")
  +'</div>'
  +'<div class="card" id="islandCard"><h3>灵动岛</h3>'
  +(function(){
     var pv="会员 张先生 138****8888 · 3人 · 18:05开台 · 已用32分钟";
     return '<div class="tbl-preview"><div class="tp-title">桌台动态预览</div>'
      +'<div class="tp-badges"><span>'+tableStatusEmoji("free")
      +'<span class="badge b-free">空闲</span></span>'
      +'<span>'+tableStatusEmoji("busy")
      +'<span class="badge b-busy">营业中</span></span>'
      +'<span>'+tableStatusEmoji("reserved")
      +'<span class="badge b-res">已预订</span></span></div>'
      +tableIslandHtml(pv,"busy")
      +"</div>"})()
  +'<label class="switch" style="margin-top:14px"><input type="checkbox" id="th-table-scroll" '
  +(th.tableScroll===true?"checked":"")
  +'> 桌台灵动岛总开关（关了全部桌台都不显示灵动岛）</label>'
  +'<div class="row" style="margin-top:6px">'
  +[["busy","开台后显示灵动岛（会员名 / 电话 / 开台时间）"],
     ["free","空闲显示灵动岛（空闲）"],
     ["reserved","已预订显示灵动岛（空闲 · 已预订）"]].map(function(o){
     return '<label class="switch"><input type="checkbox" id="th-island-'+o[0]+'" '
      +(islandShowCfg()[o[0]]?"checked":"")+'> '+o[1]+'</label>'}).join("")
  +'</div><p class="muted">每个状态单独开关，改了立刻生效：关掉灵动岛，桌台信息改普通文字显示在桌台卡上；空闲桌显示「空闲」，已预订没开台显示「空闲 · 已预订」，点开看预订信息和预点菜品。</p>'
  +'<label class="f" style="max-width:320px"><span>滚动速度（越小越快） <b id="th-table-scroll-speed-v">'
  +(th.tableScrollSpeed||12)+'</b></span>'
  +'<input type="range" id="th-table-scroll-speed" aria-label="滚动速度" min="4" max="30" step="1" value="'
  +(th.tableScrollSpeed||12)+'"></label>'
  +'<h3 style="margin-top:20px">灵动岛颜色模式</h3>'
  +'<div class="isl-modes">'
  +ISLAND_MODES.map(function(m){
     var c=m[0]==="custom"?islandCustomColors():m[2];
     var cap=m[0]==="rainbow"
      ?'background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff);color:#fff'
      :m[0]==="aurora"
      ?'background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff);color:#fff'
      :'background:linear-gradient(180deg,'+c.bg1+','+c.bg2+');color:'+c.text
       +';box-shadow:0 0 12px '+c.glow;
     var dotC=m[0]==="status"?"#ff5a1f":c.dot;
     return '<button class="isl-mode'+((th.islandMode||"classic")===m[0]?" on":"")
      +'" data-act="island-mode" data-v="'+m[0]+'" aria-pressed="'
      +((th.islandMode||"classic")===m[0])+'">'
      +'<span class="isl-cap" style="'+cap+'"><i style="background:'+dotC
      +';box-shadow:0 0 8px '+dotC+'"></i>会员 张先生 · A1桌</span>'
      +'<b>'+m[1]+((th.islandMode||"classic")===m[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div>'
  +(function(){var ic=islandCustomColors();
     return '<div class="row" style="align-items:flex-end;margin-top:14px">'
      +colorF("isl-bg1","灵动岛背景上色",ic.bg1)
      +colorF("isl-bg2","灵动岛背景下色",ic.bg2)
      +colorF("isl-text","灵动岛文字颜色",ic.text)
      +colorF("isl-dot","灵动岛圆点颜色",ic.dot)
      +colorF("isl-glow","灵动岛发光颜色",ic.glow)
      +'</div><p class="muted">改任意一个颜色，自动切到「自定义颜色」，灵动岛立刻变色。</p>'})()
  +'<div class="isl-preview">'
  +[["busy","营业中 · 会员 张先生 138****8888 · 已用32分钟"],
    ["free","空闲"],
    ["reserved","空闲 · 已预订"],
    ["prebill","已打预结单 · A2桌 386"],
    ["paid","已结账 · A4桌 520"]].map(function(o){
     return '<div class="tbl-scroll island-'+o[0]+'"><span class="island-dot" aria-hidden="true"></span>'
      +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
      +'<span class="isl-copy">'+o[1]+'</span>'
      +'<span class="isl-copy" aria-hidden="true">'+o[1]+'</span>'
      +'</span></span></div>'}).join("")
  +'</div>'
  +'</div>'
  +'<div class="card" id="tableCardBgCard"><h3>桌台卡</h3>'
  +'<h3 style="margin-top:4px">桌台整个霓虹</h3>'
  +'<label class="switch"><input type="checkbox" id="th-table-neon" '
  +(th.tableNeon!==false?"checked":"")
  +'> 桌台整个霓虹发光（整张卡发光呼吸 + 边缘流光滚动；开台 / 已打预结单 / 预订 / 结账完各一色，空闲不显示霓虹特效，桌台小动物跳动）</label>'
  +'<div class="row" style="align-items:flex-end;margin-top:10px">'
  +colorF("th-neon-free","空闲颜色",tableNeonColors().free)
  +colorF("th-neon-busy","开台颜色",tableNeonColors().busy)
  +colorF("th-neon-prebill","已打预结单颜色",tableNeonColors().prebill)
  +colorF("th-neon-reserved","预订颜色",tableNeonColors().reserved)
  +colorF("th-neon-paid","结账完颜色",tableNeonColors().paid)
  +'</div>'
  +'<h3 style="margin-top:20px">桌台卡背景（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">空闲 / 已开台 / 预结单 / 预订 / 已结账各选一种：彩虹是整卡流光，单色是纯单色平铺、不滚动不发光，无是素卡。点选立刻生效并保存，选单色颜色会自动切到单色。</p>'
  +'<div class="row" style="margin:10px 0"><button class="btn" data-act="tbl-bg-all" data-v="rainbow">全部彩虹</button>'
  +'<button class="btn" data-act="tbl-bg-all" data-v="solid">全部单色</button>'
  +'<button class="btn" data-act="tbl-border-all" data-v="rainbow">全部彩虹边</button>'
  +'<button class="btn" data-act="tbl-border-all" data-v="solid">全部颜色边</button></div>'
  +[["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]
   .map(function(st){var cfg=tableBgCfg()[st[0]];
    return '<div class="tblbg-row"><b>'+st[1]+'</b>'
     +[["rainbow","彩虹"],["solid","单色"],["none","无"]].map(function(o){
       return '<button class="btn'+(cfg.mode===o[0]?" pri":"")
        +'" data-act="tbl-bg-mode" data-k="'+st[0]+'" data-v="'+o[0]
        +'" aria-pressed="'+(cfg.mode===o[0])+'">'+o[1]
        +(cfg.mode===o[0]?" · 已选":"")+'</button>'}).join("")
     +'<label class="muted">单色颜色 <input type="color" id="th-tblbg-'+st[0]
     +'" value="'+cfg.color+'" aria-label="'+st[1]+'单色颜色"></label></div>'}).join("")
  +'<h3 style="margin-top:20px">桌台边框（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">颜色边是状态色宽边一圈（开台橙红、预结粉、预订蓝、结账绿），彩虹边是七彩流光宽边一圈，无是不显示边框；和背景的彩虹/单色/无分开选，两种都保留。</p>'
  +[["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]
   .map(function(st){var bm=tableBorderCfg()[st[0]];
    return '<div class="tblbg-row"><b>'+st[1]+'</b>'
     +[["rainbow","彩虹边"],["solid","颜色边"],["none","无边"]].map(function(o){
       return '<button class="btn'+(bm===o[0]?" pri":"")
        +'" data-act="tbl-border-mode" data-k="'+st[0]+'" data-v="'+o[0]
        +'" aria-pressed="'+(bm===o[0])+'">'+o[1]
        +(bm===o[0]?" · 已选":"")+'</button>'}).join("")+'</div>'}).join("")
  +'<div class="neon-preview">'
  +[["busy","A1","营业中","b-busy"],["prebill","A2","已打预结单","b-prebill"],
    ["reserved","A3","已预订","b-res"],["paid","A4","已结账","b-paid"],
    ["free","A5","空闲","b-free"]]
   .map(function(o){return '<div class="table-card neon-'+o[0]+'"><b>'+o[1]+'</b> '
    +tableStatusEmoji(o[0])+'<span class="badge '+o[3]+'">'+o[2]+"</span></div>"}).join("")
  +'</div></div>';
 h+=(function(){var c=tableLayoutCfg();
   function btn(k,v,label,on){return '<button class="btn'+(on?" pri":"")
    +'" data-act="tbl-layout" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+!!on+'">'
    +label+(on?" · 已选":"")+'</button>'}
   return '<div class="card"><h3>桌台卡排列</h3>'
    +'<div class="row" style="align-items:center"><b>排列方向</b>'
    +btn("dir","row","横排",c.dir==="row")+btn("dir","col","纵排",c.dir==="col")+'</div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>横排每行数量</b>'
    +'<input type="number" min="0" max="20" step="1" inputmode="numeric" '
    +'data-tbl-layout-num="cols" value="'+(c.cols||"")+'" placeholder="自动" '
    +'aria-label="横排每行数量" style="width:110px"><span>个</span></div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>纵排每列数量</b>'
    +'<input type="number" min="0" max="20" step="1" inputmode="numeric" '
    +'data-tbl-layout-num="rows" value="'+(c.rows||"")+'" placeholder="自动" '
    +'aria-label="纵排每列数量" style="width:110px"><span>个</span></div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>卡片大小</b>'
    +btn("size","s","小",c.size==="s")+btn("size","m","中",c.size==="m")
    +btn("size","l","大",c.size==="l")+btn("size","xl","特大",c.size==="xl")
    +'</div>'+tableCardSizeHtml()+'</div>'})()
  +nameBgHtml();

 h+='<div class="card"><h3>桌台显示信息</h3>' 
  +tableFieldsCfg().map(function(f){
    return '<div class="tbl-field-row">'
     +'<button class="btn" data-act="tbl-field-up" data-k="'+f.k+'" aria-label="上移'+esc(f.label)+'">↑</button>'
     +'<button class="btn" data-act="tbl-field-down" data-k="'+f.k+'" aria-label="下移'+esc(f.label)+'">↓</button>'
     +'<label class="switch" style="padding:0"><input type="checkbox" data-tbl-field-on="'+f.k+'"'
     +(f.on?" checked":"")+' aria-label="显示'+esc(f.label)+'"></label>'
     +'<input type="text" data-tbl-field-label="'+f.k+'" value="'+esc(f.label)+'" aria-label="字段名称">'
     +'</div>'}).join("")
  +'<div class="table-card busy" style="max-width:340px;margin-top:16px">'
  +tableFieldsHtml({name:"A1",status:"busy",seats:6,type:"卡座",area:"大厅",people:3,
     waiter:"小王",openedAt:"18:05",deposit:100,
     memberId:S.members[0]?S.members[0].id:"",order:[]},null,{amountText:"128.00"})
  +'</div></div>';
 var snd=clickSoundCfg();
 h+='<div class="card"><h3>点击音效</h3>'
  +'<label class="switch"><input type="checkbox" id="snd-on" '
  +(snd.on?"checked":"")+'> 开启点击音效</label>'
  +'<label class="switch"><input type="checkbox" id="snd-vibrate" '
  +(snd.vibrate!==false?"checked":"")+'> 点击震动感</label>'
  +'<label class="f" style="max-width:240px"><span>震动强度</span>'
  +'<select id="snd-vibrate-level" aria-label="震动强度">'
  +[["weak","弱"],["mid","中"],["strong","强"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((snd.vibrateLevel||"mid")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>音效种类</span><select id="snd-type" aria-label="音效种类">'
  +[["none","无"],["crisp","清脆"],["coin","金币"],["cashier","收银"],["bell","铃声"],
    ["sweet","甜美"],["game","游戏"],["soft","柔和"],["electronic","电子"],["wood","木鱼"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((snd.type||"crisp")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>音量 <b id="snd-vol-v">'
  +Math.round((snd.volume==null?0.6:snd.volume)*100)+'%</b></span>'
  +'<input type="range" id="snd-vol" aria-label="音效音量" min="0" max="100" step="5" value="'
  +Math.round((snd.volume==null?0.6:snd.volume)*100)+'"></label></div>'
  +'<div class="row"><button class="btn" data-act="sound-test-dish">试听点菜音</button>'
  +'<button class="btn" data-act="sound-test-pay">试听结账音</button>'
  +'<button class="btn" data-act="sound-test-click">试听点击音</button></div>'
  +'<h3 style="margin-top:20px">自定义上传音频</h3>'
  +[["dish","点菜音"],["pay","结账音"],["click","点击音"]].map(function(k){
     var cu=snd.custom&&snd.custom[k[0]];
     return '<div class="row" style="margin:8px 0"><span style="min-width:64px"><b>'+k[1]+'</b></span>'
      +'<label class="btn">上传音频<input type="file" accept="audio/*" data-sound-upload="'+k[0]
      +'" style="display:none" aria-label="上传'+k[1]+'"></label>'
      +'<span class="muted">'+(cu&&cu.name?esc(cu.name):"未上传，用内置音效")+'</span>'
      +(cu?'<button class="btn" data-act="sound-clear-custom" data-k="'+k[0]+'">清除</button>':"")
      +(window._recordingKind===k[0]
       ?'<button class="btn danger" data-act="sound-record-stop">停止录制</button>'
       :'<button class="btn" data-act="sound-record" data-k="'+k[0]+'">录音</button>')
      +'</div>'}).join("")
  +'<p class="muted">上传后点上面的试听；单个音频不超过 1.5MB。</p></div>';
 h+='<div class="card"><h3>磁贴布局（模块 · 按键 · 图标）</h3>'
  +'<p class="muted" style="margin-top:0">模块磁贴可拖动移动、放大缩小、前移后移组合排列；每个磁贴的图标可单独放大缩小，布局保存在本机。</p>'
  +'<div class="row"><button class="btn pri big" data-act="tile-edit-home">编辑磁贴布局</button>'
  +'<button class="btn big" data-act="tile-reset">恢复默认布局</button></div>'
  +'<div class="row" style="margin-top:10px"><button class="btn pri big" data-act="top-edit">编辑顶部菜单</button>'
  +'<button class="btn big" data-act="top-reset">恢复顶部菜单默认</button></div></div>';
 h+='<div class="row" style="margin-top:20px"><button class="btn pri big" data-act="theme-save" style="flex:1;min-height:66px;font-size:21px;font-weight:850;letter-spacing:.08em">保存</button>'
  +'<button class="btn big" data-act="theme-reset">恢复默认</button></div>';
 return h;
}
