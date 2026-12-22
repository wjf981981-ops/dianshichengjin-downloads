function __fsc1911(L){
cntRecQ=$("#cnt-rec-q").value.trim();
cntRecStatus=$("#cnt-rec-status").value;
render();
return null
}
function __fsh1910(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1911];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1913(L){
ensureStockCfg();
L.cntShB=(cntActiveSheet());
if(!L.cntShB){toast("先新建盘点单再扫码定位");return null}
L.scanQ=($("#cnt-scan").value.trim());
if(!L.scanQ){toast("扫条码或输原料名");return null}
L.cntIdx=(-1);
cntItems(L.cntShB).forEach(function(x,idx){
    if(L.cntIdx>=0)return;
    var inv=invById(x.invId);
    if((inv&&inv.barcode&&inv.barcode===L.scanQ)||x.name===L.scanQ)L.cntIdx=idx});
if(L.cntIdx<0)cntItems(L.cntShB).forEach(function(x,idx){
    if(L.cntIdx<0&&x.name.indexOf(L.scanQ)>=0)L.cntIdx=idx});
if(L.cntIdx<0){toast("这张盘点单里没找到："+L.scanQ);return null}
if(cntRecountOnly){cntRecountOnly=false;render()}
}
function __fsc1914(L){
setTimeout(function(){
    var cntEl=document.getElementById("cnt-in-"+L.cntIdx);
    if(cntEl){cntEl.scrollIntoView({block:"center"});
     cntEl.focus();cntEl.select()}},60);
toast("已定位："+cntItems(L.cntShB)[L.cntIdx].name+"，填实盘数");
return null
}
function __fsh1912(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1913,__fsc1914];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCntAct=Object.create(null);
__T_handleCntAct["cnt-quick"]=function(Lup,act,el,id){return __fsh1878(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-new-toggle"]=function(Lup,act,el,id){return __fsh1880(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-create"]=function(Lup,act,el,id){return __fsh1882(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-open"]=function(Lup,act,el,id){return __fsh1884(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-fill-book"]=function(Lup,act,el,id){return __fsh1886(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-save-draft"]=function(Lup,act,el,id){return __fsh1888(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-submit"]=function(Lup,act,el,id){return __fsh1890(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-approve"]=function(Lup,act,el,id){return __fsh1892(Lup,this,arguments,act,el,id)};
__T_handleCntAct["cnt-back-draft"]=function(Lup,act,el,id){return __fsh1894(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-void"]=function(Lup,act,el,id){return __fsh1896(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-del"]=function(Lup,act,el,id){return __fsh1898(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-recount-toggle"]=function(Lup,act,el,id){return __fsh1900(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-recount-apply"]=function(Lup,act,el,id){return __fsh1902(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-export"]=function(Lup,act,el,id){return __fsh1904(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-print"]=function(Lup,act,el,id){return __fsh1906(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-cycle-save"]=function(Lup,act,el,id){return __fsh1908(Lup,this,arguments,act,el,id)};
__T_handleCntAct["cnt-rec-search"]=function(Lup,act,el,id){return __fsh1910(Lup,this,arguments,act,el,id)};__T_handleCntAct["count-scan"]=function(Lup,act,el,id){return __fsh1912(Lup,this,arguments,act,el,id)};__T_handleCntAct["cnt-scan"]=__T_handleCntAct["count-scan"];
function handleCntAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleCntAct,L.act)?__T_handleCntAct[L.act]:__T_handleCntAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：库存原料模块动作（原 switch 内 stk- 分支原样搬出） */
function __fsc1818(L){
sbiOpen(false);
return null
}
function __fsh1817(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1818];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1820(L){
sbiSaveDraft(false);
return null
}
function __fsh1819(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1820];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1822(L){
sbiSyncHead();
if(sbi&&sbiFilled().length)sbiSaveDraft(true);
sbi=sbiBlank();
sbiOpen(true);
toast("已新建入库单 "+sbi.no);
return null
}
function __fsh1821(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1822];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1824(L){
sbiPost();
return null
}
function __fsh1823(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1824];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1826(L){
sbiSyncHead();
if(!sbiFilled().length){toast("先填至少一种原料数量");return null}
if(sbi.type==="采购入库"&&!sbi.supplier){toast("选供应商再提交审核");return null}
L._sd=(sbiSaveDraft(true));
L._sd.status="待审核";
save();
closeModal();
stockTab="buy";
view="stock";
render();
setTimeout(function(){var de=document.getElementById("doc-"+L._sd.id);
    if(de)de.scrollIntoView({block:"center"})},80);
toast("入库单 "+L._sd.no+" 已提交审核，审核通过才加库存");
return null
}
function __fsh1825(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1826];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1828(L){
L._edoc=((S.inboundDocs||[]).filter(function(d){
    return d.id===L.id})[0]);
if(!L._edoc)return null
if(stockDocLocked(L._edoc)){toast("会计期已结账锁定，不能改单据；先反月结");return null}
if(L._edoc.status!=="待审核"){toast("已审核的单先反审核才能编辑");return null}
sbiLoadDoc(L._edoc);
sbi.editId=L._edoc.id;
sbiOpen(true);
return null
}
function __fsh1827(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1828];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1830(L){
sbiSyncHead();
if(!sbi||!sbi.editId)return null
if(!sbiFilled().length){toast("先填至少一种原料数量");return null}
if(sbi.type==="采购入库"&&!sbi.supplier){toast("选供应商再保存");return null}
L._esd=(sbiSaveDraft(true));
L._esd.status="待审核";
save();
closeModal();
sbi=null;
stockTab="buy";
view="stock";
render();
setTimeout(function(){var de=document.getElementById("doc-"+L._esd.id);
    if(de)de.scrollIntoView({block:"center"})},80);
toast("入库单 "+L._esd.no+" 已保存，仍是待审核，库存没变");
return null
}
function __fsh1829(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1830];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1832(L){
L._ad=((S.inboundDocs||[]).filter(function(d){
    return d.id===L.id&&d.status==="待审核"})[0]);
if(!L._ad){toast("这单不在待审核");return null}
if(stockDocLocked(L._ad)){toast("会计期已结账锁定，不能改单据；先反月结");return null}
sbiLoadDoc(L._ad);
sbiPost();
return null
}
function __fsh1831(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1832];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1834(L){
L._vd=((S.inboundDocs||[]).filter(function(d){
    return d.id===L.id&&d.status==="已过账"})[0]);
if(!L._vd){toast("这单不是已审核状态");return null}
if(stockDocLocked(L._vd)){toast("会计期已结账锁定，不能改单据；先反月结");return null}
(L._vd.lines||[]).forEach(function(x){var i=invById(x.invId)||invByName(x.name);
    if(i){invConsume(i,x.stockQty||x.qty);
     stockLedgerAdd("入库反审核",i,-(x.stockQty||x.qty),
      L._vd.no+" 反审核扣回",-(x.amount||0),{no:L._vd.no,docId:L._vd.id})}});
}
function __fsc1835(L){
if(L._vd.sourcePoId){L.__up._rpo=(poById(L._vd.sourcePoId));
    if(L.__up._rpo){(L._vd.lines||[]).forEach(function(x){
      var _it=(L.__up._rpo.items||[]).filter(function(y){return y.name===x.name})[0];
      if(_it)_it.receivedQty=Math.max(0,r3((_it.receivedQty||0)-(x.stockQty||x.qty)))});
     if(Array.isArray(L.__up._rpo.acceptances))
      L.__up._rpo.acceptances=L.__up._rpo.acceptances.filter(function(a){return a.docNo!==L._vd.no});
     L.__up._anyIn=(L.__up._rpo.items.some(function(y){return (y.receivedQty||0)>0}));
     L.__up._rpo.status=L.__up._anyIn?"部分到货":"待到货";
     if(!L.__up._anyIn)delete L.__up._rpo.receivedAt}}
L._vd.status="待审核";
L._vd.reversedAt=localToday()+" "+nowT();
log("入库反审核",L._vd.no+" 库存已扣回，回待审核");
save();
render();
toast("已反审核 "+L._vd.no+"，库存扣回，回到待审核");
return null
}
function __fsh1833(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1834,__fsc1835];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1837(L){
stockTab="list";
render();
setTimeout(function(){var e=$("#stk-scan");if(e)e.focus()},60);
return null
}
function __fsh1836(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1837];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1839(L){
ensureStockCfg();
L.scanQ2=((($("#stk-scan")||{}).value||"").trim());
if(!L.scanQ2){toast("先扫条码或输原料名");return null}
L.scanInv=(S.inventory.filter(function(i){
     return i.barcode&&i.barcode===L.scanQ2})[0]
    ||invByName(L.scanQ2)
    ||S.inventory.filter(function(i){
      return i.name.indexOf(L.scanQ2)>=0})[0]);
if(!L.scanInv){
    toast("没这个原料，填好资料新增，条码已带上");
    L.__up.addBtn=(document.createElement("button"));
    L.__up.addBtn.setAttribute("data-act","stock-add-open");
    document.body.appendChild(L.__up.addBtn);L.__up.addBtn.click();L.__up.addBtn.remove();
    L.__up.bc=($("#st-barcode"));if(L.__up.bc)L.__up.bc.value=L.scanQ2;
    L.__up.nm=($("#st-name"));if(L.__up.nm&&!/^\d+$/.test(L.scanQ2))L.__up.nm.value=L.scanQ2;
    return null}
L.inBtn=(document.createElement("button"));
L.inBtn.setAttribute("data-act","stock-move");
L.inBtn.setAttribute("data-kind","in");
L.inBtn.setAttribute("data-id",L.scanInv.id);
document.body.appendChild(L.inBtn);
L.inBtn.click();
L.inBtn.remove();
setTimeout(function(){var q=$("#sm-qty");
    if(q){q.focus();q.select()}},60);
return null
}
function __fsh1838(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1839];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1841(L){
ensureStockCfg();
if(S.stockPeriod.closed){toast("已结账锁定，先反月结再改会计期");return null}
L._pn=($("#per-name").value.trim());L._ps=($("#per-start").value);L._pe=($("#per-end").value);
if(!L._pn||!L._ps||!L._pe||L._pe<L._ps){toast("会计期名称和起止日期填对");return null}
S.stockPeriod={name:L._pn,start:L._ps,end:L._pe,closed:false};
save();
render();
toast("会计期已保存："+L._pn+" "+L._ps+" 至 "+L._pe);
return null
}
function __fsh1840(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1841];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1843(L){
ensureStockCfg();
if(S.stockPeriod.closed){toast("已经月结锁定");return null}
if(localToday()<S.stockPeriod.end){
    toast("未到会计期末（"+S.stockPeriod.end+"），不能提前月结锁定");return null}
L._cm=(S.stockPeriod.start.slice(0,7));
L._cc=(stockCloseCalc(L._cm));
L._cd=(Object.assign({id:uid("yj"),no:"YJ"+L._cm.replace("-",""),
    time:localToday()+" "+nowT(),period:S.stockPeriod.name,
    start:S.stockPeriod.start,end:S.stockPeriod.end},L._cc));
S.stockCloses=(S.stockCloses||[]).filter(function(c){return c.month!==L._cm});
S.stockCloses.unshift(L._cd);
S.stockPeriod.closed=true;
log("月结",L._cd.no+" "+S.stockPeriod.name+" 期末库存值 "+money(L._cd.closing));
save();
render();
toast("已月结，会计期 "+S.stockPeriod.name+" 锁定，单据不能改");
return null
}
function __fsh1842(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1843];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1845(L){
ensureStockCfg();
S.stockPeriod.closed=false;
S.stockCloses=(S.stockCloses||[]).filter(function(c){
    return !(c.period===S.stockPeriod.name&&c.start===S.stockPeriod.start)});
log("反月结",S.stockPeriod.name);
save();
render();
toast("已反月结，会计期解锁");
return null
}
function __fsh1844(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1845];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1847(L){
ensureStockCfg();
L._dn=($("#stk-dept-new").value.trim());
if(!L._dn){toast("填部门名");return null}
if(S.stockDepts.indexOf(L._dn)>=0){toast("已有这个部门");return null}
S.stockDepts.push(L._dn);
save();
render();
toast("部门已新增："+L._dn);
return null
}
function __fsh1846(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1847];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1849(L){
ensureStockCfg();
L._di=(+L.id);L._dinput=(document.querySelector('.stk-dept-name[data-i="'+L._di+'"]'));
L._dn2=(L._dinput?L._dinput.value.trim():"");
if(!L._dn2){toast("部门名不能为空");return null}
if(S.stockDepts.some(function(d,i){return d===L._dn2&&i!==L._di})){
    toast("已有这个部门");return null}
S.stockDepts[L._di]=L._dn2;
save();
render();
toast("部门已保存："+L._dn2);
return null
}
function __fsh1848(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1849];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1851(L){
ensureStockCfg();
L._dd=(S.stockDepts[+L.id]);
S.stockDepts.splice(+L.id,1);
save();
render();
toast("部门已删除："+L._dd);
return null
}
function __fsh1850(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1851];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1853(L){
L._lv=(L.el.getAttribute("data-lv"));L._cv2=(L.el.getAttribute("data-v"));
if(!window._catSel)window._catSel={};
if(L._lv==="一级分类"){window._catSel.c1=L._cv2;window._catSel.c2="";window._catSel.c3=""}
   else if(L._lv==="二级分类"){window._catSel.c2=L._cv2;window._catSel.c3=""}
   else window._catSel.c3=L._cv2;
render();
return null
}
function __fsh1852(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1853];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1855(L){
ensureStockCfg();
L._lv2=(L.el.getAttribute("data-lv"));
L._nv=(($("#stk-cat-new-"+L._lv2)||{}).value);
L._nv=(L._nv||"").trim();
if(!L._nv){toast("填类别名");return null}
L._t=(stockCatTreeFull());L._cs2=(window._catSel||{});
if(L._lv2==="一级分类"){
    if(L._t[L._nv]){toast("已有这个类别");return null}
    L._t[L._nv]={"其他":["其他"]};window._catSel={c1:L._nv,c2:"其他",c3:"其他"}}
   else if(L._lv2==="二级分类"){
    if(L._t[L._cs2.c1][L._nv]){toast("已有这个类别");return null}
    L._t[L._cs2.c1][L._nv]=["其他"];L._cs2.c2=L._nv;L._cs2.c3="其他"}
   else{
    if(L._t[L._cs2.c1][L._cs2.c2].indexOf(L._nv)>=0){toast("已有这个类别");return null}
    L._t[L._cs2.c1][L._cs2.c2].push(L._nv);L._cs2.c3=L._nv}
save();
render();
toast("原料类别已新增："+L._nv);
return null
}
function __fsh1854(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1855];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1857(L){
if(L._rv!==L._cs3.c1&&L._t2[L._rv]){toast("已有这个类别");return null}
L._nt=({});
Object.keys(L._t2).forEach(function(k){
     L._nt[k===L._cs3.c1?L._rv:k]=L._t2[k]});
L._nt._full=1;
S.stockCatTree=L._nt;
S.inventory.forEach(function(i){if(i.cat1===L._cs3.c1)i.cat1=L._rv});
L._cs3.c1=L._rv
}
function __fsc1861(L){
if(L._lv3==="二级分类"){
    if(L._rv!==L._cs3.c2&&L._t2[L._cs3.c1][L._rv]){toast("已有这个类别");return null}
    L.__up._nt2=({});Object.keys(L._t2[L._cs3.c1]).forEach(function(k){
     L.__up._nt2[k===L._cs3.c2?L._rv:k]=L._t2[L._cs3.c1][k]});
    L._t2[L._cs3.c1]=L.__up._nt2;
    S.inventory.forEach(function(i){
     if(i.cat1===L._cs3.c1&&i.cat2===L._cs3.c2){i.cat2=L._rv;i.cat=L._rv}});
    L._cs3.c2=L._rv}
   else{
    L.__up._arr=(L._t2[L._cs3.c1][L._cs3.c2]);L.__up._ix=(L.__up._arr.indexOf(L._cs3.c3));
    if(L._rv!==L._cs3.c3&&L.__up._arr.indexOf(L._rv)>=0){toast("已有这个类别");return null}
    if(L.__up._ix>=0)L.__up._arr[L.__up._ix]=L._rv;
    S.inventory.forEach(function(i){
     if(i.cat1===L._cs3.c1&&i.cat2===L._cs3.c2&&i.cat3===L._cs3.c3)i.cat3=L._rv});
    L._cs3.c3=L._rv}
}
function __fsc1865(L){
ensureStockCfg();
L._lv3=(L.el.getAttribute("data-lv"));
L._rv=(($("#stk-cat-ren-"+L._lv3)||{}).value);
L._rv=(L._rv||"").trim();
if(!L._rv){toast("类别名不能为空");return null}
L._t2=(stockCatTreeFull());L._cs3=(window._catSel||{});
}
function __fsc1866(L){
if(L._lv3==="一级分类"){var __fshs1859=[__fsc1857],__fso1858=null;for(var __fsi1860=0;__fsi1860<__fshs1859.length;__fsi1860++){__fso1858=__fshs1859[__fsi1860](L);if(__fso1858)break}if(__fso1858){if(__fso1858.__r)return __fso1858;}}else{var __fshs1863=[__fsc1861],__fso1862=null;for(var __fsi1864=0;__fsi1864<__fshs1863.length;__fsi1864++){__fso1862=__fshs1863[__fsi1864](L);if(__fso1862)break}if(__fso1862){if(__fso1862.__r)return __fso1862;}}
save();
render();
toast("原料类别已改名："+L._rv);
return null
}
function __fsh1856(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1865,__fsc1866];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1868(L){
ensureStockCfg();
L._lv4=(L.el.getAttribute("data-lv"));L._t3=(stockCatTreeFull());L._cs4=(window._catSel||{});
L._used=(S.inventory.some(function(i){
    return L._lv4==="一级分类"?i.cat1===L._cs4.c1
     :L._lv4==="二级分类"?(i.cat1===L._cs4.c1&&i.cat2===L._cs4.c2)
     :(i.cat1===L._cs4.c1&&i.cat2===L._cs4.c2&&i.cat3===L._cs4.c3)}));
if(L._used){toast("有原料在用这个类别，不能删");return null}
if(L._lv4==="一级分类"){delete L._t3[L._cs4.c1];window._catSel={}}
   else if(L._lv4==="二级分类"){delete L._t3[L._cs4.c1][L._cs4.c2];L._cs4.c2="";L._cs4.c3=""}
   else{L.__up._a3=(L._t3[L._cs4.c1][L._cs4.c2]);
    L.__up._a3.splice(L.__up._a3.indexOf(L._cs4.c3),1);L._cs4.c3=""}
save();
render();
toast("原料类别已删除");
return null
}
function __fsh1867(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1868];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1870(L){
L.moveKeys=function moveKeys(obj,key){
    var ks=Object.keys(obj).filter(function(k){return k!=="_full"});
    var ix=ks.indexOf(key),jx=ix+L.__up._dir;
    if(ix<0||jx<0||jx>=ks.length)return obj;
    var tmp=ks[ix];ks[ix]=ks[jx];ks[jx]=tmp;
    var out={};ks.forEach(function(k){out[k]=obj[k]});
    if(obj._full)out._full=1;return out};
}
function __fsc1871(L){
ensureStockCfg();
L._lv5=(L.el.getAttribute("data-lv"));L._mv=(L.el.getAttribute("data-v"));L._dir=(L.act==="stk-cat-up"?-1:1);L._t4=(stockCatTreeFull());L._cs5=(window._catSel||{});
if(L._lv5==="一级分类")S.stockCatTree=L.moveKeys(L._t4,L._mv);
   else if(L._lv5==="二级分类")L._t4[L._cs5.c1]=L.moveKeys(L._t4[L._cs5.c1],L._mv);
   else{L.__up._a4=(L._t4[L._cs5.c1][L._cs5.c2]);L.__up._ix4=(L.__up._a4.indexOf(L._mv));L.__up._jx4=(L.__up._ix4+L._dir);
    if(L.__up._ix4>=0&&L.__up._jx4>=0&&L.__up._jx4<L.__up._a4.length){
     L.__up._tmp4=(L.__up._a4[L.__up._ix4]);L.__up._a4[L.__up._ix4]=L.__up._a4[L.__up._jx4];L.__up._a4[L.__up._jx4]=L.__up._tmp4}}
save();
render();
return null
}
function __fsh1869(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1870,__fsc1871];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1873(L){
ensureStockCfg();
L._ei=(invById(L.id));
if(!L._ei)return null
L._ei.enabled=L._ei.enabled===false?true:false;
save();
render();
toast(L._ei.name+(L._ei.enabled?" 已启用":" 已停用，入库和成本卡选不到，历史单据保留"));
return null
}
function __fsh1872(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1873];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1875(L){
ensureStockCfg();
S.stockRules.costMode=$("#acct-cost").value;
S.stockRules.allowNegative=$("#acct-neg").checked;
save();
render();
toast("核算设置已保存：计价方法 "+S.stockRules.costMode);
return null
}
function __fsh1874(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1875];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc1877(L){
ensureStockCfg();
L._erows=([["原料","一级分类","二级分类","三级分类小类","规格","单位","仓库","数量","成本价","供应商","批次效期","安全库存","条码","启用状态"]]);
S.inventory.forEach(function(i){invCatMigrate(i);
    L._erows.push([i.name,i.cat1||"",i.cat2||"",i.cat3||"",i.spec||"",i.unit||"",
     i.warehouse||"",i.qty||0,i.cost||0,i.supplier||"",i.expire||"",
     i.warn||0,i.barcode||"",i.enabled===false?"停用":"启用"])});
impDownloadXlsx(L._erows,"原料导出.xlsx");
toast("原料已导出 Excel，共 "+S.inventory.length+" 种");
return null
}
function __fsh1876(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc1877];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleStkAct=Object.create(null);
__T_handleStkAct["stk-sbi-open"]=function(Lup,act,el,id){return __fsh1817(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-draft"]=function(Lup,act,el,id){return __fsh1819(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-new"]=function(Lup,act,el,id){return __fsh1821(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-post"]=function(Lup,act,el,id){return __fsh1823(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-submit"]=function(Lup,act,el,id){return __fsh1825(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-edit"]=function(Lup,act,el,id){return __fsh1827(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-edit-save"]=function(Lup,act,el,id){return __fsh1829(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-sbi-approve"]=function(Lup,act,el,id){return __fsh1831(Lup,this,arguments,act,el,id)};
__T_handleStkAct["stk-sbi-reverse"]=function(Lup,act,el,id){return __fsh1833(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-scan-go"]=function(Lup,act,el,id){return __fsh1836(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-scan-in"]=function(Lup,act,el,id){return __fsh1838(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-period-save"]=function(Lup,act,el,id){return __fsh1840(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-period-close"]=function(Lup,act,el,id){return __fsh1842(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-period-reopen"]=function(Lup,act,el,id){return __fsh1844(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-dept-add"]=function(Lup,act,el,id){return __fsh1846(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-dept-save"]=function(Lup,act,el,id){return __fsh1848(Lup,this,arguments,act,el,id)};
__T_handleStkAct["stk-dept-del"]=function(Lup,act,el,id){return __fsh1850(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-pick"]=function(Lup,act,el,id){return __fsh1852(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-add"]=function(Lup,act,el,id){return __fsh1854(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-rename"]=function(Lup,act,el,id){return __fsh1856(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-del"]=function(Lup,act,el,id){return __fsh1867(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-down"]=function(Lup,act,el,id){return __fsh1869(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-item-enable"]=function(Lup,act,el,id){return __fsh1872(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-acct-save"]=function(Lup,act,el,id){return __fsh1874(Lup,this,arguments,act,el,id)};
__T_handleStkAct["stk-export-xlsx"]=function(Lup,act,el,id){return __fsh1876(Lup,this,arguments,act,el,id)};__T_handleStkAct["stk-cat-up"]=__T_handleStkAct["stk-cat-down"];
function handleStkAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleStkAct,L.act)?__T_handleStkAct[L.act]:__T_handleStkAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
