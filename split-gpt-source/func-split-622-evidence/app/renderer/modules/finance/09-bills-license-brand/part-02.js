/* split-deep2: modules/finance/09-bills-license-brand.js 第795-1586行 (part 2/3), 须按 loader 顺序加载, 函数体逐字未改 */

function licStatusText(x){var i=licInfo(x);
 if(i.state==="active")return (i.cloud?"云授权已绑定本机":"已授权")+" · 到期 "+i.exp+(i.grace?" · 宽限 "+i.grace+" 天":"");
 if(i.state.indexOf("cloud-")===0)return cloudLicStateText(i.state);
 if(i.state==="expired")return "授权已到期 "+i.exp+" · 已锁定";
 if(i.state==="invalid")return "授权码无效 · 已锁定";
 if(i.state==="none")return "未授权 · 已锁定";
 if(i.state==="test")return "测试店";
 return "旧账号 · 到期 "+(i.exp||"未设置")}
function licActivateRow(prefix){
 return '<div class="row" style="margin-top:10px;flex-wrap:wrap">'
  +'<input id="'+prefix+'-code" placeholder="输入授权码激活" autocomplete="off" '
  +'style="flex:1;min-width:260px;padding:12px;font-size:15px;border-radius:10px">'
  +'<button class="btn pri big" data-act="lic-activate" data-from="'+prefix+'">激活授权</button></div>'
  +cloudLicRow()
  +(licDateTampered()?'<p class="muted" style="color:#c93b32">电脑日期异常：系统日期比本机记录早很多，请改回正确日期或联网校时；到期按本机记录日期算，改日期不能延长期限。</p>':"")}
/* 到期提醒与自动停用设置（系统设置里改）：提前30/7/1天提醒可分别开关；
   到期自动停用可关（关了只提醒不停用）；宽限天数=到期后多用几天再停用，0=到期次日停用 */
function ensureExpiryCfg(){
 if(!S.expiryCfg)S.expiryCfg={};
 var c=S.expiryCfg;
 if(c.remind30===undefined)c.remind30=true;
 if(c.remind7===undefined)c.remind7=true;
 if(c.remind1===undefined)c.remind1=true;
 if(c.autoDisable===undefined)c.autoDisable=true;
 if(c.graceDays===undefined)c.graceDays=0;
 return c}
function expiryDaysLeft(x){
 if(!x||isTestStore(x))return null;
 var exp=licInfo(x).exp;if(!exp)return null;
 return Math.round((new Date(exp+"T00:00:00")
  -new Date(licToday()+"T00:00:00"))/86400000)}
function expiryRemindMax(){
 var c=ensureExpiryCfg();
 return c.remind30?30:c.remind7?7:c.remind1?1:-1}
function expiryRemindHit(x){
 var d=expiryDaysLeft(x);
 return d!==null&&d>=0&&d<=expiryRemindMax()}
function expiryStopDate(x){
 if(!x)return"";
 var li=licInfo(x);
 if(li.state==="active"||li.state==="expired")return li.stop;
 if(!x.expire)return"";
 return licAddDays(x.expire,1+(parseInt(ensureExpiryCfg().graceDays,10)||0))}
function storeState(x){
 if(!x||isTestStore(x))return"active";
 if(x.disableAt&&licToday()>=x.disableAt)return"disabled";
 if(x.status==="disabled")return"disabled";
 if(licLocked(x))return"expired";
 var c=ensureExpiryCfg();
 if(c.autoDisable&&x.expire&&licToday()>=expiryStopDate(x))return"expired";
 return"active"}
function storeLocked(){var x=merchantLoggedStore();
 return !!(x&&storeState(x)!=="active")}
function lockedMsg(){var x=merchantLoggedStore(),li=x?licInfo(x):{state:""};
 if(li.state.indexOf("cloud-")===0)return cloudLicStateText(li.state)
  +"，只能停在首页，联网复核或联系服务商续费后恢复使用";
 if(li.state==="none")return"本店未授权，只能停在首页，输入授权码激活后使用";
 if(li.state==="invalid")return"授权码无效，只能停在首页，输入正确授权码后恢复使用";
 return storeState(x)==="expired"
  ?"账号已到期，只能停在首页，什么也点不开，续费输入新授权码后恢复使用"
  :"账号已停用，只能停在首页，什么也点不开，续费后恢复使用"}
/* 营业中到期：自动退回首页锁定 */
setInterval(function(){
 if(maintSession&&!maintActive()){
  var mx=merchantLoggedStore();
  log("平台维护超时退出",(maintSession.operator||"罗夏")+" 维护限时到，自动退出"
   +(mx?" · "+mx.storeName+" 商户ID "+mx.merchantId:""));
  opLog(maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护限时到，自动退出，商户可见");
  setMaintSession(null);setMerchantSession(null);closeModal();view="home";render();
  toast("平台维护限时已到，已自动退出")}
},20000);
setInterval(function(){if(storeLocked()&&view!=="home"){
 closeModal();view="home";render();toast(lockedMsg())}},15000);
function __fsc103597(__fsL103594){
if(__fsL103594.x.disableAt&&licToday()>=__fsL103594.x.disableAt&&__fsL103594.x.status==="active"){
   __fsL103594.x.status="disabled";log("商家自动停用",__fsL103594.x.storeName+" 到达停用时间 "+__fsL103594.x.disableAt);save()}
__fsL103594.d=(expiryDaysLeft(__fsL103594.x));
}
function __fsc103598(__fsL103594){
if(__fsL103594.d!==null&&__fsL103594.x.status!=="disabled"){
   if(storeState(__fsL103594.x)==="expired"){
    __fsL103594._lk=(licInfo(__fsL103594.x).exp||licInfo(__fsL103594.x).state);
    if(__fsL103594.x.autoDisabledFor!==__fsL103594._lk){__fsL103594.x.autoDisabledFor=__fsL103594._lk;
     log("到期自动停用",__fsL103594.x.storeName+" "+licStatusText(__fsL103594.x)
      +"，已自动锁定，续费输入新授权码后恢复");save()}}
   else if(__fsL103594.x.autoDisabledFor){__fsL103594.x.autoDisabledFor="";save()}
   if(__fsL103594.d>=0&&expiryRemindHit(__fsL103594.x)){
    __fsL103594.key=(licInfo(__fsL103594.x).exp+":"+__fsL103594.d);
    if(__fsL103594.x.remindLoggedFor!==__fsL103594.key){__fsL103594.x.remindLoggedFor=__fsL103594.key;
     log("到期提醒",__fsL103594.x.storeName+" 还剩 "+__fsL103594.d+" 天到期（"+licInfo(__fsL103594.x).exp+"）");save();
     if(currentStore()&&__fsL103594.x.id===currentStore().id&&merchantLoggedStore())
      setTimeout(function(){toast("账号还剩 "+__fsL103594.d+" 天到期（"+licInfo(__fsL103594.x).exp+"），请提前续费")},60)}}}
}
function __fsd103596(Lup,__this,__args,x){var __fsL103594={__up:Lup,__this:__this,__args:__args};__fsL103594.x=x;var __hs=[__fsc103597,__fsc103598];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103594);if(__o&&__o.__r)return __o.v}}
function __fsp103595(__fsL103594){return (function (x){return __fsd103596(__fsL103594,this,arguments,x)})}
function __fsc103599(__fsL103594){
__fsL103594.c=(ensureExpiryCfg());
void((S.storeAccounts).forEach(__fsp103595(__fsL103594)));
}
function checkStoreDisable(){var __fsL103594={__this:this,__args:arguments};var __hs=[__fsc103599];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103594);if(__o&&__o.__r)return __o.v}}
function disabledPage(title,store){
 return '<div class="card paywall"><h3 style="font-size:21px">'+esc(title)+'</h3>'
  +'<p class="muted">'+esc(store?store.storeName:"本店")
  +(storeState(store)==="expired"?" 账号已到期（"+esc(store.expire)+"），":" 已被停用，")
  +'续费后立即恢复使用。<br>请联系服务商续费开通'
  +(store&&store.phone?"，账号手机 "+esc(maskPhone(store.phone)):"")+'。</p>'
  +'<div class="row" style="justify-content:center;margin-top:18px">'
  +'<button class="btn pri big" data-act="service">联系服务商续费</button>'
  +'<button class="btn big" data-act="go" data-v="home">返回首页</button></div></div>'}
var BRAND_FONTS={serif:'"Songti SC","STSong","SimSun",serif',
 sans:'"PingFang SC","Microsoft YaHei",sans-serif',
 round:'"Yuanti SC","Microsoft YaHei",sans-serif',
 kai:'"Kaiti SC","KaiTi","STKaiti",serif'};
var BRAND_TONES={elegant:"高端优雅",warm:"亲切热情",young:"年轻活泼",pro:"专业稳重"};
function brandWelcome(){
 if(S.brand&&S.brand.welcome)return S.brand.welcome;
 var t=S.brand?S.brand.tone:"elegant";
 if(t==="warm")return"欢迎光临，今天也要好好吃饭";
 if(t==="young")return"开整！今天也要元气满满";
 if(t==="pro")return"高效经营，数据一目了然";
 return"匠心经营 · 宾至如归"}
/* ---------- 品牌风格模板库：抖音风整套一键套用（字体效果/配色/纹理/按钮形状/边框/图标/动效） ---------- */
function bstCfg(o){return Object.assign({brandFont:"serif",uiFont:"songti",
 primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",
 text:"#191b20",muted:"#7c7769",radius:20,shape:"round",borderWidth:1,btnPad:9,
 glassStyle:"frost",glassBlur:18,glassAlpha:58,iconShape:"round",iconScale:100,
 glowStyle:"default",shineFx:true,dynFx:true,fontEffect:"none",emojiEffect:"none",
 fontWeight:400,fontStyle:"normal",letterSpacing:0.01,bgTexture:"none",
 islandMode:"classic"},o||{})}
var BRAND_STYLES=[
 ["default","无 · 默认黑金","深邃黑配香槟金，恢复出厂样子",{}],
 ["film","电影","黑场金字红点缀，胶片纹理，方角海报感",
  {bg:"#101014",side:"#000000",primary:"#c9920e",accent:"#e02323",border:"#3a3a42",
   radius:8,shape:"square",glassStyle:"clear",glassBlur:6,glassAlpha:42,
   iconShape:"square",glowStyle:"gold-outline",fontEffect:"shadow",
   fontWeight:600,letterSpacing:0.05,bgTexture:"film",uiFont:"songti"}],
 ["sport","运动","橙蓝撞色斜纹，胶囊按钮，斜体速度感",
  {bg:"#f4f6f8",side:"#0b1e3a",primary:"#e64a08",accent:"#1464d8",border:"#cfd9e4",
   text:"#10233c",muted:"#5d7186",radius:16,shape:"capsule",borderWidth:2,btnPad:11,
   glassStyle:"classic",iconShape:"capsule",iconScale:110,glowStyle:"orange-fire",
   fontWeight:700,fontStyle:"italic",letterSpacing:0.02,bgTexture:"sport",
   brandFont:"sans",uiFont:"yahei"}],
 ["tech","科技","深蓝底青色电路网格，玻璃发光",
  {bg:"#07121f",side:"#040b14",primary:"#0099cc",accent:"#7a5cff",border:"#1d3a52",
   radius:14,glassStyle:"clear",glassBlur:8,glassAlpha:46,iconScale:105,
   glowStyle:"cyan-electric",fontEffect:"glow",fontWeight:500,letterSpacing:0.03,
   bgTexture:"tech",brandFont:"sans",islandMode:"aurora"}],
 ["gufeng","古风","宣纸底楷体，棕金配朱红，留白雅致",
  {bg:"#f3ead8",side:"#3a2e1e",primary:"#8a5f24",accent:"#b03a2e",border:"#d8c49a",
   text:"#33291a",muted:"#8a7a5c",radius:12,glassStyle:"classic",iconShape:"square",
   glowStyle:"pearl",fontWeight:500,letterSpacing:0.06,bgTexture:"gufeng",
   brandFont:"kai",uiFont:"kaiti",islandMode:"gold"}],
 ["guochao","国潮","红金祥云点，楷体粗字，热闹喜庆",
  {bg:"#fdf3e3",side:"#7a1408",primary:"#c81e1e",accent:"#d98e04",border:"#ecc9a0",
   text:"#3a1c10",muted:"#96755a",radius:16,borderWidth:2,iconScale:110,
   glowStyle:"flame-red",fontEffect:"shadow",fontWeight:700,letterSpacing:0.04,
   bgTexture:"guochao",brandFont:"kai",uiFont:"kaiti",islandMode:"flame"}],
 ["hongkong","港风","霓虹招牌粉青撞色，夜市茶餐厅味",
  {bg:"#140f1e",side:"#0a0614",primary:"#e01e68",accent:"#12b5ad",border:"#3d2a52",
   radius:10,glassStyle:"clear",glassBlur:8,glassAlpha:46,glowStyle:"douyin",
   fontEffect:"glow",fontWeight:600,letterSpacing:0.03,bgTexture:"hongkong",
   brandFont:"sans",uiFont:"yahei",islandMode:"pink"}],
 ["neon","霓虹","黑底粉青电光网格，圆形图标",
  {bg:"#070714",side:"#03030a",primary:"#d400b0",accent:"#00b8cc",border:"#2c2c55",
   radius:18,shape:"capsule",glassStyle:"clear",glassBlur:6,glassAlpha:40,
   iconShape:"circle",iconScale:110,glowStyle:"purple-neon",fontEffect:"glow",
   fontWeight:600,bgTexture:"neon",brandFont:"sans",islandMode:"rainbow"}],
 ["fresh","清新","薄荷绿波点，圆润干净，轻食感",
  {bg:"#f2f8f3",side:"#0f3d2a",primary:"#00855c",accent:"#e8930c",border:"#cfe6d8",
   text:"#17352a",muted:"#6d8a7c",radius:22,iconShape:"circle",glowStyle:"mint",
   fontWeight:500,bgTexture:"fresh",brandFont:"round",uiFont:"yuanti",
   islandMode:"jade"}],
 ["girl","少女","粉紫波点胶囊，跳动字效，甜系",
  {bg:"#fff2f7",side:"#5c2340",primary:"#e84e96",accent:"#9b3fe0",border:"#f6cfe0",
   text:"#4a2438",muted:"#a97b92",radius:26,shape:"capsule",iconShape:"circle",
   iconScale:115,glowStyle:"sakura",fontEffect:"bounce",emojiEffect:"bounce",
   fontWeight:600,bgTexture:"girl",brandFont:"round",uiFont:"yuanti",
   islandMode:"pink"}],
 ["business","商务","蓝灰细条纹，方角克制，无发光",
  {bg:"#f2f4f7",side:"#16283f",primary:"#1e5aa8",accent:"#a8842f",border:"#d3dce6",
   text:"#1a2735",muted:"#66788c",radius:10,shape:"square",glassStyle:"classic",
   iconShape:"square",glowStyle:"off",shineFx:false,fontWeight:500,
   letterSpacing:0.02,bgTexture:"business",brandFont:"sans",uiFont:"pingfang",
   islandMode:"white"}],
 ["jianghu","江湖","水墨晕染楷体，粗边方角，侠气",
  {bg:"#ece5d4",side:"#211d16",primary:"#5a4632",accent:"#a83226",border:"#cbbfa3",
   text:"#2b2519",muted:"#7d7260",radius:6,shape:"square",borderWidth:2,
   glassStyle:"classic",iconShape:"square",glowStyle:"gold-outline",
   fontWeight:600,letterSpacing:0.08,bgTexture:"jianghu",brandFont:"kai",
   uiFont:"kaiti"}],
 ["nightclub","夜店","紫粉光斑黑底，胶囊发光，夜场氛围",
  {bg:"#0d0618",side:"#05020c",primary:"#9333e8",accent:"#e01e7e",border:"#372457",
   radius:20,shape:"capsule",glassStyle:"clear",glassBlur:10,glassAlpha:44,
   iconShape:"circle",iconScale:115,glowStyle:"pink-dream",fontEffect:"glow",
   emojiEffect:"glow",fontWeight:700,bgTexture:"nightclub",brandFont:"sans",
   islandMode:"rainbow"}],
 ["minimal","简约","白底灰字细点，无特效，极简",
  {bg:"#fafafa",side:"#222222",primary:"#333333",accent:"#8a8a8a",border:"#e3e3e3",
   text:"#222222",muted:"#888888",radius:14,glassStyle:"classic",
   glowStyle:"off",shineFx:false,letterSpacing:0.02,bgTexture:"minimal",
   brandFont:"sans",uiFont:"pingfang",islandMode:"white"}],
 ["cartoon","卡通","奶黄底彩色大波点，粗边跳动，童趣",
  {bg:"#fff8e6",side:"#274156",primary:"#e8640c",accent:"#2470cc",border:"#f2d492",
   text:"#33302a",muted:"#8a7f68",radius:24,shape:"capsule",borderWidth:2,btnPad:11,
   iconShape:"circle",iconScale:120,glowStyle:"peach",fontEffect:"bounce",
   emojiEffect:"bounce",fontWeight:700,bgTexture:"cartoon",brandFont:"round",
   uiFont:"yuanti"}],
 ["metal","金属","深灰拉丝纹，银白冰晶光，硬朗",
  {bg:"#1a1d21",side:"#0c0e10",primary:"#7d8794",accent:"#e8b93a",border:"#3c424a",
   radius:8,shape:"square",glassStyle:"clear",glassBlur:8,glassAlpha:48,
   iconShape:"square",glowStyle:"silver-ice",fontEffect:"shadow",fontWeight:600,
   letterSpacing:0.04,bgTexture:"metal",brandFont:"sans",uiFont:"yahei"}],
 ["flame","火焰","黑红底火焰光晕，烈焰字效",
  {bg:"#180806",side:"#0d0302",primary:"#d93a08",accent:"#ffb400",border:"#4a2418",
   radius:14,glassStyle:"clear",glassBlur:8,glassAlpha:44,glowStyle:"flame-red",
   fontEffect:"glow",fontWeight:700,bgTexture:"flame",brandFont:"sans",
   uiFont:"yahei",islandMode:"flame"}],
 ["ice","冰雪","深蓝冰晶斜纹，冰蓝发光，清冷",
  {bg:"#0a1c2e",side:"#051220",primary:"#2e8fd9",accent:"#a8e6ff",border:"#2a4a66",
   radius:16,glassStyle:"clear",glassBlur:10,glassAlpha:46,iconShape:"circle",
   glowStyle:"ice-blue",fontEffect:"glow",fontWeight:500,letterSpacing:0.03,
   bgTexture:"ice",brandFont:"round",uiFont:"yuanti",islandMode:"ice"}]];
function brandStyleById(id){
 return BRAND_STYLES.filter(function(s){return s[0]===id})[0]||BRAND_STYLES[0]}
function applyBrandStyle(id){
 var st=brandStyleById(id),cfg=bstCfg(st[3]);
 if(!S.brand)S.brand={name:"",font:"serif"};
 var nameInp=document.getElementById("br-name");
 if(nameInp&&nameInp.value.trim())syncBrandStoreName(nameInp.value.trim());
 Object.assign(S.theme,cfg);
 S.brand.font=cfg.brandFont;S.brand.style=st[0];
 applyTheme();applyBrand();save();render();
 toast("已套用「"+st[1]+"」风格并保存，全界面生效")}
/* 文字模板（抖音风）：描边/阴影/发光/彩色，一键套店名+登录名+模块名 */
var TEXT_TPLS=[["none","无","不用模板，各按原设置","","","全部"],
 ["wukong","悟空毛笔","白毛笔字墨迹浮现","悟空","","手写"],
 ["sida","四大皆空","毛笔字红刷横扫","四大皆空","","手写"],
 ["gangye","港野","港风括号红影弹出","「港野」","","港风"],
 ["hk","香港印象","港片招牌霓虹闪烁","香港\n印象","Impressions of Hong Kong","港风"],
 ["amituo","阿弥陀佛","金光呼吸","阿弥陀佛","","手写"],
 ["huayang","花样年华","复古片头缓升","花样年华","IN THE MOOD FOR LOVE","复古"],
 ["huayangred","花样年华·红","复古红金片头","花样年华","YEARS","复古"],
 ["guochao","国潮金字","鎏金流光扫过","国潮","","复古"],
 ["shanshui","山水墨字","水墨晕染浮现","山水","","手写"],
 ["xiaRi","夏日清新","清新蓝影弹出","夏天","","可爱"],
 ["yinghe","硬核","斜体硬影震动","硬核","","硬核"],
 ["gangfeng","港风霓虹","粉绿霓虹招牌闪","港风","","港风"],
 ["modeng","摩登","金字大字距缓升","摩登","MODERN","摩登"],
 ["jijia","机甲","机甲斜切电光抖","机甲","","机甲"],
 ["gete","哥特","紫光哥特呼吸","哥特","","哥特"],
 ["keai","可爱","粉边圆字蹦跳","可爱","","可爱"],
 ["huazi","花字","花色渐变流光","花字","","花字"],
 ["douyin","抖音描边","白字黑粗边弹出","","","花字"],
 ["glitch","抖音故障","粉青双影错位","","","科技感"],
 ["yellow","黑边黄字","黄字黑边招牌","","","美食"],
 ["red","红字白边","红字白描边","","","美食"],
 ["rainbow","彩虹渐变","七彩流光","","","花字"],
 ["goldglow","鎏金发光","金渐变金光呼吸","","","摩登"],
 ["neonpink","霓虹粉","粉电光闪烁","","","港风"],
 ["neoncyan","霓虹青","青电光闪烁","","","科技感"],
 ["flame","火焰字","火焰渐变呼吸","","","硬核"],
 ["ice","冰蓝字","冰蓝冷光","","","科技感"],
 ["candy","糖果描边","粉字白边甜系","","","可爱"],
 ["hollow","空心描边","透明字身金边","","","摩登"],
 ["stereo","立体投影","多层立体字","","","片头"],
 ["green","荧光绿","夜市荧光","","","美食"],
 ["purple","紫电发光","紫电光","","","哥特"],
 ["orange","橙黄渐变","橙黄黑边","","","美食"],
 ["girl","少女粉","圆体粉字","","","可爱"],
 ["jianghu","江湖墨字","墨字朱红影","","","手写"],
 ["handwrite","手写字","手写墨迹浮现","","","手写"],
 ["title","片头标题","电影片头缓升","","","片头"],
 ["retro","复古字","复古招牌缓升","","","复古"],
 ["minimal","简约字","干净大字距","","","摩登"],
 ["elegant","高端优雅","细金优雅","","","摩登"],
 ["boldtitle","粗黑标题","粗黑大标题","","","片头"],
 ["chalk","粉笔字","粉笔手写","","","手写"],
 ["stamp","印章字","朱红印章","","","复古"],
 ["cyber","赛博朋克","赛博电光抖","","","机甲"],
 ["cream","奶油圆体","奶油可可边","","","可爱"]];
var TT_CATS=["全部","美食","片尾谢幕","科技感","复古","港风","手写","硬核","摩登","机甲","哥特","可爱","片头","花字"];
var ttCat="全部";
var ttTab="tpl";
var TT_TABS=[["phrase","文案推荐"],["font","字体"],["style","样式"],["flower","花字"],["tpl","文字模板"],["anim","动画"]];
var TT_ANIMS=[["none","无动画",""],["pop","弹出","ttPop 2.4s ease-in-out infinite"],
 ["breathe","呼吸发光","ttBreathe 2.8s ease-in-out infinite"],["flicker","霓虹闪烁","ttFlicker 3s linear infinite"],
 ["rise","缓缓升起","ttRise 3.6s ease-in-out infinite"],["shake","抖动","ttShake .6s linear infinite"],
 ["ink","水墨浮现","ttInk 3.4s ease-in-out infinite"]];
function ttCardHtml(t,cur,sample){
 var on=cur===t[0];
 var demo=t[3]||sample;
 var long=demo.replace(/\n/g,"").length>=5;
 var inner=t[0]==="none"?'<span class="tt-none">⊘</span>'
  :((t[4]?'<span class="tt-sub">'+esc(t[4])+'</span>':"")
   +'<span class="tt-sample'+(long?" tt-long":"")+'" data-tt="'+t[0]+'">'+esc(demo).replace(/\n/g,"<br>")+'</span>'
   +(t[0]==="sida"?'<span class="tt-brush"></span>':"")
   +(t[0]==="huayang"?'<span class="tt-sub2">IN THE MOOD FOR LOVE</span>':"")
   +(t[0]==="huayangred"?'<span class="tt-sub" style="background:#a41623;color:#f3d9b8;padding:2px 10px;letter-spacing:.2em">IN THE MOOD FOR LOVE</span>':""));
 return '<button class="tt-card'+(on?" on":"")+'" data-act="text-tpl" data-v="'+t[0]
  +'" aria-pressed="'+on+'" title="'+esc(t[1]+" · "+t[2])+'">'
  +'<span class="tt-diamond"><i>✓</i></span>'
  +'<span class="tt-prev">'+inner+'</span>'
  +'<span class="tt-name">'+esc(t[1])+(on?" · 已套用":"")+'</span></button>'}
function __fsc103601(__fsL103600){
__fsL103600.cur=((S.brand&&S.brand.textTpl)||"none");
__fsL103600.sample=((S.brand&&S.brand.name)||S.store.name||"点食成金");
if(!TT_TABS.some(function(x){return x[0]===ttTab}))ttTab="tpl";
__fsL103600.head=('<h3 style="margin-top:22px">'+TT_TABS.filter(function(x){return x[0]===ttTab})[0][1]+'</h3>'
  +'<div class="tt-tabs">'+TT_TABS.map(function(x){
    return '<button type="button" class="'+(ttTab===x[0]?"on":"")+'" data-act="text-tt-tab" data-v="'+x[0]
     +'" aria-pressed="'+(ttTab===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>');
if(ttTab==="font"){
  __fsL103600.curFont=((S.brand&&S.brand.font)||"serif");
  return {__r:1,v:(__fsL103600.head+'<div class="tt-pick-grid">'
   +[["serif","宋体"],["sans","黑体"],["round","圆体"],["kai","楷体"]].map(function(o){
     return '<button type="button" class="tt-pick'+(__fsL103600.curFont===o[0]?" on":"")+'" data-act="text-tt-font" data-v="'+o[0]
      +'" style="font-family:'+BRAND_FONTS[o[0]]+'">'+esc(__fsL103600.sample)+'<small>'+o[1]+(__fsL103600.curFont===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>')};}
if(ttTab==="style"){
  __fsL103600.curFx=((S.theme&&S.theme.fontEffect)||"none");
  return {__r:1,v:(__fsL103600.head+'<div class="tt-pick-grid">'
   +[["none","无样式"],["stroke","描边"],["shadow","阴影"],["glow","发光"],["bounce","跳动"]].map(function(o){
     return '<button type="button" class="tt-pick'+(__fsL103600.curFx===o[0]?" on":"")+'" data-act="text-tt-style" data-v="'+o[0]
      +'">'+esc(__fsL103600.sample)+'<small>'+o[1]+(__fsL103600.curFx===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>')};}
}
function __fsc103602(__fsL103600){
if(ttTab==="anim"){
  __fsL103600.curAnim=((S.brand&&S.brand.textAnim)||"none");
  return {__r:1,v:(__fsL103600.head+'<div class="tt-pick-grid">'
   +TT_ANIMS.map(function(o){
     return '<button type="button" class="tt-pick'+(__fsL103600.curAnim===o[0]?" on":"")+'" data-act="text-tt-anim" data-v="'+o[0]
      +'"><span style="display:inline-block'+(o[2]?";animation:"+o[2]:"")+'">'+esc(__fsL103600.sample)+'</span>'
      +'<small>'+o[1]+(__fsL103600.curAnim===o[0]?" · 已选":"")+'</small></button>'}).join("")
   +'</div>')};}
__fsL103600.list=__fsL103600.list;
if(ttTab==="phrase"){
  __fsL103600.picks=(["guochao","goldglow","douyin","gangfeng","elegant","wukong","candy","neonpink"]);
  __fsL103600.list=__fsL103600.picks.map(function(id){return TEXT_TPLS.filter(function(t){return t[0]===id})[0]}).filter(Boolean)}
 else if(ttTab==="flower"){
  __fsL103600.list=TEXT_TPLS.filter(function(t){return t[5]==="花字"})}
 else{
  __fsL103600.list=TEXT_TPLS.filter(function(t){return ttCat==="全部"||t[0]==="none"||t[5]===ttCat||(ttCat==="片尾谢幕"&&(t[5]==="片头"||t[5]==="复古"))})}
}
function __fsc103603(__fsL103600){
return {__r:1,v:(__fsL103600.head
  +(ttTab==="tpl"
    ?'<div class="tt-chips">'+TT_CATS.map(function(c){return '<button class="tt-chip'+(ttCat===c?" on":"")+'" data-act="text-tpl-cat" data-v="'+c+'">'+c+'</button>'}).join("")+'</div>'
     +'<div class="tt-size-row"><span>文字大小</span><input type="range" id="br-tt-size" min="50" max="200" step="5" value="'+(((S.brand&&S.brand.textTplSize)||100))+'" aria-label="文字大小"><b id="br-tt-size-v">'+(((S.brand&&S.brand.textTplSize)||100))+'%</b><button class="btn" data-act="text-tpl-size-reset">恢复100%</button></div>'
    :"")
  +'<div class="tt-grid">'
  +__fsL103600.list.map(function(t){return ttCardHtml(t,__fsL103600.cur,__fsL103600.sample)}).join("")
  +'</div>')};
}
function textTemplateHtml(){var __fsL103600={__this:this,__args:arguments};var __hs=[__fsc103601,__fsc103602,__fsc103603];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103600);if(__o&&__o.__r)return __o.v}}
function applyTextTpl(id){
 if(!S.brand)S.brand={name:"",font:"serif"};
 S.brand.textTpl=id;applyBrand();save();render();
 var t=TEXT_TPLS.filter(function(x){return x[0]===id})[0];
 toast(id==="none"?"文字模板已去掉，各按原设置":"已套用「"+(t?t[1]:id)+"」文字模板，店名登录名模块名全生效并保存")}
function brandStyleLibraryHtml(){
 var cur=(S.brand&&S.brand.style)||"default";
 var sample=(S.brand&&S.brand.name)||S.store.name||"点食成金";
 return '<h3 style="margin-top:22px">风格模板库 · 一键套用整套</h3>'
  +'<div class="bst-grid">'
  +BRAND_STYLES.map(function(s){
   var c=bstCfg(s[3]),on=cur===s[0];
   var btnR=c.shape==="capsule"?"999px":c.shape==="square"?"7px":"14px";
   return '<button class="bst-card'+(on?" on":"")+'" data-act="brand-style" data-v="'+s[0]
    +'" aria-pressed="'+on+'">'
    +'<span class="bst-prev tex-'+c.bgTexture+'" style="display:flex;background-color:'+c.bg+'">'
    +'<span class="bst-name" style="font-family:'+BRAND_FONTS[c.brandFont]
    +';color:'+c.primary+'">'+esc(sample)+'</span>'
    +'<span class="bst-row"><span class="bst-btn" style="background:'+c.primary
    +';border-radius:'+btnR+'">主按钮</span>'
    +'<span class="bst-dot" style="background:'+c.accent+'"></span>'
    +'<span class="bst-dot" style="background:'+c.side+'"></span>'
    +'<span class="bst-dot" style="background:'+c.border+'"></span></span></span>'
    +'<span class="bst-meta" style="display:block"><b>'+s[1]
    +(on?' <span class="badge b-free">已套用</span>':"")+'</b>'
    +'<span class="muted">'+s[2]+'</span></span></button>'}).join("")
  +'</div>'}
function syncBrandStoreName(name){
 name=(name||"").trim();if(!name)return;
 S.store.name=name;
 if(!S.brand)S.brand={name:name,font:"serif"};S.brand.name=name;
 var ms=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 if(!ms&&S.storeAccounts)ms=S.storeAccounts.filter(function(x){
  return x.id===S.currentStoreId})[0]||null;
 if(ms)ms.storeName=name}
function brandPersonalHtml(){
 var logo=safeQr(S.store.logo),name=(S.brand&&S.brand.name)||S.store.name||"";
 return '<div class="card" id="brandCard"><h3>品牌个性化</h3>'
  +'<div class="grid2"><label class="f"><span>店名</span><input id="br-name" aria-label="店名" value="'
  +esc(name)+'" placeholder="'+esc(S.store.name)+'"></label>'
  +'<label class="f"><span>店名字体</span><select id="br-font" aria-label="店名字体">'
  +[["serif","宋体"],["sans","黑体"],["round","圆体"],["kai","楷体"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((S.brand&&S.brand.font)===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>左上角店名大小</span><input type="range" id="br-name-size" min="18" max="40" step="1" value="'+(((S.brand&&S.brand.nameSize)||27))+'" aria-label="左上角店名大小"><b id="br-name-size-v">'+(((S.brand&&S.brand.nameSize)||27))+'</b></label>'
  +'<label class="f"><span>左上角店名颜色</span><input type="color" id="br-name-color" value="'+esc((S.brand&&S.brand.nameColor)||"#b98a45")+'" aria-label="左上角店名颜色"></label></div>'
  +'<div class="hero" style="margin:14px 0;--hero-bg:'+heroCfg().bg
  +';--hero-fg:'+heroCfg().fg+'"><div class="row" style="align-items:center;gap:14px">'
  +(logo?'<img loading="lazy" decoding="async" src="'+esc(logo)+'" alt="店铺店标" style="width:58px;height:58px;object-fit:contain;border-radius:14px">'
    :'<span class="sb-seal" aria-hidden="true">'+esc((name||"店").charAt(0))+'</span>')
  +'<div class="h-store" id="br-preview-name">'+esc(name)+'</div></div></div>'
  +'<div class="row"><label class="btn">上传店标<input type="file" id="brand-logo" accept="image/*" style="display:none" aria-label="上传店标"></label>'
  +(logo?'<button class="btn" data-act="brand-logo-clear">去掉店标</button>':"")
  +'<button class="btn" data-act="brand-name-reset">恢复鎏金</button><button class="btn pri" data-act="brand-save">保存店名和字体</button></div>'
  +textTemplateHtml()
  +''
  +'<div class="cols">'
  +'<label class="f"><span>系统品牌名</span><input id="txt-brand"'+brandLockAttr()+' value="'
  +esc((S.sysBrand&&S.sysBrand.name)||"点食成金")+'" aria-label="品牌名"></label></div>'
  +'<h3 style="margin-top:18px">模块名</h3><div class="cols">'
  +ALL_MODULES.map(function(m){
    return '<label class="f"><span>'+esc(m[1])+'</span><input data-txt-module="'+m[0]
     +'" value="'+esc(moduleLabel(m[0],m[1]))+'" aria-label="'+esc(m[1])+'模块名"></label>'}).join("")
  +'</div><h3 style="margin-top:18px">按钮名</h3><div class="cols">'
  +BTN_LABELS.map(function(b){
    return '<label class="f"><span>'+esc(b[1])+'</span><input data-txt-btn="'+b[0]
     +'" value="'+esc(btnLabel(b[0]))+'" aria-label="'+esc(b[1])+'按钮名"></label>'}).join("")
  +'</div><div class="row" style="margin-top:12px">'
  +'<button class="btn" data-act="custom-text-reset">恢复默认文字</button></div>'
  +'</div>'
  +brandArchiveHtml()
  +'<div class="card" id="themeCard"><h3>主题</h3>'+brandStyleLibraryHtml()+'</div>'}

/* ---------- 定制品牌参数归档 + 整体升级冲突检测 ----------
   每个定制品牌一份档案：个性参数整包快照（主题/品牌/系统品牌名/模块按钮改名/
   店名店标业态/桌码/抽奖/小程序开关与装修/顶部布局），不含密钥与会员数据。
   归档时同时存当时新版默认值快照；整体升级后逐项比对：
   ①定制值被新版默认覆盖 ②参数类型变了 ③参数被新版删掉/改名
   ④新版新增参数（提示）⑤档案哈希对不上（被改动）。
   检测只报告不自动改，应用归档才恢复，升级不冲掉定制。 */
function baClone(o){try{return JSON.parse(JSON.stringify(o==null?null:o))}catch(e){return null}}
function baSanitize(o){
 if(Array.isArray(o))return o.map(baSanitize);
 if(o&&typeof o==="object"){var out={};
  Object.keys(o).forEach(function(k){
   if(/secret|token|password|passhash|passwd/i.test(k))return;
   out[k]=baSanitize(o[k])});
  return out}
 return o}
function baStable(o){
 if(Array.isArray(o))return "["+o.map(baStable).join(",")+"]";
 if(o&&typeof o==="object")return "{"+Object.keys(o).sort().map(function(k){
  return JSON.stringify(k)+":"+baStable(o[k])}).join(",")+"}";
 return JSON.stringify(o==null?null:o)}
function baHash(str){var h=5381;for(var i=0;i<str.length;i++)
 h=(((h<<5)+h)+str.charCodeAt(i))>>>0;return h.toString(16)}
function __fsc103605(__fsL103604){
try{ensureMiniOrder()}catch(e){}
try{ensureMiniDecor()}catch(e){}
__fsL103604.st=(S.store||{});
}
function __fsc103606(__fsL103604){
return {__r:1,v:(baSanitize({
  theme:baClone(S.theme||{}),
  brand:baClone(S.brand||{}),
  sysBrand:baClone(S.sysBrand||{}),
  customLabels:baClone(S.customLabels||{modules:{},buttons:{}}),
  store:{name:__fsL103604.st.name||"",logo:__fsL103604.st.logo||"",mode:__fsL103604.st.mode||"",
   tableQr:baClone(__fsL103604.st.tableQr||{}),lottery:baClone(__fsL103604.st.lottery||{})},
  miniOrder:baClone(S.miniOrder||{}),
  miniDecor:baClone(S.miniDecor||{}),
  topLayout:baClone(S.topLayout||{order:[],sizes:{}})}))};
}
function brandParamsCollect(){var __fsL103604={__this:this,__args:arguments};var __hs=[__fsc103605,__fsc103606];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103604);if(__o&&__o.__r)return __o.v}}
function brandParamDefaults(){
 return{theme:Object.assign(bstCfg({}),{fontsize:15,bgImage:"",bgOpacity:0.35,bgBlur:0,
   hero:{bg:"#F5EFE6",fg:"#191b20",scale:100,w:100},
   today:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322},
   clock:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100},
   topNav:{show:true,w:0,h:48,fs:14,fg:"#111111",bg:"#ffffff",hidden:[]},
   tableScroll:false,islandShow:{busy:false,free:false,reserved:false},
   tableBg:{free:{mode:"solid",color:"#F5EFE6"},busy:{mode:"solid",color:"#ef4444"},
    prebill:{mode:"solid",color:"#fbcfe8"},reserved:{mode:"solid",color:"#3b82f6"},
    paid:{mode:"solid",color:"#22c55e"}}}),
  brand:{name:"",font:"serif",style:"default",textTpl:"none",
   textTplSize:100,nameSize:27,nameColor:""},
  sysBrand:{name:"点食成金",sub:"收银点餐系统",
   maint:"维护电话 18641257928 / 微信 18641257928",
   hqPhone:"18641257928",hqWechat:"18641257928",hqQr:HQ_QR_DEFAULT},
  customLabels:{modules:{},buttons:{}},
  store:{name:"",logo:"",mode:"中餐"},
  miniOrder:{enabled:true,name:"",payFirst:false,autoOpen:true,
   allowAdd:true,allowCall:true},
  miniDecor:{theme:"kfc",templateId:"",homeStyle:"hero",
   orderStyle:"bigimg",layout:"grid",showMember:true,showPromo:true,
   hideEmptyCats:true,hiddenCats:[],tags:"招牌,热卖,新品",
   notice:"",bannerTitle:"",bannerSub:"",colors:{},bgImg:""},
  topLayout:{order:[],sizes:{}}}}
function baFlatten(o,prefix,out){
 out=out||{};prefix=prefix||"";
 if(o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length){
  Object.keys(o).forEach(function(k){
   baFlatten(o[k],prefix?prefix+"."+k:k,out)});
  return out}
 out[prefix]=o;return out}
function baCustomPaths(params,defaults){
 var pf=baFlatten(params),df=baFlatten(defaults),out=[];
 Object.keys(pf).forEach(function(k){
  if(/20261219|Restored|islandOff|beigeBlocks|paidGreen|todayGold/.test(k))return;
  if((k in df||k.indexOf("customLabels.")===0)
   &&baStable(pf[k])!==baStable(df[k]))out.push(k)});
 return out}
function brandArchiveEnsure(){
 if(!Array.isArray(S.brandArchives))S.brandArchives=[];
 return S.brandArchives}
function brandArchiveCreate(note){
 var list=brandArchiveEnsure(),params=brandParamsCollect(),
  defaults=brandParamDefaults();
 var acc=(S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]||{};
 var now=new Date(),p2=function(n){return (n<10?"0":"")+n};
 var arch={id:uid("ba"),schema:1,
  brandName:(S.brand&&S.brand.name)||(S.store&&S.store.name)||"",
  storeName:(S.store&&S.store.name)||"",
  merchantId:String(acc.merchantId||""),storeId:S.currentStoreId||"",
  appVersion:APP_VERSION,
  createdAt:now.getFullYear()+"-"+p2(now.getMonth()+1)+"-"+p2(now.getDate())
   +" "+p2(now.getHours())+":"+p2(now.getMinutes()),
  note:String(note||"").slice(0,60),
  customCount:baCustomPaths(params,defaults).length,
  hash:baHash(baStable(params)),params:params,defaults:defaults};
 list.unshift(arch); /* 归档不限份数（罗夏 2026-12-19） */
 save();return arch}
function brandArchiveById(id){
 return brandArchiveEnsure().filter(function(a){return a.id===id})[0]||null}
function __fsc103608(__fsL103607){
__fsL103607.a=(brandArchiveById(__fsL103607.id));
if(!__fsL103607.a||!__fsL103607.a.params)return {__r:1,v:(false)};
__fsL103607.p=(baClone(__fsL103607.a.params));
if(__fsL103607.p.theme)S.theme=__fsL103607.p.theme;
if(__fsL103607.p.brand)S.brand=__fsL103607.p.brand;
if(__fsL103607.p.sysBrand)S.sysBrand=__fsL103607.p.sysBrand;
if(__fsL103607.p.customLabels)S.customLabels=__fsL103607.p.customLabels;
if(__fsL103607.p.store){if(__fsL103607.p.store.name)syncBrandStoreName(__fsL103607.p.store.name);
  S.store.logo=__fsL103607.p.store.logo||"";if(__fsL103607.p.store.mode){S.store.mode=__fsL103607.p.store.mode;S.store.modeChosen=true}
  if(__fsL103607.p.store.tableQr)S.store.tableQr=__fsL103607.p.store.tableQr;
  if(__fsL103607.p.store.lottery)S.store.lottery=__fsL103607.p.store.lottery}
}
function __fsc103609(__fsL103607){
if(__fsL103607.p.miniOrder)S.miniOrder=__fsL103607.p.miniOrder;
if(__fsL103607.p.miniDecor)S.miniDecor=__fsL103607.p.miniDecor;
if(__fsL103607.p.topLayout)S.topLayout=__fsL103607.p.topLayout;
applyTheme();
applyBrand();
save();
render();
return {__r:1,v:(true)};
}
function brandArchiveApply(id){var __fsL103607={__this:this,__args:arguments};__fsL103607.id=id;var __hs=[__fsc103608,__fsc103609];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103607);if(__o&&__o.__r)return __o.v}}
function baShow(v){
 if(v===undefined)return"（无）";
 var s=typeof v==="string"?v:baStable(v);
 return s.length>42?s.slice(0,42)+"…":s}
function __fsc103611(__fsL103610){
if(!__fsL103610.arch||!__fsL103610.arch.params)return {__r:1,v:([])};
__fsL103610.out=([]);__fsL103610.cur=(brandParamsCollect());__fsL103610.defs=(brandParamDefaults());
if(__fsL103610.arch.hash&&__fsL103610.arch.hash!==baHash(baStable(__fsL103610.arch.params)))
  __fsL103610.out.push({path:"档案本身",kind:"档案已被改动",severity:"high",
   archived:__fsL103610.arch.hash,current:baHash(baStable(__fsL103610.arch.params))});
__fsL103610.af=(baFlatten(__fsL103610.arch.params));__fsL103610.cf=(baFlatten(__fsL103610.cur));__fsL103610.df=(baFlatten(__fsL103610.defs));__fsL103610.odf=(baFlatten(__fsL103610.arch.defaults||{}));
__fsL103610.custom=(baCustomPaths(__fsL103610.arch.params,__fsL103610.arch.defaults||__fsL103610.defs));
__fsL103610.customSet=({});
__fsL103610.custom.forEach(function(k){__fsL103610.customSet[k]=1});
}
function __fsc103612(__fsL103610){
Object.keys(__fsL103610.af).forEach(function(k){
  if(/20261219|Restored|islandOff|beigeBlocks|paidGreen|todayGold/.test(k))return;
  var av=__fsL103610.af[k];
  if(!(k in __fsL103610.cf)){
   if(__fsL103610.customSet[k])__fsL103610.out.push({path:k,kind:"参数已被新版删掉或改名",
    severity:"high",archived:av,current:undefined});
   return}
  var cv=__fsL103610.cf[k];
  if(typeof av!==typeof cv&&av!=null&&cv!=null){
   __fsL103610.out.push({path:k,kind:"参数类型变了",severity:"high",
    archived:av,current:cv});return}
  if(__fsL103610.customSet[k]&&baStable(cv)!==baStable(av)
   &&baStable(cv)===baStable(__fsL103610.df[k]))
   __fsL103610.out.push({path:k,kind:"定制值被新版默认覆盖",severity:"mid",
    archived:av,current:cv})});
Object.keys(__fsL103610.df).forEach(function(k){
  if(!(k in __fsL103610.af)&&!(k in __fsL103610.odf))
   __fsL103610.out.push({path:k,kind:"新版新增参数",severity:"low",
    archived:undefined,current:__fsL103610.df[k]})});
return {__r:1,v:(__fsL103610.out)};
}
function brandArchiveConflicts(arch){var __fsL103610={__this:this,__args:arguments};__fsL103610.arch=arch;var __hs=[__fsc103611,__fsc103612];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103610);if(__o&&__o.__r)return __o.v}}
function brandArchiveUpgradeCheck(force){
 var list=brandArchiveEnsure();
 if(!S.brandArchiveMeta)S.brandArchiveMeta={};
 var meta=S.brandArchiveMeta;
 if(!force&&meta.lastVersion===APP_VERSION)return meta.report||null;
 var acc=(S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]||{};
 var mine=list.filter(function(a){
  return !a.merchantId||a.merchantId===String(acc.merchantId||"")});
 var target=mine[0]||list[0]||null;
 var conflicts=target?brandArchiveConflicts(target):[];
 var report={version:APP_VERSION,archiveId:target?target.id:"",
  brandName:target?target.brandName:"",checkedAt:Date.now(),
  high:conflicts.filter(function(c){return c.severity==="high"}).length,
  mid:conflicts.filter(function(c){return c.severity==="mid"}).length,
  low:conflicts.filter(function(c){return c.severity==="low"}).length,
  conflicts:conflicts.slice(0,60)};
 meta.lastVersion=APP_VERSION;meta.report=report;save();
 if(target&&(report.high||report.mid))
  setTimeout(function(){try{toast("升级冲突检测："+report.brandName
   +" 有 "+(report.high+report.mid)+" 处定制参数受影响，"
   +"到自定义系统→定制品牌参数归档查看")}catch(e){}},800);
 return report}
function brandArchiveHtml(){
 var list=brandArchiveEnsure();
 var rep=(S.brandArchiveMeta&&S.brandArchiveMeta.report)||null;
 var h='<div class="card" id="brandArchiveCard"><h3>定制品牌参数归档</h3>'
  +'<div class="row"><input id="ba-note" placeholder="归档备注，如 客户品牌名" '
  +'style="flex:1;min-width:180px" aria-label="归档备注">'
  +'<button class="btn pri" data-act="brand-archive-save">保存当前为归档</button>'
  +'<button class="btn" data-act="brand-archive-check">升级冲突检测</button>'
  +'<label class="btn">导入归档<input type="file" id="ba-import" '
  +'accept=".json,application/json" style="display:none" aria-label="导入归档"></label></div>';
 if(!list.length)h+='<div class="muted" style="margin-top:12px">暂无归档</div>';
 else h+='<div style="margin-top:12px">'+list.map(function(a){
   return '<div class="row" style="justify-content:space-between;'
    +'border-top:1px solid var(--border);padding:10px 0">'
    +'<div><b>'+esc(a.brandName||a.storeName||"未命名品牌")+'</b>'
    +(a.merchantId?' <span class="muted">商户号 '+esc(a.merchantId)+'</span>':"")
    +'<div class="muted">'+esc(a.appVersion||"")+' · '+esc(a.createdAt||"")
    +' · 自定义 '+(a.customCount||0)+' 项 · 校验 '+esc(a.hash||"")
    +(a.note?' · '+esc(a.note):"")+'</div></div>'
    +'<div class="row"><button class="btn" data-act="brand-archive-apply" data-v="'
    +a.id+'">应用</button>'
    +'<button class="btn" data-act="brand-archive-export" data-v="'+a.id+'">导出</button>'
    +'<button class="btn" data-act="brand-archive-del" data-v="'+a.id+'">删除</button>'
    +'</div></div>'}).join("")+'</div>';
 if(rep){
  h+='<h3 style="margin-top:18px">升级冲突检测 · '+esc(rep.version||"")
   +(rep.brandName?' · '+esc(rep.brandName):"")+'</h3>'
   +'<div class="row"><span class="badge '+(rep.high?"b-busy":"b-free")+'">严重 '
   +rep.high+'</span><span class="badge">覆盖 '+rep.mid+'</span>'
   +'<span class="badge b-free">新增参数 '+rep.low+'</span></div>';
  if(rep.conflicts&&rep.conflicts.length)
   h+='<div style="margin-top:10px">'+rep.conflicts.slice(0,30).map(function(c){
     return '<div class="row" style="justify-content:space-between;'
      +'border-top:1px solid var(--border);padding:8px 0">'
      +'<div><b>'+esc(c.path)+'</b> <span class="muted">'+esc(c.kind)+'</span></div>'
      +'<div class="muted">'+esc(baShow(c.archived))+' → '
      +esc(baShow(c.current))+'</div></div>'}).join("")+'</div>';
  else h+='<div class="muted" style="margin-top:10px">无冲突</div>'}
 return h+'</div>'}
setTimeout(function(){try{brandArchiveUpgradeCheck(false)}catch(e){}},1600);

function __fsc103614(__fsL103613){
__fsL103613.b=(S.brand||{});
if(document.body){document.body.setAttribute("data-text-tpl",__fsL103613.b.textTpl||"none");
  document.body.setAttribute("data-text-anim",__fsL103613.b.textAnim||"none");
  document.body.classList.toggle("tt-anim-on",!!__fsL103613.b.textAnim&&__fsL103613.b.textAnim!=="none")}
document.documentElement.style.setProperty("--tt-scale",String(Math.max(50,Math.min(200,+__fsL103613.b.textTplSize||100))/100));
document.documentElement.style.setProperty("--tt-store-base",(Math.max(18,Math.min(40,+__fsL103613.b.nameSize||27)))+"px");
document.documentElement.style.setProperty("--brand-font",
  BRAND_FONTS[__fsL103613.b.font]||BRAND_FONTS.serif);
ensureCustomText();
renderLoginChip();
__fsL103613.jf=($("#joinFab"));
if(__fsL103613.jf){__fsL103613.jsvg=(__fsL103613.jf.querySelector("svg"));
  __fsL103613.jf.textContent="";if(__fsL103613.jsvg)__fsL103613.jf.appendChild(__fsL103613.jsvg);
  __fsL103613.jf.appendChild(document.createTextNode(btnLabel("joinMember")));
  __fsL103613.jf.setAttribute("aria-label",btnLabel("joinMember"))}
__fsL103613.sb=(S.sysBrand||{name:"点食成金",sub:"收银点餐系统"});
}
function __fsc103615(__fsL103613){
document.title=(__fsL103613.sb.name||"点食成金")+(__fsL103613.sb.sub||"收银点餐系统");
__fsL103613.seal=($("#sbSeal"));
if(__fsL103613.seal)__fsL103613.seal.textContent=brandSealChar(__fsL103613.sb.name);
__fsL103613.bn=($("#sysBrandName"));
if(__fsL103613.bn)__fsL103613.bn.textContent=__fsL103613.sb.name||"点食成金";
__fsL103613.ms=((typeof merchantLoggedStore==="function")?merchantLoggedStore():null);
if(!__fsL103613.ms&&S.storeAccounts)__fsL103613.ms=S.storeAccounts.filter(function(x){
  return x.id===S.currentStoreId})[0]||S.storeAccounts[0]||null;
__fsL103613.sn=($("#storeName"));
}
function __fsc103616(__fsL103613){
if(__fsL103613.sn){__fsL103613.sn.textContent=(__fsL103613.ms&&__fsL103613.ms.storeName)||(S.brand&&S.brand.name)||S.store.name||"";
  __fsL103613.sn.style.fontFamily=BRAND_FONTS[__fsL103613.b.font]||"";
  __fsL103613.sn.style.fontSize=__fsL103613.b.nameSize?(Math.max(18,Math.min(40,+__fsL103613.b.nameSize||27))+"px"):"";
  if(__fsL103613.b.nameColor){__fsL103613.sn.style.background="none";__fsL103613.sn.style.color=__fsL103613.b.nameColor;
   __fsL103613.sn.style.webkitTextFillColor=__fsL103613.b.nameColor}
  else{__fsL103613.sn.style.background="";__fsL103613.sn.style.color="";__fsL103613.sn.style.webkitTextFillColor=""}}
__fsL103613.bp=($("#br-preview-name"));
}
function __fsc103617(__fsL103613){
if(__fsL103613.bp){__fsL103613.bp.style.fontFamily=BRAND_FONTS[__fsL103613.b.font]||"";
  __fsL103613.bp.style.fontSize=__fsL103613.b.nameSize?(Math.max(18,Math.min(40,+__fsL103613.b.nameSize||27))+"px"):"";
  __fsL103613.bp.style.color=__fsL103613.b.nameColor||""}
}
function applyBrand(){var __fsL103613={__this:this,__args:arguments};var __hs=[__fsc103614,__fsc103615,__fsc103616,__fsc103617];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103613);if(__o&&__o.__r)return __o.v}}
/* 客户集团管理账号：连锁客户自己的总部账号，只管旗下门店，看不到别的商家 */
function currentGroup(){
 if(!S.account||S.account.role!=="group")return null;
 return S.groups.filter(function(g){return g.id===S.account.groupId})[0]||null}
function groupStores(g){g=g||currentGroup();if(!g)return[];
 return S.storeAccounts.filter(function(x){return x.groupId===g.id})}

function closeStoreAcct(x){x.status="disabled";x.disableAt=today();log("停用门店账号",x.storeName)}
function openStoreAcct(x){x.status="active";x.disableAt="";
 if(!x.license&&!x.licRequired&&x.expire&&x.expire<today()){var dd=new Date();dd.setFullYear(dd.getFullYear()+1);x.expire=dateStr(dd)}
 log("恢复开通门店",x.storeName)}

function bossStatus(){
 var b=S.bossAI;
 if(!b.chargeOn)return{state:"free",daysLeft:0};
 if(b.unlocked)return{state:"unlocked",daysLeft:0};
 if(b.trialStart){
  var used=Math.floor((Date.now()-new Date(b.trialStart+"T00:00:00").getTime())/86400000);
  var left=b.trialDays-used;
  if(left>0)return{state:"trial",daysLeft:left}}
 return{state:"locked",daysLeft:0}}
function dateStr(d){return fmtLocalDate(d)}
function daysAgo(n){var d=new Date(bizToday()+"T12:00:00");d.setDate(d.getDate()-n);return dateStr(d)}
function __fsc103619(__fsL103618){
__fsL103618.sum=function sum(list,f){return list.reduce(function(s,x){return s+f(x)},0)};
}
function __fsc103620(__fsL103618){
__fsL103618.cur=(S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(anaRange-1)}));
__fsL103618.prev=(S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(anaRange*2-1)&&billBizDate(b)<daysAgo(anaRange-1)}));
__fsL103618.rev=(__fsL103618.sum(__fsL103618.cur,function(b){return b.paid}));__fsL103618.prevRev=(__fsL103618.sum(__fsL103618.prev,function(b){return b.paid}));
__fsL103618.dishMap=({});__fsL103618.itemRev=(0);__fsL103618.itemCost=(0);
__fsL103618.cur.forEach(function(b){b.items.forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId)||S.dishes.filter(function(x){return x.name===i.name})[0];
  var cost=(d&&d.cost!=null?d.cost:i.price*0.35)*(i.weight?i.weight*i.qty:i.qty);
  __fsL103618.itemRev+=i.price*i.qty;__fsL103618.itemCost+=cost;
  var key=d?d.name:i.name;
  if(!__fsL103618.dishMap[key])__fsL103618.dishMap[key]={name:key,qty:0,rev:0,cost:0,price:d?d.price:i.price};
  __fsL103618.dishMap[key].qty+=i.qty;__fsL103618.dishMap[key].rev+=i.price*i.qty;__fsL103618.dishMap[key].cost+=cost})});
__fsL103618.dishes=(Object.keys(__fsL103618.dishMap).map(function(k){var x=__fsL103618.dishMap[k];
  x.margin=x.rev?((x.rev-x.cost)/x.rev*100):0;return x})
  .sort(function(a,b){return b.rev-a.rev}));
__fsL103618.hours=({});
__fsL103618.cur.forEach(function(b){var hh=b.time.slice(0,2);
  if(!__fsL103618.hours[hh])__fsL103618.hours[hh]={n:0,rev:0};__fsL103618.hours[hh].n++;__fsL103618.hours[hh].rev+=b.paid});
__fsL103618.hourList=(Object.keys(__fsL103618.hours).sort().map(function(h){return{h:h,n:__fsL103618.hours[h].n,rev:__fsL103618.hours[h].rev}}));
__fsL103618.peak=(__fsL103618.hourList.slice().sort(function(a,b){return b.n-a.n})[0]);
__fsL103618.memberBills=({});
__fsL103618.cur.forEach(function(b){if(b.memberPhone)
  __fsL103618.memberBills[b.memberPhone]=(__fsL103618.memberBills[b.memberPhone]||0)+1});
__fsL103618.memberPhones=(Object.keys(__fsL103618.memberBills));
__fsL103618.repeat=(__fsL103618.memberPhones.filter(function(p){return __fsL103618.memberBills[p]>=2}).length);
__fsL103618.lowStock=(S.inventory.filter(function(i){return i.qty<=i.warn}));
__fsL103618.lossItems=(S.inventory.filter(function(i){return (i.loss||0)>0})
  .map(function(i){return{name:i.name,loss:i.loss,unit:i.unit,
   rate:(i.qty+i.loss)?(i.loss/(i.qty+i.loss)*100):0}})
  .sort(function(a,b){return b.rate-a.rate}));
}
function __fsc103621(__fsL103618){
__fsL103618.voided=(S.bills.filter(function(b){return b.voided&&billBizDate(b)>=daysAgo(anaRange-1)}).length);
__fsL103618.trend=([]);__fsL103618.tn=(Math.min(anaRange,14));
for(__fsL103618.i=(__fsL103618.tn-1);__fsL103618.i>=0;__fsL103618.i--){__fsL103618.ds=(daysAgo(__fsL103618.i));
  __fsL103618.trend.push({d:__fsL103618.ds.slice(5),rev:__fsL103618.sum(S.bills.filter(function(b){
   return !b.voided&&billBizDate(b)===__fsL103618.ds}),function(b){return b.paid})})}
return {__r:1,v:({cur:__fsL103618.cur,rev:__fsL103618.rev,prevRev:__fsL103618.prevRev,
  change:__fsL103618.prevRev?((__fsL103618.rev-__fsL103618.prevRev)/__fsL103618.prevRev*100):(__fsL103618.rev?100:0),
  orders:__fsL103618.cur.length,avg:__fsL103618.cur.length?__fsL103618.rev/__fsL103618.cur.length:0,
  margin:__fsL103618.itemRev?((__fsL103618.itemRev-__fsL103618.itemCost)/__fsL103618.itemRev*100):0,
  profit:__fsL103618.itemRev-__fsL103618.itemCost,dishes:__fsL103618.dishes,hourList:__fsL103618.hourList,peak:__fsL103618.peak,
  memberCount:S.members.length,
  newMembers:S.members.filter(function(m){return m.joinedAt&&m.joinedAt>=daysAgo(anaRange-1)}).length,
  repeatRate:__fsL103618.memberPhones.length?(__fsL103618.repeat/__fsL103618.memberPhones.length*100):0,
  memberBills:__fsL103618.sum(__fsL103618.cur,function(b){return b.memberPhone?1:0}),
  lowStock:__fsL103618.lowStock,lossItems:__fsL103618.lossItems,voided:__fsL103618.voided,trend:__fsL103618.trend,
  discountBills:__fsL103618.cur.filter(function(b){return b.discount<90}).length})};
}
function bossAnalysis(){var __fsL103618={__this:this,__args:arguments};var __hs=[__fsc103619,__fsc103620,__fsc103621];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103618);if(__o&&__o.__r)return __o.v}}
function __fsc103623(__fsL103622){
__fsL103622.w=([]);
if(__fsL103622.a.prevRev&&__fsL103622.a.change<=-20)__fsL103622.w.push(["高","营收下降 "+Math.abs(__fsL103622.a.change).toFixed(1)+ "%"]);
if(__fsL103622.a.orders&&__fsL103622.a.margin<50)__fsL103622.w.push(["高","综合毛利率 "+__fsL103622.a.margin.toFixed(1)+ "%"]);
if(__fsL103622.a.lowStock.length)__fsL103622.w.push(["中","低库存："+__fsL103622.a.lowStock.map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、")]);
__fsL103622.sold=(S.dishes.filter(function(d){return d.soldout}));
if(__fsL103622.sold.length)__fsL103622.w.push(["中","已沽清 "+__fsL103622.sold.length+" 道菜："+__fsL103622.sold.map(function(d){return d.name}).join("、")]);
if(__fsL103622.a.lossItems.length&&__fsL103622.a.lossItems[0].rate>=10)__fsL103622.w.push(["中",__fsL103622.a.lossItems[0].name+"损耗率 "+__fsL103622.a.lossItems[0].rate.toFixed(1)+ "%"]);
if(__fsL103622.a.voided)__fsL103622.w.push(["中","退单 "+__fsL103622.a.voided+ " 单"]);
if(__fsL103622.a.discountBills>=3)__fsL103622.w.push(["低","大折扣单 "+__fsL103622.a.discountBills+ " 单"]);
__fsL103622.failed=((S.printQueue||[]).filter(function(j){return j.status==="failed"}).length);
if(__fsL103622.failed)__fsL103622.w.push(["高","打印队列 "+__fsL103622.failed+ " 单待补打"]);
}
function __fsc103624(__fsL103622){
if(__fsL103622.a.memberCount&&__fsL103622.a.repeatRate<20&&__fsL103622.a.memberBills>=5)__fsL103622.w.push(["低","会员复购率 "+__fsL103622.a.repeatRate.toFixed(0)+ "%"]);
if(!__fsL103622.w.length)__fsL103622.w.push(["低","暂无异常"]);
return {__r:1,v:(__fsL103622.w)};
}
function bossWarnings(a){var __fsL103622={__this:this,__args:arguments};__fsL103622.a=a;var __hs=[__fsc103623,__fsc103624];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103622);if(__o&&__o.__r)return __o.v}}
function __fsc103626(__fsL103625){
__fsL103625.rows=([]);__fsL103625.rangeTxt=(anaRange===1?"今日":anaRange===365?"全部":"近"+anaRange+"天");
if(__fsL103625.a.orders)__fsL103625.rows.push(["营收",__fsL103625.rangeTxt+"营收 "+money(__fsL103625.a.rev)+" · "+__fsL103625.a.orders+" 单 · 客单 "+money(__fsL103625.a.avg)+(__fsL103625.a.prevRev?" · 较上期 "+(__fsL103625.a.change>=0?"涨 ":"跌 ")+Math.abs(__fsL103625.a.change).toFixed(1)+"%":""),
   __fsL103625.a.change<=-10?"查低峰引流和退单折扣":"保持出品速度，盯客单变化","reports","看报表"]);
 else __fsL103625.rows.push(["营收",__fsL103625.rangeTxt+"暂无结账单 · 桌台 "+S.tables.length+" 张 · 菜品 "+S.dishes.length+" 道",
   "先开台点菜结账，营收建议按真账单生成","biz","去营业"]);
__fsL103625.top=(__fsL103625.a.dishes[0]);
if(__fsL103625.top)__fsL103625.rows.push(["热销",__fsL103625.top.name+" 卖 "+__fsL103625.top.qty+" 份 · 营收 "+money(__fsL103625.top.rev)+" · 毛利率 "+__fsL103625.top.margin.toFixed(0)+"%",
   "备足原料，放菜单前面主推","store","看菜品"]);
__fsL103625.soldNames=({});
__fsL103625.a.dishes.forEach(function(d){__fsL103625.soldNames[d.name]=1});
__fsL103625.slow=(S.dishes.filter(function(d){return !__fsL103625.soldNames[d.name]&&!d.soldout}));
if(__fsL103625.a.orders&&__fsL103625.slow.length)__fsL103625.rows.push(["滞销",__fsL103625.rangeTxt+"没卖出 "+__fsL103625.slow.length+" 道："+__fsL103625.slow.slice(0,3).map(function(d){return d.name}).join("、"),
   "做套餐搭配或下架换新菜","marketing","做活动"]);
__fsL103625.lowM=(__fsL103625.a.dishes.filter(function(d){return d.margin<55})[0]);
if(__fsL103625.lowM)__fsL103625.rows.push(["毛利",__fsL103625.lowM.name+" 毛利率 "+__fsL103625.lowM.margin.toFixed(0)+"% · 卖 "+__fsL103625.lowM.qty+" 份",
   "核成本卡，调价或换配料","store","核成本"]);
__fsL103625.bal=(S.members.reduce(function(x,m){return x+(+m.balance||0)},0));
}
function __fsc103627(__fsL103625){
__fsL103625.rech=(allMemberLedger().filter(function(x){return x.time&&x.time.slice(0,10)>=daysAgo(anaRange-1)&&/储值|充值/.test(x.type||"")&&(+x.amount||0)>0})
   .reduce(function(x,y){return x+(+y.amount||0)},0));
__fsL103625.rows.push(["会员","会员 "+__fsL103625.a.memberCount+" 人 · 新增 "+__fsL103625.a.newMembers+" 人 · 余额合计 "+money(__fsL103625.bal)+(__fsL103625.rech?" · "+__fsL103625.rangeTxt+"储值 "+money(__fsL103625.rech):"")+(__fsL103625.a.memberBills?" · 复购率 "+__fsL103625.a.repeatRate.toFixed(0)+"%":""),
   __fsL103625.a.memberCount?(__fsL103625.a.repeatRate<20&&__fsL103625.a.memberBills>=5?"做会员日或发券拉复购":"盯储值消耗和生日会员"):"结账时引导办会员","members","看会员"]);
__fsL103625.over=(S.inventory.filter(function(i){return i.warn>0&&i.qty>=i.warn*5}));
if(__fsL103625.a.lowStock.length)__fsL103625.rows.push(["库存","低库存 "+__fsL103625.a.lowStock.length+" 项："+__fsL103625.a.lowStock.slice(0,3).map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、"),
   "按高峰销量补货，别等沽清","stock","去补货"]);
 else if(__fsL103625.over.length)__fsL103625.rows.push(["库存","积压 "+__fsL103625.over.length+" 项："+__fsL103625.over.slice(0,3).map(function(i){return i.name+i.qty+i.unit}).join("、"),
   "暂停进货，先推对应菜品消耗","stock","看库存"]);
 else if(S.inventory.length)__fsL103625.rows.push(["库存","库存 "+S.inventory.length+" 项 · 无低库存预警",
   "按热销菜日均量备货","stock","看库存"]);
__fsL103625.todayRes=(S.reservations.filter(function(r){return r.date===localToday()&&r.status!=="已取消"}));
}
function __fsc103628(__fsL103625){
__fsL103625.resPeople=(__fsL103625.todayRes.reduce(function(x,r){return x+(+r.people||0)},0));
__fsL103625.busy=(S.tables.filter(function(t){return t.status==="busy"}).length);
__fsL103625.rows.push(["预订","今日预订 "+__fsL103625.todayRes.length+" 单 · "+__fsL103625.resPeople+" 人 · 营业中桌台 "+__fsL103625.busy+"/"+S.tables.length+" 张",
   __fsL103625.todayRes.length?"提前核餐，留桌别撞单":"低峰推预订套餐拉上座","reserve","看预订"]);
if(__fsL103625.a.peak){__fsL103625.quiet=(__fsL103625.a.hourList.filter(function(x){return x.n<=Math.max(1,__fsL103625.a.peak.n*0.3)}));
  __fsL103625.rows.push(["时段","高峰 "+__fsL103625.a.peak.h+":00 · "+__fsL103625.a.peak.n+" 单"+(__fsL103625.quiet.length?" · 低峰 "+__fsL103625.quiet.slice(0,3).map(function(x){return x.h+":00"}).join("、"):""),
   __fsL103625.quiet.length?"低峰做时段活动，高峰加人手":"高峰时段加人手保出餐","marketing","做活动"])}
return {__r:1,v:(__fsL103625.rows.slice(0,8))};
}
function bossAdviceRows(a){var __fsL103625={__this:this,__args:arguments};__fsL103625.a=a;var __hs=[__fsc103626,__fsc103627,__fsc103628];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL103625);if(__o&&__o.__r)return __o.v}}
function bossAdviceHtml(a){
 return '<div class="card" id="bossAdvice"><h3>AI 经营建议</h3>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px">'
  +bossAdviceRows(a).map(function(r){
   return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px">'
    +'<div class="row" style="gap:8px;align-items:center"><span class="badge b-res">'+esc(r[0])+'</span><b style="flex:1">'+esc(r[1])+'</b></div>'
    +'<div class="row" style="gap:8px;align-items:center;margin-top:8px"><span style="flex:1">'+esc(r[2])+'</span>'
    +'<button class="btn" data-act="go" data-v="'+r[3]+'">'+esc(r[4])+'</button></div></div>'}).join("")
  +"</div></div>"}
