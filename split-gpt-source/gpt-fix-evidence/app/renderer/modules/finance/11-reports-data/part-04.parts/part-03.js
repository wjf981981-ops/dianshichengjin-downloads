function __fsc4241(L){
L._gcur=(L.tag(L.cur,function(b){return b.method}));
(S.creditPayments||[]).forEach(function(r){
    if(!repInRange(r.bizDate||r.date))return;
    if(dataPayF&&r.method!==dataPayF)return;
    if(dataCtxF){var _ob=(S.bills||[]).filter(function(x){return x.id===r.billId})[0];
     if(((_ob&&_ob.ctx)||"table")!==dataCtxF)return}
    L._gcur.push({paid:r.amount||0,_k:r.method||"其他"})});
L._gt=(repAggRows(L._gcur,L.tag(L.prev,function(b){return b.method}),
    L.tag(L.yoy,function(b){return b.method}),"支付方式"));
L._gt.note="挂账还款已按还款方式计入本期实收，与财务支付汇总同口径；上期/去年同期为账单口径。"+L.gnote;
return {__r:1,v:(L._gt)}
}
function __fsc4245(L){
L.mb=(L.cur.filter(function(b){return b.memberPhone}));
L.lv=({});
(S.members||[]).forEach(function(x){
    L.lv[x.level||"未分级"]=(L.lv[x.level||"未分级"]||0)+1});
}
function __fsc4246(L){
L.rows=([["集团会员总数",(S.members||[]).length],
    ["本期会员订单",L.mb.length],
    ["本期会员营收",L.gsum(L.mb,function(b){return b.paid||0})],
    ["会员营收占比",L.rev?L.gsum(L.mb,function(b){return b.paid||0})/L.rev*100:0],
    ["储值余额合计",L.gsum(S.members||[],function(x){return x.balance||0})],
    ["赠送余额合计",L.gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分合计",L.gsum(S.members||[],function(x){return x.points||0})]]
    .concat(Object.keys(L.lv).map(function(k){return ["等级 · "+k,L.lv[k]+" 人"]})));
return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}
}
function __fsc4250(L){
L.led=(allMemberLedger().filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))}));
}
function __fsc4251(L){
L.rows=([["储值余额（含赠送）",L.gsum(S.members||[],function(x){return x.balance||0})],
    ["其中赠送余额",L.gsum(S.members||[],function(x){return x.giftBalance||x.gift||0})],
    ["积分余额（分）",L.gsum(S.members||[],function(x){return x.points||0})],
    ["本期充值",L.gsum(L.led.filter(function(x){return x.type==="储值"||x.type==="开卡费"}),
      function(x){return x.amount||0})],
    ["本期余额抵扣",L.gsum(L.cur,function(b){return b.balUsed||0})],
    ["本期积分抵扣",L.gsum(L.cur,function(b){return b.pointsAmt||0})],
    ["本期券抵扣",L.gsum(L.cur,function(b){return b.coupon||0})]]);
return {__r:1,v:({cols:["负债/核销科目","金额"],rows:L.rows,
    total:["储值负债合计（含赠送）",L.rows[0][1]],note:"赠送是余额子集不重复计。"+L.gnote})}
}
function __fsc4255(L){
L.inv=(S.inventory||[]);
L.rows=(L.inv.map(function(x){
    return [x.name,x.cat||x.category||"",x.qty||0,x.unit||"",x.warn||0,
     (x.qty||0)*(x.cost||0),(x.qty||0)<=(x.warn||0)?"低库存":"正常"]})
    .sort(function(a,b){return b[5]-a[5]}));
return {__r:1,v:({cols:["原料","分类","现存数量","单位","预警线","库存金额","状态"],
    rows:L.rows,total:["合计",L.inv.length+" 种","","","",
     L.gsum(L.rows,function(r){return r[5]}),
     L.inv.filter(function(x){return (x.qty||0)<=(x.warn||0)}).length+" 项低库存"],
    note:L.gnote})}
}
function __fsc4259(L){
L.cur=(L.R.cur);L.voided=(L.R.voided);L.prev=(L.R.prev);L.yoy=(L.R.yoy);L.rev=(L.R.rev);L.tag=(L.R.tag);L.aggTable=(L.R.aggTable);
L.stores=(S.storeAccounts||[]);
L.gc=((typeof grpCtx==="function")?grpCtx():{g:null,own:L.stores});
L.own=((L.gc.own&&L.gc.own.length)?L.gc.own:L.stores);
L.curStore=(L.stores.filter(function(x){return x.id===S.currentStoreId})[0]||null);
L.curName=(L.curStore?(L.curStore.storeName||L.curStore.name||"本店"):(S.store.name||"本店"));
L.gnote=("本机当前门店「"+L.curName+"」为真数据；其他门店账单不在本机，集团云端汇总未接通，不编造其他门店数字。");
L.people=(L.gsum(L.cur,function(b){return b.people||0}));
L.ds=(repDishAgg(L.cur));
L.dishRev=(L.gsum(L.ds,function(d){return d.rev}));L.dishCost=(L.gsum(L.ds,function(d){return d.cost}));
if(L.sub==="门店对比"){
   L.rows=(L.own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",x.merchantId||"",x.groupId?"集团门店":"单店",
     L.gstateName(x),x.expire||"",isCur?L.rev:"—",isCur?L.cur.length:"—",
     isCur?(L.cur.length?L.rev/L.cur.length:0):"—",isCur?L.people:"—"]}));
   return {__r:1,v:({cols:["门店","商户ID","类型","状态","到期日","本期营业额","本期订单","客单价","就餐人数"],
    rows:L.rows,total:["合计",L.own.length+" 家","","","",L.rev,L.cur.length,
     L.cur.length?L.rev/L.cur.length:0,L.people],note:L.gnote})}}
}
function __fsc4260(L){
if(L.sub==="集团汇总"){
   L.rows=([["旗下门店",L.own.length+" 家"],["营业中门店",
     L.own.filter(function(x){return L.gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",L.rev],["本店本期订单",L.cur.length],
    ["本店客单价",L.cur.length?L.rev/L.cur.length:0],["本店就餐人数",L.people],
    ["本店人均",L.people?L.rev/L.people:0],
    ["集团会员（本机）",(S.members||[]).length+" 人"],
    ["储值余额（本机）",L.gsum(S.members||[],function(m){return m.balance||0})],
    ["积分（本机）",L.gsum(S.members||[],function(m){return m.points||0})],
    ["统一菜单菜品",(S.dishes||[]).length+" 道"],
    ["库存原料",(S.inventory||[]).length+" 种"],
    ["进行中活动",(S.promos||[]).filter(function(x){return x.on}).length+" 个"]]);
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
if(L.sub==="门店排行"){
   L.rows=(L.own.map(function(x){
    var isCur=x.id===S.currentStoreId;
    return [x.storeName||x.name||"",L.gstateName(x),isCur?L.cur.length:"—",
     isCur?L.rev:"—",isCur?(L.cur.length?L.rev/L.cur.length:0):"—",
     isCur?100:"—"]}).sort(function(a,b){
      return (typeof b[3]==="number"?b[3]:-1)-(typeof a[3]==="number"?a[3]:-1)}));
   L.rows=L.rows.map(function(r,i){return [i+1].concat(r)});
   return {__r:1,v:({cols:["排名","门店","状态","订单数","营业额","客单价","营收占比"],
    rows:L.rows,total:["合计",L.own.length+" 家","",L.cur.length,L.rev,
     L.cur.length?L.rev/L.cur.length:0,L.rev?100:0],note:L.gnote})}}
}
function __fsc4261(L){
if(L.sub==="门店营业趋势"){
   L.t=(L.aggTable(function(b){return billBizDate(b)},"日期"));
   L.t.rows.sort(function(a,b){return a[0]<b[0]?1:-1});
   L.t.note=L.gnote;return {__r:1,v:(L.t)}}
if(L.sub==="同比环比"){
   function met(l){var r=L.gsum(l,function(b){return b.paid||0});
    return [r,l.length,l.length?r/l.length:0,
     L.gsum(l,function(b){return b.people||0})]}
   L.cm=(met(L.cur));L.pm=(met(L.prev));L.ym=(met(L.yoy));
   L.names=(["营业额","订单数","客单价","就餐人数"]);
   L.rows=(L.names.map(function(n,i){
    return [n,L.cm[i],L.pm[i],L.pm[i]?(L.cm[i]-L.pm[i])/L.pm[i]*100:0,
     L.ym[i],L.ym[i]?(L.cm[i]-L.ym[i])/L.ym[i]*100:0]}));
   return {__r:1,v:({cols:["指标","本期","上期","环比","去年同期","同比"],
    rows:L.rows,total:null,note:L.gnote})}}
if(L.sub==="区域业态汇总"){
   L.m=({});
   L.own.forEach(function(x){
    var k=(x.city||x.area||"未填区域")+" · "+(x.mode||x.type||"未填业态");
    if(!L.m[k])L.m[k]={n:0,on:0,cur:false};
    L.m[k].n++;if(L.gstate(x)==="active")L.m[k].on++;
    if(x.id===S.currentStoreId)L.m[k].cur=true});
   L.rows=(Object.keys(L.m).map(function(k){
    return [k,L.m[k].n,L.m[k].on,L.m[k].cur?L.rev:"—",L.m[k].cur?L.cur.length:"—"]}));
   return {__r:1,v:({cols:["区域 · 业态","门店数","营业中","本期营业额","本期订单"],
    rows:L.rows,total:["合计",L.own.length,
     L.own.filter(function(x){return L.gstate(x)==="active"}).length,L.rev,L.cur.length],
    note:"门店未填城市/业态时归入未填；"+L.gnote})}}
}
function __fsc4262(L){
if(L.sub==="渠道汇总")return {__r:1,v:(repBuildTable("biz","渠道占比"))}
if(L.sub==="支付汇总"){var __fshs4243=[__fsc4241],__fso4242=null;for(var __fsi4244=0;__fsi4244<__fshs4243.length;__fsi4244++){__fso4242=__fshs4243[__fsi4244](L);if(__fso4242)break}if(__fso4242){if(__fso4242.__r)return __fso4242;}}
if(L.sub==="菜品销售汇总")return {__r:1,v:(repBuildTable("biz","菜品排行"))}
if(L.sub==="分类毛利汇总")return {__r:1,v:(repBuildTable("biz","分类销售"))}
if(L.sub==="档口出品汇总")return {__r:1,v:(repBuildTable("biz","档口出品"))}
}
function __fsc4263(L){
if(L.sub==="会员汇总"){var __fshs4248=[__fsc4245,__fsc4246],__fso4247=null;for(var __fsi4249=0;__fsi4249<__fshs4248.length;__fsi4249++){__fso4247=__fshs4248[__fsi4249](L);if(__fso4247)break}if(__fso4247){if(__fso4247.__r)return __fso4247;}}
if(L.sub==="储值积分负债"){var __fshs4253=[__fsc4250,__fsc4251],__fso4252=null;for(var __fsi4254=0;__fsi4254<__fshs4253.length;__fsi4254++){__fso4252=__fshs4253[__fsi4254](L);if(__fso4252)break}if(__fso4252){if(__fso4252.__r)return __fso4252;}}
}
function __fsc4264(L){
if(L.sub==="优惠券汇总"){
   L.rows=((S.coupons||[]).map(function(x){
    return [x.name,x.type||"",x.amount||x.value||0,x.issued||0,x.used||0,
     x.stock||0,x.issued?(x.used||0)/x.issued*100:0,
     (typeof grpItemSel==="function"&&L.gc.g)?grpItemSel(L.gc,x).length+" 家":"—"]}));
   return {__r:1,v:({cols:["优惠券","类型","面额金额","发放","已用","库存","核销率","适用门店"],
    rows:L.rows,total:["合计","","",L.gsum(L.rows,function(r){return r[3]}),
     L.gsum(L.rows,function(r){return r[4]}),L.gsum(L.rows,function(r){return r[5]}),0,""],
    note:L.gnote})}}
}
function __fsc4265(L){
if(L.sub==="营销活动汇总"){
   L.rows=((S.promos||[]).map(function(x){
    return [x.name,x.type||"",x.channel||"",x.on?"进行中":"已停用",
     x.used||0,x.revenue||0,x.budget||0,
     (typeof grpItemSel==="function"&&L.gc.g)?grpItemSel(L.gc,x).length+" 家":"—"]})
    .sort(function(a,b){return b[5]-a[5]}));
   return {__r:1,v:({cols:["活动","类型","渠道","状态","核销/使用","带动营收","预算金额","适用门店"],
    rows:L.rows,total:["合计","","","",L.gsum(L.rows,function(r){return r[4]}),
     L.gsum(L.rows,function(r){return r[5]}),L.gsum(L.rows,function(r){return r[6]}),""],
    note:L.gnote})}}
}
function __fsc4266(L){
if(L.sub==="库存汇总"){var __fshs4257=[__fsc4255],__fso4256=null;for(var __fsi4258=0;__fsi4258<__fshs4257.length;__fsi4258++){__fso4256=__fshs4257[__fsi4258](L);if(__fso4256)break}if(__fso4256){if(__fso4256.__r)return __fso4256;}}
}
function __fsc4267(L){
if(L.sub==="采购供应链汇总"){
   L.po=(S.purchaseOrders||[]);
   L.so=((S.supply&&S.supply.orders)||[]);
   L.rows=([["采购单总数",L.po.length],
    ["待到货采购",L.po.filter(function(x){return x.status==="待到货"}).length],
    ["供应商数",(S.suppliers||[]).length],
    ["供应链订单",L.so.length],
    ["供应链在途",L.so.filter(function(x){
      return x.status!=="已签收"&&x.status!=="已取消"}).length],
    ["库存总值",L.gsum(S.inventory||[],function(x){
      return (x.qty||0)*(x.cost||0)})],
    ["低库存原料",(S.inventory||[]).filter(function(x){
      return (x.qty||0)<=(x.warn||0)}).length]]);
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
}
function __fsc4268(L){
if(L.sub==="人员考勤汇总"){
   L.cc=((typeof cxEnsure==="function")?cxEnsure():{people:[],attend:[]});
   L.hq=((L.gc.g?L.gc.g.name:"集团")+"总部");
   L.ppl=((L.cc.people||[]).filter(function(x){
    return x.store===L.hq||L.own.some(function(o){
      return (o.storeName||o.name)===x.store})}));
   L.att=((L.cc.attend||[]).filter(function(a){return repInRange(a.date)}));
   L.byStore=({});
   L.ppl.forEach(function(x){
    var k=x.store||"未分门店";
    if(!L.byStore[k])L.byStore[k]={n:0,admin:0,on:0,att:0};
    L.byStore[k].n++;if(x.admin)L.byStore[k].admin++;
    if(x.online)L.byStore[k].on++;
    L.byStore[k].att+=L.att.filter(function(a){
      return a.personId===x.id}).length});
   L.rows=(Object.keys(L.byStore).map(function(k){
    return [k,L.byStore[k].n,L.byStore[k].admin,L.byStore[k].on,L.byStore[k].att]}));
   return {__r:1,v:({cols:["门店/总部","人数","管理员","在线","本期打卡天数"],
    rows:L.rows,total:["合计",L.ppl.length,
     L.gsum(L.rows,function(r){return r[2]}),L.gsum(L.rows,function(r){return r[3]}),
     L.gsum(L.rows,function(r){return r[4]})],note:L.gnote})}}
}
function __fsc4269(L){
if(L.sub==="预订等位汇总"){
   L.rs=((S.reservations||[]).filter(function(r){return repInRange(r.date)}));
   L.wq=(S.waitCall||[]);
   L.rows=([["本期预订",L.rs.length],
    ["已到店",L.rs.filter(function(r){return r.status==="已到店"}).length],
    ["已取消",L.rs.filter(function(r){return r.status==="已取消"}).length],
    ["预订人数",L.gsum(L.rs,function(r){return r.people||0})],
    ["到店率",L.rs.length?L.rs.filter(function(r){
      return r.status==="已到店"}).length/L.rs.length*100:0],
    ["等位等待中",L.wq.filter(function(q){return q.status==="waiting"}).length],
    ["等位已叫号",L.wq.filter(function(q){return q.status==="called"}).length],
    ["等位已入座",L.wq.filter(function(q){return q.status==="seated"}).length]]);
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
if(L.sub==="外卖汇总")return {__r:1,v:(repBuildTable("delivery","外卖汇总"))}
}
function __fsc4270(L){
if(L.sub==="财务汇总"){
   L.led2=((S.stockLedger||[]).filter(function(x){
    return repInRange(String(x.time||"").slice(0,10))}));
   L.loss=(L.gsum(L.led2.filter(function(x){return x.type==="损耗"}),
    function(x){return Math.abs(x.amt||0)}));
   L.rows=([["菜品原价销售额",L.dishRev],["食材成本",L.dishCost],
    ["毛利（原价−成本）",L.dishRev-L.dishCost],
    ["毛利率",L.dishRev?(L.dishRev-L.dishCost)/L.dishRev*100:0],
    ["优惠等差额（实收−原价）",L.rev-L.dishRev],["实收营业额",L.rev],
    ["库存损耗",L.loss],["利润测算（实收−成本−损耗）",L.rev-L.dishCost-L.loss],
    ["现金收款",L.gsum(L.cur.filter(function(b){return b.method==="现金"}),
      function(b){return b.paid||0})],
    ["线上/刷卡收款",L.gsum(L.cur.filter(function(b){
      return /微信|支付宝|云闪付|刷卡|组合/.test(b.method||"")}),
      function(b){return b.paid||0})],
    ["挂账应收（未结清）",L.gsum(L.cur,function(b){return creditOwedOf(b)})],
    ["挂账还款（期内）",L.gsum((S.creditPayments||[]).filter(function(r){
      return repInRange(r.bizDate||r.date)}),function(r){return r.amount||0})],
    ["退款金额",L.gsum(L.cur.filter(function(b){return b.refunded}),
      function(b){return b.paid||0})]]);
   return {__r:1,v:({cols:["科目","金额"],rows:L.rows,total:null,
    note:"利润测算未含房租人工水电；"+L.gnote})}}
if(L.sub==="异常审计汇总")return {__r:1,v:(repBuildTable("biz","异常审计"))}
}
function __fsc4271(L){
if(L.sub==="门店状态到期"){
   L.rows=(L.own.map(function(x){
    var left="—";
    if(x.expire){left=Math.round(
      (new Date(x.expire+"T12:00:00")-new Date(today()+"T12:00:00"))/86400000)}
    return [x.storeName||x.name||"",L.gstateName(x),x.expire||"",left,
     x.phone||""]}).sort(function(a,b){
      return (typeof a[3]==="number"?a[3]:99999)
       -(typeof b[3]==="number"?b[3]:99999)}));
   return {__r:1,v:({cols:["门店","状态","到期日","剩余天数","账号手机"],rows:L.rows,
    total:["合计",L.own.length+" 家","",
     L.rows.filter(function(r){return typeof r[3]==="number"&&r[3]<=30}).length
      +" 家30天内到期",""],note:L.gnote})}}
if(L.sub==="统一设置覆盖"){
   L.defs=((typeof GRP_SYNC_DEFS!=="undefined")?GRP_SYNC_DEFS:[]);
   L.rows=(L.defs.map(function(d){
    var sel=(typeof grpSyncSel==="function"&&L.gc.g)?grpSyncSel(L.gc,d[0]):[];
    return [d[1],(L.gc.sy&&L.gc.sy[d[0]])?"已开启":"未开启",
     sel.length,L.own.length,L.own.length?sel.length/L.own.length*100:0,
     L.own.filter(function(x){return sel.indexOf(x.id)>=0})
      .map(function(x){return x.storeName||x.name}).join("、")]}));
   return {__r:1,v:({cols:["统一设置","状态","已勾门店","旗下门店","覆盖率","适用门店"],
    rows:L.rows,total:null,note:L.gnote})}}
}
function __fsc4272(L){
if(L.sub==="菜谱菜单覆盖"){
   L.cats=({});(S.dishes||[]).forEach(function(d){
    L.cats[d.cat||"其他"]=(L.cats[d.cat||"其他"]||0)+1});
   L.rows=([["统一菜单菜品",(S.dishes||[]).length],
    ["菜单分类",Object.keys(L.cats).length],
    ["已沽清",(S.dishes||[]).filter(function(d){return d.soldout}).length],
    ["集团菜谱",(S.recipes||[]).length],
    ["菜谱原料项",L.gsum(S.recipes||[],function(r){
      return (r.items||[]).length})]]
    .concat(Object.keys(L.cats).map(function(k){
      return ["分类 · "+k,L.cats[k]+" 道"]})));
   return {__r:1,v:({cols:["指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
}
function __fsc4273(L){
if(L.sub==="集团经营诊断"){
   L.low=((S.inventory||[]).filter(function(x){
    return (x.qty||0)<=(x.warn||0)}));
   L.rows=([["旗下门店",L.own.length+" 家，营业中 "
      +L.own.filter(function(x){return L.gstate(x)==="active"}).length+" 家"],
    ["本店本期营业额",L.rev],["本店客单价",L.cur.length?L.rev/L.cur.length:0],
    ["本店毛利率",L.dishRev?(L.dishRev-L.dishCost)/L.dishRev*100:0],
    ["会员营收占比",L.rev?L.gsum(L.cur.filter(function(b){return b.memberPhone}),
      function(b){return b.paid||0})/L.rev*100:0],
    ["低库存预警",L.low.length+" 项"
      +(L.low.length?"："+L.low.slice(0,5).map(function(x){return x.name}).join("、"):"")],
    ["已沽清菜品",(S.dishes||[]).filter(function(d){
      return d.soldout}).length+" 道"],
    ["30天内到期门店",L.own.filter(function(x){
      return x.expire&&Math.round((new Date(x.expire+"T12:00:00")
       -new Date(today()+"T12:00:00"))/86400000)<=30}).length+" 家"],
    ["待到货采购",(S.purchaseOrders||[]).filter(function(x){
      return x.status==="待到货"}).length+" 单"]]);
   return {__r:1,v:({cols:["诊断指标","数值"],rows:L.rows,total:null,note:L.gnote})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repGroupTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc4240,__fsc4259,__fsc4260,__fsc4261,__fsc4262,__fsc4263,__fsc4264,__fsc4265,__fsc4266,__fsc4267,__fsc4268,__fsc4269,__fsc4270,__fsc4271,__fsc4272,__fsc4273];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
