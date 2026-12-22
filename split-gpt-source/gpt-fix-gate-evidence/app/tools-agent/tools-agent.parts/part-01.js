'use strict';
/* 点石成金本地工具助手: 只服务工具模块的9个工具+条码图形。
   安全: IPC只认白名单动作; HTTP只绑127.0.0.1且要token; 不执行任意命令/路径,
   启动的程序必须命中白名单文件名, 下载只走白名单官方地址, 参数全部校验。 */
const fs = require('fs');
const path = require('path');
const net = require('net');
const http = require('http');
const https = require('https');
const crypto = require('crypto');
const { spawn, execFile } = require('child_process');

/* ---------------- 纯函数(可单测) ---------------- */
function parseIp(s) {
  const m = String(s || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const p = m.slice(1).map(Number);
  return p.every(x => x >= 0 && x <= 255) ? p : null;
}
function isPrivateIp(p) {
  return p && (p[0] === 10 || p[0] === 127 || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168) || (p[0] === 169 && p[1] === 254));
}
/* 佳博/芯烨系网口参数指令: 1F 1B 1F 91 00 49 <fn> <4字节>
   fn: 0x50=IP 0x45=子网掩码 0x46=网关; DHCP: ...49 FA <0/1> 5A */
function printerNetCommands(ip, mask, gw) {
  const head = [0x1F, 0x1B, 0x1F, 0x91, 0x00, 0x49];
  const cmds = [];
  if (mask) cmds.push(Buffer.from(head.concat([0x45], mask)));
  if (gw) cmds.push(Buffer.from(head.concat([0x46], gw)));
  if (ip) cmds.push(Buffer.from(head.concat([0x50], ip)));
  return cmds;
}
function printerDhcpCommand(on) {
  return Buffer.from([0x1F, 0x1B, 0x1F, 0x91, 0x00, 0x49, 0xFA, on ? 1 : 0, 0x5A]);
}
/* ESC/POS 条码图形: GS h 高度 GS w 宽度 GS H 数字位置 GS k m n 数据
   m: 67=EAN13 69=CODE39 (功能B) */
function barcodeEscPos(type, code, opts) {
  opts = opts || {};
  const data = Buffer.from(String(code || ''), 'ascii');
  if (!data.length || data.length > 80) throw new Error('条码内容为空或太长');
  const m = type === 'code39' ? 69 : 67;
  const h = Math.max(30, Math.min(200, opts.height || 90));
  const w = Math.max(2, Math.min(6, opts.width || 3));
  const parts = [
    Buffer.from([0x1B, 0x40, 0x1B, 0x61, 0x01]),          // 初始化+居中
    Buffer.from([0x1D, 0x68, h, 0x1D, 0x77, w, 0x1D, 0x48, 0x02, 0x1D, 0x66, 0x00]),
    Buffer.from([0x1D, 0x6B, m, data.length]), data,
    Buffer.from([0x0A, 0x0A, 0x1D, 0x56, 0x42, 0x00])     // 走纸+半切
  ];
  if (opts.label) {
    parts.splice(1, 0, Buffer.from(String(opts.label).slice(0, 60) + '\n', 'utf8'));
  }
  return Buffer.concat(parts);
}
/* 点菜宝通用帧 AA55: AA 55 长度 设备号 命令 数据 校验 0D 0A (校验=长度..数据异或) */
const DB_CMDS = { '01': 'open', '02': 'order', '03': 'add', '04': 'return', '05': 'urge',
  '06': 'pay', '07': 'call', '08': 'bill', '09': 'move', '0A': 'merge', '0B': 'queue', '0C': 'heartbeat' };
function parseDianbaoFrame(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 7) return null;
  if (buf[0] !== 0xAA || buf[1] !== 0x55) return null;
  const len = buf[2];
  if (buf.length < len + 5) return null;
  let chk = 0; for (let i = 2; i < 2 + len; i++) chk ^= buf[i];
  const cmdHex = buf[4].toString(16).toUpperCase().padStart(2, '0');
  const data = buf.slice(5, 2 + len);
  return { ok: chk === buf[2 + len] && buf[3 + len] === 0x0D && buf[4 + len] === 0x0A,
    device: buf[3], cmd: DB_CMDS[cmdHex] || ('cmd' + cmdHex), cmdHex,
    dataHex: data.toString('hex').toUpperCase(),
    // 数据约定: 第1字节桌号序号, 其后每2字节 菜品编号+数量(通用约定, 真机以厂家为准)
    tableSeq: data.length ? data[0] : null,
    items: (() => { const it = []; for (let i = 1; i + 1 < data.length; i += 2)
      it.push({ dishNo: data[i], qty: data[i + 1] }); return it; })(),
    frameLen: len + 5 };
}
const DB_JSON_CMDS = { open: 1, order: 1, add: 1, return: 1, urge: 1, pay: 1,
  call: 1, bill: 1, move: 1, merge: 1, queue: 1, heartbeat: 1 };
function __fsc101090(__fsL101089){
__fsL101089.j=(JSON.parse(__fsL101089.text));
if (!__fsL101089.j || typeof __fsL101089.j !== 'object' || !__fsL101089.j.cmd) return {__r:1,v:(null)};
if (!DB_JSON_CMDS[String(__fsL101089.j.cmd)]) return {__r:1,v:(null)};
}
function __fsc101091(__fsL101089){
return {__r:1,v:({ ok: true, device: __fsL101089.j.device || __fsL101089.j.waiter || '', cmd: String(__fsL101089.j.cmd),
      orderId: String(__fsL101089.j.orderId || __fsL101089.j.order_id || __fsL101089.j.id || ''),
      seq: (__fsL101089.j.seq != null ? String(__fsL101089.j.seq) : (__fsL101089.j.frameSeq != null ? String(__fsL101089.j.frameSeq) : '')),
      table: __fsL101089.j.table || '', waiter: __fsL101089.j.waiter || '',
      token: typeof __fsL101089.j.token === 'string' ? __fsL101089.j.token : '',
      items: Array.isArray(__fsL101089.j.items) ? __fsL101089.j.items.slice(0, 100).map(i => ({
        dish: String(i.dish || i.name || i.dishNo || ''), qty: Math.max(1, parseInt(i.qty, 10) || 1) })) : [] })};
}
function __fsc101094(__fsL101089){
return {__r:1,v:(null)};
}
function __fsc101096(__fsL101089){
try{var __fso101092=__fsc101090(__fsL101089);if(!__fso101092)__fso101092=__fsc101091(__fsL101089);if(__fso101092&&(__fso101092.__r||__fso101092.__b||__fso101092.__c))return __fso101092;}catch(__fse101093){__fsL101089.e=__fse101093;var __fso101095=__fsc101094(__fsL101089);if(__fso101095&&(__fso101095.__r||__fso101095.__b||__fso101095.__c))return __fso101095;}
}
function parseDianbaoJson(text){var __fsL101089={__this:this,__args:arguments};__fsL101089.text=text;var __hs=[__fsc101096];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101089);if(__o&&__o.__r)return __o.v}}

/* ---------------- 白名单: 应用/下载/驱动 ---------------- */
function envDirs(env) {
  env = env || process.env;
  const pf = env.ProgramFiles || 'C:\\Program Files';
  const pf86 = env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const local = env.LOCALAPPDATA || '';
  const roaming = env.APPDATA || '';
  return { pf, pf86, local, roaming };
}
const APPS = {
  sunlogin: { label: '向日葵', exe: ['SunloginClient.exe', 'AweSun.exe'],
    rel: [['pf', 'Oray\\SunloginClient\\SunloginClient.exe'], ['pf86', 'Oray\\SunloginClient\\SunloginClient.exe'],
      ['local', 'Oray\\SunloginClient\\SunloginClient.exe'], ['pf', 'Oray\\AweSun\\AweSun.exe'],
      ['pf86', 'Oray\\AweSun\\AweSun.exe']],
    reg: 'SunloginClient.exe', lnk: ['向日葵', 'Sunlogin', 'AweSun'],
    downloadPage: 'https://sunlogin.oray.com/download', downloadFile: null },
  wechat: { label: '微信', exe: ['WeChat.exe', 'Weixin.exe'],
    rel: [['pf86', 'Tencent\\WeChat\\WeChat.exe'], ['pf', 'Tencent\\WeChat\\WeChat.exe'],
      ['pf86', 'Tencent\\Weixin\\Weixin.exe'], ['pf', 'Tencent\\Weixin\\Weixin.exe']],
    reg: 'WeChat.exe', lnk: ['微信', 'WeChat', 'Weixin'],
    downloadPage: 'https://www.wechat.com/', downloadFile: 'https://dldir1.qq.com/weixin/Windows/WeChatSetup.exe',
    hosts: ['qq.com'], publishers: ['Tencent'] },
  kugou: { label: '酷狗音乐', exe: ['KuGou.exe', 'KGMusic.exe'],
    rel: [['pf86', 'KuGou\\KGMusic\\KuGou.exe'], ['pf', 'KuGou\\KGMusic\\KuGou.exe'],
      ['local', 'KuGou\\KGMusic\\KuGou.exe'], ['pf86', 'KuGou\\KuGou.exe']],
    reg: 'KuGou.exe', lnk: ['酷狗', 'KuGou'],
    downloadPage: 'https://www.kugou.com/', downloadFile: 'https://download.kugou.com/download/kugou_pc',
    hosts: ['kugou.com'], publishers: ['KuGou', 'Kugou'] },
  chrome: { label: 'Google浏览器', exe: ['chrome.exe'],
    rel: [['pf', 'Google\\Chrome\\Application\\chrome.exe'], ['pf86', 'Google\\Chrome\\Application\\chrome.exe'],
      ['local', 'Google\\Chrome\\Application\\chrome.exe']],
    reg: 'chrome.exe', lnk: ['Google Chrome', 'Chrome'],
    downloadPage: 'https://www.google.com/chrome/', downloadFile: 'https://dl.google.com/chrome/install/latest/chrome_installer.exe',
    hosts: ['google.com'], publishers: ['Google'] },
  sogou: { label: '搜狗输入法', exe: ['SogouInput.exe', 'SGTool.exe'],
    rel: [['pf86', 'SogouInput\\SogouInput.exe'], ['pf', 'SogouInput\\SogouInput.exe']],
    reg: null, lnk: ['搜狗输入法', '搜狗拼音'],
    downloadPage: 'https://shurufa.sogou.com/', downloadFile: null },
  zip7: { label: '7-Zip', exe: ['7zFM.exe', '7z.exe'],
    rel: [['pf', '7-Zip\\7zFM.exe'], ['pf86', '7-Zip\\7zFM.exe']],
    reg: '7zFM.exe', lnk: ['7-Zip'],
    downloadPage: 'https://www.7-zip.org/download.html', downloadFile: null }
};
const DRIVERS = {
  xprinter: { label: '芯烨 Xprinter', page: 'https://www.xprinter.net/Driver_Download.html' },
  gprinter: { label: '佳博 Gprinter', page: 'https://www.gprinter.net/tmqd/' },
  deli: { label: '得力 Deli', page: 'https://nbdeli.com/services/download.html' },
  epson: { label: '爱普生 Epson', page: 'https://www.epson.com.cn/Apps/tech_support/DriveDownload.aspx' },
  sunmi: { label: '商米 Sunmi', page: 'https://www.sunmi.com/zh/download/' },
  hprt: { label: '汉印 HPRT', page: 'https://www.hprt.com.cn/Download.html' },
  rongta: { label: '容大 Rongta', page: 'https://www.rongtatech.cn/category/downloads/4' },
  icod: { label: '研科 Icod', page: 'https://www.icod.com.cn/' }
};

async function __fsc101099(__fsL101097){
__fsL101097.exe=(path.join(__fsL101097.__up.toolsDir, '7za.exe'));
__fsL101097.installed=(await __fsL101097.__up.findApp('zip7'));
__fsL101097.useExe=(fs.existsSync(__fsL101097.exe) ? __fsL101097.exe : null);
if (!__fsL101097.useExe && !__fsL101097.installed) return {__r:1,v:({ ok: false, msg: '解压组件缺失，点下载安装装 7-Zip' })};
__fsL101097.win=(__fsL101097.__up.getWindow && __fsL101097.__up.getWindow());
}
async function __fsc101100(__fsL101097){
if (__fsL101097.action === 'extract' || __fsL101097.action === 'list') {
      if (!__fsL101097.useExe) { __fsL101097.__up.launchWhitelisted('zip7', __fsL101097.installed, []);
        return {__r:1,v:({ ok: true, msg: '7-Zip 已打开，选压缩包解压' })}; }
      const pick = await __fsL101097.__up.dialog.showOpenDialog(__fsL101097.win, { title: '选要解压的文件',
        filters: [{ name: '压缩包', extensions: ['zip', '7z', 'rar', 'tar', 'gz', 'bz2', 'xz'] },
          { name: '全部', extensions: ['*'] }], properties: ['openFile'] });
      if (pick.canceled || !pick.filePaths[0]) return {__r:1,v:({ ok: false, msg: '未选文件' })};
      const src = pick.filePaths[0];
      if (__fsL101097.action === 'list') {
        const out = await new Promise(res => execFile(__fsL101097.useExe, ['l', src],
          { windowsHide: true, timeout: 60000 }, (e, so) => res(String(so || '').slice(-3000))));
        return {__r:1,v:({ ok: true, msg: out || '已读取压缩包' })};
      }
      const dest = src.replace(/\.[^.]+$/, '') + '-解压';
      fs.mkdirSync(dest, { recursive: true });
      const code = await new Promise(res => execFile(__fsL101097.useExe, ['x', '-y', src, '-o' + dest],
        { windowsHide: true, timeout: 300000 }, e => res(e ? (e.code || 1) : 0)));
      if (code !== 0) return {__r:1,v:({ ok: false, msg: '解压失败，文件可能损坏或有密码' })};
      __fsL101097.__up.shell.openPath(dest);
      return {__r:1,v:({ ok: true, msg: '已解压到 ' + dest })};
    }
}
async function __fsc101101(__fsL101097){
if (__fsL101097.action === 'compress') {
      if (!__fsL101097.useExe) return {__r:1,v:({ ok: false, msg: '随包解压组件缺失' })};
      const pick = await __fsL101097.__up.dialog.showOpenDialog(__fsL101097.win, { title: '选要压缩的文件',
        properties: ['openFile', 'multiSelections'] });
      if (pick.canceled || !pick.filePaths.length) return {__r:1,v:({ ok: false, msg: '未选文件' })};
      const first = pick.filePaths[0];
      const dest = first.replace(/\.[^.]+$/, '') + '.zip';
      const code = await new Promise(res => execFile(__fsL101097.useExe, ['a', '-tzip', dest].concat(pick.filePaths),
        { windowsHide: true, timeout: 300000 }, e => res(e ? (e.code || 1) : 0)));
      if (code !== 0) return {__r:1,v:({ ok: false, msg: '压缩失败' })};
      __fsL101097.__up.shell.showItemInFolder(dest);
      return {__r:1,v:({ ok: true, msg: '已压缩到 ' + dest })};
    }
return {__r:1,v:({ ok: false, msg: '未知解压操作' })};
}
async function __fsd101098(Lup,__this,__args,action){var __fsL101097={__up:Lup,__this:__this,__args:__args};__fsL101097.action=action;var __hs=[__fsc101099,__fsc101100,__fsc101101];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101097);if(__o&&__o.__r)return __o.v}}
async function __fsc101103(__fsL101097){
__fsL101097.oldIp=(parseIp(__fsL101097.p && __fsL101097.p.oldIp));__fsL101097.newIp=(parseIp(__fsL101097.p && __fsL101097.p.newIp));
__fsL101097.mask=(parseIp((__fsL101097.p && __fsL101097.p.mask) || '255.255.255.0'));
__fsL101097.gw=(__fsL101097.p && __fsL101097.p.gateway ? parseIp(__fsL101097.p.gateway) : null);
__fsL101097.port=(parseInt(__fsL101097.p && __fsL101097.p.port, 10) || 9100);
if (!(__fsL101097.port === 515 || __fsL101097.port === 631 || (__fsL101097.port >= 9000 && __fsL101097.port <= 9199)))
      return {__r:1,v:({ ok: false, msg: '打印机端口只许9100等常用口（515/631/9000-9199）' })};
}
async function __fsc101104(__fsL101097){
if (!__fsL101097.oldIp || !__fsL101097.newIp || !__fsL101097.mask) return {__r:1,v:({ ok: false, msg: 'IP/掩码格式不对' })};
if (!isPrivateIp(__fsL101097.oldIp) || !isPrivateIp(__fsL101097.newIp))
      return {__r:1,v:({ ok: false, msg: '只改局域网打印机 IP，公网地址已拒绝' })};
__fsL101097.oldStr=(__fsL101097.oldIp.join('.'));__fsL101097.newStr=(__fsL101097.newIp.join('.'));
try { await __fsL101097.__up.tcpSend(__fsL101097.oldStr, __fsL101097.port, Buffer.from([0x1B, 0x40]), 4000); }
    catch (e) { return {__r:1,v:({ ok: false, msg: '旧 IP ' + __fsL101097.oldStr + ':' + __fsL101097.port +
      ' 连不上，没下发。检查打印机开机、网线、旧IP对不对（自检页看IP）' })}; }
__fsL101097.cmds=(printerNetCommands(__fsL101097.newIp, __fsL101097.mask, __fsL101097.gw));
try {
      for (__fsL101097.c of __fsL101097.cmds) await __fsL101097.__up.tcpSend(__fsL101097.oldStr, __fsL101097.port, __fsL101097.c, 4000);
    } catch (e) { return {__r:1,v:({ ok: false, msg: '改IP指令下发中断：' + e.message + '，打自检页确认' })}; }
for (__fsL101097.i=(0); __fsL101097.i < 6; __fsL101097.i++) {
      await new Promise(r => setTimeout(r, 2000));
      let tcpOk = false;
      try { await __fsL101097.__up.tcpSend(__fsL101097.newStr, __fsL101097.port, Buffer.from([0x1B, 0x40]), 3000); tcpOk = true; } catch (e) {}
      if (tcpOk || await __fsL101097.__up.pingOnce(__fsL101097.newStr)) {
        return {__r:1,v:({ ok: true, verified: true,
          msg: '打印机 IP 已改成 ' + __fsL101097.newStr + '，' + (tcpOk ? '新IP端口' : 'ping') + ' 验证通' })};
      }
    }
return {__r:1,v:({ ok: false, verified: false,
      msg: '指令已下发但新 IP ' + __fsL101097.newStr + ' ping 不通：这台可能不支持该指令（爱普生等要用厂家工具/网页配置），' +
        '或需重启打印机。打自检页看实际 IP，没变就别改系统里记录' })};
}
async function __fsd101102(Lup,__this,__args,p){var __fsL101097={__up:Lup,__this:__this,__args:__args};__fsL101097.p=p;var __hs=[__fsc101103,__fsc101104];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101097);if(__o&&__o.__r)return __o.v}}
function __fsc101106(__fsL101097){
if (__fsL101097.meta && __fsL101097.meta.serial) return {__r:1,v:(true)};
__fsL101097.ip=(String((__fsL101097.meta && __fsL101097.meta.ip) || '').replace('::ffff:', ''));
__fsL101097.parsed=(parseIp(__fsL101097.ip));
if (!__fsL101097.parsed || !isPrivateIp(__fsL101097.parsed)) return {__r:1,v:(false)};
}
function __fsc101107(__fsL101097){
if (__fsL101097.__up.dbAuth.allowIps.length) { if (!__fsL101097.__up.dbAuth.allowIps.includes(__fsL101097.ip)) return {__r:1,v:(false)}; }
    else if (__fsL101097.__up.dbAuth.pinnedIp) {
      if (__fsL101097.__up.dbAuth.pinnedIp !== __fsL101097.ip) return {__r:1,v:(false)};
    } else if (__fsL101097.__up.dbAuth.token && __fsL101097.rec.token) {
      /* 带对令牌的 JSON 设备可首连(令牌在下面验), 不钉 IP */
    } else if (Date.now() < __fsL101097.__up.dbTrustUntil && __fsL101097.__up.dbAuth.pinIp !== false) {
      __fsL101097.__up.dbAuth.pinnedIp = __fsL101097.ip; __fsL101097.__up.dbAuthSave(); __fsL101097.__up.dbTrustUntil = 0; // 商家确认窗口内首帧钉住
    } else {
      /* T674 默认拒绝首帧: 没配白名单/令牌/已钉基站, 抢先发帧的设备占不了位。
         商家启动时传 allowIps/token, 或显式 trustFirstFrame 确认一次。 */
      __fsL101097.__up.dbLastErr = '已拒绝未认证点菜宝首帧（' + __fsL101097.ip + '）：请先配基站IP白名单/令牌，或确认首帧信任后再发';
      return {__r:1,v:(false)};
    }
__fsL101097.dev=(String(__fsL101097.rec.device == null ? '' : __fsL101097.rec.device));
if (__fsL101097.__up.dbAuth.allowDevices.length && !__fsL101097.__up.dbAuth.allowDevices.includes(__fsL101097.dev)) return {__r:1,v:(false)};
}
function __fsc101108(__fsL101097){
if (__fsL101097.__up.dbAuth.token) {
      if (__fsL101097.rec.token) {
        const a = Buffer.from(String(__fsL101097.rec.token)), b = Buffer.from(__fsL101097.__up.dbAuth.token);
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return {__r:1,v:(false)};
      } else if (!__fsL101097.rec.cmdHex || !__fsL101097.__up.dbAuth.allowDevices.includes(__fsL101097.dev)) return {__r:1,v:(false)};
      // JSON 无令牌一律拒; AA55 硬件帧发不了令牌, 靠设备白名单+已钉IP
    }
__fsL101097.now=(Date.now());
__fsL101097.hits=((__fsL101097.__up.dbRate.get(__fsL101097.ip) || []).filter(t => __fsL101097.now - t < 60000));
if (__fsL101097.hits.length >= 60) return {__r:1,v:(false)};
__fsL101097.hits.push(__fsL101097.now);
__fsL101097.__up.dbRate.set(__fsL101097.ip, __fsL101097.hits);
return {__r:1,v:(true)};
}
function __fsd101105(Lup,__this,__args,rec,meta){var __fsL101097={__up:Lup,__this:__this,__args:__args};__fsL101097.rec=rec;__fsL101097.meta=meta;var __hs=[__fsc101106,__fsc101107,__fsc101108];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101097);if(__o&&__o.__r)return __o.v}}
function __fsc101110(__fsL101097){
__fsL101097.dedupeKey=((() => {
      const dev = String(__fsL101097.o.device == null ? '' : __fsL101097.o.device);
      if (__fsL101097.o.orderId) return dev + '|oid|' + __fsL101097.o.orderId + '|' + __fsL101097.o.cmd;
      if (__fsL101097.o.seq) return dev + '|seq|' + __fsL101097.o.seq + '|' + __fsL101097.o.cmd;
      try {
        return dev + '|hash|' + crypto.createHash('sha256')
          .update(JSON.stringify([__fsL101097.o.cmd, __fsL101097.o.table || __fsL101097.o.tableSeq || '', __fsL101097.o.items || __fsL101097.o.dataHex || '']))
          .digest('hex');
      } catch (e) { return ''; }
    })());
if (!__fsL101097.__up.dianbaoAuthOk(__fsL101097.o, __fsL101097.meta)) {
      __fsL101097.__up.dbRejected++;
      __fsL101097.__up.dbLastErr = '已拒绝未认证点菜宝消息（' + __fsL101097.from + '）';
      return {__r:1,v:(null)};
    }
__fsL101097.nowMs=(Date.now());
for ([__fsL101097.k,__fsL101097.t] of __fsL101097.__up.dbSeen) if (__fsL101097.nowMs - __fsL101097.t > (__fsL101097.k.includes('|hash|') ? 30000 : 10 * 60 * 1000)) __fsL101097.__up.dbSeen.delete(__fsL101097.k);
if (__fsL101097.dedupeKey && __fsL101097.__up.dbSeen.has(__fsL101097.dedupeKey)) {
      __fsL101097.__up.dbLastErr = '点菜宝重复帧已去重（' + __fsL101097.from + '）';
      return {__r:1,v:(null)};
    }
}
function __fsc101111(__fsL101097){
if (__fsL101097.dedupeKey) __fsL101097.__up.dbSeen.set(__fsL101097.dedupeKey, __fsL101097.nowMs);
__fsL101097.clean=(Object.assign({}, __fsL101097.o));
delete __fsL101097.clean.token;
__fsL101097.rec=(Object.assign({ at: new Date().toISOString(), from:__fsL101097.from }, __fsL101097.clean));
__fsL101097.__up.dbOrders.push(__fsL101097.rec);
__fsL101097.__up.dbOrders = __fsL101097.__up.dbOrders.slice(-100);
if (__fsL101097.__up.onDianbaoOrder) { try { __fsL101097.__up.onDianbaoOrder(__fsL101097.rec); } catch (e) {} }
return {__r:1,v:(__fsL101097.rec)};
}
function __fsd101109(Lup,__this,__args,o,from,meta){var __fsL101097={__up:Lup,__this:__this,__args:__args};__fsL101097.o=o;__fsL101097.from=from;__fsL101097.meta=meta;var __hs=[__fsc101110,__fsc101111];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101097);if(__o&&__o.__r)return __o.v}}
function __fsc101113(__fsL101097){
__fsL101097.idx=(__fsL101097.state.buf.indexOf(Buffer.from([0xAA, 0x55])));
__fsL101097.brace=(__fsL101097.state.buf.indexOf(0x7B));
if (__fsL101097.idx >= 0 && (__fsL101097.brace < 0 || __fsL101097.idx < __fsL101097.brace)) {
        if (__fsL101097.state.buf.length < __fsL101097.idx + 7) return {__r:1,v:undefined};
        const frame = parseDianbaoFrame(__fsL101097.state.buf.slice(__fsL101097.idx));
        if (!frame) { // 帧不完整等下一包, 太长则丢弃帧头防卡死
          if (__fsL101097.state.buf.length - __fsL101097.idx > 1024) { __fsL101097.state.buf = __fsL101097.state.buf.slice(__fsL101097.idx + 2); return {__c:1}; }
          return {__r:1,v:undefined};
        }
        __fsL101097.state.buf = __fsL101097.state.buf.slice(__fsL101097.idx + frame.frameLen);
        if (frame.ok && frame.cmd !== 'heartbeat' && DB_CMDS[frame.cmdHex]) __fsL101097.__up.pushDbOrder(frame, __fsL101097.from, __fsL101097.meta);
        return {__c:1};
      }
}
function __fsc101114(__fsL101097){
if (__fsL101097.brace >= 0) {
        const end = __fsL101097.state.buf.indexOf(0x7D, __fsL101097.brace);
        const nl = __fsL101097.state.buf.indexOf(0x0A, __fsL101097.brace);
        const cut = nl > __fsL101097.brace ? nl : (end > __fsL101097.brace ? end + 1 : -1);
        if (cut < 0) return {__r:1,v:undefined};
        const text = __fsL101097.state.buf.slice(__fsL101097.brace, cut).toString('utf8');
        __fsL101097.state.buf = __fsL101097.state.buf.slice(cut);
        const j = parseDianbaoJson(text);
        if (j && j.cmd !== 'heartbeat') __fsL101097.__up.pushDbOrder(j, __fsL101097.from, __fsL101097.meta);
        return {__c:1};
      }
__fsL101097.state.buf = Buffer.alloc(0);
return {__r:1,v:undefined};
}
function __fsc101116(__fsL101097){
__fsL101097.state.buf = Buffer.concat([__fsL101097.state.buf, __fsL101097.chunk]);
if (__fsL101097.state.buf.length > 65536) __fsL101097.state.buf = __fsL101097.state.buf.slice(-65536);
for(;;){var __fso101115=__fsc101113(__fsL101097);if(!__fso101115)__fso101115=__fsc101114(__fsL101097);if(__fso101115){if(__fso101115.__b)break;if(__fso101115.__c)continue;if(__fso101115.__r)return __fso101115}}
}
function __fsd101112(Lup,__this,__args,state,chunk,from,meta){var __fsL101097={__up:Lup,__this:__this,__args:__args};__fsL101097.state=state;__fsL101097.chunk=chunk;__fsL101097.from=from;__fsL101097.meta=meta;var __hs=[__fsc101116];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101097);if(__o&&__o.__r)return __o.v}}
function __fsc101118(__fsL101097){
__fsL101097.p = __fsL101097.p || {};
__fsL101097.__up.dbAuthConfigure(__fsL101097.p);
__fsL101097.mode=(__fsL101097.p.mode === 'serial' ? 'serial' : 'tcp');
if (__fsL101097.mode === 'tcp') {
      if (__fsL101097.__up.dbTcp) return {__r:1,v:({ ok: true, msg: '点菜宝 TCP 监听已在运行', state: __fsL101097.__up.dianbaoState() })};
      const port = Math.max(1024, Math.min(65535, parseInt(__fsL101097.p.port, 10) || 8899));
      const server = net.createServer(sock => {
        const st = { buf: Buffer.alloc(0) };
        sock.on('data', c => __fsL101097.__up.feedDbBuffer(st, c, 'tcp:' + sock.remoteAddress,
          { ip: sock.remoteAddress }));
        sock.on('error', () => {});
      });
      return {__r:1,v:(new Promise(res => {
        server.once('error', e => { __fsL101097.__up.dbLastErr = e.message;
          res({ ok: false, msg: '监听失败：' + e.message + '（端口可能被占用，换个端口）' }); });
        server.listen(port, '0.0.0.0', () => { __fsL101097.__up.dbTcp = { server, port };
          res({ ok: true, msg: '点菜宝监听已开，端口 ' + port +
            '：安卓/WiFi点菜宝把服务器填本机IP:' + port + '，基站网口模式连这个端口。' +
            (__fsL101097.__up.dbAuth.allowIps.length ? '只收白名单 IP 的消息。'
              : __fsL101097.__up.dbAuth.pinnedIp ? '只收已钉住基站 ' + __fsL101097.__up.dbAuth.pinnedIp + ' 的消息，换基站需重置认证。'
              : __fsL101097.__up.dbAuth.token ? '只收带对令牌的点菜宝消息。'
              : Date.now() < __fsL101097.__up.dbTrustUntil ? '已开启10分钟首帧确认：首个发来消息的基站 IP 将被钉住。'
              : '未配认证：请填基站IP白名单/令牌，或确认首帧信任后再让基站发消息，未认证消息一律拒绝。'),
            state: __fsL101097.__up.dianbaoState() }); });
      }))};
    }
if (__fsL101097.__up.dbSerial) return {__r:1,v:({ ok: true, msg: '点菜宝串口监听已在运行', state: __fsL101097.__up.dianbaoState() })};
if (process.platform !== 'win32') return {__r:1,v:({ ok: false, msg: '串口基站只有 Windows 本地版能听' })};
__fsL101097.com=(/^COM\d{1,3}$/i.test(__fsL101097.p.com || '') ? String(__fsL101097.p.com).toUpperCase() : null);
__fsL101097.baud=([4800, 9600, 19200, 38400, 57600, 115200].includes(parseInt(__fsL101097.p.baud, 10))
      ? parseInt(__fsL101097.p.baud, 10) : 9600);
if (!__fsL101097.com) return {__r:1,v:({ ok: false, msg: '串口号不对，如 COM3' })};
__fsL101097.script=('$p=New-Object System.IO.Ports.SerialPort $env:DSCJ_COM,([int]$env:DSCJ_BAUD),None,8,One;' +
      '$p.ReadTimeout=500;$p.Open();$b=New-Object byte[] 512;' +
      'while($true){try{$n=$p.BaseStream.Read($b,0,512);if($n-gt 0){' +
      '[Console]::Out.WriteLine([BitConverter]::ToString($b,0,$n).Replace("-",""))}}catch{}}');
__fsL101097.child=(spawn('powershell.exe', ['-NoProfile', '-Command', __fsL101097.script],
      { windowsHide: true, shell: false, env: Object.assign({}, process.env,
        { DSCJ_COM: __fsL101097.com, DSCJ_BAUD: String(__fsL101097.baud) }) }));
__fsL101097.__up.dbSerial = { child:__fsL101097.child, com:__fsL101097.com, baud:__fsL101097.baud };
__fsL101097.st=({ buf: Buffer.alloc(0) });
__fsL101097.lineBuf=('');
__fsL101097.child.stdout.on('data', c => {
      __fsL101097.lineBuf += c.toString();
      const lines = __fsL101097.lineBuf.split(/\r?\n/); __fsL101097.lineBuf = lines.pop();
      lines.forEach(l => { const hex = l.trim();
        if (/^[0-9A-Fa-f]+$/.test(hex) && hex.length % 2 === 0)
          __fsL101097.__up.feedDbBuffer(__fsL101097.st, Buffer.from(hex, 'hex'), 'serial:' + __fsL101097.com, { serial: true }); });
    });
__fsL101097.child.on('error', e => { __fsL101097.__up.dbLastErr = e.message; __fsL101097.__up.dbSerial = null; });
__fsL101097.__up.dbSerialWanted = { mode: 'serial', com:__fsL101097.com, baud:__fsL101097.baud };
}
function __fsc101119(__fsL101097){
__fsL101097.child.on('exit', () => {
      __fsL101097.__up.dbSerial = null;
      /* T704 串口子进程异常退出自动重连(最多5次退避), 商家手动停不重连 */
      if (__fsL101097.__up.dbSerialWanted && __fsL101097.__up.dbSerialRetries < 5) {
        __fsL101097.__up.dbSerialRetries++;
        __fsL101097.__up.dbLastErr = '点菜宝串口断开，正在自动重连（第' + __fsL101097.__up.dbSerialRetries + '次）';
        const t = setTimeout(() => { if (__fsL101097.__up.dbSerialWanted) __fsL101097.__up.dianbaoStart(__fsL101097.__up.dbSerialWanted); },
          Math.min(30000, 2000 * __fsL101097.__up.dbSerialRetries));
        if (t.unref) t.unref();
      } else if (__fsL101097.__up.dbSerialWanted) __fsL101097.__up.dbLastErr = '点菜宝串口多次重连失败，检查基站线缆后手动重启监听';
    });
return {__r:1,v:({ ok: true, msg: '串口监听已开 ' + __fsL101097.com + ' ' + __fsL101097.baud +
      '：基站接这个串口，频道和点菜宝一致。博立私有协议需厂家网关，真机收不到单把帧发客服核对',
      state: __fsL101097.__up.dianbaoState() })};
}
function __fsd101117(Lup,__this,__args,p){var __fsL101097={__up:Lup,__this:__this,__args:__args};__fsL101097.p=p;var __hs=[__fsc101118,__fsc101119];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101097);if(__o&&__o.__r)return __o.v}}
function __fsc101121(__fsL101097){
__fsL101097.__up.httpWantedPort = __fsL101097.port || __fsL101097.__up.httpWantedPort || 18081;
if (__fsL101097.__up.httpServer) return {__r:1,v:(__fsL101097.__up.httpServer)};
if (__fsL101097.__up.httpRetryTimer) { clearTimeout(__fsL101097.__up.httpRetryTimer); __fsL101097.__up.httpRetryTimer = null; }
__fsL101097.__up.loadToken();
__fsL101097.server=(http.createServer((req, res) => {
      const send = (code, obj) => { res.writeHead(code,
        { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
      if (req.method !== 'POST' || req.url !== '/tool') return send(404, { ok: false, error: 'not found' });
      __fsL101097.__up.loadToken(); // 过期自动轮换, 旧令牌随即失效
      const given = Buffer.from(String(req.headers['x-tool-token'] || ''));
      const want = Buffer.from(__fsL101097.__up.httpToken);
      if (given.length !== want.length || !crypto.timingSafeEqual(given, want))
        return send(401, { ok: false, error: '工具令牌不对' });
      let data = '';
      req.on('data', c => { data += c; if (data.length > 65536) req.destroy(); });
      req.on('end', async () => {
        try { const body = JSON.parse(data || '{}');
          send(200, await __fsL101097.__up.dispatch(body.action, body.params)); }
        catch (e) { send(400, { ok: false, error: '请求格式不对' }); }
      });
    }));
}
