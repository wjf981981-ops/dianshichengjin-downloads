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

  async function status() {
    const out = { local: true, platform: process.platform, apps: {}, bundled: {}, dianbao: dianbaoState(), http: httpStatus() };
    for (const key of Object.keys(APPS)) {
      const p = await findApp(key);
      out.apps[key] = { label: APPS[key].label, installed: !!p, path: p || '' };
    }
    out.bundled.zip7 = fs.existsSync(path.join(toolsDir, '7za.exe'));
    out.bundled.weasel = fs.existsSync(path.join(toolsDir, 'weasel-installer.exe'));
    return out;
  }
  async function launch(key, arg) {
    if (!Object.prototype.hasOwnProperty.call(APPS,key)) return { ok: false, msg: '未知工具' };
    if (key === 'chrome') {
      const url = /^https?:\/\//i.test(arg || '') ? arg : 'https://www.baidu.com/';
      const p = await findApp('chrome');
      if (p) { launchWhitelisted('chrome', p, [url]);
        return { ok: true, msg: 'Chrome 已打开 ' + url, installed: true }; }
      const bw = new BrowserWindow({ width: 1280, height: 820, autoHideMenuBar: true,
        title: '浏览器', webPreferences: { nodeIntegration: false, contextIsolation: true } });
      bw.loadURL(url);
      return { ok: true, msg: '没装 Chrome，先用系统内置浏览器打开；点下载安装可装 Chrome', installed: false };
    }
    const p = await findApp(key);
    if (!p) return { ok: false, installed: false,
      msg: APPS[key].label + ' 没装，点「下载安装」装好再打开' };
    try { launchWhitelisted(key, p, []);
      return { ok: true, installed: true, msg: APPS[key].label + ' 已打开' }; }
    catch (e) { return { ok: false, installed: true, msg: '打开失败：' + e.message }; }
  }
  async function downloadInstall(key) {
    const a = Object.prototype.hasOwnProperty.call(APPS,key) ? APPS[key] : null;
    if (!a) return { ok: false, msg: '未知工具' };
    if (!a.downloadFile) { shell.openExternal(a.downloadPage);
      return { ok: true, msg: '已打开' + a.label + '官方下载页，下载后双击安装，装完回来点打开' }; }
    const dest = path.join(app.getPath('temp'), 'dscj-' + key + '-setup.exe');
    await downloadTo(a.downloadFile, dest, a.hosts);
    const v = await verifyExeSignature(dest, a.publishers);
    if (!v.ok) { try { fs.unlinkSync(dest); } catch (e) {}
      return { ok: false, msg: a.label + v.msg }; }
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- dest为白名单官网下载且已验签名发布者,shell:false
    const c = spawn(dest, [], { detached: true, stdio: 'ignore', windowsHide: false , shell: false});
    c.unref();
    return { ok: true, msg: a.label + '官方安装包已下载，数字签名校验通过（' +
      (v.signer || '') + '），安装向导已打开，按提示装完再点打开' };
  }
  async function ime(action) {
    /* 经典版真Win7(6.1): 无ms-settings协议(Win10+)、无Get-WinUserLanguageList(Win8+) */
    const isWin7 = process.platform === 'win32' && /^6\.1\./.test(require('os').release() || '');
    if (action === 'settings') {
      if (isWin7) { spawn('control.exe', ['intl.cpl'], { detached: true, stdio: 'ignore', windowsHide: false, shell: false }).unref();
        return { ok: true, msg: '已打开 Windows 区域和语言设置，在「键盘和语言」里添加/切换输入法' }; }
      if (process.platform === 'win32') { shell.openExternal('ms-settings:typing');
        return { ok: true, msg: '已打开 Windows 输入法设置，在里面添加/切换输入法' }; }
      return { ok: false, msg: '只有 Windows 本地版能打开系统输入法设置' };
    }
    if (action === 'list') {
      if (process.platform !== 'win32') return { ok: false, msg: '只有 Windows 本地版能读输入法列表' };
      if (isWin7) return { ok: false, msg: 'Win7读不到输入法列表，点打开设置在「键盘和语言」里看' };
      const out = await new Promise(res => execFile('powershell.exe',
        ['-NoProfile', '-Command',
         'Get-WinUserLanguageList | ForEach-Object { $_.LanguageTag + ": " + ($_.InputMethodTips -join ",") }'],
        { windowsHide: true, timeout: 8000 }, (e, so) => res(String(so || '').trim())));
      return { ok: !!out, msg: out || '没读到输入法列表，点打开设置查看', list: out };
    }
    if (action === 'weasel') {
      const f = path.join(toolsDir, 'weasel-installer.exe');
      if (!fs.existsSync(f)) return { ok: false, msg: '随包小狼毫安装包缺失' };
      const c = spawn(f, [], { detached: true, stdio: 'ignore', windowsHide: false , shell: false}); c.unref();
      return { ok: true, msg: '小狼毫拼音安装向导已打开（随包预置，不用下载）' };
    }
    return { ok: false, msg: '未知输入法操作' };
  }
  async function zip(action) {
    const exe = path.join(toolsDir, '7za.exe');
    const installed = await findApp('zip7');
    const useExe = fs.existsSync(exe) ? exe : null;
    if (!useExe && !installed) return { ok: false, msg: '解压组件缺失，点下载安装装 7-Zip' };
    const win = getWindow && getWindow();
    if (action === 'extract' || action === 'list') {
      if (!useExe) { launchWhitelisted('zip7', installed, []);
        return { ok: true, msg: '7-Zip 已打开，选压缩包解压' }; }
      const pick = await dialog.showOpenDialog(win, { title: '选要解压的文件',
        filters: [{ name: '压缩包', extensions: ['zip', '7z', 'rar', 'tar', 'gz', 'bz2', 'xz'] },
          { name: '全部', extensions: ['*'] }], properties: ['openFile'] });
      if (pick.canceled || !pick.filePaths[0]) return { ok: false, msg: '未选文件' };
      const src = pick.filePaths[0];
      if (action === 'list') {
        const out = await new Promise(res => execFile(useExe, ['l', src],
          { windowsHide: true, timeout: 60000 }, (e, so) => res(String(so || '').slice(-3000))));
        return { ok: true, msg: out || '已读取压缩包' };
      }
      const dest = src.replace(/\.[^.]+$/, '') + '-解压';
      fs.mkdirSync(dest, { recursive: true });
      const code = await new Promise(res => execFile(useExe, ['x', '-y', src, '-o' + dest],
        { windowsHide: true, timeout: 300000 }, e => res(e ? (e.code || 1) : 0)));
      if (code !== 0) return { ok: false, msg: '解压失败，文件可能损坏或有密码' };
      shell.openPath(dest);
      return { ok: true, msg: '已解压到 ' + dest };
    }
    if (action === 'compress') {
      if (!useExe) return { ok: false, msg: '随包解压组件缺失' };
      const pick = await dialog.showOpenDialog(win, { title: '选要压缩的文件',
        properties: ['openFile', 'multiSelections'] });
      if (pick.canceled || !pick.filePaths.length) return { ok: false, msg: '未选文件' };
      const first = pick.filePaths[0];
      const dest = first.replace(/\.[^.]+$/, '') + '.zip';
      const code = await new Promise(res => execFile(useExe, ['a', '-tzip', dest].concat(pick.filePaths),
        { windowsHide: true, timeout: 300000 }, e => res(e ? (e.code || 1) : 0)));
      if (code !== 0) return { ok: false, msg: '压缩失败' };
      shell.showItemInFolder(dest);
      return { ok: true, msg: '已压缩到 ' + dest };
    }
    return { ok: false, msg: '未知解压操作' };
  }
  function tcpSend(ip, port, buf, timeoutMs) {
    return new Promise((resolve, reject) => {
      const sock = new net.Socket(); let done = false;
      const fail = e => { if (!done) { done = true; try { sock.destroy(); } catch (_) {}
        reject(e instanceof Error ? e : new Error(String(e))); } };
      sock.setTimeout(timeoutMs || 5000, () => fail(new Error('连接超时')));
      sock.on('error', fail);
      sock.connect(port, ip, () => sock.write(buf, err => {
        if (err) return fail(err);
        sock.end(() => { if (!done) { done = true; resolve(true); } });
        setTimeout(() => { if (!done) { done = true; try { sock.destroy(); } catch (_) {} resolve(true); } }, 1200);
      }));
    });
  }
  function pingOnce(ip) {
    return new Promise(res => {
      const args = process.platform === 'win32' ? ['-n', '1', '-w', '1500', ip] : ['-c', '1', '-W', '2', ip];
      execFile(process.platform === 'win32' ? 'ping.exe' : 'ping', args,
        { windowsHide: true, timeout: 5000 }, e => res(!e));
    });
  }
  async function printerSetIp(p) {
    const oldIp = parseIp(p && p.oldIp), newIp = parseIp(p && p.newIp);
    const mask = parseIp((p && p.mask) || '255.255.255.0');
    const gw = p && p.gateway ? parseIp(p.gateway) : null;
    const port = parseInt(p && p.port, 10) || 9100;
    if (!(port === 515 || port === 631 || (port >= 9000 && port <= 9199)))
      return { ok: false, msg: '打印机端口只许9100等常用口（515/631/9000-9199）' }; // T671
    if (!oldIp || !newIp || !mask) return { ok: false, msg: 'IP/掩码格式不对' };
    if (!isPrivateIp(oldIp) || !isPrivateIp(newIp))
      return { ok: false, msg: '只改局域网打印机 IP，公网地址已拒绝' };
    const oldStr = oldIp.join('.'), newStr = newIp.join('.');
    // 先确认旧IP能连, 连不上不下发免得改错设备
    try { await tcpSend(oldStr, port, Buffer.from([0x1B, 0x40]), 4000); }
    catch (e) { return { ok: false, msg: '旧 IP ' + oldStr + ':' + port +
      ' 连不上，没下发。检查打印机开机、网线、旧IP对不对（自检页看IP）' }; }
    const cmds = printerNetCommands(newIp, mask, gw);
    try {
      for (const c of cmds) await tcpSend(oldStr, port, c, 4000);
    } catch (e) { return { ok: false, msg: '改IP指令下发中断：' + e.message + '，打自检页确认' }; }
    // 等打印机重启网口后 ping 新IP验证, 只认验证结果
    for (let i = 0; i < 6; i++) {
      await new Promise(r => setTimeout(r, 2000));
      let tcpOk = false;
      try { await tcpSend(newStr, port, Buffer.from([0x1B, 0x40]), 3000); tcpOk = true; } catch (e) {}
      if (tcpOk || await pingOnce(newStr)) {
        return { ok: true, verified: true,
          msg: '打印机 IP 已改成 ' + newStr + '，' + (tcpOk ? '新IP端口' : 'ping') + ' 验证通' };
      }
    }
    return { ok: false, verified: false,
      msg: '指令已下发但新 IP ' + newStr + ' ping 不通：这台可能不支持该指令（爱普生等要用厂家工具/网页配置），' +
        '或需重启打印机。打自检页看实际 IP，没变就别改系统里记录' };
  }
  async function driver(brand) {
    const d = DRIVERS[brand];
    if (!d) return { ok: false, msg: '未知品牌' };
    shell.openExternal(d.page);
    return { ok: true, msg: '已打开' + d.label + '官方驱动下载页，按型号下载，下载后双击安装向导' };
  }

  /* ---- 点菜宝本地监听: TCP(JSON/AA55帧) + 串口(PowerShell SerialPort) ----
     设备认证(T674): TCP 只收局域网私网地址; 默认不信任首帧, 须配
     allowIps/token/已钉基站, 或商家显式 trustFirstFrame 开10分钟确认窗口
     首帧钉住持久化, 其他 IP 伪造消息一律拒绝(换基站用 resetAuth 重置,
     或启动时传 allowIps/allowDevices 白名单、token 令牌)。JSON 带 token
     时必须对; AA55 硬件帧发不了令牌, 设了 token 就必须同时配设备白名单。
     串口是物理连接, 豁免 IP/令牌。命令白名单+单 IP 限速 60 条/分钟。 */
  let dbTcp = null, dbSerial = null, dbOrders = [], dbLastErr = '', dbRejected = 0;
  let dbAuth = { allowIps: [], allowDevices: [], token: '', pinnedIp: '', pinIp: true };
  let dbTrustUntil = 0; // T674 商家显式开启的10分钟首帧确认窗口, 默认关
  const dbRate = new Map();
  function dbAuthFile() { return path.join(app.getPath('userData'), 'dianbao-auth.json'); }
  function dbAuthLoad() {
    try { const c = JSON.parse(fs.readFileSync(dbAuthFile(), 'utf8'));
      if (c && typeof c === 'object') dbAuth = Object.assign(dbAuth, c); } catch (e) {}
    return dbAuth;
  }
  function dbAuthSave() {
    try { fs.mkdirSync(path.dirname(dbAuthFile()), { recursive: true });
      fs.writeFileSync(dbAuthFile(), JSON.stringify(dbAuth), 'utf8'); } catch (e) {}
  }
  function dbAuthConfigure(p) {
    dbAuthLoad();
    if (p && p.resetAuth) dbAuth = { allowIps: [], allowDevices: [], token: '', pinnedIp: '', pinIp: true };
    if (p && Array.isArray(p.allowIps))
      dbAuth.allowIps = p.allowIps.map(x => String(x).trim()).filter(x => parseIp(x));
    if (p && Array.isArray(p.allowDevices))
      dbAuth.allowDevices = p.allowDevices.map(x => String(x).trim()).filter(Boolean);
    if (p && typeof p.token === 'string') dbAuth.token = p.token;
    if (p && p.pinIp != null) dbAuth.pinIp = !!p.pinIp;
    /* T674: 首帧信任必须商家在这次启动里显式确认(trustFirstFrame), 只开10分钟 */
    if (p && p.trustFirstFrame) dbTrustUntil = Date.now() + 10 * 60000;
    dbAuthSave();
  }
  function dianbaoState() {
    return { tcp: !!dbTcp, serial: !!dbSerial, orders: dbOrders.slice(-20), lastErr: dbLastErr,
      auth: { pinnedIp: dbAuth.pinnedIp || '', allowIps: dbAuth.allowIps.slice(),
        allowDevices: dbAuth.allowDevices.slice(), hasToken: !!dbAuth.token,
        pinIp: dbAuth.pinIp !== false, rejected: dbRejected,
        trustWindow: Date.now() < dbTrustUntil } };
  }
  function dianbaoAuthOk(rec, meta) {
    if (meta && meta.serial) return true;
    const ip = String((meta && meta.ip) || '').replace('::ffff:', '');
    const parsed = parseIp(ip);
    if (!parsed || !isPrivateIp(parsed)) return false; // 公网/伪造源地址不收
    if (dbAuth.allowIps.length) { if (!dbAuth.allowIps.includes(ip)) return false; }
    else if (dbAuth.pinnedIp) {
      if (dbAuth.pinnedIp !== ip) return false;
    } else if (dbAuth.token && rec.token) {
      /* 带对令牌的 JSON 设备可首连(令牌在下面验), 不钉 IP */
    } else if (Date.now() < dbTrustUntil && dbAuth.pinIp !== false) {
      dbAuth.pinnedIp = ip; dbAuthSave(); dbTrustUntil = 0; // 商家确认窗口内首帧钉住
    } else {
      /* T674 默认拒绝首帧: 没配白名单/令牌/已钉基站, 抢先发帧的设备占不了位。
         商家启动时传 allowIps/token, 或显式 trustFirstFrame 确认一次。 */
      dbLastErr = '已拒绝未认证点菜宝首帧（' + ip + '）：请先配基站IP白名单/令牌，或确认首帧信任后再发';
      return false;
    }
    const dev = String(rec.device == null ? '' : rec.device);
    if (dbAuth.allowDevices.length && !dbAuth.allowDevices.includes(dev)) return false;
    if (dbAuth.token) {
      if (rec.token) {
        const a = Buffer.from(String(rec.token)), b = Buffer.from(dbAuth.token);
        if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
      } else if (!rec.cmdHex || !dbAuth.allowDevices.includes(dev)) return false;
      // JSON 无令牌一律拒; AA55 硬件帧发不了令牌, 靠设备白名单+已钉IP
    }
    const now = Date.now();
    const hits = (dbRate.get(ip) || []).filter(t => now - t < 60000);
    if (hits.length >= 60) return false;
    hits.push(now); dbRate.set(ip, hits);
    return true;
  }
  const dbSeen = new Map(); // R020 重复帧去重: device+orderId/seq, 无单号按内容哈希短窗口
  function pushDbOrder(o, from, meta) {
    const dedupeKey = (() => {
      const dev = String(o.device == null ? '' : o.device);
      if (o.orderId) return dev + '|oid|' + o.orderId + '|' + o.cmd;
      if (o.seq) return dev + '|seq|' + o.seq + '|' + o.cmd;
      try {
        return dev + '|hash|' + crypto.createHash('sha256')
          .update(JSON.stringify([o.cmd, o.table || o.tableSeq || '', o.items || o.dataHex || '']))
          .digest('hex');
      } catch (e) { return ''; }
    })();
    if (!dianbaoAuthOk(o, meta)) {
      dbRejected++;
      dbLastErr = '已拒绝未认证点菜宝消息（' + from + '）';
      return null;
    }
    const nowMs = Date.now();
    for (const [k, t] of dbSeen) if (nowMs - t > (k.includes('|hash|') ? 30000 : 10 * 60 * 1000)) dbSeen.delete(k); // 无单号内容哈希只短窗口防重发, 不误杀同桌真加菜
    if (dedupeKey && dbSeen.has(dedupeKey)) {
      dbLastErr = '点菜宝重复帧已去重（' + from + '）';
      return null;
    }
    if (dedupeKey) dbSeen.set(dedupeKey, nowMs);
    const clean = Object.assign({}, o); delete clean.token;
    const rec = Object.assign({ at: new Date().toISOString(), from }, clean);
    dbOrders.push(rec); dbOrders = dbOrders.slice(-100);
    if (onDianbaoOrder) { try { onDianbaoOrder(rec); } catch (e) {} }
    return rec;
  }
  function feedDbBuffer(state, chunk, from, meta) {
    state.buf = Buffer.concat([state.buf, chunk]);
    if (state.buf.length > 65536) state.buf = state.buf.slice(-65536);
    for (;;) {
      const idx = state.buf.indexOf(Buffer.from([0xAA, 0x55]));
      const brace = state.buf.indexOf(0x7B);
      if (idx >= 0 && (brace < 0 || idx < brace)) {
        if (state.buf.length < idx + 7) return;
        const frame = parseDianbaoFrame(state.buf.slice(idx));
        if (!frame) { // 帧不完整等下一包, 太长则丢弃帧头防卡死
          if (state.buf.length - idx > 1024) { state.buf = state.buf.slice(idx + 2); continue; }
          return;
        }
        state.buf = state.buf.slice(idx + frame.frameLen);
        if (frame.ok && frame.cmd !== 'heartbeat' && DB_CMDS[frame.cmdHex]) pushDbOrder(frame, from, meta);
        continue;
      }
      if (brace >= 0) {
        const end = state.buf.indexOf(0x7D, brace);
        const nl = state.buf.indexOf(0x0A, brace);
        const cut = nl > brace ? nl : (end > brace ? end + 1 : -1);
        if (cut < 0) return;
        const text = state.buf.slice(brace, cut).toString('utf8');
        state.buf = state.buf.slice(cut);
        const j = parseDianbaoJson(text);
        if (j && j.cmd !== 'heartbeat') pushDbOrder(j, from, meta);
        continue;
      }
      state.buf = Buffer.alloc(0);
      return;
    }
  }
  function dianbaoStart(p) {
    p = p || {};
    dbAuthConfigure(p);
    const mode = p.mode === 'serial' ? 'serial' : 'tcp';
    if (mode === 'tcp') {
      if (dbTcp) return { ok: true, msg: '点菜宝 TCP 监听已在运行', state: dianbaoState() };
      const port = Math.max(1024, Math.min(65535, parseInt(p.port, 10) || 8899));
      const server = net.createServer(sock => {
        const st = { buf: Buffer.alloc(0) };
        sock.on('data', c => feedDbBuffer(st, c, 'tcp:' + sock.remoteAddress,
          { ip: sock.remoteAddress }));
        sock.on('error', () => {});
      });
      return new Promise(res => {
        server.once('error', e => { dbLastErr = e.message;
          res({ ok: false, msg: '监听失败：' + e.message + '（端口可能被占用，换个端口）' }); });
        server.listen(port, '0.0.0.0', () => { dbTcp = { server, port };
          res({ ok: true, msg: '点菜宝监听已开，端口 ' + port +
            '：安卓/WiFi点菜宝把服务器填本机IP:' + port + '，基站网口模式连这个端口。' +
            (dbAuth.allowIps.length ? '只收白名单 IP 的消息。'
              : dbAuth.pinnedIp ? '只收已钉住基站 ' + dbAuth.pinnedIp + ' 的消息，换基站需重置认证。'
              : dbAuth.token ? '只收带对令牌的点菜宝消息。'
              : Date.now() < dbTrustUntil ? '已开启10分钟首帧确认：首个发来消息的基站 IP 将被钉住。'
              : '未配认证：请填基站IP白名单/令牌，或确认首帧信任后再让基站发消息，未认证消息一律拒绝。'),
            state: dianbaoState() }); });
      });
    }
    // 串口: 固定 PowerShell 脚本读 COM 口输出 hex 行, 参数经环境变量
    if (dbSerial) return { ok: true, msg: '点菜宝串口监听已在运行', state: dianbaoState() };
    if (process.platform !== 'win32') return { ok: false, msg: '串口基站只有 Windows 本地版能听' };
    const com = /^COM\d{1,3}$/i.test(p.com || '') ? String(p.com).toUpperCase() : null;
    const baud = [4800, 9600, 19200, 38400, 57600, 115200].includes(parseInt(p.baud, 10))
      ? parseInt(p.baud, 10) : 9600;
    if (!com) return { ok: false, msg: '串口号不对，如 COM3' };
    const script = '$p=New-Object System.IO.Ports.SerialPort $env:DSCJ_COM,([int]$env:DSCJ_BAUD),None,8,One;' +
      '$p.ReadTimeout=500;$p.Open();$b=New-Object byte[] 512;' +
      'while($true){try{$n=$p.BaseStream.Read($b,0,512);if($n-gt 0){' +
      '[Console]::Out.WriteLine([BitConverter]::ToString($b,0,$n).Replace("-",""))}}catch{}}';
    const child = spawn('powershell.exe', ['-NoProfile', '-Command', script],
      { windowsHide: true, shell: false, env: Object.assign({}, process.env,
        { DSCJ_COM: com, DSCJ_BAUD: String(baud) }) });
    dbSerial = { child, com, baud };
    const st = { buf: Buffer.alloc(0) };
    let lineBuf = '';
    child.stdout.on('data', c => {
      lineBuf += c.toString();
      const lines = lineBuf.split(/\r?\n/); lineBuf = lines.pop();
      lines.forEach(l => { const hex = l.trim();
        if (/^[0-9A-Fa-f]+$/.test(hex) && hex.length % 2 === 0)
          feedDbBuffer(st, Buffer.from(hex, 'hex'), 'serial:' + com, { serial: true }); });
    });
    child.on('error', e => { dbLastErr = e.message; dbSerial = null; });
    dbSerialWanted = { mode: 'serial', com, baud };
    child.on('exit', () => {
      dbSerial = null;
      /* T704 串口子进程异常退出自动重连(最多5次退避), 商家手动停不重连 */
      if (dbSerialWanted && dbSerialRetries < 5) {
        dbSerialRetries++;
        dbLastErr = '点菜宝串口断开，正在自动重连（第' + dbSerialRetries + '次）';
        const t = setTimeout(() => { if (dbSerialWanted) dianbaoStart(dbSerialWanted); },
          Math.min(30000, 2000 * dbSerialRetries));
        if (t.unref) t.unref();
      } else if (dbSerialWanted) dbLastErr = '点菜宝串口多次重连失败，检查基站线缆后手动重启监听';
    });
    return { ok: true, msg: '串口监听已开 ' + com + ' ' + baud +
      '：基站接这个串口，频道和点菜宝一致。博立私有协议需厂家网关，真机收不到单把帧发客服核对',
      state: dianbaoState() };
  }
  let dbSerialWanted = null, dbSerialRetries = 0;
  function dianbaoStop() {
    dbSerialWanted = null;
    if (dbTcp) { try { dbTcp.server.close(); } catch (e) {} dbTcp = null; }
    if (dbSerial) { try { dbSerial.child.kill(); } catch (e) {} dbSerial = null; }
    return { ok: true, msg: '点菜宝监听已停', state: dianbaoState() };
  }

  /* ---- HTTP 工具接口: 仅127.0.0.1 + token ---- */
  let httpServer = null, httpToken = '', httpTokenExpiresAt = 0;
  let httpState = { listening: false, port: 0, error: '', retries: 0 };
  let httpRetryTimer = null, httpWantedPort = 0;
  const TOOL_TOKEN_TTL_MS = 180 * 86400000; // T649/T673 工具令牌180天过期自动轮换
  function tokenFile() { return path.join(app.getPath('userData'), 'tool-agent.json'); }
  function saveToken() {
    try {
      const f = tokenFile();
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, JSON.stringify({ token: httpToken,
        createdAt: Date.now(), expiresAt: httpTokenExpiresAt }), { mode: 0o600 });
    } catch (e) {}
  }
  function loadToken(rotate) {
    let createdAt = 0;
    try {
      const f = tokenFile();
      if (fs.existsSync(f)) {
        const j = JSON.parse(fs.readFileSync(f, 'utf8'));
        httpToken = String(j.token || '');
        createdAt = +j.createdAt || 0;
        httpTokenExpiresAt = +j.expiresAt || (createdAt ? createdAt + TOOL_TOKEN_TTL_MS : 0);
      }
    } catch (e) {}
    if (rotate || !httpToken || (httpTokenExpiresAt && Date.now() > httpTokenExpiresAt)) {
      httpToken = crypto.randomBytes(24).toString('hex');
      httpTokenExpiresAt = Date.now() + TOOL_TOKEN_TTL_MS;
      saveToken();
    } else if (!httpTokenExpiresAt) { // 旧令牌补记过期, 180天后轮换
      httpTokenExpiresAt = Date.now() + TOOL_TOKEN_TTL_MS;
      saveToken();
    }
    return httpToken;
  }
  function httpStatus() {
    return { listening: httpState.listening, port: httpState.port,
      error: httpState.error, retries: httpState.retries,
      tokenExpiresAt: httpTokenExpiresAt || 0 };
  }
  const ACTIONS = {
    status: () => status(),
    launch: p => launch(p.app, p.arg),
    download: p => downloadInstall(p.app),
    ime: p => ime(p.action),
    zip: p => zip(p.action),
    printerSetIp: p => printerSetIp(p),
    driver: p => driver(p.brand),
    dianbaoStart: p => dianbaoStart(p),
    dianbaoStop: () => dianbaoStop(),
    dianbaoState: () => ({ ok: true, state: dianbaoState() }),
    toolHttpStatus: () => ({ ok: true, http: httpStatus() }),
    toolTokenRotate: () => ({ ok: true, token: loadToken(true),
      tokenExpiresAt: httpTokenExpiresAt, msg: '工具令牌已轮换，旧令牌立即作废' }),
    toolHttpRestart: () => { const r = startHttp(httpWantedPort || 18081);
      return { ok: true, http: httpStatus(), msg: httpState.listening
        ? '工具接口已在运行' : '工具接口正在重试启动：' + (httpState.error || '') }; },
    barcodeBytes: p => ({ ok: true,
      dataBase64: barcodeEscPos(p.type, p.code, p).toString('base64') })
  };
  async function dispatch(action, params) {
    const fn = Object.prototype.hasOwnProperty.call(ACTIONS,action) ? ACTIONS[action] : null;
    if (!fn) return { ok: false, msg: '未知工具动作，已拒绝' };
    try { return await fn(params || {}); }
    catch (e) { return { ok: false, msg: '失败：' + (e && e.message || e) }; }
  }
  function startHttp(port) {
    httpWantedPort = port || httpWantedPort || 18081;
    if (httpServer) return httpServer;
    if (httpRetryTimer) { clearTimeout(httpRetryTimer); httpRetryTimer = null; }
    loadToken();
    const server = http.createServer((req, res) => {
      const send = (code, obj) => { res.writeHead(code,
        { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
      if (req.method !== 'POST' || req.url !== '/tool') return send(404, { ok: false, error: 'not found' });
      loadToken(); // 过期自动轮换, 旧令牌随即失效
      const given = Buffer.from(String(req.headers['x-tool-token'] || ''));
      const want = Buffer.from(httpToken);
      if (given.length !== want.length || !crypto.timingSafeEqual(given, want))
        return send(401, { ok: false, error: '工具令牌不对' });
      let data = '';
      req.on('data', c => { data += c; if (data.length > 65536) req.destroy(); });
      req.on('end', async () => {
        try { const body = JSON.parse(data || '{}');
          send(200, await dispatch(body.action, body.params)); }
        catch (e) { send(400, { ok: false, error: '请求格式不对' }); }
      });
    });
    server.on('error', (e) => {
      /* T704 端口被占不静默失效: 记状态+退避重试(1s/3s/5s…上限60s),
         端口释放后自动恢复; status/toolHttpStatus 可查, 不必重启应用 */
      httpServer = null;
      if (!httpWantedPort) return; // 已关停不重试
      httpState = { listening: false, port: httpWantedPort,
        error: '工具接口端口 ' + httpWantedPort + ' 启动失败：' + (e && e.message || e) +
          '（可能被占用，释放后会自动重试，也可手动重启工具接口）',
        retries: httpState.retries + 1 };
      const delay = Math.min(60000, [1000, 3000, 5000, 10000, 30000][Math.min(4, httpState.retries - 1)] || 60000);
      httpRetryTimer = setTimeout(() => { httpRetryTimer = null; startHttp(httpWantedPort); }, delay);
      if (httpRetryTimer.unref) httpRetryTimer.unref();
    });
    server.listen(httpWantedPort, '127.0.0.1', () => {
      httpServer = server;
      httpState = { listening: true, port: httpWantedPort, error: '', retries: 0 };
    });
    return server;
  }

  function shutdown() {
    try { dianbaoStop(); } catch (e) {}
    if (httpRetryTimer) { clearTimeout(httpRetryTimer); httpRetryTimer = null; }
    httpWantedPort = 0;
    try { if (httpServer) httpServer.close(); } catch (e) {}
    httpServer = null;
    httpState.listening = false;
  }
  return { dispatch, status, startHttp, dianbaoState, shutdown,
    token: () => loadToken(), httpStatus, ACTIONS: Object.keys(ACTIONS) };
}

module.exports = { createToolsAgent, parseIp, isPrivateIp, printerNetCommands,
  printerDhcpCommand, barcodeEscPos, parseDianbaoFrame, parseDianbaoJson, APPS, DRIVERS };
