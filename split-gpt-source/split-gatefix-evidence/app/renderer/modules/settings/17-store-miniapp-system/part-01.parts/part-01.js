/* split-deep2: modules/settings/17-store-miniapp-system.js 第2-775行 (part 1/4), 须按 loader 顺序加载, 函数体逐字未改 */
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
