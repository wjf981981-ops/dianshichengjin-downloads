/* split-deep2: modules/cashier/23-actions-d.js 第2607-2887行 (part 5/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：充值宴会模块动作（原 switch 内分支原样搬出） */
function __fsc4071(L){
pendingMemberId=L.mid;
L.ob=($("#memBar-open"));
if(L.ob)L.ob.innerHTML=memBarInner("open",L.mid)
}
function __fsc4075(L){
if(co){co.memberId=L.mid;co.noMemberPrice=false;co._memberLockConflict=false;
     if(typeof coClaimMemberLock==="function")coClaimMemberLock()}
L.cb=($("#memBar-co"));
if(L.cb)L.cb.innerHTML=memBarInner("co",L.mid);
ensureMemberCfg();
L.discEl=($("#co-disc"));
if(L.discEl)L.discEl.value=L.mid&&memberById(L.mid)&&S.memberRules.priceMode!=="memberPrice"
     ?levelOf(memberById(L.mid)).discount:100;
L.cw2=($("#co-coupon-wrap"));
if(L.cw2)L.cw2.innerHTML=coCouponHtml();
L.ps2=($("#co-promo"));
if(L.ps2){L.__up.keepPromo=(L.ps2.value);
     L.ps2.innerHTML=coPromoOptions(orderTotal(coItems()));
     L.ps2.value=L.__up.keepPromo}
coRecalc()
}
function __fsc4079(L){
if(L.mctx==="waiter"){
    waiterName=($("#w-name")||{}).value||waiterName;
    waiterTable=($("#w-table")||{}).value||waiterTable;
    waiterMemberId=L.mid;render()}
   else if(L.t){L.t.memberId=L.mid;L.t.noMemberPrice=false;render()}
}
function __fsc4083(L){
if(L.mctx==="co"){var __fshs4077=[__fsc4075],__fso4076=null;for(var __fsi4078=0;__fsi4078<__fshs4077.length;__fsi4078++){__fso4076=__fshs4077[__fsi4078](L);if(__fso4076)break}if(__fso4076){if(__fso4076.__r)return __fso4076;}}else{var __fshs4081=[__fsc4079],__fso4080=null;for(var __fsi4082=0;__fsi4082<__fshs4081.length;__fsi4082++){__fso4080=__fshs4081[__fsi4082](L);if(__fso4080)break}if(__fso4080){if(__fso4080.__r)return __fso4080;}}
}
function __fsc4087(L){
L.mctx=(L.ctx);L.mid=(L.act==="mem-pick"?L.id:"");
if(L.mid&&memberById(L.mid)&&memberById(L.mid).phone)memQ[L.mctx]=memberById(L.mid).phone;
if(L.mctx==="open"){var __fshs4073=[__fsc4071],__fso4072=null;for(var __fsi4074=0;__fsi4074<__fshs4073.length;__fsi4074++){__fso4072=__fshs4073[__fsi4074](L);if(__fso4072)break}if(__fso4072){if(__fso4072.__r)return __fso4072;}}else{var __fshs4085=[__fsc4083],__fso4084=null;for(var __fsi4086=0;__fsi4086<__fshs4085.length;__fsi4086++){__fso4084=__fshs4085[__fsi4086](L);if(__fso4084)break}if(__fso4084){if(__fso4084.__r)return __fso4084;}}
}
function __fsc4088(L){
if(L.mid&&memberById(L.mid))toast("已选会员："+memInfo(memberById(L.mid)));
return null
}
function __fsh4070(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4087,__fsc4088];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4090(L){
L._cm=(memberById(L.id));
if(!L._cm)return null
if(L.ctx==="co"&&document.getElementById("co-payable")){
    L.__up._cd=(document.getElementById("memBoxDetail-co"));
    if(L.__up._cd){L.__up._open=(L.__up._cd.style.display!=="none"&&L.__up._cd.getAttribute("data-k")==="coupons");
     L.__up._cd.style.display=L.__up._open?"none":"";L.__up._cd.setAttribute("data-k","coupons");
     if(!L.__up._open)L.__up._cd.innerHTML=memberCouponsHtml(L._cm)
      +'<div class="muted">下方勾选要用的券，结账自动抵扣。</div>'}
    return null}
showModal("<h2>优惠券</h2>"+memberCouponsHtml(L._cm)
    +'<p class="muted">结账时自动抵扣可用券。</p>'
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');
return null
}
function __fsh4089(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4090];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4092(L){
L._pm=(memberById(L.id));
if(!L._pm)return null
L._cc=(ensureCheckoutCfg());
if(L.ctx==="co"&&document.getElementById("co-payable")){
    L.__up._pd=(document.getElementById("memBoxDetail-co"));
    if(L.__up._pd){L.__up._popen=(L.__up._pd.style.display!=="none"&&L.__up._pd.getAttribute("data-k")==="points");
     L.__up._pd.style.display=L.__up._popen?"none":"";L.__up._pd.setAttribute("data-k","points");
     if(!L.__up._popen)L.__up._pd.innerHTML='<div style="font-size:17px"><b>'+esc(L._pm.name)
      +'</b> · 积分 <b>'+(L._pm.points||0)+'</b> 分</div><div class="muted">'
      +(L._cc.pointsPerYuan||100)+' 积分抵 1 元'
      +(L._cc.allowPoints?"，在上方积分抵扣里填分":"，积分抵扣未开启")+'。</div>'}
    L.__up._pi=(document.getElementById("co-points"));
    if(L.__up._pi){L.__up._pi.focus();L.__up._pi.select()}
    return null}
showModal("<h2>积分</h2>"
    +'<p style="font-size:19px"><b>'+esc(L._pm.name)+'</b> · 积分 <b>'+(L._pm.points||0)+'</b> 分</p>'
    +'<p class="muted">'+(L._cc.pointsPerYuan||100)+' 积分抵 1 元'
    +(L._cc.allowPoints?"，结账时填积分抵扣":"，积分抵扣未开启")+'。</p>'
    +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');
return null
}
function __fsh4091(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4092];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4094(L){
if(L.ctx==="co"&&typeof co!=="undefined"&&co){
    co.noMemberPrice=!co.noMemberPrice;
    L.__up._ct=(co.tableId?tableById(co.tableId):null);
    if(L.__up._ct){L.__up._ct.noMemberPrice=co.noMemberPrice;save()}
    L.__up._cb3=(document.getElementById("memBar-co"));
    if(L.__up._cb3)L.__up._cb3.innerHTML=memBarInner("co",co.memberId);
    coRecalc();
    toast(co.noMemberPrice?"本单已取消会员价，按原价结账":"本单已恢复会员价");
    return null}
L._pt=((typeof curTable!=="undefined"&&curTable)?tableById(curTable):L.t);
if(!L._pt)return null
L._pt.noMemberPrice=!L._pt.noMemberPrice;
save();
render();
toast(L._pt.noMemberPrice?"本桌已取消会员价，按原价结账":"本桌已恢复会员价");
return null
}
function __fsh4093(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4094];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4096(L){
L.mt=(L.el.getAttribute("data-t"));
if(L.mt&&L.mt.indexOf("stk")===0){stockTab=stockTabOf(L.mt);
     if(view!=="stock")view="stock";render();viewTop();return null}
L.se=(document.getElementById(L.mt));
if(L.se&&L.se._foldCat){
     L.__up.catBtn=(document.querySelector('[data-fold-cat="'+L.se._foldCat+'"]'));
     if(L.__up.catBtn&&!L.__up.catBtn.classList.contains("on"))L.__up.catBtn.click()}
if(L.se){L.se.style.display="";
     /* 只展开目标卡,其余折叠,避免滚几万像素像没反应 */
     $$("#view .card.fold-card").forEach(function(c){
      if(c!==L.se&&!c.contains(L.se)){c.classList.add("fold-closed");
       var b2=c.querySelector(".fold-body");if(b2)b2.style.display="none"}});
     L.se.classList.remove("fold-closed");
     L.__up.sb=(L.se.querySelector(".fold-body"));if(L.__up.sb)L.__up.sb.style.display="";
     L.se.scrollIntoView({block:"start"});
     L.se.style.outline="3px solid var(--primary)";
     setTimeout(function(){L.se.style.outline=""},1400)}
return null
}
function __fsh4095(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4096];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4098(L){
memDetailTx=L.el.getAttribute("data-v");
showMemberDetail(L.id);
return null
}
function __fsh4097(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4098];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4100(L){
window._rcInlineMemberId=null;
render();
return null
}
function __fsh4099(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4100];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4102(L){
rcMode=L.el.getAttribute("data-v");
rcRefresh();
if(rcMode==="custom")$("#rc-amt").focus();
return null
}
function __fsh4101(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4102];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4104(L){
$("#rc-amt").value=L.el.getAttribute("data-v");
rcMode="fixed";
rcAuto();
rcRefresh();
return null
}
function __fsh4103(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4104];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4106(L){
ensureMemberCfg();
L.rcp=(S.memberPromos.filter(function(x){return x.type==="充值赠送"}));
showModal("<h2>储值活动</h2>"
    +(L.rcp.length?L.rcp.map(function(x){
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
    true,"mem-pick-modal");
return null
}
function __fsh4105(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4106];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4108(L){
ensureMemberCfg();
L.rpa=(parseFloat($("#rcp-amt").value)||0);L.rpg=(parseFloat($("#rcp-gift").value)||0);L.rpn=($("#rcp-name").value.trim()||("充"+L.rpa+"送"+L.rpg));
if(L.rpa<=0){toast("填充值额");return null}
S.memberPromos.unshift({id:uid("mp"),name:L.rpn,type:"充值赠送",
    level:"全部会员",start:"",end:"",amt:L.rpa,gift:L.rpg,on:true,used:0});
save();
toast("储值活动已新建并启用："+L.rpn);
L.rpb2=(document.createElement("button"));
L.rpb2.setAttribute("data-act","rc-promos-open");
L.rpb2.style.display="none";
document.body.appendChild(L.rpb2);
L.rpb2.click();
L.rpb2.remove();
return null
}
function __fsh4107(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4108];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4110(L){
ensureMemberCfg();
L.rclRows=(function(q,from,to){
    return allMemberLedger().filter(function(x){
     return ["储值","储值赠送","储值消费","储值调整"].indexOf(x.type)>=0
      &&(!q||x.name.indexOf(q)>=0||String(x.phone||"").indexOf(q)>=0)
      &&(!from||String(x.time).slice(0,10)>=from)
      &&(!to||String(x.time).slice(0,10)<=to)})});
}
function __fsc4111(L){
L.rclHtml=(function(){
    var q=($("#rcl-q")||{}).value||"",
     from=($("#rcl-from")||{}).value||"",to=($("#rcl-to")||{}).value||"";
    var rows=L.rclRows(q.trim(),from,to);
    return rows.length?'<table><tr><th>时间</th><th>会员</th><th>类型</th><th>金额</th><th>余额</th></tr>'
     +rows.slice(0,200).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td><b>"+esc(x.name)+"</b> "
        +esc(maskPhone(x.phone||""))+"</td><td>"+esc(x.type)+'</td><td class="money">'
        +(x.amount>0?"+":"")+money(x.amount)+'</td><td class="money">'
        +money(x.balanceAfter)+"</td></tr>"}).join("")+"</table>"
     :'<p class="muted">暂无储值流水</p>'});
showModal("<h2>储值流水</h2>"
    +'<div class="cols"><label class="f"><span>搜会员</span>'
    +'<input id="rcl-q" placeholder="姓名 / 手机号"></label>'
    +'<label class="f"><span>开始日期</span><input id="rcl-from" type="date"></label>'
    +'<label class="f"><span>结束日期</span><input id="rcl-to" type="date"></label></div>'
    +'<div id="rcl-list" style="max-height:52vh;overflow:auto;margin-top:12px">'
    +L.rclHtml()+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" id="rcl-export">导出流水</button></div>',
    true,"mem-pick-modal");
["#rcl-q","#rcl-from","#rcl-to"].forEach(function(sel){
    var inp=$(sel);if(inp)inp.addEventListener("input",function(){
     $("#rcl-list").innerHTML=L.rclHtml()})});
L.rclEx=($("#rcl-export"));
if(L.rclEx)L.rclEx.addEventListener("click",function(){
    var rows=L.rclRows(($("#rcl-q").value||"").trim(),
     $("#rcl-from").value,$("#rcl-to").value);
    csvDownload("储值流水.csv",[["时间","会员","手机号","类型","金额","余额"]]
     .concat(rows.map(function(x){return[x.time,x.name,x.phone||"",
      x.type,x.amount,x.balanceAfter]})))});
return null
}
function __fsh4109(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4110,__fsc4111];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4113(L){
ensureMemberCfg();
L.rcbHtml=(function(q){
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
     :'<p class="muted">暂无会员</p>'});
showModal("<h2>余额明细</h2>"
    +'<input id="rcb-q" placeholder="搜会员：姓名 / 手机号 / 卡号" '
    +'style="width:100%;padding:14px 18px;font-size:17px;border-radius:12px;'
    +'border:2px solid #b98a45;background:#fff;color:#111;box-sizing:border-box">'
    +'<div id="rcb-list" style="max-height:56vh;overflow:auto;margin-top:12px">'
    +L.rcbHtml("")+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button></div>',
    true,"mem-pick-modal");
L.rcbQ=($("#rcb-q"));
if(L.rcbQ)L.rcbQ.addEventListener("input",function(){
    $("#rcb-list").innerHTML=L.rcbHtml(L.rcbQ.value)});
return null
}
function __fsh4112(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4113];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4115(L){
L.rcp=(memberById(L.id));
if(!L.rcp)return null
rcMemberId=L.id;
L.rcq=($("#rc-member-q"));
if(L.rcq)L.rcq.value="";
L.rcl=($("#rc-member-list"));
if(L.rcl)L.rcl.innerHTML="";
L.rcc=(document.querySelector(".modal .ba-cur"));
if(L.rcc)L.rcc.innerHTML='<span>'+esc(L.rcp.name)+'</span><span>储值余额</span><b>'
    +money(L.rcp.balance-(L.rcp.giftBalance||0))+"</b><span>赠送余额 "
    +money(L.rcp.giftBalance||0)+" · 积分 "+L.rcp.points+" · "+esc(L.rcp.level)
    +" · 卡号 "+esc(L.rcp.cardNo)+"</span>";
$$(".modal .foot button[data-id]").forEach(function(b){
    b.setAttribute("data-id",L.id)});
rcAuto();
rcRefresh();
return null
}
function __fsh4114(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4115];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp4118(L){return (($("#bq-phone")||{}).value.trim())}
function __fsp4119(L){return (($("#bq-date")||{}).value||localToday())}
function __fsp4120(L){return (($("#bq-time")||{}).value||"18:00")}
function __fsp4121(L){return (($("#bq-type")||{}).value||"宴会")}
function __fsp4122(L){return (($("#bq-table")||{}).value.trim()||"宴会厅")}
function __fsp4123(L){return (parseInt(($("#bq-people")||{}).value,10)||10)}
function __fsp4124(L){return (parseFloat(($("#bq-deposit")||{}).value)||0)}
function __fsp4125(L){return ((parseFloat(($("#bq-deposit")||{}).value)||0)>0?"已收":"未收")}
function __fsp4126(L){return (resDurationMin({banquet:($("#bq-type")||{}).value||"宴会",source:"宴会预订"}))}
function __fsp4127(L){return (loginPersonName()||"小王")}
function __fsp4117(L){return (({id:(uid("rv")),name:(L.bqName),phone:__fsp4118(L),date:__fsp4119(L),time:__fsp4120(L),banquet:__fsp4121(L),table:__fsp4122(L),people:__fsp4123(L),deposit:__fsp4124(L),depositStatus:__fsp4125(L),durationMin:__fsp4126(L),sales:__fsp4127(L),status:("待到店"),source:("宴会预订")}))}
function __fsc4128(L){
L.bqName=(($("#bq-name")||{}).value.trim());
if(!L.bqName){toast("填客户姓名");return null}
L.bqDup=(resClash(($("#bq-date")||{}).value||localToday(),
     ($("#bq-time")||{}).value||"18:00",
     ($("#bq-table")||{}).value.trim()||"宴会厅",
     ($("#bq-type")||{}).value||"宴会"));
if(L.bqDup){toast("防撞单："+L.bqDup.name+" 已订 "+L.bqDup.date+" "
     +L.bqDup.time+" "+L.bqDup.table+"（占用"+resDurationMin(L.bqDup)
     +"分钟），时段重叠，请换时间或桌台");return null}
void((S.reservations).push(__fsp4117(L)));
L.bqNew=(S.reservations[S.reservations.length-1]);
}
function __fsc4129(L){
L.bqNew.depositMethod=($("#bq-deposit-method")||{}).value||"现金";
L.bqNew.depositTradeNo=(($("#bq-deposit-trade")||{}).value||"").trim();
if(L.bqNew.deposit>0&&L.bqNew.depositStatus==="已收")
    depositLedgerAdd("收押金",L.bqNew.deposit,L.bqNew.depositMethod,
     L.bqNew.depositTradeNo,"已收",
     {resId:L.bqNew.id,name:L.bqName,table:L.bqNew.table},"宴会押金");
if(Object.keys(bqDraft().items).length){bqApplyTo(L.bqNew);bqDraft().id=L.bqNew.id}
log("宴会预订",L.bqName);
save();
render();
toast(bqMenuOf(L.bqNew)?("宴会预订已保存，菜单每桌 "+money(L.bqNew.banquetMenu.perTable)
     +" × "+L.bqNew.banquetMenu.tables+"桌 = "+money(L.bqNew.banquetMenu.total))
     :"宴会预订已保存");
return null
}
function __fsh4116(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4128,__fsc4129];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4131(L){
bqCaptureForm();
L.bc=(bqDraft());L.bv=(L.el.getAttribute("data-v"));
L.bc.cat=(L.bc.cat===L.bv?"":L.bv);
render();
return null
}
function __fsh4130(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4131];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4133(L){
bqCaptureForm();
L.bd=(bqDraft());L.bid=(L.el.getAttribute("data-id"));
L.bd.items[L.bid]=(L.bd.items[L.bid]||0)+1;
render();
return null
}
function __fsh4132(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4133];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4135(L){
bqCaptureForm();
L.bq=(bqDraft());L.qid=(L.el.getAttribute("data-id"));
L.bq.items[L.qid]=(L.bq.items[L.qid]||0)+parseInt(L.el.getAttribute("data-v"),10);
if(L.bq.items[L.qid]<=0){delete L.bq.items[L.qid];delete L.bq.timing[L.qid]}
render();
return null
}
function __fsh4134(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4135];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4137(L){
window._bq=null;
render();
return null
}
function __fsh4136(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4137];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4139(L){
L.br=(S.reservations.filter(function(r){
     return r.id===L.el.getAttribute("data-id")})[0]);
if(!L.br){toast("没找到这场宴会");return null}
L.nd=(bqDraft());
L.nd.id=L.br.id;
L.bm=(bqMenuOf(L.br));
if(L.bm){L.nd.tables=L.bm.tables;L.nd.serve=L.bm.serve;L.nd.call={mode:L.bm.call.mode,mins:L.bm.call.mins,clock:L.bm.call.clock};
     L.nd.items={};L.nd.timing={};
     L.bm.items.forEach(function(it){L.nd.items[it.id]=it.qty;
       if(it.timing)L.nd.timing[it.id]={mode:it.timing.mode,mins:it.timing.mins,clock:it.timing.clock}})}
window._resSel="resBanquetBook";
window._resGroupOpen="宴会管理";
render();
toast("给 "+L.br.name+" 点菜，选好点保存菜单");
return null
}
function __fsh4138(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4139];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4141(L){
L.bd2=(bqDraft());
L.br2=(S.reservations.filter(function(r){return r.id===L.bd2.id})[0]);
if(!L.br2){toast("先点已有宴会的点菜/改菜单");return null}
if(!Object.keys(L.bd2.items).length){toast("先点菜");return null}
L.saved=(bqApplyTo(L.br2));
save();
render();
toast("菜单已保存：每桌 "+money(L.saved.perTable)+" × "+L.saved.tables+"桌 = "+money(L.saved.total));
return null
}
function __fsh4140(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4141];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4143(L){
L.br3=(S.reservations.filter(function(r){
     return r.id===L.el.getAttribute("data-id")})[0]);
L.bm3=(L.br3&&bqMenuOf(L.br3));
if(!L.bm3){toast("先定菜单再起叫");return null}
if(L.bm3.calledAt){toast("已起叫 "+L.bm3.calledAt+"，不用重复点");return null}
L.bm3.calledAt=today()+" "+nowT();
L.bm3.calledTables=L.bm3.tables;
log("宴会一键起叫",L.br3.name+" "+L.bm3.tables+"桌 "+L.bm3.calledAt);
save();
render();
toast(L.bm3.tables+"桌已全部起叫 "+L.bm3.calledAt);
return null
}
function __fsh4142(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4143];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc4145(L){
L.bqfT=(($("#bqf-title")||{}).value.trim());
if(!L.bqfT){toast("填跟进事项");return null}
if(!Array.isArray(S.reserveTasks))S.reserveTasks=[];
S.reserveTasks.unshift({id:uid("rt"),title:L.bqfT,
    owner:($("#bqf-owner")||{}).value.trim()||loginPersonName()||"小王",
    due:($("#bqf-due")||{}).value||localToday(),done:false});
save();
render();
toast("宴会跟进已新建");
return null
}
function __fsh4144(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc4145];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleRcMemAct=Object.create(null);
__T_handleRcMemAct["mem-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh4070(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["mem-box-coupons"]=function(Lup,act,el,id,ctx,t,e){return __fsh4089(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["mem-box-points"]=function(Lup,act,el,id,ctx,t,e){return __fsh4091(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["mem-box-price"]=function(Lup,act,el,id,ctx,t,e){return __fsh4093(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["mem-scroll"]=function(Lup,act,el,id,ctx,t,e){return __fsh4095(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["mem-detail-tx"]=function(Lup,act,el,id,ctx,t,e){return __fsh4097(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["rc-inline-close"]=function(Lup,act,el,id,ctx,t,e){return __fsh4099(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["rc-mode"]=function(Lup,act,el,id,ctx,t,e){return __fsh4101(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleRcMemAct["rc-tier"]=function(Lup,act,el,id,ctx,t,e){return __fsh4103(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["rc-promos-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh4105(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["rc-promo-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4107(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["rc-ledger-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh4109(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["rc-balance-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh4112(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["rc-pick-member"]=function(Lup,act,el,id,ctx,t,e){return __fsh4114(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["banquet-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4116(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["banquet-cat"]=function(Lup,act,el,id,ctx,t,e){return __fsh4130(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleRcMemAct["banquet-dish"]=function(Lup,act,el,id,ctx,t,e){return __fsh4132(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["banquet-qty"]=function(Lup,act,el,id,ctx,t,e){return __fsh4134(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["banquet-draft-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh4136(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["banquet-order"]=function(Lup,act,el,id,ctx,t,e){return __fsh4138(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["banquet-menu-apply"]=function(Lup,act,el,id,ctx,t,e){return __fsh4140(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["banquet-call-all"]=function(Lup,act,el,id,ctx,t,e){return __fsh4142(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["banquet-follow-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh4144(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleRcMemAct["mem-pick"]=__T_handleRcMemAct["mem-clear"];
function handleRcMemAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleRcMemAct,L.act)?__T_handleRcMemAct[L.act]:__T_handleRcMemAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
