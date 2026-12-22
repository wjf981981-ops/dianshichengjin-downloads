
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
