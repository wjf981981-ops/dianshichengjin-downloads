window.__upgradeDone=function(){
 if(upg.phase!=="waitingHost"&&upg.phase!=="hostProgress")return;
 clearTimeout(_upgHostTimer);
 _upgrading=false;upg.phase="done";upg.pct=100;
 updateUpgradeUi();
 toast("升级完成，正在进入新版…");
 /* 审计189 等IDB落盘再重载进新版 */
 (async function(){try{await flushSaveDone()}catch(e){}
  setTimeout(function(){location.reload()},300)})()};
window.__upgradeError=function(msg){
 if(upg.phase!=="waitingHost"&&upg.phase!=="hostProgress")return;
 clearTimeout(_upgHostTimer);
 upgradeFail("host","电脑版程序升级失败："+(msg||"程序没说原因")+"，重试一次。")};
window.addEventListener("message",function(e){
 var d=e&&e.data;
 if(!d||typeof d!=="object")return;
 if(d.type==="upgrade-ack")window.__upgradeAck();
 else if(d.type==="upgrade-progress")
  window.__upgradeProgress(d.percent,d.message);
 else if(d.type==="upgrade-done")window.__upgradeDone();
 else if(d.type==="upgrade-error")window.__upgradeError(d.message)});
try{if(window.chrome&&window.chrome.webview
  &&window.chrome.webview.addEventListener)
 window.chrome.webview.addEventListener("message",function(e){
  var d=e&&e.data;
  if(typeof d==="string"){try{d=JSON.parse(d)}catch(err){return}}
  if(!d||typeof d!=="object")return;
  if(d.type==="upgrade-ack")window.__upgradeAck();
  else if(d.type==="upgrade-progress")
   window.__upgradeProgress(d.percent,d.message);
  else if(d.type==="upgrade-done")window.__upgradeDone();
  else if(d.type==="upgrade-error")window.__upgradeError(d.message)})}catch(e){}
/* 自动检查：打开2.5秒后查一次，之后每30分钟查一次，
   切回窗口时距上次超过30分钟也查；只亮红点和按钮，不打扰营业 */
setTimeout(function(){checkUpgrade(null)},2500);
setInterval(function(){
 if(!document.hidden)checkUpgrade(null)},30*60*1000);
document.addEventListener("visibilitychange",function(){
 if(!document.hidden&&Date.now()-upg.checkedAt>30*60*1000)
  checkUpgrade(null)});
function doUpgrade(){openUpgradeModal()}
function runUpgradeCheck(){openUpgradeModal()}

/* 发光特效 36 种：[id,名称,模式,亮色,主光色]，自定义系统点选立即生效 */
var GLOW_STYLES=[
 ["gold-flow","金白流光","flow","#fff6dd","#ffd76a"],["champagne","香槟金呼吸","breathe","#ffe9b8","#c9a86a"],
 ["rose-gold","玫瑰金流光","flow","#ffd9c9","#f2a18c"],["ruby","红宝石霓虹","neon","#ffb3ab","#ff2d55"],
 ["flame-red","烈焰红","flame","#ffd76a","#ff3b1f"],["orange-fire","橙火跳动","flame","#ffe3a3","#ff7a1a"],
 ["amber","琥珀呼吸","breathe","#ffe1a8","#e08a1e"],["lemon","柠檬电光","electric","#fff9b0","#f5d90a"],
 ["lime","青柠星闪","sparkle","#e6ffb0","#8ee63a"],["jade-glow","翡翠呼吸","breathe","#b8ffd9","#00c853"],
 ["mint","薄荷流光","flow","#d9fff2","#2fe0b0"],["teal-neon","青绿霓虹","neon","#a8fff4","#00c2a8"],
 ["cyan-electric","青电闪烁","electric","#b8f6ff","#00d4ff"],["ice-blue","冰蓝冰晶","ice","#e3f6ff","#6ec6ff"],
 ["sky-flow","天蓝流光","flow","#d6ecff","#4da3ff"],["sapphire","蓝宝石霓虹","neon","#b8d4ff","#2f6bff"],
 ["violet","紫罗兰呼吸","breathe","#e3d0ff","#8b5cf6"],["purple-neon","紫电霓虹","neon","#e8c8ff","#b45cff"],
 ["pink-dream","粉紫梦幻","aurora","#ffd6f2","#ff6ec7"],["sakura","樱花粉流光","flow","#ffe3ef","#ff8fb8"],
 ["peach","蜜桃星闪","sparkle","#ffe8d6","#ffb37a"],["coral","珊瑚呼吸","breathe","#ffd9d0","#ff7a66"],
 ["rainbow-1","彩虹流光","rainbow","#ffd76a","#ff5a8a"],["rainbow-2","七彩星闪","sparkle","#a8fff4","#b45cff"],
 ["aurora-green","极光绿","aurora","#b8ffd9","#00e0a4"],["aurora-purple","极光紫","aurora","#d6c8ff","#7a5cff"],
 ["galaxy","星河蓝紫","sparkle","#c8d8ff","#6a7aff"],["star-gold","星光金闪","sparkle","#fff3b0","#ffc93a"],
 ["silver-ice","银白冰晶","ice","#ffffff","#b8c4d4"],["pearl","珍珠呼吸","breathe","#fff8ea","#d8c8a8"],
 ["gold-outline","描金边光","outline","#ffe9b8","#c9a86a"],["cyan-outline","描青边光","outline","#b8f6ff","#00b8d9"],
 ["pink-outline","描粉边光","outline","#ffd6f2","#ff4da6"],["green-outline","描绿边光","outline","#b8ffd9","#00a870"],
 ["douyin","抖音青红","electric","#25f4ee","#fe2c55"],["sunset","落日熔金","flame","#ffd76a","#ff6a3a"]];
function glowStyleById(id){return GLOW_STYLES.filter(function(g){return g[0]===id})[0]||null}
/* 灵动岛颜色模式：[id,名称,配色]，custom 用商家自选五色 */
var ISLAND_MODES=[
 ["none","无",{bg1:"#3a3a40",bg2:"#26262b",text:"#f5f1e6",dot:"#9a958a",glow:"transparent",border:"rgba(255,255,255,.14)"}],
 ["classic","经典黑金",{bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",glow:"#c9a86a",border:"rgba(255,255,255,.18)"}],
 ["status","跟随状态",{bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#ff5a1f",glow:"#ff5a1f",border:"rgba(255,255,255,.18)"}],
 ["white","白色简约",{bg1:"#ffffff",bg2:"#e8ecf1",text:"#191b20",dot:"#00a870",glow:"#a8b8cc",border:"rgba(20,21,25,.16)"}],
 ["rainbow","霓虹彩虹",{bg1:"#ff5a1f",bg2:"#b45cff",text:"#ffffff",dot:"#ffffff",glow:"#ff6ec7",border:"rgba(255,255,255,.35)"}],
 ["aurora","极光渐变",{bg1:"#0f3d3e",bg2:"#4da3ff",text:"#ffffff",dot:"#7affdd",glow:"#00c2a8",border:"rgba(255,255,255,.3)"}],
 ["flame","火焰橙红",{bg1:"#7a1a05",bg2:"#2b0800",text:"#ffe8d6",dot:"#ffd76a",glow:"#ff6a1f",border:"rgba(255,160,90,.5)"}],
 ["ice","冰蓝",{bg1:"#123a5c",bg2:"#06182b",text:"#e3f6ff",dot:"#a8e6ff",glow:"#4db8ff",border:"rgba(168,230,255,.45)"}],
 ["pink","粉紫梦幻",{bg1:"#5c1a4d",bg2:"#24081f",text:"#ffe3f4",dot:"#ff9ad9",glow:"#ff4da6",border:"rgba(255,154,217,.45)"}],
 ["jade","翡翠绿",{bg1:"#0a3d28",bg2:"#041a10",text:"#d9fff0",dot:"#5cffb0",glow:"#00c853",border:"rgba(92,255,176,.4)"}],
 ["gold","鎏金",{bg1:"#4d3a10",bg2:"#1a1204",text:"#fff3d6",dot:"#ffd76a",glow:"#e8b93a",border:"rgba(255,215,106,.55)"}],
 ["custom","自定义颜色",null]];
function islandCustomColors(){return Object.assign(
 {bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",glow:"#c9a86a",
  border:"rgba(255,255,255,.18)"},S.theme.islandColors||{})}
function islandColors(){var mode=S.theme.islandMode||"classic";
 if(mode==="custom")return islandCustomColors();
 var m=ISLAND_MODES.filter(function(x){return x[0]===mode})[0];
 return (m&&m[2])||ISLAND_MODES[0][2]}
/* 桌台小动物：就是动物，全身小动物；打扮是可选配饰，默认不戴 */
var ANIMAL_OUTFITS=[["none","无",""],["hat","礼帽","🎩"],["bow","蝴蝶结","🎀"],
 ["glasses","墨镜","🕶️"],["crown","皇冠","👑"],["scarf","围巾","🧣"],
 ["flower","花朵","🌸"],["cap","棒球帽","🧢"],["party","派对彩带","🎊"],
 ["tie","领带","👔"],["star","星星发夹","⭐"],["bell","铃铛","🔔"],
 ["gem","宝石","💎"]];
function animalOutfitById(id){return ANIMAL_OUTFITS.filter(function(x){return x[0]===id})[0]||ANIMAL_OUTFITS[0]}
function animalOutfitId(){return (S.theme&&S.theme.animalOutfit)||"none"}
function animalOutfitEmoji(){return animalOutfitById(animalOutfitId())[2]}
/* 表情图标统一一套：店名/模块/桌台动态表情共用，含动物和非动物（火/星/食物/酒/钱等） */
var EMOJI_ICON_PICK=["🔥","⭐","❤️","🍜","🍲","🥘","🌶️","🍺","🧋","☕","🎉","💰","👑","🐼","🐱","🐶","🐰","🦊","🐯","🦁","🍀","✨","🍗","🥟","🍣","🎂"];
var TABLE_EMOJI_NON_ANIMAL=["🔥","⭐","❤️","🍜","🍲","🥘","🌶️","🍺","🧋","☕","🎉","💰","👑","🍀","✨","🍗","🥟","🍣","🎂"];
function dressedAnimalHtml(e,cls,outfitId){var o=animalOutfitById(outfitId||animalOutfitId());
 if(TABLE_EMOJI_NON_ANIMAL.indexOf(e)>=0)o=ANIMAL_OUTFITS[0]; /* 非动物表情不戴动物配饰 */
 return '<span class="emo-wrap '+(cls||"")+'"><span class="emo">'+esc(e)+'</span>'
  +(o[2]?'<span class="emo-outfit of-'+o[0]+'" aria-hidden="true">'+o[2]+'</span>':"")+'</span>'}
/* 小助手：默认叫小助手，名字可在自定义系统或点开助手后改，存 S.theme.assistantName */
function assistantName(){var n=((S.theme&&S.theme.assistantName)||"").trim();
 if(!n||n==="AI管家")return "小助手";return n.slice(0,12)}
var ASSIST_NAME_COLORS=[["#d9b96f","金色"],["#ffffff","白色"],["#ff8fb3","粉色"],
 ["#7dd3fc","天蓝"],["#6ee7a0","绿色"],["#ffb86b","橙色"]];
function assistantNameColor(){var c=S.theme&&S.theme.assistantNameColor;
 return ASSIST_NAME_COLORS.some(function(x){return x[0]===c})?c:"#d9b96f"}
function assistantNameSize(){var n=parseInt(S.theme&&S.theme.assistantNameSize,10);
 return isFinite(n)?Math.max(13,Math.min(24,n)):16}
function assistantNameStyle(){return "color:"+assistantNameColor()
 +";font-size:"+assistantNameSize()+"px;font-weight:800"}
function assistantNameStyleHtml(){
 return '<div class="row" style="gap:8px;align-items:center;margin:8px 0">'
  +'<span class="muted">名字颜色</span>'
  +ASSIST_NAME_COLORS.map(function(c){
    return '<button data-act="assist-name-color" data-v="'+c[0]+'" title="'+c[1]
     +'" aria-label="名字颜色'+c[1]+'" style="width:34px;height:34px;border-radius:50%;cursor:pointer;'
     +'background:'+c[0]+';border:3px solid '
     +(assistantNameColor()===c[0]?"#fff":"rgba(255,255,255,.25)")+'"></button>'}).join("")
  +'<label class="f" style="margin:0"><span>名字字号 <b id="assist-name-size-val">'
  +assistantNameSize()+'</b></span>'
  +'<input type="range" min="13" max="24" step="1" value="'+assistantNameSize()
  +'" aria-label="名字字号" oninput="assistNameSizePreview(this.value)"'
  +' onchange="assistNameSizeSave(this.value)"></label>'
  +'<span id="assist-name-preview" style="background:#141519;padding:6px 14px;border-radius:999px;'
  +assistantNameStyle()+'">'+esc(assistantName())+'</span></div>'}
window.assistNameSizePreview=function(v){
 var el=document.getElementById("assist-name-preview");
 if(el)el.style.fontSize=v+"px";
 var val=document.getElementById("assist-name-size-val");if(val)val.textContent=v};
