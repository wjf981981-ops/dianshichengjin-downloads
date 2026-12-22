/* split-deep2: modules/members/13-members.js 第699-1480行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function __fsc104375(__fsL104374){
__fsL104374.chip=function chip(v){
  var on=__fsL104374.tx===v;
  return '<button data-act="mem-detail-tx" data-id="'+__fsL104374.id+'" data-v="'+v
   +'" style="padding:8px 16px;border-radius:999px;cursor:pointer;font-size:15px;'
   +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")
   +';background:'+(on?"#d9b96f":"transparent")
   +';color:'+(on?"#1a1408":"inherit")+'">'+v+"</button>"};
}
function __fsp104427(__fsL104374){return ("<h2>会员详情 · "+esc(__fsL104374.md.name)+"</h2>"
  +'<div class="info-grid">'
  +'<div><div class="l">等级</div><div class="v">'+esc(__fsL104374.md.level)+"</div></div>"
  +'<div><div class="l">本金余额</div><div class="v">'+money(__fsL104374.md.balance-(__fsL104374.md.giftBalance||0))+"</div></div>"
  +'<div><div class="l">赠送余额</div><div class="v">'+money(__fsL104374.md.giftBalance||0)+"</div></div>"
  +'<div><div class="l">积分</div><div class="v">'+__fsL104374.md.points+"</div></div>"
  +'<div><div class="l">累计消费</div><div class="v">'+money(memberSpentBills(__fsL104374.md))+"</div></div>"
  +'<div><div class="l">消费单数</div><div class="v">'+__fsL104374.mbills.length+" 单</div></div>"
  +'<div><div class="l">会员卡号</div><div class="v" style="font-size:14px">'+esc(__fsL104374.md.cardNo)+"</div></div>"
  +'<div><div class="l">卡状态</div><div class="v">'+esc(__fsL104374.md.cardStatus)+"</div></div>"
  +'<div><div class="l">性别</div><div class="v">'+esc(__fsL104374.md.gender||"—")+"</div></div>"
  +'<div><div class="l">开卡费</div><div class="v">'+money(__fsL104374.md.cardFee||0)+(__fsL104374.md.cardFeeMethod?" · "+esc(__fsL104374.md.cardFeeMethod):"")+"</div></div>"
  +'<div><div class="l">地址</div><div class="v" style="font-size:14px">'+esc(__fsL104374.md.address||"—")+"</div></div>"
  +'<div><div class="l">备注</div><div class="v" style="font-size:14px">'+esc(__fsL104374.md.note||"—")+"</div></div></div>"
  +'<div class="cols"><label class="f"><span>姓名</span><input id="md-name" value="'+esc(__fsL104374.md.name)+'"></label>'
  +'<label class="f"><span>手机号</span><input id="md-phone" value="'+esc(__fsL104374.md.phone)+'"></label>'
  +'<label class="f"><span>性别</span><select id="md-gender" aria-label="性别">'
  +["男","女"].map(function(g){return '<option'+(__fsL104374.md.gender===g?" selected":"")+">"+g+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>生日</span><input id="md-birthday" type="date" value="'
  +(__fsL104374.md.birthday&&__fsL104374.md.birthday.length>5?esc(__fsL104374.md.birthday):"")+'"></label>'
  +'<label class="f"><span>等级</span><select id="md-level">'
  +memberLevelsSorted().map(function(l){
    return '<option'+(l.name===__fsL104374.md.level?" selected":"")+">"+esc(l.name)+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>会员价分组</span><select id="md-mpgroup" aria-label="会员价分组">'+mpGroupOptions(__fsL104374.md.mpGroupId||"")+'</select></label>'
  +pickChecks("md-tags","标签",tagPickOpts().slice(1).map(function(o){return o[0]}),(__fsL104374.md.tags||[]).join(","),true)
  +'<label class="f"><span>卡类型</span><select id="md-cardtype">'
  +["个人卡","家庭卡","企业卡"].map(function(t){
    return '<option'+(__fsL104374.md.cardType===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>企业/家庭名称</span><input id="md-company" value="'
  +esc(__fsL104374.md.company||"")+'"></label>'
  +pickChecks("md-family","副卡（选会员）",(S.members||[]).filter(function(m){return m.id!==__fsL104374.md.id}).map(function(m){return [m.phone,m.name+" "+m.phone]}),(__fsL104374.md.familyPhones||[]).join(","),true)
  +'<label class="f"><span>黑名单原因</span><input id="md-black-reason" value="')}
function __fsp104428(__fsL104374){return (esc(__fsL104374.md.blackReason||""))}
function __fsp104426(__fsL104374){return ((__fsp104427(__fsL104374) + __fsp104428(__fsL104374)))}
function __fsp104425(__fsL104374){return ((__fsp104426(__fsL104374) + ('" placeholder="拉黑时填"></label>')))}
function __fsp104424(__fsL104374){return ((__fsp104425(__fsL104374) + ('<label class="f"><span>地址</span><input id="md-address" value="')))}
function __fsp104429(__fsL104374){return (esc(__fsL104374.md.address||""))}
function __fsp104423(__fsL104374){return ((__fsp104424(__fsL104374) + __fsp104429(__fsL104374)))}
function __fsp104422(__fsL104374){return ((__fsp104423(__fsL104374) + ('" placeholder="地址（可不填）"></label>')))}
function __fsp104421(__fsL104374){return ((__fsp104422(__fsL104374) + ('<label class="f"><span>备注</span><input id="md-note" value="')))}
function __fsp104430(__fsL104374){return (esc(__fsL104374.md.note||""))}
function __fsp104420(__fsL104374){return ((__fsp104421(__fsL104374) + __fsp104430(__fsL104374)))}
function __fsp104419(__fsL104374){return ((__fsp104420(__fsL104374) + ('" placeholder="备注（可不填）"></label>')))}
function __fsp104418(__fsL104374){return ((__fsp104419(__fsL104374) + ('</div>')))}
function __fsp104417(__fsL104374){return ((__fsp104418(__fsL104374) + ('<p class="muted">渠道 ')))}
function __fsp104431(__fsL104374){return (esc(__fsL104374.md.source||"—"))}
function __fsp104416(__fsL104374){return ((__fsp104417(__fsL104374) + __fsp104431(__fsL104374)))}
function __fsp104415(__fsL104374){return ((__fsp104416(__fsL104374) + (" · 人群 ")))}
function __fsp104414(__fsL104374){return ((__fsp104415(__fsL104374) + (esc(memSegment(__fsL104374.md)))))}
function __fsp104413(__fsL104374){return ((__fsp104414(__fsL104374) + (" · 标签 ")))}
function __fsp104432(__fsL104374){return (esc(memAutoTags(__fsL104374.md).join("、")||"—"))}
function __fsp104412(__fsL104374){return ((__fsp104413(__fsL104374) + __fsp104432(__fsL104374)))}
function __fsp104411(__fsL104374){return ((__fsp104412(__fsL104374) + (__fsL104374.md.levelExpireAt?" · 等级到期 "+esc(__fsL104374.md.levelExpireAt):"")))}
function __fsp104410(__fsL104374){return ((__fsp104411(__fsL104374) + (__fsL104374.md.pointsExpireAt?" · 积分到期 "+esc(__fsL104374.md.pointsExpireAt):"")))}
function __fsp104409(__fsL104374){return ((__fsp104410(__fsL104374) + (__fsL104374.md.blacklist?" · <b>黑名单中</b>":"")))}
function __fsp104408(__fsL104374){return ((__fsp104409(__fsL104374) + ("</p>")))}
function __fsp104433(__fsL104374){return ((__fsL104374.md.pointsBatches||[]).filter(function(b){return +b.remain>0}).length
   ?'<p class="muted" id="points-batches">积分批次：'
    +(__fsL104374.md.pointsBatches||[]).filter(function(b){return +b.remain>0})
     .map(function(b){return b.remain+"分（"+esc(b.earnedAt||"历史")
      +"得，"+(b.expireAt?esc(b.expireAt)+"到期":"长期")+"）"}).join(" · ")
    +"</p>":"")}
function __fsp104407(__fsL104374){return ((__fsp104408(__fsL104374) + __fsp104433(__fsL104374)))}
function __fsp104406(__fsL104374){return ((__fsp104407(__fsL104374) + ('<div class="row"><button class="btn pri" data-act="member-detail-save" data-id="')))}
function __fsp104405(__fsL104374){return ((__fsp104406(__fsL104374) + (__fsL104374.id)))}
function __fsp104404(__fsL104374){return ((__fsp104405(__fsL104374) + ('">保存资料</button>')))}
function __fsp104403(__fsL104374){return ((__fsp104404(__fsL104374) + (__fsL104374.md.blacklist
    ?'<button class="btn" data-act="member-blacklist" data-id="'+__fsL104374.id+'" data-v="0">移出黑名单</button>'
    :'<button class="btn danger" data-act="member-blacklist" data-id="'+__fsL104374.id+'" data-v="1">加入黑名单</button>')))}
function __fsp104402(__fsL104374){return ((__fsp104403(__fsL104374) + ('<button class="btn" data-act="member-card" data-id="')))}
function __fsp104401(__fsL104374){return ((__fsp104402(__fsL104374) + (__fsL104374.id)))}
function __fsp104400(__fsL104374){return ((__fsp104401(__fsL104374) + ('">会员卡</button>')))}
function __fsp104399(__fsL104374){return ((__fsp104400(__fsL104374) + ('<button class="btn" data-act="member-recharge" title="储值 Ctrl+Shift+C" data-id="')))}
function __fsp104398(__fsL104374){return ((__fsp104399(__fsL104374) + (__fsL104374.id)))}
function __fsp104397(__fsL104374){return ((__fsp104398(__fsL104374) + ('">储值</button>')))}
function __fsp104396(__fsL104374){return ((__fsp104397(__fsL104374) + ('<button class="btn" data-act="member-balance-adjust" data-id="')))}
function __fsp104395(__fsL104374){return ((__fsp104396(__fsL104374) + (__fsL104374.id)))}
function __fsp104394(__fsL104374){return ((__fsp104395(__fsL104374) + ('">调整储值金额</button>')))}
function __fsp104393(__fsL104374){return ((__fsp104394(__fsL104374) + ('<button class="btn" data-act="member-points-adjust" data-id="')))}
function __fsp104392(__fsL104374){return ((__fsp104393(__fsL104374) + (__fsL104374.id)))}
function __fsp104391(__fsL104374){return ((__fsp104392(__fsL104374) + ('">积分增减</button>')))}
function __fsp104390(__fsL104374){return ((__fsp104391(__fsL104374) + ('<button class="btn" data-act="member-points" data-id="')))}
function __fsp104389(__fsL104374){return ((__fsp104390(__fsL104374) + (__fsL104374.id)))}
function __fsp104388(__fsL104374){return ((__fsp104389(__fsL104374) + ('">积分兑换</button>')))}
function __fsp104387(__fsL104374){return ((__fsp104388(__fsL104374) + ('<button class="btn" data-act="member-coupon-one" data-id="')))}
function __fsp104386(__fsL104374){return ((__fsp104387(__fsL104374) + (__fsL104374.id)))}
function __fsp104385(__fsL104374){return ((__fsp104386(__fsL104374) + ('">发券</button>')))}
function __fsp104384(__fsL104374){return ((__fsp104385(__fsL104374) + ('<button class="btn" data-act="member-sms-one" data-id="')))}
function __fsp104383(__fsL104374){return ((__fsp104384(__fsL104374) + (__fsL104374.id)))}
function __fsp104382(__fsL104374){return ((__fsp104383(__fsL104374) + ('">发短信</button>')))}
function __fsp104381(__fsL104374){return ((__fsp104382(__fsL104374) + ('<button class="btn danger" data-act="member-del" data-id="')))}
function __fsp104380(__fsL104374){return ((__fsp104381(__fsL104374) + (__fsL104374.id)))}
function __fsp104379(__fsL104374){return ((__fsp104380(__fsL104374) + ('">删除会员</button>')))}
function __fsp104378(__fsL104374){return ((__fsp104379(__fsL104374) + ('<h3 style="margin:22px 0 10px">交易记录</h3>')))}
function __fsp104377(__fsL104374){return ((__fsp104378(__fsL104374) + ('<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">')))}
function __fsp104376(__fsL104374){return ((__fsp104377(__fsL104374) + (["全部","消费账单","储值流水","积分流水","券核销"].map(__fsL104374.chip).join(""))))}
function __fsc104434(__fsL104374){
ensureMemberCfg();
__fsL104374.md=(memberById(__fsL104374.id));
if(!__fsL104374.md)return {__r:1,v:undefined};
__fsL104374.tx=(memDetailTx||"全部");
__fsL104374.allLed=(allMemberLedger()
  .filter(function(x){return memberOwnsLedger(__fsL104374.md,x)}));
__fsL104374.mbills=(S.bills.filter(function(b){
  return memberOwnsBill(__fsL104374.md,b)&&!b.voided})
  .sort(function(a,b){return (b.date+b.time)<(a.date+a.time)?-1:1}));
__fsL104374.balLed=(__fsL104374.allLed.filter(function(x){
  return (x.amount||0)!==0
   &&["储值","储值赠送","储值消费","储值调整","储值充值","退款退余额",
     "积分兑换","活动赠余额","开卡礼余额","入会赠送","储值返现",
     "储值助力返现","储值分销","礼品卡","权益卡退款","导入开卡",
     "会员导入","余额调整"].indexOf(x.type)>=0}));
__fsL104374.ptsLed=(__fsL104374.allLed.filter(function(x){return (x.points||0)!==0}));
__fsL104374.couponLed=(__fsL104374.allLed.filter(function(x){
  return ["用券","权益卡核销","退券","发券"].indexOf(x.type)>=0}));
__fsL104374.h=((__fsp104376(__fsL104374) + ("</div>")));
}
function __fsc104435(__fsL104374){
if(__fsL104374.tx==="全部"||__fsL104374.tx==="消费账单"){
  __fsL104374.h+='<h3 style="margin:16px 0 8px">消费账单（'+__fsL104374.mbills.length+' 单 · '
   +money(__fsL104374.mbills.reduce(function(a,b){return a+(b.paid||0)},0))+'）</h3>'
   +(__fsL104374.mbills.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>日期</th><th>单号</th><th>桌台</th><th>金额</th><th>支付方式</th>"
     +"<th>优惠抵扣</th><th>储值抵扣</th></tr>"
     +__fsL104374.mbills.slice(0,100).map(function(b){
       return "<tr><td>"+esc(b.date)+" "+esc(b.time||"")+"</td><td>"+esc(b.id)
        +"</td><td>"+esc(b.label||"")+"</td><td>"+money(b.paid)
        +"</td><td>"+esc(b.method||"")+"</td><td>"
        +money((b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.discAmt||0))
        +"</td><td>"+money(b.balUsed||0)+"</td></tr>"}).join("")
     +"</table></div>"
     +(__fsL104374.mbills.length>100?'<p class="muted">只显示最近100单。</p>':"")
     :'<p class="muted">暂无消费账单</p>')}
}
function __fsc104436(__fsL104374){
if(__fsL104374.tx==="全部"||__fsL104374.tx==="储值流水"){
  __fsL104374.h+='<h3 style="margin:16px 0 8px">储值流水（'+__fsL104374.balLed.length+' 条）</h3>'
   +(__fsL104374.balLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>金额</th><th>余额</th><th>说明</th></tr>"
     +__fsL104374.balLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +((x.amount>0?"+":"")+money(x.amount))+"</td><td>"
        +(x.balanceAfter==null?"—":money(x.balanceAfter))+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     +(__fsL104374.balLed.length>100?'<p class="muted">只显示最近100条。</p>':"")
     :'<p class="muted">暂无储值流水</p>')}
if(__fsL104374.tx==="全部"||__fsL104374.tx==="积分流水"){
  __fsL104374.h+='<h3 style="margin:16px 0 8px">积分流水（'+__fsL104374.ptsLed.length+' 条）</h3>'
   +(__fsL104374.ptsLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>积分</th><th>积分余额</th><th>说明</th></tr>"
     +__fsL104374.ptsLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +((x.points>0?"+":"")+x.points)+"</td><td>"
        +(x.pointsAfter==null?"—":x.pointsAfter)+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     +(__fsL104374.ptsLed.length>100?'<p class="muted">只显示最近100条。</p>':"")
     :'<p class="muted">暂无积分流水</p>')}
}
function __fsc104437(__fsL104374){
if(__fsL104374.tx==="全部"||__fsL104374.tx==="券核销"){
  __fsL104374.usedCoupons=((__fsL104374.md.coupons||[]).filter(function(c){return c.used}));
  __fsL104374.h+='<h3 style="margin:16px 0 8px">券核销（'+__fsL104374.couponLed.length+' 条）</h3>'
   +(__fsL104374.couponLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>抵扣金额</th><th>说明</th></tr>"
     +__fsL104374.couponLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +(x.amount?money(Math.abs(x.amount)):"—")+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     :'<p class="muted">暂无券核销记录</p>')
   +'<h3 style="margin:16px 0 8px">他的优惠券（已用 '+__fsL104374.usedCoupons.length
   +' 张 · 未用 '+((__fsL104374.md.coupons||[]).length-__fsL104374.usedCoupons.length)+' 张）</h3>'
   +((__fsL104374.md.coupons||[]).length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>券名</th><th>类型</th><th>门槛</th><th>抵扣</th><th>状态</th>"
     +"<th>发放</th><th>到期</th><th>来源</th></tr>"
     +__fsL104374.md.coupons.map(function(c){
       return "<tr><td>"+esc(c.name)+"</td><td>"+esc(c.type||"满减券")
        +"</td><td>"+(c.threshold?"满"+c.threshold:"无门槛")+"</td><td>"
        +money(c.amount)+"</td><td>"
        +(c.used?"已用 "+esc(String(c.usedAt||"").slice(0,10))
          :(c.expireAt&&c.expireAt<localToday()?"已过期":"未用"))
        +"</td><td>"+esc(String(c.issuedAt||"").slice(0,10))+"</td><td>"
        +esc(c.expireAt||"")+"</td><td>"+esc(c.source||"")+"</td></tr>"}).join("")
     +"</table></div>"
     :'<p class="muted">暂无优惠券</p>')}
__fsL104374.h+='<div class="foot"><button class="btn" data-act="close">关闭</button></div>';
showModal(__fsL104374.h,true)
}
function showMemberDetail(id){var __fsL104374={__this:this,__args:arguments};__fsL104374.id=id;var __hs=[__fsc104375,__fsc104434,__fsc104435,__fsc104436,__fsc104437];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104374);if(__o&&__o.__r)return __o.v}}
function birthdayQueryDate(){return window._bdayDate||localToday()}
function birthdayMembersOn(dateStr){var md=String(dateStr||localToday()).slice(-5);
 return S.members.filter(function(m){return m.birthday&&String(m.birthday).slice(-5)===md})
  .sort(function(a,b){return String(a.name)<String(b.name)?-1:1})}
function memberBirthdaySmsHtml(){
 ensureMemberCfg();
 var qd=birthdayQueryDate();
 var soon=birthdayMembersOn(qd).map(function(m){return{m:m,d:birthdayInDays(m)}});
 var lvNames=["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}));
 var h='<div class="cols"><div class="card" id="memberBirthday" style="border:1.5px solid var(--primary)">'
  +'<h3 style="font-size:19px">生日会员</h3>'
  +'<div class="row" style="margin:10px 0;flex-wrap:wrap;gap:8px;align-items:center">'
  +'<label class="f" style="margin:0"><span>生日日期</span>'
  +'<input id="bday-date" type="date" value="'+esc(qd)+'" aria-label="生日日期"></label>'
  +'<button class="btn pri" data-act="birthday-search">查询</button>'
  +'<button class="btn" data-act="birthday-today">今天</button>'
  +'<button class="btn" data-act="birthday-export">导出</button>'
  +'<button class="btn" data-act="birthday-print">打印</button>'
  +'<span class="muted">'+esc(qd)+' · 共 '+soon.length+' 人</span></div>'
  +(soon.length?soon.map(function(x){var m=x.m;
    return '<div class="mp-row"><div class="mp-main"><b>'+esc(m.name)+'</b> '
     +'<span class="badge b-res">'+esc(m.level)+'</span>'
     +'<div class="muted">生日 '+esc(String(m.birthday).slice(-5))+" · "
     +(qd===localToday()?"就是今天":esc(qd))+" · "+esc(maskPhone(m.phone))+"</div></div>"
     +'<button class="btn" data-act="birthday-coupon" data-id="'+m.id+'">发生日券</button>'
     +'<button class="btn" data-act="member-sms-one" data-id="'+m.id+'">发短信</button></div>'}).join("")
   :'<p class="muted">'+esc(qd)+' 没有生日会员</p>')
  +'<div class="row" style="margin-top:12px"><button class="btn pri" data-act="birthday-coupon-all">发生日券</button>'
  +'<button class="btn" data-act="birthday-sms-all">群发短信</button></div></div>';
 h+='<div class="card" id="memberSms" style="border:1.5px solid var(--primary)">'
  +'<h3 style="font-size:19px">会员短信</h3>'
  +'<div class="mp-form" style="margin-top:0">'
  +'<label class="f"><span>短信模板</span><select id="sms-tpl">'
  +'<option value="活动通知">活动通知</option><option value="生日祝福">生日祝福</option>'
  +'<option value="储值提醒">储值提醒</option><option value="积分提醒">积分提醒</option>'
  +'<option value="自定义">自定义</option></select></label>'
  +'<label class="f"><span>发送对象</span><select id="sms-target">'
  +lvNames.map(function(t){return "<option>"+esc(t)+"</option>"}).join("")
  +'<option>本月生日会员</option></select></label>'
  +'<label class="f"><span>添加手机号</span><span style="display:flex;gap:6px">'
  +'<input id="sms-add-phone" inputmode="tel" placeholder="输入手机号，多个用空格分开" style="flex:1;min-width:0">'
  +'<button class="btn" data-act="sms-phone-add">添加</button></span></label>'
  +'<label class="f wide"><span>短信内容</span>'
  +'<textarea id="sms-text" rows="3">{姓名} {店名} 会员活动：双倍积分、充500送50</textarea></label>'
  +"</div>"
  +(_smsExtraPhones.length?'<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px"><span class="muted">已添加 '+_smsExtraPhones.length+' 个号码：</span>'
   +_smsExtraPhones.map(function(ph){return '<span class="badge b-res" style="font-size:14px;padding:6px 10px">'+esc(ph)
     +' <button class="btn" style="padding:0 6px;min-height:0" data-act="sms-phone-del" data-v="'+esc(ph)+'">✕</button></span>'}).join("")+"</div>":"")
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="member-sms-send">发送短信</button>'
  +'<span class="muted">已进入发送队列 '+S.smsQueue.length+' 条</span></div>'
  +smsRecordsHtml()
  +"</div></div>";
 return h;
}
/* ---------- 通用导入：会员/菜品/库存共用（CSV/TSV/Excel xlsx，字段对应+预览+重复处理） ---------- */
var IMP_DEFS={
 member:{title:"会员导入",tpl:["name","phone","level","balance","giftBalance","points","joinedAt","cardNo"],fields:[
  ["name","姓名",["姓名","name","会员姓名"]],
  ["phone","手机号",["手机号","电话","手机","phone","联系电话"]],
  ["level","等级",["等级","level","会员等级"]],
  ["balance","储值余额",["储值余额","余额","balance","储值"]],
  ["points","积分",["积分","points"]],
  ["totalSpent","累计消费",["累计消费","totalSpent","消费总额"]],
  ["birthday","生日",["生日","birthday","出生日期"]],
  ["cardNo","会员卡号",["会员卡号","卡号","cardNo"]],
  ["tags","标签",["标签","tags","会员标签"]],
  ["company","企业/家庭名称",["企业/家庭名称","企业名称","公司","company"]],
  ["cardType","卡类型",["卡类型","cardType"]],
  ["gender","性别",["性别","gender","sex"]],
  ["joinedAt","开卡时间",["开卡时间","开卡日期","joinedAt","入会日期","入会时间","注册日期","注册时间"]],
  ["source","来源渠道",["来源渠道","来源","source","渠道","开卡渠道"]],
  ["storeName","所属门店",["所属门店","门店","storeName","门店名称"]],
  ["giftBalance","赠送余额",["赠送余额","giftBalance","赠送金额"]],
  ["growth","成长值",["成长值","growth"]],
  ["cardStatus","卡状态",["卡状态","cardStatus","状态"]],
  ["levelExpireAt","会员到期日",["会员到期日","到期日","levelExpireAt","等级到期日","有效期至"]],
  ["note","备注",["备注","note","remark"]],
  ["address","地址",["地址","address","住址"]]],
  dup:[["skip","重复手机号：跳过（默认）"],
   ["update","重复手机号：更新姓名/等级/生日，不动余额积分"],
   ["overwrite","重复手机号：更新并覆盖余额/积分/累计消费"],
   ["add","重复手机号：余额/积分累加"]]},
 dish:{title:"菜品导入",fields:[
  ["name","菜名（必填）",["菜名","名称","name","菜品名"]],
  ["cat","分类",["分类","cat","类别","菜品分类"]],
  ["price","价格",["价格","price","售价"]],
  ["memberPrice","会员价",["会员价","memberPrice","member"]],
  ["specSmall","小份价",["小份价","小份","specSmall"]],
  ["specMid","中份价",["中份价","中份","specMid"]],
  ["specLarge","大份价",["大份价","大份","specLarge"]],
  ["taste","口味",["口味","taste"]],
  ["method","做法",["做法","method"]],
  ["status","状态",["状态","status","上下架"]],
  ["unit","单位",["单位","unit"]],
  ["cost","成本价",["成本价","cost","成本"]],
  ["station","档口",["档口","station"]],
  ["barcode","条码",["条码","barcode","PLU"]]],
  dup:[["skip","同名菜品：跳过（默认）"],
   ["update","同名菜品：更新已有菜品"],
   ["new","同名菜品：也新增一道"]]},
 stock:{title:"库存导入",fields:[
  ["name","原料（必填）",["原料","原料名称","原料名","名称","物料","物料名称","商品名称","name"]],
  ["cat","分类",["分类","cat","类别","三级分类"]],
  ["cat1","一级分类",["一级分类","cat1"]],
  ["cat2","二级分类",["二级分类","cat2"]],
  ["cat3","三级分类小类",["三级分类小类","小类","cat3"]],
  ["unit","单位",["单位","unit"]],
  ["warehouse","仓库",["仓库","warehouse"]],
  ["qty","数量",["数量","库存","qty","库存数量"]],
  ["cost","成本价",["成本价","cost","进价","单价"]],
  ["supplier","供应商",["供应商","supplier"]],
  ["expire","批次效期",["批次效期","效期","到期","到期日","expire","保质期至"]],
  ["warn","安全库存",["安全库存","预警线","warn","最低库存"]],
  ["location","库位",["库位","位置","location"]],
  ["barcode","条码",["条码","barcode"]],
  ["maxQty","库存上限",["库存上限","上限","maxQty"]],
  ["buyUnit","采购单位",["采购单位","buyUnit"]],
  ["buyRate","采购换算",["采购换算","换算","buyRate"]],
  ["shelfDays","保质期天数",["保质期天数","保质期","shelfDays"]]],
  dup:[["skip","已有原料：跳过（默认）"],
   ["reset","已有原料：更新资料，数量按文件重置（盘点式）"],
   ["add","已有原料：数量累加入库（新增批次）"]]},
 memberCoupon:{title:"会员优惠券导入",fields:[
  ["phone","手机号",["手机号","电话","手机","phone","联系电话"]],
  ["cardNo","会员卡号",["会员卡号","卡号","cardNo","会员卡","实体卡号"]],
  ["name","优惠券名称（必填）",["优惠券名称","券名","优惠券","name","券名称"]],
  ["type","类型",["类型","券类型","type"]],
  ["amount","面额或折扣",["面额或折扣","面额","折扣","金额","抵扣金额","amount"]],
  ["threshold","满多少可用",["满多少可用","使用门槛","门槛","满","threshold"]],
  ["expireAt","有效期至",["有效期至","有效期","到期日","过期日","expireAt"]],
  ["count","张数",["张数","数量","count","发几张"]]],
  dup:[["skip","重复导入：跳过（默认）"],
   ["issue","重复导入：照样发"]]},
 couponPhones:{title:"会员优惠券导入 · 手机号/卡号名单",fields:[
  ["phone","手机号",["手机号","电话","手机","phone","联系电话"]],
  ["cardNo","会员卡号",["会员卡号","卡号","cardNo","会员卡","实体卡号"]],
  ["count","张数",["张数","数量","count","发几张"]]],
  dup:[["skip","已有此券未用：跳过（默认）"],
   ["issue","已有此券未用：照样发"]]}};;
function csvCell(v){var t=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}
function csvDownload(name,rows){
 /* 专用导出改真xlsx；导入模板保留CSV照格式填 */
 if(!/模板/.test(name)&&typeof impDownloadXlsx==="function"){
  var xr=rows.map(function(r){return r.map(function(v){
   if(typeof v==="string"&&/^-?\d+(\.\d+)?$/.test(v)
    &&!/^1\d{10}$/.test(v)&&v.length<12)return parseFloat(v);
   return v})});
  impDownloadXlsx(xr,String(name).replace(/\.csv$/i,".xlsx"),
   String(name).replace(/\.csv$/i,"").slice(0,31));return}
 download(name,"\ufeff"+rows.map(function(r){return r.map(csvCell).join(",")}).join("\n"),
  "text/csv;charset=utf-8")}
function impParseDelimited(text){
 text=String(text||"").replace(/^\ufeff/,"");
 var first=text.split(/\r?\n/)[0]||"";
 var delim=first.indexOf("\t")>=0?"\t":first.indexOf(";")>first.indexOf(",")?";":",";
 var rows=[],row=[],cell="",inQ=false;
 for(var i=0;i<text.length;i++){var ch=text[i];
  if(inQ){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else inQ=false}
   else cell+=ch}
  else if(ch==='"')inQ=true;
  else if(ch===delim){row.push(cell);cell=""}
  else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&text[i+1]==="\n")i++;
   row.push(cell);cell="";rows.push(row);row=[]}
  else cell+=ch}
 if(cell!==""||row.length){row.push(cell);rows.push(row)}
 return rows.filter(function(r){return r.some(function(c){return String(c).trim()!==""})})}
function __fsc104439(__fsL104438){
__fsL104438.readEntry=function readEntry(name){
  var e=__fsL104438.entries[name];if(!e)return Promise.resolve(null);
  var lp=e.localOff;
  if(lp+30>__fsL104438.buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var nl=__fsL104438.dv.getUint16(lp+26,true),xl=__fsL104438.dv.getUint16(lp+28,true);
  var start=lp+30+nl+xl;
  if(start+e.compSize>__fsL104438.buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var bytes=new Uint8Array(__fsL104438.buf,start,e.compSize);
  if(e.method===0){
   if(bytes.byteLength>__fsL104438.XLSX_MAX_ENTRY)
    return Promise.reject(new Error("Excel 内容太大了，请拆分后再导入"));
   return Promise.resolve(bytes.buffer.slice(
    bytes.byteOffset,bytes.byteOffset+bytes.byteLength))}
  if(e.method===8&&window.DecompressionStream){
   var stream=new Blob([bytes]).stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
   /* 流式读并封顶: 中央目录谎报大小也拦得住 */
   var reader=stream.getReader(),chunks=[],got=0;
   function pump(){return reader.read().then(function(x){
    if(x.done){
     var out=new Uint8Array(got),off=0;
     chunks.forEach(function(c){out.set(c,off);off+=c.byteLength});
     return out.buffer}
    got+=x.value.byteLength;
    if(got>__fsL104438.XLSX_MAX_ENTRY){try{reader.cancel()}catch(err){}
     throw new Error("Excel 内容太大了（解压超限），请拆分后再导入")}
    chunks.push(x.value);return pump()})}
   return pump()}
  return Promise.reject(new Error("Excel 压缩格式不支持，请另存为 CSV 再导入"))};
__fsL104438.xmlText=function xmlText(ab){return ab?new TextDecoder("utf-8").decode(ab):""};
}
function __fsc104442(__fsL104438){
__fsL104438.doc=(new DOMParser().parseFromString(__fsL104438.__up.xmlText(__fsL104438.parts[__fsL104438.si2]),"text/xml"));
__fsL104438.sheetRows=([]);
Array.prototype.forEach.call(__fsL104438.doc.getElementsByTagName("row"),function(r){
    if(__fsL104438.rows.length+__fsL104438.sheetRows.length>=__fsL104438.__up.XLSX_MAX_ROWS)return;
    var row=[];
    Array.prototype.forEach.call(r.getElementsByTagName("c"),function(c){
     var ref=c.getAttribute("r")||"",col=0;
     var letters=(ref.match(/^[A-Z]+/)||[""])[0];
     for(__fsL104438.j=(0);__fsL104438.j<letters.length;__fsL104438.j++)
      col=col*26+(letters.charCodeAt(__fsL104438.j)-64);
     col=Math.max(0,col-1);
     if(col>=__fsL104438.__up.XLSX_MAX_COLS)return;
     var t=c.getAttribute("t"),vEl=c.getElementsByTagName("v")[0];
     var val="";
     if(t==="inlineStr"){var isEl=c.getElementsByTagName("is")[0];
      val=isEl?Array.prototype.map.call(isEl.getElementsByTagName("t"),
       function(x){return x.textContent}).join(""):""}
     else if(vEl){val=vEl.textContent;
      if(t==="s")val=__fsL104438.shared[parseInt(val,10)]||""}
     if(val.length>__fsL104438.__up.XLSX_MAX_CELL){val=val.slice(0,__fsL104438.__up.XLSX_MAX_CELL);__fsL104438.truncatedCells++}
     row[col]=val});
    for(__fsL104438.k=(0);__fsL104438.k<row.length;__fsL104438.k++)if(row[__fsL104438.k]==null)row[__fsL104438.k]="";
    __fsL104438.sheetRows.push(row)});
__fsL104438.sheetRows=__fsL104438.sheetRows.filter(function(r){
    return r.some(function(c){return String(c).trim()!==""})});
}
function __fsc104443(__fsL104438){
if(__fsL104438.si2>1&&__fsL104438.sheetRows.length&&__fsL104438.rows.length&&
      __fsL104438.sheetRows[0].join("\u0001")===__fsL104438.rows[0].join("\u0001"))
    __fsL104438.sheetRows=__fsL104438.sheetRows.slice(1);
__fsL104438.rows=__fsL104438.rows.concat(__fsL104438.sheetRows)
}
function __fsc104445(__fsL104438){
__fsL104438.shared=([]);
if(__fsL104438.parts[0]){__fsL104438.sdoc=(new DOMParser().parseFromString(__fsL104438.__up.xmlText(__fsL104438.parts[0]),"text/xml"));
   Array.prototype.forEach.call(__fsL104438.sdoc.getElementsByTagName("si"),function(si){
    if(__fsL104438.shared.length>=200000)return;
    __fsL104438.shared.push(Array.prototype.map.call(si.getElementsByTagName("t"),
     function(t){return t.textContent}).join("").slice(0,__fsL104438.__up.XLSX_MAX_CELL))})}
__fsL104438.rows=([]);__fsL104438.truncatedCells=(0);
for(__fsL104438.si2=(1);__fsL104438.si2<__fsL104438.parts.length;__fsL104438.si2++){var __fso104444=__fsc104442(__fsL104438);if(!__fso104444)__fso104444=__fsc104443(__fsL104438);if(__fso104444){if(__fso104444.__b)break;if(__fso104444.__c)continue;if(__fso104444.__r)return __fso104444}}
__fsL104438.rows=__fsL104438.rows.filter(function(r){
   return r.some(function(c){return String(c).trim()!==""})});
__fsL104438.rows.sheetCount=__fsL104438.__up.sheetNames.length;
__fsL104438.rows.sheetNames=__fsL104438.__up.sheetNames;
__fsL104438.rows.truncatedCells=__fsL104438.truncatedCells;
if(__fsL104438.__up.sheetNames.length>1)
   window._impSheetNotice="这个 Excel 有 "+__fsL104438.__up.sheetNames.length+" 个工作表，已全部读取";
return {__r:1,v:(__fsL104438.rows)};
}
function __fsd104441(Lup,__this,__args,parts){var __fsL104438={__up:Lup,__this:__this,__args:__args};__fsL104438.parts=parts;var __hs=[__fsc104445];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104438);if(__o&&__o.__r)return __o.v}}
function __fsp104440(__fsL104438){return (function (parts){return __fsd104441(__fsL104438,this,arguments,parts)})}
function __fsc104446(__fsL104438){
__fsL104438.XLSX_MAX_ENTRIES=(200);__fsL104438.XLSX_MAX_ENTRY=(24*1024*1024);__fsL104438.XLSX_MAX_TOTAL=(32*1024*1024);__fsL104438.XLSX_MAX_ROWS=(50000);__fsL104438.XLSX_MAX_COLS=(200);__fsL104438.XLSX_MAX_CELL=(10000);__fsL104438.XLSX_MAX_SHEETS=(20);
if(!__fsL104438.buf||__fsL104438.buf.byteLength>64*1024*1024)
  return {__r:1,v:(Promise.reject(new Error("Excel 文件太大了，请拆分后再导入")))};
__fsL104438.dv=(new DataView(__fsL104438.buf));__fsL104438.eocd=(-1);
for(__fsL104438.i=(__fsL104438.buf.byteLength-22);__fsL104438.i>=Math.max(0,__fsL104438.buf.byteLength-66000);__fsL104438.i--){
  if(__fsL104438.dv.getUint32(__fsL104438.i,true)===0x06054b50){__fsL104438.eocd=__fsL104438.i;break}}
if(__fsL104438.eocd<0)return {__r:1,v:(Promise.reject(new Error("不是有效的 Excel 文件")))};
__fsL104438.count=(__fsL104438.dv.getUint16(__fsL104438.eocd+10,true));__fsL104438.cdOff=(__fsL104438.dv.getUint32(__fsL104438.eocd+16,true));
if(__fsL104438.count>__fsL104438.XLSX_MAX_ENTRIES)
  return {__r:1,v:(Promise.reject(new Error("Excel 里文件太多，已拒绝导入")))};
__fsL104438.entries=({});__fsL104438.p=(__fsL104438.cdOff);__fsL104438.totalUncomp=(0);
for(__fsL104438.n=(0);__fsL104438.n<__fsL104438.count;__fsL104438.n++){
  if(__fsL104438.p+46>__fsL104438.buf.byteLength||__fsL104438.dv.getUint32(__fsL104438.p,true)!==0x02014b50)break;
  __fsL104438.method=(__fsL104438.dv.getUint16(__fsL104438.p+10,true));__fsL104438.compSize=(__fsL104438.dv.getUint32(__fsL104438.p+20,true));__fsL104438.uncompSize=(__fsL104438.dv.getUint32(__fsL104438.p+24,true));
  __fsL104438.nameLen=(__fsL104438.dv.getUint16(__fsL104438.p+28,true));__fsL104438.extraLen=(__fsL104438.dv.getUint16(__fsL104438.p+30,true));__fsL104438.commentLen=(__fsL104438.dv.getUint16(__fsL104438.p+32,true));__fsL104438.localOff=(__fsL104438.dv.getUint32(__fsL104438.p+42,true));
  __fsL104438.name=(new TextDecoder().decode(new Uint8Array(__fsL104438.buf,__fsL104438.p+46,__fsL104438.nameLen)));
  if(__fsL104438.uncompSize>__fsL104438.XLSX_MAX_ENTRY)
   return {__r:1,v:(Promise.reject(new Error("Excel 内容太大了（单表超限），请拆分后再导入")))};
  __fsL104438.totalUncomp+=__fsL104438.uncompSize;
  if(__fsL104438.totalUncomp>__fsL104438.XLSX_MAX_TOTAL)
   return {__r:1,v:(Promise.reject(new Error("Excel 内容太大了（解压超限），请拆分后再导入")))};
  __fsL104438.entries[__fsL104438.name]={method:__fsL104438.method,compSize:__fsL104438.compSize,uncompSize:__fsL104438.uncompSize,localOff:__fsL104438.localOff};
  __fsL104438.p+=46+__fsL104438.nameLen+__fsL104438.extraLen+__fsL104438.commentLen}
}
function __fsc104447(__fsL104438){
__fsL104438.sheetNames=(Object.keys(__fsL104438.entries).filter(function(k){
  return /^xl\/worksheets\/sheet\d+\.xml$/.test(k)})
  .sort(function(a,b){
   return (parseInt(a.match(/sheet(\d+)/)[1],10)||0)-
    (parseInt(b.match(/sheet(\d+)/)[1],10)||0)}));
if(!__fsL104438.sheetNames.length)return {__r:1,v:(Promise.reject(new Error("Excel 里没找到工作表")))};
if(__fsL104438.sheetNames.length>__fsL104438.XLSX_MAX_SHEETS)
  return {__r:1,v:(Promise.reject(new Error("Excel 工作表太多了，请拆分后再导入")))};
return {__r:1,v:((Promise.all([__fsL104438.readEntry("xl/sharedStrings.xml")]
  .concat(__fsL104438.sheetNames.map(__fsL104438.readEntry)))).then(__fsp104440(__fsL104438)))};
}
function impParseXlsx(buf){var __fsL104438={__this:this,__args:arguments};__fsL104438.buf=buf;var __hs=[__fsc104439,__fsc104446,__fsc104447];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104438);if(__o&&__o.__r)return __o.v}}
function __fsc104449(__fsL104448){
__fsL104448.name=(__fsL104448.file.name||"");
if(/\.xls$/i.test(__fsL104448.name)&&!/\.xlsx$/i.test(__fsL104448.name)){
  toast("旧版 .xls 请在 Excel 里另存为 .xlsx 或 CSV 再导入");return {__r:1,v:undefined};}
}
function __fsc104450(__fsL104448){
__fsL104448.file.arrayBuffer().then(function(buf){
  if(/\.xlsx$/i.test(__fsL104448.name))return impParseXlsx(buf);
  var text=new TextDecoder("utf-8").decode(buf);
  if(text.indexOf("\ufffd")>=0){
   try{text=new TextDecoder("gb18030").decode(buf)}catch(e){}}
  return impParseDelimited(text)})
 .then(function(rows){
  if(window._impSheetNotice){toast(window._impSheetNotice);window._impSheetNotice=""}
  if(!rows||rows.length<2){toast("导入文件没有数据行，先下载模板照格式填");return}
  var headers=rows[0].map(function(h){
   return String(h||"").trim().replace(/\*+$/,"").trim()});
  var dataRows=rows.slice(1).filter(function(r){
   return !/^提示[:：]/.test(String((r&&r[0])||"").trim())});
  window._imp={kind:__fsL104448.kind,file:__fsL104448.name,headers:headers,rows:dataRows,
   couponId:window._couponImpTplId||"",
   mapping:impAutoMap(__fsL104448.kind,headers),dup:__fsL104448.kind==="member"?memberImportTpl().dup:IMP_DEFS[__fsL104448.kind].dup[0][0]};
  impModal()})
 .catch(function(err){toast("导入文件读取失败："+(err&&err.message?err.message:"格式不对"))})
}
function impReadFile(file,kind){var __fsL104448={__this:this,__args:arguments};__fsL104448.file=file;__fsL104448.kind=kind;var __hs=[__fsc104449,__fsc104450];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104448);if(__o&&__o.__r)return __o.v}}
function impAutoMap(kind,headers){
 var map={};
 IMP_DEFS[kind].fields.forEach(function(f){
  var idx=-1;
  f[2].forEach(function(a){
   if(idx<0)idx=headers.findIndex(function(h){
    return h.toLowerCase()===a.toLowerCase()})});
  map[f[0]]=idx});
 return map}
function impVal(row,mapping,key){
 var idx=mapping[key];
 return idx==null||idx<0?"":String(row[idx]==null?"":row[idx]).trim()}
function impNum(v){var n=parseFloat(String(v||"").replace(/[¥,\s]/g,""));
 return isNaN(n)?null:n}
var COUPON_IMP_TYPES=["满减券","折扣券","菜品券","代金券","兑换券"];
function couponImpNormPhone(v){return String(v||"").replace(/[\s\-]/g,"")
 .replace(/^\+?86(?=1\d{10}$)/,"")}
function __fsc104452(__fsL104451){
__fsL104451.phone=(couponImpNormPhone(__fsL104451.d&&__fsL104451.d.phone));
__fsL104451.cardNo=(String((__fsL104451.d&&__fsL104451.d.cardNo)||"").trim());
if(!__fsL104451.phone&&!__fsL104451.cardNo)return {__r:1,v:({mem:null,error:"手机号和会员卡号至少填一项"})};
if(__fsL104451.phone&&!/^1[3-9]\d{9}$/.test(__fsL104451.phone))
  return {__r:1,v:({mem:null,error:"手机号不对（要 11 位手机号）；没有手机号可只填会员卡号"})};
__fsL104451.byPhone=(__fsL104451.phone?S.members.filter(function(m){return m.phone===__fsL104451.phone})[0]:null);
__fsL104451.byCards=(__fsL104451.cardNo?S.members.filter(function(m){
  return String(m.cardNo||"").trim()===__fsL104451.cardNo}):[]);
if(__fsL104451.cardNo&&__fsL104451.byCards.length>1)
  return {__r:1,v:({mem:null,error:"卡号 "+__fsL104451.cardNo+" 对应多个会员，不能确定发给谁"})};
__fsL104451.byCard=(__fsL104451.byCards[0]||null);
}
function __fsc104453(__fsL104451){
if(__fsL104451.phone&&__fsL104451.cardNo){
  if(!__fsL104451.byPhone&&!__fsL104451.byCard)return {__r:1,v:({mem:null,error:"手机号和卡号都不是会员，跳过不发"})};
  if(!__fsL104451.byPhone)return {__r:1,v:({mem:null,error:"手机号不是会员，但卡号是会员，两项对不上，跳过不发"})};
  if(!__fsL104451.byCard)return {__r:1,v:({mem:null,error:"卡号不是会员，但手机号是会员，两项对不上，跳过不发"})};
  if(__fsL104451.byPhone.id!==__fsL104451.byCard.id)
   return {__r:1,v:({mem:null,error:"手机号和卡号不是同一个会员，跳过不发"})};
  return {__r:1,v:({mem:__fsL104451.byCard,error:""})};}
if(__fsL104451.cardNo)return {__r:1,v:(__fsL104451.byCard?{mem:__fsL104451.byCard,error:""}
  :{mem:null,error:"卡号不是会员，跳过不发"})};
return {__r:1,v:(__fsL104451.byPhone?{mem:__fsL104451.byPhone,error:""}
  :{mem:null,error:"手机号不是会员，跳过不发"})};
}
function couponImpFindMember(d){var __fsL104451={__this:this,__args:arguments};__fsL104451.d=d;var __hs=[__fsc104452,__fsc104453];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104451);if(__o&&__o.__r)return __o.v}}
function couponImpParse(d){
 var type=(d.type||"").trim();
 if(type&&COUPON_IMP_TYPES.indexOf(type)<0){
  var hit=COUPON_IMP_TYPES.filter(function(t){
   return t.indexOf(type)>=0||type.indexOf(t.replace("券",""))>=0})[0];
  type=hit||type}
 var amt=impNum(d.amount),threshold=impNum(d.threshold);
 var expireAt=d.expireAt?impExcelDate(d.expireAt):"";
 var count=parseInt(d.count,10);if(isNaN(count)||count<1)count=1;
 if(count>100)count=100;
 var discountRate=0,amount=0;
 if(type==="折扣券"&&amt!=null){
  discountRate=amt>10&&amt<=100?Math.round(amt)/10:amt}
 else if(amt!=null)amount=amt;
 return{type:type,amount:amount,discountRate:discountRate,
  threshold:threshold==null?null:threshold,expireAt:expireAt,count:count,
  amtGiven:d.amount!=null&&String(d.amount).trim()!==""}}
function couponImpFindTpl(name,parsed){
 ensureMarketingCfg();
 var byName=S.coupons.filter(function(c){return c.name===name});
 if(!byName.length)return null;
 if(!parsed.amtGiven&&!parsed.type)return byName[0];
 var exact=byName.filter(function(c){
  return (!parsed.type||c.type===parsed.type)
   &&(!parsed.amtGiven||((c.amount||0)===parsed.amount
     &&(c.discountRate||0)===parsed.discountRate))
   &&(parsed.threshold==null||(c.threshold||0)===parsed.threshold)})[0];
 return exact||null}
function couponImpMakeTpl(name,parsed){
 var days=30;
 if(parsed.expireAt){
  days=Math.max(1,Math.round((new Date(parsed.expireAt)
   -new Date(localToday()))/86400000))}
 var tpl={id:uid("c"),name:name,type:parsed.type||"满减券",
  threshold:parsed.threshold==null?0:parsed.threshold,
  amount:parsed.amount,discountRate:parsed.discountRate,maxOff:0,
  dishId:"",dishName:"",cat:"",channels:"堂食,外卖,自提",
  timeFrom:"",timeTo:"",weekdays:"",perOrderLimit:1,delayDays:0,
  expireRemindDays:3,phoneLimit:9999,price:0,grabStart:"",
  grabDailyLimit:0,desc:"会员优惠券导入",stackable:true,
  refundReturn:true,transferable:false,stock:0,days:days,
  perLimit:9999,issued:0,used:0,scope:"全场",on:true};
 S.coupons.unshift(tpl);return tpl}
function couponImpIssue(m,tpl,count,expireAt){
 var issueTpl=Object.assign({},tpl);
 if(expireAt)issueTpl.days=Math.max(1,Math.round(
  (new Date(expireAt)-new Date(localToday()))/86400000));
 var gate=Object.assign({},tpl,{on:true,stock:999999,
  perLimit:999999,phoneLimit:999999});
 var done=0;
 for(var i=0;i<count;i++){
  if(!couponIssueLimited(gate,[m],"会员优惠券导入",issueTpl))break;
  if(expireAt&&m.coupons[0])m.coupons[0].expireAt=expireAt;
  done++}
 if(done){tpl.issued=(tpl.issued||0)+done;
  tpl.stock=Math.max(0,(tpl.stock||0)-done)}
 return done}
function couponImpTplRows(){
 return[["手机号","会员卡号","优惠券名称*","类型","面额或折扣","满多少可用","有效期至","张数"],
  ["提示：手机号和会员卡号二选一必填（没有手机号只填卡号也可以），卡号六位数字；优惠券名称必填；券发到对应会员账户；都填时必须对应同一会员；本行不用删，导入自动跳过"],
  ["13800001111","","满100减15回头券","满减券","15","100","","1"],
  ["","100001","9折券","折扣券","9","0","","2"],
  ["13700003333","","代金券50","代金券","50","0","2026-12-31","1"]]}
function couponPhonesTplRows(){
 return[["手机号","会员卡号","张数"],
  ["提示：手机号和会员卡号二选一必填（没有手机号只填卡号也可以），卡号六位数字；券发到对应会员账户；都填时必须对应同一会员；本行不用删，导入自动跳过"],
  ["13800001111","","1"],["","100001","2"]]}
function __fsc104455(__fsL104454){
if(__fsL104454.kind==="member")return {__r:1,v:((__fsL104454.d.name==="王先生"&&__fsL104454.d.phone==="13800001111"&&(__fsL104454.d.cardNo==="100001"||__fsL104454.d.cardNo==="100002"))
  ||(__fsL104454.d.name==="李女士"&&__fsL104454.d.phone==="13900002222"&&(__fsL104454.d.cardNo==="100001"||__fsL104454.d.cardNo==="100002")))};
}
function __fsc104456(__fsL104454){
if(__fsL104454.kind==="dish")return {__r:1,v:((__fsL104454.d.name==="招牌水煮鱼"&&__fsL104454.d.cat==="招牌菜"&&String(__fsL104454.d.price)==="88")
  ||(__fsL104454.d.name==="清炒时蔬"&&__fsL104454.d.cat==="素菜"&&String(__fsL104454.d.price)==="18"))};
if(__fsL104454.kind==="stock")return {__r:1,v:((__fsL104454.d.name==="鸭血"&&String(__fsL104454.d.qty)==="10"&&__fsL104454.d.supplier==="蔬菜配送中心")
  ||(__fsL104454.d.name==="五花肉"&&String(__fsL104454.d.qty)==="12"&&__fsL104454.d.supplier==="鑫源肉类批发"))};
}
function __fsc104457(__fsL104454){
if(__fsL104454.kind==="memberCoupon")return {__r:1,v:((__fsL104454.d.phone==="13800001111"&&__fsL104454.d.name==="满100减15回头券")
  ||(__fsL104454.d.phone==="13900002222"&&__fsL104454.d.name==="9折券")
  ||(!__fsL104454.d.phone&&String(__fsL104454.d.cardNo||"").trim()==="100001"&&__fsL104454.d.name==="9折券")
  ||(__fsL104454.d.phone==="13700003333"&&__fsL104454.d.name==="代金券50"))};
}
function __fsc104458(__fsL104454){
if(__fsL104454.kind==="couponPhones")return {__r:1,v:((__fsL104454.d.phone==="13800001111"&&String(__fsL104454.d.count)==="1")
  ||(__fsL104454.d.phone==="13900002222"&&String(__fsL104454.d.count)==="2")
  ||(!__fsL104454.d.phone&&String(__fsL104454.d.cardNo||"").trim()==="100001"&&String(__fsL104454.d.count)==="2"))};
return {__r:1,v:(false)};
}
function impIsExampleRow(kind,d){var __fsL104454={__this:this,__args:arguments};__fsL104454.kind=kind;__fsL104454.d=d;var __hs=[__fsc104455,__fsc104456,__fsc104457,__fsc104458];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104454);if(__o&&__o.__r)return __o.v}}
function __fsc104462(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="模板示例行，不导入（改成自己的数据再导入）"
}
function __fsc104464(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="手机号和会员卡号至少填一项（红色标注），两项都空不能导入"
}
function __fsc104466(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="必填未填："+__fsL104459.reqMiss.join("、")
}
function __fsc104468(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="手机号不对（要 11 位手机号）"
}
function __fsc104470(__fsL104459){
__fsL104459.it.status="dup";
__fsL104459.it.reason="文件内重复卡号 "+__fsL104459.d.cardNo
}
function __fsc104472(__fsL104459){
if(__fsL104459.d.cardNo&&__fsL104459.__up.existingCard[__fsL104459.d.cardNo]){__fsL104459.it.status="dup";
    __fsL104459.it.reason="卡号 "+__fsL104459.d.cardNo+" 已是会员（"+__fsL104459.__up.existingCard[__fsL104459.d.cardNo].name+"）"}
   else if(!__fsL104459.d.cardNo&&__fsL104459.__up.seenPhone[__fsL104459.d.phone]){__fsL104459.it.status="dup";
    __fsL104459.it.reason="文件内重复手机号（没卡号分不清，给他加个卡号就能分开导入）"}
   else if(!__fsL104459.d.cardNo&&__fsL104459.__up.existing[__fsL104459.d.phone]){__fsL104459.it.status="dup";
    __fsL104459.it.reason="已是会员（同手机号没填卡号；填不同卡号可作为另一个会员导入）"}
   else if(__fsL104459.d.cardNo&&__fsL104459.d.phone&&(__fsL104459.__up.seenPhone[__fsL104459.d.phone]||__fsL104459.__up.existing[__fsL104459.d.phone])){
    __fsL104459.it.reason="同手机号不同卡号 "+__fsL104459.d.cardNo+"，按两个会员导入，余额积分各记各的"}
   else if(__fsL104459.d.cardNo&&!__fsL104459.d.phone){
    __fsL104459.it.reason="只填卡号，按实体卡会员导入（无手机号）"}
}
function __fsc104474(__fsL104459){
if(__fsL104459.d.cardNo&&__fsL104459.__up.seenCard[__fsL104459.d.cardNo]){var __fso104471=__fsc104470(__fsL104459);if(__fso104471&&(__fso104471.__r||__fso104471.__b||__fso104471.__c))return __fso104471;}else{var __fso104473=__fsc104472(__fsL104459);if(__fso104473&&(__fso104473.__r||__fso104473.__b||__fso104473.__c))return __fso104473;}
}
function __fsc104476(__fsL104459){
if(__fsL104459.d.phone&&!/^1[3-9]\d{9}$/.test(__fsL104459.d.phone)){var __fso104469=__fsc104468(__fsL104459);if(__fso104469&&(__fso104469.__r||__fso104469.__b||__fso104469.__c))return __fso104469;}else{var __fso104475=__fsc104474(__fsL104459);if(__fso104475&&(__fso104475.__r||__fso104475.__b||__fso104475.__c))return __fso104475;}
}
function __fsc104478(__fsL104459){
if(__fsL104459.reqMiss.length){var __fso104467=__fsc104466(__fsL104459);if(__fso104467&&(__fso104467.__r||__fso104467.__b||__fso104467.__c))return __fso104467;}else{var __fso104477=__fsc104476(__fsL104459);if(__fso104477&&(__fso104477.__r||__fso104477.__b||__fso104477.__c))return __fso104477;}
}
function __fsc104480(__fsL104459){
__fsL104459.d.phone=__fsL104459.d.phone.replace(/[\s\-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
__fsL104459.d.cardNo=String(__fsL104459.d.cardNo||"").trim();
__fsL104459.reqMiss=(IMP_DEFS.member.fields.filter(function(f){
     return f[0]!=="phone"&&f[0]!=="cardNo"
      &&memberImportTpl().required[f[0]]&&memberImportTpl().on[f[0]]
      &&!String(__fsL104459.d[f[0]]||"").trim()}).map(function(f){return f[1]}));
}
function __fsc104481(__fsL104459){
if(!__fsL104459.d.phone&&!__fsL104459.d.cardNo){var __fso104465=__fsc104464(__fsL104459);if(__fso104465&&(__fso104465.__r||__fso104465.__b||__fso104465.__c))return __fso104465;}else{var __fso104479=__fsc104478(__fsL104459);if(__fso104479&&(__fso104479.__r||__fso104479.__b||__fso104479.__c))return __fso104479;}
if(__fsL104459.d.cardNo)__fsL104459.__up.seenCard[__fsL104459.d.cardNo]=1;
if(__fsL104459.d.phone)__fsL104459.__up.seenPhone[__fsL104459.d.phone]=1
}
function __fsc104483(__fsL104459){
if(!__fsL104459.d.name){__fsL104459.it.status="invalid";__fsL104459.it.reason="没填菜名"}
   else if(__fsL104459.d.price!==""&&validPrice(impNum(__fsL104459.d.price))==null){
    __fsL104459.it.status="invalid";__fsL104459.it.reason="价格不对（0–999999.99）"}
   else if(__fsL104459.__up.seen[__fsL104459.d.name]){__fsL104459.it.status="dup";__fsL104459.it.reason="文件内同名菜品"}
   else if(__fsL104459.__up.existing[__fsL104459.d.name]){__fsL104459.it.status="dup";__fsL104459.it.reason="已有同名菜品"}
__fsL104459.__up.seen[__fsL104459.d.name]=1
}
function __fsc104485(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason=__fsL104459.found.error
}
function __fsc104487(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="没填优惠券名称"
}
function __fsc104489(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="张数不对（1-100）"
}
function __fsc104491(__fsL104459){
__fsL104459.tpl0=(S.coupons.filter(function(c){
     return c.id===__fsL104459.__up.imp.couponId})[0]);
if(!__fsL104459.tpl0){__fsL104459.it.status="invalid";__fsL104459.it.reason="先选已有优惠券"}
    else if(!__fsL104459.tpl0.on){__fsL104459.it.status="invalid";
     __fsL104459.it.reason="这张券已关闭，先启用再发"}
    else if(__fsL104459.__up.seen[__fsL104459.mem.id]){__fsL104459.it.status="dup";
     __fsL104459.it.reason="文件内重复会员（同一手机号/卡号）"}
    else if((__fsL104459.mem.coupons||[]).some(function(c){
      return !c.used&&c.tplId===__fsL104459.tpl0.id})){__fsL104459.it.status="dup";
     __fsL104459.it.reason="已有此券未用，重复导入"}
__fsL104459.__up.seen[__fsL104459.mem.id]=1
}
function __fsc104493(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="类型不对（满减券/折扣券/菜品券/代金券/兑换券）"
}
function __fsc104495(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="有效期至格式不对（年-月-日）"
}
function __fsc104497(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="有效期至已过期"
}
function __fsc104499(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="无同名已有券，面额或折扣要填"
}
function __fsc104501(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="折扣不对（填 9 表示 9 折）"
}
function __fsc104503(__fsL104459){
if(!__fsL104459.existTpl&&__fsL104459.parsed.type!=="折扣券"&&!(__fsL104459.parsed.amount>0)){
     __fsL104459.it.status="invalid";__fsL104459.it.reason="面额不对（要大于 0）"}
    else{
     __fsL104459.key=(__fsL104459.mem.id+"|"+String(__fsL104459.d.name).trim()+"|"+__fsL104459.parsed.type
      +"|"+__fsL104459.parsed.amount+"|"+__fsL104459.parsed.discountRate+"|"+__fsL104459.parsed.expireAt);
     __fsL104459.effName=(String(__fsL104459.d.name).trim());
     __fsL104459.hasSame=((__fsL104459.mem.coupons||[]).some(function(c){
      return !c.used&&c.name===__fsL104459.effName
       &&(!__fsL104459.parsed.amtGiven||((c.amount||0)===__fsL104459.parsed.amount
         &&(c.discountRate||0)===__fsL104459.parsed.discountRate))}));
     if(__fsL104459.__up.seen[__fsL104459.key]){__fsL104459.it.status="dup";__fsL104459.it.reason="文件内重复行"}
     else if(__fsL104459.hasSame){__fsL104459.it.status="dup";
      __fsL104459.it.reason="已有同名未用券，重复导入"}
     __fsL104459.__up.seen[__fsL104459.key]=1}
}
function __fsc104505(__fsL104459){
if(!__fsL104459.existTpl&&__fsL104459.parsed.type==="折扣券"
     &&!(__fsL104459.parsed.discountRate>0&&__fsL104459.parsed.discountRate<10)){var __fso104502=__fsc104501(__fsL104459);if(__fso104502&&(__fso104502.__r||__fso104502.__b||__fso104502.__c))return __fso104502;}else{var __fso104504=__fsc104503(__fsL104459);if(__fso104504&&(__fso104504.__r||__fso104504.__b||__fso104504.__c))return __fso104504;}
}
function __fsc104507(__fsL104459){
if(!__fsL104459.existTpl&&!__fsL104459.parsed.amtGiven){var __fso104500=__fsc104499(__fsL104459);if(__fso104500&&(__fso104500.__r||__fso104500.__b||__fso104500.__c))return __fso104500;}else{var __fso104506=__fsc104505(__fsL104459);if(__fso104506&&(__fso104506.__r||__fso104506.__b||__fso104506.__c))return __fso104506;}
}
function __fsc104509(__fsL104459){
if(__fsL104459.parsed.expireAt&&__fsL104459.parsed.expireAt<localToday()){var __fso104498=__fsc104497(__fsL104459);if(__fso104498&&(__fso104498.__r||__fso104498.__b||__fso104498.__c))return __fso104498;}else{var __fso104508=__fsc104507(__fsL104459);if(__fso104508&&(__fso104508.__r||__fso104508.__b||__fso104508.__c))return __fso104508;}
}
function __fsc104511(__fsL104459){
if(__fsL104459.parsed.expireAt&&!/^\d{4}-\d{2}-\d{2}$/.test(__fsL104459.parsed.expireAt)){var __fso104496=__fsc104495(__fsL104459);if(__fso104496&&(__fso104496.__r||__fso104496.__b||__fso104496.__c))return __fso104496;}else{var __fso104510=__fsc104509(__fsL104459);if(__fso104510&&(__fso104510.__r||__fso104510.__b||__fso104510.__c))return __fso104510;}
}
function __fsc104513(__fsL104459){
__fsL104459.parsed=(couponImpParse(__fsL104459.d));
__fsL104459.existTpl=(couponImpFindTpl(String(__fsL104459.d.name).trim(),__fsL104459.parsed));
if(__fsL104459.parsed.type&&COUPON_IMP_TYPES.indexOf(__fsL104459.parsed.type)<0){var __fso104494=__fsc104493(__fsL104459);if(__fso104494&&(__fso104494.__r||__fso104494.__b||__fso104494.__c))return __fso104494;}else{var __fso104512=__fsc104511(__fsL104459);if(__fso104512&&(__fso104512.__r||__fso104512.__b||__fso104512.__c))return __fso104512;}
}
function __fsc104515(__fsL104459){
if(__fsL104459.__up.kind==="couponPhones"){var __fso104492=__fsc104491(__fsL104459);if(__fso104492&&(__fso104492.__r||__fso104492.__b||__fso104492.__c))return __fso104492;}else{var __fso104514=__fsc104513(__fsL104459);if(__fso104514&&(__fso104514.__r||__fso104514.__b||__fso104514.__c))return __fso104514;}
}
function __fsc104517(__fsL104459){
if(__fsL104459.d.count!=null&&String(__fsL104459.d.count).trim()!==""
    &&(isNaN(__fsL104459.cnt)||__fsL104459.cnt<1||__fsL104459.cnt>100)){var __fso104490=__fsc104489(__fsL104459);if(__fso104490&&(__fso104490.__r||__fso104490.__b||__fso104490.__c))return __fso104490;}else{var __fso104516=__fsc104515(__fsL104459);if(__fso104516&&(__fso104516.__r||__fso104516.__b||__fso104516.__c))return __fso104516;}
}
function __fsc104519(__fsL104459){
if(__fsL104459.__up.kind==="memberCoupon"&&!String(__fsL104459.d.name||"").trim()){var __fso104488=__fsc104487(__fsL104459);if(__fso104488&&(__fso104488.__r||__fso104488.__b||__fso104488.__c))return __fso104488;}else{var __fso104518=__fsc104517(__fsL104459);if(__fso104518&&(__fso104518.__r||__fso104518.__b||__fso104518.__c))return __fso104518;}
}
function __fsc104521(__fsL104459){
ensureMemberCfg();
ensureMarketingCfg();
__fsL104459.d.phone=couponImpNormPhone(__fsL104459.d.phone);
__fsL104459.d.cardNo=String(__fsL104459.d.cardNo||"").trim();
__fsL104459.found=(couponImpFindMember(__fsL104459.d));__fsL104459.mem=(__fsL104459.found.mem);
__fsL104459.cnt=(parseInt(__fsL104459.d.count,10));
if(__fsL104459.found.error){var __fso104486=__fsc104485(__fsL104459);if(__fso104486&&(__fso104486.__r||__fso104486.__b||__fso104486.__c))return __fso104486;}else{var __fso104520=__fsc104519(__fsL104459);if(__fso104520&&(__fso104520.__r||__fso104520.__b||__fso104520.__c))return __fso104520;}
}
function __fsc104523(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="没填原料名"
}
function __fsc104525(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="数量不对"
}
function __fsc104527(__fsL104459){
__fsL104459.it.status="invalid";
__fsL104459.it.reason="成本价不对"
}
function __fsc104529(__fsL104459){
if(__fsL104459.d.warn!==""&&__fsL104459.d.warn!=null&&(impNum(__fsL104459.d.warn)==null||impNum(__fsL104459.d.warn)<0)){
    __fsL104459.it.status="invalid";__fsL104459.it.reason="安全库存不对"}
   else if(__fsL104459.d.expire&&!/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(String(__fsL104459.d.expire).trim())
    &&impNum(__fsL104459.d.expire)==null){
    __fsL104459.it.status="invalid";__fsL104459.it.reason="批次效期格式不对（年-月-日）"}
   else if(__fsL104459.__up.existing[__fsL104459.d.name]&&__fsL104459.d.unit&&__fsL104459.__up.existing[__fsL104459.d.name].unit
    &&__fsL104459.d.unit!==__fsL104459.__up.existing[__fsL104459.d.name].unit){
    __fsL104459.it.status="invalid";
    __fsL104459.it.reason="单位和已有原料不一致（已有 "+__fsL104459.__up.existing[__fsL104459.d.name].unit
     +"，文件 "+__fsL104459.d.unit+"），改成一致再导入"}
   else if(__fsL104459.__up.existing[__fsL104459.d.name]){__fsL104459.it.status="dup";__fsL104459.it.reason="已有原料（同名多行按多批次）"}
}
function __fsc104531(__fsL104459){
if(__fsL104459.d.cost!==""&&__fsL104459.d.cost!=null&&(impNum(__fsL104459.d.cost)==null||impNum(__fsL104459.d.cost)<0)){var __fso104528=__fsc104527(__fsL104459);if(__fso104528&&(__fso104528.__r||__fso104528.__b||__fso104528.__c))return __fso104528;}else{var __fso104530=__fsc104529(__fsL104459);if(__fso104530&&(__fso104530.__r||__fso104530.__b||__fso104530.__c))return __fso104530;}
}
function __fsc104533(__fsL104459){
if(__fsL104459.d.qty!==""&&(impNum(__fsL104459.d.qty)==null||impNum(__fsL104459.d.qty)<0)){var __fso104526=__fsc104525(__fsL104459);if(__fso104526&&(__fso104526.__r||__fso104526.__b||__fso104526.__c))return __fso104526;}else{var __fso104532=__fsc104531(__fsL104459);if(__fso104532&&(__fso104532.__r||__fso104532.__b||__fso104532.__c))return __fso104532;}
}
function __fsc104535(__fsL104459){
if(!__fsL104459.d.name){var __fso104524=__fsc104523(__fsL104459);if(__fso104524&&(__fso104524.__r||__fso104524.__b||__fso104524.__c))return __fso104524;}else{var __fso104534=__fsc104533(__fsL104459);if(__fso104534&&(__fso104534.__r||__fso104534.__b||__fso104534.__c))return __fso104534;}
}
function __fsc104537(__fsL104459){
if(__fsL104459.__up.kind==="memberCoupon"||__fsL104459.__up.kind==="couponPhones"){var __fso104522=__fsc104521(__fsL104459);if(__fso104522&&(__fso104522.__r||__fso104522.__b||__fso104522.__c))return __fso104522;}else{var __fso104536=__fsc104535(__fsL104459);if(__fso104536&&(__fso104536.__r||__fso104536.__b||__fso104536.__c))return __fso104536;}
}
function __fsc104539(__fsL104459){
if(__fsL104459.__up.kind==="dish"){var __fso104484=__fsc104483(__fsL104459);if(__fso104484&&(__fso104484.__r||__fso104484.__b||__fso104484.__c))return __fso104484;}else{var __fso104538=__fsc104537(__fsL104459);if(__fso104538&&(__fso104538.__r||__fso104538.__b||__fso104538.__c))return __fso104538;}
}
function __fsc104541(__fsL104459){
if(__fsL104459.__up.kind==="member"){var __fso104482=__fsc104480(__fsL104459);if(!__fso104482)__fso104482=__fsc104481(__fsL104459);if(__fso104482&&(__fso104482.__r||__fso104482.__b||__fso104482.__c))return __fso104482;}else{var __fso104540=__fsc104539(__fsL104459);if(__fso104540&&(__fso104540.__r||__fso104540.__b||__fso104540.__c))return __fso104540;}
}
function __fsc104543(__fsL104459){
__fsL104459.d=({});
IMP_DEFS[__fsL104459.__up.kind].fields.forEach(function(f){__fsL104459.d[f[0]]=impVal(__fsL104459.row,__fsL104459.__up.map,f[0])});
__fsL104459.it=({rowNo:__fsL104459.i+2,data:__fsL104459.d,status:"new",reason:""});
if(impIsExampleRow(__fsL104459.__up.kind,__fsL104459.d)){var __fso104463=__fsc104462(__fsL104459);if(__fso104463&&(__fso104463.__r||__fso104463.__b||__fso104463.__c))return __fso104463;}else{var __fso104542=__fsc104541(__fsL104459);if(__fso104542&&(__fso104542.__r||__fso104542.__b||__fso104542.__c))return __fso104542;}
__fsL104459.__up.items.push(__fsL104459.it)
}
function __fsd104461(Lup,__this,__args,row,i){var __fsL104459={__up:Lup,__this:__this,__args:__args};__fsL104459.row=row;__fsL104459.i=i;var __hs=[__fsc104543];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104459);if(__o&&__o.__r)return __o.v}}
function __fsp104460(__fsL104459){return (function (row,i){return __fsd104461(__fsL104459,this,arguments,row,i)})}
function __fsc104544(__fsL104459){
__fsL104459.imp=(window._imp);__fsL104459.kind=(__fsL104459.imp.kind);__fsL104459.map=(__fsL104459.imp.mapping);
__fsL104459.items=([]);__fsL104459.seen=({});__fsL104459.seenCard=({});__fsL104459.seenPhone=({});
__fsL104459.existing=({});__fsL104459.existingCard=({});
if(__fsL104459.kind==="member")S.members.forEach(function(m){
  if(m.phone&&!__fsL104459.existing[m.phone])__fsL104459.existing[m.phone]=m;
  if(m.cardNo)__fsL104459.existingCard[String(m.cardNo).trim()]=m});
if(__fsL104459.kind==="dish")S.dishes.forEach(function(d){__fsL104459.existing[d.name]=d});
if(__fsL104459.kind==="stock"){ensureStockCfg();
  S.inventory.forEach(function(i){__fsL104459.existing[i.name]=i})}
void((__fsL104459.imp.rows).forEach(__fsp104460(__fsL104459)));
__fsL104459.counts=({total:__fsL104459.items.length,newN:0,dupN:0,invalidN:0});
__fsL104459.items.forEach(function(it){
  if(it.status==="new")__fsL104459.counts.newN++;
  else if(it.status==="dup")__fsL104459.counts.dupN++;
  else __fsL104459.counts.invalidN++});
return {__r:1,v:({items:__fsL104459.items,counts:__fsL104459.counts})};
}
function impAnalyze(){var __fsL104459={__this:this,__args:arguments};var __hs=[__fsc104544];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104459);if(__o&&__o.__r)return __o.v}}
function impModal(){
 var imp=window._imp,def=IMP_DEFS[imp.kind],an=impAnalyze();
 var reqKeys=imp.kind==="member"?memberImportTpl().required
  :imp.kind==="memberCoupon"?{phone:1,cardNo:1,name:1}
  :imp.kind==="couponPhones"?{phone:1,cardNo:1}
  :imp.kind==="stock"?{name:1}
  :imp.kind==="dish"?{name:1}:{};
 var mapHtml=def.fields.map(function(f){
  var rq=reqKeys[f[0]];
  return '<label class="f" style="margin:0"><span'
   +(rq?' style="color:#d92d20;font-weight:700"':"")+'>'
   +f[1].replace("（必填）","")
   +(rq?(((imp.kind==="member"||imp.kind==="memberCoupon"
      ||imp.kind==="couponPhones")&&(f[0]==="phone"||f[0]==="cardNo"))
     ?" *二选一必填":" *必填"):"")+'</span>'
   +'<select class="imp-map" data-f="'+f[0]+'" aria-label="字段对应 '+f[1]+'">'
   +'<option value="-1"'+(imp.mapping[f[0]]<0?" selected":"")+'>不导入</option>'
   +imp.headers.map(function(h,i){
     return '<option value="'+i+'"'+(imp.mapping[f[0]]===i?" selected":"")
      +">"+esc(h||("第"+(i+1)+"列"))+"</option>"}).join("")
   +'</select></label>'}).join("");
 var preview=an.items.slice(0,10).map(function(it){
  return "<tr><td>"+it.rowNo+"</td>"
   +def.fields.map(function(f){
     return "<td>"+esc(it.data[f[0]]||"")+"</td>"}).join("")
   +"<td>"+(it.status==="new"?'<span class="badge b-free">'
     +((imp.kind==="memberCoupon"||imp.kind==="couponPhones")?"可发":"新增")+'</span>'      :it.status==="dup"?'<span class="badge b-res">重复</span>'
     :'<span class="badge" style="background:#fee4e2;color:#b42318">无效</span>')
   +(it.reason?'<div class="muted">'+esc(it.reason)+"</div>":"")+"</td></tr>"}).join("");
 showModal("<h2>"+def.title+" · 预览</h2>"
  +'<p class="muted">文件：'+esc(imp.file)+" · 共 "+an.counts.total
  +" 行 · 新增 "+an.counts.newN+" · 重复 "+an.counts.dupN
  +" · 无效 "+an.counts.invalidN+"（无效行不导入）</p>"
  +'<b>字段对应</b><div class="cols" style="margin:10px 0">'+mapHtml+"</div>"
  +'<div class="row"><label>重复处理 <select id="imp-dup" aria-label="重复处理">'
  +def.dup.map(function(o){
    return '<option value="'+o[0]+'"'+(imp.dup===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label><button class="btn" data-act="imp-refresh">按对应刷新预览</button></div>'
  +'<div style="overflow-x:auto;margin-top:14px"><table><tr><th>行</th>'
  +def.fields.map(function(f){return "<th>"+f[1]+"</th>"}).join("")
  +"<th>状态</th></tr>"+preview+"</table></div>"
  +(an.items.length>10?'<p class="muted">只预览前 10 行，确认后全部导入。</p>':"")
  +(function(){var errs=an.items.filter(function(it){return it.status==="invalid"});
    return errs.length?'<h3 style="margin-top:14px">错误行（'+errs.length+' 行，不导入）</h3>'
     +errs.slice(0,30).map(function(it){
       return '<p class="muted">第 '+it.rowNo+" 行："+esc(it.reason)+"</p>"}).join("")
     +(errs.length>30?'<p class="muted">错误行太多，只显示前 30 行。</p>':""):""})()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="imp-confirm">确认导入</button></div>',true)}
function impReadModalState(){
 var imp=window._imp;if(!imp)return;
 $$(".imp-map").forEach(function(sel){
  imp.mapping[sel.getAttribute("data-f")]=parseInt(sel.value,10)});
 var dup=document.getElementById("imp-dup");
 if(dup)imp.dup=dup.value}
function impExcelDate(v){
 v=String(v||"").trim();
 if(/^\d{5}(\.\d+)?$/.test(v)){
  var sn=Math.floor(parseFloat(v));
  if(sn<20000||sn>80000)return "";
  var d=new Date(Date.UTC(1899,11,30)+sn*86400000);
  return fmtLocalDate(d)}
 var m=v.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?$/);
 if(m){var yy=+m[1],mm=+m[2],dd=+m[3];
  var chk=new Date(Date.UTC(yy,mm-1,dd));
  if(chk.getUTCFullYear()!==yy||chk.getUTCMonth()!==mm-1||chk.getUTCDate()!==dd)
   return "";
  return m[1]+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[3]).slice(-2)}
 return v}
