'use strict';
/* 点石成金设备接口层（主进程）：串口/网口电子秤与扫码枪、打印机状态、
   支付/大模型 HTTPS 代理（避 CORS，Key 不进页面日志）。纯 Node 可单测。 */
const net = require('net');
const https = require('https');
const dns = require('dns');
const { spawn, execFile } = require('child_process');

const BAUDS = [2400, 4800, 9600, 19200, 38400, 57600, 115200];
function validCom(p) { return /^COM\d{1,3}$/i.test(String(p || '').trim()); }
function validIp(ip) {
  const m = String(ip || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  return !!m && m.slice(1).every(x => +x <= 255);
}
function validPort(p) { const n = parseInt(p, 10); return n >= 1 && n <= 65535 ? n : 0; }
/* T656/T671 目标限制: 设备/打印机只连局域网私网/回环字面 IP;
   打印机端口只许 515/631/9000-9199, 设备端口 >=1024 且避开管理口 */
function isPrivateIpv4(ip) {
  const m = String(ip || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const o = m.slice(1).map(Number);
  if (o.some(x => x > 255)) return false;
  return o[0] === 10 || o[0] === 127 || (o[0] === 172 && o[1] >= 16 && o[1] <= 31) ||
    (o[0] === 192 && o[1] === 168) || (o[0] === 169 && o[1] === 254);
}
function validPrinterPort(p) {
  const n = parseInt(p, 10);
  return (n === 515 || n === 631 || (n >= 9000 && n <= 9199)) ? n : 0;
}
const DEVICE_PORT_DENY = { 22: 1, 23: 1, 80: 1, 443: 1, 445: 1, 3389: 1, 5900: 1, 6379: 1, 27017: 1 };

/* 电子秤读数解析：兼容顶尖/大华/托利多常见串口帧
   "ST,GS,+  1.250kg" "US,NT,-0.050 kg" "  2.50斤" "W:1.25" 纯数字 */
const SCALE_MAX_KG = 300; // T486 默认量程上限300kg, 超量帧拒绝(防999kg入单)
function parseWeight(line) {
  const s = String(line == null ? '' : line).replace(/[\x00-\x1f]/g, ' ').trim();
  if (!s) return null;
  /* T488 乱帧校验: 1.2.3kg/多数字噪声帧直接拒; 必须带单位(纯数字/W:无单位拒),
     只认 ST/US/GS/NT/W: 等已知帧头或 数字+单位 整帧 */
  if (/\d+\.\d+\.\d+/.test(s)) return null;
  const nums = s.match(/[+-]?\d+(?:\.\d+)?/g) || [];
  if (nums.length !== 1) return null;
  const stable = !/\bUS\b|unstable|不稳定/i.test(s);
  let m = s.match(/([+-]?\d+(?:\.\d+)?)\s*(kg|公斤|千克|g|克|斤|lb|oz)\b/i)
       || s.match(/([+-]?\d+(?:\.\d+)?)\s*(公斤|千克|克|斤)/);
  if (!m) return null; // 无单位帧(W:1.25/纯数字)不猜单位, 拒绝
  const rest = s.replace(m[0], ' ').replace(/\b(ST|US|GS|NT|W|stable|unstable)\b/gi, ' ')
    .replace(/[,:;+\-\s]/g, '');
  if (/[0-9A-Za-z\u4e00-\u9fff]/.test(rest) && !/不稳定|稳定/.test(rest)) return null;
  let v = parseFloat(m[1]);
  if (!isFinite(v)) return null;
  const unit = (m[2] || 'kg').toLowerCase();
  let kg = v;
  if (unit === 'g' || unit === '克') kg = v / 1000;
  else if (unit === '斤') kg = v / 2;
  else if (unit === 'lb') kg = v * 0.453592;
  else if (unit === 'oz') kg = v * 0.0283495;
  if (Math.abs(kg) > SCALE_MAX_KG) return null; // T486 超量程拒绝
  return { kg: Math.round(kg * 10000) / 10000, jin: Math.round(kg * 20000) / 10000,
    stable, negative: kg < -0.001, raw: s.slice(0, 80) }; // T485 负重标记供报警拦截
}
function parseScan(line) {
  const s = String(line == null ? '' : line).replace(/[\r\n\x00-\x1f]/g, '').trim();
  return s && s.length <= 256 ? s : null;
}

/* 串口列表（Windows）：PowerShell 枚举 COM + PnP 名称 */
function serialList() {
  return new Promise((resolve) => {
    if (process.platform !== 'win32') return resolve({ ok: false, ports: [], error: '非Windows无串口枚举' });
    /* 经典版真Win7只有PowerShell2.0, 无Get-CimInstance(PS3+), 用Get-WmiObject兜底 */
    const ps = "[System.IO.Ports.SerialPort]::GetPortNames() | ForEach-Object { $_ };"
      + "if(Get-Command Get-CimInstance -ErrorAction SilentlyContinue){Get-CimInstance Win32_PnPEntity}else{Get-WmiObject Win32_PnPEntity}"
      + " | Where-Object { $_.Name -match '\\(COM\\d+\\)' } | ForEach-Object { $_.Name }";
    execFile('powershell.exe', ['-NoProfile', '-Command', ps],
      { windowsHide: true, timeout: 15000 }, (e, so) => {
        const lines = String(so || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
        const names = {};
        lines.forEach(l => { const m = l.match(/\((COM\d+)\)/i); if (m) names[m[1].toUpperCase()] = l; });
        const ports = [...new Set(lines.filter(l => validCom(l)).map(l => l.toUpperCase()))]
          .map(p => ({ port: p, name: names[p] || p }));
        resolve({ ok: true, ports });
      });
  });
}

/* 串口设备长连接：PowerShell/.NET SerialPort 桥，stdout 按行回传，stdin 写命令 */
function openSerial(opts, onLine, onError) {
  const com = String(opts.com || '').trim().toUpperCase();
  const baud = BAUDS.includes(+opts.baud) ? +opts.baud : 9600;
  if (!validCom(com)) throw new Error('COM口格式不对，如 COM3');
  if (process.platform !== 'win32') throw new Error('串口直连仅Windows版可用');
  const script = [
    "$ErrorActionPreference='Stop'",
    `$p=New-Object System.IO.Ports.SerialPort('${com}',${baud},'None',8,'One')`,
    "$p.NewLine=\"`n\";$p.ReadTimeout=500;$p.Open();Write-Output 'DSCJ-OPEN'",
    "while($true){try{$l=$p.ReadLine();if($l){Write-Output $l}}catch [TimeoutException]{}",
    " if([Console]::In.Peek() -ge 0){$c=[Console]::In.ReadLine();if($c -eq 'DSCJ-CLOSE'){break};if($c){$p.Write($c+\"`r`n\")}}}",
    "$p.Close()"
  ].join(';');
  const child = spawn('powershell.exe', ['-NoProfile', '-Command', script],
    { windowsHide: true, shell: false });
  let buf = '', opened = false;
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', d => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).replace(/\r$/, ''); buf = buf.slice(i + 1);
      if (line === 'DSCJ-OPEN') { opened = true; onLine(null, { opened: true }); }
      else if (line) onLine(line);
    }
  });
  let err = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', d => { err += d; });
  child.on('error', e => onError(e));
  child.on('exit', () => { if (!opened) onError(new Error('串口打不开 ' + com + '：' + (err.trim().slice(0, 200) || '检查设备占用/驱动'))); });
  return {
    write(cmd) { try { child.stdin.write(String(cmd).replace(/[\r\n]/g, '') + '\n'); return true; } catch (e) { return false; } },
    close() { try { child.stdin.write('DSCJ-CLOSE\n'); } catch (e) {} setTimeout(() => { try { child.kill(); } catch (e) {} }, 800); }
  };
}

/* 网口设备长连接（网口秤/扫码枪/客显）：按行回传 */
function openTcp(opts, onLine, onError) {
  const ip = String((opts && opts.ip) || '').trim(), port = validPort(opts && opts.port);
  if (!validIp(ip) || !isPrivateIpv4(ip)) throw new Error('设备IP只填局域网地址（如192.168.1.50）');
  if (!port || port < 1024 || DEVICE_PORT_DENY[port]) throw new Error('设备端口不对，应在1024-65535且不是管理端口');
  const sock = new net.Socket();
  let buf = '', opened = false;
  sock.setTimeout(8000);
  sock.on('timeout', () => { if (!opened) { sock.destroy(); onError(new Error('连不上 ' + ip + ':' + port + '（超时）')); } });
  sock.on('error', e => { if (!opened) onError(new Error('连不上 ' + ip + ':' + port + '（' + e.message + '）')); });
  sock.on('data', d => {
    buf += d.toString('utf8');
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).replace(/\r$/, ''); buf = buf.slice(i + 1);
      if (line) onLine(line);
    }
    if (buf.length > 4096) { onLine(buf); buf = ''; }
  });
  sock.connect(port, ip, () => { opened = true; sock.setTimeout(0); onLine(null, { opened: true }); });
  return {
    write(cmd) { try { sock.write(String(cmd) + '\r\n'); return true; } catch (e) { return false; } },
    close() { try { sock.destroy(); } catch (e) {} }
  };
}

/* 网口打印机状态查询 ESC/POS DLE EOT 1，返回状态字节；无应答如实报未确认 */
function printerStatus(ip, port) {
  return new Promise((resolve) => {
    if (!validIp(ip) || !isPrivateIpv4(ip))
      return resolve({ ok: false, error: '打印机IP只填局域网地址（如192.168.1.100）' });
    const p = port == null || port === '' ? 9100 : validPrinterPort(port);
    if (!p) return resolve({ ok: false, error: '打印机端口只许9100等常用口（515/631/9000-9199）' });
    const sock = new net.Socket(); let done = false;
    const fin = r => { if (!done) { done = true; try { sock.destroy(); } catch (e) {} resolve(r); } };
    sock.setTimeout(4000, () => fin({ ok: false, reachable: false, error: '连不上 ' + ip + ':' + p }));
    sock.on('error', e => fin({ ok: false, reachable: false, error: '连不上 ' + ip + ':' + p + '（' + e.message + '）' }));
    sock.connect(p, ip, () => {
      sock.write(Buffer.from([0x10, 0x04, 0x01]));
      setTimeout(() => fin({ ok: true, reachable: true, statusKnown: false,
        note: '网口通，打印机未回状态（部分机型不支持查询），以测试页为准' }), 1200);
    });
    sock.on('data', d => { fin(parsePrinterStatusByte(d[0])); });
  });
}

/* T463/T466 DLE EOT状态字节解析: 缺纸(0x20)/离线(0x08)/错误(0x40);
   错误且不缺纸按卡纸/机盖/切刀故障提示(真机型位定义以实机为准) */
function parsePrinterStatusByte(b) {
  const paperOut = !!(b & 0x20), offline = !!(b & 0x08), error = !!(b & 0x40);
  const jam = error && !paperOut;
  return { ok: true, reachable: true, statusKnown: true, byte: b,
    online: !offline, paperOut, error, jam,
    fault: paperOut ? '缺纸' : jam ? '卡纸' : offline ? '离线' : '正常' };
}
const LLM_HOSTS = {
  glm: 'open.bigmodel.cn', deepseek: 'api.deepseek.com', qwen: 'dashscope.aliyuncs.com'
};
/* SSRF 防护: IP 是否公网。私网/回环/链路本地/CGNAT/组播/保留/文档段全拒,
   IPv4-mapped IPv6 按内嵌 v4 判。支付与大模型请求共用。 */
function isPublicIpv4(a) {
  if (a.some(x => x > 255)) return false;
  const [x, y] = a;
  if (x === 0 || x === 10 || x === 127) return false;
  if (x === 100 && y >= 64 && y <= 127) return false;      // CGNAT
  if (x === 169 && y === 254) return false;                 // 链路本地
  if (x === 172 && y >= 16 && y <= 31) return false;
  if (x === 192 && (y === 168 || y === 0)) return false;    // 私网/192.0.0.0/24
  if (x === 192 && y === 88 && a[2] === 99) return false;   // 6to4 中继任播(已废弃)
  if (x === 192 && ((y === 31 && a[2] === 196) || (y === 52 && a[2] === 193)
    || (y === 175 && a[2] === 48))) return false;          // AS112/AMT 特殊任播段
  if (x === 198 && (y === 18 || y === 19)) return false;    // 基准测试
  if ((x === 192 && y === 0 && a[2] === 2) || (x === 198 && y === 51 && a[2] === 100)
    || (x === 203 && y === 0 && a[2] === 113)) return false; // 文档段
  if (x >= 224) return false;                               // 组播/保留/广播
  return true;
}
/* IPv6 展开为 8 个 hextet(支持 :: 压缩与尾部内嵌 IPv4), 非法返回 null。
   按展开后数值判段, 不靠字符串前缀(2001:0000: 与 2001:0: 等价写法都拦得住)。 */
function ipv6Hextets(h) {
  let tail = null;
  const v4 = h.match(/^(.*:)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const a = v4.slice(2).map(Number);
    if (a.some(x => x > 255)) return null;
    tail = [(a[0] << 8) | a[1], (a[2] << 8) | a[3]];
    h = v4[1].replace(/:$/, '');
    if (h === '') h = '::';
  }
  const halves = h.split('::');
  if (halves.length > 2) return null;
  const parse = t => t === '' ? [] : t.split(':').map(x =>
    /^[0-9a-f]{1,4}$/.test(x) ? parseInt(x, 16) : NaN);
  let parts;
  if (halves.length === 2) {
    const l = parse(halves[0]), r = parse(halves[1]);
    const fill = 8 - l.length - r.length - (tail ? 2 : 0);
    if (fill < 1) return null;
    parts = l.concat(Array(fill).fill(0), r);
  } else {
    parts = parse(halves[0]);
    if (parts.length + (tail ? 2 : 0) !== 8) return null;
  }
  if (tail) parts = parts.concat(tail);
  return parts.length === 8 && parts.every(x => Number.isInteger(x) && x >= 0 && x <= 0xffff)
    ? parts : null;
}
function isPublicIp(ip) {
  const h = String(ip || '').trim().toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) return isPublicIpv4(m.slice(1).map(Number));
  if (!h.includes(':')) return false;
  const g = ipv6Hextets(h);
  if (!g) return false;
  const embeddedV4 = () => isPublicIpv4([g[6] >> 8, g[6] & 255, g[7] >> 8, g[7] & 255]);
  // IPv4-mapped ::ffff:a.b.c.d 与 IPv4-translated ::ffff:0:a.b.c.d: 按内嵌 v4 判
  if (g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) return embeddedV4();
  if (g.slice(0, 4).every(x => x === 0) && g[4] === 0xffff && g[5] === 0) return embeddedV4();
  if (g.slice(0, 6).every(x => x === 0)) return false;     // ::/96 未指定/回环/兼容地址
  /* 过渡机制一律过滤(审计189): 内嵌 IPv4 可指向内网, 支付/大模型用不到
     2002::/16 6to4(内嵌 v4 在第2-3段), 2001:0000::/32 Teredo(尾部混淆 v4),
     64:ff9b::/96 与 64:ff9b:1::/48 NAT64 */
  if (g[0] === 0x2002) return false;
  if (g[0] === 0x2001 && g[1] === 0x0000) return false;
  if (g[0] === 0x0064 && g[1] === 0xff9b) return false;
  if ((g[0] & 0xe000) !== 0x2000) return false;            // 只认全球单播 2000::/3
  if (g[0] === 0x2001 && g[1] === 0x0db8) return false;    // 文档段
  if (g[0] === 0x2001 && g[1] === 0x0002 && g[2] === 0) return false; // 基准测试 /48
  if (g[0] === 0x2001 && (g[1] & 0xfff0) === 0x0010) return false;    // ORCHID /28
  if (g[0] === 0x2001 && (g[1] & 0xfff0) === 0x0020) return false;    // ORCHIDv2 /28
  if (g[0] === 0x3fff && (g[1] & 0xf000) === 0) return false;         // 文档段 3fff::/20
  return true;
}
/* 解析域名并校验全部结果为公网, 返回要钉住连接的 IP。
   只解析一次且连接钉 IP(SNI/Host 仍用原域名), DNS 重绑定第二次解析
   换内网 IP 也连不上——连接目标在校验时已定死。 */
function resolvePublicHost(hostname, lookupFn) {
  const host = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || host === 'localhost' || host.endsWith('.localhost')
    || host.endsWith('.local') || host.endsWith('.internal'))
    return Promise.reject(new Error('接口不能是内网地址'));
  if (net.isIP(host)) {
    return isPublicIp(host) ? Promise.resolve(host)
      : Promise.reject(new Error('接口不能是内网地址'));
  }
  const lookup = lookupFn || ((h, o, cb) => dns.lookup(h, o, cb));
  return new Promise((resolve, reject) => {
    lookup(host, { all: true, verbatim: true }, (e, addrs) => {
      if (e || !addrs || !addrs.length) return reject(new Error('接口域名解析失败'));
      const ips = addrs.map(a => (typeof a === 'string' ? a : a.address));
      if (ips.some(ip => !isPublicIp(ip)))
        return reject(new Error('接口不能是内网地址（域名解析到内网）'));
      resolve(ips[0]);
    });
  });
}
async function httpsPostJson(urlStr, body, headers, timeoutMs, lookupFn) {
  let u;
  try { u = new URL(urlStr); } catch (e) { throw new Error('接口地址不对',{cause:e}); }
  if (u.protocol !== 'https:') throw new Error('接口必须是https地址');
  if (u.username || u.password) throw new Error('接口地址不能带账号密码');
  /* T656 公网端口限制: 只许 443/8443/8000-8999, 不借收银机探公网任意端口 */
  const _uport = u.port ? parseInt(u.port, 10) : 443;
  if (!(_uport === 443 || _uport === 8443 || (_uport >= 8000 && _uport <= 8999)))
    throw new Error('接口端口不允许，只许443/8443/8000-8999');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  const pinnedIp = await resolvePublicHost(host, lookupFn);
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body || {});
    if (data.length > 256 * 1024) return reject(new Error('请求数据太大'));
    const port = u.port || 443;
    const req = https.request({ hostname: pinnedIp, port,
      servername: net.isIP(host) ? undefined : host,
      path: u.pathname + u.search, method: 'POST', timeout: timeoutMs || 30000,
      headers: Object.assign({ 'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        Host: (host.includes(':') ? '[' + host + ']' : host) + (u.port ? ':' + u.port : '') },
        Object.fromEntries(Object.entries(headers || {})
          .map(([k, v]) => [k, String(v).replace(/[\r\n]/g, '')]))) }, res => {
      /* 审计189 禁重定向: 3xx 一律拒绝, 不跟随到新地址(防公网接口 302
         把请求带去内网/明文地址); https.request 本身不跟随, 这里明示拒绝 */
      if (res.statusCode >= 300 && res.statusCode < 400) {
        res.resume();
        return reject(new Error('接口返回重定向（HTTP ' + res.statusCode + '），已拒绝跟随'));
      }
      let t = '';
      res.on('data', c => { t += c;
        if (t.length > 2 * 1024 * 1024) { req.destroy(); reject(new Error('接口返回数据太大')); } });
      res.on('end', () => {
        let d = {}; try { d = t ? JSON.parse(t) : {}; } catch (e) {}
        resolve({ status: res.statusCode, data: d, text: t.slice(0, 500) });
      });
    });
    req.on('timeout', () => { req.destroy(); reject(new Error('接口超时')); });
    req.on('error', e => reject(new Error('接口连不上：' + e.message)));
    req.end(data);
  });
}
/* 大模型聊天：host 白名单，Key 只在主进程转发不落日志 */
async function llmChat(cfg, messages) {
  if (!cfg || typeof cfg !== 'object' || !Array.isArray(messages) ||
      !messages.length || messages.length > 50 ||
      messages.some(m => !m || !['system', 'user', 'assistant'].includes(m.role) ||
        typeof m.content !== 'string' || m.content.length > 8000))
    throw new Error('大模型请求格式不对');
  const provider = LLM_HOSTS[cfg && cfg.provider] ? cfg.provider : 'glm';
  const host = LLM_HOSTS[provider];
  const path = provider === 'glm' ? '/api/paas/v4/chat/completions'
    : provider === 'qwen' ? '/compatible-mode/v1/chat/completions' : '/chat/completions';
  if (!cfg || !cfg.key) throw new Error('大模型未配置Key（总后台下发）');
  const r = await httpsPostJson('https://' + host + path,
    { model: String(cfg.model || '').slice(0, 100), messages: messages.map(m => ({ role: m.role, content: m.content })), temperature: 0.6 },
    { Authorization: 'Bearer ' + cfg.key }, 60000);
  const t = r.data && r.data.choices && r.data.choices[0] && r.data.choices[0].message
    && r.data.choices[0].message.content;
  if (t) return { ok: true, text: t };
  const msg = (r.data && r.data.error && (r.data.error.message || r.data.error)) || ('HTTP ' + r.status);
  throw new Error('大模型返回异常：' + String(msg).slice(0, 160));
}
/* 支付服务商请求：https 公网地址，拒绝内网防 SSRF */
async function payRequest(urlStr, body) {
  let u;
  try { u = new URL(urlStr); } catch (e) { throw new Error('支付接口地址不对',{cause:e}); }
  if (u.protocol !== 'https:') throw new Error('支付接口必须是https，付款码不能明文发送');
  // 内网校验在 httpsPostJson: DNS 解析后验全部 IP 并钉 IP 连接, 防重绑定
  const r = await httpsPostJson(urlStr, body, {}, 15000);
  if (r.status < 200 || r.status >= 300 || r.data.ok === false || r.data.success === false)
    throw new Error((r.data && (r.data.message || r.data.msg || r.data.error)) || ('支付接口返回 HTTP ' + r.status));
  return r.data;
}

module.exports = { parseWeight, parseScan, serialList, openSerial, openTcp,
  printerStatus, parsePrinterStatusByte, SCALE_MAX_KG, llmChat, payRequest, validCom, validIp, validPort, isPrivateIpv4, validPrinterPort, BAUDS,
  isPublicIp, resolvePublicHost, httpsPostJson };
