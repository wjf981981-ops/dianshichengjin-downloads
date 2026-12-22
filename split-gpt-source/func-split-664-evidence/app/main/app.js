const { app, BrowserWindow, Menu, ipcMain, shell, dialog, protocol, net: electronNet, session: electronSession } = require('electron');
// 任务栏/快捷方式图标归组: 与 Velopack 快捷方式同一 AppUserModelId, 不设会显示 Electron 默认图标
try { if (process.platform === 'win32') app.setAppUserModelId('com.luoxia.dianshichengjin'); } catch (e) {}
// 图片外置引用协议 dscj-img://<hash>.<ext> -> 数据目录/图片/
try { protocol.registerSchemesAsPrivileged([{ scheme: 'dscj-img', privileges: { standard: true, secure: true, supportFetchAPI: true } }]); } catch (e) { try { console.error('[dscj] registerSchemesAsPrivileged failed', e); } catch (_) {} }
const fs = require('fs');
const _os = require('os');
// Win7/低内存极致流畅：老显卡硬加速最容易卡死/黑屏，关GPU进程省一整个进程内存；
// 只对Win7(6.1)或总内存<=4GB生效，正常机器一点不动。
try {
  const _rel = _os.release() || '';
  const _isWin7 = process.platform === 'win32' && /^6\.1\./.test(_rel);
  const _lowMem = _os.totalmem() <= 4.5 * 1024 * 1024 * 1024;
  if (_isWin7 || _lowMem) {
    app.disableHardwareAcceleration();
    app.commandLine.appendSwitch('disable-gpu-compositing');
    app.commandLine.appendSwitch('disable-smooth-scrolling');
    app.commandLine.appendSwitch('renderer-process-limit', '1');
    app.commandLine.appendSwitch('disable-features', 'Translate,MediaRouter,OptimizationHints');
    app.commandLine.appendSwitch('js-flags', '--max-old-space-size=512');
  }
} catch (e) {}
const { spawn, execFile, execFileSync } = require('child_process');
const https = require('https');
const path = require('path');
/* split-deep 入口: 共享状态/函数全在 ctx, 模块按原 main.js 行序注册,
   顶层执行顺序与原版一致。appDir = app 根目录 (原 __dirname)。 */
const ctx = { app, BrowserWindow, Menu, ipcMain, shell, dialog, protocol,
  electronNet, electronSession, fs, _os, spawn, execFile, execFileSync, https, path,
  appDir: path.join(__dirname, '..') };
require('./security/ipc-session.js')(ctx);
require('./window/data-dir.js')(ctx);
require('./ipc/db-open.js')(ctx);
require('./update/update.js')(ctx);
require('./window/window.js')(ctx);
require('./ipc/db-ipc.js')(ctx);
require('./ipc/pay-tools.js')(ctx);
require('./devices/control-drivers.js')(ctx);
require('./print/print-raw.js')(ctx);
require('./network/print-agent.js')(ctx);
require('./devices/device-ipc.js')(ctx);
require('./network/kds-lan.js')(ctx);
require('./network/kds-http.js')(ctx);
require('./network/multi-machine.js')(ctx);
require('./network/kds-ipc.js')(ctx);
module.exports = ctx;
