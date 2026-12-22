document.addEventListener("input",function(e){
 if(e.target.id==="br-tt-size"){var _v=document.getElementById("br-tt-size-v");if(_v)_v.textContent=e.target.value+"%"}
 if(e.target.id&&e.target.id.indexOf("tb-")===0)tbPreviewRefresh();
 var _nbg=e.target.getAttribute&&e.target.getAttribute("data-namebg");
 if(_nbg){var _nc=nameBgCfg();_nc[_nbg]=e.target.value;
  if(_nbg!=="text")_nc.preset="custom";applyNameBg();save()}
 if(e.target.hasAttribute&&e.target.hasAttribute("data-namebg-grad")){
  nameBgCfg().grad=e.target.checked;nameBgCfg().preset="custom";
  applyNameBg();save()}
 if(e.target.getAttribute&&(e.target.getAttribute("data-tbl-font")||e.target.getAttribute("data-tbl-font-num"))){
  if(!S.theme)S.theme={};
  S.theme.tblFont=Math.min(160,Math.max(80,parseInt(e.target.value,10)||112));
  themeLiveVar("--tbl-font",String(S.theme.tblFont/100));
  $$("[data-tbl-font],[data-tbl-font-num]").forEach(function(x){if(x!==e.target)x.value=S.theme.tblFont})}
 var _tsz=e.target.getAttribute&&(e.target.getAttribute("data-tbl-size")
  ||e.target.getAttribute("data-tbl-size-num"));
 if(_tsz)tableCardSizeApply(_tsz,e.target.value);
 /* 排列数量输入即生效：立刻保存并应用到页面上可见的桌台网格，不等失焦 */
 var _lan=e.target.getAttribute&&e.target.getAttribute("data-tbl-layout-num");
 if(_lan==="cols"||_lan==="rows"){
  if(!S.theme.tableLayout)S.theme.tableLayout={};
  S.theme.tableLayout[_lan]=Math.max(0,Math.min(20,parseInt(e.target.value,10)||0));
  save();
  $$(".grid-tables").forEach(function(g){
   if(!g.classList.contains("tbl-size-preview"))g.style.cssText=tableGridStyle()})}
 var _rlan=e.target.getAttribute&&e.target.getAttribute("data-res-tbl-layout-num");
 if(_rlan==="cols"||_rlan==="rows"){
  reserveTableCfg().layout[_rlan]=Math.max(0,Math.min(20,parseInt(e.target.value,10)||0));
  save();
  var _rl=reserveTableCfg().layout;
  $$(".res-grid").forEach(function(g){g.style.cssText=tblArrangeStyle(_rl,158)})}
 if(e.target.id==="lp-name"||e.target.id==="lp-size"||e.target.id==="lp-color")
  lpPreviewRefresh();
 var mq=e.target.getAttribute&&e.target.getAttribute("data-mem-q");
 if(mq){memQ[mq]=e.target.value;
  var box=document.getElementById("memRes-"+mq);
  if(box){box.innerHTML=memResultsHtml(mq);
   var _q=String(e.target.value||"").trim();
   var _exact=(S.members||[]).filter(function(x){return x.phone===_q});
   if(_q&&_exact.length===1){
    var _btn=box.querySelector('[data-act="mem-pick"][data-id="'+_exact[0].id+'"]');
    if(_btn)setTimeout(function(){_btn.click()},0)}}}});
