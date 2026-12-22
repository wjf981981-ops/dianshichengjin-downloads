var VOICE_PRESET_PHRASES=[
 ["收款到账","pay_received"],["收款成功","pay_success"],["结账成功","checkout_success"],
 ["扫码下单","scan_order"],["新订单来了","new_order"],["呼叫服务员","call_waiter"],
 ["预订客人已到店","reserve_arrived"],["打印故障","print_fault"],
 ["补打成功","reprint_success"],["库存预警","stock_warn"],["请及时补货","restock"],
 ["已沽清","soldout"],["已恢复供应","soldout_recover"],["请取餐","order_done"],
 ["点餐已同步后厨","sync_kitchen"],["已同步后厨","sync_kitchen"],
 ["手机尾号","phone_tail_prefix"],["找您","change_prefix"],["实收","received_prefix"],
 ["应收","due_prefix"],["会员余额","balance_prefix"],["当前积分","points_prefix"],
 ["只剩","only_left"],["合计","total_word"],["优惠","discount_word"],
 ["开始营业啦祝您生意兴隆","open_store"],
 ["打烊啦今天辛苦啦","close_store"],
 ["交班完成辛苦啦","shift_handover"],
 ["日结完成今天的账都对好啦","day_close"],
 ["数据备份完成放心啦","backup_done"],
 ["备份没成功请检查一下哦","backup_fail"],
 ["有新版本可以升级啦","upgrade_ready"],
 ["升级完成已经是最新版啦","upgrade_done"],
 ["网络断开啦先本地营业数据不会丢哦","offline"],
 ["网络恢复啦数据同步中","online"],
 ["数据同步完成","sync_done"],
 ["同步没成功稍后会自动重试","sync_fail"],
 ["现金清点完成","cash_count_done"],
 ["加菜成功已同步后厨","add_dish"],
 ["菜品已加入","dish_added"],
 ["退菜成功","return_dish"],
 ["赠菜成功","gift_dish"],
 ["催菜已发送后厨收到啦","urge_dish"],
 ["菜做好啦请上菜","dish_ready"],
 ["菜上齐啦","all_dishes_done"],
 ["转台成功","transfer_table"],
 ["合台成功","merge_table"],
 ["拆台成功","split_table"],
 ["清台完成","clear_table"],
 ["桌台已预订","table_reserved"],
 ["预结单已打印","prebill"],
 ["已挂单","hold_order"],
 ["取单成功","retrieve_order"],
 ["订单已取消","cancel_order"],
 ["接单成功","order_accepted"],
 ["订单超时啦请及时处理","order_timeout"],
 ["后厨有新订单啦","kitchen_new_order"],
 ["后厨催菜啦请加快出餐","kitchen_urge"],
 ["后厨单已打印","kitchen_print_done"],
 ["已恢复供应","soldout_recover"],
 ["已清空","cart_cleared"],
 ["客人已入座","guest_seated"],
 ["贵宾到店啦请接待","vip_arrived"],
 ["支付没成功请重试一下哦","pay_fail"],
 ["等待顾客付款","pay_waiting"],
 ["付款超时啦","pay_timeout"],
 ["扫码收款成功","pay_qr_success"],
 ["请扫码付款","scan_pay_please"],
 ["付款码不对哦请重新扫一下","pay_code_invalid"],
 ["退款成功","refund_success"],
 ["退款没成功请检查一下","refund_fail"],
 ["优惠已生效","discount_applied"],
 ["优惠券核销成功","coupon_used"],
 ["这张券不能用哦请看一下原因","coupon_invalid"],
 ["团购券核销成功","groupbuy_redeemed"],
 ["团购新订单来啦","groupbuy_new"],
 ["发票开好啦","invoice_done"],
 ["钱箱已打开","cash_drawer_open"],
 ["分单完成","split_bill"],
 ["AA结账完成","aa_done"],
 ["挂账成功","credit_success"],
 ["免单成功","free_success"],
 ["反结账成功","reverse_checkout"],
 ["账单已作废","void_bill"],
 ["会员余额支付成功","member_pay_success"],
 ["储值成功","member_recharge_success"],
 ["积分已到账","member_points"],
 ["会员升级啦恭喜恭喜","member_upgrade"],
 ["今天有会员过生日别忘了送祝福哦","member_birthday"],
 ["优惠券已发放","coupon_issued"],
 ["优惠券快到期啦","coupon_expire"],
 ["新会员加入欢迎欢迎","new_member_welcome"],
 ["新活动开始啦","activity_start"],
 ["活动结束啦","activity_end"],
 ["外卖新订单来啦请及时接单","delivery_new"],
 ["外卖已接单","delivery_accepted"],
 ["外卖顾客催单啦","delivery_urge"],
 ["外卖订单已取消","delivery_cancel"],
 ["外卖退款申请来啦请处理","delivery_refund"],
 ["外卖餐做好啦请打包","delivery_ready"],
 ["骑手已取餐","delivery_pickup"],
 ["外卖订单快超时啦","delivery_timeout"],
 ["骑手到店啦","rider_arrived"],
 ["新预订来啦","reserve_new"],
 ["预订客人快到啦准备接待哦","reserve_remind"],
 ["预订时间快到啦","reserve_time_remind"],
 ["预订已取消","reserve_cancel"],
 ["有客人取号等位啦","wait_new"],
 ["等位客人等太久啦","wait_timeout"],
 ["过号啦","wait_pass"],
 ["座位准备好啦","seat_ready"],
 ["有新客诉啦请及时处理","complaint_new"],
 ["有新评价啦","review_new"],
 ["有差评啦请及时处理","rating_bad"],
 ["采购到货啦请验收","purchase_arrived"],
 ["盘点完成","stock_count_done"],
 ["有原料快过期啦请及时处理","stock_expire"],
 ["原料用完啦请及时补货","stock_out"],
 ["库存不足啦","stock_low_suffix"],
 ["供应商付款完成","supplier_pay"],
 ["打印机恢复正常啦","printer_online"],
 ["打印机离线啦请检查一下","printer_offline"],
 ["打印机没纸啦请装纸","printer_no_paper"],
 ["打印机卡纸啦请处理一下","printer_jam"],
 ["打印成功","print_success"],
 ["打印队列有点忙请稍等","print_queue_full"],
 ["标签打印完成","label_print_done"],
 ["电子秤连接成功","scale_connected"],
 ["电子秤离线啦","scale_offline"],
 ["设备离线啦请检查一下","device_offline"],
 ["叫号完成","caller_done"],
 ["我在呢有什么可以帮您","assistant_hello"],
 ["好啦已经帮您弄好啦","assistant_done"],
 ["稍等一下哦我马上处理","assistant_wait"],
 ["不好意思我没听懂再说一次好吗","assistant_not_understand"],
 ["出了点小问题请再试一次哦","assistant_error"],
 ["拜拜欢迎下次再来","goodbye"],
 ["早上好新的一天生意兴隆","good_morning"],
 ["晚安今天辛苦啦","good_night"],
 ["生日快乐祝您天天开心","happy_birthday"],
 ["恭喜恭喜","congratulations"],
 ["祝您用餐愉快","enjoy_meal"],
 ["谢谢等待","thanks_wait"],
 ["不好意思让您久等啦","sorry_wait"],
 ["请稍等","please_wait"],
 ["马上来啦","coming"],
 ["请检查一下","please_check"],
 ["请及时处理","please_handle"],
 ["已完成","suffix_done"],
 ["已做好","dish_done_suffix"],
 ["餐好啦","meal_ready_suffix"],
 ["订单好啦","order_ready_suffix"],
 ["号餐好啦请取餐","pickup_ready_suffix"],
 ["号顾客请入座","seat_please_suffix"],].sort(function(a,b){return b[0].length-a[0].length});
function vpA(name){return {a:name}}
function vpNumSegs(n){
 n=Math.floor(Math.abs(n));
 if(n===0)return [vpA("num_0")];
 if(n>=100000000){var hi=Math.floor(n/100000000),lo=n%100000000;
  var s=vpNumSegs(hi);s.push(vpA("num_yi"));
  if(lo){if(lo<10000000)s.push(vpA("num_0"));s=s.concat(vpNumSegs(lo))}return s}
 if(n>=10000){var hi2=Math.floor(n/10000),lo2=n%10000;
  var s2=hi2<10?[vpA("wan_"+hi2)]:vpNumSegs(hi2).concat([vpA("num_wan")]);
  if(lo2){if(lo2<1000)s2.push(vpA("num_0"));s2=s2.concat(vpNumSegs(lo2))}return s2}
 if(n>=1000){var q=Math.floor(n/1000),r=n%1000,s3=[vpA("thousand_"+q)];
  if(r){if(r<100)s3.push(vpA("num_0"));s3=s3.concat(vpNumSegs(r))}return s3}
 if(n>=100){var h=Math.floor(n/100),r2=n%100,s4=[vpA("hundred_"+h)];
  if(r2){if(r2<10)s4.push(vpA("num_0"));s4=s4.concat(vpNumSegs(r2))}return s4}
 if(n>=20){var t=Math.floor(n/10),d=n%10,s5=[vpA("num_"+(t*10))];
  if(d)s5.push(vpA("num_"+d));return s5}
 return [vpA("num_"+n)]}
function vpDigitsSegs(str){
 var s=[],str2=String(str||"").toUpperCase();
 for(var i=0;i<str2.length;i++){var c=str2[i];
  if(c>="0"&&c<="9")s.push(vpA("num_"+c));
  else if(c>="A"&&c<="Z")s.push(vpA("letter_"+c.toLowerCase()))}
 return s}
function vpAmountSegs(str,suffixClip){
 var parts=String(str).split("."),intPart=parseInt(parts[0],10)||0,cents=0;
 if(parts[1])cents=parseInt((parts[1]+"00").slice(0,2),10)||0;
 var s=vpNumSegs(intPart);
 if(suffixClip){
  if(cents){s.push(vpA("unit_dot"));
   s=s.concat(vpDigitsSegs((cents<10?"0":"")+cents))}
  s.push(vpA(suffixClip));return s}
 s.push(vpA("yuan"));
 if(!cents){s.push(vpA("unit_zheng"));return s}
 var jiao=Math.floor(cents/10),fen=cents%10;
 if(jiao){s.push(vpA("num_"+jiao));s.push(vpA("unit_jiao"))}
 if(fen){s.push(vpA("num_"+fen));s.push(vpA("unit_fen"))}
 return s}
function vpCnNum(s){
 var map={"零":0,"一":1,"二":2,"两":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9};
 var units={"十":10,"百":100,"千":1000},result=0,current=null;
 for(var i=0;i<s.length;i++){var c=s[i];
  if(map[c]!==undefined)current=map[c];
  else if(units[c]){result+=(current===null?1:current)*units[c];current=null}
  else return null}
 return result+(current||0)}
function vpPrefixSegs(prefix){
 var p=String(prefix||"").trim();
 var m=p.match(/^([A-Za-z]{1,3}\d{1,4}|\d{1,5}|[零一二三四五六七八九两十百千]+)(号桌|桌|号)?$/);
 if(m&&(/[0-9A-Za-z]/.test(m[1])||m[2])){
  var s;
  if(/[A-Za-z]/.test(m[1]))s=vpDigitsSegs(m[1]);
  else if(/^\d+$/.test(m[1]))s=vpNumSegs(parseInt(m[1],10));
  else{var v=vpCnNum(m[1]);if(v===null)return [{t:p}];s=vpNumSegs(v)}
  if(m[2]==="号桌"){s.push(vpA("unit_hao"));s.push(vpA("unit_zhuo"))}
  else if(m[2]==="桌")s.push(vpA("unit_zhuo"));
  else if(m[2]==="号")s.push(vpA("unit_hao"));
  return s}
 return [{t:p}]}
var VP_UNIT_MAP={"号桌":["unit_hao","unit_zhuo"],"号":["unit_hao"],"桌":["unit_zhuo"],
 "人":["unit_ren"],"份":["unit_portion"],"道":["unit_dao"],"杯":["unit_bei"],
 "瓶":["unit_ping"],"斤":["unit_jin"],"公斤":["unit_kg"],"个":["unit_ge"],
 "件":["unit_jian"],"台":["unit_tai"],"单":["unit_dan"],"张":["unit_zhang"],
 "次":["unit_ci"],"天":["unit_tian"],"小时":["unit_hour"],"分钟":["unit_minute"],
 "积分":["unit_points"],"人份":["unit_ren","unit_portion"]};
function vpGenericSegs(text){
 var s=String(text||"").replace(/(\d)\.(\d)/g,"$1\u0001$2")
  .replace(/[，。！？、；：,.!?;:\s]/g,"").replace(/\u0001/g,".");
 if(!s||s.length>60)return null;
 var segs=[],i=0,presetChars=0;
 while(i<s.length){
  var rest=s.slice(i),m;
  if((m=rest.match(/^手机尾号(\d{4})/))){
   segs.push(vpA("phone_tail_prefix"));
   segs=segs.concat(vpDigitsSegs(m[1]));
   presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^(\d+(?:\.\d{1,2})?)元/))){
   segs=segs.concat(vpAmountSegs(m[1]));presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^(\d+(?:\.\d+)?)%/))){
   segs.push(vpA("percent_prefix"));
   segs=segs.concat(vpNumSegs(parseInt(m[1],10)));
   if(m[1].indexOf(".")>=0){segs.push(vpA("unit_dot"));
    segs=segs.concat(vpDigitsSegs(m[1].split(".")[1]))}
   presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^([A-Za-z]{1,3}\d{1,4})(号桌|桌|号)?/))){
   segs=segs.concat(vpDigitsSegs(m[1]));
   if(m[2])VP_UNIT_MAP[m[2]].forEach(function(u){segs.push(vpA(u))});
   presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^(\d+(?:\.\d+)?)(号桌|公斤|小时|分钟|积分|人份|号|桌|人|份|道|杯|瓶|斤|个|件|台|单|张|次|天)/))){
   if(m[1].indexOf(".")>=0){
    segs=segs.concat(vpNumSegs(parseInt(m[1],10)));
    segs.push(vpA("unit_dot"));
    segs=segs.concat(vpDigitsSegs(m[1].split(".")[1]))}
   else segs=segs.concat(vpNumSegs(parseInt(m[1],10)));
   VP_UNIT_MAP[m[2]].forEach(function(u){segs.push(vpA(u))});
   presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^\d{7,}/))){
   segs=segs.concat(vpDigitsSegs(m[0]));presetChars+=m[0].length;i+=m[0].length;continue}
  if((m=rest.match(/^\d+(?:\.\d+)?/))){
   if(m[0].indexOf(".")>=0){
    segs=segs.concat(vpNumSegs(parseInt(m[0],10)));
    segs.push(vpA("unit_dot"));
    segs=segs.concat(vpDigitsSegs(m[0].split(".")[1]))}
   else segs=segs.concat(vpNumSegs(parseInt(m[0],10)));
   presetChars+=m[0].length;i+=m[0].length;continue}
  var matched=null;
  for(var j=0;j<VOICE_PRESET_PHRASES.length;j++){
   if(rest.indexOf(VOICE_PRESET_PHRASES[j][0])===0){matched=VOICE_PRESET_PHRASES[j];break}}
  if(matched){segs.push(vpA(matched[1]));
   presetChars+=matched[0].length;i+=matched[0].length;continue}
  var last=segs[segs.length-1];
  if(last&&last.t)last.t+=s[i];else segs.push({t:s[i]});
  i++}
 if(!segs.length||!presetChars)return null;
 if(presetChars/s.length<0.45)return null;
 return segs}
function voicePresetSegments(text){
 var t=String(text||"").replace(/\s+/g,"").replace(/。$/,"");
 var exact=VOICE_PRESET_EXACT[t]||VOICE_PRESET_EXACT[t+"。"]
  ||VOICE_PRESET_EXACT[t.replace(/[，。！？、；：]/g,"")];
 if(exact)return [{a:exact}];
 var m;
 if((m=t.match(/^收款到账([\d.]+)元，(.+?)(?:支付)?$/))){
  var payMap={"微信":"yuan_wechat","支付宝":"yuan_alipay","现金":"yuan_cash",
   "刷卡":"yuan_card","会员余额":"yuan_balance","余额":"yuan_balance",
   "挂账":"yuan_credit","签单":"yuan_credit","免单":"yuan_free","组合":"yuan_combo"};
  if(payMap[m[2]])
   return [{a:"pay_received"}].concat(vpAmountSegs(m[1],payMap[m[2]]));
  return [{a:"pay_received"}].concat(vpAmountSegs(m[1]),[{t:m[2]+"支付"}])}
 if((m=t.match(/^(.+?)扫码下单$/)))return vpPrefixSegs(m[1]).concat([{a:"scan_order"}]);
 if((m=t.match(/^(.+?)呼叫服务员$/)))return vpPrefixSegs(m[1]).concat([{a:"call_waiter"}]);
 if((m=t.match(/^(.+?)(?:点餐)?已同步后厨$/)))
  return vpPrefixSegs(m[1]).concat([{a:"sync_kitchen"}]);
 if((m=t.match(/^请(\d+)号顾客取餐，?(.*)$/))){
  var ps=[{a:"please"}].concat(vpNumSegs(parseInt(m[1],10)),[{a:"pickup_suffix"}]);
  if(m[2])ps=ps.concat(vpGenericSegs(m[2])||[{t:m[2]}]);
  return ps}
 if((m=t.match(/^等位时间到，请(\d+)号(.+?)入座$/)))
  return [{a:"wait_time"},{a:"please"}].concat(vpNumSegs(parseInt(m[1],10)),[{a:"seat_suffix"}]);
 if((m=t.match(/^请(\d+)号(.+?)入座$/)))
  return [{a:"please"}].concat(vpNumSegs(parseInt(m[1],10)),[{a:"seat_suffix"}]);
 if((m=t.match(/^打印故障，(.+?)，单据已保留在补打队列，请检查打印机$/)))
  return [{a:"print_fault"},{t:m[1]},{a:"print_queue"}];
 if((m=t.match(/^打印故障，(.+)$/)))return [{a:"print_fault"},{t:m[1]}];
 if((m=t.match(/^补打成功，(.+?)已打印$/)))return [{a:"reprint_success"},{t:m[1]}];
 if((m=t.match(/^库存预警，(.+?)只剩([\d.]+)(公斤|斤|瓶|箱|袋|个|份)?$/))){
  var ss=[{a:"stock_warn"},{t:m[1]},{a:"only_left"}]
   .concat(vpNumSegs(parseInt(m[2],10)));
  if(m[2].indexOf(".")>=0){ss.push(vpA("unit_dot"));
   ss=ss.concat(vpDigitsSegs(m[2].split(".")[1]))}
  if(m[3]&&VP_UNIT_MAP[m[3]])ss.push(vpA(VP_UNIT_MAP[m[3]][0]));
  else if(m[3])ss.push({t:m[3]});
  return ss}
 if((m=t.match(/^库存预警，(.+?)，请及时补货$/)))
  return [{a:"stock_warn"},{t:m[1]},{a:"restock"}];
 if((m=t.match(/^库存预警，(.+)$/)))return [{a:"stock_warn"},{t:m[1]}];
 if((m=t.match(/^(.+?)已沽清，请及时补货$/)))
  return [{t:m[1]},{a:"soldout"},{a:"restock"}];
 if((m=t.match(/^(.+?)已沽清$/)))return [{t:m[1]},{a:"soldout"}];
 if((m=t.match(/^(.+?)已恢复供应$/)))return [{t:m[1]},{a:"soldout_recover"}];
 if((m=t.match(/^预订客人(.+?)已到店，请接待到(.+)$/)))
  return [{t:"预订客人"+m[1]},{a:"guest_arrived"}].concat(vpPrefixSegs(m[2]));
 if((m=t.match(/^来电(\d+)，请接预订$/)))
  return [{a:"incoming"}].concat(vpDigitsSegs(m[1]),[{a:"reserve_answer"}]);
 if((m=t.match(/^新会员(.+?)扫码办会员成功$/)))return [{a:"member_new"}];
 return vpGenericSegs(t)}
function speakPresetSegments(segs,token,fallbackText){
 var v=ensureVoiceCfg(),i=0;
 function next(){
  if(token!==_speakToken)return;
  if(i>=segs.length)return;
  var seg=segs[i++];
  if(seg.a){
   var au=new Audio("voice/"+seg.a+".mp3");
   au.volume=Math.min(1,Math.max(0,v.volume==null?1:v.volume));
   try{au.playbackRate=Math.min(1.25,Math.max(0.8,(v.rate||0.92)/0.92))}catch(e){}
   _humanAudio=au;
   var done=false;
   function go(){if(done)return;done=true;next()}
   au.onended=go;
   au.onerror=function(){if(done)return;done=true;
    /* 音频包缺失：整句回退系统语音，不再拼接 */
    if(token===_speakToken)speakBrowser(fallbackText,token)};
   (au.play()||Promise.resolve()).catch(function(){if(!done){done=true;
    if(token===_speakToken)speakBrowser(fallbackText,token)}});
  }else if(seg.t){
   try{var u=new SpeechSynthesisUtterance(retailText(seg.t));
    var vt=VOICE_TYPES.meadow;
    u.lang="zh-CN";
    u.volume=Math.min(1,Math.max(0,v.volume==null?1:v.volume));
    u.rate=Math.min(1.6,Math.max(0.5,(v.rate||0.92)*vt.rateMul));
    u.pitch=Math.min(2,Math.max(0.5,vt.pitch*(v.pitch||1)*voiceRecordingPitchMul(activeVoiceRecording())));
    var voice=pickVoice();if(voice)u.voice=voice;
    var done2=false;
    function go2(){if(done2)return;done2=true;next()}
    u.onend=go2;u.onerror=go2;
    speechSynthesis.speak(u);
    setTimeout(go2,1200+seg.t.length*420);
   }catch(e){next()}
  }else next()}
 next()}
