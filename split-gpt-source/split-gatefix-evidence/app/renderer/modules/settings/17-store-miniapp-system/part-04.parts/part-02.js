 var curCat=th.catMode||"auto";
 h+='<div class="card"><h3>'+esc(assistantName())
  +(curCat==="off"?' <button class="btn pri" data-act="cat-mode" data-v="auto">打开小助手</button>':"")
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
   .map(function(o){var on=(th.catWander===true)===(o[0]==="on");
     return '<button class="btn'+(on?" pri":"")
     +'" data-act="cat-wander" data-v="'+o[0]+'" aria-pressed="'+on+'">'
     +o[1]+(on?" · 已选":"")+'</button>'}).join("")
  +'<span class="muted">沿界面边缘走动、停下休息转身，不挡关键按钮；拖动后歇一会再溜达</span></div>'
  +'<div class="row">'
  +[["auto","自动（活动+休息）"],["active","一直活动"],["rest","一直休息"],["off","关闭"]]
   .map(function(o){return '<button class="btn'+(curCat===o[0]?" pri":"")
     +'" data-act="cat-mode" data-v="'+o[0]+'" aria-pressed="'+(curCat===o[0])+'">'
     +o[1]+(curCat===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div>'
  +voicePanelHtml()
  +'</div>';
 var curOutfit=th.animalOutfit||"none";
 h+='<div class="card"><h3>表情</h3>'
  +'<p class="muted" style="margin-top:0">给桌台动物表情和'+esc(assistantName())+'戴配饰，默认不戴，点一种立刻穿上，自动保存。</p>'
  +'<div class="outfit-grid">'
  +ANIMAL_OUTFITS.map(function(o){
     var prev=["🐇","🐈","🐕"].map(function(a){
       return dressedAnimalHtml(a,"",o[0])}).join(" ");
     return '<button class="outfit-pick'+(curOutfit===o[0]?" on":"")
      +'" data-act="outfit-pick" data-v="'+o[0]+'" aria-pressed="'+(curOutfit===o[0])+'">'
      +'<span class="of-animals">'+prev+'</span>'
      +'<b>'+o[1]+(curOutfit===o[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div>';
 var EMOJIS=EMOJI_ICON_PICK;
 h+=''
  +'<p class="muted" style="margin-top:0">店名表情：<b style="font-size:20px">'
  +(th.storeEmoji?'<span class="emo">'+esc(th.storeEmoji)+'</span>':"无")+'</b></p>'
  +'<div class="emoji-grid">'
  +EMOJIS.map(function(e){return '<button data-act="emoji-store" data-v="'+e+'" class="'
    +(th.storeEmoji===e?"on":"")+'" aria-label="店名表情 '+e+'"><span class="emo">'+e+'</span></button>'}).join("")
  +'<button data-act="emoji-store" data-v="" aria-label="去掉店名表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><input id="emoji-store-custom" placeholder="自己输入表情，如 🦞" style="width:190px" aria-label="自定义店名表情">'
  +'<button class="btn" data-act="emoji-store-custom">用这个表情</button></div>'
  +'<div class="cols" style="margin-top:16px"><label class="f"><span>选模块</span>'
  +'<select id="emoji-module" aria-label="选模块">'
  +ALL_MODULES.map(function(m){return '<option value="'+m[0]+'" '
    +((window._emojiModule||"biz")===m[0]?"selected":"")+">"
    +esc(moduleLabel(m[0],m[1]))
    +(th.moduleEmoji[m[0]]?" "+esc(th.moduleEmoji[m[0]]):"")+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>自定义表情</span><input id="emoji-module-custom" placeholder="自己输入表情" aria-label="自定义模块表情"></label></div>'
  +'<div class="emoji-grid">'
  +EMOJIS.map(function(e){return '<button data-act="emoji-module" data-v="'+e+'" aria-label="模块表情 '+e+'"><span class="emo">'+e+'</span></button>'}).join("")
  +'<button data-act="emoji-module" data-v="" aria-label="去掉模块表情" style="font-size:14px">无</button></div>'
  +'<div class="row"><button class="btn" data-act="emoji-module-custom">用自定义表情</button>'
  +'<button class="btn" data-act="emoji-clear-all">清除全部表情</button></div>'
  +'<h3 style="margin-top:20px">桌台动态表情</h3>'
  +TABLE_EMOJI_ROWS.map(function(row){
    var key=row[0],label=row[1],cur=(th.tableEmoji||{})[key]||"";
    var curHtml=cur==="none"?'<span class="tbl-emoji-cur none">无</span>'
     :'<span class="tbl-emoji-cur"><span class="emo">'
      +esc(key==="scroll"?(cur||tableEmojiRaw("busy")):tableEmojiRaw(key))
      +"</span></span>";
    return '<div class="tbl-emoji-row"><div class="tbl-emoji-head"><b>'+label+"</b>"
     +curHtml
     +'<input id="emoji-table-'+key+'" value="'+esc(cur==="none"?"":cur)
     +'" placeholder="自己输入表情" aria-label="'+label+'">'
     +(key==="scroll"?'<span class="muted">不选就跟随营业中表情</span>':"")
     +'</div><div class="emoji-grid tbl-emoji-grid">'
     +row[2].map(function(e){
       return '<button data-act="emoji-table-pick" data-st="'+key+'" data-v="'+e
        +'" class="'+(cur===e?"on":"")+'" aria-label="'+label+" "+e
        +'"><span class="emo">'+e+"</span></button>"}).join("")
     +(key==="scroll"
       ?'<button data-act="emoji-table-pick" data-st="scroll" data-v="" class="tbl-emoji-txt'
        +(cur===""?" on":"")+'">跟随营业中</button>':"")
     +'<button data-act="emoji-table-pick" data-st="'+key+'" data-v="none" class="tbl-emoji-txt'
     +(cur==="none"?" on":"")+'" aria-label="去掉'+label+'">无</button>'
     +"</div></div>"}).join("")
  +'</div>'
  +'<div class="card" id="islandCard"><h3>灵动岛</h3>'
  +(function(){
     var pv="会员 张先生 138****8888 · 3人 · 18:05开台 · 已用32分钟";
     return '<div class="tbl-preview"><div class="tp-title">桌台动态预览</div>'
      +'<div class="tp-badges"><span>'+tableStatusEmoji("free")
      +'<span class="badge b-free">空闲</span></span>'
      +'<span>'+tableStatusEmoji("busy")
      +'<span class="badge b-busy">营业中</span></span>'
      +'<span>'+tableStatusEmoji("reserved")
      +'<span class="badge b-res">已预订</span></span></div>'
      +tableIslandHtml(pv,"busy")
      +"</div>"})()
  +'<label class="switch" style="margin-top:14px"><input type="checkbox" id="th-table-scroll" '
  +(th.tableScroll===true?"checked":"")
  +'> 桌台灵动岛总开关（关了全部桌台都不显示灵动岛）</label>'
  +'<div class="row" style="margin-top:6px">'
  +[["busy","开台后显示灵动岛（会员名 / 电话 / 开台时间）"],
     ["free","空闲显示灵动岛（空闲）"],
     ["reserved","已预订显示灵动岛（空闲 · 已预订）"]].map(function(o){
     return '<label class="switch"><input type="checkbox" id="th-island-'+o[0]+'" '
      +(islandShowCfg()[o[0]]?"checked":"")+'> '+o[1]+'</label>'}).join("")
  +'</div><p class="muted">每个状态单独开关，改了立刻生效：关掉灵动岛，桌台信息改普通文字显示在桌台卡上；空闲桌显示「空闲」，已预订没开台显示「空闲 · 已预订」，点开看预订信息和预点菜品。</p>'
  +'<label class="f" style="max-width:320px"><span>滚动速度（越小越快） <b id="th-table-scroll-speed-v">'
  +(th.tableScrollSpeed||12)+'</b></span>'
  +'<input type="range" id="th-table-scroll-speed" aria-label="滚动速度" min="4" max="30" step="1" value="'
  +(th.tableScrollSpeed||12)+'"></label>'
  +'<h3 style="margin-top:20px">灵动岛颜色模式</h3>'
  +'<div class="isl-modes">'
  +ISLAND_MODES.map(function(m){
     var c=m[0]==="custom"?islandCustomColors():m[2];
     var cap=m[0]==="rainbow"
      ?'background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff);color:#fff'
      :m[0]==="aurora"
      ?'background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff);color:#fff'
      :'background:linear-gradient(180deg,'+c.bg1+','+c.bg2+');color:'+c.text
       +';box-shadow:0 0 12px '+c.glow;
     var dotC=m[0]==="status"?"#ff5a1f":c.dot;
     return '<button class="isl-mode'+((th.islandMode||"classic")===m[0]?" on":"")
      +'" data-act="island-mode" data-v="'+m[0]+'" aria-pressed="'
      +((th.islandMode||"classic")===m[0])+'">'
      +'<span class="isl-cap" style="'+cap+'"><i style="background:'+dotC
      +';box-shadow:0 0 8px '+dotC+'"></i>会员 张先生 · A1桌</span>'
      +'<b>'+m[1]+((th.islandMode||"classic")===m[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div>'
  +(function(){var ic=islandCustomColors();
     return '<div class="row" style="align-items:flex-end;margin-top:14px">'
      +colorF("isl-bg1","灵动岛背景上色",ic.bg1)
      +colorF("isl-bg2","灵动岛背景下色",ic.bg2)
      +colorF("isl-text","灵动岛文字颜色",ic.text)
      +colorF("isl-dot","灵动岛圆点颜色",ic.dot)
      +colorF("isl-glow","灵动岛发光颜色",ic.glow)
      +'</div><p class="muted">改任意一个颜色，自动切到「自定义颜色」，灵动岛立刻变色。</p>'})()
  +'<div class="isl-preview">'
  +[["busy","营业中 · 会员 张先生 138****8888 · 已用32分钟"],
    ["free","空闲"],
    ["reserved","空闲 · 已预订"],
    ["prebill","已打预结单 · A2桌 386"],
    ["paid","已结账 · A4桌 520"]].map(function(o){
     return '<div class="tbl-scroll island-'+o[0]+'"><span class="island-dot" aria-hidden="true"></span>'
      +'<span class="tbl-scroll-mask"><span class="tbl-scroll-inner">'
      +'<span class="isl-copy">'+o[1]+'</span>'
      +'<span class="isl-copy" aria-hidden="true">'+o[1]+'</span>'
      +'</span></span></div>'}).join("")
  +'</div>'
  +'</div>'
  +'<div class="card" id="tableCardBgCard"><h3>桌台卡</h3>'
  +'<h3 style="margin-top:4px">桌台整个霓虹</h3>'
  +'<label class="switch"><input type="checkbox" id="th-table-neon" '
  +(th.tableNeon!==false?"checked":"")
  +'> 桌台整个霓虹发光（整张卡发光呼吸 + 边缘流光滚动；开台 / 已打预结单 / 预订 / 结账完各一色，空闲不显示霓虹特效，桌台小动物跳动）</label>'
  +'<div class="row" style="align-items:flex-end;margin-top:10px">'
  +colorF("th-neon-free","空闲颜色",tableNeonColors().free)
  +colorF("th-neon-busy","开台颜色",tableNeonColors().busy)
  +colorF("th-neon-prebill","已打预结单颜色",tableNeonColors().prebill)
  +colorF("th-neon-reserved","预订颜色",tableNeonColors().reserved)
  +colorF("th-neon-paid","结账完颜色",tableNeonColors().paid)
  +'</div>'
  +'<h3 style="margin-top:20px">桌台卡背景（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">空闲 / 已开台 / 预结单 / 预订 / 已结账各选一种：彩虹是整卡流光，单色是纯单色平铺、不滚动不发光，无是素卡。点选立刻生效并保存，选单色颜色会自动切到单色。</p>'
  +'<div class="row" style="margin:10px 0"><button class="btn" data-act="tbl-bg-all" data-v="rainbow">全部彩虹</button>'
  +'<button class="btn" data-act="tbl-bg-all" data-v="solid">全部单色</button>'
  +'<button class="btn" data-act="tbl-border-all" data-v="rainbow">全部彩虹边</button>'
  +'<button class="btn" data-act="tbl-border-all" data-v="solid">全部颜色边</button></div>'
  +[["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]
   .map(function(st){var cfg=tableBgCfg()[st[0]];
    return '<div class="tblbg-row"><b>'+st[1]+'</b>'
     +[["rainbow","彩虹"],["solid","单色"],["none","无"]].map(function(o){
       return '<button class="btn'+(cfg.mode===o[0]?" pri":"")
        +'" data-act="tbl-bg-mode" data-k="'+st[0]+'" data-v="'+o[0]
        +'" aria-pressed="'+(cfg.mode===o[0])+'">'+o[1]
        +(cfg.mode===o[0]?" · 已选":"")+'</button>'}).join("")
     +'<label class="muted">单色颜色 <input type="color" id="th-tblbg-'+st[0]
     +'" value="'+cfg.color+'" aria-label="'+st[1]+'单色颜色"></label></div>'}).join("")
  +'<h3 style="margin-top:20px">桌台边框（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">颜色边是状态色宽边一圈（开台橙红、预结粉、预订蓝、结账绿），彩虹边是七彩流光宽边一圈，无是不显示边框；和背景的彩虹/单色/无分开选，两种都保留。</p>'
  +[["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]]
   .map(function(st){var bm=tableBorderCfg()[st[0]];
    return '<div class="tblbg-row"><b>'+st[1]+'</b>'
     +[["rainbow","彩虹边"],["solid","颜色边"],["none","无边"]].map(function(o){
       return '<button class="btn'+(bm===o[0]?" pri":"")
        +'" data-act="tbl-border-mode" data-k="'+st[0]+'" data-v="'+o[0]
        +'" aria-pressed="'+(bm===o[0])+'">'+o[1]
        +(bm===o[0]?" · 已选":"")+'</button>'}).join("")+'</div>'}).join("")
  +'<div class="neon-preview">'
  +[["busy","A1","营业中","b-busy"],["prebill","A2","已打预结单","b-prebill"],
    ["reserved","A3","已预订","b-res"],["paid","A4","已结账","b-paid"],
    ["free","A5","空闲","b-free"]]
   .map(function(o){return '<div class="table-card neon-'+o[0]+'"><b>'+o[1]+'</b> '
    +tableStatusEmoji(o[0])+'<span class="badge '+o[3]+'">'+o[2]+"</span></div>"}).join("")
  +'</div></div>';
 h+=(function(){var c=tableLayoutCfg();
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

 h+='<div class="card"><h3>桌台显示信息</h3>' 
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
 var snd=clickSoundCfg();
 h+='<div class="card"><h3>点击音效</h3>'
  +'<label class="switch"><input type="checkbox" id="snd-on" '
  +(snd.on?"checked":"")+'> 开启点击音效</label>'
  +'<label class="switch"><input type="checkbox" id="snd-vibrate" '
  +(snd.vibrate!==false?"checked":"")+'> 点击震动感</label>'
  +'<label class="f" style="max-width:240px"><span>震动强度</span>'
  +'<select id="snd-vibrate-level" aria-label="震动强度">'
  +[["weak","弱"],["mid","中"],["strong","强"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((snd.vibrateLevel||"mid")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<div class="cols" style="margin-top:10px">'
  +'<label class="f"><span>音效种类</span><select id="snd-type" aria-label="音效种类">'
  +[["none","无"],["crisp","清脆"],["coin","金币"],["cashier","收银"],["bell","铃声"],
    ["sweet","甜美"],["game","游戏"],["soft","柔和"],["electronic","电子"],["wood","木鱼"]]
    .map(function(o){return '<option value="'+o[0]+'" '
     +((snd.type||"crisp")===o[0]?"selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>音量 <b id="snd-vol-v">'
  +Math.round((snd.volume==null?0.6:snd.volume)*100)+'%</b></span>'
  +'<input type="range" id="snd-vol" aria-label="音效音量" min="0" max="100" step="5" value="'
  +Math.round((snd.volume==null?0.6:snd.volume)*100)+'"></label></div>'
  +'<div class="row"><button class="btn" data-act="sound-test-dish">试听点菜音</button>'
  +'<button class="btn" data-act="sound-test-pay">试听结账音</button>'
  +'<button class="btn" data-act="sound-test-click">试听点击音</button></div>'
  +'<h3 style="margin-top:20px">自定义上传音频</h3>'
  +[["dish","点菜音"],["pay","结账音"],["click","点击音"]].map(function(k){
     var cu=snd.custom&&snd.custom[k[0]];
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
 h+='<div class="card"><h3>磁贴布局（模块 · 按键 · 图标）</h3>'
  +'<p class="muted" style="margin-top:0">模块磁贴可拖动移动、放大缩小、前移后移组合排列；每个磁贴的图标可单独放大缩小，布局保存在本机。</p>'
  +'<div class="row"><button class="btn pri big" data-act="tile-edit-home">编辑磁贴布局</button>'
  +'<button class="btn big" data-act="tile-reset">恢复默认布局</button></div>'
  +'<div class="row" style="margin-top:10px"><button class="btn pri big" data-act="top-edit">编辑顶部菜单</button>'
  +'<button class="btn big" data-act="top-reset">恢复顶部菜单默认</button></div></div>';
 h+='<div class="row" style="margin-top:20px"><button class="btn pri big" data-act="theme-save" style="flex:1;min-height:66px;font-size:21px;font-weight:850;letter-spacing:.08em">保存</button>'
  +'<button class="btn big" data-act="theme-reset">恢复默认</button></div>';
 return h;
}
