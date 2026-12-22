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
function __fsc105278(__fsL105277){
__fsL105277.m=(mini2Ensure());__fsL105277.cfg=(__fsL105277.m.cfg[__fsL105277.m.cur]||{});
__fsL105277.item=(MINI2_ITEMS.filter(function(x){return x[1]===__fsL105277.m.cur})[0]);
__fsL105277.title=(__fsL105277.cfg["分享标题"]||__fsL105277.cfg["首页标题"]||__fsL105277.cfg["页面标题"]
  ||__fsL105277.cfg["会员中心标题"]||__fsL105277.cfg["排队标题"]||__fsL105277.cfg["活动名称"]
  ||(__fsL105277.item?__fsL105277.item[0]:"小程序"));
__fsL105277.color=(__fsL105277.cfg["主题色"]||__fsL105277.m.decor.theme||"#a97c3f");
__fsL105277.bg=(__fsL105277.cfg["背景色"]||"#fff8ec");
}
function __fsc105279(__fsL105277){
if(__fsL105277.m.cur==="transfer"){
  __fsL105277.t=(__fsL105277.m.cfg.transfer||{});
  __fsL105277.pos=(__fsL105277.t.pos==="居中"?"center":"flex-end");
  return {__r:1,v:('<div class="mini2-phone" style="background:'
   +(safeQr(__fsL105277.t.bgImg)?"url("+safeQr(__fsL105277.t.bgImg)+") center/cover":"linear-gradient(160deg,#2b2110,#141519)")
   +'"><div class="mini2-trans" style="justify-content:'+__fsL105277.pos+'">'
   +(__fsL105277.t.showLogo==="显示"?'<div class="mini2-logo">点</div>':"")
   +'<div style="color:'+esc(__fsL105277.t.tableColor||"#ffffff")+";font-size:"
   +(__fsL105277.t.tableSize||34)+'px;font-weight:900">'+esc(__fsL105277.t.table||"A1桌")+"</div>"
   +'<div style="color:'+esc(__fsL105277.t.storeColor||"#ffffff")+";font-size:"
   +(__fsL105277.t.storeSize||18)+'px">'+esc(__fsL105277.t.store||S.store.name)+"</div>"
   +(__fsL105277.t.mainEvent?'<button class="mini2-evbtn">'+esc(__fsL105277.t.mainEvent)+"</button>":"")
   +(__fsL105277.t.subEvent?'<button class="mini2-evbtn sub">'+esc(__fsL105277.t.subEvent)+"</button>":"")
   +"</div></div>")};}
if(__fsL105277.m.cur==="decor"){
  __fsL105277.d=(__fsL105277.m.decor);
  return {__r:1,v:('<div class="mini2-phone" style="background:'+esc(__fsL105277.d.bg)+'">'
   +'<div class="mini2-head" style="background:'+esc(__fsL105277.d.theme)+'">'
   +(__fsL105277.d.logo?'<img src="'+esc(__fsL105277.d.logo)+'" style="width:26px;height:26px;border-radius:6px">':"")
   +"<b>"+esc(__fsL105277.d.title||S.store.name)+"</b></div>"
   +__fsL105277.d.comps.filter(function(c){return c.show}).map(function(c,i){
     return '<div class="mini2-comp'+(window._mini2Sel===c.id?" sel":"")
      +'" data-act="mini2-comp-pick" data-id="'+c.id+'"><span>'
      +esc(c.type)+'</span><b>'+esc(c.title||c.type)+"</b></div>"}).join("")
   +'<div class="mini2-tabbar">'+__fsL105277.m.tabbar.filter(function(t){return !t.hide})
     .map(function(t){return "<span>"+esc(t.icon)+" "+esc(t.name)+"</span>"}).join("")
   +"</div></div>")};}
return {__r:1,v:('<div class="mini2-phone" style="background:'+esc(__fsL105277.bg)+'">'
  +'<div class="mini2-head" style="background:'+esc(__fsL105277.color)+'"><b>'
  +esc(S.store.name)+"</b></div>"
  +'<div class="mini2-comp"><span>'+esc(__fsL105277.item?__fsL105277.item[0]:"")+"</span><b>"
  +esc(__fsL105277.title)+"</b></div>"
  +(__fsL105277.cfg.img?'<img src="'+esc(__fsL105277.cfg.img)+'" style="width:100%;border-radius:10px">':"")
  +'<div class="mini2-comp"><span>点餐</span><b>扫码点餐</b></div>'
  +'<div class="mini2-tabbar">'+__fsL105277.m.tabbar.filter(function(t){return !t.hide})
    .map(function(t){return "<span>"+esc(t.icon)+" "+esc(t.name)+"</span>"}).join("")
  +"</div></div>")};
}
function mini2PreviewHtml(){var __fsL105277={__this:this,__args:arguments};var __hs=[__fsc105278,__fsc105279];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105277);if(__o&&__o.__r)return __o.v}}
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
function __fsc105281(__fsL105280){
__fsL105280.t=(__fsL105280.m.cfg.transfer||{});
return {__r:1,v:('<h3>小程序中转页配置</h3><b>基础设置</b>'
   +'<div class="mp-form"><label class="f"><span>所属来源</span><select id="m2-tr-src">'
   +["点食成金小程序","公众号菜单","桌码扫码","分享链接"].map(function(o){
     return "<option"+(o===__fsL105280.t.src?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label><label class="f"><span>内容位置</span><select id="m2-tr-pos">'
   +["居中","居底"].map(function(o){
     return "<option"+(o===(__fsL105280.t.pos||"居底")?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label><label class="f"><span>选择模板</span><select id="m2-tr-tpl">'
   +["黑金中转","招牌大图","简约白"].map(function(o){
     return "<option"+(o===__fsL105280.t.tpl?" selected":"")+">"+o+"</option>"}).join("")
   +"</select></label></div><b>背景与文字样式</b>"
   +'<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0">'
   +'<label class="btn pri">上传背景图（必填）<input type="file" id="mini2-bg-file" accept=".jpg,.jpeg,.png" style="display:none"></label>'
   +'<span class="muted">限1024KB，建议750*1700，jpg/png</span></div>'
   +(__fsL105280.t.bgImg?'<img src="'+esc(safeQr(__fsL105280.t.bgImg))+'" style="max-width:140px;border-radius:8px">'
     +'<button class="mini red" data-act="mini2-bg-del">删除背景图</button>':"")
   +'<div class="mp-form"><label class="f"><span>显示logo</span><select id="m2-tr-logo">'
   +["显示","不显示"].map(function(o){
     return "<option"+(o===(__fsL105280.t.showLogo||"不显示")?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label><label class="f"><span>桌台文字</span><input id="m2-tr-table" value="'
   +esc(__fsL105280.t.table||"A1桌")+'"></label>'
   +'<label class="f"><span>桌台颜色</span><input id="m2-tr-tcolor" type="color" value="'
   +esc(__fsL105280.t.tableColor||"#ffffff")+'"></label>'
   +'<label class="f"><span>桌台字号</span><input id="m2-tr-tsize" type="number" value="'
   +(__fsL105280.t.tableSize||34)+'"></label>'
   +'<label class="f"><span>门店文字</span><input id="m2-tr-store" value="'
   +esc(__fsL105280.t.store||S.store.name)+'"></label>'
   +'<label class="f"><span>门店颜色</span><input id="m2-tr-scolor" type="color" value="'
   +esc(__fsL105280.t.storeColor||"#ffffff")+'"></label>'
   +'<label class="f"><span>门店字号</span><input id="m2-tr-ssize" type="number" value="'
   +(__fsL105280.t.storeSize||18)+'"></label></div><b>事件按钮</b>'
   +'<div class="mp-form"><label class="f"><span>主事件（必填）</span><select id="m2-tr-main">'
   +["","开始点餐","会员中心","领券","排队取号"].map(function(o){
     return '<option value="'+o+'"'+(o===(__fsL105280.t.mainEvent||"开始点餐")?" selected":"")+">"
      +(o||"请选择")+"</option>"}).join("")
   +'</select></label><label class="f"><span>次事件（选填）</span><select id="m2-tr-sub">'
   +["","会员中心","领券","排队取号","活动"].map(function(o){
     return '<option value="'+o+'"'+(o===__fsL105280.t.subEvent?" selected":"")+">"
      +(o||"无")+"</option>"}).join("")
   +'</select></label></div>'
   +'<div class="row" style="margin-top:14px;gap:8px">'
   +'<button class="btn" data-act="mini2-preview">预览</button>'
   +'<button class="btn pri big" data-act="mini2-transfer-save">保存中转页</button></div>')};
}
function __fsc105283(__fsL105280){
__fsL105280.m=(mini2Ensure());__fsL105280.key=(__fsL105280.m.cur);
__fsL105280.item=(MINI2_ITEMS.filter(function(x){return x[1]===__fsL105280.key})[0]);
if(__fsL105280.key==="transfer"){var __fso105282=__fsc105281(__fsL105280);if(__fso105282&&(__fso105282.__r||__fso105282.__b||__fso105282.__c))return __fso105282;}
if(__fsL105280.key==="decor"){
  __fsL105280.d=(__fsL105280.m.decor);__fsL105280.sel=(__fsL105280.d.comps.filter(function(c){
   return c.id===window._mini2Sel})[0]);
  return {__r:1,v:('<h3>小程序界面装修</h3><b>组件库（点添加）</b>'
   +'<div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">'
   +MINI2_COMPS.map(function(c){
     return '<button class="btn" data-act="mini2-comp-add" data-v="'+c+'">＋ '
      +c+"</button>"}).join("")+"</div>"
   +'<b>页面设置</b><div class="mp-form">'
   +'<label class="f"><span>页面标题</span><input id="m2-page-title" value="'
   +esc(__fsL105280.d.title||"")+'"></label>'
   +'<label class="f"><span>系统配色</span><select id="m2-page-theme">'
   +[["#a97c3f","黑金"],["#e4002b","快餐红"],["#009e6b","清新绿"],
     ["#2563eb","商务蓝"],["#7c3aed","紫"]].map(function(o){
     return '<option value="'+o[0]+'"'+(o[0]===__fsL105280.d.theme?" selected":"")+">"
      +o[1]+"</option>"}).join("")
   +'</select></label><label class="f"><span>背景色</span><input id="m2-page-bg" type="color" value="'
   +esc(__fsL105280.d.bg)+'"></label></div>'
   +'<label class="btn">上传logo<input type="file" id="mini2-logo-file" accept="image/*" style="display:none"></label>'
   +(__fsL105280.sel?'<div style="margin-top:16px"><b>选中组件：'+esc(__fsL105280.sel.type)+"</b>"
     +'<div class="mp-form"><label class="f"><span>标题</span><input id="m2-comp-title" value="'
     +esc(__fsL105280.sel.title||"")+'"></label>'
     +'<label class="f"><span>链接</span><select id="m2-comp-link">'
     +MINI2_LINKS.map(function(o){
       return "<option"+(o===__fsL105280.sel.link?" selected":"")+">"+o+"</option>"}).join("")
     +'</select></label><label class="f"><span>显示</span><select id="m2-comp-show">'
     +'<option value="1"'+(__fsL105280.sel.show?" selected":"")+'>显示</option>'
     +'<option value="0"'+(!__fsL105280.sel.show?" selected":"")+'>隐藏</option></select></label></div>'
     +'<div class="row" style="gap:6px;flex-wrap:wrap">'
     +'<button class="btn pri" data-act="mini2-comp-save" data-id="'+__fsL105280.sel.id+'">保存组件</button>'
     +'<button class="btn" data-act="mini2-comp-copy" data-id="'+__fsL105280.sel.id+'">复制</button>'
     +'<button class="btn" data-act="mini2-comp-up" data-id="'+__fsL105280.sel.id+'" aria-label="上移">↑</button>'
     +'<button class="btn" data-act="mini2-comp-down" data-id="'+__fsL105280.sel.id+'" aria-label="下移">↓</button>'
     +'<button class="mini red" data-act="mini2-comp-del" data-id="'+__fsL105280.sel.id+'">删除</button></div></div>'
    :'<p class="muted" style="margin-top:14px">点中间预览里的组件，右侧出设置。</p>')
   +'<div style="margin-top:16px"><b>底部菜单</b>'
   +__fsL105280.m.tabbar.map(function(t,i){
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
     return "<option"+(o===(__fsL105280.m.tabStyle||"图标加文字")?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label><label class="f"><span>文字选中色</span><input id="m2-tab-color" type="color" value="'
   +esc(__fsL105280.m.tabColor||"#a97c3f")+'"></label></div></div>'
   +'<div class="row" style="margin-top:14px;gap:8px">'
   +'<button class="btn" data-act="mini2-preview">预览</button>'
   +'<button class="btn pri big" data-act="mini2-decor-save">保存装修</button></div>')};}
__fsL105280.fields=(__fsL105280.item&&__fsL105280.item[2]?__fsL105280.item[2].split(","):[]);
__fsL105280.ext=(/^(auth|subtpl|publish|mpcheck|phone|mp|params|notice|wxmkt|ali)$/.test(__fsL105280.key)
  ?'<p class="muted">本地配置可保存；微信授权/订阅推送/一键发布外部未接通，未发布。</p>':"");
return {__r:1,v:("<h3>"+esc(__fsL105280.item?__fsL105280.item[0]:__fsL105280.key)+"</h3>"+__fsL105280.ext
  +'<div class="mp-form">'+__fsL105280.fields.map(function(f){
    return mini2FieldHtml(__fsL105280.key,f)}).join("")+"</div>"
  +'<label class="btn" style="margin-top:10px">上传图片<input type="file" id="mini2-img-file" accept="image/*" style="display:none"></label>'
  +'<div class="row" style="margin-top:14px;gap:8px">'
  +'<button class="btn" data-act="mini2-preview">预览</button>'
  +'<button class="btn pri big" data-act="mini2-save" data-v="'+__fsL105280.key+'">保存设置</button></div>')};
}
function mini2RightHtml(){var __fsL105280={__this:this,__args:arguments};var __hs=[__fsc105283];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105280);if(__o&&__o.__r)return __o.v}}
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
function __fsc105285(__fsL105284){
__fsL105284.g=(gapEnsure());__fsL105284.h=("");
if(__fsL105284.where==="print"){
  __fsL105284.unbound=(S.dishes.filter(function(d){
   return !d.printerId&&!d.station}));
  __fsL105284.h+='<div class="card" id="gapPrint"><h3>备打与品项关联反查</h3>'
   +'<div class="mp-form"><label class="f"><span>备打打印机（主打异常自动转）</span>'
   +'<select id="gap-backup">'
   +S.printers.map(function(pr){
     return '<option value="'+pr.id+'"'
      +(__fsL105284.g.backupPrinter===pr.id?" selected":"")+">"
      +esc(pr.name)+"</option>"}).join("")+"</select></label></div>"
   +'<p class="muted">打印份数设 0 = 不打印（单据设置里改）。</p>'
   +'<h3 style="margin-top:14px">未关联打印机/档口品项（'
   +__fsL105284.unbound.length+'）</h3>'
   +(__fsL105284.unbound.length?'<p>'+__fsL105284.unbound.slice(0,40).map(function(d){
      return esc(d.name)}).join("、")+"</p>"
     :'<p class="muted">全部品项已关联</p>')
   +'<div class="row"><button class="btn pri" data-act="gap-save-print">保存备打设置</button></div></div>'}
if(__fsL105284.where==="store"){
  __fsL105284._bzAC=(bizSettings());
  __fsL105284.h+='<div class="card" id="gapPanel-autoclear" data-foldcat="营业规则"><h3>自动清台</h3>'
   +'<div class="row" style="flex-wrap:wrap;gap:14px;align-items:center">'
   +'<label class="switch"><input type="checkbox" id="ac-on"'+(__fsL105284._bzAC.autoClearTable?" checked":"")+'> 结账后自动清台</label>'
   +'<label class="f"><span>延迟清台（分钟，0=结账立即清）</span><select id="ac-delay">'
   +[0,1,3,5,10,15,30].map(function(m){return '<option value="'+m+'"'+((+__fsL105284._bzAC.autoClearDelayMin||0)===m?" selected":"")+">"+(m===0?"立即":m+" 分钟")+"</option>"}).join("")
   +'</select></label>'
   +'<button class="btn pri" data-act="gap-autoclear-save">保存自动清台</button></div></div>';
  __fsL105284.areas=([...new Set(S.tables.map(function(t){
   return t.area||"厅面"}))]);
  __fsL105284.h+='<div class="card" id="gapDish"><h3>厅面楼层价 / 各客菜 / 品项恢复</h3>'
   +__fsL105284.areas.map(function(a){
     return '<label class="f"><span>'+esc(a)
      +' 价格系数（1=原价）</span><input class="gap-area-rate" data-a="'
      +esc(a)+'" type="number" step="0.01" value="'
      +(__fsL105284.g.areaRate[a]||1)+'"></label>'}).join("")
   +'<h3 style="margin-top:14px">各客菜（下单按人数弹窗输数量）</h3>'
   +S.dishes.slice(0,30).map(function(d){
     return '<label class="switch"><input type="checkbox" class="gap-perguest" data-id="'
      +d.id+'"'+(__fsL105284.g.perGuest[d.id]?" checked":"")+"> "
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
     return "<option"+(__fsL105284.g.roundMode===o?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>不吉利尾数（逗号分开，如 4,14）</span><input id="gap-unlucky" value="'
   +esc(__fsL105284.g.unlucky)+'"></label>'
   +'<label class="f"><span>营业日结算时间</span><input id="gap-settle" type="time" value="'
   +esc(__fsL105284.g.settleTime)+'"></label>'
   +'<label class="switch"><input type="checkbox" id="gap-autoclear"'
   +(bizSettings().autoClearTable?" checked":"")+'> 结账后是否自动清台？</label>'
   +["退菜","赠菜","反结账","转菜","免单","打折"].map(function(t){
     return '<label class="f"><span>'+t+'备注预设</span><input class="gap-note" data-t="'
      +t+'" value="'+esc(__fsL105284.g.notePreset[t]||"")+'"></label>'}).join("")
   +'</div><div class="row"><button class="btn pri" data-act="gap-save-biz">保存经营开关</button>'
   +'<button class="btn" data-act="gap-cache">更新本地缓存</button></div></div>'
   +'<div class="card" id="gapPay"><h3>结账方式（默认项只能禁用不能删）</h3>'
   +["现金","微信","支付宝","刷卡","会员余额","挂账","免单"].map(function(m){
     return '<label class="switch"><input type="checkbox" class="gap-payoff" data-m="'
      +m+'"'+(__fsL105284.g.payOff[m]?"":" checked")+"> "+m
      +'（默认项）</label>'}).join("")
   +'<div class="row"><button class="btn pri" data-act="gap-save-pay">保存结账方式</button></div></div>'}
}
function __fsc105286(__fsL105284){
if(__fsL105284.where==="reserve"){
  __fsL105284.res=(resScope(S.reservations||[],"sales").filter(function(r){
   return r.deposit||r.depositAmt||__fsL105284.g.deposit[r.id]}));
  __fsL105284.h+='<div class="card" id="gapDeposit"><h3>订金审核 / 交账 / 核销</h3>'
   +(__fsL105284.res.length?__fsL105284.res.map(function(r){
     var st=__fsL105284.g.deposit[r.id]||"待审核";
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
if(__fsL105284.where==="members"){
  __fsL105284.h+='<div class="card" id="gapLevel"><h3>会员升降级规则</h3>'
   +'<div class="mp-form"><label class="f"><span>升级按什么算？（五选一）</span>'
   +'<select id="gap-level-basis">'
   +["累计消费金额","累计消费次数","累计充值金额","积分","成长值"].map(function(o){
     return "<option"+(__fsL105284.g.levelBasis===o?" selected":"")+">"+o+"</option>"}).join("")
   +'</select></label>'
   +'<label class="f"><span>降级保级周期（天）</span><input id="gap-level-days" type="number" value="'
   +__fsL105284.g.levelDays+'"></label></div>'
   +'<p class="muted">降级后从降级时点重算累计。余额按充值/赠送等比扣除。</p>'
   +'<div class="row"><button class="btn pri" data-act="gap-save-level">保存升降级规则</button></div></div>'}
if(__fsL105284.where==="stock"){/* 库存档位已进基础设置自动扣库存卡，此处不再重复 */}
return {__r:1,v:(__fsL105284.h)};
}
function gap8Html(where){var __fsL105284={__this:this,__args:arguments};__fsL105284.where=where;var __hs=[__fsc105285,__fsc105286];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105284);if(__o&&__o.__r)return __o.v}}
function __fsc105288(__fsL105287){
__fsL105287.val=function val(sel){var e=$(sel);return e?e.value.trim():""};
}
function __fsc105289(__fsL105287){
__fsL105287.g=(gapEnsure());__fsL105287.v=(__fsL105287.el.getAttribute("data-v")||"");
if(__fsL105287.act==="gap-autoclear-save"){__fsL105287._bz2=(bizSettings());
  __fsL105287._bz2.autoClearTable=$("#ac-on").checked;
  __fsL105287._bz2.autoClearDelayMin=parseInt($("#ac-delay").value,10)||0;
  __fsL105287.g.autoClear=__fsL105287._bz2.autoClearTable;
  log("自动清台设置",(__fsL105287._bz2.autoClearTable?"开":"关")+" 延迟"+__fsL105287._bz2.autoClearDelayMin+"分钟");
  save();render();toast("自动清台已保存："+(__fsL105287._bz2.autoClearTable?("开，"+(__fsL105287._bz2.autoClearDelayMin?__fsL105287._bz2.autoClearDelayMin+"分钟后清":"结账立即清")):"关，手动清台"));return {__r:1,v:undefined};}
if(__fsL105287.act==="gap-save-print"){__fsL105287.g.backupPrinter=__fsL105287.val("#gap-backup");
  save();toast("备打打印机已保存");return {__r:1,v:undefined};}
if(__fsL105287.act==="gap-save-dish"){
  $$(".gap-area-rate").forEach(function(i){
   __fsL105287.g.areaRate[i.dataset.a]=parseFloat(i.value)||1});
  __fsL105287.g.perGuest={};$$(".gap-perguest").forEach(function(i){
   if(i.checked)__fsL105287.g.perGuest[i.dataset.id]=1});
  save();toast("厅面楼层价/各客菜已保存");return {__r:1,v:undefined};}
if(__fsL105287.act==="gap-dish-restore"){
  __fsL105287.d=(S.dishTrash.splice(+__fsL105287.id,1)[0]);
  if(__fsL105287.d){S.dishes.push(__fsL105287.d);save();render();toast("品项已恢复："+__fsL105287.d.name)}
  return {__r:1,v:undefined};}
if(__fsL105287.act==="gap-save-biz"){
  __fsL105287.g.roundMode=__fsL105287.val("#gap-round");__fsL105287.g.unlucky=__fsL105287.val("#gap-unlucky");
  __fsL105287.g.settleTime=__fsL105287.val("#gap-settle")||"00:00";
  __fsL105287.g.autoClear=$("#gap-autoclear").checked;bizSettings().autoClearTable=__fsL105287.g.autoClear;
  $$(".gap-note").forEach(function(i){
   __fsL105287.g.notePreset[i.dataset.t]=i.value});
  save();toast("经营开关已保存");return {__r:1,v:undefined};}
if(__fsL105287.act==="gap-cache"){save();render();
  toast("本地缓存已更新，设置已生效");return {__r:1,v:undefined};}
}
function __fsc105290(__fsL105287){
if(__fsL105287.act==="gap-save-pay"){
  __fsL105287.g.payOff={};$$(".gap-payoff").forEach(function(i){
   if(!i.checked)__fsL105287.g.payOff[i.dataset.m]=1});
  save();toast("结账方式已保存（默认项只能禁用）");return {__r:1,v:undefined};}
if(__fsL105287.act==="gap-deposit"){
  __fsL105287.cur=(__fsL105287.g.deposit[__fsL105287.id]||"待审核");
  __fsL105287.next=({"审核":"已审核","交账":"已交账","核销":"已核销","退款":"已退款"}[__fsL105287.v]);
  if(__fsL105287.v==="交账"&&__fsL105287.cur!=="已审核"){toast("先审核再交账");return {__r:1,v:undefined};}
  if((__fsL105287.v==="核销"||__fsL105287.v==="退款")&&__fsL105287.cur!=="已交账"){
   toast("交账后才能核销/退款");return {__r:1,v:undefined};}
  __fsL105287.g.deposit[__fsL105287.id]=__fsL105287.next;save();render();
  toast("订金状态："+__fsL105287.next);return {__r:1,v:undefined};}
}
function __fsc105291(__fsL105287){
if(__fsL105287.act==="gap-guest-list"){
  __fsL105287.todayRes=((S.reservations||[]).filter(function(r){
   return r.date===localToday()}));
  showModal("<h2>带客单 · 今日预订</h2>"
   +(__fsL105287.todayRes.length?__fsL105287.todayRes.map(function(r){
      return '<div class="mp-row"><div class="mp-main"><b>'
       +esc(r.time||"")+" "+esc(r.name||"")+" "+esc(r.table||"")
       +'</b><div class="muted">'+(r.people||0)+" 人 · "
       +esc(maskPhone(r.phone||""))+"</div></div></div>"}).join("")
     :'<p class="muted">今日暂无预订</p>')
   +'<div class="row"><button class="btn pri" onclick="window.print()">打印</button></div>');
  return {__r:1,v:undefined};}
if(__fsL105287.act==="gap-save-level"){
  __fsL105287.g.levelBasis=__fsL105287.val("#gap-level-basis");
  __fsL105287.g.levelDays=parseInt(__fsL105287.val("#gap-level-days"),10)||365;
  save();toast("升降级规则已保存：按"+__fsL105287.g.levelBasis);return {__r:1,v:undefined};}
if(__fsL105287.act==="gap-save-stockmode"){
  __fsL105287.g.stockMode=__fsL105287.val("#gap-stock-mode");save();render();
  toast("库存档位："+__fsL105287.g.stockMode);return {__r:1,v:undefined};}
}
function gapAct(act,el,id){var __fsL105287={__this:this,__args:arguments};__fsL105287.act=act;__fsL105287.el=el;__fsL105287.id=id;var __hs=[__fsc105288,__fsc105289,__fsc105290,__fsc105291];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105287);if(__o&&__o.__r)return __o.v}}
function mini2Html(){
 var m=mini2Ensure();
 return '<div class="card" id="mini2Card" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:20px">微信管理 · 公众号 / 小程序设置</h3>'
  +'<div class="mini2-layout"><div class="mini2-menu">'
  +mini2MenuHtml(m)
  +'</div><div class="mini2-prev">'+mini2PreviewHtml()
  +'</div><div class="mini2-right">'+mini2RightHtml()+"</div></div></div>"}
function __fsc105293(__fsL105292){
__fsL105292.val=function val(sel){var e=$(sel);return e?e.value.trim():""};
}
function __fsc105294(__fsL105292){
__fsL105292._m2y=(__fsL105292.el.getBoundingClientRect?__fsL105292.el.getBoundingClientRect().top:null);
if(!window._mini2Cats)window._mini2Cats={};
window._mini2Cats[__fsL105292.v]=window._mini2Cats[__fsL105292.v]?0:1;
window._mini2Cat=window._mini2Cats[__fsL105292.v]?__fsL105292.v:null;
if(window._mini2Cats[__fsL105292.v]){
   __fsL105292._mc=([["公众号设置",MINI2_ITEMS.slice(0,1)],
    ["小程序设置",MINI2_ITEMS.slice(1,25)],
    ["商城与发布",MINI2_ITEMS.slice(25)]]
    .filter(function(c){return c[0]===__fsL105292.v})[0]);
   if(__fsL105292._mc&&__fsL105292._mc[1].length)__fsL105292.m.cur=__fsL105292._mc[1][0][1]}
save();
render();
}
function __fsc105295(__fsL105292){
if(__fsL105292._m2y!=null){
   __fsL105292._m2fix=(function(){
    var hb=$$(".mini2-menu button").filter(function(b){
     return b.getAttribute("data-act")==="mini2-cat"
      &&b.getAttribute("data-v")===__fsL105292.v})[0];
    if(!hb)return;
    var d=hb.getBoundingClientRect().top-__fsL105292._m2y;
    if(Math.abs(d)<=1)return;
    var sc=hb.parentElement;
    while(sc&&sc!==document.body){
     if(sc.scrollHeight>sc.clientHeight+4
      &&/(auto|scroll)/.test(getComputedStyle(sc).overflowY))break;
     sc=sc.parentElement}
    if(sc&&sc!==document.body)sc.scrollTop+=d;
    else window.scrollBy(0,d)});
   requestAnimationFrame(__fsL105292._m2fix);
   setTimeout(__fsL105292._m2fix,80);setTimeout(__fsL105292._m2fix,250);setTimeout(__fsL105292._m2fix,500)}
return {__r:1,v:undefined};
}
function __fsc105297(__fsL105292){
__fsL105292.m=(mini2Ensure());
__fsL105292.v=(__fsL105292.el.getAttribute("data-v")||"");
if(__fsL105292.act==="mini2-cat"){var __fso105296=__fsc105294(__fsL105292);if(!__fso105296)__fso105296=__fsc105295(__fsL105292);if(__fso105296&&(__fso105296.__r||__fso105296.__b||__fso105296.__c))return __fso105296;}
if(__fsL105292.act==="mini2-pick"){__fsL105292.m.cur=__fsL105292.v;save();render();
  return {__r:1,v:undefined};}
if(__fsL105292.act==="mini2-preview"){render();

  toast("预览已刷新（本地预览，未发布）");return {__r:1,v:undefined};}
}
function __fsc105298(__fsL105292){
if(__fsL105292.act==="mini2-save"){
  __fsL105292.cfg=(__fsL105292.m.cfg[__fsL105292.v]||(__fsL105292.m.cfg[__fsL105292.v]={}));
  $$(".mini2-f").forEach(function(inp){if(inp.type==="password"&&!inp.value)return;__fsL105292.cfg[inp.dataset.k]=inp.value});
  if(window._mini2Img){__fsL105292.cfg.img=window._mini2Img;window._mini2Img=null}
  save();render();toast("设置已保存（本地）");return {__r:1,v:undefined};}
}
function __fsc105299(__fsL105292){
if(__fsL105292.act==="mini2-transfer-save"){
  __fsL105292.t=(__fsL105292.m.cfg.transfer||(__fsL105292.m.cfg.transfer={}));
  if(!__fsL105292.t.bgImg&&!window._mini2Bg){toast("背景图必填，先上传背景图");return {__r:1,v:undefined};}
  if(window._mini2Bg){__fsL105292.t.bgImg=window._mini2Bg;window._mini2Bg=null}
  __fsL105292.t.src=__fsL105292.val("#m2-tr-src");__fsL105292.t.pos=__fsL105292.val("#m2-tr-pos");__fsL105292.t.tpl=__fsL105292.val("#m2-tr-tpl");
  __fsL105292.t.showLogo=__fsL105292.val("#m2-tr-logo");__fsL105292.t.table=__fsL105292.val("#m2-tr-table");
  __fsL105292.t.tableColor=__fsL105292.val("#m2-tr-tcolor");
  __fsL105292.t.tableSize=parseFloat(__fsL105292.val("#m2-tr-tsize"))||34;
  __fsL105292.t.store=__fsL105292.val("#m2-tr-store");__fsL105292.t.storeColor=__fsL105292.val("#m2-tr-scolor");
  __fsL105292.t.storeSize=parseFloat(__fsL105292.val("#m2-tr-ssize"))||18;
  __fsL105292.t.mainEvent=__fsL105292.val("#m2-tr-main");__fsL105292.t.subEvent=__fsL105292.val("#m2-tr-sub");
  if(!__fsL105292.t.mainEvent){toast("主事件必填，至少添加1个");return {__r:1,v:undefined};}
  save();render();toast("中转页已保存");return {__r:1,v:undefined};}
if(__fsL105292.act==="mini2-bg-del"){
  if(__fsL105292.m.cfg.transfer)__fsL105292.m.cfg.transfer.bgImg="";
  window._mini2Bg=null;save();render();return {__r:1,v:undefined};}
if(__fsL105292.act==="mini2-comp-add"){
  __fsL105292.c=({id:uid("mc"),type:__fsL105292.v,title:__fsL105292.v,link:"点餐",show:1});
  __fsL105292.m.decor.comps.push(__fsL105292.c);window._mini2Sel=__fsL105292.c.id;
  save();render();toast("已添加组件 "+__fsL105292.v);return {__r:1,v:undefined};}
if(__fsL105292.act==="mini2-comp-pick"){window._mini2Sel=__fsL105292.id;render();
  return {__r:1,v:undefined};}
}
function __fsc105300(__fsL105292){
if(__fsL105292.act==="mini2-comp-save"){
  __fsL105292.c4=(__fsL105292.m.decor.comps.filter(function(x){return x.id===__fsL105292.id})[0]);if(!__fsL105292.c4)return {__r:1,v:undefined};
  __fsL105292.c4.title=__fsL105292.val("#m2-comp-title");__fsL105292.c4.link=__fsL105292.val("#m2-comp-link");
  __fsL105292.c4.show=__fsL105292.val("#m2-comp-show")==="1"?1:0;
  save();render();toast("组件已保存");return {__r:1,v:undefined};}
if(__fsL105292.act==="mini2-comp-copy"){
  __fsL105292.c5=(__fsL105292.m.decor.comps.filter(function(x){return x.id===__fsL105292.id})[0]);if(!__fsL105292.c5)return {__r:1,v:undefined};
  __fsL105292.cp=(JSON.parse(JSON.stringify(__fsL105292.c5)));__fsL105292.cp.id=uid("mc");
  __fsL105292.m.decor.comps.splice(__fsL105292.m.decor.comps.indexOf(__fsL105292.c5)+1,0,__fsL105292.cp);
  window._mini2Sel=__fsL105292.cp.id;save();render();return {__r:1,v:undefined};}
if(__fsL105292.act==="mini2-comp-del"){
  __fsL105292.m.decor.comps=__fsL105292.m.decor.comps.filter(function(x){return x.id!==__fsL105292.id});
  window._mini2Sel=null;save();render();return {__r:1,v:undefined};}
if(__fsL105292.act==="mini2-comp-up"||__fsL105292.act==="mini2-comp-down"){
  __fsL105292.i=(__fsL105292.m.decor.comps.findIndex(function(x){return x.id===__fsL105292.id}));
  __fsL105292.j=(__fsL105292.act==="mini2-comp-up"?__fsL105292.i-1:__fsL105292.i+1);
  if(__fsL105292.i<0||__fsL105292.j<0||__fsL105292.j>=__fsL105292.m.decor.comps.length)return {__r:1,v:undefined};
  __fsL105292.tmp=(__fsL105292.m.decor.comps[__fsL105292.i]);__fsL105292.m.decor.comps[__fsL105292.i]=__fsL105292.m.decor.comps[__fsL105292.j];
  __fsL105292.m.decor.comps[__fsL105292.j]=__fsL105292.tmp;save();render();return {__r:1,v:undefined};}
if(__fsL105292.act==="mini2-decor-save"){
  __fsL105292.m.decor.title=__fsL105292.val("#m2-page-title");
  __fsL105292.m.decor.theme=__fsL105292.val("#m2-page-theme");__fsL105292.m.decor.bg=__fsL105292.val("#m2-page-bg");
  if(window._mini2Logo){__fsL105292.m.decor.logo=window._mini2Logo;window._mini2Logo=null}
  __fsL105292.m.tabStyle=__fsL105292.val("#m2-tab-style");__fsL105292.m.tabColor=__fsL105292.val("#m2-tab-color");
  $$(".m2-tab-name").forEach(function(inp){
   __fsL105292.m.tabbar[+inp.dataset.i].name=inp.value});
  $$(".m2-tab-icon").forEach(function(inp){
   __fsL105292.m.tabbar[+inp.dataset.i].icon=inp.value});
  $$(".m2-tab-iconon").forEach(function(inp){
   __fsL105292.m.tabbar[+inp.dataset.i].iconOn=inp.value});
  $$(".m2-tab-link").forEach(function(inp){
   __fsL105292.m.tabbar[+inp.dataset.i].link=inp.value});
  $$(".m2-tab-hide").forEach(function(inp){
   __fsL105292.m.tabbar[+inp.dataset.i].hide=inp.checked?1:0});
  save();render();toast("小程序装修已保存（本地，未发布）");return {__r:1,v:undefined};}
}
function mini2Act(act,el,id){var __fsL105292={__this:this,__args:arguments};__fsL105292.act=act;__fsL105292.el=el;__fsL105292.id=id;var __hs=[__fsc105293,__fsc105297,__fsc105298,__fsc105299,__fsc105300];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105292);if(__o&&__o.__r)return __o.v}}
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
function __fsc105305(__fsL105301){
if(typeof __fsL105301.c==="string")__fsL105301.c={type:__fsL105301.c};
if(!__fsL105301.c||!DECOR_COMPS[__fsL105301.c.type])return {__r:1,v:(null)};
__fsL105301.id=(String(__fsL105301.c.id||("c"+__fsL105301.i+"_"+__fsL105301.c.type)).replace(/[^\w-]/g,"").slice(0,40)||decorCompId());
if(__fsL105301.__up.seen[__fsL105301.id])__fsL105301.id=decorCompId();
__fsL105301.__up.seen[__fsL105301.id]=1;
__fsL105301.shape=(["round","square","pill","circle"].indexOf(__fsL105301.c.shape)>=0?__fsL105301.c.shape:"round");
}
function __fsc105306(__fsL105301){
return {__r:1,v:({id:__fsL105301.id,type:__fsL105301.c.type,
   name:String(__fsL105301.c.name||DECOR_COMPS[__fsL105301.c.type]).slice(0,30),
   w:Math.min(100,Math.max(40,Math.round(+__fsL105301.c.w||100))),
   h:Math.min(600,Math.max(0,Math.round(+__fsL105301.c.h||0))),
   r:Math.min(80,Math.max(0,Math.round(__fsL105301.c.r==null?20:+__fsL105301.c.r))),
   shape:__fsL105301.shape,
   text:String(__fsL105301.c.text||"").slice(0,500),
   sub:String(__fsL105301.c.sub||"").slice(0,120),
   img:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(__fsL105301.c.img||"")
     &&String(__fsL105301.c.img).length<=140000)?String(__fsL105301.c.img):"",
   opacity:Math.min(100,Math.max(0,Math.round(+__fsL105301.c.opacity||0))),style:["","card","flat","glass","outline","shadow","gradient"].indexOf(__fsL105301.c.style)>=0?__fsL105301.c.style:"",icon:String(__fsL105301.c.icon||"").slice(0,2),fontScale:Math.min(140,Math.max(0,Math.round(+__fsL105301.c.fontScale||0))),link:String(__fsL105301.c.link||"").slice(0,80)})};
}
function __fsd105304(Lup,__this,__args,c,i){var __fsL105301={__up:Lup,__this:__this,__args:__args};__fsL105301.c=c;__fsL105301.i=i;var __hs=[__fsc105305,__fsc105306];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105301);if(__o&&__o.__r)return __o.v}}
function __fsp105303(__fsL105301){return (function (c,i){return __fsd105304(__fsL105301,this,arguments,c,i)})}
function __fsp105302(__fsL105301){return ((__fsL105301.list.slice(0,30)).map(__fsp105303(__fsL105301)))}
function __fsc105307(__fsL105301){
if(!Array.isArray(__fsL105301.list))return {__r:1,v:([])};
__fsL105301.seen=({});
return {__r:1,v:(__fsp105302(__fsL105301).filter((Boolean)))};
}
function decorCompNorm(list){var __fsL105301={__this:this,__args:arguments};__fsL105301.list=list;var __hs=[__fsc105307];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105301);if(__o&&__o.__r)return __o.v}}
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
function __fsp105309(__fsL105308){return (DECOR_NAV_KEYS.map(function(k,i){
   var it=__fsL105308.navIn.filter(function(n){return n&&n.key===k[0]})[0]||__fsL105308.navIn[i]||{};
   return{key:k[0],label:String(it.label||k[1]).slice(0,6),
    icon:String(it.icon==null?k[2]:it.icon).slice(0,2),show:it.show!==false}}))}
function __fsp105310(__fsL105308){return ({on:!!__fsL105308.pop.on,title:String(__fsL105308.pop.title||"新人礼").slice(0,40),
   sub:String(__fsL105308.pop.sub||"办会员享会员价").slice(0,120),
   img:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(__fsL105308.pop.img||"")
     &&String(__fsL105308.pop.img).length<=140000)?String(__fsL105308.pop.img):"",
   w:__fsL105308.num(__fsL105308.pop.w,86,50,100),h:__fsL105308.num(__fsL105308.pop.h,0,0,640),r:__fsL105308.num(__fsL105308.pop.r,24,0,60),
   freq:__fsL105308.pick(__fsL105308.pop.freq,["once","daily","always"],"daily"),
   delay:__fsL105308.num(__fsL105308.pop.delay,1,0,10),
   link:String(__fsL105308.pop.link||"member").slice(0,80)})}
function __fsp105311(__fsL105308){return ({on:__fsL105308.fb.on!==false,
   text:String(__fsL105308.fb.text||"领券").slice(0,8),
   badge:String(__fsL105308.fb.badge==null?"9.9元":__fsL105308.fb.badge).slice(0,10),
   tag:String(__fsL105308.fb.tag==null?"新人领券":__fsL105308.fb.tag).slice(0,16),
   icon:String(__fsL105308.fb.icon||"🎁").slice(0,4),
   img:(/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(__fsL105308.fb.img||"")
     &&String(__fsL105308.fb.img).length<=140000)?String(__fsL105308.fb.img):"",
   side:__fsL105308.pick(__fsL105308.fb.side,["right","left"],"right"),
   bottom:__fsL105308.num(__fsL105308.fb.bottom,168,148,420),size:__fsL105308.num(__fsL105308.fb.size,68,56,116),
   anim:__fsL105308.pick(__fsL105308.fb.anim,["bob","breath","none"],"bob"),
   link:String(__fsL105308.fb.link||"lottery").slice(0,80)})}
function __fsc105312(__fsL105308){
__fsL105308.x=(__fsL105308.x&&typeof __fsL105308.x==="object")?__fsL105308.x:{};
__fsL105308.pick=(function(v,list,def){return list.indexOf(v)>=0?v:def});
__fsL105308.num=(function(v,def,lo,hi){v=Math.round(+v);return isNaN(v)?def:Math.min(hi,Math.max(lo,v))});
__fsL105308.pop=((__fsL105308.x.popup&&typeof __fsL105308.x.popup==="object")?__fsL105308.x.popup:{});
__fsL105308.fb=((__fsL105308.x.floatBtn&&typeof __fsL105308.x.floatBtn==="object")?__fsL105308.x.floatBtn:{});
__fsL105308.navIn=(Array.isArray(__fsL105308.x.navItems)?__fsL105308.x.navItems:[]);
return {__r:1,v:(({compStyle:(__fsL105308.pick(__fsL105308.x.compStyle,["card","flat","glass","outline","shadow","gradient"],"card")),opacity:(__fsL105308.num(__fsL105308.x.opacity,100,20,100)),iconStyle:(__fsL105308.pick(__fsL105308.x.iconStyle,["solid","round","square","outline","soft"],"solid")),iconSize:(__fsL105308.num(__fsL105308.x.iconSize,50,32,72)),font:(__fsL105308.pick(__fsL105308.x.font,["system","serif","rounded","song","hei"],"system")),fontScale:(__fsL105308.num(__fsL105308.x.fontScale,100,85,125)),fontWeight:(__fsL105308.pick(__fsL105308.x.fontWeight,["normal","bold","bolder"],"normal")),navStyle:(__fsL105308.pick(__fsL105308.x.navStyle,["bar","floating","pill","dark","glass","line"],"bar")),navOpacity:(__fsL105308.num(__fsL105308.x.navOpacity,100,30,100)),navIconSize:(__fsL105308.num(__fsL105308.x.navIconSize,20,14,30)),navFontSize:(__fsL105308.num(__fsL105308.x.navFontSize,13,10,18)),navItems:__fsp105309(__fsL105308),effect:(__fsL105308.pick(__fsL105308.x.effect,["none","snow","petals","sparkle","bubbles","confetti"],"none")),effectCount:(__fsL105308.num(__fsL105308.x.effectCount,26,8,60)),pageTurn:(__fsL105308.pick(__fsL105308.x.pageTurn,["slide","fade","flip","zoom","none"],"slide")),turnMs:(__fsL105308.num(__fsL105308.x.turnMs,320,120,900)),popup:__fsp105310(__fsL105308),floatBtn:__fsp105311(__fsL105308)}))};
}
function decorStyleNorm(x){var __fsL105308={__this:this,__args:arguments};__fsL105308.x=x;var __hs=[__fsc105312];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105308);if(__o&&__o.__r)return __o.v}}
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
