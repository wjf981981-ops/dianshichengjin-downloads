function impAnalyze(){
 var imp=window._imp,kind=imp.kind,map=imp.mapping;
 var items=[],seen={},seenCard={},seenPhone={};
 var existing={},existingCard={};
 if(kind==="member")S.members.forEach(function(m){
  if(m.phone&&!existing[m.phone])existing[m.phone]=m;
  if(m.cardNo)existingCard[String(m.cardNo).trim()]=m});
 if(kind==="dish")S.dishes.forEach(function(d){existing[d.name]=d});
 if(kind==="stock"){ensureStockCfg();
  S.inventory.forEach(function(i){existing[i.name]=i})}
 imp.rows.forEach(function(row,i){
  var d={};
  IMP_DEFS[kind].fields.forEach(function(f){d[f[0]]=impVal(row,map,f[0])});
  var it={rowNo:i+2,data:d,status:"new",reason:""};
  if(impIsExampleRow(kind,d)){it.status="invalid";
   it.reason="模板示例行，不导入（改成自己的数据再导入）"}
  else if(kind==="member"){
   d.phone=d.phone.replace(/[\s\-]/g,"").replace(/^\+?86(?=1\d{10}$)/,"");
   d.cardNo=String(d.cardNo||"").trim();
   var reqMiss=IMP_DEFS.member.fields.filter(function(f){
     return f[0]!=="phone"&&f[0]!=="cardNo"
      &&memberImportTpl().required[f[0]]&&memberImportTpl().on[f[0]]
      &&!String(d[f[0]]||"").trim()}).map(function(f){return f[1]});
   if(!d.phone&&!d.cardNo){it.status="invalid";
    it.reason="手机号和会员卡号至少填一项（红色标注），两项都空不能导入"}
   else if(reqMiss.length){it.status="invalid";
    it.reason="必填未填："+reqMiss.join("、")}
   else if(d.phone&&!/^1[3-9]\d{9}$/.test(d.phone)){it.status="invalid";
    it.reason="手机号不对（要 11 位手机号）"}
   else if(d.cardNo&&seenCard[d.cardNo]){it.status="dup";
    it.reason="文件内重复卡号 "+d.cardNo}
   else if(d.cardNo&&existingCard[d.cardNo]){it.status="dup";
    it.reason="卡号 "+d.cardNo+" 已是会员（"+existingCard[d.cardNo].name+"）"}
   else if(!d.cardNo&&seenPhone[d.phone]){it.status="dup";
    it.reason="文件内重复手机号（没卡号分不清，给他加个卡号就能分开导入）"}
   else if(!d.cardNo&&existing[d.phone]){it.status="dup";
    it.reason="已是会员（同手机号没填卡号；填不同卡号可作为另一个会员导入）"}
   else if(d.cardNo&&d.phone&&(seenPhone[d.phone]||existing[d.phone])){
    it.reason="同手机号不同卡号 "+d.cardNo+"，按两个会员导入，余额积分各记各的"}
   else if(d.cardNo&&!d.phone){
    it.reason="只填卡号，按实体卡会员导入（无手机号）"}
   if(d.cardNo)seenCard[d.cardNo]=1;
   if(d.phone)seenPhone[d.phone]=1}
  else if(kind==="dish"){
   if(!d.name){it.status="invalid";it.reason="没填菜名"}
   else if(d.price!==""&&validPrice(impNum(d.price))==null){
    it.status="invalid";it.reason="价格不对（0–999999.99）"}
   else if(seen[d.name]){it.status="dup";it.reason="文件内同名菜品"}
   else if(existing[d.name]){it.status="dup";it.reason="已有同名菜品"}
   seen[d.name]=1}
  else if(kind==="memberCoupon"||kind==="couponPhones"){
   ensureMemberCfg();ensureMarketingCfg();
   d.phone=couponImpNormPhone(d.phone);
   d.cardNo=String(d.cardNo||"").trim();
   var found=couponImpFindMember(d),mem=found.mem;
   var cnt=parseInt(d.count,10);
   if(found.error){it.status="invalid";it.reason=found.error}
   else if(kind==="memberCoupon"&&!String(d.name||"").trim()){
    it.status="invalid";it.reason="没填优惠券名称"}
   else if(d.count!=null&&String(d.count).trim()!==""
    &&(isNaN(cnt)||cnt<1||cnt>100)){it.status="invalid";
    it.reason="张数不对（1-100）"}
   else if(kind==="couponPhones"){
    var tpl0=S.coupons.filter(function(c){
     return c.id===imp.couponId})[0];
    if(!tpl0){it.status="invalid";it.reason="先选已有优惠券"}
    else if(!tpl0.on){it.status="invalid";
     it.reason="这张券已关闭，先启用再发"}
    else if(seen[mem.id]){it.status="dup";
     it.reason="文件内重复会员（同一手机号/卡号）"}
    else if((mem.coupons||[]).some(function(c){
      return !c.used&&c.tplId===tpl0.id})){it.status="dup";
     it.reason="已有此券未用，重复导入"}
    seen[mem.id]=1}
   else{
    var parsed=couponImpParse(d);
    var existTpl=couponImpFindTpl(String(d.name).trim(),parsed);
    if(parsed.type&&COUPON_IMP_TYPES.indexOf(parsed.type)<0){
     it.status="invalid";
     it.reason="类型不对（满减券/折扣券/菜品券/代金券/兑换券）"}
    else if(parsed.expireAt&&!/^\d{4}-\d{2}-\d{2}$/.test(parsed.expireAt)){
     it.status="invalid";it.reason="有效期至格式不对（年-月-日）"}
    else if(parsed.expireAt&&parsed.expireAt<localToday()){
     it.status="invalid";it.reason="有效期至已过期"}
    else if(!existTpl&&!parsed.amtGiven){it.status="invalid";
     it.reason="无同名已有券，面额或折扣要填"}
    else if(!existTpl&&parsed.type==="折扣券"
     &&!(parsed.discountRate>0&&parsed.discountRate<10)){
     it.status="invalid";it.reason="折扣不对（填 9 表示 9 折）"}
    else if(!existTpl&&parsed.type!=="折扣券"&&!(parsed.amount>0)){
     it.status="invalid";it.reason="面额不对（要大于 0）"}
    else{
     var key=mem.id+"|"+String(d.name).trim()+"|"+parsed.type
      +"|"+parsed.amount+"|"+parsed.discountRate+"|"+parsed.expireAt;
     var effName=String(d.name).trim();
     var hasSame=(mem.coupons||[]).some(function(c){
      return !c.used&&c.name===effName
       &&(!parsed.amtGiven||((c.amount||0)===parsed.amount
         &&(c.discountRate||0)===parsed.discountRate))});
     if(seen[key]){it.status="dup";it.reason="文件内重复行"}
     else if(hasSame){it.status="dup";
      it.reason="已有同名未用券，重复导入"}
     seen[key]=1}}}
  else{
   if(!d.name){it.status="invalid";it.reason="没填原料名"}
   else if(d.qty!==""&&(impNum(d.qty)==null||impNum(d.qty)<0)){
    it.status="invalid";it.reason="数量不对"}
   else if(d.cost!==""&&d.cost!=null&&(impNum(d.cost)==null||impNum(d.cost)<0)){
    it.status="invalid";it.reason="成本价不对"}
   else if(d.warn!==""&&d.warn!=null&&(impNum(d.warn)==null||impNum(d.warn)<0)){
    it.status="invalid";it.reason="安全库存不对"}
   else if(d.expire&&!/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(String(d.expire).trim())
    &&impNum(d.expire)==null){
    it.status="invalid";it.reason="批次效期格式不对（年-月-日）"}
   else if(existing[d.name]&&d.unit&&existing[d.name].unit
    &&d.unit!==existing[d.name].unit){
    it.status="invalid";
    it.reason="单位和已有原料不一致（已有 "+existing[d.name].unit
     +"，文件 "+d.unit+"），改成一致再导入"}
   else if(existing[d.name]){it.status="dup";it.reason="已有原料（同名多行按多批次）"}}
  items.push(it)});
 var counts={total:items.length,newN:0,dupN:0,invalidN:0};
 items.forEach(function(it){
  if(it.status==="new")counts.newN++;
  else if(it.status==="dup")counts.dupN++;
  else counts.invalidN++});
 return{items:items,counts:counts}}
function impModal(){
 var imp=window._imp,def=IMP_DEFS[imp.kind],an=impAnalyze();
 var reqKeys=imp.kind==="member"?memberImportTpl().required
  :imp.kind==="memberCoupon"?{phone:1,cardNo:1,name:1}
  :imp.kind==="couponPhones"?{phone:1,cardNo:1}
  :imp.kind==="stock"?{name:1}
  :imp.kind==="dish"?{name:1}:{};
 var mapHtml=def.fields.map(function(f){
  var rq=reqKeys[f[0]];
  return '<label class="f" style="margin:0"><span'
   +(rq?' style="color:#d92d20;font-weight:700"':"")+'>'
   +f[1].replace("（必填）","")
   +(rq?(((imp.kind==="member"||imp.kind==="memberCoupon"
      ||imp.kind==="couponPhones")&&(f[0]==="phone"||f[0]==="cardNo"))
     ?" *二选一必填":" *必填"):"")+'</span>'
   +'<select class="imp-map" data-f="'+f[0]+'" aria-label="字段对应 '+f[1]+'">'
   +'<option value="-1"'+(imp.mapping[f[0]]<0?" selected":"")+'>不导入</option>'
   +imp.headers.map(function(h,i){
     return '<option value="'+i+'"'+(imp.mapping[f[0]]===i?" selected":"")
      +">"+esc(h||("第"+(i+1)+"列"))+"</option>"}).join("")
   +'</select></label>'}).join("");
 var preview=an.items.slice(0,10).map(function(it){
  return "<tr><td>"+it.rowNo+"</td>"
   +def.fields.map(function(f){
     return "<td>"+esc(it.data[f[0]]||"")+"</td>"}).join("")
   +"<td>"+(it.status==="new"?'<span class="badge b-free">'
     +((imp.kind==="memberCoupon"||imp.kind==="couponPhones")?"可发":"新增")+'</span>'      :it.status==="dup"?'<span class="badge b-res">重复</span>'
     :'<span class="badge" style="background:#fee4e2;color:#b42318">无效</span>')
   +(it.reason?'<div class="muted">'+esc(it.reason)+"</div>":"")+"</td></tr>"}).join("");
 showModal("<h2>"+def.title+" · 预览</h2>"
  +'<p class="muted">文件：'+esc(imp.file)+" · 共 "+an.counts.total
  +" 行 · 新增 "+an.counts.newN+" · 重复 "+an.counts.dupN
  +" · 无效 "+an.counts.invalidN+"（无效行不导入）</p>"
  +'<b>字段对应</b><div class="cols" style="margin:10px 0">'+mapHtml+"</div>"
  +'<div class="row"><label>重复处理 <select id="imp-dup" aria-label="重复处理">'
  +def.dup.map(function(o){
    return '<option value="'+o[0]+'"'+(imp.dup===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +'</select></label><button class="btn" data-act="imp-refresh">按对应刷新预览</button></div>'
  +'<div style="overflow-x:auto;margin-top:14px"><table><tr><th>行</th>'
  +def.fields.map(function(f){return "<th>"+f[1]+"</th>"}).join("")
  +"<th>状态</th></tr>"+preview+"</table></div>"
  +(an.items.length>10?'<p class="muted">只预览前 10 行，确认后全部导入。</p>':"")
  +(function(){var errs=an.items.filter(function(it){return it.status==="invalid"});
    return errs.length?'<h3 style="margin-top:14px">错误行（'+errs.length+' 行，不导入）</h3>'
     +errs.slice(0,30).map(function(it){
       return '<p class="muted">第 '+it.rowNo+" 行："+esc(it.reason)+"</p>"}).join("")
     +(errs.length>30?'<p class="muted">错误行太多，只显示前 30 行。</p>':""):""})()
  +'<div class="foot"><button class="btn" data-act="close">取消</button>'
  +'<button class="btn pri big" data-act="imp-confirm">确认导入</button></div>',true)}
function impReadModalState(){
 var imp=window._imp;if(!imp)return;
 $$(".imp-map").forEach(function(sel){
  imp.mapping[sel.getAttribute("data-f")]=parseInt(sel.value,10)});
 var dup=document.getElementById("imp-dup");
 if(dup)imp.dup=dup.value}
function impExcelDate(v){
 v=String(v||"").trim();
 if(/^\d{5}(\.\d+)?$/.test(v)){
  var sn=Math.floor(parseFloat(v));
  if(sn<20000||sn>80000)return "";
  var d=new Date(Date.UTC(1899,11,30)+sn*86400000);
  return fmtLocalDate(d)}
 var m=v.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?$/);
 if(m){var yy=+m[1],mm=+m[2],dd=+m[3];
  var chk=new Date(Date.UTC(yy,mm-1,dd));
  if(chk.getUTCFullYear()!==yy||chk.getUTCMonth()!==mm-1||chk.getUTCDate()!==dd)
   return "";
  return m[1]+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[3]).slice(-2)}
 return v}
