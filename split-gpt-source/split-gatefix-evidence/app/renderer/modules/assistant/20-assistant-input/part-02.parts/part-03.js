var NOTE_GROUPS_BASE=[
 ["辣度",["不辣","微辣","少辣","中辣","特辣","加辣"]],
 ["忌口",["不要香菜","不要葱","不要姜","不要蒜","免葱姜蒜","不要花生","海鲜过敏","不要孜然","不要辣椒面"]],
 ["口味",["清淡","少盐","少油","多醋","多糖","重口"]],
 ["做法",["多放葱","煮软一点","炒脆一点","汤多一点","干一点","切小块"]],
 ["上菜",["打包","先上","后上","一起上","加急"]]];
function noteGroups(){
 var m=S.store.mode;
 if(m==="奶茶")return[["甜度",["全糖","七分糖","五分糖","三分糖","无糖"]],
  ["冰量",["正常冰","少冰","去冰","温热","热饮"]],
  ["加料",["加珍珠","加椰果","加布丁","加奶盖","加芋圆"]],
  ["杯型",["中杯","大杯"]],["上菜",["打包","堂食","加急"]]];
 if(m==="咖啡")return[["杯型",["中杯","大杯","超大杯"]],
  ["温度",["热","温热","正常冰","少冰","去冰"]],
  ["糖度",["无糖","少糖","标准糖","多糖"]],
  ["浓度",["标准浓度","加一份浓缩","低因"]],
  ["奶类",["牛奶","燕麦奶","豆奶","去奶"]],
  ["加料",["加奶油","加焦糖糖浆","加香草糖浆","加珍珠"]],
  ["上菜",["打包","堂食","加急"]]];
 if(m==="火锅")return[["锅底",["清汤锅","麻辣锅","鸳鸯锅","番茄锅","菌汤锅"]],
  ["辣度",["微辣","少辣","中辣","特辣"]],
  ["蘸料",["油碟","干碟","麻酱碟","不要蘸料"]],
  ["忌口",["不要香菜","不要葱","免葱姜蒜"]],["上菜",["先上锅底","一起上","加急"]]];
 if(m==="烧烤")return[["辣度",["不辣","微辣","少辣","中辣","特辣"]],
  ["烤法",["烤脆一点","烤嫩一点","多放孜然","少放盐","多放辣椒面"]],
  ["忌口",["不要香菜","不要葱","免葱姜蒜","不要孜然","不要辣椒面"]],["上菜",["打包","先上","一起上","加急"]]];
 if(m==="酒吧")return[["喝法",["纯饮","加冰","加水","调酒"]],
  ["冰量",["正常冰","少冰","去冰"]],
  ["存酒",["存酒","开瓶","整瓶上"]],["上菜",["先上","一起上","加急"]]];
 if(m==="零售")return[["包装",["打包","礼盒装","散称"]],
  ["上菜",["自提","加急"]]];
 return NOTE_GROUPS_BASE}
var TASTE_GROUP_NAMES=["辣度","忌口","口味","甜度","冰量","加料","锅底","蘸料","喝法","糖度","温度","浓度","奶类"];
function tasteGroups(){return noteGroups().filter(function(g){
 return TASTE_GROUP_NAMES.indexOf(g[0])>=0})}
function methodGroups(){
 var gs=noteGroups().filter(function(g){return TASTE_GROUP_NAMES.indexOf(g[0])<0});
 var custom=(S.settings.customMethods||[]).filter(Boolean);
 if(custom.length){
  var done=false;
  gs=gs.map(function(g){
   if(!done&&(g[0]==="做法"||g[0]==="烤法")){done=true;return[g[0],g[1].concat(custom)]}
   return g});
  if(!done)gs=[["自定义做法",custom]].concat(gs)}
 return gs}
function noteKnown(){
 var taste={},method={};
 tasteGroups().forEach(function(g){g[1].forEach(function(n){taste[n]=1})});
 (S.settings.customTastes||[]).filter(Boolean).forEach(function(n){taste[n]=1});
 methodGroups().forEach(function(g){g[1].forEach(function(n){method[n]=1})});
 return{taste:taste,method:method}}
function noteParts(it){
 var k=noteKnown(),out={taste:[],method:[],custom:[]};
 (it.note||"").split(/[\s·，,；;]+/).filter(Boolean).forEach(function(w){
  if(k.taste[w])out.taste.push(w);
  else if(k.method[w])out.method.push(w);
  else out.custom.push(w)});
 return out}
function noteCount(it,kind){var p=noteParts(it);
 return kind==="taste"?p.taste.length:p.method.length+p.custom.length}
function noteModal(it,ctx,kind){
 kind=kind==="taste"?"taste":"method";
 var groups=kind==="taste"?tasteGroups():methodGroups();
 var parts=noteParts(it),picked={};
 (kind==="taste"?parts.taste:parts.method).forEach(function(w){picked[w]=1});
 var customMethods=S.settings.customMethods||[];
 var customTastes=S.settings.customTastes||[];
 showModal("<h2>"+(kind==="taste"?"口味":"做法")+" · "+esc(it.name)+"</h2>"
  +groups.map(function(g,gi){
    return '<div class="note-group"><b>'+g[0]+'</b><div class="note-chips">'
     +g[1].map(function(n){
       var isCustom=kind==="method"&&customMethods.indexOf(n)>=0;
       return '<button class="note-chip'+(picked[n]?" on":"")
       +'" data-act="note-chip" data-n="'+esc(n)+'" data-g="'+gi+'"'
       +(["辣度","甜度","冰量","杯型","锅底","喝法","存酒","包装","温度","糖度","浓度","奶类"].indexOf(g[0])>=0?' data-single="1"':"")
       +' aria-pressed="'+!!picked[n]+'">'+esc(n)
       +(isCustom?'<span data-act="method-del" data-ctx="'+ctx+'" data-k="'+esc(it.key)
         +'" data-n="'+esc(n)+'" title="删除这个自定义做法" style="margin-left:7px;opacity:.75">✕</span>':"")
       +"</button>"}).join("")
     +"</div></div>"}).join("")
  +(kind==="taste"
    ?'<div class="note-group"><b>自定义口味</b>'
     +(customTastes.length?'<div class="note-chips" style="margin-bottom:8px">'
       +customTastes.map(function(n){
         return '<button class="note-chip'+(picked[n]?" on":"")
         +'" data-act="note-chip" data-n="'+esc(n)+'" aria-pressed="'+!!picked[n]+'">'+esc(n)
         +'<span data-act="taste-del" data-ctx="'+ctx+'" data-k="'+esc(it.key)
         +'" data-n="'+esc(n)+'" title="删除这个自定义口味" style="margin-left:7px;opacity:.75">✕</span></button>'}).join("")
       +'</div>':"")
     +'<div class="row">'
     +'<input id="taste-new" class="grow" placeholder="自己编辑，如 少放花椒" aria-label="自定义口味">'
     +'<button class="btn pri" data-act="taste-add" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">添加</button></div>'
     +'</div>'
    :kind==="method"
    ?'<div class="note-group"><b>自定义做法</b><div class="row">'
     +'<input id="method-new" class="grow" placeholder="新做法" aria-label="自定义做法">'
     +'<button class="btn pri" data-act="method-add" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">添加</button></div>'
     +'</div>'
     +'<label class="f"><span>备注</span><input id="note-text" value="'
     +esc(parts.custom.join(" "))+'" placeholder=""></label>'
    :"")
  +'<div class="foot"><button class="btn" data-act="note-clear" data-kind="'+kind+'" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">清空'+(kind==="taste"?"口味":"做法")+'</button>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="note-save" data-kind="'+kind+'" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">保存</button></div>',true)}
