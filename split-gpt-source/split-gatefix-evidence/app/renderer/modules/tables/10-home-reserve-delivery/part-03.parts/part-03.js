function custHistText(c,r){
 if(!c)return "暂无历史消费";
 var hist=S.reservations.filter(function(x){return x.id!==(r&&r.id)
   &&((r&&r.phone&&x.phone===r.phone)||x.name===c.name)});
 var d60=hist.filter(function(x){return x.date>=resDateOffset(-60)});
 var cancel=d60.filter(function(x){return x.status==="已取消"||x.status==="爽约"}).length;
 var last=hist.slice().sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1})[0];
 var avg=c.visitCount?Math.round((c.totalSpent||0)/c.visitCount):0;
 return (last?("最近一单 "+last.date+" "+last.time+" "+last.people+"人("+last.table+") "+money(last.estAmount||0)+" "+(last.sales||"")+"接单"):"暂无历史订单")
  +"；最近60天 订"+d60.length+"/撤"+cancel+" 人均"+money(avg)+" 桌均"+money(avg)
  +"；累计到店"+(c.visitCount||0)+"次 消费"+money(c.totalSpent||0)}
function resCheckBadge(r){
 if(r.status!=="待到店")return "";
 if(r.checkStatus==="已确认")return '<span class="badge b-ok">核餐：已确认</span>';
 var diff=0;try{var pp=String(r.time).split(":");diff=(+pp[0])*60+(+pp[1])
  -((+nowT().slice(0,2))*60+(+nowT().slice(3,5)))}catch(e){}
 return '<span class="badge b-risk">未核餐</span>'
  +(r.date===localToday()&&diff<=120&&diff>=-30
    ?' <span class="badge b-busy">待核餐·餐前确认</span>':"")}
function resStar(r){var c=resCustOf(r);
 return c&&(c.level==="高价值"||c.level==="重要")?' <span style="color:#c62828;font-size:18px">☆</span>':""}
window.rvPhoneLookup=function(v){
 var box=document.getElementById("rv-cust-hint");if(!box)return;
 var q=String(v||"").trim();
 if(q.length<4){box.innerHTML="";return}
 var ms=S.custFiles.filter(function(c){return (c.phone||"").indexOf(q)>=0
   ||(c.name||"").indexOf(q)>=0}).slice(0,5);
 if(!ms.length){box.innerHTML='<span class="muted">系统内没查到这个客人，新客直接填姓名就行</span>';return}
 box.innerHTML=ms.map(function(c){
  return '<div style="padding:8px 10px;border:1px solid #c9a86a;border-radius:10px;margin-top:6px;background:#fff8e6">'
   +'<b>'+esc(c.name)+'</b> '+esc(c.gender||"")+' <span style="color:#c62828">'+esc(custTagLabel(c))+'</span>'
   +' 维护人 '+esc(c.owner||"")+'<br><span class="muted">'+esc(custHistText(c,null))+'</span>'
   +' <button type="button" class="mini" onclick="rvPickCust(\''+escJs(c.id)+'\')">带入这位客人</button></div>'}).join("")};
window.rvPickCust=function(id){
 var c=S.custFiles.filter(function(x){return x.id===id})[0];if(!c)return;
 function set(i,v){var e=document.getElementById(i);if(e&&v!=null)e.value=v}
 set("rv-name",c.name);set("rv-phone",c.phone);set("rv-gender",c.gender||"");
 set("rv-unit",c.company||"");set("rv-dept",c.dept||"");set("rv-title",c.title||"");
 set("rv-custlevel",c.level||"普通");set("rv-sign",c.company||"");
 if(c.owner)set("rv-sales",c.owner);
 var box=document.getElementById("rv-cust-hint");
 if(box)box.innerHTML='<b>'+esc(c.name)+'</b> <span style="color:#c62828">'+esc(custTagLabel(c))
  +'</span> 已带入<br><span class="muted">'+esc(custHistText(c,null))+'</span>'};
/* 桌位看板：按区域分组，颜色沿用桌台规则 空闲米/占用红/预结浅粉/预订蓝/已结账绿 */
function fdBoardHtml(pend){
 var byTable={};pend.forEach(function(r){resTablesOf(r).forEach(function(tn){if(tn&&!byTable[tn])byTable[tn]=r})});
 var areas=S.areas.slice();
 S.tables.forEach(function(t){if(areas.indexOf(t.area)<0)areas.push(t.area)});
 var bg={free:"#ffffff",busy:"#ef4444",prebill:"#fbcfe8",
  reserved:"#f8c9d4",arrived:"#d9c7f5",paid:"#22c55e",sel:"#10b981"};
 var lb={free:"空闲",busy:"占用",prebill:"预结",reserved:"已预订未客到",arrived:"客已到",paid:"已结账"};
 var cnt={free:0,busy:0,prebill:0,reserved:0,paid:0};
 cnt.arrived=0;S.tables.forEach(function(t){var _st=tableNeonState(t,byTable[t.name]);if(_st==="reserved"&&byTable[t.name]&&byTable[t.name].guestArrived)_st="arrived";cnt[_st]=(cnt[_st]||0)+1});
 var _fdArea=window._fdArea||"全部",_fdFree=!!window._fdFreeOnly;
 var _wd=["周日","周一","周二","周三","周四","周五","周六"][new Date().getDay()];
 var h='<h3 style="margin-top:18px">占座看板</h3>'
  +'<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px">'
  +'<span class="badge b-res" style="font-size:16px;padding:8px 14px">'+esc(localToday())+' '+_wd+' '
  +esc(typeof marketNameAt==="function"?marketNameAt(nowT()):"")+' '+esc(nowT())+'</span>'
  +'<button class="btn'+(_fdFree?' pri':'')+'" data-act="fd-freeonly">只看空台'+(_fdFree?' ✓':'')+'</button>'
  +'<span class="muted">粉红=已预订未客到 · 紫色=客已到 · 绿色=选中</span></div>'
  +'<div class="tabs" style="margin-bottom:8px">'
  +["全部"].concat(areas).map(function(a){
    return '<button class="'+(_fdArea===a?"on":"")+'" data-act="fd-area" data-v="'+esc(a)+'">'+esc(a)+'</button>'}).join("")
  +'</div>'
  +'<div class="row" style="flex-wrap:wrap;gap:14px;font-size:15px;margin-bottom:8px">'
  +["free","reserved","arrived","busy","prebill","paid"].map(function(k){
    return '<span><i style="display:inline-block;width:16px;height:16px;'
     +'border-radius:4px;vertical-align:-2px;background:'+bg[k]
     +';box-shadow:inset 0 0 0 1px #cdbb92"></i> '+lb[k]+' '+cnt[k]+' 桌</span>'}).join("")
  +'</div>';
 areas.forEach(function(area){
  if(_fdArea!=="全部"&&area!==_fdArea)return;
  var list=S.tables.filter(function(t){return t.area===area
    &&(!_fdFree||tableNeonState(t,byTable[t.name])==="free")});
  if(!list.length)return;
  h+='<div style="font-weight:800;font-size:17px;margin:12px 0 8px">'+esc(area)+'</div>'
   +'<div style="display:grid;gap:10px;'+tblArrangeStyle(reserveTableCfg().layout,150)+'">'
   +list.map(function(t){
     var r=byTable[t.name],st=tableNeonState(t,r);
     if(st==="reserved"&&r&&r.guestArrived)st="arrived";
     var sel=window._fdSelTable===t.name;
     var dark=(st==="busy"||sel);
     var cap=t.seats?(Math.max(2,t.seats-2)+"~"+t.seats+"人"):"";
     var sub=(st==="reserved"||st==="arrived")&&r?esc(r.name)+"("+r.people+"人)<br>"
       +esc(r.sales||"")+"订 · "+esc(r.time)+(r.preOrder?" · 已预点菜":"")
       +"<br>"+(r.checkStatus==="已确认"?"核餐已确认":"未核餐")
      :st==="busy"||st==="prebill"?(t.people?t.people+"人 · ":"")
       +money(orderTotal(t.order||[]))
      :st==="paid"?"待清台":cap;
     return '<button data-act="fd-table" data-name="'+esc(t.name)+'" '
      +'style="position:relative;text-align:center;border:1.5px solid #c9a86a;border-radius:8px;'
      +'padding:12px 14px;min-height:104px;cursor:pointer;background:'+(sel?bg.sel:bg[st])
      +';color:'+(dark?"#fff":"#191b20")+'" aria-label="'+esc(t.name)+" "+lb[st]+'">'
      +((st==="reserved"||st==="arrived")
        ?'<span style="position:absolute;top:6px;right:6px;background:'+(st==="arrived"?"#7c3aed":"#c62828")
         +';color:#fff;border-radius:4px;padding:1px 6px;font-size:13px;font-weight:800">'
         +(st==="arrived"?"到":"订")+'</span>':"")
      +'<b style="font-size:22px">'+esc(t.name)+'</b>'+(r?resStar(r):"")
      +(st==="arrived"?' <span style="color:#7c3aed;font-weight:900">✓</span>':"")
      +'<div style="font-size:15px;margin-top:6px;line-height:1.45">'+sub+'</div>'
      +'</button>'}).join("")
   +'</div>'});
 if(window._fdSelTable)h+='<div class="row" style="gap:10px;margin-top:12px;flex-wrap:wrap">'
  +'<span><b>已选 '+esc(window._fdSelTable)+'</b></span>'
  +'<button class="btn pri big" data-act="fd-book-sel">占座预订</button>'
  +'<button class="btn big" data-act="fd-walkin">散客开台</button>'
  +'<button class="btn big" data-act="fd-sel-cancel">取消</button></div>';
 return h}
