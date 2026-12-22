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
function parseDianbaoJson(text) {
  try {
    const j = JSON.parse(text);
    if (!j || typeof j !== 'object' || !j.cmd) return null;
    if (!DB_JSON_CMDS[String(j.cmd)]) return null; // 命令白名单, 未知命令不收
    return { ok: true, device: j.device || j.waiter || '', cmd: String(j.cmd),
      orderId: String(j.orderId || j.order_id || j.id || ''),
      seq: (j.seq != null ? String(j.seq) : (j.frameSeq != null ? String(j.frameSeq) : '')),
      table: j.table || '', waiter: j.waiter || '',
      token: typeof j.token === 'string' ? j.token : '',
      items: Array.isArray(j.items) ? j.items.slice(0, 100).map(i => ({
        dish: String(i.dish || i.name || i.dishNo || ''), qty: Math.max(1, parseInt(i.qty, 10) || 1) })) : [] };
  } catch (e) { return null; }
}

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

function createToolsAgent(deps) {
  const { app, shell, dialog, BrowserWindow, getWindow, onDianbaoOrder } = deps;
  const toolsDir = path.join(__dirname, '..', 'tools');

  function candidatePaths(key) {
    const d = envDirs();
    return APPS[key].rel.map(([base, rel]) => d[base] ? path.join(d[base], rel) : null).filter(Boolean);
  }
  function regAppPath(exe) {
    if (!exe || process.platform !== 'win32') return Promise.resolve(null);
    const keys = ['HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\' + exe,
      'HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\' + exe];
    return keys.reduce((chain, k) => chain.then(found => found || new Promise(res => {
      execFile('reg.exe', ['query', k, '/ve'], { windowsHide: true, timeout: 4000 }, (e, so) => {
        if (e) return res(null);
        const m = String(so).match(/REG_SZ\s+(.+)/);
        const p = m ? m[1].trim().replace(/^"|"$/g, '') : null;
        res(p && fs.existsSync(p) ? p : null);
      });
    })), Promise.resolve(null));
  }
  function startMenuLnk(key) {
    if (process.platform !== 'win32') return Promise.resolve(null);
    const d = envDirs();
    const roots = [path.join(d.roaming, 'Microsoft\\Windows\\Start Menu\\Programs'),
      'C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs'].filter(r => r && fs.existsSync(r));
    const hits = [];
    const walk = (dir, depth) => {
      if (depth > 3 || hits.length > 5) return;
      let ents = []; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
      for (const ent of ents) {
        const p = path.join(dir, ent.name);
        if (ent.isDirectory()) walk(p, depth + 1);
        else if (/\.lnk$/i.test(ent.name) &&
          APPS[key].lnk.some(k => ent.name.toLowerCase().includes(k.toLowerCase()))) hits.push(p);
      }
    };
    roots.forEach(r => walk(r, 0));
    if (!hits.length) return Promise.resolve(null);
    // 用固定脚本解析快捷方式目标, 路径经环境变量传入防注入
    return new Promise(res => {
      execFile('powershell.exe', ['-NoProfile', '-Command',
        '$s=(New-Object -ComObject WScript.Shell).CreateShortcut($env:DSCJ_LNK);$s.TargetPath'],
        { windowsHide: true, timeout: 6000, env: Object.assign({}, process.env, { DSCJ_LNK: hits[0] }) },
        (e, so) => { const p = String(so || '').trim();
          res(p && fs.existsSync(p) ? p : null); });
    });
  }
  async function findApp(key) {
    if (!Object.prototype.hasOwnProperty.call(APPS,key)) return null;
    for (const p of candidatePaths(key)) if (fs.existsSync(p)) return p;
    const r = await regAppPath(APPS[key].reg);
    if (r) return r;
    return startMenuLnk(key);
  }
  function launchWhitelisted(key, file, args) {
    const base = path.basename(file || '');
    if (!path.isAbsolute(file || '') || !fs.existsSync(file)) throw new Error('程序路径不对，已拒绝启动');
    if (!Object.prototype.hasOwnProperty.call(APPS,key) || !APPS[key].exe.some(e => e.toLowerCase() === base.toLowerCase()))
      throw new Error('程序不在白名单，已拒绝启动');
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- file经白名单basename+绝对路径校验,shell:false
    const c = spawn(file, args || [], { detached: true, stdio: 'ignore', windowsHide: false , shell: false});
    c.unref();
    return true;
  }
  /* 下载安装包签名校验: Authenticode 必须 Valid 且发布者命中白名单才运行 */
  function verifyExeSignature(file, publishers) {
    return new Promise((resolve) => {
      if (process.platform !== 'win32')
        return resolve({ ok: false, msg: '当前系统无法校验安装包数字签名，已拒绝运行下载的安装包' });
      const ps = "$s=Get-AuthenticodeSignature -LiteralPath $env:DSCJ_EXE;" +
        "Write-Output $s.Status;" +
        "if($s.SignerCertificate){Write-Output $s.SignerCertificate.Subject}";
      execFile('powershell.exe', ['-NoProfile', '-Command', ps],
        { windowsHide: true, timeout: 60000,
          env: Object.assign({}, process.env, { DSCJ_EXE: file }) },
        (e, so) => {
          const lines = String(so || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
          const status = lines[0] || '', subject = lines[1] || '';
          if (e || status !== 'Valid')
            return resolve({ ok: false, msg: '安装包数字签名校验不通过（' + (status || '无签名') + '），已拒绝运行' });
          if (publishers && publishers.length &&
              !publishers.some(p => subject.toLowerCase().includes(String(p).toLowerCase())))
            return resolve({ ok: false, msg: '安装包签名发布者不对（' + subject + '），已拒绝运行' });
          resolve({ ok: true, signer: subject });
        });
    });
  }
  function downloadTo(url, dest, hosts) {
    return new Promise((resolve, reject) => {
      const hostOk = (u) => {
        try { const x = new URL(u);
          return x.protocol === 'https:' && (!hosts || !hosts.length ||
            hosts.some(h => x.hostname === h || x.hostname.endsWith('.' + h))); }
        catch (e) { return false; }
      };
      const get = (u, n) => {
        if (n > 6) return reject(new Error('下载跳转太多'));
        if (!hostOk(u)) return reject(new Error('下载地址不在官方域名白名单，已拒绝'));
        https.get(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }, res => {
          if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location)
            return get(new URL(res.headers.location, u).toString(), n + 1);
          if (res.statusCode !== 200) return reject(new Error('下载失败 HTTP ' + res.statusCode));
          const ws = fs.createWriteStream(dest);
          let size = 0;
          res.on('data', c => { size += c.length;
            if (size > 600 * 1024 * 1024) { res.destroy(); ws.destroy();
              reject(new Error('安装包太大，已停止')); } });
          res.pipe(ws);
          ws.on('finish', () => ws.close(() => size > 100000
            ? resolve(dest) : reject(new Error('下载文件太小，可能没下完整'))));
          ws.on('error', reject);
        }).on('error', reject);
      };
      get(url, 0);
    });
  }

