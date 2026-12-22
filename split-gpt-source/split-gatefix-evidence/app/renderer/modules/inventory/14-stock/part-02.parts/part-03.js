if(!window._stkScanBound){window._stkScanBound=1;
 document.addEventListener("keydown",function(e){
  if(e.key!=="Enter"||!e.target||e.isComposing)return;
  var act=e.target.id==="stk-scan"?"stk-scan-in"
   :e.target.id==="cnt-scan"?"cnt-scan":null;
  if(!act)return;
  e.preventDefault();
  var b=document.querySelector('[data-act="'+act+'"]');
  if(b)b.click()})}
function cntApplySheet(sh,who){
 if(sh.status==="已确认")return sh; /* 重复确认不重复调整库存 */
 var diffs=[],diffVal=0;
 /* 盘点期间还在营业出入库：账面按建单后流水净变动修正，
    差异只算真盘盈盘亏，不把期间卖掉的重复扣一遍 */
 cntItems(sh).forEach(function(x){
  if(x.actual==null)return;
  var moved=0;
  var _ledgers=sh.ledgerSeqVer===2
   ?(S.stockLedger||[]).concat(S.stockLedgerArchive||[])
   :(S.stockLedger||[]);
  _ledgers.forEach(function(l,li){
   /* 单调seq判期间: 流水封顶/归档后 length 不变, 不能靠长度增量数新增 */
   var after=sh.ledgerSeqVer===2
    ?(l._seq||0)>(sh.ledgerSeq||0)
    :sh.ledgerSeq!=null
    ?li<Math.max(0,(S.stockLedger||[]).length-sh.ledgerSeq)
    :String(l.time||"")>String(sh.createdAt||sh.time||"");
   if((l.invId?l.invId===x.invId:l.name===x.name)
    &&after&&l.type!=="盘点调整")moved+=l.qty||0});
  if(moved)x.book=r3(x.book+moved)});
 cntItems(sh).forEach(function(x){
  var diff=cntDiff(x);if(diff==null)return;
  x.diff=diff;
  if(diff===0)return;
  diffs.push({invId:x.invId,name:x.name,cat1:x.cat1,cat2:x.cat2,cat3:x.cat3,
   book:x.book,actual:x.actual,diff:diff,unit:x.unit,cost:x.cost||0,
   reason:x.reason||"",note:x.note||""});
  diffVal+=diff*(x.cost||0);
  var inv=invById(x.invId);
  if(inv){
   if(diff>0)invAdd(inv,diff,x.cost||inv.cost||0,inv.expire);
   else invConsume(inv,-diff);
   stockLedgerAdd("盘点调整",inv,diff,
    sh.no+" 实盘 "+x.actual+x.unit
    +(x.reason?" · "+x.reason:"")+(x.note?" · "+x.note:""),
    r2(diff*(x.cost||0)))}
  else x.missing=1});
 sh.diffs=diffs;sh.diffVal=r2(diffVal);sh.scope=cntItems(sh).length;
 sh.status="已确认";sh.confirmedAt=localToday()+" "+nowT();sh.time=sh.confirmedAt;
 sh.approver=who||loginPersonName()||"";
 log("盘点",sh.no+" 差异 "+diffs.length+" 项 金额 "+money(diffVal));
 return sh}
function cntDiffText(x){
 var d=cntDiff(x);
 if(d==null)return '<span class="badge b-off">未盘</span>';
 if(d===0)return '<span class="muted">无差异</span>';
 var v=r2(d*(x.cost||0));
 var rate=x.book?Math.round(d/x.book*1000)/10:null;
 return '<span class="'+(d>0?"cnt-diff-gain":"cnt-diff-loss")+'">'
  +(d>0?"盘盈 +":"盘亏 ")+d+esc(x.unit)+" · "+money(v)
  +(rate!=null?" · "+(rate>0?"+":"")+rate+"%":"")+"</span>"}
function cntInput(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(!x)return;
 var v=el.value.trim();
 x.actual=v===""?null:parseFloat(v);
 if(x.actual!=null&&isNaN(x.actual))x.actual=null;
 sh.updatedAt=localToday()+" "+nowT();
 var cell=document.getElementById("cnt-diff-"+idx);
 if(cell)cell.innerHTML=cntDiffText(x);
 var row=document.getElementById("cnt-row-"+idx);
 if(row)row.className=x.actual==null?"cnt-uncounted":"";
 cntRefreshSummary();save()}
function cntReason(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(x){x.reason=el.value;save()}}
function cntNote(idx,el){
 var sh=cntActiveSheet();if(!sh)return;
 var x=cntItems(sh)[idx];if(x){x.note=el.value;save()}}
function cntRefreshSummary(){
 var sh=cntActiveSheet();if(!sh)return;
 var o=cntSummary(sh),box=document.getElementById("cntSummary");
 if(box)box.innerHTML=cntSummaryHtml(sh,o)}
function cntSummaryHtml(sh,o){
 o=o||cntSummary(sh);
 return '<div class="kpi">'
  +'<div class="card"><div class="l">应盘</div><div class="v">'+o.scope+' 项</div></div>'
  +'<div class="card"><div class="l">已盘</div><div class="v">'+o.counted+' 项</div></div>'
  +'<div class="card"><div class="l">未盘</div><div class="v">'+o.uncounted+' 项</div></div>'
  +'<div class="card"><div class="l">差异</div><div class="v">'+o.diffN+' 项</div></div>'
  +'<div class="card"><div class="l">盘盈</div><div class="v">'+o.gainN+' 项 · '+money(o.gainVal)+'</div></div>'
  +'<div class="card"><div class="l">盘亏</div><div class="v">'+o.lossN+' 项 · '+money(o.lossVal)+'</div></div>'
  +'<div class="card"><div class="l">净差异</div><div class="v">'+money(o.diffVal)
  +(o.bookVal?"（"+(o.diffRate>0?"+":"")+o.diffRate+"%）":"")+'</div></div></div>'}
function cntCycleDays(c){return {"每日":1,"每周":7,"每半月":15,"每月":30}[c]||7}
function cntDueInfo(){
 var last="";
 (S.countSheets||[]).forEach(function(sh){
  if(cntStatus(sh)!=="已确认")return;
  var d=String(sh.confirmedAt||sh.time||"").slice(0,10);
  if(d>last)last=d});
 var cycle=S.stockRules.countCycle||"每周";
 if(!last)return {last:"",due:"",overdue:true,cycle:cycle,
  text:"还没盘过点，该盘了"};
 var dueD=new Date(last+"T00:00:00");
 dueD.setDate(dueD.getDate()+cntCycleDays(cycle));
 var due=dueD.getFullYear()+"-"
  +String(dueD.getMonth()+1).padStart(2,"0")+"-"
  +String(dueD.getDate()).padStart(2,"0");
 var overdue=localToday()>=due;
 return {last:last,due:due,overdue:overdue,cycle:cycle,
  text:"上次盘点 "+last+" · 周期"+cycle+" · "
   +(overdue?"已到期（"+due+"），该盘了":"下次 "+due)}}
function cntScopeCat(){
 var c1=$("#cnt-c1"),c2=$("#cnt-c2"),c3=$("#cnt-c3");
 if(!c1||!c2||!c3)return;
 c2.innerHTML=stockCatOptions(2,c1.value,null,c2.value);
 c3.innerHTML=stockCatOptions(3,c1.value,c2.value,c3.value)}
function cntNewFormHtml(){
 var tree=stockCatTree(),c1=Object.keys(tree)[0]||"食材";
 var c2=Object.keys(tree[c1]||{})[0]||"";
 return '<div class="card" id="cntNew"><h3 style="margin:0 0 12px;font-size:19px">新建盘点单</h3>'
  +'<div class="mp-form">'
  +'<label class="f"><span>盘点范围</span><select id="cnt-level">'
  +["全部原料","一级分类","二级分类","三级分类"].map(function(t){
    return "<option>"+t+"</option>"}).join("")+"</select></label>"
  +'<label class="f"><span>一级分类</span><select id="cnt-c1" onchange="cntScopeCat()">'
  +stockCatOptions(1,null,null,c1)+"</select></label>"
  +'<label class="f"><span>二级分类</span><select id="cnt-c2" onchange="cntScopeCat()">'
  +stockCatOptions(2,c1,null,c2)+"</select></label>"
  +'<label class="f"><span>三级分类</span><select id="cnt-c3">'
  +stockCatOptions(3,c1,c2,"")+"</select></label>"
  +'<label class="f"><span>盘点人</span><input id="cnt-counter" value="'
  +esc(loginPersonName()||"")+'" placeholder="谁盘填谁"></label>'
  +'<label class="switch"><input type="checkbox" id="cnt-blind"> 盲盘（不显示账面数）</label>'
  +'<label class="switch"><input type="checkbox" id="cnt-audit"> 要审核（提交后审核确认才调整库存）</label>'
  +"</div>"
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="cnt-create">新建并开始盘点</button>'
  +'<span class="muted">明盘 · 一步确认</span></div></div>'}
