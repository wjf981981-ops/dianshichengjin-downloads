'use strict';
/* split-deep: 原 main.js 第2134-2524行逐字切分 (支付签名/工具助手/系统信息/软件安装/截图)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BrowserWindow, app, dialog, execFile, fs, ipcMain, path, shell } = ctx;
const diskFreeBytes = (...a) => ctx.diskFreeBytes(...a);
const diskTotalBytes = (...a) => ctx.diskTotalBytes(...a);
const getDb = (...a) => ctx.getDb(...a);
function paySecretFromDb() {
  const db = ctx.gotSingleLock ? getDb() : null;
  if (!db) return null;
  for (const key of ['pcpos_v1', 'pcpos_test_v1']) {
    try {
      const l = db.load(key);
      if (!l || !l.payload) continue;
      const obj = JSON.parse(l.payload);
      const c = obj && obj.payCfg;
      if (c && c.secret && c.secret !== ctx.DSCJ_SECRET_SENTINEL)
        return { secret: String(c.secret), signType: c.signType || 'md5',
          enabled: !!c.enabled, mchId: String(c.mchId || '') };
    } catch (e) {}
  }
  return null;
}
function paySignMain(params, secret) {
  const keys = Object.keys(params || {}).filter(k =>
    k !== 'sign' && params[k] !== '' && params[k] !== undefined && params[k] !== null).sort();
  const str = keys.map(k => k + '=' + params[k]).join('&') + '&key=' + secret;
  return require('crypto').createHash('md5').update(str, 'utf8').digest('hex').toUpperCase();
}
function payParamsOk(params) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) return false;
  const keys = Object.keys(params);
  if (keys.length > 64) return false;
  return keys.every(k => k.length <= 64 &&
    ['string', 'number'].includes(typeof params[k]) && String(params[k]).length <= 2048);
}
ipcMain.handle('dscj-pay-sign', async (event, params) => {
  if (!payParamsOk(params)) return { ok: false, error: 'bad_params' };
  if (ctx.DSCJ_DB_BLOCKED) return { ok: false, blocked: true, error: ctx.DSCJ_DB_BLOCKED };
  const cfg = paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (cfg.signType !== 'md5') return { ok: false, error: 'sign_type_not_md5' };
  if (!(ctx.ipcProofOk && ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' };
  return { ok: true, sign: paySignMain(params, cfg.secret) };
});
ipcMain.handle('dscj-pay-verify', async (event, params) => {
  if (!payParamsOk(params)) return { ok: false, error: 'bad_params' };
  const cfg = paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (!(ctx.ipcProofOk && ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' };
  if (cfg.signType !== 'md5' || !params.sign) return { ok: true, verified: false, reason: 'no_sign' };
  const expect = paySignMain(params, cfg.secret);
  const got = String(params.sign).toUpperCase();
  const verified = got.length === expect.length &&
    require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(expect));
  return { ok: true, verified };
});
ipcMain.handle('dscj-pay-config-status', async () => {
  const cfg = paySecretFromDb();
  return { ok: true, configured: !!cfg, enabled: !!(cfg && cfg.enabled),
    signType: cfg ? cfg.signType : '', hasSecret: !!cfg };
});


// ---- 本地工具助手: 9个工具真启动/下载/改IP/点菜宝监听, 白名单见 tools-agent.js ----
const __dscjTmp2190 = require('../../tools-agent/tools-agent');
ctx.createToolsAgent = __dscjTmp2190.createToolsAgent;
ctx.toolsAgent = ctx.createToolsAgent({ app, shell, dialog, BrowserWindow,
  getWindow: () => BrowserWindow.getAllWindows()[0] || null,
  onDianbaoOrder: (rec) => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win && !win.isDestroyed()) {
      try { win.webContents.send('dscj-dianbao-order', rec); } catch (e) {}
      const js = '(() => { try { if (typeof window.__dianbaoOrder === "function")'
        + ' window.__dianbaoOrder(' + JSON.stringify(rec) + '); } catch (e) {} })()';
      win.webContents.executeJavaScript(js).catch(() => {});
    }
  } });
ipcMain.handle('dscj-tool', async (event, action, params) => ctx.toolsAgent.dispatch(action, params));
ipcMain.handle('dscj-tool-status', async () => ctx.toolsAgent.status());
// 旧接口兼容: browser/ime/zip-*/sunlogin/kugou 转新助手
ipcMain.handle('dscj-tool-open', async (event, name, arg) => {
  if (name === 'browser') return ctx.toolsAgent.dispatch('launch', { app: 'chrome', arg });
  if (name === 'ime') return ctx.toolsAgent.dispatch('ime', { action: 'weasel' });
  if (name === 'zip-extract') return ctx.toolsAgent.dispatch('zip', { action: 'extract' });
  if (name === 'zip-list') return ctx.toolsAgent.dispatch('zip', { action: 'list' });
  if (name === 'sunlogin' || name === 'kugou' || name === 'wechat' || name === 'chrome')
    return ctx.toolsAgent.dispatch('launch', { app: name, arg });
  return { ok: false, msg: '未知工具' };
});
if (ctx.gotSingleLock) app.whenReady().then(() => { try { ctx.toolsAgent.startHttp(18081); } catch (e) {} });

// ---- 系统信息真实值: CPU型号/内存/各盘容量 (主进程读, 不用浏览器估算) ----
ipcMain.handle('dscj-sysinfo', async () => {
  const osm = require('os');
  const cpus = osm.cpus() || [];
  const drives = [];
  for (let i = 67; i <= 90; i++) {
    const d = String.fromCharCode(i) + ':\\';
    try {
      if (!fs.existsSync(d)) continue;
      const fb = diskFreeBytes(d), tb = diskTotalBytes(d); // W015 兼容
      drives.push({ drive: d,
        totalGB: tb == null ? null : +(tb / 1073741824).toFixed(1),
        freeGB: fb == null ? null : +(fb / 1073741824).toFixed(1) });
    } catch (e) {}
  }
  return {
    cpuModel: cpus[0] ? cpus[0].model.trim() : '',
    cpuThreads: cpus.length,
    cpuMHz: cpus[0] ? cpus[0].speed : 0,
    memTotalGB: +(osm.totalmem() / 1073741824).toFixed(1),
    memFreeGB: +(osm.freemem() / 1073741824).toFixed(1),
    osRelease: osm.type() + ' ' + osm.release(),
    arch: osm.arch(), hostname: osm.hostname(),
    uptimeH: +(osm.uptime() / 3600).toFixed(1),
    drives
  };
});


// ---- 机器指纹（云授权绑定）：硬件标识只在本机哈希，原始序列号不出主进程 ----
// Windows: 注册表 MachineGuid + 主板序列号 + BIOS序列号；取不到的项跳过，
// 占位序列号（To be filled/OEM等）过滤；硬件项不足2个时补本机安装ID（弱指纹，如实标注）。
ctx._machineFpCache = null;
function _fpClean(v){v=String(v||'').trim();
 if(!v||v.length<4)return '';
 if(/to be filled|default string|oem|none|null|unknown|0123456789|system serial/i.test(v))return '';
 return v}
async function machineFingerprint(){
 if(ctx._machineFpCache)return ctx._machineFpCache;
 const crypto=require('crypto'),osm=require('os');
 const parts=[];let source='hardware';
 if(process.platform==='win32'){
  /* 经典版真Win7只有PS2.0无Get-CimInstance, Get-WmiObject兜底, 指纹不因系统旧而变 */
  const ps=[
   "try{(Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Cryptography').MachineGuid}catch{''}",
   "try{if(Get-Command Get-CimInstance -ErrorAction SilentlyContinue){(Get-CimInstance Win32_BaseBoard).SerialNumber}else{(Get-WmiObject Win32_BaseBoard).SerialNumber}}catch{''}",
   "try{if(Get-Command Get-CimInstance -ErrorAction SilentlyContinue){(Get-CimInstance Win32_BIOS).SerialNumber}else{(Get-WmiObject Win32_BIOS).SerialNumber}}catch{''}",
   "try{if(Get-Command Get-CimInstance -ErrorAction SilentlyContinue){(Get-CimInstance Win32_ComputerSystemProduct).UUID}else{(Get-WmiObject Win32_ComputerSystemProduct).UUID}}catch{''}"
  ].map(c=>'"'+c.replace(/"/g,'`"')+'"').join(';');
  const out=await new Promise(res=>execFile('powershell.exe',
   ['-NoProfile','-ExecutionPolicy','Bypass','-Command',ps],
   {windowsHide:true,timeout:20000},(e,so)=>res(so||'')));
  String(out).split(/\r?\n/).forEach(line=>{const v=_fpClean(line);if(v)parts.push(v)});
 }
 if(parts.length<2){
  source='install';
  try{
   const f=path.join(app.getPath('userData'),'machine-id.txt');
   let mid='';try{mid=fs.readFileSync(f,'utf8').trim()}catch(e){}
   if(!mid){mid=crypto.randomUUID();fs.writeFileSync(f,mid)}
   parts.push(mid);
  }catch(e){parts.push(osm.hostname()+'|'+osm.platform()+'|'+osm.arch())}
 }
 const fingerprint=crypto.createHash('sha256')
  .update('dscj-machine-v1|'+parts.join('|')).digest('hex');
 ctx._machineFpCache={fingerprint,short:fingerprint.slice(0,8).toUpperCase(),
  source,deviceName:osm.hostname(),platform:process.platform};
 return ctx._machineFpCache;
}
ipcMain.handle('dscj-machine-fingerprint', async () => {
 try{return await machineFingerprint()}
 catch(e){return{fingerprint:'',short:'',source:'error',error:String(e&&e.message||e)}}
});

// ---- 安装包完整性校验(89-90附带): 已知包钉 SHA256, 官网最新包验 Authenticode 签名+发布者,
// 校验不过绝不启动。非 Windows 无签名校验手段时拒绝运行下载的 exe(本系统目标 Windows)。 ----
function sha256FileSync(file) {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
function verifyAuthenticode(file, publishers) {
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
          return resolve({ ok: false, msg: '安装包数字签名校验不通过（' + (status || '无签名') + '），已拒绝运行，防下载被篡改' });
        if (publishers && publishers.length &&
            !publishers.some(p => subject.toLowerCase().includes(String(p).toLowerCase())))
          return resolve({ ok: false, msg: '安装包签名发布者不对（' + subject + '），已拒绝运行' });
        resolve({ ok: true, signer: subject });
      });
  });
}
async function verifyInstaller(file, opts) {
  opts = opts || {};
  try {
    if (opts.sha256) {
      const got = sha256FileSync(file);
      if (got !== String(opts.sha256).toLowerCase())
        return { ok: false, msg: '安装包哈希校验不通过，已拒绝运行（文件可能损坏或被篡改）' };
      return { ok: true, sha256: got };
    }
    return verifyAuthenticode(file, opts.publishers);
  } catch (e) { return { ok: false, msg: '安装包校验失败：' + String(e && e.message || e) }; }
}
// ---- 离线万能打印机驱动包: Windows内置驱动一键预装(Generic/Text, IPP, XPS), 不用下载 ----
ipcMain.handle('dscj-soft-install', async (event, key) => {
  const fs2 = require('fs'); const path2 = require('path');
  const { spawn } = require('child_process');
  const local = { '7zip': { file: '7-Zip安装包.exe',
    sha256: '9b697f65ecc2d9b0152f5ee96d72dde522a7827690349d9307935dacf40f42ec' } };
  const remote = {
    wechat: { url: 'https://dldir1.qq.com/weixin/Windows/WeChatSetup.exe',
      hosts: ['qq.com'], publishers: ['Tencent'] },
    chrome: { url: 'https://dl.google.com/chrome/install/latest/chrome_installer.exe',
      hosts: ['google.com'], publishers: ['Google'] },
    wps: { url: 'https://official-package.wpscdn.cn/wps/download/WPS_Setup.exe',
      hosts: ['wpscdn.cn', 'wps.cn', 'kingsoft.com'], publishers: ['Kingsoft', 'WPS'] }
  };
  key = String(key || '');
  if (Object.prototype.hasOwnProperty.call(local, key)) {
    const cand = [path2.join(ctx.appDir, 'drivers', 'soft', local[key].file),
      path2.join(process.resourcesPath || '', 'app', 'drivers', 'soft', local[key].file)];
    const exe = cand.find(c => { try { return fs2.existsSync(c); } catch (e) { return false; } });
    if (!exe) return { ok: false, msg: '内置安装包不在包里' };
    const v = await verifyInstaller(exe, { sha256: local[key].sha256 });
    if (!v.ok) return v;
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- exe为白名单固定文件且已验SHA256,shell:false
    try { spawn(exe, [], { detached: true, stdio: 'ignore' , shell: false}).unref(); } catch (e) { return { ok: false, msg: e.message }; }
    return { ok: true, msg: '安装包哈希校验通过，已打开安装包，按提示装完即可' };
  }
  if (!Object.prototype.hasOwnProperty.call(remote, key)) return { ok: false, msg: '未知软件' };
  const https = require('https');
  const dest = path2.join(app.getPath('temp'), 'dscj-soft-' + key + '.exe');
  const hostOk = (u) => {
    try { const x = new URL(u);
      return x.protocol === 'https:' && remote[key].hosts.some(h =>
        x.hostname === h || x.hostname.endsWith('.' + h)); }
    catch (e) { return false; }
  };
  const download = (url, hops) => new Promise((resolve, reject) => {
    if (hops > 5) return reject(new Error('跳转太多'));
    if (!hostOk(url)) return reject(new Error('下载地址不在官方域名白名单，已拒绝'));
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        let next; try { next = new URL(res.headers.location, url).toString(); }
        catch (e) { return reject(new Error('下载跳转地址不对')); }
        return resolve(download(next, hops + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('官网下载失败 ' + res.statusCode)); }
      const out = fs2.createWriteStream(dest);
      res.pipe(out); out.on('finish', () => out.close(() => resolve(dest)));
      out.on('error', reject);
    }).on('error', reject);
  });
  try {
    await download(remote[key].url, 0);
    const v = await verifyInstaller(dest, { publishers: remote[key].publishers });
    if (!v.ok) { try { fs2.unlinkSync(dest); } catch (e) {} return v; }
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- dest为白名单官网下载且已验签名发布者,shell:false
    spawn(dest, [], { detached: true, stdio: 'ignore' , shell: false}).unref();
    return { ok: true, msg: '官网安装包下载完，数字签名校验通过（' + (v.signer || '') + '），已自动打开安装' };
  } catch (e) { return { ok: false, msg: '下载失败：' + e.message + '，检查网络再试' }; }
});
ipcMain.handle('dscj-capture', async () => {
  try {
    const { desktopCapturer, screen } = require('electron');
    const d = screen.getPrimaryDisplay();
    const sources = await desktopCapturer.getSources({ types: ['screen'],
      thumbnailSize: { width: Math.round(d.size.width * d.scaleFactor), height: Math.round(d.size.height * d.scaleFactor) } });
    if (!sources.length) return { ok: false, msg: '没拿到屏幕' };
    return { ok: true, dataUrl: sources[0].thumbnail.toDataURL() };
  } catch (e) { return { ok: false, msg: String(e && e.message || e) }; }
});

// ---- 截图管理：保存到图片/点食成金截图，可列表/删除/打开文件夹 ----
function shotDir() {
  const path2 = require('path');
  let base = '';
  try { base = app.getPath('pictures'); } catch (e) { base = app.getPath('userData'); }
  return path2.join(base, '点食成金截图');
}
function shotSafeName(name) {
  const path2 = require('path');
  const base = path2.basename(String(name || ''));
  return /^点食成金截图-[\w-]+\.png$/.test(base) ? base : '';
}
ipcMain.handle('dscj-shot-save', async (e, dataUrl, name) => {
  try {
    const fs2 = require('fs'); const path2 = require('path');
    const safe = shotSafeName(name);
    if (!safe) return { ok: false, msg: '文件名不对' };
    /* T640 上限 8MB + PNG 魔数 + base64 严格校验, 超限明确拒绝不落盘 */
    if (typeof dataUrl !== 'string' || dataUrl.length > 11 * 1024 * 1024)
      return { ok: false, msg: '截图太大了，已拒绝保存' };
    const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!m) return { ok: false, msg: '图片数据不对' };
    const buf = Buffer.from(m[1], 'base64');
    if (!buf.length || buf.length > 8 * 1024 * 1024)
      return { ok: false, msg: '截图太大了，已拒绝保存' };
    if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47))
      return { ok: false, msg: '图片数据不对（不是PNG）' };
    const dir = shotDir();
    fs2.mkdirSync(dir, { recursive: true });
    const file = path2.join(dir, safe);
    fs2.writeFileSync(file, buf);
    return { ok: true, name: safe, path: file, dir };
  } catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});
ipcMain.handle('dscj-shot-list', async () => {
  try {
    const fs2 = require('fs'); const path2 = require('path');
    const dir = shotDir();
    if (!fs2.existsSync(dir)) return { ok: true, dir, items: [] };
    const items = fs2.readdirSync(dir)
      .filter(n => shotSafeName(n))
      .map(n => {
        const st = fs2.statSync(path2.join(dir, n));
        let thumb = '';
        try {
          if (st.size <= 8 * 1024 * 1024)
            thumb = 'data:image/png;base64,' + fs2.readFileSync(path2.join(dir, n)).toString('base64');
        } catch (err) {}
        return { name: n, size: st.size, mtime: st.mtimeMs, dataUrl: thumb };
      })
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, 60);
    return { ok: true, dir, items };
  } catch (err) { return { ok: false, msg: String(err && err.message || err), items: [] }; }
});
ipcMain.handle('dscj-shot-delete', async (e, name) => {
  try {
    const fs2 = require('fs'); const path2 = require('path');
    const safe = shotSafeName(name);
    if (!safe) return { ok: false, msg: '文件名不对' };
    const file = path2.join(shotDir(), safe);
    if (fs2.existsSync(file)) fs2.unlinkSync(file);
    return { ok: true, name: safe };
  } catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});
ipcMain.handle('dscj-shot-open-folder', async () => {
  try {
    const fs2 = require('fs');
    const dir = shotDir();
    fs2.mkdirSync(dir, { recursive: true });
    const err = await shell.openPath(dir);
    return err ? { ok: false, msg: err, dir } : { ok: true, dir };
  } catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});

// ---- G 远程维护：多屏整桌面截图 + 显示媒体 handler + SendInput 控制 + 紧急热键 ----
ctx._shareSourceId = '';
ipcMain.handle('dscj-capture-all', async () => {
  try {
    const { desktopCapturer, screen } = require('electron');
    const ds = screen.getAllDisplays(), prim = screen.getPrimaryDisplay();
    const maxW = Math.max(...ds.map(d => Math.round(d.size.width * d.scaleFactor)), 1600);
    const maxH = Math.max(...ds.map(d => Math.round(d.size.height * d.scaleFactor)), 900);
    const sources = await desktopCapturer.getSources({ types: ['screen'],
      thumbnailSize: { width: Math.min(maxW, 2560), height: Math.min(maxH, 1440) } });
    if (!sources.length) return { ok: false, msg: '没拿到屏幕' };
    return { ok: true, displays: ds.map((d, i) => {
      const src = sources.find(s => String(s.display_id) === String(d.id)) || sources[i] || sources[0];
      return { id: String(d.id), primary: d.id === prim.id, bounds: d.bounds,
        scaleFactor: d.scaleFactor, sourceId: src ? src.id : '',
        dataUrl: src ? src.thumbnail.toDataURL() : '' };
    }) };
  } catch (e) { return { ok: false, msg: String(e && e.message || e) }; }
});
ipcMain.handle('dscj-share-source', async (e, id) => {
  if (typeof id !== 'string' || id.length > 128) return { ok: false, error: 'bad_params' };
  ctx._shareSourceId = id; return true;
});
try {
  const { session, desktopCapturer } = require('electron');
  if (session.defaultSession.setDisplayMediaRequestHandler) {
    session.defaultSession.setDisplayMediaRequestHandler((req, cb) => {
      desktopCapturer.getSources({ types: ['screen'] }).then(s => {
        const pick = s.find(x => x.id === ctx._shareSourceId) || s[0];
        cb(pick ? { video: pick } : {});
      }).catch(() => cb({}));
    });
  }
} catch (e) { /* 老 Electron 无此 API，渲染层走截图流 */ }
try {
  const { globalShortcut } = require('electron');
  app.whenReady().then(() => {
    try {
      globalShortcut.register('Control+Alt+End', () => {
        BrowserWindow.getAllWindows().forEach(w => {
          try { w.webContents.send('dscj-remote-emergency'); } catch (e) {}
        });
      });
    } catch (e) {}
  });
  app.on('will-quit', () => { try { globalShortcut.unregisterAll(); } catch (e) {} });
} catch (e) {}
// 控制注入：常驻 PowerShell + Win32 SendInput，stdin 逐行 JSON；会话结束即杀。
// 普通权限控不了管理员窗口/UAC（系统保护，不绕过、不提权、不装服务）。
Object.assign(ctx, { paySecretFromDb, paySignMain, payParamsOk, _fpClean, machineFingerprint, sha256FileSync, verifyAuthenticode, verifyInstaller, shotDir, shotSafeName });
paySecretFromDb = function (...a) { return ctx.paySecretFromDb(...a); };
paySignMain = function (...a) { return ctx.paySignMain(...a); };
payParamsOk = function (...a) { return ctx.payParamsOk(...a); };
_fpClean = function (...a) { return ctx._fpClean(...a); };
machineFingerprint = function (...a) { return ctx.machineFingerprint(...a); };
sha256FileSync = function (...a) { return ctx.sha256FileSync(...a); };
verifyAuthenticode = function (...a) { return ctx.verifyAuthenticode(...a); };
verifyInstaller = function (...a) { return ctx.verifyInstaller(...a); };
shotDir = function (...a) { return ctx.shotDir(...a); };
shotSafeName = function (...a) { return ctx.shotSafeName(...a); };
};
