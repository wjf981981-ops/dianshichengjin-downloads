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
