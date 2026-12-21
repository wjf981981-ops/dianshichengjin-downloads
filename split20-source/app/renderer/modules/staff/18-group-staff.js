/* 点食成金主脚本模块 18-group-staff.js：集团管理/人员权限/批量设置（原 index.html 47915-49187 行，拆分时逐字搬移，勿改顺序） */
"use strict";
/* ---------- 集团管理：总部台（门店/菜单/会员/营销/库存/报表/供应链/通讯/账号）
   供应链就在集团管理里面，不再单独放外面。未登录也能看全貌和进各功能，
   改门店/同步设置等集团账号操作登录后做。 ---------- */
function grpCtx(){
 var g=currentGroup(),logged=!!g;
 var own=g?groupStores(g):[];
 return{g:g,logged:logged,own:own,sy:(g&&g.sync)||{}}}
/* 统一设置 / 统一活动都可勾选适用门店：syncStores[key]=门店id数组，
   活动/优惠券/会员活动/菜谱的 storeIds 同理；没设过=旗下全部门店 */
var GRP_SYNC_DEFS=[["menu","统一菜单与价格"],["member","会员互通（储值/积分/等级跨店）"],
 ["marketing","统一营销活动"],["stock","统一库存与采购"]];
function grpSyncLabel(key){var d=GRP_SYNC_DEFS.filter(function(x){return x[0]===key})[0];
 return d?d[1]:key}
function grpSelIds(c,ids){if(!Array.isArray(ids))return c.own.map(function(x){return x.id});
 return ids.filter(function(id){return c.own.some(function(x){return x.id===id})})}
function grpSyncSel(c,key){return grpSelIds(c,c.g&&c.g.syncStores?c.g.syncStores[key]:null)}
function grpItemSel(c,item){return grpSelIds(c,item?item.storeIds:null)}
function grpSyncSummary(c,key){var sel=grpSyncSel(c,key);
 if(key==="member"&&c.sy[key]===undefined)return "已开启（默认）";
 if(!c.sy[key])return "未开启统一同步";
 if(!sel.length)return "已开启，未勾选门店";
 return "同步 "+sel.length+"/"+c.own.length+" 家："
  +c.own.filter(function(x){return sel.indexOf(x.id)>=0})
   .map(function(x){return x.storeName}).join("、")}
function grpStoreChips(c,sel,attr){
 if(!c.own.length)return '<span class="muted">旗下暂无门店，先在「门店」里添加旗下门店</span>';
 return multiPickHtml("grpstore-"+(++_multiSeq),"适用门店",
  c.own.map(function(x){return [x.id,x.storeName
   +(storeState(x)!=="active"?"（"+(storeState(x)==="expired"?"已到期":"已停用")+"）":"")]}),
  sel,'<span style="display:none">'+c.own.map(function(x){
   return '<input type="checkbox" '+attr+' value="'+x.id+'"'
    +(sel.indexOf(x.id)>=0?" checked":"")+(c.logged?"":" disabled")+">"}).join("")
   +"</span>",false,!c.logged)}
function grpSyncPickerHtml(c,key){
 var sel=grpSyncSel(c,key),label=grpSyncLabel(key);
 var _on=key==="member"?c.sy[key]!==false:!!c.sy[key];
 return '<div class="grp-sync-block"><div class="row">'
  +'<label class="switch" style="padding:0"><input type="checkbox" data-grp-sync-toggle="'
  +key+'" aria-label="'+label+'"'+(_on?" checked":"")
  +(c.logged?"":" disabled")+'> <b>'+label+'</b></label>'
  +'<span class="badge '+(_on?"b-free":"b-off")+'">'
  +(_on?(key==="member"&&c.sy[key]===undefined?"已开启（默认）":"已开启"):"未开启")+'</span>'
  +'<span class="muted">'+(key==="member"?"仅本机记录，跨店云同步未接通":"仅本机记录，云同步未接通；开启后本店对应功能只读")+"</span>"
  +'<span class="muted">适用门店 已勾选 '+sel.length+' / '+c.own.length+' 家</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="grp-sync-stores" data-v="'+key+'" data-t="all"'
  +(c.logged?"":" disabled")+'>全选门店</button>'
  +'<button class="btn" data-act="grp-sync-stores" data-v="'+key+'" data-t="none"'
  +(c.logged?"":" disabled")+'>清空</button></div>'
  +grpStoreChips(c,sel,'data-grp-sync-store="'+key+'"')+"</div>"}
function grpItemPickerHtml(c,kind,item){
 var sel=grpItemSel(c,item);
 return '<div class="grp-item-stores"><div class="row">'
  +'<span class="muted">适用门店 已勾选 '+sel.length+' / '+c.own.length+' 家</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="grp-item-stores" data-t="'+kind+'" data-v="all" data-id="'
  +item.id+'"'+(c.logged?"":" disabled")+'>全选门店</button>'
  +'<button class="btn" data-act="grp-item-stores" data-t="'+kind+'" data-v="none" data-id="'
  +item.id+'"'+(c.logged?"":" disabled")+'>清空</button></div>'
  +grpStoreChips(c,sel,'data-grp-item-store="'+kind+'" data-id="'+item.id+'"')+"</div>"}
function grpItemList(kind){
 if(kind==="promo")return S.promos||[];
 if(kind==="coupon")return S.coupons||[];
 if(kind==="mpromo")return S.memberPromos||[];
 if(kind==="recipe"){ensureStockCfg();return S.recipes||[]}
 return []}
function grpItemByKind(kind,id){
 return grpItemList(kind).filter(function(x){return x.id===id})[0]||null}
function grpItemLabel(kind,item){
 var n=item?(item.name||item.dish||""):"";
 return {promo:"活动",coupon:"优惠券",mpromo:"会员活动",recipe:"菜谱"}[kind]
  +"「"+n+"」"}
function grpStats(){
 var t0=localToday();
 var tb=(S.bills||[]).filter(function(b){return billBizDate(b)===t0&&!b.voided});
 var wk=(S.bills||[]).filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(6)});
 var mo=(S.bills||[]).filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(29)});
 function sum(l,f){return l.reduce(function(s,x){return s+f(x)},0)}
 var low=(S.inventory||[]).filter(function(i){return i.qty<=(i.warn||0)});
 return{todayRev:sum(tb,function(b){return b.paid||0}),todayOrders:tb.length,
  weekRev:sum(wk,function(b){return b.paid||0}),weekOrders:wk.length,
  monthRev:sum(mo,function(b){return b.paid||0}),monthOrders:mo.length,
  members:(S.members||[]).length,
  memBalance:sum(S.members||[],function(m){return m.balance||0}),
  memPoints:sum(S.members||[],function(m){return m.points||0}),
  dishes:(S.dishes||[]).length,
  soldout:(S.dishes||[]).filter(function(d){return d.soldout}),
  promosOn:(S.promos||[]).filter(function(p){return p.on}).length,
  promos:(S.promos||[]).length,coupons:(S.coupons||[]).length,
  couponStock:sum(S.coupons||[],function(c){return c.stock||0}),
  stockKinds:(S.inventory||[]).length,low:low,
  stockVal:sum(S.inventory||[],function(i){return i.qty*(i.cost||0)}),
  pendingPO:(S.purchaseOrders||[]).filter(function(p){return p.status==="待到货"}),
  suppliers:(S.suppliers||[]).length,
  supplyOrders:(S.supply&&S.supply.orders)?S.supply.orders.filter(function(o){
   return o.status!=="已签收"&&o.status!=="已取消"}).length:0,
  chatGroups:(S.comm&&S.comm.groups)?S.comm.groups.length:0,
  chatPeople:(S.comm&&S.comm.people)?S.comm.people.length:0}}
var GRP_REP_SUBS=["集团汇总","门店对比","门店排行","门店营业趋势","同比环比","区域业态汇总","渠道汇总","支付汇总","菜品销售汇总","分类毛利汇总","档口出品汇总","会员汇总","储值积分负债","优惠券汇总","营销活动汇总","库存汇总","采购供应链汇总","人员考勤汇总","预订等位汇总","外卖汇总","财务汇总","异常审计汇总","门店状态到期","统一设置覆盖","菜谱菜单覆盖","集团经营诊断"];
function grpTabsHtml(c,st){
 var cats=[["门店管理",[["overview","总览"],["stores","门店 "+c.own.length],["org","组织管控"]]],
  ["统一菜单菜谱",[["menu","统一菜单"],["recipe","集团菜谱"],["publish","下发中心"]]],
  ["统一营销会员",[["members","会员互通"],["marketing","统一营销"]]],
  ["库存采购供应链",[["stock","库存采购"],["supply","供应链"]]],
  ["人员通讯",[["people","人员设置"],["chat","通讯"],["inspect","巡检预警"]]],
  ["集团报表",GRP_REP_SUBS.map(function(x){return ["rep:"+x,x]})],
  ["财务结算",[["settle","资金结算"]]],
  ["设置",[["account",c.logged?"集团账号":"登录集团账号"]]]];
 window._grpCats=cats;
 return catRailHtml("group",cats,grpTab==="report"?"rep:"+(repSubByCat.group||GRP_REP_SUBS[0]):grpTab,"group-tab")}
function grpCard(tab,ic,title,num,sub){
 return '<button class="module-card" data-act="group-tab" data-v="'+tab+'">'
  +'<span class="go">→</span><div class="mic">'+icon(ic)+"</div><b>"+title+"</b>"
  +'<div style="font-size:21px;font-weight:750;color:#e8cf9e;line-height:1.25">'
  +num+"</div>"
  +'<div style="color:rgba(245,241,230,.68);font-size:13px;margin-top:5px;line-height:1.55">'
  +sub+"</div></button>"}
function grpOverviewHtml(c,st){
 ensureStockCfg();var hqN=(c.g?c.g.name:"集团")+"总部";
 var peopleN=cxEnsure().people.filter(function(p){return p.store===hqN
  ||c.own.some(function(x){return x.storeName===p.store})}).length;
 var h='<div class="module-grid">'
  +grpCard("stores","store","旗下门店",c.own.length+" 家",
    c.own.map(function(x){return esc(x.storeName)}).join("、")||"暂无门店")
  +grpCard("menu","biz","统一菜单",st.dishes+" 道菜",
    grpSyncSummary(c,"menu")
    +(st.soldout.length?" · 沽清 "+st.soldout.length+" 道":""))
  +grpCard("members","members","会员互通",st.members+" 人",
    "储值 "+money(st.memBalance)+" · 积分 "+st.memPoints
    +" · "+grpSyncSummary(c,"member"))
  +grpCard("marketing","marketing","统一营销",st.promosOn+" 个活动进行中",
    "共 "+st.promos+" 个活动 · 优惠券 "+st.coupons+" 种 "+st.couponStock+" 张 · "+grpSyncSummary(c,"marketing"))
  +grpCard("stock","stock","库存采购",st.stockKinds+" 种原料",
    "库存总值 "+money(st.stockVal)
    +(st.low.length?" · 低库存 "+st.low.length+" 项":" · 库存充足")
    +" · "+grpSyncSummary(c,"stock"))
  +grpCard("report","data","集团报表",money(st.todayRev),
    "今日 "+st.todayOrders+" 单 · 近7天 "+money(st.weekRev))
  +grpCard("supply","supply","供应链",
    st.supplyOrders?st.supplyOrders+" 单在途":"中央厨房",
    "采购比价 · 门店订货 · 冷链配送 · 供应商对账")
  +grpCard("chat","chat","通讯",
    st.chatPeople?st.chatPeople+" 人":"集团全员群",
    "群聊私聊 · 集团消息 · 任务考勤审批排班")
  +"</div>";
 var todo=[];
 st.low.slice(0,5).forEach(function(i){
  todo.push(["低库存",esc(i.name)+" 剩 "+i.qty+esc(i.unit||"")+"，预警线 "+(i.warn||0),"stock","去补货"])});
 st.soldout.slice(0,3).forEach(function(d){
  todo.push(["已沽清",esc(d.name)+" 已沽清，各店同步下架","menu","看菜单"])});
 st.pendingPO.forEach(function(p){
  todo.push(["待到货","采购单 "+esc(p.no||"")+" · "+esc(p.supplier||""),"stock","看采购"])});
 c.own.forEach(function(x){
  if(storeState(x)!=="active")todo.push(["门店状态",
   esc(x.storeName)+" "+(storeState(x)==="expired"?"已到期":"已停用")
   +"（到期 "+esc(x.expire||"—")+"）","stores","看门店"])});
 h+='<div class="cols" style="margin-top:18px"><div class="card"><h3>待处理</h3>'
  +(todo.length?todo.map(function(t){
     return '<div class="row" style="margin-bottom:10px"><span class="badge b-busy">'
      +t[0]+'</span><span class="grow">'+t[1]+'</span>'
      +'<button class="btn" data-act="group-tab" data-v="'+t[2]+'">'+t[3]
      +"</button></div>"}).join("")
    :'<p class="muted">暂无待处理事项</p>')
  +'</div><div class="card"><h3>集团统一设置（勾选适用门店）</h3>'
  +GRP_SYNC_DEFS.map(function(o){return grpSyncPickerHtml(c,o[0])}).join("")
  +(c.logged?"":'<div class="row" style="margin-top:12px"><button class="btn pri" '
    +'data-act="group-tab" data-v="account">登录集团账号后勾选门店</button></div>')
  +"</div></div>";
 return h}
function grpStoresHtml(c,st){
 var h='<div class="card"><div class="row"><h3 style="margin:0">旗下门店（'+c.own.length+' 家）</h3><span class="grow"></span>'+bulkBtn("storeacct")+'</div>'
  +(c.own.length?c.own.map(function(x){
      var cur=S.currentStoreId===x.id;
      return '<div style="padding:14px 0;border-bottom:1px solid var(--line)">'
       +'<div class="row"><b style="font-size:16.5px">'+esc(x.storeName)+"</b>"
       +(cur?' <span class="badge b-free">当前门店</span>':"")
       +(storeState(x)==="active"?'<span class="badge b-free">正常</span>'
         :storeState(x)==="expired"?'<span class="badge b-res">已到期</span>'
         :'<span class="badge b-res">已停用</span>')
       +'<span class="muted">账号手机 '+esc(x.phone||"—")
       +' · 到期 '+esc(x.expire||"—")+"</span></div>"
       +(c.logged?'<div class="row" style="margin-top:10px">'
         +'<button class="btn pri" data-act="group-store-enter" data-id="'
         +x.id+'">进入门店</button>'
         +'<button class="btn" data-act="group-store-toggle" data-id="'
         +x.id+'">'+(x.status==="active"?"停用":"启用")+"</button>"
         +'<button class="btn" data-act="group-store-del" data-id="'
         +x.id+'">移出集团</button></div>':"")
       +"</div>"}).join("")
    :'<p class="muted">暂无门店</p>');
 if(c.logged){
  h+='<div class="row" style="margin-top:14px">'
   +'<input id="grp-new-store" placeholder="新门店名称" class="grow" aria-label="新门店名称">'
   +'<input id="grp-new-phone" placeholder="门店账号手机号" style="width:190px" aria-label="门店账号手机号">'
   +'<button class="btn pri big" data-act="group-store-add">添加旗下门店</button></div>'}
 else{
  h+='<div class="row" style="margin-top:14px">'
   +'<button class="btn pri big" data-act="group-tab" data-v="account">登录集团账号后添加 / 停用 / 进入门店</button></div>'}
 return h+"</div>"}
function grpMenuHtml(c,st){
 var cats={};
 (S.dishes||[]).forEach(function(d){
  if(!cats[d.cat])cats[d.cat]={n:0,sold:0};
  cats[d.cat].n++;if(d.soldout)cats[d.cat].sold++});
 var h='<div class="kpi">'
  +'<div class="card"><div class="l">集团统一菜单</div><div class="v">'
  +st.dishes+' 道</div><div class="s">'+Object.keys(cats).length+' 个分类 · 同步 '
  +c.own.length+' 家门店</div></div>'
  +'<div class="card"><div class="l">统一同步</div><div class="v">'
  +(c.sy.menu?"已开启":"未开启")+'</div><div class="s">菜品、价格、上下架总部统一</div></div>'
  +'<div class="card"><div class="l">已沽清</div><div class="v">'
  +st.soldout.length+' 道</div><div class="s">'
  +(st.soldout.map(function(d){return esc(d.name)}).join("、")||"无")+"</div></div></div>";
 h+='<div class="card"><h3>统一菜单与价格 · 勾选适用门店</h3>'
  +grpSyncPickerHtml(c,"menu")
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="group-tab" data-v="recipe">集团菜谱（配方用量 · 勾选门店）</button></div></div>';
 h+='<div class="card"><h3>菜单分类</h3><div class="info-grid">'
  +Object.keys(cats).map(function(k){
     return "<div><div class=\"l\">"+esc(k)+'</div><div class="v">'
      +cats[k].n+" 道"+(cats[k].sold?" · 沽清 "+cats[k].sold:"")+"</div></div>"}).join("")
  +'</div><div class="row"><button class="btn pri big" data-act="go" data-v="store">改菜品 / 价格 / 上下架</button>'
  +'<button class="btn big" data-act="go" data-v="biz">去营业点菜</button></div></div>';
 h+='<div class="card"><h3>招牌菜价格（集团统一价）</h3>'
  +'<table><tr><th>菜品</th><th>分类</th><th>售价</th><th>会员价</th><th>状态</th></tr>'
  +(S.dishes||[]).slice(0,12).map(function(d){
     return "<tr><td><b>"+esc(d.name)+"</b></td><td>"+esc(d.cat||"")
      +'</td><td class="money">'+money(d.price)+'</td><td class="money">'
      +money(d.member!=null?d.member:d.price)+"</td><td>"
      +(d.soldout?'<span class="badge b-off">已沽清</span>'
        :'<span class="badge b-free">在售</span>')+"</td></tr>"}).join("")
  +"</table></div>";
 return h}
function grpMembersHtml(c,st){
 var levels={};
 (S.members||[]).forEach(function(m){levels[m.level]=(levels[m.level]||0)+1});
 var h='<div class="kpi">'
  +'<div class="card"><div class="l">集团会员</div><div class="v">'+st.members
  +' 人</div><div class="s">'+(c.sy.member?"储值 / 积分 / 等级跨店通用":"未开启跨店互通")+"</div></div>"
  +'<div class="card"><div class="l">储值余额合计</div><div class="v">'
  +money(st.memBalance)+"</div></div>"
  +'<div class="card"><div class="l">积分合计</div><div class="v">'
  +st.memPoints+"</div></div></div>";
 h+='<div class="card"><h3>会员互通 · 勾选适用门店</h3>'
  +grpSyncPickerHtml(c,"member")+"</div>";
 h+='<div class="card"><h3>会员等级分布</h3><div class="info-grid">'
  +(Object.keys(levels).length?Object.keys(levels).map(function(k){
     return "<div><div class=\"l\">"+esc(k)+'</div><div class="v">'
      +levels[k]+" 人</div></div>"}).join("")
    :'<div><div class="l">暂无会员</div></div>')
  +'</div><div class="row"><button class="btn pri big" data-act="go" data-v="members">会员查询 / 开卡 / 储值 / 发券</button></div></div>';
 if(c.logged&&(S.members||[]).length){
  h+='<div class="card"><h3>会员（前 10）</h3>'
   +'<table><tr><th>姓名</th><th>等级</th><th>储值余额</th><th>积分</th></tr>'
   +S.members.slice(0,10).map(function(m){
      return "<tr><td><b>"+esc(m.name)+"</b></td><td>"+esc(m.level||"")
       +'</td><td class="money">'+money(m.balance||0)+"</td><td>"
       +(m.points||0)+"</td></tr>"}).join("")+"</table></div>"}
 h+='<div class="card"><h3>集团会员活动（勾选适用门店）</h3>'
  +((S.memberPromos||[]).length?(S.memberPromos||[]).map(function(p){
     return '<div style="padding:12px 0;border-bottom:1px solid var(--line)">'
      +'<div class="row"><b class="grow">'+esc(p.name)+'</b><span class="muted">'
      +esc(p.type||"")+" · "+esc(p.level||"")+'</span>'
      +'<span class="badge '+(p.on?"b-free":"b-off")+'">'
      +(p.on?"进行中":"已停用")+"</span></div>"
      +grpItemPickerHtml(c,"mpromo",p)+"</div>"}).join("")
    :'<p class="muted">暂无会员活动</p>')
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="go" data-v="members">新建会员活动</button></div></div>';
 return h}
function grpMarketingHtml(c,st){
 var h='<div class="kpi">'
  +'<div class="card"><div class="l">进行中活动</div><div class="v">'
  +st.promosOn+' 个</div><div class="s">共 '+st.promos+" 个 · "
  +grpSyncSummary(c,"marketing")+"</div></div>"
  +'<div class="card"><div class="l">优惠券</div><div class="v">'
  +st.coupons+' 种</div><div class="s">库存 '+st.couponStock+" 张</div></div></div>";
 h+='<div class="card"><h3>统一营销活动 · 勾选适用门店</h3>'
  +grpSyncPickerHtml(c,"marketing")+"</div>";
 h+='<div class="card"><h3>集团活动（每个活动勾选适用门店）</h3>'
  +((S.promos||[]).length?(S.promos||[]).map(function(p){
     return '<div style="padding:12px 0;border-bottom:1px solid var(--line)">'
      +'<div class="row"><b class="grow">'+esc(p.name)+'</b><span class="muted">'
      +esc(p.type||"")+" · "+esc(p.scope||"")+'</span>'
      +'<span class="badge '+(p.on?"b-free":"b-off")+'">'
      +(p.on?"进行中":"已停用")+"</span></div>"
      +grpItemPickerHtml(c,"promo",p)+"</div>"}).join("")
    :'<p class="muted">暂无活动</p>')
  +'<div class="row" style="margin-top:14px"><button class="btn pri big" data-act="go" data-v="marketing">新建活动 / 优惠券 / 团购核销</button></div></div>';
 h+='<div class="card"><h3>集团优惠券（每种券勾选适用门店）</h3>'
  +((S.coupons||[]).length?(S.coupons||[]).map(function(cp){
     return '<div style="padding:12px 0;border-bottom:1px solid var(--line)">'
      +'<div class="row"><b class="grow">'+esc(cp.name)+'</b><span class="muted">'
      +"满 "+money(cp.threshold||0)+" 减 "+money(cp.amount||0)
      +" · 库存 "+(cp.stock||0)+' 张</span></div>'
      +grpItemPickerHtml(c,"coupon",cp)+"</div>"}).join("")
    :'<p class="muted">暂无优惠券</p>')+"</div>";
 return h}
function grpStockHtml(c,st){
 var h='<div class="kpi">'
  +'<div class="card"><div class="l">原料种类</div><div class="v">'
  +st.stockKinds+' 种</div><div class="s">库存总值 '+money(st.stockVal)+"</div></div>"
  +'<div class="card"><div class="l">低库存预警</div><div class="v">'
  +st.low.length+' 项</div><div class="s">'
  +(st.low.map(function(i){return esc(i.name)}).join("、")||"库存充足")+"</div></div>"
  +'<div class="card"><div class="l">待到货采购</div><div class="v">'
  +st.pendingPO.length+' 单</div><div class="s">供应商 '+st.suppliers+" 家</div></div></div>";
 h+='<div class="card"><h3>统一库存与采购 · 勾选适用门店</h3>'
  +grpSyncPickerHtml(c,"stock")+"</div>";
 h+='<div class="card"><h3>低库存原料</h3>'
  +(st.low.length?'<table><tr><th>原料</th><th>现存</th><th>预警线</th><th>供应商</th></tr>'
     +st.low.map(function(i){
       return "<tr><td><b>"+esc(i.name)+"</b></td><td>"+i.qty+esc(i.unit||"")
        +"</td><td>"+(i.warn||0)+esc(i.unit||"")+"</td><td>"
        +esc(i.supplier||"—")+"</td></tr>"}).join("")+"</table>"
    :'<p class="muted">没有低于预警线的原料</p>')
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="go" data-v="stock">采购补货 / 盘点 / 损耗</button>'
  +'<button class="btn big" data-act="group-tab" data-v="supply">集团供应链订货配送</button>'
  +"</div></div>";
 return h}
function grpReportHtml(c,st){
 function periodStat(from,to){
  var bs=(S.bills||[]).filter(function(b){
   return !b.voided&&billBizDate(b)>=from&&(!to||billBizDate(b)<=to)});
  var rev=bs.reduce(function(s,b){return s+(b.paid||0)},0);
  return{n:bs.length,rev:rev,avg:bs.length?rev/bs.length:0}}
 var cmpRows=[
  ["今日",periodStat(bizToday()),periodStat(daysAgo(1),daysAgo(1)),"昨日"],
  ["近7天",periodStat(daysAgo(6)),periodStat(daysAgo(13),daysAgo(7)),"前7天"],
  ["近30天",periodStat(daysAgo(29)),periodStat(daysAgo(59),daysAgo(30)),"前30天"]];
 window._grpReport={cmpRows:cmpRows,
  stores:c.own.map(function(x){
   return{name:x.storeName,cur:S.currentStoreId===x.id,
    state:storeState(x),expire:x.expire||""}}),
  today:cmpRows[0][1],week:cmpRows[1][1],month:cmpRows[2][1]};
 var wk=(S.bills||[]).filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(6)});
 var dishMap={};
 wk.forEach(function(b){(b.items||[]).forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  if(!dishMap[i.name])dishMap[i.name]={name:i.name,qty:0,rev:0};
  dishMap[i.name].qty+=i.qty;dishMap[i.name].rev+=i.price*i.qty})});
 var top=Object.keys(dishMap).map(function(k){return dishMap[k]})
  .sort(function(a,b){return b.rev-a.rev}).slice(0,8);
 var h='<div class="kpi">'
  +'<div class="card"><div class="l">今日营收</div><div class="v">'
  +money(st.todayRev)+'</div><div class="s">'+st.todayOrders+" 单</div></div>"
  +'<div class="card"><div class="l">近 7 天营收</div><div class="v">'
  +money(st.weekRev)+'</div><div class="s">'+st.weekOrders+" 单</div></div>"
  +'<div class="card"><div class="l">近 30 天营收</div><div class="v">'
  +money(st.monthRev)+'</div><div class="s">'+st.monthOrders+" 单 · 客单 "
  +money(st.monthOrders?st.monthRev/st.monthOrders:0)+"</div></div></div>";
 h+='<div class="card"><div class="row"><h3 style="margin:0">本店与上期对比</h3>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="grp-report-export">导出集团报表 Excel</button>'
  +'<button class="btn" data-act="grp-report-print">打印集团报表</button></div>'
  +'<table style="margin-top:12px"><tr><th>时段</th><th>订单</th><th>营业额</th><th>客单价</th><th>上期营业额</th><th>涨跌</th></tr>'
  +cmpRows.map(function(r){
    var ch=r[2].rev?((r[1].rev-r[2].rev)/r[2].rev*100):(r[1].rev?100:0);
    return "<tr><td><b>"+r[0]+"</b></td><td>"+r[1].n+' 单</td><td class="money">'
     +money(r[1].rev)+'</td><td class="money">'+money(r[1].avg)
     +'</td><td class="money">'+money(r[2].rev)+"（"+r[3]+"）</td><td>"
     +'<span class="'+(ch>=0?"up":"down")+'">'+(ch>=0?"涨 ":"跌 ")
     +Math.abs(ch).toFixed(1)+"%</span></td></tr>"}).join("")
  +"</table></div>";
 h+='<div class="card"><h3>门店对比</h3>'
  +'<table><tr><th>门店</th><th>状态</th><th>到期</th><th>今日营收</th><th>近7天营收</th><th>近30天营收</th></tr>'
  +c.own.map(function(x){
    var cur=S.currentStoreId===x.id;
    return "<tr><td><b>"+esc(x.storeName)+"</b>"
     +(cur?' <span class="badge b-free">当前门店</span>':"")+"</td><td>"
     +(storeState(x)==="active"?"营业中":storeState(x)==="expired"?"已到期":"已停用")
     +"</td><td>"+esc(x.expire||"—")+"</td>"
     +(cur?'<td class="money">'+money(cmpRows[0][1].rev)
       +'</td><td class="money">'+money(cmpRows[1][1].rev)
       +'</td><td class="money">'+money(cmpRows[2][1].rev)+"</td>"
      :'<td class="muted">—</td><td class="muted">—</td><td class="muted">—</td>')
     +"</tr>"}).join("")
  +"</table>"
  +'<p class="muted">其他门店营收在本店设备上没有账单数据，切换到该门店后看它的报表</p></div>';
 h+='<div class="card"><h3>旗下门店</h3>'
  +c.own.map(function(x){
     return '<div class="row" style="padding:11px 0;border-bottom:1px solid var(--line)">'
      +'<b class="grow">'+esc(x.storeName)+'</b>'
      +(S.currentStoreId===x.id?'<span class="badge b-free">当前门店</span>':"")
      +'<span class="badge '+(storeState(x)==="active"?"b-free":"b-res")+'">'
      +(storeState(x)==="active"?"营业中":storeState(x)==="expired"?"已到期":"已停用")
      +"</span></div>"}).join("")
  +'<div class="row" style="margin-top:14px">'
  +'<button class="btn pri big" data-act="go" data-v="reports">营业报表</button>'
  +'<button class="btn big" data-act="go" data-v="bills">账单查询</button>'
  +'<button class="btn big" data-act="go" data-v="boss">老板AI管家</button></div></div>';
 if(top.length){
  h+='<div class="card"><h3>近 7 天热卖菜品</h3>'
   +'<table><tr><th>菜品</th><th>销量</th><th>营收</th></tr>'
   +top.map(function(d){
      return "<tr><td><b>"+esc(d.name)+"</b></td><td>"+d.qty
       +'</td><td class="money">'+money(d.rev)+"</td></tr>"}).join("")
   +"</table></div>"}
 return h}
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
function staffRolesEnsure(){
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
 /* 存量角色迁移：新模块按职务默认补齐（只补缺失键，不动已勾选）；
    销售经理收回报表/会员整模块（只在预订工作台看自己客户业绩），只迁一次 */
 if(!S._permJialeifu){S._permJialeifu=1;
   S.staffRoles.forEach(function(r){
    if(r.perms.op_memberView==null)
     r.perms.op_memberView=["店长","收银","服务员"].indexOf(r.name)>=0||!!r.perms.op_memberOp;
    if(r.name==="服务员"&&r.builtin)r.perms.mod_members=true})}
  if(!S._permR3){S._permR3=1;
  var _newModDef={"店长":"all",
   "收银":["holds","waiter","service","bakery"],
   "服务员":["holds","waiter","bakery"],
   "财务":["data"],"销售经理":["service"]};
  S.staffRoles.forEach(function(r){
   var def=_newModDef[r.name]||[];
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
 /* 同步到安全模块权限：模块可见真控制 */
 try{var sec=secEnsure();
  if(sec.role==="收银员")sec.role="收银";
  if(sec.perms&&sec.perms["收银员"]&&!sec.perms["收银"])
   sec.perms["收银"]=sec.perms["收银员"];
  if(sec.perms)delete sec.perms["收银员"];
  S.staffRoles.forEach(function(r){
   if(SEC_ROLES.indexOf(r.name)<0)SEC_ROLES.push(r.name);
   sec.perms[r.name]=sec.perms[r.name]||{};
   PERM_MODULES.forEach(function(m){
    sec.perms[r.name][m[0]]=!!r.perms["mod_"+m[0]]})})}catch(e){}
 return S.staffRoles}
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
function discRoundLimits(){
 var rn=currentRoleName();
 if(rn==="集团总经理")return {};
 var out={};
 function take(src){if(!src)return;
  ["discMin","discAmt","roundAmt","giftAmt","retAmt","freeAmt"].forEach(function(k){
   var v=limNum(src[k]);if(v!=null&&v>0)out[k]=v})}
 try{var gl=(S.gap&&S.gap.limits)||{};
  var g0=gl[rn]||gl[rn==="收银"?"收银员":rn==="后厨"?"厨师长":rn];
  if(g0&&limNum(g0.discAmt)>0)out.discAmt=limNum(g0.discAmt);
  if(g0){var dv=limNum(g0.disc);
   if(dv!=null&&out.discMin==null)out.discMin=dv;
   var rv=limNum(g0.round);
   if(rv!=null&&out.roundAmt==null)out.roundAmt=rv;
   if(limNum(g0.gift)>0)out.giftAmt=limNum(g0.gift);
   if(limNum(g0.ret)>0)out.retAmt=limNum(g0.ret);
   if(limNum(g0.free)>0)out.freeAmt=limNum(g0.free)}}catch(e){}
 var p=currentPersonRec();
 var r=p?personRole(p):roleByName(rn);
 take(r&&r.limits);take(p);
 return out}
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
function doGiftDish(ctx,key){
 var o4=orderOf(ctx),it4=o4.filter(function(i){return i.key===key})[0];
 var t=curTable?tableById(curTable):null;
 if(it4&&it4.status==="returned"){toast("已退菜不能改赠菜");return}
 if(it4){if(isGiftItem(it4)){it4.status=it4.prevStatus||"new";delete it4.prevStatus;delete it4.gift}
   else{it4.prevStatus=it4.status;it4.status="gift";it4.gift=true}log("赠菜",it4.name);
  if(isGiftItem(it4)){opLog((t&&t.waiter)||"收银台（老板）",
   t&&t.waiter?"服务员":"老板","赠菜",ctx==="pre"?"预订预点菜":t?t.name:fastLabel(),
   it4.price*it4.qty,"赠"+it4.name+" x"+it4.qty);
   if(t){var gtc=ensureTicketCfg("gift");
    if(gtc.enabled&&gtc.autoPrint)
     printStationTickets(t,[it4],"gift","赠菜单")}}}render()}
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
function doReturnDish(ctx,key,fromList,reason){
 var o5=orderOf(ctx),it5=o5.filter(function(i){return i.key===key})[0];
 var t=curTable?tableById(curTable):null;
 if(it5&&it5.status==="returned"){toast("这道菜已经退过了");return}
 if(it5&&isGiftItem(it5)){toast("赠菜不能退菜套现，先取消赠菜");return}
 var _retMsg="已退菜";
 if(it5){var _wasNew=it5.status==="new";
  if(_wasNew&&reason==null){
   showModal("<h2>删除待下单菜品</h2>"
    +'<p class="muted">'+esc(it5.name)+" x"+it5.qty+"，"+money(it5.price*it5.qty)
    +'。待下单还没送厨，删了不打退菜单，确认删除吗？</p>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn danger big" data-act="return-new-do" data-ctx="'+esc(ctx)
    +'" data-k="'+esc(key)+'" data-from="'+(fromList?"return-list":"")+'">确认删除</button></div>');
   return}
  if(reason==="__del__")reason="";
  if(!_wasNew&&reason==null){returnReasonModal("退菜 · "+it5.name,
   it5.name+" x"+it5.qty+"，已送厨，"+money(it5.price*it5.qty),
   "return-reason-do",'data-ctx="'+esc(ctx)+'" data-k="'+esc(key)+'" data-from="'+(fromList?"return-list":"")+'"');return}
  reason=String(reason||"").trim();
  var _retCopy=Object.assign({},it5,{status:"returned",returnReason:reason,returnedQty:it5.qty||0});
  if(_wasNew){o5.splice(o5.indexOf(it5),1);_retMsg="已删除"}else{it5.status="returned";it5.returnReason=reason;
   it5.returnedQty=Math.round(((it5.returnedQty||0)+(it5.qty||0))*1000)/1000}
  log("退菜",it5.name+" "+money(it5.price*it5.qty)+(reason?"（"+reason+"）":""));
  opLog((t&&t.waiter)||"收银台（老板）",t&&t.waiter?"服务员":"老板","退菜",
   ctx==="pre"?"预订预点菜":t?t.name:fastLabel(),it5.price*it5.qty,"退"+it5.name+" x"+it5.qty+(reason?"（"+reason+"）":""));
  if(reason)_retMsg="已退菜（"+reason+"）";
  if(t&&!_wasNew){var rtc=ensureTicketCfg("return");
   if(rtc.enabled&&rtc.autoPrint){var _rj=printStationTickets(t,[_retCopy],"return","退菜单",reason?"退菜原因："+reason:"");
    _retMsg=_rj&&_rj.printerName&&_rj.printerName!=="无打印机"?"已退菜，退菜单已送打印机（"+_rj.printerName+"）":"已退菜，退菜单没找到本区域打印机，已进补打队列"}
   else _retMsg="已退菜，退菜单自动打印已关闭，未出票"}}
 render();toast(_retMsg);
 if(fromList&&t){
  var left=(t.order||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)});
  if(left.length){var rb=document.querySelector('[data-act="return-list"]');if(rb)rb.click()}
  else closeModal()}}
function doReturnAll(t,reason){
 if(!t)return;
 var items=(t.order||[]).filter(function(i){return i.status!=="returned"&&!isGiftItem(i)
  &&!i.tableware&&!i.buffet&&!i.buffetOver&&!i.tea&&!i.seasoning&&!i.modeFee});
 if(!items.length){toast("本桌没有可退的菜");return}
 var amt=Math.round(items.reduce(function(a,i){return a+(i.price||0)*(i.qty||0)},0)*100)/100;
 var sentItems=items.filter(function(i){return i.status!=="new"});
 var newItems=items.filter(function(i){return i.status==="new"});
 if(!sentItems.length&&reason==null){
  showModal("<h2>整单删除待下单菜品</h2>"
   +'<p class="muted">共 '+newItems.length+" 道待下单，"+money(amt)
   +'。还没送厨，删了不打退菜单，确认整单删除吗？</p>'
   +'<div class="foot"><button class="btn" data-act="close">取消</button>'
   +'<button class="btn danger big" data-act="return-all-new-do">确认整单删除</button></div>');
  return}
 if(sentItems.length&&reason==null){returnReasonModal("整单退菜 · "+tableLabel(t),
   "共"+items.length+"道 "+money(amt)+"（"+cartMixText(items)
   +"）；待下单直接删除，已下单/已上菜退菜打退菜单；赠菜不在整单退菜里","return-all-reason-do","");return}
 if(reason==="__del__")reason="";
 reason=String(reason||"").trim();
 var copies=sentItems.map(function(i){return Object.assign({},i,{status:"returned",returnReason:reason,returnedQty:i.qty||0})});
 items.forEach(function(i){
  if(i.status==="new")t.order.splice(t.order.indexOf(i),1);
  else{i.status="returned";i.returnReason=reason;
   i.returnedQty=Math.round(((i.returnedQty||0)+(i.qty||0))*1000)/1000}});
 log("整单退菜",tableLabel(t)+" "+items.map(function(i){return i.name+"x"+i.qty}).join("、")+" "+money(amt)+(reason?"（"+reason+"）":""));
 opLog(t.waiter||"收银台（老板）",t.waiter?"服务员":"老板","退菜",t.name,amt,
  "整单退菜 "+items.map(function(i){return i.name+"x"+i.qty}).join("、")+(reason?"（"+reason+"）":""));
 var msg="已整单退菜 "+money(amt);
 if(copies.length){var rtc=ensureTicketCfg("return");
  if(rtc.enabled&&rtc.autoPrint){var rj=printStationTickets(t,copies,"return","退菜单",reason?"退菜原因："+reason:"");
   msg=rj&&rj.printerName&&rj.printerName!=="无打印机"?"已整单退菜，退菜单已送打印机（"+rj.printerName+"）":"已整单退菜，退菜单没找到本区域打印机，已进补打队列"}
  else msg="已整单退菜，退菜单自动打印已关闭，未出票"}
 save();render();toast(msg)}
/* ---------- 批量设置：数量多的列表统一勾选批量改 ---------- */
function bulkBtn(kind){return '<button class="btn" data-act="bulk-open" data-id="'+kind+'">批量设置</button>'}
function bulkUniq(a){var o=[];(a||[]).forEach(function(x){if(x!=null&&x!==""&&o.indexOf(x)<0)o.push(x)});return o}
function bulkOpts(a){return bulkUniq(a).map(function(x){return Array.isArray(x)?x:[x,x]})}
function bulkCfg(kind){
 var C={kind:kind,items:[],ops:[],perm:""};
 function it(id,name,meta,group,obj){C.items.push({id:String(id),name:String(name||""),meta:String(meta||""),group:String(group||"全部"),obj:obj})}
 function op(v,label,field,opts,hint,danger){C.ops.push({v:v,label:label,field:field||"none",opts:opts||[],hint:hint||"",danger:!!danger})}
 if(kind==="dish"){C.title="菜品";C.perm="op_price";
  (S.dishes||[]).forEach(function(d){it(d.id,d.name,(d.cat||"")+" · "+money(d.price)+(d.soldout?" · 已沽清":" · 在售"),d.cat||"未分类",d)});
  op("soldout-on","批量沽清");op("soldout-off","批量恢复在售");
  op("cat","改分类","sel",bulkOpts(S.cats));
  op("station","改档口","sel",bulkOpts(["热菜","凉菜","面点","烧烤","吧台","后厨"].concat((S.dishes||[]).map(function(d){return d.station}))));
  op("price-pct","售价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
  op("price-add","售价加减金额","num",[],"填 2 = 每道加2元，-2 = 减2元，最低0元");
  op("member-pct","会员价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
  op("member-disc","会员价按售价折扣生成","num",[],"填 8.5 = 会员价为售价8.5折");
  op("pack-fee","打包费统一设置","num",[],"元/份");
  op("addon-fee","加料价统一设置","num",[],"元/份");
  op("unit","改单位","sel",bulkOpts(["份","斤","公斤","克","瓶","个","杯","碗","盘","串","盒"]));
  op("taste","改口味","text",[],"如 微辣 / 麻辣 / 清淡，留空清空");
  op("method","改做法","text",[],"如 红烧 / 清蒸 / 干锅，留空清空");
  op("flag-on","开启优惠开关","sel",[["discountable","可打折"],["couponable","可用券"],["pointsable","可积分"],["serviceable","收服务费"],["weighed","称重菜"]]);
  op("flag-off","关闭优惠开关","sel",[["discountable","可打折"],["couponable","可用券"],["pointsable","可积分"],["serviceable","收服务费"],["weighed","称重菜"]]);
  op("delete","批量删除菜品","none",[],"删除后不能恢复",true)}
 else if(kind==="cat"){C.title="菜品分类";C.perm="op_price";
  (S.cats||[]).forEach(function(c){var n=(S.dishes||[]).filter(function(d){return d.cat===c}).length;
   it(c,c,n+" 道菜"+((S.comboCats||[]).indexOf(c)>=0?" · 套餐分类":""),"分类",c)});
  op("combo-on","设为套餐分类");op("combo-off","取消套餐分类");
  op("delete","批量删除分类","none",[],"只删没有菜品的分类，有菜的自动跳过",true)}
 else if(kind==="table"){C.title="桌台";
  (S.tables||[]).forEach(function(t){it(t.id,t.name,(t.area||"")+" · "+(t.type||"")+" · "+(t.seats||"")+"人 · "+(t.status==="busy"?"营业中":t.status==="reserved"?"已预订":"空闲"),t.area||"未分区",t)});
  op("area","改区域","sel",bulkOpts(S.areas));
  op("type","改桌台类型","sel",bulkOpts((S.types||[]).map(function(t){return t.name})),"座位数跟类型一起改");
  op("seats","改座位数","num");
  op("delete","批量删除桌台","none",[],"只删空闲且没点菜的桌，营业/预订桌自动跳过",true)}
 else if(kind==="area"){C.title="饭店区域";
  (S.areas||[]).forEach(function(a){it(a,a,(S.tables||[]).filter(function(t){return t.area===a}).length+" 桌","区域",a)});
  op("merge","合并到区域","sel",bulkOpts(S.areas),"所选区域的桌台和打印机绑定一起挪过去，原区域删除");
  op("delete","批量删除区域","none",[],"只删没有桌台的区域",true)}
 else if(kind==="type"){C.title="桌台类型";
  (S.types||[]).forEach(function(t){it(t.name,t.name,(t.seats||"")+"人 · "+(S.tables||[]).filter(function(x){return x.type===t.name}).length+" 桌","类型",t)});
  op("seats","改座位数","num","", "桌台座位一起改");
  op("min","改低消","num");op("fee","改服务费","num");
  op("delete","批量删除类型","none",[],"只删没桌台在用的类型",true)}
 else if(kind==="market"){C.title="市别";
  marketList().forEach(function(m){it(m.id,m.name,(m.start||"")+"-"+(m.end||"")+(m.on?" · 启用":" · 停用"),"市别",m)});
  op("on","批量启用");op("off","批量停用");
  op("delete","批量删除市别","none",[],"市别绑定一起删",true)}
 else if(kind==="temp"){C.title="临时菜预设";C.perm="op_price";
  tempPresets().forEach(function(p){it(p.id,p.name,(p.cat||"")+" · "+money(p.price||0),p.cat||"未分类",p)});
  op("cat","改分类","sel",bulkOpts(S.cats));
  op("price-pct","价格按百分比调","num",[],"售价和会员价一起调");
  op("delete","批量删除预设","none",[],"",true)}
 else if(kind==="member"){C.title="会员";C.perm="op_memberOp";
  (S.members||[]).forEach(function(m){it(m.id,m.name,(m.phone||"")+" · "+(m.level||"")+" · 余额"+money(m.balance||0)+" · "+(m.cardStatus||"正常"),m.level||"未分级",m)});
  op("level","改等级","sel",bulkOpts(memberLevelsSorted().map(function(l){return l.name})));
  op("status","改卡状态","sel",bulkOpts(["正常","冻结","挂失"]),"注销不能批量，逐个在会员卡里办");
  op("tag-add","加标签","text",[],"如 常客");
  op("tag-del","去标签","text",[],"填要去掉的标签");
  op("channel","改开卡渠道","sel",bulkOpts(typeof MEM_CHANNELS!=="undefined"?MEM_CHANNELS:["到店","扫码","小程序","美团","抖音"]));
  op("cardtype","改卡类型","sel",bulkOpts(["个人卡","家庭卡","企业卡"]));
  op("black-on","加入黑名单","text",[],"填原因，可留空");
  op("black-off","移出黑名单")}
 else if(kind==="level"){C.title="会员等级";C.perm="op_memberOp";
  memberLevelsSorted().forEach(function(l){it(l.id,l.name,"门槛"+money(l.threshold||0)+" · "+(l.discount/10)+"折 · 积分"+l.pointsRate+"倍","等级",l)});
  op("discount","改结账折扣","num",[],"填 8.5 = 8.5折");
  op("rate","改积分倍数","num");
  op("delete","批量删除等级","none",[],"只删没有会员的等级，至少保留一个",true)}
 else if(kind==="mpromo"){C.title="会员活动";C.perm="op_marketingOp";
  (S.memberPromos||[]).forEach(function(p){it(p.id,p.name,(p.type||"")+" · "+(p.level||"全部会员")+(p.on?" · 启用":" · 关闭"),p.type||"活动",p)});
  op("on","批量启用");op("off","批量关闭");
  op("level","改适用等级","sel",bulkOpts(["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}))));
  op("channels","改适用渠道","sel",[["","全部渠道"],["堂食","堂食"],["外卖","外卖"],["自提","自提"],["堂食,自提","堂食+自提"],["堂食,外卖","堂食+外卖"]]);
  op("start","改开始日期","date");op("end","改结束日期","date");
  op("budget","改预算上限","num",[],"元，0=不限");
  op("perlimit","改每人限次","num",[],"0=不限");
  op("dailylimit","改每日限次","num",[],"0=不限");
  op("quota","改总名额","num",[],"0=不限");
  op("stack-on","设为可叠加");op("stack-off","设为不可叠加");
  op("delete","批量删除会员活动","none",[],"",true)}
 else if(kind==="pack"){C.title="储值套餐";C.perm="op_memberOp";
  (S.rechargePacks||[]).forEach(function(p){it(p.id,p.name||("充"+p.amt+"送"+p.gift),"充"+money(p.amt||0)+" 送"+money(p.gift||0)+(p.on?" · 启用":" · 关闭"),"套餐",p)});
  op("on","批量启用");op("off","批量关闭");
  op("level","改适用等级","sel",bulkOpts(["全部会员"].concat(memberLevelsSorted().map(function(l){return l.name}))));
  op("giftratio","改赠送比例","num",[],"%，按比例赠送时生效");
  op("pointsratio","改积分比例","num",[],"每元积分");
  op("perlimit","改每人限购","num",[],"0=不限");
  op("start","改开始日期","date");op("end","改结束日期","date");
  op("tag","改推荐标签","text",[],"如 热卖，留空清空");
  op("delete","批量删除套餐","none",[],"",true)}
 else if(kind==="promo"){C.title="营销活动";C.perm="op_marketingOp";
  ensureMarketingCfg();
  (S.promos||[]).forEach(function(p){it(p.id,p.name,(p.type||"")+" · "+(p.channel||"")+(p.on?" · 启用":" · 关闭"),typeof promoCat==="function"?promoCat(p):(p.type||"活动"),p)});
  op("on","批量启用");op("off","批量关闭");
  op("channel","改投放渠道","sel",bulkOpts(["堂食,扫码点餐","堂食","扫码点餐,微信小程序","美团外卖,饿了么","抖音团购","公众号,朋友圈","直播间,抖音团购"]));
  op("audience","改适用人群","sel",bulkOpts(typeof PROMO_AUDIENCES!=="undefined"?PROMO_AUDIENCES:["全部顾客","会员","非会员"]));
  op("start","改开始日期","date");op("end","改结束日期","date");
  op("budget","改预算上限","num",[],"元，0=不限");
  op("perlimit","改每人限次","num",[],"0=不限");
  op("dailylimit","改每日限次","num",[],"0=不限");
  op("delete","批量删除活动","none",[],"",true)}
 else if(kind==="coupon"){C.title="优惠券";C.perm="op_marketingOp";
  ensureMarketingCfg();
  (S.coupons||[]).forEach(function(c){it(c.id,c.name,(c.type||"")+" · 库存"+(c.stock||0)+"张 · 已发"+(c.issued||0)+(c.on?" · 启用":" · 关闭"),c.type||"优惠券",c)});
  op("on","批量启用");op("off","批量关闭");
  op("stock-add","补库存","num",[],"每种券加这么多张");
  op("stock-set","库存改成","num",[],"每种券库存统一改成这个数");
  op("days","改有效期天数","num");
  op("perlimit","改每人限领","num");
  op("channels","改适用渠道","sel",bulkOpts(["堂食,外卖,自提","堂食","外卖","自提","堂食,自提"]));
  op("cat","改适用分类","sel",[["","全部分类"]].concat(bulkOpts(S.cats)));
  op("stack-on","设为可叠加");op("stack-off","设为不可叠加");
  op("refund-on","退款退券开");op("refund-off","退款退券关");
  op("transfer-on","可转赠开");op("transfer-off","可转赠关");
  op("delete","批量删除优惠券","none",[],"已发到会员账户的券不受影响",true)}
 else if(kind==="stock"){C.title="库存原料";C.perm="op_stockOp";
  ensureStockCfg();
  (S.inventory||[]).forEach(function(i){invCatMigrate(i);it(i.id,i.name,invCatPath(i)+" · 剩"+i.qty+(i.unit||"")+" · 预警"+(i.warn||0),i.cat1||"原料",i)});
  op("warn","改安全库存预警线","num");
  op("maxqty","改最高库存","num",[],"0=不限，超了报超储");
  op("warehouse","改仓库","sel",bulkOpts((S.warehouses||["后厨仓","冷藏仓","冷冻仓","干货仓","吧台仓"]).concat((S.inventory||[]).map(function(i){return i.warehouse}))));
  op("supplier","改供应商","sel",bulkOpts((S.suppliers||[]).map(function(s){return s.name})));
  op("unit","改单位","sel",bulkOpts(["斤","公斤","克","两","升","毫升","瓶","箱","件","个","包","袋"]));
  op("cost-pct","成本价按百分比调","num",[],"填 5 = 涨5%，-5 = 降5%");
  op("location","改存放位置","text",[],"如 冷库A架，留空清空");
  op("delete","批量删除原料","none",[],"只删库存为0的原料，有库存自动跳过",true)}
 else if(kind==="supplier"){C.title="供应商";C.perm="op_stockOp";
  ensureStockCfg();
  (S.suppliers||[]).forEach(function(s){it(s.id,s.name,(s.contact||"")+" "+(s.phone||"")+" · "+(s.cats||""),"供应商",s)});
  op("terms","改账期","sel",bulkOpts(["现结","周结","月结15天","月结30天"]));
  op("cats","改供应品类","text",[],"如 肉类,蔬菜");
  op("delete","批量删除供应商","none",[],"有原料在供或有待到货采购单的自动跳过",true)}
 else if(kind==="printer"){C.title="打印机";
  (S.printers||[]).forEach(function(p){it(p.id,p.name,(p.kind||"")+" · "+(p.ip||"")+":"+(p.port||"")+(p.on?" · 已连接":" · 未连接"),p.kind||"打印机",p)});
  op("on","批量连接");op("off","批量断开");
  op("paper","改纸宽","sel",[["80","80mm"],["58","58mm"]]);
  op("interface","改接口","sel",bulkOpts(["网口","USB","蓝牙","WiFi","串口"]));
  op("kind","改归类","sel",bulkOpts(["收银","前台","后厨","厨房","凉菜","吧台","标签"]));
  op("areas","改绑定区域","sel",[["","全部区域"]].concat(bulkOpts(S.areas)));
  op("fault","改状态","sel",bulkOpts(["正常","缺纸","卡纸","离线","网络不通"]));
  op("delete","批量删除打印机","none",[],"",true)}
 else if(kind==="device"){C.title="设备";
  var dv=ensureDevices();
  DEVICE_LIST.forEach(function(m){it(m[0],m[1],devOn(m[0])?"已启用":"未启用","设备",m[0])});
  op("on","批量启用","none",[],"电子秤一直启用，自动跳过");
  op("off","批量停用","none",[],"电子秤不能停，自动跳过");
  op("iface","改接口类型","sel",bulkOpts(["USB","网口","WiFi","蓝牙","串口"]),"该设备不支持这个接口的自动跳过")}
 else if(kind==="people"){C.title="人员";C.perm="op_people";
  var pp=(typeof cxEnsure==="function"?cxEnsure().people:[])||[];
  pp.forEach(function(p){it(p.id,p.name,(p.store||"")+" · "+(p.dept||"")+" · "+(p.title||"")+(p.admin?" · 管理员":""),p.store||"人员",p)});
  var stores=bulkUniq(pp.map(function(p){return p.store}).concat((S.storeAccounts||[]).map(function(x){return x.storeName})));
  op("store","改所属门店","sel",bulkOpts(stores));
  op("dept","改部门","sel",bulkOpts(["集团总部","门店管理","前厅","后厨","财务部","供应链部"].concat(pp.map(function(p){return p.dept}))));
  op("title","改职位","sel",bulkOpts(["运营总监","店长","收银","服务员","后厨","库管","财务","销售经理","前厅主管","后厨主管","厨师","采购经理","财务主管"].concat(pp.map(function(p){return p.title}))));
  op("role","改绑定角色","sel",[["","按职位"]].concat(staffRolesEnsure().map(function(r){return [r.id,r.name]})));
  op("admin-on","设为管理员");op("admin-off","取消管理员");
  op("discMin","改最低折扣%","num",[],"80=最低8折，100=不许打折");
  op("discAmt","改折扣金额上限/单","num",[],"0=不许折扣金额");
  op("roundAmt","改抹零上限/单","num",[],"0=不许抹零");
  op("delete","批量离职移除","none",[],"本人不能移除，自动跳过",true)}
 else if(kind==="role"){C.title="角色权限";C.perm="op_people";
  staffRolesEnsure().forEach(function(r){it(r.id,r.name,r.builtin?"职务默认":"自定义","角色",r)});
  op("mod-on","开通模块可见","sel",PERM_MODULES.map(function(m){return ["mod_"+m[0],m[1]]}));
  op("mod-off","关闭模块可见","sel",PERM_MODULES.map(function(m){return ["mod_"+m[0],m[1]]}));
  op("op-on","开通操作权限","sel",PERM_OPS.map(function(o){return ["op_"+o[0],o[1]]}));
  op("op-off","关闭操作权限","sel",PERM_OPS.map(function(o){return ["op_"+o[0],o[1]]}));
  op("delete","批量删除角色","none",[],"只删自定义角色，职务默认自动跳过",true)}
 else if(kind==="storeacct"){C.title="旗下门店";C.perm="op_people";
  var gc=(typeof grpCtx==="function"?grpCtx():{own:S.storeAccounts||[]});
  (gc.own||[]).forEach(function(x){it(x.id,x.storeName||x.name||x.id,(x.status==="active"?"正常":"已停用")+" · 到期"+(x.expire||"—")+(x.id===S.currentStoreId?" · 当前门店":""),"门店",x)});
  op("on","批量启用门店","none",[],"当前门店自动跳过");
  op("off","批量停用门店","none",[],"当前门店自动跳过",true);
  op("expire","改到期日","date");
  op("remove","批量移出集团","none",[],"当前门店自动跳过",true)}
 else if(kind==="reserve"){C.title="预订";C.perm="op_reserveOp";
  (S.reservations||[]).forEach(function(r){it(r.id,r.name,(r.date||"")+" "+(r.time||"")+" · "+(r.table||"")+" · "+(r.status||""),r.status||"预订",r)});
  op("status","改状态","sel",bulkOpts(["待到店","已到店","已取消","爽约"]));
  op("sales","改销售经理","sel",bulkOpts(typeof salesManagers==="function"?salesManagers():[]));
  op("delete","批量删除预订","none",[],"只删已取消/爽约的，待到店自动跳过",true)}
 return C}
var _bulkKind="";
function bulkOpen(kind){
 var C=bulkCfg(kind);_bulkKind=kind;
 if(!C.items.length){toast("暂无"+C.title+"，先添加再批量设置");return}
 var groups=bulkUniq(C.items.map(function(x){return x.group}));
 var h="<h2>批量设置 · "+esc(C.title)+"（共 "+C.items.length+" 个）</h2>"
  +'<div class="row" style="flex-wrap:wrap;gap:8px">'
  +'<input id="bulk-q" class="grow" placeholder="搜名称" aria-label="搜名称" oninput="bulkFilter(this.value)">'
  +'<button class="btn" data-act="bulk-sel" data-id="all">全选</button>'
  +'<button class="btn" data-act="bulk-sel" data-id="none">全不选</button>'
  +'<button class="btn" data-act="bulk-sel" data-id="invert">反选</button>'
  +'<select id="bulk-group" aria-label="按分组选"><option value="">按分组选…</option>'
  +groups.map(function(g){return '<option value="'+esc(g)+'">'+esc(g)+"</option>"}).join("")+"</select>"
  +'<button class="btn" data-act="bulk-sel" data-id="group">勾选该组</button></div>'
  +'<div id="bulk-list" style="max-height:38vh;overflow:auto;margin:12px 0;border:1px solid var(--line);border-radius:12px;padding:6px 12px">'
  +C.items.map(function(x){
    return '<label class="bulk-row" data-group="'+esc(x.group)+'" data-search="'+esc((x.name+" "+x.meta+" "+x.group).toLowerCase())+'" style="display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);cursor:pointer">'
     +'<input type="checkbox" class="bulk-item" value="'+esc(x.id)+'" onchange="bulkCount()" style="width:22px;height:22px;flex:none">'
     +'<span class="grow"><b>'+esc(x.name)+'</b> <span class="muted">'+esc(x.meta)+"</span></span></label>"}).join("")
  +"</div>"
  +'<div class="cols"><label class="f"><span>批量操作</span><select id="bulk-op" onchange="bulkOpChange()">'
  +C.ops.map(function(o){return '<option value="'+o.v+'">'+esc(o.label)+"</option>"}).join("")+"</select></label>"
  +'<label class="f" id="bulk-f-sel"><span>选择值</span><select id="bulk-val-sel"></select></label>'
  +'<label class="f" id="bulk-f-num" style="display:none"><span>填写数值</span><input id="bulk-val-num" type="number" step="any"></label>'
  +'<label class="f" id="bulk-f-text" style="display:none"><span>填写内容</span><input id="bulk-val-text"></label>'
  +'<label class="f" id="bulk-f-date" style="display:none"><span>选择日期</span><input id="bulk-val-date" type="date"></label></div>'
  +'<p class="muted" id="bulk-hint"></p>'
  +'<label class="switch" id="bulk-confirm-wrap" style="display:none"><input type="checkbox" id="bulk-confirm"> 我确认批量执行这个操作</label>'
  +'<div class="foot"><span class="muted" id="bulk-count">已选 0 个</span><span class="grow"></span>'
  +'<button class="btn big" data-act="close">取消</button>'
  +'<button class="btn pri big" id="bulk-do-btn" data-act="bulk-do">确认批量设置</button></div>';
 showModal(h,true);bulkOpChange();bulkCount()}
function bulkCount(){
 var n=document.querySelectorAll(".bulk-item:checked").length;
 var el=document.getElementById("bulk-count");if(el)el.textContent="已选 "+n+" 个"}
function bulkFilter(q){
 q=String(q||"").trim().toLowerCase();
 document.querySelectorAll(".bulk-row").forEach(function(r){
  r.style.display=(!q||r.getAttribute("data-search").indexOf(q)>=0)?"flex":"none"})}
function bulkSel(mode){
 var rows=[].slice.call(document.querySelectorAll(".bulk-row"));
 var g=(document.getElementById("bulk-group")||{}).value||"";
 if(mode==="group"&&!g){toast("先选分组");return}
 rows.forEach(function(r){
  if(r.style.display==="none")return;
  var c=r.querySelector(".bulk-item");if(!c)return;
  if(mode==="all")c.checked=true;
  else if(mode==="none")c.checked=false;
  else if(mode==="invert")c.checked=!c.checked;
  else if(mode==="group"&&r.getAttribute("data-group")===g)c.checked=true});
 bulkCount()}
function bulkOpChange(){
 var C=bulkCfg(_bulkKind);
 var sel=document.getElementById("bulk-op");if(!sel)return;
 var o=C.ops.filter(function(x){return x.v===sel.value})[0]||C.ops[0];if(!o)return;
 ["sel","num","text","date"].forEach(function(f){
  var el=document.getElementById("bulk-f-"+f);
  if(el)el.style.display=o.field===f?"":"none"});
 if(o.field==="sel"){
  var vs=document.getElementById("bulk-val-sel");
  vs.innerHTML=(o.opts||[]).map(function(x){
   return '<option value="'+esc(x[0])+'">'+esc(x[1])+"</option>"}).join("")}
 var hint=document.getElementById("bulk-hint");
 if(hint)hint.textContent=o.hint||"";
 var cw=document.getElementById("bulk-confirm-wrap");
 if(cw)cw.style.display=o.danger?"":"none";
 var cc=document.getElementById("bulk-confirm");if(cc)cc.checked=false;
 var btn=document.getElementById("bulk-do-btn");
 if(btn)btn.className="btn big "+(o.danger?"danger":"pri")}
function bulkDo(){
 var kind=_bulkKind,C=bulkCfg(kind);
 var sel=document.getElementById("bulk-op");if(!sel)return;
 var o=C.ops.filter(function(x){return x.v===sel.value})[0];if(!o)return;
 if(C.perm&&typeof permCan==="function"&&!permCan(C.perm)){
  toast("当前职务「"+currentRoleName()+"」没有这个权限，请店长在人员角色里勾选");return}
 if((kind==="people"||kind==="storeacct")&&typeof grpCtx==="function"&&!grpCtx().logged){
  toast("登录集团账号后才能批量改");return}
 var ids=[].slice.call(document.querySelectorAll(".bulk-item:checked")).map(function(c){return c.value});
 if(!ids.length){toast("先勾选要批量设置的"+C.title);return}
 if(o.danger&&!document.getElementById("bulk-confirm").checked){
  toast("先勾「我确认批量执行这个操作」");return}
 var val="";
 if(o.field==="sel")val=document.getElementById("bulk-val-sel").value;
 else if(o.field==="num"){val=parseFloat(document.getElementById("bulk-val-num").value);
  if(isNaN(val)){toast("填数值");return}}
 else if(o.field==="text")val=document.getElementById("bulk-val-text").value.trim();
 else if(o.field==="date"){val=document.getElementById("bulk-val-date").value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(val)){toast("选日期");return}}
 var items=C.items.filter(function(x){return ids.indexOf(x.id)>=0});
 var done=0,skip=0,delIds=[];
 function pct(old,p){return Math.max(0,Math.round((old||0)*(1+p/100)*100)/100)}
 items.forEach(function(x){
  var d=x.obj,ok=true;
  if(kind==="dish"){
   if(o.v==="soldout-on")d.soldout=true;
   else if(o.v==="soldout-off")d.soldout=false;
   else if(o.v==="cat")d.cat=val;
   else if(o.v==="station")d.station=val;
   else if(o.v==="price-pct"){d.price=pct(d.price,val);if(d.member)d.member=pct(d.member,val)}
   else if(o.v==="price-add"){d.price=Math.max(0,Math.round(((d.price||0)+val)*100)/100);
    if(d.member)d.member=Math.max(0,Math.round(((d.member||0)+val)*100)/100)}
   else if(o.v==="member-pct")d.member=pct(d.member||d.price,val);
   else if(o.v==="member-disc")d.member=Math.round((d.price||0)*val/10*100)/100;
   else if(o.v==="pack-fee")d.packFee=Math.max(0,val);
   else if(o.v==="addon-fee")d.addonFee=Math.max(0,val);
   else if(o.v==="unit")d.unit=val;
   else if(o.v==="taste")d.taste=val;
   else if(o.v==="method")d.method=val;
   else if(o.v==="flag-on")d[val]=true;
   else if(o.v==="flag-off")d[val]=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="cat"){
   if(o.v==="combo-on"){if(!Array.isArray(S.comboCats))S.comboCats=[];
    if(S.comboCats.indexOf(d)<0)S.comboCats.push(d)}
   else if(o.v==="combo-off")S.comboCats=(S.comboCats||[]).filter(function(c){return c!==d});
   else if(o.v==="delete"){
    if((S.dishes||[]).some(function(x2){return x2.cat===d}))ok=false;
    else delIds.push(d)}}
  else if(kind==="table"){
   if(o.v==="area")d.area=val;
   else if(o.v==="type"){d.type=val;
    var ty=(S.types||[]).filter(function(t){return t.name===val})[0];
    if(ty)d.seats=ty.seats}
   else if(o.v==="seats")d.seats=Math.max(1,Math.round(val));
   else if(o.v==="delete"){
    if(d.status!=="free"||(d.order&&d.order.length))ok=false;
    else delIds.push(d.id)}}
  else if(kind==="area"){
   if(o.v==="merge"){
    if(d===val)ok=false;
    else{(S.tables||[]).forEach(function(t){if(t.area===d)t.area=val});
     (S.printers||[]).forEach(function(pr){
      pr.areas=bulkUniq((pr.areas||[]).map(function(a){return a===d?val:a}))});
     delIds.push(d)}}
   else if(o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.area===d}))ok=false;
    else delIds.push(d)}}
  else if(kind==="type"){
   if(o.v==="seats"){d.seats=Math.max(1,Math.round(val));
    (S.tables||[]).forEach(function(t){if(t.type===d.name)t.seats=d.seats})}
   else if(o.v==="min")d.min=Math.max(0,val);
   else if(o.v==="fee")d.fee=Math.max(0,val);
   else if(o.v==="delete"){
    if((S.tables||[]).some(function(t){return t.type===d.name}))ok=false;
    else delIds.push(d.name)}}
  else if(kind==="market"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="temp"){
   if(o.v==="cat")d.cat=val;
   else if(o.v==="price-pct"){d.price=pct(d.price,val);if(d.member)d.member=pct(d.member,val)}
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="member"){
   if(o.v==="level")d.level=val;
   else if(o.v==="status")d.cardStatus=val;
   else if(o.v==="tag-add"){if(!val)ok=false;
    else{d.tags=d.tags||[];if(d.tags.indexOf(val)<0)d.tags.push(val)}}
   else if(o.v==="tag-del"){if(!val)ok=false;
    else d.tags=(d.tags||[]).filter(function(t){return t!==val})}
   else if(o.v==="channel")d.channel=val;
   else if(o.v==="cardtype")d.cardType=val;
   else if(o.v==="black-on"){d.blacklist=true;d.blackReason=val||d.blackReason||""}
   else if(o.v==="black-off"){d.blacklist=false;d.blackReason=""}}
  else if(kind==="level"){
   if(o.v==="discount")d.discount=Math.max(1,Math.min(100,Math.round(val*10)));
   else if(o.v==="rate")d.pointsRate=Math.max(0,val);
   else if(o.v==="delete"){
    if(S.memberLevels.length-delIds.length<=1)ok=false;
    else if((S.members||[]).some(function(m){return m.level===d.name}))ok=false;
    else delIds.push(d.id)}}
  else if(kind==="mpromo"||kind==="promo"||kind==="pack"||kind==="coupon"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="level")d.level=val;
   else if(o.v==="channels")d.channels=val;
   else if(o.v==="channel")d.channel=val;
   else if(o.v==="audience")d.audience=val;
   else if(o.v==="start")d.start=val;
   else if(o.v==="end")d.end=val;
   else if(o.v==="budget")d.budget=Math.max(0,val);
   else if(o.v==="perlimit")d.perLimit=Math.max(0,Math.round(val));
   else if(o.v==="dailylimit")d.dailyLimit=Math.max(0,Math.round(val));
   else if(o.v==="quota")d.quota=Math.max(0,Math.round(val));
   else if(o.v==="stack-on")d.stackable=true;
   else if(o.v==="stack-off")d.stackable=false;
   else if(o.v==="giftratio"){d.giftRatio=Math.max(0,val);d.giftMode="ratio"}
   else if(o.v==="pointsratio"){d.pointsRatio=Math.max(0,val);d.pointsMode="ratio"}
   else if(o.v==="tag")d.tag=val;
   else if(o.v==="stock-add")d.stock=Math.max(0,(d.stock||0)+Math.round(val));
   else if(o.v==="stock-set")d.stock=Math.max(0,Math.round(val));
   else if(o.v==="days")d.days=Math.max(1,Math.round(val));
   else if(o.v==="cat")d.cat=val;
   else if(o.v==="refund-on")d.refundReturn=true;
   else if(o.v==="refund-off")d.refundReturn=false;
   else if(o.v==="transfer-on")d.transferable=true;
   else if(o.v==="transfer-off")d.transferable=false;
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="stock"){
   if(o.v==="warn")d.warn=Math.max(0,val);
   else if(o.v==="maxqty")d.maxQty=Math.max(0,val);
   else if(o.v==="warehouse")d.warehouse=val;
   else if(o.v==="supplier")d.supplier=val;
   else if(o.v==="unit")d.unit=val;
   else if(o.v==="cost-pct")d.cost=pct(d.cost,val);
   else if(o.v==="location")d.location=val;
   else if(o.v==="delete"){
    if((d.qty||0)>0)ok=false;else delIds.push(d.id)}}
  else if(kind==="supplier"){
   if(o.v==="terms")d.terms=val;
   else if(o.v==="cats")d.cats=val;
   else if(o.v==="delete"){
    var used=(S.inventory||[]).some(function(i){return i.supplier===d.name});
    var pend=(S.purchaseOrders||[]).some(function(p){
     return p.supplier===d.name&&(p.status==="待到货"||p.status==="部分到货")});
    if(used||pend)ok=false;else delIds.push(d.id)}}
  else if(kind==="printer"){
   if(o.v==="on")d.on=true;
   else if(o.v==="off")d.on=false;
   else if(o.v==="paper")d.paper=val;
   else if(o.v==="interface")d.interface=val;
   else if(o.v==="kind"){d.kind=val;d.cat=val}
   else if(o.v==="areas")d.areas=val?[val]:[];
   else if(o.v==="fault"){d.fault=val;d.on=val!=="离线"}
   else if(o.v==="delete")delIds.push(d.id)}
  else if(kind==="device"){
   var dv=ensureDevices();
   if(d==="scale")ok=false;
   else if(o.v==="on"){if(!dv[d])ok=false;else dv[d].on=true}
   else if(o.v==="off"){if(!dv[d])ok=false;else dv[d].on=false}
   else if(o.v==="iface"){
    if(!dv[d]||(DEV_IFACES[d]||[]).indexOf(val)<0)ok=false;
    else dv[d].iface=val}}
  else if(kind==="people"){
   if(o.v==="store")d.store=val;
   else if(o.v==="dept")d.dept=val;
   else if(o.v==="title")d.title=val;
   else if(o.v==="role")d.roleId=val;
   else if(o.v==="admin-on"){if(d.id==="me")ok=false;else d.admin=true}
   else if(o.v==="admin-off"){if(d.id==="me")ok=false;else d.admin=false}
   else if(o.v==="discMin"){if(val<1||val>100)ok=false;else d.discMin=val}
   else if(o.v==="discAmt"){if(val<0)ok=false;else d.discAmt=val}
   else if(o.v==="roundAmt"){if(val<0)ok=false;else d.roundAmt=val}
   else if(o.v==="delete"){
    if(d.id==="me")ok=false;else delIds.push(d.id)}}
  else if(kind==="role"){
   if(o.v==="mod-on"||o.v==="op-on")d.perms[val]=true;
   else if(o.v==="mod-off"||o.v==="op-off")d.perms[val]=false;
   else if(o.v==="delete"){
    if(d.builtin)ok=false;else delIds.push(d.id)}}
  else if(kind==="storeacct"){
   if(o.v==="on"){if(d.id===S.currentStoreId)ok=false;
    else if(typeof openStoreAcct==="function")openStoreAcct(d);else d.status="active"}
   else if(o.v==="off"){if(d.id===S.currentStoreId)ok=false;
    else if(typeof closeStoreAcct==="function")closeStoreAcct(d);else d.status="disabled"}
   else if(o.v==="expire")d.expire=val;
   else if(o.v==="remove"){if(d.id===S.currentStoreId)ok=false;else d.groupId=""}}
  else if(kind==="reserve"){
   if(o.v==="status")d.status=val;
   else if(o.v==="sales")d.sales=val;
   else if(o.v==="delete"){
    if(d.status!=="已取消"&&d.status!=="爽约")ok=false;
    else delIds.push(d.id)}}
  if(ok)done++;else skip++});
 if(delIds.length){
  if(kind==="dish")S.dishes=S.dishes.filter(function(d){return delIds.indexOf(d.id)<0});
  else if(kind==="cat"){S.cats=S.cats.filter(function(c){return delIds.indexOf(c)<0});
   S.comboCats=(S.comboCats||[]).filter(function(c){return delIds.indexOf(c)<0})}
  else if(kind==="table")S.tables=S.tables.filter(function(t){return delIds.indexOf(t.id)<0});
  else if(kind==="area"){S.areas=S.areas.filter(function(a){return delIds.indexOf(a)<0});
   (S.printers||[]).forEach(function(pr){
    pr.areas=(pr.areas||[]).filter(function(a){return delIds.indexOf(a)<0})})}
  else if(kind==="type")S.types=S.types.filter(function(t){return delIds.indexOf(t.name)<0});
  else if(kind==="market"){var pc=ensurePriceCfg();
   pc.markets=pc.markets.filter(function(m){return delIds.indexOf(m.id)<0})}
  else if(kind==="temp")S.settings.tempPresets=tempPresets().filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="level")S.memberLevels=S.memberLevels.filter(function(l){return delIds.indexOf(l.id)<0});
  else if(kind==="mpromo"){S.memberPromos=S.memberPromos.filter(function(p){return delIds.indexOf(p.id)<0});
   if(delIds.indexOf(mpEditId)>=0)mpEditId=""}
  else if(kind==="pack")S.rechargePacks=S.rechargePacks.filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="promo"){S.promos=S.promos.filter(function(p){return delIds.indexOf(p.id)<0});
   if(delIds.indexOf(promoEditId)>=0)promoEditId=""}
  else if(kind==="coupon")S.coupons=S.coupons.filter(function(c){return delIds.indexOf(c.id)<0});
  else if(kind==="stock")S.inventory=S.inventory.filter(function(i){return delIds.indexOf(i.id)<0});
  else if(kind==="supplier")S.suppliers=S.suppliers.filter(function(s){return delIds.indexOf(s.id)<0});
  else if(kind==="printer")S.printers=S.printers.filter(function(p){return delIds.indexOf(p.id)<0});
  else if(kind==="people"){var cx=cxEnsure();
   cx.people=cx.people.filter(function(p){return delIds.indexOf(p.id)<0})}
  else if(kind==="role")S.staffRoles=S.staffRoles.filter(function(r){return delIds.indexOf(r.id)<0});
  else if(kind==="reserve")S.reservations=S.reservations.filter(function(r){return delIds.indexOf(r.id)<0})}
 log("批量设置",C.title+" · "+o.label+" · 成功"+done+"个"+(skip?" · 跳过"+skip+"个":""));
 closeModal();render();
 toast("批量设置完成："+C.title+" "+o.label+" 成功 "+done+" 个"+(skip?"，跳过 "+skip+" 个":""))}

var PERM_ACT_MAP={"return-dish":"op_returnDish","return-all":"op_returnDish","return-list":"op_returnDish","return-reason-do":"op_returnDish","return-new-do":"op_returnDish","return-all-new-do":"op_returnDish","return-all-reason-do":"op_returnDish","gift":"op_giftDish","gift-list":"op_giftDish","bill-return-dish":"op_returnDish",
 "bill-refund":"op_refund","dl-refund":"op_refund","dl-refund-save":"op_refund",
 "bill-reverse":"op_reverse","bill-void":"op_refund",
 "bill-void-part":"op_refund","bill-void-all":"op_refund",
 "credit-repay":"op_checkout","credit-repay-do":"op_checkout",
 "batch-price":"op_price","batch-price-do":"op_price",
 "dish-save":"op_price","dish-edit":"op_price","dish-del":"op_price",
 "co-confirm":"op_checkout","checkout":"op_checkout","table-checkout":"op_checkout",
 "add-dish":"op_order","add-fast":"op_order","add-pre":"op_order",
 "qty":"op_order","send-order":"op_order","hold-save":"op_order",
 "gift-dish":"op_giftDish","dish-gift":"op_giftDish",
 "item-price":"op_price","item-disc":"op_discount","item-qty":"op_order","temp-add":"op_order",
 "reserve-export":"op_reportView","export-csv":"op_reportView","printer-del":"op_financeOp",
 "dl-report-export":"op_reportView","grp-report-export":"op_reportView",
 "grp-report-print":"op_reportView","rep-export":"op_reportView",
 "rep-print":"op_reportView","data-report-export":"op_reportView",
 "member-report-export":"op_reportView","mkt-export":"op_reportView",
 "res-rep-export":"op_reportView","res-rep-detail-export":"op_reportView",
 "gap-deposit":"op_refund","gap-guest-list":"op_reserveOp",
 "gap-dish-restore":"op_price","gap-cache":"op_financeOp",
 "gap-save-biz":"op_financeOp","gap-save-dish":"op_financeOp",
 "gap-save-level":"op_financeOp","gap-save-pay":"op_financeOp",
 "gap-save-print":"op_financeOp","gap-save-stockmode":"op_financeOp",
 "level-del":"op_memberOp","pack-del":"op_memberOp","pack-copy":"op_memberOp","pack-copy-text":"op_memberOp","pack-add":"op_memberOp","pack-save":"op_memberOp","pack-toggle":"op_memberOp","pack-clear-closed":"op_memberOp","card-del":"op_memberOp",
 "card-refund":"op_memberOp","card-renew":"op_memberOp",
 "co-join-member":"op_memberOp","member-recharge-do":"op_memberOp","member-balance-adjust-do":"op_memberOp",
 "member-points-adjust-do":"op_memberOp","member-points":"op_memberOp",
 "coupon-issue":"op_marketingOp","coupon-add":"op_marketingOp","coupon-edit":"op_marketingOp",
 "coupon-del":"op_marketingOp","promo-save":"op_marketingOp",
 "cnt-submit":"op_stockOp","stock-in":"op_stockOp","stock-out":"op_stockOp",
 "res-save":"op_reserveOp","res-cancel":"op_reserveOp",
 "cust-add":"op_customer","role-add":"op_people","role-del":"op_people",
 "staff-save":"op_people","finance-save":"op_financeOp",
 "daily-lock":"op_financeOp","daily-unlock":"op_financeOp","drawer-open":"op_checkout"};
function permActKey(act){
 if(act==="role-preview-exit")return "";
 if(PERM_ACT_MAP[act])return PERM_ACT_MAP[act];
 if(/^(stk|stock|cnt|cc)-/.test(act))return "op_stockOp";
 if(/^(member-view|member-coupons|mem-pick|mem-clear|mem-box-)/.test(act))return "op_memberView";
  if(/^(member|mb|rc|ba)-/.test(act))return "op_memberOp";
 if(/^(coupon|promo|mkt|mp)-/.test(act))return "op_marketingOp";
 if(/^(res|cust)-/.test(act))return "op_reserveOp";
 if(/^(dl)-/.test(act))return "op_order";
 if(/^(kds)-/.test(act))return "op_kds";
 if(/^(rep|data)-/.test(act))return "op_reportView";
 if(/^backup-/.test(act))return "op_financeOp";
 if(/^(grp-person|grp-sync|role-)/.test(act))return "op_people";
 if(act==="clear-table")return "op_checkout";
 if(/^(store-save|sys-.*-save)$/.test(act))return "op_financeOp";
 return ""}
