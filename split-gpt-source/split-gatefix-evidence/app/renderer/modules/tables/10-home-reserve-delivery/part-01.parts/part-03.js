function reserveTableSettingsHtml(){
 var c=reserveTableCfg(),th=S.theme;
 function colorF(id,label,val){return '<label class="f" style="margin:0;min-width:110px"><span>'
  +label+'</span><input type="color" id="'+id+'" value="'+val+'" aria-label="'+label+'"></label>'}
 function rangeF(id,label,min,max,val,unit){return '<label class="f" style="margin:0;min-width:170px"><span>'
  +label+' <b id="'+id+'-v">'+val+unit+'</b></span><input type="range" id="'+id
  +'" aria-label="'+label+'" min="'+min+'" max="'+max+'" value="'+val+'"></label>'}
 var ST=[["free","空闲"],["busy","已开台"],["prebill","预结单"],["reserved","预订"],["paid","已结账"]];
 var h='<div class="card res-sec" id="resTableCfg"><h3>桌台设置</h3>'
  +'<div class="neon-preview">'
  +[["busy","A1","占用中","b-busy"],["prebill","A2","已打预结单","b-prebill"],
    ["reserved","A3","已预订","b-res"],["paid","A4","已结账","b-paid"],
    ["free","A5","空闲","b-free"]]
   .map(function(o){return '<button type="button" class="res-table st-'+o[0]+'">'
    +tableStatusEmoji(o[0])+'<b>'+o[1]+'</b> <span class="badge '+o[3]+'">'+o[2]+'</span>'
    +'<div class="rt-sub">6人桌</div><div class="rt-detail">'
    +(o[0]==="reserved"?"12:00 孙先生 6人<br>押金 200.00 已收":o[0]==="busy"?"3人<br>128.00":"")
    +'</div></button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">文字与大小</h3>'
  +'<div class="row" style="align-items:flex-end">'
  +rangeF("res-tbl-font","文字大小",12,26,c.fontSize,"px")
  +colorF("res-tbl-text","文字颜色",c.textColor)
  +'<label class="switch"><input type="checkbox" id="res-tbl-text-auto"'
  +(c.textAuto?" checked":"")+'> 文字颜色自动（蓝底白字）</label></div>'
  +'<div class="row" style="align-items:center;margin-top:14px"><b>桌台卡长度</b>'
  +'<span class="muted">宽和高分别调，拖动实时预览</span><span class="grow"></span>'
  +'<button class="btn" data-act="res-tbl-size-reset">恢复自动大小</button></div>'
  +[["cardW","长度（宽）",c.layout.cardW||220,120,360],
    ["cardH","高度",c.layout.cardH||200,80,320]].map(function(r){
   return '<div class="row" style="align-items:center;margin-top:10px"><b>'+r[1]+'</b>'
    +'<input type="range" min="'+r[3]+'" max="'+r[4]+'" step="2" value="'+r[2]
    +'" data-res-tbl-size="'+r[0]+'" aria-label="'+r[1]+'" style="flex:1;min-width:140px">'
    +'<input type="number" min="'+r[3]+'" max="'+r[4]+'" step="2" value="'+r[2]
    +'" data-res-tbl-size-num="'+r[0]+'" aria-label="'+r[1]+'数字" style="width:90px"><span>px</span></div>'}).join("")
  +'<div style="margin-top:12px;overflow-x:auto"><button type="button" class="res-table st-reserved res-tbl-size-demo" style="width:'
  +(c.layout.cardW||220)+'px;min-height:'+(c.layout.cardH||200)+'px;box-sizing:border-box">'
  +'<b>A6</b> <span class="badge b-free">空闲</span> <span class="badge b-res">已预订</span>'
  +'<div class="rt-sub">8人桌</div><div class="rt-detail">12:00 孙先生 6人<br>押金 200.00 已收</div></button></div>'
  +'<h3 style="margin-top:20px">桌台卡排列</h3>'
  +'<div class="row" style="align-items:center"><b>排列方向</b>'
  +[["row","横排"],["col","纵排"]].map(function(o){
    return '<button class="btn'+(c.layout.dir===o[0]?" pri":"")
     +'" data-act="res-tbl-layout" data-k="dir" data-v="'+o[0]+'" aria-pressed="'
     +(c.layout.dir===o[0])+'">'+o[1]+(c.layout.dir===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div><div class="row" style="align-items:center;margin-top:10px"><b>横排每行数量</b>'
  +'<input type="number" min="0" max="20" step="1" inputmode="numeric" data-res-tbl-layout-num="cols" value="'
  +(c.layout.cols||"")+'" placeholder="自动" aria-label="横排每行数量" style="width:110px"><span>个</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b>纵排每列数量</b>'
  +'<input type="number" min="0" max="20" step="1" inputmode="numeric" data-res-tbl-layout-num="rows" value="'
  +(c.layout.rows||"")+'" placeholder="自动" aria-label="纵排每列数量" style="width:110px"><span>个</span></div>'
  +'<div class="row" style="align-items:center;margin-top:10px"><b>卡片大小</b>'
  +[["s","小"],["m","中"],["l","大"],["xl","特大"]].map(function(o){
    return '<button class="btn'+(c.layout.size===o[0]?" pri":"")
     +'" data-act="res-tbl-layout" data-k="size" data-v="'+o[0]+'" aria-pressed="'
     +(c.layout.size===o[0])+'">'+o[1]+(c.layout.size===o[0]?" · 已选":"")+'</button>'}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">桌台整个霓虹</h3>'
  +'<label class="switch"><input type="checkbox" id="res-table-neon"'
  +(c.neonOn?" checked":"")+'> 桌台整个霓虹发光（边框发光呼吸）</label>'
  +'<div class="row" style="align-items:flex-end;margin-top:10px">'
  +ST.map(function(st){return colorF("res-neon-"+st[0],st[1]+"颜色",c.neon[st[0]])}).join("")
  +'</div>'
  +'<h3 style="margin-top:20px">桌台卡背景（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">彩虹是整卡流光，单色是纯单色平铺，无是素卡。选单色颜色会自动切到单色。</p>'
  +'<div class="row" style="margin:10px 0"><button class="btn" data-act="res-tbl-bg-all" data-v="rainbow">全部彩虹</button>'
  +'<button class="btn" data-act="res-tbl-bg-all" data-v="solid">全部单色</button>'
  +'<button class="btn" data-act="res-tbl-border-all" data-v="rainbow">全部彩虹边</button>'
  +'<button class="btn" data-act="res-tbl-border-all" data-v="solid">全部颜色边</button></div>'
  +ST.map(function(st){var cfg=c.bg[st[0]];
   return '<div class="tblbg-row"><b>'+st[1]+'</b>'
    +[["rainbow","彩虹"],["solid","单色"],["none","无"]].map(function(o){
      return '<button class="btn'+(cfg.mode===o[0]?" pri":"")
       +'" data-act="res-tbl-bg-mode" data-k="'+st[0]+'" data-v="'+o[0]
       +'" aria-pressed="'+(cfg.mode===o[0])+'">'+o[1]
       +(cfg.mode===o[0]?" · 已选":"")+'</button>'}).join("")
    +'<label class="muted">单色颜色 <input type="color" id="res-tblbg-'+st[0]
    +'" value="'+cfg.color+'" aria-label="'+st[1]+'单色颜色"></label></div>'}).join("")
  +'<h3 style="margin-top:20px">桌台边框（按状态）</h3>'
  +'<p class="muted" style="margin-top:0">颜色边是状态色宽边一圈（开台橙红、预结粉、预订蓝、结账绿），彩虹边是七彩流光宽边一圈，无是不显示边框；彩虹/单色背景都能带颜色边或彩虹边。</p>'
  +ST.map(function(st){var bm=c.border[st[0]];
   return '<div class="tblbg-row"><b>'+st[1]+'</b>'
    +[["rainbow","彩虹边"],["solid","颜色边"],["none","无边"]].map(function(o){
      return '<button class="btn'+(bm===o[0]?" pri":"")
       +'" data-act="res-tbl-border-mode" data-k="'+st[0]+'" data-v="'+o[0]
       +'" aria-pressed="'+(bm===o[0])+'">'+o[1]
       +(bm===o[0]?" · 已选":"")+'</button>'}).join("")+'</div>'}).join("")
  +'<h3 style="margin-top:20px">灵动岛</h3>'
  +'<label class="switch"><input type="checkbox" id="res-island-on"'
  +(c.island.on?" checked":"")+'> 预订桌台灵动岛总开关</label>'
  +'<div class="row" style="margin-top:6px">'
  +[["busy","占用中显示灵动岛"],["free","空闲显示灵动岛"],
    ["reserved","已预订显示灵动岛（预订信息滚动）"]].map(function(o){
    return '<label class="switch"><input type="checkbox" id="res-island-'+o[0]+'"'
     +(c.island[o[0]]?" checked":"")+'> '+o[1]+'</label>'}).join("")
  +'</div><label class="f" style="max-width:320px"><span>滚动速度（越小越快） <b id="res-island-speed-v">'
  +(S.theme.tableScrollSpeed||12)+'</b></span><input type="range" id="res-island-speed" aria-label="滚动速度" min="4" max="30" step="1" value="'
  +(S.theme.tableScrollSpeed||12)+'"></label>'
  +'<h3 style="margin-top:20px">灵动岛颜色模式</h3><div class="isl-modes">'
  +ISLAND_MODES.map(function(m){
    var col=m[0]==="custom"?c.island.colors:m[2];
    var cap=m[0]==="rainbow"
     ?'background:linear-gradient(90deg,#ff5a1f,#ffd76a,#34e07a,#4da3ff,#b45cff);color:#fff'
     :m[0]==="aurora"
     ?'background:linear-gradient(90deg,#0f3d3e,#00c2a8,#4da3ff,#b45cff);color:#fff'
     :'background:linear-gradient(180deg,'+col.bg1+','+col.bg2+');color:'+col.text
      +';box-shadow:0 0 12px '+col.glow;
    return '<button class="isl-mode'+(c.island.mode===m[0]?" on":"")
     +'" data-act="res-island-mode" data-v="'+m[0]+'" aria-pressed="'
     +(c.island.mode===m[0])+'"><span class="isl-cap" style="'+cap
     +'"><i style="background:'+col.dot+';box-shadow:0 0 8px '+col.dot
     +'"></i>12:00 孙先生 · A6桌</span><b>'+m[1]
     +(c.island.mode===m[0]?" · 已选":"")+'</b></button>'}).join("")
  +'</div><div class="row" style="align-items:flex-end;margin-top:14px">'
  +colorF("res-isl-bg1","灵动岛背景上色",c.island.colors.bg1)
  +colorF("res-isl-bg2","灵动岛背景下色",c.island.colors.bg2)
  +colorF("res-isl-text","灵动岛文字颜色",c.island.colors.text)
  +colorF("res-isl-dot","灵动岛圆点颜色",c.island.colors.dot)
  +colorF("res-isl-glow","灵动岛发光颜色",c.island.colors.glow)
  +'</div><p class="muted">改任意一个颜色，自动切到「自定义颜色」。</p>'
  +'<h3 style="margin-top:20px">桌台动态表情</h3>'
  +TABLE_EMOJI_ROWS.map(function(row){
    var key=row[0],label=row[1],cur=(th.tableEmoji||{})[key]||"";
    return '<div class="tbl-emoji-row"><div class="tbl-emoji-head"><b>'+label+'</b>'
     +'<input id="emoji-table-'+key+'" value="'+esc(cur==="none"?"":cur)
     +'" placeholder="自己输入表情" aria-label="'+label+'"></div>'
     +'<div class="emoji-grid tbl-emoji-grid">'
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
  +'<h3 style="margin-top:20px">桌台显示信息</h3>'
  +'<div class="row"><label class="switch"><input type="checkbox" id="res-tbl-graphic"'
  +(c.showGraphic?" checked":"")+'> 显示桌台图形</label>'
  +'<label class="switch"><input type="checkbox" id="res-tbl-seats"'
  +(c.showSeats?" checked":"")+'> 显示座位数</label></div>'
  +reserveTableFieldsCfg().map(function(f){
    return '<div class="tbl-field-row">'
     +'<button class="btn" data-act="res-tbl-field-up" data-k="'+f.k+'" aria-label="上移'+esc(f.label)+'">↑</button>'
     +'<button class="btn" data-act="res-tbl-field-down" data-k="'+f.k+'" aria-label="下移'+esc(f.label)+'">↓</button>'
     +'<label class="switch" style="padding:0"><input type="checkbox" data-res-tbl-field-on="'+f.k+'"'
     +(f.on?" checked":"")+' aria-label="显示'+esc(f.label)+'"></label>'
     +'<input type="text" data-res-tbl-field-label="'+f.k+'" value="'+esc(f.label)+'" aria-label="字段名称">'
     +'</div>'}).join("")
  +'<div class="row" style="margin-top:16px">'
  +'<button class="btn" data-act="res-tbl-sync-custom">同步自定义桌台设置</button>'
  +'<button class="btn" data-act="res-tbl-reset">恢复默认</button></div>'
  +'</div>';
 return h}
