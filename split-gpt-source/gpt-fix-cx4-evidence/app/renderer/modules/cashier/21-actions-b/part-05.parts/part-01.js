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
