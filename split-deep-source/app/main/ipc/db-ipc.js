'use strict';
/* split-deep: 原 main.js 第1676-2133行逐字切分 (DB 保存守卫/脱敏/DB IPC)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { app, fs, ipcMain, shell } = ctx;
const getDb = (...a) => ctx.getDb(...a);
const ipcErr = (...a) => ctx.ipcErr(...a);
const ipcIsAdmin = (...a) => ctx.ipcIsAdmin(...a);
ctx.DB_KEY_ALLOW = { pcpos_v1: 1, pcpos_test_v1: 1 };
function dbKeyOk(key) {
  const k = String(key == null || key === '' ? 'pcpos_v1' : key);
  return ctx.DB_KEY_ALLOW[k] ? k : null;
}
ctx.DB_KEY_ERR = { ok: false, error: 'db_key_not_allowed' };
/* T639 字段级权限: 非管理员(未登录/服务员等预览角色)经 IPC save 写库时,
   敏感顶层字段一律以库里现值为准(改了也不落), 白名单外自造字段直接丢弃,
   其余营业字段照常保存不打断结账。管理员(已验真)全量放行。
   例外: 全新库首次落 storeAccounts(种子/首设密码)与已有账号空 passHash
   时的首设密码, 否则商家永远登不进来; 已有密码的账号低权限改不了哈希。 */
ctx.DB_SAVE_SENSITIVE = { sec: 1, staffRoles: 1, dangerAuth: 1, bossAI: 1,
  reservePay: 1, payCfg: 1, groups: 1, account: 1, admin: 1, subAdmins: 1,
  smsAccount: 1, wechat: 1, mini2: 1, miniapp: 1, backupMail: 1, expiryCfg: 1,
  licClock: 1, formalBiz: 1, formalBizAt: 1, afterFullReset: 1,
  currentUser: 1, loginUser: 1, currentStoreId: 1 };
ctx.DB_SAVE_EXTRA_ALLOW = { _rev: 1, _writer: 1, _updatedAt: 1, _bigData: 1,
  _schemaVersion: 1, payReconLast: 1, billsArchive: 1, _importedBackupFps: 1 };
/* S001/S003/S006 脱敏哨兵: 非管理员 load 时密钥/密码哈希换成哨兵值下发,
   save 时主进程按库里现值还原, 哨兵绝不落库、也不把真密钥冲掉。 */
ctx.DSCJ_SECRET_SENTINEL = '__DSCJ_SECRET_SAVED__';
ctx.DSCJ_SECRET_KEYS = { passHash: 1, pass: 1, pinHash: 1, kdsPin: 1,
  secret: 1, appSecret: 1, miniSecret: 1, mpSecret: 1, mpToken: 1,
  apiKey: 1, api_key: 1, accessKeySecret: 1, privateKey: 1, mchKey: 1,
  unlockCode: 1, managerCode: 1, credential: 1, password: 1, token: 1 };
function isSecretKey(k) {
  return !!ctx.DSCJ_SECRET_KEYS[k] || /Secret$/.test(k) || /secret$/i.test(k);
}
function scrubSecrets(node, depth, mode, keepAuth) {
  // mode='sentinel' 非空密钥换哨兵; mode='delete' 直接删键(big行)
  if (!node || typeof node !== 'object' || depth > 14) return;
  if (Array.isArray(node)) { node.forEach(x => scrubSecrets(x, depth + 1, mode, keepAuth)); return; }
  for (const k of Object.keys(node)) {
    if (keepAuth && (k === 'passHash' || k === 'pass' || k === 'pinHash')) continue;
    if (isSecretKey(k)) {
      if (mode === 'delete') delete node[k];
      else if (typeof node[k] === 'string' && node[k]) node[k] = ctx.DSCJ_SECRET_SENTINEL;
      else if (node[k] && typeof node[k] === 'object') node[k] = ctx.DSCJ_SECRET_SENTINEL;
    } else scrubSecrets(node[k], depth + 1, mode, keepAuth);
  }
}
/* db-load 脱敏: 支付/平台/AI 密钥对所有角色(含已验真管理员)只给哨兵,
   明文永不进渲染层——签名走主进程 dscjPay, 设置页只显示「已保存」,
   保存时哨兵按库现值还原, 管理员填新密钥照常覆盖。
   登录哈希(passHash/pass/pinHash)首载与管理员保留: 登录/改密/导入校验
   目前在渲染层比对, 全脱敏会登不进来; 已登录非管理员连哈希一起脱敏。
   哈希全脱敏待校验全走主进程后再做(残余风险见审计报告)。 */
function redactStatePayload(payload) {
  let obj = null;
  try { obj = JSON.parse(payload); } catch (e) { return payload; }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return payload;
  scrubSecrets(obj, 0, 'sentinel', !ctx.ipcSession.role || ipcIsAdmin()); // 密钥全角色哨兵; 首载/管理员保留登录哈希
  if (obj.bossAI && typeof obj.bossAI === 'object' && obj.bossAI.key)
    obj.bossAI.key = ctx.DSCJ_SECRET_SENTINEL;
  return JSON.stringify(obj);
}
function redactBigRows(rows) {
  if (!Array.isArray(rows)) return rows; // big 行密钥键对所有角色删键, 管理员也不下发
  rows.forEach(r => scrubSecrets(r, 0, 'delete'));
  return rows;
}
/* save 时哨兵还原: 入包哨兵一律换回库里现值(数组按 id 对齐防重排串位),
   库里没有则清空, 哨兵本身绝不落库。管理员/非管理员都走。 */
function restoreSentinels(node, cur, depth) {
  if (!node || typeof node !== 'object' || depth > 14) return;
  if (Array.isArray(node)) {
    const curArr = Array.isArray(cur) ? cur : [];
    const byId = {};
    curArr.forEach(x => { if (x && typeof x === 'object' && x.id != null) byId[String(x.id)] = x; });
    node.forEach((x, i) => {
      const c = (x && typeof x === 'object' && x.id != null && byId[String(x.id)]) || curArr[i];
      restoreSentinels(x, c, depth + 1);
    });
    return;
  }
  const curObj = cur && typeof cur === 'object' && !Array.isArray(cur) ? cur : {};
  for (const k of Object.keys(node)) {
    if (node[k] === ctx.DSCJ_SECRET_SENTINEL) node[k] = curObj[k] !== undefined ? curObj[k] : '';
    else restoreSentinels(node[k], curObj[k], depth + 1);
  }
}
// DSCJ_GUARD_START
function dbSaveGuard(db, key, payload) {
  /* 管理员且无哨兵: 原样放行不解析大包; 有哨兵必须先还原再落库 */
  if (ipcIsAdmin() && payload.indexOf(ctx.DSCJ_SECRET_SENTINEL) < 0)
    return { payload, stripped: [] };
  let obj = null;
  try { obj = JSON.parse(payload); } catch (e) { return { payload, stripped: [] }; }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { payload, stripped: [] };
  let cur = {};
  try { const l = db.load(key); if (l && l.payload) cur = JSON.parse(l.payload) || {}; } catch (e) {}
  restoreSentinels(obj, cur, 0);
  if (ipcIsAdmin()) return { payload: JSON.stringify(obj), stripped: [] };
  const allow = Object.assign({}, db.MM_ALLOW || {}, db.MM_EXCLUDE || {}, ctx.DB_SAVE_EXTRA_ALLOW);
  const stripped = [];
  for (const f of Object.keys(obj)) {
    if (!allow[f] && !ctx.DB_SAVE_SENSITIVE[f] && f !== 'storeAccounts') {
      delete obj[f]; stripped.push(f); continue;
    }
    if (ctx.DB_SAVE_SENSITIVE[f]) {
      if (cur[f] !== undefined) obj[f] = cur[f]; else delete obj[f];
      stripped.push(f);
    }
  }
  /* storeAccounts: 已有账号只许空密码首设, 其余以库里为准 */
  if (Array.isArray(obj.storeAccounts)) {
    const curAccts = Array.isArray(cur.storeAccounts) ? cur.storeAccounts : [];
    const anyPass = curAccts.some(a => a && a.passHash);
    if (curAccts.length && anyPass) {
      obj.storeAccounts = obj.storeAccounts.map(a => {
        const c = curAccts.filter(x => x && a &&
          String(x.merchantId) === String(a.merchantId) && x.account === a.account)[0];
        if (!c) { stripped.push('storeAccounts:new'); return null; }
        if (!c.passHash && a.passHash) { // 首设密码: 只带哈希与标记, 其余字段用库里的
          return Object.assign({}, c, { passHash: a.passHash, passChanged: a.passChanged || 1 });
        }
        if (JSON.stringify(a) !== JSON.stringify(c)) stripped.push('storeAccounts');
        return c;
      }).filter(Boolean);
      // 库里有、来包里没有的账号不许被低权限删掉
      for (const c of curAccts)
        if (!obj.storeAccounts.some(a => String(a.merchantId) === String(c.merchantId) && a.account === c.account))
          obj.storeAccounts.push(c);
    }
  } else if (cur.storeAccounts !== undefined) obj.storeAccounts = cur.storeAccounts;
  /* 嵌套密码哈希保真: employees/comm.people 的 passHash 低权限改不了 */
  const preserveHash = (list, curList) => {
    if (!Array.isArray(list) || !Array.isArray(curList)) return;
    for (const x of list) {
      if (!x || typeof x !== 'object') continue;
      const c = curList.filter(y => y && String(y.id) === String(x.id))[0];
      if (c && c.passHash !== undefined && x.passHash !== c.passHash) {
        x.passHash = c.passHash; stripped.push('passHash');
      }
      if (x.kdsPin !== undefined) delete x.kdsPin;
    }
  };
  preserveHash(obj.employees, cur.employees);
  if (obj.comm && cur.comm) preserveHash(obj.comm.people, cur.comm.people);
  /* S003 人员权限逐字段保护: 低权限不能改员工/通讯录人员的职务、权限、
     部门、停用状态, 不能删人, 新增人员不带权限(全新库首设除外)。 */
  const PERSON_PROTECT = ['role', 'permissions', 'perms', 'job', 'position',
    'title', 'dept', 'isAdmin', 'disabled', 'storeId'];
  const guardPeople = (list, curList, label) => {
    if (!Array.isArray(curList) || !curList.length) return list;
    if (!Array.isArray(list)) { stripped.push(label + ':restore'); return curList; }
    const curById = {};
    curList.forEach(x => { if (x && x.id != null) curById[String(x.id)] = x; });
    const seen = {};
    for (const x of list) {
      if (!x || typeof x !== 'object' || x.id == null) continue;
      seen[String(x.id)] = 1;
      const c = curById[String(x.id)];
      if (c) {
        for (const f of PERSON_PROTECT)
          if (c[f] !== undefined && JSON.stringify(x[f]) !== JSON.stringify(c[f])) {
            x[f] = c[f]; stripped.push(label + '.' + f);
          }
      } else {
        // 低权限新增人员: 剥权限与管理员标记, 职务清空待管理员设置
        if (x.permissions !== undefined) { delete x.permissions; stripped.push(label + '.permissions:new'); }
        if (x.perms !== undefined) { delete x.perms; stripped.push(label + '.perms:new'); }
        if (x.isAdmin) { delete x.isAdmin; stripped.push(label + '.isAdmin:new'); }
        if (x.role) { x.role = ''; stripped.push(label + '.role:new'); }
      }
    }
    for (const c of curList)
      if (c && c.id != null && !seen[String(c.id)]) { list.push(c); stripped.push(label + ':undeleted'); }
    return list;
  };
  obj.employees = guardPeople(obj.employees, cur.employees, 'employees');
  if (obj.comm && cur.comm)
    obj.comm.people = guardPeople(obj.comm.people, cur.comm.people, 'comm.people');
  /* S003 历史数据保护: 昨及以前的账单/支付/会员流水/交班/日结月结记录
     低权限不可改不可删(改了还原、删了补回); 当天新单与当天修改照常营业。
     会员/库存只防删(余额积分库存量结账要改, 照常)。 */
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
  const tsOf = (r) => {
    if (!r || typeof r !== 'object') return 0;
    for (const f of ['ts', 'time', 'createdAt', 'at', 'date', 'day']) {
      const v = r[f];
      if (v == null || v === '') continue;
      if (typeof v === 'number' && v > 0) return v < 1e12 ? v * 1000 : v;
      const t = Date.parse(String(v));
      if (isFinite(t)) return t;
    }
    return 0;
  };
  const guardHistory = (field) => {
    const curList = cur[field];
    if (!Array.isArray(curList) || !curList.length) return;
    if (!Array.isArray(obj[field])) { obj[field] = curList; stripped.push(field + ':restore'); return; }
    const inById = {};
    obj[field].forEach((x, i) => { if (x && x.id != null) inById[String(x.id)] = i; });
    for (const c of curList) {
      if (!c || c.id == null) continue;
      const t = tsOf(c);
      if (!t || t >= todayStart.getTime()) continue; // 当天记录可改
      const i = inById[String(c.id)];
      if (i === undefined) { obj[field].push(c); stripped.push(field + ':undeleted'); }
      else if (JSON.stringify(obj[field][i]) !== JSON.stringify(c)) {
        obj[field][i] = c; stripped.push(field + ':history-restored');
      }
    }
  };
  ['bills', 'payRecords', 'creditPayments', 'memberLedger', 'handovers',
   'dayCloses', 'monthCloses', 'stockLedger', 'couponLog'].forEach(guardHistory);
  const guardNoDelete = (field) => {
    const curList = cur[field];
    if (!Array.isArray(curList) || !curList.length) return;
    if (!Array.isArray(obj[field])) { obj[field] = curList; stripped.push(field + ':restore'); return; }
    const seen = {};
    obj[field].forEach(x => { if (x && x.id != null) seen[String(x.id)] = 1; });
    for (const c of curList)
      if (c && c.id != null && !seen[String(c.id)]) { obj[field].push(c); stripped.push(field + ':undeleted'); }
  };
  ['members', 'inventory', 'stockItems'].forEach(guardNoDelete);
  return { payload: JSON.stringify(obj), stripped };
}
// DSCJ_GUARD_END
ipcMain.on('dscj-db-load', (event, key) => {
  try {
    const k = dbKeyOk(key);
    if (!k) { event.returnValue = ctx.DB_KEY_ERR; return; }
    const db = ctx.gotSingleLock ? getDb() : null;
    if (!db) {
      event.returnValue = { ok: false, blocked: true,
        error: ctx.DSCJ_DB_BLOCKED || ctx.dscjDbError || 'db unavailable' };
      return;
    }
    const r = db.load(k);
    if (r && r.payload) r.payload = redactStatePayload(r.payload); // S001 按角色脱敏
    if (ctx.DSCJ_DB_BLOCKED) { r.blocked = true; r.blockReason = ctx.DSCJ_DB_BLOCKED; }
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.on('dscj-db-save', (event, key, payload, expectedRev, writer, force) => {
  try {
    const k = dbKeyOk(key);
    if (!k) { event.returnValue = ctx.DB_KEY_ERR; return; }
    /* T638 类型校验: payload 必须字符串, expectedRev 必须数字, writer 限长 */
    if (typeof payload !== 'string' || payload.length > 256 * 1024 * 1024 ||
        (expectedRev != null && (typeof expectedRev !== 'number' || !Number.isFinite(expectedRev))) ||
        (writer != null && typeof writer !== 'string')) {
      event.returnValue = { ok: false, error: 'bad_params' }; return;
    }
    const db = ctx.gotSingleLock ? getDb() : null;
    if (!db) { event.returnValue = { ok: false, blocked: true,
      error: ipcErr(ctx.DSCJ_DB_BLOCKED || ctx.dscjDbError || 'db unavailable') }; return; }
    /* S003 force 强制覆盖只许已验真管理员; 低权限 force 降级为普通 CAS 保存。
       DB003 阻断期只许管理员 force 恢复导入, 其余保存一律拒绝。 */
    const effForce = !!force && ipcIsAdmin();
    if (ctx.DSCJ_DB_BLOCKED && !effForce) {
      event.returnValue = { ok: false, blocked: true, error: ctx.DSCJ_DB_BLOCKED };
      return;
    }
    const g = dbSaveGuard(db, k, payload);
    if (force && !effForce) g.stripped.push('force');
    const r = db.save(k, g.payload, expectedRev, String(writer || '').slice(0, 64), effForce);
    if (r && r.ok && effForce && ctx.DSCJ_DB_BLOCKED) ctx.DSCJ_DB_BLOCKED = ''; // 管理员恢复导入成功解除阻断
    if (r && g.stripped.length) r.strippedFields = g.stripped;
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: ipcErr(e) }; }
});
ipcMain.on('dscj-db-save-fields', (event, key, fieldJsons, expectedRev, writer) => {
  try {
    const k = dbKeyOk(key);
    if (!k) { event.returnValue = ctx.DB_KEY_ERR; return; }
    if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons) ||
        (expectedRev != null && (typeof expectedRev !== 'number' || !Number.isFinite(expectedRev)))) {
      event.returnValue = { ok: false, error: 'bad_params' }; return;
    }
    const db = ctx.gotSingleLock ? getDb() : null;
    if (!db || !db.saveFields) { event.returnValue = { ok: false, blocked: true,
      error: ipcErr(ctx.DSCJ_DB_BLOCKED || ctx.dscjDbError || 'db unavailable') }; return; }
    if (ctx.DSCJ_DB_BLOCKED) { event.returnValue = { ok: false, blocked: true, error: ctx.DSCJ_DB_BLOCKED }; return; }
    /* 字段级守卫: 非管理员敏感字段丢弃(库里现值不动); 哨兵按单字段还原,
       不整库 parse。storeAccounts 低权限不走增量, 丢弃。 */
    const out = {}, stripped = [];
    for (const f of Object.keys(fieldJsons)) {
      if (typeof fieldJsons[f] !== 'string') { stripped.push(f); continue; }
      if (!ipcIsAdmin() && (ctx.DB_SAVE_SENSITIVE[f] || f === 'storeAccounts')) { stripped.push(f); continue; }
      let v = fieldJsons[f];
      if (v.indexOf(ctx.DSCJ_SECRET_SENTINEL) >= 0) {
        let cur = null;
        try { const cj = db.getField ? db.getField(k, f) : null; if (cj) cur = JSON.parse(cj); } catch (e) {}
        let obj = null;
        try { obj = JSON.parse(v); } catch (e) { stripped.push(f); continue; }
        if (obj && typeof obj === 'object') restoreSentinels(obj, cur, 0);
        else if (obj === ctx.DSCJ_SECRET_SENTINEL) obj = cur;
        v = JSON.stringify(obj);
      }
      out[f] = v;
    }
    if (!Object.keys(out).length) { event.returnValue = { ok: false, error: 'no_fields', strippedFields: stripped }; return; }
    const r = db.saveFields(k, out, expectedRev, String(writer || '').slice(0, 64));
    if (r && stripped.length) r.strippedFields = stripped;
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: ipcErr(e) }; }
});
ipcMain.on('dscj-db-save-rows', (event, key, fieldJsons, rows, expectedRev, writer) => {
  try {
    const k = dbKeyOk(key);
    if (!k) { event.returnValue = ctx.DB_KEY_ERR; return; }
    if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons) ||
        !rows || typeof rows !== 'object' || Array.isArray(rows) ||
        (expectedRev != null && (typeof expectedRev !== 'number' || !Number.isFinite(expectedRev)))) {
      event.returnValue = { ok: false, error: 'bad_params' }; return;
    }
    const db = ctx.gotSingleLock ? getDb() : null;
    if (!db || !db.saveRows) { event.returnValue = { ok: false, blocked: true,
      error: ipcErr(ctx.DSCJ_DB_BLOCKED || ctx.dscjDbError || 'db unavailable') }; return; }
    if (ctx.DSCJ_DB_BLOCKED) { event.returnValue = { ok: false, blocked: true, error: ctx.DSCJ_DB_BLOCKED }; return; }
    /* 与 save-fields 同守卫: 非管理员敏感字段丢弃, 哨兵单字段还原;
       行数据含哨兵(密钥不该进账单/会员行)直接拒绝, 渲染层回退整存。 */
    const out = {}, stripped = [];
    for (const f of Object.keys(fieldJsons)) {
      if (typeof fieldJsons[f] !== 'string') { stripped.push(f); continue; }
      if (!ipcIsAdmin() && (ctx.DB_SAVE_SENSITIVE[f] || f === 'storeAccounts')) { stripped.push(f); continue; }
      let v = fieldJsons[f];
      if (v.indexOf(ctx.DSCJ_SECRET_SENTINEL) >= 0) {
        let cur = null;
        try { const cj = db.getField ? db.getField(k, f) : null; if (cj) cur = JSON.parse(cj); } catch (e) {}
        let obj = null;
        try { obj = JSON.parse(v); } catch (e) { stripped.push(f); continue; }
        if (obj && typeof obj === 'object') restoreSentinels(obj, cur, 0);
        else if (obj === ctx.DSCJ_SECRET_SENTINEL) obj = cur;
        v = JSON.stringify(obj);
      }
      out[f] = v;
    }
    for (const f of Object.keys(rows)) {
      const d = rows[f];
      if (d && Array.isArray(d.upsert) &&
          d.upsert.some(j => typeof j === 'string' && j.indexOf(ctx.DSCJ_SECRET_SENTINEL) >= 0)) {
        event.returnValue = { ok: false, error: 'sentinel_in_rows' }; return;
      }
    }
    const r = db.saveRows(k, out, rows, expectedRev, String(writer || '').slice(0, 64));
    if (r && stripped.length) r.strippedFields = stripped;
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, error: ipcErr(e) }; }
});
ipcMain.handle('dscj-db-info', async () => {
  const db = ctx.gotSingleLock ? getDb() : null;
  if (db) { const r = db.info(); if (ctx.DSCJ_CONFIG_ERROR) r.configError = ctx.DSCJ_CONFIG_ERROR; r.lastExitAbnormal = ctx.DSCJ_LAST_EXIT_ABNORMAL;
    /* 组B: info().migrationWarnings/preMigrationBackup 透传界面显示
       (迁移数值异常要让商家/维护看见, 低权限也保留警告文本但脱路径) */
    if (r.migrationWarnings && !ipcIsAdmin())
      r.migrationWarnings = ipcErr(JSON.stringify(r.migrationWarnings)).slice(0, 500);
    if (ctx.DSCJ_DB_BLOCKED) { r.blocked = true; r.blockReason = ctx.DSCJ_DB_BLOCKED; }
    /* T661/T679: 低权限不给绝对路径/备份清单, 只给计数与图片缺失提示 */
    if (!ipcIsAdmin()) {
      delete r.dbPath; delete r.imgDir; delete r.backupDir; delete r.backups;
      delete r.backupImages; delete r.recoveredFromCorrupt; delete r.recoveredFromBackup;
      delete r.preMigrationBackup;
      if (r.configError) r.configError = ipcErr(r.configError);
    }
    return r; }
  const err = ctx.DSCJ_DB_BLOCKED || ctx.dscjDbError || 'db unavailable';
  const kind = /readonly|read-only|EACCES|EPERM|permission/i.test(err) ? 'readonly'
    : /ENOSPC|no space|disk.*full|disk I\/O/i.test(err) ? 'diskfull'
    : /locked|busy/i.test(err) ? 'locked' : 'unavailable';
  return { ok: false, blocked: true, error: ipcErr(err), kind, configError: ipcIsAdmin() ? (ctx.DSCJ_CONFIG_ERROR || '') : ipcErr(ctx.DSCJ_CONFIG_ERROR || '') };
});
ipcMain.handle('dscj-db-backup', async (event, keepDays) => {
  const db = ctx.gotSingleLock ? getDb() : null;
  return db ? db.backupNow(true, keepDays) : { ok: false, error: ctx.dscjDbError || 'db unavailable' };
});
ipcMain.handle('dscj-db-restore', async (event, name) => {
  const db = ctx.gotSingleLock ? getDb() : null;
  if (!db || !db.restoreBackup) return { ok: false, error: ctx.dscjDbError || 'db unavailable' };
  return db.restoreBackup(String(name || ''));
});
ipcMain.on('dscj-db-image-data', (event, name) => {
  try {
    const db = ctx.gotSingleLock ? getDb() : null;
    event.returnValue = db && db.imageData ? db.imageData(String(name || '')) : null;
  } catch (e) { event.returnValue = null; }
});
ipcMain.handle('dscj-db-open-folder', async () => {
  try {
    const dir = app.getPath('userData');
    fs.mkdirSync(dir, { recursive: true });
    const err = await shell.openPath(dir);
    return err ? { ok: false, error: err } : { ok: true, dir };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.on('dscj-db-big-search', (event, key, q, limit) => {
  try { const k = dbKeyOk(key); if (!k) { event.returnValue = { ok: false, rows: [], error: 'db_key_not_allowed' }; return; }
    const db = ctx.gotSingleLock ? getDb() : null;
    const r = db && db.bigSearch ? db.bigSearch(k, q, limit) : { ok: false, rows: [] };
    if (r && r.rows) r.rows = redactBigRows(r.rows); // S001 非管理员行级脱敏
    event.returnValue = r;
  } catch (e) { event.returnValue = { ok: false, rows: [], error: String((e && e.message) || e) }; }
});
ipcMain.on('dscj-db-big-del-member', (event, key, id) => {
  try { const k = dbKeyOk(key); if (!k) { event.returnValue = ctx.DB_KEY_ERR; return; }
    const db = ctx.gotSingleLock ? getDb() : null;
    event.returnValue = db && db.bigDeleteMember ? db.bigDeleteMember(k, id) : { ok: false };
  } catch (e) { event.returnValue = { ok: false, error: String((e && e.message) || e) }; }
});
ipcMain.handle('dscj-db-big-page', async (event, key, kind, opts) => {
  const k = dbKeyOk(key); if (!k) return ctx.DB_KEY_ERR;
  /* T638: kind 白名单 + opts 类型校验, 内部错误原文不回渲染层 */
  if (!['bills', 'members', 'ledger'].includes(kind) ||
      (opts != null && (typeof opts !== 'object' || Array.isArray(opts))))
    return { ok: false, error: 'bad_params', rows: [], total: 0 };
  const o = {};
  for (const f of ['limit', 'offset', 'fromTs', 'toTs', 'beforeTs']) {
    if (opts && opts[f] != null) {
      if (typeof opts[f] !== 'number' || !Number.isFinite(opts[f]))
        return { ok: false, error: 'bad_params', rows: [], total: 0 };
      o[f] = opts[f];
    }
  }
  for (const f of ['memberId', 'memberPhone', 'level'])
    if (opts && opts[f] != null) o[f] = String(opts[f]).slice(0, 64);
  if (opts && opts.archive != null) o.archive = !!opts.archive;
  const db = ctx.gotSingleLock ? getDb() : null;
  const r = db && db.bigPage ? db.bigPage(k, kind, o) : { ok: false, rows: [], total: 0 };
  if (r && !r.ok && r.error) r.error = ipcErr(r.error);
  if (r && r.rows) r.rows = redactBigRows(r.rows); // S001 非管理员行级脱敏
  return r;
});
ipcMain.handle('dscj-db-big-stats', async (event, key) => {
  const k = dbKeyOk(key); if (!k) return ctx.DB_KEY_ERR;
  const db = ctx.gotSingleLock ? getDb() : null;
  return db && db.bigStats ? db.bigStats(k) : { ok: false };
});
ipcMain.handle('dscj-db-archive', async (event, key, cutoff) => {
  const k = dbKeyOk(key); if (!k) return ctx.DB_KEY_ERR;
  const db = ctx.gotSingleLock ? getDb() : null;
  return db && db.archiveOld ? db.archiveOld(k, cutoff) : { ok: false };
});
ipcMain.handle('dscj-db-shard-backup', async (event, key) => {
  const k = dbKeyOk(key); if (!k) return ctx.DB_KEY_ERR;
  const db = ctx.gotSingleLock ? getDb() : null;
  return db && db.shardBackup ? db.shardBackup(k) : { ok: false };
});
ipcMain.handle('dscj-db-shard-restore', async (event, key) => {
  const k = dbKeyOk(key); if (!k) return ctx.DB_KEY_ERR;
  const db = ctx.gotSingleLock ? getDb() : null;
  return db && db.shardRestore ? db.shardRestore(k) : { ok: false };
});
ipcMain.handle('dscj-db-retention', async (event, days) => {
  const db = ctx.gotSingleLock ? getDb() : null;
  if (!db) return { ok: false, error: ctx.dscjDbError || 'db unavailable' };
  const d = Math.max(1, Math.min(365, parseInt(days, 10) || 30));
  return { ok: true, days: d, removed: db.pruneBackups(d) };
});
ipcMain.handle('dscj-db-cleanup-images', async (event, graceDays) => {
  const d = getDb(); if (!d || !d.cleanupOrphanImages) return { ok: false, error: 'db_unavailable' };
  return d.cleanupOrphanImages(Math.max(0, Math.min(365, +graceDays || 0)));
});
/* S001 支付签名主进程化: secret 只在主进程读库使用, 不下发渲染层。
   渲染层改走 dscjPay.sign/verify 后, 非管理员 load 脱敏不再影响收款;
   签名算法与渲染层 paySign 一致(md5: 键排序 k=v&...&key=secret 大写)。 */
Object.assign(ctx, { dbKeyOk, isSecretKey, scrubSecrets, redactStatePayload, redactBigRows, restoreSentinels, dbSaveGuard });
dbKeyOk = function (...a) { return ctx.dbKeyOk(...a); };
isSecretKey = function (...a) { return ctx.isSecretKey(...a); };
scrubSecrets = function (...a) { return ctx.scrubSecrets(...a); };
redactStatePayload = function (...a) { return ctx.redactStatePayload(...a); };
redactBigRows = function (...a) { return ctx.redactBigRows(...a); };
restoreSentinels = function (...a) { return ctx.restoreSentinels(...a); };
dbSaveGuard = function (...a) { return ctx.dbSaveGuard(...a); };
};
