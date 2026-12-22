const { contextBridge, ipcRenderer } = require('electron');
/* Gemini审计: preload 入参校验(主进程仍二次校验, 双层) */
const _bad = (msg) => Promise.resolve({ ok: false, error: msg || 'bad_params' });
const _DRIVER_KEYS = { 'xprinter-80': 1, 'xprinter-58': 1 };
const _SOFT_KEYS = { '7zip': 1, wechat: 1, chrome: 1, wps: 1 };
const _BACKUP_RE = /^(点石成金备份-\d{4}-\d{2}-\d{2}(?:-\d{6}(?:-\d{3})?)?|恢复前-\d+)\.db$/;
function _payBodyOk(body, depth) {
  if (body == null) return true;
  if (typeof body !== 'object' || Array.isArray(body) || depth > 6) return false;
  let n = 0;
  for (const k of Object.keys(body)) {
    if (++n > 200) return false;
    const v = body[k];
    if (typeof v === 'string' && v.length > 8192) return false;
    if (v && typeof v === 'object' && !_payBodyOk(v, depth + 1)) return false;
  }
  return true;
}

// T034/T641: 登录角色同步主进程, 敏感 IPC 按角色校验。管理员角色须先经
// login() 把商户凭证送主进程验真(或持主进程发的会话令牌), 自报无效。
contextBridge.exposeInMainWorld('dscjSession', {
  /* checkout: 当前职务是否有结账权限(op_checkout), 主进程钱箱 IPC 门禁用 */
  set: (role, person, token, checkout) => ipcRenderer.invoke('dscj-session-set',
    String(role || '').slice(0, 32), String(person || '').slice(0, 64),
    String(token || '').slice(0, 128), !!checkout),
  login: (merchantId, account, pw) => ipcRenderer.invoke('dscj-session-login',
    String(merchantId || '').slice(0, 32), String(account || '').slice(0, 64),
    String(pw || '').slice(0, 128)),
  /* S002 锁屏同步: secLockScreen 时调用, 主进程清管理员会话 */
  lock: () => ipcRenderer.invoke('dscj-session-lock')
});
/* S001 支付签名主进程化: secret 不进渲染层, 签名/验签走主进程 */
contextBridge.exposeInMainWorld('dscjPay', {
  sign: (params) => ipcRenderer.invoke('dscj-pay-sign',
    params && typeof params === 'object' ? params : {}),
  verify: (params) => ipcRenderer.invoke('dscj-pay-verify',
    params && typeof params === 'object' ? params : {}),
  configStatus: () => ipcRenderer.invoke('dscj-pay-config-status')
});
// T666: PBKDF2 走主进程 Node crypto, 渲染层不再纯 JS 算高迭代
contextBridge.exposeInMainWorld('dscjCrypto', {
  pbkdf2: (pwd, saltHex, iter) => {
    try { return ipcRenderer.sendSync('dscj-pbkdf2',
      String(pwd || '').slice(0, 512), String(saltHex || '').slice(0, 64),
      Math.max(1000, Math.min(600000, parseInt(iter, 10) || 0))); }
    catch (e) { return ''; }
  }
});
contextBridge.exposeInMainWorld('dscjWindow', {
  minimize: () => ipcRenderer.send('dscj-window-minimize'),
  quit: () => ipcRenderer.send('dscj-window-quit'),
  quitConfirmed: () => ipcRenderer.send('dscj-quit-confirmed'),
  quitForce: () => ipcRenderer.send('dscj-quit-force'),
  onQuitRequest: (cb) => ipcRenderer.on('dscj-quit-request', () => cb()),
  toggleFullscreen: () => ipcRenderer.send('dscj-window-toggle-fullscreen')
});

contextBridge.exposeInMainWorld('dscjUpdate', {
  check: () => ipcRenderer.invoke('dscj-update-check'),
  apply: () => ipcRenderer.invoke('dscj-update-apply'),
  getAuto: () => ipcRenderer.invoke('dscj-update-auto-get'),
  setAuto: (on) => ipcRenderer.invoke('dscj-update-auto-set', on),
  onStatus: (cb) => ipcRenderer.on('dscj-update-status', (e, st) => cb(st)),
  dataPath: () => ipcRenderer.invoke('dscj-data-path'),
  chooseDataPath: () => ipcRenderer.invoke('dscj-data-path-choose'),
  selfCheck: () => ipcRenderer.invoke('dscj-self-check')
});
// data path bridge appended into dscjUpdate via second expose would clash; use dscjData

contextBridge.exposeInMainWorld('dscjTools', {
  open: (name, arg) => ipcRenderer.invoke('dscj-tool-open', String(name || '').slice(0, 64), String(arg || '').slice(0, 512)),
  call: (action, params) => ipcRenderer.invoke('dscj-tool', String(action || '').slice(0, 64), params && typeof params === 'object' ? params : {}),
  status: () => ipcRenderer.invoke('dscj-tool-status'),
  onDianbaoOrder: (cb) => ipcRenderer.on('dscj-dianbao-order', (e, rec) => cb(rec)),
  sysInfo: () => ipcRenderer.invoke('dscj-sysinfo'),
  drivers: () => ipcRenderer.invoke('dscj-drivers-install'),
  driverRun: (f) => _DRIVER_KEYS[f] ? ipcRenderer.invoke('dscj-driver-run', f) : _bad('未知驱动'),
  capture: () => ipcRenderer.invoke('dscj-capture'),
  shotSave: (dataUrl, name) => (typeof dataUrl !== 'string' || dataUrl.length > 11 * 1024 * 1024)
    ? Promise.resolve({ ok: false, msg: '截图太大了，已拒绝保存' })
    : ipcRenderer.invoke('dscj-shot-save', dataUrl, String(name || '').slice(0, 128)),
  shotList: () => ipcRenderer.invoke('dscj-shot-list'),
  shotDelete: (name) => (typeof name === 'string' && name.length <= 128 && !/[\\/]/.test(name))
    ? ipcRenderer.invoke('dscj-shot-delete', name) : _bad('bad_params'),
  shotOpenFolder: () => ipcRenderer.invoke('dscj-shot-open-folder'),
  softInstall: (k) => _SOFT_KEYS[k] ? ipcRenderer.invoke('dscj-soft-install', k) : _bad('未知软件')
});

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('dscj-window-minimize'),
  fullscreen: () => ipcRenderer.send('dscj-window-fullscreen'),
  upgrade: (msg) => ipcRenderer.send('dscj-upgrade-bridge', msg || { type: 'upgrade' }),
  toggleFullscreen: () => ipcRenderer.send('dscj-window-toggle-fullscreen'),
  quit: () => ipcRenderer.send('dscj-window-quit'),
  quitConfirmed: () => ipcRenderer.send('dscj-quit-confirmed'),
  onQuitRequest: (cb) => ipcRenderer.on('dscj-quit-request', () => cb()),
  printRaw: (payload) => ipcRenderer.invoke('dscj-print-raw', payload),
  printDriver: (payload) => ipcRenderer.invoke('dscj-print-driver', payload),
  listPrinters: () => ipcRenderer.invoke('dscj-print-list'),
  openCashDrawer: (payload) => ipcRenderer.invoke('dscj-print-drawer', payload || {}),
  testPrinter: (payload) => ipcRenderer.invoke('dscj-print-test', payload || {}),
  agentToken: () => ipcRenderer.invoke('dscj-print-agent-token')
});

const printBridge = {
  printRaw: (payload) => ipcRenderer.invoke('dscj-print-raw', payload),
  printDriver: (payload) => ipcRenderer.invoke('dscj-print-driver', payload),
  listPrinters: () => ipcRenderer.invoke('dscj-print-list'),
  openCashDrawer: (payload) => ipcRenderer.invoke('dscj-print-drawer', payload || {}),
  testPrinter: (payload) => ipcRenderer.invoke('dscj-print-test', payload || {}),
  agentToken: () => ipcRenderer.invoke('dscj-print-agent-token')
};
contextBridge.exposeInMainWorld('dscjPrint', printBridge);
contextBridge.exposeInMainWorld('PCPosNative', printBridge);

// SQLite 本地数据库桥: load/save 同步, 失败时页面退回 localStorage
contextBridge.exposeInMainWorld('dscjDb', {
  load: (key) => { try { return ipcRenderer.sendSync('dscj-db-load', key); } catch (e) { return { ok: false, error: String(e && e.message || e) }; } },
  save: (key, payload, expectedRev, writer, force) => { try {
    if (typeof payload !== 'string') return { ok: false, error: 'bad_params' };
    return ipcRenderer.sendSync('dscj-db-save', key, payload,
      typeof expectedRev === 'number' ? expectedRev : null,
      String(writer || '').slice(0, 64), !!force);
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; } },
  saveFields: (key, fieldJsons, expectedRev, writer) => { try {
    if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons))
      return { ok: false, error: 'bad_params' };
    return ipcRenderer.sendSync('dscj-db-save-fields', key, fieldJsons,
      typeof expectedRev === 'number' ? expectedRev : null,
      String(writer || '').slice(0, 64));
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; } },
  saveRows: (key, fieldJsons, rows, expectedRev, writer) => { try {
    if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons) ||
        !rows || typeof rows !== 'object' || Array.isArray(rows))
      return { ok: false, error: 'bad_params' };
    return ipcRenderer.sendSync('dscj-db-save-rows', key, fieldJsons, rows,
      typeof expectedRev === 'number' ? expectedRev : null,
      String(writer || '').slice(0, 64));
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; } },
  info: () => ipcRenderer.invoke('dscj-db-info'),
  backupNow: (keepDays) => ipcRenderer.invoke('dscj-db-backup',
    Math.max(1, Math.min(365, parseInt(keepDays, 10) || 30))),
  restoreBackup: (name) => (typeof name === 'string' && _BACKUP_RE.test(name))
    ? ipcRenderer.invoke('dscj-db-restore', name) : _bad('backup_name_invalid'),
  imageData: (name) => { try { return ipcRenderer.sendSync('dscj-db-image-data', name); } catch (e) { return null; } },
  openFolder: () => ipcRenderer.invoke('dscj-db-open-folder'),
  setRetention: (days) => ipcRenderer.invoke('dscj-db-retention', days),
  bigSearch: (key, q, limit) => { try { return ipcRenderer.sendSync('dscj-db-big-search', key, q, limit); } catch (e) { return { ok: false, rows: [] }; } },
  bigPage: (key, kind, opts) => ipcRenderer.invoke('dscj-db-big-page', key, kind, opts || {}),
  bigStats: (key) => ipcRenderer.invoke('dscj-db-big-stats', key),
  bigDeleteMember: (key, id) => { try { return ipcRenderer.sendSync('dscj-db-big-del-member', key, id); } catch (e) { return { ok: false }; } },
  archiveOld: (key, cutoff) => ipcRenderer.invoke('dscj-db-archive', key, cutoff),
  shardBackup: (key) => ipcRenderer.invoke('dscj-db-shard-backup', key),
  shardRestore: (key) => ipcRenderer.invoke('dscj-db-shard-restore', key),
  cleanupImages: (graceDays) => ipcRenderer.invoke('dscj-db-cleanup-images', graceDays)
});

contextBridge.exposeInMainWorld('dscjDevice', {
  serialList: () => ipcRenderer.invoke('dscj-serial-list'),
  connect: (kind, cfg) => ipcRenderer.invoke('dscj-device-connect', kind, cfg || {}),
  disconnect: (kind) => ipcRenderer.invoke('dscj-device-disconnect', kind),
  command: (kind, cmd) => ipcRenderer.invoke('dscj-device-command', kind, cmd),
  onData: (cb) => ipcRenderer.on('dscj-device-data', (e, d) => cb(d)),
  printerStatus: (ip, port) => ipcRenderer.invoke('dscj-printer-status', ip, port),
  payRequest: (url, body) => {
    try {
      const u = new URL(String(url || ''));
      if (u.protocol !== 'https:' || String(url).length > 2048 || !_payBodyOk(body, 0))
        return _bad('bad_params');
    } catch (e) { return _bad('bad_params'); }
    return ipcRenderer.invoke('dscj-pay-request', url, body || {});
  },
  llmChat: (cfg, messages) => ipcRenderer.invoke('dscj-llm-chat',
    cfg && typeof cfg === 'object' ? { provider: String(cfg.provider || '').slice(0, 32),
      model: String(cfg.model || '').slice(0, 100), key: String(cfg.key || '').slice(0, 200) } : {},
    Array.isArray(messages) ? messages.slice(0, 50).map(m => ({
      role: String((m && m.role) || ''), content: String((m && m.content) || '').slice(0, 8000) })) : [])
});

// 云授权机器绑定: 只拿指纹哈希, 原始硬件序列号不出主进程
contextBridge.exposeInMainWorld('dscjLicense', {
  machine: () => ipcRenderer.invoke('dscj-machine-fingerprint')
});

contextBridge.exposeInMainWorld('dscjRemote', {
  captureAll: () => ipcRenderer.invoke('dscj-capture-all'),
  shareSource: (id) => ipcRenderer.invoke('dscj-share-source', String(id || '').slice(0, 128)),
  controlStart: () => ipcRenderer.invoke('dscj-control-start'),
  controlSend: (cmd) => ipcRenderer.invoke('dscj-control-send', cmd),
  controlStop: () => ipcRenderer.invoke('dscj-control-stop'),
  onEmergency: (cb) => ipcRenderer.on('dscj-remote-emergency', () => cb())
});

// KDS 局域网自动发现(同库): 收银推订单状态/员工名册/取KDS事件, 员工登录即进, 无收银确认
contextBridge.exposeInMainWorld('dscjKdsLan', {
  setState: (state) => ipcRenderer.invoke('dscj-kds-lan-set-state', state || {}),
  pollEvents: () => ipcRenderer.invoke('dscj-kds-lan-poll-events'),
  /* 组B 两阶段: poll 返回 claim_id, 处理成功 ack、失败 release */
  ackEvents: (ids, claimId) => ipcRenderer.invoke('dscj-kds-lan-ack-events',
    Array.isArray(ids) ? ids.slice(0, 1000) : [], String(claimId || '').slice(0, 64)),
  releaseEvents: (ids, claimId) => ipcRenderer.invoke('dscj-kds-lan-release-events',
    Array.isArray(ids) ? ids.slice(0, 1000) : [], String(claimId || '').slice(0, 64)),
  approveDevice: (id) => ipcRenderer.invoke('dscj-kds-lan-approve-device', id),
  rejectDevice: (id) => ipcRenderer.invoke('dscj-kds-lan-reject-device', id),
  listDevices: () => ipcRenderer.invoke('dscj-kds-lan-list-devices')
});

// 多机: 本机角色/主机地址/连接码/已连副机/自动发现
contextBridge.exposeInMainWorld('dscjMm', {
  config: () => ipcRenderer.invoke('dscj-mm-config-get'),
  setConfig: (patch) => ipcRenderer.invoke('dscj-mm-config-set', patch || {}),
  discover: () => ipcRenderer.invoke('dscj-mm-discover'),
  revoke: (id) => ipcRenderer.invoke('dscj-mm-revoke', id),
  hashes: (key) => ipcRenderer.invoke('dscj-mm-hashes', key),
  fields: (key, fields) => ipcRenderer.invoke('dscj-mm-fields', key,
    Array.isArray(fields) ? fields.slice(0, 300).map(f => String(f).slice(0, 64)) : [])
});
// T672/T809: 记住密码走主进程 safeStorage(DPAPI), 开机自启动开关
contextBridge.exposeInMainWorld('dscjRemember', {
  set: (data) => ipcRenderer.invoke('dscj-remember-set', data || {}),
  get: () => ipcRenderer.invoke('dscj-remember-get'),
  clear: () => ipcRenderer.invoke('dscj-remember-clear')
});
contextBridge.exposeInMainWorld('dscjAutostart', {
  get: () => ipcRenderer.invoke('dscj-autostart-get'),
  set: (on) => ipcRenderer.invoke('dscj-autostart-set', !!on)
});
contextBridge.exposeInMainWorld('dscjMmPush', {
  notify: (fields) => ipcRenderer.invoke('dscj-mm-notify', fields || []),
  onChanged: (cb) => ipcRenderer.on('dscj-mm-changed', (e, msg) => cb(msg))
});
