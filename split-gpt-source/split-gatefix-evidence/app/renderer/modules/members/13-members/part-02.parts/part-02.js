function impParseXlsx(buf){
 /* T691 解压上限: 条目数/单条解压/总解压/行数/列数/单格全封顶,
    zip 炸弹式 xlsx 明确拒绝不撑爆渲染进程; 多工作表全部读取并提示 */
 var XLSX_MAX_ENTRIES=200,XLSX_MAX_ENTRY=24*1024*1024,XLSX_MAX_TOTAL=32*1024*1024,
  XLSX_MAX_ROWS=50000,XLSX_MAX_COLS=200,XLSX_MAX_CELL=10000,XLSX_MAX_SHEETS=20;
 if(!buf||buf.byteLength>64*1024*1024)
  return Promise.reject(new Error("Excel 文件太大了，请拆分后再导入"));
 var dv=new DataView(buf),eocd=-1;
 for(var i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-66000);i--){
  if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}}
 if(eocd<0)return Promise.reject(new Error("不是有效的 Excel 文件"));
 var count=dv.getUint16(eocd+10,true),cdOff=dv.getUint32(eocd+16,true);
 if(count>XLSX_MAX_ENTRIES)
  return Promise.reject(new Error("Excel 里文件太多，已拒绝导入"));
 var entries={},p=cdOff,totalUncomp=0;
 for(var n=0;n<count;n++){
  if(p+46>buf.byteLength||dv.getUint32(p,true)!==0x02014b50)break;
  var method=dv.getUint16(p+10,true),compSize=dv.getUint32(p+20,true),
   uncompSize=dv.getUint32(p+24,true);
  var nameLen=dv.getUint16(p+28,true),extraLen=dv.getUint16(p+30,true),
   commentLen=dv.getUint16(p+32,true),localOff=dv.getUint32(p+42,true);
  var name=new TextDecoder().decode(new Uint8Array(buf,p+46,nameLen));
  if(uncompSize>XLSX_MAX_ENTRY)
   return Promise.reject(new Error("Excel 内容太大了（单表超限），请拆分后再导入"));
  totalUncomp+=uncompSize;
  if(totalUncomp>XLSX_MAX_TOTAL)
   return Promise.reject(new Error("Excel 内容太大了（解压超限），请拆分后再导入"));
  entries[name]={method:method,compSize:compSize,uncompSize:uncompSize,localOff:localOff};
  p+=46+nameLen+extraLen+commentLen}
 function readEntry(name){
  var e=entries[name];if(!e)return Promise.resolve(null);
  var lp=e.localOff;
  if(lp+30>buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var nl=dv.getUint16(lp+26,true),xl=dv.getUint16(lp+28,true);
  var start=lp+30+nl+xl;
  if(start+e.compSize>buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var bytes=new Uint8Array(buf,start,e.compSize);
  if(e.method===0){
   if(bytes.byteLength>XLSX_MAX_ENTRY)
    return Promise.reject(new Error("Excel 内容太大了，请拆分后再导入"));
   return Promise.resolve(bytes.buffer.slice(
    bytes.byteOffset,bytes.byteOffset+bytes.byteLength))}
  if(e.method===8&&window.DecompressionStream){
   var stream=new Blob([bytes]).stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
   /* 流式读并封顶: 中央目录谎报大小也拦得住 */
   var reader=stream.getReader(),chunks=[],got=0;
   function pump(){return reader.read().then(function(x){
    if(x.done){
     var out=new Uint8Array(got),off=0;
     chunks.forEach(function(c){out.set(c,off);off+=c.byteLength});
     return out.buffer}
    got+=x.value.byteLength;
    if(got>XLSX_MAX_ENTRY){try{reader.cancel()}catch(err){}
     throw new Error("Excel 内容太大了（解压超限），请拆分后再导入")}
    chunks.push(x.value);return pump()})}
   return pump()}
  return Promise.reject(new Error("Excel 压缩格式不支持，请另存为 CSV 再导入"))}
 function xmlText(ab){return ab?new TextDecoder("utf-8").decode(ab):""}
 var sheetNames=Object.keys(entries).filter(function(k){
  return /^xl\/worksheets\/sheet\d+\.xml$/.test(k)})
  .sort(function(a,b){
   return (parseInt(a.match(/sheet(\d+)/)[1],10)||0)-
    (parseInt(b.match(/sheet(\d+)/)[1],10)||0)});
 if(!sheetNames.length)return Promise.reject(new Error("Excel 里没找到工作表"));
 if(sheetNames.length>XLSX_MAX_SHEETS)
  return Promise.reject(new Error("Excel 工作表太多了，请拆分后再导入"));
 return Promise.all([readEntry("xl/sharedStrings.xml")]
  .concat(sheetNames.map(readEntry)))
 .then(function(parts){
  var shared=[];
  if(parts[0]){var sdoc=new DOMParser().parseFromString(xmlText(parts[0]),"text/xml");
   Array.prototype.forEach.call(sdoc.getElementsByTagName("si"),function(si){
    if(shared.length>=200000)return;
    shared.push(Array.prototype.map.call(si.getElementsByTagName("t"),
     function(t){return t.textContent}).join("").slice(0,XLSX_MAX_CELL))})}
  var rows=[],truncatedCells=0;
  for(var si2=1;si2<parts.length;si2++){
   var doc=new DOMParser().parseFromString(xmlText(parts[si2]),"text/xml");
   var sheetRows=[];
   Array.prototype.forEach.call(doc.getElementsByTagName("row"),function(r){
    if(rows.length+sheetRows.length>=XLSX_MAX_ROWS)return;
    var row=[];
    Array.prototype.forEach.call(r.getElementsByTagName("c"),function(c){
     var ref=c.getAttribute("r")||"",col=0;
     var letters=(ref.match(/^[A-Z]+/)||[""])[0];
     for(var j=0;j<letters.length;j++)
      col=col*26+(letters.charCodeAt(j)-64);
     col=Math.max(0,col-1);
     if(col>=XLSX_MAX_COLS)return;
     var t=c.getAttribute("t"),vEl=c.getElementsByTagName("v")[0];
     var val="";
     if(t==="inlineStr"){var isEl=c.getElementsByTagName("is")[0];
      val=isEl?Array.prototype.map.call(isEl.getElementsByTagName("t"),
       function(x){return x.textContent}).join(""):""}
     else if(vEl){val=vEl.textContent;
      if(t==="s")val=shared[parseInt(val,10)]||""}
     if(val.length>XLSX_MAX_CELL){val=val.slice(0,XLSX_MAX_CELL);truncatedCells++}
     row[col]=val});
    for(var k=0;k<row.length;k++)if(row[k]==null)row[k]="";
    sheetRows.push(row)});
   sheetRows=sheetRows.filter(function(r){
    return r.some(function(c){return String(c).trim()!==""})});
   if(si2>1&&sheetRows.length&&rows.length&&
      sheetRows[0].join("\u0001")===rows[0].join("\u0001"))
    sheetRows=sheetRows.slice(1); /* 后续表同表头只读一次 */
   rows=rows.concat(sheetRows)}
  rows=rows.filter(function(r){
   return r.some(function(c){return String(c).trim()!==""})});
  rows.sheetCount=sheetNames.length;
  rows.sheetNames=sheetNames;
  rows.truncatedCells=truncatedCells;
  if(sheetNames.length>1)
   window._impSheetNotice="这个 Excel 有 "+sheetNames.length+" 个工作表，已全部读取";
  return rows})}
function impReadFile(file,kind){
 var name=file.name||"";
 if(/\.xls$/i.test(name)&&!/\.xlsx$/i.test(name)){
  toast("旧版 .xls 请在 Excel 里另存为 .xlsx 或 CSV 再导入");return}
 file.arrayBuffer().then(function(buf){
  if(/\.xlsx$/i.test(name))return impParseXlsx(buf);
  var text=new TextDecoder("utf-8").decode(buf);
  if(text.indexOf("\ufffd")>=0){
   try{text=new TextDecoder("gb18030").decode(buf)}catch(e){}}
  return impParseDelimited(text)})
 .then(function(rows){
  if(window._impSheetNotice){toast(window._impSheetNotice);window._impSheetNotice=""}
  if(!rows||rows.length<2){toast("导入文件没有数据行，先下载模板照格式填");return}
  var headers=rows[0].map(function(h){
   return String(h||"").trim().replace(/\*+$/,"").trim()});
  var dataRows=rows.slice(1).filter(function(r){
   return !/^提示[:：]/.test(String((r&&r[0])||"").trim())});
  window._imp={kind:kind,file:name,headers:headers,rows:dataRows,
   couponId:window._couponImpTplId||"",
   mapping:impAutoMap(kind,headers),dup:kind==="member"?memberImportTpl().dup:IMP_DEFS[kind].dup[0][0]};
  impModal()})
 .catch(function(err){toast("导入文件读取失败："+(err&&err.message?err.message:"格式不对"))})}
function impAutoMap(kind,headers){
 var map={};
 IMP_DEFS[kind].fields.forEach(function(f){
  var idx=-1;
  f[2].forEach(function(a){
   if(idx<0)idx=headers.findIndex(function(h){
    return h.toLowerCase()===a.toLowerCase()})});
  map[f[0]]=idx});
 return map}
function impVal(row,mapping,key){
 var idx=mapping[key];
 return idx==null||idx<0?"":String(row[idx]==null?"":row[idx]).trim()}
function impNum(v){var n=parseFloat(String(v||"").replace(/[¥,\s]/g,""));
 return isNaN(n)?null:n}
var COUPON_IMP_TYPES=["满减券","折扣券","菜品券","代金券","兑换券"];
function couponImpNormPhone(v){return String(v||"").replace(/[\s\-]/g,"")
 .replace(/^\+?86(?=1\d{10}$)/,"")}
function couponImpFindMember(d){
 var phone=couponImpNormPhone(d&&d.phone);
 var cardNo=String((d&&d.cardNo)||"").trim();
 if(!phone&&!cardNo)return{mem:null,error:"手机号和会员卡号至少填一项"};
 if(phone&&!/^1[3-9]\d{9}$/.test(phone))
  return{mem:null,error:"手机号不对（要 11 位手机号）；没有手机号可只填会员卡号"};
 var byPhone=phone?S.members.filter(function(m){return m.phone===phone})[0]:null;
 var byCards=cardNo?S.members.filter(function(m){
  return String(m.cardNo||"").trim()===cardNo}):[];
 if(cardNo&&byCards.length>1)
  return{mem:null,error:"卡号 "+cardNo+" 对应多个会员，不能确定发给谁"};
 var byCard=byCards[0]||null;
 if(phone&&cardNo){
  if(!byPhone&&!byCard)return{mem:null,error:"手机号和卡号都不是会员，跳过不发"};
  if(!byPhone)return{mem:null,error:"手机号不是会员，但卡号是会员，两项对不上，跳过不发"};
  if(!byCard)return{mem:null,error:"卡号不是会员，但手机号是会员，两项对不上，跳过不发"};
  if(byPhone.id!==byCard.id)
   return{mem:null,error:"手机号和卡号不是同一个会员，跳过不发"};
  return{mem:byCard,error:""}}
 if(cardNo)return byCard?{mem:byCard,error:""}
  :{mem:null,error:"卡号不是会员，跳过不发"};
 return byPhone?{mem:byPhone,error:""}
  :{mem:null,error:"手机号不是会员，跳过不发"}}
function couponImpParse(d){
 var type=(d.type||"").trim();
 if(type&&COUPON_IMP_TYPES.indexOf(type)<0){
  var hit=COUPON_IMP_TYPES.filter(function(t){
   return t.indexOf(type)>=0||type.indexOf(t.replace("券",""))>=0})[0];
  type=hit||type}
 var amt=impNum(d.amount),threshold=impNum(d.threshold);
 var expireAt=d.expireAt?impExcelDate(d.expireAt):"";
 var count=parseInt(d.count,10);if(isNaN(count)||count<1)count=1;
 if(count>100)count=100;
 var discountRate=0,amount=0;
 if(type==="折扣券"&&amt!=null){
  discountRate=amt>10&&amt<=100?Math.round(amt)/10:amt}
 else if(amt!=null)amount=amt;
 return{type:type,amount:amount,discountRate:discountRate,
  threshold:threshold==null?null:threshold,expireAt:expireAt,count:count,
  amtGiven:d.amount!=null&&String(d.amount).trim()!==""}}
function couponImpFindTpl(name,parsed){
 ensureMarketingCfg();
 var byName=S.coupons.filter(function(c){return c.name===name});
 if(!byName.length)return null;
 if(!parsed.amtGiven&&!parsed.type)return byName[0];
 var exact=byName.filter(function(c){
  return (!parsed.type||c.type===parsed.type)
   &&(!parsed.amtGiven||((c.amount||0)===parsed.amount
     &&(c.discountRate||0)===parsed.discountRate))
   &&(parsed.threshold==null||(c.threshold||0)===parsed.threshold)})[0];
 return exact||null}
function couponImpMakeTpl(name,parsed){
 var days=30;
 if(parsed.expireAt){
  days=Math.max(1,Math.round((new Date(parsed.expireAt)
   -new Date(localToday()))/86400000))}
 var tpl={id:uid("c"),name:name,type:parsed.type||"满减券",
  threshold:parsed.threshold==null?0:parsed.threshold,
  amount:parsed.amount,discountRate:parsed.discountRate,maxOff:0,
  dishId:"",dishName:"",cat:"",channels:"堂食,外卖,自提",
  timeFrom:"",timeTo:"",weekdays:"",perOrderLimit:1,delayDays:0,
  expireRemindDays:3,phoneLimit:9999,price:0,grabStart:"",
  grabDailyLimit:0,desc:"会员优惠券导入",stackable:true,
  refundReturn:true,transferable:false,stock:0,days:days,
  perLimit:9999,issued:0,used:0,scope:"全场",on:true};
 S.coupons.unshift(tpl);return tpl}
function couponImpIssue(m,tpl,count,expireAt){
 var issueTpl=Object.assign({},tpl);
 if(expireAt)issueTpl.days=Math.max(1,Math.round(
  (new Date(expireAt)-new Date(localToday()))/86400000));
 var gate=Object.assign({},tpl,{on:true,stock:999999,
  perLimit:999999,phoneLimit:999999});
 var done=0;
 for(var i=0;i<count;i++){
  if(!couponIssueLimited(gate,[m],"会员优惠券导入",issueTpl))break;
  if(expireAt&&m.coupons[0])m.coupons[0].expireAt=expireAt;
  done++}
 if(done){tpl.issued=(tpl.issued||0)+done;
  tpl.stock=Math.max(0,(tpl.stock||0)-done)}
 return done}
function couponImpTplRows(){
 return[["手机号","会员卡号","优惠券名称*","类型","面额或折扣","满多少可用","有效期至","张数"],
  ["提示：手机号和会员卡号二选一必填（没有手机号只填卡号也可以），卡号六位数字；优惠券名称必填；券发到对应会员账户；都填时必须对应同一会员；本行不用删，导入自动跳过"],
  ["13800001111","","满100减15回头券","满减券","15","100","","1"],
  ["","100001","9折券","折扣券","9","0","","2"],
  ["13700003333","","代金券50","代金券","50","0","2026-12-31","1"]]}
function couponPhonesTplRows(){
 return[["手机号","会员卡号","张数"],
  ["提示：手机号和会员卡号二选一必填（没有手机号只填卡号也可以），卡号六位数字；券发到对应会员账户；都填时必须对应同一会员；本行不用删，导入自动跳过"],
  ["13800001111","","1"],["","100001","2"]]}
function impIsExampleRow(kind,d){
 if(kind==="member")return (d.name==="王先生"&&d.phone==="13800001111"&&(d.cardNo==="100001"||d.cardNo==="100002"))
  ||(d.name==="李女士"&&d.phone==="13900002222"&&(d.cardNo==="100001"||d.cardNo==="100002"));
 if(kind==="dish")return (d.name==="招牌水煮鱼"&&d.cat==="招牌菜"&&String(d.price)==="88")
  ||(d.name==="清炒时蔬"&&d.cat==="素菜"&&String(d.price)==="18");
 if(kind==="stock")return (d.name==="鸭血"&&String(d.qty)==="10"&&d.supplier==="蔬菜配送中心")
  ||(d.name==="五花肉"&&String(d.qty)==="12"&&d.supplier==="鑫源肉类批发");
 if(kind==="memberCoupon")return (d.phone==="13800001111"&&d.name==="满100减15回头券")
  ||(d.phone==="13900002222"&&d.name==="9折券")
  ||(!d.phone&&String(d.cardNo||"").trim()==="100001"&&d.name==="9折券")
  ||(d.phone==="13700003333"&&d.name==="代金券50");
 if(kind==="couponPhones")return (d.phone==="13800001111"&&String(d.count)==="1")
  ||(d.phone==="13900002222"&&String(d.count)==="2")
  ||(!d.phone&&String(d.cardNo||"").trim()==="100001"&&String(d.count)==="2");
 return false}
