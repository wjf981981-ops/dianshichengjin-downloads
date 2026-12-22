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
function __fsc104606(__fsL104605){
__fsL104605.colName=function colName(i){var s="";i++;
  while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}
  return s};
}
function __fsc104607(__fsL104605){
__fsL104605.opts=__fsL104605.opts||{};
__fsL104605.nCol=(Math.max.apply(null,__fsL104605.rows.map(function(r){return r.length}).concat([1])));
__fsL104605.widths=([]);
for(__fsL104605.wi=(0);__fsL104605.wi<__fsL104605.nCol;__fsL104605.wi++){__fsL104605.mw=(8);
  __fsL104605.rows.forEach(function(r,ri){var v=r[__fsL104605.wi];if(v==null)return;
   if(ri===0&&__fsL104605.opts.titleRows)return;
   var t=String(v),w=0;t.split("").forEach(function(ch){w+=ch.charCodeAt(0)>255?2:1});
   __fsL104605.mw=Math.max(__fsL104605.mw,Math.min(42,w+2))});__fsL104605.widths.push(__fsL104605.mw)}
__fsL104605.hdr=(__fsL104605.opts.headerRow!=null?__fsL104605.opts.headerRow:0);
}
function __fsc104608(__fsL104605){
__fsL104605.sheet=('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  +'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
  +'<sheetViews><sheetView workbookViewId="0"><pane ySplit="'+(__fsL104605.hdr+1)
  +'" topLeftCell="A'+(__fsL104605.hdr+2)+'" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
  +'<sheetFormatPr defaultRowHeight="18"/><cols>'
  +__fsL104605.widths.map(function(w,i){return '<col min="'+(i+1)+'" max="'+(i+1)
   +'" width="'+w+'" customWidth="1"/>'}).join("")+"</cols>"
  +"<sheetData>"
  +__fsL104605.rows.map(function(r,ri){
    var isTitle=__fsL104605.opts.titleRows&&ri===0,isHead=ri===__fsL104605.hdr,
     isTotal=ri>__fsL104605.hdr&&/^(累计|合计|总计)/.test(String(r[1]||r[0]||""));
    return '<row r="'+(ri+1)+'"'+(isTitle?' ht="26" customHeight="1"':"")+'>'
     +r.map(function(c,ci){
      var req=ri===0&&/\*$/.test(String(c||""));
      var st=req?1:isTitle?2:isHead?3:isTotal?5:0;
      if(typeof c==="number"&&isFinite(c))
       return '<c r="'+__fsL104605.colName(ci)+(ri+1)+'" s="'+(isHead||isTotal?st:4)+'"><v>'
        +(Math.round(c*100)/100)+"</v></c>";
      return '<c r="'+__fsL104605.colName(ci)+(ri+1)+'" s="'+st
       +'" t="inlineStr"><is><t>'
       +impXmlEsc(c)+"</t></is></c>"}).join("")+"</row>"}).join("")
  +"</sheetData>"
  +(__fsL104605.opts.titleRows?'<mergeCells count="1"><mergeCell ref="A1:'
   +__fsL104605.colName(__fsL104605.nCol-1)+'1"/></mergeCells>':"")
  +'<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>'
  +'</worksheet>');
__fsL104605.blob=(impZipStore([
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
   +'<sheets><sheet name="'+impXmlEsc(String(__fsL104605.sheetName||"报表").slice(0,31))+'" sheetId="1" r:id="rId1"/></sheets></workbook>'},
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
  {name:"xl/worksheets/sheet1.xml",text:__fsL104605.sheet}]));
__fsL104605.a=(document.createElement("a"));
__fsL104605.a.href=URL.createObjectURL(__fsL104605.blob);
__fsL104605.a.download=__fsL104605.filename;
__fsL104605.a.click();
setTimeout(function(){URL.revokeObjectURL(__fsL104605.a.href)},2000)
}
function impDownloadXlsx(rows,filename,sheetName,opts){var __fsL104605={__this:this,__args:arguments};__fsL104605.rows=rows;__fsL104605.filename=filename;__fsL104605.sheetName=sheetName;__fsL104605.opts=opts;var __hs=[__fsc104606,__fsc104607,__fsc104608];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104605);if(__o&&__o.__r)return __o.v}}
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
function __fsc104610(__fsL104609){
ensureMemberCfg();
__fsL104609.days=(S.memberRules.pointsValidDays||0);
if(!__fsL104609.days){if(__fsL104609.manual)toast("积分有效期设为长期，不清理");return {__r:1,v:(0)};}
__fsL104609.n=(0);
}
function __fsc104611(__fsL104609){
S.members.forEach(function(m){
  /* T778 按批次过期: 只清已到期批次, 未到期批次保留;
     老会员无批次先合成历史批次, 无到期日按有效期从今天起算补生成 */
  pointsBatchReconcile(m,Math.max(0,+m.points||0));
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&!b.expireAt)b.expireAt=couponDatePlus(__fsL104609.days)});
  var expired=0,expiredBatches=0;
  (m.pointsBatches||[]).forEach(function(b){
   if(+b.remain>0&&b.expireAt&&localToday()>b.expireAt){
    expired+=+b.remain;expiredBatches++;b.remain=0}});
  if(expired>0){
   m.pointsBatches=m.pointsBatches.filter(function(b){return +b.remain>0});
   m.points=Math.max(0,(+m.points||0)-expired);
   memberLedger(m,"积分过期",0,-expired,
    "积分到期清零（"+expiredBatches+"个批次）");
   pointsBatchRefreshExpire(m);__fsL104609.n++}
  else pointsBatchRefreshExpire(m)});
if(__fsL104609.n>0&&typeof save==="function")save();
}
function __fsc104612(__fsL104609){
if(__fsL104609.manual){render();toast(__fsL104609.n?"已清理 "+__fsL104609.n+" 位会员的过期积分":"没有过期积分")}
return {__r:1,v:(__fsL104609.n)};
}
function memPointsExpireCheck(manual){var __fsL104609={__this:this,__args:arguments};__fsL104609.manual=manual;var __hs=[__fsc104610,__fsc104611,__fsc104612];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104609);if(__o&&__o.__r)return __o.v}}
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
