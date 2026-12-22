'use strict';
/* Behavior regression tests for the 3 AST helper extractions (ast3-fix):
   ipc-session __ipcNormPath/__ipcHotPathOk/__ipcSenderPathOk,
   login part-02 __loginFirstSetup/__loginSentinel,
   print-raw __rawSpoolPrint/__stripDrawerKick.
   Helpers are extracted verbatim (balanced braces) from the split product
   source and executed in vm contexts with stubbed globals. No source copy
   is maintained here: if a helper disappears/renames, extraction fails. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', 'gpt-fix-gate', 'app');
let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); }
}
function extract(file, name) {
  const s = fs.readFileSync(path.join(APP, file), 'utf8');
  const i = s.indexOf('function ' + name + '(');
  if (i < 0) throw new Error('helper not found: ' + name + ' in ' + file);
  let depth = 0, j = s.indexOf('{', i), started = false;
  for (; j < s.length; j++) {
    if (s[j] === '{') { depth++; started = true; }
    else if (s[j] === '}') { depth--; if (started && depth === 0) break; }
  }
  return s.slice(i, j + 1);
}
function load(file, names, sandbox) {
  const code = names.map(n => extract(file, n)).join('\n') +
    '\n;({' + names.map(n => n + ':' + n).join(',') + '})';
  sandbox = sandbox || {};
  if (!sandbox.URL) sandbox.URL = URL;
  if (!sandbox.Buffer) sandbox.Buffer = Buffer;
  if (!sandbox.console) sandbox.console = console;
  if (!sandbox.setTimeout) sandbox.setTimeout = setTimeout;
  return vm.runInNewContext(code, sandbox);
}

/* ---------- ipc-session helpers ---------- */
{
  const H = load('main/security/ipc-session.js',
    ['__ipcNormPath', '__ipcHotPathOk', '__ipcSenderPathOk']);
  t('normPath backslash+case', H.__ipcNormPath('C:\\App\\INDEX.HTML') === 'c:/app/index.html');
  t('normPath null/empty', H.__ipcNormPath(null) === '' && H.__ipcNormPath('') === '');
  const L = { app: { getPath: () => 'C:\\Users\\x\\AppData\\Roaming\\dscj' },
              ctx: { appDir: 'C:\\Program Files\\dscj\\app' },
              BrowserWindow: { getAllWindows: () => [win] } };
  const wc = {}; const win = { isDestroyed: () => false, webContents: wc };
  t('hotPath ok', H.__ipcHotPathOk(L, 'c:/users/x/appdata/roaming/dscj/hot-update/v9/index.html') === true);
  t('hotPath nested dir rejected', H.__ipcHotPathOk(L, 'c:/users/x/appdata/roaming/dscj/hot-update/a/b/index.html') === false);
  t('hotPath suffix rejected', H.__ipcHotPathOk(L, 'c:/users/x/appdata/roaming/dscj/hot-update/v9/index.html.evil') === false);
  t('hotPath other root rejected', H.__ipcHotPathOk(L, 'c:/evil/hot-update/v9/index.html') === false);
  const ev = (url, extra) => Object.assign(
    { sender: wc, senderFrame: { parent: null, url } }, extra || {});
  t('sender app index.html', H.__ipcSenderPathOk(L, ev('file:///C:/Program%20Files/dscj/app/index.html')) === true);
  t('sender renderer/index.html', H.__ipcSenderPathOk(L, ev('file:///C:/Program%20Files/dscj/app/renderer/index.html')) === true);
  t('sender INDEX.HTML uppercase', H.__ipcSenderPathOk(L, ev('file:///C:/Program%20Files/dscj/app/INDEX.HTML')) === true);
  t('sender other page rejected', H.__ipcSenderPathOk(L, ev('file:///C:/Program%20Files/dscj/app/waiter.html')) === false);
  t('sender suffix trick rejected', H.__ipcSenderPathOk(L, ev('file:///C:/Program%20Files/dscj/app/index.html.evil')) === false);
  t('sender prefix-dir trick rejected', H.__ipcSenderPathOk(L, ev('file:///C:/Program%20Files/dscj/app2/index.html')) === false);
  t('sender remote rejected', H.__ipcSenderPathOk(L, ev('https://evil.example/index.html')) === false);
  t('sender subframe rejected', H.__ipcSenderPathOk(L,
    { sender: wc, senderFrame: { parent: {}, url: 'file:///C:/Program%20Files/dscj/app/index.html' } }) === false);
  t('sender missing frame rejected', H.__ipcSenderPathOk(L, { sender: wc }) === false);
  t('sender unknown window rejected', H.__ipcSenderPathOk(L,
    { sender: {}, senderFrame: { parent: null, url: 'file:///C:/Program%20Files/dscj/app/index.html' } }) === false);
  t('sender hot-update ok', H.__ipcSenderPathOk(L,
    ev('file:///C:/Users/x/AppData/Roaming/dscj/hot-update/v9/index.html')) === true);
  t('sender null event rejected', H.__ipcSenderPathOk(L, null) === false);
}

/* ---------- login helpers ---------- */
async function loginTests() {
  const calls = [];
  const sb = {
    console, setTimeout: (f) => { calls.push('timeout'); return 0; },
    loginFail: (m, f) => calls.push(['loginFail', m, f]),
    merchantPassHash: (mid, pw) => 'H(' + mid + ':' + pw + ')',
    merchantPassVerify: (mid, pw, h) => h === 'H(' + mid + ':' + pw + ')',
    render: () => calls.push('render'),
    $: () => ({ focus: () => calls.push('focus') }),
    log: (...a) => calls.push(['log', ...a]),
    loginSetup: null, loginErr: '',
    window: {}, sessionStorage: { setItem: (k, v) => calls.push(['token', k, v]) },
    secLoginOk: k => calls.push(['secOk', k]),
    secLoginFail: k => calls.push(['secFail', k]),
    saveRememberedLogin: (x, pw) => calls.push(['saveRem', pw]),
    forgetRememberedLogin: () => calls.push('forgetRem'),
    _rolePreview: 'x',
    __fsc106162: L => calls.push(['finish', L.mid]),
  };
  const H = load('renderer/modules/staff/02-login-cloud-kds/part-01.parts/part-02.js',
    ['__loginFirstSetup', '__loginSentinel'], sb);
  const base = () => ({ mid: 'm1', acc: 'boss', pw: 'secret1', remember: true,
                        x: { storeName: '店' }, lockKey: 'k1' });
  // first setup: short pw
  let L = base(); L.pw = '123';
  let r = H.__loginFirstSetup(L);
  t('firstSetup short pw rejected', r && r.__r === 1 && calls.some(c => Array.isArray(c) && /至少 6 位/.test(c[1])));
  // first entry: prompts confirm, stores pending setup
  calls.length = 0; sb.loginSetup = null; L = base();
  r = H.__loginFirstSetup(L);
  t('firstSetup first entry prompts', r && r.__r === 1 && sb.loginSetup && sb.loginSetup.hash === 'H(m1:secret1)'
    && /再输一次/.test(sb.loginErr));
  // mismatch: clears setup + fail
  calls.length = 0; L = base(); L.pw = 'secret2';
  r = H.__loginFirstSetup(L);
  t('firstSetup mismatch clears', r && r.__r === 1 && sb.loginSetup === null
    && calls.some(c => Array.isArray(c) && /两次密码不一样/.test(c[1])));
  // match: sets passHash, returns null (fallthrough)
  sb.loginSetup = { mid: 'm1', acc: 'boss', hash: 'H(m1:secret1)', remember: true };
  L = base(); r = H.__loginFirstSetup(L);
  t('firstSetup match sets hash', r === null && L.x.passHash === 'H(m1:secret1)' && L.x.passChanged === 1
    && sb.loginSetup === null);
  // sentinel: no bridge
  calls.length = 0; sb.window = {}; L = base();
  r = H.__loginSentinel(L);
  t('sentinel no bridge fails closed', r && r.__r === 1
    && calls.some(c => Array.isArray(c) && /登录验证不可用/.test(c[1])));
  // sentinel: ok + token + remember
  calls.length = 0;
  sb.window = { dscjSession: { login: async () => ({ ok: true, token: 'tok1' }) } };
  L = base(); H.__loginSentinel(L);
  await new Promise(res => setImmediate(res));
  t('sentinel ok stores token+remember+finish',
    calls.some(c => Array.isArray(c) && c[0] === 'token' && c[2] === 'tok1')
    && calls.some(c => Array.isArray(c) && c[0] === 'saveRem')
    && calls.some(c => Array.isArray(c) && c[0] === 'finish')
    && calls.some(c => Array.isArray(c) && c[0] === 'secOk'));
  // sentinel: ok, no remember -> forget
  calls.length = 0; L = base(); L.remember = false; H.__loginSentinel(L);
  await new Promise(res => setImmediate(res));
  t('sentinel ok no-remember forgets', calls.includes('forgetRem'));
  // sentinel: bad password
  calls.length = 0;
  sb.window = { dscjSession: { login: async () => ({ ok: false }) } };
  H.__loginSentinel(base());
  await new Promise(res => setImmediate(res));
  t('sentinel bad pw counts fail', calls.some(c => Array.isArray(c) && c[0] === 'secFail')
    && calls.some(c => Array.isArray(c) && /密码不对/.test(c[1])));
  // sentinel: bridge rejects
  calls.length = 0;
  sb.window = { dscjSession: { login: async () => { throw new Error('x'); } } };
  H.__loginSentinel(base());
  await new Promise(res => setImmediate(res));
  t('sentinel bridge error fails', calls.some(c => Array.isArray(c) && /登录验证失败/.test(c[1])));
}

/* ---------- print-raw helpers ---------- */
async function printTests() {
  const H = load('main/print/print-raw.js', ['__rawSpoolPrint', '__stripDrawerKick'],
    { Buffer, console, setTimeout });
  const kick = [0x1B, 0x70, 0, 25, 250];
  let r = H.__stripDrawerKick(Buffer.from([0x41, 0x42]));
  t('strip no kick unchanged', r.stripped === false && r.buf.equals(Buffer.from([0x41, 0x42])));
  r = H.__stripDrawerKick(Buffer.from([0x41, ...kick, 0x42]));
  t('strip kick removed', r.stripped === true && r.buf.equals(Buffer.from([0x41, 0x42])));
  r = H.__stripDrawerKick(Buffer.from([...kick, ...kick]));
  t('strip double kick', r.stripped === true && r.buf.length === 0);
  r = H.__stripDrawerKick(Buffer.from([0x41, 0x1B, 0x70, 0])); // truncated kick at end
  t('strip truncated kick kept', r.stripped === false && r.buf.length === 4);
  r = H.__stripDrawerKick(Buffer.from([0x1B, 0x71, 0, 25, 250])); // ESC q, not kick
  t('strip non-kick ESC kept', r.stripped === false && r.buf.length === 5);
  // rawSpoolPrint with stubbed L
  const mkL = (execImpl, writeImpl) => {
    const files = {};
    return { files,
      path: require('path'), app: { getPath: () => '/tmp-stub' },
      fs: { writeFileSync: writeImpl || ((f, c) => { files[f] = c; }),
            unlinkSync: f => { delete files[f]; } },
      execFile: execImpl };
  };
  let seen = null;
  let L = mkL((cmd, args, opts, cb) => { seen = { cmd, args }; cb(null, 'OK\n', ''); });
  const okRes = await H.__rawSpoolPrint(L, "O'Brien打印机", Buffer.from([1, 2]), '单');
  const ps1 = Object.values(L.files).join(''); // cleaned up -> empty
  t('rawSpool OK resolves true + temp cleaned', okRes === true && Object.keys(L.files).length === 0);
  t('rawSpool invokes powershell -File', seen && seen.cmd === 'powershell.exe' && seen.args.includes('-File'));
  // quote escaping: capture script before cleanup via write hook
  let script = '';
  L = mkL((cmd, args, opts, cb) => cb(null, 'OK', ''),
          (f, c) => { if (String(f).endsWith('.ps1')) script = String(c); });
  await H.__rawSpoolPrint(L, "O'Brien", Buffer.from([1]), "t'x");
  t('rawSpool escapes single quotes', script.includes("O''Brien") && script.includes("t''x"));
  // non-OK output rejects with reason
  L = mkL((cmd, args, opts, cb) => cb(null, 'OpenPrinter失败 5', ''));
  let err = null;
  try { await H.__rawSpoolPrint(L, 'P1', Buffer.from([1]), 't'); } catch (e) { err = e; }
  t('rawSpool non-OK rejects', !!err && /OpenPrinter失败 5/.test(err.message));
  // timeout killed rejects as timeout, not hang/false-success
  L = mkL((cmd, args, opts, cb) => { const e = new Error('killed'); e.killed = true; cb(e, '', ''); });
  err = null;
  try { await H.__rawSpoolPrint(L, 'P1', Buffer.from([1]), 't'); } catch (e) { err = e; }
  t('rawSpool timeout rejects', !!err && /打印超时/.test(err.message));
  // tmp write failure rejects
  L = mkL((cmd, args, opts, cb) => cb(null, 'OK', ''), () => { throw new Error('disk full'); });
  err = null;
  try { await H.__rawSpoolPrint(L, 'P1', Buffer.from([1]), 't'); } catch (e) { err = e; }
  t('rawSpool write failure rejects', !!err && /disk full/.test(err.message));
}

(async () => {
  await loginTests();
  await printTests();
  console.log(`TOTAL pass=${pass} fail=${fail}`);
  if (fail) process.exitCode = 1;
})().catch(e => { console.error('HARNESS ERROR', e); process.exitCode = 2; });
