 }else hide()});
document.addEventListener("pointermove",function(e){
 if(lp&&e.pointerId===lp.id&&
    Math.abs(e.clientX-lp.x)+Math.abs(e.clientY-lp.y)>10){
  clearTimeout(lp.timer);lp=null;if(longShown)hide()}},{passive:true});
function lpEnd(e){
 if(!lp||e.pointerId!==lp.id)return;
 clearTimeout(lp.timer);
 if(longShown){suppressClickUntil=Date.now()+350;
  var a=lp.anchor,c=lp.ctrl;
  hideT=setTimeout(function(){hide();restoreTitle(c);restoreTitle(a)},1600)}
 lp=null}
document.addEventListener("pointerup",lpEnd);
document.addEventListener("pointercancel",lpEnd);
document.addEventListener("click",function(e){
 if(Date.now()<suppressClickUntil){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener("contextmenu",function(e){
 if(longShown)e.preventDefault()});
document.addEventListener("focusin",function(e){
 var el=e.target;
 if(!el.matches||!el.matches(SEL)||el.closest(EXCL))return;
 var ok=false;try{ok=el.matches(":focus-visible")}catch(_e){}
 if(ok)schedule(el,el,300)});
document.addEventListener("focusout",function(){hide()});
document.addEventListener("keydown",function(e){
 if(e.key==="Escape")hide()});
document.addEventListener("scroll",function(){hide()},{capture:true,passive:true});
window.addEventListener("wheel",function(){hide()},{passive:true});
window.addEventListener("resize",function(){hide()});
/* 重渲染锚点消失 / 置顶菜单或抖动态出现时隐藏 */
new MutationObserver(function(){
 if(!curAnchor)return;
 var pin=document.getElementById("menuPinPop");
 if(!curAnchor.isConnected||document.body.classList.contains("jiggle-on")||
    (pin&&pin.classList.contains("show")))hide();
}).observe(document.body,{childList:true,subtree:true,attributes:true,
 attributeFilter:["class"]});
/* 审计与截图钩子 */
window.__dscjTipResolve=function(el){return resolve(el,el)};
window.__dscjTipShow=function(el){stripTitle(el);show(el,el)};
window.__dscjTipHide=hide;
window.__dscjTipAudit=function(root){
 root=root||document;
 var seen=new Set(),rows=[];
 root.querySelectorAll(SEL).forEach(function(el){
  if(el.closest(EXCL))return;
  var lab=el.closest("label.switch,label.f");
  var ctrl=lab?(lab.querySelector("input,select,textarea,button")||lab):el;
  if(seen.has(ctrl))return;seen.add(ctrl);
  var r=ctrl.getBoundingClientRect();
  if(!r.width&&!r.height)return; /* 只审当前可见 */
  var res=resolve(ctrl,lab&&lab.classList.contains("switch")?lab:ctrl);
  rows.push({label:res.label,zh:res.zh,scope:res.scope,key:res.key,
   tier:res.tier,generic:res.generic,text:res.text})});
 var tiers={A:0,B:0,C:0,D:0};
 rows.forEach(function(r){tiers[r.tier]++});
 return{view:(typeof view!=="undefined"?view:""),lang:lang(),total:rows.length,
  tiers:tiers,
  uncovered:rows.filter(function(r){return r.tier==="D"}),
  generic:rows.filter(function(r){return r.generic}),
  tooLong:rows.filter(function(r){return r.text.length>90}),
  residualZh:lang()==="zh"||lang()==="tw"?[]:
   rows.filter(function(r){return /[\u4e00-\u9fff]/.test(r.text)}),
  rows:rows}};
})();

function vBakery(){
 var b=ensureBakery();
 var todayRes=b.reservations.filter(function(r){
  return r.pickupDate===localToday()&&r.status!=="已取消"});
 var waiting=b.reservations.filter(function(r){
  return r.status==="待制作"||r.status==="制作中"||r.status==="待取货"});
 var warn=b.batches.filter(function(x){
  return bakeryExpireState(x)[0].indexOf("临期")===0
   ||bakeryExpireState(x)[0]==="已过期"});
 var h='<div class="sec-title"><b>烘焙中心</b></div>';
 h+='<div class="kpi">'
  +'<div class="card"><div class="l">今日蛋糕预订</div><div class="v">'+todayRes.length+' 单</div></div>'
  +'<div class="card"><div class="l">待制作 / 待取货</div><div class="v">'+waiting.length+' 单</div></div>'
  +'<div class="card"><div class="l">现烤批次</div><div class="v">'+b.batches.length+' 批</div></div>'
  +'<div class="card"><div class="l">保质期预警</div><div class="v"'
  +(warn.length?' style="color:#c93b32"':"")+'>'+warn.length+' 批</div></div></div>';
 /* 蛋糕预订 + 牌子蜡烛糖冰 */
 h+='<div class="card" id="bakeryCakeCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:19px">蛋糕预订（牌子 · 蜡烛 · 糖 · 冰）</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>客户姓名</span><input id="bk-customer" aria-label="客户姓名" placeholder="客户姓名"></label>'
  +'<label class="f"><span>客户电话</span><input id="bk-phone" type="tel" aria-label="客户电话" placeholder="手机号"></label>'
  +'<label class="f"><span>蛋糕</span><select id="bk-cake" aria-label="蛋糕">'
  +b.cakes.map(function(c){return '<option value="'+esc(c.name)+'">'
     +esc(c.name)+" · "+esc(c.sizes)+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>尺寸</span><select id="bk-size" aria-label="蛋糕尺寸">'
  +["6寸","8寸","10寸","12寸","双层"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>口味</span><select id="bk-flavor" aria-label="蛋糕口味">'
  +["原味奶油","芒果","草莓","巧克力","抹茶","榴莲","低糖"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>牌子文字（生日牌）</span><input id="bk-plaque" aria-label="牌子文字" placeholder="如 生日快乐"></label>'
  +'<label class="f"><span>蜡烛</span><select id="bk-candle" aria-label="蜡烛">'
  +["数字蜡烛","普通蜡烛 5 支","普通蜡烛 10 支","不要蜡烛"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>糖包（包）</span><input id="bk-sugar" type="number" min="0" aria-label="糖包数量" value="'
  +b.accessories.sugar+'"></label>'
  +'<label class="f"><span>冰袋（个）</span><input id="bk-ice" type="number" min="0" aria-label="冰袋数量" value="'
  +b.accessories.ice+'"></label>'
  +'<label class="f"><span>取货日期</span><input id="bk-date" type="date" aria-label="取货日期" value="'
  +localToday()+'"></label>'
  +'<label class="f"><span>取货时间</span><input id="bk-time" type="time" aria-label="取货时间" value="17:00"></label>'
  +'<label class="f"><span>金额（元）</span><input id="bk-amount" type="number" min="0" aria-label="蛋糕金额" value="128"></label>'
   +'<label class="f"><span>订金已收（元）</span><input id="bk-deposit" type="number" min="0" aria-label="蛋糕订金" value="0"></label>'
  +'<label class="f"><span>备注</span><input id="bk-note" aria-label="蛋糕备注" placeholder="少糖 / 写字 / 配送"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="bakery-cake-add">新增蛋糕预订</button></div>'
  +(b.reservations.length?'<div style="margin-top:16px">'
    +b.reservations.slice().sort(function(a,c){
       return (a.pickupDate+a.pickupTime)<(c.pickupDate+c.pickupTime)?-1:1})
     .map(function(r){
      return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b>'+esc(r.cake)+' '+esc(r.size)+' · '+esc(r.flavor)+'</b>'
       +' <span class="badge '+(r.status==="已取货"?"b-free":r.status==="已取消"?"b-off":"b-busy")+'">'
       +esc(r.status)+'</span><br><span class="muted">'
       +esc(r.customer)+' '+esc(maskPhone(r.phone))+' · 取货 '+esc(r.pickupDate)+' '+esc(r.pickupTime)
       +' · '+money(r.amount)
       +(r.plaque?' · 牌子「'+esc(r.plaque)+'」':"")
       +' · 蜡烛 '+esc(r.candle)+' · 糖包 '+r.sugar+' · 冰袋 '+r.ice
       +(r.note?" · "+esc(r.note):"")
        +' · 订金 '+money(r.deposit||0)+' · 尾款 '+money(Math.max(0,(r.amount||0)-(r.deposit||0)))
        +(r.tailInCart?"（已入收银）":"")+'</span></span>'
        +(r.status!=="已取货"&&r.status!=="已取消"&&Math.max(0,(r.amount||0)-(r.deposit||0))>0&&!r.tailInCart
          ?'<button class="btn" data-mact="bakery-tail" data-id="'+r.id+'">尾款入收银</button>':"")
       +(r.status!=="已取货"&&r.status!=="已取消"
         ?'<button class="btn" data-act="bakery-cake-next" data-id="'+r.id+'">'
          +(r.status==="待制作"?"开始制作":r.status==="制作中"?"制作完成":"确认取货")
          +'</button><button class="mini red" data-act="bakery-cake-cancel" data-id="'
          +r.id+'">取消</button>':"")
       +'</div>'}).join("")+'</div>'
    :'<p class="muted">暂无蛋糕预订</p>')
  +'</div>';
 /* 现烤出炉 + 保质期 */
 h+='<div class="card" id="bakeryBakeCard"><h3 style="font-size:19px">现烤出炉 · 保质期</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>产品</span><input id="bk-bake-item" aria-label="现烤产品" placeholder="如 现烤吐司 / 牛角包"></label>'
  +'<label class="f"><span>数量</span><input id="bk-bake-qty" type="number" min="1" aria-label="出炉数量" value="20"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="bk-bake-days" type="number" min="0" step="0.5" aria-label="保质期天数" value="3"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="bakery-bake-add">现烤出炉登记</button>'
  +'<span class="muted">出炉时间按现在记，到期自动算，临期 6 小时预警。</span></div>'
  +(b.batches.length?'<div style="margin-top:16px">'
    +b.batches.slice().sort(function(a,c){
       return String(a.expireAt)<String(c.expireAt)?-1:1})
     .map(function(x){
      var st=bakeryExpireState(x);
      return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b>'+esc(x.item)+' × '+x.qty+'</b> '
       +'<span class="badge '+st[1]+'">'+st[0]+'</span><br>'
       +'<span class="muted">出炉 '+esc(x.bakedAt)+' · 到期 '+esc(x.expireAt)
       +' · 保质期 '+x.shelfDays+' 天</span></span>'
       +(x.status!=="已售完"
         ?'<button class="btn" data-act="bakery-batch-sold" data-id="'+x.id+'">已售完</button>'
          +'<button class="mini red" data-act="bakery-batch-del" data-id="'+x.id+'">下架</button>'
         :"")
       +'</div>'}).join("")+'</div>'
    :'<p class="muted">暂无出炉批次，烤好一炉点上面登记。</p>')
  +'</div>';
 /* 切片称重 */
 h+='<div class="card" id="bakerySliceCard"><h3 style="font-size:19px">切片称重</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>产品</span><select id="bk-slice-item" aria-label="切片产品">'
  +b.cakes.map(function(c){return '<option value="'+esc(c.name)+'">'
     +esc(c.name)+"</option>"}).join("")
  +'<option>切片蛋糕</option><option>现烤吐司切片</option></select></label>'
  +'<label class="f"><span>单价（元/斤）</span><input id="bk-slice-price" type="number" min="0" step="0.1" aria-label="切片单价" value="68"></label>'
  +'<label class="f"><span>重量（斤）</span><input id="bk-slice-weight" type="number" min="0" step="0.05" aria-label="切片重量" value="0.5"></label>'
  +'<label class="f"><span>切片数</span><input id="bk-slice-count" type="number" min="1" aria-label="切片数" value="4"></label>'
  +'</div><div class="row">'
  +[0.5,1,1.5,2].map(function(w){
     return '<button class="btn" data-act="bakery-slice-weight" data-v="'+w+'">'+w+' 斤</button>'}).join("")
  +'<span class="grow"></span><span>称重金额 <b class="money" id="bk-slice-total" style="font-size:22px">'
  +money(34)+'</b></span></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="bakery-slice-add">切片称重加入收银</button>'
  +'<span class="muted">到烘焙收银结账</span></div></div>';
 /* 蛋糕价目 */
 h+='<div class="card"><h3>蛋糕价目 · 保质期</h3>'
  +b.cakes.map(function(c){
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(c.name)+'</b> <span class="muted">'+esc(c.sizes)
      +' · 保质期 '+c.shelfDays+' 天</span></span>'
      +'<span class="money">'+money(c.price)+' 起</span></div>'}).join("")
  +'<div class="cols" style="margin-top:14px">'
  +'<label class="f"><span>新蛋糕名</span><input id="bk-new-cake" aria-label="新蛋糕名" placeholder="如 榴莲千层"></label>'
  +'<label class="f"><span>规格价格</span><input id="bk-new-sizes" aria-label="新蛋糕规格" placeholder="6寸 168 / 8寸 208"></label>'
  +'<label class="f"><span>起价（元）</span><input id="bk-new-price" type="number" min="0" aria-label="新蛋糕起价" value="168"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="bk-new-days" type="number" min="0" step="0.5" aria-label="新蛋糕保质期" value="2"></label></div>'
  +'<button class="btn" data-act="bakery-cake-menu-add">添加蛋糕到价目</button></div>';
 return h}
/* 桌台卡进入方式：默认双击进入（单击只选中），桌台设置可改单击进入 */
function tableClickMode(){return (S.settings&&S.settings.tableClickMode)==="single"?"single":"double"}
function enterTable(tb){
 if(!tb)return;selTableId=tb.id;expandedTableId="";lastTableClick={id:"",at:0};
 if(tb.locked||(tb.link&&tableById(tb.link)&&tableById(tb.link).locked)){
  toast(tb.name+" 已锁台，先点工具栏「锁台」解锁");render();return}
 if(tb.link){curTable=tb.link;render();return}
 if(tb.status==="busy"){curTable=tb.id;render()}
 else if(tb.status==="reserved"||todayResOfTable(tb.name).length)
  reservedInfoModal(tb,null);
 else openTableModal(tb)}
