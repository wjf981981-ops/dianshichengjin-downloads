/* ---------- 隔离：他业态入口只藏不删 ---------- */
var BF_HIDE_VIEWS=["fast","bakery"];
var BF_HIDE_RE=/快餐|叫号取餐|取餐号|奶茶|珍珠|椰果|芋圆|奶盖|咖啡|拿铁|美式|零售|称重条码|扫码入单|烘焙|面包蛋糕|存酒|开瓶费|串类|烧烤/;
var BF_CATS=["涮肉","海鲜水产","丸滑","菌菇蔬菜","豆制品","主食小吃","饮品甜品","套餐"];
var BF_OTHER_CATS=["经典奶茶","鲜果茶","纯茶","奶盖茶","冰淇淋","小吃",
 "经典咖啡","奶咖","特调咖啡","非咖啡","轻食甜品","咖啡套餐",
 "饮料酒水","零食糖果","方便食品","熟食便当","面包甜品","冷藏冷冻","日用百货","称重生鲜",
 "烘焙","面包蛋糕","零售","串类","人气套餐","炸鸡小食","披萨意面","儿童餐","加购小食"];
var BF_CN_CATS=["招牌菜","热菜","素菜","凉菜","汤类","主食","甜品饮品","酒水","锅底","蘸料"];
function bfCatHidden(cat){
 if(BF_OTHER_CATS.indexOf(cat)>=0)return true;
 if(S.buffetSeeded&&BF_CN_CATS.indexOf(cat)>=0)return true;
 return false}
function bfHideEl(el){if(el&&el.style.display!=="none"){el.style.display="none";
 el.setAttribute("data-bf-hidden","1")}}
function bfIsolate(){
 if(!bfOn())return;
 if(BF_HIDE_VIEWS.indexOf(view)>=0){view="biz";curTable=null;render();return}
 document.querySelectorAll('[data-act="go"]').forEach(function(b){
  if(BF_HIDE_VIEWS.indexOf(b.getAttribute("data-v")||"")>=0)bfHideEl(b)});
 if(view==="store"){
  document.querySelectorAll("#view .card").forEach(function(card){
   var h=card.querySelector("h3");
   var head=h?h.textContent:card.textContent.slice(0,30);
   if(BF_HIDE_RE.test(head)
    &&!/菜品|桌台|会员|店名|日结|结账|临时|经营|证件|市别|区域|套餐/.test(head))
    bfHideEl(card)})}
}
var _globalSearchIndex=window.globalSearchIndex;
if(typeof _globalSearchIndex==="function")
 window.globalSearchIndex=function(){
  var idx=_globalSearchIndex.apply(this,arguments);
  if(!bfOn())return idx;
  return idx.filter(function(x){
   if(BF_HIDE_VIEWS.indexOf(x.v)>=0)return false;
   var s=(x.name||"")+" "+(x.sub||"");
   if(/等位|预订|锅底|自助|套餐|蘸料/.test(s))return true;
   if(BF_HIDE_RE.test(s))return false;
   return true})};

/* ---------- 种子分类菜品一键套用（只补缺失，不覆盖商家数据） ---------- */
var BF_SEED=[
 ["涮肉",[["肥牛卷",38],["羊肉卷",36],["五花肉片",28],["乌鸡卷",32],["毛肚",42],["鸭肠",32]]],
 ["海鲜水产",[["虾滑",36],["基围虾",48],["鱿鱼须",32],["巴沙鱼片",28]]],
 ["丸滑",[["牛肉丸",26],["鱼丸",22],["蟹柳",24],["午餐肉",22]]],
 ["菌菇蔬菜",[["菌菇拼盘",28],["蔬菜拼盘",22],["娃娃菜",12],["土豆片",10],["藕片",12],["金针菇",14]]],
 ["豆制品",[["老豆腐",10],["油豆皮",12],["腐竹",14],["冻豆腐",10]]],
 ["主食小吃",[["手工面",12],["年糕",12],["小酥肉",26],["红糖糍粑",18]]],
 ["饮品甜品",[["酸梅汤",12],["鲜榨橙汁",18],["冰粉",10],["水果拼盘",22]]]];
function bfSeedPlan(){
 var newCats=[],newDishes=[];
 BF_SEED.forEach(function(sc,ci){
  if(S.cats.indexOf(sc[0])<0)newCats.push(sc[0]);
  sc[1].forEach(function(sd,di){
   var id="bf-seed-"+ci+"-"+di;
   var exists=S.dishes.some(function(x){return x.id===id
    ||(x.name===sd[0]&&x.cat===sc[0])});
   if(!exists)newDishes.push({id:id,name:sd[0],cat:sc[0],price:sd[1]})})});
 return{newCats:newCats,newDishes:newDishes}}
function bfSeedOpen(){
 var p=bfSeedPlan();
 showModal("<h2>一键套用自助/火锅分类</h2>"
  +'<div class="card"><div>分类：'+BF_SEED.map(function(x){return x[0]}).join(" / ")+'</div>'
  +'<div style="margin-top:8px">将新增分类 <b>'+p.newCats.length+'</b> 个、菜品 <b>'
  +p.newDishes.length+'</b> 道（示例价，可在店面设置改；支持整份/半份加菜）。</div>'
  +'<div class="muted" style="margin-top:8px">只补缺失：商家已有的分类、菜品、价格一律不覆盖、不删除；'
  +'套用后点菜页只显示自助/火锅分类，其他业态数据保留不删。</div></div>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-bf-act="seed-apply">'
  +(p.newCats.length||p.newDishes.length?"套用":"已套用，补齐缺失")+'</button></div>',true)}
function bfSeedApply(){
 var p=bfSeedPlan();
 p.newCats.forEach(function(c){S.cats.push(c)});
 p.newDishes.forEach(function(d){
  S.dishes.push({id:d.id,name:d.name,cat:d.cat,price:d.price,
   member:Math.max(0,bfR2(d.price*0.9)),cost:Math.round(d.price*0.45*10)/10,
   soldout:false,stock:99})});
 S.buffetSeeded=true;
 if(typeof catF!=="undefined")catF="";
 save();closeModal();render();
 toast("自助/火锅分类已套用：新增分类 "+p.newCats.length+"、菜品 "+p.newDishes.length)}

/* ---------- 服务呼叫（与原自助面板共用 t.buffetSvc，火锅同样可用） ---------- */
var BF_CALLS=["加汤加水","换骨碟","撤空盘","补蘸料","补餐具","补纸巾",
 "桌面清理","打包盒","叫服务员","儿童座椅","围裙","生日服务","帮忙拍照"];
var BF_CARE=["热毛巾","围裙","发绳","眼镜布","手机袋","儿童座椅","儿童餐具","老人关怀","孕妇关怀","生日客人"];
var BF_WAIT_CARE=["小吃饮料","美甲","棋牌充电","儿童区","等位热毛巾"];
function bfCall(t,name){
 if(!t)return false;
 var svc=bfSvc(t);
 if(svc.some(function(r){return !r.done&&r.name===name})){
  toast(name+" 已在待办里，服务员马上来");return false}
 svc.push({id:uid("svc"),name:name,at:nowT(),ts:Date.now(),done:false});
 if(typeof log==="function")log("服务呼叫",tableLabel(t)+" "+name);
 save();render();toast("已呼叫："+name+"（本机登记，服务铃未接通）");
 return true}
function bfSvcDone(tid,id){
 var t=(S.tables||[]).filter(function(x){return x.id===tid})[0];
 if(!t)return;
 var r=bfSvc(t).filter(function(x){return x.id===id})[0];
 if(r&&!r.done){r.done=true;r.doneAt=nowT();r.doneTs=Date.now();
  if(typeof log==="function")log("服务完成",tableLabel(t)+" "+r.name)}
 save();render()}

/* ---------- 等位：分桌型 / 预计等待 / 叫号过号 / 入座直达开台 ---------- */
function bfWaitAhead(q){
 return bfWaitList().filter(function(x){
  return x.status==="waiting"&&x.num<q.num
   &&bfWaitSize(x.people)===bfWaitSize(q.people)}).length}
function bfWaitEta(q){
 if(q.status==="called")return 0;
 return bfWaitAhead(q)*bfCfg().waitAvgMin}
function bfWaitCall(id){
 var q=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
 if(!q)return;
 q.status="called";q.alerted=true;q.calledAt=Date.now();
 q.bfCalledCount=(q.bfCalledCount||0)+1;
 if(typeof announce==="function")
  announce("call","请 "+q.num+" 号 "+q.name+" 入座");
 if(typeof log==="function")log("等位叫号",q.num+"号 "+q.name);
 save();render();toast("已叫 "+q.num+" 号 "+q.name+"（叫号器未验证，走系统语音）")}
function bfWaitPass(id){
 var q=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
 if(!q)return;
 q.status="waiting";q.bfPassed=(q.bfPassed||0)+1;q.bfPassedAt=nowT();
 if(typeof log==="function")log("等位过号顺延",q.num+"号 "+q.name);
 save();render();toast(q.num+" 号过号，已顺延保留号码")}
function bfWaitSeat(id){
 var q=(S.waitCall||[]).filter(function(x){return x.id===id})[0];
 if(!q)return null;
 var people=parseInt(q.people,10)||2;
 var free=(S.tables||[]).filter(function(t){return t.status==="free"});
 var t=free.filter(function(x){return (x.seats||0)>=people})[0]||free[0];
 if(!t){toast("暂无空桌，等翻台再入座");return null}
 t.status="busy";t.order=[];t.people=people;t.waiter=t.waiter||"";
 t.deposit=0;t.paidAt="";t.prebillAt="";t.prebillSig="";
 t.openedAt=nowT();t.openedAtISO=new Date().toISOString();
 t.buffetCare=[];t.buffetSvc=[];t.buffetPatrol=[];t.buffetRating="";
 t.bfHeads={adult:people,child:0,senior:0,free:0};
 t.bfPlan={type:bfIsBuffet()?"head":"single",pkgId:"",qty:1};
 t.bfBase=null;t.bfRounds=[];
 q.status="seated";q.bfSeatedTable=t.name;q.bfSeatedAt=nowT();
 if(typeof syncPerPersonFees==="function")syncPerPersonFees(t);
 bfSyncTable(t);
 curTable=t.id;view="biz";
 if(typeof log==="function")log("等位入座",q.num+"号 "+q.name+" → "+t.name);
 save();render();
 toast(q.num+" 号 "+q.name+" 已入座 "+t.name+"（"+people+"人）");
 return t}
function bfWaitBoardHtml(){
 var list=bfWaitList().slice().sort(function(a,b){
  return ((a.bfPassed?1:0)-(b.bfPassed?1:0))||a.num-b.num});
 var pend=bfAllPending();
 var h='<div class="card bf-board"><div class="row" style="align-items:center;flex-wrap:wrap;gap:8px">'
  +'<b style="font-size:17px">'+(bfIsBuffet()?"自助餐":"火锅")+' · 等位与服务</b>'
  +'<span class="badge b-res">等位 '+list.length+' 组</span>'
  +'<span class="badge '+(pend.length?"b-busy":"b-free")+'">服务待办 '+pend.length+' 件</span>'
  +'<span class="badge b-busy">服务铃未接通 · 等位短信未接通</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="wait-open">等位取号</button>'
  +'<button class="btn big" data-bf-act="return-open">退单 · 输单号</button>'
  +'<button class="btn big" data-bf-act="seed-open">一键套用分类</button></div>';
 if(list.length)h+='<div style="margin-top:10px">'+list.map(function(q){
   var eta=bfWaitEta(q);
   return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:center;flex-wrap:wrap;gap:8px">'
    +'<b style="font-size:18px">'+q.num+' 号</b><span>'+esc(q.name||"客人")+' · '
    +(q.people||2)+'人 · '+bfWaitSize(q.people)
    +(q.phone?' · '+esc(maskPhone(q.phone)):"")+'</span>'
    +(q.status==="called"?'<span class="badge b-busy">已叫号</span>'
      :'<span class="muted">前面 '+bfWaitAhead(q)+' 组 · 预计约 '+eta+' 分钟</span>')
    +(q.bfPassed?'<span class="badge b-res">过号顺延 '+q.bfPassed+' 次</span>':"")
    +'<span class="grow"></span>'
    +'<button class="btn" data-bf-act="wait-call" data-id="'+q.id+'">叫号</button>'
    +'<button class="btn" data-bf-act="wait-pass" data-id="'+q.id+'">过号顺延</button>'
    +'<button class="btn pri" data-bf-act="wait-seat" data-id="'+q.id+'">入座开台</button>'
    +'</div>'}).join("")+'</div>';
 else h+='<div class="muted" style="margin-top:8px">暂无等位客人</div>';
 if(pend.length)h+='<div style="margin-top:10px"><b>全桌服务待办</b>'
  +pend.map(function(x){
   var waitMin=Math.max(0,Math.floor((Date.now()-(x.r.ts||Date.now()))/60000));
   return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line);align-items:center">'
    +'<span class="grow"><b>'+esc(tableLabel(x.t))+'</b> · '+esc(x.r.name)
    +' <span class="muted">'+esc(x.r.at||"")+' 呼叫 · 已等 '+waitMin+' 分钟</span>'
    +(waitMin>=bfCfg().svcWarnMin?' <span class="badge" style="background:#fee4e2;color:#b42318">超时</span>':"")
    +'</span><button class="btn pri" data-bf-act="svc-done" data-tid="'+x.t.id
    +'" data-id="'+x.r.id+'">完成</button></div>'}).join("")+'</div>';
 h+='<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><span class="muted">等位区服务</span>'
  +BF_WAIT_CARE.map(function(n){
   var on=(S.buffetWaitCare||[]).indexOf(n)>=0;
   return '<button class="btn'+(on?" pri":"")+'" data-bf-act="wait-care" data-n="'+n+'">'
    +(on?"✓ ":"")+n+'</button>'}).join("")+'</div></div>';
 return h}

/* ---------- 加菜：整份/半份 + 轮次 ---------- */
var _bfHalf=false,_bfAddQ="";
function bfAddDishes(){
 var q=_bfAddQ.trim();
 return (S.dishes||[]).filter(function(d){
  if(bfCatHidden(d.cat))return false;
  if(q&&d.name.indexOf(q)<0)return false;
  return true}).slice(0,24)}
function bfAddDish(t,dishId,half){
 var d=dishById(dishId);if(!d||!t)return;
 if(d.soldout){toast(d.name+" 已沽清");return}
 var price=half?bfR2(d.price/2):d.price;
 var name=d.name+(half?"（半份）":"");
 var ex=t.order.filter(function(i){
  return i.dishId===d.id&&i.name===name&&i.status==="new"&&i.price===price})[0];
 if(ex)ex.qty++;
 else t.order.push({key:uid("i"),dishId:d.id,name:name,price:price,
  basePrice:d.price,qty:1,note:"加菜"+(half?" · 半份":""),status:"new",
  weight:0,bfAdd:true,bfHalf:!!half});
 save();render();toast(name+" "+money(price)+" 已加入，点送单下厨")}
window.bfAddInput=function(v){
 _bfAddQ=String(v||"");
 var box=document.getElementById("bfAddRes");
 if(box)box.innerHTML=bfAddListHtml()};
function bfAddListHtml(){
 var list=bfAddDishes();
 if(!list.length)return '<span class="muted">没找到菜品，先一键套用分类或去店面设置加菜</span>';
 return list.map(function(d){
  return '<button class="btn bf-add-btn" data-bf-act="add-dish" data-id="'+d.id+'"'
   +(d.soldout?" disabled":"")+'>'+esc(d.name)+' '
   +money(_bfHalf?bfR2(d.price/2):d.price)
   +(d.soldout?" · 已沽清":"")+'</button>'}).join("")}

