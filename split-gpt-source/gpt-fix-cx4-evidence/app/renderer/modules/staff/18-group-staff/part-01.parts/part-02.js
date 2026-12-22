function grpChatHtml(c,st){
 var comm=S.comm||null;
 var h='<div class="kpi">'
  +'<div class="card"><div class="l">集团通讯</div><div class="v">'
  +(comm?comm.people.length+" 人":"全员群")+'</div><div class="s">总部 + '
  +c.own.length+" 家门店员工</div></div>"
  +'<div class="card"><div class="l">群聊</div><div class="v">'
  +(comm?comm.groups.length+" 个":"集团全员群")
  +'</div><div class="s">集团全员群 · 店长群 · 各店工作群</div></div>'
  +'<div class="card"><div class="l">待审批</div><div class="v">'
  +(comm?comm.approvals.filter(function(a){return a.status==="待审批"}).length:0)
  +' 件</div><div class="s">请假 / 加班 / 调班</div></div></div>';
 h+='<div class="card"><h3>通讯中心</h3>'
  +'<div class="info-grid">'
  +[["集团消息","总部通知直达各店，看已读未读"],["任务","派单到人，到期提醒"],
    ["考勤排班","打卡记录、班表统一排"],["审批","请假加班调班在线批"]]
   .map(function(x){
     return "<div><div class=\"l\">"+x[0]+'</div><div class="v" style="font-size:14.5px">'
      +x[1]+"</div></div>"}).join("")
  +'</div><div class="row"><button class="btn pri big" data-act="go" data-v="chat">打开通讯中心</button></div></div>';
 return h}
function grpRecipeHtml(c,st){
 ensureStockCfg();
 var itemN=(S.recipes||[]).reduce(function(n,r){return n+(r.items||[]).length},0);
 var h='<div class="kpi">'
  +'<div class="card"><div class="l">集团菜谱</div><div class="v">'
  +(S.recipes||[]).length+' 道</div><div class="s">原料用量 '+itemN+' 项</div></div>'
  +'<div class="card"><div class="l">统一菜谱同步</div><div class="v" style="font-size:19px">'
  +grpSyncSummary(c,"menu")+'</div></div>'
  +'<div class="card"><div class="l">售出自动扣料</div><div class="v">'
  +(S.stockRules&&S.stockRules.autoDeduct?"已开启":"未开启")
  +'</div><div class="s">按菜谱用量扣库存</div></div></div>';
 h+='<div class="card"><h3>统一菜单与菜谱 · 勾选适用门店</h3>'
  +grpSyncPickerHtml(c,"menu")+"</div>";
 h+='<div class="card"><h3>菜谱（每道勾选适用门店）</h3>'
  +((S.recipes||[]).length?(S.recipes||[]).map(function(r){
     return '<div style="padding:14px 0;border-bottom:1px solid var(--line)">'
      +'<div class="row"><b class="grow" style="font-size:16.5px">'+esc(r.dish)+'</b>'
      +'<span class="muted">'+(r.items||[]).map(function(x){
         var inv=(S.inventory||[]).filter(function(i){return i.name===x.name})[0];
         return esc(x.name)+" "+x.qty+esc(inv?inv.unit:"")}).join(" · ")+'</span>'
      +'<button class="btn" data-act="recipe-del" data-id="'+r.id+'"'
      +(c.logged?"":" disabled")+'>删除菜谱</button></div>'
      +grpItemPickerHtml(c,"recipe",r)+"</div>"}).join("")
    :'<p class="muted">暂无菜谱，在下面添加第一道</p>');
 h+='<div class="row" style="margin-top:16px"><select id="rc-dish" aria-label="菜谱菜品">'
  +(S.dishes||[]).map(function(d){return '<option value="'+esc(d.name)+'">'
     +esc(d.name)+"</option>"}).join("")+"</select>"
  +'<select id="rc-item" aria-label="菜谱原料">'
  +(S.inventory||[]).map(function(i){return '<option value="'+esc(i.name)+'">'
     +esc(i.name)+"（"+esc(i.unit||"")+"）</option>"}).join("")+"</select>"
  +'<input id="rc-qty" type="number" step="0.01" placeholder="每份用量" style="width:130px" aria-label="每份用量">'
  +'<button class="btn pri big" data-act="recipe-add"'+(c.logged?"":" disabled")
  +'>添加菜谱用量</button>'
  +'<button class="btn big" data-act="go" data-v="stock">库存 / 配方扣减设置</button></div>'
  +(c.logged?"":'<p class="muted">登录集团账号后可改菜谱、勾选门店</p>')
  +"</div>";
 return h}
/* ---------- 人员角色与权限：职务默认权限可改，员工绑角色，真控制 ---------- */
var PERM_MODULES=[["biz","营业"],["fast","快餐"],["call","等位"],["delivery","外卖"],
 ["bills","账单"],["reports","报表"],["finance","财务"],["marketing","营销"],
 ["members","会员"],["stock","库存"],["reserve","预订"],["chat","通讯中心"],
 ["group","集团管理"],["store","店面设置"],["miniapp","小程序"],["system","系统设置"],
 ["printers","打印"],["devices","设备"],["tools","工具"],["security","安全防护"],
 ["holds","挂单"],["people","人员"],["boss","老板AI管家"],["smart","智能中心"],
 ["waiter","服务员5G点餐"],["service","客服"],["bakery","烘焙"],["data","数据"],
 ["custom","自定义"],["monitor","网络监控"]];
var PERM_OPS=[["order","点菜"],["checkout","结账"],["returnDish","退菜"],
 ["giftDish","赠菜"],["discount","折扣"],["round","抹零"],["freeBill","免单"],["refund","退款"],
 ["reverse","反结账"],["price","改价"],["stockOp","库存操作"],["memberView","查会员卡/券"],["memberOp","会员充值/结算操作"],
 ["reportView","看报表"],["reserveOp","预订操作"],["customer","客户管理"],
 ["salesPerf","销售业绩"],["commission","提成查看"],["kds","后厨KDS"],
 ["people","人员管理"],["marketingOp","营销操作"],["financeOp","财务操作"]];
function rolePerms(mods,ops){
 var p={};
 PERM_MODULES.forEach(function(m){p["mod_"+m[0]]=mods==="all"||mods.indexOf(m[0])>=0});
 PERM_OPS.forEach(function(o){p["op_"+o[0]]=ops==="all"||ops.indexOf(o[0])>=0});
 return p}
function __fsc106375(__fsL106374){
if(!Array.isArray(S.staffRoles)||!S.staffRoles.length){
  S.staffRoles=[
   {id:"role_manager",name:"店长",builtin:true,
    perms:rolePerms("all","all")},
   {id:"role_cashier",name:"收银",builtin:true,
    perms:rolePerms(["biz","fast","call","bills","members","reserve","chat","printers","holds","waiter","service","bakery"],
     ["order","checkout","discount","round","refund","reverse","memberView","memberOp","reserveOp"])},
   {id:"role_waiter",name:"服务员",builtin:true,
    perms:rolePerms(["biz","fast","call","chat","reserve","holds","waiter","bakery","members"],
     ["order","reserveOp","memberView"])},
   {id:"role_kitchen",name:"后厨",builtin:true,
    perms:rolePerms(["biz","chat"],["kds"])},
   {id:"role_stock",name:"库管",builtin:true,
    perms:rolePerms(["stock","chat"],["stockOp"])},
   {id:"role_finance",name:"财务",builtin:true,
    perms:rolePerms(["reports","finance","bills","chat","data"],
     ["reportView","financeOp","commission"])},
   {id:"role_sales",name:"销售经理",builtin:true,
    perms:rolePerms(["reserve","chat","service"],
     ["reserveOp","customer","salesPerf","commission"])}]}
if(!S._permJialeifu){S._permJialeifu=1;
   S.staffRoles.forEach(function(r){
    if(r.perms.op_memberView==null)
     r.perms.op_memberView=["店长","收银","服务员"].indexOf(r.name)>=0||!!r.perms.op_memberOp;
    if(r.name==="服务员"&&r.builtin)r.perms.mod_members=true})}
}
function __fsc106376(__fsL106374){
if(!S._permR3){S._permR3=1;
  __fsL106374._newModDef=({"店长":"all",
   "收银":["holds","waiter","service","bakery"],
   "服务员":["holds","waiter","bakery"],
   "财务":["data"],"销售经理":["service"]});
  S.staffRoles.forEach(function(r){
   var def=__fsL106374._newModDef[r.name]||[];
   ["holds","people","boss","smart","waiter","service","bakery","data","custom","monitor"]
    .forEach(function(k){
     if(r.perms["mod_"+k]==null)
      r.perms["mod_"+k]=def==="all"||def.indexOf(k)>=0});
   if(r.name==="销售经理"&&r.builtin){
    r.perms.mod_reports=false;r.perms.mod_members=false;
    r.perms.op_memberOp=false;r.perms.op_reportView=false}})}
if(!S._permRound1){S._permRound1=1;
  S.staffRoles.forEach(function(r){
   if(r.perms.op_round==null)
    r.perms.op_round=(r.name==="店长"||r.name==="收银"||!!r.perms.op_discount)})}
if(!S._permMiniapp){S._permMiniapp=1;
  S.staffRoles.forEach(function(r){
   if(r.perms.mod_miniapp==null)r.perms.mod_miniapp=(r.name==="店长")})}
}
function __fsc106377(__fsL106374){
try{__fsL106374.sec=(secEnsure());
  if(__fsL106374.sec.role==="收银员")__fsL106374.sec.role="收银";
  if(__fsL106374.sec.perms&&__fsL106374.sec.perms["收银员"]&&!__fsL106374.sec.perms["收银"])
   __fsL106374.sec.perms["收银"]=__fsL106374.sec.perms["收银员"];
  if(__fsL106374.sec.perms)delete __fsL106374.sec.perms["收银员"];
  S.staffRoles.forEach(function(r){
   if(SEC_ROLES.indexOf(r.name)<0)SEC_ROLES.push(r.name);
   __fsL106374.sec.perms[r.name]=__fsL106374.sec.perms[r.name]||{};
   PERM_MODULES.forEach(function(m){
    __fsL106374.sec.perms[r.name][m[0]]=!!r.perms["mod_"+m[0]]})})}catch(e){}
return {__r:1,v:(S.staffRoles)};
}
function staffRolesEnsure(){var __fsL106374={__this:this,__args:arguments};var __hs=[__fsc106375,__fsc106376,__fsc106377];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106374);if(__o&&__o.__r)return __o.v}}
function roleById(id){
 return staffRolesEnsure().filter(function(r){return r.id===id})[0]||null}
function roleByName(name){
 if(name==="收银员")name="收银";
 if(name==="厨师"||name==="后厨主管")name="后厨";
 if(name==="财务主管")name="财务";
 return staffRolesEnsure().filter(function(r){return r.name===name})[0]||null}
function personRole(p){
 if(!p)return null;
 return roleById(p.roleId)||roleByName(p.title)||null}
var _rolePreview=null; /* 职务预览只存内存：刷新/重登自动回老板身份，永不 save */
function rolePreviewExit(){_rolePreview=null;try{ipcSessionSync()}catch(e){}view="home";render();viewTop();
 toast("已退出职务预览，恢复老板身份")}
function currentRoleName(){
 if(_rolePreview)return _rolePreview;
 try{return secEnsure().role||"集团总经理"}catch(e){return "集团总经理"}}
function permCan(key){
 var rn=currentRoleName();
 if(rn==="集团总经理")return true;
 var r=roleByName(rn);
 if(!r)return false;
 return !!r.perms[key]}
/* 人员号码/联系方式/登录密码 + 折扣·抹零权限大小：
   discMin=最低折扣%（80=最低8折，100=不许打折，空=不限）
   discAmt=单笔折扣金额上限（0=不许折扣金额，空=不限）
   roundAmt=单笔抹零上限（0=不许抹零，空=不限）
   人员单独设的优先，没设的按绑定角色，再没设的按安全防护「权限额度」表 */
function personPassHash(id,pw){return pwStrongHash("pos-person:"+id,pw)}
function personPassVerify(id,pw,stored){return pwVerify("pos-person:"+id,pw,stored)}
function limNum(v){if(v===""||v==null)return null;
 var n=parseFloat(v);return isNaN(n)?null:n}
function currentPersonRec(){
 try{var nm=loginPersonName();if(!nm)return null;
  return cxEnsure().people.filter(function(x){return x.name===nm})[0]||null}
 catch(e){return null}}
function __fsc106379(__fsL106378){
__fsL106378.take=function take(src){if(!src)return;
  ["discMin","discAmt","roundAmt","giftAmt","retAmt","freeAmt"].forEach(function(k){
   var v=limNum(src[k]);if(v!=null&&v>0)__fsL106378.out[k]=v})};
}
function __fsc106380(__fsL106378){
__fsL106378.gl=((S.gap&&S.gap.limits)||{});
__fsL106378.g0=(__fsL106378.gl[__fsL106378.rn]||__fsL106378.gl[__fsL106378.rn==="收银"?"收银员":__fsL106378.rn==="后厨"?"厨师长":__fsL106378.rn]);
if(__fsL106378.g0&&limNum(__fsL106378.g0.discAmt)>0)__fsL106378.out.discAmt=limNum(__fsL106378.g0.discAmt);
}
function __fsc106381(__fsL106378){
if(__fsL106378.g0){__fsL106378.dv=(limNum(__fsL106378.g0.disc));
   if(__fsL106378.dv!=null&&__fsL106378.out.discMin==null)__fsL106378.out.discMin=__fsL106378.dv;
   __fsL106378.rv=(limNum(__fsL106378.g0.round));
   if(__fsL106378.rv!=null&&__fsL106378.out.roundAmt==null)__fsL106378.out.roundAmt=__fsL106378.rv;
   if(limNum(__fsL106378.g0.gift)>0)__fsL106378.out.giftAmt=limNum(__fsL106378.g0.gift);
   if(limNum(__fsL106378.g0.ret)>0)__fsL106378.out.retAmt=limNum(__fsL106378.g0.ret);
   if(limNum(__fsL106378.g0.free)>0)__fsL106378.out.freeAmt=limNum(__fsL106378.g0.free)}
}
function __fsc106385(__fsL106378){
__fsL106378.rn=(currentRoleName());
if(__fsL106378.rn==="集团总经理")return {__r:1,v:({})};
__fsL106378.out=({});
try{var __fso106382=__fsc106380(__fsL106378);if(!__fso106382)__fso106382=__fsc106381(__fsL106378);if(__fso106382&&(__fso106382.__r||__fso106382.__b||__fso106382.__c))return __fso106382;}catch(__fse106383){__fsL106378.e=__fse106383;var __fso106384=undefined(__fsL106378);if(__fso106384&&(__fso106384.__r||__fso106384.__b||__fso106384.__c))return __fso106384;}
__fsL106378.p=(currentPersonRec());
__fsL106378.r=(__fsL106378.p?personRole(__fsL106378.p):roleByName(__fsL106378.rn));
__fsL106378.take(__fsL106378.r&&__fsL106378.r.limits);
__fsL106378.take(__fsL106378.p);
return {__r:1,v:(__fsL106378.out)};
}
function discRoundLimits(){var __fsL106378={__this:this,__args:arguments};var __hs=[__fsc106379,__fsc106385];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106378);if(__o&&__o.__r)return __o.v}}
function discRoundCheck(discPct,discAmtTotal,roundOff,memberDiscPct){
 var L=discRoundLimits(),rn=currentRoleName(),msgs=[];
 var manualDisc=discPct;
 if(memberDiscPct&&discPct>=memberDiscPct)manualDisc=100;
 if(L.discMin!=null&&manualDisc<L.discMin)
  msgs.push("折扣 "+(manualDisc/10)+"折 低于你的最低折扣 "+(L.discMin/10)+"折");
 if(L.discAmt!=null&&discAmtTotal>L.discAmt+0.001)
  msgs.push("折扣金额 "+money(discAmtTotal)+" 超过你的上限 "+money(L.discAmt));
 if(L.roundAmt!=null&&roundOff>L.roundAmt+0.001)
  msgs.push("抹零 "+money(roundOff)+" 超过你的上限 "+money(L.roundAmt));
 if(!msgs.length)return "";
 var ccfg=(typeof ensureCheckoutCfg==="function")?ensureCheckoutCfg():{};
 var mgr=((document.getElementById("co-manager-code")||{}).value||"").trim();
 if(ccfg.managerCode&&mgr&&mgr===ccfg.managerCode)return "";
 return "当前职务「"+rn+"」权限不够："+msgs.join("；")
  +(ccfg.managerCode?"。请店长输授权码，或在人员设置里调大折扣/抹零权限"
    :"。请店长在人员设置里调大折扣/抹零权限")}

/* ---------- 权限四分开：折扣/抹零/赠菜/退菜(+免单)限额真生效 ----------
   限额来源：安全防护「权限额度」表 gift/ret/free + 角色/人员 limits；
   超限走主管授权（店长授权码），授权与拦截都记日志。 */
function mgrCodeOk(code){
 var ccfg=(typeof ensureCheckoutCfg==="function")?ensureCheckoutCfg():{};
 if(ccfg.managerCode)return !!code&&code===ccfg.managerCode;
 return typeof isBossRole==="function"&&isBossRole()}
function mgrCodeFromInputs(){
 var el=document.getElementById("co-manager-code")
  ||document.getElementById("sup-auth-code");
 return el?(el.value||"").trim():""}
function authLog(kind,detail){
 try{log("主管授权",kind+" · "+detail+" · 操作人 "+(loginPersonName()||currentRoleName()))}catch(e){}
 try{secEvent("主管授权",kind+" "+detail)}catch(e){}}
function limitCheck(kind,amt,label){
 var L=discRoundLimits(),lim=L[kind];
 if(lim==null||amt<=lim+0.001)return "";
 if(mgrCodeOk(mgrCodeFromInputs())){
  authLog(label,"超限 "+money(amt)+"（上限 "+money(lim)+"）店长授权码通过");
  return ""}
 return label+" "+money(amt)+" 超过当前职务「"+currentRoleName()
  +"」上限 "+money(lim)+"，请主管授权"}
var _supCb=null;
function supAuthModal(title,detail,cb){
 _supCb=cb;
 var ccfg=(typeof ensureCheckoutCfg==="function")?ensureCheckoutCfg():{};
 showModal("<h2>主管授权 · "+esc(title)+"</h2>"
  +'<p class="muted">'+esc(detail)+"</p>"
  +(ccfg.managerCode
   ?'<label class="f"><span>店长授权码</span>'
    +'<input id="sup-auth-code" type="password" autocomplete="off"></label>'
   :'<p class="muted">还没设店长授权码（结账参数里设），只有老板登录能授权。</p>')
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="sup-auth-do">授权执行</button></div>');
 setTimeout(function(){var v=document.getElementById("sup-auth-code");
  if(v)v.focus()},60)}
function supAuthDo(){
 var code=mgrCodeFromInputs();
 if(!mgrCodeOk(code)){toast("授权码不对，不能执行");return}
 var cb=_supCb;_supCb=null;closeModal();
 authLog("授权执行","主管授权通过");
 if(cb)cb()}
function orderGiftTotal(order){
 return Math.round((order||[]).filter(function(i){return isGiftItem(i)})
  .reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0)*100)/100}
/* split-gpt: doGiftDish 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
var RETURN_REASONS=["客人不要了","点错菜","上菜太慢","口味不合","菜品质量问题","凉了/没做熟","重复下单","等太久赶时间","其他"];
function returnReasonModal(title,desc,act,attrs){
 showModal("<h2>"+esc(title)+"</h2>"
  +'<p class="muted">'+esc(desc)+'。选一个原因，或手写补充，原因会记到这道菜和操作日志里。</p>'
  +'<div class="row" style="flex-wrap:wrap;gap:8px;margin:10px 0">'
  +RETURN_REASONS.map(function(r){return '<button class="btn" data-act="return-reason-pick" data-r="'+esc(r)+'">'+esc(r)+"</button>"}).join("")
  +"</div>"
  +'<label class="f"><span>退菜原因（必填，可手写）</span><textarea id="ret-reason" rows="2" placeholder="点上面常用原因，或直接写"></textarea></label>'
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn danger big" data-act="'+act+'" '+attrs+'>确认退菜</button></div>')}
/* split-gpt: doReturnDish 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function __fsc106387(__fsL106386){
if(!__fsL106386.t)return {__r:1,v:undefined};
__fsL106386.items=((__fsL106386.t.order||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)
  &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee}));
if(!__fsL106386.items.length){toast("本桌没有可退的菜");return {__r:1,v:undefined};}
__fsL106386.amt=(Math.round(__fsL106386.items.reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0)*100)/100);
__fsL106386.sentItems=(__fsL106386.items.filter(function(i){return i.status!=="new"}));
__fsL106386.newItems=(__fsL106386.items.filter(function(i){return i.status==="new"}));
}
function __fsc106388(__fsL106386){
if(!__fsL106386.sentItems.length&&__fsL106386.reason==null){
  showModal("<h2>整单删除待下单菜品</h2>"
   +'<p class="muted">共 '+__fsL106386.newItems.length+" 道待下单，"+money(__fsL106386.amt)
   +'。还没送厨，删了不打退菜单，确认整单删除吗？</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn danger big" data-act="return-all-new-do">确认整单删除</button></div>');
  return {__r:1,v:undefined};}
if(__fsL106386.sentItems.length&&__fsL106386.reason==null){returnReasonModal("整单退菜 · "+tableLabel(__fsL106386.t),
   "共"+__fsL106386.items.length+"道 "+money(__fsL106386.amt)+"（"+cartMixText(__fsL106386.items)
   +"）；待下单直接删除，已下单/已上菜退菜打退菜单；赠菜不在整单退菜里","return-all-reason-do","");return {__r:1,v:undefined};}
if(__fsL106386.reason==="__del__")__fsL106386.reason="";
__fsL106386.reason=String(__fsL106386.reason||"").trim();
__fsL106386.copies=(__fsL106386.sentItems.map(function(i){return Object.assign({},i,{status:"returned",returnReason:__fsL106386.reason,returnedQty:i.qty||0})}));
__fsL106386.items.forEach(function(i){
  if(i.status==="new")__fsL106386.t.order.splice(__fsL106386.t.order.indexOf(i),1);
  else{i.status="returned";i.returnReason=__fsL106386.reason;
   i.returnedQty=Math.round(((i.returnedQty||0)+(i.qty||0))*1000)/1000}});
log("整单退菜",tableLabel(__fsL106386.t)+" "+__fsL106386.items.map(function(i){return i.name+"x"+i.qty}).join("、")+" "+money(__fsL106386.amt)+(__fsL106386.reason?"（"+__fsL106386.reason+"）":""));
opLog(__fsL106386.t.waiter||"收银台（老板）",__fsL106386.t.waiter?"服务员":"老板","退菜",__fsL106386.t.name,__fsL106386.amt,
  "整单退菜 "+__fsL106386.items.map(function(i){return i.name+"x"+i.qty}).join("、")+(__fsL106386.reason?"（"+__fsL106386.reason+"）":""));
__fsL106386.msg=("已整单退菜 "+money(__fsL106386.amt));
}
function __fsc106389(__fsL106386){
if(__fsL106386.copies.length){__fsL106386.rtc=(ensureTicketCfg("return"));
  if(__fsL106386.rtc.enabled&&__fsL106386.rtc.autoPrint){__fsL106386.rj=(printStationTickets(__fsL106386.t,__fsL106386.copies,"return","退菜单",__fsL106386.reason?"退菜原因："+__fsL106386.reason:""));
   __fsL106386.msg=__fsL106386.rj&&__fsL106386.rj.printerName&&__fsL106386.rj.printerName!=="无打印机"?"已整单退菜，退菜单已送打印机（"+__fsL106386.rj.printerName+"）":"已整单退菜，退菜单没找到本区域打印机，已进补打队列"}
  else __fsL106386.msg="已整单退菜，退菜单自动打印已关闭，未出票"}
save();
render();
toast(__fsL106386.msg)
}
function doReturnAll(t,reason){var __fsL106386={__this:this,__args:arguments};__fsL106386.t=t;__fsL106386.reason=reason;var __hs=[__fsc106387,__fsc106388,__fsc106389];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106386);if(__o&&__o.__r)return __o.v}}
/* ---------- 批量设置：数量多的列表统一勾选批量改 ---------- */
function bulkBtn(kind){return '<button class="btn" data-act="bulk-open" data-id="'+kind+'">批量设置</button>'}
function bulkUniq(a){var o=[];(a||[]).forEach(function(x){if(x!=null&&x!==""&&o.indexOf(x)<0)o.push(x)});return o}
function bulkOpts(a){return bulkUniq(a).map(function(x){return Array.isArray(x)?x:[x,x]})}
