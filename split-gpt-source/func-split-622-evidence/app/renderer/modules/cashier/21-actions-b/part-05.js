/* split-deep2: modules/cashier/21-actions-b.js 第2411-3094行 (part 5/7), 须按 loader 顺序加载, 函数体逐字未改 */
/* 巨型事件分发拆分：预订模块动作（原 switch 内 reserve 分支原样搬出） */
function __fsc2297(L){
L.rit=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L.rit)reservedInfoModal(S.tables.filter(function(x){return x.name===L.rit.table})[0]||null,L.rit);
return null
}
function __fsh2296(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2297];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2299(L){
L.rgn=(L.el.getAttribute("data-name")||"");
closeModal();
view="reserve";
curTable=null;
rvDraftForm=Object.assign({},rvDraftForm||{},{table:L.rgn,date:localToday()});
render();
L.rgEl=(document.getElementById("resNew"));
if(L.rgEl)L.rgEl.scrollIntoView({block:"start"});
toast("已选 "+L.rgn+"，填客人信息，可预点菜，再点添加预订");
return null
}
function __fsh2298(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2299];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2301(L){
L.rt=(tableById(L.id));
L.rt.status=L.rt.status==="reserved"?"free":"reserved";
L.rt.paidAt="";
L.rt.prebillAt="";
L.rt.prebillSig="";
closeModal();
render();
toast(L.rt.name+(L.rt.status==="reserved"?" 已设为预订":" 已取消预订"));
return null
}
function __fsh2300(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2301];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2303(L){
rvDraftForm=null;
rvDraftPre=[];
render();
toast("已取消，表单清空");
return null
}
function __fsh2302(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2303];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2305(L){
window._rvSms=1;
}
function __fsh2304(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2305];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return __T_handleReserveAct["reserve-add"].call(L.__this,L.__up,L.act,L.el,L.id);}
function __fsp2307(L){return (parseFloat($("#rv-est").value)||L.rpeople*85)}
function __fsp2308(L){return (($("#rv-gender")||{}).value||"")}
function __fsp2309(L){return (($("#rv-unit")||{}).value||"")}
function __fsp2310(L){return (($("#rv-dept")||{}).value||"")}
function __fsp2311(L){return (($("#rv-title")||{}).value||"")}
function __fsp2312(L){return (($("#rv-custlevel")||{}).value||"普通")}
function __fsp2313(L){return (($("#rv-menutype")||{}).value||"普通用餐")}
function __fsp2314(L){return (parseInt(($("#rv-tablecount")||{}).value,10)||1)}
function __fsc2315(L){
ensureReserveCfg();
L.rn=($("#rv-name").value.trim());
if(!L.rn){toast("填客人姓名");return null}
L.rphone=($("#rv-phone").value.trim());L.rtime=($("#rv-time").value);L.rtab=($("#rv-table").value);
L.rdate=(($("#rv-date")&&$("#rv-date").value)||resDate);
L.rpeople=(parseInt($("#rv-people").value,10)||2);
L.rdeposit=(parseFloat($("#rv-deposit").value)||0);
L.rdepStatus=($("#rv-deposit-status").value);
L.rbanquet=($("#rv-banquet").value);L.rsales=($("#rv-sales").value.trim()||"小王");
L.dup=(resClash(L.rdate,L.rtime,L.rtab,L.rbanquet)
   ||S.reservations.filter(function(x){return x.status==="待到店"&&x.date===L.rdate
    &&x.time===L.rtime&&L.rphone&&x.phone===L.rphone})[0]);
if(L.dup){toast("防撞单："+L.dup.name+" 已订 "+L.rdate+" "+L.dup.time+" "+L.dup.table
   +"（"+resMealPeriod(L.dup.time)+"占用"+resDurationMin(L.dup)
   +"分钟），时段重叠，请换时间或桌台");return null}
L.existCust=(custByPhoneOrName(L.rphone,L.rn));
}
function __fsc2316(L){
if(L.existCust&&custRiskLabel(L.existCust)[0]==="黑名单"&&!(L.rdeposit>0&&L.rdepStatus==="已收")){
   toast("风控拦截："+L.rn+" 是黑名单客户（爽约 "+L.existCust.noShow+" 次，信用 "+L.existCust.credit
    +" 分），必须先收押金并选「已收」才能订座");return null}
L.newRes=(({id:(uid("r")),name:(L.rn),phone:(L.rphone),date:(L.rdate),time:(L.rtime),people:(L.rpeople),table:(L.rtab),banquet:(L.rbanquet),source:($("#rv-source").value),sales:(L.rsales),deposit:(L.rdeposit),depositStatus:(L.rdeposit>0?L.rdepStatus:"未收"),preOrder:(preOrderText(rvDraftPre)),preAmount:(Math.round(orderTotal(rvDraftPre)*100)/100),preItems:(JSON.parse(JSON.stringify(rvDraftPre))),estAmount:__fsp2307(L),signUnit:($("#rv-sign").value.trim()),signStatus:($("#rv-sign").value.trim()?"待结":""),durationMin:(resDurationMin({banquet:L.rbanquet})),gender:__fsp2308(L),unit:__fsp2309(L),dept:__fsp2310(L),title:__fsp2311(L),custLevel:__fsp2312(L),menuType:__fsp2313(L),tableCount:__fsp2314(L),checkStatus:("未核餐"),guestArrived:(false),note:($("#rv-note").value.trim()),status:("待到店")}));
}
function __fsc2317(L){
if(L.newRes.tableCount>1&&L.newRes.table){L.__up.mainTb=(tableByName(L.newRes.table));
   L.__up.extra=(S.tables.filter(function(x){return x.name!==L.newRes.table&&x.status==="free"
    &&(!L.__up.mainTb||x.area===L.__up.mainTb.area)
    &&!S.reservations.some(function(o){return o.date===L.newRes.date&&o.status==="待到店"&&resTablesOf(o).indexOf(x.name)>=0})})
    .slice(0,L.newRes.tableCount-1).map(function(x){return x.name}));
   L.newRes.tables=[L.newRes.table].concat(L.__up.extra);
   if(L.__up.extra.length<L.newRes.tableCount-1)setTimeout(function(){toast("摆台桌数不足：只排到 "+L.newRes.tables.length+" 桌，其余请调桌补排")},600)}
L.newRes.depositMethod=($("#rv-deposit-method")||{}).value||"现金";
}
function __fsc2318(L){
L.newRes.depositTradeNo=(($("#rv-deposit-trade")||{}).value||"").trim();
S.reservations.push(L.newRes);
if(L.newRes.deposit>0&&L.newRes.depositStatus==="已收")
   depositLedgerAdd("收押金",L.newRes.deposit,L.newRes.depositMethod,
    L.newRes.depositTradeNo,"已收",
    {resId:L.newRes.id,name:L.rn,table:L.rtab},"预订押金");
resTablesOf(L.newRes).forEach(function(tn){var xt=tableByName(tn);
   if(xt&&xt.status==="free"&&L.newRes.date===localToday())xt.status="reserved"});
L.rt2=(S.tables.filter(function(x){return x.name===L.rtab})[0]);
if(L.rt2&&L.rt2.status==="free"&&L.rdate===localToday())L.rt2.status="reserved";
}
function __fsc2319(L){
if(L.existCust){L.existCust.owner=L.existCust.owner||L.rsales;
   if(L.rphone&&!L.existCust.phone)L.existCust.phone=L.rphone;
   if(L.newRes.gender)L.existCust.gender=L.newRes.gender;
   if(L.newRes.unit)L.existCust.company=L.newRes.unit;
   if(L.newRes.dept)L.existCust.dept=L.newRes.dept;
   if(L.newRes.title)L.existCust.title=L.newRes.title;
   if(L.newRes.custLevel)L.existCust.level=L.newRes.custLevel}
  else S.custFiles.unshift({id:uid("cf"),name:L.rn,phone:L.rphone,company:L.newRes.signUnit,
   title:"",level:L.rbanquet==="散客"?"普通":"重要",tags:L.rbanquet,anniversary:"",
   taboo:"",pref:L.rtab,owner:L.rsales,lastVisit:"",credit:90,noShow:0,cancelCount:0,
   visitCount:0,totalSpent:0,risk:"正常",source:L.newRes.source,lastFollow:""});
if(S.reserveCfg.autoTask&&L.rbanquet!=="散客")
   S.reserveTasks.unshift({id:uid("rt"),title:"确认"+L.rn+L.rbanquet+"菜单布置押金（"+L.rdate+" "+L.rtab+"）",
    type:"确认菜单",cust:L.rn,due:L.rdate,owner:L.rsales,priority:"高",done:false});
}
function __fsc2320(L){
if((S.reserveCfg.autoSms||window._rvSms)&&L.rphone)
   smsEnqueue({time:today()+" "+nowT(),phone:L.rphone,name:L.rn,
    text:L.rn+"您好，您预订的 "+L.rdate+" "+L.rtime+" "+L.rpeople+"人 "+L.rtab+"（"+L.rbanquet+"）已确认"
     +(L.rdeposit>0?"，押金 "+money(L.rdeposit)+" "+L.newRes.depositStatus:"")
     +(L.newRes.preOrder?"，预点菜："+L.newRes.preOrder:"")+"，恭候光临。",
    kind:"预订确认",status:"已加入发送队列"});
log("新增预订",L.rn+" "+L.rdate+" "+L.rtime+" "+L.rtab+" "+L.rbanquet+" 销售"+L.rsales);
if(rvDraftForm&&rvDraftForm.fromCall)
   S.callLogs.unshift({id:uid("cl"),time:today()+" "+nowT(),phone:L.rphone,name:L.rn,
    result:"已订座",note:"来电接预订 "+L.rdate+" "+L.rtime+" "+L.rtab
     +(L.newRes.preOrder?"，预点菜 "+L.newRes.preOrder:""),owner:L.rsales});
rvDraftPre=[];
rvDraftForm=null;
L._smsFlag=(window._rvSms);
window._rvSms=0;
resDate=L.rdate;
resMonth=L.rdate.slice(0,7);
resStatusF="全部";
render();
toast("预订已添加："+L.rdate+" "+L.rtime+" "+L.rtab+" "+L.rbanquet
   +(L.newRes.preOrder?"，预点菜 "+L.newRes.preOrder:"")
   +(L._smsFlag?"；短信未真接通，已加入发送队列":""));
return null
}
function __fsh2306(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2315,__fsc2316,__fsc2317,__fsc2318,__fsc2319,__fsc2320];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2322(L){
S.reservePay.trialStart=today();
render();
toast("预订系统免费试用已开通 "+S.reservePay.trialDays+" 天");
return null
}
function __fsh2321(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2322];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2324(L){
L.rp2=(S.reservePay);
showModal('<h2>预订系统付费解锁</h2><p class="muted">'+L.rp2.price+"/"+esc(L.rp2.period)
  +'，扫码付款后输入解锁码开通。</p>'
  +(safeQr(S.store.qr)?'<div class="qr-box"><img src="'+esc(safeQr(S.store.qr))+'" alt="收款码" style="width:180px"></div>'
  :'<p class="muted">收款码未配置</p>')
  +'<label class="f"><span>解锁码</span><input id="rp-code" aria-label="预订解锁码" placeholder="解锁码"></label>'
  +'<div class="row" style="margin-top:14px;justify-content:flex-end">'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri" data-act="reserve-unlock">确认解锁</button></div>');
return null
}
function __fsh2323(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2324];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2326(L){
if(S.reservePay.code&&($("#rp-code").value||"").trim()===S.reservePay.code){
   S.reservePay.unlocked=true;closeModal();render();toast("预订系统已解锁")}
  else toast(S.reservePay.code?"解锁码不对":"未开通");
return null
}
function __fsh2325(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2326];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2328(L){
L.rs=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rs)return null
smsEnqueue({time:today()+" "+nowT(),phone:L.rs.phone||"未留电话",name:L.rs.name,
   text:L.rs.name+"您好，您预订的 "+L.rs.date+" "+L.rs.time+" "+L.rs.people+"人 "+L.rs.table
    +"（"+(L.rs.banquet||"散客")+"）已确认"
    +(L.rs.deposit>0?"，押金 "+money(L.rs.deposit)+" "+L.rs.depositStatus:"")
    +(L.rs.preOrder?"，预点菜："+L.rs.preOrder:"")+"，恭候光临。",
   kind:"预订确认",status:"已加入发送队列"});
render();
toast("短信未真接通，已加入发送队列（不会真发出去）");
return null
}
function __fsh2327(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2328];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2330(L){
ensureReserveCfg();
L.dups=([]);
L._pend=(S.reservations.filter(function(x){return x.status==="待到店"}));
for(L._i=(0);L._i<L._pend.length;L._i++)for(L._j=(L._i+1);L._j<L._pend.length;L._j++){
   L.__up._a=(L._pend[L._i]);L.__up._b=(L._pend[L._j]);
   if(resOverlap(L.__up._a,L.__up._b))L.dups.push(L.__up._a.name+" "+L.__up._a.date+" "+L.__up._a.time+" "+L.__up._a.table
    +" 与 "+L.__up._b.name+" "+L.__up._b.time);
   else if(L.__up._a.date===L.__up._b.date&&L.__up._a.time===L.__up._b.time&&L.__up._a.phone&&L.__up._a.phone===L.__up._b.phone)
    L.dups.push(L.__up._a.name+" "+L.__up._a.date+" "+L.__up._a.time+" 同客人重复")}
toast(L.dups.length?"查重发现撞单："+L.dups.join("；"):"查重完成，无撞单");
return null
}
function __fsh2329(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2330];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2332(L){
ensureReserveCfg();
L.rd=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rd)return null
if(L.rd.depositStatus==="已收"){toast(L.rd.name+" 押金已收过，不能重复收");return null}
if(!L.rd.deposit)L.rd.deposit=(L.rd.banquet&&L.rd.banquet!=="散客")
   ?S.reserveCfg.banquetDeposit:S.reserveCfg.depositPerTable;
showModal("<h2>收押金 · "+esc(L.rd.name)+"</h2>"
   +'<label class="f"><span>押金金额（元）</span>'
   +'<input id="rd-amt" type="number" min="0" step="0.01" value="'
   +(L.rd.deposit||0)+'"></label>'
   +'<label class="f"><span>收款方式</span><select id="rd-method">'
   +["现金","微信","支付宝","刷卡"].map(function(m){
     return "<option>"+m+"</option>"}).join("")+"</select></label>"
   +'<label class="f"><span>交易号</span>'
   +'<input id="rd-trade" placeholder="交易号"></label>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn pri big" data-act="reserve-deposit-do" data-id="'
   +esc(L.rd.id)+'">确认收押金</button></div>');
return null
}
function __fsh2331(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2332];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2334(L){
ensureReserveCfg();
L.rd2=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rd2)return null
if(L.rd2.depositStatus==="已收"){toast(L.rd2.name+" 押金已收过，不能重复收");return null}
L.rdAmt=(Math.round((parseFloat(($("#rd-amt")||{}).value)||0)*100)/100);
if(!(L.rdAmt>0)){toast("填押金金额");return null}
L.rd2.deposit=L.rdAmt;
L.rd2.depositStatus="已收";
L.rd2.depositMethod=($("#rd-method")||{}).value||"现金";
L.rd2.depositTradeNo=(($("#rd-trade")||{}).value||"").trim();
depositLedgerAdd("收押金",L.rdAmt,L.rd2.depositMethod,
   L.rd2.depositTradeNo,"已收",
   {resId:L.rd2.id,name:L.rd2.name,table:L.rd2.table},"预订押金");
log("收预订押金",L.rd2.name+" "+L.rd2.table+" "+money(L.rdAmt)
   +" "+L.rd2.depositMethod);
save();
closeModal();
render();
toast(L.rd2.name+" 押金已收 "+money(L.rdAmt)+"（"+L.rd2.depositMethod
   +"），到店自动抵扣");
return null
}
function __fsh2333(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2334];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2336(L){
closeModal();
openPreOrder(L.id);
return null
}
function __fsh2335(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2336];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2338(L){
captureRvForm();
preOrderCtx={draft:true};
catF="全部";
dishQ="";
dishLimit=48;
render();
viewTop();
return null
}
function __fsh2337(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2338];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2340(L){
ensureReserveCfg();
L.ri=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.ri)return null
lastInvite={cust:L.ri.name,event:L.ri.banquet||"散客",date:L.ri.date,time:L.ri.time,
   table:L.ri.table,by:L.ri.sales||"店长"};
S.inviteLogs.unshift({id:uid("iv"),cust:L.ri.name,event:lastInvite.event,date:L.ri.date,
   time:L.ri.time,table:L.ri.table,template:lastInvite.event,status:"已生成",by:lastInvite.by});
render();
L.ivEl=(document.getElementById("resInvite"));
if(L.ivEl)L.ivEl.scrollIntoView({block:"start"});
toast(L.ri.name+" 邀请函已生成，在邀请函区预览复制");
return null
}
function __fsh2339(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2340];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2342(L){
ensureReserveCfg();
L.rcfg=(S.reserveCfg);
L.rcfg.depositPerTable=parseFloat($("#rc-deposit").value)||0;
L.rcfg.banquetDeposit=parseFloat($("#rc-banquet-deposit").value)||0;
L.rcfg.noShowLimit=parseInt($("#rc-noshow").value,10)||2;
L.rcfg.creditMin=parseInt($("#rc-credit").value,10)||60;
L.rcfg.cancelFreeHours=parseInt($("#rc-cancel-hours").value,10)||4;
L.rcfg.commissionRate=parseFloat($("#rc-commission").value)||0;
L.rcfg.autoSms=$("#rc-auto-sms").checked;
L.rcfg.autoTask=$("#rc-auto-task").checked;
L.rcfg.idlePush=$("#rc-idle-push").checked;
render();
toast("预订设置已保存");
return null
}
function __fsh2341(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2342];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2344(L){
ensureReserveCfg();
L.rcsv=("日期,时间,客人,电话,人数,桌台,宴会,来源,销售,押金,押金状态,预点菜,预点金额,预估消费,签单单位,签单状态,状态,备注\n"
   +S.reservations.map(function(r){
     return [r.date,r.time,r.name,r.phone,r.people,r.table,r.banquet,r.source,r.sales,
      r.deposit,r.depositStatus,r.preOrder,r.preAmount,r.estAmount,r.signUnit,
      r.signStatus,r.status,r.note].map(csvCell).join(",")}).join("\n")
   +"\n\n客户,电话,公司,等级,标签,累计消费,到店次数,信用分,爽约,取消,风控,归属,最近到店\n"
   +S.custFiles.map(function(c){
     return [c.name,c.phone,c.company,c.level,c.tags,c.totalSpent,c.visitCount,c.credit,
      c.noShow,c.cancelCount,custRiskLabel(c)[0],c.owner,c.lastVisit].map(csvCell).join(",")}).join("\n")
   +"\n\n销售,订台单数,订台额,到店营收,押金已收,爽约,名下客户,目标,完成率,预估提成\n"
   +salesStaffList().map(function(n){var x=salesStats(n);
     return [x.name,x.total,x.bookAmt,x.arrivedAmt,x.deposit,x.noshow,x.custs,
      x.target,x.rate+"%",x.commission].map(csvCell).join(",")}).join("\n"));
impDownloadXlsxFromCsv(L.rcsv,"预订客情报表-"+today()+".xlsx");
toast("预订客情报表已导出");
return null
}
function __fsh2343(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2344];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2346(L){
L.pn=(L.el.getAttribute("data-name"));L.pst=(L.el.getAttribute("data-st"));
L.ptb=(S.tables.filter(function(x){return x.name===L.pn})[0]||null);
if(L.pst==="reserved"){
    L.__up.prr=(L.id?S.reservations.filter(function(x){return x.id===L.id})[0]:null);
    reservedInfoModal(L.ptb,L.__up.prr);
    return null}
if(L.pst==="busy"&&L.ptb){
    L.__up._items=((L.ptb.order||[]).filter(function(i){return i.status!=="returned"}));
    showModal("<h2>"+esc(L.pn)+' <span class="badge b-busy">占用中</span></h2>'
     +'<div class="info-grid">'
     +'<div><span>人数</span><b>'+(L.ptb.people||0)+'人</b></div>'
     +'<div><span>服务员</span><b>'+esc(L.ptb.waiter||"—")+'</b></div>'
     +'<div><span>开台时间</span><b>'+esc(L.ptb.openedAt||"—")+'</b></div>'
     +'<div><span>当前金额</span><b>'+money(orderTotal(L.ptb.order||[]))+'</b></div></div>'
     +'<h3 style="margin:14px 0 8px">本桌订单（'+L.__up._items.length+' 项）</h3>'
     +(L.__up._items.length?L.__up._items.map(function(i){
        return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
         +'<span class="grow"><b>'+esc(i.name)+'</b> × '+i.qty
         +(i.note?'<br><span class="muted">'+esc(i.note)+'</span>':"")+'</span>'
         +'<span class="money">'+money(i.price*i.qty)+'</span></div>'}).join("")
       :'<p class="muted">还没点菜。</p>')
     +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
     +'<button class="btn pri big" data-act="reserve-busy-go" data-id="'+L.ptb.id+'">去这桌点菜 / 结账</button></div>');
    return null}
rvDraftForm=Object.assign({},rvDraftForm||{},{table:L.pn,date:resDate});
window._resGroupOpen="日常预订";
window._resSel="resNew";
render();
setTimeout(function(){var nb2=document.getElementById("resNew");
    if(nb2)nb2.scrollIntoView({block:"start"});
    var nm=document.getElementById("rv-name");if(nm)nm.focus()},60);
toast("已选 "+L.pn+"，填客人信息，可预点菜，再点添加预订");
return null
}
function __fsh2345(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2346];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2348(L){
closeModal();
curTable=L.id;
sentViewTable=null;
view="biz";
render();
return null
}
function __fsh2347(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2348];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2350(L){
closeModal();
ensureReserveCfg();
L.rr=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rr)return null
if(L.rr.status!=="待到店"){toast("这条预订已是"+L.rr.status+"，不能重复到店");return null}
if(L.rr.date!==localToday()){toast("这条预订是 "+L.rr.date+"，不是今天，不能提前开台");return null}
L.atab=(S.tables.filter(function(x){return x.name===L.rr.table})[0]);
if(!L.atab||L.atab.status==="busy"){
   L.__up._free=(S.tables.filter(function(x){return x.status!=="busy"&&!x.link}));
   if(!L.__up._free.length){toast("没有空桌，先指定桌台再核销");return null}
   showModal("<h2>指定桌台核销 · "+esc(L.rr.name)+"</h2><p class=\"muted\">订单金额 "+money(L.rr.preAmount||L.rr.estAmount||0)+"，选桌台后到店核销开台。</p>"
    +'<div class="grid-tables" style="max-height:50vh;overflow:auto">'
    +L.__up._free.map(function(x){return '<button class="table-card free" data-act="reserve-assign-arrive" data-id="'+L.rr.id+'" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+"</b><div class=\"muted\">"+esc(x.area||"")+" · 空闲</div></button>"}).join("")
    +'</div><div class="foot"><button class="btn" data-act="close">取消</button></div>');return null}
L.rr.status="已核销";
L.rr.verifiedAt=today()+" "+nowT();
L.rr.guestArrived=true;
L.rr.guestArrivedAt=L.rr.verifiedAt;
if(L.rr.checkStatus!=="已确认")L.rr.checkStatus="已确认";
L.opened=(false);
}
function __fsc2351(L){
if(L.atab&&L.atab.status!=="busy"){
   L.atab.status="busy";L.atab.resId=L.rr.id;L.atab.people=L.rr.people;L.atab.waiter=L.rr.sales||"小王";
   L.atab.openedAt=nowT();L.atab.openedAtISO=new Date().toISOString();
   if(L.rr.depositStatus==="已收"){L.atab.deposit=L.rr.deposit;
    L.atab.depositMethod=L.rr.depositMethod||"现金";
    L.atab.depositTradeNo=L.rr.depositTradeNo||"";
    L.atab.depositResId=L.rr.id;L.rr.depositStatus="抵扣";
    depositLedgerAdd("押金转桌",L.rr.deposit,L.atab.depositMethod,
     L.atab.depositTradeNo,"待抵扣",
     {resId:L.rr.id,tableId:L.atab.id,name:L.rr.name,table:L.atab.name},
     "到店押金转桌待抵扣")}
    ensurePreItems(L.rr).forEach(function(i){
     if(i.status==="returned")return;
     L.atab.order.push({key:uid("i"),dishId:i.dishId||"",name:i.name,price:i.price,
      qty:i.qty,note:(i.note?i.note+" · ":"")+"预点菜",
      status:isGiftItem(i)?"gift":"new",weight:i.weight||0})});
   syncPerPersonFees(L.atab);L.opened=true}
L.acust=(custByPhoneOrName(L.rr.phone,L.rr.name));
}
function __fsc2352(L){
if(L.acust){L.acust.lastVisit=today();L.acust.visitCount=(L.acust.visitCount||0)+1;
   L.acust.totalSpent=(L.acust.totalSpent||0)+(L.rr.estAmount||0);
   L.acust.credit=Math.min(100,(L.acust.credit||90)+2)}
announce("reserve","预订客人 "+L.rr.name+" 已到店，请接待到 "+L.rr.table);
render();
toast(L.rr.name+" 已到店"+(L.opened?"，已自动开台 "+L.rr.table
   +(L.rr.preOrder?" 并带入预点菜":"")+(L.atab&&L.atab.deposit?"，押金抵扣 "+money(L.atab.deposit):"")
   :"，已播报"));
return null
}
function __fsh2349(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2350,__fsc2351,__fsc2352];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2354(L){
L._rr=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L._rr){L._rr.table=L.el.getAttribute("data-name");
   document.querySelectorAll('[data-act="reserve-arrive"]');save();
   L.__up._b=(document.createElement("button"));L.__up._b.setAttribute("data-act","reserve-arrive");L.__up._b.setAttribute("data-id",L.id);
   closeModal();document.body.appendChild(L.__up._b);L.__up._b.click();L.__up._b.remove()}
return null
}
function __fsh2353(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2354];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2356(L){
closeModal();
ensureReserveCfg();
L.rc=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rc)return null
if(L.rc.status!=="待到店"){toast("这条预订已是"+L.rc.status+"，不能重复处理");return null}
L.isNo=(L.act==="reserve-noshow");
L.rc.status=L.isNo?"爽约":"已取消";
if(!L.isNo){L.rc.cancelReason="未到店当天撤销";L.rc.cancelledAt=today()+" "+nowT()}
L.ccust=(custByPhoneOrName(L.rc.phone,L.rc.name));
if(L.ccust){
   if(L.isNo){L.ccust.noShow=(L.ccust.noShow||0)+1;
    L.ccust.credit=Math.max(0,(L.ccust.credit||90)-15);
    if(L.ccust.noShow>=S.reserveCfg.noShowLimit
     ||L.ccust.credit<S.reserveCfg.creditMin)L.ccust.risk="黑名单"}
   else{L.ccust.cancelCount=(L.ccust.cancelCount||0)+1;
    L.ccust.credit=Math.max(0,(L.ccust.credit||90)-5)}}
S.riskLogs.unshift({id:uid("rk"),time:today()+" "+nowT(),cust:L.rc.name,phone:L.rc.phone,
   type:L.isNo?"爽约":"取消预订",
   detail:L.rc.date+" "+L.rc.time+" "+L.rc.table+" "+L.rc.people+"人"
    +(L.ccust?"，信用分现 "+L.ccust.credit:""),
   action:L.isNo?"下次订座先收押金，已生成回访任务":"押金按取消规则处理"});
}
function __fsc2357(L){
if(L.isNo)S.reserveTasks.unshift({id:uid("rt"),
   title:"回访爽约客户"+L.rc.name+"，下次订座先收押金",type:"风控回访",
   cust:L.rc.name,due:today(),owner:L.rc.sales||"店长",priority:"高",done:false});
L.ctab=(S.tables.filter(function(x){return x.name===L.rc.table})[0]);
if(L.ctab&&L.ctab.status==="reserved"&&L.rc.date===localToday()
   &&!S.reservations.some(function(x){
     return x.status==="待到店"&&x.date===localToday()&&x.table===L.rc.table}))
   L.ctab.status="free";
render();
toast(L.rc.name+(L.isNo?" 已记爽约，信用分已扣":" 预订已取消"));
return null
}
function __fsh2355(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2356,__fsc2357];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2359(L){
S.reservations=S.reservations.filter(function(x){return x.id!==L.id});
render();
toast("预订记录已删除");
return null
}
function __fsh2358(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2359];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleReserveAct=Object.create(null);
__T_handleReserveAct["reserve-info"]=function(Lup,act,el,id){return __fsh2296(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-register"]=function(Lup,act,el,id){return __fsh2298(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve"]=function(Lup,act,el,id){return __fsh2300(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-form-cancel"]=function(Lup,act,el,id){return __fsh2302(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-add-sms"]=function(Lup,act,el,id){return __fsh2304(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-add"]=function(Lup,act,el,id){return __fsh2306(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-trial"]=function(Lup,act,el,id){return __fsh2321(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-pay"]=function(Lup,act,el,id){return __fsh2323(Lup,this,arguments,act,el,id)};
__T_handleReserveAct["reserve-unlock"]=function(Lup,act,el,id){return __fsh2325(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-sms"]=function(Lup,act,el,id){return __fsh2327(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-dupcheck"]=function(Lup,act,el,id){return __fsh2329(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-deposit"]=function(Lup,act,el,id){return __fsh2331(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-deposit-do"]=function(Lup,act,el,id){return __fsh2333(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-preorder-save"]=function(Lup,act,el,id){return __fsh2335(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-preorder-draft"]=function(Lup,act,el,id){return __fsh2337(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-invite"]=function(Lup,act,el,id){return __fsh2339(Lup,this,arguments,act,el,id)};
__T_handleReserveAct["reserve-cfg-save"]=function(Lup,act,el,id){return __fsh2341(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-export"]=function(Lup,act,el,id){return __fsh2343(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-pick"]=function(Lup,act,el,id){return __fsh2345(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-busy-go"]=function(Lup,act,el,id){return __fsh2347(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-arrive"]=function(Lup,act,el,id){return __fsh2349(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-assign-arrive"]=function(Lup,act,el,id){return __fsh2353(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-noshow"]=function(Lup,act,el,id){return __fsh2355(Lup,this,arguments,act,el,id)};__T_handleReserveAct["reserve-del"]=function(Lup,act,el,id){return __fsh2358(Lup,this,arguments,act,el,id)};
__T_handleReserveAct["reserve-preorder"]=__T_handleReserveAct["reserve-preorder-save"];__T_handleReserveAct["reserve-cancel"]=__T_handleReserveAct["reserve-noshow"];
function handleReserveAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleReserveAct,L.act)?__T_handleReserveAct[L.act]:__T_handleReserveAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
/* 巨型事件分发拆分：预订客情模块动作（原 switch 内 res- 分支原样搬出） */
function __fsc2205(L){
L.rbgAllV=(L.el.getAttribute("data-v"));
["free","busy","prebill","reserved","paid"].forEach(function(k){
    reserveTableCfg().bg[k].mode=L.rbgAllV});
applyTheme();
save();
render();
toast(L.rbgAllV==="rainbow"?"预订桌台背景已全部彩虹":"预订桌台背景已全部单色");
return null
}
function __fsh2204(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2205];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2207(L){
L.rbdAllV=(L.el.getAttribute("data-v"));
["free","busy","prebill","reserved","paid"].forEach(function(k){
    reserveTableCfg().border[k]=L.rbdAllV});
applyTheme();
save();
render();
toast(L.rbdAllV==="rainbow"?"预订桌台边框已全部彩虹边":"预订桌台边框已全部颜色边");
return null
}
function __fsh2206(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2207];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2209(L){
L.rbgK=(L.el.getAttribute("data-k"));L.rbgV=(L.el.getAttribute("data-v"));
reserveTableCfg().bg[L.rbgK].mode=L.rbgV;
applyTheme();
save();
render();
toast("预订桌台背景已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[L.rbgK]||L.rbgK)
    +" · "+({rainbow:"彩虹",solid:"单色",none:"无"}[L.rbgV]||L.rbgV));
return null
}
function __fsh2208(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2209];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2211(L){
L.rbdK=(L.el.getAttribute("data-k"));L.rbdV=(L.el.getAttribute("data-v"));
reserveTableCfg().border[L.rbdK]=L.rbdV;
applyTheme();
save();
render();
toast("预订桌台边框已保存："+({free:"空闲",busy:"已开台",prebill:"预结单",
    reserved:"预订",paid:"已结账"}[L.rbdK]||L.rbdK)
    +" · "+({rainbow:"彩虹边",solid:"颜色边",none:"无边"}[L.rbdV]||L.rbdV));
return null
}
function __fsh2210(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2211];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2213(L){
L.rlk=(L.el.getAttribute("data-k"));
reserveTableCfg().layout[L.rlk]=L.el.getAttribute("data-v");
save();
render();
toast("预订桌台卡排列已保存");
return null
}
function __fsh2212(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2213];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2215(L){
L.rlc=(reserveTableCfg().layout);
L.rlc.cardW=0;
L.rlc.cardH=0;
save();
render();
toast("预订桌台卡已恢复自动大小");
return null
}
function __fsh2214(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2215];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2217(L){
reserveTableCfg().island.mode=L.el.getAttribute("data-v");
applyTheme();
save();
render();
toast("预订灵动岛颜色模式已切换并保存");
return null
}
function __fsh2216(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2217];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2219(L){
L.rcfgF=(reserveTableFieldsCfg());L.ridxF=(-1);
L.rcfgF.forEach(function(f,i){if(f.k===L.el.getAttribute("data-k"))L.ridxF=i});
L.rtoF=(L.ridxF+(L.act==="res-tbl-field-up"?-1:1));
if(L.ridxF>=0&&L.rtoF>=0&&L.rtoF<L.rcfgF.length){
    L.__up.rtmpF=(L.rcfgF[L.ridxF]);L.rcfgF[L.ridxF]=L.rcfgF[L.rtoF];L.rcfgF[L.rtoF]=L.__up.rtmpF;
    save();render()}
return null
}
function __fsh2218(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2219];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2221(L){
delete S.theme.reserveTable;
reserveTableCfg();
applyTheme();
save();
render();
toast("预订桌台设置已同步自定义桌台设置");
return null
}
function __fsh2220(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2221];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2223(L){
S.theme.reserveTable={
    bg:JSON.parse(JSON.stringify(TABLE_BG_DEF)),
    border:Object.assign({},TABLE_BORDER_DEF),
    neon:Object.assign({},TABLE_NEON_DEF),neonOn:true,fontSize:17,
    textAuto:true,textColor:"#ffffff",
    layout:{dir:"row",cols:0,rows:0,size:"m",cardW:0,cardH:0},
    showGraphic:true,showSeats:true,
    island:{on:false,free:false,reserved:false,busy:false,speed:12,
     mode:"classic",colors:islandCustomColors()}};
applyTheme();
save();
render();
toast("预订桌台设置已恢复默认");
return null
}
function __fsh2222(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2223];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2225(L){
window._resGroupBy=L.el.getAttribute("data-v");
render();
return null
}
function __fsh2224(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2225];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2227(L){
ensureReserveCfg();
L._rc=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._rc)return null
L._rc.checkStatus="已确认";
L._rc.checkTime=today()+" "+nowT();
log("核餐",L._rc.name+" "+L._rc.date+" "+L._rc.time+" "+L._rc.table);
closeModal();
render();
toast(L._rc.name+" 核餐：已确认");
return null
}
function __fsh2226(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2227];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2229(L){
ensureReserveCfg();
L._ga=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._ga)return null
L._ga.guestArrived=true;
L._ga.guestArrivedAt=today()+" "+nowT();
if(L._ga.checkStatus!=="已确认"){L._ga.checkStatus="已确认";L._ga.checkTime=L._ga.guestArrivedAt}
announce("reserve","预订客人 "+L._ga.name+" 已到店，请接待到 "+L._ga.table);
log("客到",L._ga.name+" "+L._ga.table);
closeModal();
render();
toast(L._ga.name+" 客已到，看板变紫色，点到店开台入座");
return null
}
function __fsh2228(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2229];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2231(L){
ensureReserveCfg();
L._rd=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._rd)return null
reservedInfoModal(S.tables.filter(function(x){return x.name===L._rd.table})[0]||null,L._rd);
return null
}
function __fsh2230(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2231];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2233(L){
closeModal();
window._resGroupOpen="客户管理";
window._resSel="resCust";
view="reserve";
render();
return null
}
function __fsh2232(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2233];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2235(L){
ensureReserveCfg();
L._rh=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._rh)return null
L._hist=(S.reservations.filter(function(x){
     return (L._rh.phone&&x.phone===L._rh.phone)||x.name===L._rh.name})
    .sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1}));
showModal("<h2>历史订单 · "+esc(L._rh.name)+"</h2>"
    +(L._hist.length?L._hist.map(function(x){
      return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)">'
       +"<span class=\"grow\"><b>"+esc(x.date)+" "+esc(x.time)+"</b> "+esc(x.table)
       +" "+x.people+"人 "+esc(x.banquet||"")+"<br><span class=\"muted\">"
       +esc(x.status)+" · 预估 "+money(x.estAmount||0)+" · 接单 "+esc(x.sales||"")
       +(x.preOrder?" · 预点菜 "+esc(x.preOrder):"")+"</span></span></div>"}).join("")
     :'<p class="muted">暂无历史订单</p>')
    +'<div class="foot"><button class="btn" data-act="res-detail" data-id="'+L._rh.id+'">返回详情</button>'
    +'<button class="btn pri" data-act="close">关闭</button></div>',true);
return null
}
function __fsh2234(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2235];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2237(L){
L._et=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._et)return null
showModal("<h2>修改订单时间 · "+esc(L._et.name)+"</h2>"
    +'<label class="f"><span>日期</span><input id="ret-date" type="date" value="'+esc(L._et.date)+'"></label>'
    +'<label class="f"><span>时间</span><input id="ret-time" type="time" value="'+esc(L._et.time)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="res-detail" data-id="'+L._et.id+'">取消</button>'
    +'<button class="btn pri big" data-act="res-edit-time-save" data-id="'+L._et.id+'">保存</button></div>');
return null
}
function __fsh2236(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2237];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2239(L){
L._es=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._es)return null
L._nd=($("#ret-date").value);L._nt=($("#ret-time").value);
L._clash=(S.reservations.filter(function(x){return x.id!==L._es.id&&x.status==="待到店"
     &&x.date===L._nd&&x.table===L._es.table&&x.time===L._nt})[0]);
if(L._clash){toast("防撞单："+L._clash.name+" 已订这个时间这桌");return null}
L._es.date=L._nd;
L._es.time=L._nt;
L._es.checkStatus="未核餐";
L._es.guestArrived=false;
log("修改预订时间",L._es.name+" "+L._nd+" "+L._nt);
closeModal();
render();
toast(L._es.name+" 已改到 "+L._nd+" "+L._nt+"，需重新核餐");
return null
}
function __fsh2238(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2239];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2241(L){
L._mt=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._mt)return null
L._freeT=(S.tables.filter(function(x){return x.status!=="busy"&&!x.link
     &&!S.reservations.some(function(y){return y.id!==L._mt.id&&y.status==="待到店"
       &&y.date===L._mt.date&&y.table===x.name&&y.time===L._mt.time})}));
showModal("<h2>调桌 · "+esc(L._mt.name)+"（现 "+esc(L._mt.table)+"）</h2>"
    +'<div class="grid-tables" style="max-height:50vh;overflow:auto">'
    +L._freeT.map(function(x){return '<button class="table-card free" data-act="res-move-save" data-id="'
      +L._mt.id+'" data-name="'+esc(x.name)+'"><b>'+esc(x.name)+'</b><div class="muted">'
      +esc(x.area||"")+" · "+(x.seats||"")+"人桌</div></button>"}).join("")
    +'</div><div class="foot"><button class="btn" data-act="res-detail" data-id="'+L._mt.id+'">取消</button></div>',true);
return null
}
function __fsh2240(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2241];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2243(L){
L._ms=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L._ms)return null
L._old=(L._ms.table);
L._ms.table=L.el.getAttribute("data-name");
L._ot=(S.tables.filter(function(x){return x.name===L._old})[0]);
if(L._ot&&L._ot.status==="reserved"&&!S.reservations.some(function(y){
     return y.status==="待到店"&&y.date===localToday()&&y.table===L._old}))L._ot.status="free";
L._nt2=(S.tables.filter(function(x){return x.name===L._ms.table})[0]);
if(L._nt2&&L._nt2.status==="free"&&L._ms.date===localToday())L._nt2.status="reserved";
log("预订调桌",L._ms.name+" "+L._old+"→"+L._ms.table);
closeModal();
render();
toast(L._ms.name+" 已调桌 "+L._old+" → "+L._ms.table);
return null
}
function __fsh2242(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2243];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2245(L){
L.rg=(L.el.getAttribute("data-v"));
window._resGroupOpen=L.rg;
L._rgFirst=({日常预订:"resMap",客户管理:"resRemind",押金签单:"resMoney",销售管理:"resSalesMgr",任务中心:"resTask",
    宴会管理:"resBanquetBook",通知触达:"resInvite",预订报表:"resReport",
    设置:"resCfg",预订设置:"resCfg"}[L.rg]);
if(L._rgFirst)window._resSel=L._rgFirst;
render();
if(typeof reserveAccess==="function"&&!reserveAccess())
    toast(L.rg+"：预订是收费模块，先免费试用或付费解锁");
return null
}
function __fsh2244(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2245];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2247(L){
L._rv=(L.el.getAttribute("data-v"));
if(typeof reserveAccess==="function"&&!reserveAccess()&&L._rv!=="resCal"&&L._rv!=="resMap"){
    toast("预订是收费模块，先试用或解锁");return null}
window._resSel=L._rv;
render();
L._rt=(document.getElementById(L._rv));
if(L._rt)L._rt.scrollIntoView({block:"start"});else viewTop();
return null
}
function __fsh2246(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2247];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2249(L){
resStatusF=L.el.getAttribute("data-v");
render();
return null
}
function __fsh2248(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2249];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2251(L){
resAllDates=!resAllDates;
render();
return null
}
function __fsh2250(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2251];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2253(L){
resRep.range=L.el.getAttribute("data-v");
render();
L.rrEl=(document.getElementById("resReport"));
if(L.rrEl)L.rrEl.scrollIntoView({block:"start"});
return null
}
function __fsh2252(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2253];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2255(L){
resRep.from=$("#rr-from").value;
resRep.to=$("#rr-to").value;
resRep.status=$("#rr-status").value;
resRep.banquet=$("#rr-banquet").value;
resRep.source=$("#rr-source").value;
resRep.sales=$("#rr-sales").value;
if(resRep.from&&resRep.to)resRep.range="custom";
render();
L.rqEl=(document.getElementById("resReport"));
if(L.rqEl)L.rqEl.scrollIntoView({block:"start"});
toast("预订报表已查询："+resRepData().list.length+" 单");
return null
}
function __fsh2254(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2255];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2257(L){
resRep={range:"month",from:"",to:"",status:"全部",banquet:"全部",source:"全部",sales:"全部"};
render();
L.rsEl=(document.getElementById("resReport"));
if(L.rsEl)L.rsEl.scrollIntoView({block:"start"});
toast("预订报表已重置为本月");
return null
}
function __fsh2256(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2257];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2259(L){
L.rd1=(resRepData());
impDownloadXlsxFromCsv(resRepSummaryCsv(L.rd1),"预订报表-"+L.rd1.bounds.label+"-"+today()+".xlsx");
toast("预订报表已导出："+L.rd1.list.length+" 单");
return null
}
function __fsh2258(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2259];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2261(L){
L.rd2=(resRepData());
impDownloadXlsxFromCsv(resRepDetailCsv(L.rd2.list),"预订明细-"+L.rd2.bounds.label+"-"+today()+".xlsx");
toast("预订明细已导出："+L.rd2.list.length+" 单");
return null
}
function __fsh2260(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2261];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2263(L){
L.rd3=(resRepData());L.rtxt=(resRepPrintText(L.rd3));
L.rj=(enqueuePrint("预订报表",L.rtxt,"前台",""));
showModal("<h2>预订报表</h2>"+receiptHtml(L.rtxt)
   +'<p class="muted" style="text-align:center">打印：'+esc(L.rj.printerName)+"</p>"
   +'<div class="foot"><button class="btn pri" data-act="close">好的</button></div>',true);
return null
}
function __fsh2262(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2263];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2265(L){
ensureReserveCfg();
L.rdC=(resConflicts());
render();
L.rde=(document.getElementById("resConflict"));
if(L.rde)L.rde.scrollIntoView({block:"start"});
toast(L.rdC.length?("查重发现 "+L.rdC.length+" 处："+L.rdC[0].type+" "+L.rdC[0].text)
    :"查重完成，无撞单/重复/重叠");
return null
}
function __fsh2264(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2265];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2267(L){
ensureReserveCfg();
L.raSales=(salesManagers());
if(!L.raSales.length){toast("先在人员里配销售经理");return null}
L.raLoad=({});
L.raSales.forEach(function(n){
    L.raLoad[n]=S.custFiles.filter(function(c){return c.owner===n}).length});
L.raN=(0);L.raSeen=({});
S.custFiles.forEach(function(c){
    var dupPhone=c.phone&&c.phone.indexOf("*")<0&&L.raSeen[c.phone];
    if(dupPhone){c.owner=L.raSeen[c.phone].owner;L.raN++;return}
    if(c.phone)L.raSeen[c.phone]=c;
    if(!c.owner||L.raSales.indexOf(c.owner)<0){
     var pick=L.raSales.slice().sort(function(a,b){return L.raLoad[a]-L.raLoad[b]})[0];
     c.owner=pick;L.raLoad[pick]++;L.raN++}});
S.reservations.forEach(function(r){
    if(r.status!=="待到店")return;
    var rc=custByPhoneOrName(r.phone,r.name);
    if(rc&&rc.owner&&r.sales!==rc.owner){r.sales=rc.owner;L.raN++}});
log("自动分配销售","调整 "+L.raN+" 处，客户不重叠");
save();
render();
toast("自动分配完成，调整 "+L.raN+" 处，销售客户不重叠");
return null
}
function __fsh2266(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2267];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2269(L){
ensureReserveCfg();
L.rfN=(0);
S.reservations.filter(function(r){
    return r.status==="待到店"&&r.banquet&&r.banquet!=="散客"}).forEach(function(r){
    if(!r.flow)r.flow="待确认";
    RES_FLOW.slice(0,5).forEach(function(stage,idx){
     var title=r.name+" "+r.banquet+" "+stage;
     if(!S.reserveTasks.some(function(t){return t.title===title})){
      S.reserveTasks.unshift({id:uid("rt"),title:title,type:"宴会流程",
       cust:r.name,due:addDaysStr(r.date,idx-4),owner:r.sales,
       priority:idx<2?"高":"普通",done:false});L.rfN++}})});
save();
render();
toast("宴会任务流已生成 "+L.rfN+" 条");
return null
}
function __fsh2268(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2269];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2271(L){
ensureReserveCfg();
L.rfn=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L.rfn){L.__up.fi=(RES_FLOW.indexOf(L.rfn.flow||"待确认"));
    L.rfn.flow=RES_FLOW[Math.min(RES_FLOW.length-1,L.__up.fi+1)];
    log("宴会流程",L.rfn.name+" "+L.rfn.banquet+" → "+L.rfn.flow);
    save();render();toast(L.rfn.name+" 宴会流程："+L.rfn.flow)}
return null
}
function __fsh2270(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2271];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2273(L){
ensureReserveCfg();
L.riSlots=(idleSlots(today()));
L.riIdle=(L.riSlots.reduce(function(n,s){return n+s.idleRooms.length},0));
L.riCust=(S.custFiles.filter(function(c){
    return custValueTier(c)[0].indexOf("S级")===0
     ||custValueTier(c)[0].indexOf("A级")===0}));
L.riCust.forEach(function(c){
    smsEnqueue({time:today()+" "+nowT(),phone:c.phone,name:c.name,
     text:c.name+"您好，"+S.store.name+"今日还有包间空档，"
      +"按您偏好"+(c.pref||"")+"为您留位，欢迎订座。",
     kind:"闲钟邀约"});
    S.inviteLogs.unshift({id:uid("iv"),cust:c.name,event:"闲钟邀约",
     date:today(),time:nowT(),table:"",template:"闲钟",status:"已发送",by:c.owner})});
save();
render();
toast("闲置包间 "+L.riIdle+" 间，已邀约 "+L.riCust.length+" 位高价值客户");
return null
}
function __fsh2272(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2273];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2275(L){
ensureReserveCfg();
L.rft=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L.rft){S.reserveTasks.unshift({id:uid("rt"),
     title:"远期宴会跟进 "+L.rft.name+" "+L.rft.banquet+" "+L.rft.date,
     type:"远期宴会",cust:L.rft.name,due:addDaysStr(L.rft.date,-14),
     owner:L.rft.sales,priority:"高",done:false});
    save();render();toast("远期宴会跟进任务已生成，提前14天提醒")}
return null
}
function __fsh2274(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2275];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2277(L){
ensureReserveCfg();
L.rrFrom=(($("#res-leaver")||{}).value||"");L.rrTo=(($("#res-receiver")||{}).value||"");
if(!L.rrFrom||!L.rrTo||L.rrFrom===L.rrTo){toast("离职和接收不能是同一人");return null}
L.rrC=(0);L.rrR=(0);L.rrT=(0);
S.custFiles.forEach(function(c){if(c.owner===L.rrFrom){c.owner=L.rrTo;L.rrC++}});
S.reservations.forEach(function(r){
    if(r.sales===L.rrFrom&&r.status==="待到店"){r.sales=L.rrTo;L.rrR++}});
S.reserveTasks.forEach(function(t){
    if(t.owner===L.rrFrom&&!t.done){t.owner=L.rrTo;L.rrT++}});
S.reclaimLogs.unshift({id:uid("rc"),time:today()+" "+nowT(),
    leaver:L.rrFrom,receiver:L.rrTo,count:L.rrC,
    detail:"客户"+L.rrC+"位 · 待到店预订"+L.rrR+"单 · 任务"+L.rrT+"条"});
log("离职回收",L.rrFrom+" → "+L.rrTo);
save();
render();
toast("回收完成：客户"+L.rrC+"、预订"+L.rrR+"、任务"+L.rrT+" → "+L.rrTo);
return null
}
function __fsh2276(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2277];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2279(L){
ensureReserveCfg();
if(!Array.isArray(S.resWaitlist))S.resWaitlist=[];
L.wlName=((($("#wl-name")||{}).value||"").trim());
if(!L.wlName){toast("填候补客人姓名");return null}
S.resWaitlist.push({id:uid("wl"),name:L.wlName,
    phone:(($("#wl-phone")||{}).value||"").trim(),
    date:($("#wl-date")||{}).value||today(),
    time:($("#wl-time")||{}).value||"18:30",
    people:parseInt(($("#wl-people")||{}).value,10)||2});
save();
render();
toast(L.wlName+" 已加入候补第 "+S.resWaitlist.length+" 位");
return null
}
function __fsh2278(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2279];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2281(L){
S.resWaitlist=(S.resWaitlist||[]).filter(function(w){return w.id!==L.id});
save();
render();
toast("候补已删除");
return null
}
function __fsh2280(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2281];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2283(L){
ensureReserveCfg();
L.wp=((S.resWaitlist||[]).filter(function(w){return w.id===L.id})[0]);
if(!L.wp)return null
L.wpFree=(function(t){return !resClash(L.wp.date,L.wp.time,t.name,"散客")});
L.wpTable=(S.tables.filter(function(t){
    return L.wpFree(t)&&(t.seats||4)>=L.wp.people})[0]
    ||S.tables.filter(function(t){return L.wpFree(t)})[0]);
if(!L.wpTable){toast("当天没有空桌，继续候补");return null}
S.reservations.unshift({id:uid("r"),name:L.wp.name,phone:L.wp.phone,
    date:L.wp.date,time:L.wp.time,people:L.wp.people,table:L.wpTable.name,
    banquet:"散客",source:"候补转预订",sales:salesMgrCurrent(),
    deposit:0,depositStatus:"未收",preOrder:"",preAmount:0,
    estAmount:L.wp.people*85,signUnit:"",signStatus:"",status:"待到店",
    note:"候补转预订，自动分桌 "+L.wpTable.name,flow:"待确认"});
S.resWaitlist=S.resWaitlist.filter(function(w){return w.id!==L.id});
log("候补转预订",L.wp.name+" → "+L.wpTable.name);
save();
render();
toast(L.wp.name+" 已转预订，自动分桌 "+L.wpTable.name);
return null
}
function __fsh2282(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2283];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2285(L){
ensureReserveCfg();
L.rsc=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rsc)return null
showModal("<h2>改期 · "+esc(L.rsc.name)+"</h2>"
    +'<div class="cols"><label class="f"><span>新日期</span>'
    +'<input id="rsc-date" type="date" value="'+esc(L.rsc.date)+'"></label>'
    +'<label class="f"><span>新时间</span><input id="rsc-time" type="time" value="'
    +esc(L.rsc.time)+'"></label>'
    +'<label class="f"><span>桌台</span><select id="rsc-table">'
    +S.tables.map(function(t){
      return '<option'+(t.name===L.rsc.table?" selected":"")+">"+esc(t.name)+"</option>"}).join("")
    +'</select></label></div>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="res-reschedule-do" data-id="'+L.id+'">确认改期</button></div>');
return null
}
function __fsh2284(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2285];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2287(L){
ensureReserveCfg();
L.rsd=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rsd)return null
L.nd=(($("#rsc-date")||{}).value||L.rsd.date);
L.nt=(($("#rsc-time")||{}).value||L.rsd.time);
L.ntab=(($("#rsc-table")||{}).value||L.rsd.table);
L.clash=(resClash(L.nd,L.nt,L.ntab,L.rsd.banquet,L.id));
if(L.clash){toast("改期撞单："+L.nd+" "+L.ntab+" 已有 "+L.clash.name+" "
     +L.clash.time+"（占用"+resDurationMin(L.clash)+"分钟），换时间或桌台");return null}
log("预订改期",L.rsd.name+" "+L.rsd.date+" "+L.rsd.time+" → "+L.nd+" "+L.nt+" "+L.ntab);
L.rsd.date=L.nd;
L.rsd.time=L.nt;
L.rsd.table=L.ntab;
L.rsd.flow="待确认";
smsEnqueue({time:today()+" "+nowT(),phone:L.rsd.phone,name:L.rsd.name,
    text:L.rsd.name+"您好，您的预订已改到 "+L.nd+" "+L.nt+" "+L.ntab+"，恭候光临。",
    kind:"改期通知"});
closeModal();
save();
render();
toast("已改期到 "+L.nd+" "+L.nt+" "+L.ntab+"，短信已发");
return null
}
function __fsh2286(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2287];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2289(L){
ensureReserveCfg();
L.rdr=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rdr||!L.rdr.deposit)return null
if(L.rdr.depositStatus==="已退"){toast("定金已退过，不能重复退");return null}
if(L.rdr.depositStatus==="抵扣"){toast("定金已抵扣消费，不能再退");return null}
if(L.rdr.depositStatus!=="已收"){toast("定金还没收，不能退");return null}
showModal("<h2>退押金 · "+esc(L.rdr.name)+"</h2>"
    +'<p class="muted">押金 '+money(L.rdr.deposit)
    +(L.rdr.depositMethod?" · 原收款 "+esc(L.rdr.depositMethod):"")
    +(L.rdr.depositTradeNo?" · 交易号 "+esc(L.rdr.depositTradeNo):"")+"</p>"
    +'<label class="f"><span>退款方式</span><select id="rdr-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(L.rdr.depositMethod||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="rdr-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="res-deposit-refund-do" data-id="'
    +esc(L.rdr.id)+'">确认已退押金</button></div>');
return null
}
function __fsh2288(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2289];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2291(L){
ensureReserveCfg();
L.rdr2=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rdr2||!L.rdr2.deposit)return null
if(L.rdr2.depositStatus!=="已收"){toast("定金状态已变，不能重复退");return null}
L.rdrMethod=(($("#rdr-method")||{}).value||"现金");
L.rdrTrade=((($("#rdr-trade")||{}).value||"").trim());
L.rdrOrig=(L.rdrMethod===(L.rdr2.depositMethod||"")
    &&L.rdrTrade&&L.rdr2.depositTradeNo&&L.rdrTrade===L.rdr2.depositTradeNo);
log("退定金",L.rdr2.name+" "+money(L.rdr2.deposit)+" "+L.rdrMethod);
L.rdr2.depositStatus="已退";
L.rdr2.depositRefundMethod=L.rdrMethod;
L.rdr2.depositRefundTradeNo=L.rdrTrade;
depositLedgerAdd("退押金",L.rdr2.deposit,L.rdrMethod,L.rdrTrade,"已退",
    {resId:L.rdr2.id,name:L.rdr2.name,table:L.rdr2.table},"预订押金退款");
smsEnqueue({time:today()+" "+nowT(),phone:L.rdr2.phone,name:L.rdr2.name,
    text:L.rdr2.name+"您好，您的预订定金 "+money(L.rdr2.deposit)
     +(L.rdrOrig?" 已原路退回。":L.rdrMethod==="现金"
       ?" 已现金退还。":" 已通过"+L.rdrMethod+"退回。"),
    kind:"定金退款"});
save();
closeModal();
render();
toast(L.rdr2.name+" 定金 "+money(L.rdr2.deposit)+" 已退（"
    +L.rdrMethod+"）");
return null
}
function __fsh2290(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2291];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2293(L){
ensureReserveCfg();
L.rct=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(!L.rct)return null
showModal("<h2>宴会合同 · "+esc(L.rct.name)+"</h2>"
    +'<pre style="white-space:pre-wrap;line-height:1.8;font-size:15px">'
    +esc(resContractText(L.rct))+"</pre>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="res-contract-dl" data-id="'+L.id+'">下载合同</button></div>',true);
return null
}
function __fsh2292(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2293];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
function __fsc2295(L){
ensureReserveCfg();
L.rcd=(S.reservations.filter(function(x){return x.id===L.id})[0]);
if(L.rcd)download(L.rcd.name+"-宴会合同.txt",resContractText(L.rcd),"text/plain");
toast("宴会合同已下载");
return null
}
function __fsh2294(Lup,__this,__args,act,el,id){var L={__up:Lup,__this:__this,__args:__args};L.act=act;L.el=el;L.id=id;var __hs=[__fsc2295];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o}return null;}
var __T_handleResAct=Object.create(null);
__T_handleResAct["res-tbl-bg-all"]=function(Lup,act,el,id){return __fsh2204(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-border-all"]=function(Lup,act,el,id){return __fsh2206(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-bg-mode"]=function(Lup,act,el,id){return __fsh2208(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-border-mode"]=function(Lup,act,el,id){return __fsh2210(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-layout"]=function(Lup,act,el,id){return __fsh2212(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-size-reset"]=function(Lup,act,el,id){return __fsh2214(Lup,this,arguments,act,el,id)};__T_handleResAct["res-island-mode"]=function(Lup,act,el,id){return __fsh2216(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-field-down"]=function(Lup,act,el,id){return __fsh2218(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-tbl-sync-custom"]=function(Lup,act,el,id){return __fsh2220(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-reset"]=function(Lup,act,el,id){return __fsh2222(Lup,this,arguments,act,el,id)};__T_handleResAct["res-groupby"]=function(Lup,act,el,id){return __fsh2224(Lup,this,arguments,act,el,id)};__T_handleResAct["res-check"]=function(Lup,act,el,id){return __fsh2226(Lup,this,arguments,act,el,id)};__T_handleResAct["res-guest-arrive"]=function(Lup,act,el,id){return __fsh2228(Lup,this,arguments,act,el,id)};__T_handleResAct["res-detail"]=function(Lup,act,el,id){return __fsh2230(Lup,this,arguments,act,el,id)};__T_handleResAct["res-custfile"]=function(Lup,act,el,id){return __fsh2232(Lup,this,arguments,act,el,id)};__T_handleResAct["res-history"]=function(Lup,act,el,id){return __fsh2234(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-edit-time"]=function(Lup,act,el,id){return __fsh2236(Lup,this,arguments,act,el,id)};__T_handleResAct["res-edit-time-save"]=function(Lup,act,el,id){return __fsh2238(Lup,this,arguments,act,el,id)};__T_handleResAct["res-move-table"]=function(Lup,act,el,id){return __fsh2240(Lup,this,arguments,act,el,id)};__T_handleResAct["res-move-save"]=function(Lup,act,el,id){return __fsh2242(Lup,this,arguments,act,el,id)};__T_handleResAct["res-group"]=function(Lup,act,el,id){return __fsh2244(Lup,this,arguments,act,el,id)};__T_handleResAct["res-jump"]=function(Lup,act,el,id){return __fsh2246(Lup,this,arguments,act,el,id)};__T_handleResAct["res-status"]=function(Lup,act,el,id){return __fsh2248(Lup,this,arguments,act,el,id)};__T_handleResAct["res-alldates"]=function(Lup,act,el,id){return __fsh2250(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-rep-range"]=function(Lup,act,el,id){return __fsh2252(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-query"]=function(Lup,act,el,id){return __fsh2254(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-reset"]=function(Lup,act,el,id){return __fsh2256(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-export"]=function(Lup,act,el,id){return __fsh2258(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-detail-export"]=function(Lup,act,el,id){return __fsh2260(Lup,this,arguments,act,el,id)};__T_handleResAct["res-rep-print"]=function(Lup,act,el,id){return __fsh2262(Lup,this,arguments,act,el,id)};__T_handleResAct["res-deep-dup"]=function(Lup,act,el,id){return __fsh2264(Lup,this,arguments,act,el,id)};__T_handleResAct["res-auto-assign"]=function(Lup,act,el,id){return __fsh2266(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-flow-gen"]=function(Lup,act,el,id){return __fsh2268(Lup,this,arguments,act,el,id)};__T_handleResAct["res-flow-next"]=function(Lup,act,el,id){return __fsh2270(Lup,this,arguments,act,el,id)};__T_handleResAct["res-idle-invite-all"]=function(Lup,act,el,id){return __fsh2272(Lup,this,arguments,act,el,id)};__T_handleResAct["res-far-task"]=function(Lup,act,el,id){return __fsh2274(Lup,this,arguments,act,el,id)};__T_handleResAct["res-reclaim2"]=function(Lup,act,el,id){return __fsh2276(Lup,this,arguments,act,el,id)};__T_handleResAct["res-wait-add"]=function(Lup,act,el,id){return __fsh2278(Lup,this,arguments,act,el,id)};__T_handleResAct["res-wait-del"]=function(Lup,act,el,id){return __fsh2280(Lup,this,arguments,act,el,id)};__T_handleResAct["res-wait-promote"]=function(Lup,act,el,id){return __fsh2282(Lup,this,arguments,act,el,id)};
__T_handleResAct["res-reschedule"]=function(Lup,act,el,id){return __fsh2284(Lup,this,arguments,act,el,id)};__T_handleResAct["res-reschedule-do"]=function(Lup,act,el,id){return __fsh2286(Lup,this,arguments,act,el,id)};__T_handleResAct["res-deposit-refund"]=function(Lup,act,el,id){return __fsh2288(Lup,this,arguments,act,el,id)};__T_handleResAct["res-deposit-refund-do"]=function(Lup,act,el,id){return __fsh2290(Lup,this,arguments,act,el,id)};__T_handleResAct["res-contract"]=function(Lup,act,el,id){return __fsh2292(Lup,this,arguments,act,el,id)};__T_handleResAct["res-contract-dl"]=function(Lup,act,el,id){return __fsh2294(Lup,this,arguments,act,el,id)};__T_handleResAct["res-tbl-field-up"]=__T_handleResAct["res-tbl-field-down"];
function handleResAct(act,el,id){var L={__this:this,__args:arguments};L.act=act;L.el=el;L.id=id;var __h=Object.prototype.hasOwnProperty.call(__T_handleResAct,L.act)?__T_handleResAct[L.act]:__T_handleResAct.__default;if(__h){var __o=__h.call(L.__this,L,L.act,L.el,L.id);if(__o&&__o.__r)return __o.v;}}
