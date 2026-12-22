function handleThemeUiAct(act,el,id,ctx,t,e){
 switch(act){
 case "habit-prepay":{
   var hb1=ensureHabits();hb1.prepay=!hb1.prepay;save();render();
   toast(hb1.prepay?"先付费已开：先结账再出餐":"已改后付费");break}
 case "habit-bell":{
   var hb2=ensureHabits();hb2.bellCount++;hb2.lastBell=nowT();
   try{var AC=window.AudioContext||window.webkitAudioContext;
    if(AC){var ctx=new AC(),o=ctx.createOscillator(),g=ctx.createGain();
     o.frequency.value=1568;o.connect(g);g.connect(ctx.destination);
     g.gain.setValueAtTime(0.25,ctx.currentTime);
     g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.9);
     o.start();o.stop(ctx.currentTime+0.9)}}catch(e){}
   log("服务铃","呼叫服务员 第 "+hb2.bellCount+" 次");
   save();render();toast("🔔 服务铃：服务员马上到");break}
 case "habit-ticket-issue":{
   var hb3=ensureHabits();
   if(!S.fastCart.length){toast("订单是空的，先选餐再发行餐券");break}
   var tAmt=orderTotal(S.fastCart);
   var tCode="食券-"+String(hb3.tickets.length+1).padStart(3,"0");
   hb3.tickets.unshift({id:uid("tk"),code:tCode,amount:tAmt,
    status:"未使用",time:nowT(),
    items:S.fastCart.map(function(i){return i.name+"×"+i.qty}).join("、")});
   S.fastCart=[];log("餐券",tCode+" "+money(tAmt));
   save();render();toast("餐券 "+tCode+" 已发行 "+money(tAmt));break}
 case "habit-ticket-redeem":{
   var tk=ensureHabits().tickets.filter(function(t){return t.id===id})[0];
   if(tk){tk.status="已核销";log("餐券核销",tk.code+" "+money(tk.amount));
    save();render();toast(tk.code+" 已核销，出餐")}break}
 case "habit-tax":{
   var hb4=ensureHabits();
   var rateEl=document.getElementById("habit-tax-rate");
   hb4.taxRate=parseFloat(rateEl?rateEl.value:hb4.taxRate)||0;
   S.fastCart=S.fastCart.filter(function(i){
    return i.name.indexOf("税费")!==0});
   var taxAmt=Math.round(habitBaseTotal()*hb4.taxRate)/100;
   if(taxAmt>0)S.fastCart.push({key:uid("i"),dishId:"",
    name:"税费 Tax "+hb4.taxRate+"%",price:taxAmt,qty:1,note:"",status:"new"});
   save();render();toast("税费 "+money(taxAmt)+" 已加入");break}
 case "habit-tip":{
   var hb5=ensureHabits();
   hb5.tipPct=parseInt(el.getAttribute("data-v"),10)||18;
   S.fastCart=S.fastCart.filter(function(i){
    return i.name.indexOf("小费")!==0});
   var tipAmt=Math.round(habitBaseTotal()*hb5.tipPct)/100;
   if(tipAmt>0)S.fastCart.push({key:uid("i"),dishId:"",
    name:"小费 Tip "+hb5.tipPct+"%",price:tipAmt,qty:1,note:"",status:"new"});
   save();render();toast("小费 "+hb5.tipPct+"% "+money(tipAmt)+" 已加入");break}
 case "habit-split":
   ensureHabits().splitN=parseInt(el.getAttribute("data-v"),10)||2;
   save();render();break;
 case "gift":{var _go=orderOf(ctx),_gi=_go.filter(function(i){return i.key===el.getAttribute("data-k")})[0];
   if(_gi&&!isGiftItem(_gi)){
    var _gAmt=Math.round((orderGiftTotal(_go)+(_gi.price||0)*(_gi.qty||0))*100)/100;
    var _gMsg=limitCheck("giftAmt",_gAmt,"赠菜");
    if(_gMsg){var _gk=_gi.key,_gctx=ctx;
     supAuthModal("赠菜超限",_gMsg+"。本单赠菜合计 "+money(_gAmt),
      function(){authLog("赠菜超限","本单赠菜合计 "+money(_gAmt));doGiftDish(_gctx,_gk)});
     break}}
   doGiftDish(ctx,el.getAttribute("data-k"));
   if(el.getAttribute("data-from")==="gift-list"){
    var _glb=document.querySelector('[data-act="gift-list"]');if(_glb)_glb.click()}
   break}
 case "gift-list":{if(!t)break;var gis=(t.order||[]).filter(function(i){return i.status!=="returned"
    &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee});
   var _giftSel=cartSelKeys(t);
   if(_giftSel.length){var _gis2=gis.filter(function(i){return _giftSel.indexOf(i.key)>=0});
    if(_gis2.length)gis=_gis2}
   if(!gis.length){toast("本桌没有可赠的菜");break}
   showModal("<h2>赠菜 · "+esc(tableLabel(t))+"</h2>"
    +'<p class="muted">'+(_giftSel.length?'已勾选：'+cartMixText(gis)+'。':'')
    +'待下单、已下单、已上菜都能赠菜，已下单赠菜后厨照做、账单不收费；已退菜不在这里</p>'
    +gis.map(function(i){return '<div class="row" style="padding:8px 0;border-bottom:1px solid #e5d9bd"><b class="grow">'+esc(i.name)+'</b><span class="muted">x'+i.qty+" · "+cartStateText(i)+'</span><span class="money">'+money(i.price*i.qty)+'</span><button class="btn" data-act="gift" data-from="gift-list" data-ctx="table" data-k="'+esc(i.key)+'">'+(isGiftItem(i)?"取消赠菜":"赠菜")+'</button></div>'}).join("")
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   break}
 case "retail-scan":{var _rs=$("#fastSearch");if(_rs){_rs.focus();_rs.select()}toast("扫码枪扫商品条码，或输条码回车");break}
 case "retail-weigh":{var _rw=$("#mo-ret-grams");if(_rw){_rw.focus();_rw.select();_rw.scrollIntoView({block:"center"})}else toast("先选称重商品");break}
 case "retail-bag":{var _bp=modeCfg().bagPrice==null?0.5:+modeCfg().bagPrice;
   moAddItem(S.fastCart,"购物袋",_bp,1,"购物袋");save();render();toast("购物袋 "+money(_bp)+" 已加入");break}
 case "retail-heat":{var _hi=S.fastCart.filter(function(i){return i.status!=="returned"&&i.name!=="购物袋"}).slice(-1)[0];
   if(!_hi){toast("先扫一件要加热的商品");break}
   if((_hi.note||"").indexOf("加热")<0)_hi.note=((_hi.note||"")+" 加热").trim();
   save();render();toast(_hi.name+" 已标记加热");break}
 case "retail-price":showModal("<h2>查价</h2>"
   +'<div class="row"><input id="retail-price-q" class="grow" placeholder="扫条码或输商品名">'
   +'<button class="btn pri big" data-act="retail-price-go">查价</button></div>'
   +'<div id="retail-price-r" style="margin-top:12px"></div>'
   +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>',true);
   {var _rp=$("#retail-price-q");if(_rp)_rp.focus()}break;
 case "retail-price-go":{var _q=(($("#retail-price-q")||{}).value||"").trim();
   var _d=S.dishes.filter(function(x){return x.barcode&&String(x.barcode)===_q})[0]
    ||S.dishes.filter(function(x){return x.name.indexOf(_q)>=0})[0];
   var _r=$("#retail-price-r");
   if(_r)_r.innerHTML=_d?'<div class="info-grid"><div><span>商品</span><b>'+esc(_d.name)+'</b></div>'
    +'<div><span>零售价</span><b>'+money(_d.price)+'</b></div>'
    +'<div><span>会员价</span><b>'+((_d.member||_d.memberPrice)?money(_d.member||_d.memberPrice):"—")+'</b></div>'
    +'<div><span>条码</span><b>'+esc(_d.barcode||"未绑")+'</b></div></div>'
    :'<p class="muted">没找到这个商品</p>';break}
 case "retail-reprint":{var _lb=(S.bills||[])[0];
   if(_lb)receiptModal(_lb);else toast("还没有已结账小票");break}
 case "verify-coupon":couponVerifyFromInput("checkout","手动输入");break;
 case "verify-coupon2":couponVerifyFromInput("marketing","手动输入");break;
case "groupbuy-sell":{ensureMemberCfg();ensureMarketingCfg();
if(!S.mktExtra)S.mktExtra={};
var gbT=S.coupons.filter(function(c){return c.id===$("#gb-coupon").value})[0];
var gbM=memberById($("#gb-member").value);
var gbPrice=parseFloat($("#gb-price").value)||0,gbFace=parseFloat($("#gb-face").value)||0;
S.mktExtra.gbCoupon=gbT?gbT.id:"";S.mktExtra.gbPrice=gbPrice;S.mktExtra.gbFace=gbFace;
if(!gbT||!gbM){toast("选团购券和会员");break}
var gbTpl=Object.assign({},gbT,{amount:gbFace,price:gbPrice,type:"团购券"});
if(!couponIssueLimited(gbT,[gbM],"团购活动",gbTpl)){toast("超限领或库存不足");break}
S.mktExtra.gbRevenue=(S.mktExtra.gbRevenue||0)+gbPrice;
S.mktExtra.gbOff=(S.mktExtra.gbOff||0)+Math.max(0,gbFace-gbPrice);
S.mktExtra.gbSold=(S.mktExtra.gbSold||0)+1;
memberLedger(gbM,"团购活动",gbPrice,0,gbT.name+" 实收"+money(gbPrice)+" 优惠"+money(Math.max(0,gbFace-gbPrice)));
log("团购活动",gbM.name+" "+gbT.name+" 实收"+money(gbPrice));
render();revealId("mktCouponOps");
toast("团购券已售：实收 "+money(gbPrice)+"，优惠 "+money(Math.max(0,gbFace-gbPrice)));break}
 case "theme-preset":S.theme.userColor20261219=1;S.theme.primary=el.getAttribute("data-p");S.theme.side=el.getAttribute("data-s");
   S.theme.bg=el.getAttribute("data-b");if(el.getAttribute("data-bd"))S.theme.border=el.getAttribute("data-bd");
   if(el.getAttribute("data-a"))S.theme.accent=el.getAttribute("data-a");
   applyTheme();save();render();toast("主题已切换并保存");break;
 case "theme-save":customSaveAll();break;
 case "theme-reset":{var keepEmoji={storeEmoji:S.theme.storeEmoji,moduleEmoji:S.theme.moduleEmoji,tableEmoji:S.theme.tableEmoji};
   S.theme={primary:"#a97c3f",accent:"#b98a45",side:"#141519",bg:"#F5EFE6",border:"#cdbb92",text:"#191b20",muted:"#7c7769",radius:20,fontsize:15,shape:"round",borderWidth:1,btnPad:9,uiFont:"songti",bgImage:"",bgOpacity:0.35,bgBlur:0,
    fontWeight:600,fontStyle:"normal",letterSpacing:0.01,fontEffect:"none",emojiEffect:"none",shineFx:true,glassStyle:"frost",glassBlur:18,glassAlpha:58,iconShape:"round",iconScale:100,glassBtn:true,glassIcon:true,
    hero:{bg:"#F5EFE6",fg:"#191b20",scale:100,w:100},today:{show:true,bg:"#F5EFE6",fg:"#7a5a24",scale:100,w:322},
    beigeFix20261219v2:1,userColor20261219:1,beigeBlocks20261219:1,tableColors20261219b:1,rainbowRestore20261219:1,colorWideBorder20261219:1,todayGold20261219:1,
    storeEmoji:keepEmoji.storeEmoji||"",moduleEmoji:keepEmoji.moduleEmoji||{},tableEmoji:keepEmoji.tableEmoji||{}};
   applyTheme();save();render();toast("已恢复默认主题");break}
 case "emoji-store":ensureCustomText();
   S.theme.storeEmoji=el.getAttribute("data-v")||"";
   applyTheme();applyBrand();save();render();
   toast(S.theme.storeEmoji?"店名表情已设为 "+S.theme.storeEmoji:"店名表情已去掉");break;
 case "emoji-store-custom":{ensureCustomText();
   var ec=($("#emoji-store-custom").value||"").trim();
   if(!ec){toast("先输入表情");break}
   S.theme.storeEmoji=ec;applyTheme();applyBrand();save();render();
   toast("店名表情已设为 "+ec);break}
 case "emoji-module":{ensureCustomText();
   var emv=$("#emoji-module").value;window._emojiModule=emv;
   var em=el.getAttribute("data-v")||"";
   if(em)S.theme.moduleEmoji[emv]=em;else delete S.theme.moduleEmoji[emv];
   save();render();toast(em?"模块表情已设为 "+em:"模块表情已去掉");break}
 case "emoji-module-custom":{ensureCustomText();
   var emv2=$("#emoji-module").value;window._emojiModule=emv2;
   var ec2=($("#emoji-module-custom").value||"").trim();
   if(!ec2){toast("先输入表情");break}
   S.theme.moduleEmoji[emv2]=ec2;save();render();
   toast("模块表情已设为 "+ec2);break}
 case "emoji-clear-all":ensureCustomText();
   S.theme.storeEmoji="";S.theme.moduleEmoji={};
   S.theme.tableEmoji={free:"none",busy:"none",reserved:"none",scroll:"none"};
   applyBrand();save();render();toast("全部表情已清除");break;
 case "tile-edit":window._tileEdit=true;render();
   toast("拖动磁贴移动，放大缩小改大小，改完保存布局");break;
 case "tile-edit-home":window._tileEdit=true;view="home";curTable=null;render();
   viewTop();
   toast("拖动磁贴移动，放大缩小改大小，改完保存布局");break;
 case "tile-save":window._tileEdit=false;save();render();
   toast("磁贴布局已保存");break;
 case "tile-reset":
   S.moduleLayout={order:[],sizes:{},iconSizes:{}};
   S.buttonLayout={order:[],sizes:{},iconSizes:{}};window._tileEdit=false;
   save();render();toast("磁贴布局已恢复默认");break;
 case "tile-size":{
   if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
   var sizes=["s","m","l","w"],tk=el.getAttribute("data-v");
   var cur=S.moduleLayout.sizes[tk]||"m";
   var ni=Math.min(3,Math.max(0,sizes.indexOf(cur)
    +parseInt(el.getAttribute("data-d"),10)));
   S.moduleLayout.sizes[tk]=sizes[ni];save();render();break}
 case "tile-move":{
   if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{}};
   var mk=el.getAttribute("data-v"),ord=S.moduleLayout.order;
   if(ord.indexOf(mk)<0)$$("#tileGrid [data-tile]").forEach(function(x){
    var kk=x.getAttribute("data-tile");
    if(ord.indexOf(kk)<0)ord.push(kk)});
   var mi=ord.indexOf(mk),mj=mi+parseInt(el.getAttribute("data-d"),10);
   if(mi>=0&&mj>=0&&mj<ord.length){
    ord.splice(mi,1);ord.splice(mj,0,mk);save();render()}break}
 case "tile-icon":{
   if(!S.moduleLayout)S.moduleLayout={order:[],sizes:{},iconSizes:{}};
   if(!S.moduleLayout.iconSizes)S.moduleLayout.iconSizes={};
   var ik=el.getAttribute("data-v");
   var icur=S.moduleLayout.iconSizes[ik]||1;
   S.moduleLayout.iconSizes[ik]=Math.round(Math.min(1.8,Math.max(0.6,
    icur+parseInt(el.getAttribute("data-d"),10)*0.15))*100)/100;
   save();render();break}
 case "btile-size":{
   if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
   var bsizes=["s","m","l","w"],bk=el.getAttribute("data-v");
   var bcur=S.buttonLayout.sizes[bk]||"m";
   var bni=Math.min(3,Math.max(0,bsizes.indexOf(bcur)
    +parseInt(el.getAttribute("data-d"),10)));
   S.buttonLayout.sizes[bk]=bsizes[bni];save();render();break}
 case "btile-move":{
   if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
   var bmk=el.getAttribute("data-v"),bord=S.buttonLayout.order;
   var bmi=bord.indexOf(bmk),bmj=bmi+parseInt(el.getAttribute("data-d"),10);
   if(bmi>=0&&bmj>=0&&bmj<bord.length){
    bord.splice(bmi,1);bord.splice(bmj,0,bmk);save();render()}break}
 case "btile-icon":{
   if(!S.buttonLayout)S.buttonLayout={order:[],sizes:{},iconSizes:{}};
   if(!S.buttonLayout.iconSizes)S.buttonLayout.iconSizes={};
   var bik=el.getAttribute("data-v");
   var bicur=S.buttonLayout.iconSizes[bik]||1;
   S.buttonLayout.iconSizes[bik]=Math.round(Math.min(1.8,Math.max(0.6,
    bicur+parseInt(el.getAttribute("data-d"),10)*0.15))*100)/100;
   save();render();break}
 case "emoji-table-pick":{ensureCustomText();
   var tst=el.getAttribute("data-st"),tv=el.getAttribute("data-v")||"";
   S.theme.tableEmoji[tst]=tv;
   var trow=TABLE_EMOJI_ROWS.filter(function(r){return r[0]===tst})[0];
   save();render();
   toast((trow?trow[1]:"桌台表情")
    +(tv==="none"?"已去掉":tv?"已设为 "+tv:"已跟随营业中表情"));break}
 case "emoji-table-save":{ensureCustomText();
   var prevTE=S.theme.tableEmoji||{};
   var readTE=function(id,key){
    var v=($(id).value||"").trim();
    return v||(prevTE[key]==="none"?"none":"")};
   S.theme.tableEmoji={
    free:readTE("#emoji-table-free","free"),
    busy:readTE("#emoji-table-busy","busy"),
    reserved:readTE("#emoji-table-reserved","reserved"),
    scroll:readTE("#emoji-table-scroll","scroll")};
   save();render();toast("桌台动态表情已保存");break}
 case "theme-shape":S.theme.shape=el.getAttribute("data-v");applyTheme();save();render();toast("形状已切换并保存");break;
 case "theme-glass":S.theme.glassStyle=el.getAttribute("data-v");applyTheme();save();render();
   toast(S.theme.glassStyle==="none"?"毛玻璃/透明：无，已关（经典实色）"
    :S.theme.glassStyle==="frost"?"已切换毛玻璃风格，全界面生效"
    :S.theme.glassStyle==="clear"?"已切换透明风格，全界面生效":"已切换经典实色风格");break;
 case "theme-perf":S.theme.perfMode=el.getAttribute("data-v");applyTheme();save();render();
   toast(S.theme.perfMode==="none"?"无特效：动态/发光/流光/毛玻璃/霓虹全关"
    :S.theme.perfMode==="fast"?"超级流畅已开：动态毛玻璃特效已关"
    :S.theme.perfMode==="full"?"高清特效已开":"流畅模式自动：低配自动关动态毛玻璃降特效");break;
 case "theme-icon-shape":S.theme.iconShape=el.getAttribute("data-v");applyTheme();save();render();
   toast("图标形状已切换并保存");break;
 case "theme-suite":applyBgSuite(el.getAttribute("data-v"));break;
 case "theme-suite-scope":S.theme.suiteScope=el.getAttribute("data-v");save();render();break;
 case "theme-wallpaper":{var _wp=EDGE_WALLPAPERS.filter(function(x){return x[0]===el.getAttribute("data-v")})[0];if(_wp){S.theme.wallpaper=_wp[0];S.theme.bgImage="";if((S.theme.bgOpacity==null?0.35:S.theme.bgOpacity)<0.85)S.theme.bgOpacity=0.9;applyTheme();save();render();toast(_wp[1]+"已应用并保存")}break}  case "theme-bg-clear":S.theme.suite="";S.theme.suiteHome="";S.theme.suiteModule="";S.theme.bgImage="";S.theme.wallpaper="";applyTheme();save();render();toast("背景图已清除");break;
 case "preview-join":joinDone=null;view="join";render();break;
 case "cardq-go":cardQueryDo(($("#cardq-input")||{}).value||"");break;
 case "cardq-scan":cardScanStart();break;
 case "cardq-gun-go":{var cg=($("#cardq-gun")||{}).value||"";
   cardScanStop();closeModal();cardQueryDo(cg);break}
 }
}
/* 巨型事件分发拆分第二轮：营销装修模块动作（原 switch 内分支原样搬出） */
