function islMeasureAll(){
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 if(document.body.classList.contains("dyn-off")
   &&!document.body.classList.contains("tbl-island-on"))return;
 var speed=islSpeedPx(),jobs=[];
 $$(".tbl-scroll").forEach(function(box){
  var mask=box.querySelector(".tbl-scroll-mask"),
      inner=box.querySelector(".tbl-scroll-inner"),
      copy=box.querySelector(".isl-copy");
  if(!mask||!inner||!copy)return;
  jobs.push({box:box,inner:inner,
   copyW:copy.offsetWidth,viewW:mask.clientWidth})});/* 先批量读 */
 jobs.forEach(function(j){/* 再批量写 */
  (j.inner.getAnimations?j.inner.getAnimations():[])
   .forEach(function(a){a.cancel()});
  if(!j.copyW||!j.viewW)return;/* 隐藏中, 等下次 */
  var gap=36;
  j.box.dataset.islCopyW=j.copyW;
  j.box.dataset.islSpeed=speed;
  if(j.copyW-gap<=j.viewW+2){j.box.classList.add("island-static");
   j.box.dataset.islMode="static";j.box.dataset.islCycleMs=0;return}
  j.box.classList.remove("island-static");
  var scrollMs=j.copyW/speed*1000,cycleMs=ISL_PAUSE_MS+scrollMs;
  var anim=j.inner.animate([
   {transform:"translateX(0)",offset:0},
   {transform:"translateX(0)",offset:ISL_PAUSE_MS/cycleMs},
   {transform:"translateX("+(-j.copyW)+"px)",offset:1}],
   {duration:cycleMs,iterations:Infinity,easing:"linear"});
  anim.currentTime=performance.now()%cycleMs;/* 全局时钟相位, 重渲染不重置 */
  j.box.dataset.islMode="scroll";
  j.box.dataset.islCycleMs=Math.round(cycleMs)})}
window.addEventListener("resize",function(){
 clearTimeout(window._islRz);window._islRz=setTimeout(islMeasureAll,150)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){islMeasureAll()});
/* 桌台显示信息全可改：字段开关 / 顺序 / 名称（自定义系统里改，立即生效） */
var TABLE_FIELDS_DEF=[["name","桌台名",1],["status","状态",1],["seats","座位数",1],
 ["amount","金额",1],["member","会员",1],["phone","电话",1],["people","人数",1],
 ["opened","开台时间",1],["elapsed","已用时间",1],["reserve","预订",1],
 ["waiter","服务员",0],["type","桌台类型",0],["area","区域",0],["deposit","押金",0]];
function tableFieldsCfg(){
 var saved=Array.isArray(S.theme.tableFields)?S.theme.tableFields:[];
 var out=[],seen={};
 saved.forEach(function(f){
  var def=TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0];
  if(def&&!seen[f.k]){seen[f.k]=1;
   out.push({k:f.k,on:f.on!==false,label:f.label||def[1]})}});
 TABLE_FIELDS_DEF.forEach(function(d){
  if(!seen[d[0]])out.push({k:d[0],on:!!d[2],label:d[1]})});
 S.theme.tableFields=out;return out}
/* 桌台霓虹状态：开台 busy / 已打预结单 prebill / 预订 reserved / 结账完 paid；空闲 free 不显示霓虹特效。
   预结单绑订单签名，加菜退菜后自动变回开台色；联台成员跟随主桌 */
var TABLE_NEON_DEF={busy:"#ff5a1f",prebill:"#e0218a",reserved:"#2f7bff",paid:"#00c853",free:"#22c55e"};
/* 桌台卡背景：每种状态 彩虹/单色/无 + 单色颜色，存 S.theme.tableBg */
var TABLE_BG_DEF={free:{mode:"solid",color:"#F5EFE6"},busy:{mode:"rainbow",color:"#ffd9c2"},
 prebill:{mode:"rainbow",color:"#f9cfe6"},reserved:{mode:"rainbow",color:"#c9defc"},
 paid:{mode:"rainbow",color:"#c8eed6"}};
function tableBgCfg(){var c=(S.theme&&S.theme.tableBg)||{},out={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  var v=c[k]||{},d=TABLE_BG_DEF[k];
  out[k]={mode:["rainbow","solid","none"].indexOf(v.mode)>=0?v.mode:d.mode,
   color:/^#[0-9a-fA-F]{6}$/.test(v.color||"")?v.color:d.color}});
 return out}
function tableNeonColors(){
 var c=(S.theme&&S.theme.tableNeonColors)||{},out={};
 ["busy","prebill","reserved","paid","free"].forEach(function(k){
  out[k]=/^#[0-9a-fA-F]{6}$/.test(c[k]||"")?c[k]:TABLE_NEON_DEF[k]});
 return out}

/* 桌台边框：颜色边 / 彩虹边 / 无边，存 S.theme.tableBorder，默认状态色宽边、空闲无宽边 */
var TABLE_BORDER_DEF={free:"none",busy:"solid",prebill:"solid",reserved:"solid",paid:"solid"};
function tableBorderCfg(){var c=(S.theme&&S.theme.tableBorder)||{},out={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  out[k]=["rainbow","solid","none"].indexOf(c[k])>=0?c[k]:TABLE_BORDER_DEF[k]});
 return out}
/* 预订桌台独立设置：与营业桌台分开存 S.theme.reserveTable，
   首次按当前自定义桌台设置抄一份，之后在预订系统里改只影响预订桌台 */
var RES_TABLE_FIELDS_DEF=[["time","预订时间",1],["name","客人姓名",1],["people","人数",1],
 ["amount","金额",1],["banquet","宴会类型",1],["sales","销售",1],["deposit","押金",1],
 ["note","备注",1]];/* 桌台卡不显示预点菜内容（罗夏 2026-12-19） */
function reserveTableCfg(){
 if(!S.theme)S.theme={};
 if(!S.theme.reserveTable){
  var lay=tableLayoutCfg();
  S.theme.reserveTable={bg:tableBgCfg(),border:tableBorderCfg(),neon:tableNeonColors(),
   neonOn:S.theme.tableNeon!==false,fontSize:17,textAuto:true,textColor:"#ffffff",
   layout:{dir:lay.dir,cols:lay.cols,rows:lay.rows,size:lay.size,cardW:lay.cardW,cardH:lay.cardH},
   showGraphic:true,showSeats:true,
   island:{on:false,free:false,reserved:false,busy:false,
    speed:S.theme.tableScrollSpeed||12,mode:S.theme.islandMode||"classic",
    colors:islandCustomColors()}}}
 var c=S.theme.reserveTable;
 if(!c.bg)c.bg={};if(!c.border)c.border={};if(!c.neon)c.neon={};
 ["free","busy","prebill","reserved","paid"].forEach(function(k){
  var v=c.bg[k]||{},d=TABLE_BG_DEF[k];
  c.bg[k]={mode:["rainbow","solid","none"].indexOf(v.mode)>=0?v.mode:d.mode,
   color:/^#[0-9a-fA-F]{6}$/.test(v.color||"")?v.color:d.color};
  if(["rainbow","solid","none"].indexOf(c.border[k])<0)c.border[k]=TABLE_BORDER_DEF[k];
  if(!/^#[0-9a-fA-F]{6}$/.test(c.neon[k]||""))c.neon[k]=TABLE_NEON_DEF[k]});
 if(c.neonOn===undefined)c.neonOn=true;
 c.fontSize=Math.max(12,Math.min(26,parseInt(c.fontSize,10)||17));
 if(c.textAuto===undefined)c.textAuto=true;
 if(!/^#[0-9a-fA-F]{6}$/.test(c.textColor||""))c.textColor="#ffffff";
 if(!c.layout)c.layout={};
 var l=c.layout;
 l.dir=l.dir==="col"?"col":"row";
 l.cols=Math.max(0,Math.min(20,parseInt(l.cols,10)||0));
 l.rows=Math.max(0,Math.min(20,parseInt(l.rows,10)||0));
 if(["s","m","l","xl"].indexOf(l.size)<0)l.size="m";
 l.cardW=l.cardW?Math.max(120,Math.min(360,parseInt(l.cardW,10)||0)):0;
 l.cardH=l.cardH?Math.max(80,Math.min(320,parseInt(l.cardH,10)||0)):0;
 if(c.showGraphic===undefined)c.showGraphic=true;
 if(c.showSeats===undefined)c.showSeats=true;
 if(!c.island)c.island={};
 var isl=c.island;
 ["on","free","reserved","busy"].forEach(function(k){isl[k]=isl[k]===true});
 isl.speed=Math.max(4,Math.min(30,parseInt(isl.speed,10)||12));
 if(!ISLAND_MODES.some(function(m){return m[0]===isl.mode}))isl.mode="classic";
 isl.colors=Object.assign({bg1:"#2b2b31",bg2:"#000000",text:"#ffffff",dot:"#34e07a",
  glow:"#c9a86a",border:"rgba(255,255,255,.18)"},isl.colors||{});
 return c}
function reserveTableFieldsCfg(){
 var c=reserveTableCfg();
 var saved=Array.isArray(c.fields)?c.fields:[],out=[],seen={};
 saved.forEach(function(f){
  var def=RES_TABLE_FIELDS_DEF.filter(function(d){return d[0]===f.k})[0];
  if(def&&!seen[f.k]){seen[f.k]=1;
   out.push({k:f.k,on:f.on!==false,label:f.label||def[1]})}});
 RES_TABLE_FIELDS_DEF.forEach(function(d){
  if(!seen[d[0]])out.push({k:d[0],on:!!d[2],label:d[1]})});
 c.fields=out;return out}
function reserveIslandColors(){
 var isl=reserveTableCfg().island;
 if(isl.mode==="custom")return isl.colors;
 var m=ISLAND_MODES.filter(function(x){return x[0]===isl.mode})[0];
 return (m&&m[2])||ISLAND_MODES[1][2]}
