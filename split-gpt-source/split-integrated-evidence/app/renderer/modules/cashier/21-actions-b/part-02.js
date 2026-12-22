/* split-deep2: modules/cashier/21-actions-b.js 第739-1230行 (part 2/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：数据库模块动作（原 switch 内 db- 分支原样搬出） */
function handleDbAct(act,el,id){
 switch(act){
 case "db-backup-now":{
   if(!(window.dscjDb&&window.dscjDb.backupNow)){toast("当前版本没有本地数据库，电脑版程序才能立即备份");break}
   if(!flushSave()){toast("备份失败：数据未保存成功，先处理保存再备份");break}
   toast("正在备份数据库…");
   window.dscjDb.backupNow((S.settings&&S.settings.dbRetentionDays)||30).then(function(r){
    if(r&&r.ok){toast("备份完成："+(r.file||""));dbInfoFill()}
    else toast("备份失败："+((r&&r.error)||"未知原因"))})
   .catch(function(e){toast("备份失败："+String(e&&e.message||e))});
   break}
 case "db-restore-list":{
   if(!(window.dscjDb&&window.dscjDb.info&&window.dscjDb.restoreBackup)){
    toast("当前版本没有本地数据库恢复，电脑版程序才能从备份恢复");break}
   window.dscjDb.info().then(function(r){
    var list=(r&&r.backups)||[];
    if(!list.length){toast("备份目录里还没有备份，先点立即备份");return}
    showModal("<h2>恢复备份</h2><p>选一份备份恢复整库（含会员和图片）。恢复前当前数据会自动另存一份「恢复前」备份留后路。恢复后软件重新加载，请核对账单会员再营业。</p>"
     +list.slice().reverse().map(function(n){
       return '<div class="row" style="justify-content:space-between;padding:8px 0">'
        +"<b>"+esc(n)+"</b>"
        +'<button class="btn danger" data-act="db-restore-do" data-id="'+esc(n)+'">恢复这份</button></div>'}).join("")
     +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',true)})
   .catch(function(e){toast("读取备份列表失败："+String(e&&e.message||e))});
   break}
 case "db-restore-do":{
   var _bkName=id||el.getAttribute("data-id")||"";
   if(!_bkName)break;
   if(!confirm("用「"+_bkName+"」恢复整库？当前数据会被覆盖（恢复前会自动另存一份留后路），单号不会重复发放。"))break;
   if(!flushSave()){toast("恢复已取消：当前数据未保存成功，先处理保存");break}
   _seqHighWaterSave();
   toast("正在恢复备份…");
   window.dscjDb.restoreBackup(_bkName).then(function(r){
    if(r&&r.ok){
     try{var _k=testMode?"pcpos_test_v1":"pcpos_v1";
      localStorage.removeItem(_k);localStorage.removeItem(_k+"_rev");
      localStorage.removeItem("dscj_ls_fallback")}catch(e){}
     toast("备份恢复完成，正在重新加载核对数据");
     setTimeout(function(){location.reload()},600)}
    else toast("恢复失败："+((r&&r.error)||"未知原因")+"，当前数据未动")})
   .catch(function(e){toast("恢复失败："+String(e&&e.message||e))});
   break}
 case "db-open-folder":{
   if(window.dscjDb&&window.dscjDb.openFolder){
    window.dscjDb.openFolder().then(function(r){
     if(!(r&&r.ok))toast("打开文件夹失败："+((r&&r.error)||"未知原因"))})
    .catch(function(e){toast("打开文件夹失败："+String(e&&e.message||e))})}
   else toast("当前版本打不开数据文件夹，电脑版程序可以");
   break}
 case "db-retention-save":{
   var dv=parseInt(($("#db-retention")||{}).value,10);
   if(!(dv>=1&&dv<=365)){toast("保留天数填1到365");break}
   S.settings.dbRetentionDays=dv;save();toast("备份保留 "+dv+" 天，已保存");
   if(window.dscjDb&&window.dscjDb.setRetention)
    window.dscjDb.setRetention(dv).then(function(){dbInfoFill()}).catch(function(){});
   break}
 case "db-base-save":{var _d=ensureDianbao();
   _d.base={type:$("#db-base-type").value,ssid:$("#db-base-ssid").value.trim(),
    ip:$("#db-base-ip").value.trim(),port:parseInt($("#db-base-port").value,10)||8899,
    channel:$("#db-base-channel").value,com:$("#db-base-com").value,
    baud:$("#db-base-baud").value,power:$("#db-base-power").value};
   log("点菜宝基站","保存基站设置 "+_d.base.type+" "+(_d.base.ip||_d.base.com));
   save();render();toast("基站设置已保存");break}
 case "db-base-test":{var _b=ensureDianbao().base;
   if(_b.type==="rf433"||_b.type==="bt"){
    window._dbBaseMsg="串口/蓝牙基站在本地版里测，网页版测不了硬件串口；频道 "+_b.channel+"、"+_b.com+"、波特率 "+_b.baud+" 已保存";
    render();toast(window._dbBaseMsg);break}
   if(!_b.ip){toast("先填基站 IP");break}
   window._dbBaseMsg="正在测基站 "+_b.ip+":"+_b.port+" …";render();
   (function(ip,port){
    var done=false;
    var timer=setTimeout(function(){if(done)return;done=true;
     window._dbBaseMsg="基站 "+ip+":"+port+" 没连上，检查基站通电、网线和 IP；网页版会被浏览器拦局域网，本地版再测一次";
     if(view==="tools"&&toolSel==="dianbao")render()},3500);
    fetch("http://"+ip+":"+port+"/",{mode:"no-cors"}).then(function(){
     if(done)return;done=true;clearTimeout(timer);
     window._dbBaseMsg="基站 "+ip+":"+port+" 能连通";
     if(view==="tools"&&toolSel==="dianbao")render();
     toast(window._dbBaseMsg)}).catch(function(){
     if(done)return;done=true;clearTimeout(timer);
     window._dbBaseMsg="基站 "+ip+":"+port+" 没连上，检查基站通电、网线和 IP；网页版会被浏览器拦局域网，本地版再测一次";
     if(view==="tools"&&toolSel==="dianbao")render()});
   })(_b.ip,_b.port);
   break}
 case "db-brand-pick":dbBrandSel=el.getAttribute("data-v")||"self";render();break;
 case "db-brand-save":{var _d2=ensureDianbao();
   _d2.brands[dbBrandSel]={storeId:$("#db-brand-store").value.trim(),
    appId:$("#db-brand-app").value.trim(),key:$("#db-brand-key").value.trim(),
    server:$("#db-brand-server").value.trim()};
   var _bn=(DB_BRANDS.filter(function(x){return x[0]===dbBrandSel})[0]||[])[1]||dbBrandSel;
   log("点菜宝对接",_bn+" 配置已保存");
   save();render();toast(_bn+" 对接配置已保存");break}
 case "db-frame-build":{
   var _proto=$("#db-proto").value;
   if(_proto==="tcp"||_proto==="http"){
    window._dbFrame=dbOrderJson("A1",[{dish:"回锅肉",qty:1}],"小王");
    window._dbFrameMsg=_proto==="http"
     ?"HTTP 报文：POST /api/order，Content-Type application/json"
     :"TCP JSON 报文，发到基站 IP 和端口即可";
   }else{
    var _fr=dbBuildFrame(parseInt($("#db-devnum").value,10)||1,
     $("#db-cmd").value,$("#db-data").value,$("#db-chk").value);
    window._dbFrame=dbBytesHex(_fr);
    window._dbFrameMsg="已生成 "+dbCmdName($("#db-cmd").value)+" 帧，发给基站串口/网口";
   }
   render();break}
 case "db-json-build":
   window._dbFrame=dbOrderJson("A1",[{dish:"回锅肉",qty:1},{dish:"米饭",qty:2}],"小王");
   window._dbFrameMsg="点菜 JSON：桌号、服务员、菜品数量，TCP 和 HTTP 都用这个格式";
   render();break;
 case "db-frame-parse":{
   var _txt=($("#db-frame")||{}).value||"";
   window._dbFrame=_txt;
   if(_txt.trim().charAt(0)==="{"){
    try{var _j=JSON.parse(_txt);
     window._dbFrameMsg="JSON 报文：命令 "+(_j.cmd||"")+"，桌号 "+(_j.table||"")
      +"，菜品 "+((_j.items||[]).map(function(i){return i.dish+" x"+i.qty}).join("、")||"无");
    }catch(e){window._dbFrameMsg="JSON 格式不对，检查括号和引号"}
   }else{
    var _r=dbParseFrame(_txt,$("#db-chk").value);
    window._dbFrameMsg=_r.dev!==undefined
     ?("设备 "+_r.dev+" 号，命令 "+_r.cmd+" "+_r.cmdName+"，数据 "+(_r.data||"无")+"，"+_r.msg)
     :_r.msg;
   }
   render();break}
 case "db-dev-add":{var _d3=ensureDianbao();
   var _no=($("#db-dev-no").value||"").trim()||((_d3.devices.length+1)+"号机");
   _d3.devices.push({id:uid("db"),no:_no,brand:$("#db-dev-brand").value,
    waiter:$("#db-dev-waiter").value.trim()});
   log("点菜宝","添加 "+_no);save();render();toast("点菜宝 "+_no+" 已添加");break}
 case "db-dev-del":{var _d4=ensureDianbao();
   _d4.devices=_d4.devices.filter(function(x){return x.id!==id});
   save();render();toast("点菜宝已删除");break}
 }
}
/* 巨型事件分发拆分：盘点模块动作（原 switch 内 cnt- 分支原样搬出） */
function handleCntAct(act,el,id){
 switch(act){
 case "cnt-quick":{ensureStockCfg();
   var cntDraft=(S.countSheets||[]).filter(function(x){
    return cntStatus(x)==="草稿"||cntStatus(x)==="待审核"})[0];
   if(cntDraft){cntActiveId=cntDraft.id;stockTab="count";render();
    revealId("cntEntry");
    toast("接着盘没盘完的 "+cntDraft.no);break}
   var cntQ=cntCreateSheet({level:"全部原料",
    counter:loginPersonName()||"",blind:false,audit:false});
   cntActiveId=cntQ.id;cntShowNew=false;cntRecountOnly=false;
   log("一键盘点",cntQ.no+" "+cntQ.items.length+" 项");
   save();stockTab="count";render();revealId("cntEntry");
   toast("盘点单 "+cntQ.no+" 已建，"+cntQ.items.length
    +" 项，逐项填实盘数，没差异的点未盘按账面");break}
 case "cnt-new-toggle":cntShowNew=!cntShowNew;render();
   if(cntShowNew)revealId("cntNew");break;
 case "cnt-create":{ensureStockCfg();
   var cntSheet=cntCreateSheet({level:$("#cnt-level").value,
    c1:$("#cnt-c1").value,c2:$("#cnt-c2").value,c3:$("#cnt-c3").value,
    counter:$("#cnt-counter").value.trim(),
    blind:$("#cnt-blind").checked,audit:$("#cnt-audit").checked});
   cntActiveId=cntSheet.id;cntShowNew=false;cntRecountOnly=false;
   log("新建盘点单",cntSheet.no+" "+cntSheet.scopeLabel+" "
    +cntSheet.items.length+" 项"+(cntSheet.blind?" 盲盘":"")
    +(cntSheet.audit?" 要审核":""));
   save();stockTab="count";render();revealId("cntEntry");
   toast("盘点单 "+cntSheet.no+" 已建，"+cntSheet.items.length
    +" 项，填实盘数就行");break}
 case "cnt-open":{var cntOpen=cntSheetById(id);
   if(cntOpen){cntActiveId=id;cntRecountOnly=false;stockTab="count";
    render();revealId("cntEntry")}break}
 case "cnt-fill-book":{var cntSh=cntActiveSheet();if(!cntSh)break;
   var cntFilled=0;
   cntItems(cntSh).forEach(function(x){
    if(x.actual==null){x.actual=x.book;cntFilled++}});
   cntSh.updatedAt=localToday()+" "+nowT();
   save();render();
   toast(cntFilled?"未盘 "+cntFilled+" 项已按账面填好":"没有未盘的了");break}
 case "cnt-save-draft":{var cntSh2=cntActiveSheet();if(!cntSh2)break;
   cntSh2.updatedAt=localToday()+" "+nowT();save();
   toast("草稿已保存，关掉页面回来能接着盘");break}
 case "cnt-submit":{if(stockLockedBlock())break;var cntSh3=cntActiveSheet();if(!cntSh3)break;
   var cntO=cntSummary(cntSh3);
   if(cntO.uncounted>0){
    toast("还有 "+cntO.uncounted+" 项没盘，盘完或点「未盘按账面」再提交");break}
   if(cntSh3.audit&&cntStatus(cntSh3)==="草稿"){
    cntSh3.status="待审核";
    cntSh3.submittedAt=localToday()+" "+nowT();
    log("盘点提交审核",cntSh3.no+" 差异 "+cntO.diffN+" 项");
    save();render();
    toast("已提交审核，库存还没动，审核确认后才调整");break}
   cntApplySheet(cntSh3);cntActiveId="";cntRecountOnly=false;
   save();render();
   toast(cntO.diffN?"盘点确认：差异 "+cntO.diffN+" 项已调整库存，净差异 "
     +money(cntO.diffVal):"盘点确认：账实相符，没有差异");break}
 case "cnt-approve":{if(stockLockedBlock())break;var cntSh4=cntActiveSheet();if(!cntSh4)break;
   var cntO4=cntSummary(cntSh4);
   if(cntO4.uncounted>0){toast("还有未盘项，不能审核确认");break}
   cntApplySheet(cntSh4);cntActiveId="";cntRecountOnly=false;
   save();render();
   toast("审核确认，库存已按盘点单 "+cntSh4.no+" 调整");break}
 case "cnt-back-draft":{var cntSh5=cntActiveSheet();if(!cntSh5)break;
   cntSh5.status="草稿";save();render();toast("已退回草稿，接着盘");break}
 case "cnt-void":{var cntSh6=cntSheetById(id);if(!cntSh6)break;
   if(cntStatus(cntSh6)==="已确认"){toast("已确认的盘点单不能作废");break}
   cntSh6.status="已作废";if(cntActiveId===id)cntActiveId="";
   log("作废盘点单",cntSh6.no);save();render();
   toast("盘点单 "+cntSh6.no+" 已作废，库存没动");break}
 case "cnt-del":{var cntSh7=cntSheetById(id);if(!cntSh7)break;
   if(cntStatus(cntSh7)==="已确认"||cntStatus(cntSh7)==="待审核"){
    toast("这张单不能删");break}
   S.countSheets=S.countSheets.filter(function(x){return x.id!==id});
   if(cntActiveId===id)cntActiveId="";
   save();render();toast("盘点单已删除");break}
 case "cnt-recount-toggle":cntRecountOnly=!cntRecountOnly;render();
   revealId("cntEntry");break;
 case "cnt-recount-apply":{var cntSh8=cntActiveSheet();if(!cntSh8)break;
   var cntReN=0;
   cntItems(cntSh8).forEach(function(x,idx){
    var reEl=document.getElementById("cnt-re-"+idx);
    if(!reEl||reEl.value.trim()==="")return;
    var reV=parseFloat(reEl.value);
    if(isNaN(reV))return;
    x.recount=reV;x.actual=reV;cntReN++});
   cntRecountOnly=false;save();render();revealId("cntEntry");
   toast(cntReN?"复盘数已应用 "+cntReN+" 项":"没填复盘数");break}
 case "cnt-export":{var cntSh9=cntSheetById(id)||cntActiveSheet();
   if(!cntSh9){toast("没有盘点单");break}
   impDownloadXlsx(cntExportRows(cntSh9),"盘点单-"+cntSh9.no+".xlsx","盘点单");
   toast("盘点单 "+cntSh9.no+" 已导出");break}
 case "cnt-print":{var cntShA=cntSheetById(id)||cntActiveSheet();
   if(!cntShA){toast("没有盘点单");break}
   var cntOA=cntSummary(cntShA);
   var cntLines=[(S.store&&S.store.name?S.store.name+" · ":"")+"盘点单 "+cntShA.no,
    cntStatus(cntShA)+" · 范围 "+cntScopeLabel(cntShA)
     +" · 盘点人 "+(cntShA.counter||"未填"),
    "应盘 "+cntOA.scope+" · 已盘 "+cntOA.counted+" · 未盘 "+cntOA.uncounted
     +" · 盘盈 "+cntOA.gainN+"项 "+money(cntOA.gainVal)
     +" · 盘亏 "+cntOA.lossN+"项 "+money(cntOA.lossVal)
     +" · 净差异 "+money(cntOA.diffVal),
    "------------------------------","原料 | 账面 | 实盘 | 差异 | 原因"];
   cntItems(cntShA).forEach(function(x){
    var d=cntDiff(x);
    cntLines.push(x.name+" | "+x.book+x.unit+" | "
     +(x.actual==null?"未盘":x.actual+x.unit)+" | "
     +(d==null?"未盘":d===0?"无差异":(d>0?"盘盈 +":"盘亏 ")+d+x.unit
       +" "+money(r2(d*(x.cost||0))))
     +" | "+(x.reason||"")+(x.note?" "+x.note:""))});
   enqueuePrint("盘点单 "+cntShA.no,cntLines.join("\n"),"前台","");
   toast("盘点单已送打印");break}
 case "cnt-cycle-save":ensureStockCfg();
   S.stockRules.countCycle=$("#cnt-cycle").value;
   log("盘点周期",S.stockRules.countCycle);save();render();
   toast("盘点周期已保存："+S.stockRules.countCycle);break;
 case "cnt-rec-search":cntRecQ=$("#cnt-rec-q").value.trim();
   cntRecStatus=$("#cnt-rec-status").value;render();break;
 case "cnt-scan":case "count-scan":{ensureStockCfg();
   var cntShB=cntActiveSheet();
   if(!cntShB){toast("先新建盘点单再扫码定位");break}
   var scanQ=$("#cnt-scan").value.trim();
   if(!scanQ){toast("扫条码或输原料名");break}
   var cntIdx=-1;
   cntItems(cntShB).forEach(function(x,idx){
    if(cntIdx>=0)return;
    var inv=invById(x.invId);
    if((inv&&inv.barcode&&inv.barcode===scanQ)||x.name===scanQ)cntIdx=idx});
   if(cntIdx<0)cntItems(cntShB).forEach(function(x,idx){
    if(cntIdx<0&&x.name.indexOf(scanQ)>=0)cntIdx=idx});
   if(cntIdx<0){toast("这张盘点单里没找到："+scanQ);break}
   if(cntRecountOnly){cntRecountOnly=false;render()}
   setTimeout(function(){
    var cntEl=document.getElementById("cnt-in-"+cntIdx);
    if(cntEl){cntEl.scrollIntoView({block:"center"});
     cntEl.focus();cntEl.select()}},60);
   toast("已定位："+cntItems(cntShB)[cntIdx].name+"，填实盘数");break}
 }
}
/* 巨型事件分发拆分：库存原料模块动作（原 switch 内 stk- 分支原样搬出） */
function handleStkAct(act,el,id){
 switch(act){
 case "stk-sbi-open":sbiOpen(false);break;
 case "stk-sbi-draft":sbiSaveDraft(false);break;
 case "stk-sbi-new":{sbiSyncHead();
   if(sbi&&sbiFilled().length)sbiSaveDraft(true);
   sbi=sbiBlank();sbiOpen(true);toast("已新建入库单 "+sbi.no);break}
 case "stk-sbi-post":sbiPost();break;
 case "stk-sbi-submit":{sbiSyncHead();
   if(!sbiFilled().length){toast("先填至少一种原料数量");break}
   if(sbi.type==="采购入库"&&!sbi.supplier){toast("选供应商再提交审核");break}
   var _sd=sbiSaveDraft(true);_sd.status="待审核";save();closeModal();
   stockTab="buy";view="stock";render();
   setTimeout(function(){var de=document.getElementById("doc-"+_sd.id);
    if(de)de.scrollIntoView({block:"center"})},80);
   toast("入库单 "+_sd.no+" 已提交审核，审核通过才加库存");break}
 case "stk-sbi-edit":{var _edoc=(S.inboundDocs||[]).filter(function(d){
    return d.id===id})[0];
   if(!_edoc)break;
   if(stockDocLocked(_edoc)){toast("会计期已结账锁定，不能改单据；先反月结");break}
   if(_edoc.status!=="待审核"){toast("已审核的单先反审核才能编辑");break}
   sbiLoadDoc(_edoc);sbi.editId=_edoc.id;sbiOpen(true);break}
 case "stk-sbi-edit-save":{sbiSyncHead();
   if(!sbi||!sbi.editId)break;
   if(!sbiFilled().length){toast("先填至少一种原料数量");break}
   if(sbi.type==="采购入库"&&!sbi.supplier){toast("选供应商再保存");break}
   var _esd=sbiSaveDraft(true);_esd.status="待审核";save();closeModal();
   sbi=null;stockTab="buy";view="stock";render();
   setTimeout(function(){var de=document.getElementById("doc-"+_esd.id);
    if(de)de.scrollIntoView({block:"center"})},80);
   toast("入库单 "+_esd.no+" 已保存，仍是待审核，库存没变");break}
 case "stk-sbi-approve":{var _ad=(S.inboundDocs||[]).filter(function(d){
    return d.id===id&&d.status==="待审核"})[0];
   if(!_ad){toast("这单不在待审核");break}
   if(stockDocLocked(_ad)){toast("会计期已结账锁定，不能改单据；先反月结");break}
   sbiLoadDoc(_ad);sbiPost();break}
 case "stk-sbi-reverse":{var _vd=(S.inboundDocs||[]).filter(function(d){
    return d.id===id&&d.status==="已过账"})[0];
   if(!_vd){toast("这单不是已审核状态");break}
   if(stockDocLocked(_vd)){toast("会计期已结账锁定，不能改单据；先反月结");break}
   (_vd.lines||[]).forEach(function(x){var i=invById(x.invId)||invByName(x.name);
    if(i){invConsume(i,x.stockQty||x.qty);
     stockLedgerAdd("入库反审核",i,-(x.stockQty||x.qty),
      _vd.no+" 反审核扣回",-(x.amount||0),{no:_vd.no,docId:_vd.id})}});
   if(_vd.sourcePoId){var _rpo=poById(_vd.sourcePoId);
    if(_rpo){(_vd.lines||[]).forEach(function(x){
      var _it=(_rpo.items||[]).filter(function(y){return y.name===x.name})[0];
      if(_it)_it.receivedQty=Math.max(0,r3((_it.receivedQty||0)-(x.stockQty||x.qty)))});
     if(Array.isArray(_rpo.acceptances))
      _rpo.acceptances=_rpo.acceptances.filter(function(a){return a.docNo!==_vd.no});
     var _anyIn=_rpo.items.some(function(y){return (y.receivedQty||0)>0});
     _rpo.status=_anyIn?"部分到货":"待到货";
     if(!_anyIn)delete _rpo.receivedAt}}
   _vd.status="待审核";_vd.reversedAt=localToday()+" "+nowT();
   log("入库反审核",_vd.no+" 库存已扣回，回待审核");
   save();render();toast("已反审核 "+_vd.no+"，库存扣回，回到待审核");break}
 case "stk-scan-go":stockTab="list";render();
   setTimeout(function(){var e=$("#stk-scan");if(e)e.focus()},60);break;
 case "stk-scan-in":{ensureStockCfg();
   var scanQ2=(($("#stk-scan")||{}).value||"").trim();
   if(!scanQ2){toast("先扫条码或输原料名");break}
   var scanInv=S.inventory.filter(function(i){
     return i.barcode&&i.barcode===scanQ2})[0]
    ||invByName(scanQ2)
    ||S.inventory.filter(function(i){
      return i.name.indexOf(scanQ2)>=0})[0];
   if(!scanInv){
    toast("没这个原料，填好资料新增，条码已带上");
    var addBtn=document.createElement("button");
    addBtn.setAttribute("data-act","stock-add-open");
    document.body.appendChild(addBtn);addBtn.click();addBtn.remove();
    var bc=$("#st-barcode");if(bc)bc.value=scanQ2;
    var nm=$("#st-name");if(nm&&!/^\d+$/.test(scanQ2))nm.value=scanQ2;
    break}
   var inBtn=document.createElement("button");
   inBtn.setAttribute("data-act","stock-move");
   inBtn.setAttribute("data-kind","in");
   inBtn.setAttribute("data-id",scanInv.id);
   document.body.appendChild(inBtn);inBtn.click();inBtn.remove();
   setTimeout(function(){var q=$("#sm-qty");
    if(q){q.focus();q.select()}},60);
   break}
 case "stk-period-save":{ensureStockCfg();
   if(S.stockPeriod.closed){toast("已结账锁定，先反月结再改会计期");break}
   var _pn=$("#per-name").value.trim(),_ps=$("#per-start").value,_pe=$("#per-end").value;
   if(!_pn||!_ps||!_pe||_pe<_ps){toast("会计期名称和起止日期填对");break}
   S.stockPeriod={name:_pn,start:_ps,end:_pe,closed:false};
   save();render();toast("会计期已保存："+_pn+" "+_ps+" 至 "+_pe);break}
 case "stk-period-close":{ensureStockCfg();
   if(S.stockPeriod.closed){toast("已经月结锁定");break}
   if(localToday()<S.stockPeriod.end){
    toast("未到会计期末（"+S.stockPeriod.end+"），不能提前月结锁定");break}
   var _cm=S.stockPeriod.start.slice(0,7);
   var _cc=stockCloseCalc(_cm);
   var _cd=Object.assign({id:uid("yj"),no:"YJ"+_cm.replace("-",""),
    time:localToday()+" "+nowT(),period:S.stockPeriod.name,
    start:S.stockPeriod.start,end:S.stockPeriod.end},_cc);
   S.stockCloses=(S.stockCloses||[]).filter(function(c){return c.month!==_cm});
   S.stockCloses.unshift(_cd);S.stockPeriod.closed=true;
   log("月结",_cd.no+" "+S.stockPeriod.name+" 期末库存值 "+money(_cd.closing));
   save();render();toast("已月结，会计期 "+S.stockPeriod.name+" 锁定，单据不能改");break}
 case "stk-period-reopen":{ensureStockCfg();
   S.stockPeriod.closed=false;
   S.stockCloses=(S.stockCloses||[]).filter(function(c){
    return !(c.period===S.stockPeriod.name&&c.start===S.stockPeriod.start)});
   log("反月结",S.stockPeriod.name);
   save();render();toast("已反月结，会计期解锁");break}
 case "stk-dept-add":{ensureStockCfg();
   var _dn=$("#stk-dept-new").value.trim();
   if(!_dn){toast("填部门名");break}
   if(S.stockDepts.indexOf(_dn)>=0){toast("已有这个部门");break}
   S.stockDepts.push(_dn);save();render();toast("部门已新增："+_dn);break}
 case "stk-dept-save":{ensureStockCfg();
   var _di=+id,_dinput=document.querySelector('.stk-dept-name[data-i="'+_di+'"]');
   var _dn2=_dinput?_dinput.value.trim():"";
   if(!_dn2){toast("部门名不能为空");break}
   if(S.stockDepts.some(function(d,i){return d===_dn2&&i!==_di})){
    toast("已有这个部门");break}
   S.stockDepts[_di]=_dn2;save();render();toast("部门已保存："+_dn2);break}
 case "stk-dept-del":{ensureStockCfg();
   var _dd=S.stockDepts[+id];S.stockDepts.splice(+id,1);
   save();render();toast("部门已删除："+_dd);break}
 case "stk-cat-pick":{var _lv=el.getAttribute("data-lv"),_cv2=el.getAttribute("data-v");
   if(!window._catSel)window._catSel={};
   if(_lv==="一级分类"){window._catSel.c1=_cv2;window._catSel.c2="";window._catSel.c3=""}
   else if(_lv==="二级分类"){window._catSel.c2=_cv2;window._catSel.c3=""}
   else window._catSel.c3=_cv2;
   render();break}
 case "stk-cat-add":{ensureStockCfg();
   var _lv2=el.getAttribute("data-lv");
   var _nv=($("#stk-cat-new-"+_lv2)||{}).value;
   _nv=(_nv||"").trim();if(!_nv){toast("填类别名");break}
   var _t=stockCatTreeFull(),_cs2=window._catSel||{};
   if(_lv2==="一级分类"){
    if(_t[_nv]){toast("已有这个类别");break}
    _t[_nv]={"其他":["其他"]};window._catSel={c1:_nv,c2:"其他",c3:"其他"}}
   else if(_lv2==="二级分类"){
    if(_t[_cs2.c1][_nv]){toast("已有这个类别");break}
    _t[_cs2.c1][_nv]=["其他"];_cs2.c2=_nv;_cs2.c3="其他"}
   else{
    if(_t[_cs2.c1][_cs2.c2].indexOf(_nv)>=0){toast("已有这个类别");break}
    _t[_cs2.c1][_cs2.c2].push(_nv);_cs2.c3=_nv}
   save();render();toast("原料类别已新增："+_nv);break}
 case "stk-cat-rename":{ensureStockCfg();
   var _lv3=el.getAttribute("data-lv");
   var _rv=($("#stk-cat-ren-"+_lv3)||{}).value;
   _rv=(_rv||"").trim();if(!_rv){toast("类别名不能为空");break}
   var _t2=stockCatTreeFull(),_cs3=window._catSel||{};
   if(_lv3==="一级分类"){
    if(_rv!==_cs3.c1&&_t2[_rv]){toast("已有这个类别");break}
    var _nt={};Object.keys(_t2).forEach(function(k){
     _nt[k===_cs3.c1?_rv:k]=_t2[k]});_nt._full=1;S.stockCatTree=_nt;
    S.inventory.forEach(function(i){if(i.cat1===_cs3.c1)i.cat1=_rv});
    _cs3.c1=_rv}
   else if(_lv3==="二级分类"){
    if(_rv!==_cs3.c2&&_t2[_cs3.c1][_rv]){toast("已有这个类别");break}
    var _nt2={};Object.keys(_t2[_cs3.c1]).forEach(function(k){
     _nt2[k===_cs3.c2?_rv:k]=_t2[_cs3.c1][k]});
    _t2[_cs3.c1]=_nt2;
    S.inventory.forEach(function(i){
     if(i.cat1===_cs3.c1&&i.cat2===_cs3.c2){i.cat2=_rv;i.cat=_rv}});
    _cs3.c2=_rv}
   else{
    var _arr=_t2[_cs3.c1][_cs3.c2],_ix=_arr.indexOf(_cs3.c3);
    if(_rv!==_cs3.c3&&_arr.indexOf(_rv)>=0){toast("已有这个类别");break}
    if(_ix>=0)_arr[_ix]=_rv;
    S.inventory.forEach(function(i){
     if(i.cat1===_cs3.c1&&i.cat2===_cs3.c2&&i.cat3===_cs3.c3)i.cat3=_rv});
    _cs3.c3=_rv}
   save();render();toast("原料类别已改名："+_rv);break}
 case "stk-cat-del":{ensureStockCfg();
   var _lv4=el.getAttribute("data-lv"),_t3=stockCatTreeFull(),_cs4=window._catSel||{};
   var _used=S.inventory.some(function(i){
    return _lv4==="一级分类"?i.cat1===_cs4.c1
     :_lv4==="二级分类"?(i.cat1===_cs4.c1&&i.cat2===_cs4.c2)
     :(i.cat1===_cs4.c1&&i.cat2===_cs4.c2&&i.cat3===_cs4.c3)});
   if(_used){toast("有原料在用这个类别，不能删");break}
   if(_lv4==="一级分类"){delete _t3[_cs4.c1];window._catSel={}}
   else if(_lv4==="二级分类"){delete _t3[_cs4.c1][_cs4.c2];_cs4.c2="";_cs4.c3=""}
   else{var _a3=_t3[_cs4.c1][_cs4.c2];
    _a3.splice(_a3.indexOf(_cs4.c3),1);_cs4.c3=""}
   save();render();toast("原料类别已删除");break}
 case "stk-cat-up":case "stk-cat-down":{ensureStockCfg();
   var _lv5=el.getAttribute("data-lv"),_mv=el.getAttribute("data-v"),
    _dir=act==="stk-cat-up"?-1:1,_t4=stockCatTreeFull(),_cs5=window._catSel||{};
   function moveKeys(obj,key){
    var ks=Object.keys(obj).filter(function(k){return k!=="_full"});
    var ix=ks.indexOf(key),jx=ix+_dir;
    if(ix<0||jx<0||jx>=ks.length)return obj;
    var tmp=ks[ix];ks[ix]=ks[jx];ks[jx]=tmp;
    var out={};ks.forEach(function(k){out[k]=obj[k]});
    if(obj._full)out._full=1;return out}
   if(_lv5==="一级分类")S.stockCatTree=moveKeys(_t4,_mv);
   else if(_lv5==="二级分类")_t4[_cs5.c1]=moveKeys(_t4[_cs5.c1],_mv);
   else{var _a4=_t4[_cs5.c1][_cs5.c2],_ix4=_a4.indexOf(_mv),_jx4=_ix4+_dir;
    if(_ix4>=0&&_jx4>=0&&_jx4<_a4.length){
     var _tmp4=_a4[_ix4];_a4[_ix4]=_a4[_jx4];_a4[_jx4]=_tmp4}}
   save();render();break}
 case "stk-item-enable":{ensureStockCfg();
   var _ei=invById(id);if(!_ei)break;
   _ei.enabled=_ei.enabled===false?true:false;
   save();render();
   toast(_ei.name+(_ei.enabled?" 已启用":" 已停用，入库和成本卡选不到，历史单据保留"));break}
 case "stk-acct-save":{ensureStockCfg();
   S.stockRules.costMode=$("#acct-cost").value;
   S.stockRules.allowNegative=$("#acct-neg").checked;
   save();render();toast("核算设置已保存：计价方法 "+S.stockRules.costMode);break}
 case "stk-export-xlsx":{ensureStockCfg();
   var _erows=[["原料","一级分类","二级分类","三级分类小类","规格","单位","仓库","数量","成本价","供应商","批次效期","安全库存","条码","启用状态"]];
   S.inventory.forEach(function(i){invCatMigrate(i);
    _erows.push([i.name,i.cat1||"",i.cat2||"",i.cat3||"",i.spec||"",i.unit||"",
     i.warehouse||"",i.qty||0,i.cost||0,i.supplier||"",i.expire||"",
     i.warn||0,i.barcode||"",i.enabled===false?"停用":"启用"])});
   impDownloadXlsx(_erows,"原料导出.xlsx");
   toast("原料已导出 Excel，共 "+S.inventory.length+" 种");break}
 }
}
