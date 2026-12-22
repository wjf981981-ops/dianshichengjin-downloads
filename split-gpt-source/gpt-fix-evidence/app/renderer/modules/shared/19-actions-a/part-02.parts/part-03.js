function __fsc105946(__fsL105944){
(S.groups||[]).forEach(function(g){
   if(g.sync&&g.sync.menu&&g.sync.marketing&&g.sync.member&&!g.sync.stock){
    g.sync.menu=false;g.sync.marketing=false}})
}
function __fsc105948(__fsL105944){
__fsL105944.o=(grpOps());
if(!__fsL105944.o.storeMeta[__fsL105944.x.id])__fsL105944.o.storeMeta[__fsL105944.x.id]=
 {brand:"",region:"总部直管",kind:"直营",control:"标准管控",area:0,address:"",manager:"",
  locks:{menu:false,price:false,member:false,activity:false,cashier:false,stock:false}};
if(!S._grpLockDefaultFix){var __fso105947=__fsc105945(__fsL105944);if(!__fso105947)__fso105947=__fsc105946(__fsL105944);if(__fso105947&&(__fso105947.__r||__fso105947.__b||__fso105947.__c))return __fso105947;}
return {__r:1,v:(__fsL105944.o.storeMeta[__fsL105944.x.id])};
}
function grpMeta(x){var __fsL105944={__this:this,__args:arguments};__fsL105944.x=x;var __hs=[__fsc105948];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105944);if(__o&&__o.__r)return __o.v}}
var GRP_LOCK_ACTS={
 menu:/^(dish-add|dish-edit|dish-save|dish-del|cat-add|cat-rename|cat-del|recipe-add|recipe-del|cc-save|cc-clear)$/,
 price:/^(batch-price|batch-price-do|member-price-save|member-price-batch|dl-dish-price|price-params-save)$/,
 member:/^(member-rule-save|member-add|member-del-do|member-balance-adjust-do|member-points-adjust-do)$/,
 activity:/^(promo-add|promo-edit|promo-del|promo-toggle|coupon-add|coupon-edit|coupon-del|coupon-toggle)$/,
 cashier:/^(pay-save|pay-add|pay-del|pay-edit-save|pay-gateway-save|printer-add|printer-del|printer-edit-save|ticket-field-up|ticket-field-down)$/,
 stock:/^(stock-add|stock-edit|stock-edit-do|stock-del|stock-move|stock-move-do|stock-loss-do|stock-rules-save|po-save|po-approve|cnt-submit|cnt-approve|stk2-doc-save|stk2-doc-del|cc-save)$/};
var GRP_LOCK_NAME={menu:"菜单",price:"价格",member:"会员",activity:"活动",
 cashier:"收银设置",stock:"库存采购"};
function __fsc105950(__fsL105949){
if(typeof currentGroup==="function"&&currentGroup())return {__r:1,v:(null)};
__fsL105949.rec=((S.storeAccounts||[]).filter(function(x){
  return x.id===S.currentStoreId})[0]);
if(!__fsL105949.rec||!__fsL105949.rec.groupId)return {__r:1,v:(null)};
__fsL105949.locks=(Object.assign({},grpMeta(__fsL105949.rec).locks||{}));
__fsL105949.g=((S.groups||[]).filter(function(x){return x.id===__fsL105949.rec.groupId})[0]);
__fsL105949.syncLock=({menu:"menu",marketing:"activity",stock:"stock"});
}
function __fsc105951(__fsL105949){
Object.keys(__fsL105949.syncLock).forEach(function(k){
  if(__fsL105949.g&&__fsL105949.g.sync&&__fsL105949.g.sync[k]===true){
   var sel=__fsL105949.g.syncStores&&__fsL105949.g.syncStores[k];
   if(!Array.isArray(sel)||sel.indexOf(__fsL105949.rec.id)>=0)__fsL105949.locks[__fsL105949.syncLock[k]]=true}});
for(__fsL105949.k in GRP_LOCK_ACTS)
  if(__fsL105949.locks[__fsL105949.k]&&GRP_LOCK_ACTS[__fsL105949.k].test(__fsL105949.act))return {__r:1,v:(__fsL105949.k)};
return {__r:1,v:(null)};
}
function grpLockBlocked(act){var __fsL105949={__this:this,__args:arguments};__fsL105949.act=act;var __hs=[__fsc105950,__fsc105951];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105949);if(__o&&__o.__r)return __o.v}}
var GRP_PUB_SRC={"集团菜谱":["recipes"],"菜单价格":["dishes","cats"],
 "营销活动":["promos","coupons","memberPromos"],"会员政策":["memberRules","memberLevels"],
 "收银设置":["payCfg","ticketCfg","settings"],"外卖规则":["delivery"],
 "财务科目":["financeExtra"],"供应链价格":["suppliers"]};
var GRP_PUB_KEYNAME={recipes:"菜谱",dishes:"菜品",cats:"菜品分类",promos:"活动",
 coupons:"优惠券",memberPromos:"会员活动",memberRules:"会员规则",memberLevels:"会员等级",
 payCfg:"支付设置",ticketCfg:"小票设置",settings:"系统设置",delivery:"外卖规则",
 financeExtra:"财务科目",suppliers:"供应商"};
function grpClone(x){return x==null?x:JSON.parse(JSON.stringify(x))}
function grpPubSnapshot(kind){var out={};
 (GRP_PUB_SRC[kind]||[]).forEach(function(k){out[k]=grpClone(S[k])});return out}
function grpPubSummary(job){
 if(!job.payload)return "旧记录无内容，未应用";
 return Object.keys(job.payload).map(function(k){
  var v=job.payload[k];
  return (GRP_PUB_KEYNAME[k]||k)+(Array.isArray(v)?" "+v.length+" 条":"")}).join("、")}
function grpPubMerge(cur,inc,mode){
 if(!Array.isArray(cur)||!Array.isArray(inc))
  return mode==="合并·忽略同名"&&cur!=null?cur:grpClone(inc);
 if(mode==="完全替换")return grpClone(inc);
 var key=function(x){return x&&typeof x==="object"?(x.id||x.name):x};
 var seen={};cur.forEach(function(x){seen[key(x)]=1});
 var out=cur.map(function(x){
  var hit=inc.filter(function(y){return key(y)===key(x)})[0];
  return hit&&mode==="合并·覆盖同名"?grpClone(hit):x});
 inc.forEach(function(y){if(!seen[key(y)])out.push(grpClone(y))});
 return out}
function grpPubApply(job){
 var changed=0;job.before={};
 Object.keys(job.payload||{}).forEach(function(k){
  job.before[k]=grpClone(S[k]);
  var next=grpPubMerge(S[k],job.payload[k],job.mode);
  if(JSON.stringify(next)!==JSON.stringify(S[k]))changed++;
  S[k]=next});
 job.appliedAt=new Date().toLocaleString("zh-CN",{hour12:false});return changed}
function grpPubRollback(job){
 var skipped=[];
 Object.keys(job.before||{}).forEach(function(k){
  var applied=grpPubMerge(job.before[k],(job.payload||{})[k],job.mode);
  if(JSON.stringify(S[k])===JSON.stringify(applied))S[k]=grpClone(job.before[k]);
  else skipped.push(GRP_PUB_KEYNAME[k]||k)});
 return skipped}
function grpPubTick(){
 if(typeof S==="undefined"||!S||!S.groupOps)return;
 var o=grpOps(),dirty=false;
 o.publish.forEach(function(p){
  if(p.status!=="待生效"||!p.at)return;
  if(new Date(p.at.replace(" ","T"))>new Date())return;
  var cur=(p.targets||[]).filter(function(t){return t.id===S.currentStoreId})[0];
  if(cur&&p.payload){grpPubApply(p);cur.state="已生效（本机）"}
  (p.targets||[]).forEach(function(t){
   if(t.id!==S.currentStoreId)t.state="待门店同步（无回执）"});
  p.status="已下发";dirty=true;
  log("集团下发",p.kind+" "+p.name+" 到时生效（本机）")});
 if(dirty){save();if(view==="group")render()}}
function grpOpts(list,cur){var all=list.indexOf(cur)>=0?list:[cur].concat(list);
 return all.map(function(v){return '<option value="'+esc(v)+'"'+(v===cur?" selected":"")+">"+esc(v)+"</option>"}).join("")}
function grpOrgHtml(c,st){var o=grpOps();var brands=o.brands.slice();
 c.own.forEach(function(x){var b=grpMeta(x).brand;if(b&&brands.indexOf(b)<0)brands.push(b)});
 if(!brands.length)brands=[c.g?c.g.name:"主品牌"];
 var dis=c.logged?"":" disabled";
 var h='<div class="kpi"><div class="card"><div class="l">组织层级</div><div class="v" style="font-size:20px">总部 → 区域 → 品牌 → 门店</div></div>'
  +'<div class="card"><div class="l">区域</div><div class="v">'+o.regions.length+' 个</div></div>'
  +'<div class="card"><div class="l">品牌</div><div class="v">'+brands.length+' 个</div></div>'
  +'<div class="card"><div class="l">直营 / 加盟</div><div class="v">'
  +c.own.filter(function(x){return grpMeta(x).kind==="直营"}).length+" / "
  +c.own.filter(function(x){return grpMeta(x).kind!=="直营"}).length+'</div></div></div>';
 h+='<div class="card"><h3>区域与品牌</h3><div class="row">'
  +'<input id="grp-region-new" placeholder="新区域，如：辽宁区" aria-label="新区域"'+dis+'>'
  +'<button class="btn pri" data-act="grp-region-add"'+dis+'>添加区域</button>'
  +'<input id="grp-brand-new" placeholder="新品牌" aria-label="新品牌"'+dis+'>'
  +'<button class="btn pri" data-act="grp-brand-add"'+dis+'>添加品牌</button></div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'+o.regions.map(function(r){
   return '<span class="badge b-free">'+esc(r)+'</span><button class="btn" data-act="grp-region-del" data-v="'+esc(r)+'"'+dis+'>删</button>'}).join("")
  +brands.map(function(b){return '<span class="badge">'+esc(b)+'</span><button class="btn" data-act="grp-brand-del" data-v="'+esc(b)+'"'+dis+'>删</button>'}).join("")
  +'</div></div>';
 h+='<div class="card"><h3>门店档案与管控力度</h3>'
  +(c.own.length?c.own.map(function(x){var m=grpMeta(x);
   return '<div style="padding:14px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow" style="font-size:16.5px">'+esc(x.storeName)+'</b>'
   +'<span class="badge '+(storeState(x)==="active"?"b-free":"b-res")+'">'+(storeState(x)==="active"?"营业中":storeState(x)==="expired"?"已到期":"已停用")+'</span>'
   +'<span class="muted">到期 '+esc(x.expire||"—")+'</span></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap">'
   +'<label class="muted">品牌 <select data-grp-meta="brand" data-id="'+x.id+'"'+dis+'>'+grpOpts(brands,m.brand||brands[0])+'</select></label>'
   +'<label class="muted">区域 <select data-grp-meta="region" data-id="'+x.id+'"'+dis+'>'+grpOpts(o.regions,m.region)+'</select></label>'
   +'<label class="muted">类型 <select data-grp-meta="kind" data-id="'+x.id+'"'+dis+'>'+grpOpts(["直营","加盟","联营"],m.kind)+'</select></label>'
   +'<label class="muted">管控 <select data-grp-meta="control" data-id="'+x.id+'"'+dis+'>'+grpOpts(["强管控","标准管控","弱管控"],m.control)+'</select></label>'
   +'<label class="muted">面积㎡ <input type="number" min="0" data-grp-meta="area" data-id="'+x.id+'" value="'+(m.area||"")+'" style="width:90px"'+dis+'></label>'
   +'<label class="muted">店长 <input data-grp-meta="manager" data-id="'+x.id+'" value="'+esc(m.manager||"")+'" style="width:110px"'+dis+'></label>'
   +'<label class="muted">地址 <input data-grp-meta="address" data-id="'+x.id+'" value="'+esc(m.address||"")+'" style="width:220px"'+dis+'></label></div>'
   +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><span class="muted">总部锁定：</span>'
   +[["menu","菜单"],["price","价格"],["member","会员"],["activity","活动"],["cashier","收银设置"],["stock","库存采购"]].map(function(k){
     return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-lock="'+k[0]+'" data-id="'+x.id+'"'+(m.locks[k[0]]?" checked":"")+dis+'> '+k[1]+'</label>'}).join("")
   +'</div></div>'}).join(""):'<p class="muted">暂无门店</p>')+'</div>';
 return h}
function grpPublishHtml(c,st){var o=grpOps(),dis=c.logged?"":" disabled";
 var kinds=["集团菜谱","菜单价格","营销活动","会员政策","收银设置","外卖规则","财务科目","供应链价格"];
 var h='<div class="card"><h3>新建下发</h3><div class="row" style="flex-wrap:wrap">'
  +'<select id="grp-pub-kind" aria-label="下发类型"'+dis+'>'+grpOpts(kinds,kinds[0])+'</select>'
  +'<input id="grp-pub-name" placeholder="下发名称，如：冬季菜单" aria-label="下发名称" class="grow"'+dis+'>'
  +'<select id="grp-pub-mode" aria-label="发布方式"'+dis+'>'+grpOpts(["合并·覆盖同名","合并·忽略同名","完全替换"],"合并·覆盖同名")+'</select>'
  +'<label class="muted">生效 <input id="grp-pub-at" type="datetime-local" aria-label="生效时间"'+dis+'></label>'
  +'<button class="btn pri big" data-act="grp-publish-create"'+dis+'>下发到勾选门店</button></div>'
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap"><span class="muted">目标门店：</span>'
  +c.own.map(function(x){return '<label class="switch" style="padding:0"><input type="checkbox" data-grp-pub-store value="'+x.id+'" checked'+dis+'> '+esc(x.storeName)+'</label>'}).join("")
  +'</div><p class="muted">下发内容为当前本机数据快照；当前门店立即应用（可取消回滚），其他门店待同步，联网回执前不算到店。</p></div>';
 h+='<div class="card"><h3>下发记录（'+o.publish.length+'）</h3>'
  +(o.publish.length?o.publish.map(function(p){
   return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow">'+esc(p.kind)+" · "+esc(p.name)+'</b>'
   +'<span class="badge '+(p.status==="已取消"?"b-off":p.status==="待生效"?"b-res":"b-free")+'">'+esc(p.status)+'</span>'
   +'<span class="muted">'+esc(p.mode)+" · "+esc(p.at||"立即")+" · "+esc(p.createdAt)+'</span>'
   +(p.status!=="已取消"?'<button class="btn" data-act="grp-publish-retry" data-id="'+p.id+'"'+dis+'>重新下发</button>'
     +'<button class="btn danger" data-act="grp-publish-cancel" data-id="'+p.id+'"'+dis+'>取消</button>':"")
   +'</div><div class="muted" style="margin-top:6px">内容：'+esc(grpPubSummary(p))+'</div>'
   +'<div class="row" style="margin-top:8px;flex-wrap:wrap">'
   +(p.targets||[]).map(function(t){return '<span class="badge '+(String(t.state).indexOf("已生效")===0?"b-free":"b-res")+'">'+esc(t.name)+"："+esc(t.state)+'</span>'}).join("")
   +'</div></div>'}).join(""):'<p class="muted">暂无下发记录</p>')+'</div>';
 return h}
function __fsc105953(__fsL105952){
__fsL105952.o=(grpOps());__fsL105952.out=([]);
__fsL105952.tb=((S.bills||[]).filter(function(b){return billBizDate(b)===bizToday()}));
__fsL105952.rev=(__fsL105952.tb.filter(function(b){return !b.voided}).reduce(function(s,b){return s+(b.paid||0)},0));
__fsL105952.ret=(0);__fsL105952.gift=(0);
__fsL105952.tb.forEach(function(b){(b.items||[]).forEach(function(i){
  if(i.status==="returned")__fsL105952.ret+=(i.price||0)*(i.qty||0);
  if(isGiftItem(i))__fsL105952.gift+=(i.price||0)*(i.qty||0)})});
__fsL105952.voids=(__fsL105952.tb.filter(function(b){return b.voided}).length);
if(__fsL105952.rev>0&&__fsL105952.ret/__fsL105952.rev*100>__fsL105952.o.alert.returnRate)__fsL105952.out.push(["退菜偏高","退菜 "+money(__fsL105952.ret)+"，占营收 "+(__fsL105952.ret/__fsL105952.rev*100).toFixed(1)+"%"]);
}
function __fsc105954(__fsL105952){
if(__fsL105952.rev>0&&__fsL105952.gift/__fsL105952.rev*100>__fsL105952.o.alert.giftRate)__fsL105952.out.push(["赠菜偏高","赠菜 "+money(__fsL105952.gift)+"，占营收 "+(__fsL105952.gift/__fsL105952.rev*100).toFixed(1)+"%"]);
if(__fsL105952.voids>__fsL105952.o.alert.voidCount)__fsL105952.out.push(["退单偏多","今日退单 "+__fsL105952.voids+" 单"]);
if(__fsL105952.st.low.length)__fsL105952.out.push(["低库存",__fsL105952.st.low.length+" 项低于预警线"]);
if(__fsL105952.st.soldout.length)__fsL105952.out.push(["已沽清",__fsL105952.st.soldout.length+" 道菜沽清"]);
__fsL105952.c.own.forEach(function(x){if(x.expire){var d=Math.ceil((new Date(x.expire)-new Date(today()))/86400000);
  if(d<=__fsL105952.o.alert.expireDays)__fsL105952.out.push(["到期提醒",x.storeName+(d<0?" 已到期":" 还有 "+d+" 天到期")])}});
return {__r:1,v:({out:__fsL105952.out,ret:__fsL105952.ret,gift:__fsL105952.gift,voids:__fsL105952.voids,rev:__fsL105952.rev})};
}
function grpAnomalies(c,st){var __fsL105952={__this:this,__args:arguments};__fsL105952.c=c;__fsL105952.st=st;var __hs=[__fsc105953,__fsc105954];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105952);if(__o&&__o.__r)return __o.v}}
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
function __fsc105956(__fsL105955){
__fsL105955.slot=function slot(id){return __fsL105955.per[id]=__fsL105955.per[id]||
   {principalIn:0,principalOut:0,couponIn:0,couponOut:0,giftBear:0}};
}
function __fsp105957(__fsL105955){return (S.bills||[])}
function __fsc105960(__fsL105955){
if(__fsL105955.b.voided||!__fsL105955.b.memberId)return {__r:1,v:undefined};
__fsL105955.d=(billBizDate(__fsL105955.b));
if(__fsL105955.d<__fsL105955.__up.mon+"-01"||__fsL105955.d>__fsL105955.__up.cap)return {__r:1,v:undefined};
__fsL105955.mem=(__fsL105955.__up.byId[__fsL105955.b.memberId]);__fsL105955.home=(__fsL105955.mem&&__fsL105955.mem.storeId);__fsL105955.used=(__fsL105955.b.storeId||S.currentStoreId);
if(!__fsL105955.home||__fsL105955.home===__fsL105955.used)return {__r:1,v:undefined};
__fsL105955.principal=(Math.max(0,(__fsL105955.b.balUsed||0)-(__fsL105955.b.giftUsed||0)));
__fsL105955.__up.slot(__fsL105955.used).principalIn+=__fsL105955.principal;
__fsL105955.__up.slot(__fsL105955.home).principalOut+=__fsL105955.principal;
__fsL105955.__up.slot(__fsL105955.used).couponIn+=__fsL105955.b.memberCouponAmt||0;
__fsL105955.__up.slot(__fsL105955.home).couponOut+=__fsL105955.b.memberCouponAmt||0;
}
function __fsc105961(__fsL105955){
__fsL105955.__up.slot(__fsL105955.home).giftBear+=__fsL105955.b.giftUsed||0
}
function __fsd105959(Lup,__this,__args,b){var __fsL105955={__up:Lup,__this:__this,__args:__args};__fsL105955.b=b;var __hs=[__fsc105960,__fsc105961];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105955);if(__o&&__o.__r)return __o.v}}
function __fsp105958(__fsL105955){return (function (b){return __fsd105959(__fsL105955,this,arguments,b)})}
function __fsc105962(__fsL105955){
__fsL105955.byId=({});
(S.members||[]).forEach(function(m){__fsL105955.byId[m.id]=m});
__fsL105955.per=({});
__fsL105955.end=(__fsL105955.mon+"-31");__fsL105955.cap=(today()<__fsL105955.end?today():__fsL105955.end);
void(__fsp105957(__fsL105955).forEach(__fsp105958(__fsL105955)));
Object.keys(__fsL105955.per).forEach(function(k){var p=__fsL105955.per[k];
  ["principalIn","principalOut","couponIn","couponOut","giftBear"].forEach(function(f){
   p[f]=Math.round(p[f]*100)/100})});
return {__r:1,v:(__fsL105955.per)};
}
function grpCrossClear(mon){var __fsL105955={__this:this,__args:arguments};__fsL105955.mon=mon;var __hs=[__fsc105956,__fsc105962];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105955);if(__o&&__o.__r)return __o.v}}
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
function __fsc4759(L){
L.c=(grpCtx());L.st=(grpStats());
L.h=('<div class="hero hero-row" style="margin-bottom:14px"><div class="h-store">人员</div></div>');
L.h+='<div class="mod-layout">'+catRailHtml("people",PEOPLE_CATS,peopleTab,"people-tab")+'<div class="mod-main">';
if(peopleTab==="roles")L.h+=staffRolesHtml();
 else if(peopleTab==="shift")L.h+=cxShiftHtml();
 else if(peopleTab==="attend")L.h+=cxAttendHtml();
 else if(peopleTab==="approve")L.h+=cxApproveHtml();
 else if(peopleTab==="pay"){
  L.h+='<div class="card"><h3>提成工资</h3>'
   +repSectionHtml("staff","提成工资",["服务员综合报表","服务员绩效","收银绩效"])
   +'<div class="row"><button class="btn big" data-act="go" data-v="finance">财务日结交班</button></div></div>'}
 else if(peopleTab==="ops"){
  L.ops=((typeof ensureAccountOps==="function")?ensureAccountOps().slice(0,50):[]);
  L.h+='<div class="card"><h3>操作记录</h3>'
   +(L.ops.length?'<table><tr><th>时间</th><th>人员</th><th>操作</th><th>详情</th></tr>'
     +L.ops.map(function(o){return "<tr><td>"+esc((o.date?o.date+" ":"")+(o.time||""))+"</td><td><b>"+esc(o.person||"")
       +"</b></td><td>"+esc(o.type||"")+"</td><td>"+esc(o.detail||"")+"</td></tr>"}).join("")+"</table>"
     :'<p class="muted">暂无操作记录</p>')+'</div>'}
 else if(peopleTab==="report")
  L.h+=repSectionHtml("staff","人员报表",["考勤报表","交班记录","操作日志"]);
 else if(peopleTab==="set")
  L.h+='<div class="card"><h3>人员设置</h3><div class="row">'
   +'<button class="btn big" data-act="people-tab" data-v="archive">员工档案与账号</button>'
   +'<button class="btn big" data-act="people-tab" data-v="roles">角色权限</button>'
   +'<button class="btn big" data-act="go" data-v="security">安全防护</button></div></div>';
 else L.h+=grpPeopleHtml(L.c,L.st);
return {__r:1,v:(L.h+"</div></div>")}
}
function vPeople(){var L={__this:this,__args:arguments};var __hs=[__fsc4759];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
