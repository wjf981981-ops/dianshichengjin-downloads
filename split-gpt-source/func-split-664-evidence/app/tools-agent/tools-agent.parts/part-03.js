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
