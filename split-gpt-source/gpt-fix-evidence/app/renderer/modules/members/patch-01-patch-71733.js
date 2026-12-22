/* 点食成金补丁层 patch-01-patch-71733.js（原 index.html 71733 行，须在主脚本后按序加载） */
var _memSearchT=null;
function memSearchInput(el){clearTimeout(_memSearchT);
 _memSearchT=setTimeout(function(){memSearchQ=el.value;memPage=1;render();
  setTimeout(function(){var n=document.getElementById("mem-search");
   if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}},60)},200)}
function __fsc104744(__fsL104743){
__fsL104743.pad=function pad(n){return (n<10?"0":"")+n};
__fsL104743.normDate=function normDate(v){var m=String(v||"").trim().match(/^(\d{4})[-\/.年](\d{1,2})[-\/.月](\d{1,2})/)
   ||String(v||"").trim().match(/^(\d{4})(\d{2})(\d{2})$/);
  if(!m)return null;var y=+m[1],mo=+m[2],d=+m[3];
  if(mo<1||mo>12||d<1||d>31)return null;
  return y+"-"+__fsL104743.pad(mo)+"-"+__fsL104743.pad(d)};
__fsL104743.normTime=function normTime(v){var m=String(v||"").trim().match(/^(\d{1,2})[:：](\d{2})/);
  if(!m)return null;var h=+m[1],mi=+m[2];
  if(h>23||mi>59)return null;return __fsL104743.pad(h)+":"+__fsL104743.pad(mi)};
}
function __fsc104745(__fsL104743){
__fsL104743.conv=function conv(i){
  if(i._ymd)return;i._ymd=1;
  var t=i.type;i.setAttribute("data-ymd-type",t);
  i.type="text";i.lang="zh-CN";
  i.setAttribute("inputmode","numeric");i.setAttribute("autocomplete","off");
  i.placeholder=t==="date"?"年-月-日":t==="time"?"时:分（24小时）":"年-月-日T时:分";
  i.addEventListener("blur",function(){
   var v=i.value.trim();if(!v)return;
   if(t==="date"){var n=__fsL104743.normDate(v);if(n)i.value=n}
   else if(t==="time"){var n2=__fsL104743.normTime(v);if(n2)i.value=n2}
   else{var parts=v.split(/[T ]+/);
    if(parts.length>=2){var nd=__fsL104743.normDate(parts[0]),nt=__fsL104743.normTime(parts[1]);
     if(nd&&nt)i.value=nd+"T"+nt}}})};
__fsL104743.scan=function scan(){document.querySelectorAll(
   'input[type="date"],input[type="time"],input[type="datetime-local"]')
   .forEach(__fsL104743.conv)};
}
function __fsc104746(__fsL104743){
__fsL104743.scan();
new MutationObserver(__fsL104743.scan).observe(document.body,{childList:true,subtree:true});
}
try{(function (){var __fsL104743={__this:this,__args:arguments};var __hs=[__fsc104744,__fsc104745,__fsc104746];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL104743);if(__o&&__o.__r)return __o.v}})()}catch(e){}
