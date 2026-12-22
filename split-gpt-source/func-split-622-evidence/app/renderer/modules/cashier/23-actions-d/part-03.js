/* split-deep2: modules/cashier/23-actions-d.js 第1322-1990行 (part 3/5), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分第二轮：客情短信模块动作（原 switch 内分支原样搬出） */
function __fsc3841(L){
S.settings.smsCheckout=L.el.checked;
save();
toast(L.el.checked?"结账短信已开，会员结账后自动发送":"结账短信已关");
return null
}
function __fsh3840(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3841];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3843(L){
L.n=(parseInt(L.el.getAttribute("data-v"),10)||0);L.pr=(parseFloat(L.el.getAttribute("data-price"))||0);
if(L.n>0){if(!Array.isArray(S.smsApplications))S.smsApplications=[];
     S.smsApplications.unshift({id:uid("smsapp"),count:L.n,price:L.pr,unit:0.08,channel:"商家申请（真支付未接通）",status:"待总部开通",time:new Date().toISOString().slice(0,16).replace("T"," ")});
     save();render();
     showModal("<h2>短信套餐申请已提交</h2>"
      +'<p>真支付未接通，这次<b>没有加额度</b>。申请：'+L.n+' 条 · '+L.pr+'。</p>'
      +'<p class="muted">请线下付款后联系总部/服务商，由总部开通加额度；开通前剩余短信不变。</p>'
      +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>')}
return null
}
function __fsh3842(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3843];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3845(L){
S.douyin={appId:$("#dy-appid").value.trim(),secret:($("#dy-secret").value.trim()||(S.douyin&&S.douyin.secret)||""),
    account:$("#dy-account").value.trim(),publishTime:$("#dy-time").value||"11:30",
    template:$("#dy-template").value.trim(),coupon:parseFloat($("#dy-coupon").value)||0,
    autoPublish:$("#dy-auto").checked,autoActivity:$("#dy-act").checked,
    leads:$("#dy-leads").checked};
render();
toast("抖音配置已保存");
return null
}
function __fsh3844(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3845];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3847(L){
L.title=((S.douyin.template||"").replace("{店名}",S.store.name));
S.douyinQueue.unshift({time:today()+" "+nowT(),title:L.title,status:"待发布（预留接口）"});
log("抖音发布队列",L.title);
render();
toast("宣传视频已记入本机队列（抖音未接通，未发布）");
return null
}
function __fsh3846(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3847];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3849(L){
S.douyinQueue.unshift({time:today()+" "+nowT(),
    title:"自动活动：新客券 "+S.douyin.coupon+" + 团购引流",status:"待上线（预留接口）"});
log("抖音自动活动","新客券"+S.douyin.coupon);
render();
toast("抖音活动已记入本机队列（抖音未接通，未上线）");
return null
}
function __fsh3848(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3849];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3851(L){
S.wechat.miniAppId=$("#wx-mini-id").value.trim();
if($("#wx-mini-secret").value.trim())S.wechat.miniSecret=$("#wx-mini-secret").value.trim();
S.wechat.mpAppId=$("#wx-mp-id").value.trim();
if($("#wx-mp-secret").value.trim())S.wechat.mpSecret=$("#wx-mp-secret").value.trim();
if($("#wx-mp-token").value.trim())S.wechat.mpToken=$("#wx-mp-token").value.trim();
S.wechat.tplOrder=$("#wx-tpl-order").value.trim();
S.wechat.tplPay=$("#wx-tpl-pay").value.trim();
S.wechat.tplMember=$("#wx-tpl-member").value.trim();
S.wechat.tplQueue=$("#wx-tpl-queue").value.trim();
log("微信对接配置","已保存");
render();
toast("微信对接配置已保存");
return null
}
function __fsh3850(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3851];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3853(L){
L.w=(S.wechat);L.items=([
    ["小程序 AppID",/^wx[0-9a-f]{16}$/i.test(L.w.miniAppId)],
    ["小程序密钥",L.w.miniSecret.length>=16],
    ["公众号 AppID",/^wx[0-9a-f]{16}$/i.test(L.w.mpAppId)],
    ["公众号密钥",L.w.mpSecret.length>=16],
    ["服务器 Token",!!L.w.mpToken],
    ["消息模板 ID",!!(L.w.tplOrder&&L.w.tplPay&&L.w.tplMember&&L.w.tplQueue)]]);
L.okN=(L.items.filter(function(x){return x[1]}).length);
showModal("<h2>微信对接</h2>"
    +L.items.map(function(x){return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="grow">'
      +x[0]+'</span><span class="badge '+(x[1]?"b-free":"b-busy")+'">'+(x[1]?"已配置":"未配置")+"</span></div>"}).join("")
    +'<p class="muted">完整度 '+L.okN+" / "+L.items.length
    +"。全部填好后，正式版服务器即可开通扫码点餐、会员与模板推送。</p>"
    +'<div class="foot"><button class="btn pri" data-act="close">关闭</button></div>');
return null
}
function __fsh3852(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3853];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3855(L){
L.kind=(L.el.getAttribute("data-kind"));
S.wechat.pushLog.unshift({t:nowT(),kind:L.kind});
S.wechat.pushLog=S.wechat.pushLog.slice(0,50);
log("微信模板推送",L.kind);
save();
toast(L.kind+"通知已记入本机队列（微信未接通，未发送）");
render();
return null
}
function __fsh3854(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3855];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3857(L){
if(!S.mktExtra)S.mktExtra={};
S.mktExtra.wecomCorp=$("#wecom-corp").value.trim();
S.mktExtra.wecomAgent=$("#wecom-agent").value.trim();
S.mktExtra.wecomGroup=$("#wecom-group").value.trim();
S.mktExtra.wecomWelcome=$("#wecom-welcome").checked;
S.mktExtra.wecomTag=$("#wecom-tag").checked;
save();
render();
revealId("mktWecom");
toast("企微设置已保存（企业微信未授权）");
return null
}
function __fsh3856(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3857];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3859(L){
ensureMemberCfg();
ensureSmsAccount();
if(!S.mktExtra)S.mktExtra={};
L.smText=($("#smsm-text").value.trim());
if(!L.smText){toast("填短信内容");L.__up._smt=($("#smsm-text"));if(L.__up._smt)L.__up._smt.focus();return null}
S.mktExtra.smsText=L.smText;
L.smAud=($("#smsm-aud").value);
L.smTgts=((L.smAud==="all"?S.members
 :S.members.filter(function(m){return m.level===L.smAud.slice(6)}))
 .filter(function(m){return m.phone}));
L.smTgts.forEach(function(m){
 S.smsQueue.unshift({id:uid("sms"),time:today()+" "+nowT(),phone:m.phone,
  text:L.smText,status:"待发送（短信未接通）"})});
if(!L.smTgts.length){toast("这个人群没有可发短信的会员");return null}
save();
render();
revealId("mktWecom");
toast("已排 "+L.smTgts.length+" 条营销短信（短信通道未接通，待发送）");
return null
}
function __fsh3858(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3859];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3861(L){
L.raw=(($("#sms-add-phone")||{}).value||"");
L.parts=(L.raw.split(/[\s,，;；]+/).filter(Boolean));L.added=(0);L.bad=([]);
L.parts.forEach(function(x){var ph=x.replace(/-/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
    if(!/^1[3-9]\d{9}$/.test(ph)){L.bad.push(x);return}
    if(_smsExtraPhones.indexOf(ph)<0){_smsExtraPhones.push(ph);L.added++}});
render();
revealId("memberSms");
toast(L.added?"已添加 "+L.added+" 个手机号":"没有添加"+(L.bad.length?"，号码不对："+L.bad.join(" "):"（重复或为空）"));
return null
}
function __fsh3860(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3861];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3863(L){
_smsExtraPhones=_smsExtraPhones.filter(function(x){return x!==L.el.getAttribute("data-v")});
render();
revealId("memberSms");
return null
}
function __fsh3862(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3863];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3865(L){
$$(".sms-tpl").forEach(function(inp){
     var ti=parseInt(inp.getAttribute("data-i"),10);
     if(S.smsTemplates[ti])S.smsTemplates[ti].text=inp.value.trim()});
save();
toast("短信模板已保存");
return null
}
function __fsh3864(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3865];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3867(L){
ensureReserveCfg();
L.cn=($("#cf-name").value.trim());
if(!L.cn){toast("填客户姓名");return null}
S.custFiles.unshift({id:uid("cf"),name:L.cn,phone:$("#cf-phone").value.trim(),
   company:$("#cf-company").value.trim(),title:$("#cf-title").value.trim(),
   level:$("#cf-level").value,tags:$("#cf-tags").value.trim(),
   anniversary:$("#cf-ann").value.trim(),taboo:$("#cf-taboo").value.trim(),
   pref:$("#cf-pref").value.trim(),owner:$("#cf-owner").value.trim()||"店长",
   source:$("#cf-source").value,credit:parseInt($("#cf-credit").value,10)||90,
   noShow:0,cancelCount:0,visitCount:0,totalSpent:0,risk:"正常",
   lastVisit:"",lastFollow:""});
render();
toast("客户档案已保存："+L.cn);
return null
}
function __fsh3866(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3867];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3869(L){
ensureReserveCfg();
L.cb=(S.custFiles.filter(function(x){return x.id===L.id})[0]);
if(!L.cb)return null
rvDraftForm=Object.assign({},rvDraftForm||{},{name:L.cb.name,phone:L.cb.phone,
   sales:L.cb.owner,note:L.cb.pref||"",sign:L.cb.company||"",date:resDate});
closeModal();
preOrderCtx=null;
view="reserve";
render();
L.nb=(document.getElementById("resNew"));
if(L.nb)L.nb.scrollIntoView({behavior:"smooth",block:"start"});
toast(L.cb.name+" 订座：填时间人数桌台，可预点菜");
return null
}
function __fsh3868(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3869];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3871(L){
ensureReserveCfg();
L.cf2=(S.custFiles.filter(function(x){return x.id===L.id})[0]);
if(!L.cf2)return null
L.cf2.lastFollow=today();
S.reserveTasks.unshift({id:uid("rt"),title:"回访"+L.cf2.name+"（"+L.cf2.level+"，偏好 "
   +(L.cf2.pref||"—")+"）邀约订座",type:custRiskLabel(L.cf2)[0]==="正常"?"回访":"风控回访",
   cust:L.cf2.name,due:today(),owner:L.cf2.owner,priority:"高",done:false});
render();
toast("已生成 "+L.cf2.name+" 跟进任务，归属 "+L.cf2.owner);
return null
}
function __fsh3870(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3871];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3873(L){
ensureReserveCfg();
L.cs2=(S.custFiles.filter(function(x){return x.id===L.id})[0]);
if(!L.cs2)return null
smsEnqueue({time:today()+" "+nowT(),phone:L.cs2.phone||"未留电话",name:L.cs2.name,
   text:L.cs2.name+"您好，"+(S.store.name||"本店")+"为您留了靠窗/包间好位置，"
    +"近期订座报手机号优先安排，恭候光临。",kind:"客情邀约",status:"已加入发送队列"});
L.cs2.lastFollow=today();
render();
toast("邀约短信已加入队列："+L.cs2.name);
return null
}
function __fsh3872(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3873];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3875(L){
ensureReserveCfg();
L.ck=(S.custFiles.filter(function(x){return x.id===L.id})[0]);
if(!L.ck)return null
if(L.act==="cust-black"){L.ck.risk="黑名单";
   S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:L.ck.name,phone:L.ck.phone,
    type:"手动拉黑",detail:"信用 "+L.ck.credit+" 分，爽约 "+L.ck.noShow+" 次",
    action:"订座必须先收押金"});
   toast(L.ck.name+" 已拉黑，订座必须先收押金")}
  else{L.ck.risk="正常";if(L.ck.credit<S.reserveCfg.creditMin)L.ck.credit=S.reserveCfg.creditMin;
   L.ck.noShow=0;toast(L.ck.name+" 已解除黑名单，信用分恢复到 "+L.ck.credit)}
render();
return null
}
function __fsh3874(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3875];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3877(L){
ensureReserveCfg();
L.leaver=($("#cf-leaver").value.trim());L.receiver=($("#cf-receiver").value.trim()||"店长");
if(!L.leaver){toast("填离职员工姓名");return null}
L.nC=(0);L.nR=(0);L.nT=(0);
S.custFiles.forEach(function(c){if(c.owner===L.leaver){c.owner=L.receiver;L.nC++}});
S.reservations.forEach(function(r){
   if(r.sales===L.leaver&&r.status==="待到店"){r.sales=L.receiver;L.nR++}});
S.reserveTasks.forEach(function(t){
   if(t.owner===L.leaver&&!t.done){t.owner=L.receiver;L.nT++}});
L.detail=("客户"+L.nC+"位 · 待到店预订"+L.nR+"单 · 任务"+L.nT+"条");
S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),leaver:L.leaver,
   receiver:L.receiver,count:L.nC,detail:L.detail});
log("客户资源回收",L.leaver+" -> "+L.receiver+" "+L.detail);
render();
toast("已回收 "+L.leaver+" 的资源到 "+L.receiver+"："+L.detail);
return null
}
function __fsh3876(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3877];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3879(L){
smsRechargeModal(parseInt(L.el.getAttribute("data-count"),10)||0,
    parseFloat(L.el.getAttribute("data-amount"))||0);
return null
}
function __fsh3878(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3879];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3881(L){
L.sc=(parseInt(($("#sms-custom-count")||{}).value,10)||0);
if(L.sc<10){toast("自定义充值至少填 10 条");return null}
smsRechargeModal(L.sc,Math.round(L.sc*10)/100);
return null
}
function __fsh3880(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3881];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3883(L){
L.sa=(ensureSmsAccount());
L.sCount=(parseInt(L.el.getAttribute("data-count"),10)||0);
L.sAmt=(parseFloat(L.el.getAttribute("data-amount"))||0);
L.sPay=(($("#sms-pay-method")||{}).value||"微信");
if(L.sCount<=0){toast("充值条数不对");return null}
if(!Array.isArray(S.smsApplications))S.smsApplications=[];
S.smsApplications.unshift({id:uid("smsapp"),count:L.sCount,price:L.sAmt,unit:0.08,
     channel:"商家申请（真支付未接通·线下"+L.sPay+"）",status:"待总部开通",
     time:today()+" "+nowT()});
log("短信开通申请",L.sCount+" 条 "+money(L.sAmt)+" 线下"+L.sPay+"，待总部开通，剩余 "+L.sa.balance+" 条");
save();
view="system";
render();
showModal("<h2>短信充值申请已提交</h2>"
     +'<p>真支付未接通，这次<b>没有加额度</b>。申请：'+L.sCount+' 条 · '+money(L.sAmt)+'。</p>'
     +'<p class="muted">请线下用'+esc(L.sPay)+'付款后联系总部/服务商，由总部开通加额度；开通前剩余 '+L.sa.balance+' 条不变。</p>'
     +'<div class="foot"><button class="btn pri big" data-act="close">知道了</button></div>');
return null
}
function __fsh3882(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3883];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3885(L){
memSegSel=L.id||"全部";
render();
return null
}
function __fsh3884(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3885];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3887(L){
ensureMemberCfg();
L.rcN=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}).length);
showModal("<h2>给「"+esc(memSegSel)+"」发券（"+L.rcN+" 人）</h2>"
    +'<div class="cols"><label class="f"><span>券金额（元）</span>'
    +'<input id="rfm-amt" type="number" min="0" value="15"></label>'
    +'<label class="f"><span>使用门槛（元）</span>'
    +'<input id="rfm-th" type="number" min="0" value="100"></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rfm-coupon-do">确认发券</button></div>');
return null
}
function __fsh3886(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3887];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3889(L){
ensureMemberCfg();
L.rcAmt=(parseFloat(($("#rfm-amt")||{}).value)||0);
L.rcTh=(parseFloat(($("#rfm-th")||{}).value)||0);
if(L.rcAmt<=0){toast("填发券金额");return null}
L.rcTargets=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}));
L.rcTargets.forEach(function(m){
    issueCouponTo(m,{name:"圈人券 满"+L.rcTh+"减"+L.rcAmt,
     amount:L.rcAmt,threshold:L.rcTh},"RFM圈人")});
log("RFM发券",memSegSel+" "+L.rcTargets.length+"人 满"+L.rcTh+"减"+L.rcAmt);
closeModal();
render();
toast("已给「"+memSegSel+"」"+L.rcTargets.length+" 位会员发券");
return null
}
function __fsh3888(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3889];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3891(L){
ensureMemberCfg();
L.rsN0=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}).length);
showModal("<h2>给「"+esc(memSegSel)+"」发短信（"+L.rsN0+" 人）</h2>"
    +'<label class="f"><span>短信内容（{姓名} {店名} 自动替换）</span>'
    +'<textarea id="rfm-sms-text" rows="3">{姓名}，{店名}为您准备了专属优惠，欢迎到店。</textarea></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="rfm-sms-do">确认发送</button></div>');
return null
}
function __fsh3890(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3891];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3893(L){
ensureMemberCfg();
L.rsText=(($("#rfm-sms-text")||{}).value||"");
if(!L.rsText.trim()){toast("填短信内容");return null}
L.rsTargets=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&(memSegSel==="全部"||memSegment(m)===memSegSel)}));
L.rsN=(sendMemberSms(L.rsTargets,L.rsText,"RFM圈人"));
closeModal();
render();
toast(L.rsN?"短信已进入发送队列 "+L.rsN+" / "+L.rsTargets.length+" 条（短信未接通，待发送），记录在会员短信里":"手机号不对或短信余额不足，看会员短信记录");
return null
}
function __fsh3892(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3893];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3895(L){
ensureMemberCfg();
S.memberRules.wakeDays=parseInt(($("#wk-days")||{}).value,10)||30;
S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0;
render();
toast("沉睡唤醒设置已保存");
return null
}
function __fsh3894(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3895];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3897(L){
ensureMemberCfg();
if($("#wk-days")){S.memberRules.wakeDays=parseInt($("#wk-days").value,10)||30;
    S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
    S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0}
L.wkDays=(S.memberRules.wakeDays||30);
L.wkTargets=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&memDaysSince(memBillStats(m).last||m.joinedAt)>=L.wkDays}));
if(!L.wkTargets.length){render();revealId("memberWake");
    toast("没有符合天数的沉睡会员（"+L.wkDays+" 天没来）");return null}
}
function __fsc3898(L){
L._wkName=("沉睡唤醒券 满"+(S.memberRules.wakeCouponTh||0)
     +"减"+(S.memberRules.wakeCouponAmt||0));L._wkNew=(0);L._wkSkip=(0);
L.wkTargets.forEach(function(m){
    if((m.coupons||[]).some(function(c){return !c.used&&c.name===L._wkName})){L._wkSkip++;return}
    issueCouponTo(m,{name:L._wkName,
     amount:S.memberRules.wakeCouponAmt||0,
     threshold:S.memberRules.wakeCouponTh||0},"沉睡唤醒");L._wkNew++});
log("沉睡唤醒发券",L._wkNew+"人");
render();
revealId("memberWake");
toast("唤醒券新发 "+L._wkNew+" 人"+(L._wkSkip?"，已有未用唤醒券跳过 "+L._wkSkip+" 人":""));
return null
}
function __fsh3896(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3897,__fsc3898];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3900(L){
ensureMemberCfg();
if($("#wk-days")){S.memberRules.wakeDays=parseInt($("#wk-days").value,10)||30;
    S.memberRules.wakeCouponAmt=parseFloat(($("#wk-amt")||{}).value)||0;
    S.memberRules.wakeCouponTh=parseFloat(($("#wk-th")||{}).value)||0}
L.wsDays=(S.memberRules.wakeDays||30);
L.wsTargets=(S.members.filter(function(m){
    return !m.blacklist&&m.cardStatus!=="注销"
     &&memDaysSince(memBillStats(m).last||m.joinedAt)>=L.wsDays}));
L.wsText=("{姓名}，{店名}想您了：唤醒券满"+(S.memberRules.wakeCouponTh||0)
    +"减"+(S.memberRules.wakeCouponAmt||0)+"已到账，回来尝尝新菜。");
}
function __fsc3901(L){
if(!L.wsTargets.length){render();revealId("memberWake");
    toast("没有符合天数的沉睡会员（"+L.wsDays+" 天没来）");return null}
L.wsN=(sendMemberSms(L.wsTargets,L.wsText,"沉睡唤醒"));
render();
revealId("memberWake");
toast(L.wsN?"唤醒短信已进入发送队列 "+L.wsN+" / "+L.wsTargets.length+" 条（短信未接通，待发送）":"手机号不对或短信余额不足，看会员短信记录");
return null
}
function __fsh3899(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3900,__fsc3901];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3903(L){
smsRecQ=($("#sms-rec-q")||{}).value||"";
smsRecType=($("#sms-rec-type")||{}).value||"全部类型";
smsRecStatus=($("#sms-rec-status")||{}).value||"全部状态";
render();
L.sre=(document.getElementById("memberSms"));
if(L.sre)L.sre.scrollIntoView({behavior:"smooth",block:"start"});
return null
}
function __fsh3902(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3903];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3905(L){
smsRecQ="";
smsRecType="全部类型";
smsRecStatus="全部状态";
render();
return null
}
function __fsh3904(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3905];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3907(L){
salesMgrSel=($("#sm-sel")||{}).value||"";
render();
L.sme=(document.getElementById("resSalesMgr"));
if(L.sme)L.sme.scrollIntoView({block:"start"});
return null
}
function __fsh3906(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3907];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3909(L){
ensureReserveCfg();
L.smMe=(salesMgrCurrent());
L.smT=(parseFloat(($("#sm-target")||{}).value)||0);
L.smRow=(S.salesTargets.filter(function(x){return x.name===L.smMe})[0]);
if(L.smRow)L.smRow.target=L.smT;
   else S.salesTargets.push({name:L.smMe,target:L.smT});
log("销售经理目标",L.smMe+" 月目标 "+L.smT);
save();
render();
toast(L.smMe+" 月目标已保存 "+money(L.smT)+"，业绩完成率已刷新");
return null
}
function __fsh3908(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3909];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3911(L){
ensureReserveCfg();
L.siMe=(salesMgrCurrent());
L.siCust=(S.custFiles.filter(function(c){
    return c.owner===L.siMe&&custRiskLabel(c)[0]!=="黑名单"}));
L.siCust.forEach(function(c){
    smsEnqueue({time:today()+" "+nowT(),phone:c.phone,name:c.name,
     text:c.name+"您好，我是"+S.store.name+"销售经理"+L.siMe
      +"，为您留了包间优惠，欢迎订座，偏好已按"+(c.pref||"您的习惯")+"安排。",
     kind:"销售邀约"});
    S.inviteLogs.unshift({id:uid("iv"),cust:c.name,event:"销售邀约",
     date:today(),time:nowT(),table:"",template:"邀约",status:"已发送",by:L.siMe});
    c.lastFollow=today()});
log("销售邀约",L.siMe+" 邀约名下客户 "+L.siCust.length+" 位");
save();
render();
toast("已邀约名下 "+L.siCust.length+" 位客户，短信进发送记录");
return null
}
function __fsh3910(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3911];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3913(L){
ensureReserveCfg();
L.sfMe=(salesMgrCurrent());L.sfN=(0);
S.custFiles.filter(function(c){return c.owner===L.sfMe}).forEach(function(c){
    var gap=c.lastVisit?Math.floor((new Date()-new Date(c.lastVisit))/86400000):99;
    if(gap>=7||c.anniversary){
     S.reserveTasks.unshift({id:uid("rt"),
      title:"回访"+c.name+(c.anniversary?"（纪念日"+c.anniversary+"）":"（"+gap+"天未到店）"),
      type:"回访",cust:c.name,due:today(),owner:L.sfMe,priority:"普通",done:false});
     L.sfN++}});
save();
render();
toast("已生成 "+L.sfN+" 条回访任务");
return null
}
function __fsh3912(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3913];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3915(L){
ensureReserveCfg();
L.srMe=(salesMgrCurrent());
L.others=(salesManagers().filter(function(n){return n!==L.srMe}));
showModal("<h2>离职回收 · "+esc(L.srMe)+"</h2>"
    +'<p class="muted">名下客户、待到店预订、未完成任务转给接收销售经理。</p>'
    +'<label class="f"><span>接收人</span><select id="sm-receiver">'
    +L.others.map(function(n){return "<option>"+esc(n)+"</option>"}).join("")
    +'</select></label><div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="sm-reclaim-do">确认回收转出</button></div>');
return null
}
function __fsh3914(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3915];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3917(L){
ensureReserveCfg();
L.srdMe=(salesMgrCurrent());L.srdTo=(($("#sm-receiver")||{}).value||"");
if(!L.srdTo){toast("选接收人");return null}
L.srdC=(0);L.srdR=(0);L.srdT=(0);
S.custFiles.forEach(function(c){if(c.owner===L.srdMe){c.owner=L.srdTo;L.srdC++}});
S.reservations.forEach(function(r){
    if(r.sales===L.srdMe&&r.status==="待到店"){r.sales=L.srdTo;L.srdR++}});
S.reserveTasks.forEach(function(t){
    if(t.owner===L.srdMe&&!t.done){t.owner=L.srdTo;L.srdT++}});
S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),
    leaver:L.srdMe,receiver:L.srdTo,count:L.srdC,
    detail:"客户"+L.srdC+"位 · 待到店预订"+L.srdR+"单 · 任务"+L.srdT+"条"});
log("销售离职回收",L.srdMe+" → "+L.srdTo+" 客户"+L.srdC);
salesMgrSel=L.srdTo;
closeModal();
save();
render();
toast("已回收转出：客户"+L.srdC+"位、预订"+L.srdR+"单、任务"+L.srdT+"条 → "+L.srdTo);
return null
}
function __fsh3916(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3917];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCustSmsAct=Object.create(null);
__T_handleCustSmsAct["sms-checkout-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3840(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3842(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["douyin-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3844(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["douyin-publish"]=function(Lup,act,el,id,ctx,t,e){return __fsh3846(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["douyin-activity"]=function(Lup,act,el,id,ctx,t,e){return __fsh3848(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wechat-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3850(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wechat-test"]=function(Lup,act,el,id,ctx,t,e){return __fsh3852(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wechat-push"]=function(Lup,act,el,id,ctx,t,e){return __fsh3854(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCustSmsAct["wecom-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3856(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-marketing-send"]=function(Lup,act,el,id,ctx,t,e){return __fsh3858(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-phone-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3860(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-phone-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3862(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-tpl-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3864(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3866(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-book"]=function(Lup,act,el,id,ctx,t,e){return __fsh3868(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-follow"]=function(Lup,act,el,id,ctx,t,e){return __fsh3870(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCustSmsAct["cust-sms"]=function(Lup,act,el,id,ctx,t,e){return __fsh3872(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-unblack"]=function(Lup,act,el,id,ctx,t,e){return __fsh3874(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-reclaim"]=function(Lup,act,el,id,ctx,t,e){return __fsh3876(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-recharge"]=function(Lup,act,el,id,ctx,t,e){return __fsh3878(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-recharge-custom"]=function(Lup,act,el,id,ctx,t,e){return __fsh3880(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-recharge-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3882(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["rfm-seg"]=function(Lup,act,el,id,ctx,t,e){return __fsh3884(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["rfm-coupon"]=function(Lup,act,el,id,ctx,t,e){return __fsh3886(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCustSmsAct["rfm-coupon-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3888(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["rfm-sms"]=function(Lup,act,el,id,ctx,t,e){return __fsh3890(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["rfm-sms-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3892(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wake-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3894(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wake-coupon"]=function(Lup,act,el,id,ctx,t,e){return __fsh3896(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["wake-sms"]=function(Lup,act,el,id,ctx,t,e){return __fsh3899(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-rec-search"]=function(Lup,act,el,id,ctx,t,e){return __fsh3902(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sms-rec-clear"]=function(Lup,act,el,id,ctx,t,e){return __fsh3904(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCustSmsAct["sm-switch"]=function(Lup,act,el,id,ctx,t,e){return __fsh3906(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-target-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3908(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-invite"]=function(Lup,act,el,id,ctx,t,e){return __fsh3910(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-follow"]=function(Lup,act,el,id,ctx,t,e){return __fsh3912(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-reclaim"]=function(Lup,act,el,id,ctx,t,e){return __fsh3914(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["sm-reclaim-do"]=function(Lup,act,el,id,ctx,t,e){return __fsh3916(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCustSmsAct["cust-black"]=__T_handleCustSmsAct["cust-unblack"];
function handleCustSmsAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCustSmsAct,L.act)?__T_handleCustSmsAct[L.act]:__T_handleCustSmsAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分第二轮：云端集团商户模块动作（原 switch 内分支原样搬出） */
function __fsc3781(L){
L.at=(L.el.getAttribute("data-t"));
if(L.at)applyType=L.at;
applyDoneId="";
view="apply";
curTable=null;
mergeMode="";
mergeSel=[];
try{history.replaceState(null,"","#apply")}catch(e2){}
render();
viewTop();
return null
}
function __fsh3780(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3781];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3783(L){
merchantLogin();
return null
}
function __fsh3782(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3783];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3785(L){
L.mx=(merchantLoggedStore());
if(!L.mx){render();return null}
showModal("<h2>商户账号</h2>"
    +'<div class="info-grid">'
    +'<div><span>门店</span><b>'+esc(L.mx.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(L.mx.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(L.mx.account)+'</b></div>'
    +'<div><span>到期</span><b>'+(isTestStore(L.mx)?"永不过期":esc(L.mx.expire||"—"))+'</b></div></div>'
    +(testMode?'<p class="muted">测试店演示数据，和真实门店完全隔离。</p>':"")
    +(maintActive()?'<p class="muted">平台维护中 · '+esc(maintSession.operator||"罗夏")
      +' · 剩余 '+maintMinutesLeft()+' 分钟 · 已记操作日志</p>':"")
    +'<div class="row" style="margin-top:14px"><span>登录人</span>'
    +'<span class="lp-preview" style="margin:0;padding:8px 14px">'
    +loginChipInner(loginProfile()||{},loginPersonName())+'</span>'
    +(window._mustChangePass?"":'<button class="btn" data-act="login-profile">设置名字 / 头像 / 表情</button>')+'</div>'
    +'<h3 style="margin:18px 0 10px">修改登录密码</h3>'
    +'<label class="f"><span>当前密码</span><input id="mp-old" type="password" autocomplete="current-password"></label>'
    +'<label class="f"><span>新密码（至少 6 位）</span><input id="mp-new" type="password" autocomplete="new-password"></label>'
    +'<label class="f"><span>再输一次新密码</span><input id="mp-new2" type="password" autocomplete="new-password"></label>'
    +'<div class="foot"><span class="grow"></span>'
    +(window._mustChangePass?'<span class="muted">先改默认密码，改完自动关闭</span>'
      :'<button class="btn" data-act="close">关闭</button>')
    +'<button class="btn pri big" data-act="merchant-pass-save">保存新密码</button></div>');
return null
}
function __fsh3784(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3785];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3787(L){
if(testMode){toast("测试账号密码固定，不能改");return null}
if(maintActive()){toast("平台维护中不能改商户密码");return null}
L.mp=(merchantLoggedStore());
if(!L.mp){closeModal();render();return null}
L.oldPw=($("#mp-old").value);L.newPw=($("#mp-new").value);L.newPw2=($("#mp-new2").value);
if(!merchantPassVerify(String(L.mp.merchantId),L.oldPw,L.mp.passHash)){
    toast("当前密码不对");$("#mp-old").focus();return null}
if(L.newPw.length<6){toast("新密码至少 6 位");$("#mp-new").focus();return null}
if(L.newPw!==L.newPw2){toast("两次新密码不一样");$("#mp-new2").focus();return null}
if(L.newPw===L.oldPw||merchantPassVerify(String(L.mp.merchantId),L.newPw,"h:fc83f5dc")){toast("新密码不能用默认密码");return null}
L.mp.passHash=merchantPassHash(String(L.mp.merchantId),L.newPw);
L.mp.passChanged=1;
delete L.mp._defaultPass;
window._mustChangePass=0;
log("商户改密码",L.mp.storeName+" 商户ID "+L.mp.merchantId);
flushSave();
closeModal();
toast("登录密码已修改，下次登录用新密码");
return null
}
function __fsh3786(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3787];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3789(L){
L.mc=(merchantLoggedStore());
if(!L.mc){render();return null}
showModal('<div class="logout-card"><div class="logout-seal" aria-hidden="true">点</div>'
    +"<h2>退出系统？</h2>"
    +'<p class="logout-sub">'+((rememberedFill()||{}).pw
     ?"退出后回到商户登录页，账号密码已填好，点「登录」就能进来。"
     :"退出后回到商户登录页，输入商户ID、账号和密码就能进来。")+'</p>'
    +'<div class="logout-info"><div><span>门店</span><b>'+esc(L.mc.storeName)+'</b></div>'
    +'<div><span>商户ID</span><b>'+esc(L.mc.merchantId)+'</b></div>'
    +'<div><span>账号</span><b>'+esc(L.mc.account)+'</b></div></div>'
    +'<p class="logout-safe">✓ 营业数据保存在本机，退出不会丢</p>'
    +'<button class="btn big" data-act="upgrade-open" style="width:100%;min-height:56px;font-size:17px;border-radius:16px;margin:0 0 12px;background:#fff;color:#b8860b;border:1.5px solid #c9a86a;font-weight:900">点我升级</button>'
    +'<div class="logout-actions"><button class="btn pri big" data-act="close">继续营业</button>'
    +'<button class="btn danger big" data-act="merchant-logout">确认退出</button></div></div>');
return null
}
function __fsh3788(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3789];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3791(L){
_rolePreview=null;
L.ml=(merchantLoggedStore());
if(maintActive()){
    log("平台维护退出",(maintSession.operator||"罗夏")+" 退出维护"
     +(L.ml?" · "+L.ml.storeName+" 商户ID "+L.ml.merchantId:""));
    opLog(maintSession.operator||"罗夏","平台总账号","退出","—",0,"平台维护退出，商户可见");
    setMaintSession(null);setMerchantSession(null);loginSetup=null;loginErr="";
    closeModal();view="home";render();viewTop();
    toast("已退出平台维护");return null}
if(L.ml){log(testMode?"测试账号退出":"商户退出",L.ml.storeName+" 商户ID "+L.ml.merchantId);
    opLog(loginPersonName()||L.ml.account||"商户",testMode?"测试账号":"商户","退出","—",0,
     testMode?"测试账号退出测试店":"商户退出登录")}
setMerchantSession(null);
loginSetup=null;
loginErr="";
if(testMode){
    (async function(){try{await flushSaveDone()}catch(e){}
     try{sessionStorage.removeItem("dscj_test_mode")}catch(e){}
     location.reload()})();return null}
closeModal();
view="home";
render();
viewTop();
toast("已退出系统");
return null
}
function __fsh3790(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3791];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3793(L){
captureApplyDraft();
applyType=L.el.getAttribute("data-t");
render();
return null
}
function __fsh3792(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3793];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3795(L){
if(applySubmitting){toast("正在提交到云端…");return null}
captureApplyDraft();
L.ad=(applyDraft);
L.aphone=(String(L.ad.phone||"").replace(/\D/g,""));
if(!/^1\d{10}$/.test(L.aphone)){toast("请填正确的 手机号");
    L.__up.apf=($("#ap-phone"));if(L.__up.apf)L.__up.apf.focus();return null}
if(!String(L.ad.name||"").trim()){toast(applyType==="group"?"请填集团名称":"请填门店名称");return null}
if(!String(L.ad.city||"").trim()){toast("请填城市");return null}
L.acnt=(parseInt(L.ad.storeCount,10));
if(!L.acnt||L.acnt<1){toast("请填门店数");return null}
if(!String(L.ad.contact||"").trim()){toast("请填联系人");return null}
}
function __fsc3796(L){
L.adup=(applyRecords().filter(function(r){
    return (r.status==="pending"||r.status==="local")
    &&r.phone===L.aphone&&r.type===applyType&&r.name===L.ad.name.trim()})[0]);
if(L.adup&&L.adup.cloud){applyDoneId=L.adup.id;render();viewTop();
    toast("这条申请已经提交过了，正在待审核");return null}
L.arec=(L.adup||{id:uid("ap"),
    code:"SQ"+localToday().slice(5).replace("-","")+String(Math.floor(1000+Math.random()*9000)),
    type:applyType,phone:L.aphone,name:L.ad.name.trim(),city:L.ad.city.trim(),
    storeCount:L.acnt,mode:L.ad.mode||"中餐",contact:L.ad.contact.trim(),
    note:String(L.ad.note||"").trim(),status:"local",cloud:false,
    createdAt:localToday()+" "+nowT()});
if(!L.adup)applyRecords().unshift(L.arec);
   else{L.arec.city=L.ad.city.trim();L.arec.storeCount=L.acnt;
    L.arec.mode=L.ad.mode||"中餐";L.arec.contact=L.ad.contact.trim();
    L.arec.note=String(L.ad.note||"").trim()}
log("申请开通",applyTypeName(L.arec.type)+" "+L.arec.name+" "+L.arec.phone);
flushSave();
applySubmitting=true;
toast("正在提交到云端…");
}
function __fsc3797(L){
cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:L.arec.type,phone:L.arec.phone,name:L.arec.name,city:L.arec.city,
    store_count:L.arec.storeCount,business_type:L.arec.mode,contact:L.arec.contact}})
   .then(function(d){applySubmitting=false;L.arec.cloud=true;
    if(d.id)L.arec.code=d.id;L.arec.status=d.status||"pending";
    applyDoneId=L.arec.id;applyDraft={};flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+L.arec.code)})
   .catch(function(){applySubmitting=false;L.arec.cloud=false;L.arec.status="local";
    applyDoneId=L.arec.id;flushSave();render();viewTop();
    toast("云端连接失败，未提交到云端，已保存在本机")});
return null
}
function __fsh3794(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3795,__fsc3796,__fsc3797];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3799(L){
L.sph=(String(($("#ap-status-phone")||{}).value||"").replace(/\D/g,""));
cloudStatusPhone=L.sph;
if(!/^1\d{10}$/.test(L.sph)){toast("请填正确的 手机号");return null}
cloudApplyMsg="正在查…";
cloudApplyItems=null;
render();
cloudReq("/api/applications/status?phone="+encodeURIComponent(L.sph),{auth:false})
   .then(function(d){cloudApplyItems=d.items||[];
    cloudApplyMsg=cloudApplyItems.length?"":"云端没有这个手机号的申请";render()})
   .catch(function(){var local=applyRecords().filter(function(r){
     return r.phone===L.sph});
    cloudApplyItems=null;
    cloudApplyMsg=local.length
     ?"云端连接失败；本机有 "+local.length+" 条该手机号申请（见下方记录，未提交的点重新提交）"
     :"云端连接失败，本机也没有这个手机号的申请";
    render();toast(cloudApplyMsg)});
return null
}
function __fsh3798(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3799];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsp3801(L){return (L._clTry().catch(function(err){
    if(err&&err.message==="bad_credentials")throw err;
    L._clSet("网络慢，正在自动重试一次…","#8a6d2f");
    return L._clTry()})
   .then(function(d){L._clDone();
    try{localStorage.setItem("dscj_cloud_token",d.token||"");
     localStorage.setItem("dscj_cloud_account",JSON.stringify(d.account||{}))}catch(e){}
    if(d.server_time&&typeof licClockSyncServer==="function")licClockSyncServer(d.server_time*1000);
    cloudAudit("登录",L.cph+" 云端登录");
    if(typeof cloudLicCheck==="function")setTimeout(function(){cloudLicCheck(null,false)},300);
    log("云端账号登录",L.cph);render();
    toast("云端登录成功 · "+cloudRoleName(d.account&&d.account.role))}))}
function __fsp3802(L){return (function(err){L._clDone();
    L._clSet(err&&err.message==="bad_credentials"?"手机号或密码不对"
     :err&&err.message==="timeout"?"云端连接超时（已自动重试一次），网络太慢，请稍后再试"
     :"云端连接失败，请检查网络","#c0392b")})}
function __fsc3803(L){
L.cph=(String(($("#cloud-login-phone")||{}).value||"").trim());L.cpw=(($("#cloud-login-pass")||{}).value||"");
L._clCard=(L.el.closest?L.el.closest(".card"):null);L._clMsg=(L._clCard?L._clCard.querySelector(".cloud-login-msg"):null);
L._clSet=(function(txt,color){if(L._clMsg){L._clMsg.textContent=txt;L._clMsg.style.color=color||""}toast(txt)});
if(!/^1\d{10}$/.test(L.cph)){L._clSet("请填正确的手机号","#c0392b");return null}
if(!L.cpw){L._clSet("请填密码","#c0392b");return null}
if(L.el.disabled)return null
L.el.disabled=true;
L.el.textContent="登录中…";
L._clSet("正在云端登录…","#8a6d2f");
L._clDone=(function(){L.el.disabled=false;L.el.textContent="云端登录"});
L._clTry=(function(){
    var req=cloudReq("/api/login",{method:"POST",auth:false,
     body:{phone:L.cph,password:L.cpw,device_id:cloudDeviceId()}});
    var timer=new Promise(function(_,rej){
     setTimeout(function(){rej(new Error("timeout"))},30000)});
    return Promise.race([req,timer])});
void(__fsp3801(L).catch(__fsp3802(L)));
return null
}
function __fsh3800(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3803];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3805(L){
cloudReq("/api/logout",{method:"POST"})
   .then(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("已退出云端账号")})
   .catch(function(){
    try{localStorage.removeItem("dscj_cloud_token");
     localStorage.removeItem("dscj_cloud_account")}catch(e){}
    cloudAuditItems=null;render();toast("云端连接失败，本机已退出云端账号")});
return null
}
function __fsh3804(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3805];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3807(L){
if(!cloudToken()){cloudAuditMsg="先云端登录";render();toast("先云端登录");return null}
cloudAuditMsg="正在拉云端日志…";
render();
L.ca=(cloudAccount());
cloudReq("/api/audit"+(L.ca&&L.ca.store_id
    ?"?store_id="+encodeURIComponent(L.ca.store_id):""))
   .then(function(d){cloudAuditItems=d.items||[];
    cloudAuditMsg="云端日志 "+cloudAuditItems.length+" 条";render()})
   .catch(function(err){cloudAuditItems=null;
    cloudAuditMsg=err&&err.message==="forbidden"?"无权查看云端日志"
     :"云端连接失败，拉不到云端日志";render();toast(cloudAuditMsg)});
return null
}
function __fsh3806(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3807];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3809(L){
L.rr=(applyRecords().filter(function(r){
    return r.id===L.id})[0]);
if(!L.rr||applySubmitting)return null
applySubmitting=true;
toast("正在重新提交到云端…");
cloudReq("/api/applications",{method:"POST",auth:false,body:{
    type:L.rr.type,phone:L.rr.phone,name:L.rr.name,city:L.rr.city,
    store_count:L.rr.storeCount,business_type:L.rr.mode,contact:L.rr.contact}})
   .then(function(d){applySubmitting=false;L.rr.cloud=true;
    L.rr.status=d.status||"pending";if(d.id)L.rr.code=d.id;
    applyDoneId=L.rr.id;flushSave();render();viewTop();
    toast("已提交 · 待审核，申请编号 "+L.rr.code)})
   .catch(function(){applySubmitting=false;L.rr.cloud=false;L.rr.status="local";
    flushSave();render();
    toast("云端连接失败，仍未提交，检查网络后再点重新提交")});
return null
}
function __fsh3808(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3809];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3811(L){
applyDoneId="";
render();
viewTop();
return null
}
function __fsh3810(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3811];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3813(L){
S.applications=applyRecords().filter(function(r){return r.id!==L.id});
if(applyDoneId===L.id)applyDoneId="";
flushSave();
render();
toast("申请记录已删掉");
return null
}
function __fsh3812(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3813];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3815(L){
L._gv=(L.el.getAttribute("data-v")||"overview");
if(L._gv.indexOf("rep:")===0){grpTab="report";repSubByCat.group=L._gv.slice(4)}
   else grpTab=L._gv;
render();
viewTop();
return null
}
function __fsh3814(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3815];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3817(L){
L.gp=($("#grp-login-phone").value.trim());L.gw=($("#grp-login-pass").value);
L.gg=(S.groups.filter(function(x){return x.phone===L.gp})[0]);
if(!L.gg){toast("没找到这个集团账号，核对手机号");return null}
if(typeof secLoginLocked==="function"&&secLoginLocked(L.gp)){
    toast("账号已锁定，请 "+Math.ceil((secLoginLocked(L.gp).lockUntil-Date.now())/60000)+" 分钟后再试");return null}
if(L.gg.status!=="active"){toast("集团账号已停用，联系服务商恢复");return null}
if(!L.gg.pass){
    if(L.gw.length<6){toast("首次登录请自设密码，至少 6 位");return null}
    L.gg.pass=passHash(L.gw);log("集团账号设密码",L.gg.name)}
   else if(!passVerify(L.gw,L.gg.pass)){if(typeof secLoginFail==="function")secLoginFail(L.gp);else toast("集团账号密码不对");return null}
   else if(pwNeedsUpgrade(L.gg.pass))L.gg.pass=passHash(L.gw);
if(typeof secLoginOk==="function")secLoginOk(L.gp);
S.account={role:"group",groupId:L.gg.id};
L.own0=(groupStores(L.gg));
if(L.own0.length&&!L.own0.some(function(x){return x.id===S.currentStoreId}))
    S.currentStoreId=L.own0[0].id;
log("集团账号登录",L.gg.name);
opLog(L.gg.name,"集团账号","登录","—",0,"集团账号登录，旗下 "+L.own0.length+" 家门店");
render();
toast("已登录集团「"+L.gg.name+"」，旗下 "+L.own0.length+" 家门店");
return null
}
function __fsh3816(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3817];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3819(L){
L.g1=(currentGroup());
if(!L.g1){toast("先登录集团账号");return null}
L.npw=($("#grp-pass-edit").value);
if(L.npw&&L.npw.length<6){toast("新密码至少 6 位");return null}
L.g1.contact=$("#grp-contact-edit").value.trim();
if(L.npw)L.g1.pass=passHash(L.npw)
log("集团资料",L.g1.name);
render();
toast("集团资料已保存");
return null
}
function __fsh3818(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3819];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3821(L){
L.g2=(currentGroup());
if(!L.g2){toast("先登录集团账号");return null}
L.nsn=($("#grp-new-store").value.trim());
if(!L.nsn){toast("填新门店名称");return null}
L._nsp0=($("#grp-new-phone").value.trim());
if(groupStores(L.g2).some(function(x){return x.storeName===L.nsn})){toast("已有同名门店");return null}
if(L._nsp0&&!/^1\d{10}$/.test(L._nsp0)){toast("门店手机号填 11 位");return null}
if(L._nsp0&&S.storeAccounts.some(function(x){return x.phone===L._nsp0})){toast("这个手机号已有门店账号");return null}
L.nsid=(uid("st"));
L.nsPhone=($("#grp-new-phone").value.trim());L.nsMid=(nextMerchantId());
S.storeAccounts.push({id:L.nsid,storeName:L.nsn,type:"集团门店",groupId:L.g2.id,
    phone:L.nsPhone,merchantId:L.nsMid,account:L.nsPhone,passHash:"",
    status:"active",disabledModules:[],
    disableAt:"",expire:"",licRequired:true,cloudLicRequired:true,openedAt:today()});
if(L.g2.syncStores)Object.keys(L.g2.syncStores).forEach(function(k){
    if(Array.isArray(L.g2.syncStores[k])&&L.g2.syncStores[k].indexOf(L.nsid)<0)
     L.g2.syncStores[k].push(L.nsid)});
log("集团添加门店",L.g2.name+" · "+L.nsn);
save();
render();
toast("已添加旗下门店："+L.nsn+"，商户ID "+L.nsMid+"，账号 "+(L.nsPhone||"待填")
    +"，首次登录自设密码，云端登录后绑定云授权");
return null
}
function __fsh3820(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3821];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3823(L){
L.g3=(currentGroup());
if(!L.g3){toast("先登录集团账号");return null}
L.es=(groupStores(L.g3).filter(function(x){return x.id===L.id})[0]);
if(!L.es){toast("这不是本集团旗下门店");return null}
S.currentStoreId=L.es.id;
view="home";
render();
viewTop();
toast("已切换到旗下门店："+L.es.storeName);
return null
}
function __fsh3822(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3823];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3825(L){
L.g4=(currentGroup());
if(!L.g4){toast("先登录集团账号");return null}
L.ts=(groupStores(L.g4).filter(function(x){return x.id===L.id})[0]);
if(!L.ts){toast("这不是本集团旗下门店");return null}
if(L.ts.status==="active"){closeStoreAcct(L.ts);
    if(S.currentStoreId===L.ts.id){L.__up._alt=(groupStores(L.g4).filter(function(x){return x.id!==L.ts.id&&x.status==="active"})[0]);
     if(L.__up._alt)S.currentStoreId=L.__up._alt.id}}
   else openStoreAcct(L.ts);
render();
toast(L.ts.storeName+(L.ts.status==="active"?" 已启用":" 已停用"));
return null
}
function __fsh3824(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3825];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3827(L){
L.g5=(currentGroup());
if(!L.g5){toast("先登录集团账号");return null}
L.ds2=(groupStores(L.g5).filter(function(x){return x.id===L.id})[0]);
if(!L.ds2){toast("这不是本集团旗下门店");return null}
L.ds2.groupId="";
L.ds2.type="单店";
if(L.g5.syncStores)Object.keys(L.g5.syncStores).forEach(function(k){
    if(Array.isArray(L.g5.syncStores[k]))
     L.g5.syncStores[k]=L.g5.syncStores[k].filter(function(x){return x!==L.id})});
["promo","coupon","mpromo","recipe"].forEach(function(kind){
    grpItemList(kind).forEach(function(it){
     if(Array.isArray(it.storeIds))
      it.storeIds=it.storeIds.filter(function(x){return x!==L.id})})});
log("门店移出集团",L.g5.name+" · "+L.ds2.storeName);
render();
toast(L.ds2.storeName+" 已移出集团");
return null
}
function __fsh3826(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3827];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3829(L){
L.g6=(currentGroup());
if(!L.g6){toast("先登录集团账号");return null}
if(!L.g6.sync)L.g6.sync={};
if(!L.g6.syncStores)L.g6.syncStores={};
GRP_SYNC_DEFS.forEach(function(o){
    var tg=document.querySelector('[data-grp-sync-toggle="'+o[0]+'"]');
    if(tg)L.g6.sync[o[0]]=tg.checked;
    var boxes=document.querySelectorAll('[data-grp-sync-store="'+o[0]+'"]');
    if(boxes.length)L.g6.syncStores[o[0]]=[].filter.call(boxes,function(b){return b.checked})
     .map(function(b){return b.value})});
L.gsum=(GRP_SYNC_DEFS.map(function(o){
    return o[1].split("（")[0]+" "+(L.g6.sync[o[0]]?grpSyncSel(grpCtx(),o[0]).length+"家":"关")}).join("、"));
log("集团统一设置",L.g6.name+" "+L.gsum);
save();
render();
toast("集团统一设置已保存（云同步未接通）："+L.gsum);
return null
}
function __fsh3828(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3829];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3831(L){
if(!cloudToken()){toast("先云端登录再云备份");return null}
toast("正在云备份…");
cloudReq("/api/backup",{relay:true,method:"POST",body:{name:"手动云备份",device_id:cloudDeviceId(),
    payload:JSON.stringify(backupPayload("cloud"))}})
   .then(function(d){toast("云备份完成（"+Math.round((d.size||0)/1024)+"KB，不含会员）")})
   .catch(function(e){toast("云备份失败："+String(e&&e.message||e))});
return null
}
function __fsh3830(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3831];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3833(L){
if(!cloudToken()){toast("先云端登录再云恢复");return null}
if(!confirm("用云端最新备份恢复？当前数据会被覆盖。\n注意：备份不含会员，会员恢复0人，本机会员原样保留；新电脑会员为空需另行导入。"))return null
toast("正在拉取云备份…");
cloudReq("/api/backup",{relay:true}).then(function(d){
    var list=d.backups||[];if(!list.length)throw new Error("云端还没有备份");
    return cloudReq("/api/backup/"+list[0].id,{relay:true})})
   .then(function(d){var parsed=JSON.parse(d.payload);
    if(backupChecksumState(parsed)==="missing"){
     if(!confirm("这份云备份是旧版导出的，没有完整性校验和，无法确认没被改过。仍要恢复？")){
      toast("已取消云恢复");return}
     parsed._noChecksumConfirmed=true}
    if(applyImportedBackup(parsed)){
     flushSaveDone().then(function(_ok){render();
      toast(_ok?"云恢复完成":"云恢复数据未保存成功，按顶部横幅处理后再营业")})}
    else toast(window._lastImportError==="checksum"
     ?"云备份校验失败：文件被改过或已损坏，已拒绝恢复，本机数据没动"
     :"云备份格式不对，未恢复")})
   .catch(function(e){toast("云恢复失败："+String(e&&e.message||e))});
return null
}
function __fsh3832(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3833];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3835(L){
ensureMarketingCfg();
S.groupChannels.forEach(function(g,i){
g.on=$("#gc-on-"+i).checked;g.rate=parseFloat($("#gc-rate-"+i).value)||0});
log("团购平台设置",S.groupChannels.filter(function(g){return g.on}).map(function(g){return g.name}).join("/"));
render();
toast("团购平台设置已保存");
return null
}
function __fsh3834(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3835];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3837(L){
cloudLicCheck(null,true);
return null
}
function __fsh3836(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3837];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc3839(L){
cloudLicUnbindSelf(null);
return null
}
function __fsh3838(Lup,__this,__args,act,el,id,ctx,t,e){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __hs=[__fsc3839];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleCloudGroupAct=Object.create(null);
__T_handleCloudGroupAct["apply-open"]=function(Lup,act,el,id,ctx,t,e){return __fsh3780(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-login"]=function(Lup,act,el,id,ctx,t,e){return __fsh3782(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-account"]=function(Lup,act,el,id,ctx,t,e){return __fsh3784(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-pass-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3786(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-logout-confirm"]=function(Lup,act,el,id,ctx,t,e){return __fsh3788(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["merchant-logout"]=function(Lup,act,el,id,ctx,t,e){return __fsh3790(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-type"]=function(Lup,act,el,id,ctx,t,e){return __fsh3792(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-submit"]=function(Lup,act,el,id,ctx,t,e){return __fsh3794(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCloudGroupAct["apply-status"]=function(Lup,act,el,id,ctx,t,e){return __fsh3798(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-login"]=function(Lup,act,el,id,ctx,t,e){return __fsh3800(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-logout"]=function(Lup,act,el,id,ctx,t,e){return __fsh3804(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-audit-load"]=function(Lup,act,el,id,ctx,t,e){return __fsh3806(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-retry"]=function(Lup,act,el,id,ctx,t,e){return __fsh3808(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-again"]=function(Lup,act,el,id,ctx,t,e){return __fsh3810(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["apply-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3812(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-tab"]=function(Lup,act,el,id,ctx,t,e){return __fsh3814(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCloudGroupAct["group-login"]=function(Lup,act,el,id,ctx,t,e){return __fsh3816(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-profile-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3818(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-store-add"]=function(Lup,act,el,id,ctx,t,e){return __fsh3820(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-store-enter"]=function(Lup,act,el,id,ctx,t,e){return __fsh3822(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-store-toggle"]=function(Lup,act,el,id,ctx,t,e){return __fsh3824(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-store-del"]=function(Lup,act,el,id,ctx,t,e){return __fsh3826(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-sync-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3828(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-backup-up"]=function(Lup,act,el,id,ctx,t,e){return __fsh3830(Lup,this,arguments,act,el,id,ctx,t,e)};
__T_handleCloudGroupAct["cloud-backup-restore"]=function(Lup,act,el,id,ctx,t,e){return __fsh3832(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["group-channel-save"]=function(Lup,act,el,id,ctx,t,e){return __fsh3834(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-lic-check"]=function(Lup,act,el,id,ctx,t,e){return __fsh3836(Lup,this,arguments,act,el,id,ctx,t,e)};__T_handleCloudGroupAct["cloud-lic-unbind"]=function(Lup,act,el,id,ctx,t,e){return __fsh3838(Lup,this,arguments,act,el,id,ctx,t,e)};
function handleCloudGroupAct(act,el,id,ctx,t,e){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;L.ctx=ctx;L.t=t;L.e=e;var __h=Object.prototype.hasOwnProperty.call(__T_handleCloudGroupAct,L.act)?__T_handleCloudGroupAct[L.act]:__T_handleCloudGroupAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id,L.ctx,L.t,L.e);if(__o&&__o.__r)return __o.v;}}
