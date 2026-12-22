'use strict';
/* split-deep: 原 main.js 第795-1217行逐字切分 (自动升级)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101859(__fsL101856){
__fsL101856.__up.callPageUpgrade(__fsL101856.win, '__upgradeProgress',
      [Math.max(0, Math.min(100, Math.round(__fsL101856.st.percent || 0))), __fsL101856.st.message || '正在下载新版…']);
}
function __fsc101861(__fsL101856){
if (__fsL101856.st.state === 'downloaded') {
    __fsL101856.__up.callPageUpgrade(__fsL101856.win, '__upgradeProgress', [95, '下载完成，正在保存数据并准备重启…']);
  } else if (__fsL101856.st.state === 'restarting') {
    __fsL101856.__up.callPageUpgrade(__fsL101856.win, '__upgradeProgress', [100, __fsL101856.st.message || '下载完成，正在重启升级…']);
    __fsL101856.__up.callPageUpgrade(__fsL101856.win, '__upgradeDone', []);
  } else if (__fsL101856.st.state === 'latest') {
    __fsL101856.__up.callPageUpgrade(__fsL101856.win, '__upgradeError', [__fsL101856.st.message || ('已是最新版 v' + (__fsL101856.st.current || ''))]);
  } else if (__fsL101856.st.state === 'error') {
    __fsL101856.__up.callPageUpgrade(__fsL101856.win, '__upgradeError', [__fsL101856.st.message || '升级失败，请重试']);
  } else if (__fsL101856.st.state === 'waiting-idle' || __fsL101856.st.state === 'busy') {
    __fsL101856.__up.callPageUpgrade(__fsL101856.win, '__upgradeProgress', [95, __fsL101856.st.message || '有新版，点「升级」手动安装']);
  }
}
function __fsc101863(__fsL101856){
if(__fsL101856.st.state === 'downloading'){var __fso101860=__fsc101859(__fsL101856);if(__fso101860&&(__fso101860.__r||__fso101860.__b||__fso101860.__c))return __fso101860;}else{var __fso101862=__fsc101861(__fsL101856);if(__fso101862&&(__fso101862.__r||__fso101862.__b||__fso101862.__c))return __fso101862;}
}
function __fsc101865(__fsL101856){
if (__fsL101856.win && !__fsL101856.win.isDestroyed()) {
    try { __fsL101856.win.webContents.send('dscj-update-status', __fsL101856.st); } catch (e) {}
  }
if (!__fsL101856.st || !__fsL101856.st.state) return {__r:1,v:undefined};
}
function __fsc101866(__fsL101856){
if(__fsL101856.st.state === 'available'){var __fso101858=undefined(__fsL101856);if(__fso101858&&(__fso101858.__r||__fso101858.__b||__fso101858.__c))return __fso101858;}else{var __fso101864=__fsc101863(__fsL101856);if(__fso101864&&(__fso101864.__r||__fso101864.__b||__fso101864.__c))return __fso101864;}
}
function __fsd101857(Lup,__this,__args,win,st){var __fsL101856={__up:Lup,__this:__this,__args:__args};__fsL101856.win=win;__fsL101856.st=st;var __hs=[__fsc101865,__fsc101866];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101856);if(__o&&__o.__r)return __o.v}}
async function __fsc101868(__fsL101856){
__fsL101856.cur=(__fsL101856.__up.currentVersion());
__fsL101856.best=(null);__fsL101856.lastErr=(null);
for (__fsL101856.url of __fsL101856.__up.ctx.UPDATE_URLS) {
    try {
      const res = await fetch(__fsL101856.url + 'releases.win.json',
        { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const vers = (data.Assets || []).map(a => a.Version).sort(__fsL101856.__up.cmpVer);
      const latest = vers[vers.length - 1] || __fsL101856.cur;
      if (!__fsL101856.best || __fsL101856.__up.cmpVer(latest, __fsL101856.best.latest) > 0) __fsL101856.best = { url:__fsL101856.url, latest };
    } catch (e) { __fsL101856.lastErr = e; }
  }
if (!__fsL101856.best) {
    __fsL101856.__up.ctx.lastCheck = { current: __fsL101856.cur, latest: __fsL101856.cur, hasUpdate: false,
      error: '没连上升级服务器（' + String(__fsL101856.lastErr && __fsL101856.lastErr.message || __fsL101856.lastErr || '无网络') + '），检查网络后重试' };
    return {__r:1,v:(__fsL101856.__up.ctx.lastCheck)};
  }
__fsL101856.__up.ctx.activeUpdateUrl = __fsL101856.best.url;
__fsL101856.hasUpdate=(__fsL101856.__up.cmpVer(__fsL101856.best.latest, __fsL101856.cur) > 0);
}
async function __fsc101869(__fsL101856){
if (__fsL101856.hasUpdate && !__fsL101856.__up.ctx.downloadPromise && !__fsL101856.__up.ctx.applyingUpdate) {
    // 用选定源的 Velopack 管理器拿可下载的更新对象; 下载/应用中绝不覆盖pendingUpdate
    try {
      const um = __fsL101856.__up.getUpdateManager(__fsL101856.best.url);
      if (um) {
        const info = await __fsL101856.__up.withTimeout(um.checkForUpdatesAsync(), 20000, '检查更新');
        if (info && info.TargetFullRelease) __fsL101856.__up.ctx.pendingUpdate = info;
      }
    } catch (e) { /* 清单已确认有新版, 下载时再报错重试 */ }
  } else if (!__fsL101856.hasUpdate && !__fsL101856.__up.ctx.downloadPromise && !__fsL101856.__up.ctx.applyingUpdate) {
    __fsL101856.__up.ctx.pendingUpdate = null;
  }
__fsL101856.__up.ctx.lastCheck = { current: __fsL101856.cur, latest: __fsL101856.best.latest, hasUpdate:__fsL101856.hasUpdate, source: __fsL101856.best.url };
return {__r:1,v:(__fsL101856.__up.ctx.lastCheck)};
}
async function __fsd101867(Lup,__this,__args){var __fsL101856={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101868,__fsc101869];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101856);if(__o&&__o.__r)return __o.v}}
async function __fsc101874(__fsL101856){
__fsL101856.um=(__fsL101856.__up.__up.getUpdateManager(__fsL101856.mirror));
if (!__fsL101856.um) return {__c:1};
if (__fsL101856.mirror !== __fsL101856.__up.__up.ctx.activeUpdateUrl) {
        // 切备镜像前用备镜像重新拿更新对象
        try {
          const info = await __fsL101856.__up.__up.withTimeout(__fsL101856.um.checkForUpdatesAsync(), 20000, '检查更新');
          if (info && info.TargetFullRelease) { __fsL101856.__up.__up.ctx.pendingUpdate = info; __fsL101856.__up.__up.ctx.activeUpdateUrl = __fsL101856.mirror; }
          else { if (!__fsL101856.lastErr) __fsL101856.lastErr = new Error('备镜像暂无新版'); return {__c:1}; }
        } catch(e) { __fsL101856.lastErr = e; return {__c:1}; }
        __fsL101856.__up.send({ state:'downloading', percent:0, message:'主镜像下载失败，已切换备镜像重试…' });
      }
}
async function __fsc101875(__fsL101856){
for (let attempt = 1; attempt <= 8; attempt++) {
        const target = __fsL101856.__up.__up.ctx.pendingUpdate;
        try {
          __fsL101856.__up.send({ state:'downloading', percent:0, latest:target.TargetFullRelease.Version, auto:true });
          // 不用Promise超时截断下载: 底层Velopack无法取消, 超时后另起下载会并发写同一文件(os error 32)
          await __fsL101856.um.downloadUpdateAsync(target,
            (perc) => __fsL101856.__up.send({ state:'downloading', percent:perc, auto:true }));
          __fsL101856.__up.__up.ctx.downloadedUpdate = target;
          __fsL101856.__up.send({ state:'downloaded', latest:target.TargetFullRelease.Version });
          return {__r:1,v:(true)};
        } catch(e) {
          __fsL101856.lastErr = e;
          // 文件被占用(os error 32)/临时IO错误: 等占用释放后自动重试, 不直接报失败
          if (attempt < 8 && /os error 32|IO error|EBUSY|EPERM/i.test(String(e&&e.message||e))) {
            const waitMs = [3000,5000,8000,13000,21000,34000,55000][attempt-1] || 55000;
            __fsL101856.__up.send({ state:'downloading', percent:0, message:'升级包文件被占用（杀毒扫描或旧进程未退），等待后自动重试…' });
            await new Promise(r => setTimeout(r, waitMs));
            continue;
          }
          // 网络类失败先在本镜像重试(国内连Cloudflare偶发断), 3次不行再切下一镜像
          if (attempt < 3) {
            __fsL101856.__up.send({ state:'downloading', percent:0, message:'下载中断，正在重试…' });
            await new Promise(r => setTimeout(r, attempt * 4000));
            try {
              const info = await __fsL101856.__up.__up.withTimeout(__fsL101856.um.checkForUpdatesAsync(), 20000, '检查更新');
              if (info && info.TargetFullRelease) __fsL101856.__up.__up.ctx.pendingUpdate = info;
            } catch(e2) { __fsL101856.lastErr = e2; }
            continue;
          }
          break; // 本镜像失败, 切下一镜像
        }
      }
}
async function __fsc101877(__fsL101856){
__fsL101856.lastErr=(null);
__fsL101856.mirrors=([__fsL101856.__up.__up.ctx.activeUpdateUrl].concat(__fsL101856.__up.__up.ctx.UPDATE_URLS.filter(u => u !== __fsL101856.__up.__up.ctx.activeUpdateUrl)));
for(__fsL101856.mirror of __fsL101856.mirrors){var __fso101876=await __fsc101874(__fsL101856);if(!__fso101876)__fso101876=await __fsc101875(__fsL101856);if(__fso101876){if(__fso101876.__b)break;if(__fso101876.__c)continue;if(__fso101876.__r)return __fso101876}}
__fsL101856.__up.__up.ctx.lastDownloadError = String(__fsL101856.lastErr&&__fsL101856.lastErr.message||__fsL101856.lastErr);
__fsL101856.__up.send({ state:'error', message:'下载更新失败：' + __fsL101856.__up.__up.ctx.lastDownloadError });
return {__r:1,v:(false)};
}
async function __fsd101873(Lup,__this,__args){var __fsL101856={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101877];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101856);if(__o&&__o.__r)return __o.v}}
function __fsp101872(__fsL101856){return (async ()=>__fsd101873(__fsL101856,__fsL101856.__this,__fsL101856.__args))}
function __fsp101871(__fsL101856){return (__fsp101872(__fsL101856)())}
function __fsc101878(__fsL101856){
__fsL101856.send=((st) => __fsL101856.__up.notifyUpgradeStatus(__fsL101856.win, st));
if (__fsL101856.__up.ctx.downloadedUpdate) return {__r:1,v:(Promise.resolve(true))};
if (__fsL101856.__up.ctx.downloadPromise) return {__r:1,v:(__fsL101856.__up.ctx.downloadPromise)};
if (!__fsL101856.__up.getUpdateManager() || !__fsL101856.__up.ctx.pendingUpdate) return {__r:1,v:(Promise.resolve(false))};
__fsL101856.__up.ctx.downloadingUpdate = true;
void((__fsL101856.__up.ctx.downloadPromise = __fsp101871(__fsL101856)));
__fsL101856.__up.ctx.downloadPromise.finally(() => { __fsL101856.__up.ctx.downloadingUpdate = false; __fsL101856.__up.ctx.downloadPromise = null; });
return {__r:1,v:(__fsL101856.__up.ctx.downloadPromise)};
}
function __fsd101870(Lup,__this,__args,win){var __fsL101856={__up:Lup,__this:__this,__args:__args};__fsL101856.win=win;var __hs=[__fsc101878];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101856);if(__o&&__o.__r)return __o.v}}
async function __fsc101880(__fsL101856){
if (!__fsL101856.__up.ctx.pendingUpdate) {
      const r = await __fsL101856.__up.checkForUpdate();
      if (r.error) { __fsL101856.send({ state:'error', message:r.error }); return {__r:1,v:({ ok:false, message:r.error })}; }
      if (!r.hasUpdate) { const m = '已是最新版 v' + r.current;
        __fsL101856.send({ state:'latest', current:r.current, message:m }); return {__r:1,v:({ ok:false, latest:true, message:m })}; }
    }
__fsL101856.um=(__fsL101856.__up.getUpdateManager());
if (!__fsL101856.um || !__fsL101856.__up.ctx.pendingUpdate) { const m = !__fsL101856.um ? '当前是便携/未安装版，不能在线升级，请下载新版安装包覆盖安装' : '升级服务器连接失败，请检查网络后重试';
      __fsL101856.__up.shell.openExternal(__fsL101856.__up.ctx.UPDATE_URL); __fsL101856.send({ state:'error', message:m }); return {__r:1,v:({ ok:false, message:m })}; }
if (!(await __fsL101856.__up.downloadPending(__fsL101856.win))) {
      const m = '下载更新失败：' + (__fsL101856.__up.ctx.lastDownloadError || '请检查网络后重试');
      return {__r:1,v:({ ok:false, message:m })}; }
if (!(await __fsL101856.__up.restartApplyUpdate(__fsL101856.win))) {
      const m = '数据保存失败或升级已在进行，已取消本次升级';
      return {__r:1,v:({ ok:false, message:m })};
    }
return {__r:1,v:({ ok:true })};
}
async function __fsc101883(__fsL101856){
__fsL101856.send({ state:'error', message:String(__fsL101856.e&&__fsL101856.e.message||__fsL101856.e) });
return {__r:1,v:({ ok:false, error:String(__fsL101856.e&&__fsL101856.e.message||__fsL101856.e) })};
}
async function __fsc101885(__fsL101856){
__fsL101856.send=((st) => __fsL101856.__up.notifyUpgradeStatus(__fsL101856.win, st));
try{var __fso101881=await __fsc101880(__fsL101856);if(__fso101881&&(__fso101881.__r||__fso101881.__b||__fso101881.__c))return __fso101881;}catch(__fse101882){__fsL101856.e=__fse101882;var __fso101884=await __fsc101883(__fsL101856);if(__fso101884&&(__fso101884.__r||__fso101884.__b||__fso101884.__c))return __fso101884;}
}
async function __fsd101879(Lup,__this,__args,win){var __fsL101856={__up:Lup,__this:__this,__args:__args};__fsL101856.win=win;var __hs=[__fsc101885];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101856);if(__o&&__o.__r)return __o.v}}
function __fsc101886(__fsL101856){
__fsL101856.autoCfgFile=function autoCfgFile(){ try { return __fsL101856.path.join(__fsL101856.app.getPath('userData'), 'auto-update.json'); } catch(e){ return null; } };
__fsL101856.chainFile=function chainFile(){ try { return __fsL101856.path.join(__fsL101856.app.getPath('userData'), 'upgrade-chain.json'); } catch(e){ return null; } };
__fsL101856.readChain=function readChain(){ try { const f=__fsL101856.chainFile(); if(f && __fsL101856.fs.existsSync(f)) return JSON.parse(__fsL101856.fs.readFileSync(f,'utf8')); } catch(e){} return null; };
__fsL101856.writeChain=function writeChain(c){ try { const f=__fsL101856.chainFile(); __fsL101856.fs.mkdirSync(__fsL101856.path.dirname(f),{recursive:true}); __fsL101856.fs.writeFileSync(f, JSON.stringify(c),'utf8'); } catch(e){} };
__fsL101856.clearChain=function clearChain(){ try { const f=__fsL101856.chainFile(); if(f && __fsL101856.fs.existsSync(f)) __fsL101856.fs.unlinkSync(f); } catch(e){} };
}
function __fsc101887(__fsL101856){
__fsL101856.markChainBeforeRestart=function markChainBeforeRestart(){
  const target = (__fsL101856.ctx.lastCheck && __fsL101856.ctx.lastCheck.latest)
    || (__fsL101856.ctx.downloadedUpdate && __fsL101856.ctx.downloadedUpdate.TargetFullRelease && __fsL101856.ctx.downloadedUpdate.TargetFullRelease.Version) || '';
  const prev = __fsL101856.readChain();
  __fsL101856.writeChain({ target, steps: ((prev && prev.steps) || 0) + 1, ts: Date.now() });
};
__fsL101856.autoEnabled=function autoEnabled(){ try { const f=__fsL101856.autoCfgFile(); if(f && __fsL101856.fs.existsSync(f)) return JSON.parse(__fsL101856.fs.readFileSync(f,'utf8')).auto !== false; } catch(e){} return true; };
__fsL101856.setAutoEnabled=function setAutoEnabled(on){ try { const f=__fsL101856.autoCfgFile(); __fsL101856.fs.mkdirSync(__fsL101856.path.dirname(f),{recursive:true}); __fsL101856.fs.writeFileSync(f, JSON.stringify({auto:!!on}),'utf8'); } catch(e){} return !!on; };
}
function __fsc101888(__fsL101856){
__fsL101856.getUpdateManager=function getUpdateManager(url) {
  if (!__fsL101856.ctx.velopack) return null;
  const u = url || __fsL101856.ctx.activeUpdateUrl;
  if (!__fsL101856.ctx.updateManager || __fsL101856.ctx.updateManager.__dscjUrl !== u) {
    __fsL101856.ctx.updateManager = new __fsL101856.ctx.velopack.UpdateManager(u);
    __fsL101856.ctx.updateManager.__dscjUrl = u;
  }
  return __fsL101856.ctx.updateManager;
};
__fsL101856.currentVersion=function currentVersion() {
  try { const um = __fsL101856.getUpdateManager(); if (um) return um.getCurrentVersion(); } catch (e) {}
  return __fsL101856.app.getVersion();
};
__fsL101856.cmpVer=function cmpVer(a, b) {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (__fsL101856.i=(0); __fsL101856.i < 3; __fsL101856.i++) { if ((pa[__fsL101856.i]||0) !== (pb[__fsL101856.i]||0)) return (pa[__fsL101856.i]||0) - (pb[__fsL101856.i]||0); }
  return 0;
};
}
function __fsc101889(__fsL101856){
__fsL101856.withTimeout=function withTimeout(promise, ms, label) {
  return Promise.race([promise, new Promise((_, rej) =>
    setTimeout(() => rej(new Error((label || '操作') + '超时，请检查网络后重试')), ms))]);
};
__fsL101856.callPageUpgrade=function callPageUpgrade(win, fn, args) {
  if (!win || win.isDestroyed()) return;
  const js = '(() => { try { const f = window[' + JSON.stringify(fn) + '];'
    + ' if (typeof f === "function") f.apply(null, ' + JSON.stringify(args || []) + '); } catch (e) {} })()';
  try { win.webContents.executeJavaScript(js).catch(() => {}); } catch (e) {}
};
__fsL101856.notifyUpgradeStatus=function notifyUpgradeStatus(win,st){return __fsd101857(__fsL101856,this,arguments,win,st)};
__fsL101856.checkForUpdate=async function checkForUpdate() {
  if (__fsL101856.ctx.checkPromise) return __fsL101856.ctx.checkPromise;
  __fsL101856.ctx.checkPromise = __fsL101856.checkForUpdateOnce().finally(() => { __fsL101856.ctx.checkPromise = null; });
  return __fsL101856.ctx.checkPromise;
};
__fsL101856.checkForUpdateOnce=async function checkForUpdateOnce(){return __fsd101867(__fsL101856,this,arguments)};
__fsL101856.rendererBusy=async function rendererBusy(win) {
  if (!win || win.isDestroyed()) return { busy:true, reason:'no-window', idleMs:0 };
  try {
    return await win.webContents.executeJavaScript(`(() => {
      const now = Date.now();
      if (!window.__dscjLastAct) { window.__dscjLastAct = now;
        ['click','touchstart','keydown','wheel','input'].forEach(ev => document.addEventListener(ev, () => { window.__dscjLastAct = Date.now(); }, true));
      }
      const idleMs = now - window.__dscjLastAct;
      const vis = el => { if(!el) return false; const r=el.getBoundingClientRect(); const st=getComputedStyle(el);
        return r.width>0 && r.height>0 && st.display!=='none' && st.visibility!=='hidden'; };
      let modal=false, checkout=false;
      document.querySelectorAll('[class*=modal],[class*=Modal],[class*=dialog],[class*=Dialog],[role=dialog]').forEach(el=>{
        if(vis(el)){ const tx=el.textContent||'';
          if(/在线升级/.test(tx) && !/结账|支付|收款/.test(tx)) return; // 升级弹窗本身不算忙
          modal=true; if(/结账|支付|收款|checkout/i.test(tx)) checkout=true; }});
      let cartBusy=false;
      try { for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); let v=null;
        try{ v=JSON.parse(localStorage.getItem(k)); }catch(e){}
        if(v && typeof v==='object'){
          if(Array.isArray(v.fastCart) && v.fastCart.length) cartBusy=true;
          if(Array.isArray(v.cart) && v.cart.length) cartBusy=true;
          if(Array.isArray(v.tables)) v.tables.forEach(t=>{ if(t && Array.isArray(t.order) && t.order.some(o=>o && (o.status==='new'||o.status==='pending'))) cartBusy=true; });
        } } } catch(e){}
      const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName||'');
      // 登录页直接升: 还没登录营业, 不等5分钟空闲; 正在输密码/弹窗时仍不打扰
      const loginPage = vis(document.querySelector('.login-wrap')) || vis(document.getElementById('loginUpgradeBtn'));
      const busy = checkout || modal || typing || (!loginPage && (cartBusy || idleMs < ${5*60*1000}));
      return { busy, checkout, modal, cartBusy, typing:!!typing, loginPage:!!loginPage, idleMs };
    })()`);
  } catch(e) { return { busy:true, reason:String(e&&e.message||e), idleMs:0 }; }
};
}
function __fsc101890(__fsL101856){
__fsL101856.saveDataBeforeUpgrade=async function saveDataBeforeUpgrade(win) {
  try {
    const dump = await win.webContents.executeJavaScript(`(async () => {
      let saved = true;
      /* 审计189: 等 IndexedDB 异步落盘完成再备份/重启, 不只看同步返回值 */
      try { saved = typeof flushSaveDone === 'function' ? await flushSaveDone()
        : (typeof flushSave === 'function' ? flushSave() : true); } catch(e){ saved = false; }
      const out = {}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); out[k]=localStorage.getItem(k); }
      return JSON.stringify({ saved, ls: out });
    })()`);
    const parsed = JSON.parse(dump || '{}');
    if (parsed.saved === false) return false; // 保存冲突/失败不升级, 不丢未落盘数据
    const dir = __fsL101856.app.getPath('userData'); __fsL101856.fs.mkdirSync(dir,{recursive:true});
    const f = __fsL101856.path.join(dir, '升级前数据备份.json');
    __fsL101856.fs.writeFileSync(f, JSON.stringify(parsed.ls || {}), 'utf8');
    if (!(__fsL101856.fs.existsSync(f) && __fsL101856.fs.statSync(f).size > 0)) return false;
    // 真备份: 数据库本体+图片刷新到当天备份并校验文件在, 失败取消升级
    const db = __fsL101856.ctx.gotSingleLock ? __fsL101856.getDb() : null;
    if (db && db.backupNow) {
      const bk = await db.backupNow(true);
      if (!bk || !bk.ok || !bk.file || !__fsL101856.fs.existsSync(bk.file)) return false;
    }
    return true;
  } catch(e) { return false; }
};
__fsL101856.downloadPending=function downloadPending(win){return __fsd101870(__fsL101856,this,arguments,win)};
}
function __fsc101891(__fsL101856){
__fsL101856.restartApplyUpdate=async function restartApplyUpdate(win, message) {
  if (__fsL101856.ctx.applyingUpdate || !__fsL101856.ctx.downloadedUpdate) return false;
  __fsL101856.ctx.applyingUpdate = true;
  const send = (st) => __fsL101856.notifyUpgradeStatus(win, st);
  try {
    if (!(await __fsL101856.saveDataBeforeUpgrade(win))) {
      send({ state:'error', message:'数据保存失败，已取消升级' });
      __fsL101856.ctx.applyingUpdate = false;
      return false;
    }
    send({ state:'restarting', percent:100, message:message || '下载完成，正在重启升级…' });
    __fsL101856.clearChain(); // 手动升级不写连升标记, 重启后不自动接着升
    __fsL101856.getUpdateManager().waitExitThenApplyUpdate(__fsL101856.ctx.downloadedUpdate, true, true);
    setTimeout(() => __fsL101856.app.quit(), 300);
    return true;
  } catch(e) {
    __fsL101856.ctx.applyingUpdate = false;
    send({ state:'error', message:String(e&&e.message||e) });
    return false;
  }
};
__fsL101856.tryIdleApply=async function tryIdleApply(win) {
  // 已取消空闲自动升级: 下载好的更新也只等商家手动点「升级」, 绝不自动重启
  return;
};
}
function __fsc101892(__fsL101856){
__fsL101856.autoUpdateCycle=async function autoUpdateCycle(win) {
  // 进软件只检查+提示: 有新版亮红点弹一次提示, 不下载不升级; 手动点「升级」才走 applyUpdate
  if (__fsL101856.ctx.autoCycleRunning || !__fsL101856.autoEnabled()) return;
  __fsL101856.ctx.autoCycleRunning = true;
  try {
  const r = await __fsL101856.checkForUpdate();
  if (!win || win.isDestroyed() || r.error) return;
  if (r.hasUpdate) {
    if (__fsL101856.ctx.lastNotifiedLatest !== r.latest) {
      __fsL101856.ctx.lastNotifiedLatest = r.latest;
      win.webContents.send('dscj-update-status',
        { state:'available', latest:r.latest, current:r.current });
    }
  } else {
    __fsL101856.ctx.lastNotifiedLatest = '';
  }
  } finally { __fsL101856.ctx.autoCycleRunning = false; }
};
__fsL101856.continueChainUpgrade=async function continueChainUpgrade(win) {
  // 已取消连升自动续跑: 手动升完一版重启后, 还有新版也只提示, 再手动点「升级」
  const chain = __fsL101856.readChain();
  if (!chain) return false;
  __fsL101856.clearChain();
  await __fsL101856.autoUpdateCycle(win);
  return true;
};
__fsL101856.applyUpdate=async function applyUpdate(win) {
  if (__fsL101856.ctx.applyPromise) return __fsL101856.ctx.applyPromise;
  __fsL101856.ctx.applyPromise = __fsL101856.applyUpdateOnce(win).finally(() => { __fsL101856.ctx.applyPromise = null; });
  return __fsL101856.ctx.applyPromise;
};
__fsL101856.applyUpdateOnce=async function applyUpdateOnce(win){return __fsd101879(__fsL101856,this,arguments,win)};
}
function __fsc101893(__fsL101856){
__fsL101856.injectUpdateButton=function injectUpdateButton(win) {
  const ver = __fsL101856.currentVersion();
  const js = `(() => {
    if (document.getElementById('dscj-update-wrap')) return;
    const wrap = document.createElement('div');
    wrap.id = 'dscj-update-wrap';
    wrap.style.cssText = 'position:fixed;top:8px;right:8px;z-index:2147483647;display:flex;align-items:center;gap:8px;';
    const v = document.createElement('span');
    v.id = 'dscj-version-label';
    v.textContent = 'v${ver}';
    v.style.cssText = 'color:#e8c766;font-size:13px;font-weight:700;text-shadow:0 1px 4px rgba(0,0,0,.8);';
    const btn = document.createElement('button');
    btn.id = 'dscj-update-btn'; btn.type = 'button';
    btn.innerHTML = '\\u5347\\u7ea7<span id="dscj-update-dot" style="display:none;position:absolute;top:-4px;right:-4px;width:11px;height:11px;border-radius:50%;background:#ff2d2d;border:2px solid #0b0b0d;"></span>';
    btn.style.cssText = 'position:relative;height:30px;padding:0 16px;border-radius:8px;border:1px solid rgba(212,175,55,.9);background:linear-gradient(180deg,#f0d47a,#c9a227);color:#111;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.45);';
    const toast = document.createElement('div');
    toast.id = 'dscj-update-toast';
    toast.style.cssText = 'display:none;position:fixed;top:46px;right:118px;z-index:2147483647;background:rgba(11,11,13,.94);color:#f5e7bd;border:1px solid rgba(212,175,55,.75);border-radius:10px;padding:10px 14px;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.5);';
    const show = (t, ms) => { toast.textContent = t; toast.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(() => toast.style.display = 'none', ms || 6000); };
    let hasUpdate = false, busy = false;
    const setDot = (on) => { const d = document.getElementById('dscj-update-dot'); if (d) d.style.display = on ? 'block' : 'none'; };
    if (window.dscjUpdate && window.dscjUpdate.onStatus) window.dscjUpdate.onStatus((st) => {
      if (st.state === 'available') { hasUpdate = true; setDot(true); show('\\u6709\\u65b0\\u7248 v' + st.latest + '\\uff0c\\u70b9\\u51fb\\u5347\\u7ea7'); }
      else if (st.state === 'downloading') show('\\u6b63\\u5728\\u4e0b\\u8f7d\\u66f4\\u65b0 ' + Math.round(st.percent || 0) + '%');
      else if (st.state === 'downloaded') { hasUpdate = true; setDot(true); show('\\u66f4\\u65b0\\u5df2\\u4e0b\\u8f7d\\uff0c\\u70b9\\u51fb\\u5347\\u7ea7\\u91cd\\u542f\\u5b89\\u88c5'); }
      else if (st.state === 'restarting') show(st.message || '\\u4e0b\\u8f7d\\u5b8c\\u6210\\uff0c\\u6b63\\u5728\\u91cd\\u542f\\u5347\\u7ea7\\u2026', 15000);
      else if (st.state === 'busy' || st.state === 'waiting-idle') show(st.message || '\\u6709\\u65b0\\u7248\\uff0c\\u70b9\\u51fb\\u5347\\u7ea7\\u624b\\u52a8\\u5b89\\u88c5', 8000);
      else if (st.state === 'latest') { hasUpdate = false; setDot(false); show(st.message || ('\\u5df2\\u662f\\u6700\\u65b0\\u7248 v' + (st.current || ''))); }
      else if (st.state === 'error') show(st.message || '\\u5347\\u7ea7\\u5931\\u8d25\\uff0c\\u8bf7\\u91cd\\u8bd5', 10000);
    });
    btn.addEventListener('click', async (e) => {
      e.preventDefault(); e.stopPropagation();
      if (!window.dscjUpdate) { show('\\u5347\\u7ea7\\u529f\\u80fd\\u6ca1\\u52a0\\u8f7d\\uff0c\\u8bf7\\u91cd\\u542f\\u8f6f\\u4ef6\\u540e\\u518d\\u70b9', 8000); return; }
      if (busy) { show('\\u6b63\\u5728\\u5904\\u7406\\u5347\\u7ea7\\uff0c\\u7a0d\\u7b49\\u2026'); return; }
      busy = true;
      const race = (pr, ms) => Promise.race([pr, new Promise((_, rej) =>
        setTimeout(() => rej(new Error('\\u8d85\\u65f6')), ms))]);
      try {
        show('\\u6b63\\u5728\\u68c0\\u67e5\\u66f4\\u65b0\\u2026', 25000);
        const r = await race(window.dscjUpdate.check(), 25000);
        if (r && r.error) { show(r.error, 10000); busy = false; return; }
        if (!r || !r.hasUpdate) { hasUpdate = false; setDot(false);
          show('\\u5df2\\u662f\\u6700\\u65b0\\u7248 v' + (r ? r.current : '')); busy = false; return; }
        hasUpdate = true; setDot(true);
        show('\\u6709\\u65b0\\u7248 v' + r.latest + '\\uff0c\\u6b63\\u5728\\u4e0b\\u8f7d\\u2026', 600000);
        const a = await race(window.dscjUpdate.apply(), 10 * 60 * 1000);
        if (a && !a.ok) show(a.message || '\\u5347\\u7ea7\\u6ca1\\u6210\\u529f\\uff0c\\u8bf7\\u91cd\\u8bd5', 10000);
      } catch (err) { show('\\u5347\\u7ea7\\u8d85\\u65f6/\\u5931\\u8d25\\uff0c\\u68c0\\u67e5\\u7f51\\u7edc\\u540e\\u518d\\u70b9\\u5347\\u7ea7', 10000); }
      busy = false;
    });
    const dbtn = document.createElement('button');
    dbtn.id = 'dscj-data-btn'; dbtn.type = 'button'; dbtn.textContent = '\u6570\u636e';
    dbtn.title = '\u6570\u636e\u8def\u5f84';
    dbtn.style.cssText = 'height:30px;padding:0 12px;border-radius:8px;border:1px solid rgba(212,175,55,.75);background:rgba(11,11,13,.88);color:#e8c766;font-size:13px;font-weight:700;cursor:pointer;';
    dbtn.addEventListener('click', async (e) => { e.preventDefault(); e.stopPropagation();
      if (!window.dscjUpdate || !window.dscjUpdate.dataPath) return;
      const cur = await window.dscjUpdate.dataPath();
      if (confirm('\u6570\u636e\u8def\u5f84\uff1a' + cur + '\n\u8981\u66f4\u6539\u6570\u636e\u8def\u5f84\u5417\uff1f\u6539\u540e\u81ea\u52a8\u8fc1\u79fb\u5e76\u91cd\u542f')) {
        const r = await window.dscjUpdate.chooseDataPath();
        if (r && !r.ok && !r.canceled) show('\u66f4\u6539\u5931\u8d25\uff1a' + (r.error || ''));
      }
    });
    const abtn = document.createElement('button');
    abtn.id='dscj-auto-btn'; abtn.type='button';
    abtn.style.cssText='height:30px;padding:0 10px;border-radius:8px;border:1px solid rgba(212,175,55,.75);background:rgba(11,11,13,.88);color:#e8c766;font-size:13px;font-weight:700;cursor:pointer;';
    const paintAuto=(on)=>{ abtn.textContent='\u81ea\u52a8\u5347\u7ea7'+(on?'\u5f00':'\u5173'); };
    paintAuto(true);
    if(window.dscjUpdate && window.dscjUpdate.getAuto) window.dscjUpdate.getAuto().then(paintAuto).catch(()=>{});
    abtn.addEventListener('click', async(e)=>{ e.preventDefault(); e.stopPropagation();
      if(!window.dscjUpdate || !window.dscjUpdate.setAuto) return;
      const cur = await window.dscjUpdate.getAuto(); const on = await window.dscjUpdate.setAuto(!cur); paintAuto(on);
      show(on?'\u81ea\u52a8\u5347\u7ea7\u5df2\u5f00':'\u81ea\u52a8\u5347\u7ea7\u5df2\u5173'); });
    wrap.appendChild(v); wrap.appendChild(abtn); wrap.appendChild(dbtn); // 升级按钮已去掉, 自动升级照常
    document.body.appendChild(wrap); document.body.appendChild(toast);
  })();`;
  win.webContents.executeJavaScript(js).catch(() => {});
};
}
function __fsc101894(__fsL101856){
({BrowserWindow:__fsL101856.BrowserWindow,app:__fsL101856.app,fs:__fsL101856.fs,path:__fsL101856.path,shell:__fsL101856.shell}=(__fsL101856.ctx));
__fsL101856.getDb=((...a) => __fsL101856.ctx.getDb(...a));
__fsL101856.reapplyFullScreen=((...a) => __fsL101856.ctx.reapplyFullScreen(...a));
__fsL101856.ctx.UPDATE_URLS = [
  'https://dianshichengjin-downloads.pages.dev/updates/pc/',
  'https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/pc/'
];
__fsL101856.ctx.UPDATE_URL = __fsL101856.ctx.UPDATE_URLS[0];
__fsL101856.ctx.activeUpdateUrl = __fsL101856.ctx.UPDATE_URL;
__fsL101856.ctx.velopack = null;
__fsL101856.ctx.updateManager = null;
__fsL101856.ctx.pendingUpdate = null;
__fsL101856.ctx.lastCheck = null;
__fsL101856.ctx.downloadedUpdate = null;
__fsL101856.ctx.downloadingUpdate = false;
__fsL101856.ctx.autoTimer = null;
__fsL101856.ctx.lastDownloadError = '';
__fsL101856.ctx.downloadPromise = null;
__fsL101856.ctx.autoCycleRunning = false;
__fsL101856.ctx.checkPromise = null;
__fsL101856.ctx.applyPromise = null;
__fsL101856.ctx.applyingUpdate = false;
__fsL101856.ctx.IDLE_MS = 5*60*1000;
try {
  __fsL101856.ctx.velopack = require('velopack');
  __fsL101856.ctx.velopack.VelopackApp.build().run();
} catch (e) { __fsL101856.ctx.velopack = null; }
__fsL101856.ctx.gotSingleLock = __fsL101856.app.requestSingleInstanceLock();
if (!__fsL101856.ctx.gotSingleLock) {
  __fsL101856.app.quit();
} else {
  __fsL101856.app.on('second-instance', () => {
    const win = __fsL101856.BrowserWindow.getAllWindows()[0];
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); __fsL101856.reapplyFullScreen(win); }
  });
}
__fsL101856.ctx.lastNotifiedLatest = '';
__fsL101856.ctx.chainRunning = false;
Object.assign(__fsL101856.ctx, { autoCfgFile:__fsL101856.autoCfgFile, chainFile:__fsL101856.chainFile, readChain:__fsL101856.readChain, writeChain:__fsL101856.writeChain, clearChain:__fsL101856.clearChain, markChainBeforeRestart:__fsL101856.markChainBeforeRestart, autoEnabled:__fsL101856.autoEnabled, setAutoEnabled:__fsL101856.setAutoEnabled, getUpdateManager:__fsL101856.getUpdateManager, currentVersion:__fsL101856.currentVersion, cmpVer:__fsL101856.cmpVer, withTimeout:__fsL101856.withTimeout, callPageUpgrade:__fsL101856.callPageUpgrade, notifyUpgradeStatus:__fsL101856.notifyUpgradeStatus, checkForUpdate:__fsL101856.checkForUpdate, checkForUpdateOnce:__fsL101856.checkForUpdateOnce, rendererBusy:__fsL101856.rendererBusy, saveDataBeforeUpgrade:__fsL101856.saveDataBeforeUpgrade, downloadPending:__fsL101856.downloadPending, restartApplyUpdate:__fsL101856.restartApplyUpdate, tryIdleApply:__fsL101856.tryIdleApply, autoUpdateCycle:__fsL101856.autoUpdateCycle, continueChainUpgrade:__fsL101856.continueChainUpgrade, applyUpdate:__fsL101856.applyUpdate, applyUpdateOnce:__fsL101856.applyUpdateOnce, injectUpdateButton:__fsL101856.injectUpdateButton });
__fsL101856.autoCfgFile = function (...a) { return __fsL101856.ctx.autoCfgFile(...a); };
__fsL101856.chainFile = function (...a) { return __fsL101856.ctx.chainFile(...a); };
__fsL101856.readChain = function (...a) { return __fsL101856.ctx.readChain(...a); };
__fsL101856.writeChain = function (...a) { return __fsL101856.ctx.writeChain(...a); };
__fsL101856.clearChain = function (...a) { return __fsL101856.ctx.clearChain(...a); };
__fsL101856.markChainBeforeRestart = function (...a) { return __fsL101856.ctx.markChainBeforeRestart(...a); };
__fsL101856.autoEnabled = function (...a) { return __fsL101856.ctx.autoEnabled(...a); };
__fsL101856.setAutoEnabled = function (...a) { return __fsL101856.ctx.setAutoEnabled(...a); };
__fsL101856.getUpdateManager = function (...a) { return __fsL101856.ctx.getUpdateManager(...a); };
__fsL101856.currentVersion = function (...a) { return __fsL101856.ctx.currentVersion(...a); };
__fsL101856.cmpVer = function (...a) { return __fsL101856.ctx.cmpVer(...a); };
__fsL101856.withTimeout = function (...a) { return __fsL101856.ctx.withTimeout(...a); };
__fsL101856.callPageUpgrade = function (...a) { return __fsL101856.ctx.callPageUpgrade(...a); };
__fsL101856.notifyUpgradeStatus = function (...a) { return __fsL101856.ctx.notifyUpgradeStatus(...a); };
__fsL101856.checkForUpdate = function (...a) { return __fsL101856.ctx.checkForUpdate(...a); };
__fsL101856.checkForUpdateOnce = function (...a) { return __fsL101856.ctx.checkForUpdateOnce(...a); };
__fsL101856.rendererBusy = function (...a) { return __fsL101856.ctx.rendererBusy(...a); };
__fsL101856.saveDataBeforeUpgrade = function (...a) { return __fsL101856.ctx.saveDataBeforeUpgrade(...a); };
__fsL101856.downloadPending = function (...a) { return __fsL101856.ctx.downloadPending(...a); };
__fsL101856.restartApplyUpdate = function (...a) { return __fsL101856.ctx.restartApplyUpdate(...a); };
__fsL101856.tryIdleApply = function (...a) { return __fsL101856.ctx.tryIdleApply(...a); };
__fsL101856.autoUpdateCycle = function (...a) { return __fsL101856.ctx.autoUpdateCycle(...a); };
__fsL101856.continueChainUpgrade = function (...a) { return __fsL101856.ctx.continueChainUpgrade(...a); };
__fsL101856.applyUpdate = function (...a) { return __fsL101856.ctx.applyUpdate(...a); };
__fsL101856.applyUpdateOnce = function (...a) { return __fsL101856.ctx.applyUpdateOnce(...a); };
__fsL101856.injectUpdateButton = function (...a) { return __fsL101856.ctx.injectUpdateButton(...a); };
}
module.exports = function register(ctx){var __fsL101856={__this:this,__args:arguments};__fsL101856.ctx=ctx;var __hs=[__fsc101886,__fsc101887,__fsc101888,__fsc101889,__fsc101890,__fsc101891,__fsc101892,__fsc101893,__fsc101894];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101856);if(__o&&__o.__r)return __o.v}};
