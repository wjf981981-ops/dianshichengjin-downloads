'use strict';
/* split-deep: 原 main.js 第2717-2951行逐字切分 (原始打印/驱动打印/钱箱)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BrowserWindow, app, execFile, fs, ipcMain, path } = ctx;
const ipcCanDrawer = (...a) => ctx.ipcCanDrawer(...a);
ctx.net = require('net');
ctx.http = require('http');
function printPayloadBuf(payload) {
  const b64 = payload && payload.dataBase64;
  if (!b64 || typeof b64 !== 'string') throw new Error('打印数据为空');
  if (b64.length > 4 * 1024 * 1024) throw new Error('打印数据太大');
  const buf = Buffer.from(b64, 'base64');
  if (!buf.length) throw new Error('打印数据为空');
  return buf;
}
/* P004 网口打印无回执协议: 数据写完只证明"已发送", 不证明"已打印"。
   返回 sent/confirmed 区分, 1.5秒等不到连接正常关闭也只报已发送未确认,
   不再假报打印成功; 写失败/连接失败才 reject。 */
function tcpPrint(ip, port, buf) {
  return new Promise((resolve, reject) => {
    const sock = new ctx.net.Socket();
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
}
async function windowsPrinters() {
  try {
    const wins = BrowserWindow.getAllWindows();
    if (wins.length) return await wins[0].webContents.getPrintersAsync();
  } catch (e) {}
  return [];
}
// Windows 驱动 Raw 直发 (winspool WritePrinter), 热敏机选 Generic/Text Only 驱动也能出 ESC/POS
function rawSpoolPrint(printerName, buf, title) {
  return new Promise((resolve, reject) => {
    const uniq = Date.now() + '-' + Math.random().toString(36).slice(2, 10);
    const tmp = path.join(app.getPath('temp'), 'dscj-print-' + uniq + '.bin');
    const ps1 = path.join(app.getPath('temp'), 'dscj-rawprint-' + uniq + '.ps1');
    try { fs.writeFileSync(tmp, buf); } catch (e) { return reject(e); }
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
    try { fs.writeFileSync(ps1, script, 'utf8'); } catch (e) { return reject(e); }
    execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1],
      { windowsHide: true, timeout: 30000 }, (e, so, se) => {
        try { fs.unlinkSync(tmp); fs.unlinkSync(ps1); } catch (_) {}
        const out = String(so || '').trim();
        if (!e && out === 'OK') return resolve(true);
        /* P001 30秒超时被杀也要明确 reject 报超时, 不挂起不假成功 */
        const why = e && e.killed ? '打印超时（30秒无响应，打印机可能卡纸/离线）'
          : (out || se || (e && e.message) || '未知');
        reject(new Error('Windows驱动打印失败：' + why +
          '，检查打印机 "' + printerName + '" 开机和驱动'));
      });
  });
}
/* T671 打印目标校验: 只许局域网/回环 IPv4 字面量(主机名一律拒, 防借收银机
   打内网其他服务/DNS 重绑定), 端口只许打印机常用口 515/631/9000-9199
   (9100 为主), 路由器/NAS 管理口等任意端口发字节一律拒。 */
function validPrintTarget(ip, port) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(ip || '').trim());
  if (!m) return false;
  const o = m.slice(1).map(Number);
  if (o.some(x => x > 255)) return false;
  const priv = o[0] === 10 || o[0] === 127 || (o[0] === 172 && o[1] >= 16 && o[1] <= 31) ||
    (o[0] === 192 && o[1] === 168) || (o[0] === 169 && o[1] === 254);
  if (!priv) return false;
  const pt = parseInt(port, 10);
  return Number.isInteger(pt) && (pt === 515 || pt === 631 || (pt >= 9000 && pt <= 9199));
}
/* 审计189 同类横扫: 打印字节里夹带 ESC p 开钱箱指令与钱箱 IPC 同门禁。
   无结账权限时只剥掉开箱指令、小票照打并回报 drawerBlocked, 不整单失败。 */
function stripDrawerKick(buf) {
  const out = []; let stripped = false;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 0x1B && buf[i + 1] === 0x70 && i + 5 <= buf.length) {
      stripped = true; i += 4; continue;
    }
    out.push(buf[i]);
  }
  return { buf: Buffer.from(out), stripped };
}
async function doPrintRaw(payload, opts) {
  let buf = printPayloadBuf(payload);
  let drawerBlocked = false;
  if (!(opts && opts.drawerAuthorized) && !ipcCanDrawer()) {
    const r = stripDrawerKick(buf);
    if (r.stripped) { buf = r.buf; drawerBlocked = true; }
    if (!buf.length) throw new Error('当前职务没有开钱箱权限（需结账权限）');
  }
  const pr = (payload && payload.printer) || {};
  const ip = String(pr.ip || payload.ip || '').trim();
  const port = parseInt(pr.port || payload.port || 9100, 10) || 9100;
  if (ip) {
    if (!validPrintTarget(ip, port)) throw new Error('打印机IP不合法：只填局域网打印机IP（如192.168.1.100）和端口9100');
    const sent = await tcpPrint(ip, port, buf);
    return { ok: true, channel: '网口' + port, drawerBlocked,
      sent: sent.sent, printed: false, confirmed: sent.confirmed, delivery: sent.delivery };
  }
  const printers = await windowsPrinters();
  const want = String(pr.name || payload.printerName || '').trim();
  /* 指定了打印机就必须打到那台: 找不到明示失败进补打, 不悄悄打默认机串单 */
  let hit = want ? (printers.find(p => p.name === want) ||
    printers.find(p => p.name && p.name.indexOf(want) >= 0)) : null;
  if (want && !hit) throw new Error('找不到打印机 "' + want + '"，检查它开机、驱动和名称，先别打到别的打印机');
  if (!hit) hit = printers.find(p => p.isDefault) || printers[0];
  if (!hit) throw new Error('没填打印机IP，这台电脑也没装Windows打印机，先装驱动或填网口IP');
  await rawSpoolPrint(hit.name, buf, payload && payload.title);
  return { ok: true, channel: 'Windows驱动Raw', printer: hit.name, drawerBlocked,
    sent: true, printed: false, confirmed: true,
    delivery: '已提交Windows打印队列（无纸张完成回执）' };
}
// Windows 驱动静默打印文本 (非Raw, 走驱动排版)
function doPrintDriver(payload) {
  return new Promise((resolve, reject) => {
    const pr = (payload && payload.printer) || {};
    const text = String((payload && (payload.text || payload.title)) || '')
      .replace(/\x1bp[\s\S]{0,3}/g, ''); // 驱动文本通道同样不带开钱箱指令
    const paper = String(pr.paper || '80');
    const win = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: false, contextIsolation: true, devTools: false, sandbox: true } });
    const html = '<!doctype html><html><head><meta charset="utf-8"><style>@page{size:' +
      (paper === '58' ? '58mm' : '80mm') + ' auto;margin:0}body{margin:0;padding:2mm;' +
      'font-family:monospace;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-all}</style></head><body>' +
      text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</body></html>';
    /* P001 30秒超时必须 reject: 旧代码只关窗不结算 Promise, 调用方
       永远等不到结果(界面转圈/重复点打印)。did-fail-load 同样 reject。 */
    let settled = false;
    const finish = (fn, val) => {
      if (settled) return; settled = true;
      clearTimeout(timer);
      try { win.close(); } catch (e) {}
      fn(val);
    };
    const timer = setTimeout(() => finish(reject,
      new Error('Windows驱动打印超时（30秒无响应），检查打印机开机、卡纸和驱动')), 30000);
    win.webContents.on('did-fail-load', (e, code, desc) =>
      finish(reject, new Error('Windows驱动打印页加载失败：' + (desc || code))));
    /* T735 同类: 打印隐藏窗渲染崩溃立即 reject, 不干等30秒超时 */
    win.webContents.on('render-process-gone', (e, details) =>
      finish(reject, new Error('Windows驱动打印页崩溃：' + ((details && details.reason) || '未知') + '，重试或检查打印机驱动')));
    win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    win.webContents.on('did-finish-load', () => {
      win.webContents.print({ silent: true, printBackground: false,
        deviceName: String(pr.name || '') || undefined,
        margins: { marginType: 'none' } }, (success, reason) => {
        if (success) finish(resolve, { ok: true, channel: 'Windows驱动',
          sent: true, printed: false, confirmed: true,
          delivery: '已提交Windows打印队列（无纸张完成回执）' });
        else finish(reject, new Error('Windows驱动打印失败：' + (reason || '检查打印机和驱动')));
      });
    });
  });
}
ipcMain.handle('dscj-print-raw', async (event, payload) => doPrintRaw(payload));
ipcMain.handle('dscj-print-driver', async (event, payload) => doPrintDriver(payload));
ipcMain.handle('dscj-print-list', async () => {
  const list = await windowsPrinters();
  return list.map(p => ({ name: p.name, displayName: p.displayName || p.name,
    isDefault: !!p.isDefault, status: p.status }));
});
ipcMain.handle('dscj-print-drawer', async (event, payload) => {
  if (ctx.DSCJ_DB_BLOCKED) throw new Error(ctx.DSCJ_DB_BLOCKED + '，不开钱箱'); // DB003
  /* 角色门禁在 ipcAllowed(审计189: 须结账权限), 这里标记已授权不剥指令 */
  const p = Object.assign({}, payload || {},
    { dataBase64: Buffer.from([0x1B, 0x70, 0x00, 0x19, 0xFA]).toString('base64'), title: '开钱箱' });
  return doPrintRaw(p, { drawerAuthorized: true });
});
ipcMain.handle('dscj-print-test', async (event, payload) => {
  const pr = (payload && payload.printer) || {};
  const ip = String(pr.ip || (payload && payload.ip) || '').trim();
  const port = parseInt(pr.port || (payload && payload.port) || 9100, 10) || 9100;
  if (ip) {
    if (!validPrintTarget(ip, port)) throw new Error('打印机IP不合法：只填局域网打印机IP（如192.168.1.100）和端口9100');
    await new Promise((resolve, reject) => {
      const sock = new ctx.net.Socket();
      sock.setTimeout(4000, () => { sock.destroy(); reject(new Error('连不上 ' + ip + ':' + port)); });
      sock.on('error', (e) => reject(new Error('连不上 ' + ip + ':' + port + '（' + e.message + '）')));
      sock.connect(port, ip, () => { sock.end(); resolve(true); });
    });
    return { ok: true, channel: '网口' + port };
  }
  const list = await windowsPrinters();
  const want = String(pr.name || '').trim();
  const hit = list.find(p => p.name === want) || list.find(p => p.isDefault) || list[0];
  if (!hit) throw new Error('没填IP，也没检测到Windows打印机');
  return { ok: true, channel: 'Windows驱动', printer: hit.name };
});

// 打印助手 HTTP 服务: 手机/网页版填 http://收银电脑IP:18080 借PC出单 (POST /print)
// 安全: 令牌为空时自动生成随机令牌并持久化(print-agent.json), 局域网请求
// (/print /drawer /printers)必须带 X-Print-Token 验对才放行; 本机来源
// (回环/本机网卡IP, 渲染层默认 127.0.0.1:18080 且口令为空)免验, 现有本机
// 打印不中断; 但带外站 Origin 的请求(浏览器网页借本机开钱箱)不免验。
// 手机/副机借打印需在「打印助手口令」填此令牌(IPC dscj-print-agent-token 可取)。
/* T658/T659 局域网服务跨站防护: Host 必须是 IP 字面量/localhost(域名=DNS
   重绑定一律拒); Origin 存在时只认同源(http://本机IP:端口)、file://、null
   (副机 Electron file 页面), 外站 Origin 直接 403, 恶意网站不能借浏览器
   试 PIN/配对码/探活。CORS 不再 *: 只回显被放行的 Origin。明文局域网
   本身经商家确认接受(T657/669/799 不改 TLS), 靠令牌+签名+本防护兜底。 */
Object.assign(ctx, { printPayloadBuf, tcpPrint, windowsPrinters, rawSpoolPrint, validPrintTarget, stripDrawerKick, doPrintRaw, doPrintDriver });
printPayloadBuf = function (...a) { return ctx.printPayloadBuf(...a); };
tcpPrint = function (...a) { return ctx.tcpPrint(...a); };
windowsPrinters = function (...a) { return ctx.windowsPrinters(...a); };
rawSpoolPrint = function (...a) { return ctx.rawSpoolPrint(...a); };
validPrintTarget = function (...a) { return ctx.validPrintTarget(...a); };
stripDrawerKick = function (...a) { return ctx.stripDrawerKick(...a); };
doPrintRaw = function (...a) { return ctx.doPrintRaw(...a); };
doPrintDriver = function (...a) { return ctx.doPrintDriver(...a); };
};
