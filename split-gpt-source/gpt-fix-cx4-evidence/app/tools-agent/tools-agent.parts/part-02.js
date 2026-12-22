function __fsc101122(__fsL101097){
__fsL101097.server.on('error', (e) => {
      /* T704 端口被占不静默失效: 记状态+退避重试(1s/3s/5s…上限60s),
         端口释放后自动恢复; status/toolHttpStatus 可查, 不必重启应用 */
      __fsL101097.__up.httpServer = null;
      if (!__fsL101097.__up.httpWantedPort) return; // 已关停不重试
      __fsL101097.__up.httpState = { listening: false, port: __fsL101097.__up.httpWantedPort,
        error: '工具接口端口 ' + __fsL101097.__up.httpWantedPort + ' 启动失败：' + (e && e.message || e) +
          '（可能被占用，释放后会自动重试，也可手动重启工具接口）',
        retries: __fsL101097.__up.httpState.retries + 1 };
      const delay = Math.min(60000, [1000, 3000, 5000, 10000, 30000][Math.min(4, __fsL101097.__up.httpState.retries - 1)] || 60000);
      __fsL101097.__up.httpRetryTimer = setTimeout(() => { __fsL101097.__up.httpRetryTimer = null; __fsL101097.__up.startHttp(__fsL101097.__up.httpWantedPort); }, delay);
      if (__fsL101097.__up.httpRetryTimer.unref) __fsL101097.__up.httpRetryTimer.unref();
    });
__fsL101097.server.listen(__fsL101097.__up.httpWantedPort, '127.0.0.1', () => {
      __fsL101097.__up.httpServer = __fsL101097.server;
      __fsL101097.__up.httpState = { listening: true, port: __fsL101097.__up.httpWantedPort, error: '', retries: 0 };
    });
return {__r:1,v:(__fsL101097.server)};
}
function __fsd101120(Lup,__this,__args,port){var __fsL101097={__up:Lup,__this:__this,__args:__args};__fsL101097.port=port;var __hs=[__fsc101121,__fsc101122];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101097);if(__o&&__o.__r)return __o.v}}
function __fsc101123(__fsL101097){
__fsL101097.candidatePaths=function candidatePaths(key) {
    const d = envDirs();
    return APPS[key].rel.map(([base, rel]) => d[base] ? path.join(d[base], rel) : null).filter(Boolean);
  };
__fsL101097.regAppPath=function regAppPath(exe) {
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
  };
}
function __fsc101124(__fsL101097){
__fsL101097.startMenuLnk=function startMenuLnk(key) {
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
  };
}
function __fsc101125(__fsL101097){
__fsL101097.findApp=async function findApp(key) {
    if (!Object.prototype.hasOwnProperty.call(APPS,key)) return null;
    for (__fsL101097.p of __fsL101097.candidatePaths(key)) if (fs.existsSync(__fsL101097.p)) return __fsL101097.p;
    const r = await __fsL101097.regAppPath(APPS[key].reg);
    if (r) return r;
    return __fsL101097.startMenuLnk(key);
  };
__fsL101097.launchWhitelisted=function launchWhitelisted(key, file, args) {
    const base = path.basename(file || '');
    if (!path.isAbsolute(file || '') || !fs.existsSync(file)) throw new Error('程序路径不对，已拒绝启动');
    if (!Object.prototype.hasOwnProperty.call(APPS,key) || !APPS[key].exe.some(e => e.toLowerCase() === base.toLowerCase()))
      throw new Error('程序不在白名单，已拒绝启动');
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- file经白名单basename+绝对路径校验,shell:false
    const c = spawn(file, args || [], { detached: true, stdio: 'ignore', windowsHide: false , shell: false});
    c.unref();
    return true;
  };
}
function __fsc101126(__fsL101097){
__fsL101097.verifyExeSignature=function verifyExeSignature(file, publishers) {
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
  };
}
function __fsc101127(__fsL101097){
__fsL101097.downloadTo=function downloadTo(url, dest, hosts) {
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
  };
}
function __fsc101128(__fsL101097){
__fsL101097.status=async function status() {
    const out = { local: true, platform: process.platform, apps: {}, bundled: {}, dianbao: __fsL101097.dianbaoState(), http: __fsL101097.httpStatus() };
    for (__fsL101097.key of Object.keys(APPS)) {
      const p = await __fsL101097.findApp(__fsL101097.key);
      out.apps[__fsL101097.key] = { label: APPS[__fsL101097.key].label, installed: !!p, path: p || '' };
    }
    out.bundled.zip7 = fs.existsSync(path.join(__fsL101097.toolsDir, '7za.exe'));
    out.bundled.weasel = fs.existsSync(path.join(__fsL101097.toolsDir, 'weasel-installer.exe'));
    return out;
  };
__fsL101097.launch=async function launch(key, arg) {
    if (!Object.prototype.hasOwnProperty.call(APPS,key)) return { ok: false, msg: '未知工具' };
    if (key === 'chrome') {
      const url = /^https?:\/\//i.test(arg || '') ? arg : 'https://www.baidu.com/';
      const p = await __fsL101097.findApp('chrome');
      if (p) { __fsL101097.launchWhitelisted('chrome', p, [url]);
        return { ok: true, msg: 'Chrome 已打开 ' + url, installed: true }; }
      const bw = new __fsL101097.BrowserWindow({ width: 1280, height: 820, autoHideMenuBar: true,
        title: '浏览器', webPreferences: { nodeIntegration: false, contextIsolation: true } });
      bw.loadURL(url);
      return { ok: true, msg: '没装 Chrome，先用系统内置浏览器打开；点下载安装可装 Chrome', installed: false };
    }
    const p = await __fsL101097.findApp(key);
    if (!p) return { ok: false, installed: false,
      msg: APPS[key].label + ' 没装，点「下载安装」装好再打开' };
    try { __fsL101097.launchWhitelisted(key, p, []);
      return { ok: true, installed: true, msg: APPS[key].label + ' 已打开' }; }
    catch (e) { return { ok: false, installed: true, msg: '打开失败：' + e.message }; }
  };
__fsL101097.downloadInstall=async function downloadInstall(key) {
    const a = Object.prototype.hasOwnProperty.call(APPS,key) ? APPS[key] : null;
    if (!a) return { ok: false, msg: '未知工具' };
    if (!a.downloadFile) { __fsL101097.shell.openExternal(a.downloadPage);
      return { ok: true, msg: '已打开' + a.label + '官方下载页，下载后双击安装，装完回来点打开' }; }
    const dest = path.join(__fsL101097.app.getPath('temp'), 'dscj-' + key + '-setup.exe');
    await __fsL101097.downloadTo(a.downloadFile, dest, a.hosts);
    const v = await __fsL101097.verifyExeSignature(dest, a.publishers);
    if (!v.ok) { try { fs.unlinkSync(dest); } catch (e) {}
      return { ok: false, msg: a.label + v.msg }; }
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- dest为白名单官网下载且已验签名发布者,shell:false
    const c = spawn(dest, [], { detached: true, stdio: 'ignore', windowsHide: false , shell: false});
    c.unref();
    return { ok: true, msg: a.label + '官方安装包已下载，数字签名校验通过（' +
      (v.signer || '') + '），安装向导已打开，按提示装完再点打开' };
  };
}
function __fsc101129(__fsL101097){
__fsL101097.ime=async function ime(action) {
    /* 经典版真Win7(6.1): 无ms-settings协议(Win10+)、无Get-WinUserLanguageList(Win8+) */
    const isWin7 = process.platform === 'win32' && /^6\.1\./.test(require('os').release() || '');
    if (action === 'settings') {
      if (isWin7) { spawn('control.exe', ['intl.cpl'], { detached: true, stdio: 'ignore', windowsHide: false, shell: false }).unref();
        return { ok: true, msg: '已打开 Windows 区域和语言设置，在「键盘和语言」里添加/切换输入法' }; }
      if (process.platform === 'win32') { __fsL101097.shell.openExternal('ms-settings:typing');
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
      const f = path.join(__fsL101097.toolsDir, 'weasel-installer.exe');
      if (!fs.existsSync(f)) return { ok: false, msg: '随包小狼毫安装包缺失' };
      const c = spawn(f, [], { detached: true, stdio: 'ignore', windowsHide: false , shell: false}); c.unref();
      return { ok: true, msg: '小狼毫拼音安装向导已打开（随包预置，不用下载）' };
    }
    return { ok: false, msg: '未知输入法操作' };
  };
__fsL101097.zip=async function zip(action){return __fsd101098(__fsL101097,this,arguments,action)};
}
function __fsc101130(__fsL101097){
__fsL101097.tcpSend=function tcpSend(ip, port, buf, timeoutMs) {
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
  };
__fsL101097.pingOnce=function pingOnce(ip) {
    return new Promise(res => {
      const args = process.platform === 'win32' ? ['-n', '1', '-w', '1500', ip] : ['-c', '1', '-W', '2', ip];
      execFile(process.platform === 'win32' ? 'ping.exe' : 'ping', args,
        { windowsHide: true, timeout: 5000 }, e => res(!e));
    });
  };
__fsL101097.printerSetIp=async function printerSetIp(p){return __fsd101102(__fsL101097,this,arguments,p)};
__fsL101097.driver=async function driver(brand) {
    const d = DRIVERS[brand];
    if (!d) return { ok: false, msg: '未知品牌' };
    __fsL101097.shell.openExternal(d.page);
    return { ok: true, msg: '已打开' + d.label + '官方驱动下载页，按型号下载，下载后双击安装向导' };
  };
__fsL101097.dbAuthFile=function dbAuthFile() { return path.join(__fsL101097.app.getPath('userData'), 'dianbao-auth.json'); };
__fsL101097.dbAuthLoad=function dbAuthLoad() {
    try { const c = JSON.parse(fs.readFileSync(__fsL101097.dbAuthFile(), 'utf8'));
      if (c && typeof c === 'object') __fsL101097.dbAuth = Object.assign(__fsL101097.dbAuth, c); } catch (e) {}
    return __fsL101097.dbAuth;
  };
__fsL101097.dbAuthSave=function dbAuthSave() {
    try { fs.mkdirSync(path.dirname(__fsL101097.dbAuthFile()), { recursive: true });
      fs.writeFileSync(__fsL101097.dbAuthFile(), JSON.stringify(__fsL101097.dbAuth), 'utf8'); } catch (e) {}
  };
}
function __fsc101131(__fsL101097){
__fsL101097.dbAuthConfigure=function dbAuthConfigure(p) {
    __fsL101097.dbAuthLoad();
    if (p && p.resetAuth) __fsL101097.dbAuth = { allowIps: [], allowDevices: [], token: '', pinnedIp: '', pinIp: true };
    if (p && Array.isArray(p.allowIps))
      __fsL101097.dbAuth.allowIps = p.allowIps.map(x => String(x).trim()).filter(x => parseIp(x));
    if (p && Array.isArray(p.allowDevices))
      __fsL101097.dbAuth.allowDevices = p.allowDevices.map(x => String(x).trim()).filter(Boolean);
    if (p && typeof p.token === 'string') __fsL101097.dbAuth.token = p.token;
    if (p && p.pinIp != null) __fsL101097.dbAuth.pinIp = !!p.pinIp;
    /* T674: 首帧信任必须商家在这次启动里显式确认(trustFirstFrame), 只开10分钟 */
    if (p && p.trustFirstFrame) __fsL101097.dbTrustUntil = Date.now() + 10 * 60000;
    __fsL101097.dbAuthSave();
  };
}
function __fsc101132(__fsL101097){
__fsL101097.dianbaoState=function dianbaoState() {
    return { tcp: !!__fsL101097.dbTcp, serial: !!__fsL101097.dbSerial, orders: __fsL101097.dbOrders.slice(-20), lastErr: __fsL101097.dbLastErr,
      auth: { pinnedIp: __fsL101097.dbAuth.pinnedIp || '', allowIps: __fsL101097.dbAuth.allowIps.slice(),
        allowDevices: __fsL101097.dbAuth.allowDevices.slice(), hasToken: !!__fsL101097.dbAuth.token,
        pinIp: __fsL101097.dbAuth.pinIp !== false, rejected: __fsL101097.dbRejected,
        trustWindow: Date.now() < __fsL101097.dbTrustUntil } };
  };
__fsL101097.dianbaoAuthOk=function dianbaoAuthOk(rec,meta){return __fsd101105(__fsL101097,this,arguments,rec,meta)};
__fsL101097.pushDbOrder=function pushDbOrder(o,from,meta){return __fsd101109(__fsL101097,this,arguments,o,from,meta)};
__fsL101097.feedDbBuffer=function feedDbBuffer(state,chunk,from,meta){return __fsd101112(__fsL101097,this,arguments,state,chunk,from,meta)};
__fsL101097.dianbaoStart=function dianbaoStart(p){return __fsd101117(__fsL101097,this,arguments,p)};
__fsL101097.dianbaoStop=function dianbaoStop() {
    __fsL101097.dbSerialWanted = null;
    if (__fsL101097.dbTcp) { try { __fsL101097.dbTcp.server.close(); } catch (e) {} __fsL101097.dbTcp = null; }
    if (__fsL101097.dbSerial) { try { __fsL101097.dbSerial.child.kill(); } catch (e) {} __fsL101097.dbSerial = null; }
    return { ok: true, msg: '点菜宝监听已停', state: __fsL101097.dianbaoState() };
  };
__fsL101097.tokenFile=function tokenFile() { return path.join(__fsL101097.app.getPath('userData'), 'tool-agent.json'); };
__fsL101097.saveToken=function saveToken() {
    try {
      const f = __fsL101097.tokenFile();
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, JSON.stringify({ token: __fsL101097.httpToken,
        createdAt: Date.now(), expiresAt: __fsL101097.httpTokenExpiresAt }), { mode: 0o600 });
    } catch (e) {}
  };
}
function __fsc101133(__fsL101097){
__fsL101097.loadToken=function loadToken(rotate) {
    let createdAt = 0;
    try {
      const f = __fsL101097.tokenFile();
      if (fs.existsSync(f)) {
        const j = JSON.parse(fs.readFileSync(f, 'utf8'));
        __fsL101097.httpToken = String(j.token || '');
        createdAt = +j.createdAt || 0;
        __fsL101097.httpTokenExpiresAt = +j.expiresAt || (createdAt ? createdAt + __fsL101097.TOOL_TOKEN_TTL_MS : 0);
      }
    } catch (e) {}
    if (rotate || !__fsL101097.httpToken || (__fsL101097.httpTokenExpiresAt && Date.now() > __fsL101097.httpTokenExpiresAt)) {
      __fsL101097.httpToken = crypto.randomBytes(24).toString('hex');
      __fsL101097.httpTokenExpiresAt = Date.now() + __fsL101097.TOOL_TOKEN_TTL_MS;
      __fsL101097.saveToken();
    } else if (!__fsL101097.httpTokenExpiresAt) { // 旧令牌补记过期, 180天后轮换
      __fsL101097.httpTokenExpiresAt = Date.now() + __fsL101097.TOOL_TOKEN_TTL_MS;
      __fsL101097.saveToken();
    }
    return __fsL101097.httpToken;
  };
__fsL101097.httpStatus=function httpStatus() {
    return { listening: __fsL101097.httpState.listening, port: __fsL101097.httpState.port,
      error: __fsL101097.httpState.error, retries: __fsL101097.httpState.retries,
      tokenExpiresAt: __fsL101097.httpTokenExpiresAt || 0 };
  };
}
function __fsc101134(__fsL101097){
__fsL101097.dispatch=async function dispatch(action, params) {
    const fn = Object.prototype.hasOwnProperty.call(__fsL101097.ACTIONS,action) ? __fsL101097.ACTIONS[action] : null;
    if (!fn) return { ok: false, msg: '未知工具动作，已拒绝' };
    try { return await fn(params || {}); }
    catch (e) { return { ok: false, msg: '失败：' + (e && e.message || e) }; }
  };
__fsL101097.startHttp=function startHttp(port){return __fsd101120(__fsL101097,this,arguments,port)};
__fsL101097.shutdown=function shutdown() {
    try { __fsL101097.dianbaoStop(); } catch (e) {}
    if (__fsL101097.httpRetryTimer) { clearTimeout(__fsL101097.httpRetryTimer); __fsL101097.httpRetryTimer = null; }
    __fsL101097.httpWantedPort = 0;
    try { if (__fsL101097.httpServer) __fsL101097.httpServer.close(); } catch (e) {}
    __fsL101097.httpServer = null;
    __fsL101097.httpState.listening = false;
  };
}
function __fsc101135(__fsL101097){
({app:__fsL101097.app,shell:__fsL101097.shell,dialog:__fsL101097.dialog,BrowserWindow:__fsL101097.BrowserWindow,getWindow:__fsL101097.getWindow,onDianbaoOrder:__fsL101097.onDianbaoOrder}=(__fsL101097.deps));
__fsL101097.toolsDir=(path.join(__dirname, '..', 'tools'));
__fsL101097.dbTcp=(null);__fsL101097.dbSerial=(null);__fsL101097.dbOrders=([]);__fsL101097.dbLastErr=('');__fsL101097.dbRejected=(0);
__fsL101097.dbAuth=({ allowIps: [], allowDevices: [], token: '', pinnedIp: '', pinIp: true });
__fsL101097.dbTrustUntil=(0);
__fsL101097.dbRate=(new Map());
__fsL101097.dbSeen=(new Map());
__fsL101097.dbSerialWanted=(null);__fsL101097.dbSerialRetries=(0);
__fsL101097.httpServer=(null);__fsL101097.httpToken=('');__fsL101097.httpTokenExpiresAt=(0);
__fsL101097.httpState=({ listening: false, port: 0, error: '', retries: 0 });
__fsL101097.httpRetryTimer=(null);__fsL101097.httpWantedPort=(0);
__fsL101097.TOOL_TOKEN_TTL_MS=(180 * 86400000);
__fsL101097.ACTIONS=({
    status: () => __fsL101097.status(),
    launch: p => __fsL101097.launch(p.app, p.arg),
    download: p => __fsL101097.downloadInstall(p.app),
    ime: p => __fsL101097.ime(p.action),
    zip: p => __fsL101097.zip(p.action),
    printerSetIp: p => __fsL101097.printerSetIp(p),
    driver: p => __fsL101097.driver(p.brand),
    dianbaoStart: p => __fsL101097.dianbaoStart(p),
    dianbaoStop: () => __fsL101097.dianbaoStop(),
    dianbaoState: () => ({ ok: true, state: __fsL101097.dianbaoState() }),
    toolHttpStatus: () => ({ ok: true, http: __fsL101097.httpStatus() }),
    toolTokenRotate: () => ({ ok: true, token: __fsL101097.loadToken(true),
      tokenExpiresAt: __fsL101097.httpTokenExpiresAt, msg: '工具令牌已轮换，旧令牌立即作废' }),
    toolHttpRestart: () => { const r = __fsL101097.startHttp(__fsL101097.httpWantedPort || 18081);
      return { ok: true, http: __fsL101097.httpStatus(), msg: __fsL101097.httpState.listening
        ? '工具接口已在运行' : '工具接口正在重试启动：' + (__fsL101097.httpState.error || '') }; },
    barcodeBytes: p => ({ ok: true,
      dataBase64: barcodeEscPos(p.type, p.code, p).toString('base64') })
  });
return {__r:1,v:({ dispatch:__fsL101097.dispatch, status:__fsL101097.status, startHttp:__fsL101097.startHttp, dianbaoState:__fsL101097.dianbaoState, shutdown:__fsL101097.shutdown,
    token: () => __fsL101097.loadToken(), httpStatus:__fsL101097.httpStatus, ACTIONS: Object.keys(__fsL101097.ACTIONS) })};
}
function createToolsAgent(deps){var __fsL101097={__this:this,__args:arguments};__fsL101097.deps=deps;var __hs=[__fsc101123,__fsc101124,__fsc101125,__fsc101126,__fsc101127,__fsc101128,__fsc101129,__fsc101130,__fsc101131,__fsc101132,__fsc101133,__fsc101134,__fsc101135];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101097);if(__o&&__o.__r)return __o.v}}

module.exports = { createToolsAgent, parseIp, isPrivateIp, printerNetCommands,
  printerDhcpCommand, barcodeEscPos, parseDianbaoFrame, parseDianbaoJson, APPS, DRIVERS };
