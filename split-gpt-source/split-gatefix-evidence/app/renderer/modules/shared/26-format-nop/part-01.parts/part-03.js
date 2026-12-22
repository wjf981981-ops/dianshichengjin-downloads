billStockRestore=function(b,items,label){
 if(!b||b.stockDeducted===false)return;
 if(items&&items.length){ /* 同一批 retItems 直调两次只回一次 */
  items=items.filter(function(i){return !i._stockRestored});
  if(!items.length)return;
  items.forEach(function(i){i._stockRestored=true})}
 if(!Array.isArray(b.stockMoves)||!b.stockMoves.length){
  if(!items){ /* 无快照整单回库只做一次, 重复调用不重复增库存 */
   if(b._stkRestoredWhole)return;
   b._stkRestoredWhole=true;return _restore0(b,items,label)}
  /* 无快照部分退: 按行累计已回份数封顶原行份数 */
  if(!b._stkRestoredServings)b._stkRestoredServings={};
  var _clamped=[];
  items.forEach(function(ri){
   if(ri._idx==null){_clamped.push(ri);return}
   var _orig=(b.items||[])[ri._idx];
   var _already=b._stkRestoredServings[ri._idx]||0;
   var _total=b._stkOrigServings&&b._stkOrigServings[ri._idx]!=null
    ?b._stkOrigServings[ri._idx]:(_orig?_orig.qty:ri.qty);
   if(!b._stkOrigServings)b._stkOrigServings={};
   b._stkOrigServings[ri._idx]=_total;
   var _allow=Math.max(0,Math.min(ri.qty||0,_total-_already));
   if(_allow<=0)return;
   b._stkRestoredServings[ri._idx]=_already+_allow;
   _clamped.push(Object.assign({},ri,{qty:_allow}))});
  if(!_clamped.length)return;
  return _restore0(b,_clamped,label)}
 ensureStockCfg();
 /* 按行回库:退哪道菜只回哪道菜的料(新账单stockMoves带itemIdx) */
 if(items&&items.length&&items.every(function(i){return i._idx!=null})
  &&b.stockMoves.some(function(m){return m.itemIdx!=null})){
  if(!b._stkRestoredServings)b._stkRestoredServings={};
  if(!b._stkOrigServings)b._stkOrigServings={};
  items.forEach(function(ri){
   var orig=(b.items||[])[ri._idx];
   /* T292 按累计已退份数封顶原行总份数：真实流程 orig.qty 逐次变小、
      直调多次 orig.qty 不变，两种都退满恰好回全、超退不再回 */
   var total=b._stkOrigServings[ri._idx]!=null
    ?b._stkOrigServings[ri._idx]
    :((orig?orig.qty:ri.qty)||0)+(orig?orig.returnedQty||0:0);
   b._stkOrigServings[ri._idx]=total;
   var already=b._stkRestoredServings[ri._idx]||0;
   var allow=total>0?Math.max(0,Math.min(ri.qty||0,total-already)):0;
   if(allow<=0)return;
   b._stkRestoredServings[ri._idx]=already+allow;
   var frac=allow/total,lastRet=already+allow>=total;
   b.stockMoves.forEach(function(m){
    if(m.itemIdx!==ri._idx)return;
    var left=r3((m.qty||0)-(m.restored||0));if(left<=0)return;
    var dq=lastRet?left:Math.min(left,r3(m.qty*frac));if(dq<=0)return;
    var inv=invById(m.invId);if(!inv)return;
    var _rr=invRestoreMove(inv,m,dq);
    m.restored=r3((m.restored||0)+dq);
    if(_rr.untraced>0)b.stockRestorePending=
     (b.stockRestorePending||"")+m.dishName
     +" 回库无批次追溯 "+_rr.untraced+" 进待检;";
    stockLedgerAdd("退菜回库",inv,dq,
     (label||"退款回库")+" "+m.dishName+(m.gift?" · 赠送":"")+" · "+b.id
     +(_rr.untraced>0?"（无批次追溯部分进待检）":""),
     _rr.amt)})});
  if(b.stockMoves.some(function(m){return m.itemIdx==null}))
   b.stockRestorePending=(b.stockRestorePending||"")
    +"部分扣料无菜品级对应(itemIdx缺失)未自动回库,待人工核对;";
  return}
 var _actTot=(b.items||[]).filter(function(i){
   return i.status!=="returned"})
  .reduce(function(n,i){return n+(i.qty||1)},0);
 var _retTot=(items||[]).reduce(function(n,i){
  return n+(i.qty||1)},0);
 var _isWhole=!items||!items.length
  ||(_actTot>0&&_retTot>=_actTot-0.0001);
 if(!_isWhole){
  /* 旧账单扣料无itemIdx: 比例回库多次退会超量/错菜, 不静默恢复 */
  b.stockRestorePending=(b.stockRestorePending||"")
   +"退菜无菜品级扣料对应(itemIdx缺失)未自动回库,待人工核对;";
  if(typeof log==="function")log("退菜回库待核",b.id
   +" 无菜品级扣料对应,部分退未自动回库,待人工核对");
  return}
 b.stockMoves.forEach(function(m){
  var left=r3((m.qty||0)-(m.restored||0));
  if(left<=0)return;
  var inv=invById(m.invId);if(!inv)return;
  var _rr2=invRestoreMove(inv,m,left);
  m.restored=r3((m.restored||0)+left);
  if(_rr2.untraced>0)b.stockRestorePending=
   (b.stockRestorePending||"")+m.dishName
   +" 回库无批次追溯 "+_rr2.untraced+" 进待检;";
  stockLedgerAdd("退菜回库",inv,left,
   (label||"退款回库")+" "+m.dishName+(m.gift?" · 赠送":"")+" · "+b.id
   +(_rr2.untraced>0?"（无批次追溯部分进待检）":""),
   _rr2.amt)})};
/* 未结账退菜恢复：行已送单扣过的，按行快照恢复（退菜动作后扫描状态变化） */
function returnedRestoreScan(){
 try{
  var pools=[];
  (S.tables||[]).forEach(function(t){if(t.order)pools.push(t.order)});
  (S.holds||[]).forEach(function(h){if(h.items)pools.push(h.items)});
  var did=false;
  pools.forEach(function(items){items.forEach(function(it){
   if(it.status!=="returned"||!it._stkMoves||!it._stkMoves.length)return;
   it._stkMoves.forEach(function(m){
    var left=r3((m.qty||0)-(m.restored||0));if(left<=0)return;
    var inv=invById(m.invId);if(!inv)return;
    var _rr3=invRestoreMove(inv,m,left);
    m.restored=m.qty;
    stockLedgerAdd("退菜回库",inv,left,
     "退菜回库 "+m.dishName+(m.gift?" · 赠送":"")
     +(_rr3.untraced>0?"（无批次追溯部分进待检）":""),_rr3.amt);
    did=true})})});
  if(did)save();
 }catch(e){}}

/* ---------- O：左栏短名 ---------- */
var RAIL_SHORT={
 "人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）":"员工设置",
 "统一菜单与价格 · 勾选适用门店":"统一菜单价格",
 "统一菜单与菜谱 · 勾选适用门店":"统一菜谱",
 "统一库存与采购 · 勾选适用门店":"统一库存采购",
 "门店档案与管控力度":"门店档案","近 7 天热卖菜品":"热卖菜品",
 "门店调拨(验货)":"调拨验货","调拨退货(验货)":"退货验货",
 "综合入库(扣税)":"扣税入库","原料供应商定价表":"供应商定价",
 "供应商商城首页图片":"商城图片",
 "部门进销存汇总表":"部门进销存","部门进销存数量表":"进销存数量",
 "部门进销存明细表":"进销存明细","部门进销存统计表":"进销存统计",
 "供应商供货汇总表":"供货汇总","供应商供货类别汇总表":"供货类别汇总",
 "原料收发存明细表":"收发存明细","原料价格变动表":"价格变动",
 "原料采购警戒表":"采购警戒","部门上下限警戒表":"上下限警戒",
 "成本卡查看表":"成本卡表","门店成本分析表":"门店成本",
 "门店日成本分析(采销比)":"日成本分析","类别成本一览分析表":"类别成本分析",
 "菜品销售成本分析表":"销售成本分析","供应商进货品项汇总表":"进货品项汇总",
 "供应商验货校验表":"验货校验","原料定价变动表":"定价变动",
 "原料区间明细表":"区间明细","供应商对账报表":"供应商对账表",
 "半成品加工分析表":"加工分析","商品进销存汇总表":"商品进销存",
 "桌台消费毛利分析表":"桌台毛利分析","储值券积分核销明细":"券积分核销",
 "手动新增会员（开卡）":"新增会员","活动规则与渠道设置":"活动规则",
 "厅面楼层价 / 各客菜 / 品项恢复":"楼层价恢复",
 "客户集团管理账号":"集团账号","动态清理无用数据":"动态清理",
 "系统品牌 🔒 已锁定":"系统品牌","超轻版 / 标准版":"版本模式",
 "到期提醒与自动停用":"到期停用","时间（顶栏时钟）":"顶栏时钟",
 "毛玻璃 / 透明风格（模块 · 按键 · 图标）":"毛玻璃风格",
 "定制品牌参数归档":"品牌归档","备打与品项关联反查":"备打反查",
 "平台未绑定 / 未授权":"平台绑定","外卖菜品上下架 · 外卖价":"上下架外卖价",
 "接单匹配失败明细":"匹配失败","外卖菜品绑定前台":"绑定前台",
 "扫制作单叫号":"扫单叫号",
 "堂食 / 外卖 / 自提占比 · 今日":"堂食外卖占比",
 "预订 · 等位 · 叫号 · 挂单":"预订等位叫号","库存 · 损耗 · 打印":"库存损耗打印",
 "客人 / 店面分网段（VLAN）":"分网段规划","账龄·负债":"账龄负债",
 "小程序授权":"授权","小程序参数":"参数","小程序界面模板":"界面模板",
 "小程序订阅模板":"订阅模板","小程序图片":"图片","小程序色系装修":"色系装修",
 "小程序Loading":"Loading","小程序事件中心":"事件中心",
 "小程序活动管理":"活动管理","小程序分享设置":"分享设置",
 "小程序领取活动":"领取活动","小程序底部菜单":"底部菜单",
 "小程序中转页":"中转页","小程序会员中心":"会员中心",
 "小程序优惠券活动":"优惠券活动","小程序集点":"集点",
 "小程序界面装修":"界面装修","小程序图文页面":"图文页面",
 "小程序排队介绍":"排队介绍","小程序抽奖活动":"抽奖活动","小程序商城":"商城"};
var RAIL_SHORT_BY_ID={"dlSelf":"自营外卖设置","dlPlat-self":"自营外卖概览"};
var RAIL_TIP={
 "员工档案":"添加人员，逐人改工号、号码、联系方式、密码与折扣·抹零权限。",
 "人员设置（工号 / 号码 / 联系方式 / 密码 / 折扣·抹零权限）":
  "逐人改工号、登录号码、联系方式、密码和折扣·抹零上限。",
 "角色设置（职务默认权限，可再改）":"各职务默认能看哪些模块、能做哪些操作，可再改。",
 "沉睡唤醒 · 黑名单 · 家庭/企业卡":"沉睡会员唤醒、黑名单、家庭/企业卡都在这张卡里。",
 "厅面楼层价 / 各客菜 / 品项恢复":"厅面楼层价格系数、各客菜、已删品项恢复。",
 "集团统一设置（勾选适用门店）":"统一设置只对勾选的门店生效。"};
function railFull(s){return String(s||"").replace(/\s+/g," ").trim()}
function railShort(s,id){
 if(id&&RAIL_SHORT_BY_ID[id])return RAIL_SHORT_BY_ID[id];
  var f=railFull(s);if(RAIL_SHORT[f])return RAIL_SHORT[f];
  if(/老板AI管家免费试用/.test(f))return "AI管家试用";
  if(/还没有账号/.test(f))return "申请开通";
  if(f==="waitNowBar"||/正在叫号/.test(f))return "叫号";
  if(/^未连接/.test(f))return "消息";
  if(/^开始日期/.test(f))return "账单查询";
  if(/^单号\s*时间/.test(f))return "账单列表";
  if(/^[a-zA-Z][\w-]*$/.test(f))return "页面";
 var m;
 if((m=f.match(/^打印机（\d+ 台）$/)))return "打印机列表";
 if((m=f.match(/^打印记录（\d+ 条）$/)))return "打印记录列表";
 if((m=f.match(/^菜品设置（\d+ 道）$/)))return "菜品列表";
 if(/^菜品分类设置（/.test(f))return "菜品分类";
 if(/^桌台设置 · 桌台管理（/.test(f))return "桌台管理";
 if(/^店面接入设备（/.test(f))return "接入设备";
 if(/^AP网络情况（/.test(f))return "AP网络";
 if(/^网络监控设置向导（/.test(f))return "设置向导";
 if(/^单据编辑 · /.test(f))return railShort(f.replace(/^单据编辑 · /,""))+"编辑";
 var x=f.replace(/（[^）]*）\s*$/,"").replace(/\([^)]*\)\s*$/,"").trim();
 x=(x.split(/\s*[·/]\s*/)[0]||x).trim();
 return x||f}
function railTipOf(full,dataFull){
 var f=railFull(full),d=railFull(dataFull||full);
 return RAIL_TIP[f]||RAIL_TIP[d]||(railShort(d)!==f?f:"")}
function railAttrs(full,dataFull){
 var f=railFull(full),d=railFull(dataFull||full),tip=railTipOf(f,d);
 return ' data-full="'+esc(d)+'" aria-label="'+esc(f)+'"'
  +(tip?' data-tip="'+esc(tip)+'" title="'+esc(tip)+'"':"")}
function railSetAttrs(el,full,id){
 var f=railFull(full),tip=railTipOf(f,f);
 el.setAttribute("data-full",f);el.setAttribute("aria-label",f);
 if(tip){el.setAttribute("data-tip",tip);el.setAttribute("title",tip)}}
function railLabel(full,id){
 return '<span class="rail-label">'+esc(railShort(full,id))+"</span>"}
