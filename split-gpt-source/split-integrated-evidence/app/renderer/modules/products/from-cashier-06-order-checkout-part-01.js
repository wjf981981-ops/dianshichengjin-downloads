/* split-gpt products 抽取: 原 modules/cashier/06-order-checkout/part-01.js 顶层函数逐字移入, loader 中紧贴原文件之前加载, 定义时点不晚于原版 */
function dishAlphaKbHtml(ctx,q,hw){
 var rows=["qwertyuiop","asdfghjkl","zxcvbnm"];
 return '<div class="dish-alpha-kb" aria-label="字母快捷键盘">'
  +rows.map(function(r,ri){
    var keys=r.split("");
    var cols=keys.length+(ri===2?(hw?3:2):0);
    return '<div class="dish-alpha-row" style="grid-template-columns:'+((ri===2&&hw)?'repeat(7,1fr) 1.6fr 1.25fr 1.25fr':'repeat('+cols+',1fr)')+'">'
     +keys.map(function(k){return '<button type="button" data-dish-alpha="'+k+'" data-ctx="'+ctx+'" aria-label="字母 '+k.toUpperCase()+'">'+k.toUpperCase()+'</button>'}).join("")
     +(ri===2?'<button type="button" class="fn" data-dish-alpha="back" data-ctx="'+ctx+'">⌫ 退格</button>'
       +'<button type="button" class="fn" data-dish-alpha="clear" data-ctx="'+ctx+'">清空</button>'
       +(hw?'<button type="button" class="fn" data-dish-hw="toggle" data-ctx="'+ctx+'">✍ 手写</button>':""):"")
     +'</div>'}).join("")
  +'</div>'}
function dishGrid(cat,q,act,table){applySoldoutSchedule();
 if(!cat&&!q)return '<div class="card">点分类展开选菜</div>';
 var list=S.dishes.filter(function(d){return (q?dishPyMatch(d,q):(cat==="全部"||d.cat===cat))
  &&dishMarketState(d,table).mode!=="hide"});
 if(!list.length)return '<div class="card">暂无菜品</div>';
 var total=list.length;list=list.slice(0,dishLimit);
 return '<div class="dishes">'+list.map(function(d){
  var dms=dishMarketState(d,table),mkOff=!dms.ok;
  return '<button class="dish'+(d.soldout||mkOff?" sold":"")+'" data-act="'+act+'" data-id="'+d.id+'" '+((d.soldout||mkOff)?"disabled":"")+cardZoomStyle("dish",d.id)+">"
   +'<b class="dish-name">'+esc(d.name)+(d.weighed?'<span class="tag">称重</span>':"")+(d.combo?'<span class="tag">套餐</span>':"")+"</b>"
   +dishImgHtml(d)
   +'<span class="dish-meta">'
   +(function(){var pn=dishPriceNow(d,table);
      if(dishPriceBad(d))return '<span style="color:#c93b32;font-weight:800">价格异常</span>';
      return '<span class="money">'+money(pn.price)+(d.weighed?"/"+esc(d.unit||"斤"):"")+"</span>"
       +(pn.label?' <span class="tag">'+pn.label+"</span>":"")
       +(dishHasSpec(d)?' <span class="tag">规格价</span>':"")
       +((ensurePriceCfg().groupOn&&d.groupPrice>0)?' <span class="tag">团购'+money(d.groupPrice)+"</span>":"")
       +(ensurePriceCfg().showMemberPrice?' <span class="muted">会员'+money(d.member)+"</span>":"")})()
   +((d.taste||(!isRetailMode()&&d.method))?'<div class="muted">'+esc((isRetailMode()?[d.taste]:[d.taste,d.method]).filter(Boolean).join(" · "))+"</div>":"")
   +(mkOff?'<div class="muted">'+esc(dms.markets.map(function(m){return m.name}).join("/"))+'可点</div>':"")
   +(d.soldout?'<div class="muted">已沽清'+(soldSubstitute(d)?" · 替代 "+esc(soldSubstitute(d)):"")+'</div>'
     :(d.remainQty!=null?'<div style="color:#c93b32;font-weight:800">剩 '+d.remainQty+' 份'+(d.remainQty<=3?" · 快没了":"")+'</div>':""))+"</span></button>"}).join("")
  +(total>dishLimit?'<div class="more-row"><button class="btn" data-act="dish-more">显示更多菜品（'+dishLimit+" / "+total+'）</button></div>':"")
  +"</div>";
}
function dishHwBest(a,b){var lo=-0.8,hi=0.8,phi=0.618;
 var x1=phi*lo+(1-phi)*hi,x2=(1-phi)*lo+phi*hi,f1=dishHwDist(a,b,x1),f2=dishHwDist(a,b,x2);
 for(var i=0;i<14;i++){if(f1<f2){hi=x2;x2=x1;f2=f1;x1=phi*lo+(1-phi)*hi;f1=dishHwDist(a,b,x1)}
  else{lo=x1;x1=x2;f1=f2;x2=(1-phi)*lo+phi*hi;f2=dishHwDist(a,b,x2)}}
 return Math.min(f1,f2)}
function dishHwCommit(ctx){
 var L=window.dishHwRecognize(window._dishHw.strokes);
 window._dishHw.strokes=[];window._dishHw.cur=null;
 if(L)window.dishAlphaKey(ctx,L.toLowerCase());
 else{var cv=document.querySelector('[data-hw-canvas="'+ctx+'"]');if(cv)dishHwDraw(cv)}}
function dishHwDist(a,b,ang){var cos=Math.cos(ang),sin=Math.sin(ang),sum=0;
 for(var i=0;i<a.length;i++){var x=a[i].x*cos-a[i].y*sin,y=a[i].x*sin+a[i].y*cos;sum+=Math.hypot(x-b[i].x,y-b[i].y)}
 return sum/a.length}
function dishHwDraw(cv){var g=cv.getContext("2d");g.clearRect(0,0,cv.width,cv.height);
 g.strokeStyle="#3a2a12";g.lineWidth=10;g.lineCap="round";g.lineJoin="round";
 window._dishHw.strokes.forEach(function(st){if(st.length<2)return;g.beginPath();g.moveTo(st[0].x,st[0].y);
  st.forEach(function(p){g.lineTo(p.x,p.y)});g.stroke()})}
function dishHwNorm(pts){
 var N=64,i,d=0;if(pts.length<2)return null;
 var path=[pts[0]];for(i=1;i<pts.length;i++){d+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);path.push(pts[i])}
 if(d<8)return null;var step=d/(N-1),res=[pts[0]],acc=0,prev=pts[0];
 for(i=1;i<pts.length&&res.length<N;i++){var cur=pts[i],seg=Math.hypot(cur.x-prev.x,cur.y-prev.y);
  while(seg>0&&acc+seg>=step&&res.length<N){var t=(step-acc)/seg;var np={x:prev.x+t*(cur.x-prev.x),y:prev.y+t*(cur.y-prev.y)};res.push(np);prev=np;seg=Math.hypot(cur.x-prev.x,cur.y-prev.y);acc=0}
  acc+=seg;prev=cur}
 while(res.length<N)res.push(pts[pts.length-1]);
 var cx=0,cy=0;res.forEach(function(p){cx+=p.x;cy+=p.y});cx/=N;cy/=N;
 var ang=Math.atan2(cy-res[0].y,cx-res[0].x),cos=Math.cos(-ang),sin=Math.sin(-ang);
 res=res.map(function(p){var x=p.x-cx,y=p.y-cy;return{x:x*cos-y*sin,y:x*sin+y*cos}});
 var xs=res.map(function(p){return p.x}),ys=res.map(function(p){return p.y});
 var w=Math.max.apply(null,xs)-Math.min.apply(null,xs)||1,h=Math.max.apply(null,ys)-Math.min.apply(null,ys)||1;
 res=res.map(function(p){return{x:p.x/w,y:p.y/h}});
 cx=0;cy=0;res.forEach(function(p){cx+=p.x;cy+=p.y});cx/=N;cy/=N;
 return res.map(function(p){return{x:p.x-cx,y:p.y-cy}})}
function dishHwPts(strokes){var pts=[];strokes.forEach(function(st){for(var i=0;i<st.length;i++)pts.push(st[i])});return pts}
function dishImgHtml(d){
 if(!d||!d.img)return "";
 if(!safeQr(d.img))return dishImgMissingHtml("图片已失效/外链未显示，请重新上传");
 return '<img src="'+esc(safeQr(d.img))+'" alt="'+esc(d.name)
  +'" style="width:100%;height:86px;object-fit:cover;border-radius:12px;margin-bottom:8px"'
  +' onerror="this.style.display=\'none\';var n=this.nextElementSibling;if(n)n.style.display=\'flex\'">'
  +dishImgMissingHtml("图片文件丢失，请重新上传").replace('style="display:flex','style="display:none')}
function dishImgMissingHtml(txt){
 return '<span class="dish-img-missing" style="display:flex;align-items:center;justify-content:center;height:86px;border:1.5px dashed #c93b32;border-radius:12px;margin-bottom:8px;color:#c93b32;font-weight:700;background:#fff5f5">'
  +esc(txt)+'</span>'}
function dishPyMatch(d,q){
 q=String(q||"").trim().toLowerCase();if(!q)return true;
 if(d.name.indexOf(q)>=0||d.name.toLowerCase().indexOf(q)>=0)return true;
 if(d.barcode&&String(d.barcode).toLowerCase().indexOf(q)>=0)return true;
 if(!/^[a-z]+$/.test(q))return false;
 try{
  var full=(typeof pyOf==="function")?pyOf(d.name):"";
  var ini=(typeof pyInitials==="function")?pyInitials(d.name):"";
  return ini.indexOf(q)>=0||full.indexOf(q)>=0;
 }catch(e){return false}}
function dishSearchUnitHtml(ctx,q,inputHtml,extraHtml){
 var kbOpen=!!window._dishKbOpen[ctx];
 var inp=String(inputHtml||"").replace("<input ","<input onpointerdown=\"dishKbShow('"+ctx+"')\" ");
 var extra=String(extraHtml||"").replace("<button ","<button onpointerdown=\"dishKbShow('"+ctx+"')\" ");
 return '<div class="dish-search-unit"><div class="dsu-row">'+inp+extra
  +'<button type="button" class="btn dsu-hw-btn" data-dish-kb="'+ctx+'">'+(kbOpen?"收起键盘":"⌨ 键盘")+'</button>'
  +'<button type="button" class="btn dsu-hw-btn" data-dish-hw="toggle" data-ctx="'+ctx+'">✍ 手写</button></div>'
  +'<div data-kb-pad="'+ctx+'" style="display:'+(kbOpen?"block":"none")+'">'+dishAlphaKbHtml(ctx,q)+'</div>'
  +'<div class="dish-hw-pad" data-hw-pad="'+ctx+'" style="display:'+(window._dishHwOpen?"block":"none")+'">'
  +'<canvas data-hw-canvas="'+ctx+'" width="900" height="300" aria-label="手写字母找菜"></canvas>'
  +'<div class="dsu-hw-bar"><b>手写字母找菜</b><span class="muted">写完自动识别，如 S、Z</span><span class="grow"></span>'
  +'<button type="button" class="btn" data-dish-hw="recognize" data-ctx="'+ctx+'">识别</button>'
  +'<button type="button" class="btn" data-dish-hw="clearpad" data-ctx="'+ctx+'">重写</button></div></div></div>'}
function missingDishImages(){
 var key=(S.dishes||[]).map(function(d){return d.id+"|"+(d.img||"")}).join(";");
 var c=window._missingImgCache;
 if(c&&c.key===key&&Date.now()-c.at<60000)return c.list;
 var list=[];
 (S.dishes||[]).forEach(function(d){
  if(!d.img)return;
  if(!safeQr(d.img)){list.push({name:d.name,why:"外链/失效图片，点菜页不显示"});return}
  var m=/^dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))$/.exec(d.img);
  if(m&&window.dscjDb&&window.dscjDb.imageData){
   var has=null;try{has=window.dscjDb.imageData(m[1])}catch(e){}
   if(!has)list.push({name:d.name,why:"本机图片文件丢失"})}});
 window._missingImgCache={key:key,at:Date.now(),list:list};
 return list}
function missingDishImagesHtml(){
 var list=missingDishImages();
 if(!list.length)return "";
 return '<div id="missingImgBox" style="border:1.5px solid #c93b32;background:#fff5f5;border-radius:12px;padding:10px 14px;margin-bottom:10px">'
  +'<b style="color:#c93b32">⚠ '+list.length+' 道菜图片丢失/失效，点菜页已显示占位提示，请重新上传：</b>'
  +list.map(function(x){return '<div>'+esc(x.name)+'（'+esc(x.why)+'）</div>'}).join("")+'</div>'}
