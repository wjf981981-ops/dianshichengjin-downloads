'use strict';
/* split-deep: 原 main.js 第1218-1675行逐字切分 (自检/窗口/全屏/CSP/防火墙/窗口IPC)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101914(__fsL101912){
__fsL101912.win=(new __fsL101912.__up.BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: '#0b0b0d',
    icon: __fsL101912.__up.path.join(__fsL101912.__up.ctx.appDir, 'icon.ico'),
    title: '点食成金收银点餐系统 电脑版程序',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      /* S006 生产包关闭 DevTools(开发包保留方便调试), 沙箱渲染进程 */
      devTools: !__fsL101912.__up.app.isPackaged,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
      backgroundThrottling: false,
      v8CacheOptions: 'code',
      preload: __fsL101912.__up.path.join(__fsL101912.__up.ctx.appDir, 'preload', 'index.js')
    }
  }));
__fsL101912.__up.Menu.setApplicationMenu(null);
__fsL101912._renderGoneAt=([]);
__fsL101912.win.webContents.on('render-process-gone', (event, details) => {
    __fsL101912.__up.writeCrashLog('render-process-gone', new Error(JSON.stringify(details || {})));
    const reason = details && details.reason;
    if (reason === 'clean-exit' || __fsL101912.win.isDestroyed()) return;
    const now = Date.now();
    while (__fsL101912._renderGoneAt.length && now - __fsL101912._renderGoneAt[0] > 5 * 60 * 1000) __fsL101912._renderGoneAt.shift();
    __fsL101912._renderGoneAt.push(now);
    if (__fsL101912._renderGoneAt.length <= 3) {
      setTimeout(() => { try { if (!__fsL101912.win.isDestroyed()) __fsL101912.win.webContents.reload(); } catch (e) {} },
        800 * __fsL101912._renderGoneAt.length);
      return;
    }
    try {
      const r = __fsL101912.__up.dialog.showMessageBoxSync(__fsL101912.win, {
        type: 'error', title: '软件异常',
        message: '页面反复崩溃，已停止自动恢复。已结账数据保存在本机数据库，请重新打开；仍崩溃请联系售后并提供崩溃日志。',
        buttons: ['重新打开', '退出软件'], defaultId: 0, cancelId: 1
      });
      if (r === 0) { __fsL101912._renderGoneAt.length = 0; if (!__fsL101912.win.isDestroyed()) __fsL101912.win.webContents.reload(); }
      else { __fsL101912.__up.ctx.allowQuit = true; __fsL101912.__up.app.quit(); }
    } catch (e) { __fsL101912.__up.fatalCrashExit('render-process-gone-loop', e); }
  });
__fsL101912._unresponsiveShown=(false);
}
function __fsc101915(__fsL101912){
__fsL101912.win.on('unresponsive', () => {
    __fsL101912.__up.writeCrashLog('window-unresponsive', new Error('主窗口无响应'));
    if (__fsL101912._unresponsiveShown || __fsL101912.win.isDestroyed()) return;
    __fsL101912._unresponsiveShown = true;
    try {
      const r = __fsL101912.__up.dialog.showMessageBoxSync(__fsL101912.win, {
        type: 'warning', title: '软件无响应',
        message: '软件暂时没反应，可能是正在处理大批数据。先继续等待；长时间不动再重新打开页面（未保存的输入可能丢失，已结账数据在数据库里）。',
        buttons: ['继续等待', '重新打开页面'], defaultId: 0, cancelId: 0
      });
      if (r === 1 && !__fsL101912.win.isDestroyed()) __fsL101912.win.webContents.reload();
    } catch (e) {} finally { __fsL101912._unresponsiveShown = false; }
  });
__fsL101912.win.on('responsive', () => { __fsL101912._unresponsiveShown = false; });
__fsL101912.win.webContents.on('will-navigate', (event, url) => {
    if (!/^file:/i.test(String(url || ''))) {
      event.preventDefault();
      if (/^https?:\/\//i.test(String(url || ''))) __fsL101912.__up.shell.openExternal(url).catch(() => {});
    }
  });
if (__fsL101912.win.webContents.setWindowOpenHandler) {
    __fsL101912.win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:\/\//i.test(String(url || ''))) __fsL101912.__up.shell.openExternal(url).catch(() => {});
      return { action: 'deny' };
    });
  }
__fsL101912.win.__dscjWantFullScreen = true;
__fsL101912.win.setFullScreen(true);
__fsL101912.win.on('restore', () => __fsL101912.__up.reapplyFullScreen(__fsL101912.win));
__fsL101912.win.on('show', () => __fsL101912.__up.reapplyFullScreen(__fsL101912.win));
__fsL101912.win.on('focus', () => { if (!__fsL101912.win.isMinimized()) __fsL101912.__up.reapplyFullScreen(__fsL101912.win); });
}
function __fsc101916(__fsL101912){
__fsL101912.win.webContents.on('did-finish-load', () => { __fsL101912.__up.injectUpdateButton(__fsL101912.win); __fsL101912.__up.injectDbBlockBanner(__fsL101912.win); setTimeout(async () => {
    // 打开软件只查新版并提示, 不自动下载/升级; 之后每30分钟查一次, 有新版才提示
    __fsL101912.__up.runSelfCheck().then(r => __fsL101912.__up.injectSelfCheck(__fsL101912.win, r)).catch(() => {});
    if (!(await __fsL101912.__up.continueChainUpgrade(__fsL101912.win))) await __fsL101912.__up.autoUpdateCycle(__fsL101912.win);
    if (__fsL101912.__up.ctx.autoTimer) clearInterval(__fsL101912.__up.ctx.autoTimer);
    __fsL101912.__up.ctx.autoTimer = setInterval(() => { __fsL101912.__up.autoUpdateCycle(__fsL101912.win); }, 30*60*1000); }, 3000); });
__fsL101912.win.webContents.on('dom-ready', () => { __fsL101912.__up.injectUpdateButton(__fsL101912.win); });
}
function __fsc101917(__fsL101912){
__fsL101912.win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    /* S006 生产包拦 DevTools 快捷键(F12/Ctrl+Shift+I/J/C) */
    if (__fsL101912.__up.app.isPackaged && (input.key === 'F12' ||
        ((input.control || input.meta) && input.shift &&
         ['I', 'J', 'C'].includes(String(input.key || '').toUpperCase())))) {
      event.preventDefault();
      return;
    }
    if (input.key === 'F11') {
      __fsL101912.__up.setWantFullScreen(__fsL101912.win, !__fsL101912.win.isFullScreen());
      event.preventDefault();
    } else if (input.key === 'Escape' && __fsL101912.win.isFullScreen()) {
      __fsL101912.__up.setWantFullScreen(__fsL101912.win, false);
      event.preventDefault();
    }
  });
__fsL101912.win.on('close', (event) => {
    if (__fsL101912.__up.ctx.allowQuit) return;
    event.preventDefault();
    __fsL101912.__up.requestQuitConfirm(__fsL101912.win);
  });
__fsL101912.win.loadFile(__fsL101912.__up.path.join(__fsL101912.__up.ctx.appDir, 'renderer', 'index.html'));
return {__r:1,v:(__fsL101912.win)};
}
function __fsd101913(Lup,__this,__args){var __fsL101912={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101914,__fsc101915,__fsc101916,__fsc101917];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101912);if(__o&&__o.__r)return __o.v}}
function __fsc101918(__fsL101912){
__fsL101912.runSelfCheck=async function runSelfCheck() {
  const report = { time: new Date().toISOString(), version: __fsL101912.currentVersion(), items: [] };
  const totalMem = __fsL101912.ctx.os.totalmem(), freeMem = __fsL101912.ctx.os.freemem();
  const memGB = totalMem / 1073741824;
  report.items.push({ name: '系统内存', value: memGB.toFixed(1) + 'GB (空闲' + (freeMem/1073741824).toFixed(1) + 'GB)', ok: memGB >= 3.5 });
  let diskFreeGB = null, dataDir = '';
  try { dataDir = __fsL101912.app.getPath('userData'); const fb = __fsL101912.diskFreeBytes(dataDir);
    diskFreeGB = fb == null ? null : fb / 1073741824; } catch (e) {}
  report.dataDir = dataDir;
  report.items.push({ name: '数据磁盘',
    value: diskFreeGB == null ? dataDir + ' 空闲空间无法检测（请人工确认磁盘剩余）'
      : dataDir + ' 空闲' + diskFreeGB.toFixed(1) + 'GB',
    ok: diskFreeGB != null && diskFreeGB >= 2 });
  let netOk = false, netMs = -1;
  try { const t0 = Date.now(); const r = await fetch(__fsL101912.ctx.UPDATE_URL + 'releases.win.json', { cache: 'no-store' }); netMs = Date.now() - t0; netOk = r.ok; } catch (e) {}
  report.items.push({ name: '网络', value: netOk ? ('正常 ' + netMs + 'ms') : '无网络/更新源不可达', ok: netOk });
  let printers = [];
  try { const wins = __fsL101912.BrowserWindow.getAllWindows(); if (wins.length) printers = await wins[0].webContents.getPrintersAsync(); } catch (e) {}
  report.items.push({ name: '打印机', value: printers.length ? printers.map(x => x.name).join('、') : '未检测到打印机', ok: printers.length > 0 });
  report.items.push({ name: '局域网防火墙', value: __fsL101912.ctx.DSCJ_FIREWALL.msg,
    ok: __fsL101912.ctx.DSCJ_FIREWALL.checked ? __fsL101912.ctx.DSCJ_FIREWALL.ok : false });
  report.lowSpec = memGB < 6 || diskFreeGB == null || diskFreeGB < 10 || (__fsL101912.ctx.os.cpus() || []).length <= 2;
  report.smoothMode = report.lowSpec;
  report.ok = report.items.every(i => i.ok);
  try { __fsL101912.fs.writeFileSync(__fsL101912.path.join(__fsL101912.app.getPath('userData'), '检测报告.json'), JSON.stringify(report, null, 2), 'utf8'); } catch (e) {}
  return report;
};
}
function __fsc101919(__fsL101912){
__fsL101912.injectSelfCheck=function injectSelfCheck(win, report) {
  const smooth = report.smoothMode ? 'true' : 'false';
  const lines = report.items.map(i => (i.ok ? '✓ ' : '✗ ') + i.name + '：' + i.value).join('\\n');
  const js = `(() => {
    ${'/* smooth mode */'}
    if (${smooth}) { const st = document.createElement('style'); st.id='dscj-smooth'; st.textContent='*{animation:none!important;transition:none!important;backdrop-filter:none!important;}'; document.head.appendChild(st); }
    if (document.getElementById('dscj-check-btn')) return;
    const btn = document.createElement('button');
    btn.id='dscj-check-btn'; btn.type='button'; btn.textContent='\\u68c0\\u6d4b';
    btn.title='\\u7cfb\\u7edf\\u68c0\\u6d4b\\u62a5\\u544a';
    btn.style.cssText='height:30px;padding:0 12px;border-radius:8px;border:1px solid rgba(212,175,55,.75);background:rgba(11,11,13,.88);color:#e8c766;font-size:13px;font-weight:700;cursor:pointer;';
    btn.addEventListener('click', async (e) => { e.preventDefault(); e.stopPropagation();
      if (window.dscjUpdate && window.dscjUpdate.selfCheck) { const r = await window.dscjUpdate.selfCheck();
        alert('\\u68c0\\u6d4b\\u62a5\\u544a v' + r.version + '\\n' + r.items.map(i => (i.ok?'\\u2713 ':'\\u2717 ') + i.name + '\\uff1a' + i.value).join('\\n') + '\\n' + (r.smoothMode ? '\\u5df2\\u5f00\\u542f\\u6d41\\u7545\\u6a21\\u5f0f' : '\\u914d\\u7f6e\\u826f\\u597d')); }
    });
    const wrap = document.getElementById('dscj-update-wrap'); if (wrap) wrap.insertBefore(btn, wrap.children[1] || null);
  })();`;
  win.webContents.executeJavaScript(js).catch(() => {});
  // 首次运行弹窗报告
  try {
    const flag = __fsL101912.path.join(__fsL101912.app.getPath('userData'), '.selfcheck-done');
    if (!__fsL101912.fs.existsSync(flag)) {
      __fsL101912.fs.writeFileSync(flag, report.time, 'utf8');
      __fsL101912.dialog.showMessageBox(win, { type: report.ok ? 'info' : 'warning', title: '点食成金检测报告',
        message: '安装检测' + (report.ok ? '通过' : '完成（有项目需注意）'),
        detail: lines + '\n' + (report.smoothMode ? '已自动开启流畅模式' : '配置良好') });
    }
  } catch (e) {}
};
__fsL101912.setWantFullScreen=function setWantFullScreen(win, on) {
  if (!win || win.isDestroyed()) return;
  win.__dscjWantFullScreen = !!on;
  if (win.isFullScreen() !== !!on) win.setFullScreen(!!on);
};
}
function __fsc101920(__fsL101912){
__fsL101912.reapplyFullScreen=function reapplyFullScreen(win) {
  if (!win || win.isDestroyed() || win.__dscjWantFullScreen !== true) return;
  // 恢复动画期间立刻 setFullScreen 可能被系统吞掉, 延迟重试几次
  [0, 80, 250, 600].forEach((ms) => setTimeout(() => {
    try {
      if (!win.isDestroyed() && !win.isMinimized() && win.isVisible()
        && win.__dscjWantFullScreen === true && !win.isFullScreen()) {
        win.setFullScreen(true);
      }
    } catch (e) {}
  }, ms));
};
}
function __fsc101921(__fsL101912){
__fsL101912.injectDbBlockBanner=function injectDbBlockBanner(win) {
  try {
    const db = __fsL101912.ctx.gotSingleLock ? __fsL101912.getDb() : null;
    let migWarn = '';
    try {
      const inf = db && db.info();
      if (inf && inf.migrationWarnings)
        migWarn = '数据库迁移有数值异常需要核对：' +
          String(JSON.stringify(inf.migrationWarnings)).slice(0, 300);
    } catch (e) {}
    if (db && !__fsL101912.ctx.DSCJ_DB_BLOCKED && !migWarn) return;
    const msg = __fsL101912.ctx.DSCJ_DB_BLOCKED
      || (db ? migWarn : ('数据库不可用，已禁止营业记账：' + (__fsL101912.ctx.dscjDbError || '未知错误')));
    const js = '(() => { if (document.getElementById("dscj-db-block")) return;'
      + ' const d = document.createElement("div"); d.id = "dscj-db-block";'
      + ' d.textContent = ' + JSON.stringify('⚠ ' + msg + (__fsL101912.ctx.DSCJ_DB_BLOCKED || !db
          ? '。先别营业记账，请联系维护或在「数据」里重新选择数据文件夹。'
          : '。请联系维护核对后再继续。')) + ';'
      + ' d.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:2147483647;background:#7a1010;color:#fff;'
      + 'font-size:16px;font-weight:800;line-height:1.5;padding:12px 16px;text-align:center;";'
      + ' document.body.appendChild(d); })()';
    win.webContents.executeJavaScript(js).catch(() => {});
  } catch (e) {}
};
}
function __fsc101922(__fsL101912){
__fsL101912.installCspHeaders=function installCspHeaders() {
  if (__fsL101912.ctx._cspInstalled || !__fsL101912.electronSession || !__fsL101912.electronSession.defaultSession) return;
  __fsL101912.ctx._cspInstalled = true;
  const csp = "default-src 'self' file: data: blob: dscj-img:; "
    + "script-src 'self' 'unsafe-inline' file:; "
    + "style-src 'unsafe-inline' file: data:; "
    + "img-src file: data: blob: https: http: dscj-img:; "
    + "connect-src https: http: ws: wss: file:; "
    + "font-src file: data:; media-src file: data: blob: https: http:; "
    + "frame-src file: data: blob: https: http:; "
    + "object-src 'none'; base-uri 'none'";
  try {
    __fsL101912.electronSession.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      if (/^https?:/i.test(details.url || '')) {
        const headers = Object.assign({}, details.responseHeaders);
        headers['Content-Security-Policy'] = [csp];
        return callback({ responseHeaders: headers });
      }
      callback({ responseHeaders: details.responseHeaders });
    });
  } catch (e) { __fsL101912.writeCrashLog('csp-install-failed', e); }
};
}
function __fsc101923(__fsL101912){
__fsL101912.ensureFirewallRules=function ensureFirewallRules() {
  if (process.platform !== 'win32') {
    __fsL101912.ctx.DSCJ_FIREWALL = { checked: true, ok: true, msg: '非Windows，无需防火墙规则' };
    return;
  }
  const ruleName = '点食成金局域网';
  __fsL101912.execFile('netsh.exe',
    ['advfirewall', 'firewall', 'show', 'rule', 'name=' + ruleName],
    { windowsHide: true, timeout: 15000 }, (e, so) => {
      if (!e && so && so.indexOf(ruleName) >= 0) {
        __fsL101912.ctx.DSCJ_FIREWALL = { checked: true, ok: true, msg: '防火墙规则已存在（局域网端口已放行）' };
        return;
      }
      const add = (args, done) => __fsL101912.execFile('netsh.exe', args,
        { windowsHide: true, timeout: 15000 }, (err) => done(!err));
      add(['advfirewall', 'firewall', 'add', 'rule', 'name=' + ruleName,
        'dir=in', 'action=allow', 'protocol=TCP',
        'localport=17888,18080,18081', 'profile=private,domain',
        'program=' + process.execPath], (okTcp) => {
        add(['advfirewall', 'firewall', 'add', 'rule', 'name=' + ruleName + 'UDP',
          'dir=in', 'action=allow', 'protocol=UDP', 'localport=17889',
          'profile=private,domain', 'program=' + process.execPath], (okUdp) => {
          __fsL101912.ctx.DSCJ_FIREWALL = { checked: true, ok: okTcp && okUdp,
            msg: okTcp && okUdp
              ? '已自动添加防火墙规则，局域网端口17888/18080/18081/17889已放行'
              : '防火墙规则自动添加失败（多半是没管理员权限）：副机/KDS/手机连不上时，请右键以管理员身份运行一次点食成金，或在Windows防火墙里手动放行端口17888、18080、18081、17889' };
          if (!__fsL101912.ctx.DSCJ_FIREWALL.ok) __fsL101912.writeCrashLog('firewall-rule-failed', new Error(__fsL101912.ctx.DSCJ_FIREWALL.msg));
        });
      });
    });
};
__fsL101912.createWindow=function createWindow(){return __fsd101913(__fsL101912,this,arguments)};
}
function __fsc101924(__fsL101912){
__fsL101912.doQuit=async function doQuit(win, force) {
  if (!force && win && !win.isDestroyed()) {
    let saved = true;
    try {
      saved = await Promise.race([
        win.webContents.executeJavaScript(
          /* 审计189: 退出等 IndexedDB flush 真完成(executeJavaScript 等 Promise) */
          "(async () => { try { return typeof flushSaveDone === 'function' ? await flushSaveDone() : (typeof flushSave === 'function' ? flushSave() : true); } catch(e){ return false; } })()"),
        new Promise((resolve) => setTimeout(() => resolve('timeout'), 5000))
      ]);
    } catch (e) { saved = false; }
    if (saved === false) {
      // 保存失败阻止退出: 弹软件内说明窗(重试/导出/仍要退出), 不无声丢数据
      __fsL101912.ctx.allowQuit = false;
      try {
        await win.webContents.executeJavaScript(
          "(() => { if (typeof window.__dscjShowSaveFailQuit === 'function') window.__dscjShowSaveFailQuit(); })()");
      } catch (e) {}
      return false;
    }
    if (saved === 'timeout') {
      const r = __fsL101912.dialog.showMessageBoxSync(win, {
        type: 'warning', title: '保存未确认',
        message: '数据保存还没确认完成，现在退出可能丢最新营业数据。',
        buttons: ['取消退出', '仍要退出'], defaultId: 0, cancelId: 0
      });
      if (r !== 1) { __fsL101912.ctx.allowQuit = false; return false; }
    }
  }
  __fsL101912.ctx.allowQuit = true;
  __fsL101912.app.quit();
  return true;
};
__fsL101912.requestQuitConfirm=async function requestQuitConfirm(win) {
  if (!win || win.isDestroyed()) { __fsL101912.ctx.allowQuit = true; __fsL101912.app.quit(); return; }
  try {
    const ready = await Promise.race([
      win.webContents.executeJavaScript(
        "typeof window.__dscjShowQuitConfirm === 'function'"),
      new Promise((resolve) => setTimeout(() => resolve(false), 1500))
    ]);
    if (ready) { win.webContents.send('dscj-quit-request'); return; }
  } catch (e) {}
  __fsL101912.doQuit(win);
};
}
async function __fsc101927(__fsL101912){
__fsL101912.win=(__fsL101912.__up.BrowserWindow.fromWebContents(__fsL101912.event.sender));
__fsL101912.r=(await __fsL101912.__up.dialog.showOpenDialog(__fsL101912.win, { title: '选择数据文件夹', properties: ['openDirectory', 'createDirectory'] }));
if (__fsL101912.r.canceled || !__fsL101912.r.filePaths.length) return {__r:1,v:({ ok: false, canceled: true })};
__fsL101912.srcDir=(__fsL101912.__up.app.getPath('userData'));
__fsL101912.target=(__fsL101912.__up.path.join(__fsL101912.r.filePaths[0], '点石成金数据'));
if (__fsL101912.__up.dirContains(__fsL101912.srcDir, __fsL101912.target) || __fsL101912.__up.dirContains(__fsL101912.target, __fsL101912.srcDir))
    return {__r:1,v:({ ok: false, error: '目标文件夹不能是当前数据目录或它的子目录，请选其他位置' })};
__fsL101912.plan=(__fsL101912.__up.planMigration(__fsL101912.srcDir, __fsL101912.target));
if (__fsL101912.plan.conflicts.length)
    return {__r:1,v:({ ok: false, dataDir: __fsL101912.srcDir, conflicts: __fsL101912.plan.conflicts,
      error: '目标文件夹已有 ' + __fsL101912.plan.conflicts.length + ' 个不同内容的文件，已取消迁移、没有覆盖任何文件。请选一个空文件夹。示例：' +
        __fsL101912.plan.conflicts.slice(0, 3).map(c => c.path).join('；') })};
if (__fsL101912.plan.failed.length)
    return {__r:1,v:({ ok: false, dataDir: __fsL101912.srcDir, failed: __fsL101912.plan.failed,
      error: '迁移预检发现 ' + __fsL101912.plan.failed.length + ' 个文件无法迁移，已取消。示例：' +
        __fsL101912.plan.failed.slice(0, 3).map(f => f.path + '（' + f.error + '）').join('；') })};
if (!__fsL101912.plan.spaceOk) {
    return {__r:1,v:({ ok: false, dataDir: __fsL101912.srcDir,
      error: __fsL101912.plan.freeBytes == null
        ? '无法检测目标磁盘剩余空间，已取消迁移，数据还在原目录。请确认目标盘可读后重试'
        : '目标剩余空间不足：迁移需要约' + Math.ceil(__fsL101912.plan.neededBytes / 1048576) +
          'MB，剩余约' + Math.floor(__fsL101912.plan.freeBytes / 1048576) + 'MB，已取消迁移，数据还在原目录' })};
  }
__fsL101912.dbClosed=(false);
}
async function __fsc101928(__fsL101912){
try {
    if (__fsL101912.__up.ctx.dscjDb) {
      const bk = await __fsL101912.__up.ctx.dscjDb.backupNow(true);
      if (!bk || !bk.ok) return {__r:1,v:({ ok: false,
        error: '迁移前备份失败，已取消迁移：' + String((bk && bk.error) || 'unknown') })};
      __fsL101912.__up.ctx.dscjDb.close(); __fsL101912.__up.ctx.dscjDb = null; __fsL101912.dbClosed = true;
    }
    __fsL101912.__up.fs.mkdirSync(__fsL101912.target, { recursive: true });
    const stats = __fsL101912.__up.copyDirSync(__fsL101912.srcDir, __fsL101912.target);
    if (stats.failed.length) { // 92: 有文件没复制/校验不过, 不切换不重启, 重开原库继续用
      __fsL101912.__up.ctx.dscjDbTried = false; __fsL101912.__up.getDb();
      return {__r:1,v:({ ok: false, dataDir: __fsL101912.srcDir, stats,
        error: '迁移复制有 ' + stats.failed.length + ' 个文件失败，已取消切换并清理半套副本，数据还在原目录。失败示例：' +
          stats.failed.slice(0, 3).map(f => f.path + '（' + f.error + '）').join('；') })};
    }
    const pf = __fsL101912.__up.dataPathPointerFile();
    __fsL101912.__up.fs.mkdirSync(__fsL101912.__up.path.dirname(pf), { recursive: true });
    __fsL101912.__up.fs.writeFileSync(pf, JSON.stringify({ dataDir: __fsL101912.target }), 'utf8');
    setTimeout(() => { __fsL101912.__up.app.relaunch(); __fsL101912.__up.app.quit(); }, 300);
    return {__r:1,v:({ ok: true, dataDir: __fsL101912.target, stats })};
  } catch (e) {
    if (__fsL101912.dbClosed) { __fsL101912.__up.ctx.dscjDbTried = false; try { __fsL101912.__up.getDb(); } catch (_) {} }
    return {__r:1,v:({ ok: false, error: '迁移失败，已取消切换：' + String(e && e.message || e) })};
  }
}
async function __fsd101926(Lup,__this,__args,event){var __fsL101912={__up:Lup,__this:__this,__args:__args};__fsL101912.event=event;var __hs=[__fsc101927,__fsc101928];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101912);if(__o&&__o.__r)return __o.v}}
function __fsp101925(__fsL101912){return (async (event)=>__fsd101926(__fsL101912,__fsL101912.__this,__fsL101912.__args,event))}
function __fsc101929(__fsL101912){
({BrowserWindow:__fsL101912.BrowserWindow,Menu:__fsL101912.Menu,app:__fsL101912.app,dialog:__fsL101912.dialog,electronSession:__fsL101912.electronSession,execFile:__fsL101912.execFile,fs:__fsL101912.fs,ipcMain:__fsL101912.ipcMain,path:__fsL101912.path,shell:__fsL101912.shell}=(__fsL101912.ctx));
__fsL101912.applyUpdate=((...a) => __fsL101912.ctx.applyUpdate(...a));
__fsL101912.autoEnabled=((...a) => __fsL101912.ctx.autoEnabled(...a));
__fsL101912.autoUpdateCycle=((...a) => __fsL101912.ctx.autoUpdateCycle(...a));
__fsL101912.callPageUpgrade=((...a) => __fsL101912.ctx.callPageUpgrade(...a));
__fsL101912.checkForUpdate=((...a) => __fsL101912.ctx.checkForUpdate(...a));
__fsL101912.continueChainUpgrade=((...a) => __fsL101912.ctx.continueChainUpgrade(...a));
__fsL101912.copyDirSync=((...a) => __fsL101912.ctx.copyDirSync(...a));
__fsL101912.currentVersion=((...a) => __fsL101912.ctx.currentVersion(...a));
__fsL101912.dataPathPointerFile=((...a) => __fsL101912.ctx.dataPathPointerFile(...a));
__fsL101912.dirContains=((...a) => __fsL101912.ctx.dirContains(...a));
__fsL101912.diskFreeBytes=((...a) => __fsL101912.ctx.diskFreeBytes(...a));
__fsL101912.fatalCrashExit=((...a) => __fsL101912.ctx.fatalCrashExit(...a));
__fsL101912.getDb=((...a) => __fsL101912.ctx.getDb(...a));
__fsL101912.injectUpdateButton=((...a) => __fsL101912.ctx.injectUpdateButton(...a));
__fsL101912.planMigration=((...a) => __fsL101912.ctx.planMigration(...a));
__fsL101912.setAutoEnabled=((...a) => __fsL101912.ctx.setAutoEnabled(...a));
__fsL101912.writeCrashLog=((...a) => __fsL101912.ctx.writeCrashLog(...a));
__fsL101912.ctx.os = require('os');
__fsL101912.ctx._cspInstalled = false;
if (__fsL101912.app.whenReady) __fsL101912.app.whenReady().then(() => { __fsL101912.installCspHeaders(); __fsL101912.ensureFirewallRules(); });
__fsL101912.ctx.DSCJ_FIREWALL = { checked: false, ok: false, msg: '未检测' };
__fsL101912.ipcMain.on('dscj-window-minimize', (event) => {
  const win = __fsL101912.BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  // 记下最小化前是否全屏, 回来时照原样恢复 (主动退过全屏的不强拉回)
  win.__dscjWantFullScreen = win.isFullScreen();
  win.minimize();
});
__fsL101912.ipcMain.on('dscj-window-quit', (event) => {
  __fsL101912.requestQuitConfirm(__fsL101912.BrowserWindow.fromWebContents(event.sender));
});
__fsL101912.ipcMain.on('dscj-quit-confirmed', (event) => {
  __fsL101912.doQuit(__fsL101912.BrowserWindow.fromWebContents(event.sender));
});
__fsL101912.ipcMain.on('dscj-quit-force', (event) => {
  __fsL101912.doQuit(__fsL101912.BrowserWindow.fromWebContents(event.sender), true);
});
__fsL101912.ipcMain.on('dscj-window-toggle-fullscreen', (event) => {
  const win = __fsL101912.BrowserWindow.fromWebContents(event.sender);
  if (win) __fsL101912.setWantFullScreen(win, !win.isFullScreen());
});
__fsL101912.ipcMain.on('dscj-window-fullscreen', (event) => {
  const win = __fsL101912.BrowserWindow.fromWebContents(event.sender);
  if (win) __fsL101912.setWantFullScreen(win, true);
});
}
function __fsc101930(__fsL101912){
__fsL101912.ipcMain.on('dscj-upgrade-bridge', async (event, msg) => {
  const win = __fsL101912.BrowserWindow.fromWebContents(event.sender);
  __fsL101912.callPageUpgrade(win, '__upgradeAck', []);
  try {
    const r = await __fsL101912.applyUpdate(win);
    if (r && r.ok) {
      __fsL101912.callPageUpgrade(win, '__upgradeProgress', [100, '下载完成，正在重启升级…']);
      __fsL101912.callPageUpgrade(win, '__upgradeDone', []);
    } else if (r && r.latest) {
      __fsL101912.callPageUpgrade(win, '__upgradeError', [r.message || '已是最新版']);
    } else if (r && !r.ok) {
      __fsL101912.callPageUpgrade(win, '__upgradeError', [r.message || r.error || '升级失败，请重试']);
    }
  } catch (e) {
    __fsL101912.callPageUpgrade(win, '__upgradeError', [String(e && e.message || e)]);
  }
});
}
function __fsc101931(__fsL101912){
if (__fsL101912.ctx.gotSingleLock) {
  __fsL101912.app.whenReady().then(() => {
    __fsL101912.createWindow();
    __fsL101912.app.on('activate', () => {
      if (__fsL101912.BrowserWindow.getAllWindows().length === 0) __fsL101912.createWindow();
    });
  });
}
__fsL101912.app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') __fsL101912.app.quit();
});
__fsL101912.ipcMain.handle('dscj-update-check', async () => __fsL101912.checkForUpdate());
__fsL101912.ipcMain.handle('dscj-update-apply', async (event) => __fsL101912.applyUpdate(__fsL101912.BrowserWindow.fromWebContents(event.sender)));
__fsL101912.ipcMain.handle('dscj-update-auto-get', async () => __fsL101912.autoEnabled());
__fsL101912.ipcMain.handle('dscj-update-auto-set', async (event, on) => { const v=__fsL101912.setAutoEnabled(on);
  if (v) __fsL101912.autoUpdateCycle(__fsL101912.BrowserWindow.fromWebContents(event.sender)); return v; });
__fsL101912.ipcMain.handle('dscj-data-path', async () => __fsL101912.app.getPath('userData'));
void((__fsL101912.ipcMain).handle(('dscj-data-path-choose'),__fsp101925(__fsL101912)));
__fsL101912.ipcMain.handle('dscj-self-check', async () => __fsL101912.runSelfCheck());
Object.assign(__fsL101912.ctx, { runSelfCheck:__fsL101912.runSelfCheck, injectSelfCheck:__fsL101912.injectSelfCheck, setWantFullScreen:__fsL101912.setWantFullScreen, reapplyFullScreen:__fsL101912.reapplyFullScreen, injectDbBlockBanner:__fsL101912.injectDbBlockBanner, installCspHeaders:__fsL101912.installCspHeaders, ensureFirewallRules:__fsL101912.ensureFirewallRules, createWindow:__fsL101912.createWindow, doQuit:__fsL101912.doQuit, requestQuitConfirm:__fsL101912.requestQuitConfirm });
__fsL101912.runSelfCheck = function (...a) { return __fsL101912.ctx.runSelfCheck(...a); };
__fsL101912.injectSelfCheck = function (...a) { return __fsL101912.ctx.injectSelfCheck(...a); };
__fsL101912.setWantFullScreen = function (...a) { return __fsL101912.ctx.setWantFullScreen(...a); };
__fsL101912.reapplyFullScreen = function (...a) { return __fsL101912.ctx.reapplyFullScreen(...a); };
__fsL101912.injectDbBlockBanner = function (...a) { return __fsL101912.ctx.injectDbBlockBanner(...a); };
__fsL101912.installCspHeaders = function (...a) { return __fsL101912.ctx.installCspHeaders(...a); };
__fsL101912.ensureFirewallRules = function (...a) { return __fsL101912.ctx.ensureFirewallRules(...a); };
__fsL101912.createWindow = function (...a) { return __fsL101912.ctx.createWindow(...a); };
__fsL101912.doQuit = function (...a) { return __fsL101912.ctx.doQuit(...a); };
__fsL101912.requestQuitConfirm = function (...a) { return __fsL101912.ctx.requestQuitConfirm(...a); };
}
module.exports = function register(ctx){var __fsL101912={__this:this,__args:arguments};__fsL101912.ctx=ctx;var __hs=[__fsc101918,__fsc101919,__fsc101920,__fsc101921,__fsc101922,__fsc101923,__fsc101924,__fsc101929,__fsc101930,__fsc101931];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101912);if(__o&&__o.__r)return __o.v}};
