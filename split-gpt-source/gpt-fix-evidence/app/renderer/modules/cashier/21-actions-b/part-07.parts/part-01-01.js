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
