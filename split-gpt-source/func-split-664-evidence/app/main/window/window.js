'use strict';
/* split-deep: 原 main.js 第1218-1675行逐字切分 (自检/窗口/全屏/CSP/防火墙/窗口IPC)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BrowserWindow, Menu, app, dialog, electronSession, execFile, fs, ipcMain, path, shell } = ctx;
const applyUpdate = (...a) => ctx.applyUpdate(...a);
const autoEnabled = (...a) => ctx.autoEnabled(...a);
const autoUpdateCycle = (...a) => ctx.autoUpdateCycle(...a);
const callPageUpgrade = (...a) => ctx.callPageUpgrade(...a);
const checkForUpdate = (...a) => ctx.checkForUpdate(...a);
const continueChainUpgrade = (...a) => ctx.continueChainUpgrade(...a);
const copyDirSync = (...a) => ctx.copyDirSync(...a);
const currentVersion = (...a) => ctx.currentVersion(...a);
const dataPathPointerFile = (...a) => ctx.dataPathPointerFile(...a);
const dirContains = (...a) => ctx.dirContains(...a);
const diskFreeBytes = (...a) => ctx.diskFreeBytes(...a);
const fatalCrashExit = (...a) => ctx.fatalCrashExit(...a);
const getDb = (...a) => ctx.getDb(...a);
const injectUpdateButton = (...a) => ctx.injectUpdateButton(...a);
const planMigration = (...a) => ctx.planMigration(...a);
const setAutoEnabled = (...a) => ctx.setAutoEnabled(...a);
const writeCrashLog = (...a) => ctx.writeCrashLog(...a);
ctx.os = require('os');
async function runSelfCheck() {
  const report = { time: new Date().toISOString(), version: currentVersion(), items: [] };
  const totalMem = ctx.os.totalmem(), freeMem = ctx.os.freemem();
  const memGB = totalMem / 1073741824;
  report.items.push({ name: '系统内存', value: memGB.toFixed(1) + 'GB (空闲' + (freeMem/1073741824).toFixed(1) + 'GB)', ok: memGB >= 3.5 });
  let diskFreeGB = null, dataDir = '';
  try { dataDir = app.getPath('userData'); const fb = diskFreeBytes(dataDir);
    diskFreeGB = fb == null ? null : fb / 1073741824; } catch (e) {}
  report.dataDir = dataDir;
  report.items.push({ name: '数据磁盘',
    value: diskFreeGB == null ? dataDir + ' 空闲空间无法检测（请人工确认磁盘剩余）'
      : dataDir + ' 空闲' + diskFreeGB.toFixed(1) + 'GB',
    ok: diskFreeGB != null && diskFreeGB >= 2 });
  let netOk = false, netMs = -1;
  try { const t0 = Date.now(); const r = await fetch(ctx.UPDATE_URL + 'releases.win.json', { cache: 'no-store' }); netMs = Date.now() - t0; netOk = r.ok; } catch (e) {}
  report.items.push({ name: '网络', value: netOk ? ('正常 ' + netMs + 'ms') : '无网络/更新源不可达', ok: netOk });
  let printers = [];
  try { const wins = BrowserWindow.getAllWindows(); if (wins.length) printers = await wins[0].webContents.getPrintersAsync(); } catch (e) {}
  report.items.push({ name: '打印机', value: printers.length ? printers.map(x => x.name).join('、') : '未检测到打印机', ok: printers.length > 0 });
  report.items.push({ name: '局域网防火墙', value: ctx.DSCJ_FIREWALL.msg,
    ok: ctx.DSCJ_FIREWALL.checked ? ctx.DSCJ_FIREWALL.ok : false });
  report.lowSpec = memGB < 6 || diskFreeGB == null || diskFreeGB < 10 || (ctx.os.cpus() || []).length <= 2;
  report.smoothMode = report.lowSpec;
  report.ok = report.items.every(i => i.ok);
  try { fs.writeFileSync(path.join(app.getPath('userData'), '检测报告.json'), JSON.stringify(report, null, 2), 'utf8'); } catch (e) {}
  return report;
}
function injectSelfCheck(win, report) {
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
    const flag = path.join(app.getPath('userData'), '.selfcheck-done');
    if (!fs.existsSync(flag)) {
      fs.writeFileSync(flag, report.time, 'utf8');
      dialog.showMessageBox(win, { type: report.ok ? 'info' : 'warning', title: '点食成金检测报告',
        message: '安装检测' + (report.ok ? '通过' : '完成（有项目需注意）'),
        detail: lines + '\n' + (report.smoothMode ? '已自动开启流畅模式' : '配置良好') });
    }
  } catch (e) {}
}

// 全屏意愿: 默认全屏; 只有用户主动 F11/Esc/页面切换才改, 最小化不算退出全屏
// Windows 下全屏窗最小化再从任务栏恢复会掉出全屏, 恢复/显示时按意愿补回
function setWantFullScreen(win, on) {
  if (!win || win.isDestroyed()) return;
  win.__dscjWantFullScreen = !!on;
  if (win.isFullScreen() !== !!on) win.setFullScreen(!!on);
}
function reapplyFullScreen(win) {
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
}

/* DB003 数据库阻断横幅: 主进程注入, 渲染层退回 localStorage 也能看见
   已禁止营业, 不让商家在另一份数据里继续记账。 */
function injectDbBlockBanner(win) {
  try {
    const db = ctx.gotSingleLock ? getDb() : null;
    let migWarn = '';
    try {
      const inf = db && db.info();
      if (inf && inf.migrationWarnings)
        migWarn = '数据库迁移有数值异常需要核对：' +
          String(JSON.stringify(inf.migrationWarnings)).slice(0, 300);
    } catch (e) {}
    if (db && !ctx.DSCJ_DB_BLOCKED && !migWarn) return;
    const msg = ctx.DSCJ_DB_BLOCKED
      || (db ? migWarn : ('数据库不可用，已禁止营业记账：' + (ctx.dscjDbError || '未知错误')));
    const js = '(() => { if (document.getElementById("dscj-db-block")) return;'
      + ' const d = document.createElement("div"); d.id = "dscj-db-block";'
      + ' d.textContent = ' + JSON.stringify('⚠ ' + msg + (ctx.DSCJ_DB_BLOCKED || !db
          ? '。先别营业记账，请联系维护或在「数据」里重新选择数据文件夹。'
          : '。请联系维护核对后再继续。')) + ';'
      + ' d.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:2147483647;background:#7a1010;color:#fff;'
      + 'font-size:16px;font-weight:800;line-height:1.5;padding:12px 16px;text-align:center;";'
      + ' document.body.appendChild(d); })()';
    win.webContents.executeJavaScript(js).catch(() => {});
  } catch (e) {}
}
/* S007 CSP: 给 http/https 响应注入内容安全策略(object/base 禁用,
   脚本只许本地+内联——主界面是单文件内联脚本, 无 unsafe-inline 会白屏;
   file:// 文档不走响应头, 此层主要约束远程页/接口响应, 待实机确认)。 */
ctx._cspInstalled = false;
function installCspHeaders() {
  if (ctx._cspInstalled || !electronSession || !electronSession.defaultSession) return;
  ctx._cspInstalled = true;
  const csp = "default-src 'self' file: data: blob: dscj-img:; "
    + "script-src 'self' 'unsafe-inline' file:; "
    + "style-src 'unsafe-inline' file: data:; "
    + "img-src file: data: blob: https: http: dscj-img:; "
    + "connect-src https: http: ws: wss: file:; "
    + "font-src file: data:; media-src file: data: blob: https: http:; "
    + "frame-src file: data: blob: https: http:; "
    + "object-src 'none'; base-uri 'none'";
  try {
    electronSession.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      if (/^https?:/i.test(details.url || '')) {
        const headers = Object.assign({}, details.responseHeaders);
        headers['Content-Security-Policy'] = [csp];
        return callback({ responseHeaders: headers });
      }
      callback({ responseHeaders: details.responseHeaders });
    });
  } catch (e) { writeCrashLog('csp-install-failed', e); }
}
if (app.whenReady) app.whenReady().then(() => { installCspHeaders(); ensureFirewallRules(); });
/* NET001 防火墙: 局域网端口(KDS/多机17888、打印助手18080、工具助手
   18081、KDS发现UDP17889)自动尝试添加入站规则(仅专用/域网络);
   无管理员权限添加失败时记录结果, 自检报告明示手动放行, 不假装已通。 */
ctx.DSCJ_FIREWALL = { checked: false, ok: false, msg: '未检测' };
function ensureFirewallRules() {
  if (process.platform !== 'win32') {
    ctx.DSCJ_FIREWALL = { checked: true, ok: true, msg: '非Windows，无需防火墙规则' };
    return;
  }
  const ruleName = '点食成金局域网';
  execFile('netsh.exe',
    ['advfirewall', 'firewall', 'show', 'rule', 'name=' + ruleName],
    { windowsHide: true, timeout: 15000 }, (e, so) => {
      if (!e && so && so.indexOf(ruleName) >= 0) {
        ctx.DSCJ_FIREWALL = { checked: true, ok: true, msg: '防火墙规则已存在（局域网端口已放行）' };
        return;
      }
      const add = (args, done) => execFile('netsh.exe', args,
        { windowsHide: true, timeout: 15000 }, (err) => done(!err));
      add(['advfirewall', 'firewall', 'add', 'rule', 'name=' + ruleName,
        'dir=in', 'action=allow', 'protocol=TCP',
        'localport=17888,18080,18081', 'profile=private,domain',
        'program=' + process.execPath], (okTcp) => {
        add(['advfirewall', 'firewall', 'add', 'rule', 'name=' + ruleName + 'UDP',
          'dir=in', 'action=allow', 'protocol=UDP', 'localport=17889',
          'profile=private,domain', 'program=' + process.execPath], (okUdp) => {
          ctx.DSCJ_FIREWALL = { checked: true, ok: okTcp && okUdp,
            msg: okTcp && okUdp
              ? '已自动添加防火墙规则，局域网端口17888/18080/18081/17889已放行'
              : '防火墙规则自动添加失败（多半是没管理员权限）：副机/KDS/手机连不上时，请右键以管理员身份运行一次点食成金，或在Windows防火墙里手动放行端口17888、18080、18081、17889' };
          if (!ctx.DSCJ_FIREWALL.ok) writeCrashLog('firewall-rule-failed', new Error(ctx.DSCJ_FIREWALL.msg));
        });
      });
    });
}
function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: '#0b0b0d',
    icon: path.join(ctx.appDir, 'icon.ico'),
    title: '点食成金收银点餐系统 电脑版程序',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      /* S006 生产包关闭 DevTools(开发包保留方便调试), 沙箱渲染进程 */
      devTools: !app.isPackaged,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
      backgroundThrottling: false,
      v8CacheOptions: 'code',
      preload: path.join(ctx.appDir, 'preload', 'index.js')
    }
  });
  Menu.setApplicationMenu(null);
  /* S006 导航守卫: 主窗口只许停在本地 index.html, 外链走系统浏览器,
     新窗口一律拒绝(防页面被注入后跳走/开钓鱼窗)。 */
  /* T735 异常策略: 渲染进程崩溃记日志+自动 reload 恢复(已结账数据在
     数据库/IndexedDB, reload 不丢; 只记日志=白屏等死)。5分钟内最多
     自动恢复3次防崩溃-重载死循环, 超限弹框让商家选重新打开/退出。
     clean-exit 是正常退出不误 reload。 */
  const _renderGoneAt = [];
  win.webContents.on('render-process-gone', (event, details) => {
    writeCrashLog('render-process-gone', new Error(JSON.stringify(details || {})));
    const reason = details && details.reason;
    if (reason === 'clean-exit' || win.isDestroyed()) return;
    const now = Date.now();
    while (_renderGoneAt.length && now - _renderGoneAt[0] > 5 * 60 * 1000) _renderGoneAt.shift();
    _renderGoneAt.push(now);
    if (_renderGoneAt.length <= 3) {
      setTimeout(() => { try { if (!win.isDestroyed()) win.webContents.reload(); } catch (e) {} },
        800 * _renderGoneAt.length);
      return;
    }
    try {
      const r = dialog.showMessageBoxSync(win, {
        type: 'error', title: '软件异常',
        message: '页面反复崩溃，已停止自动恢复。已结账数据保存在本机数据库，请重新打开；仍崩溃请联系售后并提供崩溃日志。',
        buttons: ['重新打开', '退出软件'], defaultId: 0, cancelId: 1
      });
      if (r === 0) { _renderGoneAt.length = 0; if (!win.isDestroyed()) win.webContents.reload(); }
      else { ctx.allowQuit = true; app.quit(); }
    } catch (e) { fatalCrashExit('render-process-gone-loop', e); }
  });
  /* T735 同类: 窗口无响应记日志+弹框(继续等待/重新打开页面), 同一
      episode 只弹一次, responsive 后复位。 */
  let _unresponsiveShown = false;
  win.on('unresponsive', () => {
    writeCrashLog('window-unresponsive', new Error('主窗口无响应'));
    if (_unresponsiveShown || win.isDestroyed()) return;
    _unresponsiveShown = true;
    try {
      const r = dialog.showMessageBoxSync(win, {
        type: 'warning', title: '软件无响应',
        message: '软件暂时没反应，可能是正在处理大批数据。先继续等待；长时间不动再重新打开页面（未保存的输入可能丢失，已结账数据在数据库里）。',
        buttons: ['继续等待', '重新打开页面'], defaultId: 0, cancelId: 0
      });
      if (r === 1 && !win.isDestroyed()) win.webContents.reload();
    } catch (e) {} finally { _unresponsiveShown = false; }
  });
  win.on('responsive', () => { _unresponsiveShown = false; });
  win.webContents.on('will-navigate', (event, url) => {
    if (!/^file:/i.test(String(url || ''))) {
      event.preventDefault();
      if (/^https?:\/\//i.test(String(url || ''))) shell.openExternal(url).catch(() => {});
    }
  });
  if (win.webContents.setWindowOpenHandler) {
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:\/\//i.test(String(url || ''))) shell.openExternal(url).catch(() => {});
      return { action: 'deny' };
    });
  }
  win.__dscjWantFullScreen = true;
  win.setFullScreen(true);
  // 最小化回来恢复全屏 (任务栏点回/Alt+Tab/二次启动唤醒都走 restore/show)
  win.on('restore', () => reapplyFullScreen(win));
  win.on('show', () => reapplyFullScreen(win));
  win.on('focus', () => { if (!win.isMinimized()) reapplyFullScreen(win); });
  win.webContents.on('did-finish-load', () => { injectUpdateButton(win); injectDbBlockBanner(win); setTimeout(async () => {
    // 打开软件只查新版并提示, 不自动下载/升级; 之后每30分钟查一次, 有新版才提示
    runSelfCheck().then(r => injectSelfCheck(win, r)).catch(() => {});
    if (!(await continueChainUpgrade(win))) await autoUpdateCycle(win);
    if (ctx.autoTimer) clearInterval(ctx.autoTimer);
    ctx.autoTimer = setInterval(() => { autoUpdateCycle(win); }, 30*60*1000); }, 3000); });
  win.webContents.on('dom-ready', () => { injectUpdateButton(win); });
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    /* S006 生产包拦 DevTools 快捷键(F12/Ctrl+Shift+I/J/C) */
    if (app.isPackaged && (input.key === 'F12' ||
        ((input.control || input.meta) && input.shift &&
         ['I', 'J', 'C'].includes(String(input.key || '').toUpperCase())))) {
      event.preventDefault();
      return;
    }
    if (input.key === 'F11') {
      setWantFullScreen(win, !win.isFullScreen());
      event.preventDefault();
    } else if (input.key === 'Escape' && win.isFullScreen()) {
      setWantFullScreen(win, false);
      event.preventDefault();
    }
  });
  // 窗口关闭(Alt+F4/任务栏关闭)走软件内黑金确认窗,不用原生白窗
  win.on('close', (event) => {
    if (ctx.allowQuit) return;
    event.preventDefault();
    requestQuitConfirm(win);
  });
  win.loadFile(path.join(ctx.appDir, 'renderer', 'index.html'));
  return win;
}

ipcMain.on('dscj-window-minimize', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  // 记下最小化前是否全屏, 回来时照原样恢复 (主动退过全屏的不强拉回)
  win.__dscjWantFullScreen = win.isFullScreen();
  win.minimize();
});
// 退出确认:通知渲染层弹软件内黑金确认窗;渲染层未就绪时直接退出兜底,不能关不掉
async function doQuit(win, force) {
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
      ctx.allowQuit = false;
      try {
        await win.webContents.executeJavaScript(
          "(() => { if (typeof window.__dscjShowSaveFailQuit === 'function') window.__dscjShowSaveFailQuit(); })()");
      } catch (e) {}
      return false;
    }
    if (saved === 'timeout') {
      const r = dialog.showMessageBoxSync(win, {
        type: 'warning', title: '保存未确认',
        message: '数据保存还没确认完成，现在退出可能丢最新营业数据。',
        buttons: ['取消退出', '仍要退出'], defaultId: 0, cancelId: 0
      });
      if (r !== 1) { ctx.allowQuit = false; return false; }
    }
  }
  ctx.allowQuit = true;
  app.quit();
  return true;
}
async function requestQuitConfirm(win) {
  if (!win || win.isDestroyed()) { ctx.allowQuit = true; app.quit(); return; }
  try {
    const ready = await Promise.race([
      win.webContents.executeJavaScript(
        "typeof window.__dscjShowQuitConfirm === 'function'"),
      new Promise((resolve) => setTimeout(() => resolve(false), 1500))
    ]);
    if (ready) { win.webContents.send('dscj-quit-request'); return; }
  } catch (e) {}
  doQuit(win);
}
ipcMain.on('dscj-window-quit', (event) => {
  requestQuitConfirm(BrowserWindow.fromWebContents(event.sender));
});
ipcMain.on('dscj-quit-confirmed', (event) => {
  doQuit(BrowserWindow.fromWebContents(event.sender));
});
ipcMain.on('dscj-quit-force', (event) => {
  doQuit(BrowserWindow.fromWebContents(event.sender), true);
});
ipcMain.on('dscj-window-toggle-fullscreen', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) setWantFullScreen(win, !win.isFullScreen());
});
ipcMain.on('dscj-window-fullscreen', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) setWantFullScreen(win, true);
});
// 页面「立即升级」走 hostBridge({type:'upgrade'}) -> electronAPI.upgrade -> 这里:
// 先回 __upgradeAck (页面12秒超时内), 再检查/下载/保存/重启, 进度经 notifyUpgradeStatus 回调页面
ipcMain.on('dscj-upgrade-bridge', async (event, msg) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  callPageUpgrade(win, '__upgradeAck', []);
  try {
    const r = await applyUpdate(win);
    if (r && r.ok) {
      callPageUpgrade(win, '__upgradeProgress', [100, '下载完成，正在重启升级…']);
      callPageUpgrade(win, '__upgradeDone', []);
    } else if (r && r.latest) {
      callPageUpgrade(win, '__upgradeError', [r.message || '已是最新版']);
    } else if (r && !r.ok) {
      callPageUpgrade(win, '__upgradeError', [r.message || r.error || '升级失败，请重试']);
    }
  } catch (e) {
    callPageUpgrade(win, '__upgradeError', [String(e && e.message || e)]);
  }
});

if (ctx.gotSingleLock) {
  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('dscj-update-check', async () => checkForUpdate());
ipcMain.handle('dscj-update-apply', async (event) => applyUpdate(BrowserWindow.fromWebContents(event.sender)));
ipcMain.handle('dscj-update-auto-get', async () => autoEnabled());
ipcMain.handle('dscj-update-auto-set', async (event, on) => { const v=setAutoEnabled(on);
  if (v) autoUpdateCycle(BrowserWindow.fromWebContents(event.sender)); return v; });

ipcMain.handle('dscj-data-path', async () => app.getPath('userData'));
ipcMain.handle('dscj-data-path-choose', async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const r = await dialog.showOpenDialog(win, { title: '选择数据文件夹', properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths.length) return { ok: false, canceled: true };
  const srcDir = app.getPath('userData');
  const target = path.join(r.filePaths[0], '点石成金数据');
  // 93: 目标与源相同/目标在源内/源在目标内一律拦截, 防递归复制把数据复制进自己
  if (dirContains(srcDir, target) || dirContains(target, srcDir))
    return { ok: false, error: '目标文件夹不能是当前数据目录或它的子目录，请选其他位置' };
  /* T624/T625 迁移预检(关库前): 目标已有不同数据不覆盖、空间不够不开始、断链先明示 */
  const plan = planMigration(srcDir, target);
  if (plan.conflicts.length)
    return { ok: false, dataDir: srcDir, conflicts: plan.conflicts,
      error: '目标文件夹已有 ' + plan.conflicts.length + ' 个不同内容的文件，已取消迁移、没有覆盖任何文件。请选一个空文件夹。示例：' +
        plan.conflicts.slice(0, 3).map(c => c.path).join('；') };
  if (plan.failed.length)
    return { ok: false, dataDir: srcDir, failed: plan.failed,
      error: '迁移预检发现 ' + plan.failed.length + ' 个文件无法迁移，已取消。示例：' +
        plan.failed.slice(0, 3).map(f => f.path + '（' + f.error + '）').join('；') };
  if (!plan.spaceOk) {
    return { ok: false, dataDir: srcDir,
      error: plan.freeBytes == null
        ? '无法检测目标磁盘剩余空间，已取消迁移，数据还在原目录。请确认目标盘可读后重试'
        : '目标剩余空间不足：迁移需要约' + Math.ceil(plan.neededBytes / 1048576) +
          'MB，剩余约' + Math.floor(plan.freeBytes / 1048576) + 'MB，已取消迁移，数据还在原目录' };
  }
  let dbClosed = false;
  try {
    if (ctx.dscjDb) {
      const bk = await ctx.dscjDb.backupNow(true);
      if (!bk || !bk.ok) return { ok: false,
        error: '迁移前备份失败，已取消迁移：' + String((bk && bk.error) || 'unknown') };
      ctx.dscjDb.close(); ctx.dscjDb = null; dbClosed = true;
    }
    fs.mkdirSync(target, { recursive: true });
    const stats = copyDirSync(srcDir, target);
    if (stats.failed.length) { // 92: 有文件没复制/校验不过, 不切换不重启, 重开原库继续用
      ctx.dscjDbTried = false; getDb();
      return { ok: false, dataDir: srcDir, stats,
        error: '迁移复制有 ' + stats.failed.length + ' 个文件失败，已取消切换并清理半套副本，数据还在原目录。失败示例：' +
          stats.failed.slice(0, 3).map(f => f.path + '（' + f.error + '）').join('；') };
    }
    const pf = dataPathPointerFile();
    fs.mkdirSync(path.dirname(pf), { recursive: true });
    fs.writeFileSync(pf, JSON.stringify({ dataDir: target }), 'utf8');
    setTimeout(() => { app.relaunch(); app.quit(); }, 300);
    return { ok: true, dataDir: target, stats };
  } catch (e) {
    if (dbClosed) { ctx.dscjDbTried = false; try { getDb(); } catch (_) {} }
    return { ok: false, error: '迁移失败，已取消切换：' + String(e && e.message || e) };
  }
});

ipcMain.handle('dscj-self-check', async () => runSelfCheck());

// 数据库桥: load/save 同步(页面启动即读、结账立即落盘, 保持原 localStorage 语义)
// 89-90附带: 主进程数据库 key 白名单, 渲染层/副机传任意 key 一律拒绝,
// 只认正式库与测试库两个 store_key, 防串库读写/删会员/归档。
Object.assign(ctx, { runSelfCheck, injectSelfCheck, setWantFullScreen, reapplyFullScreen, injectDbBlockBanner, installCspHeaders, ensureFirewallRules, createWindow, doQuit, requestQuitConfirm });
runSelfCheck = function (...a) { return ctx.runSelfCheck(...a); };
injectSelfCheck = function (...a) { return ctx.injectSelfCheck(...a); };
setWantFullScreen = function (...a) { return ctx.setWantFullScreen(...a); };
reapplyFullScreen = function (...a) { return ctx.reapplyFullScreen(...a); };
injectDbBlockBanner = function (...a) { return ctx.injectDbBlockBanner(...a); };
installCspHeaders = function (...a) { return ctx.installCspHeaders(...a); };
ensureFirewallRules = function (...a) { return ctx.ensureFirewallRules(...a); };
createWindow = function (...a) { return ctx.createWindow(...a); };
doQuit = function (...a) { return ctx.doQuit(...a); };
requestQuitConfirm = function (...a) { return ctx.requestQuitConfirm(...a); };
};
