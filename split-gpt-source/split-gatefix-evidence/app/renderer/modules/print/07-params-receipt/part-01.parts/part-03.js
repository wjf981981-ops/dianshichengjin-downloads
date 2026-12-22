function tkHead(tc,title,meta,skipStore){
 var st=S.store,cfg=ensureReceiptCfg(),cols=tkCols(tc),lines=[];
 var storeLines=[],titleLines=[];
 if(!skipStore&&tc.showStore)tkWrap(st.name,cols).forEach(function(l){
  storeLines.push(tkAlignLine(l,cols,tc.storeAlign||"center"))});
 tkWrap(title,cols).forEach(function(l){
  titleLines.push(tkAlignLine(l,cols,tc.titleAlign||"center"))});
 var titleFirst=tc.titlePos==="top"||tc.storePos==="afterTitle";
 if(titleFirst)lines=lines.concat(titleLines,storeLines);
 else lines=lines.concat(storeLines,titleLines);
 if(!skipStore){
  var hd=tc.headerText||cfg.header;
  if(hd)tkWrap(hd,cols).forEach(function(l){lines.push(tkCenter(l,cols))});
  if(tc.showPhone&&st.phone)lines.push(tkCenter("电话 "+st.phone,cols));
  if(tc.showAddr&&st.address)tkWrap(st.address,cols).forEach(function(l){
   lines.push(tkCenter(l,cols))})}
 lines.push(tkSep(tc));
 (meta||[]).forEach(function(p){
  tkKV2(p[0],p[1],cols).forEach(function(l){lines.push(l)})});
 if(meta&&meta.length)lines.push(tkSep(tc));
 return lines}
function tkFoot(tc,thanks){
 var st=S.store,cols=tkCols(tc),lines=[tkSep(tc)];
 if(thanks!==false)lines.push(tkCenter("谢谢惠顾，欢迎再来",cols));
 if(tc.showPhone&&st.phone)lines.push(tkCenter("电话 "+st.phone,cols));
 if(tc.showAddr&&st.address)tkWrap(st.address,cols).forEach(function(l){
  lines.push(tkCenter(l,cols))});
 return lines}
/* 菜品实际单价：会员结账显示会员价，活动/团购价即成交价，原价另行标注 */
function tkUnitPrice(i,isMember){
 var d=dishById(i.dishId),retail=i.basePrice!=null?i.basePrice:i.price;
 var unit=i.price,label=i.priceLabel||"";
 if(isMember&&d&&d.member!=null){
  var mp=i.weight?Math.round(d.member*i.weight*100)/100:d.member;
  if(mp<unit){unit=mp;label="会员价"}}
 return {unit:unit,retail:retail,label:label,
  save:Math.max(0,Math.round((retail-unit)*100)/100)}}
/* 菜品表：菜名/数量/单价/金额四列对齐，规格做法备注缩进，赠退标注 */
function tkItemLines(items,tc,opts){
 opts=opts||{};var cols=tkCols(tc);
 var showQty=opts.forceCols||tc.showQty!==false;
 var showPrice=opts.forceCols||tc.showUnitPrice!==false;
 var showAmt=opts.forceCols||tc.showAmount!==false;
 var dual=!!opts.dualPrice;
 var qtyW=showQty?(cols===32?4:6):0;
 var priceW=showPrice?(dual?(cols===32?6:8):(cols===32?7:9)):0;
 var memW=dual&&showPrice?(cols===32?6:8):0;
 var amtW=showAmt?(dual?(cols===32?6:8):(cols===32?8:10)):0;
 var nameW=cols-qtyW-priceW-memW-amtW;
 var lines=[tkPadR("菜名",nameW)
  +(showQty?tkPadL("数量",qtyW):"")
  +(showPrice?tkPadL(dual?"零售价":"单价",priceW):"")
  +(dual&&showPrice?tkPadL("会员价",memW):"")
  +(showAmt?tkPadL("金额",amtW):"")];
 var _lastCat=null;
 (items||[]).forEach(function(i){
  if(opts.groupCat){var _d0=dishById(i.dishId),_cat=(_d0&&_d0.cat)||i.cat||"其他";
   if(_cat!==_lastCat){_lastCat=_cat;lines.push("【"+_cat+"】")}}
  var up=tkUnitPrice(i,opts.isMember);
  var tag=isGiftItem(i)?"（赠）":i.status==="returned"?"（退）":i.waitCall?"（等叫）":i.slow?"（缓上）":i.called?"（叫起）":i.pack?"（打包）":"";
  var amt=isGiftItem(i)?0:up.unit*(i.qty||0);
  if(isGiftItem(i))amt=null;
  if(i.status==="returned")amt=-Math.abs(amt);
  var qtyTxt=String(Math.round((i.qty||0)*100)/100);
  var nameLines=tkWrap(i.name+tag,nameW);
  var dsh=dishById(i.dishId);
  var memUnit=(dsh&&dsh.member!=null)
   ?(i.weight?Math.round(dsh.member*i.weight*100)/100:dsh.member):up.unit;
  if(opts.isMember)memUnit=up.unit;
  lines.push(tkPadR(nameLines[0],nameW)
   +(showQty?tkPadL(qtyTxt,qtyW):"")
   +(showPrice?tkPadL(dual?tkNum(up.retail):money(up.unit),priceW):"")
   +(dual&&showPrice?tkPadL(tkNum(memUnit),memW):"")
   +(showAmt?tkPadL(amt==null?"赠送":(dual?tkNum(amt):money(amt)),amtW):""));
  nameLines.slice(1).forEach(function(l){lines.push("  "+l)});
  var subs=[];
  if(!dual&&up.save>0&&!isGiftItem(i)&&i.status!=="returned")
   subs.push((up.label||"优惠价")+" 原价"+money(up.retail)
    +" 省"+money(up.save*(i.qty||0)));
  if(dual&&up.label&&up.label!=="会员价"
   &&!isGiftItem(i)&&i.status!=="returned")
   subs.push(up.label+" 省"+tkNum(up.save*(i.qty||0)));
  else if(up.label&&up.label!=="会员价")subs.push(up.label);
  if(tc.showWeight&&i.weight&&i.name.indexOf("斤")<0)
   subs.push("称重 "+i.weight+"斤");
  if(tc.showTaste&&i.taste)subs.push("口味："+i.taste);
  if(i.waitCall)subs.push("★等叫：先别做，等叫起再做");
  if(i.pack)subs.push("★打包");
   if(tc.showNote&&i.note&&i.note!==i.taste)subs.push(i.note);
  subs.forEach(function(s){
   tkWrap(s,cols-2).forEach(function(l){lines.push("  "+l)})})});
 return lines}
