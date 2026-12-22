/* split-deep2: modules/cashier/21-actions-b.js 第3866-4651行 (part 7/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：会员模块动作（原 switch 内 member- 分支原样搬出） */
function handleMemberAct(act,el,id){
 switch(act){
 case "member-search":memSearchQ=$("#mem-search").value;memPage=1;
   memLevelF=$("#mem-level-f").value;memCardF=$("#mem-card-f").value;render();
   var ml=document.getElementById("memberList");
   if(ml)ml.scrollIntoView({block:"start"});break;
 case "member-search-clear":memSearchQ="";memLevelF="全部等级";memCardF="全部状态";memPage=1;render();break;
 case "member-page":memPage+=(el.getAttribute("data-v")==="next"?1:-1);render();
   var ml2=document.getElementById("memberList");
   if(ml2)ml2.scrollIntoView({block:"start"});break;
 case "member-add":{ensureMemberCfg();var goRecharge=el.getAttribute("data-v")==="recharge";
   var mn=$("#mb-name").value.trim();
   if(!mn){toast("填姓名");break}
   var mph=$("#mb-phone").value.trim().replace(/[\s\-]/g,"");
   if(mph&&!/^1[3-9]\d{9}$/.test(mph)){toast("手机号不对（要 11 位手机号）");break}
   var cardIn=$("#mb-card").value.trim();
   if(cardIn&&S.members.some(function(m){return m.cardNo===cardIn})){
    toast("这个卡号已被使用");break}
   var dupPhone=mph?S.members.filter(function(m){return m.phone===mph})[0]:null;
   if(dupPhone){toast("手机号已有会员，不能同号再开卡，去会员查询找他");break}
   var nm2={id:uid("m"),name:mn,phone:mph,level:$("#mb-level").value,
    balance:0,points:0,totalSpent:0,
    cardNo:cardIn||newCardNo(),cardStatus:"正常",
    birthday:$("#mb-birthday").value||"",gender:($("#mb-gender")||{}).value||"",cardFee:Math.max(0,parseFloat((($("#mb-cardfee")||{}).value))||0),cardFeeMethod:(($("#mb-paymethod")||{}).value)||"微信",note:(($("#mb-note")||{}).value||"").trim(),
    source:($("#mb-channel")||{}).value||"手动添加",joinedAt:today(),
    storeId:S.currentStoreId||"",coupon:null,coupons:[],
    cardType:($("#mb-cardtype")||{}).value||"个人卡",
    company:(($("#mb-company")||{}).value||"").trim(),
    familyPhones:(($("#mb-family")||{}).value||"").split(/[,，、\s]+/)
     .filter(function(x){return /^1\d{10}$/.test(x)}),
    tags:(($("#mb-tags")||{}).value||"").split(/[,，、]/)
     .map(function(x){return x.trim()}).filter(Boolean),
    invitedByPhone:(($("#mb-inviter")||{}).value||"").trim(),
     commissionPerson:(($("#mb-commission")||{}).value||"").trim()||loginPersonName()||"经理",
     openedBy:loginPersonName()||"",
    address:(($("#mb-address")||{}).value||"").trim(),
     mpGroupId:(($("#mb-mpgroup")||{}).value)||"",cards:[],blacklist:false};
   S.members.unshift(nm2);
   var openAmt=parseFloat(($("#mb-balance")||{}).value)||0;
   if(openAmt>0){var og=rcGiftFor(openAmt,nm2),op=rcPointsFor(nm2,openAmt);
    nm2.balance=Math.round((openAmt+og)*100)/100;
    nm2.giftBalance=og;nm2.points+=op;
    memberLedger(nm2,"储值",openAmt,0,"开卡储值");
    if(og||op)memberLedger(nm2,"储值赠送",og,op,"开卡储值赠送")}
   var addGift=memApplySchemeGift(nm2,"手动开卡");
   mpApplyOpenGift(nm2);
   var openGift2=(S.promos||[]).filter(function(p){
    return p.type==="开卡礼"&&promoActiveNow(p)})[0];
   if(openGift2)mktIssueCoupon(openGift2,nm2,"开卡礼");
   memberLedger(nm2,"开卡",openAmt,0,"提成人 "+nm2.commissionPerson);
   if(nm2.cardFee>0)memberLedger(nm2,"开卡费",nm2.cardFee,0,(nm2.cardFeeMethod||"")+" 提成人 "+nm2.commissionPerson);
    log("开卡",nm2.name+" "+nm2.cardNo+" "+nm2.level+(nm2.cardFee>0?" 开卡费 "+money(nm2.cardFee)+"（"+(nm2.cardFeeMethod||"")+"）":"")+" 提成人 "+nm2.commissionPerson);
    printMemberTicket(nm2,"会员开卡单",openAmt,nm2.giftBalance||0,nm2.points||0,"",nm2.commissionPerson);
   var bindT=(view==="biz"&&curTable)?tableById(curTable):null;
   if(bindT)bindT.memberId=nm2.id;
   if(goRecharge){if(typeof coJoinReturn!=="undefined")coJoinReturn=null;
    closeModal();
    window._rcInlineMemberId=nm2.id;rcMemberId=nm2.id;rcMode="fixed";
    if(!window._foldCatSel)window._foldCatSel={};
    window._foldCatSel.members="日常办理";
    view="members";curTable=null;render();
    var _rchEl=document.getElementById("memberRecharge");
    if(_rchEl){_rchEl.style.display="";_rchEl.scrollIntoView({block:"start"})}
    try{rcRefresh()}catch(e){}
    toast("会员已开卡："+nm2.name+" · 卡号 "+nm2.cardNo+"，在储值界面充值");break}
   if(typeof coJoinReturn!=="undefined"&&coJoinReturn){
    coJoinRestore(nm2.id);
    toast("会员已开卡："+nm2.name+" · "+nm2.level+" · 卡号 "+nm2.cardNo
     +" · 已选本单会员");break}
   render();
   showModal("<h2>办会员成功</h2>"
    +'<p style="font-size:17px"><b>'+esc(nm2.name)+'</b> · '+esc(nm2.level)
    +' · 卡号 '+esc(nm2.cardNo)+(bindT?" · 已绑定 "+esc(bindT.name):"")+'</p>'
    +'<div class="foot"><button class="btn" data-act="close">完成</button>'
    +'<button class="btn pri big" data-act="member-recharge" data-id="'+nm2.id+'">去储值</button></div>');
   toast("会员已开卡："+nm2.name+" · "+nm2.level+" · 卡号 "+nm2.cardNo
    +(bindT?" · 已绑定 "+bindT.name:""));break}
 case "member-detail":memDetailTx="全部";showMemberDetail(id);break;
 case "member-detail-save":{var mds=memberById(id);if(!mds)break;
   var _mdPhone=$("#md-phone").value.trim().replace(/[\s\-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
   if(_mdPhone&&!/^1[3-9]\d{9}$/.test(_mdPhone)){toast("手机号不对（要 11 位手机号）");break}
   if(_mdPhone&&S.members.some(function(m){return m.id!==mds.id&&m.phone===_mdPhone})){
    toast("这个手机号已有其他会员，不能同号");break}
   mds.name=$("#md-name").value.trim()||mds.name;
   mds.phone=_mdPhone;
   if($("#md-gender"))mds.gender=$("#md-gender").value;
   if($("#md-birthday").value)mds.birthday=$("#md-birthday").value;
   mds.level=$("#md-level").value;
   if($("#md-mpgroup"))mds.mpGroupId=$("#md-mpgroup").value;
   if($("#md-tags"))mds.tags=$("#md-tags").value.split(/[,，、]/)
    .map(function(x){return x.trim()}).filter(Boolean);
   if($("#md-cardtype"))mds.cardType=$("#md-cardtype").value;
   if($("#md-company"))mds.company=$("#md-company").value.trim();
   if($("#md-family"))mds.familyPhones=$("#md-family").value.split(/[,，、\s]+/)
    .filter(function(x){return /^1\d{10}$/.test(x)});
   if($("#md-black-reason"))mds.blackReason=$("#md-black-reason").value.trim();
   if($("#md-address"))mds.address=$("#md-address").value.trim();
   if($("#md-note"))mds.note=$("#md-note").value.trim();
   closeModal();render();toast("会员资料已保存");break}
 case "member-blacklist":{var mbk=memberById(id);if(!mbk)break;
   mbk.blacklist=el.getAttribute("data-v")==="1";
   if(mbk.blacklist&&$("#md-black-reason"))
    mbk.blackReason=$("#md-black-reason").value.trim();
   memberLedger(mbk,"黑名单",0,0,mbk.blacklist
    ?"加入黑名单"+(mbk.blackReason?"："+mbk.blackReason:""):"移出黑名单");
   log("会员黑名单",mbk.name+(mbk.blacklist?" 加入":" 移出"));
   closeModal();render();
   toast(mbk.name+(mbk.blacklist?" 已加入黑名单，结账拦截":" 已移出黑名单"));break}
 case "member-del":{var mdel=memberById(id);if(!mdel)break;
   var _delBlock=memberDeleteBlock(mdel);
   if(_delBlock){showModal("<h2>不能删除会员 "+esc(mdel.name)+"</h2><p>"+esc(_delBlock)
    +"。清完再删。</p>"
    +'<div class="foot"><button class="btn" data-act="close">知道了</button></div>');break}
   showModal("<h2>删除会员 "+esc(mdel.name)+"？</h2><p>积分 "+mdel.points
    +" 将一并删除，不能恢复。历史账单流水保留备查，同手机号重开卡不会继承。</p>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger" data-act="member-del-do" data-id="'+id+'">确认删除</button></div>');break}
 case "member-del-do":{var mdd=memberById(id);
   var _delBlock2=memberDeleteBlock(mdd);
   if(_delBlock2){toast(_delBlock2);break}
   S.members=S.members.filter(function(m){return m.id!==id});
   try{if(window.dscjDb&&window.dscjDb.bigDeleteMember)window.dscjDb.bigDeleteMember(testMode?"pcpos_test_v1":"pcpos_v1",id)}catch(e){}
   log("删除会员",mdd?mdd.name+" "+mdd.phone:"");
   closeModal();render();toast("会员已删除");break}
 case "member-card":{ensureMemberCfg();var mc2=memberById(id);if(!mc2)break;
   showModal("<h2>会员卡 · "+esc(mc2.name)+"</h2>"
    +'<div class="member-card"><div class="mc-store">'+esc(S.store.name)+" · "+esc(mc2.level)+"会员</div>"
    +'<div class="mc-num">'+esc(mc2.cardNo)+"</div>"
    +'<div style="color:rgba(245,241,230,.75)">'+esc(mc2.name)+" · "+esc(mc2.phone||"未绑定手机号")
    +" · "+esc(mc2.cardStatus)+"</div>"
    +'<div class="mc-row"><div><div class="mc-v">'+money(mc2.balance-(mc2.giftBalance||0))+'</div><div class="mc-l">储值余额</div></div>'
    +'<div><div class="mc-v">'+money(mc2.giftBalance||0)+'</div><div class="mc-l">赠送余额</div></div>'
    +'<div><div class="mc-v">'+mc2.points+'</div><div class="mc-l">积分</div></div>'
    +'<div><div class="mc-v">'+money(memberSpentBills(mc2))+'</div><div class="mc-l">累计消费</div></div></div>'
    +'<div style="margin-top:20px;background:#fff;border-radius:16px;padding:12px;width:fit-content">'
    +'<div data-qr="MEMBER:'+esc(mc2.cardNo)+'" data-size="132"></div></div>'
    +'<div class="muted" style="color:rgba(245,241,230,.6);margin-top:10px"></div></div>'
    +'<div class="row" style="margin-top:18px;flex-wrap:wrap">'
    +'<button class="btn" data-act="member-card-bind" data-id="'+id+'">'
    +(mc2.phone?"更换绑定手机号":"绑定手机号")+"</button>"
    +'<button class="btn" data-act="member-card-replace" data-id="'+id+'" data-v="same">补办实体卡</button>'
    +(mc2.cardStatus!=="挂失"&&mc2.cardStatus!=="注销"
      ?'<button class="btn" data-act="member-card-status" data-id="'+id+'" data-s="挂失">挂失</button>':"")
    +(mc2.cardStatus==="挂失"
      ?'<button class="btn pri" data-act="member-card-status" data-id="'+id+'" data-s="正常">解除挂失</button>':"")
    +'<button class="btn" data-act="member-card-replace" data-id="'+id+'" data-v="new">卡遗损补办</button>'
    +'<span class="row" style="gap:6px"><input id="mc-new-cardno" placeholder="指定新卡号（实体卡预印号）" aria-label="指定新卡号" style="width:190px">'
    +'<button class="btn" data-act="member-card-manual" data-id="'+id+'">按指定卡号补办</button></span>'
    +(mc2.cardStatus!=="冻结"&&mc2.cardStatus!=="注销"
      ?'<button class="btn" data-act="member-card-status" data-id="'+id+'" data-s="冻结">冻结</button>':"")
    +(mc2.cardStatus==="冻结"
      ?'<button class="btn pri" data-act="member-card-status" data-id="'+id+'" data-s="正常">解冻</button>':"")
    +(mc2.cardStatus!=="注销"
      ?'<button class="btn danger" data-act="member-card-status" data-id="'+id+'" data-s="注销">注销</button>'
      :'<button class="btn pri" data-act="member-card-status" data-id="'+id+'" data-s="正常">恢复会员卡</button>')
    +'<button class="btn" data-act="member-balance-adjust" data-id="'+id+'">调整储值金额</button>'
    +'<button class="btn" data-act="member-pass" data-id="'+id+'">会员密码</button>'
    +'<button class="btn teal" data-act="print-now">打印会员卡</button></div>'
    +''
    +'<div class="foot"><button class="btn" data-act="close">关闭</button></div>');
   renderQrs();break}
 case "member-pass":{var mpw=memberById(id);if(!mpw)break;
   showModal("<h2>会员密码 · "+esc(mpw.name)+"</h2>"
    +'<p class="muted">'+(mpw.payPassHash?"已设会员密码。改密码：输原密码，或发短信验证码到绑定手机号验证。"
      :"还没设会员密码。设6位数字密码，可用短信验证码验证本人。")
    +(mpw.phone?" 绑定手机 "+esc(maskPhone(mpw.phone)):" 未绑定手机号，先绑手机号才能收验证码")+"</p>"
    +(mpw.payPassHash?'<label class="f"><span>原密码</span><input id="mpw-old" type="password" inputmode="numeric" autocomplete="off"></label>':"")
    +'<div class="row"><input id="mpw-code" class="grow" inputmode="numeric" placeholder="短信验证码" aria-label="短信验证码">'
    +'<button class="btn" data-act="member-pass-code" data-id="'+id+'">发送验证码</button></div>'
    +'<label class="f"><span>新密码（6位数字）</span><input id="mpw-new" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>'
    +'<label class="f"><span>再输一次新密码</span><input id="mpw-new2" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-pass-do" data-id="'+id+'">保存会员密码</button></div>');
   break}
 case "member-pass-code":{var mpc=memberById(id);if(!mpc)break;
   var _r=smsCodeSend("memberpass:"+id,mpc.phone,"修改会员密码验证码");
   toast(_r.msg);break}
 case "member-pass-do":{var mpd=memberById(id);if(!mpd)break;
   var _new=($ ("#mpw-new")||{}).value||"",_new2=($("#mpw-new2")||{}).value||"";
   if(!/^\d{6}$/.test(_new)){toast("新密码要6位数字");break}
   if(_new!==_new2){toast("两次新密码不一样");break}
   var _code=(($("#mpw-code")||{}).value||"").trim();
   var _old=(($("#mpw-old")||{}).value||"").trim();
   if(_code){var _ck=smsCodeCheck("memberpass:"+id,_code);
    if(!_ck.ok){toast(_ck.msg);break}}
   else if(mpd.payPassHash){
    if(!passVerify("member:"+id+":"+_old,mpd.payPassHash)){
     toast("原密码不对，或发短信验证码验证");break}}
   mpd.payPassHash=passHash("member:"+id+":"+_new);
   memberLedger(mpd,"会员密码",0,0,_code?"短信验证码验证后修改会员密码":"修改会员密码");
   log("修改会员密码",mpd.name+" "+mpd.cardNo);
   save();closeModal();render();toast(mpd.name+" 会员密码已保存");break}
 case "member-card-status":{var mcs=memberById(id);
   mcs.cardStatus=el.getAttribute("data-s");
   memberLedger(mcs,"会员卡",0,0,"卡状态改为"+mcs.cardStatus);
   closeModal();render();
   toast(mcs.cardStatus==="正常"?mcs.name+" 会员卡已恢复正常"
    :mcs.name+" 会员卡已"+mcs.cardStatus);break}
 case "member-card-bind":{var mcb=memberById(id);if(!mcb)break;
   showModal("<h2>绑定手机号 · "+esc(mcb.name)+"</h2>"
    +'<p class="muted">卡号 '+esc(mcb.cardNo)
    +(mcb.phone?" · 当前绑定 "+esc(maskPhone(mcb.phone)):" · 未绑定手机号")
    +'。一个手机号只能绑定一张会员卡。</p>'
    +'<label class="f"><span style="color:#d92d20;font-weight:700">手机号 *</span>'
    +'<input id="mcb-phone" placeholder="11 位手机号" value="'+esc(mcb.phone||"")+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-card-bind-do" data-id="'+id+'">确认绑定</button></div>');
   break}
 case "member-card-bind-do":{var mbd=memberById(id);if(!mbd)break;
   var newPhone=($("#mcb-phone").value||"").trim().replace(/[\s\-]/g,"")
    .replace(/^\+?86(?=1\d{10}$)/,"");
   if(!/^1[3-9]\d{9}$/.test(newPhone)){toast("手机号不对（要 11 位手机号）");break}
   if(S.members.some(function(m){return m.id!==mbd.id&&m.phone===newPhone})){
    toast("这个手机号已有其他会员卡，不能重复绑定");break}
   var oldPhone=mbd.phone||"";mbd.phone=newPhone;
   memberLedger(mbd,"会员卡",0,0,(oldPhone?"更换绑定手机号 "+oldPhone+" → ":"绑定手机号 ")+newPhone);
   log("会员卡绑定手机号",mbd.name+" "+mbd.cardNo+" "+newPhone);
   closeModal();render();toast(mbd.name+" 已绑定手机号 "+newPhone);break}
 case "member-card-manual":{var mcm=memberById(id);if(!mcm)break;
   var _newNo=(($("#mc-new-cardno")||{}).value||"").trim();
   if(!_newNo){toast("先填指定新卡号，或点「卡遗损补办」自动换号");break}
   if(!/^[A-Za-z0-9-]{4,20}$/.test(_newNo)){toast("新卡号要4-20位字母/数字/连字符");break}
   if(_newNo===String(mcm.cardNo||"")){toast("这就是当前卡号，不用补办");break}
   var _dupNo=S.members.filter(function(m){return m.id!==mcm.id
     &&String(m.cardNo||"").toLowerCase()===_newNo.toLowerCase()})[0];
   if(_dupNo){toast("卡号 "+_newNo+" 已被会员「"+_dupNo.name+"」占用，换一个卡号");break}
   var _oldNo2=mcm.cardNo;mcm.cardNo=_newNo;mcm.cardStatus="正常";
   memberLedger(mcm,"会员卡",0,0,"卡遗损补办（指定卡号）"+_oldNo2+" → "+_newNo+"（旧卡作废）");
   log("卡遗损补办",mcm.name+" "+_oldNo2+" → "+_newNo+"（指定卡号）");
   save();closeModal();render();
   toast("已按指定卡号补办，新卡号 "+_newNo+"，旧卡作废");break}
 case "member-card-replace":
 case "member-card-reissue":{var mcr=memberById(id);if(!mcr)break;
   var sameNo=el.getAttribute("data-v")==="same";
   var oldNo=mcr.cardNo;
   if(!sameNo)mcr.cardNo=newCardNo();
   mcr.cardStatus="正常";
   memberLedger(mcr,"会员卡",0,0,sameNo
    ?"补办实体卡（卡号不变 "+mcr.cardNo+"）"
    :"卡遗损补办 "+oldNo+" → "+mcr.cardNo+"（旧卡作废）");
   log(sameNo?"补办实体卡":"卡遗损补办",mcr.name+" "+oldNo+" → "+mcr.cardNo);
   closeModal();render();
   toast(sameNo?"已补办实体卡，卡号不变 "+mcr.cardNo
    :"已遗损补办，新卡号 "+mcr.cardNo+"，旧卡作废");break}
