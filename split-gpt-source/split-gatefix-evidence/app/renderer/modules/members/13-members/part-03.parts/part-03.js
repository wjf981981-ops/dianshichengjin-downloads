function memPointsExpireCheck(manual){
 ensureMemberCfg();
 var days=S.memberRules.pointsValidDays||0;
 if(!days){if(manual)toast("积分有效期设为长期，不清理");return 0}
 var n=0;
 S.members.forEach(function(m){
  /* T778 按批次过期: 只清已到期批次, 未到期批次保留;
     老会员无批次先合成历史批次, 无到期日按有效期从今天起算补生成 */
  pointsBatchReconcile(m,Math.max(0,+m.points||0));
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&!b.expireAt)b.expireAt=couponDatePlus(days)});
  var expired=0,expiredBatches=0;
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&b.expireAt&&localToday()>b.expireAt){
    expired+=+b.remain;expiredBatches++;b.remain=0}});
  if(expired>0){
   m.pointsBatches=m.pointsBatches.filter(function(b){return +b.remain>0});
   m.points=Math.max(0,(+m.points||0)-expired);
   memberLedger(m,"积分过期",0,-expired,
    "积分到期清零（"+expiredBatches+"个批次）");
   pointsBatchRefreshExpire(m);n++}
  else pointsBatchRefreshExpire(m)});
 if(n>0&&typeof save==="function")save(); /* 清零+流水立即落盘, 崩溃不重复记 */
 if(manual){render();toast(n?"已清理 "+n+" 位会员的过期积分":"没有过期积分")}
 return n}
function memberCardSchemeHtml(){
 ensureMemberCfg();
 var h='<div class="card" id="memberScheme" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员卡方案设置</h3>'
  +'<span class="badge b-free">已启用 '
  +S.memberCardSchemes.filter(function(x){return x.on}).length+' 个</span>'
  +'<span class="muted">扫码/小程序办会员按启用方案自动送</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="scheme-add">＋ 新建卡方案</button></div>';
 h+=S.memberCardSchemes.map(function(sc){
  return '<div class="mp-row"'+(sc.on?"":' style="opacity:.62"')+'>'
   +'<div class="mp-main"><b>'+esc(sc.name)+'</b>'
   +'<div class="mp-meta"><span class="badge">'+esc(sc.level||"普通")+'卡</span>'
   +'<span class="badge '+(sc.on?"b-free":"b-gray")+'">'
   +(sc.on?"已启用 · 办会员自动送":"已关闭")+"</span>"
   +(sc.price?'<span class="badge">开卡价 '+money(sc.price)+"</span>":"")
   +(sc.giftCoupon?'<span class="badge">送满'+(sc.giftThreshold||0)
     +"减"+sc.giftCoupon+"券</span>":"")
   +(sc.giftPoints?'<span class="badge">送'+sc.giftPoints+"积分</span>":"")
   +(sc.giftBalance?'<span class="badge">送余额'+money(sc.giftBalance)+"</span>":"")
   +"</div>"
   +'<div class="mp-form" style="margin-top:10px">'
   +'<label class="f"><span>方案名</span><input id="sc-name-'+sc.id+'" value="'+esc(sc.name)+'"></label>'
   +'<label class="f"><span>开卡等级</span><select id="sc-level-'+sc.id+'">'
   +memberLevelsSorted().map(function(l){
     return '<option'+(sc.level===l.name?" selected":"")+">"+esc(l.name)+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>开卡价（元）</span><input id="sc-price-'+sc.id+'" type="number" min="0" value="'+(sc.price||0)+'"></label>'
   +'<label class="f"><span>送券金额（元）</span><input id="sc-coupon-'+sc.id+'" type="number" min="0" value="'+(sc.giftCoupon||0)+'"></label>'
   +'<label class="f"><span>券门槛（元）</span><input id="sc-th-'+sc.id+'" type="number" min="0" value="'+(sc.giftThreshold||0)+'"></label>'
   +'<label class="f"><span>送积分</span><input id="sc-points-'+sc.id+'" type="number" min="0" value="'+(sc.giftPoints||0)+'"></label>'
   +'<label class="f"><span>送余额（元）</span><input id="sc-balance-'+sc.id+'" type="number" min="0" value="'+(sc.giftBalance||0)+'"></label>'
   +"</div></div>"
   +mktSwitchHtml(sc.on,"scheme-toggle",sc.id)
   +'<button class="btn pri" data-act="scheme-save" data-id="'+sc.id+'">保存</button>'
   +'<button class="mini red" data-act="scheme-del" data-id="'+sc.id+'">删除</button></div>'}).join("");
 return h+"</div>"}
