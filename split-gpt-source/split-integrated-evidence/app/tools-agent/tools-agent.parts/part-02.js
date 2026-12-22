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
