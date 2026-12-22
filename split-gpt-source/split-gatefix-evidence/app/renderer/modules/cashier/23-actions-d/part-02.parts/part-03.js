 case "fd-table":{var _ftn=el.getAttribute("data-name");
   var _ft=S.tables.filter(function(x){return x.name===_ftn})[0];
   var _fr=S.reservations.filter(function(x){return x.table===_ftn
     &&x.status==="待到店"&&x.date===localToday()})[0];
   if(_fr){reservedInfoModal(_ft,_fr);break}
   if(_ft&&_ft.status!=="busy"&&!_ft.paidAt){
    window._fdSelTable=window._fdSelTable===_ftn?"":_ftn;render();
    if(window._fdSelTable)toast("已选 "+_ftn+"，点下面占座预订或散客开台");break}
   if(_ft)showModal("<h2>"+esc(_ftn)+"</h2><p class=\"muted\">"
    +(_ft.paidAt?"已结账，待清台":(_ft.people?_ft.people+"人 · ":"")
      +money(orderTotal(_ft.order||[])))+"</p>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   break}
 case "fd-area":window._fdArea=el.getAttribute("data-v");render();break;
 case "fd-freeonly":window._fdFreeOnly=!window._fdFreeOnly;render();break;
 case "fd-sel-cancel":window._fdSelTable="";render();break;
 case "fd-book-sel":{var _bs=window._fdSelTable;if(!_bs)break;
   rvDraftForm=Object.assign({},rvDraftForm||{},{table:_bs,date:localToday()});
   window._fdSelTable="";window._resGroupOpen="日常预订";window._resSel="resNew";
   view="reserve";render();toast("已选 "+_bs+"，填客人信息，再点预订");break}
 case "fd-walkin":{var _wk=window._fdSelTable;window._fdSelTable="";
   var _wt=S.tables.filter(function(x){return x.name===_wk})[0];
   if(_wt&&_wt.status!=="busy"){view="biz";render();
     var _wb=document.createElement("button");
     _wb.setAttribute("data-act","open-now");_wb.setAttribute("data-id",_wt.id);
     document.body.appendChild(_wb);_wb.click();_wb.remove()}
   else toast("这桌不能散客开台");break}
 case "fd-go":window._resGroupOpen="日常预订";window._resSel="resMap";
   view="reserve";render();viewTop();break;
 case "fd-new":window._resGroupOpen="日常预订";window._resSel="resNew";
   view="reserve";render();
   var _fdn=document.getElementById("resNew");
   if(_fdn)_fdn.scrollIntoView({block:"start"});break;
 case "fd-clear":window._fdQ="";render();break;
 case "fd-wait-pass":{var _fw=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
   if(_fw){_fw.passed=true;if(_fw.status==="called")_fw.status="waiting";
    log("等位过号",_fw.num+"号 "+_fw.name);render();
    toast(_fw.num+" 号已过号，客人回来点叫号或入座")}break}
  case "go-tq":view="store";tqPrintMode=false;curTable=null;render();
   var tqEl=document.getElementById("tqSection");
   if(tqEl)tqEl.scrollIntoView({behavior:"smooth",block:"start"});break;
 case "go-people":view="people";peopleTab="archive";curTable=null;render();break;
 case "start-biz":view="biz";curTable=null;closeModal();render();
   viewTop();toast("开始营业");break;
 }
}
/* 巨型事件分发拆分第二轮：员工运营模块动作（原 switch 内分支原样搬出） */
