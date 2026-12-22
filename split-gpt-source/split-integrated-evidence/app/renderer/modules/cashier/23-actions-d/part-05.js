/* split-deep2: modules/cashier/23-actions-d.js 第2607-2887行 (part 5/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：充值宴会模块动作（原 switch 内分支原样搬出） */
function handleRcMemAct(act,el,id,ctx,t,e){
 switch(act){
 case "mem-pick":case "mem-clear":{
   var mctx=ctx,mid=act==="mem-pick"?id:"";
   if(mid&&memberById(mid)&&memberById(mid).phone)memQ[mctx]=memberById(mid).phone;
   if(mctx==="open"){pendingMemberId=mid;
    var ob=$("#memBar-open");if(ob)ob.innerHTML=memBarInner("open",mid)}
   else if(mctx==="co"){if(co){co.memberId=mid;co.noMemberPrice=false;co._memberLockConflict=false;
     if(typeof coClaimMemberLock==="function")coClaimMemberLock()}
    var cb=$("#memBar-co");if(cb)cb.innerHTML=memBarInner("co",mid);
    ensureMemberCfg();
    var discEl=$("#co-disc");
    if(discEl)discEl.value=mid&&memberById(mid)&&S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(mid)).discount:100;
    var cw2=$("#co-coupon-wrap");if(cw2)cw2.innerHTML=coCouponHtml();
    var ps2=$("#co-promo");
    if(ps2){var keepPromo=ps2.value;
     ps2.innerHTML=coPromoOptions(orderTotal(coItems()));
     ps2.value=keepPromo}
    coRecalc()}
   else if(mctx==="waiter"){
    waiterName=($("#w-name")||{}).value||waiterName;
    waiterTable=($("#w-table")||{}).value||waiterTable;
    waiterMemberId=mid;render()}
   else if(t){t.memberId=mid;t.noMemberPrice=false;render()}
   if(mid&&memberById(mid))toast("已选会员："+memInfo(memberById(mid)));
   break}
 case "mem-box-coupons":{var _cm=memberById(id);if(!_cm)break;
   if(ctx==="co"&&document.getElementById("co-payable")){
    var _cd=document.getElementById("memBoxDetail-co");
    if(_cd){var _open=_cd.style.display!=="none"&&_cd.getAttribute("data-k")==="coupons";
     _cd.style.display=_open?"none":"";_cd.setAttribute("data-k","coupons");
     if(!_open)_cd.innerHTML=memberCouponsHtml(_cm)
      +'<div class="muted">下方勾选要用的券，结账自动抵扣。</div>'}
    break}
   showModal("<h2>优惠券</h2>"+memberCouponsHtml(_cm)
    +'<p class="muted">结账时自动抵扣可用券。</p>'
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');
   break}
 case "mem-box-points":{var _pm=memberById(id);if(!_pm)break;
   var _cc=ensureCheckoutCfg();
   if(ctx==="co"&&document.getElementById("co-payable")){
    var _pd=document.getElementById("memBoxDetail-co");
    if(_pd){var _popen=_pd.style.display!=="none"&&_pd.getAttribute("data-k")==="points";
     _pd.style.display=_popen?"none":"";_pd.setAttribute("data-k","points");
     if(!_popen)_pd.innerHTML='<div style="font-size:17px"><b>'+esc(_pm.name)
      +'</b> · 积分 <b>'+(_pm.points||0)+'</b> 分</div><div class="muted">'
      +(_cc.pointsPerYuan||100)+' 积分抵 1 元'
      +(_cc.allowPoints?"，在上方积分抵扣里填分":"，积分抵扣未开启")+'。</div>'}
    var _pi=document.getElementById("co-points");
    if(_pi){_pi.focus();_pi.select()}
    break}
   showModal("<h2>积分</h2>"
    +'<p style="font-size:19px"><b>'+esc(_pm.name)+'</b> · 积分 <b>'+(_pm.points||0)+'</b> 分</p>'
    +'<p class="muted">'+(_cc.pointsPerYuan||100)+' 积分抵 1 元'
    +(_cc.allowPoints?"，结账时填积分抵扣":"，积分抵扣未开启")+'。</p>'
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');
   break}
 case "mem-box-price":{
   if(ctx==="co"&&typeof co!=="undefined"&&co){
    co.noMemberPrice=!co.noMemberPrice;
    var _ct=co.tableId?tableById(co.tableId):null;
    if(_ct){_ct.noMemberPrice=co.noMemberPrice;save()}
    var _cb3=document.getElementById("memBar-co");
    if(_cb3)_cb3.innerHTML=memBarInner("co",co.memberId);
    coRecalc();
    toast(co.noMemberPrice?"本单已取消会员价，按原价结账":"本单已恢复会员价");
    break}
   var _pt=(typeof curTable!=="undefined"&&curTable)?tableById(curTable):t;
   if(!_pt)break;
   _pt.noMemberPrice=!_pt.noMemberPrice;save();render();
   toast(_pt.noMemberPrice?"本桌已取消会员价，按原价结账":"本桌已恢复会员价");
   break}
 case "mem-scroll":{var mt=el.getAttribute("data-t");
    if(mt&&mt.indexOf("stk")===0){stockTab=stockTabOf(mt);
     if(view!=="stock")view="stock";render();viewTop();break}
    var se=document.getElementById(mt);
    if(se&&se._foldCat){
     var catBtn=document.querySelector('[data-fold-cat="'+se._foldCat+'"]');
     if(catBtn&&!catBtn.classList.contains("on"))catBtn.click()}
    if(se){se.style.display="";
     /* 只展开目标卡,其余折叠,避免滚几万像素像没反应 */
     $$("#view .card.fold-card").forEach(function(c){
      if(c!==se&&!c.contains(se)){c.classList.add("fold-closed");
       var b2=c.querySelector(".fold-body");if(b2)b2.style.display="none"}});
     se.classList.remove("fold-closed");
     var sb=se.querySelector(".fold-body");if(sb)sb.style.display="";
     se.scrollIntoView({block:"start"});
     se.style.outline="3px solid var(--primary)";
     setTimeout(function(){se.style.outline=""},1400)}break}
 case "mem-detail-tx":memDetailTx=el.getAttribute("data-v");showMemberDetail(id);break;
 case "rc-inline-close":{window._rcInlineMemberId=null;render();break}
 case "rc-mode":{rcMode=el.getAttribute("data-v");rcRefresh();
   if(rcMode==="custom")$("#rc-amt").focus();break}
 case "rc-tier":{$("#rc-amt").value=el.getAttribute("data-v");
   rcMode="fixed";rcAuto();rcRefresh();break}
 case "rc-promos-open":{ensureMemberCfg();
   var rcp=S.memberPromos.filter(function(x){return x.type==="充值赠送"});
   showModal("<h2>储值活动</h2>"
    +(rcp.length?rcp.map(function(x){
      return '<div class="row" style="padding:12px 0;border-bottom:1px solid rgba(201,168,106,.3)">'
       +'<span class="grow"><b>'+esc(x.name)+'</b><br><span class="muted">充 '
       +x.amt+' 送 '+x.gift+' · 适用'+esc(x.level||"全部会员")+'</span></span>'
       +mktSwitchHtml(x.on,"mp-toggle",x.id)+"</div>"}).join("")
     :'<p class="muted">暂无储值活动，在下面新建</p>')
    +'<h3 style="color:#e3c98f">新建储值活动</h3><div class="cols">'
    +'<label class="f"><span>活动名</span><input id="rcp-name" placeholder="如 充500送50"></label>'
    +'<label class="f"><span>充值额（元）</span><input id="rcp-amt" type="number" min="0" value="500"></label>'
    +'<label class="f"><span>赠送额（元）</span><input id="rcp-gift" type="number" min="0" value="50"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rc-promo-add">新建并启用</button></div>',
    true,"mem-pick-modal");break}
 case "rc-promo-add":{ensureMemberCfg();
   var rpa=parseFloat($("#rcp-amt").value)||0,
    rpg=parseFloat($("#rcp-gift").value)||0,
    rpn=$("#rcp-name").value.trim()||("充"+rpa+"送"+rpg);
   if(rpa<=0){toast("填充值额");break}
   S.memberPromos.unshift({id:uid("mp"),name:rpn,type:"充值赠送",
    level:"全部会员",start:"",end:"",amt:rpa,gift:rpg,on:true,used:0});
   save();toast("储值活动已新建并启用："+rpn);
   var rpb2=document.createElement("button");
   rpb2.setAttribute("data-act","rc-promos-open");
   rpb2.style.display="none";document.body.appendChild(rpb2);
   rpb2.click();rpb2.remove();break}
 case "rc-ledger-open":{ensureMemberCfg();
   var rclRows=function(q,from,to){
    return allMemberLedger().filter(function(x){
     return ["储值","储值赠送","储值消费","储值调整"].indexOf(x.type)>=0
      &&(!q||x.name.indexOf(q)>=0||String(x.phone||"").indexOf(q)>=0)
      &&(!from||String(x.time).slice(0,10)>=from)
      &&(!to||String(x.time).slice(0,10)<=to)})};
   var rclHtml=function(){
    var q=($("#rcl-q")||{}).value||"",
     from=($("#rcl-from")||{}).value||"",to=($("#rcl-to")||{}).value||"";
    var rows=rclRows(q.trim(),from,to);
    return rows.length?'<table><tr><th>时间</th><th>会员</th><th>类型</th><th>金额</th><th>余额</th></tr>'
     +rows.slice(0,200).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td><b>"+esc(x.name)+"</b> "
        +esc(maskPhone(x.phone||""))+"</td><td>"+esc(x.type)+'</td><td class="money">'
        +(x.amount>0?"+":"")+money(x.amount)+'</td><td class="money">'
        +money(x.balanceAfter)+"</td></tr>"}).join("")+"</table>"
     :'<p class="muted">暂无储值流水</p>'};
   showModal("<h2>储值流水</h2>"
    +'<div class="cols"><label class="f"><span>搜会员</span>'
    +'<input id="rcl-q" placeholder="姓名 / 手机号"></label>'
    +'<label class="f"><span>开始日期</span><input id="rcl-from" type="date"></label>'
    +'<label class="f"><span>结束日期</span><input id="rcl-to" type="date"></label></div>'
    +'<div id="rcl-list" style="max-height:52vh;overflow:auto;margin-top:12px">'
    +rclHtml()+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" id="rcl-export">导出流水</button></div>',
    true,"mem-pick-modal");
   ["#rcl-q","#rcl-from","#rcl-to"].forEach(function(sel){
    var inp=$(sel);if(inp)inp.addEventListener("input",function(){
     $("#rcl-list").innerHTML=rclHtml()})});
   var rclEx=$("#rcl-export");
   if(rclEx)rclEx.addEventListener("click",function(){
    var rows=rclRows(($("#rcl-q").value||"").trim(),
     $("#rcl-from").value,$("#rcl-to").value);
    csvDownload("储值流水.csv",[["时间","会员","手机号","类型","金额","余额"]]
     .concat(rows.map(function(x){return[x.time,x.name,x.phone||"",
      x.type,x.amount,x.balanceAfter]})))});
   break}
 case "rc-balance-open":{ensureMemberCfg();
   var rcbHtml=function(q){
    q=(q||"").trim().toLowerCase();
    if(!q)return"";
    var list=S.members.filter(function(m){return !q
     ||m.name.toLowerCase().indexOf(q)>=0
     ||String(m.phone).indexOf(q)>=0
     ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
    return list.length?'<table><tr><th>会员</th><th>等级</th><th>储值余额</th><th>赠送余额</th><th>积分</th><th>操作</th></tr>'
     +list.map(function(m){
       return "<tr><td><b>"+esc(m.name)+"</b><br>"+esc(maskPhone(m.phone))
        +" · 卡号 "+esc(m.cardNo||"—")+"</td><td>"+esc(m.level)
        +'</td><td class="money">'+money(m.balance-(m.giftBalance||0))
        +'</td><td class="money">'+money(m.giftBalance||0)
        +"</td><td>"+(m.points||0)+'</td><td><button class="mini" '
        +'data-act="member-recharge" data-id="'+m.id+'">储值充值</button></td></tr>'
      }).join("")+"</table>"
     :'<p class="muted">暂无会员</p>'};
   showModal("<h2>余额明细</h2>"
    +'<input id="rcb-q" placeholder="搜会员：姓名 / 手机号 / 卡号" '
    +'style="width:100%;padding:14px 18px;font-size:17px;border-radius:12px;'
    +'border:2px solid #b98a45;background:#fff;color:#111;box-sizing:border-box">'
    +'<div id="rcb-list" style="max-height:56vh;overflow:auto;margin-top:12px">'
    +rcbHtml("")+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',
    true,"mem-pick-modal");
   var rcbQ=$("#rcb-q");
   if(rcbQ)rcbQ.addEventListener("input",function(){
    $("#rcb-list").innerHTML=rcbHtml(rcbQ.value)});
   break}
 case "rc-pick-member":{var rcp=memberById(id);if(!rcp)break;
   rcMemberId=id;
   var rcq=$("#rc-member-q");if(rcq)rcq.value="";
   var rcl=$("#rc-member-list");if(rcl)rcl.innerHTML="";
   var rcc=document.querySelector(".modal .ba-cur");
   if(rcc)rcc.innerHTML='<span>'+esc(rcp.name)+'</span><span>储值余额</span><b>'
    +money(rcp.balance-(rcp.giftBalance||0))+"</b><span>赠送余额 "
    +money(rcp.giftBalance||0)+" · 积分 "+rcp.points+" · "+esc(rcp.level)
    +" · 卡号 "+esc(rcp.cardNo)+"</span>";
   $$(".modal .foot button[data-id]").forEach(function(b){
    b.setAttribute("data-id",id)});
   rcAuto();rcRefresh();break}
 case "banquet-add":{
   var bqName=($("#bq-name")||{}).value.trim();
   if(!bqName){toast("填客户姓名");break}
   var bqDup=resClash(($("#bq-date")||{}).value||localToday(),
     ($("#bq-time")||{}).value||"18:00",
     ($("#bq-table")||{}).value.trim()||"宴会厅",
     ($("#bq-type")||{}).value||"宴会");
   if(bqDup){toast("防撞单："+bqDup.name+" 已订 "+bqDup.date+" "
     +bqDup.time+" "+bqDup.table+"（占用"+resDurationMin(bqDup)
     +"分钟），时段重叠，请换时间或桌台");break}
   S.reservations.push({id:uid("rv"),name:bqName,
    phone:($("#bq-phone")||{}).value.trim(),
    date:($("#bq-date")||{}).value||localToday(),
    time:($("#bq-time")||{}).value||"18:00",
    banquet:($("#bq-type")||{}).value||"宴会",
    table:($("#bq-table")||{}).value.trim()||"宴会厅",
    people:parseInt(($("#bq-people")||{}).value,10)||10,
    deposit:parseFloat(($("#bq-deposit")||{}).value)||0,
    depositStatus:(parseFloat(($("#bq-deposit")||{}).value)||0)>0?"已收":"未收",
    durationMin:resDurationMin({banquet:($("#bq-type")||{}).value||"宴会",source:"宴会预订"}),
    sales:loginPersonName()||"小王",status:"待到店",source:"宴会预订"});
   var bqNew=S.reservations[S.reservations.length-1];
   bqNew.depositMethod=($("#bq-deposit-method")||{}).value||"现金";
   bqNew.depositTradeNo=(($("#bq-deposit-trade")||{}).value||"").trim();
   if(bqNew.deposit>0&&bqNew.depositStatus==="已收")
    depositLedgerAdd("收押金",bqNew.deposit,bqNew.depositMethod,
     bqNew.depositTradeNo,"已收",
     {resId:bqNew.id,name:bqName,table:bqNew.table},"宴会押金");
   if(Object.keys(bqDraft().items).length){bqApplyTo(bqNew);bqDraft().id=bqNew.id}
   log("宴会预订",bqName);save();render();
   toast(bqMenuOf(bqNew)?("宴会预订已保存，菜单每桌 "+money(bqNew.banquetMenu.perTable)
     +" × "+bqNew.banquetMenu.tables+"桌 = "+money(bqNew.banquetMenu.total))
     :"宴会预订已保存");break}
 case "banquet-cat":{bqCaptureForm();var bc=bqDraft(),bv=el.getAttribute("data-v");
   bc.cat=(bc.cat===bv?"":bv);render();break}
 case "banquet-dish":{bqCaptureForm();var bd=bqDraft(),bid=el.getAttribute("data-id");
   bd.items[bid]=(bd.items[bid]||0)+1;render();break}
 case "banquet-qty":{bqCaptureForm();var bq=bqDraft(),qid=el.getAttribute("data-id");
   bq.items[qid]=(bq.items[qid]||0)+parseInt(el.getAttribute("data-v"),10);
   if(bq.items[qid]<=0){delete bq.items[qid];delete bq.timing[qid]}render();break}
 case "banquet-draft-clear":{window._bq=null;render();break}
 case "banquet-order":{var br=S.reservations.filter(function(r){
     return r.id===el.getAttribute("data-id")})[0];
   if(!br){toast("没找到这场宴会");break}
   var nd=bqDraft();nd.id=br.id;
   var bm=bqMenuOf(br);
   if(bm){nd.tables=bm.tables;nd.serve=bm.serve;nd.call={mode:bm.call.mode,mins:bm.call.mins,clock:bm.call.clock};
     nd.items={};nd.timing={};
     bm.items.forEach(function(it){nd.items[it.id]=it.qty;
       if(it.timing)nd.timing[it.id]={mode:it.timing.mode,mins:it.timing.mins,clock:it.timing.clock}})}
   window._resSel="resBanquetBook";window._resGroupOpen="宴会管理";render();
   toast("给 "+br.name+" 点菜，选好点保存菜单");break}
 case "banquet-menu-apply":{var bd2=bqDraft();
   var br2=S.reservations.filter(function(r){return r.id===bd2.id})[0];
   if(!br2){toast("先点已有宴会的点菜/改菜单");break}
   if(!Object.keys(bd2.items).length){toast("先点菜");break}
   var saved=bqApplyTo(br2);save();render();
   toast("菜单已保存：每桌 "+money(saved.perTable)+" × "+saved.tables+"桌 = "+money(saved.total));break}
 case "banquet-call-all":{var br3=S.reservations.filter(function(r){
     return r.id===el.getAttribute("data-id")})[0];
   var bm3=br3&&bqMenuOf(br3);
   if(!bm3){toast("先定菜单再起叫");break}
   if(bm3.calledAt){toast("已起叫 "+bm3.calledAt+"，不用重复点");break}
   bm3.calledAt=today()+" "+nowT();bm3.calledTables=bm3.tables;
   log("宴会一键起叫",br3.name+" "+bm3.tables+"桌 "+bm3.calledAt);
   save();render();toast(bm3.tables+"桌已全部起叫 "+bm3.calledAt);break}
 case "banquet-follow-add":{
   var bqfT=($("#bqf-title")||{}).value.trim();
   if(!bqfT){toast("填跟进事项");break}
   if(!Array.isArray(S.reserveTasks))S.reserveTasks=[];
   S.reserveTasks.unshift({id:uid("rt"),title:bqfT,
    owner:($("#bqf-owner")||{}).value.trim()||loginPersonName()||"小王",
    due:($("#bqf-due")||{}).value||localToday(),done:false});
   save();render();toast("宴会跟进已新建");break}
 }
}
