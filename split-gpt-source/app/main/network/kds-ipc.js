'use strict';
/* split-deep: 原 main.js 第4549-4767行逐字切分 (KDS 局域网 IPC)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { app, ipcMain } = ctx;
const kdsDb = (...a) => ctx.kdsDb(...a);
const kdsEnsureIdentity = (...a) => ctx.kdsEnsureIdentity(...a);
const kdsGetEmployee = (...a) => ctx.kdsGetEmployee(...a);
const kdsHashPinAsync = (...a) => ctx.kdsHashPinAsync(...a);
const kdsLog = (...a) => ctx.kdsLog(...a);
const kdsMemSetOrders = (...a) => ctx.kdsMemSetOrders(...a);
const kdsPbkdf2Async = (...a) => ctx.kdsPbkdf2Async(...a);
const kdsPinFingerprint = (...a) => ctx.kdsPinFingerprint(...a);
const kdsStartLan = (...a) => ctx.kdsStartLan(...a);
ipcMain.handle('dscj-kds-lan-set-state', async (event, state) => {
  try {
    /* T640: 状态总字节/订单数/单字符串上限, 超限拒绝不进内存与库 */
    if (!state || typeof state !== 'object')
      return { ok: false, error: 'bad_params' };
    const _orders = Array.isArray(state) ? state : state.orders;
    if (Array.isArray(_orders) && _orders.length > 2000)
      return { ok: false, error: 'state_too_large' };
    if (Array.isArray(state.employees) && state.employees.length > 2000)
      return { ok: false, error: 'state_too_large' };
    let _bytes = 0;
    try { _bytes = JSON.stringify(state).length; } catch (e) { return { ok: false, error: 'bad_params' }; }
    if (_bytes > 8 * 1024 * 1024) return { ok: false, error: 'state_too_large' };
    const _stack = [state]; let _nodes = 0;
    while (_stack.length) {
      const n = _stack.pop();
      if (++_nodes > 200000) return { ok: false, error: 'state_too_large' };
      if (typeof n === 'string') { if (n.length > 100000) return { ok: false, error: 'state_too_large' }; continue; }
      if (n && typeof n === 'object')
        for (const k of Object.keys(n)) _stack.push(n[k]);
    }
    const id = kdsEnsureIdentity(state);
    const memCounts = kdsMemSetOrders(state);
    const db = kdsDb();
    // 员工名册: kds_pin 在主进程立即加盐哈希, 明文不落库/不回传/不进内存镜像
    let empResult = null;
    const hasEmployees = !!(state && !Array.isArray(state) && Array.isArray(state.employees));
    if (hasEmployees) {
      const roster = [];
      const pinJobs = []; // PIN变了才哈希, 且异步并行不堵主进程
      for (const e of state.employees) {
        if (!e || typeof e !== 'object') continue;
        const empNo = String(e.emp_no != null ? e.emp_no : '').trim().slice(0, 64);
        if (!empNo) continue;
        const row = { emp_no: empNo, name: String(e.name || '').slice(0, 64),
          title: String(e.title || '').slice(0, 64), dept: String(e.dept || '').slice(0, 64),
          pin_hash: '', salt: '', login_salt: '', login_key: '', disabled: e.disabled ? 1 : 0 };
        if (/^[0-9a-f]{32}$/.test(String(e.kds_login_salt || ''))
            && /^[0-9a-f]{64}$/.test(String(e.kds_login_key || ''))) {
          /* 99: 渲染层只送 PBKDF2 验证器, PIN 明文不进主进程落库路径 */
          row.login_salt = String(e.kds_login_salt);
          row.login_key = String(e.kds_login_key);
          row.salt = row.login_salt;
          row.pin_hash = ctx.kdsCrypto.createHash('sha256').update(row.login_key).digest('hex');
          ctx.kdsPinCache.set(empNo, { fp: kdsPinFingerprint(empNo, row.login_key),
            salt: row.salt, pin_hash: row.pin_hash,
            login_salt: row.login_salt, login_key: row.login_key });
        } else if (e.kds_pin != null && String(e.kds_pin) !== '' && String(e.kds_pin).length < 4) {
          kdsLog('员工 ' + empNo + ' PIN 不足4位已拒绝设置'); ctx.kdsPinCache.delete(empNo); // T041 PIN 至少4位
        } else if (e.kds_pin != null && String(e.kds_pin) !== '') {
          const fp = kdsPinFingerprint(empNo, e.kds_pin);
          const cached = ctx.kdsPinCache.get(empNo);
          if (cached && cached.fp === fp && cached.login_key) { // PIN没变: 复用旧盐/哈希, 不重哈希
            row.salt = cached.salt; row.pin_hash = cached.pin_hash;
            row.login_salt = cached.login_salt; row.login_key = cached.login_key;
          } else {
            row.salt = cached && cached.fp === fp ? cached.salt : ctx.kdsCrypto.randomBytes(16).toString('hex');
            row.login_salt = ctx.kdsCrypto.randomBytes(16).toString('hex');
            pinJobs.push(Promise.all([
              cached && cached.fp === fp ? Promise.resolve(cached.pin_hash)
                : kdsHashPinAsync(String(e.kds_pin), row.salt),
              kdsPbkdf2Async(String(e.kds_pin), row.login_salt)
            ]).then(([h, lk]) => {
              row.pin_hash = h; row.login_key = lk;
              ctx.kdsPinCache.set(empNo, { fp, salt: row.salt, pin_hash: h,
                login_salt: row.login_salt, login_key: lk });
            }));
          }
        } else if (e.kds_pin_set) {
          /* 已设 PIN 但本机渲染层无验证器(重启/副机): 保留库里现有验证器, 不误清 */
          const ex = kdsGetEmployee(empNo);
          if (ex && ex.login_key) { row.salt = ex.salt || ''; row.pin_hash = ex.pin_hash || '';
            row.login_salt = ex.login_salt || ''; row.login_key = ex.login_key || ''; }
          else kdsLog('员工 ' + empNo + ' 已设PIN但本机无验证器, 需在人员设置重设PIN');
        } else ctx.kdsPinCache.delete(empNo); // 无pin=已清空/未设: pin_hash/salt留空, 库层真清旧哈希
        roster.push(row);
      }
      if (pinJobs.length) await Promise.all(pinJobs);
      { const seenPin = new Set(roster.map(x => x.emp_no));
        for (const empNo of Array.from(ctx.kdsPinCache.keys())) if (!seenPin.has(empNo)) ctx.kdsPinCache.delete(empNo); }
      if (!roster.length) { // 空名册拒绝同步: 不清库、不踢设备(人员模块异常/未加载完不能全员下线)
        empResult = { ok: true, refused_empty: true, employees: ctx.kdsMem.employees.size, removed: 0 };
        kdsLog('空员工名册推送已拒绝, 保留现有名册');
      } else {
        if (db) {
          empResult = db.kdsUpsertEmployees(roster);
          if (!empResult || !empResult.ok) kdsLog('员工名册落库失败: ' + String((empResult && empResult.error) || 'unknown'));
        }
        const seen = new Set(roster.map(x => x.emp_no));
        const _kickMem = new Set(); // T041改PIN/T029停用: 内存镜像同步踢 token
        for (const row of roster) {
          const _old = ctx.kdsMem.employees.get(row.emp_no);
          if (row.disabled) _kickMem.add(row.emp_no);
          if (_old && (_old.login_key || _old.pin_hash)
              && (String(_old.login_key || '') !== String(row.login_key || '')
               || String(_old.pin_hash || '') !== String(row.pin_hash || ''))) _kickMem.add(row.emp_no);
          ctx.kdsMem.employees.set(row.emp_no, Object.assign({}, row)); // 内存镜像以本次推送为准, PIN清空不回填旧哈希
        }
        for (const empNo of Array.from(ctx.kdsMem.employees.keys())) {
          if (!seen.has(empNo)) ctx.kdsMem.employees.delete(empNo);
        }
        /* 清 PIN 踢已登录(内存镜像同库口径): 无 PIN 员工只清 token, 重设 PIN 可重新登录;
           离职员工(不在名册)仍 rejected 全撤销 */
        const _noPin = new Set(roster.filter(x => !x.pin_hash && !x.login_key).map(x => x.emp_no));
        for (const d of ctx.kdsMem.devices.values()) {
          if (d.emp_no && !seen.has(d.emp_no)) { d.status = 'rejected'; d.token = ''; d.token_hash = ''; }
          else if (d.emp_no && (_noPin.has(d.emp_no) || _kickMem.has(d.emp_no))) { d.token = ''; d.token_hash = ''; }
        }
        if (empResult && empResult.revoked_tokens)
          kdsLog('清PIN吊销已登录设备token ' + empResult.revoked_tokens + ' 台');
      }
    }
    let r = null;
    if (db) {
      const cleanState = state && !Array.isArray(state)
        ? Object.assign({}, state, { employees: undefined }) : state;
      r = db.kdsSetState(cleanState || {}); // upsert进同库表, 消失单标checked_out不删行
      if (!r || !r.ok) kdsLog('setState落库失败: ' + String((r && r.error) || 'unknown'));
    }
    return { ok: (!db || !!(r && r.ok)) && (!hasEmployees || !db || !!(empResult && empResult.ok)),
      pos_id: id.pos_id, store_name: id.store_name,
      http_port: ctx.KDS_HTTP_PORT, udp_port: ctx.KDS_UDP_PORT,
      orders: r && r.orders != null ? r.orders : ctx.kdsMem.orders.length,
      items: r && r.items != null ? r.items : memCounts.items,
      checkedOut: r && r.checkedOut != null ? r.checkedOut : memCounts.checkedOut,
      employees: empResult && empResult.employees != null ? empResult.employees
        : (hasEmployees ? ctx.kdsMem.employees.size : undefined),
      db: !!db, error: r && !r.ok ? r.error
        : (empResult && !empResult.ok ? empResult.error : undefined) };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});
/* 组B KDS 两阶段投递: poll 改 claim(租约认领不标已读), 回传 claim_id;
   渲染层逐条处理成功后 ack(ids,claim_id), 失败 release 立即重投,
   崩溃未 ack 租约(30秒)过期自动重投(at-least-once, 处理须按 id 幂等)。
   内存兜底事件无认领概念, 直接交付并清空。 */
ipcMain.handle('dscj-kds-lan-poll-events', async () => {
  try {
    let events = [], claimId = '', leaseMs = 0;
    const db = kdsDb();
    if (db && typeof db.kdsClaimEvents === 'function') {
      const r = db.kdsClaimEvents(200, 30000);
      if (r && r.ok) { events = r.events || []; claimId = r.claim_id || ''; leaseMs = r.lease_ms || 0; }
      else kdsLog('claimEvents读库失败: ' + String((r && r.error) || 'unknown'));
    } else if (db) {
      const r = db.kdsPollEvents(200);
      if (r && r.ok) events = r.events || [];
      else kdsLog('pollEvents读库失败: ' + String((r && r.error) || 'unknown'));
    }
    if (ctx.kdsMem.events.length) events = events.concat(ctx.kdsMem.events.splice(0, ctx.kdsMem.events.length));
    return { ok: true, events, claim_id: claimId, lease_ms: leaseMs };
  } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
});
ipcMain.handle('dscj-kds-lan-ack-events', async (event, ids, claimId) => {
  const list = (Array.isArray(ids) ? ids : []).slice(0, 1000)
    .map(x => parseInt(x, 10)).filter(x => x > 0);
  const db = kdsDb();
  if (!db || typeof db.kdsAckEvents !== 'function')
    return { ok: false, error: 'db_unavailable', acked: 0 };
  return db.kdsAckEvents(list, String(claimId || '').slice(0, 64));
});
ipcMain.handle('dscj-kds-lan-release-events', async (event, ids, claimId) => {
  const list = (Array.isArray(ids) ? ids : []).slice(0, 1000)
    .map(x => parseInt(x, 10)).filter(x => x > 0);
  const db = kdsDb();
  if (!db || typeof db.kdsReleaseEvents !== 'function')
    return { ok: false, error: 'db_unavailable', released: 0 };
  return db.kdsReleaseEvents(list, String(claimId || '').slice(0, 64));
});
// 设备审核真接库: approve 只批准已存在设备(不存在如实失败, 设备重新PIN登录拿token);
// reject 落库 rejected 并清 token, 被拒设备重新PIN登录也会被拦(见两处 login 的 device_rejected)
ipcMain.handle('dscj-kds-lan-approve-device', async (event, deviceId) => {
  const id = String(deviceId || '').trim().slice(0, 128);
  if (!id) return { ok: false, error: 'missing device_id' };
  const db = kdsDb();
  if (!db || !db.kdsApproveDevice) return { ok: false, error: 'db_unavailable', device_id: id };
  const r = db.kdsApproveDevice(id, '', '', '', '');
  if (r && r.ok) {
    const m = ctx.kdsMem.devices.get(id);
    if (m) { m.status = 'approved'; m.updated_at = Date.now(); }
    return { ok: true, device_id: id, status: 'approved' };
  }
  return { ok: false, error: (r && r.error) || 'approve_failed', device_id: id };
});
ipcMain.handle('dscj-kds-lan-reject-device', async (event, deviceId) => {
  const id = String(deviceId || '').trim().slice(0, 128);
  if (!id) return { ok: false, error: 'missing device_id' };
  const db = kdsDb();
  if (!db || !db.kdsRejectDevice) return { ok: false, error: 'db_unavailable', device_id: id };
  const r = db.kdsRejectDevice(id, '');
  if (r && r.ok) {
    const m = ctx.kdsMem.devices.get(id);
    if (m) { m.status = 'rejected'; m.token = ''; m.token_hash = ''; m.updated_at = Date.now(); }
    return { ok: true, device_id: id, status: 'rejected' };
  }
  return { ok: false, error: (r && r.error) || 'reject_failed', device_id: id };
});
ipcMain.handle('dscj-kds-lan-list-devices', async () => {
  try {
    const id = kdsEnsureIdentity();
    const byId = new Map();
    const db = kdsDb();
    if (db) {
      const r = db.kdsListDevices();
      if (r && r.ok) for (const d of r.devices || []) byId.set(d.device_id, d);
      else kdsLog('读设备表失败: ' + String((r && r.error) || 'unknown'));
    }
    for (const d of ctx.kdsMem.devices.values()) if (!byId.has(d.device_id)) byId.set(d.device_id, d);
    const devices = Array.from(byId.values()).map(d => ({
      device_id: d.device_id, name: d.name || d.device_name || d.device_id,
      device_name: d.device_name || d.name || d.device_id, status: d.status,
      emp_no: d.emp_no || '', station: d.station || '',
      approved_at: d.approved_at || null, updated_at: d.updated_at || d.last_seen || null,
      first_seen: d.first_seen || null, last_seen: d.last_seen || null, remote: d.remote || ''
    })); // 不回渲染层token, token只经登录接口给KDS本机
    return { ok: true, devices, pos_id: id.pos_id, store_name: id.store_name,
      http_port: ctx.KDS_HTTP_PORT, udp_port: ctx.KDS_UDP_PORT };
  } catch (e) { return { ok: false, error: String((e && e.message) || e), devices: [] }; }
});
if (ctx.gotSingleLock) app.whenReady().then(() => { try { kdsStartLan(); } catch (e) { kdsLog('启动失败: ' + String((e && e.message) || e)); } });
};
