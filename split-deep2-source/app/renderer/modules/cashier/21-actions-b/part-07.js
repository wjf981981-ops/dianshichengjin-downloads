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
 case "member-recharge":{ensureMemberCfg();
   var mm=memberById(id);if(!mm){toast("先办会员，办完才能储值");joinMemberModal();break}
   var rp2=rechargePromo(mm);rcMode="fixed";rcMemberId=id;
   window._rcToken=uid("rct");window._rcTokenUsed="";
   showModal("<h2>储值充值</h2>"
    +'<input id="rc-member-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="rc-member-list">'+rcPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(mm.name)+'</span><span>储值余额</span><b>'+money(mm.balance-(mm.giftBalance||0))+"</b>"
    +"<span>赠送余额 "+money(mm.giftBalance||0)+" · 积分 "+mm.points
    +" · "+esc(mm.level)+" · 卡号 "+esc(mm.cardNo)+"</span></div>"
    +(rp2?'<p class="muted">进行中活动「'+esc(rp2.name)+"」：充 "+rp2.amt+" 送 "+rp2.gift
      +"，赠送金额和积分已自动算好，可改。</p>"
      :'<p class="muted">暂无进行中的充值活动，赠送金额和赠送积分可手动填。</p>')
    +'<div class="ba-seg"><button class="on" data-act="rc-mode" data-v="fixed">固定储值</button>'
    +'<button data-act="rc-mode" data-v="custom">自定义储值</button></div>'
    +'<div class="rc-tiers" id="rc-tiers">'+(function(){
     var _rcAmts=Array.from(new Set((S.rechargePacks||[])
      .filter(function(pk){return packOk(pk,mm)}).map(function(pk){return pk.amt})))
      .sort(function(a,b){return a-b});
     window._rcFirstAmt=_rcAmts.length?_rcAmts[0]:500;
     if(!_rcAmts.length)return '<p class="muted">暂无可用储值套餐，用自定义储值</p>';
     return _rcAmts.map(function(v){
      var g=rcGiftFor(v,mm),pt=rcPointsFor(mm,v);
      return '<button class="rc-tier" data-act="rc-tier" data-v="'+v+'"><b>充 '+v+"</b>"
       +"<span>赠送金额 "+g+" · 赠送积分 "+pt+" 分<br>到账 "+(v+g)+"</span></button>"}).join("")})()+"</div>"
    +'<label class="f" id="rc-custom-f" style="display:none"><span>自定义储值金额（元）</span>'
    +'<input id="rc-amt" type="number" min="0" step="0.01" placeholder="填实收储值金额，如 500" value="'+(window._rcFirstAmt||500)+'"></label>'
    +'<div class="cols"><label class="f"><span>赠送金额（元）</span>'
    +'<input id="rc-gift" type="number" min="0" step="0.01" placeholder="赠送金额，可改" value="'+rcGiftFor(window._rcFirstAmt||500,mm)+'"></label>'
    +'<label class="f"><span>赠送积分</span>'
    +'<input id="rc-points" type="number" min="0" step="1" placeholder="赠送积分，可改" value="'+rcPointsFor(mm,window._rcFirstAmt||500)+'"></label>'
    +'<label class="f"><span>收款方式（微信/支付宝扫码）</span><select id="rc-method">'
    +payMethodOptionsHtml()+'</select></label></div>'
    +'<label class="f"><span>助力/推荐人手机号（没有可不填）</span><input id="rc-inviter" placeholder="填推荐人手机号"></label>'
     +commissionFieldHtml("rc-commission",mm.commissionPerson)
    +'<div class="ba-preview" id="rc-preview"></div>'
    +'<p class="muted" id="rc-pay-note"></p>'
    +'<label class="f"><span>微信/支付宝扫码：扫客人付款码（不扫则出示收款码给客人扫）</span>'
    +'<input id="rc-auth" inputmode="numeric" '
    +'placeholder="扫客人微信/支付宝付款码" aria-label="储值付款码"></label>'
    +'<div id="rc-pay-qr" style="text-align:center;margin-top:8px"></div>'
    +'<p id="rc-pay-status" style="font-weight:800"></p>'
    +'<div class="foot"><button class="btn" data-act="member-balance-adjust" data-id="'+id+'">调整储值金额</button>'
    +'<button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-recharge-do" data-id="'+id+'">确认储值</button></div>',true,"mem-pick-modal");
   var rmq=$("#rc-member-q");if(rmq)rmq.addEventListener("input",function(){
    $("#rc-member-list").innerHTML=rcPickHtml(rmq.value)});
   $("#rc-amt").addEventListener("input",function(){rcMode="custom";rcAuto();rcRefresh()});
   ["#rc-gift","#rc-points"].forEach(function(sel){
    $(sel).addEventListener("input",rcRefresh)});
   var rcNote=function(){var el=$("#rc-pay-note");if(!el)return;
    var m=$("#rc-method").value;
    el.innerHTML=isOnlinePayMethod(m)
     ?(payReady()?"微信/支付宝扫码：确认储值后扫客人付款码或出示收款码，<b>到账才入余额</b>。"
       :"微信/支付宝扫码：确认后按<b>线下已收款</b>入账。")
     :""};
   $("#rc-method").addEventListener("change",rcNote);rcNote();
   rcRefresh();break}
 case "member-recharge-do":{ensureMemberCfg();var mm2=memberById(id);if(!mm2){toast("先办会员，办完才能储值");break}
   if(window._rcToken&&window._rcTokenUsed===window._rcToken){
    toast("这笔储值已提交，不要重复点");break}
   if(mm2._recharging){toast("储值处理中，不要重复点");break}
   var _pendExist=rechargePendingList().filter(function(p){
    return p.memberId===mm2.id
     &&["待支付","待查单","已支付未入账"].indexOf(p.status)>=0})[0];
   if(_pendExist){toast("该会员有储值单待查单（"+_pendExist.outTradeNo
     +"），先补单查清，不要新单号重复收款");
    rechargeRecoverPending();break}
   var ramt=parseFloat($("#rc-amt").value)||0;
   if(ramt<=0){toast("填储值金额");break}
   var gift=Math.min(Math.max(0,parseFloat($("#rc-gift").value)||0),
     Math.max(0,rcGiftFor(ramt,mm2)||0)),
    rpts=Math.min(Math.max(0,parseInt($("#rc-points").value,10)||0),
     Math.max(0,rcPointsFor(mm2,ramt)||0)),rp3=rechargePromo(mm2),
    rcMethod=$("#rc-method").value,rcModeSnap=rcMode,
     rcCommission=(($("#rc-commission")||{}).value||"").trim()||mm2.commissionPerson||loginPersonName()||"经理",
     rcInviterPhone=(($("#rc-inviter")||{}).value||"").trim()
      ||mm2.invitedByPhone||"";
   if(window._rcToken)window._rcTokenUsed=window._rcToken;
   mm2._recharging=true;
   var online=isOnlinePayMethod(rcMethod)&&payReady();
   var rcPending={id:uid("rcp"),memberId:mm2.id,memberName:mm2.name,
    outTradeNo:online?("DSCJ"+Date.now().toString(36).toUpperCase()
     +Math.random().toString(36).slice(2,8).toUpperCase()):"",
    ramt:ramt,gift:gift,rpts:rpts,method:rcMethod,modeSnap:rcModeSnap,
    commission:rcCommission,inviterPhone:rcInviterPhone,
    promoId:rp3?rp3.id:"",status:online?"待支付":"已支付未入账",
    createdAt:Date.now()};
   rechargePendingList().unshift(rcPending);
   flushSave();
   var applyRecharge=function(info){
    mm2._recharging=false;
    if(info&&info.amountMismatch){
     rcPending.status="金额异常待核对";flushSave();
     toast("渠道到账金额与储值金额不一致，已冻结待核对，不要重复收款");return}
    var tradeNo=info?(info.tradeNo||""):"";
    if(rcPending.status!=="已入账"){
     rcPending.status="已支付未入账";rcPending.tradeNo=tradeNo;flushSave();
     rechargeApplyPending(rcPending,tradeNo)}
    printMemberTicket(mm2,"会员储值单",ramt,gift,rpts,rcMethod,rcCommission);
    log("会员储值",mm2.name+" 提成人 "+rcCommission+" +"+ramt+(gift?" 赠"+gift:"")+(rpts?" 积分+"+rpts:""));
    window._rcInlineMemberId=null;
    closeModal();render();flushSave();
    toast("储值成功 "+money(ramt)+(gift?"，赠送 "+money(gift):"")
     +(rpts?"，积分 +"+rpts:"")+"，余额 "+money(mm2.balance))};
   if(online){
    var rcStatus=function(msg){var el=$("#rc-pay-status");
     if(el)el.textContent=msg};
    payCollect(ramt,rcMethod,"会员储值 "+mm2.name,
     ($("#rc-auth").value||"").trim(),
     function(d,code){var box=$("#rc-pay-qr");if(!box)return;
      box.innerHTML=(d.codeUrl||d.qrCode)
       ?'<div data-qr="'+esc(d.codeUrl||d.qrCode)+'" data-size="200" '
        +'style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
        +'<p class="muted">客人扫码付款，到账自动入余额</p>'
       :'<img src="'+esc(d.qrImageUrl)+'" alt="储值收款二维码" style="width:200px;border-radius:12px">';
      renderQrs()},
     rcStatus,
     {outTradeNo:rcPending.outTradeNo,
      pending:{memberId:mm2.id,kind:"recharge"}})
    .then(function(info){applyRecharge(info)})
    .catch(function(e){mm2._recharging=false;
     if(e&&e.code==="pay_timeout"){
      rcPending.status="待查单";flushSave();
      rcStatus("储值待查单：单号 "+rcPending.outTradeNo
       +"，先查原单不要重复收款");
      toast("储值待查单，不要重复收款，系统会自动按原单号补单")}
     else if(e&&e.code==="pay_failed"){
      rcPending.status="支付失败";flushSave();
      if(window._rcToken)window._rcTokenUsed="";
      rcStatus("储值收款失败："+(e.message||e));
      toast("储值没收款成功，余额没变："+(e.message||e))}
     else{
      rcPending.status="待查单";flushSave();
      rcStatus("储值结果不确定，已冻结原单号待查单");
      toast("储值结果不确定，不要重复收款，系统会自动补单")}});
   }else applyRecharge(null);
   break}
 case "member-recharge-pick":{ensureMemberCfg();
   if(!S.members.length){toast("先办会员，办完才能储值");joinMemberModal();break}
   var rpb=document.createElement("button");
   rpb.setAttribute("data-act","member-recharge");
   rpb.setAttribute("data-id",S.members[0].id);
   rpb.style.display="none";document.body.appendChild(rpb);
   rpb.click();rpb.remove();break}
 case "member-balance-pick":{ensureMemberCfg();
   if(!S.members.length){toast("先在会员页开卡");break}
   var bpb=document.createElement("button");
   bpb.setAttribute("data-act","member-balance-adjust");
   bpb.setAttribute("data-id",S.members[0].id);
   bpb.style.display="none";document.body.appendChild(bpb);
   bpb.click();bpb.remove();break}
 case "member-balance-adjust":{ensureMemberCfg();
   var mba=memberById(id);if(!mba)break;
   baMode="delta";baMemberId=id;
   showModal("<h2>储值调整</h2>"
    +'<input id="ba-q" placeholder="搜会员：姓名 / 手机号 / 卡号" aria-label="搜索会员">'
    +'<div class="ba-pick" id="ba-pick-list">'+baPickHtml("")+"</div>"
    +'<div class="ba-cur"><span>'+esc(mba.name)+' · 当前储值余额</span><b>'+money(mba.balance)+"</b>"
    +"<span>"+esc(mba.level)+" · "+esc(maskPhone(mba.phone))+" · 卡号 "+esc(mba.cardNo||"")+"</span></div>"
    +'<div class="ba-seg"><button class="on" data-act="ba-mode" data-v="delta">按增减调整</button>'
    +'<button data-act="ba-mode" data-v="target">直接改成</button></div>'
    +'<label class="f" id="ba-delta-f"><span>增减金额（元，正数增加、负数扣减/退款）</span>'
    +'<input id="ba-amt" type="number" step="0.01" placeholder="如 100 或 -50"></label>'
    +'<label class="f" id="ba-target-f" style="display:none"><span>调整后余额（元）</span>'
    +'<input id="ba-target" type="number" step="0.01" min="0" value="'+mba.balance+'"></label>'
    +'<div class="ba-quick">'+[50,100,500,-50,-100].map(function(v){
      return '<button class="btn" data-act="ba-quick" data-v="'+v+'">'
       +(v>0?"+":"")+v+"</button>"}).join("")
    +'<button class="btn" data-act="ba-zero">清零</button></div>'
    +'<label class="f"><span>调整原因（必填，记入流水）</span>'
    +'<input id="ba-note" placeholder="如 录入错误更正 / 储值退款"></label>'
    +'<label class="f"><span>储值退款选原充值流水（退款必填，按原笔规则核销）</span>'
    +'<select id="ba-refund-ledger">'+baRefundOptionsHtml(mba)+'</select></label>'
    +'<div class="ba-quick">'+["录入错误更正","储值退款","赠送补偿","活动补发"].map(function(r){
      return '<button class="btn" data-act="ba-reason" data-v="'+r+'">'+r+"</button>"}).join("")+"</div>"
    +'<div class="ba-preview" id="ba-preview">调整后余额 '+money(mba.balance)+"</div>"
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="member-balance-adjust-do" data-id="'+id+'">确认调整</button></div>',true,"mem-pick-modal");
   var baq=$("#ba-q");if(baq)baq.addEventListener("input",function(){
    $("#ba-pick-list").innerHTML=baPickHtml(baq.value)});
   ["#ba-amt","#ba-target"].forEach(function(sel){
    var inp=$(sel);if(inp)inp.addEventListener("input",baRefresh)});
   var _barl=$("#ba-refund-ledger");
   if(_barl)_barl.addEventListener("change",baRefresh);
   break}
 case "member-balance-adjust-do":{ensureMemberCfg();var mbd=memberById(id);if(!mbd)break;
   var bamt=baDelta(mbd);
   if(bamt===null||!bamt){toast("填调整金额");break}
   var baNote=$("#ba-note").value.trim();
   if(!baNote){toast("填调整原因");break}
   var baBefore=mbd.balance,baAfter=baRound(baBefore+bamt),baGiftClaw=0;
   if(bamt<0&&baNote.indexOf("退款")>=0){
    if(baMode==="target"){toast("储值退款用按增减调整，填退本金负数并选原充值流水");break}
    var _rl=(($("#ba-refund-ledger")||{}).value||"");
    if(!_rl){toast("储值退款先选原充值流水，按原笔规则核销");break}
    var _rr=rechargeRefundByLedger(mbd,_rl,-bamt,baNote);
    if(!_rr.ok){toast(_rr.error);break}
    log("储值退款",mbd.name+" "+mbd.phone+" 退本金 "+money(_rr.cash)
     +" 赠送扣回 "+money(_rr.giftClaw)
     +(_rr.grantBal?" 活动奖励回收 "+money(_rr.grantBal):"")
     +"（"+money(baBefore)+" → "+money(mbd.balance)+"）"+baNote);
    closeModal();render();
    toast(mbd.name+" 已退本金 "+money(_rr.cash)
     +(_rr.giftClaw?"，赠送扣回 "+money(_rr.giftClaw):"")
     +"，余额 "+money(mbd.balance));break}
   if(baAfter<0){toast("余额不足，不能扣这么多");break}
   mbd.balance=baAfter;
   if((mbd.giftBalance||0)>mbd.balance)mbd.giftBalance=mbd.balance;
   memberLedger(mbd,"储值调整",baRound(baAfter-baBefore),0,baNote
    +(baGiftClaw>0?" · 退本金 "+money(-bamt)+" 赠送扣回 "+money(baGiftClaw):"")
    +" · "+money(baBefore)+" → "+money(baAfter));
   log("储值调整",mbd.name+" "+mbd.phone+" "+(bamt>0?"+":"")+bamt
    +"（"+money(baBefore)+" → "+money(baAfter)+"）"+baNote);
   closeModal();render();
   toast(mbd.name+" 储值已调整为 "+money(mbd.balance));break}
 case "member-points":{ensureMemberCfg();ensureMarketingCfg();var mm3=memberById(id);if(!mm3)break;
   if(mm3.blacklist||mm3.cardStatus==="注销"||mm3.cardStatus==="冻结"){toast("该会员状态异常，不能兑换");break}
   var exPromo=memberPromoFor(mm3,"积分兑换日");
   var ex=exPromo&&exPromo.amt>0?exPromo.amt:S.memberRules.pointsExchange;
   var exAmt=exPromo&&exPromo.gift>0?exPromo.gift:S.memberRules.pointsExchangeAmt;
   var mr=S.memberRules;
   var types=[];
   if(mr.ptsExBalance!==false)types.push(["balance","兑余额（"+ex+"分="+money(exAmt)+"）"]);
   if(mr.ptsExCoupon!==false)types.push(["coupon","兑优惠券"]);
   if(mr.ptsExDish!==false)types.push(["dish","兑菜品（发兑换券）"]);
   if(mr.ptsExGift!==false)types.push(["gift","兑礼品（可积分+现金）"]);
   if(!types.length){toast("积分兑换都关了，先在积分规则里开启");break}
   var cats={};(S.dishes||[]).filter(function(d){return d.on!==false}).forEach(function(d){
    (cats[d.cat||"其他"]=cats[d.cat||"其他"]||[]).push(d)});
   showModal("<h2>积分兑换 · "+esc(mm3.name)+"</h2>"
    +"<p>当前积分 <b>"+mm3.points+"</b> · 余额 "+money(mm3.balance||0)
    +(mr.ptsExMin?" · 门槛 "+mr.ptsExMin+" 分":"")
    +(mr.ptsExDailyTimes?" · 每日限 "+mr.ptsExDailyTimes+" 次":"")
    +(mr.ptsExDailyPoints?" · 每日限 "+mr.ptsExDailyPoints+" 分":"")+"</p>"
    +'<label class="f"><span>兑换方式</span><select id="px-type" onchange="pxSync()">'
    +types.map(function(t){return '<option value="'+t[0]+'">'+t[1]+"</option>"}).join("")
    +"</select></label>"
    +'<label class="f"><span>数量</span><input id="px-qty" type="number" min="1" value="1"></label>'
    +'<label class="f" id="px-row-coupon"><span>优惠券</span><select id="px-coupon">'
    +((S.coupons||[]).filter(function(c){return c.on}).map(function(c){
      return '<option value="'+c.id+'">'+esc(c.name)+"（库存 "+(c.stock||0)+"）</option>"}).join("")
     ||'<option value="">暂无启用优惠券</option>')
    +"</select></label>"
    +'<label class="f" id="px-row-dish"><span>菜品（按分类）</span><select id="px-dish">'
    +Object.keys(cats).map(function(cat){
      return '<optgroup label="'+esc(cat)+'">'+cats[cat].map(function(d){
       return '<option value="'+d.id+'">'+esc(d.name)+" "+money(d.price)
        +" · "+Math.ceil((d.price||0)*(mr.ptsDishPerYuan||10))+"分</option>"}).join("")+"</optgroup>"}).join("")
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
    +'<button class="btn pri big" data-act="member-points-do" data-id="'+id+'">确认兑换</button></div>');
   pxSync();
   break}
 case "member-points-do":{ensureMemberCfg();ensureMarketingCfg();var mm3=memberById(id);if(!mm3)break;
   var mr=S.memberRules,pxType=($("#px-type")||{}).value||"balance";
   var qty=Math.max(1,parseInt(($("#px-qty")||{}).value,10)||1);
   var note=(($("#px-note")||{}).value||"").trim();
   var todayStr=localToday();
   var todayLed=allMemberLedger().filter(function(x){
    return x.memberId===mm3.id&&String(x.time||"").slice(0,10)===todayStr
     &&["积分兑换","积分兑券","积分兑菜","积分兑礼"].indexOf(x.type)>=0});
   if(mr.ptsExDailyTimes>0&&todayLed.length>=mr.ptsExDailyTimes){
    toast("今日兑换已达 "+mr.ptsExDailyTimes+" 次上限");break}
   var cost=0,label="",cashDue=0;
   var exPromo=memberPromoFor(mm3,"积分兑换日");
   var ex=exPromo&&exPromo.amt>0?exPromo.amt:mr.pointsExchange;
   var exAmt=exPromo&&exPromo.gift>0?exPromo.gift:mr.pointsExchangeAmt;
   var tpl=null,dish=null,gift=null;
   if(pxType==="balance"){
    if(!(ex>0)||!(exAmt>=0)){toast("积分兑换规则没设对，先在会员规则里设置");break}
    cost=ex*qty;label=qty+" 份余额 "+money(exAmt*qty)}
   else if(pxType==="coupon"){
    tpl=(S.coupons||[]).filter(function(c){return c.id===$("#px-coupon").value})[0];
    if(!tpl){toast("选优惠券");break}
    cost=(tpl.pointsCost>0?tpl.pointsCost:ex)*qty;label=qty+" 张「"+tpl.name+"」"}
   else if(pxType==="dish"){
    dish=(S.dishes||[]).filter(function(d){return d.id===$("#px-dish").value})[0];
    if(!dish){toast("选菜品");break}
    cost=Math.ceil((dish.price||0)*(mr.ptsDishPerYuan||10))*qty;
    label=qty+" 份「"+dish.name+"」兑换券"}
   else if(pxType==="gift"){
    gift=(S.pointsGifts||[]).filter(function(g){return g.id===$("#px-gift").value})[0];
    if(!gift){toast("选礼品");break}
    if((gift.stock||0)<qty){toast("礼品库存不足（剩 "+(gift.stock||0)+"）");break}
    var had=((mm3.pointsGiftCounts||{})[gift.id]||0);
    if(gift.perLimit>0&&had+qty>gift.perLimit){
     toast("每人限兑 "+gift.perLimit+"，已兑 "+had);break}
    cost=(gift.points||0)*qty;cashDue=Math.round((gift.cash||0)*qty*100)/100;
    label=qty+" 份礼品「"+gift.name+"」"+(cashDue?" + 现金 "+money(cashDue):"")}
   if(mr.ptsExMin>0&&cost<mr.ptsExMin){toast("未达兑换门槛 "+mr.ptsExMin+" 分");break}
   var todayPts=-todayLed.reduce(function(a,x){return a+(x.points||0)},0);
   if(mr.ptsExDailyPoints>0&&todayPts+cost>mr.ptsExDailyPoints){
    toast("今日兑换积分将超上限 "+mr.ptsExDailyPoints+" 分（已用 "+todayPts+"）");break}
   if((mm3.points||0)<cost){
    toast("积分不足，还差 "+(cost-(mm3.points||0))+" 分（当前 "+mm3.points+" 分）");break}
   if(cashDue>0&&!(($("#px-cash-confirm")||{}).checked)){
    toast("礼品加现金 "+money(cashDue)+"，先收款并勾选已收现金补差");break}
   if(pxType==="coupon"){
    if(couponIssueHeadroom(tpl,mm3)<qty){
     toast("券库存不足或超限领（可兑 "+couponIssueHeadroom(tpl,mm3)
      +" 张），未发券未扣积分");break}
    var _couponIdsBefore={},_ledgerIdsBefore={};
    (mm3.coupons||[]).forEach(function(c){_couponIdsBefore[c.id]=1});
    (S.memberLedger||[]).forEach(function(x){_ledgerIdsBefore[x.id]=1});
    var issued=0;for(var qi=0;qi<qty;qi++)issued+=couponIssueLimited(tpl,[mm3],"积分兑券");
    if(issued<qty){
     /* 事务回滚: 已发券/流水/库存全部撤回, 不免费得券 */
     mm3.coupons=(mm3.coupons||[]).filter(function(c){return _couponIdsBefore[c.id]});
     mm3.coupon=mm3.coupons.filter(function(c){return !c.used})[0]||mm3.coupons[0]||null;
     S.memberLedger=(S.memberLedger||[]).filter(function(x){return _ledgerIdsBefore[x.id]});
     tpl.stock=(tpl.stock||0)+issued;tpl.issued=Math.max(0,(tpl.issued||0)-issued);
     toast("券库存/限领不足，未发券未扣积分");break}}
   mm3.points-=cost;
   if(pxType==="balance"){
    mm3.balance=r2((mm3.balance||0)+exAmt*qty);
    memberLedger(mm3,"积分兑换",exAmt*qty,-cost,
     (exPromo?"「"+exPromo.name+"」":"")+cost+"积分兑换"+money(exAmt*qty)+"余额"
     +(note?" · "+note:""));
    if(exPromo)exPromo.used=(exPromo.used||0)+qty}
   else if(pxType==="coupon"){
    memberLedger(mm3,"积分兑券",0,-cost,label+(note?" · "+note:""))}
   else if(pxType==="dish"){
    for(var di=0;di<qty;di++)issueCouponTo(mm3,{name:dish.name+"兑换券",
     type:"兑换券",amount:dish.price||0,threshold:0,dishId:dish.id,
     dishName:dish.name,days:30},"积分兑菜");
    memberLedger(mm3,"积分兑菜",0,-cost,label+(note?" · "+note:""))}
   else if(pxType==="gift"){
    gift.stock-=qty;
    if(!mm3.pointsGiftCounts)mm3.pointsGiftCounts={};
    mm3.pointsGiftCounts[gift.id]=((mm3.pointsGiftCounts[gift.id]||0)+qty);
    memberLedger(mm3,"积分兑礼",0,-cost,label
     +(cashDue?" · "+($("#px-pay")||{}).value+"收款":"")+(note?" · "+note:""));
    log("积分兑礼",mm3.name+" "+label+(cashDue?" "+($("#px-pay")||{}).value:""))}
   save();closeModal();render();
   toast(mm3.name+" 已用 "+cost+" 积分兑换 "+label);break}
 case "member-points-adjust":{var mpa=memberById(id);
   showModal("<h2>积分增减 · "+esc(mpa.name)+"</h2><p>当前积分 "+mpa.points+"</p>"
    +'<label class="f"><span>增减积分</span><input id="pa-pts" type="number" value="100"></label>'
    +'<label class="f"><span>原因</span><input id="pa-note" placeholder=""></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="member-points-adjust-do" data-id="'+id+'">确认</button></div>');break}
 case "member-points-adjust-do":{var mpd2=memberById(id);
   var ppts=parseInt($("#pa-pts").value,10)||0;
   if(!ppts){toast("填积分");break}
   if(mpd2.points+ppts<0){toast("积分不足");break}
   mpd2.points+=ppts;
   memberLedger(mpd2,"积分调整",0,ppts,$("#pa-note").value.trim());
   closeModal();render();toast("积分已调整为 "+mpd2.points);break}
 case "member-coupons":memberCouponsModal(id);break;
 case "member-coupon-del":{var mdm=memberById(id);
   var mdc=mdm&&(mdm.coupons||[]).filter(function(c){return c.id===el.getAttribute("data-v")})[0];
   if(!mdc){toast("这张券不在了");break}
   showModal("<h2>删除优惠券</h2><p>确认删除「"+esc(mdc.name)+"」？删了不能恢复。</p>"
    +'<div class="foot"><button class="btn" data-act="member-coupons" data-id="'+id+'">取消</button>'
    +'<button class="btn danger big" data-act="member-coupon-del-do" data-id="'+id
    +'" data-v="'+mdc.id+'">确认删除</button></div>');break}
 case "member-coupon-del-do":{var ddm=memberById(id);
   if(ddm){var before=(ddm.coupons||[]).length;
    ddm.coupons=(ddm.coupons||[]).filter(function(c){return c.id!==el.getAttribute("data-v")});
    ddm.coupon=ddm.coupons.filter(function(c){return !c.used})[0]||ddm.coupons[0]||null;
    if(ddm.coupons.length<before){log("删除优惠券",ddm.name);save()}}
   render();memberCouponsModal(id);toast("已删除");break}
 case "member-coupon-issue":{var mim=memberById(id);
   var mit=S.coupons.filter(function(c){return c.id===(($("#mc-tpl")||{}).value||"")})[0];
   var miq=Math.max(1,Math.min(99,parseInt(($("#mc-qty")||{}).value,10)||1));
   if(!mim||!mit){toast("先选优惠券");break}
   var mid2=0;for(var mqi=0;mqi<miq;mqi++)mid2+=couponIssueLimited(mit,[mim],"单独发券");
   render();memberCouponsModal(id);
   toast(mid2?("已发 "+mid2+" 张："+mit.name):"没发出去：超每人限领或库存不足");break}
 case "member-coupon-pack":{var mpm=memberById(id);
   if(!S.mktExtra)S.mktExtra={};
   S.mktExtra.packName=(($("#mc-pack-name")||{}).value||"").trim()||"会员权益包";
   var mpids=[($("#mc-pack1")||{}).value,($("#mc-pack2")||{}).value,($("#mc-pack3")||{}).value].filter(Boolean);
   S.mktExtra.packC1=mpids[0]||"";S.mktExtra.packC2=mpids[1]||"";S.mktExtra.packC3=mpids[2]||"";
   var mpt=mpids.map(function(x){return S.coupons.filter(function(c){return c.id===x})[0]}).filter(Boolean);
   if(!mpm||!mpt.length){toast("选包内券");break}
   var mpn=0;mpt.forEach(function(t){mpn+=couponIssueLimited(t,[mpm],S.mktExtra.packName)});
   log("券包发放",S.mktExtra.packName+" "+mpm.name+" "+mpn+"张");
   render();memberCouponsModal(id);
   toast(mpn?(S.mktExtra.packName+" 已发 "+mpn+" 张"):"没发出去：超每人限领或库存不足");break}
 case "member-coupon-one":{var mco=memberById(id);
   var mcoTpls=S.coupons.filter(function(c){return c.on});
   showModal("<h2>发优惠券 · "+esc(mco.name)+"</h2>"
    +(mcoTpls.length?'<label class="f"><span>选择优惠券</span><select id="co1-tpl">'
      +mcoTpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
       +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("")+"</select></label>"
      :'<p class="muted">暂无已启用的优惠券（已关闭的模板不能发，先去营销活动启用）</p>')
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(mcoTpls.length?'<button class="btn pri" data-act="member-coupon-one-do" data-id="'+id+'">发给这位会员</button>':"")
    +"</div>");break}
 case "member-coupon-one-do":{var mcod=memberById(id);
   var tpl=S.coupons.filter(function(c){return c.id===(($("#co1-tpl")||{}).value||"")})[0];
   if(!mcod||!tpl){toast("先选会员和优惠券");break}
   if(!tpl.on){toast("这张券模板已关闭，不能发，先启用再发");break}
   if(!couponIssueLimited(tpl,[mcod],"单独发券")){
    toast("没发出去：超每人限领或模板库存不足");break}
   closeModal();render();toast("已给 "+mcod.name+" 发券："+tpl.name);break}
 case "member-batch-coupon":{ensureMemberCfg();
   var bcTpls=S.coupons.filter(function(c){return c.on});
   showModal("<h2>批量发券</h2>"
    +(bcTpls.length?'<label class="f"><span>选择优惠券</span><select id="bc-tpl">'
      +bcTpls.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)
       +"（满"+c.threshold+"减"+c.amount+"）</option>"}).join("")+"</select></label>"
      +'<label class="f"><span>发给谁</span><select id="bc-target"><option>全部会员</option>'
      +memberLevelsSorted().map(function(l){return "<option>"+esc(l.name)+"</option>"}).join("")
      +"</select></label>"
      :'<p class="muted">暂无已启用的优惠券（已关闭的模板不能发，先去营销活动启用）</p>')
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +(bcTpls.length?'<button class="btn pri big" data-act="member-batch-coupon-do">确认发券</button>':"")
    +"</div>");break}
 case "member-batch-coupon-do":{var btpl=S.coupons.filter(function(c){
    return c.id===$("#bc-tpl").value})[0];
   if(!btpl||!btpl.on){toast("这张券模板已关闭，不能发，先启用再发");break}
   var btargets=applicableMembers($("#bc-target").value);
   var bDone=couponIssueLimited(btpl,btargets,"批量发券");
   log("批量发券",btpl.name+" "+bDone+"人");
   closeModal();render();toast(bDone?"已给 "+bDone+" 位会员发券："+btpl.name
    +(bDone<btargets.length?"，其余超每人限领或库存不足":"")
    :"没发出去：都超每人限领或库存不足");break}
 case "member-price-save":{var pn3=0,pchg=[];
   window._mpChanged={};
   S.dishes.forEach(function(d){var inp=$("#mprice-"+d.id);
    if(inp){var nv=Math.max(0,parseFloat(inp.value)||0);
     if(nv!==d.member){pchg.push(d.name+" "+money(d.member)+"→"+money(nv));
      window._mpChanged[d.id]=1}
     d.member=nv;pn3++}});
   window._mpMsg=pchg.length
    ?"已保存：改了 "+pchg.length+" 道（"+pchg.slice(0,12).join("、")
     +(pchg.length>12?" 等":"")+"），红字行就是改过的。"
    :"已保存：这次没有改动，会员价和原来一样。";
   log("会员价设置","改 "+pchg.length+" 道");save();render();
   revealId("memberPrice");toast(window._mpMsg);break}
 case "member-price-batch":{var cat=$("#mp-cat").value;
   var rate=(parseFloat($("#mp-rate").value)||10)/10, bn=0,bchg=[];
   window._mpChanged={};
   S.dishes.forEach(function(d){if(cat==="全部"||d.cat===cat){
    var nv=Math.round(d.price*rate*10)/10;bn++;
    if(nv!==d.member){bchg.push(d.name+" "+money(d.member)+"→"+money(nv));
     window._mpChanged[d.id]=1}
    d.member=nv}});
   window._mpMsg=!bn
    ?"没生成："+cat+" 分类里没有菜。"
    :bchg.length
     ?"已生成并保存："+cat+" 共 "+bn+" 道，按 "+(rate*10)+" 折改了 "
      +bchg.length+" 道（"+bchg.slice(0,12).join("、")
      +(bchg.length>12?" 等":"")+"），红字行就是改过的。"
     :"已生成："+cat+" 共 "+bn+" 道按 "+(rate*10)
      +" 折算完和原来一样，没有变化。";
   log("会员价批量生成",window._mpMsg);save();render();
   revealId("memberPrice");toast(window._mpMsg);break}
 case "member-sms-one":{var mso=memberById(id);
   showModal("<h2>发短信 · "+esc(mso.name)+"</h2><p class='muted'>"+esc(maskPhone(mso.phone))
    +" · "+esc(mso.level)+" · 积分 "+mso.points+" · 余额 "+money(mso.balance)+"</p>"
    +'<label class="f"><span>短信内容（{姓名} {店名} {积分} {余额} 自动替换）</span>'
    +'<textarea id="sms-one-text" rows="3">{姓名} {店名} 会员活动，积分{积分}，余额{余额}</textarea></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri" data-act="member-sms-one-do" data-id="'+id+'">发送短信</button></div>');break}
 case "member-sms-one-do":{var msod=memberById(id);
   var sn=sendMemberSms([msod],$("#sms-one-text").value.trim(),"会员短信");
   closeModal();render();
   toast(sn?"短信已进入发送队列（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "member-sms-send":{ensureMemberCfg();
   var target=$("#sms-target").value,targets2;
   if(target==="本月生日会员"){
    var mmth=localToday().slice(5,7);
    targets2=S.members.filter(function(m){
     return m.birthday&&String(m.birthday).slice(-5).slice(0,2)===mmth})}
   else targets2=applicableMembers(target);
   var _seenPh={};targets2.forEach(function(m){_seenPh[String(m.phone||"")]=1});
   _smsExtraPhones.forEach(function(ph){if(!_seenPh[ph])targets2.push(
    {id:"",name:"",phone:ph,level:"",points:0,balance:0})});
   if(!targets2.length){toast("发送对象里没有会员，也没有添加手机号");break}
   var sn2=sendMemberSms(targets2,$("#sms-text").value.trim(),$("#sms-tpl").value);
   if(sn2)_smsExtraPhones=[];
   render();toast(sn2?"短信已进入发送队列 "+sn2+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");break}
 case "member-import-template":{
   var irows=impTplRows();
   download("会员导入模板.csv","\ufeff"+irows.map(function(r){
    return r.map(impCsvCell).join(",")}).join("\n")+"\n","text/csv");
   toast("CSV 导入模板已下载，照格式填好再导入");break}
 case "member-report-export":{var rd4=memberReportData();
   var mrows=[["会员报表",rd4.label],["会员人数",rd4.ms.length],
    ["新增会员",rd4.newN],["升级人数",rd4.upgradeN],
    ["储值余额",Math.round(rd4.balTotal*100)/100],
    ["其中赠送余额",Math.round(rd4.giftBal*100)/100],
    ["充值笔数",rd4.rechargeN],["充值金额",Math.round(rd4.rechargeAmt*100)/100],
    ["赠送金额",Math.round(rd4.giftAmt*100)/100],
    ["储值消费",Math.round(rd4.balSpend*100)/100],
    ["会员消费金额",Math.round(rd4.spendAmt*100)/100],
    ["会员消费单数",rd4.bills.length],
    ["积分发放",rd4.ptsIn],["积分消耗",rd4.ptsOut],["积分余额",rd4.ptsTotal],
    ["开卡费笔数",rd4.cardFeeN],["开卡费金额",Math.round(rd4.cardFeeAmt*100)/100],
    [],["等级分布","人数","占比%","累计消费","人均消费","储值余额","开卡费"]];
   rd4.levels.forEach(function(l){mrows.push([l.name,l.n,
    Math.round(l.pct*10)/10,Math.round(l.spent*100)/100,
    Math.round(l.avg*100)/100,Math.round(l.bal*100)/100,Math.round((l.cardFee||0)*100)/100])});
   mrows.push(["合计",rd4.levels.reduce(function(a,l){return a+l.n},0),100,
    Math.round(rd4.levels.reduce(function(a,l){return a+l.spent},0)*100)/100,"",
    Math.round(rd4.levels.reduce(function(a,l){return a+l.bal},0)*100)/100]);
   impDownloadXlsx(mrows,"会员报表-"+today()+".xlsx","会员报表");
   toast("会员报表已导出Excel");break}
 case "member-report-print":{var rd3=memberReportData();
   var lines=["会员报表 "+rd3.label+(rd3.level!=="全部"?" · "+rd3.level:"")+" "+today(),
    "------------------------------",
    "会员人数 "+rd3.ms.length+" 人 · 新增 "+rd3.newN+" · 升级 "+rd3.upgradeN,
    "储值余额 "+money(rd3.balTotal)+"（赠送 "+money(rd3.giftBal)+"）",
    "充值 "+rd3.rechargeN+" 笔 "+money(rd3.rechargeAmt)+" · 赠送 "+money(rd3.giftAmt),
    "储值消费 "+money(rd3.balSpend),
    "会员消费 "+money(rd3.spendAmt)+" · "+rd3.bills.length+" 单 · 客单 "
     +(rd3.bills.length?money(rd3.spendAmt/rd3.bills.length):"—"),
    "积分发放 "+rd3.ptsIn+" · 消耗 "+rd3.ptsOut+" · 余额 "+rd3.ptsTotal+" 分",
    "开卡费 "+rd3.cardFeeN+" 笔 · "+money(rd3.cardFeeAmt),
    "------------------------------","等级分布"];
   rd3.levels.forEach(function(l){
    lines.push(l.name+" "+l.n+" 人 · 累计 "+money(l.spent)+" · 余额 "+money(l.bal)+" · 开卡费 "+money(l.cardFee||0))});
   lines.push("------------------------------",
    "本月生日 "+rd3.birthMonth.length+" 人 · 未来30天 "+rd3.in30.length+" 人",
    "30天未到店 "+rd3.churn30+" 人 · 60天 "+rd3.churn60+" 人 · 90天 "+rd3.churn90+" 人");
   enqueuePrint("会员报表",lines.join("\n"),"前台","");
   toast("会员报表已送打印");break}
 case "member-rule-save":{ensureMemberCfg();
   S.memberRules.crossStore=!!($("#mr-cross")||{}).checked;
   S.memberRules.blacklistBlock=!!($("#mr-black-block")||{}).checked;
   render();toast("跨店/黑名单设置已保存");break}
 case "member-import-template-xlsx":
   impDownloadXlsx(impTplRows(),"会员导入模板.xlsx");
   toast("Excel 导入模板已下载，照格式填好再导入");break;
 }
}
