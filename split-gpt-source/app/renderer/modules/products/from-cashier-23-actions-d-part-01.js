/* split-gpt products 抽取: 原 modules/cashier/23-actions-d/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function handleOrderDishAct(act,el,id,ctx,t,e){
 switch(act){
 case "search-dish":dishQ=$("#dishSearch").value.trim();dishLimit=48;render();break;
 case "add-dish":case "add-fast":case "add-pre":{var d=dishById(id),c2=act==="add-fast"?"fast":act==="add-pre"?"pre":"table";
   if(dishPriceBad(d)){toast(d.name+" 价格异常，先在菜品设置改价");break}
   var dms2=dishMarketState(d,ctxMarketTable(c2));
   if(!dms2.ok){toast(d.name+" "+dms2.reason);break}
   if(c2==="fast"&&!retailGuard(d))break;
   if(d.combo)comboModal(d,c2);else if(d.weighed)weighModal(d,c2);
   else if(dishHasSpec(d))specModal(d,c2);
   else{addToOrder(orderOf(c2),d,1,"",0,null,ctxMarketTable(c2));render()}break}
 case "spec-add":{var sd=dishById(id);
   var sdms=dishMarketState(sd,ctxMarketTable(ctx));
   if(!sdms.ok){toast(sd.name+" "+sdms.reason);break}
   addToOrder(orderOf(ctx),sd,1,"",0,
    {label:el.getAttribute("data-label"),
     price:parseFloat(el.getAttribute("data-price"))||sd.price},ctxMarketTable(ctx));
   closeModal();render();toast(sd.name+" 已加入");break}
 case "combo-reroll":{var sides=S.dishes.filter(function(x){return x.cat==="素菜"||x.cat==="凉菜"});
   $("#comboPick").textContent=sides[Math.floor(Math.random()*sides.length)].name;break}
 case "combo-add":{var cd=dishById(id);
   var cdms=dishMarketState(cd,ctxMarketTable(ctx));
   if(!cdms.ok){toast(cd.name+" "+cdms.reason);break}
   var _items=(cd.comboItems||[]).map(function(id){var x=dishById(id);return x?x.name:""}).filter(Boolean);
   var note=(_items.length?"套餐明细："+_items.join("、")+"；":"")
    +($("#comboPick").getAttribute("data-fixed")?"固定配菜：":"随机配菜：")+$("#comboPick").textContent
    +($("#combo-note").value.trim()?"；"+$("#combo-note").value.trim():"");
   addToOrder(orderOf(ctx),cd,1,note,0,null,ctxMarketTable(ctx));closeModal();render();toast(cd.name+" 已加入");break}
 case "temp-dish":tempDishModal(ctx||"table");break;
 case "temp-dish-fast":tempDishModal("fast");break;
 case "temp-row-add":{var tdRows=$("#td-rows");
   if(tdRows){tdRows.insertAdjacentHTML("beforeend",tdRowHtml(false));
    var tdNames=$$("#td-rows .td-r-name");
    if(tdNames.length)tdNames[tdNames.length-1].focus()}break}
 case "temp-row-del":{var tdRow=el.closest(".td-row");
   if(tdRow)tdRow.remove();break}
 case "temp-preset-add":{var tpRows=$("#tp-rows");
   if(tpRows){tpRows.insertAdjacentHTML("beforeend",tpRowHtml(null));
    var tpNames=$$("#tp-rows .tp-r-name");
    if(tpNames.length)tpNames[tpNames.length-1].focus()}break}
 case "temp-preset-del":{var tpRow=el.closest(".tp-row");
   if(tpRow){tpRow.remove();toast("已删这一行，点保存生效")}break}
 case "temp-add":{
   var tdList=[],tdBadRow=0,tdBadMsg="";
   /* 勾选的预设模板：多选一次加入，各用各的分类口味做法图片 */
   $$(".tp-pick-item").forEach(function(item){
    var chk=item.querySelector(".tp-pick-check");
    if(!chk||!chk.checked)return;
    var p=tempPresets().filter(function(x){return x.id===chk.value})[0];
    if(!p)return;
    var pq=Math.max(1,parseInt(item.querySelector(".tp-pick-qty").value,10)||1);
    tdList.push({name:p.name,price:p.price||0,
     member:p.member>0?p.member:(p.price||0),qty:pq,
     cat:p.cat||S.settings.tempCat,taste:p.taste||"",
     method:p.method||"",img:p.img||"",presetId:p.id})});
   var tdPresetN=tdList.length;
   $$("#td-rows .td-row").forEach(function(r,i){
    var nm=r.querySelector(".td-r-name").value.trim();
    var rawPr=parseFloat(r.querySelector(".td-r-price").value);
    var pr=isNaN(rawPr)?0:rawPr;
    var mb=parseFloat(r.querySelector(".td-r-member").value);
    var qt=Math.max(1,parseInt(r.querySelector(".td-r-qty").value,10)||1);
    if(!nm){if(!tdPresetN&&(pr>0||!isNaN(mb))){tdBadRow=tdBadRow||(i+1);
      tdBadMsg=tdBadMsg||"填了价格没填名称，补上名称或删掉这行"}return}
    if(nm.length>20){tdBadRow=tdBadRow||(i+1);
     tdBadMsg=tdBadMsg||"菜名太长（最多20字）";return}
    if(!(pr>0)){tdBadRow=tdBadRow||(i+1);
     tdBadMsg=tdBadMsg||"价格要大于0，0元菜走赠菜";return}
    if(!isNaN(mb)&&mb<0){tdBadRow=tdBadRow||(i+1);
     tdBadMsg=tdBadMsg||"会员价不能是负数";return}
    tdList.push({name:nm,price:pr,member:isNaN(mb)?pr:mb,qty:qt})});
   if(tdBadRow){toast("第 "+tdBadRow+" 行"+(tdBadMsg||"填得不对"));break}
   var _zeroTemp=tdList.filter(function(x){
     return !(x.price>0)||(x.member!=null&&x.member<=0&&x.price>0)});
   if(_zeroTemp.length&&typeof permCan==="function"&&!permCan("op_giftDish")){
    toast("0元临时菜（"+_zeroTemp.map(function(x){return x.name}).join("、")
     +"）等于赠菜，当前职务没有赠菜权限，已拦截");break}
   if(_zeroTemp.length){
    var _zAmt=_zeroTemp.reduce(function(a,x){
      return a+Math.max(0,(x.price||0)-(x.member||0))*(x.qty||1)},0);
    var _zMsg=limitCheck("giftAmt",
     Math.round((orderGiftTotal(orderOf(ctx))+_zAmt)*100)/100,"赠菜");
    if(_zMsg){toast(_zMsg+"，0元临时菜先别加");break}}
   if(!tdList.length){toast("勾选预设临时菜，或填名称手动添加，可点「＋ 再加一道临时菜」一次加多道");break}
   var tdCat=$("#td-cat-new").value.trim()||$("#td-cat").value||S.settings.tempCat;
   var tdTaste=$("#td-taste-new").value.trim()||$("#td-taste").value;
   var tdMethod=[$("#td-method").value,$("#td-method-note").value.trim()]
    .filter(Boolean).join(" · ");
   var tdImg=window._tdImg||$("#td-img-url").value.trim();
   var tdOrder=orderOf(ctx),tdSaveFormal=$("#td-save").checked;
   tdList.forEach(function(x){
    var cat=x.presetId?(x.cat||tdCat):tdCat;
    if(S.cats.indexOf(cat)<0)S.cats.push(cat);
    var taste=x.presetId?x.taste:tdTaste;
    var method=x.presetId?x.method:tdMethod;
    var td={id:x.presetId?("tmppreset-"+x.presetId):uid("tmp"),
     name:x.name,cat:cat,price:x.price,
     member:x.member,soldout:false,
     taste:taste,method:method,
     img:x.presetId?x.img:tdImg,temp:true};
    if(tdSaveFormal){
     var exist=S.dishes.filter(function(d){return d.id===td.id})[0];
     if(exist)Object.assign(exist,td);else S.dishes.push(td)}
    addToOrder(tdOrder,td,x.qty,
     "临时菜"+(taste?" · "+taste:"")+(method?" · "+method:""))});
   window._tdImg="";save();closeModal();render();
   toast("已加入 "+tdList.length+" 道临时菜："
    +tdList.map(function(x){return x.name}).join("、")
    +(tdSaveFormal?"（已存为正式菜品）":""));break}
 case "cart-toggle":{var cartTglKey=ctx+":"+el.getAttribute("data-k");
   cartOpenKey=cartOpenKey===cartTglKey?"":cartTglKey;render();break}
 case "cart-del":{var od=orderOf(ctx),itd=od.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(itd&&itd.status!=="new"){toast("已送单的菜用退菜");break}
   if(itd)doReturnDish(ctx,itd.key,false);break}
 case "qty":{var o=orderOf(ctx),it=o.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(it&&it.status!=="new"){toast("已送厨的菜不能直接改数量，用加菜或退菜");break}
   if(it&&parseInt(el.getAttribute("data-d"),10)<0&&it.qty+parseInt(el.getAttribute("data-d"),10)<=0){
    doReturnDish(ctx,it.key,false);break}
   if(it){var _d=parseInt(el.getAttribute("data-d"),10);
    var _dish=dishById(it.dishId);
    if(_d>0&&_dish&&_dish.remainQty!=null){
     if(_dish.remainQty<=0){toast(_dish.name+" 已沽清，只剩 0 份");break}
     _dish.remainQty--;if(_dish.remainQty<=0){_dish.remainQty=0;_dish.soldout=true;_dish.soldoutByQty=true}}
    if(_d<0&&_dish&&_dish.remainQty!=null){
     _dish.remainQty++;if(_dish.soldoutByQty){_dish.soldout=false;_dish.soldoutByQty=false}}
    it.qty=Math.min(999,it.qty+_d);
    if(it.qty<=0)o.splice(o.indexOf(it),1)}render();break}
 case "note":{var o2=orderOf(ctx),it2=o2.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(it2&&it2.status==="returned"){toast("已退菜不能改口味/做法");break}
   if(it2&&cartServed(it2)){toast(it2.name+" 已上菜，不能改口味/做法");break}
   if(it2)noteModal(it2,ctx,el.getAttribute("data-kind"));break}
 case "note-chip":{
   if(el.getAttribute("data-act")==="method-del"||el.getAttribute("data-act")==="taste-del")break;
   var turnOn=!el.classList.contains("on");
   if(turnOn&&el.getAttribute("data-single")==="1")
    $$(".note-chip[data-single='1']").forEach(function(c){if(c.getAttribute("data-g")===el.getAttribute("data-g")){c.classList.remove("on");c.setAttribute("aria-pressed","false")}});
   el.classList.toggle("on",turnOn);el.setAttribute("aria-pressed",String(turnOn));break}
 case "taste-add":{var o9=orderOf(ctx),it9=o9.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var tv=($("#taste-new")||{}).value||"";tv=tv.trim().replace(/\s+/g,"");
   if(!tv){toast("先输入自定义口味");break}
   if(it9){applyNote(it9,"taste");noteModal(it9,ctx,"taste")}
   save();toast("已添加自定义口味："+tv);break}
 case "taste-del":{var o10=orderOf(ctx),it10=o10.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var dn10=el.getAttribute("data-n");
   if(it10)applyNote(it10,"taste");
   S.settings.customTastes=(S.settings.customTastes||[]).filter(function(x){return x!==dn10});
   if(it10){it10.note=(it10.note||"").split(/\s+/).filter(function(w){return w&&w!==dn10}).join(" ");
     noteModal(it10,ctx,"taste")}
   save();toast("已删除自定义口味："+dn10);break}
 case "note-save":{var o3=orderOf(ctx),it3=o3.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var nkind=el.getAttribute("data-kind")||"method";
   if(it3)applyNote(it3,nkind);
   save();closeModal();render();
   toast((it3&&it3.note?(nkind==="taste"?"口味":"做法")+"已保存："+it3.note:"已清空")
    +(it3&&it3.status==="sent"?"；这道已下单，后厨按原单做，改动请补打后厨单告知":""));break}
 case "note-clear":{var o6=orderOf(ctx),it6=o6.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var ckind=el.getAttribute("data-kind")||"method";
   if(it6){var cp=noteParts(it6);
    it6.note=(ckind==="taste"?cp.method.concat(cp.custom):cp.taste).join(" ")}
   closeModal();render();toast((ckind==="taste"?"口味":"做法")+"已清空");break}
 case "item-qty":case "item-price":case "item-disc":{
   var oi=orderOf(ctx),iti=oi.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(!iti){toast("先选一道菜");break}
   if(iti.status==="returned"){toast("已退菜不能改");break}
   if(isGiftItem(iti)){toast("赠菜不能改量/改价/打折，先取消赠菜");break}
   var kind=act==="item-qty"?"qty":act==="item-price"?"price":"disc";
   var ttl=kind==="qty"?"改数量":kind==="price"?"改价":"单品折扣";
   var curV=kind==="qty"?iti.qty:kind==="price"?iti.price:(iti.itemDisc||10);
   showModal("<h2>"+ttl+" · "+esc(iti.name)+"</h2>"
    +'<label class="f"><span>'+(kind==="qty"?"数量":kind==="price"?"新单价（元）":"折扣（折，8=8折，10=不打折）")
    +'</span><input id="item-edit-v" type="number" step="'+(kind==="qty"?"1":"0.1")+'" value="'+curV+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="item-edit-do" data-kind="'+kind
    +'" data-ctx="'+ctx+'" data-k="'+esc(iti.key)+'">确认</button></div>');
   setTimeout(function(){var v=$("#item-edit-v");if(v){v.focus();v.select()}},60);
   break}
 case "item-edit-do":{
   var oe=orderOf(ctx),ite=oe.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   var vv=parseFloat(($("#item-edit-v")||{}).value);
   if(!ite||isNaN(vv)){toast("请输入有效数字");break}
   var kd=el.getAttribute("data-kind");
   var _needPerm=kd==="qty"?"op_order":kd==="price"?"op_price":"op_discount";
   if(typeof permCan==="function"&&!permCan(_needPerm)){
    toast("当前职务「"+currentRoleName()+"」没有"
     +(kd==="qty"?"点菜":kd==="price"?"改价":"折扣")+"权限");break}
   if(kd==="qty"){
    if(ite.status!=="new"){toast("已送厨的菜不能直接改数量，用加菜或退菜");break}
    if(Math.round(vv)<=0){doReturnDish(ctx,ite.key,false);break}
    ite.qty=Math.max(0,Math.min(999,Math.round(vv)));
    if(ite.qty<=0)oe.splice(oe.indexOf(ite),1);
    toast(ite.name+" 数量已改");}
   else if(kd==="price"){
    if(vv<0){toast("价格不能为负");break}
    if(vv===0&&ite.price>0&&typeof permCan==="function"&&!permCan("op_giftDish")){
     toast("改价到0元等于赠菜，当前职务没有赠菜权限，请用赠菜或主管授权");break}
    var oldP=ite.price;ite.price=Math.round(vv*100)/100;delete ite.itemDisc;
    opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板","改价",
     t?t.name:fastLabel(),ite.price,ite.name+" "+money(oldP)+" → "+money(ite.price));
    toast(ite.name+" 已改价 "+money(ite.price));}
   else{
    if(vv<=0||vv>10){toast("折扣填 0-10，如 8 就是 8 折");break}
    if(!ite.origPrice)ite.origPrice=ite.price;
    var _idAmt=Math.round(ite.origPrice*ite.qty*(1-vv/10)*100)/100;
    var _idMsg=discRoundCheck(vv*10,_idAmt,0,0);
    if(_idMsg){toast(_idMsg);break}
    ite.itemDisc=vv;ite.price=Math.round(ite.origPrice*vv/10*100)/100;
    opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板","改价",
     t?t.name:fastLabel(),ite.price,ite.name+" 单品"+vv+"折 "+money(ite.price));
    toast(ite.name+" 单品"+vv+"折，"+money(ite.price));}
   closeModal();save();render();break}
 case "item-wait":case "item-call":case "item-slow":{
   var oc=orderOf(ctx),itc=oc.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(!itc){toast("先选一道菜");break}
   if(itc.status==="returned"){toast("已退菜不能等叫/叫起");break}
   if(cartServed(itc)){toast(itc.name+" 已上菜，不能等叫/缓上/叫起");break}
   var _sentDish=cartSentLike(itc);
   if(act==="item-wait"){
    itc.waitCall=!itc.waitCall;
    if(itc.waitCall){itc.called=false;itc.slow=false}
    if(_sentDish&&t){var wtc2=ensureTicketCfg(itc.waitCall?"waitcall":"urge");
     if(wtc2.enabled&&wtc2.autoPrint)
      printStationTickets(t,[itc],itc.waitCall?"waitcall":"urge",itc.waitCall?"等叫单":"叫起单")}
    toast(itc.name+(itc.waitCall
     ?(_sentDish?" 已等叫，已打等叫单通知后厨先别做":" 已等叫，送单后厨先别做")
     :(_sentDish?" 已取消等叫，已打叫起单":" 已取消等叫")))}
   else if(act==="item-slow"){
    itc.slow=!itc.slow;if(itc.slow){itc.called=false;itc.waitCall=false}
    if(_sentDish&&itc.slow&&t){var stc=ensureTicketCfg("slow");
     if(stc.enabled&&stc.autoPrint)printStationTickets(t,[itc],"slow","缓上单")}
    toast(itc.name+(itc.slow
     ?(_sentDish?" 已缓上，已打缓上单通知后厨":" 已缓上，送单后厨缓做")
     :" 已取消缓上"))}
   else{
    if(itc.status==="new"&&!itc.waitCall&&!itc.slow){
     toast(itc.name+" 还没送单，先点送单；叫起是等叫/缓上后用的");break}
    var _wasWait=itc.waitCall||itc.slow;
    itc.called=true;itc.slow=false;itc.waitCall=false;
    if(itc.status==="new"){toast(itc.name+" 已取消等叫，送单后厨正常做")}
    else{toast(itc.name+" 已叫起，后厨上菜");
     if(t){var ctc=ensureTicketCfg("urge");
      if(ctc.enabled&&ctc.autoPrint)
       printStationTickets(t,[itc],"urge","叫起单")}}}
   log(act==="item-wait"?"等叫":act==="item-slow"?"缓上":"叫起",itc.name);save();render();break}
 case "milk-spec":S.milkSpec=S.milkSpec||{};S.milkSpec[el.dataset.k]=el.dataset.t;save();render();break;
 case "temp-settings-save":{
   var tpList=[],tpBad=0;
   $$("#tp-rows .tp-row").forEach(function(r,i){
    var nm=r.querySelector(".tp-r-name").value.trim();
    var pr=parseFloat(r.querySelector(".tp-r-price").value)||0;
    var mb=parseFloat(r.querySelector(".tp-r-member").value);
    var taste=r.querySelector(".tp-r-taste").value.trim();
    var method=r.querySelector(".tp-r-method").value.trim();
    var img=r.querySelector(".tp-r-img-url").value.trim()
     ||r.querySelector(".tp-r-img").value;
    if(!nm){if(pr>0||!isNaN(mb)||taste||method||img)tpBad=tpBad||(i+1);return}
    tpList.push({id:r.getAttribute("data-tpid")||uid("tp"),name:nm,
     price:pr,member:isNaN(mb)?0:mb,
     cat:r.querySelector(".tp-r-cat").value,
     taste:taste,method:method,img:img})});
   if(tpBad){toast("第 "+tpBad+" 个预设填了内容没填名称，补上名称或删掉这行");break}
   S.settings.tempDish=$("#set-temp").checked;
   S.settings.tempPresets=tpList;
   tpList.forEach(function(p){
    if(p.cat&&S.cats.indexOf(p.cat)<0)S.cats.push(p.cat)});
   if(tpList.length){S.settings.tempCat=tpList[0].cat||S.settings.tempCat;
    S.settings.tempPrice=tpList[0].price||0;
    S.settings.tempTaste=tpList[0].taste||"";
    S.settings.tempMethod=tpList[0].method||""}
   save();render();
   toast("临时菜设置已保存（"+tpList.length+" 个预设）");break}
 }
}
