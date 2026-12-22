function __fsc190(L){
ensureMemberCfg();
ensureMarketingCfg();
L.mm3=(memberById(L.id));
if(!L.mm3)return null
L.mr=(S.memberRules);L.pxType=(($("#px-type")||{}).value||"balance");
L.qty=(Math.max(1,parseInt(($("#px-qty")||{}).value,10)||1));
L.note=((($("#px-note")||{}).value||"").trim());
L.todayStr=(localToday());
L.todayLed=(allMemberLedger().filter(function(x){
    return x.memberId===L.mm3.id&&String(x.time||"").slice(0,10)===L.todayStr
     &&["积分兑换","积分兑券","积分兑菜","积分兑礼"].indexOf(x.type)>=0}));
if(L.mr.ptsExDailyTimes>0&&L.todayLed.length>=L.mr.ptsExDailyTimes){
    toast("今日兑换已达 "+L.mr.ptsExDailyTimes+" 次上限");return null}
L.cost=(0);L.label=("");L.cashDue=(0);
L.exPromo=(memberPromoFor(L.mm3,"积分兑换日"));
}
function __fsc191(L){
L.ex=(L.exPromo&&L.exPromo.amt>0?L.exPromo.amt:L.mr.pointsExchange);
L.exAmt=(L.exPromo&&L.exPromo.gift>0?L.exPromo.gift:L.mr.pointsExchangeAmt);
L.tpl=(null);L.dish=(null);L.gift=(null);
if(L.pxType==="balance"){var __fshs160=[__fsc158],__fso159=null;for(var __fsi161=0;__fsi161<__fshs160.length;__fsi161++){__fso159=__fshs160[__fsi161](L);if(__fso159)break}if(__fso159){if(__fso159.__r)return __fso159;}}else{var __fshs180=[__fsc178],__fso179=null;for(var __fsi181=0;__fsi181<__fshs180.length;__fsi181++){__fso179=__fshs180[__fsi181](L);if(__fso179)break}if(__fso179){if(__fso179.__r)return __fso179;}}
}
function __fsc192(L){
if(L.mr.ptsExMin>0&&L.cost<L.mr.ptsExMin){toast("未达兑换门槛 "+L.mr.ptsExMin+" 分");return null}
L.todayPts=(-L.todayLed.reduce(function(a,x){return a+(x.points||0)},0));
if(L.mr.ptsExDailyPoints>0&&L.todayPts+L.cost>L.mr.ptsExDailyPoints){
    toast("今日兑换积分将超上限 "+L.mr.ptsExDailyPoints+" 分（已用 "+L.todayPts+"）");return null}
if((L.mm3.points||0)<L.cost){
    toast("积分不足，还差 "+(L.cost-(L.mm3.points||0))+" 分（当前 "+L.mm3.points+" 分）");return null}
if(L.cashDue>0&&!(($("#px-cash-confirm")||{}).checked)){
    toast("礼品加现金 "+money(L.cashDue)+"，先收款并勾选已收现金补差");return null}
}
function __fsc193(L){
if(L.pxType==="coupon"){
    if(couponIssueHeadroom(L.tpl,L.mm3)<L.qty){
     toast("券库存不足或超限领（可兑 "+couponIssueHeadroom(L.tpl,L.mm3)
      +" 张），未发券未扣积分");return null}
    L.__up._couponIdsBefore=({});L.__up._ledgerIdsBefore=({});
    (L.mm3.coupons||[]).forEach(function(c){L.__up._couponIdsBefore[c.id]=1});
    (S.memberLedger||[]).forEach(function(x){L.__up._ledgerIdsBefore[x.id]=1});
    L.__up.issued=(0);for(L.qi=(0);L.qi<L.qty;L.qi++)L.__up.issued+=couponIssueLimited(L.tpl,[L.mm3],"积分兑券");
    if(L.__up.issued<L.qty){
     /* 事务回滚: 已发券/流水/库存全部撤回, 不免费得券 */
     L.mm3.coupons=(L.mm3.coupons||[]).filter(function(c){return L.__up._couponIdsBefore[c.id]});
     L.mm3.coupon=L.mm3.coupons.filter(function(c){return !c.used})[0]||L.mm3.coupons[0]||null;
     S.memberLedger=(S.memberLedger||[]).filter(function(x){return L.__up._ledgerIdsBefore[x.id]});
     L.tpl.stock=(L.tpl.stock||0)+L.__up.issued;L.tpl.issued=Math.max(0,(L.tpl.issued||0)-L.__up.issued);
     toast("券库存/限领不足，未发券未扣积分");return null}}
L.mm3.points-=L.cost;
}
function __fsc194(L){
if(L.pxType==="balance"){var __fshs184=[__fsc182],__fso183=null;for(var __fsi185=0;__fsi185<__fshs184.length;__fsi185++){__fso183=__fshs184[__fsi185](L);if(__fso183)break}if(__fso183){if(__fso183.__r)return __fso183;}}else{var __fshs188=[__fsc186],__fso187=null;for(var __fsi189=0;__fsi189<__fshs188.length;__fsi189++){__fso187=__fshs188[__fsi189](L);if(__fso187)break}if(__fso187){if(__fso187.__r)return __fso187;}}
save();
closeModal();
render();
toast(L.mm3.name+" 已用 "+L.cost+" 积分兑换 "+L.label);
return null
}
function __fsh157(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc190,__fsc191,__fsc192,__fsc193,__fsc194];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc196(L){
L.mpa=(memberById(L.id));
showModal("<h2>积分增减 · "+esc(L.mpa.name)+"</h2><p>当前积分 "+L.mpa.points+"</p>"
    +'<label class="f"><span>增减积分</span><input id="pa-pts" type="number" value="100"></label>'
    +'<label class="f"><span>原因</span><input id="pa-note" placeholder=""></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="member-points-adjust-do" data-id="'+L.id+'">确认</button></div>');
return null
}
function __fsh195(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc196];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc198(L){
L.mpd2=(memberById(L.id));
L.ppts=(parseInt($("#pa-pts").value,10)||0);
if(!L.ppts){toast("填积分");return null}
if(L.mpd2.points+L.ppts<0){toast("积分不足");return null}
L.mpd2.points+=L.ppts;
memberLedger(L.mpd2,"积分调整",0,L.ppts,$("#pa-note").value.trim());
closeModal();
render();
toast("积分已调整为 "+L.mpd2.points);
return null
}
function __fsh197(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc198];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc200(L){
memberCouponsModal(L.id);
return null
}
function __fsh199(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc200];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc202(L){
L.mdm=(memberById(L.id));
L.mdc=(L.mdm&&(L.mdm.coupons||[]).filter(function(c){return c.id===L.el.getAttribute("data-v")})[0]);
if(!L.mdc){toast("这张券不在了");return null}
showModal("<h2>删除优惠券</h2><p>确认删除「"+esc(L.mdc.name)+"」？删了不能恢复。</p>"
    +'<div class="foot"><button class="btn" data-act="member-coupons" data-id="'+L.id+'">取消</button>'
    +'<button class="btn danger big" data-act="member-coupon-del-do" data-id="'+L.id
    +'" data-v="'+L.mdc.id+'">确认删除</button></div>');
return null
}
function __fsh201(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc202];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc204(L){
L.ddm=(memberById(L.id));
if(L.ddm){L.__up.before=((L.ddm.coupons||[]).length);
    L.ddm.coupons=(L.ddm.coupons||[]).filter(function(c){return c.id!==L.el.getAttribute("data-v")});
    L.ddm.coupon=L.ddm.coupons.filter(function(c){return !c.used})[0]||L.ddm.coupons[0]||null;
    if(L.ddm.coupons.length<L.__up.before){log("删除优惠券",L.ddm.name);save()}}
render();
memberCouponsModal(L.id);
toast("已删除");
return null
}
function __fsh203(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc204];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc206(L){
L.mim=(memberById(L.id));
L.mit=(S.coupons.filter(function(c){return c.id===(($("#mc-tpl")||{}).value||"")})[0]);
L.miq=(Math.max(1,Math.min(99,parseInt(($("#mc-qty")||{}).value,10)||1)));
if(!L.mim||!L.mit){toast("先选优惠券");return null}
L.mid2=(0);
for(L.mqi=(0);L.mqi<L.miq;L.mqi++)L.mid2+=couponIssueLimited(L.mit,[L.mim],"单独发券");
render();
memberCouponsModal(L.id);
toast(L.mid2?("已发 "+L.mid2+" 张："+L.mit.name):"没发出去：超每人限领或库存不足");
return null
}
function __fsh205(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc206];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc208(L){
L.mpm=(memberById(L.id));
if(!S.mktExtra)S.mktExtra={};
S.mktExtra.packName=(($("#mc-pack-name")||{}).value||"").trim()||"会员权益包";
L.mpids=([($("#mc-pack1")||{}).value,($("#mc-pack2")||{}).value,($("#mc-pack3")||{}).value].filter(Boolean));
S.mktExtra.packC1=L.mpids[0]||"";
S.mktExtra.packC2=L.mpids[1]||"";
S.mktExtra.packC3=L.mpids[2]||"";
L.mpt=(L.mpids.map(function(x){return S.coupons.filter(function(c){return c.id===x})[0]}).filter(Boolean));
if(!L.mpm||!L.mpt.length){toast("选包内券");return null}
L.mpn=(0);
L.mpt.forEach(function(t){L.mpn+=couponIssueLimited(t,[L.mpm],S.mktExtra.packName)});
log("券包发放",S.mktExtra.packName+" "+L.mpm.name+" "+L.mpn+"张");
render();
memberCouponsModal(L.id);
toast(L.mpn?(S.mktExtra.packName+" 已发 "+L.mpn+" 张"):"没发出去：超每人限领或库存不足");
return null
}
function __fsh207(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc208];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc210(L){
L.mco=(memberById(L.id));
L.mcoTpls=(S.coupons.filter(function(c){return c.on}));
showModal("<h2>发优惠券 · "+esc(L.mco.name)+"</h2>"
    +(L.mcoTpls.length?'<label class="f"><span>选择优惠券</span><select id="co1-tpl">'
      +L.mcoTpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
       +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("")+"</select></label>"
      :'<p class="muted">暂无已启用的优惠券（已关闭的模板不能发，先去营销活动启用）</p>')
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(L.mcoTpls.length?'<button class="btn pri" data-act="member-coupon-one-do" data-id="'+L.id+'">发给这位会员</button>':"")
    +"</div>");
return null
}
function __fsh209(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc210];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc212(L){
L.mcod=(memberById(L.id));
L.tpl=(S.coupons.filter(function(c){return c.id===(($("#co1-tpl")||{}).value||"")})[0]);
if(!L.mcod||!L.tpl){toast("先选会员和优惠券");return null}
if(!L.tpl.on){toast("这张券模板已关闭，不能发，先启用再发");return null}
if(!couponIssueLimited(L.tpl,[L.mcod],"单独发券")){
    toast("没发出去：超每人限领或模板库存不足");return null}
closeModal();
render();
toast("已给 "+L.mcod.name+" 发券："+L.tpl.name);
return null
}
function __fsh211(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc212];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc214(L){
ensureMemberCfg();
L.bcTpls=(S.coupons.filter(function(c){return c.on}));
showModal("<h2>批量发券</h2>"
    +(L.bcTpls.length?'<label class="f"><span>选择优惠券</span><select id="bc-tpl">'
      +L.bcTpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
       +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("")+"</select></label>"
      +'<label class="f"><span>发给谁</span><select id="bc-target"><option>全部会员</option>'
      +memberLevelsSorted().map(function(l){return "<option>"+esc(l.name)+"</option>"}).join("")
      +"</select></label>"
      :'<p class="muted">暂无已启用的优惠券（已关闭的模板不能发，先去营销活动启用）</p>')
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(L.bcTpls.length?'<button class="btn pri big" data-act="member-batch-coupon-do">确认发券</button>':"")
    +"</div>");
return null
}
function __fsh213(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc214];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc216(L){
L.btpl=(S.coupons.filter(function(c){
    return c.id===$("#bc-tpl").value})[0]);
if(!L.btpl||!L.btpl.on){toast("这张券模板已关闭，不能发，先启用再发");return null}
L.btargets=(applicableMembers($("#bc-target").value));
L.bDone=(couponIssueLimited(L.btpl,L.btargets,"批量发券"));
log("批量发券",L.btpl.name+" "+L.bDone+"人");
closeModal();
render();
toast(L.bDone?"已给 "+L.bDone+" 位会员发券："+L.btpl.name
    +(L.bDone<L.btargets.length?"，其余超每人限领或库存不足":"")
    :"没发出去：都超每人限领或库存不足");
return null
}
function __fsh215(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc216];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc218(L){
L.pn3=(0);L.pchg=([]);
window._mpChanged={};
S.dishes.forEach(function(d){var inp=$("#mprice-"+d.id);
    if(inp){var nv=Math.max(0,parseFloat(inp.value)||0);
     if(nv!==d.member){L.pchg.push(d.name+" "+money(d.member)+"→"+money(nv));
      window._mpChanged[d.id]=1}
     d.member=nv;L.pn3++}});
window._mpMsg=L.pchg.length
    ?"已保存：改了 "+L.pchg.length+" 道（"+L.pchg.slice(0,12).join("、")
     +(L.pchg.length>12?" 等":"")+"），红字行就是改过的。"
    :"已保存：这次没有改动，会员价和原来一样。";
log("会员价设置","改 "+L.pchg.length+" 道");
save();
render();
revealId("memberPrice");
toast(window._mpMsg);
return null
}
function __fsh217(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc218];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc220(L){
L.cat=($("#mp-cat").value);
L.rate=((parseFloat($("#mp-rate").value)||10)/10);L.bn=(0);L.bchg=([]);
window._mpChanged={};
S.dishes.forEach(function(d){if(L.cat==="全部"||d.cat===L.cat){
    var nv=Math.round(d.price*L.rate*10)/10;L.bn++;
    if(nv!==d.member){L.bchg.push(d.name+" "+money(d.member)+"→"+money(nv));
     window._mpChanged[d.id]=1}
    d.member=nv}});
window._mpMsg=!L.bn
    ?"没生成："+L.cat+" 分类里没有菜。"
    :L.bchg.length
     ?"已生成并保存："+L.cat+" 共 "+L.bn+" 道，按 "+(L.rate*10)+" 折改了 "
      +L.bchg.length+" 道（"+L.bchg.slice(0,12).join("、")
      +(L.bchg.length>12?" 等":"")+"），红字行就是改过的。"
     :"已生成："+L.cat+" 共 "+L.bn+" 道按 "+(L.rate*10)
      +" 折算完和原来一样，没有变化。";
log("会员价批量生成",window._mpMsg);
save();
render();
revealId("memberPrice");
toast(window._mpMsg);
return null
}
function __fsh219(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc220];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc222(L){
L.mso=(memberById(L.id));
showModal("<h2>发短信 · "+esc(L.mso.name)+"</h2><p class='muted'>"+esc(maskPhone(L.mso.phone))
    +" · "+esc(L.mso.level)+" · 积分 "+L.mso.points+" · 余额 "+money(L.mso.balance)+"</p>"
    +'<label class="f"><span>短信内容（{姓名} {店名} {积分} {余额} 自动替换）</span>'
    +'<textarea id="sms-one-text" rows="3">{姓名} {店名} 会员活动，积分{积分}，余额{余额}</textarea></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="member-sms-one-do" data-id="'+L.id+'">发送短信</button></div>');
return null
}
function __fsh221(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc222];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc224(L){
L.msod=(memberById(L.id));
L.sn=(sendMemberSms([L.msod],$("#sms-one-text").value.trim(),"会员短信"));
closeModal();
render();
toast(L.sn?"短信已进入发送队列（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");
return null
}
function __fsh223(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc224];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc226(L){
ensureMemberCfg();
L.target=($("#sms-target").value);L.targets2=L.targets2;
if(L.target==="本月生日会员"){
    L.__up.mmth=(localToday().slice(5,7));
    L.targets2=S.members.filter(function(m){
     return m.birthday&&String(m.birthday).slice(-5).slice(0,2)===L.__up.mmth})}
   else L.targets2=applicableMembers(L.target);
L._seenPh=({});
L.targets2.forEach(function(m){L._seenPh[String(m.phone||"")]=1});
_smsExtraPhones.forEach(function(ph){if(!L._seenPh[ph])L.targets2.push(
    {id:"",name:"",phone:ph,level:"",points:0,balance:0})});
if(!L.targets2.length){toast("发送对象里没有会员，也没有添加手机号");return null}
L.sn2=(sendMemberSms(L.targets2,$("#sms-text").value.trim(),$("#sms-tpl").value));
if(L.sn2)_smsExtraPhones=[];
render();
toast(L.sn2?"短信已进入发送队列 "+L.sn2+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");
return null
}
function __fsh225(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc226];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc228(L){
L.irows=(impTplRows());
download("会员导入模板.csv","\ufeff"+L.irows.map(function(r){
    return r.map(impCsvCell).join(",")}).join("\n")+"\n","text/csv");
toast("CSV 导入模板已下载，照格式填好再导入");
return null
}
function __fsh227(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc228];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc230(L){
L.rd4=(memberReportData());
L.mrows=([["会员报表",L.rd4.label],["会员人数",L.rd4.ms.length],
    ["新增会员",L.rd4.newN],["升级人数",L.rd4.upgradeN],
    ["储值余额",Math.round(L.rd4.balTotal*100)/100],
    ["其中赠送余额",Math.round(L.rd4.giftBal*100)/100],
    ["充值笔数",L.rd4.rechargeN],["充值金额",Math.round(L.rd4.rechargeAmt*100)/100],
    ["赠送金额",Math.round(L.rd4.giftAmt*100)/100],
    ["储值消费",Math.round(L.rd4.balSpend*100)/100],
    ["会员消费金额",Math.round(L.rd4.spendAmt*100)/100],
    ["会员消费单数",L.rd4.bills.length],
    ["积分发放",L.rd4.ptsIn],["积分消耗",L.rd4.ptsOut],["积分余额",L.rd4.ptsTotal],
    ["开卡费笔数",L.rd4.cardFeeN],["开卡费金额",Math.round(L.rd4.cardFeeAmt*100)/100],
    [],["等级分布","人数","占比%","累计消费","人均消费","储值余额","开卡费"]]);
L.rd4.levels.forEach(function(l){L.mrows.push([l.name,l.n,
    Math.round(l.pct*10)/10,Math.round(l.spent*100)/100,
    Math.round(l.avg*100)/100,Math.round(l.bal*100)/100,Math.round((l.cardFee||0)*100)/100])});
L.mrows.push(["合计",L.rd4.levels.reduce(function(a,l){return a+l.n},0),100,
    Math.round(L.rd4.levels.reduce(function(a,l){return a+l.spent},0)*100)/100,"",
    Math.round(L.rd4.levels.reduce(function(a,l){return a+l.bal},0)*100)/100]);
impDownloadXlsx(L.mrows,"会员报表-"+today()+".xlsx","会员报表");
toast("会员报表已导出Excel");
return null
}
function __fsh229(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc230];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc232(L){
L.rd3=(memberReportData());
L.lines=(["会员报表 "+L.rd3.label+(L.rd3.level!=="全部"?" · "+L.rd3.level:"")+" "+today(),
    "------------------------------",
    "会员人数 "+L.rd3.ms.length+" 人 · 新增 "+L.rd3.newN+" · 升级 "+L.rd3.upgradeN,
    "储值余额 "+money(L.rd3.balTotal)+"（赠送 "+money(L.rd3.giftBal)+"）",
    "充值 "+L.rd3.rechargeN+" 笔 "+money(L.rd3.rechargeAmt)+" · 赠送 "+money(L.rd3.giftAmt),
    "储值消费 "+money(L.rd3.balSpend),
    "会员消费 "+money(L.rd3.spendAmt)+" · "+L.rd3.bills.length+" 单 · 客单 "
     +(L.rd3.bills.length?money(L.rd3.spendAmt/L.rd3.bills.length):"—"),
    "积分发放 "+L.rd3.ptsIn+" · 消耗 "+L.rd3.ptsOut+" · 余额 "+L.rd3.ptsTotal+" 分",
    "开卡费 "+L.rd3.cardFeeN+" 笔 · "+money(L.rd3.cardFeeAmt),
    "------------------------------","等级分布"]);
L.rd3.levels.forEach(function(l){
    L.lines.push(l.name+" "+l.n+" 人 · 累计 "+money(l.spent)+" · 余额 "+money(l.bal)+" · 开卡费 "+money(l.cardFee||0))});
L.lines.push("------------------------------",
    "本月生日 "+L.rd3.birthMonth.length+" 人 · 未来30天 "+L.rd3.in30.length+" 人",
    "30天未到店 "+L.rd3.churn30+" 人 · 60天 "+L.rd3.churn60+" 人 · 90天 "+L.rd3.churn90+" 人");
enqueuePrint("会员报表",L.lines.join("\n"),"前台","");
toast("会员报表已送打印");
return null
}
function __fsh231(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc232];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc234(L){
ensureMemberCfg();
S.memberRules.crossStore=!!($("#mr-cross")||{}).checked;
S.memberRules.blacklistBlock=!!($("#mr-black-block")||{}).checked;
render();
toast("跨店/黑名单设置已保存");
return null
}
function __fsh233(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc234];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc236(L){
impDownloadXlsx(impTplRows(),"会员导入模板.xlsx");
toast("Excel 导入模板已下载，照格式填好再导入");
return null
}
function __fsh235(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc236];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleMemberAct=Object.create(null);
__T_handleMemberAct["member-search"]=function(Lup,act,el,id){return __fsh72(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-search-clear"]=function(Lup,act,el,id){return __fsh74(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-page"]=function(Lup,act,el,id){return __fsh76(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-add"]=function(Lup,act,el,id){return __fsh78(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-detail"]=function(Lup,act,el,id){return __fsh99(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-detail-save"]=function(Lup,act,el,id){return __fsh101(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-blacklist"]=function(Lup,act,el,id){return __fsh104(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-del"]=function(Lup,act,el,id){return __fsh106(Lup,this,arguments,act,el,id)};
__T_handleMemberAct["member-del-do"]=function(Lup,act,el,id){return __fsh108(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-card"]=function(Lup,act,el,id){return __fsh110(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-pass"]=function(Lup,act,el,id){return __fsh112(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-pass-code"]=function(Lup,act,el,id){return __fsh114(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-pass-do"]=function(Lup,act,el,id){return __fsh116(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-card-status"]=function(Lup,act,el,id){return __fsh119(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-card-bind"]=function(Lup,act,el,id){return __fsh121(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-card-bind-do"]=function(Lup,act,el,id){return __fsh123(Lup,this,arguments,act,el,id)};
__T_handleMemberAct["member-card-manual"]=function(Lup,act,el,id){return __fsh125(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-card-reissue"]=function(Lup,act,el,id){return __fsh127(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-recharge"]=function(Lup,act,el,id){return __fsh129(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-recharge-do"]=function(Lup,act,el,id){return __fsh131(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-recharge-pick"]=function(Lup,act,el,id){return __fsh145(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-balance-pick"]=function(Lup,act,el,id){return __fsh147(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-balance-adjust"]=function(Lup,act,el,id){return __fsh149(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-balance-adjust-do"]=function(Lup,act,el,id){return __fsh151(Lup,this,arguments,act,el,id)};
__T_handleMemberAct["member-points"]=function(Lup,act,el,id){return __fsh154(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-points-do"]=function(Lup,act,el,id){return __fsh157(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-points-adjust"]=function(Lup,act,el,id){return __fsh195(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-points-adjust-do"]=function(Lup,act,el,id){return __fsh197(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-coupons"]=function(Lup,act,el,id){return __fsh199(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-coupon-del"]=function(Lup,act,el,id){return __fsh201(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-coupon-del-do"]=function(Lup,act,el,id){return __fsh203(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-coupon-issue"]=function(Lup,act,el,id){return __fsh205(Lup,this,arguments,act,el,id)};
__T_handleMemberAct["member-coupon-pack"]=function(Lup,act,el,id){return __fsh207(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-coupon-one"]=function(Lup,act,el,id){return __fsh209(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-coupon-one-do"]=function(Lup,act,el,id){return __fsh211(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-batch-coupon"]=function(Lup,act,el,id){return __fsh213(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-batch-coupon-do"]=function(Lup,act,el,id){return __fsh215(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-price-save"]=function(Lup,act,el,id){return __fsh217(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-price-batch"]=function(Lup,act,el,id){return __fsh219(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-sms-one"]=function(Lup,act,el,id){return __fsh221(Lup,this,arguments,act,el,id)};
__T_handleMemberAct["member-sms-one-do"]=function(Lup,act,el,id){return __fsh223(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-sms-send"]=function(Lup,act,el,id){return __fsh225(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-import-template"]=function(Lup,act,el,id){return __fsh227(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-report-export"]=function(Lup,act,el,id){return __fsh229(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-report-print"]=function(Lup,act,el,id){return __fsh231(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-rule-save"]=function(Lup,act,el,id){return __fsh233(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-import-template-xlsx"]=function(Lup,act,el,id){return __fsh235(Lup,this,arguments,act,el,id)};__T_handleMemberAct["member-card-replace"]=__T_handleMemberAct["member-card-reissue"];
function handleMemberAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleMemberAct,L.act)?__T_handleMemberAct[L.act]:__T_handleMemberAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
