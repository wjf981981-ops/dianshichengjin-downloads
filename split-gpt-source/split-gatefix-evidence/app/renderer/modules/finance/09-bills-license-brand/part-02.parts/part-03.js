function applyBrand(){
 var b=S.brand||{};
 if(document.body){document.body.setAttribute("data-text-tpl",b.textTpl||"none");
  document.body.setAttribute("data-text-anim",b.textAnim||"none");
  document.body.classList.toggle("tt-anim-on",!!b.textAnim&&b.textAnim!=="none")}
 document.documentElement.style.setProperty("--tt-scale",String(Math.max(50,Math.min(200,+b.textTplSize||100))/100));
 document.documentElement.style.setProperty("--tt-store-base",(Math.max(18,Math.min(40,+b.nameSize||27)))+"px");
 document.documentElement.style.setProperty("--brand-font",
  BRAND_FONTS[b.font]||BRAND_FONTS.serif);
 ensureCustomText();
 renderLoginChip();
 var jf=$("#joinFab");
 if(jf){var jsvg=jf.querySelector("svg");
  jf.textContent="";if(jsvg)jf.appendChild(jsvg);
  jf.appendChild(document.createTextNode(btnLabel("joinMember")));
  jf.setAttribute("aria-label",btnLabel("joinMember"))}
 var sb=S.sysBrand||{name:"点食成金",sub:"收银点餐系统"};
 document.title=(sb.name||"点食成金")+(sb.sub||"收银点餐系统");
 /* 左上角原样：点食成金(黑色)与商家名并列一行，不显示商户号；登录人在旁边 */
 var seal=$("#sbSeal");if(seal)seal.textContent=brandSealChar(sb.name);
 var bn=$("#sysBrandName");if(bn)bn.textContent=sb.name||"点食成金";
 var ms=(typeof merchantLoggedStore==="function")?merchantLoggedStore():null;
 if(!ms&&S.storeAccounts)ms=S.storeAccounts.filter(function(x){
  return x.id===S.currentStoreId})[0]||S.storeAccounts[0]||null;
 var sn=$("#storeName");
 if(sn){sn.textContent=(ms&&ms.storeName)||(S.brand&&S.brand.name)||S.store.name||"";
  sn.style.fontFamily=BRAND_FONTS[b.font]||"";
  sn.style.fontSize=b.nameSize?(Math.max(18,Math.min(40,+b.nameSize||27))+"px"):"";
  if(b.nameColor){sn.style.background="none";sn.style.color=b.nameColor;
   sn.style.webkitTextFillColor=b.nameColor}
  else{sn.style.background="";sn.style.color="";sn.style.webkitTextFillColor=""}}
 var bp=$("#br-preview-name");
 if(bp){bp.style.fontFamily=BRAND_FONTS[b.font]||"";
  bp.style.fontSize=b.nameSize?(Math.max(18,Math.min(40,+b.nameSize||27))+"px"):"";
  bp.style.color=b.nameColor||""}
}
/* 客户集团管理账号：连锁客户自己的总部账号，只管旗下门店，看不到别的商家 */
function currentGroup(){
 if(!S.account||S.account.role!=="group")return null;
 return S.groups.filter(function(g){return g.id===S.account.groupId})[0]||null}
function groupStores(g){g=g||currentGroup();if(!g)return[];
 return S.storeAccounts.filter(function(x){return x.groupId===g.id})}

function closeStoreAcct(x){x.status="disabled";x.disableAt=today();log("停用门店账号",x.storeName)}
function openStoreAcct(x){x.status="active";x.disableAt="";
 if(!x.license&&!x.licRequired&&x.expire&&x.expire<today()){var dd=new Date();dd.setFullYear(dd.getFullYear()+1);x.expire=dateStr(dd)}
 log("恢复开通门店",x.storeName)}

function bossStatus(){
 var b=S.bossAI;
 if(!b.chargeOn)return{state:"free",daysLeft:0};
 if(b.unlocked)return{state:"unlocked",daysLeft:0};
 if(b.trialStart){
  var used=Math.floor((Date.now()-new Date(b.trialStart+"T00:00:00").getTime())/86400000);
  var left=b.trialDays-used;
  if(left>0)return{state:"trial",daysLeft:left}}
 return{state:"locked",daysLeft:0}}
function dateStr(d){return fmtLocalDate(d)}
function daysAgo(n){var d=new Date(bizToday()+"T12:00:00");d.setDate(d.getDate()-n);return dateStr(d)}
function bossAnalysis(){
 var cur=S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(anaRange-1)});
 var prev=S.bills.filter(function(b){return !b.voided&&billBizDate(b)>=daysAgo(anaRange*2-1)&&billBizDate(b)<daysAgo(anaRange-1)});
 function sum(list,f){return list.reduce(function(s,x){return s+f(x)},0)}
 var rev=sum(cur,function(b){return b.paid}),prevRev=sum(prev,function(b){return b.paid});
 var dishMap={},itemRev=0,itemCost=0;
 cur.forEach(function(b){b.items.forEach(function(i){
  if(i.status==="returned"||isGiftItem(i))return;
  var d=dishById(i.dishId)||S.dishes.filter(function(x){return x.name===i.name})[0];
  var cost=(d&&d.cost!=null?d.cost:i.price*0.35)*(i.weight?i.weight*i.qty:i.qty);
  itemRev+=i.price*i.qty;itemCost+=cost;
  var key=d?d.name:i.name;
  if(!dishMap[key])dishMap[key]={name:key,qty:0,rev:0,cost:0,price:d?d.price:i.price};
  dishMap[key].qty+=i.qty;dishMap[key].rev+=i.price*i.qty;dishMap[key].cost+=cost})});
 var dishes=Object.keys(dishMap).map(function(k){var x=dishMap[k];
  x.margin=x.rev?((x.rev-x.cost)/x.rev*100):0;return x})
  .sort(function(a,b){return b.rev-a.rev});
 var hours={};cur.forEach(function(b){var hh=b.time.slice(0,2);
  if(!hours[hh])hours[hh]={n:0,rev:0};hours[hh].n++;hours[hh].rev+=b.paid});
 var hourList=Object.keys(hours).sort().map(function(h){return{h:h,n:hours[h].n,rev:hours[h].rev}});
 var peak=hourList.slice().sort(function(a,b){return b.n-a.n})[0];
 var memberBills={};cur.forEach(function(b){if(b.memberPhone)
  memberBills[b.memberPhone]=(memberBills[b.memberPhone]||0)+1});
 var memberPhones=Object.keys(memberBills);
 var repeat=memberPhones.filter(function(p){return memberBills[p]>=2}).length;
 var lowStock=S.inventory.filter(function(i){return i.qty<=i.warn});
 var lossItems=S.inventory.filter(function(i){return (i.loss||0)>0})
  .map(function(i){return{name:i.name,loss:i.loss,unit:i.unit,
   rate:(i.qty+i.loss)?(i.loss/(i.qty+i.loss)*100):0}})
  .sort(function(a,b){return b.rate-a.rate});
 var voided=S.bills.filter(function(b){return b.voided&&billBizDate(b)>=daysAgo(anaRange-1)}).length;
 var trend=[],tn=Math.min(anaRange,14);
 for(var i=tn-1;i>=0;i--){var ds=daysAgo(i);
  trend.push({d:ds.slice(5),rev:sum(S.bills.filter(function(b){
   return !b.voided&&billBizDate(b)===ds}),function(b){return b.paid})})}
 return{cur:cur,rev:rev,prevRev:prevRev,
  change:prevRev?((rev-prevRev)/prevRev*100):(rev?100:0),
  orders:cur.length,avg:cur.length?rev/cur.length:0,
  margin:itemRev?((itemRev-itemCost)/itemRev*100):0,
  profit:itemRev-itemCost,dishes:dishes,hourList:hourList,peak:peak,
  memberCount:S.members.length,
  newMembers:S.members.filter(function(m){return m.joinedAt&&m.joinedAt>=daysAgo(anaRange-1)}).length,
  repeatRate:memberPhones.length?(repeat/memberPhones.length*100):0,
  memberBills:sum(cur,function(b){return b.memberPhone?1:0}),
  lowStock:lowStock,lossItems:lossItems,voided:voided,trend:trend,
  discountBills:cur.filter(function(b){return b.discount<90}).length}}
function bossWarnings(a){
 var w=[];
 if(a.prevRev&&a.change<=-20)w.push(["高","营收下降 "+Math.abs(a.change).toFixed(1)+ "%"]);
 if(a.orders&&a.margin<50)w.push(["高","综合毛利率 "+a.margin.toFixed(1)+ "%"]);
 if(a.lowStock.length)w.push(["中","低库存："+a.lowStock.map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、")]);
 var sold=S.dishes.filter(function(d){return d.soldout});
 if(sold.length)w.push(["中","已沽清 "+sold.length+" 道菜："+sold.map(function(d){return d.name}).join("、")]);
 if(a.lossItems.length&&a.lossItems[0].rate>=10)w.push(["中",a.lossItems[0].name+"损耗率 "+a.lossItems[0].rate.toFixed(1)+ "%"]);
 if(a.voided)w.push(["中","退单 "+a.voided+ " 单"]);
 if(a.discountBills>=3)w.push(["低","大折扣单 "+a.discountBills+ " 单"]);
 var failed=(S.printQueue||[]).filter(function(j){return j.status==="failed"}).length;
 if(failed)w.push(["高","打印队列 "+failed+ " 单待补打"]);
 if(a.memberCount&&a.repeatRate<20&&a.memberBills>=5)w.push(["低","会员复购率 "+a.repeatRate.toFixed(0)+ "%"]);
 if(!w.length)w.push(["低","暂无异常"]);
 return w}
function bossAdviceRows(a){
 var rows=[],rangeTxt=anaRange===1?"今日":anaRange===365?"全部":"近"+anaRange+"天";
 if(a.orders)rows.push(["营收",rangeTxt+"营收 "+money(a.rev)+" · "+a.orders+" 单 · 客单 "+money(a.avg)+(a.prevRev?" · 较上期 "+(a.change>=0?"涨 ":"跌 ")+Math.abs(a.change).toFixed(1)+"%":""),
   a.change<=-10?"查低峰引流和退单折扣":"保持出品速度，盯客单变化","reports","看报表"]);
 else rows.push(["营收",rangeTxt+"暂无结账单 · 桌台 "+S.tables.length+" 张 · 菜品 "+S.dishes.length+" 道",
   "先开台点菜结账，营收建议按真账单生成","biz","去营业"]);
 var top=a.dishes[0];
 if(top)rows.push(["热销",top.name+" 卖 "+top.qty+" 份 · 营收 "+money(top.rev)+" · 毛利率 "+top.margin.toFixed(0)+"%",
   "备足原料，放菜单前面主推","store","看菜品"]);
 var soldNames={};a.dishes.forEach(function(d){soldNames[d.name]=1});
 var slow=S.dishes.filter(function(d){return !soldNames[d.name]&&!d.soldout});
 if(a.orders&&slow.length)rows.push(["滞销",rangeTxt+"没卖出 "+slow.length+" 道："+slow.slice(0,3).map(function(d){return d.name}).join("、"),
   "做套餐搭配或下架换新菜","marketing","做活动"]);
 var lowM=a.dishes.filter(function(d){return d.margin<55})[0];
 if(lowM)rows.push(["毛利",lowM.name+" 毛利率 "+lowM.margin.toFixed(0)+"% · 卖 "+lowM.qty+" 份",
   "核成本卡，调价或换配料","store","核成本"]);
 var bal=S.members.reduce(function(x,m){return x+(+m.balance||0)},0);
 var rech=allMemberLedger().filter(function(x){return x.time&&x.time.slice(0,10)>=daysAgo(anaRange-1)&&/储值|充值/.test(x.type||"")&&(+x.amount||0)>0})
   .reduce(function(x,y){return x+(+y.amount||0)},0);
 rows.push(["会员","会员 "+a.memberCount+" 人 · 新增 "+a.newMembers+" 人 · 余额合计 "+money(bal)+(rech?" · "+rangeTxt+"储值 "+money(rech):"")+(a.memberBills?" · 复购率 "+a.repeatRate.toFixed(0)+"%":""),
   a.memberCount?(a.repeatRate<20&&a.memberBills>=5?"做会员日或发券拉复购":"盯储值消耗和生日会员"):"结账时引导办会员","members","看会员"]);
 var over=S.inventory.filter(function(i){return i.warn>0&&i.qty>=i.warn*5});
 if(a.lowStock.length)rows.push(["库存","低库存 "+a.lowStock.length+" 项："+a.lowStock.slice(0,3).map(function(i){return i.name+"剩"+i.qty+i.unit}).join("、"),
   "按高峰销量补货，别等沽清","stock","去补货"]);
 else if(over.length)rows.push(["库存","积压 "+over.length+" 项："+over.slice(0,3).map(function(i){return i.name+i.qty+i.unit}).join("、"),
   "暂停进货，先推对应菜品消耗","stock","看库存"]);
 else if(S.inventory.length)rows.push(["库存","库存 "+S.inventory.length+" 项 · 无低库存预警",
   "按热销菜日均量备货","stock","看库存"]);
 var todayRes=S.reservations.filter(function(r){return r.date===localToday()&&r.status!=="已取消"});
 var resPeople=todayRes.reduce(function(x,r){return x+(+r.people||0)},0);
 var busy=S.tables.filter(function(t){return t.status==="busy"}).length;
 rows.push(["预订","今日预订 "+todayRes.length+" 单 · "+resPeople+" 人 · 营业中桌台 "+busy+"/"+S.tables.length+" 张",
   todayRes.length?"提前核餐，留桌别撞单":"低峰推预订套餐拉上座","reserve","看预订"]);
 if(a.peak){var quiet=a.hourList.filter(function(x){return x.n<=Math.max(1,a.peak.n*0.3)});
  rows.push(["时段","高峰 "+a.peak.h+":00 · "+a.peak.n+" 单"+(quiet.length?" · 低峰 "+quiet.slice(0,3).map(function(x){return x.h+":00"}).join("、"):""),
   quiet.length?"低峰做时段活动，高峰加人手":"高峰时段加人手保出餐","marketing","做活动"])}
 return rows.slice(0,8)}
function bossAdviceHtml(a){
 return '<div class="card" id="bossAdvice"><h3>AI 经营建议</h3>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px">'
  +bossAdviceRows(a).map(function(r){
   return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px">'
    +'<div class="row" style="gap:8px;align-items:center"><span class="badge b-res">'+esc(r[0])+'</span><b style="flex:1">'+esc(r[1])+'</b></div>'
    +'<div class="row" style="gap:8px;align-items:center;margin-top:8px"><span style="flex:1">'+esc(r[2])+'</span>'
    +'<button class="btn" data-act="go" data-v="'+r[3]+'">'+esc(r[4])+'</button></div></div>'}).join("")
  +"</div></div>"}
