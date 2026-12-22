/* split-deep2: modules/members/13-members.js 第1481-2181行 (part 3/4), 须按 loader 顺序加载, 函数体逐字未改 */
function impApply(){
 var imp=window._imp,an=impAnalyze(),dup=imp.dup;
 var res={added:0,updated:0,skipped:0,failed:0,reasons:[]};
 function fail(it,why){res.failed++;
  if(res.reasons.length<20)res.reasons.push("第"+it.rowNo+"行："+why)}
 if(imp.kind==="member"){
  ensureMemberCfg();
  an.items.forEach(function(it){
   if(it.status==="invalid"){fail(it,it.reason);return}
   var d=it.data;
   var ex=d.cardNo
    ?S.members.filter(function(m){
      return String(m.cardNo||"").trim()===d.cardNo})[0]
    :d.phone?S.members.filter(function(m){return m.phone===d.phone})[0]
    :null;
   var lv=S.memberLevels.some(function(l){return l.name===d.level})
    ?d.level:memberLevelsSorted()[0].name;
   var bal=Math.max(0,impNum(d.balance)||0),
    pts=Math.max(0,parseInt(d.points,10)||0),
    spent=Math.max(0,impNum(d.totalSpent)||0),
    bday=impExcelDate(d.birthday||""),
    giftBal=Math.min(bal,Math.max(0,impNum(d.giftBalance)||0)),
    growthV=Math.max(0,parseInt(d.growth,10)||0),
    joined=impExcelDate(d.joinedAt||""),
    expireD=impExcelDate(d.levelExpireAt||""),
    storeHit=(S.storeAccounts||[]).filter(function(x){
     return x.id===d.storeName||x.storeName===d.storeName
      ||x.name===d.storeName})[0],
    impStoreId=storeHit?storeHit.id:(S.currentStoreId||""),
    impStatus=["正常","挂失","冻结","注销"].indexOf(d.cardStatus)>=0
     ?d.cardStatus:"";
   if(ex){
    if(dup==="skip"){res.skipped++;return}
    if(d.phone&&d.phone!==ex.phone)ex.phone=d.phone;
    if(d.name)ex.name=d.name;
    if(d.tags)ex.tags=d.tags.split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean);
    if(d.company)ex.company=d.company;
    if(d.cardType)ex.cardType=d.cardType;
    if(d.level)ex.level=lv;
    if(bday)ex.birthday=bday;
    if(d.cardNo&&d.cardNo!==ex.cardNo
     &&!S.members.some(function(m){return m.cardNo===d.cardNo}))
     ex.cardNo=d.cardNo;
    if(d.gender)ex.gender=d.gender;
    if(joined)ex.joinedAt=joined;
    if(d.source)ex.source=d.source;
    if(d.storeName)ex.storeId=impStoreId;
    if(impStatus)ex.cardStatus=impStatus;
    if(expireD)ex.levelExpireAt=expireD;
    if(d.note)ex.note=d.note;
    if(d.address)ex.address=d.address;
    if(d.giftBalance!==""&&dup!=="add")
     ex.giftBalance=Math.min(ex.balance,giftBal);
    if(d.growth!==""&&dup!=="add")ex.growth=growthV;
    if(dup==="overwrite"){
     var db=Math.round((bal-ex.balance)*100)/100,dp=pts-ex.points;
     ex.balance=bal;ex.points=pts;ex.totalSpent=spent;
     ex.giftBalance=Math.min(bal,ex.giftBalance||0);
     memberLedger(ex,"导入覆盖",db,dp,"导入覆盖余额积分")}
    else if(dup==="add"){
     ex.balance=Math.round((ex.balance+bal)*100)/100;
     ex.giftBalance=Math.min(ex.balance,(ex.giftBalance||0)+giftBal);
     ex.growth=(ex.growth||0)+growthV;
     ex.points+=pts;ex.totalSpent=(ex.totalSpent||0)+spent;
     memberLedger(ex,"导入累加",bal,pts,"导入累加余额积分")}
    else memberLedger(ex,"导入更新",0,0,"导入更新资料");
    res.updated++;return}
   var nm={id:uid("m"),name:d.name||("顾客"+(d.phone?d.phone.slice(-4):String(d.cardNo).slice(-4))),
    phone:d.phone,level:lv,balance:bal,points:pts,totalSpent:spent,
    cardNo:d.cardNo&&!S.members.some(function(m){return m.cardNo===d.cardNo})
     ?d.cardNo:newCardNo(),
    cardStatus:impStatus||"正常",birthday:bday,
    source:d.source||"导入",joinedAt:joined||today(),
    storeId:impStoreId,coupon:null,coupons:[],
    gender:d.gender||"",giftBalance:giftBal,growth:growthV,
    levelExpireAt:expireD,note:d.note||"",address:d.address||"",
    tags:(d.tags||"").split(/[,，、]/).map(function(x){return x.trim()}).filter(Boolean),
    company:d.company||"",cardType:d.cardType||"个人卡",cards:[],
    familyPhones:[],blacklist:false};
   S.members.unshift(nm);
   memberLedger(nm,"导入开卡",bal,pts,"文件导入");
   res.added++});
  log("会员导入","新增"+res.added+" 更新"+res.updated
   +" 跳过"+res.skipped+" 失败"+res.failed)}
 else if(imp.kind==="memberCoupon"||imp.kind==="couponPhones"){
  ensureMemberCfg();ensureMarketingCfg();
  an.items.forEach(function(it){
   if(it.status==="invalid"){fail(it,it.reason);return}
   if(it.status==="dup"&&dup!=="issue"){res.skipped++;return}
   var d=it.data;
   d.phone=couponImpNormPhone(d.phone);
   d.cardNo=String(d.cardNo||"").trim();
   var found2=couponImpFindMember(d),mem=found2.mem;
   if(!mem){fail(it,found2.error||"找不到会员，跳过不发");return}
   var count=Math.min(100,Math.max(1,parseInt(d.count,10)||1));
   if(imp.kind==="couponPhones"){
    var tpl=S.coupons.filter(function(c){return c.id===imp.couponId})[0];
    if(!tpl||!tpl.on){fail(it,"优惠券不存在或已关闭");return}
    var can=Math.min(count,tpl.stock||0);
    if(can<1){fail(it,"库存不足（剩 "+(tpl.stock||0)+" 张）");return}
    var got=couponImpIssue(mem,tpl,can,"");
    res.added+=got;
    if(got<count)fail(it,"库存只够发 "+got+" 张，少发 "+(count-got)+" 张");
    return}
   var parsed=couponImpParse(d);
   var name=String(d.name).trim();
   var tpl2=couponImpFindTpl(name,parsed)||couponImpMakeTpl(name,parsed);
   if(!tpl2.on){fail(it,"同名券已关闭，先启用再发");return}
   tpl2.stock=(tpl2.stock||0)+count;
   res.added+=couponImpIssue(mem,tpl2,count,parsed.expireAt)});
  log("会员优惠券导入","发券"+res.added+" 跳过"+res.skipped
   +" 失败"+res.failed)}
 else if(imp.kind==="dish"){
  an.items.forEach(function(it){
   if(it.status==="invalid"){fail(it,it.reason);return}
   var d=it.data;
   var ex=S.dishes.filter(function(x){return x.name===d.name})[0];
   if(ex&&dup==="skip"){res.skipped++;return}
   var cat=d.cat||S.cats[0]||"热菜";
   if(S.cats.indexOf(cat)<0)S.cats.push(cat);
   var price=impNum(d.price),mp=impNum(d.memberPrice);
   var soldout=/沽清|下架|停售|售罄/.test(d.status||"");
   var vals={cat:cat,taste:d.taste||"",method:d.method||"",
    unit:d.unit||"份",station:d.station||"",barcode:d.barcode||"",
    specSmall:impNum(d.specSmall)||0,specMid:impNum(d.specMid)||0,
    specLarge:impNum(d.specLarge)||0,cost:impNum(d.cost)||0};
   if(ex&&dup==="update"){
    Object.keys(vals).forEach(function(k){if(vals[k]!==""&&vals[k]!==0)ex[k]=vals[k]});
    if(price!=null)ex.price=price;
    if(mp!=null)ex.member=mp;
    if(d.status)ex.soldout=soldout;
    res.updated++;return}
   S.dishes.push(Object.assign({id:uid("d"),name:d.name,
    price:price==null?0:price,member:mp==null?(price==null?0:price):mp,
    soldout:soldout},vals));
   res.added++});
  log("菜品导入","新增"+res.added+" 更新"+res.updated
   +" 跳过"+res.skipped+" 失败"+res.failed)}
 else{
  ensureStockCfg();
  var grouped={};
  an.items.forEach(function(it){
   if(it.status==="invalid"){fail(it,it.reason);return}
   (grouped[it.data.name]=grouped[it.data.name]||[]).push(it)});
  Object.keys(grouped).forEach(function(name){
   var rows=grouped[name],first=rows[0].data;
   var ex=invByName(name);
   if(ex&&dup==="skip"){res.skipped+=rows.length;return}
   if(first.supplier&&!S.suppliers.some(function(s){
     return s.name===first.supplier}))
    S.suppliers.push({id:uid("sup"),name:first.supplier,contact:"",
     phone:"",cats:first.cat||"",terms:""});
   if(first.warehouse&&S.warehouses.indexOf(first.warehouse)<0)
    S.warehouses.push(first.warehouse);
   var catParts=String(first.cat||"").split(/[/／>＞]/)
    .map(function(x){return x.trim()}).filter(Boolean);
   var impCat1=first.cat1||(catParts.length>1?catParts[0]:"");
   var impCat2=first.cat2||(catParts.length>1?catParts[1]
    :catParts[0]||"");
   var impCat3=first.cat3||(catParts.length>2?catParts[2]:"");
   if(!ex){
    ex={id:uid("s"),name:name,cat:impCat2||"其他",qty:0,
     cat1:impCat1||"",cat2:impCat2||"",cat3:impCat3||"",
     unit:first.unit||"斤",warn:impNum(first.warn)||0,
     cost:impNum(first.cost)||0,supplier:first.supplier||"",
     expire:"",location:first.location||"",
     warehouse:first.warehouse||"后厨仓",barcode:first.barcode||"",
     maxQty:impNum(first.maxQty)||0,buyUnit:first.buyUnit||"",
     buyRate:impNum(first.buyRate)||1,
     shelfDays:impNum(first.shelfDays)||0,
     loss:0,batches:[]};
    if(!ex.cat1){ex.cat1="";ex.cat2="";ex.cat3=""}
    S.inventory.push(ex);invCatMigrate(ex);
    if(impCat1){ex.cat1=impCat1;ex.cat2=impCat2||ex.cat2;
     ex.cat3=impCat3||ex.cat3;ex.cat=ex.cat2;
     stockCatAdd(ex.cat1,ex.cat2,ex.cat3)}
    res.added++}
   else{
    if(impCat1){ex.cat1=impCat1;ex.cat2=impCat2||ex.cat2;
     ex.cat3=impCat3||ex.cat3;ex.cat=ex.cat2;
     stockCatAdd(ex.cat1,ex.cat2,ex.cat3)}
    else if(impCat2){ex.cat=impCat2;ex.cat1="";ex.cat2="";
     invCatMigrate(ex)}
    if(first.unit)ex.unit=first.unit;
    if(first.warehouse)ex.warehouse=first.warehouse;
    if(first.supplier)ex.supplier=first.supplier;
    if(first.location)ex.location=first.location;
    if(first.barcode)ex.barcode=first.barcode;
    if(first.warn!=="")ex.warn=impNum(first.warn)||0;
    if(first.maxQty!==""&&first.maxQty!=null)
     ex.maxQty=impNum(first.maxQty)||0;
    if(first.buyUnit)ex.buyUnit=first.buyUnit;
    if(first.buyRate!==""&&first.buyRate!=null)
     ex.buyRate=impNum(first.buyRate)||1;
    if(first.shelfDays!==""&&first.shelfDays!=null)
     ex.shelfDays=impNum(first.shelfDays)||0;
    res.updated++}
   if(dup==="reset")ex.batches=[];
   var totalQty=0;
   rows.forEach(function(it){
    var q=impNum(it.data.qty)||0;
    if(q>0){invAdd(ex,q,impNum(it.data.cost)||0,
      impExcelDate(it.data.expire||""),
      it.data.warehouse||ex.warehouse);totalQty+=q}});
   stockLedgerAdd(dup==="reset"?"导入更新":"入库",ex,
    Math.round(totalQty*100)/100,"文件导入（"+rows.length+" 行）")});
  log("库存导入","新增原料"+res.added+" 更新"+res.updated
   +" 跳过"+res.skipped+" 失败"+res.failed)}
 save();render();
 showModal("<h2>"+IMP_DEFS[imp.kind].title+"结果</h2>"
  +'<p style="line-height:2">'
  +((imp.kind==="memberCoupon"||imp.kind==="couponPhones")?"发券":"新增")
  +' <b>'+res.added+"</b> · 更新 <b>"+res.updated
  +"</b> · 跳过 <b>"+res.skipped+"</b> · 失败 <b>"+res.failed+"</b></p>"
  +(res.reasons.length?'<p class="muted">失败原因：<br>'
    +res.reasons.map(esc).join("<br>")+"</p>":"")
  +'<div class="foot"><button class="btn pri big" data-act="close">完成</button></div>');
 window._imp=null}
/* 会员导入模板设置：字段勾选顺序、必填、示例行、重复处理、Excel/CSV 下载 */
function memberImportTpl(){
 if(!S.memberImportTpl)S.memberImportTpl={order:null,on:{},required:{},
  example:true,dup:"skip"};
 var t=S.memberImportTpl,keys=IMP_DEFS.member.fields.map(function(f){return f[0]});
 var tplKeys=IMP_DEFS.member.tpl||keys;
 if(t.v!==4){t.v=4;t.order=tplKeys.concat(keys.filter(function(k){
   return tplKeys.indexOf(k)<0}));
  keys.forEach(function(k){t.on[k]=tplKeys.indexOf(k)>=0})}
 if(!Array.isArray(t.order))t.order=tplKeys.slice();
 keys.forEach(function(k){
  if(t.order.indexOf(k)<0)t.order.push(k);
  if(t.on[k]==null)t.on[k]=tplKeys.indexOf(k)>=0;
  if(t.required[k]==null)t.required[k]=(k==="phone"||k==="cardNo")});
 t.required.phone=true;t.on.phone=true;
 t.required.cardNo=true;t.on.cardNo=true;
 return t}
function memberImportFields(){
 var t=memberImportTpl();
 return t.order.filter(function(k){return t.on[k]}).map(function(k){
  return IMP_DEFS.member.fields.filter(function(f){return f[0]===k})[0]})
  .filter(Boolean)}
var IMP_EXAMPLE={name:"王先生",phone:"13800001111",level:"银卡",balance:"200",
 points:"300",totalSpent:"1500",birthday:"1990-05-20",cardNo:"100001",
 tags:"常客",company:"",cardType:"个人卡",gender:"男",joinedAt:"2026-01-01 10:30",
 source:"扫码办会员",storeName:"",giftBalance:"20",growth:"500",
 cardStatus:"正常",levelExpireAt:"2027-01-01",note:"",address:""};
function memberImportTplHtml(){
 var t=memberImportTpl();
 var h='<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">'
  +'<b>导入模板设置</b>'
  +'<p class="muted">勾选要导入的字段、调顺序、设必填，下载的模板按这个生成；'
  +'手机号和会员卡号至少填一项（红色标注）；卡号六位数字，不填自动生成（100001起）；同号多个会员填不同卡号区分；'
  +'两项都空的行标为错误行不导入。</p>'
  +'<div style="overflow-x:auto"><table><tr><th>顺序</th><th>字段</th><th>导入</th>'
  +"<th>必填</th><th>示例</th></tr>"
  +t.order.map(function(k,i){
    var f=IMP_DEFS.member.fields.filter(function(x){return x[0]===k})[0];
    if(!f)return "";
    return "<tr><td>"+(i+1)+"</td><td><b"
     +(t.required[k]?' style="color:#d92d20"':"")+">"
     +esc(f[1].replace("（必填）",""))+(t.required[k]?" *":"")+"</b></td>"
     +'<td><label class="switch"><input type="checkbox" data-imp-on="'+k+'"'
     +(t.on[k]?" checked":"")+((k==="phone"||k==="cardNo")?" disabled":"")+"> 导入</label></td>"
     +'<td><label class="switch"><input type="checkbox" data-imp-req="'+k+'"'
     +(t.required[k]?" checked":"")+((k==="phone"||k==="cardNo")?" disabled":"")
     +"> "+((k==="phone"||k==="cardNo")?"二选一必填":"必填")+"</label></td>"
     +"<td>"+esc(IMP_EXAMPLE[k]||"")+"</td>"
     +'<td><button class="mini imp-move" data-act="imp-tpl-up" data-id="'+k+'" aria-label="上移">↑</button>'
     +'<button class="mini imp-move" data-act="imp-tpl-down" data-id="'+k+'" aria-label="下移">↓</button></td></tr>'}).join("")
  +"</table></div>"
  +'<div class="row" style="margin-top:12px;flex-wrap:wrap">'
  +'<label class="switch"><input type="checkbox" id="imp-tpl-example"'
  +(t.example?" checked":"")+"> 模板带示例行</label>"
  +'<label>重复手机号默认处理 <select id="imp-tpl-dup" aria-label="重复手机号默认处理">'
  +IMP_DEFS.member.dup.map(function(o){
    return '<option value="'+o[0]+'"'+(t.dup===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")
  +"</select></label>"
  +'<button class="btn pri" data-act="imp-tpl-save">保存模板设置</button>'
  +'<button class="btn" data-act="member-import-template">下载模板 CSV</button>'
  +'<button class="btn teal" data-act="member-import-template-xlsx">下载模板 Excel</button>'
  +"</div></div>";
 return h}
function impTplRead(){
 var t=memberImportTpl();
 $$("[data-imp-on]").forEach(function(e){
  t.on[e.getAttribute("data-imp-on")]=e.checked});
 $$("[data-imp-req]").forEach(function(e){
  t.required[e.getAttribute("data-imp-req")]=e.checked});
 var ex=document.getElementById("imp-tpl-example");
 if(ex)t.example=ex.checked;
 var dup=document.getElementById("imp-tpl-dup");
 if(dup)t.dup=dup.value;
 t.on.phone=true;t.required.phone=true;
 t.on.cardNo=true;t.required.cardNo=true;
 return t}
function impTplRows(){
 var t=impTplRead(),fields=memberImportFields();
 var rows=[fields.map(function(f){
   return f[1].replace("（必填）","")+(t.required[f[0]]?"*":"")}),
  ["提示：手机号和会员卡号至少填一项（红色标注）；卡号六位数字，不填自动生成（100001起）；同号多个会员填不同卡号区分；一个卡号只对应一个会员卡；余额积分按行记；本行不用删，导入自动跳过"]];
 if(t.example){
  rows.push(fields.map(function(f){return IMP_EXAMPLE[f[0]]||""}));
  var ex2=Object.assign({},IMP_EXAMPLE,{name:"李女士",phone:"13900002222",cardNo:"100002",
   level:"普通",balance:"0",points:"100",totalSpent:"0",birthday:"1995-08-08",
   tags:"新客"});
  rows.push(fields.map(function(f){return ex2[f[0]]||""}))}
 return rows}
function impCsvCell(v){
 v=String(v==null?"":v);
 return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
/* 真 xlsx：store 方式 zip + inlineStr 工作表 */
function impCrc32(bytes){
 var table=impCrc32._t;
 if(!table){table=[];
  for(var n=0;n<256;n++){var c=n;
   for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;
   table[n]=c>>>0}
  impCrc32._t=table}
 var crc=0xFFFFFFFF;
 for(var i=0;i<bytes.length;i++)
  crc=table[(crc^bytes[i])&0xFF]^(crc>>>8);
 return (crc^0xFFFFFFFF)>>>0}
