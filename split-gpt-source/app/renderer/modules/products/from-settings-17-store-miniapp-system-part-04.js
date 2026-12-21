/* split-gpt products 抽取: 原 modules/settings/17-store-miniapp-system/part-04.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function dishEditModal(d){
 d=d||{name:"",cat:S.cats[0],price:0,member:0};
 window._deImg=d.img||"";
 var isComboCat=(S.comboCats||[]).indexOf(d.cat)>=0;
 showModal("<h2>"+(d.id?"编辑菜品":"新增菜品")
  +(isComboCat?" · 套餐菜品":"")+"</h2>"
 +'<label class="f"><span>菜名</span><input id="de-name" value="'+esc(d.name)+'"></label>'
 +'<div class="cols"><label class="f"><span>分类</span><select id="de-cat">'+S.cats.map(function(c){
    return "<option "+(d.cat===c?"selected":"")+">"+esc(c)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>价格</span><input id="de-price" type="number" min="0" max="999999.99" step="0.01" inputmode="decimal" value="'+d.price+'"></label>'
 +'<label class="f"><span>会员价</span><input id="de-member" type="number" min="0" max="999999.99" step="0.01" inputmode="decimal" value="'+d.member+'"></label>'
 +'<label class="f"><span>成本价（库存·成本卡自动算，未填按售价35%估算）</span><input id="de-cost" type="number" value="'+(d.cost==null?Math.round(d.price*0.35):d.cost)+'"></label>'
 +'<label class="f"><span>口味</span><input id="de-taste" value="'+esc(d.taste||"")+'" placeholder="微辣 / 麻辣 / 清淡"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><input id="de-method" value="'+esc(d.method||"")+'" placeholder="红烧 / 清蒸 / 干锅"></label></div>'
 +'<label class="f"><span>图片（上传或填图片地址）</span>'
 +'<span class="row"><label class="btn">上传图片<input type="file" id="de-img" accept="image/*" style="display:none"></label>'
 +'<img id="de-img-preview" alt="菜品图片预览" src="'+esc(safeQr(d.img)||"")+'" style="'
 +(safeQr(d.img)?"":"display:none;")+'width:96px;height:64px;object-fit:cover;border-radius:10px">'
 +'<input id="de-img-url" class="grow" value="'+esc(d.img&&!safeQr(d.img)?d.img:"")+'" placeholder="https://… 图片地址"></span></label>'
 +'<div class="param-sec">价格参数</div><div class="cols">'
 +'<label class="f"><span>活动价（0=无）</span><input id="de-activity" type="number" min="0" step="0.01" value="'+(d.activityPrice||0)+'"></label>'
 +'<label class="f"><span>活动开始</span><input id="de-act-start" type="date" value="'+esc(d.activityStart||"")+'"></label>'
 +'<label class="f"><span>活动结束</span><input id="de-act-end" type="date" value="'+esc(d.activityEnd||"")+'"></label>'
 +'<label class="f"><span>团购价（0=无）</span><input id="de-group" type="number" min="0" step="0.01" value="'+(d.groupPrice||0)+'"></label>'
 +'<label class="f"><span>规格价·小份</span><input id="de-spec-s" type="number" min="0" step="0.01" value="'+(d.specSmall||0)+'"></label>'
 +'<label class="f"><span>规格价·中份</span><input id="de-spec-m" type="number" min="0" step="0.01" value="'+(d.specMid||0)+'"></label>'
 +'<label class="f"><span>规格价·大份</span><input id="de-spec-l" type="number" min="0" step="0.01" value="'+(d.specLarge||0)+'"></label>'
 +'<label class="f"><span>加料价（元/份）</span><input id="de-addon" type="number" min="0" step="0.01" value="'+(d.addonFee||0)+'"></label>'
 +'<label class="f"><span>打包费（元/份）</span><input id="de-pack" type="number" min="0" step="0.01" value="'+(d.packFee||0)+'"></label>'
 +marketList().map(function(m){
    var mv=(d.marketPrices&&d.marketPrices[m.id]>0)?d.marketPrices[m.id]
     :(d[m.id+"Price"]||0);
    return '<label class="f"><span>'+esc(m.name)+'价（0=同原价）</span>'
     +'<input class="de-market-price" data-mkid="'+esc(m.id)+'" type="number" min="0" step="0.01" value="'+mv+'"></label>'}).join("")
 +'<label class="f"><span>称重会员单价（0=同会员价）</span><input id="de-weighed-member" type="number" min="0" step="0.01" value="'+(d.weighedMember||0)+'"></label>'
 +'<label class="f"><span>最小称重（斤）</span><input id="de-min-weight" type="number" min="0" step="0.1" value="'+(d.minWeight||0)+'"></label>'
 +'<label class="f"><span>单位</span><input id="de-unit" value="'+esc(d.unit||"份")+'" placeholder="份/斤/瓶/个"></label>'
 +'<label class="f"><span>起售数量</span><input id="de-min-qty" type="number" min="1" value="'+(d.minQty||1)+'"></label>'
 +'<label class="f"><span>限购数量（0=不限）</span><input id="de-max-qty" type="number" min="0" value="'+(d.maxQty||0)+'"></label>'
 +'<label class="f"><span>税率（%，0=跟全局）</span><input id="de-tax" type="number" min="0" step="0.5" value="'+(d.taxRate||0)+'"></label>'
 +'<label class="f"><span>档口</span><input id="de-station" value="'+esc(d.station||"")+'" placeholder="热菜/凉菜/面点"></label>'
 +'<label class="f"><span>条码/PLU（称重商品填5位PLU）</span><input id="de-barcode" value="'+esc(d.barcode||"")+'"></label>'
 +'<label class="f"><span>称重条码格式</span><select id="de-weigh-mode">'
 +[["weight","重量（克）"],["amount","金额（分）"]].map(function(o){
    return '<option value="'+o[0]+'"'+((d.weighCodeMode||"weight")===o[0]?" selected":"")+'>'+o[1]+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>临期特价折扣%（0=无，如70=7折）</span><input id="de-near-off" type="number" min="0" max="99" value="'+(d.nearOff||0)+'"></label>'
 +'</div>'
 +'<div class="muted" id="de-margin"></div>'
 +'<div class="param-switches">'
 +'<label class="switch"><input type="checkbox" id="de-discountable" '+(d.discountable!==false?"checked":"")+'> 参与折扣</label>'
 +'<label class="switch"><input type="checkbox" id="de-couponable" '+(d.couponable!==false?"checked":"")+'> 参与优惠券</label>'
 +'<label class="switch"><input type="checkbox" id="de-pointsable" '+(d.pointsable!==false?"checked":"")+'> 参与积分</label>'
 +'<label class="switch"><input type="checkbox" id="de-serviceable" '+(d.serviceable!==false?"checked":"")+'> 参与服务费</label>'
 +'<label class="switch"><input type="checkbox" id="de-simple-deduct" '+(dishSimpleDeductOn(d)?"checked":"")+'> 酒水扣库存（简易档按酒水绑定扣）</label>'
 +'</div>'
 +'<label class="switch"><input type="checkbox" id="de-weighed" '+(d.weighed?"checked":"")+'> 称重计价</label>'
 +'<label class="f"><span>套餐组合方式'+(isComboCat?"（套餐分类必填）":"")+'</span><select id="de-combo-type">'
 +["","固定套餐","自选几选几","多组组合","固定+随机抽选","加价换菜","人数套餐","时段套餐","团购套餐"].map(function(c){
    return "<option "+((d.comboType||(isComboCat?"固定套餐":""))===c?"selected":"")+">"+c+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>套餐内容（固定菜 / 自选规则 / 随机配菜）</span>'
 +'<textarea id="de-combo" rows="3" placeholder="如 固定：招牌水煮鱼+米饭2份；素菜4选2；饮品2选1；可加价换菜">'
 +esc(d.combo||"")+'</textarea></label>'
 +'<label class="f"><span>套餐配菜方式</span><select id="de-combo-side-mode">'
 +[["random","随机配菜（抽1道，可重抽）"],["fixed","固定配菜（指定哪几道，直接带上）"]].map(function(o){
    return '<option value="'+o[0]+'"'+(((d.comboSideMode||"random")===o[0])?" selected":"")+'>'+o[1]+'</option>'}).join("")
 +'</select></label>'
 +multiPickHtml("de-combo-fixed","固定配菜（选固定配菜时生效，可搜索选菜）",
   S.dishes.filter(function(x){return x.id!==d.id&&!x.combo}).map(function(x){return [x.id,x.name,x.cat||"其他"]}),
   d.comboFixed||[],'<input type="hidden" id="de-combo-fixed" value="'+esc((d.comboFixed||[]).join(","))+'">',true)
 +multiPickHtml("de-combo-items","套餐内固定菜品（主菜/饮品等，点开套餐逐道显示，可搜索选菜）",
   S.dishes.filter(function(x){return x.id!==d.id&&!x.combo}).map(function(x){return [x.id,x.name,x.cat||"其他"]}),
   d.comboItems||[],'<input type="hidden" id="de-combo-items" value="'+esc((d.comboItems||[]).join(","))+'">',true)
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="dish-save" data-id="'+(d.id||"")+'">保存</button></div>');
}
