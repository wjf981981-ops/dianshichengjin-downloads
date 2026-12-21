/* split-deep2: modules/members/13-members.js 第699-1480行 (part 2/4), 须按 loader 顺序加载, 函数体逐字未改 */
function showMemberDetail(id){
 ensureMemberCfg();
 var md=memberById(id);if(!md)return;
 var tx=memDetailTx||"全部";
 var allLed=allMemberLedger()
  .filter(function(x){return memberOwnsLedger(md,x)});
 var mbills=S.bills.filter(function(b){
  return memberOwnsBill(md,b)&&!b.voided})
  .sort(function(a,b){return (b.date+b.time)<(a.date+a.time)?-1:1});
 var balLed=allLed.filter(function(x){
  return (x.amount||0)!==0
   &&["储值","储值赠送","储值消费","储值调整","储值充值","退款退余额",
     "积分兑换","活动赠余额","开卡礼余额","入会赠送","储值返现",
     "储值助力返现","储值分销","礼品卡","权益卡退款","导入开卡",
     "会员导入","余额调整"].indexOf(x.type)>=0});
 var ptsLed=allLed.filter(function(x){return (x.points||0)!==0});
 var couponLed=allLed.filter(function(x){
  return ["用券","权益卡核销","退券","发券"].indexOf(x.type)>=0});
 function chip(v){
  var on=tx===v;
  return '<button data-act="mem-detail-tx" data-id="'+id+'" data-v="'+v
   +'" style="padding:8px 16px;border-radius:999px;cursor:pointer;font-size:15px;'
   +'border:1px solid '+(on?"#d9b96f":"rgba(217,185,111,.35)")
   +';background:'+(on?"#d9b96f":"transparent")
   +';color:'+(on?"#1a1408":"inherit")+'">'+v+"</button>"}
 var h="<h2>会员详情 · "+esc(md.name)+"</h2>"
  +'<div class="info-grid">'
  +'<div><div class="l">等级</div><div class="v">'+esc(md.level)+"</div></div>"
  +'<div><div class="l">本金余额</div><div class="v">'+money(md.balance-(md.giftBalance||0))+"</div></div>"
  +'<div><div class="l">赠送余额</div><div class="v">'+money(md.giftBalance||0)+"</div></div>"
  +'<div><div class="l">积分</div><div class="v">'+md.points+"</div></div>"
  +'<div><div class="l">累计消费</div><div class="v">'+money(memberSpentBills(md))+"</div></div>"
  +'<div><div class="l">消费单数</div><div class="v">'+mbills.length+" 单</div></div>"
  +'<div><div class="l">会员卡号</div><div class="v" style="font-size:14px">'+esc(md.cardNo)+"</div></div>"
  +'<div><div class="l">卡状态</div><div class="v">'+esc(md.cardStatus)+"</div></div>"
  +'<div><div class="l">性别</div><div class="v">'+esc(md.gender||"—")+"</div></div>"
  +'<div><div class="l">开卡费</div><div class="v">'+money(md.cardFee||0)+(md.cardFeeMethod?" · "+esc(md.cardFeeMethod):"")+"</div></div>"
  +'<div><div class="l">地址</div><div class="v" style="font-size:14px">'+esc(md.address||"—")+"</div></div>"
  +'<div><div class="l">备注</div><div class="v" style="font-size:14px">'+esc(md.note||"—")+"</div></div></div>"
  +'<div class="cols"><label class="f"><span>姓名</span><input id="md-name" value="'+esc(md.name)+'"></label>'
  +'<label class="f"><span>手机号</span><input id="md-phone" value="'+esc(md.phone)+'"></label>'
  +'<label class="f"><span>性别</span><select id="md-gender" aria-label="性别">'
  +["男","女"].map(function(g){return '<option'+(md.gender===g?" selected":"")+">"+g+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>生日</span><input id="md-birthday" type="date" value="'
  +(md.birthday&&md.birthday.length>5?esc(md.birthday):"")+'"></label>'
  +'<label class="f"><span>等级</span><select id="md-level">'
  +memberLevelsSorted().map(function(l){
    return '<option'+(l.name===md.level?" selected":"")+">"+esc(l.name)+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>会员价分组</span><select id="md-mpgroup" aria-label="会员价分组">'+mpGroupOptions(md.mpGroupId||"")+'</select></label>'
  +pickChecks("md-tags","标签",tagPickOpts().slice(1).map(function(o){return o[0]}),(md.tags||[]).join(","),true)
  +'<label class="f"><span>卡类型</span><select id="md-cardtype">'
  +["个人卡","家庭卡","企业卡"].map(function(t){
    return '<option'+(md.cardType===t?" selected":"")+">"+t+"</option>"}).join("")
  +'</select></label>'
  +'<label class="f"><span>企业/家庭名称</span><input id="md-company" value="'
  +esc(md.company||"")+'"></label>'
  +pickChecks("md-family","副卡（选会员）",(S.members||[]).filter(function(m){return m.id!==md.id}).map(function(m){return [m.phone,m.name+" "+m.phone]}),(md.familyPhones||[]).join(","),true)
  +'<label class="f"><span>黑名单原因</span><input id="md-black-reason" value="'
  +esc(md.blackReason||"")+'" placeholder="拉黑时填"></label>'
  +'<label class="f"><span>地址</span><input id="md-address" value="'
  +esc(md.address||"")+'" placeholder="地址（可不填）"></label>'
  +'<label class="f"><span>备注</span><input id="md-note" value="'
  +esc(md.note||"")+'" placeholder="备注（可不填）"></label>'
  +'</div>'
  +'<p class="muted">渠道 '+esc(md.source||"—")+" · 人群 "+esc(memSegment(md))
  +" · 标签 "+esc(memAutoTags(md).join("、")||"—")
  +(md.levelExpireAt?" · 等级到期 "+esc(md.levelExpireAt):"")
  +(md.pointsExpireAt?" · 积分到期 "+esc(md.pointsExpireAt):"")
  +(md.blacklist?" · <b>黑名单中</b>":"")+"</p>"
  +((md.pointsBatches||[]).filter(function(b){return +b.remain>0}).length
   ?'<p class="muted" id="points-batches">积分批次：'
    +(md.pointsBatches||[]).filter(function(b){return +b.remain>0})
     .map(function(b){return b.remain+"分（"+esc(b.earnedAt||"历史")
      +"得，"+(b.expireAt?esc(b.expireAt)+"到期":"长期")+"）"}).join(" · ")
    +"</p>":"")
  +'<div class="row"><button class="btn pri" data-act="member-detail-save" data-id="'+id+'">保存资料</button>'
  +(md.blacklist
    ?'<button class="btn" data-act="member-blacklist" data-id="'+id+'" data-v="0">移出黑名单</button>'
    :'<button class="btn danger" data-act="member-blacklist" data-id="'+id+'" data-v="1">加入黑名单</button>')
  +'<button class="btn" data-act="member-card" data-id="'+id+'">会员卡</button>'
  +'<button class="btn" data-act="member-recharge" title="储值 Ctrl+Shift+C" data-id="'+id+'">储值</button>'
  +'<button class="btn" data-act="member-balance-adjust" data-id="'+id+'">调整储值金额</button>'
  +'<button class="btn" data-act="member-points-adjust" data-id="'+id+'">积分增减</button>'
  +'<button class="btn" data-act="member-points" data-id="'+id+'">积分兑换</button>'
  +'<button class="btn" data-act="member-coupon-one" data-id="'+id+'">发券</button>'
  +'<button class="btn" data-act="member-sms-one" data-id="'+id+'">发短信</button>'
  +'<button class="btn danger" data-act="member-del" data-id="'+id+'">删除会员</button>'

  +'<h3 style="margin:22px 0 10px">交易记录</h3>'
  +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px">'
  +["全部","消费账单","储值流水","积分流水","券核销"].map(chip).join("")
  +"</div>";
 if(tx==="全部"||tx==="消费账单"){
  h+='<h3 style="margin:16px 0 8px">消费账单（'+mbills.length+' 单 · '
   +money(mbills.reduce(function(a,b){return a+(b.paid||0)},0))+'）</h3>'
   +(mbills.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>日期</th><th>单号</th><th>桌台</th><th>金额</th><th>支付方式</th>"
     +"<th>优惠抵扣</th><th>储值抵扣</th></tr>"
     +mbills.slice(0,100).map(function(b){
       return "<tr><td>"+esc(b.date)+" "+esc(b.time||"")+"</td><td>"+esc(b.id)
        +"</td><td>"+esc(b.label||"")+"</td><td>"+money(b.paid)
        +"</td><td>"+esc(b.method||"")+"</td><td>"
        +money((b.coupon||0)+(b.promoOff||0)+(b.memberPromoOff||0)+(b.discAmt||0))
        +"</td><td>"+money(b.balUsed||0)+"</td></tr>"}).join("")
     +"</table></div>"
     +(mbills.length>100?'<p class="muted">只显示最近100单。</p>':"")
     :'<p class="muted">暂无消费账单</p>')}
 if(tx==="全部"||tx==="储值流水"){
  h+='<h3 style="margin:16px 0 8px">储值流水（'+balLed.length+' 条）</h3>'
   +(balLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>金额</th><th>余额</th><th>说明</th></tr>"
     +balLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +((x.amount>0?"+":"")+money(x.amount))+"</td><td>"
        +(x.balanceAfter==null?"—":money(x.balanceAfter))+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     +(balLed.length>100?'<p class="muted">只显示最近100条。</p>':"")
     :'<p class="muted">暂无储值流水</p>')}
 if(tx==="全部"||tx==="积分流水"){
  h+='<h3 style="margin:16px 0 8px">积分流水（'+ptsLed.length+' 条）</h3>'
   +(ptsLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>积分</th><th>积分余额</th><th>说明</th></tr>"
     +ptsLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +((x.points>0?"+":"")+x.points)+"</td><td>"
        +(x.pointsAfter==null?"—":x.pointsAfter)+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     +(ptsLed.length>100?'<p class="muted">只显示最近100条。</p>':"")
     :'<p class="muted">暂无积分流水</p>')}
 if(tx==="全部"||tx==="券核销"){
  var usedCoupons=(md.coupons||[]).filter(function(c){return c.used});
  h+='<h3 style="margin:16px 0 8px">券核销（'+couponLed.length+' 条）</h3>'
   +(couponLed.length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>时间</th><th>类型</th><th>抵扣金额</th><th>说明</th></tr>"
     +couponLed.slice(0,100).map(function(x){
       return "<tr><td>"+esc(x.time)+"</td><td>"+esc(x.type)+"</td><td>"
        +(x.amount?money(Math.abs(x.amount)):"—")+"</td><td>"
        +esc(x.note||"")+"</td></tr>"}).join("")
     +"</table></div>"
     :'<p class="muted">暂无券核销记录</p>')
   +'<h3 style="margin:16px 0 8px">他的优惠券（已用 '+usedCoupons.length
   +' 张 · 未用 '+((md.coupons||[]).length-usedCoupons.length)+' 张）</h3>'
   +((md.coupons||[]).length?'<div class="rep-wrap"><table class="rep-table"><tr>'
     +"<th>券名</th><th>类型</th><th>门槛</th><th>抵扣</th><th>状态</th>"
     +"<th>发放</th><th>到期</th><th>来源</th></tr>"
     +md.coupons.map(function(c){
       return "<tr><td>"+esc(c.name)+"</td><td>"+esc(c.type||"满减券")
        +"</td><td>"+(c.threshold?"满"+c.threshold:"无门槛")+"</td><td>"
        +money(c.amount)+"</td><td>"
        +(c.used?"已用 "+esc(String(c.usedAt||"").slice(0,10))
          :(c.expireAt&&c.expireAt<localToday()?"已过期":"未用"))
        +"</td><td>"+esc(String(c.issuedAt||"").slice(0,10))+"</td><td>"
        +esc(c.expireAt||"")+"</td><td>"+esc(c.source||"")+"</td></tr>"}).join("")
     +"</table></div>"
     :'<p class="muted">暂无优惠券</p>')}
 h+='<div class="foot"><button class="btn" data-act="close">关闭</button></div>';
 showModal(h,true)}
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
function impParseXlsx(buf){
 /* T691 解压上限: 条目数/单条解压/总解压/行数/列数/单格全封顶,
    zip 炸弹式 xlsx 明确拒绝不撑爆渲染进程; 多工作表全部读取并提示 */
 var XLSX_MAX_ENTRIES=200,XLSX_MAX_ENTRY=24*1024*1024,XLSX_MAX_TOTAL=32*1024*1024,
  XLSX_MAX_ROWS=50000,XLSX_MAX_COLS=200,XLSX_MAX_CELL=10000,XLSX_MAX_SHEETS=20;
 if(!buf||buf.byteLength>64*1024*1024)
  return Promise.reject(new Error("Excel 文件太大了，请拆分后再导入"));
 var dv=new DataView(buf),eocd=-1;
 for(var i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-66000);i--){
  if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}}
 if(eocd<0)return Promise.reject(new Error("不是有效的 Excel 文件"));
 var count=dv.getUint16(eocd+10,true),cdOff=dv.getUint32(eocd+16,true);
 if(count>XLSX_MAX_ENTRIES)
  return Promise.reject(new Error("Excel 里文件太多，已拒绝导入"));
 var entries={},p=cdOff,totalUncomp=0;
 for(var n=0;n<count;n++){
  if(p+46>buf.byteLength||dv.getUint32(p,true)!==0x02014b50)break;
  var method=dv.getUint16(p+10,true),compSize=dv.getUint32(p+20,true),
   uncompSize=dv.getUint32(p+24,true);
  var nameLen=dv.getUint16(p+28,true),extraLen=dv.getUint16(p+30,true),
   commentLen=dv.getUint16(p+32,true),localOff=dv.getUint32(p+42,true);
  var name=new TextDecoder().decode(new Uint8Array(buf,p+46,nameLen));
  if(uncompSize>XLSX_MAX_ENTRY)
   return Promise.reject(new Error("Excel 内容太大了（单表超限），请拆分后再导入"));
  totalUncomp+=uncompSize;
  if(totalUncomp>XLSX_MAX_TOTAL)
   return Promise.reject(new Error("Excel 内容太大了（解压超限），请拆分后再导入"));
  entries[name]={method:method,compSize:compSize,uncompSize:uncompSize,localOff:localOff};
  p+=46+nameLen+extraLen+commentLen}
 function readEntry(name){
  var e=entries[name];if(!e)return Promise.resolve(null);
  var lp=e.localOff;
  if(lp+30>buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var nl=dv.getUint16(lp+26,true),xl=dv.getUint16(lp+28,true);
  var start=lp+30+nl+xl;
  if(start+e.compSize>buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var bytes=new Uint8Array(buf,start,e.compSize);
  if(e.method===0){
   if(bytes.byteLength>XLSX_MAX_ENTRY)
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
    if(got>XLSX_MAX_ENTRY){try{reader.cancel()}catch(err){}
     throw new Error("Excel 内容太大了（解压超限），请拆分后再导入")}
    chunks.push(x.value);return pump()})}
   return pump()}
  return Promise.reject(new Error("Excel 压缩格式不支持，请另存为 CSV 再导入"))}
 function xmlText(ab){return ab?new TextDecoder("utf-8").decode(ab):""}
 var sheetNames=Object.keys(entries).filter(function(k){
  return /^xl\/worksheets\/sheet\d+\.xml$/.test(k)})
  .sort(function(a,b){
   return (parseInt(a.match(/sheet(\d+)/)[1],10)||0)-
    (parseInt(b.match(/sheet(\d+)/)[1],10)||0)});
 if(!sheetNames.length)return Promise.reject(new Error("Excel 里没找到工作表"));
 if(sheetNames.length>XLSX_MAX_SHEETS)
  return Promise.reject(new Error("Excel 工作表太多了，请拆分后再导入"));
 return Promise.all([readEntry("xl/sharedStrings.xml")]
  .concat(sheetNames.map(readEntry)))
 .then(function(parts){
  var shared=[];
  if(parts[0]){var sdoc=new DOMParser().parseFromString(xmlText(parts[0]),"text/xml");
   Array.prototype.forEach.call(sdoc.getElementsByTagName("si"),function(si){
    if(shared.length>=200000)return;
    shared.push(Array.prototype.map.call(si.getElementsByTagName("t"),
     function(t){return t.textContent}).join("").slice(0,XLSX_MAX_CELL))})}
  var rows=[],truncatedCells=0;
  for(var si2=1;si2<parts.length;si2++){
   var doc=new DOMParser().parseFromString(xmlText(parts[si2]),"text/xml");
   var sheetRows=[];
   Array.prototype.forEach.call(doc.getElementsByTagName("row"),function(r){
    if(rows.length+sheetRows.length>=XLSX_MAX_ROWS)return;
    var row=[];
    Array.prototype.forEach.call(r.getElementsByTagName("c"),function(c){
     var ref=c.getAttribute("r")||"",col=0;
     var letters=(ref.match(/^[A-Z]+/)||[""])[0];
     for(var j=0;j<letters.length;j++)
      col=col*26+(letters.charCodeAt(j)-64);
     col=Math.max(0,col-1);
     if(col>=XLSX_MAX_COLS)return;
     var t=c.getAttribute("t"),vEl=c.getElementsByTagName("v")[0];
     var val="";
     if(t==="inlineStr"){var isEl=c.getElementsByTagName("is")[0];
      val=isEl?Array.prototype.map.call(isEl.getElementsByTagName("t"),
       function(x){return x.textContent}).join(""):""}
     else if(vEl){val=vEl.textContent;
      if(t==="s")val=shared[parseInt(val,10)]||""}
     if(val.length>XLSX_MAX_CELL){val=val.slice(0,XLSX_MAX_CELL);truncatedCells++}
     row[col]=val});
    for(var k=0;k<row.length;k++)if(row[k]==null)row[k]="";
    sheetRows.push(row)});
   sheetRows=sheetRows.filter(function(r){
    return r.some(function(c){return String(c).trim()!==""})});
   if(si2>1&&sheetRows.length&&rows.length&&
      sheetRows[0].join("\u0001")===rows[0].join("\u0001"))
    sheetRows=sheetRows.slice(1); /* 后续表同表头只读一次 */
   rows=rows.concat(sheetRows)}
  rows=rows.filter(function(r){
   return r.some(function(c){return String(c).trim()!==""})});
  rows.sheetCount=sheetNames.length;
  rows.sheetNames=sheetNames;
  rows.truncatedCells=truncatedCells;
  if(sheetNames.length>1)
   window._impSheetNotice="这个 Excel 有 "+sheetNames.length+" 个工作表，已全部读取";
  return rows})}
function impReadFile(file,kind){
 var name=file.name||"";
 if(/\.xls$/i.test(name)&&!/\.xlsx$/i.test(name)){
  toast("旧版 .xls 请在 Excel 里另存为 .xlsx 或 CSV 再导入");return}
 file.arrayBuffer().then(function(buf){
  if(/\.xlsx$/i.test(name))return impParseXlsx(buf);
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
  window._imp={kind:kind,file:name,headers:headers,rows:dataRows,
   couponId:window._couponImpTplId||"",
   mapping:impAutoMap(kind,headers),dup:kind==="member"?memberImportTpl().dup:IMP_DEFS[kind].dup[0][0]};
  impModal()})
 .catch(function(err){toast("导入文件读取失败："+(err&&err.message?err.message:"格式不对"))})}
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
function couponImpFindMember(d){
 var phone=couponImpNormPhone(d&&d.phone);
 var cardNo=String((d&&d.cardNo)||"").trim();
 if(!phone&&!cardNo)return{mem:null,error:"手机号和会员卡号至少填一项"};
 if(phone&&!/^1[3-9]\d{9}$/.test(phone))
  return{mem:null,error:"手机号不对（要 11 位手机号）；没有手机号可只填会员卡号"};
 var byPhone=phone?S.members.filter(function(m){return m.phone===phone})[0]:null;
 var byCards=cardNo?S.members.filter(function(m){
  return String(m.cardNo||"").trim()===cardNo}):[];
 if(cardNo&&byCards.length>1)
  return{mem:null,error:"卡号 "+cardNo+" 对应多个会员，不能确定发给谁"};
 var byCard=byCards[0]||null;
 if(phone&&cardNo){
  if(!byPhone&&!byCard)return{mem:null,error:"手机号和卡号都不是会员，跳过不发"};
  if(!byPhone)return{mem:null,error:"手机号不是会员，但卡号是会员，两项对不上，跳过不发"};
  if(!byCard)return{mem:null,error:"卡号不是会员，但手机号是会员，两项对不上，跳过不发"};
  if(byPhone.id!==byCard.id)
   return{mem:null,error:"手机号和卡号不是同一个会员，跳过不发"};
  return{mem:byCard,error:""}}
 if(cardNo)return byCard?{mem:byCard,error:""}
  :{mem:null,error:"卡号不是会员，跳过不发"};
 return byPhone?{mem:byPhone,error:""}
  :{mem:null,error:"手机号不是会员，跳过不发"}}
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
function impIsExampleRow(kind,d){
 if(kind==="member")return (d.name==="王先生"&&d.phone==="13800001111"&&(d.cardNo==="100001"||d.cardNo==="100002"))
  ||(d.name==="李女士"&&d.phone==="13900002222"&&(d.cardNo==="100001"||d.cardNo==="100002"));
 if(kind==="dish")return (d.name==="招牌水煮鱼"&&d.cat==="招牌菜"&&String(d.price)==="88")
  ||(d.name==="清炒时蔬"&&d.cat==="素菜"&&String(d.price)==="18");
 if(kind==="stock")return (d.name==="鸭血"&&String(d.qty)==="10"&&d.supplier==="蔬菜配送中心")
  ||(d.name==="五花肉"&&String(d.qty)==="12"&&d.supplier==="鑫源肉类批发");
 if(kind==="memberCoupon")return (d.phone==="13800001111"&&d.name==="满100减15回头券")
  ||(d.phone==="13900002222"&&d.name==="9折券")
  ||(!d.phone&&String(d.cardNo||"").trim()==="100001"&&d.name==="9折券")
  ||(d.phone==="13700003333"&&d.name==="代金券50");
 if(kind==="couponPhones")return (d.phone==="13800001111"&&String(d.count)==="1")
  ||(d.phone==="13900002222"&&String(d.count)==="2")
  ||(!d.phone&&String(d.cardNo||"").trim()==="100001"&&String(d.count)==="2");
 return false}
function impAnalyze(){
 var imp=window._imp,kind=imp.kind,map=imp.mapping;
 var items=[],seen={},seenCard={},seenPhone={};
 var existing={},existingCard={};
 if(kind==="member")S.members.forEach(function(m){
  if(m.phone&&!existing[m.phone])existing[m.phone]=m;
  if(m.cardNo)existingCard[String(m.cardNo).trim()]=m});
 if(kind==="dish")S.dishes.forEach(function(d){existing[d.name]=d});
 if(kind==="stock"){ensureStockCfg();
  S.inventory.forEach(function(i){existing[i.name]=i})}
 imp.rows.forEach(function(row,i){
  var d={};
  IMP_DEFS[kind].fields.forEach(function(f){d[f[0]]=impVal(row,map,f[0])});
  var it={rowNo:i+2,data:d,status:"new",reason:""};
  if(impIsExampleRow(kind,d)){it.status="invalid";
   it.reason="模板示例行，不导入（改成自己的数据再导入）"}
  else if(kind==="member"){
   d.phone=d.phone.replace(/[\s\-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
   d.cardNo=String(d.cardNo||"").trim();
   var reqMiss=IMP_DEFS.member.fields.filter(function(f){
     return f[0]!=="phone"&&f[0]!=="cardNo"
      &&memberImportTpl().required[f[0]]&&memberImportTpl().on[f[0]]
      &&!String(d[f[0]]||"").trim()}).map(function(f){return f[1]});
   if(!d.phone&&!d.cardNo){it.status="invalid";
    it.reason="手机号和会员卡号至少填一项（红色标注），两项都空不能导入"}
   else if(reqMiss.length){it.status="invalid";
    it.reason="必填未填："+reqMiss.join("、")}
   else if(d.phone&&!/^1[3-9]\d{9}$/.test(d.phone)){it.status="invalid";
    it.reason="手机号不对（要 11 位手机号）"}
   else if(d.cardNo&&seenCard[d.cardNo]){it.status="dup";
    it.reason="文件内重复卡号 "+d.cardNo}
   else if(d.cardNo&&existingCard[d.cardNo]){it.status="dup";
    it.reason="卡号 "+d.cardNo+" 已是会员（"+existingCard[d.cardNo].name+"）"}
   else if(!d.cardNo&&seenPhone[d.phone]){it.status="dup";
    it.reason="文件内重复手机号（没卡号分不清，给他加个卡号就能分开导入）"}
   else if(!d.cardNo&&existing[d.phone]){it.status="dup";
    it.reason="已是会员（同手机号没填卡号；填不同卡号可作为另一个会员导入）"}
   else if(d.cardNo&&d.phone&&(seenPhone[d.phone]||existing[d.phone])){
    it.reason="同手机号不同卡号 "+d.cardNo+"，按两个会员导入，余额积分各记各的"}
   else if(d.cardNo&&!d.phone){
    it.reason="只填卡号，按实体卡会员导入（无手机号）"}
   if(d.cardNo)seenCard[d.cardNo]=1;
   if(d.phone)seenPhone[d.phone]=1}
  else if(kind==="dish"){
   if(!d.name){it.status="invalid";it.reason="没填菜名"}
   else if(d.price!==""&&validPrice(impNum(d.price))==null){
    it.status="invalid";it.reason="价格不对（0–999999.99）"}
   else if(seen[d.name]){it.status="dup";it.reason="文件内同名菜品"}
   else if(existing[d.name]){it.status="dup";it.reason="已有同名菜品"}
   seen[d.name]=1}
  else if(kind==="memberCoupon"||kind==="couponPhones"){
   ensureMemberCfg();ensureMarketingCfg();
   d.phone=couponImpNormPhone(d.phone);
   d.cardNo=String(d.cardNo||"").trim();
   var found=couponImpFindMember(d),mem=found.mem;
   var cnt=parseInt(d.count,10);
   if(found.error){it.status="invalid";it.reason=found.error}
   else if(kind==="memberCoupon"&&!String(d.name||"").trim()){
    it.status="invalid";it.reason="没填优惠券名称"}
   else if(d.count!=null&&String(d.count).trim()!==""
    &&(isNaN(cnt)||cnt<1||cnt>100)){it.status="invalid";
    it.reason="张数不对（1-100）"}
   else if(kind==="couponPhones"){
    var tpl0=S.coupons.filter(function(c){
     return c.id===imp.couponId})[0];
    if(!tpl0){it.status="invalid";it.reason="先选已有优惠券"}
    else if(!tpl0.on){it.status="invalid";
     it.reason="这张券已关闭，先启用再发"}
    else if(seen[mem.id]){it.status="dup";
     it.reason="文件内重复会员（同一手机号/卡号）"}
    else if((mem.coupons||[]).some(function(c){
      return !c.used&&c.tplId===tpl0.id})){it.status="dup";
     it.reason="已有此券未用，重复导入"}
    seen[mem.id]=1}
   else{
    var parsed=couponImpParse(d);
    var existTpl=couponImpFindTpl(String(d.name).trim(),parsed);
    if(parsed.type&&COUPON_IMP_TYPES.indexOf(parsed.type)<0){
     it.status="invalid";
     it.reason="类型不对（满减券/折扣券/菜品券/代金券/兑换券）"}
    else if(parsed.expireAt&&!/^\d{4}-\d{2}-\d{2}$/.test(parsed.expireAt)){
     it.status="invalid";it.reason="有效期至格式不对（年-月-日）"}
    else if(parsed.expireAt&&parsed.expireAt<localToday()){
     it.status="invalid";it.reason="有效期至已过期"}
    else if(!existTpl&&!parsed.amtGiven){it.status="invalid";
     it.reason="无同名已有券，面额或折扣要填"}
    else if(!existTpl&&parsed.type==="折扣券"
     &&!(parsed.discountRate>0&&parsed.discountRate<10)){
     it.status="invalid";it.reason="折扣不对（填 9 表示 9 折）"}
    else if(!existTpl&&parsed.type!=="折扣券"&&!(parsed.amount>0)){
     it.status="invalid";it.reason="面额不对（要大于 0）"}
    else{
     var key=mem.id+"|"+String(d.name).trim()+"|"+parsed.type
      +"|"+parsed.amount+"|"+parsed.discountRate+"|"+parsed.expireAt;
     var effName=String(d.name).trim();
     var hasSame=(mem.coupons||[]).some(function(c){
      return !c.used&&c.name===effName
       &&(!parsed.amtGiven||((c.amount||0)===parsed.amount
         &&(c.discountRate||0)===parsed.discountRate))});
     if(seen[key]){it.status="dup";it.reason="文件内重复行"}
     else if(hasSame){it.status="dup";
      it.reason="已有同名未用券，重复导入"}
     seen[key]=1}}}
  else{
   if(!d.name){it.status="invalid";it.reason="没填原料名"}
   else if(d.qty!==""&&(impNum(d.qty)==null||impNum(d.qty)<0)){
    it.status="invalid";it.reason="数量不对"}
   else if(d.cost!==""&&d.cost!=null&&(impNum(d.cost)==null||impNum(d.cost)<0)){
    it.status="invalid";it.reason="成本价不对"}
   else if(d.warn!==""&&d.warn!=null&&(impNum(d.warn)==null||impNum(d.warn)<0)){
    it.status="invalid";it.reason="安全库存不对"}
   else if(d.expire&&!/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(String(d.expire).trim())
    &&impNum(d.expire)==null){
    it.status="invalid";it.reason="批次效期格式不对（年-月-日）"}
   else if(existing[d.name]&&d.unit&&existing[d.name].unit
    &&d.unit!==existing[d.name].unit){
    it.status="invalid";
    it.reason="单位和已有原料不一致（已有 "+existing[d.name].unit
     +"，文件 "+d.unit+"），改成一致再导入"}
   else if(existing[d.name]){it.status="dup";it.reason="已有原料（同名多行按多批次）"}}
  items.push(it)});
 var counts={total:items.length,newN:0,dupN:0,invalidN:0};
 items.forEach(function(it){
  if(it.status==="new")counts.newN++;
  else if(it.status==="dup")counts.dupN++;
  else counts.invalidN++});
 return{items:items,counts:counts}}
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
