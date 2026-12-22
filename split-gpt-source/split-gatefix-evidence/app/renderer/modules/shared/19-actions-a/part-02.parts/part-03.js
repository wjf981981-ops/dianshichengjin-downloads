function grpInspectHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled",an=grpAnomalies(c,st);
 var items=["食品安全","前厅服务","后厨出品","卫生清洁","设备运行","库存效期","收银规范","会员活动执行"];
 var h='<div class="kpi"><div class="card"><div class="l">经营异动</div><div class="v">'+an.out.length+' 项</div><div class="s">退菜 '+money(an.ret)+" · 赠菜 "+money(an.gift)+" · 退单 "+an.voids+' 单</div></div>'
  +'<div class="card"><div class="l">巡检任务</div><div class="v">'+o.inspect.filter(function(x){return x.status!=="已完成"}).length+' 个待办</div></div>'
  +'<div class="card"><div class="l">门店健康</div><div class="v">'+(an.out.length?"需关注":"正常")+'</div><div class="s">人效/坪效/品效见集团报表诊断</div></div></div>';
 h+='<div class="card"><h3>异动预警</h3>'+(an.out.length?an.out.map(function(x){
   return '<div class="row" style="margin-bottom:10px"><span class="badge b-busy">'+esc(x[0])+'</span><span class="grow">'+esc(x[1])+'</span></div>'}).join("")
  :'<p class="muted">暂无超过阈值的异动</p>')
  +'<div class="row" style="flex-wrap:wrap"><label class="muted">退菜率% <input id="grp-al-ret" type="number" step="0.1" value="'+o.alert.returnRate+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">赠菜率% <input id="grp-al-gift" type="number" step="0.1" value="'+o.alert.giftRate+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">退单数 <input id="grp-al-void" type="number" value="'+o.alert.voidCount+'" style="width:80px"'+dis+'></label>'
  +'<label class="muted">到期提醒天 <input id="grp-al-exp" type="number" value="'+o.alert.expireDays+'" style="width:80px"'+dis+'></label>'
  +'<button class="btn pri" data-act="grp-alert-save"'+dis+'>保存阈值</button></div></div>';
 h+='<div class="card"><h3>新建巡检</h3><div class="row" style="flex-wrap:wrap">'
  +'<select id="grp-ins-store" aria-label="巡检门店"'+dis+'>'+c.own.map(function(x){return '<option value="'+x.id+'">'+esc(x.storeName)+'</option>'}).join("")+'</select>'
  +'<input id="grp-ins-name" placeholder="巡检名称，如：月度巡检" aria-label="巡检名称" class="grow"'+dis+'>'
  +'<input id="grp-ins-due" type="date" aria-label="整改期限"'+dis+'>'
  +'<button class="btn pri big" data-act="grp-inspect-create"'+dis+'>派发巡检</button></div>'
  +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'+items.map(function(i){
   return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-ins-item value="'+i+'" checked'+dis+'> '+i+'</label>'}).join("")+'</div></div>';
 h+='<div class="card"><h3>巡检与整改（'+o.inspect.length+'）</h3>'
  +(o.inspect.length?o.inspect.map(function(x){
   return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow">'+esc(x.storeName)+" · "+esc(x.name)+'</b>'
   +'<span class="badge '+(x.status==="已完成"?"b-free":x.status==="待整改"?"b-busy":"b-res")+'">'+esc(x.status)+'</span>'
   +'<span class="muted">期限 '+esc(x.due||"—")+" · "+esc(x.createdAt)+'</span></div>'
   +'<div class="muted" style="margin:8px 0">'+(x.items||[]).map(esc).join("、")+(x.note?" · 整改："+esc(x.note):"")+'</div>'
   +(x.status!=="已完成"?'<div class="row"><input id="grp-ins-note-'+x.id+'" placeholder="整改说明" aria-label="整改说明" class="grow"'+dis+'>'
     +'<button class="btn" data-act="grp-inspect-rectify" data-id="'+x.id+'"'+dis+'>提交整改</button>'
     +'<button class="btn pri" data-act="grp-inspect-done" data-id="'+x.id+'"'+dis+'>验收完成</button></div>':"")
   +'</div>'}).join(""):'<p class="muted">暂无巡检任务</p>')+'</div>';
 return h}
function grpSettleRev(mon,storeId){
 var end=mon+"-31",cap=today()<end?today():end,has=false,rev=0;
 (S.bills||[]).forEach(function(b){
  var sid=b.storeId||S.currentStoreId;
  if(sid!==storeId||b.voided)return;
  var d=billBizDate(b);if(d<mon+"-01"||d>cap)return;
  has=true;rev+=b.paid||0});
 return (storeId===S.currentStoreId||has)?Math.round(rev*100)/100:null}
function grpCrossClear(mon){
 var byId={};(S.members||[]).forEach(function(m){byId[m.id]=m});
 var per={};function slot(id){return per[id]=per[id]||
   {principalIn:0,principalOut:0,couponIn:0,couponOut:0,giftBear:0}}
 var end=mon+"-31",cap=today()<end?today():end;
 (S.bills||[]).forEach(function(b){
  if(b.voided||!b.memberId)return;
  var d=billBizDate(b);if(d<mon+"-01"||d>cap)return;
  var mem=byId[b.memberId],home=mem&&mem.storeId,used=b.storeId||S.currentStoreId;
  if(!home||home===used)return;
  var principal=Math.max(0,(b.balUsed||0)-(b.giftUsed||0));
  slot(used).principalIn+=principal;slot(home).principalOut+=principal;
  slot(used).couponIn+=b.memberCouponAmt||0;
  slot(home).couponOut+=b.memberCouponAmt||0;
  slot(home).giftBear+=b.giftUsed||0});
 Object.keys(per).forEach(function(k){var p=per[k];
  ["principalIn","principalOut","couponIn","couponOut","giftBear"].forEach(function(f){
   p[f]=Math.round(p[f]*100)/100})});
 return per}
function grpSettleHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled";
 var h='<div class="card"><h3>分账规则</h3><div class="row" style="flex-wrap:wrap">'
  +'<label class="muted">品牌使用费% <input id="grp-set-brand" type="number" step="0.1" value="'+o.settle.brandRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">供应链服务费（按营收%） <input id="grp-set-supply" type="number" step="0.1" value="'+o.settle.supplyRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">利润分成（按营收%） <input id="grp-set-profit" type="number" step="0.1" value="'+o.settle.profitRate+'" style="width:90px"'+dis+'></label>'
  +'<label class="muted">审批线 <input id="grp-set-approve" type="number" value="'+o.settle.approveAmt+'" style="width:110px"'+dis+'></label>'
  +'<button class="btn pri" data-act="grp-settle-save"'+dis+'>保存规则</button>'
  +'<button class="btn pri big" data-act="grp-settle-gen"'+dis+'>生成本月结算单</button></div>'
  +'<p class="muted">只生成结算单和审批记录；真转账走商家自己的银行/支付账户，本系统不代收代付。营收＝本月至今实收（不含未来日期）；跨店清分只含本机账单可算部分，对方店数据待同步，未到账。</p></div>';
 h+='<div class="card"><h3>结算单（'+o.settlements.length+'）</h3>'
  +(function(){var _mon=today().slice(0,7);
    var _pend=c.own.filter(function(x){return grpSettleRev(_mon,x.id)===null});
    return _pend.length?'<p class="muted">待同步（本机无该店账单，不生成结算单）：'
     +_pend.map(function(x){return esc(x.storeName)}).join("、")+'</p>':""})()
  +(o.settlements.length?'<table><tr><th>月份</th><th>门店</th><th>营收</th><th>品牌费</th><th>供应链服务费</th><th>利润分成</th><th>跨店清分（净）</th><th>赠送承担</th><th>应结</th><th>状态</th><th>操作</th></tr>'
   +o.settlements.map(function(x){return '<tr><td>'+esc(x.month)+'</td><td><b>'+esc(x.storeName)+'</b></td><td class="money">'+money(x.rev)
    +'</td><td class="money">'+money(x.brand)+'</td><td class="money">'+money(x.supply)+'</td><td class="money">'+money(x.profit)
    +'</td><td class="money">'+money(x.crossNet||0)+'</td><td class="money">'+money(x.giftBear||0)
    +'</td><td class="money">'+money(x.total)+'</td><td>'+esc(x.status)
    +(x.recalcAt?'<div class="muted">重算 '+esc(x.recalcAt)+'</div>':"")+'</td><td>'
    +(x.status==="待审批"?'<button class="btn" data-act="grp-settle-approve" data-id="'+x.id+'"'+dis+'>审批</button>':"")
    +(x.status==="待付款"?'<button class="btn pri" data-act="grp-settle-pay" data-id="'+x.id+'"'+dis+'>记已付</button>':"")
    +((x.status==="待审批"||x.status==="待付款")?'<button class="btn danger" data-act="grp-settle-void" data-id="'+x.id+'"'+dis+'>作废</button>':"")
    +'</td></tr>'}).join("")+'</table>'
   :'<p class="muted">暂无结算单，点上面生成本月结算单</p>')+'</div>';
 return h}
function grpAccountHtml(c,st){
 if(!c.logged){
  var h='<div class="card" data-keep-visible="1" style="max-width:640px"><h3>集团账号登录</h3>'
   +'<p class="muted">首次登录请自设密码（至少 6 位）</p>'
   +'<div class="cols"><label class="f"><span>集团账号手机号</span>'
   +'<input id="grp-login-phone" type="tel" placeholder="手机号" aria-label="集团账号手机号" value=""></label>'
   +'<label class="f"><span>密码</span>'
   +'<input id="grp-login-pass" type="password" placeholder="密码" aria-label="集团账号密码"></label></div>'
   +'<div class="row"><button class="btn pri big" data-act="group-login">登录集团管理</button></div></div>'
   +'<div class="card" data-keep-visible="1" style="max-width:640px"><h3>还没有账号？申请开通</h3>'
   +'<div class="row"><button class="btn pri big" data-act="apply-open" data-t="group">申请开通集团账号</button>'
   +'<button class="btn big" data-act="apply-open" data-t="store">申请单独门店账号</button></div></div>'
   +'<div class="card" data-keep-visible="1" style="max-width:640px"><h3>云端账号（可选）</h3>'+cloudLoginHtml()+'</div>';
  return h}
 var h=cloudLoginHtml();
 var g=c.g;
 h+='<div class="card"><h3>集团账号</h3>'
  +'<p class="muted">'+esc(g.name)+' · 联系人 '+esc(g.contact||"—")
  +' · 账号手机 '+esc(maskPhone(g.phone))+' · 状态 '
  +(g.status==="active"?"正常":"已停用")+' · 到期 '+esc(g.expire||"—")
  +' · 旗下 '+c.own.length+' 家门店</p>'
  +'<div class="cols"><label class="f"><span>联系人</span>'
  +'<input id="grp-contact-edit" value="'+esc(g.contact||"")+'" aria-label="集团联系人"></label>'
  +'<label class="f"><span>修改密码</span>'
  +'<input id="grp-pass-edit" type="password" placeholder="新密码" aria-label="修改集团密码"></label></div>'
  +'<div class="row"><button class="btn pri" data-act="group-profile-save">保存集团资料</button>'
  +'<button class="btn danger" data-act="account-logout">退出集团账号</button></div></div>';
 h+='<div class="card"><h3>集团统一设置（勾选适用门店）</h3>'
    +GRP_SYNC_DEFS.map(function(o){return grpSyncPickerHtml(c,o[0])}).join("")
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="group-sync-save">保存集团统一设置</button></div></div>';
 return h}

var peopleTab="archive";
var PEOPLE_CATS=[["员工档案",[["archive","员工档案"]]],
 ["账号权限",[["roles","角色权限"]]],
 ["排班考勤",[["shift","排班"],["attend","考勤打卡"],["approve","请假审批"]]],
 ["提成工资",[["pay","提成工资"]]],
 ["操作记录",[["ops","操作记录"]]],
 ["人员报表",[["report","人员报表"]]],
 ["设置",[["set","人员设置"]]]];
function vPeople(){
 var c=grpCtx(),st=grpStats();
 var h='<div class="hero hero-row" style="margin-bottom:14px"><div class="h-store">人员</div></div>';
 h+='<div class="mod-layout">'+catRailHtml("people",PEOPLE_CATS,peopleTab,"people-tab")+'<div class="mod-main">';
 if(peopleTab==="roles")h+=staffRolesHtml();
 else if(peopleTab==="shift")h+=cxShiftHtml();
 else if(peopleTab==="attend")h+=cxAttendHtml();
 else if(peopleTab==="approve")h+=cxApproveHtml();
 else if(peopleTab==="pay"){
  h+='<div class="card"><h3>提成工资</h3>'
   +repSectionHtml("staff","提成工资",["服务员综合报表","服务员绩效","收银绩效"])
   +'<div class="row"><button class="btn big" data-act="go" data-v="finance">财务日结交班</button></div></div>'}
 else if(peopleTab==="ops"){
  var ops=(typeof ensureAccountOps==="function")?ensureAccountOps().slice(0,50):[];
  h+='<div class="card"><h3>操作记录</h3>'
   +(ops.length?'<table><tr><th>时间</th><th>人员</th><th>操作</th><th>详情</th></tr>'
     +ops.map(function(o){return "<tr><td>"+esc((o.date?o.date+" ":"")+(o.time||""))+"</td><td><b>"+esc(o.person||"")
       +"</b></td><td>"+esc(o.type||"")+"</td><td>"+esc(o.detail||"")+"</td></tr>"}).join("")+"</table>"
     :'<p class="muted">暂无操作记录</p>')+'</div>'}
 else if(peopleTab==="report")
  h+=repSectionHtml("staff","人员报表",["考勤报表","交班记录","操作日志"]);
 else if(peopleTab==="set")
  h+='<div class="card"><h3>人员设置</h3><div class="row">'
   +'<button class="btn big" data-act="people-tab" data-v="archive">员工档案与账号</button>'
   +'<button class="btn big" data-act="people-tab" data-v="roles">角色权限</button>'
   +'<button class="btn big" data-act="go" data-v="security">安全防护</button></div></div>';
 else h+=grpPeopleHtml(c,st);
 return h+"</div></div>"}
