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
function impZipStore(files){
 var enc=new TextEncoder(),chunks=[],central=[],offset=0;
 function u16(v){return[v&255,(v>>>8)&255]}
 function u32(v){return[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]}
 files.forEach(function(f){
  var name=enc.encode(f.name),data=enc.encode(f.text),crc=impCrc32(data);
  var local=[].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),
   u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0));
  chunks.push(new Uint8Array(local),name,data);
  var cen=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),
   u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),
   u16(0),u16(0),u16(0),u32(0),u32(offset));
  central.push(new Uint8Array(cen),name);
  offset+=local.length+name.length+data.length});
 var cenSize=central.reduce(function(s,c){return s+c.length},0);
 var end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),
  u16(files.length),u16(files.length),u32(cenSize),u32(offset),u16(0)));
 return new Blob(chunks.concat(central,[end]),
  {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
function impXmlEsc(v){
 return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;")
  .replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function impDownloadXlsxFromCsv(csv,filename){
 var rows=[],row=[],cur="",q=false;
 csv=String(csv||"").replace(/^\ufeff/,"");
 for(var i=0;i<csv.length;i++){var ch=csv[i];
  if(q){if(ch==='"'){if(csv[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
  else if(ch==='"')q=true;
  else if(ch===","){row.push(cur);cur=""}
  else if(ch==="\n"){row.push(cur);rows.push(row);row=[];cur=""}
  else if(ch!=="\r")cur+=ch}
 if(cur!==""||row.length){row.push(cur);rows.push(row)}
 rows=rows.map(function(r){return r.map(function(v){
  return /^-?\d+(\.\d+)?$/.test(v)?parseFloat(v):v})});
 impDownloadXlsx(rows,filename)}
function impDownloadXlsx(rows,filename,sheetName,opts){opts=opts||{};
 function colName(i){var s="";i++;
  while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}
  return s}
 var nCol=Math.max.apply(null,rows.map(function(r){return r.length}).concat([1]));
 var widths=[];for(var wi=0;wi<nCol;wi++){var mw=8;
  rows.forEach(function(r,ri){var v=r[wi];if(v==null)return;
   if(ri===0&&opts.titleRows)return;
   var t=String(v),w=0;t.split("").forEach(function(ch){w+=ch.charCodeAt(0)>255?2:1});
   mw=Math.max(mw,Math.min(42,w+2))});widths.push(mw)}
 var hdr=opts.headerRow!=null?opts.headerRow:0;
 var sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  +'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
  +'<sheetViews><sheetView workbookViewId="0"><pane ySplit="'+(hdr+1)
  +'" topLeftCell="A'+(hdr+2)+'" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
  +'<sheetFormatPr defaultRowHeight="18"/><cols>'
  +widths.map(function(w,i){return '<col min="'+(i+1)+'" max="'+(i+1)
   +'" width="'+w+'" customWidth="1"/>'}).join("")+"</cols>"
  +"<sheetData>"
  +rows.map(function(r,ri){
    var isTitle=opts.titleRows&&ri===0,isHead=ri===hdr,
     isTotal=ri>hdr&&/^(累计|合计|总计)/.test(String(r[1]||r[0]||""));
    return '<row r="'+(ri+1)+'"'+(isTitle?' ht="26" customHeight="1"':"")+'>'
     +r.map(function(c,ci){
      var req=ri===0&&/\*$/.test(String(c||""));
      var st=req?1:isTitle?2:isHead?3:isTotal?5:0;
      if(typeof c==="number"&&isFinite(c))
       return '<c r="'+colName(ci)+(ri+1)+'" s="'+(isHead||isTotal?st:4)+'"><v>'
        +(Math.round(c*100)/100)+"</v></c>";
      return '<c r="'+colName(ci)+(ri+1)+'" s="'+st
       +'" t="inlineStr"><is><t>'
       +impXmlEsc(c)+"</t></is></c>"}).join("")+"</row>"}).join("")
  +"</sheetData>"
  +(opts.titleRows?'<mergeCells count="1"><mergeCell ref="A1:'
   +colName(nCol-1)+'1"/></mergeCells>':"")
  +'<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>'
  +'</worksheet>';
 var blob=impZipStore([
  {name:"[Content_Types].xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
   +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
   +'<Default Extension="xml" ContentType="application/xml"/>'
   +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
   +'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.worksheet+xml"/>'
   +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
   +"</Types>"},
  {name:"_rels/.rels",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
   +"</Relationships>"},
  {name:"xl/workbook.xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
   +'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
   +'<sheets><sheet name="'+impXmlEsc(String(sheetName||"报表").slice(0,31))+'" sheetId="1" r:id="rId1"/></sheets></workbook>'},
  {name:"xl/_rels/workbook.xml.rels",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
   +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
   +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
   +"</Relationships>"},
  {name:"xl/styles.xml",text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
   +'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
   +'<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts>'
   +'<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><color rgb="FFFF0000"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="16"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
   +'<font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
   +'<fills count="5"><fill><patternFill patternType="none"/></fill>'
   +'<fill><patternFill patternType="gray125"/></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E2"/>'
   +'<bgColor rgb="FFFFE4E2"/></patternFill></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FF3A2E14"/>'
   +'<bgColor rgb="FF3A2E14"/></patternFill></fill>'
   +'<fill><patternFill patternType="solid"><fgColor rgb="FFF3E8CC"/>'
   +'<bgColor rgb="FFF3E8CC"/></patternFill></fill></fills>'
   +'<borders count="2"><border/>'
   +'<border><left style="thin"><color rgb="FFB9A77C"/></left>'
   +'<right style="thin"><color rgb="FFB9A77C"/></right>'
   +'<top style="thin"><color rgb="FFB9A77C"/></top>'
   +'<bottom style="thin"><color rgb="FFB9A77C"/></bottom></border></borders>'
   +'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
   +'<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>'
   +'<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>'
   +'<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>'
   +'<xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
   +'<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'
   +'<xf numFmtId="164" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs>'
   +"</styleSheet>"},
  {name:"xl/worksheets/sheet1.xml",text:sheet}]);
 var a=document.createElement("a");
 a.href=URL.createObjectURL(blob);a.download=filename;a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
function memberImportExportHtml(){
 return '<div class="card" id="memberImportExport" style="border:1.5px solid var(--primary)">'
  +'<h3 style="font-size:19px">会员导入</h3>'
  +'<p class="muted">先下载模板照格式填，或直接选已有的 Excel/CSV 文件：导入前可核对字段对应、预览每一行，并选重复手机号怎么处理（跳过/更新资料/覆盖余额积分/累加）。</p>'
  +'<p class="muted">手机号和会员卡号至少填一项（红色标注），同号多个会员填不同卡号区分；一个卡号只对应一个会员卡；余额积分按行记。</p>'
  +'<div class="row">'
  +'<label class="btn pri big">导入会员（Excel/CSV）'
  +'<input type="file" id="member-import-file" accept=".csv,.tsv,.txt,.xlsx" style="display:none"></label>'
  +'<span class="muted" id="member-import-result"></span></div>'
  +memberImportTplHtml()+'</div>';
}
/* ---------- 会员卡调整储值金额 ---------- */
var baMode="delta",baMemberId="";
function baRound(v){return Math.round(v*100)/100}
function baDelta(m){
 if(baMode==="target"){var tEl=$("#ba-target");if(!tEl||tEl.value==="")return null;
  return baRound((parseFloat(tEl.value)||0)-m.balance)}
 var aEl=$("#ba-amt");if(!aEl||aEl.value==="")return null;
 return baRound(parseFloat(aEl.value)||0)}
function baRefresh(){
 var m=memberById(baMemberId),pv=$("#ba-preview");if(!m||!pv)return;
 var d=baDelta(m);
 if(d===null){pv.className="ba-preview";pv.textContent="调整后余额 "+money(m.balance);return}
 var after=baRound(m.balance+d);
 /* 储值退款(负数+选了原流水): 预览含赠送扣回, 与实际落账一致 */
 var _rlEl=$("#ba-refund-ledger");
 if(d<0&&baMode==="delta"&&_rlEl&&_rlEl.value){
  var _pv=rechargeRefundPreview(m,_rlEl.value,-d);
  if(_pv){pv.className="ba-preview"+(_pv.balanceAfter<0||_pv.over?" bad":"");
   pv.textContent="退本金 "+money(_pv.cash)
    +(_pv.giftClaw>0?" · 赠送扣回 "+money(_pv.giftClaw)
     +(_pv.rule==="proportional"?"（按比例）":""):"")
    +" · 调整后余额 "+money(_pv.balanceAfter)
    +"（-"+money(_pv.cash+_pv.giftClaw)+"）"
    +(_pv.over?" · 超原笔可退金额":"")
    +(_pv.balanceAfter<0?" · 余额不足":"");return}}
 pv.className="ba-preview"+(after<0?" bad":"");
 pv.textContent="调整后余额 "+money(after)+"（"+(d>0?"+":"")+money(d)+"）"
  +(after<0?" · 余额不能为负":"")}
function baPickHtml(q){
 q=(q||"").trim().toLowerCase();
 if(!q)return"";
 var list=S.members.filter(function(m){return !q
  ||m.name.toLowerCase().indexOf(q)>=0||String(m.phone).indexOf(q)>=0
  ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
 if(!list.length)return '<p class="muted" style="padding:14px 0">暂无会员，先在会员页开卡</p>';
 return list.map(function(m){
  return '<button data-act="ba-pick-member" data-id="'+m.id+'"'
   +(typeof baMemberId!=="undefined"&&baMemberId===m.id?' class="on"':"")+'>'
   +'<span class="grow"><span class="pick-name">'+esc(m.name)
   +'</span><span class="pick-level">'+esc(m.level)+'</span>'
   +'<span class="pick-sub">'+esc(maskPhone(m.phone))+" · 卡号 "+esc(m.cardNo||"—")+"</span></span>"
   +'<span class="bal">'+money(m.balance)+"</span>"
   +'<span class="pick-act">调整储值 ›</span></button>'}).join("")}

/* 办会员去储值：直接在储值界面办，不弹窗，带新会员 */
function rcInlineHtml(){
 var mid=window._rcInlineMemberId;if(!mid)return "";
 var mm=memberById(mid);if(!mm)return "";
 var rp=rechargePromo(mm);
 var amts=Array.from(new Set((S.rechargePacks||[])
  .filter(function(pk){return packOk(pk,mm)}).map(function(pk){return pk.amt})))
  .sort(function(a,b){return a-b});
 var first=amts.length?amts[0]:500;window._rcFirstAmt=first;
 return '<div id="rcInline" style="margin-top:18px;background:var(--surface);color:var(--text);'
  +'border:1.5px solid #c9a86a;box-shadow:0 0 0 2px #fff;border-radius:20px;padding:20px 22px">'
  +'<div class="row"><h3 style="margin:0;font-size:21px">储值充值 · '+esc(mm.name)+'</h3>'
  +'<span class="grow"></span><span class="muted">卡号 '+esc(mm.cardNo)+' · '+esc(mm.level)
  +' · 余额 '+money(mm.balance)+' · 积分 '+mm.points+'</span></div>'
  +(rp?'<p class="muted">进行中活动「'+esc(rp.name)+'」：充 '+rp.amt+' 送 '+rp.gift+'，赠送自动算好，可改。</p>'
    :'<p class="muted">暂无进行中的充值活动，赠送金额和赠送积分可手动填。</p>')
  +'<div class="ba-seg"><button class="on" data-act="rc-mode" data-v="fixed">固定储值</button>'
  +'<button data-act="rc-mode" data-v="custom">自定义储值</button></div>'
  +'<div class="rc-tiers" id="rc-tiers">'
  +(amts.length?amts.map(function(v){
     var g=rcGiftFor(v,mm),pt=rcPointsFor(mm,v);
     return '<button class="rc-tier" data-act="rc-tier" data-v="'+v+'"><b>充 '+v+'</b>'
      +'<span>赠送金额 '+g+' · 赠送积分 '+pt+' 分<br>到账 '+(v+g)+'</span></button>'}).join("")
    :'<p class="muted">暂无可用储值套餐，用自定义储值</p>')+'</div>'
  +'<label class="f" id="rc-custom-f" style="display:none"><span>自定义储值金额（元）</span>'
  +'<input id="rc-amt" type="number" min="0" step="0.01" placeholder="填实收储值金额，如 500" value="'+first+'"'
  +' oninput="rcMode=\'custom\';rcAuto();rcRefresh()"></label>'
  +'<div class="cols"><label class="f"><span>赠送金额（元）</span>'
  +'<input id="rc-gift" type="number" min="0" step="0.01" value="'+rcGiftFor(first,mm)+'" oninput="rcRefresh()"></label>'
  +'<label class="f"><span>赠送积分</span>'
  +'<input id="rc-points" type="number" min="0" step="1" value="'+rcPointsFor(mm,first)+'" oninput="rcRefresh()"></label>'
  +'<label class="f"><span>收款方式（微信/支付宝扫码）</span><select id="rc-method">'
    +payMethodOptionsHtml()+'</select></label></div>'
  +'<label class="f"><span>助力/推荐人手机号（没有可不填）</span><input id="rc-inviter" placeholder="填推荐人手机号"></label>'
  +commissionFieldHtml("rc-commission",mm.commissionPerson)
  +'<div class="ba-preview" id="rc-preview"></div>'
  +'<p class="muted" id="rc-pay-note"></p>'
  +'<label class="f"><span>微信/支付宝扫码：扫客人付款码（不扫则出示收款码给客人扫）</span>'
  +'<input id="rc-auth" inputmode="numeric" placeholder="扫客人微信/支付宝付款码" aria-label="储值付款码"></label>'
  +'<div id="rc-pay-qr" style="text-align:center;margin-top:8px"></div>'
  +'<p id="rc-pay-status" style="font-weight:800"></p>'
  +'<div class="foot"><button class="btn" data-act="rc-inline-close">取消</button>'
  +'<button class="btn pri big" data-act="member-recharge-do" data-id="'+mm.id+'">确认储值</button></div></div>'}
function memberRechargeHeroHtml(){
 ensureMemberCfg();
 var bal=S.members.reduce(function(s,m){return s+m.balance},0);
 var giftBal=S.members.reduce(function(s,m){return s+(m.giftBalance||0)},0);
 var month=localToday().slice(0,7);
 var monthIn=allMemberLedger().filter(function(x){
   return (x.type==="储值"||x.type==="储值赠送")&&String(x.time).slice(0,7)===month})
  .reduce(function(s,x){return s+x.amount},0);
 var promos=S.memberPromos.filter(function(p){
  return p.type==="充值赠送"&&memberPromoActive(p)&&((p.amt>0&&p.gift>0)||(p.tiers||[]).length)});
 var recent=allMemberLedger().filter(function(x){
  return x.type==="储值"||x.type==="储值赠送"||x.type==="储值消费"
   ||x.type==="储值调整"}).slice(0,5);
 return '<div class="recharge-hero" id="memberRecharge"><div class="rh-strip">'
  +'<h3>会员储值</h3><span class="badge b-free" style="font-size:12px;padding:3px 10px">'
  +(promos.length?"储值活动进行中 "+promos.length+" 个":"暂无储值活动")+'</span>'
  +'<div class="rh-stats">'
  +'<div><span class="v">'+S.members.length+' 位</span><span class="l">会员数</span></div>'
  +'<div><span class="v">'+money(bal)+'</span><span class="l">储值余额</span></div>'
  +'<div><span class="v">'+money(giftBal)+'</span><span class="l">赠送余额</span></div>'
  +'<div><span class="v">'+money(monthIn)+'</span><span class="l">本月储值到账</span></div></div>'
  +(promos.length?'<span class="rh-promo">「'+esc(promos[0].name)+'」充 '+promos[0].amt
     +" 送 "+promos[0].gift+"</span>":"")
  +'<div class="rh-btns">'
  +'<button class="rh-main" data-act="member-recharge-pick">＋ 储值充值</button>'
  +'<button class="rh-sub" data-act="rc-promos-open">储值活动</button>'
  +'<button class="rh-sub" data-act="rc-balance-open">余额明细</button>'
  +'<button class="rh-sub" data-act="rc-ledger-open">储值流水</button>'
  +'<button class="rh-sub" data-act="member-balance-pick">调整储值</button></div></div>'
  +rcInlineHtml()
  +"</div>"}
function rcPickHtml(q){
 q=(q||"").trim().toLowerCase();
 if(!q)return"";
 var list=S.members.filter(function(m){return !q
  ||m.name.toLowerCase().indexOf(q)>=0||String(m.phone).indexOf(q)>=0
  ||(m.cardNo||"").toLowerCase().indexOf(q)>=0});
 if(!list.length)return '<p class="muted" style="padding:14px 0">暂无会员，先在会员页开卡</p>';
 return list.map(function(m){
  return '<button data-act="rc-pick-member" data-id="'+m.id+'"'
   +(typeof rcMemberId!=="undefined"&&rcMemberId===m.id?' class="on"':"")+'>'
   +'<span class="grow"><span class="pick-name">'+esc(m.name)
   +'</span><span class="pick-level">'+esc(m.level)+'</span>'
   +'<span class="pick-sub">'+esc(maskPhone(m.phone))+" · 卡号 "+esc(m.cardNo||"—")+"</span></span>"
   +'<span class="bal">'+money(m.balance)+"</span>"
   +'<span class="pick-act">储值充值 ›</span></button>'}).join("")}
var MEM_CHANNELS=["门店开卡","扫码办会员","微信小程序","公众号","抖音","美团","朋友推荐","企业团购","导入","手动添加"];
var MEM_SEGMENTS=["重要价值","重要保持","重要发展","一般会员","新客","沉睡会员","流失预警"];
function memBillStats(m){
 var bs=S.bills.filter(function(b){return !b.voided&&memberOwnsBill(m,b)});
 var last=m.lastVisit||"";
 bs.forEach(function(b){if(b.date>last)last=b.date});
 return{n:bs.length,amt:bs.reduce(function(s,b){return s+(b.paid||0)},0),last:last}}
function memDaysSince(dateStr){
 if(!dateStr)return 9999;
 return Math.floor((new Date(localToday())-new Date(dateStr))/86400000)}
function memRfm(m){
 var st=memBillStats(m);
 var r=memDaysSince(st.last||m.joinedAt);
 var f=st.n,amt=m.totalSpent||st.amt;
 return{r:r,f:f,m:amt,last:st.last}}
function memSegment(m){
 var x=memRfm(m),wake=(S.memberRules||{}).wakeDays||30;
 if(x.f===0&&memDaysSince(m.joinedAt)<=30)return "新客";
 if(x.r>=90)return "流失预警";
 if(x.r>=wake)return "沉睡会员";
 if(x.f>=5&&x.m>=3000&&x.r<=30)return "重要价值";
 if(x.f>=3&&x.m>=1000)return "重要保持";
 if(x.m>=1000||x.f>=2)return "重要发展";
 return "一般会员"}
function memAutoTags(m){
 var t=(m.tags||[]).slice(),seg=memSegment(m);
 if(seg==="重要价值"&&t.indexOf("高价值")<0)t.push("高价值");
 if((m.balance||0)>0&&t.indexOf("储值会员")<0)t.push("储值会员");
 if(m.birthday&&String(m.birthday).slice(5,7)===localToday().slice(5,7)
  &&t.indexOf("生日月")<0)t.push("生日月");
 if(m.cardType==="企业卡"&&t.indexOf("企业")<0)t.push("企业");
 if(m.cardType==="家庭卡"&&t.indexOf("家庭")<0)t.push("家庭");
 return t}
function memSchemeOn(){
 ensureMemberCfg();
 return (S.memberCardSchemes||[]).filter(function(x){return x.on})[0]||null}
function memApplySchemeGift(m,source){
 var sc=memSchemeOn();if(!sc)return null;
 if(sc.giftPoints>0){m.points=(m.points||0)+sc.giftPoints;
  memberLedger(m,"入会积分",0,sc.giftPoints,sc.name+" · "+(source||"办会员"))}
 if(sc.giftCoupon>0)issueCouponTo(m,{name:"新会员立减"+sc.giftCoupon,
  amount:sc.giftCoupon,threshold:sc.giftThreshold||0},sc.name);
 if(sc.giftBalance>0){m.balance+=sc.giftBalance;
  m.giftBalance=(m.giftBalance||0)+sc.giftBalance;
  memberLedger(m,"入会赠送",sc.giftBalance,0,sc.name+" · "+(source||"办会员"))}
 return sc}
function memPointsExpireCheck(manual){
 ensureMemberCfg();
 var days=S.memberRules.pointsValidDays||0;
 if(!days){if(manual)toast("积分有效期设为长期，不清理");return 0}
 var n=0;
 S.members.forEach(function(m){
  /* T778 按批次过期: 只清已到期批次, 未到期批次保留;
     老会员无批次先合成历史批次, 无到期日按有效期从今天起算补生成 */
  pointsBatchReconcile(m,Math.max(0,+m.points||0));
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&!b.expireAt)b.expireAt=couponDatePlus(days)});
  var expired=0,expiredBatches=0;
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&b.expireAt&&localToday()>b.expireAt){
    expired+=+b.remain;expiredBatches++;b.remain=0}});
  if(expired>0){
   m.pointsBatches=m.pointsBatches.filter(function(b){return +b.remain>0});
   m.points=Math.max(0,(+m.points||0)-expired);
   memberLedger(m,"积分过期",0,-expired,
    "积分到期清零（"+expiredBatches+"个批次）");
   pointsBatchRefreshExpire(m);n++}
  else pointsBatchRefreshExpire(m)});
 if(n>0&&typeof save==="function")save(); /* 清零+流水立即落盘, 崩溃不重复记 */
 if(manual){render();toast(n?"已清理 "+n+" 位会员的过期积分":"没有过期积分")}
 return n}
function memberCardSchemeHtml(){
 ensureMemberCfg();
 var h='<div class="card" id="memberScheme" style="border:1.5px solid var(--primary);scroll-margin-top:175px">'
  +'<div class="row"><h3 style="margin:0;font-size:19px">会员卡方案设置</h3>'
  +'<span class="badge b-free">已启用 '
  +S.memberCardSchemes.filter(function(x){return x.on}).length+' 个</span>'
  +'<span class="muted">扫码/小程序办会员按启用方案自动送</span>'
  +'<span class="grow"></span>'
  +'<button class="btn pri big" data-act="scheme-add">＋ 新建卡方案</button></div>';
 h+=S.memberCardSchemes.map(function(sc){
  return '<div class="mp-row"'+(sc.on?"":' style="opacity:.62"')+'>'
   +'<div class="mp-main"><b>'+esc(sc.name)+'</b>'
   +'<div class="mp-meta"><span class="badge">'+esc(sc.level||"普通")+'卡</span>'
   +'<span class="badge '+(sc.on?"b-free":"b-gray")+'">'
   +(sc.on?"已启用 · 办会员自动送":"已关闭")+"</span>"
   +(sc.price?'<span class="badge">开卡价 '+money(sc.price)+"</span>":"")
   +(sc.giftCoupon?'<span class="badge">送满'+(sc.giftThreshold||0)
     +"减"+sc.giftCoupon+"券</span>":"")
   +(sc.giftPoints?'<span class="badge">送'+sc.giftPoints+"积分</span>":"")
   +(sc.giftBalance?'<span class="badge">送余额'+money(sc.giftBalance)+"</span>":"")
   +"</div>"
   +'<div class="mp-form" style="margin-top:10px">'
   +'<label class="f"><span>方案名</span><input id="sc-name-'+sc.id+'" value="'+esc(sc.name)+'"></label>'
   +'<label class="f"><span>开卡等级</span><select id="sc-level-'+sc.id+'">'
   +memberLevelsSorted().map(function(l){
     return '<option'+(sc.level===l.name?" selected":"")+">"+esc(l.name)+"</option>"}).join("")
   +"</select></label>"
   +'<label class="f"><span>开卡价（元）</span><input id="sc-price-'+sc.id+'" type="number" min="0" value="'+(sc.price||0)+'"></label>'
   +'<label class="f"><span>送券金额（元）</span><input id="sc-coupon-'+sc.id+'" type="number" min="0" value="'+(sc.giftCoupon||0)+'"></label>'
   +'<label class="f"><span>券门槛（元）</span><input id="sc-th-'+sc.id+'" type="number" min="0" value="'+(sc.giftThreshold||0)+'"></label>'
   +'<label class="f"><span>送积分</span><input id="sc-points-'+sc.id+'" type="number" min="0" value="'+(sc.giftPoints||0)+'"></label>'
   +'<label class="f"><span>送余额（元）</span><input id="sc-balance-'+sc.id+'" type="number" min="0" value="'+(sc.giftBalance||0)+'"></label>'
   +"</div></div>"
   +mktSwitchHtml(sc.on,"scheme-toggle",sc.id)
   +'<button class="btn pri" data-act="scheme-save" data-id="'+sc.id+'">保存</button>'
   +'<button class="mini red" data-act="scheme-del" data-id="'+sc.id+'">删除</button></div>'}).join("");
 return h+"</div>"}
