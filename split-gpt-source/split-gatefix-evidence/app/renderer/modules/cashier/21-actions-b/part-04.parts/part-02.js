function handleDlAct(act,el,id){
 switch(act){
 case "dl-open":{var k=el.getAttribute("data-v");
     var url=k==="pc"?"https://gitee.com/wang-jianming981/diancan-updates/releases"
      :k==="android"?(window._dlAndroid||"https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/android/version.json")
      :"https://gitee.com/wang-jianming981/diancan-updates/tree/master/updates/android";
     if(window.dscjTools&&dscjTools.openExternal)dscjTools.openExternal(url);else window.open(url,"_blank");break}
 case "dl-bind-save":{ensureDelivery();var dlc=S.delivery.platforms[id];
   var sid=($("#dl-shopid-"+id)||{}).value.trim();
   if(!sid){toast("填门店ID再保存绑定");break}
   dlc.shopId=sid;dlc.shopName=($("#dl-shopname-"+id)||{}).value.trim();
   dlc.autoAccept=!!($("#dl-auto-"+id)||{}).checked;dlc.bound=true;
   log("外卖绑定",dlPlatformName(id)+" 门店ID "+sid);
   render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+"绑定已保存（本机记录，平台授权未接通，订单不自动同步）");break}
 case "dl-unbind":{ensureDelivery();var dlu=S.delivery.platforms[id];
   dlu.bound=false;dlu.shopId="";dlu.shopName="";dlu.autoAccept=false;
   log("外卖解绑",dlPlatformName(id));
   render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+"已解绑");break}
 case "dl-self-open":{ensureDelivery();var sdo=S.delivery.self;
   sdo.on=!sdo.on;save();render();revealId("dlSelf");
   toast(sdo.on?"自营外卖开始营业":"自营外卖已打烊");break}
 case "dl-platform-open":{ensureDelivery();var dlo=S.delivery.platforms[id];
   dlo.open=!dlo.open;render();flushSave();revealId("dlPlat-"+id);
   toast(dlPlatformName(id)+(dlo.open?"开始营业":"已打烊"));break}
 case "dl-tab":dlTab=id;render();revealId("dlOrders");break;
 case "dl-cat":dlCat=(dlCat===id?"":id);render();revealId("dlDishes");break;
 case "dl-range":dlRepRange=id;render();revealId("dlReport");break;
 case "dl-order-open":dlCart=[];dlOrderModal();break;
 case "dl-cart-add":{var dld=dishById(($("#dl-o-dish")||{}).value);
   if(!dld){toast("先选菜品");break}
   var dlq=Math.max(1,parseInt(($("#dl-o-qty")||{}).value,10)||1);
   var dlp=dld.deliveryPrice!=null?dld.deliveryPrice:dld.price;
   var exist=dlCart.filter(function(i){return i.name===dld.name})[0];
   if(exist)exist.qty+=dlq;
   else dlCart.push({name:dld.name,price:dlp,qty:dlq});
   dlOrderModal();break}
 case "dl-cart-del":dlCart.splice(parseInt(id,10),1);dlOrderModal();break;
 case "dl-order-save":{ensureDelivery();
   if(!dlCart.length){toast("先加菜再保存订单");break}
   var dlPlat=($("#dl-o-platform")||{}).value||"meituan";
   var dlGoods=dlCart.reduce(function(s,i){return s+i.price*i.qty},0);
   var _sd=S.delivery.self||{};
   if(dlPlat==="self"){
    if(!_sd.on){toast("自营外卖未开启，先在自营外卖设置里开启");break}
    if(_sd.minAmt>0&&dlGoods<_sd.minAmt){
     toast("自营外卖起送价 "+money(_sd.minAmt)+"，还差 "
      +money(_sd.minAmt-dlGoods));break}
    var _hm=nowT().slice(0,5),_hrs=String(_sd.hours||"").split("-");
    if(_hrs.length===2&&_hrs[0]&&_hrs[1]
     &&!inTimeWindow(_hm,_hrs[0].trim(),_hrs[1].trim())){
     toast("不在自营外卖营业时段 "+_sd.hours);break}
    var _feeEl=$("#dl-o-fee");
    if(_feeEl)_feeEl.value=(_sd.freeAmt>0&&dlGoods>=_sd.freeAmt)
     ?0:Math.max(0,_sd.fee||0)}
   var dlOrder={id:uid("dl"),no:"WM"+String(S.delivery.seq++).padStart(4,"0"),
    platform:dlPlat,
    customer:($("#dl-o-customer")||{}).value.trim(),
    phone:($("#dl-o-phone")||{}).value.trim(),
    address:($("#dl-o-address")||{}).value.trim(),
    items:dlCart.slice(),goodsAmt:r2(dlGoods),
    deliveryFee:Math.max(0,parseFloat(($("#dl-o-fee")||{}).value)||0),
    note:($("#dl-o-note")||{}).value.trim(),
    status:(dlPlat!=="self"&&S.delivery.platforms[dlPlat]&&S.delivery.platforms[dlPlat].autoAccept)?"制作中":"待接单",
    date:localToday(),time:nowT(),source:"手工录单",
    rider:"",riderPhone:"",rejectReason:"",refundAmt:0,refundReason:""};
   S.delivery.orders.unshift(dlOrder);dlCart=[];
   dlTab=dlOrder.status;
   log("外卖录单",dlOrder.no+" "+dlPlatformName(dlPlat)+" "+money(dlOrderTotal(dlOrder)));
   closeModal();render();flushSave();revealId("dlOrders");
   toast("外卖单 "+dlOrder.no+" 已保存，"+dlOrder.status);break}
 case "dl-accept":{var dla=dlFindOrder(id);if(!dla)break;
   if(dla.status!=="待接单"){toast("这单已是"+dla.status+"，不能重复接单");break}
   dla.status="制作中";log("外卖接单",dla.no);
   var _dp=(S.delivery&&S.delivery.printer)||{};
   if(_dp.auto!==false)enqueuePrint("外卖单 "+dla.no,
    deliveryTicketText(dla),"前台","",
    {ticketType:"delivery",printerId:_dp.printerId||"",
     copies:_dp.copies||1});
   render();flushSave();revealId("dlOrders");
   toast(dla.no+" 已接单，开始制作");break}
 case "dl-ready":{var dlr=dlFindOrder(id);if(!dlr)break;
   if(dlr.status!=="制作中"){toast("这单已是"+dlr.status+"，不能重复操作");break}
   dlr.status="待取餐";log("外卖待取餐",dlr.no);
   render();flushSave();revealId("dlOrders");
   toast(dlr.no+" 制作完成，待骑手取餐");break}
 case "dl-delivered":{var dldv=dlFindOrder(id);if(!dldv)break;
   if(dldv.status!=="配送中"){
    toast("这单已是"+dldv.status+"，不能重复操作");break}
   dldv.status="已送达";log("外卖送达",dldv.no);
   render();flushSave();revealId("dlOrders");
   toast(dldv.no+" 已送达");break}
 case "dl-reject":{var dlrj=dlFindOrder(id);if(!dlrj)break;
   showModal("<h2>拒单 · "+esc(dlrj.no)+"</h2>"
    +'<label class="f"><span>拒单原因</span><select id="dl-reject-reason" aria-label="拒单原因">'
    +"<option>菜品售罄</option><option>后厨忙不过来</option><option>超出配送范围</option>"
    +"<option>客人联系不上</option><option>其他</option></select></label>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-reject-save" data-id="'+id
    +'">确认拒单</button></div>',true);break}
 case "dl-reject-save":{var dlrs=dlFindOrder(id);if(!dlrs)break;
   if(dlrs.status!=="待接单"){toast("这单已是"+dlrs.status+"，不能拒单");break}
   dlrs.status="已拒单";
   dlrs.rejectReason=($("#dl-reject-reason")||{}).value||"";
   log("外卖拒单",dlrs.no+" "+dlrs.rejectReason);
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlrs.no+" 已拒单");break}
 case "dl-pickup":{var dlpk=dlFindOrder(id);if(!dlpk)break;
   showModal("<h2>骑手取餐 · "+esc(dlpk.no)+"</h2>"
    +'<div class="mp-form">'
    +'<label class="f"><span>骑手姓名</span><input id="dl-rider" aria-label="骑手姓名" placeholder="骑手姓名"></label>'
    +'<label class="f"><span>骑手手机号</span><input id="dl-rider-phone" aria-label="骑手手机号" placeholder="骑手手机号"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-pickup-save" data-id="'+id
    +'">确认取餐 · 配送中</button></div>',true);break}
 case "dl-pickup-save":{var dlps=dlFindOrder(id);if(!dlps)break;
   if(dlps.status!=="待取餐"){toast("这单已是"+dlps.status+"，不能取餐");break}
   dlps.rider=($("#dl-rider")||{}).value.trim();
   dlps.riderPhone=($("#dl-rider-phone")||{}).value.trim();
   dlps.status="配送中";
   log("外卖取餐",dlps.no+" 骑手 "+(dlps.rider||"未填"));
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlps.no+" 骑手已取餐，配送中");break}
 case "dl-refund":{var dlrf=dlFindOrder(id);if(!dlrf)break;
   var dlLeft=r2(dlOrderTotal(dlrf)-(dlrf.refundAmt||0));
   showModal("<h2>外卖退款 · "+esc(dlrf.no)+"</h2>"
    +'<p class="muted">订单总额 '+money(dlOrderTotal(dlrf))
    +" · 已退款 "+money(dlrf.refundAmt||0)+" · 还可退 "+money(dlLeft)
    +"。平台订单的退款要在美团/饿了么商家后台操作，这里记录退款结果。</p>"
    +'<div class="mp-form">'
    +'<label class="f"><span>退款金额（元）</span><input id="dl-refund-amt" type="number" step="0.01" min="0" aria-label="退款金额" value="'+dlLeft+'"></label>'
    +'<label class="f"><span>退款原因</span><select id="dl-refund-reason" aria-label="退款原因">'
    +"<option>客人取消</option><option>菜品问题</option><option>配送超时</option>"
    +"<option>少送漏送</option><option>其他</option></select></label></div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="dl-refund-save" data-id="'+id
    +'">确认退款</button></div>',true);break}
 case "dl-refund-save":{var dlfs=dlFindOrder(id);if(!dlfs)break;
   if(dlfs.status==="已拒单"||dlfs.status==="已退款"){toast("这单已是"+dlfs.status+"，不能再退款");break}
   var dlAmt=parseFloat(($("#dl-refund-amt")||{}).value)||0;
   var dlMax=r2(dlOrderTotal(dlfs)-(dlfs.refundAmt||0));
   if(dlAmt<=0){toast("填退款金额");break}
   if(dlAmt>dlMax){toast("退款不能超过还可退的 "+money(dlMax));break}
   dlfs.refundAmt=r2((dlfs.refundAmt||0)+dlAmt);
   dlfs.refundReason=($("#dl-refund-reason")||{}).value||"";
   if(dlfs.refundAmt>=dlOrderTotal(dlfs))dlfs.status="已退款";
   log("外卖退款",dlfs.no+" "+money(dlAmt)+" "+dlfs.refundReason);
   closeModal();render();flushSave();revealId("dlOrders");
   toast(dlfs.no+" 已退款 "+money(dlAmt));break}
 case "dl-print":{var dlpr=dlFindOrder(id);if(!dlpr)break;
   var _dp2=(S.delivery&&S.delivery.printer)||{};
   enqueuePrint("外卖单 "+dlpr.no,deliveryTicketText(dlpr),
    "前台","",{ticketType:"delivery",printerId:_dp2.printerId||"",
     copies:_dp2.copies||1});
   toast("外卖单 "+dlpr.no+" 已送打印");break}
 case "dl-dish-toggle":{var dldt=dishById(id);if(!dldt)break;
   dldt.deliveryOn=dldt.deliveryOn===false?true:false;
   log("外卖上下架",dldt.name+(dldt.deliveryOn?" 上架":" 下架"));
   render();flushSave();revealId("dlDishes");
   toast(dldt.name+(dldt.deliveryOn?" 外卖已上架":" 外卖已下架"));break}
 case "dl-dish-price":{var dldp=dishById(id);if(!dldp)break;
   var dlNew=parseFloat(($("#dl-price-"+id)||{}).value);
   if(validPrice(dlNew)==null){toast("外卖价填 0 到 "+PRICE_MAX+" 之间的数");break}
   dldp.deliveryPrice=r2(dlNew);
   log("外卖价",dldp.name+" "+money(dldp.deliveryPrice));
   render();flushSave();revealId("dlDishes");
   toast(dldp.name+" 外卖价已保存 "+money(dldp.deliveryPrice));break}
 case "dl-dish-bind":{var dldb=dishById(id);if(!dldb)break;
   dldb.deliveryMap={meituan:(($("#dl-map-mt-"+id)||{}).value||"").trim(),
    eleme:(($("#dl-map-el-"+id)||{}).value||"").trim(),
    jd:(($("#dl-map-jd-"+id)||{}).value||"").trim()};
   log("外卖绑定菜品",dldb.name+" 美团:"+dldb.deliveryMap.meituan+" 饿了么:"+dldb.deliveryMap.eleme+" 京东:"+dldb.deliveryMap.jd);
   render();flushSave();revealId("dlDishes");
   toast(dldb.name+" 已绑定外卖菜品");break}
 case "dl-printer-save":{ensureDelivery();
   S.delivery.printer={printerId:(($("#dl-printer")||{}).value||""),
    copies:Math.max(1,Math.min(5,parseInt(($("#dl-printer-copies")||{}).value,10)||1)),
    auto:!!($("#dl-printer-auto")||{}).checked,
    autoRange:(($("#dl-auto-range")||{}).value||"").trim(),
    autoMax:parseInt(($("#dl-auto-max")||{}).value,10)||0,
    autoRejectMin:parseInt(($("#dl-auto-reject")||{}).value,10)||0,
    printAheadMin:parseInt(($("#dl-print-ahead")||{}).value,10)||0,
    voiceNew:!!($("#dl-voice-new")||{}).checked,
    soldoutSync:!!($("#dl-soldout-sync")||{}).checked,
    urgeMin:parseInt(($("#dl-urge-min")||{}).value,10)||0};
   log("外卖打印机",JSON.stringify(S.delivery.printer));
   render();flushSave();revealId("dlPrinter");
   toast("外卖打印机已保存");break}
 case "dl-bind-add":{ensureDelivery();
   var bn=(($("#dl-bind-name")||{}).value||"").trim();
   if(!bn){toast("填外卖菜品名");break}
   if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
   S.delivery.dishBinds.push({platform:($("#dl-bind-platform")||{}).value||"美团",
    name:bn,dishId:($("#dl-bind-dish")||{}).value||""});
   log("外卖绑定前台",bn);
   render();flushSave();revealId("dlBind");
   toast("已绑定");break}
 case "dl-bind-del":{ensureDelivery();
   if(Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds.splice(parseInt(id,10),1);
   render();flushSave();revealId("dlBind");toast("已解绑");break}
 case "dl-bind-auto":{ensureDelivery();
   if(!Array.isArray(S.delivery.dishBinds))S.delivery.dishBinds=[];
   var added=0;
   ["美团","饿了么","京东"].forEach(function(pf){S.dishes.forEach(function(d){
    if(d.deliveryOn===false)return;
    if(!S.delivery.dishBinds.some(function(b){return b.platform===pf&&b.name===d.name})){
     S.delivery.dishBinds.push({platform:pf,name:d.name,dishId:d.id});added++}})});
   log("外卖同名自动绑定",added+" 条");
   render();flushSave();revealId("dlBind");
   toast("已按同名自动绑定 "+added+" 条");break}
 case "dl-fail-bind":{revealId("dlBind");
   var bn2=$("#dl-bind-name");if(bn2){bn2.value=id;bn2.focus()}break}
 case "dl-price-copy":
   S.dishes.forEach(function(d){d.deliveryPrice=d.price});
   log("外卖价","全部按堂食价");
   render();flushSave();revealId("dlDishes");
   toast("外卖价已全部按堂食价保存");break;
 case "dl-report-export":{var dlrep=dlReportData();
   var dlrows=[["外卖报表",dlRepRange],["接单数",dlrep.done.length],
    ["外卖额",Math.round(dlrep.amt*100)/100],
    ["客单价",Math.round(dlrep.avg*100)/100],
    ["退款",Math.round(dlrep.refund*100)/100],
    ["拒单",dlrep.rejected],
    ["平台","接单","外卖额","退款","拒单"]];
   dlrep.byPlatform.forEach(function(p){
    dlrows.push([p.name,p.n,Math.round(p.amt*100)/100,
     Math.round(p.refund*100)/100,p.rejected])});
   dlrows.push(["外卖菜品销量","销量","销售额"]);
   dlrep.top.forEach(function(d){
    dlrows.push([d.name,d.qty,Math.round(d.amt*100)/100])});
   impDownloadXlsx(dlrows,"外卖报表-"+today()+".xlsx","外卖报表");
   toast("外卖报表已导出（只含统计）");break}
 case "dl-report-print":{var dlrep2=dlReportData();
   var dlplines=["外卖报表 "+today(),"------------------------------",
    "接单 "+dlrep2.done.length+" 单 · 外卖额 "+money(dlrep2.amt)
     +" · 客单 "+money(dlrep2.avg),
    "退款 "+money(dlrep2.refund)+" · 拒单 "+dlrep2.rejected+" 单"];
   dlrep2.byPlatform.forEach(function(p){
    dlplines.push(p.name+" "+p.n+" 单 "+money(p.amt))});
   enqueuePrint("外卖报表",dlplines.join("\n"),"前台","");
   toast("外卖报表已送打印");break}
 }
}
