/* split-gpt products 抽取: 原 modules/cashier/06-order-checkout/part-02.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function tempDishModal(ctx){
 window._tdImg="";
 var tastes=["原味","微辣","中辣","特辣","麻辣","酸甜","咸鲜","清淡","蒜香","酱香","孜然","黑椒"];
 var methods=["炒","爆炒","红烧","清蒸","水煮","干锅","凉拌","炖","烤","炸","煎","焖","卤"];
 showModal("<h2>临时菜 · 随意添加</h2>"
 +tpPickHtml()
 +'<div id="td-rows">'+tdRowHtml(true)+'</div>'
 +'<div class="row" style="margin-bottom:16px"><button class="btn" data-act="temp-row-add">＋ 再加一道临时菜</button></div>'
 +'<div class="cols">'
 +'<label class="f"><span>分类</span><select id="td-cat">'
 +S.cats.map(function(c){return "<option "+(S.settings.tempCat===c?"selected":"")+">"+esc(c)+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"><span>新分类（填了就用新的）</span><input id="td-cat-new" placeholder="如 时令菜"></label>'
 +'<label class="f"><span>口味</span><select id="td-taste"><option value="">不选</option>'
 +tastes.map(function(t){return "<option "+(S.settings.tempTaste===t?"selected":"")+">"+t+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"><span>自定义口味（填了优先）</span><input id="td-taste-new" placeholder="如 少盐多醋"></label>'
 +'<label class="f"'+retailHide()+'><span>做法</span><select id="td-method"><option value="">不选</option>'
 +methods.map(function(m){return "<option "+(S.settings.tempMethod===m?"selected":"")+">"+m+"</option>"}).join("")
 +'</select></label>'
 +'<label class="f"'+retailHide()+'><span>做法说明</span><input id="td-method-note" placeholder="如 大火收汁、不要香菜"></label>'
 +'</div>'
 +'<label class="f"><span>图片（上传或填图片地址）</span>'
 +'<span class="row"><label class="btn">上传图片<input type="file" id="td-img" accept="image/*" style="display:none"></label>'
 +'<img id="td-img-preview" alt="临时菜图片预览" style="display:none;width:96px;height:64px;object-fit:cover;border-radius:10px">'
 +'<input id="td-img-url" class="grow" placeholder="https://… 图片地址"></span></label>'
 +'<label class="switch"><input type="checkbox" id="td-save"> 存为正式菜品（下次直接点）</label>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="temp-add" data-ctx="'+ctx+'">全部加入订单</button></div>',true);
}
