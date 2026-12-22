'use strict';
/* split-deep: 原 main.js 第2717-2951行逐字切分 (原始打印/驱动打印/钱箱)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101812(__fsL101810){
__fsL101810.m=(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(__fsL101810.ip || '').trim()));
if (!__fsL101810.m) return {__r:1,v:(false)};
__fsL101810.o=(__fsL101810.m.slice(1).map(Number));
if (__fsL101810.o.some(x => x > 255)) return {__r:1,v:(false)};
__fsL101810.priv=(__fsL101810.o[0] === 10 || __fsL101810.o[0] === 127 || (__fsL101810.o[0] === 172 && __fsL101810.o[1] >= 16 && __fsL101810.o[1] <= 31) ||
    (__fsL101810.o[0] === 192 && __fsL101810.o[1] === 168) || (__fsL101810.o[0] === 169 && __fsL101810.o[1] === 254));
if (!__fsL101810.priv) return {__r:1,v:(false)};
__fsL101810.pt=(parseInt(__fsL101810.port, 10));
}
function __fsc101813(__fsL101810){
return {__r:1,v:(Number.isInteger(__fsL101810.pt) && (__fsL101810.pt === 515 || __fsL101810.pt === 631 || (__fsL101810.pt >= 9000 && __fsL101810.pt <= 9199)))};
}
function __fsd101811(Lup,__this,__args,ip,port){var __fsL101810={__up:Lup,__this:__this,__args:__args};__fsL101810.ip=ip;__fsL101810.port=port;var __hs=[__fsc101812,__fsc101813];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101810);if(__o&&__o.__r)return __o.v}}
async function __fsc101815(__fsL101810){
__fsL101810.buf=(__fsL101810.__up.printPayloadBuf(__fsL101810.payload));
__fsL101810.drawerBlocked=(false);
if (!(__fsL101810.opts && __fsL101810.opts.drawerAuthorized) && !__fsL101810.__up.ipcCanDrawer()) {
    const r = __fsL101810.__up.stripDrawerKick(__fsL101810.buf);
    if (r.stripped) { __fsL101810.buf = r.buf; __fsL101810.drawerBlocked = true; }
    if (!__fsL101810.buf.length) throw new Error('当前职务没有开钱箱权限（需结账权限）');
  }
__fsL101810.pr=((__fsL101810.payload && __fsL101810.payload.printer) || {});
__fsL101810.ip=(String(__fsL101810.pr.ip || __fsL101810.payload.ip || '').trim());
__fsL101810.port=(parseInt(__fsL101810.pr.port || __fsL101810.payload.port || 9100, 10) || 9100);
}
async function __fsc101816(__fsL101810){
if (__fsL101810.ip) {
    if (!__fsL101810.__up.validPrintTarget(__fsL101810.ip, __fsL101810.port)) throw new Error('打印机IP不合法：只填局域网打印机IP（如192.168.1.100）和端口9100');
    const sent = await __fsL101810.__up.tcpPrint(__fsL101810.ip, __fsL101810.port, __fsL101810.buf);
    return {__r:1,v:({ ok: true, channel: '网口' + __fsL101810.port, drawerBlocked:__fsL101810.drawerBlocked,
      sent: sent.sent, printed: false, confirmed: sent.confirmed, delivery: sent.delivery })};
  }
__fsL101810.printers=(await __fsL101810.__up.windowsPrinters());
__fsL101810.want=(String(__fsL101810.pr.name || __fsL101810.payload.printerName || '').trim());
__fsL101810.hit=(__fsL101810.want ? (__fsL101810.printers.find(p => p.name === __fsL101810.want) ||
    __fsL101810.printers.find(p => p.name && p.name.indexOf(__fsL101810.want) >= 0)) : null);
if (__fsL101810.want && !__fsL101810.hit) throw new Error('找不到打印机 "' + __fsL101810.want + '"，检查它开机、驱动和名称，先别打到别的打印机');
if (!__fsL101810.hit) __fsL101810.hit = __fsL101810.printers.find(p => p.isDefault) || __fsL101810.printers[0];
if (!__fsL101810.hit) throw new Error('没填打印机IP，这台电脑也没装Windows打印机，先装驱动或填网口IP');
await __fsL101810.__up.rawSpoolPrint(__fsL101810.hit.name, __fsL101810.buf, __fsL101810.payload && __fsL101810.payload.title);
return {__r:1,v:({ ok: true, channel: 'Windows驱动Raw', printer: __fsL101810.hit.name, drawerBlocked:__fsL101810.drawerBlocked,
    sent: true, printed: false, confirmed: true,
    delivery: '已提交Windows打印队列（无纸张完成回执）' })};
}
async function __fsd101814(Lup,__this,__args,payload,opts){var __fsL101810={__up:Lup,__this:__this,__args:__args};__fsL101810.payload=payload;__fsL101810.opts=opts;var __hs=[__fsc101815,__fsc101816];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101810);if(__o&&__o.__r)return __o.v}}
function __fsc101820(__fsL101810){
__fsL101810.pr=((__fsL101810.__up.payload && __fsL101810.__up.payload.printer) || {});
__fsL101810.text=(String((__fsL101810.__up.payload && (__fsL101810.__up.payload.text || __fsL101810.__up.payload.title)) || '')
      .replace(/\x1bp[\s\S]{0,3}/g, ''));
__fsL101810.paper=(String(__fsL101810.pr.paper || '80'));
__fsL101810.win=(new __fsL101810.__up.__up.BrowserWindow({ show: false, webPreferences: { nodeIntegration: false, contextIsolation: true, devTools: false, sandbox: true } }));
__fsL101810.html=('<!doctype html><html><head><meta charset="utf-8"><style>@page{size:' +
      (__fsL101810.paper === '58' ? '58mm' : '80mm') + ' auto;margin:0}body{margin:0;padding:2mm;' +
      'font-family:monospace;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-all}</style></head><body>' +
      __fsL101810.text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</body></html>');
__fsL101810.settled=(false);
__fsL101810.finish=((fn, val) => {
      if (__fsL101810.settled) return; __fsL101810.settled = true;
      clearTimeout(__fsL101810.timer);
      try { __fsL101810.win.close(); } catch (e) {}
      fn(val);
    });
__fsL101810.timer=(setTimeout(() => __fsL101810.finish(__fsL101810.reject,
      new Error('Windows驱动打印超时（30秒无响应），检查打印机开机、卡纸和驱动')), 30000));
__fsL101810.win.webContents.on('did-fail-load', (e, code, desc) =>
      __fsL101810.finish(__fsL101810.reject, new Error('Windows驱动打印页加载失败：' + (desc || code))));
__fsL101810.win.webContents.on('render-process-gone', (e, details) =>
      __fsL101810.finish(__fsL101810.reject, new Error('Windows驱动打印页崩溃：' + ((details && details.reason) || '未知') + '，重试或检查打印机驱动')));
__fsL101810.win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(__fsL101810.html));
}
function __fsc101821(__fsL101810){
__fsL101810.win.webContents.on('did-finish-load', () => {
      __fsL101810.win.webContents.print({ silent: true, printBackground: false,
        deviceName: String(__fsL101810.pr.name || '') || undefined,
        margins: { marginType: 'none' } }, (success, reason) => {
        if (success) __fsL101810.finish(__fsL101810.resolve, { ok: true, channel: 'Windows驱动',
          sent: true, printed: false, confirmed: true,
          delivery: '已提交Windows打印队列（无纸张完成回执）' });
        else __fsL101810.finish(__fsL101810.reject, new Error('Windows驱动打印失败：' + (reason || '检查打印机和驱动')));
      });
    });
}
function __fsd101819(Lup,__this,__args,resolve,reject){var __fsL101810={__up:Lup,__this:__this,__args:__args};__fsL101810.resolve=resolve;__fsL101810.reject=reject;var __hs=[__fsc101820,__fsc101821];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101810);if(__o&&__o.__r)return __o.v}}
function __fsp101818(__fsL101810){return ((resolve,reject)=>__fsd101819(__fsL101810,__fsL101810.__this,__fsL101810.__args,resolve,reject))}
function __fsc101822(__fsL101810){
return {__r:1,v:(new (Promise)(__fsp101818(__fsL101810)))};
}
function __fsd101817(Lup,__this,__args,payload){var __fsL101810={__up:Lup,__this:__this,__args:__args};__fsL101810.payload=payload;var __hs=[__fsc101822];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101810);if(__o&&__o.__r)return __o.v}}
function __fsc101823(__fsL101810){
__fsL101810.printPayloadBuf=function printPayloadBuf(payload) {
  const b64 = payload && payload.dataBase64;
  if (!b64 || typeof b64 !== 'string') throw new Error('打印数据为空');
  if (b64.length > 4 * 1024 * 1024) throw new Error('打印数据太大');
  const buf = Buffer.from(b64, 'base64');
  if (!buf.length) throw new Error('打印数据为空');
  return buf;
};
__fsL101810.tcpPrint=function tcpPrint(ip, port, buf) {
  return new Promise((resolve, reject) => {
    const sock = new __fsL101810.ctx.net.Socket();
    let done = false, written = false;
    const fail = (e) => { if (!done) { done = true; try { sock.destroy(); } catch (_) {}
      reject(new Error('网口打印机连不上 ' + ip + ':' + port + '（' + (e && e.message || e) + '），检查打印机开机、网线、IP')); } };
    const sent = (confirmed) => { if (!done) { done = true;
      resolve({ sent: true, printed: false, confirmed: !!confirmed, bytes: buf.length,
        delivery: confirmed ? '已发送，打印机已正常断开（无打印完成回执）'
          : '已发送，未收到打印机确认，请看小票是否出来' }); } };
    sock.setTimeout(8000, () => written ? sent(false) : fail(new Error('连接超时')));
    sock.on('error', (e) => written ? sent(false) : fail(e));
    sock.connect(port, ip, () => {
      sock.write(buf, (err) => {
        if (err) return fail(err);
        written = true;
        sock.end(() => sent(true));
        setTimeout(() => { try { sock.destroy(); } catch (_) {} sent(false); }, 1500);
      });
    });
  });
};
}
function __fsc101824(__fsL101810){
__fsL101810.windowsPrinters=async function windowsPrinters() {
  try {
    const wins = __fsL101810.BrowserWindow.getAllWindows();
    if (wins.length) return await wins[0].webContents.getPrintersAsync();
  } catch (e) {}
  return [];
};
__fsL101810.rawSpoolPrint=function rawSpoolPrint(printerName, buf, title) {
  return new Promise((resolve, reject) => {
    const uniq = Date.now() + '-' + Math.random().toString(36).slice(2, 10);
    const tmp = __fsL101810.path.join(__fsL101810.app.getPath('temp'), 'dscj-print-' + uniq + '.bin');
    const ps1 = __fsL101810.path.join(__fsL101810.app.getPath('temp'), 'dscj-rawprint-' + uniq + '.ps1');
    try { __fsL101810.fs.writeFileSync(tmp, buf); } catch (e) { return reject(e); }
    const esc = (s) => String(s || '').replace(/'/g, "''");
    const script = [
      "$ErrorActionPreference='Stop'",
      "Add-Type -TypeDefinition @'",
      'using System;using System.Runtime.InteropServices;',
      'public class DscjRaw {',
      ' [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)] public struct DOCINFO { [MarshalAs(UnmanagedType.LPWStr)] public string pDocName; [MarshalAs(UnmanagedType.LPWStr)] public string pOutputFile; [MarshalAs(UnmanagedType.LPWStr)] public string pDataType; }',
      ' [DllImport("winspool.Drv",CharSet=CharSet.Unicode,SetLastError=true)] public static extern bool OpenPrinter(string n,out IntPtr h,IntPtr d);',
      ' [DllImport("winspool.Drv",CharSet=CharSet.Unicode,SetLastError=true)] public static extern bool StartDocPrinter(IntPtr h,int lvl,ref DOCINFO di);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool StartPagePrinter(IntPtr h);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool WritePrinter(IntPtr h,byte[] buf,int count,out int written);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool EndPagePrinter(IntPtr h);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool EndDocPrinter(IntPtr h);',
      ' [DllImport("winspool.Drv",SetLastError=true)] public static extern bool ClosePrinter(IntPtr h);',
      ' public static string Send(string printer,string file,string title){ IntPtr h; if(!OpenPrinter(printer,out h,IntPtr.Zero)) return "OpenPrinter失败 "+Marshal.GetLastWin32Error();',
      '  try{ DOCINFO di=new DOCINFO(); di.pDocName=title; di.pDataType="RAW"; if(!StartDocPrinter(h,1,ref di)) return "StartDoc失败 "+Marshal.GetLastWin32Error();',
      '   string err=null;',
      '   try{ if(!StartPagePrinter(h)) err="StartPage失败 "+Marshal.GetLastWin32Error();',
      '    else { byte[] b=System.IO.File.ReadAllBytes(file); int w;',
      '     if(!WritePrinter(h,b,b.Length,out w)) err="WritePrinter失败 "+Marshal.GetLastWin32Error();',
      '     else if(w!=b.Length) err="WritePrinter字节不全 已写"+w+"/"+b.Length;',
      '     if(!EndPagePrinter(h) && err==null) err="EndPage失败 "+Marshal.GetLastWin32Error(); } }',
      '   finally { if(!EndDocPrinter(h) && err==null) err="EndDoc失败 "+Marshal.GetLastWin32Error(); }',
      '   return err==null ? "OK" : err; } finally { ClosePrinter(h); } }',
      '}',
      "'@",
      "$r=[DscjRaw]::Send('" + esc(printerName) + "','" + esc(tmp) + "','" + esc(title || '点食成金') + "')",
      "Write-Output $r"
    ].join('\r\n');
    try { __fsL101810.fs.writeFileSync(ps1, script, 'utf8'); } catch (e) { return reject(e); }
    __fsL101810.execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1],
      { windowsHide: true, timeout: 30000 }, (e, so, se) => {
        try { __fsL101810.fs.unlinkSync(tmp); __fsL101810.fs.unlinkSync(ps1); } catch (_) {}
        const out = String(so || '').trim();
        if (!e && out === 'OK') return resolve(true);
        /* P001 30秒超时被杀也要明确 reject 报超时, 不挂起不假成功 */
        const why = e && e.killed ? '打印超时（30秒无响应，打印机可能卡纸/离线）'
          : (out || se || (e && e.message) || '未知');
        reject(new Error('Windows驱动打印失败：' + why +
          '，检查打印机 "' + printerName + '" 开机和驱动'));
      });
  });
};
__fsL101810.validPrintTarget=function validPrintTarget(ip,port){return __fsd101811(__fsL101810,this,arguments,ip,port)};
__fsL101810.stripDrawerKick=function stripDrawerKick(buf) {
  const out = []; let stripped = false;
  for (__fsL101810.i=(0); __fsL101810.i < buf.length; __fsL101810.i++) {
    if (buf[__fsL101810.i] === 0x1B && buf[__fsL101810.i + 1] === 0x70 && __fsL101810.i + 5 <= buf.length) {
      stripped = true; __fsL101810.i += 4; continue;
    }
    out.push(buf[__fsL101810.i]);
  }
  return { buf: Buffer.from(out), stripped };
};
__fsL101810.doPrintRaw=async function doPrintRaw(payload,opts){return __fsd101814(__fsL101810,this,arguments,payload,opts)};
__fsL101810.doPrintDriver=function doPrintDriver(payload){return __fsd101817(__fsL101810,this,arguments,payload)};
}
async function __fsc101827(__fsL101810){
__fsL101810.pr=((__fsL101810.payload && __fsL101810.payload.printer) || {});
__fsL101810.ip=(String(__fsL101810.pr.ip || (__fsL101810.payload && __fsL101810.payload.ip) || '').trim());
__fsL101810.port=(parseInt(__fsL101810.pr.port || (__fsL101810.payload && __fsL101810.payload.port) || 9100, 10) || 9100);
if (__fsL101810.ip) {
    if (!__fsL101810.__up.validPrintTarget(__fsL101810.ip, __fsL101810.port)) throw new Error('打印机IP不合法：只填局域网打印机IP（如192.168.1.100）和端口9100');
    await new Promise((resolve, reject) => {
      const sock = new __fsL101810.__up.ctx.net.Socket();
      sock.setTimeout(4000, () => { sock.destroy(); reject(new Error('连不上 ' + __fsL101810.ip + ':' + __fsL101810.port)); });
      sock.on('error', (e) => reject(new Error('连不上 ' + __fsL101810.ip + ':' + __fsL101810.port + '（' + e.message + '）')));
      sock.connect(__fsL101810.port, __fsL101810.ip, () => { sock.end(); resolve(true); });
    });
    return {__r:1,v:({ ok: true, channel: '网口' + __fsL101810.port })};
  }
__fsL101810.list=(await __fsL101810.__up.windowsPrinters());
__fsL101810.want=(String(__fsL101810.pr.name || '').trim());
}
async function __fsc101828(__fsL101810){
__fsL101810.hit=(__fsL101810.list.find(p => p.name === __fsL101810.want) || __fsL101810.list.find(p => p.isDefault) || __fsL101810.list[0]);
if (!__fsL101810.hit) throw new Error('没填IP，也没检测到Windows打印机');
return {__r:1,v:({ ok: true, channel: 'Windows驱动', printer: __fsL101810.hit.name })};
}
async function __fsd101826(Lup,__this,__args,event,payload){var __fsL101810={__up:Lup,__this:__this,__args:__args};__fsL101810.event=event;__fsL101810.payload=payload;var __hs=[__fsc101827,__fsc101828];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101810);if(__o&&__o.__r)return __o.v}}
function __fsp101825(__fsL101810){return (async (event,payload)=>__fsd101826(__fsL101810,__fsL101810.__this,__fsL101810.__args,event,payload))}
function __fsc101829(__fsL101810){
({BrowserWindow:__fsL101810.BrowserWindow,app:__fsL101810.app,execFile:__fsL101810.execFile,fs:__fsL101810.fs,ipcMain:__fsL101810.ipcMain,path:__fsL101810.path}=(__fsL101810.ctx));
__fsL101810.ipcCanDrawer=((...a) => __fsL101810.ctx.ipcCanDrawer(...a));
__fsL101810.ctx.net = require('net');
__fsL101810.ctx.http = require('http');
__fsL101810.ipcMain.handle('dscj-print-raw', async (event, payload) => __fsL101810.doPrintRaw(payload));
__fsL101810.ipcMain.handle('dscj-print-driver', async (event, payload) => __fsL101810.doPrintDriver(payload));
__fsL101810.ipcMain.handle('dscj-print-list', async () => {
  const list = await __fsL101810.windowsPrinters();
  return list.map(p => ({ name: p.name, displayName: p.displayName || p.name,
    isDefault: !!p.isDefault, status: p.status }));
});
__fsL101810.ipcMain.handle('dscj-print-drawer', async (event, payload) => {
  if (__fsL101810.ctx.DSCJ_DB_BLOCKED) throw new Error(__fsL101810.ctx.DSCJ_DB_BLOCKED + '，不开钱箱'); // DB003
  /* 角色门禁在 ipcAllowed(审计189: 须结账权限), 这里标记已授权不剥指令 */
  const p = Object.assign({}, payload || {},
    { dataBase64: Buffer.from([0x1B, 0x70, 0x00, 0x19, 0xFA]).toString('base64'), title: '开钱箱' });
  return __fsL101810.doPrintRaw(p, { drawerAuthorized: true });
});
void((__fsL101810.ipcMain).handle(('dscj-print-test'),__fsp101825(__fsL101810)));
Object.assign(__fsL101810.ctx, { printPayloadBuf:__fsL101810.printPayloadBuf, tcpPrint:__fsL101810.tcpPrint, windowsPrinters:__fsL101810.windowsPrinters, rawSpoolPrint:__fsL101810.rawSpoolPrint, validPrintTarget:__fsL101810.validPrintTarget, stripDrawerKick:__fsL101810.stripDrawerKick, doPrintRaw:__fsL101810.doPrintRaw, doPrintDriver:__fsL101810.doPrintDriver });
__fsL101810.printPayloadBuf = function (...a) { return __fsL101810.ctx.printPayloadBuf(...a); };
__fsL101810.tcpPrint = function (...a) { return __fsL101810.ctx.tcpPrint(...a); };
__fsL101810.windowsPrinters = function (...a) { return __fsL101810.ctx.windowsPrinters(...a); };
__fsL101810.rawSpoolPrint = function (...a) { return __fsL101810.ctx.rawSpoolPrint(...a); };
__fsL101810.validPrintTarget = function (...a) { return __fsL101810.ctx.validPrintTarget(...a); };
__fsL101810.stripDrawerKick = function (...a) { return __fsL101810.ctx.stripDrawerKick(...a); };
__fsL101810.doPrintRaw = function (...a) { return __fsL101810.ctx.doPrintRaw(...a); };
__fsL101810.doPrintDriver = function (...a) { return __fsL101810.ctx.doPrintDriver(...a); };
}
module.exports = function register(ctx){var __fsL101810={__this:this,__args:arguments};__fsL101810.ctx=ctx;var __hs=[__fsc101823,__fsc101824,__fsc101829];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101810);if(__o&&__o.__r)return __o.v}};
