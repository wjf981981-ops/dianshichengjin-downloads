'use strict';
/* mock Electron 加载主进程入口, 输出 IPC 通道与关键函数行为 JSON。
   用法: node probe-main.cjs <main入口路径> */
const fs = require('fs'), os = require('os'), path = require('path'), Module = require('module');
const entry = process.argv[2];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'deep-main-'));
const channels = [], ons = [], appOns = [];
const electron = {
  app: {
    setAppUserModelId() {}, disableHardwareAcceleration() {},
    commandLine: { appendSwitch() {} },
    requestSingleInstanceLock: () => false,
    getPath: () => tmp, getVersion: () => '1.0.90',
    whenReady: () => new Promise(() => {}),
    on: (ev) => appOns.push(ev), quit() {}, exit() {},
    setLoginItemSettings() {}, getLoginItemSettings: () => ({}),
  },
  BrowserWindow: class { static getAllWindows() { return []; } static fromWebContents() { return null; } },
  Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({}) },
  ipcMain: { handle: (ch, fn) => channels.push(ch), on: (ch, fn) => ons.push(ch) },
  shell: { openExternal: async () => {}, openPath: async () => '' },
  dialog: { showOpenDialog: async () => ({ canceled: true, filePaths: [] }), showMessageBox: async () => ({}) },
  protocol: { registerSchemesAsPrivileged() {}, handle() {}, registerFileProtocol() {} },
  net: { fetch: async () => ({}) },
  session: { defaultSession: { webRequest: { onHeadersReceived() {} } } },
  safeStorage: { isEncryptionAvailable: () => false, encryptString: s => Buffer.from(s), decryptString: b => String(b) },
};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return electron;
  if (req === 'velopack') return {};
  if (req === 'better-sqlite3') return class {};
  return origLoad.call(this, req, ...rest);
};
let ctx = null, loadError = '';
try { ctx = require(path.resolve(entry)); } catch (e) { loadError = String(e && e.stack || e); }
const out = { loadError, channels: channels.sort(), ons: ons.sort(), appOns: appOns.sort(),
  ctxKeys: ctx ? Object.keys(ctx).filter(k => typeof ctx[k] === 'function').sort() : [] };
if (ctx && ctx.stripDrawerKick) {
  const receipt = Buffer.from([0x1B,0x40,0x48,0x69,0x1B,0x70,0x00,0x19,0xFA,0x0A]);
  const r = ctx.stripDrawerKick(receipt);
  out.stripDrawer = { stripped: r.stripped, hex: r.buf.toString('hex') };
  out.cmpVer = [ctx.cmpVer('1.0.90','1.0.89'), ctx.cmpVer('1.0.89','1.0.90'), ctx.cmpVer('1.0.90','1.0.90')];
  out.dbKeyOk = [ctx.dbKeyOk('pcpos_v1'), ctx.dbKeyOk('evil')];
  out.ipcErr = ctx.ipcErr(new Error('C:\\secret\\x token=abc123'));
  out.currentVersion = ctx.currentVersion();
  out.dataDirIsString = typeof ctx.DSCJ_DATA_DIR === 'string' && ctx.DSCJ_DATA_DIR.length > 0;
  out.gotSingleLock = ctx.gotSingleLock;
}
console.log(JSON.stringify(out, null, 2));
process.exit(loadError ? 2 : 0);
