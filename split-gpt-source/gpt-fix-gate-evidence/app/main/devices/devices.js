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
function __fsc101476(__fsL101475){
__fsL101475.s=(String(__fsL101475.line == null ? '' : __fsL101475.line).replace(/[\x00-\x1f]/g, ' ').trim());
if (!__fsL101475.s) return {__r:1,v:(null)};
if (/\d+\.\d+\.\d+/.test(__fsL101475.s)) return {__r:1,v:(null)};
__fsL101475.nums=(__fsL101475.s.match(/[+-]?\d+(?:\.\d+)?/g) || []);
if (__fsL101475.nums.length !== 1) return {__r:1,v:(null)};
__fsL101475.stable=(!/\bUS\b|unstable|不稳定/i.test(__fsL101475.s));
__fsL101475.m=(__fsL101475.s.match(/([+-]?\d+(?:\.\d+)?)\s*(kg|公斤|千克|g|克|斤|lb|oz)\b/i)
       || __fsL101475.s.match(/([+-]?\d+(?:\.\d+)?)\s*(公斤|千克|克|斤)/));
if (!__fsL101475.m) return {__r:1,v:(null)};
__fsL101475.rest=(__fsL101475.s.replace(__fsL101475.m[0], ' ').replace(/\b(ST|US|GS|NT|W|stable|unstable)\b/gi, ' ')
    .replace(/[,:;+\-\s]/g, ''));
if (/[0-9A-Za-z\u4e00-\u9fff]/.test(__fsL101475.rest) && !/不稳定|稳定/.test(__fsL101475.rest)) return {__r:1,v:(null)};
__fsL101475.v=(parseFloat(__fsL101475.m[1]));
if (!isFinite(__fsL101475.v)) return {__r:1,v:(null)};
__fsL101475.unit=((__fsL101475.m[2] || 'kg').toLowerCase());
__fsL101475.kg=(__fsL101475.v);
}
function __fsc101477(__fsL101475){
if (__fsL101475.unit === 'g' || __fsL101475.unit === '克') __fsL101475.kg = __fsL101475.v / 1000;
  else if (__fsL101475.unit === '斤') __fsL101475.kg = __fsL101475.v / 2;
  else if (__fsL101475.unit === 'lb') __fsL101475.kg = __fsL101475.v * 0.453592;
  else if (__fsL101475.unit === 'oz') __fsL101475.kg = __fsL101475.v * 0.0283495;
if (Math.abs(__fsL101475.kg) > SCALE_MAX_KG) return {__r:1,v:(null)};
return {__r:1,v:({ kg: Math.round(__fsL101475.kg * 10000) / 10000, jin: Math.round(__fsL101475.kg * 20000) / 10000,
    stable:__fsL101475.stable, negative: __fsL101475.kg < -0.001, raw: __fsL101475.s.slice(0, 80) })};
}
function parseWeight(line){var __fsL101475={__this:this,__args:arguments};__fsL101475.line=line;var __hs=[__fsc101476,__fsc101477];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101475);if(__o&&__o.__r)return __o.v}}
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
function __fsc101479(__fsL101478){
__fsL101478.ip=(String((__fsL101478.opts && __fsL101478.opts.ip) || '').trim());__fsL101478.port=(validPort(__fsL101478.opts && __fsL101478.opts.port));
if (!validIp(__fsL101478.ip) || !isPrivateIpv4(__fsL101478.ip)) throw new Error('设备IP只填局域网地址（如192.168.1.50）');
if (!__fsL101478.port || __fsL101478.port < 1024 || DEVICE_PORT_DENY[__fsL101478.port]) throw new Error('设备端口不对，应在1024-65535且不是管理端口');
__fsL101478.sock=(new net.Socket());
__fsL101478.buf=('');__fsL101478.opened=(false);
__fsL101478.sock.setTimeout(8000);
__fsL101478.sock.on('timeout', () => { if (!__fsL101478.opened) { __fsL101478.sock.destroy(); __fsL101478.onError(new Error('连不上 ' + __fsL101478.ip + ':' + __fsL101478.port + '（超时）')); } });
__fsL101478.sock.on('error', e => { if (!__fsL101478.opened) __fsL101478.onError(new Error('连不上 ' + __fsL101478.ip + ':' + __fsL101478.port + '（' + e.message + '）')); });
}
function __fsc101480(__fsL101478){
__fsL101478.sock.on('data', d => {
    __fsL101478.buf += d.toString('utf8');
    let i;
    while ((i = __fsL101478.buf.indexOf('\n')) >= 0) {
      const line = __fsL101478.buf.slice(0, i).replace(/\r$/, ''); __fsL101478.buf = __fsL101478.buf.slice(i + 1);
      if (line) __fsL101478.onLine(line);
    }
    if (__fsL101478.buf.length > 4096) { __fsL101478.onLine(__fsL101478.buf); __fsL101478.buf = ''; }
  });
__fsL101478.sock.connect(__fsL101478.port, __fsL101478.ip, () => { __fsL101478.opened = true; __fsL101478.sock.setTimeout(0); __fsL101478.onLine(null, { opened: true }); });
return {__r:1,v:({
    write(cmd) { try { __fsL101478.sock.write(String(cmd) + '\r\n'); return true; } catch (e) { return false; } },
    close() { try { __fsL101478.sock.destroy(); } catch (e) {} }
  })};
}
function openTcp(opts,onLine,onError){var __fsL101478={__this:this,__args:arguments};__fsL101478.opts=opts;__fsL101478.onLine=onLine;__fsL101478.onError=onError;var __hs=[__fsc101479,__fsc101480];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101478);if(__o&&__o.__r)return __o.v}}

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
function __fsc101482(__fsL101481){
if (__fsL101481.a.some(x => x > 255)) return {__r:1,v:(false)};
[__fsL101481.x,__fsL101481.y]=(__fsL101481.a);
if (__fsL101481.x === 0 || __fsL101481.x === 10 || __fsL101481.x === 127) return {__r:1,v:(false)};
if (__fsL101481.x === 100 && __fsL101481.y >= 64 && __fsL101481.y <= 127) return {__r:1,v:(false)};
if (__fsL101481.x === 169 && __fsL101481.y === 254) return {__r:1,v:(false)};
if (__fsL101481.x === 172 && __fsL101481.y >= 16 && __fsL101481.y <= 31) return {__r:1,v:(false)};
}
function __fsc101483(__fsL101481){
if (__fsL101481.x === 192 && (__fsL101481.y === 168 || __fsL101481.y === 0)) return {__r:1,v:(false)};
if (__fsL101481.x === 192 && __fsL101481.y === 88 && __fsL101481.a[2] === 99) return {__r:1,v:(false)};
}
function __fsc101484(__fsL101481){
if (__fsL101481.x === 192 && ((__fsL101481.y === 31 && __fsL101481.a[2] === 196) || (__fsL101481.y === 52 && __fsL101481.a[2] === 193)
    || (__fsL101481.y === 175 && __fsL101481.a[2] === 48))) return {__r:1,v:(false)};
if (__fsL101481.x === 198 && (__fsL101481.y === 18 || __fsL101481.y === 19)) return {__r:1,v:(false)};
}
function __fsc101485(__fsL101481){
if ((__fsL101481.x === 192 && __fsL101481.y === 0 && __fsL101481.a[2] === 2) || (__fsL101481.x === 198 && __fsL101481.y === 51 && __fsL101481.a[2] === 100)
    || (__fsL101481.x === 203 && __fsL101481.y === 0 && __fsL101481.a[2] === 113)) return {__r:1,v:(false)};
if (__fsL101481.x >= 224) return {__r:1,v:(false)};
return {__r:1,v:(true)};
}
function isPublicIpv4(a){var __fsL101481={__this:this,__args:arguments};__fsL101481.a=a;var __hs=[__fsc101482,__fsc101483,__fsc101484,__fsc101485];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101481);if(__o&&__o.__r)return __o.v}}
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
function __fsc101487(__fsL101486){
__fsL101486.h=(String(__fsL101486.ip || '').trim().toLowerCase().replace(/^\[|\]$/g, '').split('%')[0]);
__fsL101486.m=(__fsL101486.h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/));
if (__fsL101486.m) return {__r:1,v:(isPublicIpv4(__fsL101486.m.slice(1).map(Number)))};
if (!__fsL101486.h.includes(':')) return {__r:1,v:(false)};
__fsL101486.g=(ipv6Hextets(__fsL101486.h));
if (!__fsL101486.g) return {__r:1,v:(false)};
__fsL101486.embeddedV4=(() => isPublicIpv4([__fsL101486.g[6] >> 8, __fsL101486.g[6] & 255, __fsL101486.g[7] >> 8, __fsL101486.g[7] & 255]));
if (__fsL101486.g.slice(0, 5).every(x => x === 0) && __fsL101486.g[5] === 0xffff) return {__r:1,v:(__fsL101486.embeddedV4())};
if (__fsL101486.g.slice(0, 4).every(x => x === 0) && __fsL101486.g[4] === 0xffff && __fsL101486.g[5] === 0) return {__r:1,v:(__fsL101486.embeddedV4())};
if (__fsL101486.g.slice(0, 6).every(x => x === 0)) return {__r:1,v:(false)};
if (__fsL101486.g[0] === 0x2002) return {__r:1,v:(false)};
}
function __fsc101488(__fsL101486){
if (__fsL101486.g[0] === 0x2001 && __fsL101486.g[1] === 0x0000) return {__r:1,v:(false)};
if (__fsL101486.g[0] === 0x0064 && __fsL101486.g[1] === 0xff9b) return {__r:1,v:(false)};
if ((__fsL101486.g[0] & 0xe000) !== 0x2000) return {__r:1,v:(false)};
if (__fsL101486.g[0] === 0x2001 && __fsL101486.g[1] === 0x0db8) return {__r:1,v:(false)};
if (__fsL101486.g[0] === 0x2001 && __fsL101486.g[1] === 0x0002 && __fsL101486.g[2] === 0) return {__r:1,v:(false)};
if (__fsL101486.g[0] === 0x2001 && (__fsL101486.g[1] & 0xfff0) === 0x0010) return {__r:1,v:(false)};
}
function __fsc101489(__fsL101486){
if (__fsL101486.g[0] === 0x2001 && (__fsL101486.g[1] & 0xfff0) === 0x0020) return {__r:1,v:(false)};
if (__fsL101486.g[0] === 0x3fff && (__fsL101486.g[1] & 0xf000) === 0) return {__r:1,v:(false)};
return {__r:1,v:(true)};
}
function isPublicIp(ip){var __fsL101486={__this:this,__args:arguments};__fsL101486.ip=ip;var __hs=[__fsc101487,__fsc101488,__fsc101489];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101486);if(__o&&__o.__r)return __o.v}}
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
async function __fsc101491(__fsL101490){
__fsL101490.u=__fsL101490.u;
try { __fsL101490.u = new URL(__fsL101490.urlStr); } catch (e) { throw new Error('接口地址不对',{cause:e}); }
if (__fsL101490.u.protocol !== 'https:') throw new Error('接口必须是https地址');
if (__fsL101490.u.username || __fsL101490.u.password) throw new Error('接口地址不能带账号密码');
__fsL101490._uport=(__fsL101490.u.port ? parseInt(__fsL101490.u.port, 10) : 443);
if (!(__fsL101490._uport === 443 || __fsL101490._uport === 8443 || (__fsL101490._uport >= 8000 && __fsL101490._uport <= 8999)))
    throw new Error('接口端口不允许，只许443/8443/8000-8999');
__fsL101490.host=(__fsL101490.u.hostname.replace(/^\[|\]$/g, ''));
__fsL101490.pinnedIp=(await resolvePublicHost(__fsL101490.host, __fsL101490.lookupFn));
}
async function __fsc101492(__fsL101490){
return {__r:1,v:(new Promise((resolve, reject) => {
    const data = JSON.stringify(__fsL101490.body || {});
    if (data.length > 256 * 1024) return reject(new Error('请求数据太大'));
    const port = __fsL101490.u.port || 443;
    const req = https.request({ hostname: __fsL101490.pinnedIp, port,
      servername: net.isIP(__fsL101490.host) ? undefined : __fsL101490.host,
      path: __fsL101490.u.pathname + __fsL101490.u.search, method: 'POST', timeout: __fsL101490.timeoutMs || 30000,
      headers: Object.assign({ 'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        Host: (__fsL101490.host.includes(':') ? '[' + __fsL101490.host + ']' : __fsL101490.host) + (__fsL101490.u.port ? ':' + __fsL101490.u.port : '') },
        Object.fromEntries(Object.entries(__fsL101490.headers || {})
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
  }))};
}
async function httpsPostJson(urlStr,body,headers,timeoutMs,lookupFn){var __fsL101490={__this:this,__args:arguments};__fsL101490.urlStr=urlStr;__fsL101490.body=body;__fsL101490.headers=headers;__fsL101490.timeoutMs=timeoutMs;__fsL101490.lookupFn=lookupFn;var __hs=[__fsc101491,__fsc101492];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101490);if(__o&&__o.__r)return __o.v}}
/* 大模型聊天：host 白名单，Key 只在主进程转发不落日志 */
async function __fsc101494(__fsL101493){
if (!__fsL101493.cfg || typeof __fsL101493.cfg !== 'object' || !Array.isArray(__fsL101493.messages) ||
      !__fsL101493.messages.length || __fsL101493.messages.length > 50 ||
      __fsL101493.messages.some(m => !m || !['system', 'user', 'assistant'].includes(m.role) ||
        typeof m.content !== 'string' || m.content.length > 8000))
    throw new Error('大模型请求格式不对');
__fsL101493.provider=(LLM_HOSTS[__fsL101493.cfg && __fsL101493.cfg.provider] ? __fsL101493.cfg.provider : 'glm');
__fsL101493.host=(LLM_HOSTS[__fsL101493.provider]);
__fsL101493.path=(__fsL101493.provider === 'glm' ? '/api/paas/v4/chat/completions'
    : __fsL101493.provider === 'qwen' ? '/compatible-mode/v1/chat/completions' : '/chat/completions');
if (!__fsL101493.cfg || !__fsL101493.cfg.key) throw new Error('大模型未配置Key（总后台下发）');
}
async function __fsc101495(__fsL101493){
__fsL101493.r=(await httpsPostJson('https://' + __fsL101493.host + __fsL101493.path,
    { model: String(__fsL101493.cfg.model || '').slice(0, 100), messages: __fsL101493.messages.map(m => ({ role: m.role, content: m.content })), temperature: 0.6 },
    { Authorization: 'Bearer ' + __fsL101493.cfg.key }, 60000));
__fsL101493.t=(__fsL101493.r.data && __fsL101493.r.data.choices && __fsL101493.r.data.choices[0] && __fsL101493.r.data.choices[0].message
    && __fsL101493.r.data.choices[0].message.content);
if (__fsL101493.t) return {__r:1,v:({ ok: true, text: __fsL101493.t })};
__fsL101493.msg=((__fsL101493.r.data && __fsL101493.r.data.error && (__fsL101493.r.data.error.message || __fsL101493.r.data.error)) || ('HTTP ' + __fsL101493.r.status));
throw new Error('大模型返回异常：' + String(__fsL101493.msg).slice(0, 160));
}
async function llmChat(cfg,messages){var __fsL101493={__this:this,__args:arguments};__fsL101493.cfg=cfg;__fsL101493.messages=messages;var __hs=[__fsc101494,__fsc101495];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101493);if(__o&&__o.__r)return __o.v}}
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
