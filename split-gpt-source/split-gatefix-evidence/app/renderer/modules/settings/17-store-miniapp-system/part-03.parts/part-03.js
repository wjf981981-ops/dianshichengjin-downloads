function tbRuleCfg(){
 var c=(S.settings&&S.settings.tableNumRule)||{};
 return{prefix:c.prefix||"",start:c.start==null?1:c.start,
  count:c.count||10,digits:c.digits||0,skip:c.skip||"47",custom:c.custom||""}}
function tbReadCfg(){
 if(!document.getElementById("tb-prefix"))return tbRuleCfg();
 return{prefix:$("#tb-prefix").value.trim(),
  start:parseInt($("#tb-start").value,10),
  count:parseInt($("#tb-count").value,10),
  digits:parseInt($("#tb-digits").value,10)||0,
  skip:$("#tb-skip").value,custom:$("#tb-skip-custom").value.trim()}}
function tbSkipTokens(cfg){
 if(cfg.skip==="4")return["4"];
 if(cfg.skip==="7")return["7"];
 if(cfg.skip==="47")return["4","7"];
 if(cfg.skip==="custom")
  return cfg.custom.split(/[,，、\s]+/).filter(function(x){return /^\d+$/.test(x)});
 return[]}
function tbGenNames(cfg){
 var out={names:[],skipRule:[],skipExist:[],error:""};
 if(isNaN(cfg.start)||cfg.start<0){out.error="起始号填 0 或更大的整数，如 1 或 101";return out}
 if(isNaN(cfg.count)||cfg.count<1||cfg.count>100){out.error="数量填 1-100";return out}
 var tokens=tbSkipTokens(cfg);
 if(cfg.skip==="custom"&&!tokens.length){out.error="自定义跳过：勾选要跳过的数字";return out}
 var exist={};S.tables.forEach(function(t){exist[t.name]=1});
 var n=cfg.start,guard=cfg.count*100+2000;
 while(out.names.length<cfg.count&&guard-->0){
  var raw=String(n);
  var num=cfg.digits>0?raw.padStart(cfg.digits,"0"):raw;
  var name=cfg.prefix+num;
  if(tokens.some(function(k){return raw.indexOf(k)>=0}))out.skipRule.push(name);
  else if(exist[name])out.skipExist.push(name);
  else out.names.push(name);
  n++}
 if(out.names.length<cfg.count)
  out.error="跳过规则把号码都跳过了，换个起始号或少跳几个数字";
 return out}
function tbPreviewHtml(cfg){
 var g=tbGenNames(cfg);
 if(g.error)return '<b>编号预览</b>　<span style="color:#d95d00">'+esc(g.error)+'</span>';
 function chips(list,cls){
  return list.slice(0,40).map(function(x){
   return '<span class="tb-chip'+(cls?" "+cls:"")+'">'+esc(x)+'</span>'}).join("")
   +(list.length>40?'<span class="muted">…共 '+list.length+' 个</span>':"")}
 var h='<b>编号预览 · 将生成 '+g.names.length+' 桌</b><br>'+chips(g.names,"");
 if(g.skipRule.length)h+='<br><span class="muted">按规则跳过：</span>'+chips(g.skipRule,"skip");
 if(g.skipExist.length)h+='<br><span class="muted">桌号已存在，自动跳过：</span>'+chips(g.skipExist,"skip");
 h+='<br><span class="muted">生成后营业界面、桌码列表同步这些桌号。</span>';
 return h}
function tbPreviewRefresh(){
 var box=document.getElementById("tb-preview");if(!box)return;
 var cfg=tbReadCfg();
 var cu=document.getElementById("tb-skip-custom");
 if(cu){cu.disabled=cfg.skip!=="custom";cu.style.opacity=cu.disabled?".45":""}
 box.innerHTML=tbPreviewHtml(cfg)}
function tableEditModal(t){
 var isNew=!t;
 if(isNew)t={id:"",name:"",area:S.areas[0]||"大厅",
  type:(S.types[0]||{}).name||"四人桌",seats:(S.types[0]||{}).seats||4};
 showModal("<h2>"+(isNew?"新增桌台 · 自定义桌号":"编辑桌台 · "+esc(t.name))+"</h2>"
 +'<label class="f"><span>桌号（自定义，如 888 / VIP1 / 窗边1）</span>'
 +'<input id="te-name" value="'+esc(t.name)+'" placeholder="填桌号"></label>'
 +(isNew?"":'<p class="muted">改桌号后营业界面、预订、桌码列表同步新桌号；已贴的旧桌码贴纸要按新桌号重新打印。</p>')
 +'<div class="cols"><label class="f"><span>区域</span><select id="te-area">'
 +S.areas.map(function(a){return "<option "+(t.area===a?"selected":"")+">"+esc(a)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>类型</span><select id="te-type">'
 +S.types.map(function(x){return "<option "+(t.type===x.name?"selected":"")+">"+esc(x.name)+"</option>"}).join("")+"</select></label>"
 +'<label class="f"><span>座位数</span><input id="te-seats" type="number" min="1" value="'+t.seats+'"></label></div>'
 +'<div class="foot"><button class="btn" data-act="close">取消</button>'
 +'<button class="btn pri big" data-act="'+(isNew?"table-create":"table-save")+'" data-id="'+t.id+'">保存</button></div>');
}
