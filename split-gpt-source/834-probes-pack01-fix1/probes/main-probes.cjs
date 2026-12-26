#!/usr/bin/env node
/* 834 pack01 fix1 main.js 线探针: R015/T657/T669/T799
   抽取 src-fixed/main.js(及正式源码作 before 对照)中的函数真实执行,
   不启动 Electron。openssl 生成临时自签证书验证 17888 HTTPS/fail-closed。
   逐 ID 写 ../logs/{R015,T657,T669,T799}/{probe.log,result.json,integrity.json} */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const crypto = require('crypto'), https = require('https'), http = require('http');
const { execFileSync } = require('child_process');

const PACK = path.resolve(__dirname, '..');
const FIXED = path.join(PACK, 'src-fixed', 'main.js');
const ORIG = path.join(os.homedir(), 'workspace', '.dscj-build', 'app', 'main.js');
const fixedSrc = fs.readFileSync(FIXED, 'utf8');
const origSrc = fs.readFileSync(ORIG, 'utf8');
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

/* ---- 按大括号配平抽取函数原文(跳过字符串/注释) ---- */
function extract(src, name) {
  const re = new RegExp('(?:async\\s+)?function\\s+' + name + '\\s*\\(');
  const m = re.exec(src);
  if (!m) return null;
  let i = src.indexOf('{', m.index), depth = 0;
  for (let j = i; j < src.length; j++) {
    const c = src[j], n = src[j + 1];
    if (c === '/' && n === '/') { while (j < src.length && src[j] !== '\n') j++; continue; }
    if (c === '/' && n === '*') { j = src.indexOf('*/', j) + 1; continue; }
    if (c === "'" || c === '"' || c === '`') {
      j++;
      while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; j++; }
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return src.slice(m.index, j + 1);
  }
  return null;
}
function segment(src, from, to) {
  const a = src.indexOf(from), b = src.indexOf(to, a);
  return (a < 0 || b < 0) ? '' : src.slice(a, b);
}

/* ---- 打印助手沙箱: 真实执行抽取函数, userData 指向临时目录 ---- */
function printSandbox(src) {
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'dscj-probe-'));
  const names = ['lanHostOk', 'lanOriginOk', 'lanGuardOk', 'lanCorsOrigin',
    'printAgentToken', 'printAgentTokenOk', 'printAgentSubnetOk', 'printAgentAuthOk'];
  let code = 'let printAgentTokenCache=""; let printAgentTokenExpiresAt=0;\n'
    + 'const PRINT_TOKEN_TTL_MS = 30*86400000;\n';
  for (const n of names) { const f = extract(src, n); if (!f) throw new Error('extract fail ' + n); code += f + '\n'; }
  const replay = extract(src, 'printAgentReplayOk');
  if (replay) code += 'const _printNonces = new Map();\n' + replay + '\n';
  code += 'return {' + names.join(',') + (replay ? ',printAgentReplayOk,_printNonces' : '')
    + ', getExpiresAt: () => printAgentTokenExpiresAt};';
  const app = { getPath: () => userData };
  const fn = new Function('app', 'fs', 'path', '_os', 'require', 'Buffer', 'console', code);
  const api = fn(app, fs, path, os, require, Buffer, console);
  api._userData = userData;
  return api;
}
const req = (ip, headers) => ({ headers: headers || {}, socket: { remoteAddress: ip } });

const results = { R015: [], T657: [], T669: [], T799: [] };
const before = { R015: {}, T657: {}, T669: {}, T799: {} };
const after = { R015: {}, T657: {}, T669: {}, T799: {} };
function check(id, name, pass, detail) {
  results[id].push({ name, pass: !!pass, detail: String(detail == null ? '' : detail) });
  console.log(`[${id}] ${pass ? 'PASS' : 'FAIL'} ${name} ${detail || ''}`);
}

async function main() {
  /* ================= R015 矩阵 ================= */
  const F = printSandbox(fixedSrc), O = printSandbox(origSrc);
  const tok = F.printAgentToken(), tokO = O.printAgentToken();
  const nicIp = Object.values(os.networkInterfaces()).flat()
    .find(a => a && !a.internal && (a.family === 'IPv4' || a.family === 4));
  const matrix = [
    ['localhost 空令牌', '127.0.0.1', {}, false],
    ['localhost 错令牌', '127.0.0.1', { 'x-print-token': 'wrong-token-value' }, false],
    ['localhost 对令牌', '127.0.0.1', { 'x-print-token': tok }, true],
    ['::1 空令牌', '::1', {}, false],
    ['LAN 空令牌', '192.168.1.50', {}, false],
    ['LAN 错令牌', '192.168.1.50', { 'x-print-token': 'wrong-token-value' }, false],
    ['LAN 对令牌', '192.168.1.50', { 'x-print-token': tok }, true],
    ['LAN ::ffff 对令牌', '::ffff:192.168.1.50', { 'x-print-token': tok }, true],
    ['公网 对令牌(子网拒)', '8.8.8.8', { 'x-print-token': tok }, false],
  ];
  if (nicIp) {
    // 本机网卡 IP 若不在私有子网白名单(如 VM 的 198.19.x), 对令牌也应被子网拒
    const nicInSubnet = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(nicIp.address);
    matrix.push(['本机网卡IP(' + nicIp.address + ') 空令牌', nicIp.address, {}, false],
      ['本机网卡IP(' + nicIp.address + ') 对令牌', nicIp.address, { 'x-print-token': tok }, nicInSubnet]);
  }
  for (const [name, ip, h, want] of matrix) {
    const got = F.printAgentAuthOk(req(ip, h));
    check('R015', 'auth ' + name, got === want, `got=${got} want=${want}`);
  }
  before.R015.localhostNoToken = O.printAgentAuthOk(req('127.0.0.1', {}));
  before.R015.lanNoToken = O.printAgentAuthOk(req('192.168.1.50', {}));
  if (nicIp) before.R015.nicNoToken = O.printAgentAuthOk(req(nicIp.address, {}));
  after.R015.localhostNoToken = F.printAgentAuthOk(req('127.0.0.1', {}));
  after.R015.lanNoToken = F.printAgentAuthOk(req('192.168.1.50', {}));
  if (nicIp) after.R015.nicNoToken = F.printAgentAuthOk(req(nicIp.address, {}));
  check('R015', 'before localhost 免验存在(对照)', before.R015.localhostNoToken === true, before.R015.localhostNoToken);
  check('R015', 'after localhost 免验取消', after.R015.localhostNoToken === false, after.R015.localhostNoToken);

  const origins = [
    ['无Origin', {}, true],
    ['同host http', { host: '127.0.0.1:18080', origin: 'http://127.0.0.1:18080' }, true],
    ['同host https', { host: '192.168.1.10:17888', origin: 'https://192.168.1.10:17888' }, true],
    ['null Origin', { host: '127.0.0.1:18080', origin: 'null' }, false],
    ['file Origin', { host: '127.0.0.1:18080', origin: 'file://' }, false],
    ['file路径 Origin', { host: '127.0.0.1:18080', origin: 'file:///C:/app/index.html' }, false],
    ['外站 Origin', { host: '127.0.0.1:18080', origin: 'https://evil.example' }, false],
    ['同IP异端口 Origin', { host: '127.0.0.1:18080', origin: 'http://127.0.0.1:9999' }, false],
  ];
  for (const [name, h, want] of origins) {
    const got = F.lanOriginOk(req('127.0.0.1', h));
    check('R015', 'origin ' + name, got === want, `got=${got} want=${want}`);
  }
  before.R015.nullOrigin = O.lanOriginOk(req('127.0.0.1', { host: '127.0.0.1:18080', origin: 'null' }));
  before.R015.fileOrigin = O.lanOriginOk(req('127.0.0.1', { host: '127.0.0.1:18080', origin: 'file://' }));
  after.R015.nullOrigin = F.lanOriginOk(req('127.0.0.1', { host: '127.0.0.1:18080', origin: 'null' }));
  after.R015.fileOrigin = F.lanOriginOk(req('127.0.0.1', { host: '127.0.0.1:18080', origin: 'file://' }));
  check('R015', 'CORS null 不回显', F.lanCorsOrigin(req('127.0.0.1', { host: '127.0.0.1:18080', origin: 'null' })) === '');
  check('R015', 'CORS 同源回显', F.lanCorsOrigin(req('127.0.0.1', { host: '127.0.0.1:18080', origin: 'http://127.0.0.1:18080' })) === 'http://127.0.0.1:18080');
  const handlerSeg = segment(fixedSrc, "if (req.method === 'POST' && (req.url === '/print'", 'send(404');
  check('R015', '/drawer 与 /print 同等验令牌+防重放(静态)',
    handlerSeg.includes('printAgentAuthOk(req)') && handlerSeg.includes('printAgentReplayOk(req)')
    && !handlerSeg.includes("req.url === '/drawer' ? printAgentTokenOk"), '');
  after.R015.verdict = '所有来源须令牌+子网; null/file/外站 Origin 拒';
  before.R015.verdict = 'localhost/本机网卡免验; null/file Origin 放行';

  /* ================= T799 重放/绑定/轮换撤销 ================= */
  const now = Date.now();
  const rp = (ts, nonce) => F.printAgentReplayOk(req('127.0.0.1',
    { 'x-print-timestamp': String(ts), 'x-print-nonce': nonce }), now);
  check('T799', '新鲜时间戳+nonce 通过', rp(now, 'nonce-0001-abcd') === true);
  check('T799', '同 nonce 重放拒绝', rp(now, 'nonce-0001-abcd') === false);
  check('T799', '过期时间戳(-6min)拒绝', rp(now - 6 * 60000, 'nonce-0002-abcd') === false);
  check('T799', '未来时间戳(+6min)拒绝', rp(now + 6 * 60000, 'nonce-0003-abcd') === false);
  check('T799', '边界内(-4min)通过', rp(now - 4 * 60000, 'nonce-0004-abcd') === true);
  check('T799', '秒级时间戳兼容', rp(Math.floor(now / 1000), 'nonce-0005-abcd') === true);
  check('T799', '缺 nonce 拒绝', F.printAgentReplayOk(req('127.0.0.1', { 'x-print-timestamp': String(now) }), now) === false);
  check('T799', '缺时间戳拒绝', F.printAgentReplayOk(req('127.0.0.1', { 'x-print-nonce': 'nonce-0006-abcd' }), now) === false);
  check('T799', '短 nonce 拒绝', rp(now, 'short') === false);
  // 缓存清理: 11 分钟后旧 nonce 被清, 可重新使用(带新鲜时间戳)
  const later = now + 11 * 60000;
  const reuse = F.printAgentReplayOk(req('127.0.0.1',
    { 'x-print-timestamp': String(later), 'x-print-nonce': 'nonce-0001-abcd' }), later);
  check('T799', 'nonce 缓存过期清理后可复用', reuse === true, 'cacheSize=' + F._printNonces.size);
  before.T799.replayGuard = !!extract(origSrc, 'printAgentReplayOk');
  after.T799.replayGuard = true;
  check('T799', 'before 无防重放(对照)', before.T799.replayGuard === false);
  check('T799', '18080 只绑 127.0.0.1(静态)',
    fixedSrc.includes("server.listen(18080, '127.0.0.1'") && !fixedSrc.includes("server.listen(18080, '0.0.0.0'"));
  before.T799.bind = origSrc.includes("server.listen(18080, '0.0.0.0'") ? '0.0.0.0' : '?';
  after.T799.bind = '127.0.0.1 (LAN 借打印停用待 TLS)';
  // 轮换=撤销: 旧令牌立即失效
  const oldTok = F.printAgentToken();
  check('T799', '轮换前旧令牌可用', F.printAgentAuthOk(req('127.0.0.1', { 'x-print-token': oldTok })) === true);
  const newTok = F.printAgentToken(true);
  check('T799', '轮换生成新令牌', !!newTok && newTok !== oldTok);
  check('T799', '撤销验证: 旧令牌失效', F.printAgentAuthOk(req('127.0.0.1', { 'x-print-token': oldTok })) === false);
  check('T799', '撤销验证: 新令牌可用', F.printAgentAuthOk(req('127.0.0.1', { 'x-print-token': newTok })) === true);
  const persisted = JSON.parse(fs.readFileSync(path.join(F._userData, 'print-agent.json'), 'utf8'));
  check('T799', '轮换已持久化(重启不复活旧令牌)', persisted.token === newTok);
  before.T799.verdict = '绑 0.0.0.0 明文 LAN 可达, 无时间戳/nonce 防重放';
  after.T799.verdict = '绑 127.0.0.1, POST 须时间戳±5min+一次性 nonce, 轮换使旧令牌失效';

  /* ================= T657/T669 TLS + 明文密码 ================= */
  const kdsSeg = extract(fixedSrc, 'kdsStartHttp') || '';
  const tlsSeg = extract(fixedSrc, 'lanTlsOptions') || '';
  const loginSeg = extract(fixedSrc, 'kdsLoginVerify') || '';
  const loginSegO = extract(origSrc, 'kdsLoginVerify') || '';
  check('T657', '17888 用 https.createServer(静态)', kdsSeg.includes('https.createServer(tlsOpts'));
  check('T657', '17888 无 http.createServer(静态)', !kdsSeg.includes('http.createServer'));
  check('T669', 'MM 共用同一 17888 HTTPS 服务(静态注释+handler)',
    fixedSrc.includes('副机经局域网 HTTPS 17888 /mm/*') && kdsSeg.includes('kdsHttpHandler'));
  const httpCount = (fixedSrc.match(/http\.createServer/g) || []).length;
  const printSeg = segment(fixedSrc, 'function startPrintAgent()', 'dscj-print-agent-token');
  check('T669', '全文件仅剩打印助手一处 http.createServer 且绑回环',
    httpCount === 1 && printSeg.includes('http.createServer') && printSeg.includes("'127.0.0.1'"), 'count=' + httpCount);
  check('T657', '证书来源 env+userData/lan-tls(静态)',
    tlsSeg.includes('DSCJ_LAN_TLS_CERT') && tlsSeg.includes('DSCJ_LAN_TLS_KEY')
    && tlsSeg.includes("'lan-tls'") && tlsSeg.includes("'cert.pem'") && tlsSeg.includes("'key.pem'"));
  check('T657', '无证书 fail-closed 不监听(静态)', kdsSeg.includes('if (!tlsOpts)') && kdsSeg.includes('kdsLog(') && kdsSeg.includes('不降级'));
  check('T657', 'https 已在文件头 require', /^const https = require\('https'\);/m.test(fixedSrc));
  check('T657', '登录无明文 password 回退(静态)',
    !loginSeg.includes('kdsVerifyPinAsync') && loginSeg.includes("challenge_required")
    && loginSegO.includes('kdsVerifyPinAsync'));
  check('T669', '注释不再写接受明文/迁移期(静态)',
    !fixedSrc.includes('明文password仅迁移期') && !fixedSrc.includes('迁移期明文登录')
    && fixedSrc.includes('明文 password 不再接受'));
  before.T657.server = 'http.createServer 明文 17888'; after.T657.server = 'https.createServer, 无证书 fail-closed';
  before.T669.server = before.T657.server; after.T669.server = after.T657.server;
  before.T657.passwordFallback = true; after.T657.passwordFallback = false;
  before.T669.passwordFallback = true; after.T669.passwordFallback = false;

  // kdsLoginVerify 真实执行: 明文 password(员工无 login_key, PIN 验对)
  async function loginProbe(src) {
    const code = extract(src, 'kdsLoginVerify')
      + '\nreturn kdsLoginVerify;';
    const emp = { emp_no: 'E1', pin_hash: 'h', salt: 's' }; // 无 login_key
    const fn = new Function('kdsLoginRateLimited', 'kdsGetEmployee', 'kdsNonceDb',
      'kdsChallenges', 'kdsCrypto', 'kdsLoginFail', 'kdsDeviceStatus',
      'kdsVerifyPinAsync', 'kdsHashPinAsync', 'kdsLoginFails', code);
    const verify = fn(() => false, () => emp, () => null, new Map(), crypto,
      () => {}, () => null, async () => true, async () => 'x', new Map());
    return verify('kds', { emp_no: 'E1', device_id: 'dev1', password: '1234' },
      req('192.168.1.50', {}));
  }
  const loginBefore = await loginProbe(origSrc);
  const loginAfter = await loginProbe(fixedSrc);
  check('T657', 'before 明文 password 可登录(对照)', loginBefore.ok === true, JSON.stringify(loginBefore.error || 'ok'));
  check('T657', 'after 明文 password 拒(challenge_required)',
    loginAfter.ok !== true && loginAfter.error === 'challenge_required', JSON.stringify(loginAfter));
  check('T669', 'after MM/KDS 同一登录校验拒明文', loginAfter.error === 'challenge_required');

  // openssl 临时自签证书 + kdsStartHttp 真实执行
  const tlsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dscj-tls-'));
  const certPath = path.join(tlsDir, 'cert.pem'), keyPath = path.join(tlsDir, 'key.pem');
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-keyout', keyPath,
    '-out', certPath, '-days', '1', '-nodes', '-subj', '/CN=localhost',
    '-addext', 'subjectAltName=IP:127.0.0.1,DNS:localhost'], { stdio: 'pipe' });
  check('T657', 'openssl 临时自签证书生成', fs.existsSync(certPath) && fs.existsSync(keyPath));

  function kdsSandbox(env, userData) {
    const logs = [];
    const code = 'let kdsHttpServer=null; let kdsLanStopping=false; let kdsHttpRetryTimer=null;\n'
      + 'const KDS_HTTP_PORT=0; const kdsPosId="probe-pos";\n'
      + extract(fixedSrc, 'lanTlsOptions') + '\n' + extract(fixedSrc, 'kdsStartHttp') + '\n'
      + 'return {lanTlsOptions, kdsStartHttp, get server(){return kdsHttpServer;}};';
    const fn = new Function('app', 'fs', 'path', 'https', 'process', 'console',
      'kdsLog', 'kdsHttpHandler', code);
    const api = fn({ getPath: () => userData }, fs, path, https, { env }, console,
      (m) => logs.push(m),
      (rq, rs) => { rs.writeHead(200, { 'Content-Type': 'application/json' }); rs.end('{"ok":true}'); });
    api.logs = logs;
    return api;
  }
  // 无证书 fail-closed
  const emptyUd = fs.mkdtempSync(path.join(os.tmpdir(), 'dscj-nocert-'));
  const noCert = kdsSandbox({}, emptyUd);
  check('T657', '无证书 lanTlsOptions=null', noCert.lanTlsOptions() === null);
  noCert.kdsStartHttp();
  check('T657', '无证书 fail-closed: 不监听 + kdsLog',
    noCert.server === null && noCert.logs.some(l => l.includes('未启动') && l.includes('证书')),
    noCert.logs.join(' | '));
  check('T669', '无证书 MM 同样不可用(同一服务不监听)', noCert.server === null);
  // env 证书
  const envUd = fs.mkdtempSync(path.join(os.tmpdir(), 'dscj-envcert-'));
  const withEnv = kdsSandbox({ DSCJ_LAN_TLS_CERT: certPath, DSCJ_LAN_TLS_KEY: keyPath }, envUd);
  const opts = withEnv.lanTlsOptions();
  check('T657', 'env 证书可读', !!opts && opts.cert.length > 0 && opts.key.length > 0);
  // userData/lan-tls 证书
  const udTls = fs.mkdtempSync(path.join(os.tmpdir(), 'dscj-udtls-'));
  fs.mkdirSync(path.join(udTls, 'lan-tls'));
  fs.copyFileSync(certPath, path.join(udTls, 'lan-tls', 'cert.pem'));
  fs.copyFileSync(keyPath, path.join(udTls, 'lan-tls', 'key.pem'));
  check('T669', 'userData/lan-tls 证书可读', !!kdsSandbox({}, udTls).lanTlsOptions());

  withEnv.kdsStartHttp();
  await new Promise((resolve, reject) => {
    if (!withEnv.server) return reject(new Error('https server not created'));
    if (withEnv.server.listening) return resolve();
    withEnv.server.once('listening', resolve); withEnv.server.once('error', reject);
  });
  const port = withEnv.server.address().port;
  const httpsGet = () => new Promise((resolve) => {
    const r = https.get({ host: '127.0.0.1', port, path: '/', rejectUnauthorized: false },
      (res) => { let d = ''; res.on('data', c => d += c); res.on('end', () => resolve({ status: res.statusCode, body: d })); });
    r.on('error', (e) => resolve({ error: e.code || e.message }));
  });
  const httpGet = () => new Promise((resolve) => {
    const r = http.get({ host: '127.0.0.1', port, path: '/' },
      (res) => { let d = ''; res.on('data', c => d += c); res.on('end', () => resolve({ status: res.statusCode, body: d })); });
    r.on('error', (e) => resolve({ error: e.code || e.message }));
    r.setTimeout(3000, () => { r.destroy(); resolve({ error: 'timeout' }); });
  });
  const hg = await httpsGet();
  check('T657', 'TLS 通: https GET 200', hg.status === 200 && hg.body.includes('"ok":true'), JSON.stringify(hg));
  const pg = await httpGet();
  check('T657', '明文 HTTP 连不上 TLS 端口', pg.status !== 200 && !!pg.error, JSON.stringify(pg));
  check('T669', 'MM 端口同为 TLS(明文拒)', pg.status !== 200);
  await new Promise(r => withEnv.server.close(r));
  after.T657.verdict = 'HTTPS 17888 + 只挑战 proof; 无证书不监听';
  before.T657.verdict = '明文 HTTP 17888 + 明文 password 迁移回退';
  after.T669.verdict = after.T657.verdict; before.T669.verdict = before.T657.verdict;

  /* ================= 写日志 ================= */
  let nodeCheck = 'ok';
  try { execFileSync('node', ['--check', FIXED], { stdio: 'pipe' }); }
  catch (e) { nodeCheck = 'FAIL: ' + e.message; }
  const integrity = {
    original: { path: ORIG, sha256: sha(ORIG) },
    fixed: { path: FIXED, sha256: sha(FIXED) },
    patch: { path: path.join(PACK, 'patches', 'main.patch'),
      sha256: sha(path.join(PACK, 'patches', 'main.patch')) },
    probe: { path: __filename, sha256: sha(__filename) },
    nodeCheck, generatedAt: new Date().toISOString(),
  };
  let allPass = nodeCheck === 'ok';
  for (const id of Object.keys(results)) {
    const pass = results[id].every(c => c.pass);
    allPass = allPass && pass;
    const dir = path.join(PACK, 'logs', id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'probe.log'),
      results[id].map(c => `${c.pass ? 'PASS' : 'FAIL'} ${c.name} ${c.detail}`).join('\n') + '\n');
    fs.writeFileSync(path.join(dir, 'result.json'), JSON.stringify({
      id, pass, before: before[id], after: after[id], checks: results[id],
    }, null, 2) + '\n');
    fs.writeFileSync(path.join(dir, 'integrity.json'),
      JSON.stringify(Object.assign({ id }, integrity), null, 2) + '\n');
    console.log(`== ${id}: ${results[id].filter(c => c.pass).length}/${results[id].length} pass`);
  }
  console.log('node --check:', nodeCheck);
  if (!allPass) process.exitCode = 1;
}
main().catch(e => { console.error('PROBE ERROR', e); process.exitCode = 1; });
