 function runMain(){if(window.__dscjMainRan)return;window.__dscjMainRan=true;
   window.__dscjModulesLoaded=0;
   (function next(i){
     if(i===125&&window.__dscjDeferred){var dq=window.__dscjDeferred;window.__dscjDeferred=[];
       dq.forEach(function(fn){try{fn()}catch(e){(window.__dscjDeferredErrors=window.__dscjDeferredErrors||[]).push(String(e))}})}
     if(i>=MODULES.length){window.__dscjModulesDone=true;return}
     var sc=document.createElement("script");sc.src=MODULES[i];sc.async=false;
     sc.onload=function(){window.__dscjModulesLoaded++;next(i+1)};
     sc.onerror=function(){
       var d=document.createElement("div");
       d.style.cssText="position:fixed;inset:auto 12px 12px 12px;z-index:999999;background:#7a1010;color:#fff;padding:14px;border-radius:12px;font-size:16px;font-weight:700";
       d.textContent="系统文件没装全（缺 "+MODULES[i]+"），请重新安装完整版，不要继续营业。";
       document.body.appendChild(d)};
     document.body.appendChild(sc)})(0)}
 if(window.dscjDb){runMain();return}
 var done=false;function finish(pre){if(done)return;done=true;
   if(pre)window.__dscjPreload=pre;runMain()}
 setTimeout(function(){finish(null)},4000);
 var localRaw=null,localRev=-1,localIsStub=false;
 try{localRaw=localStorage.getItem(KEY);
   if(localRaw){var lp=JSON.parse(localRaw);
     if(lp&&lp.__dscjIdbStub){localIsStub=true;localRev=lp.rev||0}
     else localRev=(lp&&lp._rev)||0}}catch(e){}
 idbGet(KEY).then(function(rec){
   var idbRev=rec?(rec.rev||0):-1;
   if(rec&&(idbRev>=localRev||localIsStub)){
     /* 同步桩/版本号到IDB实际rev,防卸载时rev虚增导致下次保存冲突停存 */
     try{localStorage.setItem(KEY,JSON.stringify({__dscjIdbStub:1,rev:idbRev,writer:rec.writer||""}));
       localStorage.setItem(KEY+"_rev",JSON.stringify({rev:idbRev,writer:rec.writer||""}))}catch(e){}
     finish({key:KEY,rev:idbRev,state:rec.state||null,payload:rec.payload||null,source:"idb"});
   }else if(localRaw&&!localIsStub){
     try{var st=JSON.parse(localRaw);
       idbPut(KEY,{rev:localRev,writer:st._writer||"",updatedAt:Date.now(),state:st}).catch(function(){});
     }catch(e){}
     finish({key:KEY,rev:localRev,payload:localRaw,source:"local-migrated"});
   }else finish(null);
 }).catch(function(){finish(null)});
})();
