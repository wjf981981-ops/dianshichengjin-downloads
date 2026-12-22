'use strict';
/* split-deep: 原 main.js 第795-1217行逐字切分 (自动升级)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BrowserWindow, app, fs, path, shell } = ctx;
const getDb = (...a) => ctx.getDb(...a);
const reapplyFullScreen = (...a) => ctx.reapplyFullScreen(...a);
ctx.UPDATE_URLS = [
  'https://dianshichengjin-downloads.pages.dev/updates/pc/',
  'https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/pc/'
];
ctx.UPDATE_URL = ctx.UPDATE_URLS[0];
ctx.activeUpdateUrl = ctx.UPDATE_URL;
ctx.velopack = null;
ctx.updateManager = null;
ctx.pendingUpdate = null;
ctx.lastCheck = null;
ctx.downloadedUpdate = null;
ctx.downloadingUpdate = false;
ctx.autoTimer = null;
ctx.lastDownloadError = '';
ctx.downloadPromise = null;
ctx.autoCycleRunning = false;
ctx.checkPromise = null;
ctx.applyPromise = null;
ctx.applyingUpdate = false;
// 手动升级: 进软件只检查并提示新版(红点+提示), 不自动下载、不空闲自动升级; 点「升级」才下载安装重启.
function autoCfgFile(){ try { return path.join(app.getPath('userData'), 'auto-update.json'); } catch(e){ return null; } }
// 一次升级到位(连升): Velopack增量一版一跳, 跨多版要点多次。重启前写连升标记(目标版+步数),
// 新版启动后自动检查, 还没到最新就接着下载升级, 直到最新才清标记, 全程不用再点。
function chainFile(){ try { return path.join(app.getPath('userData'), 'upgrade-chain.json'); } catch(e){ return null; } }
function readChain(){ try { const f=chainFile(); if(f && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f,'utf8')); } catch(e){} return null; }
function writeChain(c){ try { const f=chainFile(); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f, JSON.stringify(c),'utf8'); } catch(e){} }
function clearChain(){ try { const f=chainFile(); if(f && fs.existsSync(f)) fs.unlinkSync(f); } catch(e){} }
function markChainBeforeRestart(){
  const target = (ctx.lastCheck && ctx.lastCheck.latest)
    || (ctx.downloadedUpdate && ctx.downloadedUpdate.TargetFullRelease && ctx.downloadedUpdate.TargetFullRelease.Version) || '';
  const prev = readChain();
  writeChain({ target, steps: ((prev && prev.steps) || 0) + 1, ts: Date.now() });
}
function autoEnabled(){ try { const f=autoCfgFile(); if(f && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f,'utf8')).auto !== false; } catch(e){} return true; }
function setAutoEnabled(on){ try { const f=autoCfgFile(); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f, JSON.stringify({auto:!!on}),'utf8'); } catch(e){} return !!on; }
ctx.IDLE_MS = 5*60*1000;
try {
  ctx.velopack = require('velopack');
  ctx.velopack.VelopackApp.build().run();
} catch (e) { ctx.velopack = null; }
// 单实例: 重复打开只唤醒已开的窗口, 防止两个进程同时下载升级包互相占用文件(os error 32)
ctx.gotSingleLock = app.requestSingleInstanceLock();
if (!ctx.gotSingleLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); reapplyFullScreen(win); }
  });
}
function getUpdateManager(url) {
  if (!ctx.velopack) return null;
  const u = url || ctx.activeUpdateUrl;
  if (!ctx.updateManager || ctx.updateManager.__dscjUrl !== u) {
    ctx.updateManager = new ctx.velopack.UpdateManager(u);
    ctx.updateManager.__dscjUrl = u;
  }
  return ctx.updateManager;
}
function currentVersion() {
  try { const um = getUpdateManager(); if (um) return um.getCurrentVersion(); } catch (e) {}
  return app.getVersion();
}
function cmpVer(a, b) {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) { if ((pa[i]||0) !== (pb[i]||0)) return (pa[i]||0) - (pb[i]||0); }
  return 0;
}
function withTimeout(promise, ms, label) {
  return Promise.race([promise, new Promise((_, rej) =>
    setTimeout(() => rej(new Error((label || '操作') + '超时，请检查网络后重试')), ms))]);
}
// ---- 页面升级桥接回调: 电脑版程序进度实时回页面升级窗 (__upgradeAck/Progress/Done/Error) ----
function callPageUpgrade(win, fn, args) {
  if (!win || win.isDestroyed()) return;
  const js = '(() => { try { const f = window[' + JSON.stringify(fn) + '];'
    + ' if (typeof f === "function") f.apply(null, ' + JSON.stringify(args || []) + '); } catch (e) {} })()';
  try { win.webContents.executeJavaScript(js).catch(() => {}); } catch (e) {}
}
function notifyUpgradeStatus(win, st) {
  if (win && !win.isDestroyed()) {
    try { win.webContents.send('dscj-update-status', st); } catch (e) {}
  }
  if (!st || !st.state) return;
  if (st.state === 'available') {
    // 只提示: 不进升级进度、不下载, 等商家手动点「升级」
  } else if (st.state === 'downloading') {
    callPageUpgrade(win, '__upgradeProgress',
      [Math.max(0, Math.min(100, Math.round(st.percent || 0))), st.message || '正在下载新版…']);
  } else if (st.state === 'downloaded') {
    callPageUpgrade(win, '__upgradeProgress', [95, '下载完成，正在保存数据并准备重启…']);
  } else if (st.state === 'restarting') {
    callPageUpgrade(win, '__upgradeProgress', [100, st.message || '下载完成，正在重启升级…']);
    callPageUpgrade(win, '__upgradeDone', []);
  } else if (st.state === 'latest') {
    callPageUpgrade(win, '__upgradeError', [st.message || ('已是最新版 v' + (st.current || ''))]);
  } else if (st.state === 'error') {
    callPageUpgrade(win, '__upgradeError', [st.message || '升级失败，请重试']);
  } else if (st.state === 'waiting-idle' || st.state === 'busy') {
    callPageUpgrade(win, '__upgradeProgress', [95, st.message || '有新版，点「升级」手动安装']);
  }
}
async function checkForUpdate() {
  if (ctx.checkPromise) return ctx.checkPromise;
  ctx.checkPromise = checkForUpdateOnce().finally(() => { ctx.checkPromise = null; });
  return ctx.checkPromise;
}
async function checkForUpdateOnce() {
  const cur = currentVersion();
  // 双镜像都查清单, 取版本号最高的源 (同版本优先Cloudflare主镜像, 主镜像失败自动用Gitee备镜像)
  let best = null, lastErr = null;
  for (const url of ctx.UPDATE_URLS) {
    try {
      const res = await fetch(url + 'releases.win.json',
        { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const vers = (data.Assets || []).map(a => a.Version).sort(cmpVer);
      const latest = vers[vers.length - 1] || cur;
      if (!best || cmpVer(latest, best.latest) > 0) best = { url, latest };
    } catch (e) { lastErr = e; }
  }
  if (!best) {
    ctx.lastCheck = { current: cur, latest: cur, hasUpdate: false,
      error: '没连上升级服务器（' + String(lastErr && lastErr.message || lastErr || '无网络') + '），检查网络后重试' };
    return ctx.lastCheck;
  }
  ctx.activeUpdateUrl = best.url;
  const hasUpdate = cmpVer(best.latest, cur) > 0;
  if (hasUpdate && !ctx.downloadPromise && !ctx.applyingUpdate) {
    // 用选定源的 Velopack 管理器拿可下载的更新对象; 下载/应用中绝不覆盖pendingUpdate
    try {
      const um = getUpdateManager(best.url);
      if (um) {
        const info = await withTimeout(um.checkForUpdatesAsync(), 20000, '检查更新');
        if (info && info.TargetFullRelease) ctx.pendingUpdate = info;
      }
    } catch (e) { /* 清单已确认有新版, 下载时再报错重试 */ }
  } else if (!hasUpdate && !ctx.downloadPromise && !ctx.applyingUpdate) {
    ctx.pendingUpdate = null;
  }
  ctx.lastCheck = { current: cur, latest: best.latest, hasUpdate, source: best.url };
  return ctx.lastCheck;
}
// 忙碌判定: 点菜/结账弹窗、未送单购物车、输入中、5分钟内有操作 => 忙, 不升级不重启
async function rendererBusy(win) {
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
}
// 升级前先保存: flushSave + localStorage 全量备份到数据目录, 写成功才允许重启
async function saveDataBeforeUpgrade(win) {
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
    const dir = app.getPath('userData'); fs.mkdirSync(dir,{recursive:true});
    const f = path.join(dir, '升级前数据备份.json');
    fs.writeFileSync(f, JSON.stringify(parsed.ls || {}), 'utf8');
    if (!(fs.existsSync(f) && fs.statSync(f).size > 0)) return false;
    // 真备份: 数据库本体+图片刷新到当天备份并校验文件在, 失败取消升级
    const db = ctx.gotSingleLock ? getDb() : null;
    if (db && db.backupNow) {
      const bk = await db.backupNow(true);
      if (!bk || !bk.ok || !bk.file || !fs.existsSync(bk.file)) return false;
    }
    return true;
  } catch(e) { return false; }
}
function downloadPending(win) {
  const send = (st) => notifyUpgradeStatus(win, st);
  if (ctx.downloadedUpdate) return Promise.resolve(true);
  // 自动下载和手动点击共用同一次下载, 绝不并发写同一个升级包文件 (os error 32 文件被占用)
  if (ctx.downloadPromise) return ctx.downloadPromise;
  if (!getUpdateManager() || !ctx.pendingUpdate) return Promise.resolve(false);
  ctx.downloadingUpdate = true;
  ctx.downloadPromise = (async () => {
    let lastErr = null;
    // 双镜像: 先当前源(默认Cloudflare主镜像), 下载失败自动切另一镜像(Gitee备镜像)重试
    const mirrors = [ctx.activeUpdateUrl].concat(ctx.UPDATE_URLS.filter(u => u !== ctx.activeUpdateUrl));
    for (const mirror of mirrors) {
      let um = getUpdateManager(mirror);
      if (!um) continue;
      if (mirror !== ctx.activeUpdateUrl) {
        // 切备镜像前用备镜像重新拿更新对象
        try {
          const info = await withTimeout(um.checkForUpdatesAsync(), 20000, '检查更新');
          if (info && info.TargetFullRelease) { ctx.pendingUpdate = info; ctx.activeUpdateUrl = mirror; }
          else { if (!lastErr) lastErr = new Error('备镜像暂无新版'); continue; }
        } catch(e) { lastErr = e; continue; }
        send({ state:'downloading', percent:0, message:'主镜像下载失败，已切换备镜像重试…' });
      }
      for (let attempt = 1; attempt <= 8; attempt++) {
        const target = ctx.pendingUpdate;
        try {
          send({ state:'downloading', percent:0, latest:target.TargetFullRelease.Version, auto:true });
          // 不用Promise超时截断下载: 底层Velopack无法取消, 超时后另起下载会并发写同一文件(os error 32)
          await um.downloadUpdateAsync(target,
            (perc) => send({ state:'downloading', percent:perc, auto:true }));
          ctx.downloadedUpdate = target;
          send({ state:'downloaded', latest:target.TargetFullRelease.Version });
          return true;
        } catch(e) {
          lastErr = e;
          // 文件被占用(os error 32)/临时IO错误: 等占用释放后自动重试, 不直接报失败
          if (attempt < 8 && /os error 32|IO error|EBUSY|EPERM/i.test(String(e&&e.message||e))) {
            const waitMs = [3000,5000,8000,13000,21000,34000,55000][attempt-1] || 55000;
            send({ state:'downloading', percent:0, message:'升级包文件被占用（杀毒扫描或旧进程未退），等待后自动重试…' });
            await new Promise(r => setTimeout(r, waitMs));
            continue;
          }
          // 网络类失败先在本镜像重试(国内连Cloudflare偶发断), 3次不行再切下一镜像
          if (attempt < 3) {
            send({ state:'downloading', percent:0, message:'下载中断，正在重试…' });
            await new Promise(r => setTimeout(r, attempt * 4000));
            try {
              const info = await withTimeout(um.checkForUpdatesAsync(), 20000, '检查更新');
              if (info && info.TargetFullRelease) ctx.pendingUpdate = info;
            } catch(e2) { lastErr = e2; }
            continue;
          }
          break; // 本镜像失败, 切下一镜像
        }
      }
    }
    ctx.lastDownloadError = String(lastErr&&lastErr.message||lastErr);
    send({ state:'error', message:'下载更新失败：' + ctx.lastDownloadError });
    return false;
  })();
  ctx.downloadPromise.finally(() => { ctx.downloadingUpdate = false; ctx.downloadPromise = null; });
  return ctx.downloadPromise;
}
async function restartApplyUpdate(win, message) {
  if (ctx.applyingUpdate || !ctx.downloadedUpdate) return false;
  ctx.applyingUpdate = true;
  const send = (st) => notifyUpgradeStatus(win, st);
  try {
    if (!(await saveDataBeforeUpgrade(win))) {
      send({ state:'error', message:'数据保存失败，已取消升级' });
      ctx.applyingUpdate = false;
      return false;
    }
    send({ state:'restarting', percent:100, message:message || '下载完成，正在重启升级…' });
    clearChain(); // 手动升级不写连升标记, 重启后不自动接着升
    getUpdateManager().waitExitThenApplyUpdate(ctx.downloadedUpdate, true, true);
    setTimeout(() => app.quit(), 300);
    return true;
  } catch(e) {
    ctx.applyingUpdate = false;
    send({ state:'error', message:String(e&&e.message||e) });
    return false;
  }
}
async function tryIdleApply(win) {
  // 已取消空闲自动升级: 下载好的更新也只等商家手动点「升级」, 绝不自动重启
  return;
}
ctx.lastNotifiedLatest = '';
async function autoUpdateCycle(win) {
  // 进软件只检查+提示: 有新版亮红点弹一次提示, 不下载不升级; 手动点「升级」才走 applyUpdate
  if (ctx.autoCycleRunning || !autoEnabled()) return;
  ctx.autoCycleRunning = true;
  try {
  const r = await checkForUpdate();
  if (!win || win.isDestroyed() || r.error) return;
  if (r.hasUpdate) {
    if (ctx.lastNotifiedLatest !== r.latest) {
      ctx.lastNotifiedLatest = r.latest;
      win.webContents.send('dscj-update-status',
        { state:'available', latest:r.latest, current:r.current });
    }
  } else {
    ctx.lastNotifiedLatest = '';
  }
  } finally { ctx.autoCycleRunning = false; }
}
// 连升续跑: 上一版升级重启后自动检查, 还没到最新就接着升; 到最新/过期/步数超限清标记。
// 返回 true 表示已接管(正在连升或等忙完), 本轮不再走普通自动升级。
ctx.chainRunning = false;
async function continueChainUpgrade(win) {
  // 已取消连升自动续跑: 手动升完一版重启后, 还有新版也只提示, 再手动点「升级」
  const chain = readChain();
  if (!chain) return false;
  clearChain();
  await autoUpdateCycle(win);
  return true;
}
async function applyUpdate(win) {
  if (ctx.applyPromise) return ctx.applyPromise;
  ctx.applyPromise = applyUpdateOnce(win).finally(() => { ctx.applyPromise = null; });
  return ctx.applyPromise;
}
async function applyUpdateOnce(win) {
  const send = (st) => notifyUpgradeStatus(win, st);
  try {
    if (!ctx.pendingUpdate) {
      const r = await checkForUpdate();
      if (r.error) { send({ state:'error', message:r.error }); return { ok:false, message:r.error }; }
      if (!r.hasUpdate) { const m = '已是最新版 v' + r.current;
        send({ state:'latest', current:r.current, message:m }); return { ok:false, latest:true, message:m }; }
    }
    const um = getUpdateManager();
    if (!um || !ctx.pendingUpdate) { const m = !um ? '当前是便携/未安装版，不能在线升级，请下载新版安装包覆盖安装' : '升级服务器连接失败，请检查网络后重试';
      shell.openExternal(ctx.UPDATE_URL); send({ state:'error', message:m }); return { ok:false, message:m }; }
    // 手动升级直接升: 商家点了才下载, 先保存数据再重启
    if (!(await downloadPending(win))) {
      const m = '下载更新失败：' + (ctx.lastDownloadError || '请检查网络后重试');
      return { ok:false, message:m }; }
    if (!(await restartApplyUpdate(win))) {
      const m = '数据保存失败或升级已在进行，已取消本次升级';
      return { ok:false, message:m };
    }
    return { ok:true };
  } catch(e) {
    send({ state:'error', message:String(e&&e.message||e) });
    return { ok:false, error:String(e&&e.message||e) };
  }
}
function injectUpdateButton(win) {
  const ver = currentVersion();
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
}


// ---- 安装后自检: 内存/磁盘/网络/打印机, 低配流畅模式, 检测报告 ----
Object.assign(ctx, { autoCfgFile, chainFile, readChain, writeChain, clearChain, markChainBeforeRestart, autoEnabled, setAutoEnabled, getUpdateManager, currentVersion, cmpVer, withTimeout, callPageUpgrade, notifyUpgradeStatus, checkForUpdate, checkForUpdateOnce, rendererBusy, saveDataBeforeUpgrade, downloadPending, restartApplyUpdate, tryIdleApply, autoUpdateCycle, continueChainUpgrade, applyUpdate, applyUpdateOnce, injectUpdateButton });
autoCfgFile = function (...a) { return ctx.autoCfgFile(...a); };
chainFile = function (...a) { return ctx.chainFile(...a); };
readChain = function (...a) { return ctx.readChain(...a); };
writeChain = function (...a) { return ctx.writeChain(...a); };
clearChain = function (...a) { return ctx.clearChain(...a); };
markChainBeforeRestart = function (...a) { return ctx.markChainBeforeRestart(...a); };
autoEnabled = function (...a) { return ctx.autoEnabled(...a); };
setAutoEnabled = function (...a) { return ctx.setAutoEnabled(...a); };
getUpdateManager = function (...a) { return ctx.getUpdateManager(...a); };
currentVersion = function (...a) { return ctx.currentVersion(...a); };
cmpVer = function (...a) { return ctx.cmpVer(...a); };
withTimeout = function (...a) { return ctx.withTimeout(...a); };
callPageUpgrade = function (...a) { return ctx.callPageUpgrade(...a); };
notifyUpgradeStatus = function (...a) { return ctx.notifyUpgradeStatus(...a); };
checkForUpdate = function (...a) { return ctx.checkForUpdate(...a); };
checkForUpdateOnce = function (...a) { return ctx.checkForUpdateOnce(...a); };
rendererBusy = function (...a) { return ctx.rendererBusy(...a); };
saveDataBeforeUpgrade = function (...a) { return ctx.saveDataBeforeUpgrade(...a); };
downloadPending = function (...a) { return ctx.downloadPending(...a); };
restartApplyUpdate = function (...a) { return ctx.restartApplyUpdate(...a); };
tryIdleApply = function (...a) { return ctx.tryIdleApply(...a); };
autoUpdateCycle = function (...a) { return ctx.autoUpdateCycle(...a); };
continueChainUpgrade = function (...a) { return ctx.continueChainUpgrade(...a); };
applyUpdate = function (...a) { return ctx.applyUpdate(...a); };
applyUpdateOnce = function (...a) { return ctx.applyUpdateOnce(...a); };
injectUpdateButton = function (...a) { return ctx.injectUpdateButton(...a); };
};
