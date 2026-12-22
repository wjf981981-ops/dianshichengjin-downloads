'use strict';
/* split-deep: 原 main.js 第2134-2524行逐字切分 (支付签名/工具助手/系统信息/软件安装/截图)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101590(__fsL101589){
__fsL101589.paySecretFromDb=function paySecretFromDb() {
  const db = __fsL101589.ctx.gotSingleLock ? __fsL101589.getDb() : null;
  if (!db) return null;
  for (__fsL101589.key of ['pcpos_v1', 'pcpos_test_v1']) {
    try {
      const l = db.load(__fsL101589.key);
      if (!l || !l.payload) continue;
      const obj = JSON.parse(l.payload);
      const c = obj && obj.payCfg;
      if (c && c.secret && c.secret !== __fsL101589.ctx.DSCJ_SECRET_SENTINEL)
        return { secret: String(c.secret), signType: c.signType || 'md5',
          enabled: !!c.enabled, mchId: String(c.mchId || '') };
    } catch (e) {}
  }
  return null;
};
}
function __fsc101591(__fsL101589){
__fsL101589.paySignMain=function paySignMain(params, secret) {
  const keys = Object.keys(params || {}).filter(k =>
    k !== 'sign' && params[k] !== '' && params[k] !== undefined && params[k] !== null).sort();
  const str = keys.map(k => k + '=' + params[k]).join('&') + '&key=' + secret;
  return require('crypto').createHash('md5').update(str, 'utf8').digest('hex').toUpperCase();
};
__fsL101589.payParamsOk=function payParamsOk(params) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) return false;
  const keys = Object.keys(params);
  if (keys.length > 64) return false;
  return keys.every(k => k.length <= 64 &&
    ['string', 'number'].includes(typeof params[k]) && String(params[k]).length <= 2048);
};
}
function __fsc101592(__fsL101589){
__fsL101589._fpClean=function _fpClean(v){v=String(v||'').trim();
 if(!v||v.length<4)return '';
 if(/to be filled|default string|oem|none|null|unknown|0123456789|system serial/i.test(v))return '';
 return v};
__fsL101589.machineFingerprint=async function machineFingerprint(){
 if(__fsL101589.ctx._machineFpCache)return __fsL101589.ctx._machineFpCache;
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
  const out=await new Promise(res=>__fsL101589.execFile('powershell.exe',
   ['-NoProfile','-ExecutionPolicy','Bypass','-Command',ps],
   {windowsHide:true,timeout:20000},(e,so)=>res(so||'')));
  String(out).split(/\r?\n/).forEach(line=>{const v=__fsL101589._fpClean(line);if(v)parts.push(v)});
 }
 if(parts.length<2){
  source='install';
  try{
   const f=__fsL101589.path.join(__fsL101589.app.getPath('userData'),'machine-id.txt');
   let mid='';try{mid=__fsL101589.fs.readFileSync(f,'utf8').trim()}catch(e){}
   if(!mid){mid=crypto.randomUUID();__fsL101589.fs.writeFileSync(f,mid)}
   parts.push(mid);
  }catch(e){parts.push(osm.hostname()+'|'+osm.platform()+'|'+osm.arch())}
 }
 const fingerprint=crypto.createHash('sha256')
  .update('dscj-machine-v1|'+parts.join('|')).digest('hex');
 __fsL101589.ctx._machineFpCache={fingerprint,short:fingerprint.slice(0,8).toUpperCase(),
  source,deviceName:osm.hostname(),platform:process.platform};
 return __fsL101589.ctx._machineFpCache;
};
__fsL101589.sha256FileSync=function sha256FileSync(file) {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(__fsL101589.fs.readFileSync(file)).digest('hex');
};
}
function __fsc101593(__fsL101589){
__fsL101589.verifyAuthenticode=function verifyAuthenticode(file, publishers) {
  return new Promise((resolve) => {
    if (process.platform !== 'win32')
      return resolve({ ok: false, msg: '当前系统无法校验安装包数字签名，已拒绝运行下载的安装包' });
    const ps = "$s=Get-AuthenticodeSignature -LiteralPath $env:DSCJ_EXE;" +
      "Write-Output $s.Status;" +
      "if($s.SignerCertificate){Write-Output $s.SignerCertificate.Subject}";
    __fsL101589.execFile('powershell.exe', ['-NoProfile', '-Command', ps],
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
};
}
function __fsc101594(__fsL101589){
__fsL101589.verifyInstaller=async function verifyInstaller(file, opts) {
  opts = opts || {};
  try {
    if (opts.sha256) {
      const got = __fsL101589.sha256FileSync(file);
      if (got !== String(opts.sha256).toLowerCase())
        return { ok: false, msg: '安装包哈希校验不通过，已拒绝运行（文件可能损坏或被篡改）' };
      return { ok: true, sha256: got };
    }
    return __fsL101589.verifyAuthenticode(file, opts.publishers);
  } catch (e) { return { ok: false, msg: '安装包校验失败：' + String(e && e.message || e) }; }
};
__fsL101589.shotDir=function shotDir() {
  const path2 = require('path');
  let base = '';
  try { base = __fsL101589.app.getPath('pictures'); } catch (e) { base = __fsL101589.app.getPath('userData'); }
  return path2.join(base, '点食成金截图');
};
__fsL101589.shotSafeName=function shotSafeName(name) {
  const path2 = require('path');
  const base = path2.basename(String(name || ''));
  return /^点食成金截图-[\w-]+\.png$/.test(base) ? base : '';
};
}
async function __fsc101597(__fsL101589){
__fsL101589.fs2=(require('fs'));
__fsL101589.path2=(require('path'));
({spawn:__fsL101589.spawn}=(require('child_process')));
__fsL101589.local=({ '7zip': { file: '7-Zip安装包.exe',
    sha256: '9b697f65ecc2d9b0152f5ee96d72dde522a7827690349d9307935dacf40f42ec' } });
__fsL101589.remote=({
    wechat: { url: 'https://dldir1.qq.com/weixin/Windows/WeChatSetup.exe',
      hosts: ['qq.com'], publishers: ['Tencent'] },
    chrome: { url: 'https://dl.google.com/chrome/install/latest/chrome_installer.exe',
      hosts: ['google.com'], publishers: ['Google'] },
    wps: { url: 'https://official-package.wpscdn.cn/wps/download/WPS_Setup.exe',
      hosts: ['wpscdn.cn', 'wps.cn', 'kingsoft.com'], publishers: ['Kingsoft', 'WPS'] }
  });
__fsL101589.key = String(__fsL101589.key || '');
if (Object.prototype.hasOwnProperty.call(__fsL101589.local, __fsL101589.key)) {
    const cand = [__fsL101589.path2.join(__fsL101589.__up.ctx.appDir, 'drivers', 'soft', __fsL101589.local[__fsL101589.key].file),
      __fsL101589.path2.join(process.resourcesPath || '', 'app', 'drivers', 'soft', __fsL101589.local[__fsL101589.key].file)];
    const exe = cand.find(c => { try { return __fsL101589.fs2.existsSync(c); } catch (e) { return false; } });
    if (!exe) return {__r:1,v:({ ok: false, msg: '内置安装包不在包里' })};
    const v = await __fsL101589.__up.verifyInstaller(exe, { sha256: __fsL101589.local[__fsL101589.key].sha256 });
    if (!v.ok) return {__r:1,v:(v)};
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- exe为白名单固定文件且已验SHA256,shell:false
    try { __fsL101589.spawn(exe, [], { detached: true, stdio: 'ignore' , shell: false}).unref(); } catch (e) { return {__r:1,v:({ ok: false, msg: e.message })}; }
    return {__r:1,v:({ ok: true, msg: '安装包哈希校验通过，已打开安装包，按提示装完即可' })};
  }
if (!Object.prototype.hasOwnProperty.call(__fsL101589.remote, __fsL101589.key)) return {__r:1,v:({ ok: false, msg: '未知软件' })};
__fsL101589.https=(require('https'));
__fsL101589.dest=(__fsL101589.path2.join(__fsL101589.__up.app.getPath('temp'), 'dscj-soft-' + __fsL101589.key + '.exe'));
__fsL101589.hostOk=((u) => {
    try { const x = new URL(u);
      return x.protocol === 'https:' && __fsL101589.remote[__fsL101589.key].hosts.some(h =>
        x.hostname === h || x.hostname.endsWith('.' + h)); }
    catch (e) { return false; }
  });
}
async function __fsc101598(__fsL101589){
__fsL101589.download=((url, hops) => new Promise((resolve, reject) => {
    if (hops > 5) return reject(new Error('跳转太多'));
    if (!__fsL101589.hostOk(url)) return reject(new Error('下载地址不在官方域名白名单，已拒绝'));
    __fsL101589.https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        let next; try { next = new URL(res.headers.location, url).toString(); }
        catch (e) { return reject(new Error('下载跳转地址不对')); }
        return resolve(__fsL101589.download(next, hops + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('官网下载失败 ' + res.statusCode)); }
      const out = __fsL101589.fs2.createWriteStream(__fsL101589.dest);
      res.pipe(out); out.on('finish', () => out.close(() => resolve(__fsL101589.dest)));
      out.on('error', reject);
    }).on('error', reject);
  }));
try {
    await __fsL101589.download(__fsL101589.remote[__fsL101589.key].url, 0);
    const v = await __fsL101589.__up.verifyInstaller(__fsL101589.dest, { publishers: __fsL101589.remote[__fsL101589.key].publishers });
    if (!v.ok) { try { __fsL101589.fs2.unlinkSync(__fsL101589.dest); } catch (e) {} return {__r:1,v:(v)}; }
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- dest为白名单官网下载且已验签名发布者,shell:false
    __fsL101589.spawn(__fsL101589.dest, [], { detached: true, stdio: 'ignore' , shell: false}).unref();
    return {__r:1,v:({ ok: true, msg: '官网安装包下载完，数字签名校验通过（' + (v.signer || '') + '），已自动打开安装' })};
  } catch (e) { return {__r:1,v:({ ok: false, msg: '下载失败：' + e.message + '，检查网络再试' })}; }
}
async function __fsd101596(Lup,__this,__args,event,key){var __fsL101589={__up:Lup,__this:__this,__args:__args};__fsL101589.event=event;__fsL101589.key=key;var __hs=[__fsc101597,__fsc101598];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101589);if(__o&&__o.__r)return __o.v}}
function __fsp101595(__fsL101589){return (async (event,key)=>__fsd101596(__fsL101589,__fsL101589.__this,__fsL101589.__args,event,key))}
async function __fsc101601(__fsL101589){
__fsL101589.fs2=(require('fs'));
__fsL101589.path2=(require('path'));
__fsL101589.safe=(__fsL101589.__up.shotSafeName(__fsL101589.name));
if (!__fsL101589.safe) return {__r:1,v:({ ok: false, msg: '文件名不对' })};
if (typeof __fsL101589.dataUrl !== 'string' || __fsL101589.dataUrl.length > 11 * 1024 * 1024)
      return {__r:1,v:({ ok: false, msg: '截图太大了，已拒绝保存' })};
__fsL101589.m=(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(__fsL101589.dataUrl));
if (!__fsL101589.m) return {__r:1,v:({ ok: false, msg: '图片数据不对' })};
__fsL101589.buf=(Buffer.from(__fsL101589.m[1], 'base64'));
if (!__fsL101589.buf.length || __fsL101589.buf.length > 8 * 1024 * 1024)
      return {__r:1,v:({ ok: false, msg: '截图太大了，已拒绝保存' })};
if (!(__fsL101589.buf[0] === 0x89 && __fsL101589.buf[1] === 0x50 && __fsL101589.buf[2] === 0x4e && __fsL101589.buf[3] === 0x47))
      return {__r:1,v:({ ok: false, msg: '图片数据不对（不是PNG）' })};
__fsL101589.dir=(__fsL101589.__up.shotDir());
__fsL101589.fs2.mkdirSync(__fsL101589.dir, { recursive: true });
__fsL101589.file=(__fsL101589.path2.join(__fsL101589.dir, __fsL101589.safe));
__fsL101589.fs2.writeFileSync(__fsL101589.file, __fsL101589.buf);
return {__r:1,v:({ ok: true, name: __fsL101589.safe, path: __fsL101589.file, dir:__fsL101589.dir })};
}
async function __fsc101604(__fsL101589){
return {__r:1,v:({ ok: false, msg: String(__fsL101589.err && __fsL101589.err.message || __fsL101589.err) })};
}
async function __fsc101606(__fsL101589){
try{var __fso101602=await __fsc101601(__fsL101589);if(__fso101602&&(__fso101602.__r||__fso101602.__b||__fso101602.__c))return __fso101602;}catch(__fse101603){__fsL101589.err=__fse101603;var __fso101605=await __fsc101604(__fsL101589);if(__fso101605&&(__fso101605.__r||__fso101605.__b||__fso101605.__c))return __fso101605;}
}
async function __fsd101600(Lup,__this,__args,e,dataUrl,name){var __fsL101589={__up:Lup,__this:__this,__args:__args};__fsL101589.e=e;__fsL101589.dataUrl=dataUrl;__fsL101589.name=name;var __hs=[__fsc101606];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101589);if(__o&&__o.__r)return __o.v}}
function __fsp101599(__fsL101589){return (async (e,dataUrl,name)=>__fsd101600(__fsL101589,__fsL101589.__this,__fsL101589.__args,e,dataUrl,name))}
function __paySignHandler(__fsL101589){return async (event, params) => {
  if (!__fsL101589.payParamsOk(params)) return { ok: false, error: 'bad_params' };
  if (__fsL101589.ctx.DSCJ_DB_BLOCKED) return { ok: false, blocked: true, error: __fsL101589.ctx.DSCJ_DB_BLOCKED };
  const cfg = __fsL101589.paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (cfg.signType !== 'md5') return { ok: false, error: 'sign_type_not_md5' };
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' };
  return { ok: true, sign: __fsL101589.paySignMain(params, cfg.secret) };
}}
function __payVerifyHandler(__fsL101589){return async (event, params) => {
  if (!__fsL101589.payParamsOk(params)) return { ok: false, error: 'bad_params' };
  const cfg = __fsL101589.paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' };
  if (cfg.signType !== 'md5' || !params.sign) return { ok: true, verified: false, reason: 'no_sign' };
  const expect = __fsL101589.paySignMain(params, cfg.secret);
  const got = String(params.sign).toUpperCase();
  const verified = got.length === expect.length &&
    require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(expect));
  return { ok: true, verified };
}}
function __payConfigStatusHandler(__fsL101589){return async () => {
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' }; // V06-491: 配置状态不向未验真会话披露
  const cfg = __fsL101589.paySecretFromDb();
  return { ok: true, configured: !!cfg, enabled: !!(cfg && cfg.enabled),
    signType: cfg ? cfg.signType : '', hasSecret: !!cfg };
}}
function __fsc101607(__fsL101589){
({BrowserWindow:__fsL101589.BrowserWindow,app:__fsL101589.app,dialog:__fsL101589.dialog,execFile:__fsL101589.execFile,fs:__fsL101589.fs,ipcMain:__fsL101589.ipcMain,path:__fsL101589.path,shell:__fsL101589.shell}=(__fsL101589.ctx));
__fsL101589.diskFreeBytes=((...a) => __fsL101589.ctx.diskFreeBytes(...a));
__fsL101589.diskTotalBytes=((...a) => __fsL101589.ctx.diskTotalBytes(...a));
__fsL101589.getDb=((...a) => __fsL101589.ctx.getDb(...a));
__fsL101589.ipcMain.handle('dscj-pay-sign', __paySignHandler(__fsL101589));
__fsL101589.ipcMain.handle('dscj-pay-verify', __payVerifyHandler(__fsL101589));
__fsL101589.ipcMain.handle('dscj-pay-config-status', __payConfigStatusHandler(__fsL101589));
__fsL101589.__dscjTmp2190=(require('../../tools-agent/tools-agent'));
__fsL101589.ctx.createToolsAgent = __fsL101589.__dscjTmp2190.createToolsAgent;
}
function __fsc101608(__fsL101589){
__fsL101589.ctx.toolsAgent = __fsL101589.ctx.createToolsAgent({ app:__fsL101589.app, shell:__fsL101589.shell, dialog:__fsL101589.dialog, BrowserWindow:__fsL101589.BrowserWindow,
  getWindow: () => __fsL101589.BrowserWindow.getAllWindows()[0] || null,
  onDianbaoOrder: (rec) => {
    const win = __fsL101589.BrowserWindow.getAllWindows()[0];
    if (win && !win.isDestroyed()) {
      try { win.webContents.send('dscj-dianbao-order', rec); } catch (e) {}
      const js = '(() => { try { if (typeof window.__dianbaoOrder === "function")'
        + ' window.__dianbaoOrder(' + JSON.stringify(rec) + '); } catch (e) {} })()';
      win.webContents.executeJavaScript(js).catch(() => {});
    }
  } });
__fsL101589.ipcMain.handle('dscj-tool', async (event, action, params) => __fsL101589.ctx.toolsAgent.dispatch(action, params));
__fsL101589.ipcMain.handle('dscj-tool-status', async () => __fsL101589.ctx.toolsAgent.status());
}
function __fsc101609(__fsL101589){
__fsL101589.ipcMain.handle('dscj-tool-open', async (event, name, arg) => {
  if (name === 'browser') return __fsL101589.ctx.toolsAgent.dispatch('launch', { app: 'chrome', arg });
  if (name === 'ime') return __fsL101589.ctx.toolsAgent.dispatch('ime', { action: 'weasel' });
  if (name === 'zip-extract') return __fsL101589.ctx.toolsAgent.dispatch('zip', { action: 'extract' });
  if (name === 'zip-list') return __fsL101589.ctx.toolsAgent.dispatch('zip', { action: 'list' });
  if (name === 'sunlogin' || name === 'kugou' || name === 'wechat' || name === 'chrome')
    return __fsL101589.ctx.toolsAgent.dispatch('launch', { app: name, arg });
  return { ok: false, msg: '未知工具' };
});
if (__fsL101589.ctx.gotSingleLock) __fsL101589.app.whenReady().then(() => { try { __fsL101589.ctx.toolsAgent.startHttp(18081); } catch (e) {} });
}
function __fsc101610(__fsL101589){
__fsL101589.ipcMain.handle('dscj-sysinfo', async () => {
  const osm = require('os');
  const cpus = osm.cpus() || [];
  const drives = [];
  for (__fsL101589.i=(67); __fsL101589.i <= 90; __fsL101589.i++) {
    const d = String.fromCharCode(__fsL101589.i) + ':\\';
    try {
      if (!__fsL101589.fs.existsSync(d)) continue;
      const fb = __fsL101589.diskFreeBytes(d), tb = __fsL101589.diskTotalBytes(d); // W015 兼容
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
__fsL101589.ctx._machineFpCache = null;
__fsL101589.ipcMain.handle('dscj-machine-fingerprint', async () => {
 try{return await __fsL101589.machineFingerprint()}
 catch(e){return{fingerprint:'',short:'',source:'error',error:String(e&&e.message||e)}}
});
void((__fsL101589.ipcMain).handle(('dscj-soft-install'),__fsp101595(__fsL101589)));
__fsL101589.ipcMain.handle('dscj-capture', async () => {
  try {
    const { desktopCapturer, screen } = require('electron');
    const d = screen.getPrimaryDisplay();
    const sources = await desktopCapturer.getSources({ types: ['screen'],
      thumbnailSize: { width: Math.round(d.size.width * d.scaleFactor), height: Math.round(d.size.height * d.scaleFactor) } });
    if (!sources.length) return { ok: false, msg: '没拿到屏幕' };
    return { ok: true, dataUrl: sources[0].thumbnail.toDataURL() };
  } catch (e) { return { ok: false, msg: String(e && e.message || e) }; }
});
void((__fsL101589.ipcMain).handle(('dscj-shot-save'),__fsp101599(__fsL101589)));
}
function __fsc101611(__fsL101589){
__fsL101589.ipcMain.handle('dscj-shot-list', async () => {
  try {
    const fs2 = require('fs'); const path2 = require('path');
    const dir = __fsL101589.shotDir();
    if (!fs2.existsSync(dir)) return { ok: true, dir, items: [] };
    const items = fs2.readdirSync(dir)
      .filter(n => __fsL101589.shotSafeName(n))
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
__fsL101589.ipcMain.handle('dscj-shot-delete', async (e, name) => {
  try {
    const fs2 = require('fs'); const path2 = require('path');
    const safe = __fsL101589.shotSafeName(name);
    if (!safe) return { ok: false, msg: '文件名不对' };
    const file = path2.join(__fsL101589.shotDir(), safe);
    if (fs2.existsSync(file)) fs2.unlinkSync(file);
    return { ok: true, name: safe };
  } catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});
}
function __fsc101612(__fsL101589){
__fsL101589.ipcMain.handle('dscj-shot-open-folder', async () => {
  try {
    const fs2 = require('fs');
    const dir = __fsL101589.shotDir();
    fs2.mkdirSync(dir, { recursive: true });
    const err = await __fsL101589.shell.openPath(dir);
    return err ? { ok: false, msg: err, dir } : { ok: true, dir };
  } catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});
__fsL101589.ctx._shareSourceId = '';
__fsL101589.ipcMain.handle('dscj-capture-all', async () => {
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
__fsL101589.ipcMain.handle('dscj-share-source', async (e, id) => {
  if (typeof id !== 'string' || id.length > 128) return { ok: false, error: 'bad_params' };
  __fsL101589.ctx._shareSourceId = id; return true;
});
}
function __fsc101613(__fsL101589){
try {
  const { session, desktopCapturer } = require('electron');
  if (session.defaultSession.setDisplayMediaRequestHandler) {
    session.defaultSession.setDisplayMediaRequestHandler((req, cb) => {
      desktopCapturer.getSources({ types: ['screen'] }).then(s => {
        const pick = s.find(x => x.id === __fsL101589.ctx._shareSourceId) || s[0];
        cb(pick ? { video: pick } : {});
      }).catch(() => cb({}));
    });
  }
} catch (e) { /* 老 Electron 无此 API，渲染层走截图流 */ }
try {
  const { globalShortcut } = require('electron');
  __fsL101589.app.whenReady().then(() => {
    try {
      globalShortcut.register('Control+Alt+End', () => {
        __fsL101589.BrowserWindow.getAllWindows().forEach(w => {
          try { w.webContents.send('dscj-remote-emergency'); } catch (e) {}
        });
      });
    } catch (e) {}
  });
  __fsL101589.app.on('will-quit', () => { try { globalShortcut.unregisterAll(); } catch (e) {} });
} catch (e) {}
Object.assign(__fsL101589.ctx, { paySecretFromDb:__fsL101589.paySecretFromDb, paySignMain:__fsL101589.paySignMain, payParamsOk:__fsL101589.payParamsOk, _fpClean:__fsL101589._fpClean, machineFingerprint:__fsL101589.machineFingerprint, sha256FileSync:__fsL101589.sha256FileSync, verifyAuthenticode:__fsL101589.verifyAuthenticode, verifyInstaller:__fsL101589.verifyInstaller, shotDir:__fsL101589.shotDir, shotSafeName:__fsL101589.shotSafeName });
__fsL101589.paySecretFromDb = function (...a) { return __fsL101589.ctx.paySecretFromDb(...a); };
__fsL101589.paySignMain = function (...a) { return __fsL101589.ctx.paySignMain(...a); };
__fsL101589.payParamsOk = function (...a) { return __fsL101589.ctx.payParamsOk(...a); };
__fsL101589._fpClean = function (...a) { return __fsL101589.ctx._fpClean(...a); };
__fsL101589.machineFingerprint = function (...a) { return __fsL101589.ctx.machineFingerprint(...a); };
__fsL101589.sha256FileSync = function (...a) { return __fsL101589.ctx.sha256FileSync(...a); };
__fsL101589.verifyAuthenticode = function (...a) { return __fsL101589.ctx.verifyAuthenticode(...a); };
__fsL101589.verifyInstaller = function (...a) { return __fsL101589.ctx.verifyInstaller(...a); };
__fsL101589.shotDir = function (...a) { return __fsL101589.ctx.shotDir(...a); };
__fsL101589.shotSafeName = function (...a) { return __fsL101589.ctx.shotSafeName(...a); };
}
module.exports = function register(ctx){var __fsL101589={__this:this,__args:arguments};__fsL101589.ctx=ctx;var __hs=[__fsc101590,__fsc101591,__fsc101592,__fsc101593,__fsc101594,__fsc101607,__fsc101608,__fsc101609,__fsc101610,__fsc101611,__fsc101612,__fsc101613];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101589);if(__o&&__o.__r)return __o.v}};
