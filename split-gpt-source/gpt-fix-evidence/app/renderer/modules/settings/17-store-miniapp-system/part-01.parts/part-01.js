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
