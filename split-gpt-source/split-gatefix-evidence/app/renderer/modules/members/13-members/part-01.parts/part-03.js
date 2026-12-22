function memberReportHtml(){
 var d=memberReportData();
 function kpi(l,v,s){return '<div class="card"><div class="l">'+l+'</div><div class="v">'+v
  +'</div><div class="s">'+s+"</div></div>"}
 function sec(t){return '<h3 style="margin:24px 0 8px">'+t+"</h3>"}
 var h='<div class="card" id="memberReport" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员报表</h3>'
  +'<span class="muted">'+d.label+(d.level!=="全部"?" · "+esc(d.level):"")+'</span>'
  +'<span class="grow"></span>'
  +'<button class="btn" data-act="member-report-export">导出会员报表 Excel</button>'
  +'<button class="btn" data-act="member-report-print">打印会员报表</button></div>'
  +'<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap">'
  +[["today","今日"],["7","近7天"],["30","近30天"],["month","本月"],["all","全部"]]
   .map(function(r){return '<button class="chip'+(memRepRange===r[0]?" on":"")
    +'" data-act="memrep-range" data-id="'+r[0]+'">'+r[1]+"</button>"}).join("")
  +'<span style="width:14px"></span>'
  +["全部"].concat(memberLevelsSorted().map(function(l){return l.name}))
   .map(function(n){return '<button class="chip'+(memRepLevel===n?" on":"")
    +'" data-act="memrep-level" data-id="'+esc(n)+'">'+esc(n)+"</button>"}).join("")
  +"</div>"
  +'<div class="kpi" style="margin-top:16px">'
  +kpi("会员人数",d.ms.length+" 人",d.label+"新增 "+d.newN+" 人 · 升级 "+d.upgradeN+" 人")
  +kpi("储值余额合计",money(d.balTotal),"其中赠送 "+money(d.giftBal)+" · "+d.balPeople+" 人有余额")
  +kpi(d.label+"储值到账",money(d.rechargeAmt+d.giftAmt),
   "充值 "+d.rechargeN+" 笔 "+money(d.rechargeAmt)+" · 赠送 "+money(d.giftAmt))
  +kpi(d.label+"会员消费",money(d.spendAmt),
   d.bills.length+" 单 · 占全部营业额 "+(d.allAmt?(d.spendAmt/d.allAmt*100).toFixed(1):0)+"%")
  +kpi("积分余额合计",d.ptsTotal+" 分",d.ptsPeople+" 人有积分 · 未用券 "+d.unused+" 张")
  +kpi(d.label+"开卡费",money(d.cardFeeAmt),"开卡 "+d.cardFeeN+" 笔")
  +kpi("流失预警",d.churn30+" 人","30天未到店 · 60天 "+d.churn60+" 人 · 90天 "+d.churn90+" 人")
  +"</div>"
  +sec("储值报表 · "+d.label)
  +'<div class="info-grid">'
  +[["充值笔数",d.rechargeN+" 笔"],["充值金额",money(d.rechargeAmt)],
    ["赠送金额",money(d.giftAmt)],["储值消费",money(d.balSpend)],
    ["储值调整净额",money(d.balAdj)],["期末余额合计",money(d.balTotal)],
    ["赠送余额",money(d.giftBal)],["有余额人数",d.balPeople+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +sec("消费报表 · "+d.label)
  +'<div class="info-grid">'
  +[["会员订单",d.bills.length+" 单"],["会员消费额",money(d.spendAmt)],
    ["客单价",d.bills.length?money(d.spendAmt/d.bills.length):"—"],
    ["消费会员",d.spenders.length+" 人"],
    ["复购会员（2单以上）",d.repeatN+" 人"],
    ["复购率",d.spenders.length?(d.repeatN/d.spenders.length*100).toFixed(0)+"%":"—"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +(d.spenders.length?'<table style="margin-top:10px"><tr><th>消费排行</th><th>手机号</th><th>订单</th><th>消费额</th></tr>'
   +d.spenders.slice(0,10).map(function(x,i){
     return "<tr><td><b>"+(i+1)+". "+esc(x.name)+"</b></td><td class=\"rep-phone\">"+esc(x.phone||"")
      +"</td><td>"+x.n+' 单</td><td class="money">'+money(x.amt)+"</td></tr>"}).join("")
   +"</table>":'<p class="muted">'+d.label+'暂无会员消费</p>')
  +sec("积分报表 · "+d.label)
  +'<div class="info-grid">'
  +[["发放积分",d.ptsIn+" 分"],["消耗积分",d.ptsOut+" 分"],
    ["其中积分兑换",d.ptsExchange+" 分"],["其中积分抵扣",d.ptsDeduct+" 分"],
    ["净增积分",(d.ptsIn-d.ptsOut)+" 分"],["积分余额合计",d.ptsTotal+" 分"],
    ["有积分人数",d.ptsPeople+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +sec("等级报表")
  +'<table><tr><th>等级</th><th>人数</th><th>占比</th><th>累计消费</th><th>人均累计</th><th>储值余额</th><th>开卡费</th></tr>'
  +d.levels.map(function(l){
    return "<tr><td><b>"+esc(l.name)+"</b></td><td>"+l.n+" 人</td><td>"
     +l.pct.toFixed(1)+'%</td><td class="money">'+money(l.spent)
     +'</td><td class="money">'+money(l.avg)+'</td><td class="money">'
     +money(l.bal)+'</td><td class="money">'+money(l.cardFee||0)+"</td></tr>"}).join("")
  +"</table>"
  +'<p class="muted">'+d.label+"升级 "+d.upgradeN+" 人 · 新增会员 "+d.newN+" 人</p>"
  +sec("生日报表")
  +'<p>本月生日 <b>'+d.birthMonth.length+'</b> 人 · 未来30天生日 <b>'+d.in30.length+"</b> 人</p>"
  +(d.in30.length?'<table><tr><th>会员</th><th>生日</th><th>等级</th><th>余额</th><th>积分</th></tr>'
   +d.in30.slice(0,15).map(function(m){
     return "<tr><td><b>"+esc(m.name)+"</b></td><td>"+esc((m.birthday||"").slice(5))
      +"</td><td>"+esc(m.level)+'</td><td class="money">'+money(m.balance||0)
      +"</td><td>"+(m.points||0)+" 分</td></tr>"}).join("")+"</table>"
   :'<p class="muted">未来30天暂无会员生日</p>')
  +sec("流失报表")
  +'<div class="info-grid">'
  +[["30天未到店",d.churn30+" 人"],["60天未到店",d.churn60+" 人"],
    ["90天未到店",d.churn90+" 人"],["从未消费",d.neverN+" 人"]]
   .map(function(x){return '<div><div class="l">'+x[0]+'</div><div class="v">'+x[1]+"</div></div>"}).join("")
  +"</div>"
  +(d.churn30?'<table style="margin-top:10px"><tr><th>会员</th><th>等级</th><th>上次到店</th><th>未到店</th><th>累计消费</th><th>余额</th></tr>'
   +d.churn.filter(function(x){return x.days>=30}).slice(0,15).map(function(x){
     return "<tr><td><b>"+esc(x.m.name)+"</b></td><td>"+esc(x.m.level)+"</td><td>"
      +esc(x.last||"—")+"</td><td>"+x.days+' 天</td><td class="money">'
      +money(x.m.totalSpent||0)+'</td><td class="money">'+money(x.m.balance||0)
      +"</td></tr>"}).join("")+"</table>"
   :'<p class="muted">暂无30天未到店的会员</p>')
  +sec("最近会员流水 · "+d.label)
  +(d.led.length?d.led.slice(0,15).map(function(x){
     return '<div class="mp-row"><div class="mp-main"><b>'+esc(x.type)+" · "+esc(x.name)
      +"</b><div class=\"muted\">"+esc(x.time)+(x.note?" · "+esc(x.note):"")
      +"</div></div>"
      +((x.amount||0)?'<span class="money">'+((x.amount>0)?"+":"")+money(x.amount)+"</span>":"")
      +((x.points||0)?'<span class="badge b-res">'+((x.points>0)?"+":"")+x.points+" 分</span>":"")
      +"</div>"}).join("")
   :'<p class="muted">'+d.label+"暂无会员流水</p>")
  +"</div>";
 return h}
function mpGroups(){ensureMemberCfg();if(!Array.isArray(S.memberRules.priceGroups))S.memberRules.priceGroups=[];return S.memberRules.priceGroups}
function mpGroupOf(m){if(!m||!m.mpGroupId)return null;return mpGroups().filter(function(g){return g.id===m.mpGroupId})[0]||null}
/* split-gpt: mpDishPrice 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function mpGroupOptions(sel){return '<option value="">不分组（逐道会员价）</option>'+mpGroups().map(function(g){
 return '<option value="'+esc(g.id)+'"'+(g.id===sel?" selected":"")+">"+esc(g.name)+" "+g.rate+"折</option>"}).join("")}
function mpgSelCount(){var n=document.querySelectorAll(".mpg-dish:checked").length;
 var c=document.getElementById("mpg-sel-count");if(c)c.textContent="已选 "+n+"/"+document.querySelectorAll(".mpg-dish").length+" 道"}
/* split-gpt: mpgDishFilter 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function memberPriceFilter(src){
 var q=((document.getElementById("mp-search")||{}).value||"").trim();
 var bc=document.getElementById("mp-cat"),fc=document.getElementById("mp-filter-cat");
 var cat=(src==="batch"?(bc||{}).value:(fc||{}).value)||"全部";
 if(bc)bc.value=cat;if(fc)fc.value=cat;window._mpCat=cat;
 var n=0,shown={};
 document.querySelectorAll("#memberPrice tr[data-mp-name]").forEach(function(tr){
  var ok=(cat==="全部"||tr.getAttribute("data-mp-cat")===cat)
   &&(!q||tr.getAttribute("data-mp-name").indexOf(q)>=0);
  tr.style.display=ok?"":"none";if(ok){n++;shown[tr.getAttribute("data-mp-cat")]=1}});
 var c=document.getElementById("mp-count");
 if(c)c.textContent="显示 "+n+" 道菜"}
function memberPriceHtml(){
 var cats=["全部"].concat(S.cats);
 var mpCat=(window._mpCat&&cats.indexOf(window._mpCat)>=0)?window._mpCat:"全部";
 var mpShown=S.dishes.filter(function(d){return mpCat==="全部"||d.cat===mpCat}).length;
 var h='<div class="card" id="memberPrice" style="border:1.5px solid var(--primary)">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员价设置</h3>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="member-price-save">保存会员价</button></div>'
  +'<div class="row" style="margin:6px 0 14px"><b>批量设置</b>'
  +'<select id="mp-cat" aria-label="批量分类" onchange="memberPriceFilter(\'batch\')">'+cats.map(function(c){
    return "<option"+(c===mpCat?" selected":"")+">"+esc(c)+"</option>"}).join("")+"</select>"
  +'<span>会员价 = 原价 ×</span><input id="mp-rate" type="number" step="0.1" value="9" style="width:90px"><span>折</span>'
  +'<button class="btn" data-act="member-price-batch">批量生成</button></div>'
  +'<p class="muted" style="margin:0 0 10px">批量按分类打折生成，或下面搜菜逐道填会员价。</p>'
  +(function(){var gs=mpGroups();var pv=window._mpPreviewGroup||"";
    return '<div style="border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 12px">'
    +'<div class="row"><b style="font-size:17px">会员价分组</b><span class="muted">每组一个名字一个折扣，会员选了组结账按组折扣算</span></div>'
    +(gs.length?gs.map(function(g){var cnt=S.members.filter(function(m){return m.mpGroupId===g.id}).length;
      return '<div class="row" style="margin-top:10px;flex-wrap:wrap"><input id="mpg-name-'+g.id+'" value="'+esc(g.name)+'" style="width:170px" aria-label="分组名字">'
      +'<input id="mpg-rate-'+g.id+'" type="number" step="0.1" min="0.1" max="9.9" value="'+g.rate+'" style="width:90px" aria-label="分组折扣"><span>折</span>'
      +'<span class="muted">'+cnt+' 个会员</span>'
      +'<button class="btn" data-act="mp-group-save" data-id="'+g.id+'">保存</button>'
      +'<button class="btn" data-act="mp-group-preview" data-id="'+g.id+'">看这组菜价</button>'
      +'<button class="btn" data-act="mp-group-dishes" data-id="'+g.id+'">选打折菜（'+(Array.isArray(g.dishIds)?g.dishIds.length:S.dishes.length)+'/'+S.dishes.length+'）</button>'
      +'<button class="btn" data-act="mp-group-copy" data-id="'+g.id+'">复制分组</button>'
      +'<button class="btn red" data-act="mp-group-del" data-id="'+g.id+'">删除</button></div>'}).join("")
     :'<p class="muted" style="margin:8px 0 0">还没有分组，如老客户组 8 折、员工组 7 折。</p>')
    +(function(){var eg=gs.filter(function(g){return g.id===window._mpEditGroup})[0];if(!eg)return "";
      var sel=Array.isArray(eg.dishIds)?eg.dishIds:S.dishes.map(function(d){return d.id});
      return '<div style="border:1.5px solid #c9a45c;border-radius:12px;padding:12px 14px;margin-top:12px;background:#fffaf0">'
      +'<div class="row" style="flex-wrap:wrap"><b>'+esc(eg.name)+' '+eg.rate+'折 · 选打折菜</b>'
      +'<span class="muted" id="mpg-sel-count">已选 '+sel.length+'/'+S.dishes.length+' 道</span><span class="grow"></span>'
      +'<button class="btn" data-act="mpg-all">全部菜全选</button>'
      +'<button class="btn" data-act="mpg-invert">反选</button>'
      +'<button class="btn" data-act="mpg-none">清空</button>'
      +'<button class="btn pri" data-act="mpg-dishes-save" data-id="'+eg.id+'">保存勾选</button></div>'
      +'<div class="row" style="margin-top:10px;flex-wrap:wrap"><input id="mpg-search" placeholder="搜菜名批量勾" style="width:220px" oninput="mpgDishFilter()">'
      +'<button class="btn" data-act="mpg-search-check">搜到的全勾上</button>'
      +S.cats.map(function(cat){return '<span><button class="mini" data-act="mpg-cat-all" data-v="'+esc(cat)+'">全选'+esc(cat)+'</button>'
        +'<button class="mini" data-act="mpg-cat-none" data-v="'+esc(cat)+'">取消'+esc(cat)+'</button></span>'}).join("")
      +'</div><div id="mpg-dish-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px;margin-top:12px;max-height:340px;overflow:auto">'
      +S.dishes.map(function(d){return '<label data-mpg-name="'+esc(d.name)+'" data-mpg-cat="'+esc(d.cat)+'" style="display:flex;gap:8px;align-items:center;padding:7px 9px;border:1px solid var(--line);border-radius:9px;background:#fff">'
        +'<input type="checkbox" class="mpg-dish" value="'+d.id+'"'+(sel.indexOf(d.id)>=0?" checked":"")+' onchange="mpgSelCount()" style="width:20px;height:20px">'
        +'<span><b>'+esc(d.name)+'</b> <span class="muted">'+esc(d.cat)+' '+money(d.price)+'</span></span></label>'}).join("")
      +'</div></div>'})()
    +'<div class="row" style="margin-top:12px;flex-wrap:wrap"><input id="mpg-new-name" placeholder="新分组名字，如 老客户组" style="width:200px">'
    +'<input id="mpg-new-rate" type="number" step="0.1" min="0.1" max="9.9" placeholder="折扣，如 8" style="width:120px"><span>折</span>'
    +'<button class="btn pri" data-act="mp-group-add">新建分组</button></div></div>'})()
  +(window._mpMsg?'<div id="mp-msg" style="margin:0 0 12px;padding:12px 14px;border:2px solid #c9a45c;border-radius:10px;background:#fff3cf;color:#3a2a08;font-weight:700">'
   +esc(window._mpMsg)+"</div>":"")
  +'<div class="row" style="margin:0 0 12px;flex-wrap:wrap">'
  +'<input id="mp-search" placeholder="搜菜名" aria-label="搜菜名" oninput="memberPriceFilter()" style="width:240px">'
  +'<select id="mp-filter-cat" aria-label="分类筛选" onchange="memberPriceFilter()">'
  +cats.map(function(c){return "<option>"+esc(c)+"</option>"}).join("")+"</select>"
  +'<span class="muted" id="mp-count">显示 '+S.dishes.length+' 道菜</span></div>'
  +'<table><tr><th>菜名</th><th>分类</th><th>原价</th><th>会员价</th><th>会员省</th>'
  +(window._mpPreviewGroup?'<th>'+esc((mpGroups().filter(function(g){return g.id===window._mpPreviewGroup})[0]||{}).name||"分组")+'价</th>':"")+'</tr>'
  +(function(){var order=S.cats.slice();
    S.dishes.forEach(function(d){if(order.indexOf(d.cat)<0)order.push(d.cat)});
    return order.map(function(cat){
     var list=S.dishes.filter(function(d){return d.cat===cat});
     if(!list.length)return "";
     var gshow=(mpCat==="全部"||mpCat===cat);
     return list.map(function(d){var _chg=window._mpChanged&&window._mpChanged[d.id];
       var st=(_chg?"background:#ffe9b0;color:#d92d20;font-weight:800;":"")+(gshow?"":"display:none");
       return '<tr data-mp-name="'+esc(d.name)+'" data-mp-cat="'+esc(d.cat)+'"'
        +(st?' style="'+st+'"':"")+'><td>'+esc(d.name)+"</td><td>"+esc(d.cat)+"</td><td>"
        +money(d.price)+(d.weighed?"/"+esc(d.unit||"斤"):"")+"</td><td>"
        +'<input id="mprice-'+d.id+'" type="number" step="0.1" min="0" value="'+d.member
        +'" style="width:120px'+(_chg?";color:#d92d20;font-weight:800":"")+'" aria-label="'+esc(d.name)+'会员价"></td><td>'
        +(d.price>d.member?money(d.price-d.member):"—")+"</td>"
        +(window._mpPreviewGroup?(function(){var g=mpGroups().filter(function(x){return x.id===window._mpPreviewGroup})[0];
           return "<td>"+(g&&(!Array.isArray(g.dishIds)||g.dishIds.indexOf(d.id)>=0)?money(Math.round(d.price*g.rate*10)/100):"—")+"</td>"})():"")
        +"</tr>"}).join("")}).join("")})()
  +"</table></div>";
 return h;
}
var memDetailTx="全部";
