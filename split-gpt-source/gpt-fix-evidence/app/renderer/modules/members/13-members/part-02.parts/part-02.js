function csvCell(v){var t=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}
function csvDownload(name,rows){
 /* 专用导出改真xlsx；导入模板保留CSV照格式填 */
 if(!/模板/.test(name)&&typeof impDownloadXlsx==="function"){
  var xr=rows.map(function(r){return r.map(function(v){
   if(typeof v==="string"&&/^-?\d+(\.\d+)?$/.test(v)
    &&!/^1\d{10}$/.test(v)&&v.length<12)return parseFloat(v);
   return v})});
  impDownloadXlsx(xr,String(name).replace(/\.csv$/i,".xlsx"),
   String(name).replace(/\.csv$/i,"").slice(0,31));return}
 download(name,"\ufeff"+rows.map(function(r){return r.map(csvCell).join(",")}).join("\n"),
  "text/csv;charset=utf-8")}
function impParseDelimited(text){
 text=String(text||"").replace(/^\ufeff/,"");
 var first=text.split(/\r?\n/)[0]||"";
 var delim=first.indexOf("\t")>=0?"\t":first.indexOf(";")>first.indexOf(",")?";":",";
 var rows=[],row=[],cell="",inQ=false;
 for(var i=0;i<text.length;i++){var ch=text[i];
  if(inQ){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else inQ=false}
   else cell+=ch}
  else if(ch==='"')inQ=true;
  else if(ch===delim){row.push(cell);cell=""}
  else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&text[i+1]==="\n")i++;
   row.push(cell);cell="";rows.push(row);row=[]}
  else cell+=ch}
 if(cell!==""||row.length){row.push(cell);rows.push(row)}
 return rows.filter(function(r){return r.some(function(c){return String(c).trim()!==""})})}
function __fsc104439(__fsL104438){
__fsL104438.readEntry=function readEntry(name){
  var e=__fsL104438.entries[name];if(!e)return Promise.resolve(null);
  var lp=e.localOff;
  if(lp+30>__fsL104438.buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var nl=__fsL104438.dv.getUint16(lp+26,true),xl=__fsL104438.dv.getUint16(lp+28,true);
  var start=lp+30+nl+xl;
  if(start+e.compSize>__fsL104438.buf.byteLength)return Promise.reject(new Error("Excel 文件损坏"));
  var bytes=new Uint8Array(__fsL104438.buf,start,e.compSize);
  if(e.method===0){
   if(bytes.byteLength>__fsL104438.XLSX_MAX_ENTRY)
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
    if(got>__fsL104438.XLSX_MAX_ENTRY){try{reader.cancel()}catch(err){}
     throw new Error("Excel 内容太大了（解压超限），请拆分后再导入")}
    chunks.push(x.value);return pump()})}
   return pump()}
  return Promise.reject(new Error("Excel 压缩格式不支持，请另存为 CSV 再导入"))};
__fsL104438.xmlText=function xmlText(ab){return ab?new TextDecoder("utf-8").decode(ab):""};
}
function __fsc104442(__fsL104438){
__fsL104438.doc=(new DOMParser().parseFromString(__fsL104438.__up.xmlText(__fsL104438.parts[__fsL104438.si2]),"text/xml"));
__fsL104438.sheetRows=([]);
Array.prototype.forEach.call(__fsL104438.doc.getElementsByTagName("row"),function(r){
    if(__fsL104438.rows.length+__fsL104438.sheetRows.length>=__fsL104438.__up.XLSX_MAX_ROWS)return;
    var row=[];
    Array.prototype.forEach.call(r.getElementsByTagName("c"),function(c){
     var ref=c.getAttribute("r")||"",col=0;
     var letters=(ref.match(/^[A-Z]+/)||[""])[0];
     for(__fsL104438.j=(0);__fsL104438.j<letters.length;__fsL104438.j++)
      col=col*26+(letters.charCodeAt(__fsL104438.j)-64);
     col=Math.max(0,col-1);
     if(col>=__fsL104438.__up.XLSX_MAX_COLS)return;
     var t=c.getAttribute("t"),vEl=c.getElementsByTagName("v")[0];
     var val="";
     if(t==="inlineStr"){var isEl=c.getElementsByTagName("is")[0];
      val=isEl?Array.prototype.map.call(isEl.getElementsByTagName("t"),
       function(x){return x.textContent}).join(""):""}
     else if(vEl){val=vEl.textContent;
      if(t==="s")val=__fsL104438.shared[parseInt(val,10)]||""}
     if(val.length>__fsL104438.__up.XLSX_MAX_CELL){val=val.slice(0,__fsL104438.__up.XLSX_MAX_CELL);__fsL104438.truncatedCells++}
     row[col]=val});
    for(__fsL104438.k=(0);__fsL104438.k<row.length;__fsL104438.k++)if(row[__fsL104438.k]==null)row[__fsL104438.k]="";
    __fsL104438.sheetRows.push(row)});
__fsL104438.sheetRows=__fsL104438.sheetRows.filter(function(r){
    return r.some(function(c){return String(c).trim()!==""})});
}
function __fsc104443(__fsL104438){
if(__fsL104438.si2>1&&__fsL104438.sheetRows.length&&__fsL104438.rows.length&&
      __fsL104438.sheetRows[0].join("\u0001")===__fsL104438.rows[0].join("\u0001"))
    __fsL104438.sheetRows=__fsL104438.sheetRows.slice(1);
__fsL104438.rows=__fsL104438.rows.concat(__fsL104438.sheetRows)
}
function __fsc104445(__fsL104438){
__fsL104438.shared=([]);
if(__fsL104438.parts[0]){__fsL104438.sdoc=(new DOMParser().parseFromString(__fsL104438.__up.xmlText(__fsL104438.parts[0]),"text/xml"));
   Array.prototype.forEach.call(__fsL104438.sdoc.getElementsByTagName("si"),function(si){
    if(__fsL104438.shared.length>=200000)return;
    __fsL104438.shared.push(Array.prototype.map.call(si.getElementsByTagName("t"),
     function(t){return t.textContent}).join("").slice(0,__fsL104438.__up.XLSX_MAX_CELL))})}
__fsL104438.rows=([]);__fsL104438.truncatedCells=(0);
for(__fsL104438.si2=(1);__fsL104438.si2<__fsL104438.parts.length;__fsL104438.si2++){var __fso104444=__fsc104442(__fsL104438);if(!__fso104444)__fso104444=__fsc104443(__fsL104438);if(__fso104444){if(__fso104444.__b)break;if(__fso104444.__c)continue;if(__fso104444.__r)return __fso104444}}
__fsL104438.rows=__fsL104438.rows.filter(function(r){
   return r.some(function(c){return String(c).trim()!==""})});
__fsL104438.rows.sheetCount=__fsL104438.__up.sheetNames.length;
__fsL104438.rows.sheetNames=__fsL104438.__up.sheetNames;
__fsL104438.rows.truncatedCells=__fsL104438.truncatedCells;
if(__fsL104438.__up.sheetNames.length>1)
   window._impSheetNotice="这个 Excel 有 "+__fsL104438.__up.sheetNames.length+" 个工作表，已全部读取";
return {__r:1,v:(__fsL104438.rows)};
}
function __fsd104441(Lup,__this,__args,parts){var __fsL104438={__up:Lup,__this:__this,__args:__args};__fsL104438.parts=parts;var __hs=[__fsc104445];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104438);if(__o&&__o.__r)return __o.v}}
function __fsp104440(__fsL104438){return (function (parts){return __fsd104441(__fsL104438,this,arguments,parts)})}
function __fsc104446(__fsL104438){
__fsL104438.XLSX_MAX_ENTRIES=(200);__fsL104438.XLSX_MAX_ENTRY=(24*1024*1024);__fsL104438.XLSX_MAX_TOTAL=(32*1024*1024);__fsL104438.XLSX_MAX_ROWS=(50000);__fsL104438.XLSX_MAX_COLS=(200);__fsL104438.XLSX_MAX_CELL=(10000);__fsL104438.XLSX_MAX_SHEETS=(20);
if(!__fsL104438.buf||__fsL104438.buf.byteLength>64*1024*1024)
  return {__r:1,v:(Promise.reject(new Error("Excel 文件太大了，请拆分后再导入")))};
__fsL104438.dv=(new DataView(__fsL104438.buf));__fsL104438.eocd=(-1);
for(__fsL104438.i=(__fsL104438.buf.byteLength-22);__fsL104438.i>=Math.max(0,__fsL104438.buf.byteLength-66000);__fsL104438.i--){
  if(__fsL104438.dv.getUint32(__fsL104438.i,true)===0x06054b50){__fsL104438.eocd=__fsL104438.i;break}}
if(__fsL104438.eocd<0)return {__r:1,v:(Promise.reject(new Error("不是有效的 Excel 文件")))};
__fsL104438.count=(__fsL104438.dv.getUint16(__fsL104438.eocd+10,true));__fsL104438.cdOff=(__fsL104438.dv.getUint32(__fsL104438.eocd+16,true));
if(__fsL104438.count>__fsL104438.XLSX_MAX_ENTRIES)
  return {__r:1,v:(Promise.reject(new Error("Excel 里文件太多，已拒绝导入")))};
__fsL104438.entries=({});__fsL104438.p=(__fsL104438.cdOff);__fsL104438.totalUncomp=(0);
for(__fsL104438.n=(0);__fsL104438.n<__fsL104438.count;__fsL104438.n++){
  if(__fsL104438.p+46>__fsL104438.buf.byteLength||__fsL104438.dv.getUint32(__fsL104438.p,true)!==0x02014b50)break;
  __fsL104438.method=(__fsL104438.dv.getUint16(__fsL104438.p+10,true));__fsL104438.compSize=(__fsL104438.dv.getUint32(__fsL104438.p+20,true));__fsL104438.uncompSize=(__fsL104438.dv.getUint32(__fsL104438.p+24,true));
  __fsL104438.nameLen=(__fsL104438.dv.getUint16(__fsL104438.p+28,true));__fsL104438.extraLen=(__fsL104438.dv.getUint16(__fsL104438.p+30,true));__fsL104438.commentLen=(__fsL104438.dv.getUint16(__fsL104438.p+32,true));__fsL104438.localOff=(__fsL104438.dv.getUint32(__fsL104438.p+42,true));
  __fsL104438.name=(new TextDecoder().decode(new Uint8Array(__fsL104438.buf,__fsL104438.p+46,__fsL104438.nameLen)));
  if(__fsL104438.uncompSize>__fsL104438.XLSX_MAX_ENTRY)
   return {__r:1,v:(Promise.reject(new Error("Excel 内容太大了（单表超限），请拆分后再导入")))};
  __fsL104438.totalUncomp+=__fsL104438.uncompSize;
  if(__fsL104438.totalUncomp>__fsL104438.XLSX_MAX_TOTAL)
   return {__r:1,v:(Promise.reject(new Error("Excel 内容太大了（解压超限），请拆分后再导入")))};
  __fsL104438.entries[__fsL104438.name]={method:__fsL104438.method,compSize:__fsL104438.compSize,uncompSize:__fsL104438.uncompSize,localOff:__fsL104438.localOff};
  __fsL104438.p+=46+__fsL104438.nameLen+__fsL104438.extraLen+__fsL104438.commentLen}
}
function __fsc104447(__fsL104438){
__fsL104438.sheetNames=(Object.keys(__fsL104438.entries).filter(function(k){
  return /^xl\/worksheets\/sheet\d+\.xml$/.test(k)})
  .sort(function(a,b){
   return (parseInt(a.match(/sheet(\d+)/)[1],10)||0)-
    (parseInt(b.match(/sheet(\d+)/)[1],10)||0)}));
if(!__fsL104438.sheetNames.length)return {__r:1,v:(Promise.reject(new Error("Excel 里没找到工作表")))};
if(__fsL104438.sheetNames.length>__fsL104438.XLSX_MAX_SHEETS)
  return {__r:1,v:(Promise.reject(new Error("Excel 工作表太多了，请拆分后再导入")))};
return {__r:1,v:((Promise.all([__fsL104438.readEntry("xl/sharedStrings.xml")]
  .concat(__fsL104438.sheetNames.map(__fsL104438.readEntry)))).then(__fsp104440(__fsL104438)))};
}
function impParseXlsx(buf){var __fsL104438={__this:this,__args:arguments};__fsL104438.buf=buf;var __hs=[__fsc104439,__fsc104446,__fsc104447];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104438);if(__o&&__o.__r)return __o.v}}
function __fsc104449(__fsL104448){
__fsL104448.name=(__fsL104448.file.name||"");
if(/\.xls$/i.test(__fsL104448.name)&&!/\.xlsx$/i.test(__fsL104448.name)){
  toast("旧版 .xls 请在 Excel 里另存为 .xlsx 或 CSV 再导入");return {__r:1,v:undefined};}
}
function __fsc104450(__fsL104448){
__fsL104448.file.arrayBuffer().then(function(buf){
  if(/\.xlsx$/i.test(__fsL104448.name))return impParseXlsx(buf);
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
  window._imp={kind:__fsL104448.kind,file:__fsL104448.name,headers:headers,rows:dataRows,
   couponId:window._couponImpTplId||"",
   mapping:impAutoMap(__fsL104448.kind,headers),dup:__fsL104448.kind==="member"?memberImportTpl().dup:IMP_DEFS[__fsL104448.kind].dup[0][0]};
  impModal()})
 .catch(function(err){toast("导入文件读取失败："+(err&&err.message?err.message:"格式不对"))})
}
function impReadFile(file,kind){var __fsL104448={__this:this,__args:arguments};__fsL104448.file=file;__fsL104448.kind=kind;var __hs=[__fsc104449,__fsc104450];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104448);if(__o&&__o.__r)return __o.v}}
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
function __fsc104452(__fsL104451){
__fsL104451.phone=(couponImpNormPhone(__fsL104451.d&&__fsL104451.d.phone));
__fsL104451.cardNo=(String((__fsL104451.d&&__fsL104451.d.cardNo)||"").trim());
if(!__fsL104451.phone&&!__fsL104451.cardNo)return {__r:1,v:({mem:null,error:"手机号和会员卡号至少填一项"})};
if(__fsL104451.phone&&!/^1[3-9]\d{9}$/.test(__fsL104451.phone))
  return {__r:1,v:({mem:null,error:"手机号不对（要 11 位手机号）；没有手机号可只填会员卡号"})};
__fsL104451.byPhone=(__fsL104451.phone?S.members.filter(function(m){return m.phone===__fsL104451.phone})[0]:null);
__fsL104451.byCards=(__fsL104451.cardNo?S.members.filter(function(m){
  return String(m.cardNo||"").trim()===__fsL104451.cardNo}):[]);
if(__fsL104451.cardNo&&__fsL104451.byCards.length>1)
  return {__r:1,v:({mem:null,error:"卡号 "+__fsL104451.cardNo+" 对应多个会员，不能确定发给谁"})};
__fsL104451.byCard=(__fsL104451.byCards[0]||null);
}
function __fsc104453(__fsL104451){
if(__fsL104451.phone&&__fsL104451.cardNo){
  if(!__fsL104451.byPhone&&!__fsL104451.byCard)return {__r:1,v:({mem:null,error:"手机号和卡号都不是会员，跳过不发"})};
  if(!__fsL104451.byPhone)return {__r:1,v:({mem:null,error:"手机号不是会员，但卡号是会员，两项对不上，跳过不发"})};
  if(!__fsL104451.byCard)return {__r:1,v:({mem:null,error:"卡号不是会员，但手机号是会员，两项对不上，跳过不发"})};
  if(__fsL104451.byPhone.id!==__fsL104451.byCard.id)
   return {__r:1,v:({mem:null,error:"手机号和卡号不是同一个会员，跳过不发"})};
  return {__r:1,v:({mem:__fsL104451.byCard,error:""})};}
if(__fsL104451.cardNo)return {__r:1,v:(__fsL104451.byCard?{mem:__fsL104451.byCard,error:""}
  :{mem:null,error:"卡号不是会员，跳过不发"})};
return {__r:1,v:(__fsL104451.byPhone?{mem:__fsL104451.byPhone,error:""}
  :{mem:null,error:"手机号不是会员，跳过不发"})};
}
function couponImpFindMember(d){var __fsL104451={__this:this,__args:arguments};__fsL104451.d=d;var __hs=[__fsc104452,__fsc104453];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104451);if(__o&&__o.__r)return __o.v}}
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
function __fsc104455(__fsL104454){
if(__fsL104454.kind==="member")return {__r:1,v:((__fsL104454.d.name==="王先生"&&__fsL104454.d.phone==="13800001111"&&(__fsL104454.d.cardNo==="100001"||__fsL104454.d.cardNo==="100002"))
  ||(__fsL104454.d.name==="李女士"&&__fsL104454.d.phone==="13900002222"&&(__fsL104454.d.cardNo==="100001"||__fsL104454.d.cardNo==="100002")))};
}
