/* split-gpt products 抽取: 原 modules/settings/17-store-miniapp-system/part-04.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function __fsp105234(__fsL105160){return ("<h2>"+(__fsL105160.d.id?"编辑菜品":"新增菜品")
  +(__fsL105160.isComboCat?" · 套餐菜品":"")+"</h2>"
 +'<label class="f"><span>菜名</span><input id="de-name" value="'+esc(__fsL105160.d.name)+'"></label>'
 +'<div class="cols"><label class="f"><span>分类</span><select id="de-cat">'+S.cats.map(function(c){
    return "<option "+(__fsL105160.d.cat===c?"selected":"")+">"+esc(c)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>价格</span><input id="de-price" type="number" min="0" max="999999.99" step="0.01" inputmode="decimal" value="'+__fsL105160.d.price+'"></label>'
 +'<label class="f"><span>会员价</span><input id="de-member" type="number" min="0" max="999999.99" step="0.01" inputmode="decimal" value="'+__fsL105160.d.member+'"></label>'
 +'<label class="f"><span>成本价（库存·成本卡自动算，未填按售价35%估算）</span><input id="de-cost" type="number" value="'+(__fsL105160.d.cost==null?Math.round(__fsL105160.d.price*0.35):__fsL105160.d.cost)+'"></label>'
 +'<label class="f"><span>口味</span><input id="de-taste" value="'+esc(__fsL105160.d.taste||"")+'" placeholder="微辣 / 麻辣 / 清淡"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><input id="de-method" value="'+esc(__fsL105160.d.method||"")+'" placeholder="红烧 / 清蒸 / 干锅"></label></div>'
 +'<label class="f"><span>图片（上传或填图片地址）</span>'
 +'<span class="row"><label class="btn">上传图片<input type="file" id="de-img" accept="image/*" style="display:none"></label>'
 +'<img id="de-img-preview" alt="菜品图片预览" src="'+esc(safeQr(__fsL105160.d.img)||"")+'" style="'
 +(safeQr(__fsL105160.d.img)?"":"display:none;")+'width:96px;height:64px;object-fit:cover;border-radius:10px">'
 +'<input id="de-img-url" class="grow" value="'+esc(__fsL105160.d.img&&!safeQr(__fsL105160.d.img)?__fsL105160.d.img:"")+'" placeholder="https://… 图片地址"></span></label>'
 +'<div class="param-sec">价格参数</div><div class="cols">'
 +'<label class="f"><span>活动价（0=无）</span><input id="de-activity" type="number" min="0" step="0.01" value="'+(__fsL105160.d.activityPrice||0)+'"></label>'
 +'<label class="f"><span>活动开始</span><input id="de-act-start" type="date" value="'+esc(__fsL105160.d.activityStart||"")+'"></label>'
 +'<label class="f"><span>活动结束</span><input id="de-act-end" type="date" value="'+esc(__fsL105160.d.activityEnd||"")+'"></label>'
 +'<label class="f"><span>团购价（0=无）</span><input id="de-group" type="number" min="0" step="0.01" value="'+(__fsL105160.d.groupPrice||0)+'"></label>'
 +'<label class="f"><span>规格价·小份</span><input id="de-spec-s" type="number" min="0" step="0.01" value="'+(__fsL105160.d.specSmall||0)+'"></label>'
 +'<label class="f"><span>规格价·中份</span><input id="de-spec-m" type="number" min="0" step="0.01" value="'+(__fsL105160.d.specMid||0)+'"></label>'
 +'<label class="f"><span>规格价·大份</span><input id="de-spec-l" type="number" min="0" step="0.01" value="'+(__fsL105160.d.specLarge||0)+'"></label>'
 +'<label class="f"><span>加料价（元/份）</span><input id="de-addon" type="number" min="0" step="0.01" value="'+(__fsL105160.d.addonFee||0)+'"></label>'
 +'<label class="f"><span>打包费（元/份）</span><input id="de-pack" type="number" min="0" step="0.01" value="')}
function __fsp105235(__fsL105160){return (__fsL105160.d.packFee||0)}
function __fsp105233(__fsL105160){return ((__fsp105234(__fsL105160) + __fsp105235(__fsL105160)))}
function __fsp105232(__fsL105160){return ((__fsp105233(__fsL105160) + ('"></label>')))}
function __fsp105236(__fsL105160){return (marketList().map(function(m){
    var mv=(__fsL105160.d.marketPrices&&__fsL105160.d.marketPrices[m.id]>0)?__fsL105160.d.marketPrices[m.id]
     :(__fsL105160.d[m.id+"Price"]||0);
    return '<label class="f"><span>'+esc(m.name)+'价（0=同原价）</span>'
     +'<input class="de-market-price" data-mkid="'+esc(m.id)+'" type="number" min="0" step="0.01" value="'+mv+'"></label>'}).join(""))}
function __fsp105231(__fsL105160){return ((__fsp105232(__fsL105160) + __fsp105236(__fsL105160)))}
function __fsp105230(__fsL105160){return ((__fsp105231(__fsL105160) + ('<label class="f"><span>称重会员单价（0=同会员价）</span><input id="de-weighed-member" type="number" min="0" step="0.01" value="')))}
function __fsp105237(__fsL105160){return (__fsL105160.d.weighedMember||0)}
function __fsp105229(__fsL105160){return ((__fsp105230(__fsL105160) + __fsp105237(__fsL105160)))}
function __fsp105228(__fsL105160){return ((__fsp105229(__fsL105160) + ('"></label>')))}
function __fsp105227(__fsL105160){return ((__fsp105228(__fsL105160) + ('<label class="f"><span>最小称重（斤）</span><input id="de-min-weight" type="number" min="0" step="0.1" value="')))}
function __fsp105238(__fsL105160){return (__fsL105160.d.minWeight||0)}
function __fsp105226(__fsL105160){return ((__fsp105227(__fsL105160) + __fsp105238(__fsL105160)))}
function __fsp105225(__fsL105160){return ((__fsp105226(__fsL105160) + ('"></label>')))}
function __fsp105224(__fsL105160){return ((__fsp105225(__fsL105160) + ('<label class="f"><span>单位</span><input id="de-unit" value="')))}
function __fsp105239(__fsL105160){return (esc(__fsL105160.d.unit||"份"))}
function __fsp105223(__fsL105160){return ((__fsp105224(__fsL105160) + __fsp105239(__fsL105160)))}
function __fsp105222(__fsL105160){return ((__fsp105223(__fsL105160) + ('" placeholder="份/斤/瓶/个"></label>')))}
function __fsp105221(__fsL105160){return ((__fsp105222(__fsL105160) + ('<label class="f"><span>起售数量</span><input id="de-min-qty" type="number" min="1" value="')))}
function __fsp105240(__fsL105160){return (__fsL105160.d.minQty||1)}
function __fsp105220(__fsL105160){return ((__fsp105221(__fsL105160) + __fsp105240(__fsL105160)))}
function __fsp105219(__fsL105160){return ((__fsp105220(__fsL105160) + ('"></label>')))}
function __fsp105218(__fsL105160){return ((__fsp105219(__fsL105160) + ('<label class="f"><span>限购数量（0=不限）</span><input id="de-max-qty" type="number" min="0" value="')))}
function __fsp105241(__fsL105160){return (__fsL105160.d.maxQty||0)}
function __fsp105217(__fsL105160){return ((__fsp105218(__fsL105160) + __fsp105241(__fsL105160)))}
function __fsp105216(__fsL105160){return ((__fsp105217(__fsL105160) + ('"></label>')))}
function __fsp105215(__fsL105160){return ((__fsp105216(__fsL105160) + ('<label class="f"><span>税率（%，0=跟全局）</span><input id="de-tax" type="number" min="0" step="0.5" value="')))}
function __fsp105242(__fsL105160){return (__fsL105160.d.taxRate||0)}
function __fsp105214(__fsL105160){return ((__fsp105215(__fsL105160) + __fsp105242(__fsL105160)))}
function __fsp105213(__fsL105160){return ((__fsp105214(__fsL105160) + ('"></label>')))}
function __fsp105212(__fsL105160){return ((__fsp105213(__fsL105160) + ('<label class="f"><span>档口</span><input id="de-station" value="')))}
function __fsp105243(__fsL105160){return (esc(__fsL105160.d.station||""))}
function __fsp105211(__fsL105160){return ((__fsp105212(__fsL105160) + __fsp105243(__fsL105160)))}
function __fsp105210(__fsL105160){return ((__fsp105211(__fsL105160) + ('" placeholder="热菜/凉菜/面点"></label>')))}
function __fsp105209(__fsL105160){return ((__fsp105210(__fsL105160) + ('<label class="f"><span>条码/PLU（称重商品填5位PLU）</span><input id="de-barcode" value="')))}
function __fsp105244(__fsL105160){return (esc(__fsL105160.d.barcode||""))}
function __fsp105208(__fsL105160){return ((__fsp105209(__fsL105160) + __fsp105244(__fsL105160)))}
function __fsp105207(__fsL105160){return ((__fsp105208(__fsL105160) + ('"></label>')))}
function __fsp105206(__fsL105160){return ((__fsp105207(__fsL105160) + ('<label class="f"><span>称重条码格式</span><select id="de-weigh-mode">')))}
function __fsp105245(__fsL105160){return ([["weight","重量（克）"],["amount","金额（分）"]].map(function(o){
    return '<option value="'+o[0]+'"'+((__fsL105160.d.weighCodeMode||"weight")===o[0]?" selected":"")+'>'+o[1]+"</option>"}).join(""))}
function __fsp105205(__fsL105160){return ((__fsp105206(__fsL105160) + __fsp105245(__fsL105160)))}
function __fsp105204(__fsL105160){return ((__fsp105205(__fsL105160) + ("</select></label>")))}
function __fsp105203(__fsL105160){return ((__fsp105204(__fsL105160) + ('<label class="f"><span>临期特价折扣%（0=无，如70=7折）</span><input id="de-near-off" type="number" min="0" max="99" value="')))}
function __fsp105246(__fsL105160){return (__fsL105160.d.nearOff||0)}
function __fsp105202(__fsL105160){return ((__fsp105203(__fsL105160) + __fsp105246(__fsL105160)))}
function __fsp105201(__fsL105160){return ((__fsp105202(__fsL105160) + ('"></label>')))}
function __fsp105200(__fsL105160){return ((__fsp105201(__fsL105160) + ('</div>')))}
function __fsp105199(__fsL105160){return ((__fsp105200(__fsL105160) + ('<div class="muted" id="de-margin"></div>')))}
function __fsp105198(__fsL105160){return ((__fsp105199(__fsL105160) + ('<div class="param-switches">')))}
function __fsp105197(__fsL105160){return ((__fsp105198(__fsL105160) + ('<label class="switch"><input type="checkbox" id="de-discountable" ')))}
function __fsp105196(__fsL105160){return ((__fsp105197(__fsL105160) + (__fsL105160.d.discountable!==false?"checked":"")))}
function __fsp105195(__fsL105160){return ((__fsp105196(__fsL105160) + ('> 参与折扣</label>')))}
function __fsp105194(__fsL105160){return ((__fsp105195(__fsL105160) + ('<label class="switch"><input type="checkbox" id="de-couponable" ')))}
function __fsp105193(__fsL105160){return ((__fsp105194(__fsL105160) + (__fsL105160.d.couponable!==false?"checked":"")))}
function __fsp105192(__fsL105160){return ((__fsp105193(__fsL105160) + ('> 参与优惠券</label>')))}
function __fsp105191(__fsL105160){return ((__fsp105192(__fsL105160) + ('<label class="switch"><input type="checkbox" id="de-pointsable" ')))}
function __fsp105190(__fsL105160){return ((__fsp105191(__fsL105160) + (__fsL105160.d.pointsable!==false?"checked":"")))}
function __fsp105189(__fsL105160){return ((__fsp105190(__fsL105160) + ('> 参与积分</label>')))}
function __fsp105188(__fsL105160){return ((__fsp105189(__fsL105160) + ('<label class="switch"><input type="checkbox" id="de-serviceable" ')))}
function __fsp105187(__fsL105160){return ((__fsp105188(__fsL105160) + (__fsL105160.d.serviceable!==false?"checked":"")))}
function __fsp105186(__fsL105160){return ((__fsp105187(__fsL105160) + ('> 参与服务费</label>')))}
function __fsp105185(__fsL105160){return ((__fsp105186(__fsL105160) + ('<label class="switch"><input type="checkbox" id="de-simple-deduct" ')))}
function __fsp105184(__fsL105160){return ((__fsp105185(__fsL105160) + (dishSimpleDeductOn(__fsL105160.d)?"checked":"")))}
function __fsp105183(__fsL105160){return ((__fsp105184(__fsL105160) + ('> 酒水扣库存（简易档按酒水绑定扣）</label>')))}
function __fsp105182(__fsL105160){return ((__fsp105183(__fsL105160) + ('</div>')))}
function __fsp105181(__fsL105160){return ((__fsp105182(__fsL105160) + ('<label class="switch"><input type="checkbox" id="de-weighed" ')))}
function __fsp105180(__fsL105160){return ((__fsp105181(__fsL105160) + (__fsL105160.d.weighed?"checked":"")))}
function __fsp105179(__fsL105160){return ((__fsp105180(__fsL105160) + ('> 称重计价</label>')))}
function __fsp105178(__fsL105160){return ((__fsp105179(__fsL105160) + ('<label class="f"><span>套餐组合方式')))}
function __fsp105177(__fsL105160){return ((__fsp105178(__fsL105160) + (__fsL105160.isComboCat?"（套餐分类必填）":"")))}
function __fsp105176(__fsL105160){return ((__fsp105177(__fsL105160) + ('</span><select id="de-combo-type">')))}
function __fsp105247(__fsL105160){return (["","固定套餐","自选几选几","多组组合","固定+随机抽选","加价换菜","人数套餐","时段套餐","团购套餐"].map(function(c){
    return "<option "+((__fsL105160.d.comboType||(__fsL105160.isComboCat?"固定套餐":""))===c?"selected":"")+">"+c+"</option>"}).join(""))}
function __fsp105175(__fsL105160){return ((__fsp105176(__fsL105160) + __fsp105247(__fsL105160)))}
function __fsp105174(__fsL105160){return ((__fsp105175(__fsL105160) + ("</select></label>")))}
function __fsp105173(__fsL105160){return ((__fsp105174(__fsL105160) + ('<label class="f"><span>套餐内容（固定菜 / 自选规则 / 随机配菜）</span>')))}
function __fsp105172(__fsL105160){return ((__fsp105173(__fsL105160) + ('<textarea id="de-combo" rows="3" placeholder="如 固定：招牌水煮鱼+米饭2份；素菜4选2；饮品2选1；可加价换菜">')))}
function __fsp105248(__fsL105160){return (esc(__fsL105160.d.combo||""))}
function __fsp105171(__fsL105160){return ((__fsp105172(__fsL105160) + __fsp105248(__fsL105160)))}
function __fsp105170(__fsL105160){return ((__fsp105171(__fsL105160) + ('</textarea></label>')))}
function __fsp105169(__fsL105160){return ((__fsp105170(__fsL105160) + ('<label class="f"><span>套餐配菜方式</span><select id="de-combo-side-mode">')))}
function __fsp105249(__fsL105160){return ([["random","随机配菜（抽1道，可重抽）"],["fixed","固定配菜（指定哪几道，直接带上）"]].map(function(o){
    return '<option value="'+o[0]+'"'+(((__fsL105160.d.comboSideMode||"random")===o[0])?" selected":"")+'>'+o[1]+'</option>'}).join(""))}
function __fsp105168(__fsL105160){return ((__fsp105169(__fsL105160) + __fsp105249(__fsL105160)))}
function __fsp105167(__fsL105160){return ((__fsp105168(__fsL105160) + ('</select></label>')))}
function __fsp105250(__fsL105160){return (multiPickHtml("de-combo-fixed","固定配菜（选固定配菜时生效，可搜索选菜）",
   S.dishes.filter(function(x){return x.id!==__fsL105160.d.id&&!x.combo}).map(function(x){return [x.id,x.name,x.cat||"其他"]}),
   __fsL105160.d.comboFixed||[],'<input type="hidden" id="de-combo-fixed" value="'+esc((__fsL105160.d.comboFixed||[]).join(","))+'">',true))}
function __fsp105166(__fsL105160){return ((__fsp105167(__fsL105160) + __fsp105250(__fsL105160)))}
function __fsp105251(__fsL105160){return (multiPickHtml("de-combo-items","套餐内固定菜品（主菜/饮品等，点开套餐逐道显示，可搜索选菜）",
   S.dishes.filter(function(x){return x.id!==__fsL105160.d.id&&!x.combo}).map(function(x){return [x.id,x.name,x.cat||"其他"]}),
   __fsL105160.d.comboItems||[],'<input type="hidden" id="de-combo-items" value="'+esc((__fsL105160.d.comboItems||[]).join(","))+'">',true))}
function __fsp105165(__fsL105160){return ((__fsp105166(__fsL105160) + __fsp105251(__fsL105160)))}
function __fsp105164(__fsL105160){return ((__fsp105165(__fsL105160) + ('<div class="foot"><button class="btn" data-act="close">取消</button>')))}
function __fsp105163(__fsL105160){return ((__fsp105164(__fsL105160) + ('<button class="btn pri big" data-act="dish-save" data-id="')))}
function __fsp105252(__fsL105160){return (__fsL105160.d.id||"")}
function __fsp105162(__fsL105160){return ((__fsp105163(__fsL105160) + __fsp105252(__fsL105160)))}
function __fsp105161(__fsL105160){return ((__fsp105162(__fsL105160) + ('">保存</button></div>')))}
function __fsc105253(__fsL105160){
__fsL105160.d=__fsL105160.d||{name:"",cat:S.cats[0],price:0,member:0};
window._deImg=__fsL105160.d.img||"";
__fsL105160.isComboCat=((S.comboCats||[]).indexOf(__fsL105160.d.cat)>=0);
void((showModal)(__fsp105161(__fsL105160)));
}
function dishEditModal(d){var __fsL105160={__this:this,__args:arguments};__fsL105160.d=d;var __hs=[__fsc105253];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105160);if(__o&&__o.__r)return __o.v}}
