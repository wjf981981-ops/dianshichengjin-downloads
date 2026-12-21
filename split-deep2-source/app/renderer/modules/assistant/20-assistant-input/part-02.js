/* split-deep2: modules/assistant/20-assistant-input.js 第786-1566行 (part 2/3), 须按 loader 顺序加载, 函数体逐字未改 */
function aiStats(from,to){
var bs=aiBillsRange(from,to),gross=0,paid=0,people=0,cost=0,memberN=0;
var dishMap={},methodMap={};
bs.forEach(function(b){gross+=billGross(b)||0;paid+=b.paid||0;
people+=b.people||0;if(b.memberPhone||b.memberId)memberN++;
methodMap[b.method||"其他"]=(methodMap[b.method||"其他"]||0)+(b.paid||0);
(b.items||[]).forEach(function(it){if(it.status==="returned"||isGiftItem(it))return;
var d=(S.dishes||[]).filter(function(x){return x.id===it.dishId||x.name===it.name})[0];
cost+=((d&&d.cost)||it.price*0.35)*(it.qty||1);
if(!dishMap[it.name])dishMap[it.name]={n:0,amt:0};
dishMap[it.name].n+=it.qty||1;dishMap[it.name].amt+=it.price*(it.qty||1)})});
var top=Object.keys(dishMap).map(function(k){return{name:k,n:dishMap[k].n,amt:dishMap[k].amt}})
.sort(function(a,b){return b.amt-a.amt});
return{orders:bs.length,gross:gross,paid:paid,people:people,cost:cost,
avg:bs.length?paid/bs.length:0,perCapita:people?paid/people:0,
margin:gross?(gross-cost)/gross*100:0,costRate:gross?cost/gross*100:0,
discount:gross?(gross-paid)/gross*100:0,memberRate:bs.length?memberN/bs.length*100:0,
turnover:(S.tables&&S.tables.length)?bs.length/S.tables.length:0,
top:top,methods:methodMap}}
function aiBizAnalysis(q){
var label="今日",from=today(),to=today();
if(/昨天|昨日/.test(q)){label="昨日";from=to=aiDateOff(-1)}
else if(/本周|这周|近7天|一周/.test(q)){label="近7天";from=aiDateOff(-6)}
else if(/本月|这个月|近30天|一月/.test(q)){label="近30天";from=aiDateOff(-29)}
var st=aiStats(from,to),prev=aiStats(aiDateOff(-(label==="今日"?1:label==="昨日"?2:label==="近7天"?13:59)),
aiDateOff(-(label==="今日"?1:label==="昨日"?2:label==="近7天"?7:30)));
var chg=prev.paid?((st.paid-prev.paid)/prev.paid*100):0;
var low=(S.inventory||[]).filter(function(i){return i.qty<=i.warn});
var lines=["",
"营业额 "+money(st.gross)+"，实收 "+money(st.paid)+"，"+st.orders+"单，客单价 "+money(st.avg)
+(st.people?"，人均 "+money(st.perCapita)+"（"+st.people+"人）":""),
"毛利率约 "+st.margin.toFixed(1)+"%（食材成本率 "+st.costRate.toFixed(1)+"%），优惠让利 "+st.discount.toFixed(1)+"%",
"翻台约 "+st.turnover.toFixed(2)+" 次，会员单占比 "+st.memberRate.toFixed(0)+"%",
prev.paid?("对比上一周期实收 "+(chg>=0?"涨":"跌")+Math.abs(chg).toFixed(1)+"%"):"上一周期无数据可比",
st.top.length?("卖得最好："+st.top.slice(0,3).map(function(d){return d.name+"×"+d.n}).join("、")):"暂无菜品销售数据",
low.length?("库存预警 "+low.length+" 种："+low.slice(0,5).map(function(i){return i.name}).join("、")):"库存无预警"];
var adv=[];
if(st.costRate>40)adv.push("食材成本率超40%：查成本卡高成本菜调价/换料，损耗登记查大头，负责人厨师长，3天内出清单");
if(st.discount>15)adv.push("让利超15%：活动叠加太多，营销活动设预算封顶和不可叠加，负责人店长");
if(st.memberRate<30)adv.push("会员占比低：结账邀会员、储值活动、沉睡唤醒，目标会员单占比40%，负责人前厅经理，7天");
if(st.turnover<1&&label==="今日")adv.push("翻台偏低：弱时段市别活动、等位预点菜、预结提速，负责人店长");
if(chg<-10)adv.push("营业下滑超10%：查客流时段、差评、竞品活动，弱时段引流套餐，7天复盘");
if(low.length)adv.push("低库存先补货：库存一键补货按日均用量下单，负责人采购，今天");
if(!adv.length)adv.push("经营健康：保持招牌菜品质，推储值锁客和套餐提客单，每周复盘一次");
lines.push("建议：");adv.forEach(function(a,i){lines.push((i+1)+". "+a)});
lines.push("成本三条线（食材/人工/房租）在财务模块填月数据自动算，超75%预警。");
return lines.join("\n")}
function aiPlan(q){
var st=aiStats(aiDateOff(-29),today());
var kind=/营销|活动|促销|引流|拉新/.test(q)?"营销":/人力|排班|培训|绩效|员工/.test(q)?"人力":
/库存|供应链|采购|成本/.test(q)?"供应链":/财务|现金|利润/.test(q)?"财务":"运营";
var head="基于近30天实收 "+money(st.paid)+"、"+st.orders+"单、客单 "+money(st.avg)+"、毛利率 "+st.margin.toFixed(1)+"%\n";
var plans={
"营销":"目标：7天客流+15%、会员单占比到40%。\n动作：1)弱时段市别套餐（午市/夜市绑定活动，店长，今天建好）；2)沉睡会员发满100减15回头券（前厅经理，明天发完，核销率目标30%）；3)储值充500送50锁客（收银邀约，7天储值目标=日均营业额×3）；4)团购引流套餐上架（毛利不亏，核销转会员率20%）。\n预算：让利封顶毛利30%，营销模块设预算自动停。\n复盘：第8天看客流/核销/增量，负责人店长。",
"人力":"目标：人工占比≤25%、人效提升20%。\n动作：1)按时段客流重排班，高峰全员低谷减半（店长，明天执行）；2)兼职补峰值；3)师徒制培训考核≥80上岗（通讯中心登记，7天）；4)绩效挂毛利和好评，奖金池超额毛利5%（月结）。\n指标：人效元/人/天、流失率≤5%/月。",
"供应链":"目标：食材成本率≤35%、损耗≤3%、缺货≤1%。\n动作：1)成本卡全覆盖，成本率>40%菜调价换料（厨师长，3天清单）；2)核心原料双供应商月比价（采购）；3)安全库存+一键补货按日均用量（每天）；4)盘点每周、损耗登记每日、临期先出。\n复盘：周看理论vs实际消耗差异。",
"财务":"目标：现金流健康、挂账清零、毛利提升3个百分点。\n动作：1)日结交班日清（收银/店长每天）；2)挂账账龄催收超30天停挂（财务，本周）；3)储值负债监控赠送≤20%；4)供应商应付排期谈账期。\n指标：保本日营业额、成本三条线≤75%。",
"运营":"目标：翻台+0.3次、客单+10%、出菜≤15分钟。\n动作：1)等位预点菜+预结提速（前厅，今天）；2)套餐化提客单加购率25%（店长，7天）；3)菜单ABC汰换双低菜（厨师长，本周）；4)开闭店清单SOP打勾（智能中心，每天）。\n复盘：每周经营分析一次，负责人店长。"};
return head+plans[kind]}
function aiTroubleshoot(q){
var steps=["先别慌，按顺序排查：",
"1) 现象确认：是整机问题还是单个功能？其他模块能用吗？",
"2) 重启大法：关软件重开（数据在本机不丢），设备断电10秒再开。",
"3) 连接检查：电源、网线、USB、IP号段、蓝牙配对。",
"4) 系统内查：打印看补打队列、设备点测试、网络监控查网段、操作日志看报错。",
"5) 数据问题：系统设置导出备份，再导入恢复；损坏会自动隔离。",
"6) 还不行：把现象截图+操作日志发客服转人工，我带你到对应界面。"];
return steps.join("\n")}
function aiDoAction(q){
var nq=aiNorm(q);
var navMap=[["营业报表","reports"],["会员报表","members"],["外卖报表","delivery"],["预订报表","reserve"],["库存报表","stock"],["财务报表","finance"],["营业数据","data"],["老板AI管家","boss"],["申请开通","apply"],["服务员点餐","waiter"],["小程序","miniapp"],["人员","people"],["客服","service"],["供应链","supply"],["远程","remote"],["营业","biz"],["快餐","fast"],["账单","bills"],["挂单","holds"],["等位","call"],["外卖","delivery"],["报表","reports"],["财务","finance"],["营销","marketing"],["会员","members"],["库存","stock"],["打印","printers"],["设备","devices"],["网络监控","monitor"],["集团","group"],["通讯","chat"],["安全","security"],["店面设置","store"],["系统设置","system"],["预订","reserve"],["烘焙","bakery"],["智能中心","smart"],["工具","tools"],["自定义","custom"],["首页","home"]];
if(/^(打开|去|进入|看一下|查看)/.test(q)||/界面$|模块$/.test(q)){
for(var i=0;i<navMap.length;i++){if(nq.indexOf(navMap[i][0])>=0){
view=navMap[i][1];curTable=null;closeModal();render();viewTop();
return "已打开「"+navMap[i][0]+"」，你直接操作，我在旁边。需要我带你一步步点就说「带我操作」。"}}}
var tm=q.match(/开台\s*([A-Za-z0-9\u4e00-\u9fa5]+?)(桌|号|$)/)||q.match(/([A-Za-z]\d+|\d+号桌)/);
if(/开台/.test(q)&&tm){
var name=tm[1].replace(/号$/,"");
var t=(S.tables||[]).filter(function(x){return x.name===name||x.name===name+"桌"||String(x.name).indexOf(name)>=0})[0];
if(t){view="biz";render();
if(t.status==="busy"){curTable=t.id;render();return t.name+"已经开台了，已带你进这桌订单。"}
openTableModal(t);return "已打开"+t.name+"开台窗，填人数点「开台点菜」就行。"}
return "没找到「"+name+"」这桌。现有桌台："+(S.tables||[]).slice(0,12).map(function(x){return x.name}).join("、")+"。说桌名我帮你开。"}
if(/结账/.test(q)&&/帮我|直接|现在/.test(q)){
view="biz";closeModal();render();
var busy=(S.tables||[]).filter(function(x){return x.status==="busy"});
if(!busy.length)return "现在没有营业中的桌，没法结账。先开台点菜。";
curTable=busy[0].id;render();
return "已带你进"+busy[0].name+"订单，点右下「结账」选支付方式确认收款。金额对不对你核对后确认，我不替你收款。"}
if(/改店名|店名改成/.test(q)){
var nm=q.replace(/.*改成/,"").trim();
if(nm&&nm.length<=20){S.store.name=nm;save();render();return "店名已改成「"+nm+"」，小票同步更新。"}}
if(/关语音|开语音|语音播报关|语音播报开/.test(q)){
ensureVoiceCfg();S.settings.voice.on=/开语音|播报开/.test(q);save();
return "语音播报已"+(S.settings.voice.on?"打开":"关闭")+"。"}
return null}

/* ---------- 设备真通道：串口/网口电子秤·扫码枪（本地版主进程） ---------- */
var _devBridgeOn=false,_scaleWaiter=null;
function scaleZeroReadback(){
 /* T484 归零回读确认: 发命令后等秤回读, 近0才显示0, 无回读如实提示不假归零 */
 if(!window.dscjDevice||!window.dscjDevice.command){
  toast("电子秤未连接（本地版+串口/网口秤），不能归零，重量框保持原值");return}
 devBridgeInit();
 window.dscjDevice.command("scale","tare");
 toast("已发归零命令，等电子秤回读确认…");
 var done=false;
 _scaleWaiter=function(w){done=true;
  if(Math.abs(w.jin)<=0.02){var wk=$("#weigh-kg");
   if(wk){wk.value="0";wk.dispatchEvent(new Event("input",{bubbles:true}))}
   var tr=$("#scaleTestRead");if(tr)tr.textContent="0.00 "+scaleUnit();
   toast("归零已确认（回读 "+w.jin.toFixed(2)+" 斤）")}
  else toast("归零未确认：秤回读 "+w.jin.toFixed(2)+" 斤，请清空秤盘再归零")};
 setTimeout(function(){if(!done){_scaleWaiter=null;
  toast("归零未收到秤回读，界面不假装归零，检查秤连接")}},3000)}
function devCfgOf(k){var d=ensureDevices()[k]||{};return d}
function devBridgeInit(){
 if(_devBridgeOn||!window.dscjDevice||!window.dscjDevice.onData)return;
 _devBridgeOn=true;
 window.dscjDevice.onData(function(d){
  if(!d)return;
  if(d.kind==="scale"&&d.weight){
   var w=d.weight,jin=w.jin;
   var maxJin=(S.settings&&+S.settings.scaleMaxJin)||600;
   if(w.negative||jin<-0.02){ /* T485 负重报警拦截, 不填框 */
    toast("电子秤负重 "+jin.toFixed(2)+" 斤：先清零/去皮再称，已拦截不入单");
    if(typeof log==="function")log("电子秤负重报警",jin.toFixed(2)+"斤");
    var r0=$("#scaleRead");if(r0)r0.textContent="负重报警 "+jin.toFixed(2)+" 斤";
    if(_scaleWaiter){var cb0=_scaleWaiter;_scaleWaiter=null;cb0(w)}return}
   if(jin>maxJin){ /* T486 超量程拦截 */
    toast("称重超上限 "+jin.toFixed(2)+" 斤（上限 "+maxJin+" 斤），已拦截，检查秤或分开称");
    if(typeof log==="function")log("电子秤超量拦截",jin.toFixed(2)+"斤");
    if(_scaleWaiter){var cb1=_scaleWaiter;_scaleWaiter=null;cb1(w)}return}
   var unit=scaleUnit(),val=scaleFromJin(jin);
   var read=$("#scaleRead"),test=$("#scaleTestRead"),inp=$("#weigh-kg");
   if(read)read.textContent=val.toFixed(unit==="克"?0:2)+" "+unit+(w.stable?"":"（未稳定）");
   if(test)test.textContent=val.toFixed(unit==="克"?0:2)+" "+unit+(w.stable?" · 稳定":" · 未稳定");
   if(inp&&(!S.settings.scaleStable||w.stable)){
    inp.value=val.toFixed(unit==="克"?0:2);
    inp.dispatchEvent(new Event("input",{bubbles:true}))}
   if(_scaleWaiter&&(!S.settings.scaleStable||w.stable)){
    var cb=_scaleWaiter;_scaleWaiter=null;cb(w)}}
  if(d.kind==="scanner"&&d.code)scanRoute(d.code,"串口扫码枪");
  if(d.error)toast("设备："+d.error)})}
function scanRoute(code,src){
 code=String(code||"").trim();if(!code)return false;
 if(code.length>256){toast("条码太长（"+code.length+"位，上限256），已拦截");
  if(typeof log==="function")log("扫码拦截","超长条码 "+code.length+"位");return false}
 if(code.indexOf("DSCJ1|CALL|")>=0)return handleCallQr(code,src||"扫码枪");
 var auth=$("#co-auth-code");
 if(auth&&/^1[0-5]\d{16}$|^2[5-9]\d{14,22}$/.test(code)){
  auth.value=code;payCreate(code);return true}
 var coupon=$("#co-coupon")||$("#tg-code");
 if(coupon&&document.getElementById("modalBox")&&$("#co-coupon")){
  coupon.value=code;couponVerifyFromInput("checkout",src||"扫码枪");return true}
 if(typeof fastScanAdd==="function"&&(view==="fast"||view==="biz"||view==="retail")){
  fastScanAdd(code);return true}
 scanUnknown(code,src||"扫码枪");return true}
function scaleConnectReal(cb){
 devBridgeInit();
 var d=devCfgOf("scale");
 var cfg=(d.iface==="网口"||d.iface==="WiFi")?{ip:d.ip,port:d.port}
  :{com:d.com||"COM1",baud:d.baud||"9600"};
 if(!window.dscjDevice||!window.dscjDevice.connect){
  cb&&cb({ok:false,error:"网页版连不了串口秤，用本地版或手动输入重量"});return}
 if(cfg.ip!==undefined&&!cfg.ip){
  cb&&cb({ok:false,error:"电子秤没填IP地址（设备→电子秤→接口设置）"});return}
 window.dscjDevice.connect("scale",cfg).then(function(r){cb&&cb(r)})
 .catch(function(e){cb&&cb({ok:false,error:String(e&&e.message||e)})})}
function scaleReadReal(target){
 scaleConnectReal(function(r){
  if(!r||!r.ok){toast("电子秤未连接："+((r&&r.error)||"检查线缆")+"，可手动输入重量");
   var wi=$("#weigh-kg");if(wi){wi.focus();wi.select()}return}
  toast("电子秤已连接，等稳定读数…");
  if(window.dscjDevice)window.dscjDevice.command("scale","read");
  _scaleWaiter=function(w){toast("取重 "+w.jin.toFixed(2)+" 斤")};
  setTimeout(function(){if(_scaleWaiter){_scaleWaiter=null;
   toast("电子秤已连接但还没读数，放上物品或按秤的发送键")}},6000)})}
function aiLlmCfg(){try{return JSON.parse(localStorage.getItem("dscj_ai_llm")||"{}")}catch(e){return{}}}
function aiLlmSave(c){try{localStorage.setItem("dscj_ai_llm",JSON.stringify(c))}catch(e){}}
function aiLlmCall(q,cb){
var c=aiLlmCfg();if(!c.key)return cb(null);
var url=c.provider==="deepseek"?"https://api.deepseek.com/chat/completions":
c.provider==="qwen"?"https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions":
"https://open.bigmodel.cn/api/paas/v4/chat/completions";
var AI_LLM_FLAGSHIP={qwen:"qwen3.8-max",glm:"glm-5.3",deepseek:"deepseek-v4-pro"};
var model=c.model||(c.tier==="flagship"?AI_LLM_FLAGSHIP[c.provider]:(c.provider==="deepseek"?"deepseek-chat":c.provider==="qwen"?"qwen-turbo":"glm-4-flash"));
var st=aiStats(aiDateOff(-6),today());
var sys=AI_BUTLER_PERSONA+"当前门店近7天实收"+Math.round(st.paid)+"元、"+st.orders+"单、客单"+Math.round(st.avg)+"元、毛利率"+st.margin.toFixed(0)+"%。回答简洁可落地，带动作数字时间负责人。";
if(window.dscjDevice&&window.dscjDevice.llmChat){
window.dscjDevice.llmChat({provider:c.provider||"glm",key:c.key,model:model},
[{role:"system",content:sys},{role:"user",content:q}])
.then(function(r){cb(r&&r.ok?r.text:null)}).catch(function(){cb(null)});return}
fetch(url,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+c.key},
body:JSON.stringify({model:model,messages:[{role:"system",content:sys},{role:"user",content:q}],temperature:0.6})})
.then(function(r){return r.json()}).then(function(d){
var t=d&&d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content;
cb(t||null)}).catch(function(){cb(null)})}
var _aiSendOrig=aiSend;
aiSend=function(q){
q=(q||"").trim();if(!q)return;
if(/转微信|转人工/.test(q)){serviceModal();return}
if(/新手/.test(q)){assistantGuideModal();return}
/* 收费/大模型接口不在商家端设置：配置只由总账号后台下发写入本机 dscj_ai_llm，商家端无入口、无显示 */
aiMsgs.push({who:"me",text:q});
var ans=null,act=null,kbHit=null,ansGo=null;
try{act=aiDoAction(q)}catch(e){}
if(act)ans=act;
else if(/经营分析|分析经营|生意怎么样|营业分析|毛利分析|生意不好/.test(q)){ans=aiBizAnalysis(q);ansGo="smart"}
else if(/方案|策划|怎么提升|怎么提高|怎么办.*(生意|营业|客流|复购)|管理方案|营销方案/.test(q)){ans=aiPlan(q);ansGo=/营销|活动|促销|引流|拉新/.test(q)?"marketing":"smart"}
else if(/故障|坏了|不工作|报错|打不开|没反应|异常/.test(q)){
kbHit=aiKbSearch(q);ans=(kbHit?kbHit[1]+"\n":"")+aiTroubleshoot(q)}
else{kbHit=aiKbSearch(q);if(kbHit)ans=kbHit[1]}
var finish=function(text){
if(text&&typeof text==="object"){ansGo=text.go||ansGo;text=text.text||""}
aiMsgs.push({who:"ai",text:text});aiMsgs=aiMsgs.slice(-40);
var vr=$("#aiVoiceReply");if(vr)aiVoiceReply=vr.checked;
if(act){closeModal();if(aiVoiceReply)speak(text,true);return}
var guide=guideForQuestion(q)||(kbHit&&kbHit[2]?[[],"带你去",[[kbHit[2],kbHit[0][0],"到对应模块","你要的就在这个模块，按答案里的步骤操作。"]]]:ansGo?[[],"带你去",[[ansGo,ansGo==="smart"?"老板AI管家":ansGo==="marketing"?"活动列表":null,"到对应模块","你要看的就在这个模块，按答案里的建议操作。"]]]:fallbackGuide(q));
startGuide(guide,text)};
if(ans){finish(ans);return}
var cfg=aiLlmCfg();
if(cfg.key){aiMsgs.push({who:"ai",text:"小助手思考中…"});aiServiceModal();
aiLlmCall(q,function(t){aiMsgs.pop();
finish(t||("大模型没连上，我先用本地经验答：\n"+aiTroubleshoot(q)+"\n换个说法或问具体模块，我都能带你操作。"))});
return}
finish("这个问题我按经营逻辑给你拆：先看数据（报表/经营分析），再定动作。\n"+aiTroubleshoot(q)+"\n你也可以直接说：经营分析、生成营销方案、打开库存、开台A1、打印机坏了，我都能处理。")};

function serviceModal(){
 var st=S.settings;
 showModal("<h2>联系客服</h2>"
  +(safeQr(st.serviceQr)?'<div style="text-align:center"><img loading="lazy" decoding="async" src="'+esc(safeQr(st.serviceQr))+'" alt="客服微信二维码" style="width:220px;border-radius:12px"><p>微信扫码加客服</p></div>':"")
  +(st.serviceMeeting?'<p>微信会议号：<b style="font-size:19px">'+esc(st.serviceMeeting)+"</b></p>":"")
  +((!safeQr(st.serviceQr)&&!st.serviceMeeting&&!safeLink(st.serviceLink))?'<p>客服配置未填（二维码/会议号/链接都没有），请联系服务商开通客服，或先点小助手问问题，我带你一步步操作。</p>':"")
  +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
  +(safeLink(st.serviceLink)?'<a class="btn pri big" style="text-decoration:none;display:inline-flex;align-items:center" href="'+esc(safeLink(st.serviceLink))+'" target="_blank" rel="noopener">打开微信客服</a>':"")
  +"</div>");
}
/* ---------- 触摸自动识别 + 自带输入法（拼音/五笔/手写/数字/多语言+菜名联想） ---------- */
function isTouchDevice(){return ("ontouchstart" in window)||navigator.maxTouchPoints>0
 ||(window.matchMedia&&matchMedia("(pointer:coarse)").matches)}
if(isTouchDevice())document.body.classList.add("touch");
var kbTarget=null,kbMode="pinyin",kbComp="",kbStrokes=0,kbDotPending=false;
var KB_PHRASES=["少辣","不要香菜","微辣","多放葱","打包","加饭","不要葱姜蒜","清淡一点"];
var PY_DICT={};
("水shui 煮zhu 鱼yu 毛mao 血xue 旺wang 辣la 子zi 鸡ji 回hui 锅guo 肉rou 麻ma 婆po 豆dou 腐fu 香xiang 丝si 宫gong 保bao 丁ding 干gan 煸bian 角jiao 蒜suan 蓉rong 西xi 兰lan 花hua 清qing 炒chao 时shi 蔬shu 凉liang 拌ban 黄huang 瓜gua 夫fu 妻qi 肺fei 片pian 口kou 番fan 茄qie 蛋dan 汤tang 酸suan 米mi 饭fan 担dan 面mian 手shou 工gong 饺jiao 冰bing 粉fen 梅mei 可ke 乐le 鲜xian 榨zha 橙cheng 汁zhi 现xian 称cheng 活huo 双shuang 人ren 套tao 餐can 四si 家jia 庭ting 少shao 要yao 菜cai 微wei 多duo 放fang 葱cong 打da 包bao 加jia 姜jiang 点dian 桌zhuo 台tai 间jian 客ke 会hui 员yuan 账zhang 单dan 结jie 退tui 挂gua 叫jiao 号hao 厨chu 房fang 前qian 标biao 签qian 印yin 刷shua 设she 置zhi 系xi 统tong 店dian 名ming 电dian 话hua 地di 址zhi 宣xuan 传chuan 语yu 优you 惠hui 券quan 积ji 分fen 余yu 额e 充chong 值zhi 预yu 订ding 营ying 业ye 快kuai 慢man 好hao 吃chi 喝he 茶cha 酒jiu 啤pi 奶nai 牛niu 羊yang 猪zhu 虾xia 蟹xie 青qing 红hong 白bai 黑hei 大da 小xiao 中zhong 份fen 斤jin 两liang 块kuai 元yuan 钱qian 付fu 支zhi 宝bao 信xin 扫sao 码ma 办ban 领ling 送song 赠zeng 免mian 费fei 新xin 老lao 板ban 管guan 智zhi 能neng 服fu 务wu 质zhi 量liang 价jia 格ge 成cheng 本ben 毛mao 利li 损sun 耗hao 库ku 存cun 备bei 货huo 排pai 班ban 促cu 销xiao 涨zhang 价jia 的de 了le 是shi 在zai 不bu 和he 我wo 他ta 她ta 们men 这zhe 那na 有you 没mei 请qing 谢xie 欢huan 迎ying 光guang 临lin 用yong 餐can 愉yu 快kuai 辣la 度du 咸xian 淡dan 油you 盐yan 糖tang 醋cu 酱jiang 椒jiao 姜jiang").split(" ")
 .forEach(function(x){var m=x.match(/^(.)(.+)$/);if(m)PY_DICT[m[1]]=m[2]});
("罗luo 夏xia 王wang 李li 张zhang 刘liu 陈chen 杨yang 黄huang 周zhou 吴wu 徐xu 孙sun 胡hu 朱zhu 高gao 林lin 何he 郭guo 马ma 梁liang 宋song 郑zheng 谢xie 韩han 唐tang 冯feng 于yu 董dong 萧xiao 程cheng 曹cao 袁yuan 邓deng 许xu 傅fu 沈shen 曾zeng 彭peng 吕lv 苏su 卢lu 蒋jiang 蔡cai 贾jia 丁ding 魏wei 薛xue 叶ye 阎yan 余yu 潘pan 杜du 戴dai 钟zhong 汪wang 田tian 任ren 姜jiang 范fan 方fang 石shi 姚yao 谭tan 廖liao 邹zou 熊xiong 金jin 陆lu 郝hao 孔kong 白bai 崔cui 康kang 毛mao 邱qiu 秦qin 江jiang 史shi 顾gu 侯hou 邵shao 孟meng 龙long 万wan 段duan 雷lei 钱qian 汤tang 尹yin 黎li 易yi 常chang 武wu 莫mo 贺he 赖lai 龚gong 文wen 东dong 南nan 北bei 天tian 地di 人ren 山shan 水shui 日ri 月yue 年nian 时shi 分fen 秒miao 今jin 明ming 昨zuo 晚wan 早zao 午wu 夜ye 春chun 夏xia 秋qiu 冬dong 风feng 雨yu 雪xue 云yun 星xing 光guang 明ming 亮liang 暗an 热re 冷leng 暖nuan 凉liang 干gan 湿shi 新xin 旧jiu 大da 小xiao 多duo 少shao 长chang 短duan 高gao 低di 远yuan 近jin 快kuai 慢man 好hao 坏huai 美mei 丑chou 香xiang 臭chou 甜tian 苦ku 辣la 酸suan 咸xian 鲜xian 嫩nen 脆cui 软ruan 硬ying 滑hua 净jing 脏zang 忙mang 闲xian 累lei 饿e 渴ke 饱bao 醉zui 醒xing 睡shui 吃chi 喝he 坐zuo 站zhan 走zou 跑pao 看kan 听ting 说shuo 读du 写xie 想xiang 知zhi 道dao 来lai 去qu 回hui 到dao 出chu 入ru 开kai 关guan 买mai 卖mai 给gei 拿na 放fang 找zhao 等deng 问wen 答da 笑xiao 哭ku 爱ai 恨hen 喜xi 欢huan 怕pa 急ji 慢man 忙mang 帮bang 让rang 请qing 谢xie 对dui 错cuo 真zhen 假jia 是shi 否fou 有you 无wu 在zai 和he 与yu 或huo 但dan 因yin 为wei 所suo 以yi 如ru 果guo 就jiu 都dou 也ye 还hai 又you 再zai 最zui 很hen 更geng 太tai 非fei 常chang 已yi 经jing 将jiang 会hui 能neng 可ke 以yi 要yao 想xiang 需xu 须xu 应ying 该gai 必bi 须xu 饭fan 菜cai 汤tang 面mian 饼bing 饺jiao 包bao 粥zhou 饭fan 粉fen 线xian 丝si 片pian 块kuai 条tiao 丁ding 末mo 泥ni 酱jiang 汁zhi 油you 盐yan 醋cu 糖tang 椒jiao 姜jiang 蒜suan 葱cong 韭jiu 芹qin 菠bo 萝luo 卜bo 土tu 豆dou 茄qie 瓜gua 豆dou 腐fu 竹zhu 笋sun 菌jun 菇gu 木mu 耳er 海hai 带dai 紫zi 菜cai 白bai 菜cai 青qing 菜cai 菠bo 菜cai 生sheng 菜cai 韭jiu 菜cai 香xiang 菜cai 芹qin 菜cai 油you 麦mai 菜cai 空kong 心xin 菜cai 鸡ji 鸭ya 鹅e 猪zhu 牛niu 羊yang 鱼yu 虾xia 蟹xie 贝bei 蛤ge 蚌bang 鱿you 鱼yu 章zhang 鱼yu 墨mo 鱼yu 带dai 鱼yu 鲈lu 鱼yu 鲤li 鱼yu 鲫ji 鱼yu 草cao 鱼yu 黑hei 鱼yu 黄huang 鱼yu 银yin 鱼yu 凤feng 爪zhua 排pai 骨gu 里li 脊ji 五wu 花hua 肉rou 瘦shou 肉rou 肥fei 肉rou 牛niu 肉rou 羊yang 肉rou 鸡ji 肉rou 鸭ya 肉rou 鱼yu 肉rou 虾xia 仁ren 蟹xie 黄huang 蛋dan 黄huang 蛋dan 白bai 皮pi 蛋dan 咸xian 蛋dan 茶cha 叶ye 蛋dan 酒jiu 啤pi 酒jiu 白bai 酒jiu 红hong 酒jiu 黄huang 酒jiu 米mi 酒jiu 果guo 汁zhi 奶nai 茶cha 咖ka 啡fei 豆dou 浆jiang 酸suan 奶nai 可ke 乐le 雪xue 碧bi 芬fen 达da 矿kuang 泉quan 水shui 纯chun 净jing 水shui 苏su 打da 水shui 柠ning 檬meng 水shui 蜂feng 蜜mi 水shui 菊ju 花hua 茶cha 绿lv 茶cha 红hong 茶cha 乌wu 龙long 茶cha 普pu 洱er 茶cha 茉mo 莉li 花hua 茶cha 店dian 铺pu 馆guan 楼lou 厅ting 堂tang 室shi 间jian 包bao 间jian 大da 厅ting 桌zhuo 椅yi 凳deng 沙sha 发fa 床chuang 门men 窗chuang 墙qiang 地di 板ban 天tian 花hua 板ban 厨chu 房fang 卫wei 生sheng 间jian 洗xi 手shou 间jian 收shou 银yin 台tai 前qian 台tai 后hou 厨chu 仓cang 库ku 办ban 公gong 室shi 员yuan 工gong 宿su 舍she 停ting 车che 场chang 路lu 街jie 巷xiang 号hao 楼lou 层ceng 单元yuan 室shi 市shi 区qu 县xian 镇zhen 村cun 省sheng 国guo 家jia 城cheng 乡xiang 农nong 村cun 学xue 校xiao 医yi 院yuan 银yin 行hang 超chao 市shi 商shang 场chang 饭fan 店dian 酒jiu 店dian 宾bin 馆guan 旅lv 店dian 客ke 栈zhan 民min 宿su 公gong 园yuan 广guang 场chang 车che 站zhan 机ji 场chang 码ma 头tou 桥qiao 洞dong 山shan 顶ding 湖hu 边bian 河he 边bian 海hai 边bian 江jiang 边bian 岛dao 上shang 港gang 口kou 岸an 边bian 滩tan 涂tu 湾wan 畔pan 洲zhou 屿yu 礁jiao 崖ya 壁bi 峰feng 岭ling 岗gang 坡po 沟gou 渠qu 塘tang 坝ba 堤di 堰yan 闸zha 桥qiao 梁liang 隧sui 道dao 公gong 路lu 高gao 速su 铁tie 路lu 地di 铁tie 公gong 交jiao 出chu 租zu 车che 私si 家jia 车che 自zi 行xing 车che 电dian 动dong 车che 摩mo 托tuo 车che 货huo 车che 客ke 车che 火huo 车che 飞fei 机ji 轮lun 船chuan 汽qi 车che 卡ka 车che 拖tuo 拉la 机ji 挖wa 掘jue 机ji 推tui 土tu 机ji 吊diao 车che 铲chan 车che 压ya 路lu 机ji 摊tan 铺pu 机ji 拌ban 合he 机ji 泵beng 车che 罐guan 车che 冷leng 藏cang 车che 保bao 温wen 车che 救jiu 护hu 车che 消xiao 防fang 车che 警jing 车che 洒sa 水shui 车che 清qing 扫sao 车che 垃la 圾ji 车che 吸xi 污wu 车che 吸xi 粪fen 车che 高gao 空kong 作zuo 业ye 车che 登deng 高gao 车che 云yun 梯ti 车che 叉cha 车che 牵qian 引yin 车che 挂gua 车che 半ban 挂gua 车che 全quan 挂gua 车che 厢xiang 式shi 车che 仓cang 栅zha 式shi 车che 自zi 卸xie 车che 罐guan 式shi 车che 冷leng 藏cang 车che 保bao 温wen 车che 邮you 政zheng 车che 救jiu 护hu 车che 消xiao 防fang 车che 警jing 车che 工gong 程cheng 车che 特te 种zhong 车che").split(" ").forEach(function(x){var m=x.match(/^(.)(.+)$/);if(m&&!PY_DICT[m[1]])PY_DICT[m[1]]=m[2]});
function pyOf(text){return String(text||"").split("").map(function(c){return PY_DICT[c]||""}).join("")}
function pyInitials(text){return String(text||"").split("").map(function(c){
 return PY_DICT[c]?PY_DICT[c].charAt(0):""}).join("")}
("招zhao 牌pai 称cheng 重zhong 固gu 定ding 随sui 机ji 饮yin 庭ting 担dan 饺jiao 榨zha 橙cheng 汁zhi 鲜xian 凉liang 拌ban 黄huang 瓜gua 夫fu 妻qi 肺fei 片pian 番fan 茄qie 酸suan 辣la 冰bing 粉fen 梅mei 乐le 现xian 活huo 双shuang 套tao 餐can 四si 家jia").split(" ")
 .forEach(function(x){var m=x.match(/^(.)(.+)$/);if(m&&!PY_DICT[m[1]])PY_DICT[m[1]]=m[2]});
var WB_DICT={"的":"r","一":"g","是":"j","在":"d","不":"i","了":"b","人":"w","我":"q","他":"wb","这":"p","大":"d","来":"go","上":"h","国":"l","个":"wh","到":"g","说":"yu","们":"wu","为":"y","和":"t","你":"wq","出":"b","道":"ut","也":"b","年":"r","得":"t","就":"y","那":"v","下":"g","以":"c","生":"t","自":"t","着":"u","去":"f","之":"p","过":"f","家":"p","学":"i","对":"c","她":"v","里":"j","后":"r","么":"t","心":"n","天":"g","而":"d","好":"v","都":"f","然":"q","日":"j","于":"g","起":"f","还":"g","发":"v","事":"g","只":"k","作":"w","当":"i","想":"s","看":"r","文":"y","无":"f","开":"g","十":"f","用":"e","主":"y","行":"t","方":"y","又":"c","如":"v","所":"r","见":"m","经":"x","头":"u","公":"w","同":"m","三":"d","已":"n","从":"w","动":"f","长":"t","知":"t","民":"n","样":"s","现":"g","将":"u","外":"q","但":"w","身":"t","些":"h","与":"g","高":"y","意":"u","进":"f","把":"r","法":"i","此":"h","没":"i","水":"ii","煮":"ft","鱼":"qg","肉":"mww","麻":"yss","婆":"ihc","豆":"gku","腐":"ywf","鸡":"cqy","丁":"sgh","辣":"ugk","子":"bb","回":"lkd","锅":"qkm","香":"tjf","丝":"xxg","宫":"pk","保":"wk","干":"fgg","角":"qe","蒜":"af","西":"sgh","兰":"ud","花":"awx","清":"ige","炒":"oi","时":"jf","凉":"uyi","拌":"ru","黄":"amw","瓜":"rcy","夫":"fw","妻":"gv","肺":"egm","片":"thg","口":"kkk","番":"tol","茄":"alk","蛋":"nhj","汤":"inr","酸":"sgc","米":"oyt","饭":"qnr","担":"rj","面":"dm","手":"rt","工":"a","饺":"qnu","冰":"ui","粉":"ow","梅":"stx","可":"sk","乐":"q","鲜":"qgu","橙":"swgu","汁":"if","活":"itd","双":"cc","套":"dd","餐":"hq","四":"lh","庭":"yt","少":"it","要":"s","菜":"ae","微":"tmg","多":"qq","放":"yt","葱":"aqr","打":"rs","包":"qn","加":"lk","姜":"ugv","点":"hk","桌":"hjs","台":"ck","间":"uj","客":"pt","会":"wfc","员":"km","账":"mt","单":"ujf","结":"xfk","退":"ve","挂":"rff","叫":"kn","号":"kg","厨":"dgk","房":"yn","前":"ue","标":"sf","签":"twg","印":"qgb","刷":"nmh","设":"ym","置":"lf","系":"txi","统":"xyc","店":"yh","名":"qk","电":"jn","话":"yt","地":"f","址":"fh","宣":"pg","传":"wf","语":"yg","优":"wdn","惠":"gjh","券":"udv","积":"tkw","分":"wv","余":"wtu","额":"ptk","充":"yc","值":"wfh","预":"cb","订":"ys","营":"ap","业":"og","快":"nnw","茶":"aws","酒":"isg","啤":"krt","奶":"ven","牛":"rh","羊":"udj","猪":"qte","虾":"jgh","蟹":"qev","青":"gef","红":"xa","白":"r","黑":"lfo","小":"ih","中":"k","份":"ww","斤":"rt","两":"gmw","块":"fnw","元":"fq","钱":"qg","付":"wf","支":"fc","宝":"pgy","信":"wy","扫":"rv","码":"dcg","办":"ew","领":"wyc","送":"udp","赠":"mu","免":"qk","费":"xjm","新":"usr","老":"ftx","板":"src","管":"tp","智":"tdj","能":"ce","服":"eb","务":"tl","质":"rf","量":"jg","价":"wwj","格":"stk","成":"dn","本":"sg","毛":"tfn","利":"tjh","损":"rkm","耗":"fs","库":"yl","存":"dhb","备":"tlf","货":"wxm","排":"rdj","班":"gyt","促":"wkh","销":"qie","涨":"ix"};
var SP_INIT={v:"zh",i:"ch",u:"sh"};
var SP_FINAL={q:"iu",w:"ei",e:"e",r:"uan",t:"ue",y:"un",u:"u",i:"i",o:"uo",p:"ie",a:"a",s:"ong",d:"ai",f:"en",g:"eng",h:"ang",j:"an",k:"ing",l:"uang",z:"ou",x:"ia",c:"ao",v:"ui",b:"in",n:"iao",m:"ian"};
function spDecode(buf){
 var out="";
 for(var i=0;i+1<buf.length;i+=2){
  var a=buf[i],b=buf[i+1];
  if(a==="o"&&SP_FINAL[b]){out+=SP_FINAL[b]==="ia"?"ya":SP_FINAL[b]==="ian"?"yan":SP_FINAL[b]==="iao"?"yao":SP_FINAL[b]==="ie"?"ye":SP_FINAL[b]==="iu"?"you":SP_FINAL[b]==="in"?"yin":SP_FINAL[b]==="ing"?"ying":SP_FINAL[b]==="ong"?"yong":SP_FINAL[b];continue}
  var ini=SP_INIT[a]||a,fin=SP_FINAL[b]||"";
  if(fin==="ong"&&(ini==="j"||ini==="q"||ini==="x"))fin="iong";
  if(fin==="uang"&&ini!=="g"&&ini!=="k"&&ini!=="h"&&ini!=="zh"&&ini!=="ch"&&ini!=="sh")fin="iang";
  if(fin==="ia"&&(ini==="g"||ini==="k"||ini==="h"))fin="ua";
  if(fin==="uan"&&(ini==="j"||ini==="q"||ini==="x"))fin="van";
  if(fin==="ue"&&(ini==="j"||ini==="q"||ini==="x"||ini==="y"))fin="ue";
  out+=ini+fin}
 return out}
function kbCandidates(){
 var buf=kbComp.toLowerCase();if(!buf)return[];
 if(kbMode==="shuangpin")buf=spDecode(buf);
 var out=[],seen={};
 function push(t,isDish,price){if(t&&!seen[t]){seen[t]=1;out.push({t:t,dish:!!isDish,price:price})}}
 /* 搜菜框输入首字母：只出现菜品选择（带价），不混单字短语 */
 var dishOnly=kbTarget&&(/^(dishSearch|fastSearch|w-q)$/.test(kbTarget.id||"")
  ||/搜菜名/.test(kbTarget.placeholder||""));
 if(dishOnly&&(kbMode==="pinyin"||kbMode==="shuangpin")){
  var hits=[];
  S.dishes.forEach(function(d){
   var ini=pyInitials(d.name),full=pyOf(d.name);
   var r=ini.indexOf(buf)===0?0:ini.indexOf(buf)>0?1:full.indexOf(buf)===0?2:full.indexOf(buf)>0?3:-1;
   if(r>=0)hits.push({d:d,r:r})});
  hits.sort(function(a,b){return a.r-b.r});
  hits.forEach(function(x){push(x.d.name,true,x.d.price)});
  return out.slice(0,12)}
 if(kbMode==="pinyin"||kbMode==="shuangpin"){
  S.dishes.forEach(function(d){
   if(pyOf(d.name).indexOf(buf)===0||pyInitials(d.name).indexOf(buf)===0)push(d.name,true,d.price)});
  KB_PHRASES.concat(["会员","结账","退菜","挂单","叫号","扫码办会员","老板AI管家","打印故障","补打","罗夏","点食成金","川香小馆","今日营业","预订","外卖","堂食","快餐","奶茶","咖啡","零售","烘焙","火锅","烧烤","自助餐","谢谢","欢迎光临","请稍等","马上就来","一共多少钱","微信支付","支付宝","现金","刷卡","开发票","打包带走","不要辣","少放盐","多放醋","加一碗饭","再来一瓶","结账买单"])
   .forEach(function(w){if(pyOf(w).indexOf(buf)===0||pyInitials(w).indexOf(buf)===0)push(w,false)});
  Object.keys(PY_DICT).forEach(function(c){
   if(PY_DICT[c]===buf||PY_DICT[c].indexOf(buf)===0)push(c,false)});
 }else if(kbMode==="wubi"){
  S.dishes.forEach(function(d){
   var code=d.name.split("").map(function(c){return (WB_DICT[c]||"").charAt(0)}).join("");
   if(code.indexOf(buf)===0)push(d.name,true)});
  Object.keys(WB_DICT).forEach(function(c){
   if(WB_DICT[c].indexOf(buf)===0)push(c,false)});
 }
 return out.slice(0,12)}
function kbScreenMode(){var m=S&&S.settings&&S.settings.screenKb;
 return m==="on"||m==="off"?m:"auto"}
function kbLabelOf(el){return ((el.id||"")+" "+(el.className||"")+" "+(el.placeholder||"")
 +" "+(el.getAttribute&&el.getAttribute("aria-label")||"")).toLowerCase()}
function kbIsNumeric(el){
 if(!el||el.tagName!=="INPUT")return false;
 if(el.dataset&&el.dataset.kbNum!==undefined)return true;
 var im=(el.getAttribute&&el.getAttribute("inputmode")||"").toLowerCase();
 if(el.type==="number"||el.type==="tel")return true;
 if(im==="numeric"||im==="decimal"||im==="tel")return true;
 return /手机号|电话|金额|实收|数量|人数|价格|会员价|押金|储值|余额|单价|面额/.test(kbLabelOf(el))
  &&["text","search",""].indexOf(el.type||"text")>=0}
function kbIsPhoneLike(el){return el.type==="tel"
 ||/phone|tel|手机号|电话|验证码|code|商户id|login-mid|login-account|login-pass|识别码/.test(kbLabelOf(el))}
function kbIsAmount(el){
 if(!kbIsNumeric(el)||kbIsPhoneLike(el))return false;
 if(/qty|people|count|copies|数量|人数|份数|个数|条数|天数|分钟|公里|积分|折扣（%）|税率|比例|倍数/.test(kbLabelOf(el)))return false;
 return true}
function kbAllowDecimal(el){
 if(kbIsPhoneLike(el))return false;
 if(/qty|people|count|copies|数量|人数|份数|个数|条数/.test(kbLabelOf(el)))return false;
 return true}
function kbShouldShow(el){
 if(!el||kbScreenMode()==="off")return false;
 if(kbScreenMode()==="auto"&&!isTouchDevice())return false;
 if(el.disabled||el.readOnly)return false;
 if(el.dataset&&el.dataset.kb==="off")return false;
 /* 登录/密码框不用触摸键盘：会挡住密码和登录按钮，用系统键盘输 */
 if(el.type==="password")return false;
 if(/^(login-|mp-|grp-login|cloud-login)/.test(el.id||""))return false;
 if(el.tagName==="TEXTAREA")return true;
 if(el.tagName!=="INPUT")return false;
 return ["text","number","tel","search","email",""].indexOf(el.type||"text")>=0;
}
var KB_LANGS=[["pinyin","中文 · 全拼"],["shuangpin","中文 · 双拼"],["wubi","中文 · 五笔"],["hand","中文 · 手写"],
 ["en","英文"],["ja","日文"],["ko","韩文"],["num","数字"]];
function kbIsSearchBar(el){
 if(!el||el.tagName!=="INPUT")return false;
 if(/^(login-|mp-|grp-login|cloud-login)/.test(el.id||""))return false;
 if(el.type==="search")return true;
 var t=((el.id||"")+" "+(el.className||"")+" "+(el.placeholder||"")+" "
  +(el.getAttribute&&el.getAttribute("aria-label")||""));
 return /搜|查询|筛选|查找|过滤|关键词|search|filter/i.test(t)||el.hasAttribute&&el.hasAttribute("data-mem-q")}
var kbDragPos=null,kbDragging=false;
try{var _kbp=JSON.parse(localStorage.getItem("dscj-kb-pos")||"null");
 if(_kbp&&isFinite(_kbp.x)&&isFinite(_kbp.y))kbDragPos=_kbp}catch(e){}
function kbApplySaved(kb){
 if(!kbDragPos)return false;
 kb.classList.add("follow");kb.classList.remove("bottom");
 var w=kb.offsetWidth||420,h=kb.offsetHeight||360;
 var left=Math.min(Math.max(0,kbDragPos.x),Math.max(0,window.innerWidth-w));
 var top=Math.min(Math.max(0,kbDragPos.y),Math.max(0,window.innerHeight-h));
 kb.style.left=left+"px";kb.style.top=top+"px";kb.style.bottom="auto";kb.style.transform="none";
 kb.style.maxHeight=Math.max(180,window.innerHeight-top-8)+"px";kb.style.overflowY="auto";
 document.body.style.paddingBottom="";return true}
function kbPlace(){
 var kb=$("#kb");if(!kb||!kbTarget||!kb.classList.contains("show"))return;
 if(kbApplySaved(kb))return;
 /* 点菜页键盘（选会员手机号/搜菜/金额数量等）移到右下菜单卡中间：
    以右侧菜单区 .order-main 为准水平居中、垂直落在菜单区下半部中间，
    不挡左侧购物车和顶部搜索栏（老公2026-12-20照片要求） */
 var _menu=document.querySelector(".orderwrap .order-main,.fast3 .order-main");
 var _inOrder=kbTarget.closest&&kbTarget.closest(".orderwrap,.fast3");
 if(_menu&&_inOrder){
  var mr=_menu.getBoundingClientRect();
  if(mr.width>200&&mr.height>200){
   var anchor0=(kbTarget.closest&&kbTarget.closest(".kb-wrap"))||kbTarget;
   var ar=anchor0.getBoundingClientRect();
   kb.classList.add("follow");kb.classList.remove("bottom");
   var _tip0=document.getElementById("dscjTip");if(_tip0)_tip0.classList.remove("show");
   var w0=kb.offsetWidth||Math.min(640,window.innerWidth*.96);
   var h0=kb.offsetHeight||360;
   var left0=mr.left+(mr.width-w0)/2;
   left0=Math.min(Math.max(8,left0),Math.max(8,window.innerWidth-w0-8));
   /* 中心点落在菜单区约62%高度处（右下菜单卡中间），且不压顶部搜索栏、不出屏底 */
   var top0=mr.top+mr.height*0.62-h0/2;
   top0=Math.max(top0,Math.min(ar.bottom+8,window.innerHeight-h0-8));
   top0=Math.min(Math.max(8,top0),Math.max(8,window.innerHeight-h0-8));
   kb.style.left=left0+"px";kb.style.top=top0+"px";kb.style.bottom="auto";kb.style.transform="none";
   kb.style.maxHeight=Math.max(180,window.innerHeight-top0-8)+"px";kb.style.overflowY="auto";
   document.body.style.paddingBottom="";
   return}}
 if(!kbIsSearchBar(kbTarget)){
  kb.classList.remove("follow");
  kb.style.left=kb.style.top=kb.style.bottom=kb.style.transform=kb.style.maxHeight=kb.style.overflowY="";
  return}
 var anchor=(kbTarget.closest&&kbTarget.closest(".kb-wrap"))||kbTarget;
 var r=anchor.getBoundingClientRect();
 kb.classList.add("follow");kb.classList.remove("bottom");
 var _tip=document.getElementById("dscjTip");if(_tip)_tip.classList.remove("show");
 var w=kb.offsetWidth||Math.min(640,window.innerWidth*.96);
 var left=Math.min(Math.max(8,r.left),Math.max(8,window.innerWidth-w-8));
 var top=r.bottom+6;
 kb.style.left=left+"px";kb.style.top=top+"px";kb.style.bottom="auto";kb.style.transform="none";
 kb.style.maxHeight=Math.max(180,window.innerHeight-top-8)+"px";kb.style.overflowY="auto";
 document.body.style.paddingBottom=""}
window.addEventListener("resize",function(){if(kbTarget)kbPlace()});
document.addEventListener("scroll",function(){if(kbTarget&&!kbDragging)kbPlace()},true);
/* 按住键盘顶部拖动手柄挪到屏幕任意位置，位置记住（双击手柄恢复默认位置） */
(function(){var kb=document.getElementById("kb");if(!kb)return;
 kb.addEventListener("pointerdown",function(e){
  var head=e.target.closest&&e.target.closest(".kb-head");if(!head)return;
  if(e.target.closest("select,button"))return;
  e.preventDefault();kbDragging=true;
  var r=kb.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
  kb.classList.add("follow");kb.classList.remove("bottom");
  kb.style.bottom="auto";kb.style.transform="none";document.body.style.paddingBottom="";
  try{head.setPointerCapture(e.pointerId)}catch(err){}
  function mv(ev){var w=kb.offsetWidth,h=kb.offsetHeight;
   var left=Math.min(Math.max(0,ev.clientX-dx),Math.max(0,window.innerWidth-w));
   var top=Math.min(Math.max(0,ev.clientY-dy),Math.max(0,window.innerHeight-h));
   kb.style.left=left+"px";kb.style.top=top+"px";
   kb.style.maxHeight=Math.max(180,window.innerHeight-top-8)+"px";kb.style.overflowY="auto";
   kbDragPos={x:left,y:top}}
  function up(){kbDragging=false;
   head.removeEventListener("pointermove",mv);head.removeEventListener("pointerup",up);
   head.removeEventListener("pointercancel",up);
   if(kbDragPos)try{localStorage.setItem("dscj-kb-pos",JSON.stringify(kbDragPos))}catch(err){}
   if(kbTarget)kbTarget.focus()}
  head.addEventListener("pointermove",mv);head.addEventListener("pointerup",up);
  head.addEventListener("pointercancel",up)});
 kb.addEventListener("dblclick",function(e){
  if(!(e.target.closest&&e.target.closest(".kb-grip")))return;
  kbDragPos=null;try{localStorage.removeItem("dscj-kb-pos")}catch(err){}
  kbPlace()});
})();
function kbRender(){
 var kb=$("#kb");if(!kbTarget){kb.classList.remove("show");return}
 var label=(kbTarget.placeholder||kbTarget.id||"输入")+"";
 var h='<div class="kb-head"><span class="kb-grip" title="按住拖动键盘">⠿</span><b>'+esc(label)+'</b>'
  +'<select id="kbLang" aria-label="输入法语言">'
  +KB_LANGS.map(function(l){return '<option value="'+l[0]+'" '+(kbMode===l[0]?"selected":"")+">"+l[1]+"</option>"}).join("")
  +"</select>"
  +'<button data-kb="close" style="padding:5px 13px;min-height:34px">收起 ✕</button></div>';
 if(kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi"){
  var cands=kbCandidates();
  if(kbComp)h+='<div class="kb-cands"><span class="comp">'+esc(kbComp)+"</span>"
     +cands.map(function(c){return '<button data-kb="cand" data-v="'+esc(c.t)+'"'
       +(c.dish?' class="dish-cand"':"")+">"+esc(c.t)
       +(c.dish&&c.price!=null?' '+c.price:"")+"</button>"}).join("")
     +(cands.length?"":'<span class="muted">无候选</span>')
   +"</div>";
 }
 if(kbMode==="num"){
  var decOk=kbAllowDecimal(kbTarget);
  h+='<div class="kb-value" id="kbValue">'+esc(kbTarget.value||"0")+'</div>';
  if(kbIsAmount(kbTarget)){
   h+='<div class="kb-row" style="grid-template-columns:repeat(4,1fr)">'
    +[100,50,20,10].map(function(a){
      return '<button class="kb-quick" data-kb="quick" data-v="'+a+'">+'+a+'</button>'}).join("")
    +'</div>'}
  [["1","2","3","⌫"],["4","5","6","clear"],["7","8","9","."],
   ["00","0","done"]].forEach(function(r){
   h+='<div class="kb-row" style="grid-template-columns:repeat(4,1fr)">'
    +r.map(function(k){
      if(k==="⌫")return '<button class="kb-del" data-kb="key" data-v="⌫" aria-label="退格">⌫</button>';
      if(k==="clear")return '<button data-kb="clear">清空</button>';
      if(k==="done")return '<button class="fn" data-kb="done" style="grid-column:span 2">确认 ✓</button>';
      if(k==="."&&!decOk)return '<button disabled aria-label="小数点">.</button>';
      return '<button data-kb="key" data-v="'+k+'">'+k+'</button>'}).join("")
    +'</div>'});
 }else if(kbMode==="hand"){
  h+='<canvas id="kbCanvas" width="900" height="260"></canvas>'
   +'<div class="kb-cands" id="handCands"><span class="muted">手写</span></div>'
   +'<div class="kb-row" style="grid-template-columns:1fr 1fr 1fr">'
   +'<button data-kb="hand-clear">清除重写</button>'
   +'<button class="fn" data-kb="hand-recog">识别</button>'
   +'<button data-kb="key" data-v="⌫">⌫ 删除</button></div>';
 }else{
  var rows;
  if(kbMode==="num")rows=[["1","2","3"],["4","5","6"],["7","8","9"],[".","0","⌫"]];
  else if(kbMode==="ja")rows=[
   ["あ","い","う","え","お","か","き","く","け","こ"],
   ["さ","し","す","せ","そ","た","ち","つ","て","と"],
   ["な","に","ぬ","ね","の","は","ひ","ふ","へ","ほ","⌫"],
   ["ま","み","む","め","も","や","ゆ","よ","ら","り","る"]];
  else if(kbMode==="ko")rows=[
   ["ㄱ","ㄴ","ㄷ","ㄹ","ㅁ","ㅂ","ㅅ","ㅇ","ㅈ","ㅊ"],
   ["ㅋ","ㅌ","ㅍ","ㅎ","ㅏ","ㅑ","ㅓ","ㅕ","ㅗ","ㅛ"],
   ["ㅜ","ㅠ","ㅡ","ㅣ","ㅐ","ㅔ","⌫"]];
  else rows=[["q","w","e","r","t","y","u","i","o","p"],
   ["a","s","d","f","g","h","j","k","l"],
   ["z","x","c","v","b","n","m","⌫"]];
  rows.forEach(function(r){
   h+='<div class="kb-row" style="grid-template-columns:repeat('+r.length+',1fr)">'
    +r.map(function(k){return '<button data-kb="key" data-v="'+k+'">'+k+"</button>"}).join("")+"</div>"});
 }
 if(kbMode!=="num"){
  h+='<div class="kb-row" style="grid-template-columns:1fr 2fr 1fr">'
   +'<button data-kb="clear">清空</button><button data-kb="space">空格 / 选首选</button>'
   +'<button class="fn" data-kb="done">完成 ✓</button></div>'}
 kb.innerHTML=h;kb.className="show bottom"+(kbMode==="num"?" kb-num-mode":"");
 kbPlace();
 if(!kb.classList.contains("follow"))document.body.style.paddingBottom=(kb.offsetHeight+10)+"px";
 var sel=$("#kbLang");
 if(sel)sel.addEventListener("change",function(){
  kbMode=sel.value;kbComp="";kbStrokes=0;
  if(kbMode!=="num"){S.settings.ime=kbMode;save()}
  kbRender();if(kbTarget)kbTarget.focus()});
 if(kbMode==="hand")kbHandInit();
}
function kbHandInit(){
 var cv=$("#kbCanvas");if(!cv)return;
 var ctx=cv.getContext("2d");ctx.lineWidth=7;ctx.lineCap="round";ctx.strokeStyle="#191b20";
 var drawing=false,last=null;
 function pos(e){var r=cv.getBoundingClientRect();
  return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}}
 cv.addEventListener("pointerdown",function(e){e.preventDefault();drawing=true;kbStrokes++;last=pos(e)});
 cv.addEventListener("pointermove",function(e){if(!drawing)return;e.preventDefault();
  var p=pos(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p});
 ["pointerup","pointerleave","pointercancel"].forEach(function(ev){
  cv.addEventListener(ev,function(){drawing=false})});
}
function handCandidates(){
 var buckets={1:"一乙",2:"人入八十丁厂刀力",3:"大中小山口川工干士万",4:"水火木日月心手文天牛王",
  5:"生田目石白立皮龙电号",6:"羊米虫西早年竹耳衣",7:"豆角饭鸡汤茶酒吧台",8:"鱼香辣锅青金房店单",
  9:"面香饼饺姜蒜葱韭",10:"菜粉家座凉酒席",11:"麻婆黄梅雪清",12:"椒酱醋葱蒜",13:"蟹鲍酱"};
 var key=Math.min(13,Math.max(1,kbStrokes||5));
 var chars=(buckets[key]||"").split("");
 var dishChars=[];
 S.dishes.forEach(function(d){d.name.split("").forEach(function(c){
  if(chars.indexOf(c)>=0&&dishChars.indexOf(c)<0)dishChars.push(c)})});
 return dishChars.concat(chars.filter(function(c){return dishChars.indexOf(c)<0})).slice(0,12)}
function kbSyncValue(){var v=$("#kbValue");
 if(v&&kbTarget)v.textContent=(kbTarget.value||"0")+(kbDotPending?".":"")}
function kbInsert(text){
 if(!kbTarget)return;
 var el=kbTarget,start=el.selectionStart==null?el.value.length:el.selectionStart,
     end=el.selectionEnd==null?el.value.length:el.selectionEnd;
 if(kbMode==="num"){
  if(text==="."){
   if(!kbAllowDecimal(el)||kbDotPending||String(el.value).indexOf(".")>=0)return;
   kbDotPending=true;el.focus();kbSyncValue();return}
  if(kbDotPending&&/^[0-9]$/.test(text)){
   text="."+text;kbDotPending=false;
   if(!el.value){el.value="0";start=1;end=1}}
  if(/^[0-9]+$/.test(text)&&el.value==="0"&&start===1&&end===1){
   el.value="";start=0;end=0}
  if(el.maxLength>0&&el.value.length-(end-start)+text.length>el.maxLength)return}
 el.value=el.value.slice(0,start)+text+el.value.slice(end);
 start+=text.length;
 el.dispatchEvent(new Event("input",{bubbles:true}));
 try{el.setSelectionRange(start,start)}catch(err){}
 el.focus();kbSyncValue()}
function kbHide(){var kb=$("#kb");kb.classList.remove("show");kb.classList.remove("follow");kb.style.left=kb.style.top=kb.style.bottom=kb.style.transform=kb.style.maxHeight=kb.style.overflowY="";kbTarget=null;kbComp="";kbDotPending=false;document.body.style.paddingBottom=""}
document.addEventListener("focusin",function(e){
 var _kb=$("#kb");
 if(_kb&&_kb.classList.contains("show")&&e.target&&e.target!==kbTarget
  &&(e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")
  &&["password","hidden","checkbox","radio","file","date","time","color","range"].indexOf(e.target.type||"text")<0){
  kbTarget=e.target;kbComp="";kbDotPending=false;
  var _num=kbIsNumeric(e.target);
  if(_num!==(kbMode==="num")){kbMode=_num?"num":(S.settings.ime||"pinyin");kbRender()}
  else kbPlace();
  return}
 if(kbShouldShow(e.target)){kbTarget=e.target;kbComp="";kbStrokes=0;kbDotPending=false;
  kbMode=kbIsNumeric(e.target)?"num":(S.settings.ime||"pinyin");
  kbRender()}
});
document.addEventListener("focusout",function(){
 setTimeout(function(){if(kbDragging)return;if(kbTarget&&document.activeElement!==kbTarget
  &&document.activeElement!==$("#kbLang"))kbHide()},250)});
/* ---------- 搜索栏末尾键盘图标：所有搜索栏配快速键盘 ---------- */
function kbIsSearch(el){
 if(!el||el.tagName!=="INPUT")return false;
 if(el.disabled||el.readOnly)return false;
 /* 登录界面三个框也放那个键盘：末尾图标点开数字键盘（商户ID/账号/密码） */
 if(/^(login-mid|login-account|login-pass)$/.test(el.id||""))
  return !(el.dataset&&el.dataset.kbBtn);
 if(["password","hidden","checkbox","radio","file","date","time","color","range"].indexOf(el.type||"text")>=0)return false;
 if(el.dataset&&el.dataset.kbBtn)return false;
 if(el.closest&&el.closest("#kb"))return false;
 if(/^(login-|mp-|grp-login|cloud-login)/.test(el.id||""))return false;
 var t=((el.id||"")+" "+(el.className||"")+" "+(el.placeholder||"")+" "
  +(el.getAttribute&&el.getAttribute("aria-label")||""));
 if(el.type==="search")return true;
 if(/搜|查询|筛选|查找|过滤|关键词/.test(t))return true;
 if(/search|filter/i.test(t))return true;
 if(el.classList&&(el.classList.contains("td-r-name")||el.classList.contains("tp-r-name")))return true;
 if(/(^|[-_])q$|Q$/.test(el.id||""))return true;
 if(el.hasAttribute&&el.hasAttribute("data-mem-q"))return true;
 return false}
function kbOpenFor(el){
 var kb=$("#kb");
 if(kbTarget===el&&kb.classList.contains("show")){kbHide();return}
 kbTarget=el;kbComp="";kbStrokes=0;kbDotPending=false;
 kbMode=(el.type==="number"||el.type==="tel"||/^(login-mid|login-account|login-pass)$/.test(el.id||"")
  ||/^(numeric|decimal|tel)$/.test(el.getAttribute("inputmode")||""))?"num":((S&&S.settings&&S.settings.ime)||"pinyin");
 try{el.focus()}catch(err){}
 kbRender()}
var KB_ICON='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2.5"/><path stroke-width="2.4" d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01"/><path d="M9 14h6"/></svg>';
function kbDecorate(){
 document.querySelectorAll("input").forEach(function(el){
  if(!kbIsSearch(el))return;
  if(!el.parentNode)return;
  if(el.parentNode.classList&&el.parentNode.classList.contains("kb-wrap"))return;
  var wrap=document.createElement("span");wrap.className="kb-wrap";
  if(el.classList.contains("grow")){wrap.classList.add("grow");el.classList.remove("grow")}
  if(el.style.width){wrap.style.width=el.style.width;el.style.width="100%"}
  if(el.style.flex){wrap.style.flex=el.style.flex;el.style.flex=""}
  if(el.style.margin){wrap.style.margin=el.style.margin;el.style.margin="0"}
  if(el.style.minWidth){wrap.style.minWidth=el.style.minWidth}
  var _kbHadFocus=document.activeElement===el;
  var _kbSel=null;try{_kbSel=[el.selectionStart,el.selectionEnd]}catch(e){}
  el.parentNode.insertBefore(wrap,el);wrap.appendChild(el);
  if(_kbHadFocus){try{el.focus();
   if(_kbSel&&el.setSelectionRange)el.setSelectionRange(_kbSel[0],_kbSel[1])}catch(e){}}
  var b=document.createElement("button");
  b.type="button";b.className="kb-open";b.title="快速键盘";
  b.setAttribute("aria-label","快速键盘");b.innerHTML=KB_ICON;
  b.addEventListener("pointerdown",function(e){
   e.preventDefault();e.stopPropagation();kbOpenFor(el)});
  wrap.appendChild(b);el.dataset.kbBtn="1"})}
var kbDecPending=false;
function kbDecorateSoon(){
 if(kbDecPending)return;kbDecPending=true;
 requestAnimationFrame(function(){kbDecPending=false;kbDecorate()})}
if(window.MutationObserver&&document.body){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++)if(muts[i].addedNodes.length){kbDecorateSoon();return}
 }).observe(document.body,{childList:true,subtree:true})}
kbDecorate();
$("#kb").addEventListener("pointerdown",function(e){
 var b=e.target.closest("[data-kb]");if(!b)return;e.preventDefault();
 var act=b.getAttribute("data-kb"),v=b.getAttribute("data-v")||"";
 if(act==="close"||act==="done"){
  if(kbTarget){if(act==="done"){kbTarget.dispatchEvent(new Event("change",{bubbles:true}));
   var sb=kbTarget.id==="dishSearch"?document.querySelector('[data-act="search-dish"]')
    :kbTarget.id==="fastSearch"?document.querySelector('[data-act="fast-search"]'):null;
   if(sb)setTimeout(function(){sb.click()},0)}
   kbTarget.blur()}kbHide();return}
 if(!kbTarget)return;
 if(act==="quick"){kbDotPending=false;
  var qv=Math.round(((parseFloat(kbTarget.value)||0)+(parseFloat(v)||0))*100)/100;
  kbTarget.value=String(qv);
  kbTarget.dispatchEvent(new Event("input",{bubbles:true}));
  kbTarget.focus();kbSyncValue();return}
 if(act==="cand"){kbComp="";kbInsert(v);kbRender();return}
 if(act==="phrase"){kbInsert(v);return}
 if(act==="hand-clear"){kbStrokes=0;kbRender();return}
 if(act==="hand-recog"){
  var box=$("#handCands");
  if(box)box.innerHTML='<span class="comp">'+kbStrokes+' 画</span>'
   +handCandidates().map(function(c){
     return '<button data-kb="cand" data-v="'+c+'">'+c+"</button>"}).join("");
  return}
 if(act==="clear"){kbComp="";kbDotPending=false;kbTarget.value="";
  kbTarget.dispatchEvent(new Event("input",{bubbles:true}));
  if(kbMode==="num"){kbTarget.focus();kbSyncValue()}else kbRender(),kbTarget.focus();return}
 if(act==="space"){
  if((kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi")&&kbComp){
   var c=kbCandidates()[0];kbComp="";if(c)kbInsert(c.t);kbRender();return}
  kbInsert(" ");return}
 if(act==="key"){
  if(v==="⌫"){
   if(kbDotPending){kbDotPending=false;kbTarget.focus();kbSyncValue();return}
   if(kbComp){kbComp=kbComp.slice(0,-1);kbRender();kbTarget.focus();return}
   var el=kbTarget,st=el.selectionStart==null?el.value.length:el.selectionStart,
       en=el.selectionEnd==null?el.value.length:el.selectionEnd;
   if(st>0){var nv=el.value.slice(0,st-1)+el.value.slice(en);st--;
    if(nv.slice(-1)==="."){nv=nv.slice(0,-1);kbDotPending=true;st=nv.length}
    el.value=nv}
   el.dispatchEvent(new Event("input",{bubbles:true}));
   try{el.setSelectionRange(st,st)}catch(err){}
   el.focus();kbSyncValue();return}
  if((kbMode==="pinyin"||kbMode==="shuangpin"||kbMode==="wubi")&&/^[a-z]$/.test(v)){
   kbComp+=v;kbRender();kbTarget.focus();return}
  kbInsert(v);return}
});

document.addEventListener("change",function(e){
 if(e.target&&e.target.id==="screen-kb-mode"){
  S.settings.screenKb=e.target.value;save();
  if(e.target.value==="off")kbHide();
  toast("屏幕键盘："+e.target.options[e.target.selectedIndex].text)}});
/* ---------- 做法/口味：分类收在弹窗里选，外面不乱显示 ---------- */
var NOTE_GROUPS_BASE=[
 ["辣度",["不辣","微辣","少辣","中辣","特辣","加辣"]],
 ["忌口",["不要香菜","不要葱","不要姜","不要蒜","免葱姜蒜","不要花生","海鲜过敏","不要孜然","不要辣椒面"]],
 ["口味",["清淡","少盐","少油","多醋","多糖","重口"]],
 ["做法",["多放葱","煮软一点","炒脆一点","汤多一点","干一点","切小块"]],
 ["上菜",["打包","先上","后上","一起上","加急"]]];
function noteGroups(){
 var m=S.store.mode;
 if(m==="奶茶")return[["甜度",["全糖","七分糖","五分糖","三分糖","无糖"]],
  ["冰量",["正常冰","少冰","去冰","温热","热饮"]],
  ["加料",["加珍珠","加椰果","加布丁","加奶盖","加芋圆"]],
  ["杯型",["中杯","大杯"]],["上菜",["打包","堂食","加急"]]];
 if(m==="咖啡")return[["杯型",["中杯","大杯","超大杯"]],
  ["温度",["热","温热","正常冰","少冰","去冰"]],
  ["糖度",["无糖","少糖","标准糖","多糖"]],
  ["浓度",["标准浓度","加一份浓缩","低因"]],
  ["奶类",["牛奶","燕麦奶","豆奶","去奶"]],
  ["加料",["加奶油","加焦糖糖浆","加香草糖浆","加珍珠"]],
  ["上菜",["打包","堂食","加急"]]];
 if(m==="火锅")return[["锅底",["清汤锅","麻辣锅","鸳鸯锅","番茄锅","菌汤锅"]],
  ["辣度",["微辣","少辣","中辣","特辣"]],
  ["蘸料",["油碟","干碟","麻酱碟","不要蘸料"]],
  ["忌口",["不要香菜","不要葱","免葱姜蒜"]],["上菜",["先上锅底","一起上","加急"]]];
 if(m==="烧烤")return[["辣度",["不辣","微辣","少辣","中辣","特辣"]],
  ["烤法",["烤脆一点","烤嫩一点","多放孜然","少放盐","多放辣椒面"]],
  ["忌口",["不要香菜","不要葱","免葱姜蒜","不要孜然","不要辣椒面"]],["上菜",["打包","先上","一起上","加急"]]];
 if(m==="酒吧")return[["喝法",["纯饮","加冰","加水","调酒"]],
  ["冰量",["正常冰","少冰","去冰"]],
  ["存酒",["存酒","开瓶","整瓶上"]],["上菜",["先上","一起上","加急"]]];
 if(m==="零售")return[["包装",["打包","礼盒装","散称"]],
  ["上菜",["自提","加急"]]];
 return NOTE_GROUPS_BASE}
var TASTE_GROUP_NAMES=["辣度","忌口","口味","甜度","冰量","加料","锅底","蘸料","喝法","糖度","温度","浓度","奶类"];
function tasteGroups(){return noteGroups().filter(function(g){
 return TASTE_GROUP_NAMES.indexOf(g[0])>=0})}
function methodGroups(){
 var gs=noteGroups().filter(function(g){return TASTE_GROUP_NAMES.indexOf(g[0])<0});
 var custom=(S.settings.customMethods||[]).filter(Boolean);
 if(custom.length){
  var done=false;
  gs=gs.map(function(g){
   if(!done&&(g[0]==="做法"||g[0]==="烤法")){done=true;return[g[0],g[1].concat(custom)]}
   return g});
  if(!done)gs=[["自定义做法",custom]].concat(gs)}
 return gs}
function noteKnown(){
 var taste={},method={};
 tasteGroups().forEach(function(g){g[1].forEach(function(n){taste[n]=1})});
 (S.settings.customTastes||[]).filter(Boolean).forEach(function(n){taste[n]=1});
 methodGroups().forEach(function(g){g[1].forEach(function(n){method[n]=1})});
 return{taste:taste,method:method}}
function noteParts(it){
 var k=noteKnown(),out={taste:[],method:[],custom:[]};
 (it.note||"").split(/[\s·，,；;]+/).filter(Boolean).forEach(function(w){
  if(k.taste[w])out.taste.push(w);
  else if(k.method[w])out.method.push(w);
  else out.custom.push(w)});
 return out}
function noteCount(it,kind){var p=noteParts(it);
 return kind==="taste"?p.taste.length:p.method.length+p.custom.length}
function noteModal(it,ctx,kind){
 kind=kind==="taste"?"taste":"method";
 var groups=kind==="taste"?tasteGroups():methodGroups();
 var parts=noteParts(it),picked={};
 (kind==="taste"?parts.taste:parts.method).forEach(function(w){picked[w]=1});
 var customMethods=S.settings.customMethods||[];
 var customTastes=S.settings.customTastes||[];
 showModal("<h2>"+(kind==="taste"?"口味":"做法")+" · "+esc(it.name)+"</h2>"
  +groups.map(function(g,gi){
    return '<div class="note-group"><b>'+g[0]+'</b><div class="note-chips">'
     +g[1].map(function(n){
       var isCustom=kind==="method"&&customMethods.indexOf(n)>=0;
       return '<button class="note-chip'+(picked[n]?" on":"")
       +'" data-act="note-chip" data-n="'+esc(n)+'" data-g="'+gi+'"'
       +(["辣度","甜度","冰量","杯型","锅底","喝法","存酒","包装","温度","糖度","浓度","奶类"].indexOf(g[0])>=0?' data-single="1"':"")
       +' aria-pressed="'+!!picked[n]+'">'+esc(n)
       +(isCustom?'<span data-act="method-del" data-ctx="'+ctx+'" data-k="'+esc(it.key)
         +'" data-n="'+esc(n)+'" title="删除这个自定义做法" style="margin-left:7px;opacity:.75">✕</span>':"")
       +"</button>"}).join("")
     +"</div></div>"}).join("")
  +(kind==="taste"
    ?'<div class="note-group"><b>自定义口味</b>'
     +(customTastes.length?'<div class="note-chips" style="margin-bottom:8px">'
       +customTastes.map(function(n){
         return '<button class="note-chip'+(picked[n]?" on":"")
         +'" data-act="note-chip" data-n="'+esc(n)+'" aria-pressed="'+!!picked[n]+'">'+esc(n)
         +'<span data-act="taste-del" data-ctx="'+ctx+'" data-k="'+esc(it.key)
         +'" data-n="'+esc(n)+'" title="删除这个自定义口味" style="margin-left:7px;opacity:.75">✕</span></button>'}).join("")
       +'</div>':"")
     +'<div class="row">'
     +'<input id="taste-new" class="grow" placeholder="自己编辑，如 少放花椒" aria-label="自定义口味">'
     +'<button class="btn pri" data-act="taste-add" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">添加</button></div>'
     +'</div>'
    :kind==="method"
    ?'<div class="note-group"><b>自定义做法</b><div class="row">'
     +'<input id="method-new" class="grow" placeholder="新做法" aria-label="自定义做法">'
     +'<button class="btn pri" data-act="method-add" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">添加</button></div>'
     +'</div>'
     +'<label class="f"><span>备注</span><input id="note-text" value="'
     +esc(parts.custom.join(" "))+'" placeholder=""></label>'
    :"")
  +'<div class="foot"><button class="btn" data-act="note-clear" data-kind="'+kind+'" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">清空'+(kind==="taste"?"口味":"做法")+'</button>'
  +'<button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="note-save" data-kind="'+kind+'" data-ctx="'+ctx+'" data-k="'+esc(it.key)+'">保存</button></div>',true)}
