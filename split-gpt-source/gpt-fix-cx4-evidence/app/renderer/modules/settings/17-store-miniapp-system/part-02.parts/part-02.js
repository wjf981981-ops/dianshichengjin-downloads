function __fsp105348(__fsL105339){return ((function(){var cur=decorCurPage(__fsL105339.d);
    var rows='<div class="decor-comp'+(!cur?" sel":"")+'" data-decor-page-home="1" style="cursor:pointer">'
     +'<span class="dc-grip">⌂</span><b class="dc-name">首页</b>'
     +'<span class="dc-type">一级页 · '+__fsL105339.d.components.length+' 个组件</span></div>';
    /* 树形顺序：父页后跟子页，无限层级 */
    var ordered=[],walk=function(parent,depth){
     __fsL105339.d.pages.filter(function(pg){return (pg.parent||"")===parent})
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
     +(__fsL105339.d.bgImg?'<img src="'+esc(__fsL105339.d.bgImg)+'" alt="首页背景" style="width:64px;height:40px;object-fit:cover;border-radius:10px">'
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
     +(__fsL105339.d.myTemplates.length?'<div class="decor-add" style="margin-top:8px">'
       +__fsL105339.d.myTemplates.map(function(t,i){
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
  +(decorCurComps(__fsL105339.d).length?decorCurComps(__fsL105339.d).map(function(c){
     var sel=decorCompSel(__fsL105339.d)&&decorCompSel(__fsL105339.d).id===c.id;
     return '<div class="decor-comp'+(sel?" sel":"")+'" draggable="true" data-decor-comp="'+c.id+'" data-decor-type="'+c.type+'">'
      +'<span class="dc-grip">⠿</span><b class="dc-name" data-decor-name="'+c.id+'" title="双击改名字">'+esc(c.name)+'</b>'
      +'<span class="dc-type">'+DECOR_COMPS[c.type]+' · '+c.w+'%'+(c.h?" · "+c.h+"px":"")+'</span>'
      +'<button class="mini" data-act="decor-comp-move" data-v="'+c.id+'" data-d="-1">↑</button>'
      +'<button class="mini" data-act="decor-comp-move" data-v="'+c.id+'" data-d="1">↓</button>'
      +'<button class="mini" data-act="decor-comp-del" data-v="'+c.id+'">删除</button></div>'}).join("")
    :'<div class="pp-notice">暂无组件，点上面添加</div>'))}
function __fsp105349(__fsL105339){return ((function(){var c=decorCompSel(__fsL105339.d);if(!c)return "";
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
     +__fsL105339.d.pages.map(function(pg){
        return '<option value="page:'+pg.id+'" '+(c.link==="page:"+pg.id?"selected":"")+'>页面 · '+esc(pg.name)+'</option>'}).join("")
     +'</select></label>'
     +'<label class="btn">'+(c.img?"更换组件图片":"上传组件图片")+'<input type="file" id="md-comp-img" accept="image/*" style="display:none"></label>'
     +(c.img?'<img src="'+esc(c.img)+'" alt="组件图片" style="width:72px;height:48px;object-fit:cover;border-radius:10px">'
       +'<button class="btn" data-act="decor-comp-img-clear">去掉图片</button>':"")
     +'</div>'})())}
function __fsp105347(__fsL105339){return ((__fsp105348(__fsL105339) + __fsp105349(__fsL105339)))}
function __fsp105346(__fsL105339){return ((decorSec)(("page"),__fsp105347(__fsL105339)))}
function __fsp105344(__fsL105339){return ((__fsp105345(__fsL105339) + __fsp105346(__fsL105339)))}
function __fsp105343(__fsL105339){return ((__fsp105344(__fsL105339) + ('<div class="row" style="margin-top:16px">')))}
function __fsp105342(__fsL105339){return ((__fsp105343(__fsL105339) + ('<button class="btn big" data-act="decor-save">保存并预览</button>')))}
function __fsp105341(__fsL105339){return ((__fsp105342(__fsL105339) + ('<button class="btn pri big" data-act="decor-sync">同步到小程序</button>')))}
function __fsp105340(__fsL105339){return ((__fsp105341(__fsL105339) + ('<button class="btn big" data-act="decor-export">导出装修配置</button>')))}
function __fsc105350(__fsL105339){
__fsL105339.d=(ensureMiniDecor());__fsL105339.mo=(ensureMiniOrder());
__fsL105339.h=((__fsp105340(__fsL105339) + ('</div></div></div>')));
return {__r:1,v:(__fsL105339.h)};
}
function miniDecorHtml(){var __fsL105339={__this:this,__args:arguments};var __hs=[__fsc105350];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105339);if(__o&&__o.__r)return __o.v}}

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
function __fsc105352(__fsL105351){
__fsL105351.d0style=(function(){return ensureMiniDecor().style});
__fsL105351.o=({});__fsL105351.g=(function(id){var e=document.getElementById(id);return e?e.value:null});
__fsL105351.v=__fsL105351.v;
if((__fsL105351.v=__fsL105351.g("md-name"))!=null)__fsL105351.o.name=__fsL105351.v.trim();
if((__fsL105351.v=__fsL105351.g("mo-name"))!=null&&__fsL105351.v.trim())__fsL105351.o.name=__fsL105351.v.trim();
if((__fsL105351.v=__fsL105351.g("md-theme"))!=null)__fsL105351.o.theme=__fsL105351.v;
if(window._miniLiveComps)__fsL105351.o.components=window._miniLiveComps.slice();
__fsL105351.o.colors={};
DECOR_COLORS.forEach(function(c){
  var e=document.getElementById("md-color-"+c[0]);
  if(e&&decorColorOk(e.value))__fsL105351.o.colors[c[0]]=e.value});
if(window._miniLiveBanner!=null)__fsL105351.o.bannerTitle=window._miniLiveBanner;
if(window._miniLiveBannerSub!=null)__fsL105351.o.bannerSub=window._miniLiveBannerSub;
if((__fsL105351.v=__fsL105351.g("md-notice"))!=null)__fsL105351.o.notice=__fsL105351.v.trim();
__fsL105351.e=__fsL105351.e;
if((__fsL105351.e=document.getElementById("md-member")))__fsL105351.o.showMember=__fsL105351.e.checked;
if((__fsL105351.e=document.getElementById("md-promo")))__fsL105351.o.showPromo=__fsL105351.e.checked;
}
function __fsc105353(__fsL105351){
__fsL105351.o.carousel=[0,1,2].map(function(i){
  var t=__fsL105351.g("md-car-t-"+i),sb=__fsL105351.g("md-car-s-"+i);
  return (t==null&&sb==null)?null:{title:(t||"").trim(),sub:(sb||"").trim()}});
if(__fsL105351.o.carousel.every(function(c){return !c}))delete __fsL105351.o.carousel;
if((__fsL105351.v=__fsL105351.g("lot-title"))!=null)__fsL105351.o.lotTitle=__fsL105351.v.trim();
if((__fsL105351.e=document.getElementById("lot-on")))__fsL105351.o.lotOn=__fsL105351.e.checked;
if(document.getElementById("ms-compStyle"))__fsL105351.o.style=decorStyleFromDom(__fsL105351.d0style());
$$("[data-mini-feat]").forEach(function(x){
  var k=x.getAttribute("data-mini-feat");
  if(k==="lottery")__fsL105351.o.lotOn=x.checked;
  if(k==="showMember")__fsL105351.o.showMember=x.checked;
  if(k==="showPromo")__fsL105351.o.showPromo=x.checked;
  if(k==="join")__fsL105351.o.joinOn=x.checked;
  if(k==="order")__fsL105351.o.orderOn=x.checked});
return {__r:1,v:(__fsL105351.o)};
}
function miniPhoneOver(){var __fsL105351={__this:this,__args:arguments};var __hs=[__fsc105352,__fsc105353];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105351);if(__o&&__o.__r)return __o.v}}
function miniPhoneRefresh(){
 var box=document.getElementById("miniPhonePreview");
 if(box)box.innerHTML=miniGuestPreviewHtml(miniPhoneOver())}
