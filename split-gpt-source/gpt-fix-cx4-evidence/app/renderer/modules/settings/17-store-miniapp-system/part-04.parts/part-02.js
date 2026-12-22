function __fsc700(L){
L.h+='<div class="card"><h3>动态字体（全界面）</h3><div class="cols">'
  +'<label class="f"><span>界面字体样式</span><select id="th-ui-font" aria-label="界面字体">'
  +[["system","宋体（系统默认）"],["pingfang","苹方 PingFang"],["yahei","微软雅黑"],["songti","宋体"],["kaiti","楷体"],["yuanti","圆体"]]
    .map(function(o){return '<option value="'+o[0]+'" '+((L.th.uiFont||"songti")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>文字样式</span><select id="th-font-style" aria-label="文字样式">'
  +[["normal","正常"],["italic","斜体"]]
    .map(function(o){return '<option value="'+o[0]+'" '+((L.th.fontStyle||"normal")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>文字特效</span><select id="th-font-effect" aria-label="文字特效">'
  +L.fxOpts.map(function(o){return '<option value="'+o[0]+'" '+((L.th.fontEffect||"none")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>表情特效</span><select id="th-emoji-effect" aria-label="表情特效">'
  +L.fxOpts.map(function(o){return '<option value="'+o[0]+'" '+((L.th.emojiEffect||"none")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label></div>'
  +'<div class="row" style="align-items:flex-end">'
  +L.rangeF("th-font","字体大小",12,21,L.th.fontsize||15,"px")
  +'<label class="f" style="margin:0;min-width:150px"><span>字体粗细 <b id="th-font-weight-v">'
  +(L.th.fontWeight||600)+'</b></span><input type="range" id="th-font-weight" aria-label="字体粗细" min="300" max="800" step="50" value="'+(L.th.fontWeight||600)+'"></label>'
  +'<label class="f" style="margin:0;min-width:150px"><span>字间距 <b id="th-letter-spacing-v">'
  +(L.th.letterSpacing==null?0.01:L.th.letterSpacing)+'</b></span><input type="range" id="th-letter-spacing" aria-label="字间距" min="-0.02" max="0.12" step="0.01" value="'+(L.th.letterSpacing==null?0.01:L.th.letterSpacing)+'"></label>'
  +'</div>'
  +'<label class="switch" style="margin-top:12px"><input type="checkbox" id="th-dyn-fx" '
  +(L.th.dynFx!==false?"checked":"")
  +'> 动态效果（跳动/发光/桌台动画/滚动，关了恢复静态省电）</label>'
  +'<label class="switch" style="margin-top:12px"><input type="checkbox" id="th-shine-fx" '
  +(L.th.shineFx!==false?"checked":"")
  +'> 文字流光发光特效（抖音风）</label>'
  +'<p id="thFontPreview" style="font-size:19px;margin:14px 0 2px">'+storeNameHtml()
  +' · 今日实收 <span class="money">12,860</span> · A1桌</p></div>';
L.curGlow=(L.th.glowStyle||"default");
L.h+='<div class="card"><h3>发光特效 · 36种</h3>'
  +'<p class="muted" style="margin-top:0">点一种立刻全界面生效：店名、标题、营业额、模块名一起发光，自动保存。</p>'
  +'<div class="glow-grid">'
  +[["off","无","none","#f5f1e6","#f5f1e6"],
    ["default","默认流光（抖音风）","flow","#fff6dd","#ffd76a"]].concat(GLOW_STYLES).map(function(g){
     return '<button class="glow-pick gp-'+g[2]+(L.curGlow===g[0]?" on":"")
      +'" data-act="glow-pick" data-v="'+g[0]+'" aria-pressed="'+(L.curGlow===g[0])
      +'" style="--ga:'+g[3]+';--gb:'+g[4]+';--glow-a:'+g[3]+';--glow-b:'+g[4]+'">'
      +'<span class="gp-sample">点食成金 12860</span>'
      +'<span class="gp-name">'+g[1]+(L.curGlow===g[0]?" · 已选":"")+'</span></button>'}).join("")
  +'</div></div>';
L.curCat=(L.th.catMode||"auto");
L.h+='<div class="card"><h3>'+esc(assistantName())
  +(L.curCat==="off"?' <button class="btn pri" data-act="cat-mode" data-v="auto">打开小助手</button>':"")
  +'</h3>'
  +'<p class="muted" style="margin-top:0">右下角'+esc(assistantName())+'：自动活动休息轮换，或一直活动、一直休息，也可以关掉。点它问问题，名字可以自己改。</p>'
  +'<div class="row" style="margin-bottom:12px;align-items:end"><label class="f" style="margin:0"><span>助手名字</span>'
  +'<input id="assistant-name-custom" maxlength="12" value="'+esc(assistantName())+'" placeholder="小助手" aria-label="助手名字"></label>'
  +'<button class="btn pri" data-act="assistant-name-save" data-v="custom">保存名字</button>'
  +'<button class="btn" data-act="assistant-name-reset" data-v="custom">恢复小助手</button></div>'
  +'<div class="muted" style="margin:2px 0 8px">小助手动物</div>'
  +'<div class="animal-grid">'
  +ASSIST_ANIMALS.map(function(a){var on=assistantAnimalId()===a[0];
     return '<button class="animal-pick'+(on?" on":"")
      +'" data-act="assistant-animal" data-v="'+a[0]+'" aria-pressed="'+on+'">'
      +assistantAnimalSvg(a[0])
      +'<b>'+a[1]+(on?" · 已选":"")+'</b></button>'}).join("")
  +'</div>'
  +'<div class="row" style="margin-bottom:12px"><span class="muted">溜达</span>'
  +[["on","溜达开"],["off","溜达关"]]
   .map(function(o){var on=(L.th.catWander===true)===(o[0]==="on");
     return '<button class="btn'+(on?" pri":"")
     +'" data-act="cat-wander" data-v="'+o[0]+'" aria-pressed="'+on+'">'
     +o[1]+(on?" · 已选":"")+'</button>'}).join("")
  +'<span class="muted">沿界面边缘走动、停下休息转身，不挡关键按钮；拖动后歇一会再溜达</span></div>'
  +'<div class="row">'
  +[["auto","自动（活动+休息）"],["active","一直活动"],["rest","一直休息"],["off","关闭"]]
   .map(function(o){return '<button class="btn'+(L.curCat===o[0]?" pri":"")
     +'" data-act="cat-mode" data-v="'+o[0]+'" aria-pressed="'+(L.curCat===o[0])+'">'
     +o[1]+(L.curCat===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div>'
  +voicePanelHtml()
  +'</div>';
L.curOutfit=(L.th.animalOutfit||"none");
L.h+='<div class="card"><h3>表情</h3>'
  +'<p class="muted" style="margin-top:0">给桌台动物表情和'+esc(assistantName())+'戴配饰，默认不戴，点一种立刻穿上，自动保存。</p>'
  +'<div class="outfit-grid">'
  +ANIMAL_OUTFITS.map(function(o){
     var prev=["🐇","🐈","🐕"].map(function(a){
       return dressedAnimalHtml(a,"",o[0])}).join(" ");
     return '<button class="outfit-pick'+(L.curOutfit===o[0]?" on":"")
      +'" data-act="outfit-pick" data-v="'+o[0]+'" aria-pressed="'+(L.curOutfit===o[0])+'">'
      +'<span class="of-animals">'+prev+'</span>'
      +'<b>'+o[1]+(L.curOutfit===o[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div>';
L.EMOJIS=(EMOJI_ICON_PICK);
void((L.h += __fsp664(L)));
}
function __fsc701(L){
L.h+=(function(){var c=tableLayoutCfg();
   function btn(k,v,label,on){return '<button class="btn'+(on?" pri":"")
    +'" data-act="tbl-layout" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+!!on+'">'
    +label+(on?" · 已选":"")+'</button>'}
   return '<div class="card"><h3>桌台卡排列</h3>'
    +'<div class="row" style="align-items:center"><b>排列方向</b>'
    +btn("dir","row","横排",c.dir==="row")+btn("dir","col","纵排",c.dir==="col")+'</div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>横排每行数量</b>'
    +'<input type="number" min="0" max="20" step="1" inputmode="numeric" '
    +'data-tbl-layout-num="cols" value="'+(c.cols||"")+'" placeholder="自动" '
    +'aria-label="横排每行数量" style="width:110px"><span>个</span></div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>纵排每列数量</b>'
    +'<input type="number" min="0" max="20" step="1" inputmode="numeric" '
    +'data-tbl-layout-num="rows" value="'+(c.rows||"")+'" placeholder="自动" '
    +'aria-label="纵排每列数量" style="width:110px"><span>个</span></div>'
    +'<div class="row" style="align-items:center;margin-top:10px"><b>卡片大小</b>'
    +btn("size","s","小",c.size==="s")+btn("size","m","中",c.size==="m")
    +btn("size","l","大",c.size==="l")+btn("size","xl","特大",c.size==="xl")
    +'</div>'+tableCardSizeHtml()+'</div>'})()
  +nameBgHtml();
L.h+='<div class="card"><h3>桌台显示信息</h3>' 
  +tableFieldsCfg().map(function(f){
    return '<div class="tbl-field-row">'
     +'<button class="btn" data-act="tbl-field-up" data-k="'+f.k+'" aria-label="上移'+esc(f.label)+'">↑</button>'
     +'<button class="btn" data-act="tbl-field-down" data-k="'+f.k+'" aria-label="下移'+esc(f.label)+'">↓</button>'
     +'<label class="switch" style="padding:0"><input type="checkbox" data-tbl-field-on="'+f.k+'"'
     +(f.on?" checked":"")+' aria-label="显示'+esc(f.label)+'"></label>'
     +'<input type="text" data-tbl-field-label="'+f.k+'" value="'+esc(f.label)+'" aria-label="字段名称">'
     +'</div>'}).join("")
  +'<div class="table-card busy" style="max-width:340px;margin-top:16px">'
  +tableFieldsHtml({name:"A1",status:"busy",seats:6,type:"卡座",area:"大厅",people:3,
     waiter:"小王",openedAt:"18:05",deposit:100,
     memberId:S.members[0]?S.members[0].id:"",order:[]},null,{amountText:"128.00"})
  +'</div></div>';
L.snd=(clickSoundCfg());
L.h+='<div class="card"><h3>点击音效</h3>'
  +'<label class="switch"><input type="checkbox" id="snd-on" '
  +(L.snd.on?"checked":"")+'> 开启点击音效</label>'
  +'<label class="switch"><input type="checkbox" id="snd-vibrate" '
  +(L.snd.vibrate!==false?"checked":"")+'> 点击震动感</label>'
  +'<label class="f" style="max-width:240px"><span>震动强度</span>'
  +'<select id="snd-vibrate-level" aria-label="震动强度">'
  +[["weak","弱"],["mid","中"],["strong","强"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((L.snd.vibrateLevel||"mid")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>音效种类</span><select id="snd-type" aria-label="音效种类">'
  +[["none","无"],["crisp","清脆"],["coin","金币"],["cashier","收银"],["bell","铃声"],
    ["sweet","甜美"],["game","游戏"],["soft","柔和"],["electronic","电子"],["wood","木鱼"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((L.snd.type||"crisp")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>音量 <b id="snd-vol-v">'
  +Math.round((L.snd.volume==null?0.6:L.snd.volume)*100)+'%</b></span>'
  +'<input type="range" id="snd-vol" aria-label="音效音量" min="0" max="100" step="5" value="'
  +Math.round((L.snd.volume==null?0.6:L.snd.volume)*100)+'"></label></div>'
  +'<div class="row"><button class="btn" data-act="sound-test-dish">试听点菜音</button>'
  +'<button class="btn" data-act="sound-test-pay">试听结账音</button>'
  +'<button class="btn" data-act="sound-test-click">试听点击音</button></div>'
  +'<h3 style="margin-top:20px">自定义上传音频</h3>'
  +[["dish","点菜音"],["pay","结账音"],["click","点击音"]].map(function(k){
     var cu=L.snd.custom&&L.snd.custom[k[0]];
     return '<div class="row" style="margin:8px 0"><span style="min-width:64px"><b>'+k[1]+'</b></span>'
      +'<label class="btn">上传音频<input type="file" accept="audio/*" data-sound-upload="'+k[0]
      +'" style="display:none" aria-label="上传'+k[1]+'"></label>'
      +'<span class="muted">'+(cu&&cu.name?esc(cu.name):"未上传，用内置音效")+'</span>'
      +(cu?'<button class="btn" data-act="sound-clear-custom" data-k="'+k[0]+'">清除</button>':"")
      +(window._recordingKind===k[0]
       ?'<button class="btn danger" data-act="sound-record-stop">停止录制</button>'
       :'<button class="btn" data-act="sound-record" data-k="'+k[0]+'">录音</button>')
      +'</div>'}).join("")
  +'<p class="muted">上传后点上面的试听；单个音频不超过 1.5MB。</p></div>';
L.h+='<div class="card"><h3>磁贴布局（模块 · 按键 · 图标）</h3>'
  +'<p class="muted" style="margin-top:0">模块磁贴可拖动移动、放大缩小、前移后移组合排列；每个磁贴的图标可单独放大缩小，布局保存在本机。</p>'
  +'<div class="row"><button class="btn pri big" data-act="tile-edit-home">编辑磁贴布局</button>'
  +'<button class="btn big" data-act="tile-reset">恢复默认布局</button></div>'
  +'<div class="row" style="margin-top:10px"><button class="btn pri big" data-act="top-edit">编辑顶部菜单</button>'
  +'<button class="btn big" data-act="top-reset">恢复顶部菜单默认</button></div></div>';
L.h+='<div class="row" style="margin-top:20px"><button class="btn pri big" data-act="theme-save" style="flex:1;min-height:66px;font-size:21px;font-weight:850;letter-spacing:.08em">保存</button>'
  +'<button class="btn big" data-act="theme-reset">恢复默认</button></div>';
return {__r:1,v:(L.h)}
}
function vCustom(embedded){var L={__this:this,__args:arguments};L.embedded=embedded;var __hs=[__fsc663,__fsc698,__fsc699,__fsc700,__fsc701];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* func-split: merged into earlier part */
