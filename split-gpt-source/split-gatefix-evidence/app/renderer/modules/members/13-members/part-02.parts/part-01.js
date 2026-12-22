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
