function handlePrintAct(act,el,id,t){
 switch(act){
 case "print-query":{if(!t)break;var qj=enqueuePrint("查询单 "+tableLabel(t),guestTicketText(t,"query"),"前台",t.area||"",{ticketType:"query"});toast(qj&&qj.printerName&&qj.printerName!=="无打印机"?"查询单已送打印机（"+qj.printerName+"）":"查询单没找到本区域打印机，已进补打队列，不串打其他楼层");break}
  case "print-bill":case "print-guest":case "print-consume":{
   if(t)syncPerPersonFees(t);
   var gtype=act==="print-guest"?"guest"
    :act==="print-consume"?"consume":"prebill";
   var gtitle=ticketLabel(gtype).split("/")[0];
   showModal("<h2>"+gtitle+"</h2>"
    +receiptHtml(guestTicketText(t,gtype),gtype)
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn teal" data-act="print-guest-do" data-v="'
    +gtype+'">打印'+gtitle+"</button></div>");renderQrs();break}
 case "print-guest-do":{var gtype2=el.getAttribute("data-v")||"prebill";
   enqueuePrint(ticketLabel(gtype2).split("/")[0]+" "+(t?tableLabel(t):""),
    guestTicketText(t,gtype2),"前台",t?t.area:"",{ticketType:gtype2});
   if(gtype2==="prebill"&&t){t.prebillAt=nowT();t.prebillSig=orderSig(t.order)}
   closeModal();render();
   toast((t?tableLabel(t)+" ":"")+ticketLabel(gtype2).split("/")[0]
    +"已送打印机"+(gtype2==="prebill"?"，桌台变色提醒结账":""));break}
 case "print-now":{
   /* 用单据原始文本重打，不取预览 DOM textContent（会把店名/页脚/二维码说明粘连重复） */
   enqueuePrint("结账单重打",_printNowText||"","前台",t?t.area:"",
    {ticketType:"bill",reprint:true,keepKind:true,
     printerId:window._reprintPrinterId||undefined});break}
 case "print-retry":{var pj=S.printQueue.filter(function(j){return j.id===id})[0];
   if(pj&&pj.status==="done"){toast("这单已打印成功，不重复打");break}
   if(pj){closeModal();processPrintJob(pj,true);render()}break}
 case "print-cancel":{var cj=S.printQueue.filter(function(j){return j.id===id})[0];
   if(cj){cj.cancelled=true;cj.status="cancelled"}
   S.printQueue=S.printQueue.filter(function(j){return j.id!==id});
   if(cj){var crec=printRecordOf(cj);crec.status="已取消";crec.updatedAt=printRecTime()}
   log("取消打印任务",cj?cj.title:id);save();render();toast("打印任务已取消，记录已标已取消");break}
 case "print-queue-go":closeModal();view="printers";render();break;
 case "print-rec-filter":printRecF=el.getAttribute("data-v")||"全部";render();
   var prc=document.getElementById("printRecordsCard");
   if(prc)prc.scrollIntoView({block:"start"});break;
 case "print-rec-view":{ensurePrintRecords();
   var vr=S.printRecords.filter(function(r){return r.id===id})[0];if(!vr)break;
   showModal("<h2>"+esc(vr.title)+" "+printRecBadge(vr.status)+"</h2>"
    +'<p class="muted">'+esc(vr.createdAt||"")+" · "+esc(vr.printerName||"")
    +((vr.kind||vr.area)?" · "+esc([vr.kind,vr.area].filter(Boolean).join(" · ")):"")
    +(vr.retries?" · 重试 "+vr.retries+" 次":"")
    +(vr.lastError?" · "+esc(vr.lastError):"")+"</p>"
    +receiptHtml(vr.content||"（这条是旧故障回填的记录，没有保存单据内容）")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn teal big" data-act="print-rec-reprint" data-id="'+vr.id+'">重打这一单</button></div>',true);
   break}
 case "print-rec-reprint":{ensurePrintRecords();
   var rr2=S.printRecords.filter(function(r){return r.id===id})[0];if(!rr2)break;
   closeModal();
   var _rc=rr2.content||rr2.title;
   if(_rc.indexOf("【补打")<0)_rc="【补打 "+printRecTime()+"】\n"+_rc;
   var _rj2=enqueuePrint(rr2.title+"（补打）",_rc,rr2.kind||"前台",rr2.area||"",
    {printerId:rr2.printerId||undefined,cat:rr2.cat||undefined,
     ticketType:rr2.ticketType||undefined,copies:rr2.copies||1,
     drawer:rr2.drawer,keepKind:true,reprint:true});
   log("补打",rr2.title+" → "+(_rj2?_rj2.printerName:"")
    +(rr2.cat?" · 档口 "+rr2.cat:""));
   toast("补打已送打印机（"+(_rj2?_rj2.printerName:"无打印机")+"）"
    +(rr2.cat?"，档口 "+rr2.cat:""));
   if(view==="printers")render();break}
 case "print-rec-del":ensurePrintRecords();
   S.printRecords=S.printRecords.filter(function(r){return r.id!==id});
   save();render();toast("打印记录已删除");break;
 case "print-rec-clear":ensurePrintRecords();
   S.printRecords=S.printRecords.filter(function(r){return r.status==="失败待补打"});
   save();render();toast("打印记录已清空，失败待补打的保留");break;
 case "print-rec-export":{ensurePrintRecords();
   var csv="时间,单据,类型,区域,打印机,状态,重试次数,故障,完成时间\n"
    +S.printRecords.map(function(r){
      return [r.createdAt,r.title,r.kind,r.area,r.printerName,r.status,
       r.retries||0,r.lastError||"",r.doneAt||""].map(function(x){
        return csvCell(x)}).join(",")}).join("\n");
   impDownloadXlsxFromCsv(csv,"打印记录-"+today()+".xlsx");
   toast("打印记录已导出 "+S.printRecords.length+" 条");break}
 case "print-fault-modal-close":{
   window._pfDismiss=(S.printQueue||[]).filter(function(j){
    return j.status==="failed"||j.status==="queued"}).length;
   stopPrintFaultVoice();closeModal();renderNav();break}
 case "print-alert-close":{
   window._pfDismiss=(S.printQueue||[]).filter(function(j){
    return j.status==="failed"||j.status==="queued"}).length;
   stopPrintFaultVoice();
   renderNav();break}
 case "print-fault-alert-save":{
   if(!S.settings)S.settings={};
   S.settings.printFaultAlert=!!($("#pf-alert-on")||{}).checked;
   if(S.settings.printFaultAlert)window._pfDismiss=null;
   else stopPrintFaultVoice();
   save();render();toast(S.settings.printFaultAlert
    ?"打印故障提示已打开":"打印故障提示已关闭");break}
 case "print-agent-save":{var pc=ensurePrintCfg();
   pc.agentUrl=$("#pa-url").value.trim().replace(/\/+$/,"");
   pc.agentToken=$("#pa-token").value.trim();
   log("打印通道","打印助手 "+pc.agentUrl);save();render();
   toast("打印通道已保存，网口打印机走打印助手 "+pc.agentUrl);break}
 case "print-agent-test":{var pc2=ensurePrintCfg();
   pc2.agentUrl=$("#pa-url").value.trim().replace(/\/+$/,"");
   pc2.agentToken=$("#pa-token").value.trim();save();
   var pam=$("#pa-msg");if(pam)pam.textContent="正在连接打印助手…";
   (function(url,token){
    var ctrl=window.AbortController?new AbortController():null;
    var timer=setTimeout(function(){if(ctrl)ctrl.abort()},4000);
    var hd={};if(token)hd["X-Print-Token"]=token;
    fetch(url+"/ping",{headers:hd,signal:ctrl?ctrl.signal:undefined})
    .then(function(r){clearTimeout(timer);
     var msg=r.ok?"打印助手已连通（"+url+"），网口打印机可以真打印"
      :"打印助手有响应但返回 HTTP "+r.status+"，检查助手版本";
     var el3=$("#pa-msg");if(el3)el3.textContent=msg;toast(msg)})
    .catch(function(){clearTimeout(timer);
     var msg="打印没成功，单子已留着，检查打印机后补打"
      +"或把打印机改成 USB直连 / Windows驱动";
     var el3=$("#pa-msg");if(el3)el3.textContent=msg;toast(msg)});
   })(pc2.agentUrl,pc2.agentToken);
   break}
 case "print-agent-token-copy":{
   printAgentTokenFetch().then(function(tok){
    if(!tok){toast("没读到令牌：令牌只在电脑版里有，网页版没有");return}
    var el=document.getElementById("ps-agent-token");if(el)el.value=tok;
    hqCopy(tok,"打印助手令牌已复制")});break}
 case "print-agent-token-refresh":{
   window._printAgentToken="";window._printAgentTokenAsked=0;
   printAgentTokenFetch().then(function(tok){
    var el=document.getElementById("ps-agent-token");
    if(el)el.value=tok||"电脑版才有令牌（网页版没有）";
    var cp=document.getElementById("ps-agent-token-copy");
    if(cp)cp.disabled=!tok;
    toast(tok?"打印助手令牌已读取":"没读到令牌：令牌只在电脑版里有")});break}
 case "print-settings-save":{
   var ps9=ensurePrintSettings();
   ps9.defaultFront=$("#ps-default-front").value;
   ps9.defaultKitchen=$("#ps-default-kitchen").value;
   ps9.backupFront=$("#ps-backup-front").value;
   ps9.backupKitchen=$("#ps-backup-kitchen").value;
   ps9.retrySec=Math.max(5,parseInt($("#ps-retry-sec").value,10)||30);
   ps9.maxRetries=Math.max(0,parseInt($("#ps-max-retries").value,10)||0);
   ps9.recordKeep=Math.max(50,parseInt($("#ps-record-keep").value,10)||300);
   ps9.printDelaySec=Math.max(0,parseInt($("#ps-delay").value,10)||0);
   ps9.heartbeatSec=Math.max(10,parseInt($("#ps-heartbeat").value,10)||60);
   ps9.labelW=Math.max(20,parseInt($("#ps-label-w").value,10)||40);
   ps9.labelH=Math.max(15,parseInt($("#ps-label-h").value,10)||30);
   ps9.autoRetry=$("#ps-auto-retry").checked;
   ps9.failover=$("#ps-failover").checked;
   ps9.faultVoice=$("#ps-fault-voice").checked;
   ps9.faultModal=$("#ps-fault-modal").checked;
   ps9.splitKitchen=$("#ps-split-kitchen").checked;
   ps9.autoReconnect=$("#ps-auto-reconnect").checked;
   ps9.mobilePrint=$("#ps-mobile").checked;
   ps9.cloudPrintUrl=$("#ps-cloud-url").value.trim();
   ps9.cloudPrintToken=$("#ps-cloud-token").value.trim();
   log("打印设置","保存打印设置 重试"+ps9.retrySec+"秒/"+ps9.maxRetries+"次");
   save();render();toast("打印设置已保存");break}
 }
}
/* 巨型事件分发拆分：桌码模块动作（原 switch 内 tq- 分支原样搬出） */
function handleTqAct(act,el,id){
 switch(act){
 case "tq-jump":{
   var tj=document.getElementById("tqSection");
   if(tj)tj.scrollIntoView({block:"start",behavior:"smooth"});
   else{view="miniapp";render();setTimeout(function(){var tj3=document.getElementById("tqSection");if(tj3)tj3.scrollIntoView({block:"start",behavior:"smooth"})},80)}break}
 case "tq-jump-close":closeModal();
   if(view!=="miniapp"){view="miniapp";render()}
   setTimeout(function(){var tj2=document.getElementById("tqSection");
    if(tj2)tj2.scrollIntoView({block:"start",behavior:"smooth"})},80);break;
 case "tq-save":tqReadInputs();tqRerender();
   toast(tableQrBase()?"桌码设置已保存":"已保存，未填点餐链接");break;
 case "tq-verify":{
   cloudVerifyCode=String(($("#tq-verify-code")||{}).value||"").trim();
   if(typeof tqReadInputs==="function")tqReadInputs();
   if(!cloudVerifyCode){cloudVerifyOk=null;cloudVerifyMsg="先填桌码";
    tqRerender();toast("先填桌码");break}
   if(!cloudToken()){cloudVerifyOk=false;cloudVerifyMsg="先云端登录再验桌码";
    tqRerender();toast("先云端登录再验桌码");break}
   cloudVerifyOk=null;cloudVerifyMsg="正在验桌码…";tqRerender();
   cloudReq("/api/table-qr/verify",{relay:true,method:"POST",body:{code:cloudVerifyCode}})
   .then(function(d){
    if(d.ok){cloudVerifyOk=true;cloudVerifyMsg="桌码有效 ✓";tqRerender();
     toast("桌码有效")}
    else{cloudVerifyOk=false;
     cloudVerifyMsg="⚠ 假桌码报警：这张桌码不是本店的，不要用它点餐收款！";
     tqRerender();toast("⚠ 假桌码报警，不要用这张桌码点餐收款")}})
   .catch(function(){cloudVerifyOk=false;
    cloudVerifyMsg="云端连接失败，验不了桌码";tqRerender();
    toast("云端连接失败，验不了桌码")});
   break}
 case "tq-template":tqReadInputs();S.store.tableQr.template=id;tqRerender();
   toast("已换成「"+tqTpl()[1]+"」模板");break;
 case "tq-size":tqReadInputs();S.store.tableQr.size=id;tqRerender();break;
 case "tq-toggle":tqReadInputs();var tqk=el.getAttribute("data-k");
   S.store.tableQr[tqk]=!S.store.tableQr[tqk];tqRerender();break;
 case "tq-area":tqReadInputs();tqArea=el.getAttribute("data-a");tqRerender();break;
 case "tq-pick":tqReadInputs();tqMaterialize();tqPicked[id]=!tqPicked[id];tqRerender();break;
 case "tq-pick-all":tqReadInputs();
   if(tqArea==="全部")tqPicked=null;
   else{tqMaterialize();S.tables.forEach(function(x){if(x.area===tqArea)tqPicked[x.id]=true})}
   tqRerender();break;
 case "tq-pick-none":tqReadInputs();
   if(tqArea==="全部")tqPicked={};
   else{tqMaterialize();S.tables.forEach(function(x){if(x.area===tqArea)tqPicked[x.id]=false})}
   tqRerender();break;
 case "tq-generate":{tqReadInputs();var tqSel=tqSelected();
   if(!tqSel.length){toast("先选要生成桌码的桌台");break}
   tqGenerated=true;render();
   var tqSheet=document.getElementById("tqSheet");
   if(tqSheet)tqSheet.scrollIntoView({behavior:"smooth",block:"start"});
   log("批量生成桌码",tqSel.length+" 桌 · "+tqTpl()[1]);save();
   toast("已批量生成 "+tqSel.length+" 张桌码（"+tqTpl()[1]+"）"
    +(tableQrBase()?"":"，记得填扫码点餐链接再打印"));break}
 case "tq-print":tqReadInputs();tqGenerated=true;tqPrintMode=true;render();viewTop();break;
 case "tq-print-back":tqPrintMode=false;render();
   var tqBack=document.getElementById("tqSheet")||document.getElementById("tqSection");
   if(tqBack)tqBack.scrollIntoView({block:"start"});break;
 case "tq-export":{tqReadInputs();var tqRows=[["桌号","区域","桌型","人数","模板","桌码链接"]];
   tqSelected().forEach(function(x){tqRows.push([x.name,x.area,x.type,x.seats,tqTpl()[1],tableQrUrl(x)])});
   csvDownload(S.store.name+"-桌码清单.csv",tqRows);
   toast("桌码清单已导出");break}
 case "tq-member-toggle":{var tmc=S.store.tableQr;
   tmc.memberOn=!tmc.memberOn;render();
   toast(tmc.memberOn?"会员码已启用":"会员码已关闭");break}
 case "tq-member-template":S.store.tableQr.memberTemplate=id;render();break;
 case "tq-member-save":{var tms=S.store.tableQr;
   tms.memberTitle=(($("#tq-member-title")||{}).value||"").trim()||"扫码办会员";
   tms.memberSize=($("#tq-member-size")||{}).value||"standard";
   render();toast("会员码设置已保存");break}
 case "tq-member-download":tqMemberDownload();break;
 case "tq-member-print":{var tmp2=document.getElementById("tqMemberCard");
   if(tmp2){expandFoldAncestors(tmp2);tmp2.scrollIntoView({block:"center"});
    setTimeout(function(){window.print()},80)}break}
 }
}
/* 巨型事件分发拆分：快餐模块动作（原 switch 内 fast- 分支原样搬出） */
function handleFastAct(act,el,id){
 switch(act){
 case "fast-cat":{var _fv=el.getAttribute("data-c");fastCat=(fastCat===_fv?"":_fv);dishLimit=48;render();break}
 case "fast-search":fastQ=$("#fastSearch").value.trim();dishLimit=48;render();break;
 case "fast-checkout":checkoutModal(S.fastCart,"fast",fastLabel(),0);break;
 case "fast-pay":{
   if(!S.fastCart.length){toast("先点菜");break}
   var fpM=el.getAttribute("data-p");
   var fpOk=(fpM==="微信扫码"&&S.settings.payWechat!==false)
    ||(fpM==="支付宝"&&S.settings.payAlipay!==false)
    ||(fpM==="现金"&&S.settings.payCash!==false)
    ||(fpM==="刷卡"&&S.settings.payCard!==false);
   if(!fpOk){toast("这种支付方式已关闭");break}
   checkoutModal(S.fastCart,"fast",fastLabel(),0);co.method=fpM;coRecalc();
   $$("#co-pays .btn").forEach(function(b){b.classList.toggle("pri",b.getAttribute("data-p")===co.method)});
   toast("快捷支付："+co.method+"，确认收款出取餐号");break}
 case "fast-hold":
   if(!isRetailMode()&&(S.uiLang==="ko"||S.uiLang==="ja")&&ensureHabits().prepay){toast("先付费：请先结账，不能挂单");break}
   if(!S.fastCart.length){toast("订单是空的");break}
   S.holds.unshift({id:uid("h"),label:fastLabel()+"挂单 "+(S.seq.hold++),time:nowT(),items:S.fastCart,fast:true});
   S.fastCart=[];view="holds";render();toast(fastLabel()+"已挂单");break;
 case "fast-clear":S.fastCart=[];render();break;
 case "fast-cat-seed":{var _added=0;
   var _missing=FAST_CATS.filter(function(c){return S.cats.indexOf(c)<0});
   _added=_missing.length;
   S.cats=FAST_CATS.concat(S.cats.filter(function(c){return FAST_CATS.indexOf(c)<0}));
   if(!Array.isArray(S.comboCats))S.comboCats=["套餐"];
   if(S.comboCats.indexOf("人气套餐")<0)S.comboCats.push("人气套餐");
   if(_added&&typeof fastCat!=="undefined")
    fastCat="";
   save();render();toast(_added?("已套用快餐分类，新增 "+_added+" 个，原有分类没动"):"快餐分类已经齐了");break}
 case "fast-type":S.fastOrderType=el.dataset.t;save();render();break;
 case "fast-note":showModal("<h2>整单备注</h2>"+'<label class="f"><span>备注</span><input id="fast-note-in" value="'+esc(S.fastNote||"")+'" placeholder="少冰 / 打包分开装"></label><div class="row"><button class="btn grow" data-act="close">取消</button><button class="btn pri big grow" data-act="fast-note-save">保存备注</button></div>');break;
 case "fast-note-save":S.fastNote=($("#fast-note-in")||{}).value||"";save();closeModal();render();break;
 case "fast-quick-card":cardQueryId="";cardQueryMsg="";
   showModal("<h2>会员查卡</h2>"+memberCardQueryHtml()
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
   {var _cq=$("#cardq-input");if(_cq)_cq.focus()}break;
 case "fast-quick-coupon":ensureMarketingCfg();
   showModal("<h2>优惠券验券</h2>"
    +'<div class="row"><select id="tg-platform" aria-label="团购平台">'
    +(S.groupChannels||[]).filter(function(g){return g.on}).map(function(g){
      return "<option>"+esc(g.name)+"</option>"}).join("")
    +"<option>自有券</option></select>"
    +'<input id="tg-code" placeholder="券码：扫码枪扫这里或手动输" class="grow">'
    +'<input id="tg-amt" type="number" placeholder="抵扣金额" style="width:160px"></div>'
    +'<div class="row" style="margin-top:10px"><button class="btn teal big grow" data-act="verify-coupon2">验券核销</button>'
    +'<button class="btn teal big grow" data-act="coupon-scan-cam" data-ctx="marketing">扫码验券</button>'
    +'<button class="btn big grow" data-act="coupon-scan-gun" data-ctx="marketing">扫码枪验券</button></div>'
    +'<div id="tg-result" style="margin-top:10px"></div><div id="tg-scan"></div>'
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
   {var _tc=$("#tg-code");if(_tc)_tc.focus()}break;
 case "fast-call-open":_fastCallOpen=showFastCallBtn();render();break;
 case "fast-call-close":_fastCallOpen=false;render();break;
 }
}
/* 巨型事件分发拆分：菜品模块动作（原 switch 内 dish- 分支原样搬出） */
/* split-gpt: handleDishAct 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
