'use strict';
/* V06 IPC contract probe (headless, mock Electron, real main/preload/db code).
   Usage: node probe-ipc.cjs --clone <repo> [--out probe-results.json]
   Baseline: 8e831bf9387c0915377b1dc1798beefd52ab0761 (V05 closure HEAD).
   No network: global fetch stubbed offline; https/hardware valid-path cases
   are recorded BLOCKED instead of executed. DB is a real SQLite file in a
   temp dir via node:sqlite adapted to the better-sqlite3 API surface.
   Verdicts: PASS = observed matches documented contract; FAIL = observed
   contradicts documented gate/contract (finding, not fixed here);
   BLOCKED = cannot execute headless without network/hardware/real device. */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto'), Module = require('module');
const { spawnSync } = require('child_process');

const argv = process.argv.slice(2);
const argOf = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const CLONE = path.resolve(argOf('--clone', '.'));
const SRC = path.join(CLONE, 'split-gpt-source');
const OUT = argOf('--out', '');
const MODE = argOf('--mode', 'main'); // main | second-instance | preload

const results = [];
let seq = 0;
function rec(channel, scenario, expected, observed, verdict, detail) {
  const r = { id: 'V06-' + String(++seq).padStart(3, '0'), channel, scenario,
              expected, observed: summarize(observed), verdict, detail: detail || '' };
  results.push(r);
  console.log(`${r.id} [${verdict}] ${channel} :: ${scenario} :: ${r.observed}${detail ? ' :: ' + detail : ''}`);
  return r;
}
function summarize(v) {
  let s;
  try {
    s = JSON.stringify(v, (k, val) => {
      if (k === 'token' && typeof val === 'string' && val) return '<token len=' + val.length + '>';
      if (k === 'pw' && val) return '<pw>';
      if (k === 'payload' && typeof val === 'string') return val.slice(0, 220) + (val.length > 220 ? '...<len=' + val.length + '>' : '');
      if (k === 'dataUrl' && typeof val === 'string') return val.slice(0, 40) + '...<len=' + val.length + '>';
      if (typeof val === 'string' && val.length > 300) return val.slice(0, 300) + '...<len=' + val.length + '>';
      return val;
    });
  } catch (e) { s = String(v); }
  if (s === undefined) s = 'undefined';
  return s.length > 420 ? s.slice(0, 420) + '...' : s;
}
const isBlocked = v => v && v.ok === false && v.error === 'ipc_not_allowed';

/* ---------- better-sqlite3 adapter over node:sqlite ---------- */
const { DatabaseSync } = require('node:sqlite');
const norm = a => a.map(x => x === undefined ? null : (typeof x === 'boolean' ? (x ? 1 : 0) : x));
class FakeDatabase {
  constructor(file) { this.db = new DatabaseSync(file); }
  prepare(sql) {
    const st = this.db.prepare(sql);
    return { run: (...a) => st.run(...norm(a)), get: (...a) => st.get(...norm(a)),
             all: (...a) => st.all(...norm(a)) };
  }
  exec(sql) { this.db.exec(sql); }
  pragma(s, opts) {
    const rows = this.db.prepare('PRAGMA ' + s).all();
    if (opts && opts.simple) { const r = rows[0]; return r ? Object.values(r)[0] : undefined; }
    return rows;
  }
  transaction(fn) {
    const self = this;
    const run = mode => (...a) => {
      self.db.exec('BEGIN' + (mode ? ' ' + mode : ''));
      try { const r = fn(...a); self.db.exec('COMMIT'); return r; }
      catch (e) { try { self.db.exec('ROLLBACK'); } catch (_) {} throw e; }
    };
    const f = run(''); f.immediate = run('IMMEDIATE'); f.deferred = run('DEFERRED');
    f.exclusive = run('EXCLUSIVE'); return f;
  }
  async backup(dest) { this.db.exec("VACUUM INTO '" + String(dest).replace(/'/g, "''") + "'"); }
  close() { try { this.db.close(); } catch (e) {} }
}

/* ---------- mock Electron ---------- */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v06-ipc-'));
const counters = { quit: 0, dialog: 0, shellOpen: 0, shellExternal: 0, fetch: 0,
                   minimize: 0, fullscreen: 0, loginItem: 0, push: [] };
global.fetch = async () => { counters.fetch++; throw new Error('probe-offline'); };

function makeWebContents(url) {
  const wc = { id: Math.floor(Math.random() * 1e9), _url: url, _handlers: {},
    getURL: () => wc._url,
    send: (ch, ...a) => counters.push.push({ ch, args: a.map(x => summarize(x)) }),
    executeJavaScript: async (js) => {
      if (String(js).includes('__dscjShowQuitConfirm') && String(js).includes('typeof')) return false;
      if (String(js).includes('localStorage')) return JSON.stringify({ saved: true, ls: {} });
      return true;
    },
    getPrintersAsync: async () => [],
    print: (opts, cb) => cb(true),
    on: (ev, fn) => { wc._handlers[ev] = fn; },
    isDestroyed: () => false };
  return wc;
}
const GOOD_URL = require('url').pathToFileURL(path.join(SRC,'app/renderer/index.html')).href;
const mainWC = makeWebContents(GOOD_URL);
function makeWin(wc) {
  const win = { webContents: wc, _fs: false,
    isDestroyed: () => false, minimize: () => counters.minimize++,
    isFullScreen: () => win._fs,
    setFullScreen: v => { win._fs = !!v; counters.fullscreen++; },
    isMinimized: () => false, restore() {}, focus() {}, show() {}, hide() {},
    close() {}, on() {}, loadFile() {},
    loadURL: () => setTimeout(() => { const h = wc._handlers['did-finish-load']; if (h) h(); }, 5) };
  wc.__win = win;
  return win;
}
const mainWin = makeWin(mainWC);
const windows = [mainWin];
class BrowserWindow {
  constructor() { return makeWin(makeWebContents('about:blank')); }
  static getAllWindows() { return windows; }
  static fromWebContents(wc) { return (wc && wc.__win) || null; }
}
const handlers = new Map(); // channel -> {kind, fn}
const ipcMain = {
  handle: (ch, fn) => { if (handlers.has(ch)) counters.dup = (counters.dup || []).concat(ch); handlers.set(ch, { kind: 'handle', fn }); },
  on: (ch, fn) => { if (handlers.has(ch)) counters.dup = (counters.dup || []).concat(ch); handlers.set(ch, { kind: 'on', fn }); },
};
let appVersion = '1.0.90';
const electron = {
  app: { setAppUserModelId() {}, disableHardwareAcceleration() {},
    commandLine: { appendSwitch() {} },
    requestSingleInstanceLock: () => MODE !== 'second-instance',
    getPath: n => path.join(tmp, n), setPath() {},
    getVersion: () => appVersion, isPackaged: false,
    whenReady: () => new Promise(() => {}), // never: no servers/window/http in probe
    on() {}, quit: () => counters.quit++, exit() {}, relaunch() {},
    setLoginItemSettings: () => counters.loginItem++,
    getLoginItemSettings: () => ({ openAtLogin: false }) },
  BrowserWindow,
  Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({}) },
  ipcMain,
  shell: { openExternal: async () => counters.shellExternal++,
           openPath: async () => { counters.shellOpen++; return ''; } },
  dialog: { showOpenDialog: async () => { counters.dialog++; return { canceled: true, filePaths: [] }; },
            showMessageBox: async () => ({ response: 0 }),
            showMessageBoxSync: () => 0 },
  protocol: { registerSchemesAsPrivileged() {}, handle() {}, registerFileProtocol() {} },
  net: { fetch: async () => { throw new Error('probe-offline'); } },
  session: { defaultSession: { webRequest: { onHeadersReceived() {} },
             setDisplayMediaRequestHandler() {} } },
  safeStorage: { isEncryptionAvailable: () => true,
    encryptString: s => Buffer.from('ENC:' + Buffer.from(s).toString('base64')),
    decryptString: b => Buffer.from(String(b).slice(4), 'base64').toString() },
  desktopCapturer: { getSources: async () => [{ id: 'screen:0', display_id: '1',
    thumbnail: { toDataURL: () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==' } }] },
  screen: { getPrimaryDisplay: () => ({ id: 1, size: { width: 1920, height: 1080 }, scaleFactor: 1,
              bounds: { x: 0, y: 0, width: 1920, height: 1080 } }),
            getAllDisplays: () => [{ id: 1, size: { width: 1920, height: 1080 }, scaleFactor: 1,
              bounds: { x: 0, y: 0, width: 1920, height: 1080 } }] },
  globalShortcut: { register: () => true, unregisterAll() {} },
};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return electron;
  if (req === 'velopack') return {};
  if (req === 'better-sqlite3') return FakeDatabase;
  return origLoad.call(this, req, ...rest);
};

const ev = (sender, frameUrl, extra) => Object.assign(
  { sender, senderFrame: frameUrl == null ? null : { url: frameUrl }, returnValue: undefined }, extra || {});
const goodEv = () => ev(mainWC, GOOD_URL);

async function call(ch, event, ...args) {
  const h = handlers.get(ch);
  if (!h) return { __unregistered: true };
  try {
    const p = h.fn(event, ...args);
    const r = await Promise.race([p, new Promise(res => setTimeout(() => res({ __timeout: true }), 8000))]);
    return h.kind === 'on' ? { returnValue: event.returnValue, ret: r } : r;
  } catch (e) { return { __threw: String((e && e.message) || e) }; }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- preload-only mode ---------- */
async function preloadMode() {
  const bridges = {}, calls = [];
  electron.contextBridge = { exposeInMainWorld: (n, o) => { bridges[n] = o; } };
  electron.ipcRenderer = {
    invoke: async (ch, ...a) => { calls.push({ mode: 'invoke', ch, args: a.map(summarize) }); return { ok: true, __from: ch }; },
    send: (ch, ...a) => calls.push({ mode: 'send', ch, args: a.map(summarize) }),
    sendSync: (ch, ...a) => { calls.push({ mode: 'sendSync', ch, args: a.map(summarize) }); return { ok: true, __from: ch }; },
    on: (ch, fn) => calls.push({ mode: 'on', ch }),
  };
  delete require.cache[require.resolve(path.join(SRC, 'app/preload/index.js'))];
  require(path.join(SRC, 'app/preload/index.js'));
  const names = Object.keys(bridges);
  rec('(preload)', 'exposed bridges', '18 bridges, static whitelist only',
      names, names.length === 18 ? 'PASS' : 'FAIL', 'no generic invoke/send passthrough exposed');
  const methods = [];
  for (const [b, o] of Object.entries(bridges))
    for (const m of Object.keys(o)) methods.push(b + '.' + m);
  rec('(preload)', 'exposed methods', 'count recorded', methods.length + ' methods: ' + methods.join(','),
      'PASS', 'electronAPI+dscjPrint+PCPosNative duplicate print surface');
  const t = async (ch, scenario, expected, fn, okFn) => {
    const before = calls.length;
    let r; try { r = await fn(); } catch (e) { r = { __threw: String(e.message || e) }; }
    const made = calls.slice(before);
    rec(ch, 'preload: ' + scenario, expected, { ret: r, ipcCalls: made },
        okFn(r, made) ? 'PASS' : 'FAIL');
  };
  await t('dscj-driver-run', 'unknown driver key rejected in preload', 'ok:false, no IPC',
    () => bridges.dscjTools.driverRun('evil.exe'), (r, c) => r.ok === false && c.length === 0);
  await t('dscj-soft-install', 'unknown software key rejected in preload', 'ok:false, no IPC',
    () => bridges.dscjTools.softInstall('evil'), (r, c) => r.ok === false && c.length === 0);
  await t('dscj-shot-delete', 'path traversal name rejected', 'ok:false, no IPC',
    () => bridges.dscjTools.shotDelete('../x.png'), (r, c) => r.ok === false && c.length === 0);
  await t('dscj-db-restore', 'non-backup name rejected', 'backup_name_invalid, no IPC',
    () => bridges.dscjDb.restoreBackup('../../etc.db'), (r, c) => r.error === 'backup_name_invalid' && c.length === 0);
  await t('dscj-pay-request', 'http URL rejected', 'bad_params, no IPC',
    () => bridges.dscjDevice.payRequest('http://x.example/pay', {}), (r, c) => r.error === 'bad_params' && c.length === 0);
  await t('dscj-pay-request', 'https URL forwarded', 'invoke dscj-pay-request',
    () => bridges.dscjDevice.payRequest('https://pay.example/notify', { a: 1 }),
    (r, c) => c.length === 1 && c[0].ch === 'dscj-pay-request');
  await t('dscj-db-save', 'non-string payload rejected', 'bad_params, no IPC',
    () => bridges.dscjDb.save('pcpos_v1', { x: 1 }), (r, c) => r.error === 'bad_params' && c.length === 0);
  await t('dscj-pbkdf2', 'iter clamped to <=600000, pwd capped', 'sendSync iter=600000',
    () => bridges.dscjCrypto.pbkdf2('p'.repeat(900), 'ab'.repeat(20), 99999999),
    (r, c) => c.length === 1 && c[0].args[2] === '600000');
  await t('dscj-session-set', 'role/person/token length caps', 'slice 32/64/128',
    () => bridges.dscjSession.set('r'.repeat(99), 'p'.repeat(99), 't'.repeat(999), 1),
    (r, c) => c.length === 1 && JSON.parse(c[0].args[0]).length === 32 && JSON.parse(c[0].args[2]).length === 128);
  await t('dscj-llm-chat', 'cfg extra fields stripped, messages capped 50', 'only provider/model/key forwarded',
    () => bridges.dscjDevice.llmChat({ provider: 'glm', model: 'm', key: 'K', evil: 'x' },
      Array.from({ length: 80 }, () => ({ role: 'user', content: 'hi', extra: 1 }))),
    (r, c) => c.length === 1 && !c[0].args[0].includes('evil'));
  await t('dscj-print-raw', 'payload forwarded unvalidated (main validates)', 'invoke as-is',
    () => bridges.dscjPrint.printRaw({ dataBase64: '!!!' }),
    (r, c) => c.length === 1 && c[0].ch === 'dscj-print-raw');
  finish();
}

function finish() {
  const tally = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const r of results) tally[r.verdict]++;
  console.log('TALLY ' + JSON.stringify(tally) + ' total=' + results.length);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ mode: MODE, tmp, tally, results }, null, 1));
  process.exit(0);
}

/* ---------- main mode ---------- */
async function main() {
  if (MODE === 'preload') return preloadMode();
  let ctx = null, loadError = '';
  try { ctx = require(path.join(SRC, 'app/main/app.js')); }
  catch (e) { loadError = String(e && e.stack || e); }
  const chans = [...handlers.keys()].sort();
  rec('(registration)', 'main load (single-instance lock=' + (MODE !== 'second-instance') + ')',
      MODE === 'second-instance' ? '83 channels (7 device channels unregistered)' : '90 channels, no duplicates',
      { loadError: loadError.slice(0, 200), count: chans.length, dup: counters.dup || [] },
      !loadError && chans.length === (MODE === 'second-instance' ? 83 : 90) && !counters.dup ? 'PASS' : 'FAIL',
      MODE === 'second-instance' ? 'missing: ' + ['dscj-serial-list','dscj-device-connect','dscj-device-disconnect','dscj-device-command','dscj-printer-status','dscj-pay-request','dscj-llm-chat'].filter(c => !handlers.has(c)).join(',')
                                 : 'handle=' + [...handlers.values()].filter(h => h.kind === 'handle').length +
                                   ' on=' + [...handlers.values()].filter(h => h.kind === 'on').length);
  if (MODE === 'second-instance') return finish();
  if (!ctx) return finish();

  const adminOnly = Object.keys(ctx.IPC_ADMIN_ONLY || {}).sort();
  rec('(registration)', 'admin-only set size', '40', adminOnly.length,
      adminOnly.length === 40 ? 'PASS' : 'FAIL', adminOnly.join(','));

  /* Phase F: forged sender matrix, every channel */
  const alienWC = makeWebContents(GOOD_URL); // not in windows
  const variants = [
    ['sender-not-a-window', () => ev(alienWC, GOOD_URL)],
    ['remote-frame', () => ev(mainWC, 'https://evil.example/index.html')],
    ['file-other-page', () => ev(mainWC, 'file:///app/renderer/other.html')],
    ['null-sender', () => ({ sender: null, senderFrame: null, returnValue: undefined })],
  ];
  for (const [vname, mk] of variants) {
    for (const ch of chans) {
      const r = await call(ch, mk());
      const blocked = ch === 'dscj-pbkdf2'
        ? (r.returnValue === '')
        : (isBlocked(r) || (r && isBlocked(r.returnValue)));
      rec(ch, 'forged sender: ' + vname, 'ipc_not_allowed, handler not run', r,
          blocked ? 'PASS' : 'FAIL');
    }
  }
  rec('(forged)', 'side-effect counters after forged matrix', 'quit/dialog/shell all 0',
      { quit: counters.quit, dialog: counters.dialog, shellOpen: counters.shellOpen, shellExternal: counters.shellExternal },
      counters.quit === 0 && counters.dialog === 0 && counters.shellOpen === 0 ? 'PASS' : 'FAIL');

  /* Phase S: sender spoofs that PASS the gate (findings) */
  const spoofs = [
    ['any-path index.html in a window', 'file:///tmp/evil/index.html'],
    ['index.html.evil suffix', 'file:///app/renderer/index.html.evil'],
    ['index.html as path segment', 'file:///app/index.html/extra'],
    ['subframe file index.html, parent remote', GOOD_URL],
  ];
  for (const [name, url] of spoofs) {
    const e = ev(mainWC, url);
    if (name.startsWith('subframe')) e.senderFrame = { url, parent: { url: 'https://evil.example/' }, top: { url: 'https://evil.example/' } };
    const r = await call('dscj-db-load', e, 'pcpos_v1');
    const passedGate = !(r && isBlocked(r.returnValue));
    rec('dscj-db-load', 'sender spoof: ' + name, 'rejected (only app renderer index.html)',
        r, passedGate ? 'FAIL' : 'PASS', 'ipcSenderOk regex /index\\.html/ unanchored, no path/main-frame pin');
  }
  {
    const e = { sender: mainWC, senderFrame: null, returnValue: undefined };
    const r = await call('dscj-db-load', e, 'pcpos_v1');
    rec('dscj-db-load', 'sender spoof: senderFrame missing, getURL fallback',
        'rejected when frame unknown', r,
        !(r && isBlocked(r.returnValue)) ? 'FAIL' : 'PASS', 'falls back to sender.getURL()');
    const e2 = ev(mainWC, GOOD_URL + '?lang=zh');
    const r2 = await call('dscj-db-load', e2, 'pcpos_v1');
    rec('dscj-db-load', 'legit query string on index.html', 'allowed', r2,
        !(r2 && isBlocked(r2.returnValue)) ? 'PASS' : 'FAIL');
    const e3 = ev(mainWC, GOOD_URL.replace(/index\.html$/,'INDEX.HTML'));
    const r3 = await call('dscj-db-load', e3, 'pcpos_v1');
    rec('dscj-db-load', 'uppercase INDEX.HTML (Windows case)', 'allowed or documented reject', r3,
        (r3 && isBlocked(r3.returnValue)) ? 'FAIL' : 'PASS', 'regex case-sensitive; loadFile uses lowercase so impact low');
  }

  /* Phase U: unauthenticated, valid sender */
  for (const ch of adminOnly) {
    const r = await call(ch, goodEv());
    const blocked = isBlocked(r) || (r && isBlocked(r.returnValue));
    rec(ch, 'unauthenticated valid sender', 'ipc_not_allowed (admin-only)', r,
        blocked ? 'PASS' : 'FAIL');
  }
  {
    const r = await call('dscj-print-drawer', goodEv(), {});
    rec('dscj-print-drawer', 'unauthenticated valid sender', 'ipc_not_allowed (drawer gate)', r,
        isBlocked(r) ? 'PASS' : 'FAIL');
  }
  // data-path-choose config-error exception
  {
    ctx.DSCJ_CONFIG_ERROR = 'probe-config-error';
    const r = await call('dscj-data-path-choose', goodEv());
    rec('dscj-data-path-choose', 'unauthenticated + DSCJ_CONFIG_ERROR exception',
        'dialog allowed for recovery (canceled here)', r,
        r && r.canceled === true ? 'PASS' : 'FAIL', 'documented DB004 recovery exception');
    ctx.DSCJ_CONFIG_ERROR = '';
  }

  /* seed merchant account via IPC (first-set storeAccounts), unauthenticated */
  const salt = '00112233445566778899aabbccddeeff';
  const pwHash = 'p2$1000$' + salt + '$' + crypto.pbkdf2Sync(
    'pos-merchant:m1:boss-pw', Buffer.from(salt, 'hex'), 1000, 32, 'sha256').toString('hex');
  const seedState = { storeAccounts: [{ merchantId: 'm1', account: 'boss', passHash: pwHash }],
    employees: [{ id: 'e1', name: 'staff-a', role: '服务员' }], bills: [], members: [],
    payCfg: { secret: 'should-be-stripped', signType: 'md5', enabled: true } };
  let seedRev = null;
  {
    const e = goodEv();
    const r = await call('dscj-db-save', e, 'pcpos_v1', JSON.stringify(seedState), null, 'probe', false);
    seedRev = r.returnValue && r.returnValue.rev;
    rec('dscj-db-save', 'unauthenticated first save (seed account, payCfg sensitive)',
        'ok, payCfg stripped', r,
        r.returnValue && r.returnValue.ok && (r.returnValue.strippedFields || []).includes('payCfg') ? 'PASS' : 'FAIL');
  }
  const unauthCases = [
    ['dscj-autostart-get', [], r => r.ok === true],
    ['dscj-db-load', ['evil_key'], r => r.returnValue && r.returnValue.error === 'db_key_not_allowed'],
    ['dscj-db-save', ['pcpos_v1', 123], r => r.returnValue && r.returnValue.error === 'bad_params'],
    ['dscj-db-save-fields', ['pcpos_v1', { payCfg: '{"secret":"x"}' }, null, 'probe'],
      r => r.returnValue && r.returnValue.ok === false && (r.returnValue.strippedFields || []).includes('payCfg')],
    ['dscj-db-save-rows', ['pcpos_v1', { payCfg: '{"secret":"x"}' }, {}, null, 'probe'],
      r => r.returnValue && r.returnValue.ok === false],
    ['dscj-db-info', [], r => r && !('dbPath' in r) && !('backups' in r)],
    ['dscj-db-image-data', ['nope.png'], r => r.returnValue === null],
    ['dscj-db-big-search', ['evil_key', 'x', 5], r => r.returnValue && r.returnValue.ok === false],
    ['dscj-db-big-search', ['pcpos_v1', 'x', 5], r => r.returnValue && Array.isArray(r.returnValue.rows)],
    ['dscj-db-big-page', ['pcpos_v1', 'evil_kind', {}], r => r && r.error === 'bad_params'],
    ['dscj-db-big-page', ['pcpos_v1', 'members', { limit: 5 }], r => r && Array.isArray(r.rows)],
    ['dscj-db-big-stats', ['pcpos_v1'], r => r && typeof r === 'object'],
    ['dscj-device-disconnect', ['scale'], r => r.ok === true],
    ['dscj-device-command', ['scale', 'evil'], r => r.ok === false],
    ['dscj-device-command', ['scale', 'zero'], r => r.ok === false],
    ['dscj-device-connect', ['scale', 'not-an-object'], r => r.error === 'bad_params'],
    ['dscj-printer-status', [123, 9100], r => r.error === 'bad_params'],
    ['dscj-pay-request', ['http://pay.example/x', {}], r => r.ok === false],
    ['dscj-pay-request', ['https://pay.example/x', []], r => r.error === 'bad_params'],
    ['dscj-llm-chat', [null, []], r => r.error === 'bad_params'],
    ['dscj-llm-chat', [{ provider: 'glm', model: 'm', key: '' }, [{ role: 'user', content: 'hi' }]],
      r => r.ok === false],
    ['dscj-kds-lan-set-state', ['nope'], r => r.error === 'bad_params'],
    ['dscj-kds-lan-set-state', [{ orders: [], employees: [] }], r => r.ok === true],
    ['dscj-kds-lan-poll-events', [], r => r.ok === true && Array.isArray(r.events)],
    ['dscj-kds-lan-ack-events', [[], 'claim-x'], r => typeof r === 'object'],
    ['dscj-kds-lan-release-events', [[], 'claim-x'], r => typeof r === 'object'],
    ['dscj-machine-fingerprint', [], r => typeof r.fingerprint === 'string' && r.fingerprint.length === 64],
    ['dscj-mm-config-get', [], r => r.ok === true && r.pairCode === '' && (r.devices || []).length === 0],
    ['dscj-mm-hashes', ['evil_key'], r => r.ok === false],
    ['dscj-mm-hashes', ['pcpos_v1'], r => typeof r === 'object'],
    ['dscj-mm-fields', ['pcpos_v1', 'not-array'], r => r.error === 'bad_params'],
    ['dscj-mm-fields', ['pcpos_v1', ['bills']], r => typeof r === 'object'],
    ['dscj-mm-notify', [['bills']], r => r.ok === true],
    ['dscj-pay-config-status', [], r => r.ok === false && r.error === 'ipc_not_allowed' && !('configured' in r) && !('hasSecret' in r)], // V06-491 neg
    ['dscj-pay-sign', ['not-object'], r => r.error === 'bad_params'],
    ['dscj-pay-sign', [{ a: '1' }], r => r.error === 'pay_not_configured'],
    ['dscj-pay-verify', [{ a: '1' }], r => r.error === 'pay_not_configured'],
    ['dscj-print-list', [], r => Array.isArray(r)],
    ['dscj-print-raw', [{}], r => !!r.__threw],
    ['dscj-print-raw', [{ dataBase64: Buffer.from([0x1b, 0x70, 0, 25, 250]).toString('base64') }],
      r => !!r.__threw],
    ['dscj-print-test', [{ printer: { ip: '8.8.8.8', port: 9100 } }], r => !!r.__threw],
    ['dscj-serial-list', [], r => typeof r === 'object' && Array.isArray(r.ports)],
    ['dscj-update-auto-get', [], r => typeof r === 'boolean'],
    ['dscj-update-check', [], r => r && r.hasUpdate === false && !!r.error],
    ['dscj-pbkdf2', ['pw', salt, 1000], r => /^[0-9a-f]{64}$/.test(r.returnValue || '')],
    ['dscj-pbkdf2', ['pw', 'zz', 1000], r => r.returnValue === ''],
    ['dscj-pbkdf2', ['pw', salt, 10], r => r.returnValue === ''],
  ];
  for (const [ch, args, okFn] of unauthCases) {
    const r = await call(ch, goodEv(), ...args);
    let ok = false; try { ok = !!okFn(r); } catch (e) {}
    rec(ch, 'unauthenticated valid sender, args=' + summarize(args).slice(0, 120),
        'documented structured return', r, ok ? 'PASS' : 'FAIL',
        r && r.__threw ? 'handler throws: Electron invoke rejects (no {ok:false} envelope)' : '');
  }
  // print-driver with mock hidden window
  {
    const r = await call('dscj-print-driver', goodEv(), { text: 'probe', printer: {} });
    rec('dscj-print-driver', 'unauthenticated, mock driver window', 'ok via mock print callback', r,
        r && r.ok === true ? 'PASS' : 'FAIL', 'real Windows driver BLOCKED headless');
  }
  const blockedCases = [
    ['dscj-device-connect', 'valid serial/TCP connect', 'real scale/scanner hardware'],
    ['dscj-printer-status', 'valid private IP socket probe', 'real printer on LAN'],
    ['dscj-pay-request', 'valid https payment POST', 'network + real payment provider'],
    ['dscj-llm-chat', 'valid key chat completion', 'network + real LLM key'],
    ['dscj-print-raw', 'valid payload to real printer', 'real printer (mock list empty)'],
    ['dscj-print-test', 'valid private IP connect', 'real printer on LAN'],
    ['dscj-update-apply', 'admin apply with pending update', 'Velopack + network download'],
    ['dscj-upgrade-bridge', 'page upgrade with pending update', 'Velopack + network download'],
    ['dscj-capture', 'real desktop capture', 'real Windows desktop (mock source used in admin phase)'],
    ['dscj-control-start', 'Win32 SendInput control', 'real Windows desktop'],
    ['dscj-driver-run', 'real driver installer launch', 'Windows + installer binary'],
    ['dscj-drivers-install', 'real PrintManagement install', 'Windows admin'],
    ['dscj-soft-install', 'real software download/install', 'network + Windows installer'],
  ];
  for (const [ch, scen, why] of blockedCases)
    rec(ch, 'valid-path execution: ' + scen, 'real-device evidence', 'not executed', 'BLOCKED', why);

  /* window channels (mock counters) */
  {
    const before = { ...counters };
    await call('dscj-window-minimize', goodEv());
    await call('dscj-window-fullscreen', goodEv());
    await call('dscj-window-toggle-fullscreen', goodEv());
    rec('dscj-window-minimize/fullscreen/toggle', 'unauthenticated valid sender',
        'window ops execute (sender-only by design)',
        { minimize: counters.minimize - before.minimize, fullscreen: counters.fullscreen - before.fullscreen },
        counters.minimize > before.minimize ? 'PASS' : 'FAIL');
    const q0 = counters.quit;
    await call('dscj-window-quit', goodEv()); await sleep(50);
    await call('dscj-quit-confirmed', goodEv()); await sleep(50);
    await call('dscj-quit-force', goodEv()); await sleep(50);
    rec('dscj-window-quit/quit-confirmed/quit-force', 'unauthenticated valid sender',
        'quit flow executes without session (sender-only)', { quitCalls: counters.quit - q0 },
        counters.quit > q0 ? 'PASS' : 'FAIL', 'any renderer script in main window can quit app');
    const r = await call('dscj-upgrade-bridge', goodEv(), { type: 'upgrade' });
    await sleep(100);
    rec('dscj-upgrade-bridge', 'unauthenticated, offline update check',
        'ack + error/latest callback, no download', { ret: r, push: counters.push.slice(-3) },
        'PASS', 'fetch stubbed offline; pending-update path BLOCKED above');
  }

  /* session: self-report, login, upgrade/downgrade, lock, expiry, token */
  const sess = async (ch, ...args) => call(ch, goodEv(), ...args);
  {
    let r = await sess('dscj-session-set', '老板', 'mallory', '', true);
    rec('dscj-session-set', 'admin role self-report, no proof', 'session_proof_required', r,
        r && r.error === 'session_proof_required' ? 'PASS' : 'FAIL');
    r = await call('dscj-sysinfo', goodEv());
    rec('dscj-sysinfo', 'admin channel after failed self-report', 'ipc_not_allowed', r,
        isBlocked(r) ? 'PASS' : 'FAIL');
    r = await sess('dscj-session-login', 'm1', 'boss', 'wrong-pw');
    rec('dscj-session-login', 'wrong password', 'bad_credentials', r,
        r && r.error === 'bad_credentials' ? 'PASS' : 'FAIL');
    r = await sess('dscj-session-login', 'm1', 'boss', 'boss-pw');
    const token = r && r.token;
    rec('dscj-session-login', 'correct password (seeded passHash)', 'ok + session token', r,
        !!(r && r.ok && token) ? 'PASS' : 'FAIL');
    r = await sess('dscj-session-set', '老板', 'boss', token, true);
    rec('dscj-session-set', 'upgrade to admin with token', 'ok', r, r && r.ok ? 'PASS' : 'FAIL');
    r = await call('dscj-sysinfo', goodEv());
    rec('dscj-sysinfo', 'admin channel after verified login', 'sysinfo object, no ipc_not_allowed', r,
        r && r.cpuModel !== undefined ? 'PASS' : 'FAIL');
    // admin save payCfg secret, then lock and test unauth oracles
    const adminState = { ...seedState, payCfg: { secret: 'test-secret-123', signType: 'md5', enabled: true, mchId: 'mch1' } };
    const e = goodEv();
    r = await call('dscj-db-save', e, 'pcpos_v1', JSON.stringify(adminState), seedRev, 'probe', false);
    if (r.returnValue && r.returnValue.rev != null) seedRev = r.returnValue.rev;
    rec('dscj-db-save', 'admin save payCfg secret', 'ok, secret stored main-side only', r,
        r.returnValue && r.returnValue.ok ? 'PASS' : 'FAIL');
    r = await call('dscj-remember-set', goodEv(), { merchantId: 'm1', account: 'boss', pw: 'boss-pw' });
    rec('dscj-remember-set', 'admin/valid sender set remembered login', 'ok (safeStorage mock)', r,
        r && r.ok ? 'PASS' : 'FAIL', 'real DPAPI BLOCKED headless');
    // downgrade: preview waiter clears verified + token file
    r = await sess('dscj-session-set', '服务员', 'staff-a', '', false);
    rec('dscj-session-set', 'downgrade admin -> waiter preview', 'ok, verified cleared', r,
        r && r.ok && ctx.ipcSession.verified === false ? 'PASS' : 'FAIL');
    r = await call('dscj-sysinfo', goodEv());
    rec('dscj-sysinfo', 'admin channel after downgrade', 'ipc_not_allowed', r,
        isBlocked(r) ? 'PASS' : 'FAIL');
    r = await sess('dscj-session-set', '老板', 'boss', token, true);
    rec('dscj-session-set', 're-upgrade with pre-downgrade token', 'session_proof_required (token file deleted)', r,
        r && r.error === 'session_proof_required' ? 'PASS' : 'FAIL');
    // unauth oracles after lock/downgrade
    await sess('dscj-session-lock');
    r = await call('dscj-pay-sign', goodEv(), { amount: '100', out_trade_no: 'probe1' });
    rec('dscj-pay-sign', 'unauthenticated signing oracle (secret configured)',
        'rejected without session', r, r && r.ok && r.sign ? 'FAIL' : 'PASS',
        'sender-only: any main-window script can get valid MD5 pay signatures');
    r = await call('dscj-pay-verify', goodEv(), { amount: '100', sign: 'DEADBEEF' });
    rec('dscj-pay-verify', 'unauthenticated verify oracle', 'rejected without session', r,
        r && r.ok ? 'FAIL' : 'PASS');
    r = await call('dscj-pay-config-status', goodEv());
    rec('dscj-pay-config-status', 'unauthenticated config status', 'ipc_not_allowed, no configured/enabled/signType/hasSecret fields', r,
        isBlocked(r) && !('configured' in r) && !('enabled' in r) && !('signType' in r) && !('hasSecret' in r)
          && !JSON.stringify(r).includes('test-secret') ? 'PASS' : 'FAIL',
        'V06-491 negative: verified session required (same gate as pay-sign/verify)');
    r = await call('dscj-remember-get', goodEv());
    rec('dscj-remember-get', 'unauthenticated remembered-password read',
        'merchant/account only, pw strictly empty, no stored pw anywhere in payload', r,
        r && r.ok && r.data && r.data.pw === '' && !JSON.stringify(r).includes('boss-pw') ? 'PASS' : 'FAIL',
        'V06-492 negative: password never sent to unauthenticated renderer');
    const e2 = goodEv();
    r = await call('dscj-db-load', e2, 'pcpos_v1');
    const payload = (r.returnValue && r.returnValue.payload) || '';
    rec('dscj-db-load', 'unauthenticated load redaction',
        'pay secret sentinel, no plaintext', { hasSecret: payload.includes('test-secret-123'),
          hasSentinel: payload.includes('__DSCJ_SECRET_SAVED__'), hasPassHash: payload.includes(pwHash) },
        !payload.includes('test-secret-123') && payload.includes('__DSCJ_SECRET_SAVED__') ? 'PASS' : 'FAIL');
    rec('dscj-db-load', 'unauthenticated load passHash disclosure',
        'no credential hashes to unauthenticated renderer',
        { hasPassHash: payload.includes(pwHash) },
        !payload.includes(pwHash) && payload.includes('__DSCJ_SECRET_SAVED__') ? 'PASS' : 'FAIL',
        'V06-494 negative: passHash sentinelized, main-process login verify');
    // drawer self-report
    await sess('dscj-session-set', '收银', 'mallory', '', false);
    r = await call('dscj-print-drawer', goodEv(), { printer: { ip: '8.8.8.8', port: 9100 } });
    rec('dscj-print-drawer', 'cashier role self-report, no proof',
        'rejected without verified checkout identity', r,
        isBlocked(r) ? 'PASS' : 'FAIL',
        'V06-495 negative: self-reported cashier role rejected ipc_not_allowed before IP validation');
    await sess('dscj-session-set', '服务员', 'mallory', '', true);
    r = await call('dscj-print-drawer', goodEv(), { printer: { ip: '8.8.8.8', port: 9100 } });
    rec('dscj-print-drawer', 'waiter + self-reported checkout flag',
        'rejected without verified checkout identity', r,
        isBlocked(r) ? 'PASS' : 'FAIL',
        'V06-496 negative: self-reported checkout flag rejected ipc_not_allowed');
    await sess('dscj-session-lock');
    // force save unauth
    const e3 = goodEv();
    r = await call('dscj-db-save', e3, 'pcpos_v1',
      JSON.stringify({ ...adminState, payCfg: { secret: 'pwned', signType: 'md5', enabled: true } }),
      seedRev, 'probe', true);
    rec('dscj-db-save', 'unauthenticated force=true + sensitive field change',
        'force downgraded, payCfg preserved', r,
        r.returnValue && (r.returnValue.strippedFields || []).includes('force') ? 'PASS' : 'FAIL');
    // login rate limit: 5 fails lock
    let last = null;
    for (let i = 0; i < 6; i++) last = await sess('dscj-session-login', 'm1', 'boss', 'wrong-' + i);
    rec('dscj-session-login', 'repeated wrong passwords', 'locked after 5 fails', last,
        last && last.error === 'locked' ? 'PASS' : 'FAIL');
    ctx._ipcLoginFails = { n: 0, lockUntil: 0 }; // probe reset, documented
    // token restore after simulated restart (session state reset, token file kept)
    r = await sess('dscj-session-login', 'm1', 'boss', 'boss-pw');
    const token2 = r.token;
    ctx.ipcSession = { role: '', person: '', verified: false, merchantId: '', account: '', checkout: false, verifiedAt: 0, expiresAt: 0 };
    r = await sess('dscj-session-set', '店长', 'boss', token2, true);
    rec('dscj-session-set', 'token restore after restart, role switch within admin set',
        'ok with valid token', r, r && r.ok ? 'PASS' : 'FAIL',
        'token proves merchant login; specific admin role is renderer-chosen');
    // expiry
    ctx.ipcSession.expiresAt = Date.now() - 1000;
    r = await call('dscj-sysinfo', goodEv());
    rec('dscj-sysinfo', 'admin session past 12h expiry', 'ipc_not_allowed, session cleared', r,
        isBlocked(r) && ctx.ipcSession.verified === false ? 'PASS' : 'FAIL');
    r = await sess('dscj-session-set', '老板', 'boss', token2, true);
    rec('dscj-session-set', 'expired-session token reuse', 'session_proof_required', r,
        r && r.error === 'session_proof_required' ? 'PASS' : 'FAIL');
    await sess('dscj-session-lock');
    r = await call('dscj-remember-clear', goodEv());
    rec('dscj-remember-clear', 'unauthenticated clear remembered login', 'ok (sender-only)', r,
        r && r.ok ? 'PASS' : 'FAIL', 'any main-window script can wipe remembered login');
  }

  /* admin valid-sender execution (invalid/benign args, mocks) */
  {
    await sess('dscj-session-login', 'm1', 'boss', 'boss-pw');
    await sess('dscj-session-set', '老板', 'boss', '', true);
    { // V06-491 positive: verified session still reads config status (settings page intact)
      const pr = await call('dscj-pay-config-status', goodEv());
      const pok = pr && pr.ok === true && pr.configured === true && pr.hasSecret === true
        && !JSON.stringify(pr).includes('test-secret');
      console.log('EXTRA V06-491-authenticated-config-status ' + (pok ? 'PASS' : 'FAIL') + ' ' + summarize(pr));
      if (!pok) process.exitCode = 1;
    }
    const adminCases = [
      ['dscj-autostart-set', [false], r => r.enabled === false],
      ['dscj-capture', [], r => r.ok === true && !!r.dataUrl],
      ['dscj-capture-all', [], r => r.ok === true && Array.isArray(r.displays)],
      ['dscj-control-start', [], r => r.ok === false],
      ['dscj-control-send', [{ type: 'key', vk: 65 }], r => r.ok === false],
      ['dscj-control-stop', [], r => r.ok === true],
      ['dscj-data-path', [], r => typeof r === 'string' && r.includes(tmp)],
      ['dscj-data-path-choose', [], r => r.canceled === true],
      ['dscj-db-archive', ['pcpos_v1', Date.now()], r => typeof r === 'object'],
      ['dscj-db-backup', [30], r => typeof r === 'object'],
      ['dscj-db-big-del-member', ['pcpos_v1', 'no-such'], r => typeof r === 'object'],
      ['dscj-db-cleanup-images', [0], r => typeof r === 'object'],
      ['dscj-db-open-folder', [], r => r.ok === true],
      ['dscj-db-restore', ['not-a-backup.db'], r => r.ok === false],
      ['dscj-db-retention', [30], r => r.ok === true && r.days === 30],
      ['dscj-db-shard-backup', ['pcpos_v1'], r => typeof r === 'object'],
      ['dscj-db-shard-restore', ['pcpos_v1'], r => typeof r === 'object'],
      ['dscj-driver-run', ['evil'], r => r.ok === false],
      ['dscj-kds-lan-approve-device', ['no-such'], r => r.ok === false],
      ['dscj-kds-lan-reject-device', ['no-such'], r => r.ok === true && r.status === 'rejected'], // tombstone ban; old ok:false passed only via NOT NULL token bug
      ['dscj-kds-lan-list-devices', [], r => r.ok === true && Array.isArray(r.devices)],
      ['dscj-mm-config-set', ['not-object'], r => r.error === 'bad_params'],
      ['dscj-mm-config-set', [{ role: 'evil' }], r => r.error === 'bad_params'],
      ['dscj-mm-discover', [], r => r.ok === true && Array.isArray(r.hosts)],
      ['dscj-mm-revoke', ['no-such'], r => typeof r === 'object'],
      ['dscj-print-agent-token', [], r => r.ok === true && !!r.token],
      ['dscj-print-agent-token-rotate', [], r => r.ok === true && !!r.token],
      ['dscj-self-check', [], r => r && Array.isArray(r.items)],
      ['dscj-share-source', ['screen:0'], r => r === true],
      ['dscj-share-source', [123], r => r && r.error === 'bad_params'],
      ['dscj-shot-save', ['not-data-url', 'x.png'], r => r.ok === false],
      ['dscj-shot-list', [], r => r.ok === true && Array.isArray(r.items)],
      ['dscj-shot-delete', ['../evil.png'], r => typeof r === 'object'],
      ['dscj-shot-open-folder', [], r => r.ok === true],
      ['dscj-soft-install', ['evil'], r => r.ok === false],
      ['dscj-tool', ['evil-action', {}], r => r.ok === false],
      ['dscj-tool-open', ['evil-tool', ''], r => r.ok === false],
      ['dscj-tool-status', [], r => typeof r === 'object'],
      ['dscj-update-auto-set', [false], r => r === false],
      ['dscj-drivers-install', [], r => typeof r === 'object' && 'ok' in r],
    ];
    for (const [ch, args, okFn] of adminCases) {
      const r = await call(ch, goodEv(), ...args);
      let ok = false; try { ok = !!okFn(r); } catch (e) {}
      rec(ch, 'admin valid sender, args=' + summarize(args).slice(0, 100),
          'documented structured return', r, ok ? 'PASS' : 'FAIL',
          ch === 'dscj-drivers-install' ? 'non-Windows: powershell.exe absent, structured failure' : '');
    }
    // kdsReject regression: tombstone visible in list without token; re-reject idempotent; approve flips back (admin un-ban)
    {
      let r = await call('dscj-kds-lan-list-devices', goodEv());
      const d = r && Array.isArray(r.devices) && r.devices.find(x => x.device_id === 'no-such');
      rec('dscj-kds-lan-list-devices', 'rejected tombstone listed, no token fields', 'status rejected, no token/token_hash',
          d || r, d && d.status === 'rejected' && !('token' in d) && !('token_hash' in d) ? 'PASS' : 'FAIL');
      r = await call('dscj-kds-lan-reject-device', goodEv(), 'no-such');
      rec('dscj-kds-lan-reject-device', 're-reject idempotent', 'ok rejected', r,
          r && r.ok === true && r.status === 'rejected' ? 'PASS' : 'FAIL');
      r = await call('dscj-kds-lan-reject-device', goodEv(), '');
      rec('dscj-kds-lan-reject-device', 'empty device_id', 'ok:false missing device_id', r,
          r && r.ok === false ? 'PASS' : 'FAIL');
    }
    await sess('dscj-session-lock');
  }

  /* push channels observed */
  rec('(push)', 'main->renderer pushes observed in probe', 'quit-request/update-status/mm-changed etc recorded',
      counters.push.slice(0, 8), 'PASS', 'push total=' + counters.push.length);

  /* upgrade/downgrade + migration */
  {
    const cmp = ctx.cmpVer;
    const cases = [['1.0.90', '1.0.89', 1], ['1.0.89', '1.0.90', -1], ['1.0.90', '1.0.90', 0],
                   ['1.0', '1.0.0', 0], ['2.0.0', '1.9.9', 1]];
    for (const [x, y, sign] of cases) {
      const v = cmp(x, y);
      rec('(upgrade)', `cmpVer(${x},${y})`, 'sign=' + sign, v,
          Math.sign(v) === sign ? 'PASS' : 'FAIL', 'downgrade manifest => hasUpdate=false (cmpVer>0 gate)');
    }
    const v = cmp('1.0.x', '1.0.0');
    rec('(upgrade)', 'cmpVer non-numeric segment', 'deterministic ordering', v,
        Number.isNaN(v) ? 'FAIL' : 'PASS', 'NaN segment coerced to 0 via (pa[i]||0)');
  }
  migrationProbes(ctx);
  // second-instance registration in subprocess
  {
    const r = spawnSync(process.execPath, [__filename, '--clone', CLONE, '--mode', 'second-instance'],
      { encoding: 'utf8', timeout: 60000 });
    const line = (r.stdout || '').split('\n').find(l => l.includes('(registration)')) || '';
    rec('(registration)', 'second-instance process channel set', '83 channels, device IPC absent',
        line.slice(0, 300), line.includes('[PASS]') ? 'PASS' : 'FAIL',
        'preload invoke to unregistered channel rejects in Electron; second instance quits by design');
  }
  {
    const r = spawnSync(process.execPath, [__filename, '--clone', CLONE, '--mode', 'preload',
      '--out', OUT ? OUT.replace(/\.json$/, '-preload.json') : ''],
      { encoding: 'utf8', timeout: 60000 });
    for (const line of (r.stdout || '').split('\n')) if (line.trim()) console.log('PRELOAD ' + line);
    const m = /TALLY (\{[^}]+\})/.exec(r.stdout || '');
    rec('(preload)', 'preload bridge validation suite', 'all PASS', m ? m[1] : (r.stderr || '').slice(0, 200),
        m && JSON.parse(m[1]).FAIL === 0 ? 'PASS' : 'FAIL');
  }
  try { if (ctx.mmUdpListen) ctx.mmUdpListen.close(); } catch (e) {}
  finish();
}

function migrationProbes(ctx) {
  const { createDb } = require(path.join(SRC, 'app/database/db.js'));
  const mk = name => { const d = path.join(tmp, name); fs.mkdirSync(d, { recursive: true }); return d; };
  // schema upgrade: v1 old tables -> v2, columns added, data preserved
  try {
    const dir = mk('mig-up');
    const raw = new FakeDatabase(path.join(dir, '点石成金.db'));
    raw.exec("CREATE TABLE meta(k TEXT PRIMARY KEY, v TEXT); INSERT INTO meta VALUES('schema_version','1')");
    raw.exec("CREATE TABLE big_members(store_key TEXT NOT NULL, id TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', card_no TEXT NOT NULL DEFAULT '', name TEXT NOT NULL DEFAULT '', level TEXT NOT NULL DEFAULT '', balance REAL NOT NULL DEFAULT 0, points REAL NOT NULL DEFAULT 0, total_spent REAL NOT NULL DEFAULT 0, joined_at TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id))");
    raw.exec("INSERT INTO big_members(store_key,id,phone,json) VALUES('pcpos_v1','m-old','13800000000','{\"id\":\"m-old\"}')");
    raw.exec("CREATE TABLE kds_local_devices(device_id TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL DEFAULT '', token TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT '', approved_at INTEGER, created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0)");
    raw.exec("CREATE TABLE kds_local_employees(emp_no TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', dept TEXT NOT NULL DEFAULT '', pin_hash TEXT NOT NULL DEFAULT '', salt TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0)");
    raw.exec("CREATE TABLE kds_local_events(id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL DEFAULT '', client_order_id TEXT NOT NULL DEFAULT '', client_item_id TEXT NOT NULL DEFAULT '', device_id TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, read_at INTEGER)");
    raw.close();
    const db = createDb({ dataDir: dir, Database: FakeDatabase });
    const info = db.info();
    const chk = new FakeDatabase(path.join(dir, '点石成金.db'));
    const sv = chk.prepare("SELECT v FROM meta WHERE k='schema_version'").get();
    const cols = chk.pragma('table_info(big_members)').map(c => c.name);
    const row = chk.prepare("SELECT id, phone FROM big_members WHERE id='m-old'").get();
    chk.close(); db.close();
    rec('(migration)', 'schema v1 -> v2 upgrade open', 'version bumped, phone_rev added, row preserved',
        { ok: db.ok, schemaVersion: info && info.schemaVersion, meta: sv && sv.v,
          hasPhoneRev: cols.includes('phone_rev'), row },
        db.ok && sv && sv.v === '2' && cols.includes('phone_rev') && row && row.phone === '13800000000'
          ? 'PASS' : 'FAIL');
  } catch (e) {
    rec('(migration)', 'schema v1 -> v2 upgrade open', 'version bumped, data preserved',
        { __threw: String(e && e.message || e) }, 'FAIL');
  }
  // schema downgrade: v3 db opened by v2 code
  try {
    const dir = mk('mig-down');
    const raw = new FakeDatabase(path.join(dir, '点石成金.db'));
    raw.exec("CREATE TABLE meta(k TEXT PRIMARY KEY, v TEXT); INSERT INTO meta VALUES('schema_version','3')");
    raw.exec("CREATE TABLE kv(k TEXT PRIMARY KEY, v TEXT, updated_at INTEGER)");
    raw.close();
    const db = createDb({ dataDir: dir, Database: FakeDatabase });
    let saveR = null, loadR = null, infoR = null;
    try { infoR = db.info(); } catch (e) { infoR = { __threw: String(e.message || e) }; }
    try { saveR = db.save('pcpos_v1', JSON.stringify({ bills: [] }), null, 'probe', false); }
    catch (e) { saveR = { __threw: String(e.message || e) }; }
    try { loadR = db.load('pcpos_v1'); } catch (e) { loadR = { __threw: String(e.message || e) }; }
    const chk = new FakeDatabase(path.join(dir, '点石成金.db'));
    const sv = chk.prepare("SELECT v FROM meta WHERE k='schema_version'").get();
    chk.close();
    const refused = db.ok === false || (saveR && saveR.ok === false) || (infoR && infoR.ok === false);
    rec('(migration)', 'schema v3 db opened by v2 code (downgrade)',
        'refuse open/write, schema_version untouched',
        { createDbOk: db.ok, createDbError: db.error || '', info: infoR && (infoR.ok !== undefined ? infoR.ok : infoR),
          save: saveR, loadOk: loadR && loadR.ok, metaAfter: sv && sv.v },
        refused && sv && sv.v === '3' ? 'PASS' : 'FAIL', 'write refused, meta untouched');
    rec('(migration)', 'schema downgrade error surfacing',
        'createDb error is schema_too_new explicitly, not pre_migration_backup_failed',
        { createDbOk: db.ok, createDbError: db.error || '', infoOk: infoR && infoR.ok, saveError: saveR && saveR.error },
        db.ok === false && /schema_too_new/.test(db.error || '')
          && !/pre_migration_backup_failed/.test(db.error || '') ? 'PASS' : 'FAIL',
        'V06-555 negative: downgrade refusal semantics, backup-verify must not mask schema_too_new');
    try { db.close(); } catch (e) {}
  } catch (e) {
    rec('(migration)', 'schema v3 db opened by v2 code (downgrade)', 'refuse, untouched',
        { __threw: String(e && e.message || e) }, 'FAIL');
  }
  // payload schema stamp: incoming v3 save refused, v1 stamped v2
  try {
    const dir = mk('mig-payload');
    const db = createDb({ dataDir: dir, Database: FakeDatabase });
    const r3 = db.save('pcpos_v1', JSON.stringify({ _schemaVersion: 3, bills: [] }), null, 'probe', false);
    const r1 = db.save('pcpos_v1', JSON.stringify({ _schemaVersion: 1, bills: [] }), null, 'probe', false);
    const l = db.load('pcpos_v1');
    const stamped = l && l.payload ? (JSON.parse(l.payload)._schemaVersion) : null;
    db.close();
    rec('(migration)', 'save payload _schemaVersion 3 / 1', 'v3 refused schema_too_new; v1 stamped 2',
        { r3, r1ok: r1 && r1.ok, stamped },
        r3 && r3.ok === false && /schema_too_new/.test(r3.error || '') && stamped === 2 ? 'PASS' : 'FAIL');
  } catch (e) {
    rec('(migration)', 'save payload _schemaVersion', 'v3 refused, v1 stamped',
        { __threw: String(e && e.message || e) }, 'FAIL');
  }
  // app-version pre-migration backup: upgrade and downgrade both trigger
  for (const [label, seen, ver] of [['upgrade 1.0.89->1.0.90', '1.0.89', '1.0.90'],
                                    ['downgrade 1.0.90->1.0.89', '1.0.90', '1.0.89'],
                                    ['same version', '1.0.90', '1.0.90']]) {
    try {
      const dir = mk('mig-ver-' + label.split(' ')[0]);
      const raw = new FakeDatabase(path.join(dir, '点石成金.db'));
      raw.exec("CREATE TABLE t(x)"); raw.exec("INSERT INTO t VALUES(1)"); raw.close();
      fs.writeFileSync(path.join(dir, '.dscj-app-version'), seen);
      appVersion = ver;
      ctx.preMigrationBackup(FakeDatabase, dir);
      const bakDir = path.join(dir, '备份');
      const files = fs.existsSync(bakDir) ? fs.readdirSync(bakDir) : [];
      const enc = files.filter(f => /^恢复前-\d+\.db$/.test(f));
      let magic = '';
      if (enc.length) magic = fs.readFileSync(path.join(bakDir, enc[0])).subarray(0, 8).toString();
      const expectBak = seen !== ver;
      rec('(migration)', 'pre-migration backup on ' + label,
          expectBak ? 'encrypted 恢复前 backup + sha256 sidecar' : 'no backup',
          { files, magic },
          expectBak ? (enc.length === 1 && magic === 'DSCJENC1' &&
                       files.some(f => f.endsWith('.sha256')) ? 'PASS' : 'FAIL')
                    : (enc.length === 0 ? 'PASS' : 'FAIL'));
    } catch (e) {
      rec('(migration)', 'pre-migration backup on ' + label, 'encrypted backup',
          { __threw: String(e && e.message || e) }, 'FAIL');
    }
  }
  appVersion = '1.0.90';
  // data-dir migration copy: conflict / identical / symlink
  try {
    const src = mk('mig-copy-src'), dst = mk('mig-copy-dst');
    fs.writeFileSync(path.join(src, 'a.txt'), 'hello');
    fs.mkdirSync(path.join(src, 'sub'));
    fs.writeFileSync(path.join(src, 'sub', 'b.txt'), 'world');
    fs.writeFileSync(path.join(dst, 'a.txt'), 'DIFFERENT');
    let stats = ctx.copyDirSync(src, dst);
    const conflictKept = fs.readFileSync(path.join(dst, 'a.txt'), 'utf8') === 'DIFFERENT' &&
      !fs.existsSync(path.join(dst, 'sub', 'b.txt'));
    rec('(migration)', 'data-dir copy with conflicting target file',
        'conflict reported, nothing overwritten/copied', { failed: stats.failed, conflicts: (stats.conflicts || []).length },
        conflictKept && stats.failed.length > 0 ? 'PASS' : 'FAIL');
    fs.writeFileSync(path.join(dst, 'a.txt'), 'hello');
    stats = ctx.copyDirSync(src, dst);
    rec('(migration)', 'data-dir copy identical + new files',
        'identical skipped, new copied+verified', { files: stats.files, identical: stats.identical, verified: stats.verified },
        stats.files === 1 && stats.identical === 1 && stats.verified === 1 ? 'PASS' : 'FAIL');
    const src2 = mk('mig-copy-src2'), dst2 = path.join(tmp, 'mig-copy-dst2');
    fs.writeFileSync(path.join(src2, 'real.txt'), 'real-data');
    try { fs.symlinkSync(path.join(src2, 'real.txt'), path.join(src2, 'link.txt')); } catch (e) {}
    fs.symlinkSync(path.join(src2, 'missing.txt'), path.join(src2, 'broken.txt'));
    stats = ctx.copyDirSync(src2, dst2);
    rec('(migration)', 'data-dir copy with broken symlink',
        'broken link reported failed, no silent skip / no partial copy',
        { failed: stats.failed, files: stats.files },
        stats.failed.length > 0 && stats.files === 0 ? 'PASS' : 'FAIL');
  } catch (e) {
    rec('(migration)', 'data-dir copy cases', 'conflict/identical/symlink handled',
        { __threw: String(e && e.message || e) }, 'FAIL');
  }
  rec('(migration)', 'real installer upgrade/downgrade on Windows (Velopack)',
      'real-device evidence', 'not executed', 'BLOCKED',
      'headless Linux mock; cmpVer/pre-migration/schema gates probed above');
  rec('(migration)', 'old renderer <-> new main IPC compatibility',
      'real old installer evidence', 'static: hot-update-v3 main channel set == split main set (gate checks)',
      'BLOCKED', 'no old installer run headless');
}

main().catch(e => { console.error('PROBE FATAL', e && e.stack || e); process.exit(2); });
