/* split-gpt products 抽取: 原 modules/cashier/21-actions-b/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function handleDishAct(act,el,id){
 switch(act){
 case "dish-font-open":{
   if(!S.theme)S.theme={};
   var _df=parseInt(S.theme.dishFont,10)||17;
   var _dp=Math.min(32,Math.max(6,parseInt(S.theme.dishPad,10)||16));
   showModal('<h3 style="margin-top:0">菜单卡调节</h3>'
    +'<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap">'
    +'<div style="flex:1;min-width:240px">'
    +'<div class="row" style="align-items:center"><b>字号</b>'
    +'<input type="range" id="dish-font-range" min="12" max="28" step="1" value="'+_df+'" aria-label="菜单卡字号" style="flex:1;min-width:140px">'
    +'<input type="number" id="dish-font-num" min="12" max="28" step="1" value="'+_df+'" aria-label="菜单卡字号数字" style="width:80px"><span>px</span></div>'
    +'<div class="row" style="margin-top:14px"><button class="btn" data-act="font-size-step" data-v="-1">A− 减小</button>'
    +'<button class="btn" data-act="font-size-step" data-v="1">A＋ 加大</button></div>'
    +'<div class="row" style="align-items:center;margin-top:20px"><b>框内间距</b>'
    +'<input type="range" id="dish-pad-range" min="6" max="32" step="1" value="'+_dp+'" aria-label="菜单卡框内间距" style="flex:1;min-width:140px">'
    +'<input type="number" id="dish-pad-num" min="6" max="32" step="1" value="'+_dp+'" aria-label="菜单卡框内间距数字" style="width:80px"><span>px</span></div>'
    +'<div class="row" style="margin-top:14px"><button class="btn" data-act="dish-pad-step" data-v="-1">间距−</button>'
    +'<button class="btn" data-act="dish-pad-step" data-v="1">间距＋</button>'
    +'<button class="btn" data-act="dish-font-reset">恢复默认</button></div></div>'
    +'<div style="flex:none"><button type="button" class="dish" style="width:220px;cursor:default">'
    +'<b class="dish-name">锅包肉<span class="tag">招牌</span></b>'
    +'<span class="dish-meta">38.00 · 会员 34.00</span></button></div></div>'
    +'<div class="foot"><button class="btn pri big" data-act="close">完成</button></div>');
   break}
 case "dish-font-reset":{
   if(!S.theme)S.theme={};S.theme.dishFont=17;S.theme.dishPad=16;applyTheme();save();
   var _r=document.getElementById("dish-font-range"),_n=document.getElementById("dish-font-num");
   if(_r)_r.value=17;if(_n)_n.value=17;
   var _rp=document.getElementById("dish-pad-range"),_np=document.getElementById("dish-pad-num");
   if(_rp)_rp.value=16;if(_np)_np.value=16;toast("菜单卡字号 17 · 框内间距 16");break}
 case "dish-pad-step":{
   if(!S.theme)S.theme={};
   var _ps=Math.min(32,Math.max(6,(parseInt(S.theme.dishPad,10)||16)+(parseInt(el.getAttribute("data-v"),10)||0)));
   S.theme.dishPad=_ps;applyTheme();save();
   var _r3=document.getElementById("dish-pad-range"),_n3=document.getElementById("dish-pad-num");
   if(_r3)_r3.value=_ps;if(_n3)_n3.value=_ps;
   toast("菜单卡框内间距 "+_ps);break}
 case "dish-more":dishLimit+=48;render();break;
 case "dish-export":{var dRows=[["菜名","分类","价格","会员价","小份价","中份价","大份价","口味","做法","状态","单位","成本价","档口","条码"]];
   S.dishes.forEach(function(d){dRows.push([d.name,d.cat,d.price,d.member,
    d.specSmall||0,d.specMid||0,d.specLarge||0,d.taste||"",d.method||"",
    d.soldout?"沽清":"在售",d.unit||"份",d.cost||0,d.station||"",d.barcode||""])});
   csvDownload(S.store.name+"-菜品导出-"+today()+".csv",dRows);
   toast("菜品已导出 "+S.dishes.length+" 道");break}
 case "dish-template":
   csvDownload("菜品导入模板.csv",[["菜名","分类","价格","会员价","小份价","中份价","大份价","口味","做法","状态","单位","成本价","档口","条码"],
    ["招牌水煮鱼","招牌菜",88,79,0,0,0,"麻辣","水煮","在售","份",30,"热菜",""],
    ["清炒时蔬","素菜",18,16,12,18,24,"清淡","炒","在售","份",6,"热菜",""]]);
   toast("菜品导入模板已下载，照格式填好再导入");break;
 case "dish-add":dishEditModal(null);break;
 case "dish-edit":dishEditModal(dishById(id));break;
 case "dish-save":{var dn=$("#de-name").value.trim();if(!dn){toast("填菜名");break}
   if(dn.length>40){toast("菜名太长（"+dn.length+"字），最多40字，改短再保存");$("#de-name").focus();break}
   var _pf=[["#de-price","价格"],["#de-member","会员价"],["#de-cost","成本价"],
    ["#de-activity","活动价"],["#de-group","团购价"],["#de-spec-s","小份价"],
    ["#de-spec-m","中份价"],["#de-spec-l","大份价"],["#de-addon","加料费"],
    ["#de-pack","打包费"],["#de-weighed-member","称重会员价"]];
   var _badPf=null;
   for(var _pi=0;_pi<_pf.length;_pi++){var _pel=$(_pf[_pi][0]);
    if(_pel&&_pel.value.trim()!==""&&validPrice(_pel.value)==null){
     _badPf=[_pel,_pf[_pi][1]];break}}
   if(!_badPf)$$(".de-market-price").forEach(function(inp){
    if(!_badPf&&inp.value.trim()!==""&&validPrice(inp.value)==null)
     _badPf=[inp,"市别价"]});
   if(!_badPf){var _taxEl=$("#de-tax"),_taxV=parseFloat(_taxEl&&_taxEl.value);
    if(_taxEl&&_taxEl.value.trim()!==""&&(!isFinite(_taxV)||_taxV<0||_taxV>100))
     _badPf=[_taxEl,"税率（0-100）"]}
   if(_badPf){toast(_badPf[1]+"填 0 到 "+PRICE_MAX+" 之间的数");
    _badPf[0].focus();break}
   var comboType=$("#de-combo-type").value,comboTxt=$("#de-combo").value.trim();
   var comboSideMode=$("#de-combo-side-mode")?$("#de-combo-side-mode").value:"random";
   var comboFixed=$("#de-combo-fixed")?$("#de-combo-fixed").value.split(",").map(function(x){return x.trim()}).filter(Boolean):[];
   var comboItems=$("#de-combo-items")?$("#de-combo-items").value.split(",").map(function(x){return x.trim()}).filter(Boolean):[];
   var _bcIn=$("#de-barcode").value.trim();
   if(_bcIn){var _bcDup=S.dishes.filter(function(x){return x.id!==id&&x.barcode
     &&String(x.barcode).trim().toLowerCase()===_bcIn.toLowerCase()})[0];
    if(_bcDup){toast("条码 "+_bcIn+" 已被「"+_bcDup.name+"」占用，换个条码再保存");
     $("#de-barcode").focus();break}}
   var data={name:dn,cat:$("#de-cat").value,price:(validPrice($("#de-price").value)||0)||0,
    member:((validPrice($("#de-member").value)||0)>0?(validPrice($("#de-member").value)||0):((validPrice($("#de-price").value)||0)||0)),cost:(validPrice($("#de-cost").value)||0)||0,weighed:$("#de-weighed").checked,
    combo:comboTxt||comboType,comboType:comboType,comboSideMode:comboSideMode,comboFixed:comboFixed,comboItems:comboItems,
    taste:$("#de-taste").value.trim(),method:$("#de-method").value.trim(),
    activityPrice:(validPrice($("#de-activity").value)||0)||0,
    activityStart:$("#de-act-start").value,activityEnd:$("#de-act-end").value,
    groupPrice:(validPrice($("#de-group").value)||0)||0,
    specSmall:(validPrice($("#de-spec-s").value)||0)||0,
    specMid:(validPrice($("#de-spec-m").value)||0)||0,
    specLarge:(validPrice($("#de-spec-l").value)||0)||0,
    addonFee:(validPrice($("#de-addon").value)||0)||0,
    packFee:(validPrice($("#de-pack").value)||0)||0,
    marketPrices:(function(){var mp={};
     $$(".de-market-price").forEach(function(inp){
      mp[inp.getAttribute("data-mkid")]=validPrice(inp.value)||0});
     return mp})(),
    lunchPrice:0,dinnerPrice:0,nightPrice:0,
    weighedMember:(validPrice($("#de-weighed-member").value)||0)||0,
    minWeight:parseFloat($("#de-min-weight").value)||0,
    unit:$("#de-unit").value.trim()||"份",
    minQty:Math.max(1,parseInt($("#de-min-qty").value,10)||1),
    maxQty:Math.max(0,parseInt($("#de-max-qty").value,10)||0),
    taxRate:parseFloat($("#de-tax").value)||0,
    station:$("#de-station").value.trim(),
    barcode:$("#de-barcode").value.trim(),weighCodeMode:$("#de-weigh-mode").value,nearOff:parseFloat($("#de-near-off").value)||0,
    discountable:$("#de-discountable").checked,
    couponable:$("#de-couponable").checked,
    pointsable:$("#de-pointsable").checked,
    serviceable:$("#de-serviceable").checked,
    simpleDeduct:$("#de-simple-deduct")?$("#de-simple-deduct").checked:undefined,
    img:window._deImg||$("#de-img-url").value.trim()};
   data.lunchPrice=data.marketPrices.lunch||0;
   data.dinnerPrice=data.marketPrices.dinner||0;
   data.nightPrice=data.marketPrices.night||0;
   if(id){var oldDish=dishById(id),oldPrice=oldDish?oldDish.price:0,
     oldName=oldDish?oldDish.name:"";
    if(oldDish&&oldDish.costCard)data.cost=costCardCalc(oldDish).total;
    Object.assign(oldDish,data);
    if(oldName&&oldName!==data.name){
     (S.recipes||[]).forEach(function(r){if(r.dish===oldName)r.dish=data.name});
     (S.coupons||[]).forEach(function(c){if(c.dishId===id)c.dishName=data.name});
     (S.promos||[]).forEach(function(p){if(p.dishId===id)p.dishName=data.name;
      if(p.giftDishId===id)p.giftDishName=data.name});
     (S.memberPromos||[]).forEach(function(p){if(p.dishId===id)p.dishName=data.name;
      if(p.giftDishId===id)p.giftDishName=data.name})}
    if(oldPrice!==data.price)opLog("收银台（老板）","老板","改价","—",data.price,
     data.name+" "+money(oldPrice)+" → "+money(data.price))}
   else S.dishes.push(Object.assign({id:uid("d"),soldout:false,stock:99},data));
   closeModal();render();toast(data.img&&!safeQr(data.img)?"菜品已保存；注意：外链图片不会在点菜页显示（已显示占位提示），请上传图片文件":"菜品已保存");break}
 case "dish-up":case "dish-down":{var _di=S.dishes.findIndex(function(x){return x.id===id});
   if(_di<0)break;var _dd0=S.dishes[_di],_dir=act==="dish-up"?-1:1,_dj=-1;
   for(var _dk=_di+_dir;_dk>=0&&_dk<S.dishes.length;_dk+=_dir){
    if(S.dishes[_dk].cat===_dd0.cat){_dj=_dk;break}}
   if(_dj<0){toast("「"+_dd0.name+"」已是本分类"+(_dir<0?"第一":"最后一")+"道，不能再"+(_dir<0?"上":"下")+"移");break}
   var _dswap=S.dishes[_di];S.dishes[_di]=S.dishes[_dj];S.dishes[_dj]=_dswap;
   save();render();toast("菜品顺序已调整：「"+_dd0.name+"」已"+(_dir<0?"上移":"下移")+"，点菜页按此顺序显示");break}
 case "dish-soldout":{var dd=dishById(id);dd.soldout=!dd.soldout;render();if(dd.soldout)announce("stock",dd.name+" 已沽清，请及时补货");break}
 case "dish-del":{var _dd=S.dishes.filter(function(d){return d.id===id})[0];
   if(_dd){if(!Array.isArray(S.dishTrash))S.dishTrash=[];
    S.dishTrash.push(_dd)}
   S.dishes=S.dishes.filter(function(d){return d.id!==id});
   save();render();toast("菜品已删除，可在品项恢复管理恢复");break}
 case "dish-hover-preset":{var dhP=DISH_HOVER_PRESETS.filter(function(o){
    return o[0]===el.getAttribute("data-v")})[0];
   if(dhP){S.theme.dishHover={on:true,preset:dhP[0],colors:dhP[2].slice()};
    applyTheme();save();render();toast("菜品卡边框已切换："+dhP[1])}break}
 case "dish-hover-reset":
   S.theme.dishHover={on:true,preset:"rainbow",colors:DISH_HOVER_DEF.slice()};
   applyTheme();save();render();toast("菜品卡边框已恢复彩虹");break;
 }
}
