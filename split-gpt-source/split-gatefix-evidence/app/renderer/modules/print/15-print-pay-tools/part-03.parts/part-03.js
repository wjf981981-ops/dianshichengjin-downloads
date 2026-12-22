function shotRefreshList(){
 if(shotListLoading)return;shotListLoading=true;
 var done=function(items,dir){shotListLoading=false;shotListCache=items;shotListDir=dir||"";
  if(view==="tools"&&toolSel==="shot")render()};
 if(window.dscjTools&&dscjTools.shotList){
  dscjTools.shotList().then(function(r){
   done(r&&r.ok?(r.items||[]):[],r&&r.dir||"")}).catch(function(){done([],"")});
 }else done(shotWebList(),"本机浏览器（下载的图片在下载文件夹）")}
function shotHtml(){
 if(shotListCache===null&&!shotListLoading)setTimeout(shotRefreshList,0);
 var items=shotListCache||[];
 return '<h3>截图</h3>'
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="tool-shot">全屏截图</button>'
  +'<button class="btn big" data-act="tool-shot-region">区域截图</button>'
  +(shotUrl?'<button class="btn" data-act="tool-shot-copy">复制截图</button>':"")
  +((window.dscjTools&&dscjTools.shotOpenFolder)
    ?'<button class="btn" data-act="tool-shot-folder">打开截图文件夹</button>':"")
  +'</div>'
  +(shotListDir?'<p class="muted" style="margin-top:10px">保存位置：'+esc(shotListDir)+'</p>':"")
  +(shotUrl?'<div class="shot-preview"><img src="'+shotUrl+'" alt="刚截的页面截图预览"></div>':"")
  +'<h3 style="margin-top:18px">我的截图'+(items.length?"（"+items.length+" 张）":"")+'</h3>'
  +(items.length
   ?'<div class="shot-list">'+items.map(function(it){
      return '<div class="shot-item">'
       +(it.dataUrl?'<img src="'+it.dataUrl+'" alt="'+esc(it.name)+'">':"")
       +'<div class="shot-meta"><b>'+esc(it.name)+'</b>'
       +(it.size?'<span class="muted">'+Math.max(1,Math.round(it.size/1024))+" KB</span>":"")
       +'</div><div class="row">'
       +(it.dataUrl?'<a class="btn" href="'+it.dataUrl+'" download="'+esc(it.name)+'">保存一份</a>':"")
       +'<button class="btn danger" data-act="tool-shot-del" data-v="'+esc(it.name)+'">删除</button>'
       +'</div></div>'}).join("")+'</div>'
   :'<p class="muted">暂无截图</p>')
}
function shotSave(canvas){
 shotUrl=canvas.toDataURL("image/png");
 var name=shotName();
 if(window.dscjTools&&dscjTools.shotSave){
  dscjTools.shotSave(shotUrl,name).then(function(r){
   if(r&&r.ok){shotListCache=null;render();toast("截图已保存："+r.path)}
   else{toolDownloadUrl(shotUrl,name);render();toast("截图已下载保存")}
  }).catch(function(){toolDownloadUrl(shotUrl,name);render();toast("截图已下载保存")});
  return}
 var a=shotWebList();
 a.unshift({name:name,size:Math.round(shotUrl.length*3/4),mtime:Date.now(),dataUrl:shotUrl});
 if(!shotWebSaveList(a)){a=a.slice(0,4);shotWebSaveList(a)}
 shotListCache=null;
 toolDownloadUrl(shotUrl,name);
 render();toast("截图已保存，列表里可删除")}
function shotDelete(name){
 if(window.dscjTools&&dscjTools.shotDelete){
  dscjTools.shotDelete(name).then(function(r){
   shotListCache=null;
   if(shotUrl&&shotListCache===null)shotUrl="";
   render();toast(r&&r.ok?"截图已删除":"删除没成功")})
  .catch(function(){toast("删除没成功")});
  return}
 var a=shotWebList().filter(function(it){return it.name!==name});
 shotWebSaveList(a);shotListCache=null;shotUrl="";
 render();toast("截图已删除")}
/* 区域框选：在刚截的全屏图上拖框，确定后裁剪保存 */
function shotRegionPick(fullCanvas){
 var url=fullCanvas.toDataURL("image/png");
 var ov=document.createElement("div");ov.id="shotRegionOv";
 ov.style.cssText="position:fixed;inset:0;z-index:99999;background:#111;cursor:crosshair;touch-action:none";
 ov.innerHTML='<img alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none">'
  +'<div id="shotRegionBox" style="position:absolute;border:2px solid #e3c98f;background:rgba(227,201,143,.18);display:none;pointer-events:none"></div>'
  +'<div style="position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:rgba(20,18,12,.92);padding:10px 14px;border-radius:14px">'
  +'<span style="color:#fff3cf;font-size:16px">拖动框选要截的区域</span>'
  +'<button class="btn pri" id="shotRegionOk" disabled>确定截图</button>'
  +'<button class="btn" id="shotRegionCancel">取消</button></div>';
 ov.querySelector("img").src=url;
 document.body.appendChild(ov);
 var box=ov.querySelector("#shotRegionBox"),ok=ov.querySelector("#shotRegionOk");
 var start=null,rect=null;
 function pos(e){var t=e.touches&&e.touches[0]?e.touches[0]:e;return{x:t.clientX,y:t.clientY}}
 function down(e){if(e.target.tagName==="BUTTON")return;start=pos(e);rect=null;
  box.style.display="block";ok.disabled=true;e.preventDefault()}
 function move(e){if(!start)return;var p=pos(e);
  rect={x:Math.min(start.x,p.x),y:Math.min(start.y,p.y),
   w:Math.abs(p.x-start.x),h:Math.abs(p.y-start.y)};
  box.style.left=rect.x+"px";box.style.top=rect.y+"px";
  box.style.width=rect.w+"px";box.style.height=rect.h+"px";e.preventDefault()}
 function up(){if(rect&&rect.w>8&&rect.h>8)ok.disabled=false;start=null}
 ov.addEventListener("mousedown",down);ov.addEventListener("mousemove",move);
 ov.addEventListener("mouseup",up);
 ov.addEventListener("touchstart",down,{passive:false});
 ov.addEventListener("touchmove",move,{passive:false});
 ov.addEventListener("touchend",up);
 ov.querySelector("#shotRegionCancel").onclick=function(){ov.remove();toast("已取消区域截图")};
 ok.onclick=function(){
  if(!rect)return;
  var sx=fullCanvas.width/window.innerWidth,sy=fullCanvas.height/window.innerHeight;
  var cv=document.createElement("canvas");
  cv.width=Math.max(1,Math.round(rect.w*sx));cv.height=Math.max(1,Math.round(rect.h*sy));
  cv.getContext("2d").drawImage(fullCanvas,
   rect.x*sx,rect.y*sy,rect.w*sx,rect.h*sy,0,0,cv.width,cv.height);
  ov.remove();shotSave(cv)}}
function shotFallback(region){
 try{
  var w=Math.min(document.documentElement.scrollWidth,2560);
  var hgt=Math.min(document.documentElement.scrollHeight,4000);
  var clone=document.documentElement.cloneNode(true);
  clone.setAttribute("xmlns","http://www.w3.org/1999/xhtml");
  /* 去掉外链图片/脚本，避免画布被污染导致截图失败 */
  clone.querySelectorAll("img,script,link,iframe,video,canvas").forEach(function(n){n.remove()});
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+hgt+'">'
   +'<foreignObject width="100%" height="100%">'
   +new XMLSerializer().serializeToString(clone)+'</foreignObject></svg>';
  var img=new Image();
  img.onload=function(){
   var cv=document.createElement("canvas");cv.width=w;cv.height=hgt;
   var cx=cv.getContext("2d");cx.fillStyle="#e7e2d5";cx.fillRect(0,0,w,hgt);
   try{cx.drawImage(img,0,0);if(region)shotRegionPick(cv);else shotSave(cv)}
   catch(e){toast("这个浏览器不让网页截图，按 Win+Shift+S 截屏")}
   URL.revokeObjectURL(img.src)};
  img.onerror=function(){toast("截图没成功，按 Win+Shift+S 截屏")};
  img.src=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"}));
 }catch(e){toast("截图没成功，按 Win+Shift+S 截屏")}}
var shotToken=0;
function toolShot(region){
 var my=++shotToken,done=false;
 toast(region?"正在准备区域截图":"正在截图");
 var deliver=function(cv){if(region)shotRegionPick(cv);else shotSave(cv)};
 if(window.dscjTools&&dscjTools.capture){dscjTools.capture().then(function(r){
   if(done)return;done=true;
   if(r&&r.ok&&r.dataUrl){var img=new Image();img.onload=function(){
     var cv=document.createElement("canvas");cv.width=img.width;cv.height=img.height;
     cv.getContext("2d").drawImage(img,0,0);deliver(cv)};
     img.onerror=function(){shotFallback(region)};img.src=r.dataUrl}
   else shotFallback(region)}).catch(function(){if(!done){done=true;shotFallback(region)}});return}
 setTimeout(function(){if(!done&&my===shotToken){done=true;shotFallback(region)}},15000);
 if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia){
  navigator.mediaDevices.getDisplayMedia({video:{displaySurface:"browser"},audio:false})
  .then(function(stream){
   if(done){stream.getTracks().forEach(function(t){t.stop()});return}
   done=true;
   var v=document.createElement("video");v.muted=true;v.srcObject=stream;
   v.onloadedmetadata=function(){v.play().then(function(){
    setTimeout(function(){
     var scale=Math.min(1,2560/v.videoWidth);
     var cv=document.createElement("canvas");
     cv.width=Math.round(v.videoWidth*scale);cv.height=Math.round(v.videoHeight*scale);
     cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height);
     stream.getTracks().forEach(function(t){t.stop()});
     deliver(cv)},350)}).catch(function(){
      stream.getTracks().forEach(function(t){t.stop()});shotFallback(region)})};
  }).catch(function(){if(!done){done=true;shotFallback(region)}});
 }else if(!done){done=true;shotFallback(region)}}
