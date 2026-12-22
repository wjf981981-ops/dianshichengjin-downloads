function __fsc315(L){
if(L.sub==="ABC菜单工程"||L.sub==="常点菜"||L.sub==="菜单汰换"){
   L.dsx=(repDishAgg(L.cur));
   L.totX=(L.dsx.reduce(function(a,d){return a+d.rev},0));
   if(L.sub==="常点菜"){
    L.hot=(L.dsx.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev}).slice(0,20));
    return {__r:1,v:({cols:["排名","菜品","分类","销量","销售额","占比"],
     rows:L.hot.map(function(d,i){return [i+1,d.name,d.cat,d.qty,d.rev,L.totX?d.rev/L.totX*100:0]}),
     total:["合计","","",L.hot.reduce(function(a,d){return a+d.qty},0),
      L.hot.reduce(function(a,d){return a+d.rev},0),
      L.totX?L.hot.reduce(function(a,d){return a+d.rev},0)/L.totX*100:0],
     note:"按所选日期范围销量前20。"})}}
   if(L.sub==="ABC菜单工程"){
    L.abc=(L.dsx.slice().sort(function(a,b){return b.rev-a.rev}));L.accX=(0);
    return {__r:1,v:({cols:["菜品","分类","销量","销售额","占比","累计占比","ABC","毛利率","建议"],
     rows:L.abc.map(function(d){var beforeX=L.totX?L.accX/L.totX*100:100;L.accX+=d.rev;
      var cum=L.totX?L.accX/L.totX*100:0;
      var lv=beforeX<70?"A":beforeX<90?"B":"C";
      return [d.name,d.cat,d.qty,d.rev,L.totX?d.rev/L.totX*100:0,cum,lv,
       d.rev?(d.rev-d.cost)/d.rev*100:0,
       lv==="A"?"主推":lv==="B"?"保留":"观察/汰换"]}),
     total:["合计","",L.abc.reduce(function(a,d){return a+d.qty},0),L.totX,L.totX?100:0,"","","",""],
     note:"按销售额累计占比分级：累计前70%为A、70%–90%为B、其余为C。"})}}
   L.soldX=({});L.dsx.forEach(function(d){L.soldX[d.name]=d});
   L.allX=((S.dishes||[]).map(function(d){
     return L.soldX[d.name]||{name:d.name,cat:d.cat||"其他",qty:0,rev:0,cost:0}}));
   L.dsx.forEach(function(d){if(!L.allX.some(function(x){return x.name===d.name}))L.allX.push(d)});
   L.allX.sort(function(a,b){return b.qty-a.qty||b.rev-a.rev});
   L.thirdX=(Math.max(1,Math.ceil(L.allX.length/3)));
   return {__r:1,v:({cols:["菜品","分类","销量","销售额","毛利率","建议"],
    rows:L.allX.map(function(d,i){
     return [d.name,d.cat,d.qty,d.rev,d.rev?(d.rev-d.cost)/d.rev*100:0,
      !d.qty?"零销量·考虑淘汰/改配方":
      i<L.thirdX?"引流/主推":
      i>=L.allX.length-L.thirdX?"考虑淘汰/改配方":"保留"]}),
    total:["合计","",L.allX.reduce(function(a,d){return a+d.qty},0),L.totX,"",""],
    note:"按所选日期范围销量排行，含零销量菜品；查近30天请选近30天。"})}}
}
function __fsc316(L){
if(L.sub==="菜品排行"||L.sub==="分类销售"||L.sub==="滞销菜品"){
   L.ds=(repDishAgg(L.cur));
   if(L.sub==="分类销售"){
    L.m=({});L.ds.forEach(function(d){
     if(!L.m[d.cat])L.m[d.cat]={qty:0,rev:0,cost:0};
     L.m[d.cat].qty+=d.qty;L.m[d.cat].rev+=d.rev;L.m[d.cat].cost+=d.cost});
    L.tot=(L.ds.reduce(function(a,d){return a+d.rev},0));
    L.rows=(Object.keys(L.m).map(function(k){
     return [k,L.m[k].qty,L.m[k].rev,L.tot?L.m[k].rev/L.tot*100:0,L.m[k].cost,
      L.m[k].rev?(L.m[k].rev-L.m[k].cost)/L.m[k].rev*100:0]})
     .sort(function(a,b){return b[2]-a[2]}));
    return {__r:1,v:({cols:["分类","销量","销售额","占比","成本金额","毛利率"],
     rows:L.rows,total:["合计",L.rows.reduce(function(a,r){
       return a+r[1]},0),L.tot,L.tot?100:0,L.rows.reduce(function(a,r){
       return a+r[4]},0),L.tot?(L.tot-L.rows.reduce(function(a,r){return a+r[4]},0))/L.tot*100:0]})}}
   L.soldNames=({});L.ds.forEach(function(d){L.soldNames[d.name]=1});
   L.list=(L.sub==="滞销菜品"
    ?L.ds.slice().sort(function(a,b){return a.qty-b.qty||a.rev-b.rev})
    :L.ds.slice().sort(function(a,b){return b.qty-a.qty||b.rev-a.rev}));
   L.tot2=(L.ds.reduce(function(a,d){return a+d.rev},0));
   L.rows=(L.list.map(function(d,i){
    return [i+1,d.name,d.cat,d.qty,d.rev,L.tot2?d.rev/L.tot2*100:0,
     d.cost,d.rev?(d.rev-d.cost)/d.rev*100:0]}));
   return {__r:1,v:({cols:["排名","菜品","分类","销量","销售额","占比","成本金额","毛利率"],
    rows:L.rows,total:["合计","","",L.rows.reduce(function(a,r){
      return a+r[3]},0),L.tot2,L.tot2?100:0,L.rows.reduce(function(a,r){
      return a+r[6]},0),L.tot2?(L.tot2-L.rows.reduce(function(a,r){return a+r[6]},0))/L.tot2*100:0],
    note:L.sub==="滞销菜品"?"零销量 "
     +S.dishes.filter(function(d){return !L.soldNames[d.name]}).length
     +" 道："+S.dishes.filter(function(d){return !L.soldNames[d.name]})
      .slice(0,12).map(function(d){return d.name}).join("、"):""})}}
if(L.sub==="渠道占比"){
   ensureDelivery();
   L.dl=(S.delivery.orders.filter(function(o){
    return repInRange(o.date)
     &&["制作中","待取餐","配送中","已送达"].indexOf(o.status)>=0}));
   L.dine=(L.cur.filter(function(b){return (b.ctx||"table")!=="fast"}));
   L.fast=(L.cur.filter(function(b){return b.ctx==="fast"}));
   L.rows=([["堂食",L.dine.length,L.dine.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["快餐/自提",L.fast.length,L.fast.reduce(function(a,b){
      return a+(b.paid||0)},0)],
    ["外卖",L.dl.length,L.dl.reduce(function(a,o){
      return a+dlOrderTotal(o)},0)]]);
   L.tot=(L.rows.reduce(function(a,r){return a+r[2]},0));
   L.rows=L.rows.map(function(r){
    return [r[0],r[1],r[2],L.tot?r[2]/L.tot*100:0,r[1]?r[2]/r[1]:0]});
   return {__r:1,v:({cols:["渠道","订单数","金额","占比","客单价"],rows:L.rows,
    total:["合计",L.rows.reduce(function(a,r){return a+r[1]},0),L.tot,L.tot?100:0,(function(){var n=L.rows.reduce(function(a,r){return a+r[1]},0);return n?L.tot/n:0})()],
    note:"外卖与账单分开合计"})}}
return {__r:1,v:({cols:["项目","数值"],rows:[],total:null})}
}
function repBizTable(sub,R){var L={__this:this,__args:arguments};L.sub=sub;L.R=R;var __hs=[__fsc295,__fsc296,__fsc297,__fsc298,__fsc299,__fsc300,__fsc301,__fsc302,__fsc303,__fsc304,__fsc305,__fsc306,__fsc307,__fsc308,__fsc309,__fsc310,__fsc311,__fsc312,__fsc313,__fsc314,__fsc315,__fsc316];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* func-split: merged into earlier part */
/* func-split: merged into earlier part */
