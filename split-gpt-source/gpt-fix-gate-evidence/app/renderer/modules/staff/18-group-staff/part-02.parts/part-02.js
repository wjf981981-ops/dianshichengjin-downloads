function __fsc106472(__fsL106390){
__fsL106390.C=({kind:__fsL106390.kind,items:[],ops:[],perm:""});
if(__fsL106390.kind==="dish"){var __fso106393=__fsc106392(__fsL106390);if(__fso106393&&(__fso106393.__r||__fso106393.__b||__fso106393.__c))return __fso106393;}else{var __fso106471=__fsc106470(__fsL106390);if(__fso106471&&(__fso106471.__r||__fso106471.__b||__fso106471.__c))return __fso106471;}
return {__r:1,v:(__fsL106390.C)};
}
function bulkCfg(kind){var __fsL106390={__this:this,__args:arguments};__fsL106390.kind=kind;var __hs=[__fsc106391,__fsc106472];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106390);if(__o&&__o.__r)return __o.v}}
var _bulkKind="";
function bulkOpen(kind){
 var C=bulkCfg(kind);_bulkKind=kind;
 if(!C.items.length){toast("暂无"+C.title+"，先添加再批量设置");return}
 var groups=bulkUniq(C.items.map(function(x){return x.group}));
 var h="<h2>批量设置 · "+esc(C.title)+"（共 "+C.items.length+" 个）</h2>"
  +'<div class="row" style="flex-wrap:wrap;gap:8px">'
  +'<input id="bulk-q" class="grow" placeholder="搜名称" aria-label="搜名称" oninput="bulkFilter(this.value)">'
  +'<button class="btn" data-act="bulk-sel" data-id="all">全选</button>'
  +'<button class="btn" data-act="bulk-sel" data-id="none">全不选</button>'
  +'<button class="btn" data-act="bulk-sel" data-id="invert">反选</button>'
  +'<select id="bulk-group" aria-label="按分组选"><option value="">按分组选…</option>'
  +groups.map(function(g){return '<option value="'+esc(g)+'">'+esc(g)+"</option>"}).join("")+"</select>"
  +'<button class="btn" data-act="bulk-sel" data-id="group">勾选该组</button></div>'
  +'<div id="bulk-list" style="max-height:38vh;overflow:auto;margin:12px 0;border:1px solid var(--line);border-radius:12px;padding:6px 12px">'
  +C.items.map(function(x){
    return '<label class="bulk-row" data-group="'+esc(x.group)+'" data-search="'+esc((x.name+" "+x.meta+" "+x.group).toLowerCase())+'" style="display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);cursor:pointer">'
     +'<input type="checkbox" class="bulk-item" value="'+esc(x.id)+'" onchange="bulkCount()" style="width:22px;height:22px;flex:none">'
     +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.meta)+"</span></span></label>"}).join("")
  +"</div>"
  +'<div class="cols"><label class="f"><span>批量操作</span><select id="bulk-op" onchange="bulkOpChange()">'
  +C.ops.map(function(o){return '<option value="'+o.v+'">'+esc(o.label)+"</option>"}).join("")+"</select></label>"
  +'<label class="f" id="bulk-f-sel"><span>选择值</span><select id="bulk-val-sel"></select></label>'
  +'<label class="f" id="bulk-f-num" style="display:none"><span>填写数值</span><input id="bulk-val-num" type="number" step="any"></label>'
  +'<label class="f" id="bulk-f-text" style="display:none"><span>填写内容</span><input id="bulk-val-text"></label>'
  +'<label class="f" id="bulk-f-date" style="display:none"><span>选择日期</span><input id="bulk-val-date" type="date"></label></div>'
  +'<p class="muted" id="bulk-hint"></p>'
  +'<label class="switch" id="bulk-confirm-wrap" style="display:none"><input type="checkbox" id="bulk-confirm"> 我确认批量执行这个操作</label>'
  +'<div class="foot"><span class="muted" id="bulk-count">已选 0 个</span><span class="grow"></span>'
  +'<button class="btn big" data-act="close">取消</button>'
  +'<button class="btn pri big" id="bulk-do-btn" data-act="bulk-do">确认批量设置</button></div>';
 showModal(h,true);bulkOpChange();bulkCount()}
function bulkCount(){
 var n=document.querySelectorAll(".bulk-item:checked").length;
 var el=document.getElementById("bulk-count");if(el)el.textContent="已选 "+n+" 个"}
function bulkFilter(q){
 q=String(q||"").trim().toLowerCase();
 document.querySelectorAll(".bulk-row").forEach(function(r){
  r.style.display=(!q||r.getAttribute("data-search").indexOf(q)>=0)?"flex":"none"})}
function bulkSel(mode){
 var rows=[].slice.call(document.querySelectorAll(".bulk-row"));
 var g=(document.getElementById("bulk-group")||{}).value||"";
 if(mode==="group"&&!g){toast("先选分组");return}
 rows.forEach(function(r){
  if(r.style.display==="none")return;
  var c=r.querySelector(".bulk-item");if(!c)return;
  if(mode==="all")c.checked=true;
  else if(mode==="none")c.checked=false;
  else if(mode==="invert")c.checked=!c.checked;
  else if(mode==="group"&&r.getAttribute("data-group")===g)c.checked=true});
 bulkCount()}
function bulkOpChange(){
 var C=bulkCfg(_bulkKind);
 var sel=document.getElementById("bulk-op");if(!sel)return;
 var o=C.ops.filter(function(x){return x.v===sel.value})[0]||C.ops[0];if(!o)return;
 ["sel","num","text","date"].forEach(function(f){
  var el=document.getElementById("bulk-f-"+f);
  if(el)el.style.display=o.field===f?"":"none"});
 if(o.field==="sel"){
  var vs=document.getElementById("bulk-val-sel");
  vs.innerHTML=(o.opts||[]).map(function(x){
   return '<option value="'+esc(x[0])+'">'+esc(x[1])+"</option>"}).join("")}
 var hint=document.getElementById("bulk-hint");
 if(hint)hint.textContent=o.hint||"";
 var cw=document.getElementById("bulk-confirm-wrap");
 if(cw)cw.style.display=o.danger?"":"none";
 var cc=document.getElementById("bulk-confirm");if(cc)cc.checked=false;
 var btn=document.getElementById("bulk-do-btn");
 if(btn)btn.className="btn big "+(o.danger?"danger":"pri")}
function __fsc106474(__fsL106473){
__fsL106473.pct=function pct(old,p){return Math.max(0,Math.round((old||0)*(1+p/100)*100)/100)};
}
function __fsc106477(__fsL106473){
__fsL106473.d.soldout=true;
}
function __fsc106479(__fsL106473){
__fsL106473.d.soldout=false;
}
function __fsc106481(__fsL106473){
__fsL106473.d.cat=__fsL106473.__up.val;
}
function __fsc106483(__fsL106473){
__fsL106473.d.station=__fsL106473.__up.val;
}
function __fsc106485(__fsL106473){
__fsL106473.d.price=__fsL106473.__up.pct(__fsL106473.d.price,__fsL106473.__up.val);
if(__fsL106473.d.member)__fsL106473.d.member=__fsL106473.__up.pct(__fsL106473.d.member,__fsL106473.__up.val)
}
function __fsc106487(__fsL106473){
__fsL106473.d.price=Math.max(0,Math.round(((__fsL106473.d.price||0)+__fsL106473.__up.val)*100)/100);
if(__fsL106473.d.member)__fsL106473.d.member=Math.max(0,Math.round(((__fsL106473.d.member||0)+__fsL106473.__up.val)*100)/100)
}
function __fsc106489(__fsL106473){
if(__fsL106473.__up.o.v==="member-pct")__fsL106473.d.member=__fsL106473.__up.pct(__fsL106473.d.member||__fsL106473.d.price,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="member-disc")__fsL106473.d.member=Math.round((__fsL106473.d.price||0)*__fsL106473.__up.val/10*100)/100;
   else if(__fsL106473.__up.o.v==="pack-fee")__fsL106473.d.packFee=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="addon-fee")__fsL106473.d.addonFee=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="unit")__fsL106473.d.unit=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="taste")__fsL106473.d.taste=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="method")__fsL106473.d.method=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="flag-on")__fsL106473.d[__fsL106473.__up.val]=true;
   else if(__fsL106473.__up.o.v==="flag-off")__fsL106473.d[__fsL106473.__up.val]=false;
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106491(__fsL106473){
if(__fsL106473.__up.o.v==="price-add"){var __fso106488=__fsc106487(__fsL106473);if(__fso106488&&(__fso106488.__r||__fso106488.__b||__fso106488.__c))return __fso106488;}else{var __fso106490=__fsc106489(__fsL106473);if(__fso106490&&(__fso106490.__r||__fso106490.__b||__fso106490.__c))return __fso106490;}
}
function __fsc106493(__fsL106473){
if(__fsL106473.__up.o.v==="price-pct"){var __fso106486=__fsc106485(__fsL106473);if(__fso106486&&(__fso106486.__r||__fso106486.__b||__fso106486.__c))return __fso106486;}else{var __fso106492=__fsc106491(__fsL106473);if(__fso106492&&(__fso106492.__r||__fso106492.__b||__fso106492.__c))return __fso106492;}
}
function __fsc106495(__fsL106473){
if(__fsL106473.__up.o.v==="station"){var __fso106484=__fsc106483(__fsL106473);if(__fso106484&&(__fso106484.__r||__fso106484.__b||__fso106484.__c))return __fso106484;}else{var __fso106494=__fsc106493(__fsL106473);if(__fso106494&&(__fso106494.__r||__fso106494.__b||__fso106494.__c))return __fso106494;}
}
function __fsc106497(__fsL106473){
if(__fsL106473.__up.o.v==="cat"){var __fso106482=__fsc106481(__fsL106473);if(__fso106482&&(__fso106482.__r||__fso106482.__b||__fso106482.__c))return __fso106482;}else{var __fso106496=__fsc106495(__fsL106473);if(__fso106496&&(__fso106496.__r||__fso106496.__b||__fso106496.__c))return __fso106496;}
}
function __fsc106499(__fsL106473){
if(__fsL106473.__up.o.v==="soldout-off"){var __fso106480=__fsc106479(__fsL106473);if(__fso106480&&(__fso106480.__r||__fso106480.__b||__fso106480.__c))return __fso106480;}else{var __fso106498=__fsc106497(__fsL106473);if(__fso106498&&(__fso106498.__r||__fso106498.__b||__fso106498.__c))return __fso106498;}
}
function __fsc106501(__fsL106473){
if(__fsL106473.__up.o.v==="soldout-on"){var __fso106478=__fsc106477(__fsL106473);if(__fso106478&&(__fso106478.__r||__fso106478.__b||__fso106478.__c))return __fso106478;}else{var __fso106500=__fsc106499(__fsL106473);if(__fso106500&&(__fso106500.__r||__fso106500.__b||__fso106500.__c))return __fso106500;}
}
function __fsc106503(__fsL106473){
if(__fsL106473.__up.o.v==="combo-on"){if(!Array.isArray(S.comboCats))S.comboCats=[];
    if(S.comboCats.indexOf(__fsL106473.d)<0)S.comboCats.push(__fsL106473.d)}
   else if(__fsL106473.__up.o.v==="combo-off")S.comboCats=(S.comboCats||[]).filter(function(c){return c!==__fsL106473.d});
   else if(__fsL106473.__up.o.v==="delete"){
    if((S.dishes||[]).some(function(x2){return x2.cat===__fsL106473.d}))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d)}
}
function __fsc106505(__fsL106473){
if(__fsL106473.__up.o.v==="area")__fsL106473.d.area=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="type"){__fsL106473.d.type=__fsL106473.__up.val;
    __fsL106473.ty=((S.types||[]).filter(function(t){return t.name===__fsL106473.__up.val})[0]);
    if(__fsL106473.ty)__fsL106473.d.seats=__fsL106473.ty.seats}
   else if(__fsL106473.__up.o.v==="seats")__fsL106473.d.seats=Math.max(1,Math.round(__fsL106473.__up.val));
   else if(__fsL106473.__up.o.v==="delete"){
    if(__fsL106473.d.status!=="free"||(__fsL106473.d.order&&__fsL106473.d.order.length))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106507(__fsL106473){
if(__fsL106473.__up.o.v==="merge"){
    if(__fsL106473.d===__fsL106473.__up.val)__fsL106473.ok=false;
    else{(S.tables||[]).forEach(function(t){if(t.area===__fsL106473.d)t.area=__fsL106473.__up.val});
     (S.printers||[]).forEach(function(pr){
      pr.areas=bulkUniq((pr.areas||[]).map(function(a){return a===__fsL106473.d?__fsL106473.__up.val:a}))});
     __fsL106473.__up.delIds.push(__fsL106473.d)}}
   else if(__fsL106473.__up.o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.area===__fsL106473.d}))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d)}
}
function __fsc106509(__fsL106473){
if(__fsL106473.__up.o.v==="seats"){__fsL106473.d.seats=Math.max(1,Math.round(__fsL106473.__up.val));
    (S.tables||[]).forEach(function(t){if(t.type===__fsL106473.d.name)t.seats=__fsL106473.d.seats})}
   else if(__fsL106473.__up.o.v==="min")__fsL106473.d.min=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="fee")__fsL106473.d.fee=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.type===__fsL106473.d.name}))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d.name)}
}
function __fsc106511(__fsL106473){
if(__fsL106473.__up.o.v==="on")__fsL106473.d.on=true;
   else if(__fsL106473.__up.o.v==="off")__fsL106473.d.on=false;
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106513(__fsL106473){
if(__fsL106473.__up.o.v==="cat")__fsL106473.d.cat=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="price-pct"){__fsL106473.d.price=__fsL106473.__up.pct(__fsL106473.d.price,__fsL106473.__up.val);if(__fsL106473.d.member)__fsL106473.d.member=__fsL106473.__up.pct(__fsL106473.d.member,__fsL106473.__up.val)}
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106515(__fsL106473){
__fsL106473.d.level=__fsL106473.__up.val;
}
function __fsc106517(__fsL106473){
__fsL106473.d.cardStatus=__fsL106473.__up.val;
}
function __fsc106519(__fsL106473){
if(!__fsL106473.__up.val)__fsL106473.ok=false;
    else{__fsL106473.d.tags=__fsL106473.d.tags||[];if(__fsL106473.d.tags.indexOf(__fsL106473.__up.val)<0)__fsL106473.d.tags.push(__fsL106473.__up.val)}
}
function __fsc106521(__fsL106473){
if(__fsL106473.__up.o.v==="tag-del"){if(!__fsL106473.__up.val)__fsL106473.ok=false;
    else __fsL106473.d.tags=(__fsL106473.d.tags||[]).filter(function(t){return t!==__fsL106473.__up.val})}
   else if(__fsL106473.__up.o.v==="channel")__fsL106473.d.channel=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="cardtype")__fsL106473.d.cardType=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="black-on"){__fsL106473.d.blacklist=true;__fsL106473.d.blackReason=__fsL106473.__up.val||__fsL106473.d.blackReason||""}
   else if(__fsL106473.__up.o.v==="black-off"){__fsL106473.d.blacklist=false;__fsL106473.d.blackReason=""}
}
function __fsc106523(__fsL106473){
if(__fsL106473.__up.o.v==="tag-add"){var __fso106520=__fsc106519(__fsL106473);if(__fso106520&&(__fso106520.__r||__fso106520.__b||__fso106520.__c))return __fso106520;}else{var __fso106522=__fsc106521(__fsL106473);if(__fso106522&&(__fso106522.__r||__fso106522.__b||__fso106522.__c))return __fso106522;}
}
function __fsc106525(__fsL106473){
if(__fsL106473.__up.o.v==="status"){var __fso106518=__fsc106517(__fsL106473);if(__fso106518&&(__fso106518.__r||__fso106518.__b||__fso106518.__c))return __fso106518;}else{var __fso106524=__fsc106523(__fsL106473);if(__fso106524&&(__fso106524.__r||__fso106524.__b||__fso106524.__c))return __fso106524;}
}
function __fsc106527(__fsL106473){
if(__fsL106473.__up.o.v==="level"){var __fso106516=__fsc106515(__fsL106473);if(__fso106516&&(__fso106516.__r||__fso106516.__b||__fso106516.__c))return __fso106516;}else{var __fso106526=__fsc106525(__fsL106473);if(__fso106526&&(__fso106526.__r||__fso106526.__b||__fso106526.__c))return __fso106526;}
}
function __fsc106529(__fsL106473){
if(__fsL106473.__up.o.v==="discount")__fsL106473.d.discount=Math.max(1,Math.min(100,Math.round(__fsL106473.__up.val*10)));
   else if(__fsL106473.__up.o.v==="rate")__fsL106473.d.pointsRate=Math.max(0,__fsL106473.__up.val);
   else if(__fsL106473.__up.o.v==="delete"){
    if(S.memberLevels.length-__fsL106473.__up.delIds.length<=1)__fsL106473.ok=false;
    else if((S.members||[]).some(function(m){return m.level===__fsL106473.d.name}))__fsL106473.ok=false;
    else __fsL106473.__up.delIds.push(__fsL106473.d.id)}
}
function __fsc106531(__fsL106473){
__fsL106473.d.on=true;
}
function __fsc106533(__fsL106473){
__fsL106473.d.on=false;
}
function __fsc106535(__fsL106473){
__fsL106473.d.level=__fsL106473.__up.val;
}
function __fsc106537(__fsL106473){
__fsL106473.d.channels=__fsL106473.__up.val;
}
function __fsc106539(__fsL106473){
__fsL106473.d.channel=__fsL106473.__up.val;
}
function __fsc106541(__fsL106473){
__fsL106473.d.audience=__fsL106473.__up.val;
}
function __fsc106543(__fsL106473){
__fsL106473.d.start=__fsL106473.__up.val;
}
function __fsc106545(__fsL106473){
__fsL106473.d.end=__fsL106473.__up.val;
}
function __fsc106547(__fsL106473){
__fsL106473.d.budget=Math.max(0,__fsL106473.__up.val);
}
function __fsc106549(__fsL106473){
__fsL106473.d.perLimit=Math.max(0,Math.round(__fsL106473.__up.val));
}
function __fsc106551(__fsL106473){
__fsL106473.d.dailyLimit=Math.max(0,Math.round(__fsL106473.__up.val));
}
function __fsc106553(__fsL106473){
__fsL106473.d.quota=Math.max(0,Math.round(__fsL106473.__up.val));
}
function __fsc106555(__fsL106473){
__fsL106473.d.stackable=true;
}
function __fsc106557(__fsL106473){
__fsL106473.d.stackable=false;
}
function __fsc106559(__fsL106473){
__fsL106473.d.giftRatio=Math.max(0,__fsL106473.__up.val);
__fsL106473.d.giftMode="ratio"
}
function __fsc106561(__fsL106473){
if(__fsL106473.__up.o.v==="pointsratio"){__fsL106473.d.pointsRatio=Math.max(0,__fsL106473.__up.val);__fsL106473.d.pointsMode="ratio"}
   else if(__fsL106473.__up.o.v==="tag")__fsL106473.d.tag=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="stock-add")__fsL106473.d.stock=Math.max(0,(__fsL106473.d.stock||0)+Math.round(__fsL106473.__up.val));
   else if(__fsL106473.__up.o.v==="stock-set")__fsL106473.d.stock=Math.max(0,Math.round(__fsL106473.__up.val));
   else if(__fsL106473.__up.o.v==="days")__fsL106473.d.days=Math.max(1,Math.round(__fsL106473.__up.val));
   else if(__fsL106473.__up.o.v==="cat")__fsL106473.d.cat=__fsL106473.__up.val;
   else if(__fsL106473.__up.o.v==="refund-on")__fsL106473.d.refundReturn=true;
   else if(__fsL106473.__up.o.v==="refund-off")__fsL106473.d.refundReturn=false;
   else if(__fsL106473.__up.o.v==="transfer-on")__fsL106473.d.transferable=true;
   else if(__fsL106473.__up.o.v==="transfer-off")__fsL106473.d.transferable=false;
   else if(__fsL106473.__up.o.v==="delete")__fsL106473.__up.delIds.push(__fsL106473.d.id)
}
function __fsc106563(__fsL106473){
if(__fsL106473.__up.o.v==="giftratio"){var __fso106560=__fsc106559(__fsL106473);if(__fso106560&&(__fso106560.__r||__fso106560.__b||__fso106560.__c))return __fso106560;}else{var __fso106562=__fsc106561(__fsL106473);if(__fso106562&&(__fso106562.__r||__fso106562.__b||__fso106562.__c))return __fso106562;}
}
function __fsc106565(__fsL106473){
if(__fsL106473.__up.o.v==="stack-off"){var __fso106558=__fsc106557(__fsL106473);if(__fso106558&&(__fso106558.__r||__fso106558.__b||__fso106558.__c))return __fso106558;}else{var __fso106564=__fsc106563(__fsL106473);if(__fso106564&&(__fso106564.__r||__fso106564.__b||__fso106564.__c))return __fso106564;}
}
function __fsc106567(__fsL106473){
if(__fsL106473.__up.o.v==="stack-on"){var __fso106556=__fsc106555(__fsL106473);if(__fso106556&&(__fso106556.__r||__fso106556.__b||__fso106556.__c))return __fso106556;}else{var __fso106566=__fsc106565(__fsL106473);if(__fso106566&&(__fso106566.__r||__fso106566.__b||__fso106566.__c))return __fso106566;}
}
function __fsc106569(__fsL106473){
if(__fsL106473.__up.o.v==="quota"){var __fso106554=__fsc106553(__fsL106473);if(__fso106554&&(__fso106554.__r||__fso106554.__b||__fso106554.__c))return __fso106554;}else{var __fso106568=__fsc106567(__fsL106473);if(__fso106568&&(__fso106568.__r||__fso106568.__b||__fso106568.__c))return __fso106568;}
}
function __fsc106571(__fsL106473){
if(__fsL106473.__up.o.v==="dailylimit"){var __fso106552=__fsc106551(__fsL106473);if(__fso106552&&(__fso106552.__r||__fso106552.__b||__fso106552.__c))return __fso106552;}else{var __fso106570=__fsc106569(__fsL106473);if(__fso106570&&(__fso106570.__r||__fso106570.__b||__fso106570.__c))return __fso106570;}
}
function __fsc106573(__fsL106473){
if(__fsL106473.__up.o.v==="perlimit"){var __fso106550=__fsc106549(__fsL106473);if(__fso106550&&(__fso106550.__r||__fso106550.__b||__fso106550.__c))return __fso106550;}else{var __fso106572=__fsc106571(__fsL106473);if(__fso106572&&(__fso106572.__r||__fso106572.__b||__fso106572.__c))return __fso106572;}
}
function __fsc106575(__fsL106473){
if(__fsL106473.__up.o.v==="budget"){var __fso106548=__fsc106547(__fsL106473);if(__fso106548&&(__fso106548.__r||__fso106548.__b||__fso106548.__c))return __fso106548;}else{var __fso106574=__fsc106573(__fsL106473);if(__fso106574&&(__fso106574.__r||__fso106574.__b||__fso106574.__c))return __fso106574;}
}
function __fsc106577(__fsL106473){
if(__fsL106473.__up.o.v==="end"){var __fso106546=__fsc106545(__fsL106473);if(__fso106546&&(__fso106546.__r||__fso106546.__b||__fso106546.__c))return __fso106546;}else{var __fso106576=__fsc106575(__fsL106473);if(__fso106576&&(__fso106576.__r||__fso106576.__b||__fso106576.__c))return __fso106576;}
}
function __fsc106579(__fsL106473){
if(__fsL106473.__up.o.v==="start"){var __fso106544=__fsc106543(__fsL106473);if(__fso106544&&(__fso106544.__r||__fso106544.__b||__fso106544.__c))return __fso106544;}else{var __fso106578=__fsc106577(__fsL106473);if(__fso106578&&(__fso106578.__r||__fso106578.__b||__fso106578.__c))return __fso106578;}
}
function __fsc106581(__fsL106473){
if(__fsL106473.__up.o.v==="audience"){var __fso106542=__fsc106541(__fsL106473);if(__fso106542&&(__fso106542.__r||__fso106542.__b||__fso106542.__c))return __fso106542;}else{var __fso106580=__fsc106579(__fsL106473);if(__fso106580&&(__fso106580.__r||__fso106580.__b||__fso106580.__c))return __fso106580;}
}
function __fsc106583(__fsL106473){
if(__fsL106473.__up.o.v==="channel"){var __fso106540=__fsc106539(__fsL106473);if(__fso106540&&(__fso106540.__r||__fso106540.__b||__fso106540.__c))return __fso106540;}else{var __fso106582=__fsc106581(__fsL106473);if(__fso106582&&(__fso106582.__r||__fso106582.__b||__fso106582.__c))return __fso106582;}
}
function __fsc106585(__fsL106473){
if(__fsL106473.__up.o.v==="channels"){var __fso106538=__fsc106537(__fsL106473);if(__fso106538&&(__fso106538.__r||__fso106538.__b||__fso106538.__c))return __fso106538;}else{var __fso106584=__fsc106583(__fsL106473);if(__fso106584&&(__fso106584.__r||__fso106584.__b||__fso106584.__c))return __fso106584;}
}
function __fsc106587(__fsL106473){
if(__fsL106473.__up.o.v==="level"){var __fso106536=__fsc106535(__fsL106473);if(__fso106536&&(__fso106536.__r||__fso106536.__b||__fso106536.__c))return __fso106536;}else{var __fso106586=__fsc106585(__fsL106473);if(__fso106586&&(__fso106586.__r||__fso106586.__b||__fso106586.__c))return __fso106586;}
}
function __fsc106589(__fsL106473){
if(__fsL106473.__up.o.v==="off"){var __fso106534=__fsc106533(__fsL106473);if(__fso106534&&(__fso106534.__r||__fso106534.__b||__fso106534.__c))return __fso106534;}else{var __fso106588=__fsc106587(__fsL106473);if(__fso106588&&(__fso106588.__r||__fso106588.__b||__fso106588.__c))return __fso106588;}
}
