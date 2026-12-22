/* split-deep2: modules/cashier/21-actions-b.js 第3866-4651行 (part 7/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：会员模块动作（原 switch 内 member- 分支原样搬出） */
function __fsc73(L){
memSearchQ=$("#mem-search").value;
memPage=1;
memLevelF=$("#mem-level-f").value;
memCardF=$("#mem-card-f").value;
render();
L.ml=(document.getElementById("memberList"));
if(L.ml)L.ml.scrollIntoView({block:"start"});
return null
}
function __fsh72(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc73];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc75(L){
memSearchQ="";
memLevelF="全部等级";
memCardF="全部状态";
memPage=1;
render();
return null
}
function __fsh74(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc75];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc77(L){
memPage+=(L.el.getAttribute("data-v")==="next"?1:-1);
render();
L.ml2=(document.getElementById("memberList"));
if(L.ml2)L.ml2.scrollIntoView({block:"start"});
return null
}
function __fsh76(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc77];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp79(L){return (L.cardIn||newCardNo())}
function __fsp80(L){return ($("#mb-birthday").value||"")}
function __fsp81(L){return (($("#mb-gender")||{}).value||"")}
function __fsp82(L){return (Math.max(0,parseFloat((($("#mb-cardfee")||{}).value))||0))}
function __fsp83(L){return ((($("#mb-paymethod")||{}).value)||"微信")}
function __fsp84(L){return ((($("#mb-note")||{}).value||"").trim())}
function __fsp85(L){return (($("#mb-channel")||{}).value||"手动添加")}
function __fsp86(L){return (S.currentStoreId||"")}
function __fsp87(L){return (($("#mb-cardtype")||{}).value||"个人卡")}
function __fsp88(L){return ((($("#mb-company")||{}).value||"").trim())}
function __fsp89(L){return ((($("#mb-family")||{}).value||"").split(/[,，、\s]+/)
     .filter(function(x){return /^1\d{10}$/.test(x)}))}
function __fsp90(L){return ((($("#mb-tags")||{}).value||"").split(/[,，、]/)
     .map(function(x){return x.trim()}).filter(Boolean))}
function __fsp91(L){return ((($("#mb-inviter")||{}).value||"").trim())}
function __fsp92(L){return ((($("#mb-commission")||{}).value||"").trim()||loginPersonName()||"经理")}
function __fsp93(L){return (loginPersonName()||"")}
function __fsp94(L){return ((($("#mb-address")||{}).value||"").trim())}
function __fsp95(L){return ((($("#mb-mpgroup")||{}).value)||"")}
function __fsc96(L){
ensureMemberCfg();
L.goRecharge=(L.el.getAttribute("data-v")==="recharge");
L.mn=($("#mb-name").value.trim());
if(!L.mn){toast("填姓名");return null}
L.mph=($("#mb-phone").value.trim().replace(/[\s\-]/g,""));
if(L.mph&&!/^1[3-9]\d{9}$/.test(L.mph)){toast("手机号不对（要 11 位手机号）");return null}
L.cardIn=($("#mb-card").value.trim());
if(L.cardIn&&S.members.some(function(m){return m.cardNo===L.cardIn})){
    toast("这个卡号已被使用");return null}
L.dupPhone=(L.mph?S.members.filter(function(m){return m.phone===L.mph})[0]:null);
if(L.dupPhone){toast("手机号已有会员，不能同号再开卡，去会员查询找他");return null}
L.nm2=(({id:(uid("m")),name:(L.mn),phone:(L.mph),level:($("#mb-level").value),balance:(0),points:(0),totalSpent:(0),cardNo:__fsp79(L),cardStatus:("正常"),birthday:__fsp80(L),gender:__fsp81(L),cardFee:__fsp82(L),cardFeeMethod:__fsp83(L),note:__fsp84(L),source:__fsp85(L),joinedAt:(today()),storeId:__fsp86(L),coupon:(null),coupons:([]),cardType:__fsp87(L),company:__fsp88(L),familyPhones:__fsp89(L),tags:__fsp90(L),invitedByPhone:__fsp91(L),commissionPerson:__fsp92(L),openedBy:__fsp93(L),address:__fsp94(L),mpGroupId:__fsp95(L),cards:([]),blacklist:(false)}));
S.members.unshift(L.nm2);
L.openAmt=(parseFloat(($("#mb-balance")||{}).value)||0);
if(L.openAmt>0){L.__up.og=(rcGiftFor(L.openAmt,L.nm2));L.__up.op=(rcPointsFor(L.nm2,L.openAmt));
    L.nm2.balance=Math.round((L.openAmt+L.__up.og)*100)/100;
    L.nm2.giftBalance=L.__up.og;L.nm2.points+=L.__up.op;
    memberLedger(L.nm2,"储值",L.openAmt,0,"开卡储值");
    if(L.__up.og||L.__up.op)memberLedger(L.nm2,"储值赠送",L.__up.og,L.__up.op,"开卡储值赠送")}
L.addGift=(memApplySchemeGift(L.nm2,"手动开卡"));
mpApplyOpenGift(L.nm2);
}
function __fsc97(L){
L.openGift2=((S.promos||[]).filter(function(p){
    return p.type==="开卡礼"&&promoActiveNow(p)})[0]);
if(L.openGift2)mktIssueCoupon(L.openGift2,L.nm2,"开卡礼");
memberLedger(L.nm2,"开卡",L.openAmt,0,"提成人 "+L.nm2.commissionPerson);
if(L.nm2.cardFee>0)memberLedger(L.nm2,"开卡费",L.nm2.cardFee,0,(L.nm2.cardFeeMethod||"")+" 提成人 "+L.nm2.commissionPerson);
log("开卡",L.nm2.name+" "+L.nm2.cardNo+" "+L.nm2.level+(L.nm2.cardFee>0?" 开卡费 "+money(L.nm2.cardFee)+"（"+(L.nm2.cardFeeMethod||"")+"）":"")+" 提成人 "+L.nm2.commissionPerson);
printMemberTicket(L.nm2,"会员开卡单",L.openAmt,L.nm2.giftBalance||0,L.nm2.points||0,"",L.nm2.commissionPerson);
L.bindT=((view==="biz"&&curTable)?tableById(curTable):null);
if(L.bindT)L.bindT.memberId=L.nm2.id;
}
function __fsc98(L){
if(L.goRecharge){if(typeof coJoinReturn!=="undefined")coJoinReturn=null;
    closeModal();
    window._rcInlineMemberId=L.nm2.id;rcMemberId=L.nm2.id;rcMode="fixed";
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel.members="日常办理";
    view="members";curTable=null;render();
    L.__up._rchEl=(document.getElementById("memberRecharge"));
    if(L.__up._rchEl){L.__up._rchEl.style.display="";L.__up._rchEl.scrollIntoView({block:"start"})}
    try{rcRefresh()}catch(e){}
    toast("会员已开卡："+L.nm2.name+" · 卡号 "+L.nm2.cardNo+"，在储值界面充值");return null}
if(typeof coJoinReturn!=="undefined"&&coJoinReturn){
    coJoinRestore(L.nm2.id);
    toast("会员已开卡："+L.nm2.name+" · "+L.nm2.level+" · 卡号 "+L.nm2.cardNo
     +" · 已选本单会员");return null}
render();
showModal("<h2>办会员成功</h2>"
    +'<p style="font-size:17px"><b>'+esc(L.nm2.name)+'</b> · '+esc(L.nm2.level)
    +' · 卡号 '+esc(L.nm2.cardNo)+(L.bindT?" · 已绑定 "+esc(L.bindT.name):"")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">完成</button>'
    +'<button class="btn pri big" data-act="member-recharge" data-id="'+L.nm2.id+'">去储值</button></div>');
toast("会员已开卡："+L.nm2.name+" · "+L.nm2.level+" · 卡号 "+L.nm2.cardNo
    +(L.bindT?" · 已绑定 "+L.bindT.name:""));
return null
}
function __fsh78(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc96,__fsc97,__fsc98];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc100(L){
memDetailTx="全部";
showMemberDetail(L.id);
return null
}
function __fsh99(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc100];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc102(L){
L.mds=(memberById(L.id));
if(!L.mds)return null
L._mdPhone=($("#md-phone").value.trim().replace(/[\s\-]/g,"").replace(/^\+?86(?=1\d{10}$)/,""));
if(L._mdPhone&&!/^1[3-9]\d{9}$/.test(L._mdPhone)){toast("手机号不对（要 11 位手机号）");return null}
if(L._mdPhone&&S.members.some(function(m){return m.id!==L.mds.id&&m.phone===L._mdPhone})){
    toast("这个手机号已有其他会员，不能同号");return null}
L.mds.name=$("#md-name").value.trim()||L.mds.name;
L.mds.phone=L._mdPhone;
if($("#md-gender"))L.mds.gender=$("#md-gender").value;
if($("#md-birthday").value)L.mds.birthday=$("#md-birthday").value;
L.mds.level=$("#md-level").value;
if($("#md-mpgroup"))L.mds.mpGroupId=$("#md-mpgroup").value;
if($("#md-tags"))L.mds.tags=$("#md-tags").value.split(/[,，、]/)
    .map(function(x){return x.trim()}).filter(Boolean);
if($("#md-cardtype"))L.mds.cardType=$("#md-cardtype").value;
}
function __fsc103(L){
if($("#md-company"))L.mds.company=$("#md-company").value.trim();
if($("#md-family"))L.mds.familyPhones=$("#md-family").value.split(/[,，、\s]+/)
    .filter(function(x){return /^1\d{10}$/.test(x)});
if($("#md-black-reason"))L.mds.blackReason=$("#md-black-reason").value.trim();
if($("#md-address"))L.mds.address=$("#md-address").value.trim();
if($("#md-note"))L.mds.note=$("#md-note").value.trim();
closeModal();
render();
toast("会员资料已保存");
return null
}
function __fsh101(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc102,__fsc103];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc105(L){
L.mbk=(memberById(L.id));
if(!L.mbk)return null
L.mbk.blacklist=L.el.getAttribute("data-v")==="1";
if(L.mbk.blacklist&&$("#md-black-reason"))
    L.mbk.blackReason=$("#md-black-reason").value.trim();
memberLedger(L.mbk,"黑名单",0,0,L.mbk.blacklist
    ?"加入黑名单"+(L.mbk.blackReason?"："+L.mbk.blackReason:""):"移出黑名单");
log("会员黑名单",L.mbk.name+(L.mbk.blacklist?" 加入":" 移出"));
closeModal();
render();
toast(L.mbk.name+(L.mbk.blacklist?" 已加入黑名单，结账拦截":" 已移出黑名单"));
return null
}
function __fsh104(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc105];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc107(L){
L.mdel=(memberById(L.id));
if(!L.mdel)return null
L._delBlock=(memberDeleteBlock(L.mdel));
if(L._delBlock){showModal("<h2>不能删除会员 "+esc(L.mdel.name)+"</h2><p>"+esc(L._delBlock)
    +"。清完再删。</p>"
    +'<div class="foot"><button class="btn" data-act="close">知道了</button></div>');return null}
showModal("<h2>删除会员 "+esc(L.mdel.name)+"？</h2><p>积分 "+L.mdel.points
    +" 将一并删除，不能恢复。历史账单流水保留备查，同手机号重开卡不会继承。</p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger" data-act="member-del-do" data-id="'+L.id+'">确认删除</button></div>');
return null
}
function __fsh106(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc107];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc109(L){
L.mdd=(memberById(L.id));
L._delBlock2=(memberDeleteBlock(L.mdd));
if(L._delBlock2){toast(L._delBlock2);return null}
S.members=S.members.filter(function(m){return m.id!==L.id});
try{if(window.dscjDb&&window.dscjDb.bigDeleteMember)window.dscjDb.bigDeleteMember(testMode?"pcpos_test_v1":"pcpos_v1",L.id)}catch(e){}
log("删除会员",L.mdd?L.mdd.name+" "+L.mdd.phone:"");
closeModal();
render();
toast("会员已删除");
return null
}
function __fsh108(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc109];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc111(L){
ensureMemberCfg();
L.mc2=(memberById(L.id));
if(!L.mc2)return null
showModal("<h2>会员卡 · "+esc(L.mc2.name)+"</h2>"
    +'<div class="member-card"><div class="mc-store">'+esc(S.store.name)+" · "+esc(L.mc2.level)+"会员</div>"
    +'<div class="mc-num">'+esc(L.mc2.cardNo)+"</div>"
    +'<div style="color:rgba(245,241,230,.75)">'+esc(L.mc2.name)+" · "+esc(L.mc2.phone||"未绑定手机号")
    +" · "+esc(L.mc2.cardStatus)+"</div>"
    +'<div class="mc-row"><div><div class="mc-v">'+money(L.mc2.balance-(L.mc2.giftBalance||0))+'</div><div class="mc-l">储值余额</div></div>'
    +'<div><div class="mc-v">'+money(L.mc2.giftBalance||0)+'</div><div class="mc-l">赠送余额</div></div>'
    +'<div><div class="mc-v">'+L.mc2.points+'</div><div class="mc-l">积分</div></div>'
    +'<div><div class="mc-v">'+money(memberSpentBills(L.mc2))+'</div><div class="mc-l">累计消费</div></div></div>'
    +'<div style="margin-top:20px;background:#fff;border-radius:16px;padding:12px;width:fit-content">'
    +'<div data-qr="MEMBER:'+esc(L.mc2.cardNo)+'" data-size="132"></div></div>'
    +'<div class="muted" style="color:rgba(245,241,230,.6);margin-top:10px"></div></div>'
    +'<div class="row" style="margin-top:18px;flex-wrap:wrap">'
    +'<button class="btn" data-act="member-card-bind" data-id="'+L.id+'">'
    +(L.mc2.phone?"更换绑定手机号":"绑定手机号")+"</button>"
    +'<button class="btn" data-act="member-card-replace" data-id="'+L.id+'" data-v="same">补办实体卡</button>'
    +(L.mc2.cardStatus!=="挂失"&&L.mc2.cardStatus!=="注销"
      ?'<button class="btn" data-act="member-card-status" data-id="'+L.id+'" data-s="挂失">挂失</button>':"")
    +(L.mc2.cardStatus==="挂失"
      ?'<button class="btn pri" data-act="member-card-status" data-id="'+L.id+'" data-s="正常">解除挂失</button>':"")
    +'<button class="btn" data-act="member-card-replace" data-id="'+L.id+'" data-v="new">卡遗损补办</button>'
    +'<span class="row" style="gap:6px"><input id="mc-new-cardno" placeholder="指定新卡号（实体卡预印号）" aria-label="指定新卡号" style="width:190px">'
    +'<button class="btn" data-act="member-card-manual" data-id="'+L.id+'">按指定卡号补办</button></span>'
    +(L.mc2.cardStatus!=="冻结"&&L.mc2.cardStatus!=="注销"
      ?'<button class="btn" data-act="member-card-status" data-id="'+L.id+'" data-s="冻结">冻结</button>':"")
    +(L.mc2.cardStatus==="冻结"
      ?'<button class="btn pri" data-act="member-card-status" data-id="'+L.id+'" data-s="正常">解冻</button>':"")
    +(L.mc2.cardStatus!=="注销"
      ?'<button class="btn danger" data-act="member-card-status" data-id="'+L.id+'" data-s="注销">注销</button>'
      :'<button class="btn pri" data-act="member-card-status" data-id="'+L.id+'" data-s="正常">恢复会员卡</button>')
    +'<button class="btn" data-act="member-balance-adjust" data-id="'+L.id+'">调整储值金额</button>'
    +'<button class="btn" data-act="member-pass" data-id="'+L.id+'">会员密码</button>'
    +'<button class="btn teal" data-act="print-now">打印会员卡</button></div>'
    +''
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
renderQrs();
return null
}
function __fsh110(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc111];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc113(L){
L.mpw=(memberById(L.id));
if(!L.mpw)return null
showModal("<h2>会员密码 · "+esc(L.mpw.name)+"</h2>"
    +'<p class="muted">'+(L.mpw.payPassHash?"已设会员密码。改密码：输原密码，或发短信验证码到绑定手机号验证。"
      :"还没设会员密码。设6位数字密码，可用短信验证码验证本人。")
    +(L.mpw.phone?" 绑定手机 "+esc(maskPhone(L.mpw.phone)):" 未绑定手机号，先绑手机号才能收验证码")+"</p>"
    +(L.mpw.payPassHash?'<label class="f"><span>原密码</span><input id="mpw-old" type="password" inputmode="numeric" autocomplete="off"></label>':"")
    +'<div class="row"><input id="mpw-code" class="grow" inputmode="numeric" placeholder="短信验证码" aria-label="短信验证码">'
    +'<button class="btn" data-act="member-pass-code" data-id="'+L.id+'">发送验证码</button></div>'
    +'<label class="f"><span>新密码（6位数字）</span><input id="mpw-new" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>'
    +'<label class="f"><span>再输一次新密码</span><input id="mpw-new2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-pass-do" data-id="'+L.id+'">保存会员密码</button></div>');
return null
}
function __fsh112(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc113];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc115(L){
L.mpc=(memberById(L.id));
if(!L.mpc)return null
L._r=(smsCodeSend("memberpass:"+L.id,L.mpc.phone,"修改会员密码验证码"));
toast(L._r.msg);
return null
}
function __fsh114(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc115];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc117(L){
L.mpd=(memberById(L.id));
if(!L.mpd)return null
L._new=(($ ("#mpw-new")||{}).value||"");L._new2=(($("#mpw-new2")||{}).value||"");
if(!/^\d{6}$/.test(L._new)){toast("新密码要6位数字");return null}
if(L._new!==L._new2){toast("两次新密码不一样");return null}
L._code=((($("#mpw-code")||{}).value||"").trim());
L._old=((($("#mpw-old")||{}).value||"").trim());
}
function __fsc118(L){
if(L._code){L.__up._ck=(smsCodeCheck("memberpass:"+L.id,L._code));
    if(!L.__up._ck.ok){toast(L.__up._ck.msg);return null}}
   else if(L.mpd.payPassHash){
    if(!passVerify("member:"+L.id+":"+L._old,L.mpd.payPassHash)){
     toast("原密码不对，或发短信验证码验证");return null}}
L.mpd.payPassHash=passHash("member:"+L.id+":"+L._new);
memberLedger(L.mpd,"会员密码",0,0,L._code?"短信验证码验证后修改会员密码":"修改会员密码");
log("修改会员密码",L.mpd.name+" "+L.mpd.cardNo);
save();
closeModal();
render();
toast(L.mpd.name+" 会员密码已保存");
return null
}
function __fsh116(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc117,__fsc118];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc120(L){
L.mcs=(memberById(L.id));
L.mcs.cardStatus=L.el.getAttribute("data-s");
memberLedger(L.mcs,"会员卡",0,0,"卡状态改为"+L.mcs.cardStatus);
closeModal();
render();
toast(L.mcs.cardStatus==="正常"?L.mcs.name+" 会员卡已恢复正常"
    :L.mcs.name+" 会员卡已"+L.mcs.cardStatus);
return null
}
function __fsh119(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc120];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc122(L){
L.mcb=(memberById(L.id));
if(!L.mcb)return null
showModal("<h2>绑定手机号 · "+esc(L.mcb.name)+"</h2>"
    +'<p class="muted">卡号 '+esc(L.mcb.cardNo)
    +(L.mcb.phone?" · 当前绑定 "+esc(maskPhone(L.mcb.phone)):" · 未绑定手机号")
    +'。一个手机号只能绑定一张会员卡。</p>'
    +'<label class="f"><span style="color:#d92d20;font-weight:700">手机号 *</span>'
    +'<input id="mcb-phone" placeholder="11 位手机号" value="'+esc(L.mcb.phone||"")+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-card-bind-do" data-id="'+L.id+'">确认绑定</button></div>');
return null
}
function __fsh121(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc122];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc124(L){
L.mbd=(memberById(L.id));
if(!L.mbd)return null
L.newPhone=(($("#mcb-phone").value||"").trim().replace(/[\s\-]/g,"")
    .replace(/^\+?86(?=1\d{10}$)/,""));
if(!/^1[3-9]\d{9}$/.test(L.newPhone)){toast("手机号不对（要 11 位手机号）");return null}
if(S.members.some(function(m){return m.id!==L.mbd.id&&m.phone===L.newPhone})){
    toast("这个手机号已有其他会员卡，不能重复绑定");return null}
L.oldPhone=(L.mbd.phone||"");
L.mbd.phone=L.newPhone;
memberLedger(L.mbd,"会员卡",0,0,(L.oldPhone?"更换绑定手机号 "+L.oldPhone+" → ":"绑定手机号 ")+L.newPhone);
log("会员卡绑定手机号",L.mbd.name+" "+L.mbd.cardNo+" "+L.newPhone);
closeModal();
render();
toast(L.mbd.name+" 已绑定手机号 "+L.newPhone);
return null
}
function __fsh123(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc124];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc126(L){
L.mcm=(memberById(L.id));
if(!L.mcm)return null
L._newNo=((($("#mc-new-cardno")||{}).value||"").trim());
if(!L._newNo){toast("先填指定新卡号，或点「卡遗损补办」自动换号");return null}
if(!/^[A-Za-z0-9-]{4,20}$/.test(L._newNo)){toast("新卡号要4-20位字母/数字/连字符");return null}
if(L._newNo===String(L.mcm.cardNo||"")){toast("这就是当前卡号，不用补办");return null}
L._dupNo=(S.members.filter(function(m){return m.id!==L.mcm.id
     &&String(m.cardNo||"").toLowerCase()===L._newNo.toLowerCase()})[0]);
if(L._dupNo){toast("卡号 "+L._newNo+" 已被会员「"+L._dupNo.name+"」占用，换一个卡号");return null}
L._oldNo2=(L.mcm.cardNo);
L.mcm.cardNo=L._newNo;
L.mcm.cardStatus="正常";
memberLedger(L.mcm,"会员卡",0,0,"卡遗损补办（指定卡号）"+L._oldNo2+" → "+L._newNo+"（旧卡作废）");
log("卡遗损补办",L.mcm.name+" "+L._oldNo2+" → "+L._newNo+"（指定卡号）");
save();
closeModal();
render();
toast("已按指定卡号补办，新卡号 "+L._newNo+"，旧卡作废");
return null
}
function __fsh125(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc126];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc128(L){
L.mcr=(memberById(L.id));
if(!L.mcr)return null
L.sameNo=(L.el.getAttribute("data-v")==="same");
L.oldNo=(L.mcr.cardNo);
if(!L.sameNo)L.mcr.cardNo=newCardNo();
L.mcr.cardStatus="正常";
memberLedger(L.mcr,"会员卡",0,0,L.sameNo
    ?"补办实体卡（卡号不变 "+L.mcr.cardNo+"）"
    :"卡遗损补办 "+L.oldNo+" → "+L.mcr.cardNo+"（旧卡作废）");
log(L.sameNo?"补办实体卡":"卡遗损补办",L.mcr.name+" "+L.oldNo+" → "+L.mcr.cardNo);
closeModal();
render();
toast(L.sameNo?"已补办实体卡，卡号不变 "+L.mcr.cardNo
    :"已遗损补办，新卡号 "+L.mcr.cardNo+"，旧卡作废");
return null
}
function __fsh127(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc128];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc130(L){
ensureMemberCfg();
L.mm=(memberById(L.id));
if(!L.mm){toast("先办会员，办完才能储值");joinMemberModal();return null}
L.rp2=(rechargePromo(L.mm));
rcMode="fixed";
rcMemberId=L.id;
window._rcToken=uid("rct");
window._rcTokenUsed="";
showModal("<h2>储值充值</h2>"
    +'<input id="rc-member-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="rc-member-list">'+rcPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(L.mm.name)+'</span><span>储值余额</span><b>'+money(L.mm.balance-(L.mm.giftBalance||0))+"</b>"
    +"<span>赠送余额 "+money(L.mm.giftBalance||0)+" · 积分 "+L.mm.points
    +" · "+esc(L.mm.level)+" · 卡号 "+esc(L.mm.cardNo)+"</span></div>"
    +(L.rp2?'<p class="muted">进行中活动「'+esc(L.rp2.name)+"」：充 "+L.rp2.amt+" 送 "+L.rp2.gift
      +"，赠送金额和积分已自动算好，可改。</p>"
      :'<p class="muted">暂无进行中的充值活动，赠送金额和赠送积分可手动填。</p>')
    +'<div class="ba-seg"><button class="on" data-act="rc-mode" data-v="fixed">固定储值</button>'
    +'<button data-act="rc-mode" data-v="custom">自定义储值</button></div>'
    +'<div class="rc-tiers" id="rc-tiers">'+(function(){
     var _rcAmts=Array.from(new Set((S.rechargePacks||[])
      .filter(function(pk){return packOk(pk,L.mm)}).map(function(pk){return pk.amt})))
      .sort(function(a,b){return a-b});
     window._rcFirstAmt=_rcAmts.length?_rcAmts[0]:500;
     if(!_rcAmts.length)return '<p class="muted">暂无可用储值套餐，用自定义储值</p>';
     return _rcAmts.map(function(v){
      var g=rcGiftFor(v,L.mm),pt=rcPointsFor(L.mm,v);
      return '<button class="rc-tier" data-act="rc-tier" data-v="'+v+'"><b>充 '+v+"</b>"
       +"<span>赠送金额 "+g+" · 赠送积分 "+pt+" 分<br>到账 "+(v+g)+"</span></button>"}).join("")})()+"</div>"
    +'<label class="f" id="rc-custom-f" style="display:none"><span>自定义储值金额（元）</span>'
    +'<input id="rc-amt" type="number" min="0" step="0.01" placeholder="填实收储值金额，如 500" value="'+(window._rcFirstAmt||500)+'"></label>'
    +'<div class="cols"><label class="f"><span>赠送金额（元）</span>'
    +'<input id="rc-gift" type="number" min="0" step="0.01" placeholder="赠送金额，可改" value="'+rcGiftFor(window._rcFirstAmt||500,L.mm)+'"></label>'
    +'<label class="f"><span>赠送积分</span>'
    +'<input id="rc-points" type="number" min="0" step="1" placeholder="赠送积分，可改" value="'+rcPointsFor(L.mm,window._rcFirstAmt||500)+'"></label>'
    +'<label class="f"><span>收款方式（微信/支付宝扫码）</span><select id="rc-method">'
    +payMethodOptionsHtml()+'</select></label></div>'
    +'<label class="f"><span>助力/推荐人手机号（没有可不填）</span><input id="rc-inviter" placeholder="填推荐人手机号"></label>'
     +commissionFieldHtml("rc-commission",L.mm.commissionPerson)
    +'<div class="ba-preview" id="rc-preview"></div>'
    +'<p class="muted" id="rc-pay-note"></p>'
    +'<label class="f"><span>微信/支付宝扫码：扫客人付款码（不扫则出示收款码给客人扫）</span>'
    +'<input id="rc-auth" inputmode="numeric" '
    +'placeholder="扫客人微信/支付宝付款码" aria-label="储值付款码"></label>'
    +'<div id="rc-pay-qr" style="text-align:center;margin-top:8px"></div>'
    +'<p id="rc-pay-status" style="font-weight:800"></p>'
    +'<div class="foot"><button class="btn" data-act="member-balance-adjust" data-id="'+L.id+'">调整储值金额</button>'
    +'<button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-recharge-do" data-id="'+L.id+'">确认储值</button></div>',true,"mem-pick-modal");
L.rmq=($("#rc-member-q"));
if(L.rmq)L.rmq.addEventListener("input",function(){
    $("#rc-member-list").innerHTML=rcPickHtml(L.rmq.value)});
$("#rc-amt").addEventListener("input",function(){rcMode="custom";rcAuto();rcRefresh()});
["#rc-gift","#rc-points"].forEach(function(sel){
    $(sel).addEventListener("input",rcRefresh)});
L.rcNote=(function(){var el=$("#rc-pay-note");if(!el)return;
    var m=$("#rc-method").value;
    el.innerHTML=isOnlinePayMethod(m)
     ?(payReady()?"微信/支付宝扫码：确认储值后扫客人付款码或出示收款码，<b>到账才入余额</b>。"
       :"微信/支付宝扫码：确认后按<b>线下已收款</b>入账。")
     :""});
$("#rc-method").addEventListener("change",L.rcNote);
L.rcNote();
rcRefresh();
return null
}
function __fsh129(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc130];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc132(L){
L.rcStatus=(function(msg){var el=$("#rc-pay-status");
     if(el)el.textContent=msg});
}
function __fsc133(L){
payCollect(L.ramt,L.rcMethod,"会员储值 "+L.mm2.name,
     ($("#rc-auth").value||"").trim(),
     function(d,code){var box=$("#rc-pay-qr");if(!box)return;
      box.innerHTML=(d.codeUrl||d.qrCode)
       ?'<div data-qr="'+esc(d.codeUrl||d.qrCode)+'" data-size="200" '
        +'style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
        +'<p class="muted">客人扫码付款，到账自动入余额</p>'
       :'<img src="'+esc(d.qrImageUrl)+'" alt="储值收款二维码" style="width:200px;border-radius:12px">';
      renderQrs()},
     L.rcStatus,
     {outTradeNo:L.rcPending.outTradeNo,
      pending:{memberId:L.mm2.id,kind:"recharge"}})
    .then(function(info){L.applyRecharge(info)})
    .catch(function(e){L.mm2._recharging=false;
     if(e&&e.code==="pay_timeout"){
      L.rcPending.status="待查单";flushSave();
      L.rcStatus("储值待查单：单号 "+L.rcPending.outTradeNo
       +"，先查原单不要重复收款");
      toast("储值待查单，不要重复收款，系统会自动按原单号补单")}
     else if(e&&e.code==="pay_failed"){
      L.rcPending.status="支付失败";flushSave();
      if(window._rcToken)window._rcTokenUsed="";
      L.rcStatus("储值收款失败："+(e.message||e));
      toast("储值没收款成功，余额没变："+(e.message||e))}
     else{
      L.rcPending.status="待查单";flushSave();
      L.rcStatus("储值结果不确定，已冻结原单号待查单");
      toast("储值结果不确定，不要重复收款，系统会自动补单")}});
}
function __fsc137(L){
L.applyRecharge(null);
}
function __fsc141(L){
ensureMemberCfg();
L.mm2=(memberById(L.id));
if(!L.mm2){toast("先办会员，办完才能储值");return null}
if(window._rcToken&&window._rcTokenUsed===window._rcToken){
    toast("这笔储值已提交，不要重复点");return null}
if(L.mm2._recharging){toast("储值处理中，不要重复点");return null}
L._pendExist=(rechargePendingList().filter(function(p){
    return p.memberId===L.mm2.id
     &&["待支付","待查单","已支付未入账"].indexOf(p.status)>=0})[0]);
if(L._pendExist){toast("该会员有储值单待查单（"+L._pendExist.outTradeNo
     +"），先补单查清，不要新单号重复收款");
    rechargeRecoverPending();return null}
L.ramt=(parseFloat($("#rc-amt").value)||0);
if(L.ramt<=0){toast("填储值金额");return null}
}
function __fsc142(L){
L.gift=(Math.min(Math.max(0,parseFloat($("#rc-gift").value)||0),
     Math.max(0,rcGiftFor(L.ramt,L.mm2)||0)));L.rpts=(Math.min(Math.max(0,parseInt($("#rc-points").value,10)||0),
     Math.max(0,rcPointsFor(L.mm2,L.ramt)||0)));L.rp3=(rechargePromo(L.mm2));L.rcMethod=($("#rc-method").value);L.rcModeSnap=(rcMode);L.rcCommission=((($("#rc-commission")||{}).value||"").trim()||L.mm2.commissionPerson||loginPersonName()||"经理");L.rcInviterPhone=((($("#rc-inviter")||{}).value||"").trim()
      ||L.mm2.invitedByPhone||"");
}
function __fsc143(L){
if(window._rcToken)window._rcTokenUsed=window._rcToken;
L.mm2._recharging=true;
L.online=(isOnlinePayMethod(L.rcMethod)&&payReady());
L.rcPending=({id:uid("rcp"),memberId:L.mm2.id,memberName:L.mm2.name,
    outTradeNo:L.online?("DSCJ"+Date.now().toString(36).toUpperCase()
     +Math.random().toString(36).slice(2,8).toUpperCase()):"",
    ramt:L.ramt,gift:L.gift,rpts:L.rpts,method:L.rcMethod,modeSnap:L.rcModeSnap,
    commission:L.rcCommission,inviterPhone:L.rcInviterPhone,
    promoId:L.rp3?L.rp3.id:"",status:L.online?"待支付":"已支付未入账",
    createdAt:Date.now()});
rechargePendingList().unshift(L.rcPending);
flushSave();
L.applyRecharge=(function(info){
    L.mm2._recharging=false;
    if(info&&info.amountMismatch){
     L.rcPending.status="金额异常待核对";flushSave();
     toast("渠道到账金额与储值金额不一致，已冻结待核对，不要重复收款");return}
    var tradeNo=info?(info.tradeNo||""):"";
    if(L.rcPending.status!=="已入账"){
     L.rcPending.status="已支付未入账";L.rcPending.tradeNo=tradeNo;flushSave();
     rechargeApplyPending(L.rcPending,tradeNo)}
    printMemberTicket(L.mm2,"会员储值单",L.ramt,L.gift,L.rpts,L.rcMethod,L.rcCommission);
    log("会员储值",L.mm2.name+" 提成人 "+L.rcCommission+" +"+L.ramt+(L.gift?" 赠"+L.gift:"")+(L.rpts?" 积分+"+L.rpts:""));
    window._rcInlineMemberId=null;
    closeModal();render();flushSave();
    toast("储值成功 "+money(L.ramt)+(L.gift?"，赠送 "+money(L.gift):"")
     +(L.rpts?"，积分 +"+L.rpts:"")+"，余额 "+money(L.mm2.balance))});
}
function __fsc144(L){
if(L.online){var __fshs135=[__fsc132,__fsc133],__fso134=null;for(var __fsi136=0;__fsi136<__fshs135.length;__fsi136++){__fso134=__fshs135[__fsi136](L);if(__fso134)break}if(__fso134){if(__fso134.__r)return __fso134;}}else{var __fshs139=[__fsc137],__fso138=null;for(var __fsi140=0;__fsi140<__fshs139.length;__fsi140++){__fso138=__fshs139[__fsi140](L);if(__fso138)break}if(__fso138){if(__fso138.__r)return __fso138;}}
return null
}
function __fsh131(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc141,__fsc142,__fsc143,__fsc144];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc146(L){
ensureMemberCfg();
if(!S.members.length){toast("先办会员，办完才能储值");joinMemberModal();return null}
L.rpb=(document.createElement("button"));
L.rpb.setAttribute("data-act","member-recharge");
L.rpb.setAttribute("data-id",S.members[0].id);
L.rpb.style.display="none";
document.body.appendChild(L.rpb);
L.rpb.click();
L.rpb.remove();
return null
}
function __fsh145(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc146];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc148(L){
ensureMemberCfg();
if(!S.members.length){toast("先在会员页开卡");return null}
L.bpb=(document.createElement("button"));
L.bpb.setAttribute("data-act","member-balance-adjust");
L.bpb.setAttribute("data-id",S.members[0].id);
L.bpb.style.display="none";
document.body.appendChild(L.bpb);
L.bpb.click();
L.bpb.remove();
return null
}
function __fsh147(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc148];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc150(L){
ensureMemberCfg();
L.mba=(memberById(L.id));
if(!L.mba)return null
baMode="delta";
baMemberId=L.id;
showModal("<h2>储值调整</h2>"
    +'<input id="ba-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="ba-pick-list">'+baPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(L.mba.name)+' · 当前储值余额</span><b>'+money(L.mba.balance)+"</b>"
    +"<span>"+esc(L.mba.level)+" · "+esc(maskPhone(L.mba.phone))+" · 卡号 "+esc(L.mba.cardNo||"")+"</span></div>"
    +'<div class="ba-seg"><button class="on" data-act="ba-mode" data-v="delta">按增减调整</button>'
    +'<button data-act="ba-mode" data-v="target">直接改成</button></div>'
    +'<label class="f" id="ba-delta-f"><span>增减金额（元，正数增加、负数扣减/退款）</span>'
    +'<input id="ba-amt" type="number" step="0.01" placeholder="如 100 或 -50"></label>'
    +'<label class="f" id="ba-target-f" style="display:none"><span>调整后余额（元）</span>'
    +'<input id="ba-target" type="number" step="0.01" min="0" value="'+L.mba.balance+'"></label>'
    +'<div class="ba-quick">'+[50,100,500,-50,-100].map(function(v){
      return '<button class="btn" data-act="ba-quick" data-v="'+v+'">'
       +(v>0?"+":"")+v+"</button>"}).join("")
    +'<button class="btn" data-act="ba-zero">清零</button></div>'
    +'<label class="f"><span>调整原因（必填，记入流水）</span>'
    +'<input id="ba-note" placeholder="如 录入错误更正 / 储值退款"></label>'
    +'<label class="f"><span>储值退款选原充值流水（退款必填，按原笔规则核销）</span>'
    +'<select id="ba-refund-ledger">'+baRefundOptionsHtml(L.mba)+'</select></label>'
    +'<div class="ba-quick">'+["录入错误更正","储值退款","赠送补偿","活动补发"].map(function(r){
      return '<button class="btn" data-act="ba-reason" data-v="'+r+'">'+r+"</button>"}).join("")+"</div>"
    +'<div class="ba-preview" id="ba-preview">调整后余额 '+money(L.mba.balance)+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-balance-adjust-do" data-id="'+L.id+'">确认调整</button></div>',true,"mem-pick-modal");
L.baq=($("#ba-q"));
if(L.baq)L.baq.addEventListener("input",function(){
    $("#ba-pick-list").innerHTML=baPickHtml(L.baq.value)});
["#ba-amt","#ba-target"].forEach(function(sel){
    var inp=$(sel);if(inp)inp.addEventListener("input",baRefresh)});
L._barl=($("#ba-refund-ledger"));
if(L._barl)L._barl.addEventListener("change",baRefresh);
return null
}
function __fsh149(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc150];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc152(L){
ensureMemberCfg();
L.mbd=(memberById(L.id));
if(!L.mbd)return null
L.bamt=(baDelta(L.mbd));
if(L.bamt===null||!L.bamt){toast("填调整金额");return null}
L.baNote=($("#ba-note").value.trim());
if(!L.baNote){toast("填调整原因");return null}
L.baBefore=(L.mbd.balance);L.baAfter=(baRound(L.baBefore+L.bamt));L.baGiftClaw=(0);
if(L.bamt<0&&L.baNote.indexOf("退款")>=0){
    if(baMode==="target"){toast("储值退款用按增减调整，填退本金负数并选原充值流水");return null}
    L.__up._rl=(($("#ba-refund-ledger")||{}).value||"");
    if(!L.__up._rl){toast("储值退款先选原充值流水，按原笔规则核销");return null}
    L.__up._rr=(rechargeRefundByLedger(L.mbd,L.__up._rl,-L.bamt,L.baNote));
    if(!L.__up._rr.ok){toast(L.__up._rr.error);return null}
    log("储值退款",L.mbd.name+" "+L.mbd.phone+" 退本金 "+money(L.__up._rr.cash)
     +" 赠送扣回 "+money(L.__up._rr.giftClaw)
     +(L.__up._rr.grantBal?" 活动奖励回收 "+money(L.__up._rr.grantBal):"")
     +"（"+money(L.baBefore)+" → "+money(L.mbd.balance)+"）"+L.baNote);
    closeModal();render();
    toast(L.mbd.name+" 已退本金 "+money(L.__up._rr.cash)
     +(L.__up._rr.giftClaw?"，赠送扣回 "+money(L.__up._rr.giftClaw):"")
     +"，余额 "+money(L.mbd.balance));return null}
if(L.baAfter<0){toast("余额不足，不能扣这么多");return null}
L.mbd.balance=L.baAfter;
}
function __fsc153(L){
if((L.mbd.giftBalance||0)>L.mbd.balance)L.mbd.giftBalance=L.mbd.balance;
memberLedger(L.mbd,"储值调整",baRound(L.baAfter-L.baBefore),0,L.baNote
    +(L.baGiftClaw>0?" · 退本金 "+money(-L.bamt)+" 赠送扣回 "+money(L.baGiftClaw):"")
    +" · "+money(L.baBefore)+" → "+money(L.baAfter));
log("储值调整",L.mbd.name+" "+L.mbd.phone+" "+(L.bamt>0?"+":"")+L.bamt
    +"（"+money(L.baBefore)+" → "+money(L.baAfter)+"）"+L.baNote);
closeModal();
render();
toast(L.mbd.name+" 储值已调整为 "+money(L.mbd.balance));
return null
}
function __fsh151(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc152,__fsc153];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc155(L){
ensureMemberCfg();
ensureMarketingCfg();
L.mm3=(memberById(L.id));
if(!L.mm3)return null
if(L.mm3.blacklist||L.mm3.cardStatus==="注销"||L.mm3.cardStatus==="冻结"){toast("该会员状态异常，不能兑换");return null}
L.exPromo=(memberPromoFor(L.mm3,"积分兑换日"));
L.ex=(L.exPromo&&L.exPromo.amt>0?L.exPromo.amt:S.memberRules.pointsExchange);
L.exAmt=(L.exPromo&&L.exPromo.gift>0?L.exPromo.gift:S.memberRules.pointsExchangeAmt);
L.mr=(S.memberRules);
L.types=([]);
if(L.mr.ptsExBalance!==false)L.types.push(["balance","兑余额（"+L.ex+"分="+money(L.exAmt)+"）"]);
if(L.mr.ptsExCoupon!==false)L.types.push(["coupon","兑优惠券"]);
if(L.mr.ptsExDish!==false)L.types.push(["dish","兑菜品（发兑换券）"]);
if(L.mr.ptsExGift!==false)L.types.push(["gift","兑礼品（可积分+现金）"]);
if(!L.types.length){toast("积分兑换都关了，先在积分规则里开启");return null}
L.cats=({});
}
function __fsc156(L){
(S.dishes||[]).filter(function(d){return d.on!==false}).forEach(function(d){
    (L.cats[d.cat||"其他"]=L.cats[d.cat||"其他"]||[]).push(d)});
showModal("<h2>积分兑换 · "+esc(L.mm3.name)+"</h2>"
    +"<p>当前积分 <b>"+L.mm3.points+"</b> · 余额 "+money(L.mm3.balance||0)
    +(L.mr.ptsExMin?" · 门槛 "+L.mr.ptsExMin+" 分":"")
    +(L.mr.ptsExDailyTimes?" · 每日限 "+L.mr.ptsExDailyTimes+" 次":"")
    +(L.mr.ptsExDailyPoints?" · 每日限 "+L.mr.ptsExDailyPoints+" 分":"")+"</p>"
    +'<label class="f"><span>兑换方式</span><select id="px-type" onchange="pxSync()">'
    +L.types.map(function(t){return '<option value="'+t[0]+'">'+t[1]+"</option>"}).join("")
    +"</select></label>"
    +'<label class="f"><span>数量</span><input id="px-qty" type="number" min="1" value="1"></label>'
    +'<label class="f" id="px-row-coupon"><span>优惠券</span><select id="px-coupon">'
    +((S.coupons||[]).filter(function(c){return c.on}).map(function(c){
      return '<option value="'+c.id+'">'+esc(c.name)+"（库存 "+(c.stock||0)+"）</option>"}).join("")
     ||'<option value="">暂无启用优惠券</option>')
    +"</select></label>"
    +'<label class="f" id="px-row-dish"><span>菜品（按分类）</span><select id="px-dish">'
    +Object.keys(L.cats).map(function(cat){
      return '<optgroup label="'+esc(cat)+'">'+L.cats[cat].map(function(d){
       return '<option value="'+d.id+'">'+esc(d.name)+" "+money(d.price)
        +" · "+Math.ceil((d.price||0)*(L.mr.ptsDishPerYuan||10))+"分</option>"}).join("")+"</optgroup>"}).join("")
    +"</select></label>"
    +'<label class="f" id="px-row-gift"><span>礼品</span><select id="px-gift">'
    +(S.pointsGifts||[]).filter(function(g){return g.on}).map(function(g){
      return '<option value="'+g.id+'">'+esc(g.name)+" · "+g.points+"分"
       +(g.cash?" + "+money(g.cash):"")+"（库存 "+(g.stock||0)
       +(g.perLimit?" · 每人限"+g.perLimit:"")+"）</option>"}).join("")
    +"</select></label>"
    +'<label class="f" id="px-row-pay"><span>加现金收款方式</span><select id="px-pay">'
    +"<option>微信</option><option>支付宝</option><option>现金</option><option>刷卡</option></select>"
    +'<label style="display:flex;gap:8px;align-items:center;margin-top:8px">'
    +'<input type="checkbox" id="px-cash-confirm" style="width:20px;height:20px">'
    +'已收现金补差（礼品加现金时必勾）</label></label>'
    +'<label class="f"><span>备注</span><input id="px-note" placeholder=""></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-points-do" data-id="'+L.id+'">确认兑换</button></div>');
pxSync();
return null
}
function __fsh154(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc155,__fsc156];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc158(L){
if(!(L.ex>0)||!(L.exAmt>=0)){toast("积分兑换规则没设对，先在会员规则里设置");return null}
L.cost=L.ex*L.qty;
L.label=L.qty+" 份余额 "+money(L.exAmt*L.qty)
}
function __fsc162(L){
L.tpl=(S.coupons||[]).filter(function(c){return c.id===$("#px-coupon").value})[0];
if(!L.tpl){toast("选优惠券");return null}
L.cost=(L.tpl.pointsCost>0?L.tpl.pointsCost:L.ex)*L.qty;
L.label=L.qty+" 张「"+L.tpl.name+"」"
}
function __fsc166(L){
L.dish=(S.dishes||[]).filter(function(d){return d.id===$("#px-dish").value})[0];
if(!L.dish){toast("选菜品");return null}
L.cost=Math.ceil((L.dish.price||0)*(L.mr.ptsDishPerYuan||10))*L.qty;
L.label=L.qty+" 份「"+L.dish.name+"」兑换券"
}
function __fsc170(L){
if(L.pxType==="gift"){
    L.gift=(S.pointsGifts||[]).filter(function(g){return g.id===$("#px-gift").value})[0];
    if(!L.gift){toast("选礼品");return null}
    if((L.gift.stock||0)<L.qty){toast("礼品库存不足（剩 "+(L.gift.stock||0)+"）");return null}
    L.__up.had=((L.mm3.pointsGiftCounts||{})[L.gift.id]||0);
    if(L.gift.perLimit>0&&L.__up.had+L.qty>L.gift.perLimit){
     toast("每人限兑 "+L.gift.perLimit+"，已兑 "+L.__up.had);return null}
    L.cost=(L.gift.points||0)*L.qty;L.cashDue=Math.round((L.gift.cash||0)*L.qty*100)/100;
    L.label=L.qty+" 份礼品「"+L.gift.name+"」"+(L.cashDue?" + 现金 "+money(L.cashDue):"")}
}
function __fsc174(L){
if(L.pxType==="dish"){var __fshs168=[__fsc166],__fso167=null;for(var __fsi169=0;__fsi169<__fshs168.length;__fsi169++){__fso167=__fshs168[__fsi169](L);if(__fso167)break}if(__fso167){if(__fso167.__r)return __fso167;}}else{var __fshs172=[__fsc170],__fso171=null;for(var __fsi173=0;__fsi173<__fshs172.length;__fsi173++){__fso171=__fshs172[__fsi173](L);if(__fso171)break}if(__fso171){if(__fso171.__r)return __fso171;}}
}
function __fsc178(L){
if(L.pxType==="coupon"){var __fshs164=[__fsc162],__fso163=null;for(var __fsi165=0;__fsi165<__fshs164.length;__fsi165++){__fso163=__fshs164[__fsi165](L);if(__fso163)break}if(__fso163){if(__fso163.__r)return __fso163;}}else{var __fshs176=[__fsc174],__fso175=null;for(var __fsi177=0;__fsi177<__fshs176.length;__fsi177++){__fso175=__fshs176[__fsi177](L);if(__fso175)break}if(__fso175){if(__fso175.__r)return __fso175;}}
}
function __fsc182(L){
L.mm3.balance=r2((L.mm3.balance||0)+L.exAmt*L.qty);
memberLedger(L.mm3,"积分兑换",L.exAmt*L.qty,-L.cost,
     (L.exPromo?"「"+L.exPromo.name+"」":"")+L.cost+"积分兑换"+money(L.exAmt*L.qty)+"余额"
     +(L.note?" · "+L.note:""));
if(L.exPromo)L.exPromo.used=(L.exPromo.used||0)+L.qty
}
function __fsc186(L){
if(L.pxType==="coupon"){
    memberLedger(L.mm3,"积分兑券",0,-L.cost,L.label+(L.note?" · "+L.note:""))}
   else if(L.pxType==="dish"){
    for(L.di=(0);L.di<L.qty;L.di++)issueCouponTo(L.mm3,{name:L.dish.name+"兑换券",
     type:"兑换券",amount:L.dish.price||0,threshold:0,dishId:L.dish.id,
     dishName:L.dish.name,days:30},"积分兑菜");
    memberLedger(L.mm3,"积分兑菜",0,-L.cost,L.label+(L.note?" · "+L.note:""))}
   else if(L.pxType==="gift"){
    L.gift.stock-=L.qty;
    if(!L.mm3.pointsGiftCounts)L.mm3.pointsGiftCounts={};
    L.mm3.pointsGiftCounts[L.gift.id]=((L.mm3.pointsGiftCounts[L.gift.id]||0)+L.qty);
    memberLedger(L.mm3,"积分兑礼",0,-L.cost,L.label
     +(L.cashDue?" · "+($("#px-pay")||{}).value+"收款":"")+(L.note?" · "+L.note:""));
    log("积分兑礼",L.mm3.name+" "+L.label+(L.cashDue?" "+($("#px-pay")||{}).value:""))}
}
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
