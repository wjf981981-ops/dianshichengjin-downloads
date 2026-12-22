function __fsc1064(L){
L.stmt=(L.__up.__up.ctx.db.prepare(`INSERT INTO kds_local_employees(emp_no,name,title,dept,pin_hash,salt,updated_at,login_salt,login_key,disabled)
          VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(emp_no) DO UPDATE SET
          name=excluded.name, title=excluded.title, dept=excluded.dept,
          pin_hash=excluded.pin_hash, salt=excluded.salt,
          login_salt=excluded.login_salt, login_key=excluded.login_key,
          disabled=excluded.disabled,
          updated_at=excluded.updated_at`));
L.finalHasPin=(new Map());
L.kick=(new Set());
L.oldRows=({});
try { for (L.r0 of L.__up.__up.ctx.db.prepare('SELECT emp_no,pin_hash,login_key,disabled FROM kds_local_employees').all()) L.oldRows[L.r0.emp_no] = L.r0; } catch (e) {}
for(L.e of L.__up.list){var __fshs1062=[__fsc1058,__fsc1059,__fsc1060],__fso1061=null;for(var __fsi1063=0;__fsi1063<__fshs1062.length;__fsi1063++){__fso1061=__fshs1062[__fsi1063](L);if(__fso1061)break}if(__fso1061){if(__fso1061.__r)return __fso1061;if(__fso1061.__b)break;if(__fso1061.__c)continue;}}
L.revokedTokens=(0);
L.cleared=(Array.from(new Set(
          Array.from(L.finalHasPin.entries()).filter(([, has]) => !has).map(([n]) => n).concat(Array.from(L.kick)))));
if (L.cleared.length) {
          const cph = L.cleared.map(() => '?').join(',');
          L.revokedTokens = L.__up.__up.ctx.db.prepare('UPDATE kds_local_devices SET token=NULL, updated_at=?'
            + " WHERE emp_no IN (" + cph + ") AND token IS NOT NULL AND token<>''")
            .run(L.__up.now, ...L.cleared).changes || 0;
        }
L.removed=(0);
}
function __fsc1065(L){
if (L.__up.seen.length) {
          const ph = L.__up.seen.map(() => '?').join(',');
          L.removed = L.__up.__up.ctx.db.prepare('DELETE FROM kds_local_employees WHERE emp_no NOT IN (' + ph + ')').run(...L.__up.seen).changes || 0;
          L.__up.__up.ctx.db.prepare("UPDATE kds_local_devices SET status='rejected', token=NULL, updated_at=? WHERE emp_no<>'' AND emp_no NOT IN (" + ph + ')')
            .run(L.__up.now, ...L.__up.seen);
        } else {
          L.removed = L.__up.__up.ctx.db.prepare('DELETE FROM kds_local_employees').run().changes || 0;
          L.__up.__up.ctx.db.prepare("UPDATE kds_local_devices SET status='rejected', token=NULL, updated_at=? WHERE emp_no<>''").run(L.__up.now);
        }
return {__r:1,v:({ removed:L.removed, revokedTokens:L.revokedTokens })}
}
function __fsd1057(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1064,__fsc1065];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1056(L){return (()=>__fsd1057(L,L.__this,L.__args))}
function __fsc1066(L){
if (!Array.isArray(L.list)) return {__r:1,v:({ ok: false, error: 'employees not array' })}
L.validCount=(L.list.filter(e => e && typeof e === 'object' &&
        String(e.emp_no != null ? e.emp_no : '').trim()).length);
if (!L.validCount && !(L.opts && L.opts.allowEmpty))
        return {__r:1,v:({ ok: false, error: 'empty_roster_refused', employees: 0, removed: 0 })}
L.now=(Date.now());
L.seen=([]);
L.up=(0);
L.tx=((L.__up.writeTx)(__fsp1056(L)));
L.r=(L.tx());
return {__r:1,v:({ ok: true, employees: L.up, removed: L.r.removed, revoked_tokens: L.r.revokedTokens })}
}
function __fsc1071(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1075(L){
try{var __fshs1068=[__fsc1066],__fso1067=null;for(var __fsi1069=0;__fsi1069<__fshs1068.length;__fsi1069++){__fso1067=__fshs1068[__fsi1069](L);if(__fso1067)break}if(__fso1067){if(__fso1067.__r)return __fso1067;}}catch(__fse1070){L.e=__fse1070;var __fshs1073=[__fsc1071],__fso1072=null;for(var __fsi1074=0;__fsi1074<__fshs1073.length;__fsi1074++){__fso1072=__fshs1073[__fsi1074](L);if(__fso1072)break}if(__fso1072){if(__fso1072.__r)return __fso1072;}}
}
function __fsd1055(Lup,__this,__args,list,opts){var L={__up:Lup,__this:__this,__args:__args};L.list=list;L.opts=opts;var __hs=[__fsc1075];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1076(L){
L.kdsParse=function kdsParse(s, fb) { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : fb; } catch (e) { return fb; } };
L.kdsOrderId=function kdsOrderId(o) {
    const v = o && (o.client_order_id != null ? o.client_order_id
      : o.id != null ? o.id : o.order_id != null ? o.order_id : o.orderId);
    return v == null || String(v) === '' ? '' : String(v);
  };
L.kdsItemId=function kdsItemId(it, oid, idx) {
    const v = it && (it.client_item_id != null ? it.client_item_id
      : it.id != null ? it.id : it.item_id != null ? it.item_id : it.itemId);
    return v == null || String(v) === '' ? oid + ':' + idx : String(v);
  };
L.kdsItemsOf=function kdsItemsOf(o) {
    for (L.k of ['items', 'dishes', 'lines', 'orderItems']) {
      if (Array.isArray(o[L.k])) return { key: L.k, items: o[L.k] };
    }
    return { key: 'items', items: null }; // 无菜品字段: 不动已有菜品行
  };
L.kdsMarkItemUrged=function kdsMarkItemUrged(it) {
    if (!it || typeof it !== 'object') return it;
    it.urged = true;
    it.data = Object.assign({}, (it.data && typeof it.data === 'object') ? it.data : {}, { urged: true });
    return it;
  };
}
function __fsc1077(L){
L.kdsIsUrged=function kdsIsUrged(o, urgeCount, urgedAt) {
    return (urgeCount || 0) > 0 || !!urgedAt
      || !!(o && (o.urged || o.urgent || (o.urge_count || 0) > 0));
  };
}
function __fsc1078(L){
L.kdsSetMeta=function kdsSetMeta(posId, storeName) {
    try {
      const up = L.ctx.db.prepare("INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v");
      if (posId) up.run('kds_pos_id', String(posId));
      if (storeName != null && String(storeName) !== '') up.run('kds_store_name', String(storeName));
      return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.kdsGetMeta=function kdsGetMeta() {
    try {
      const g = k => { const r = L.ctx.db.prepare('SELECT v FROM meta WHERE k=?').get(k); return r ? String(r.v || '') : ''; };
      return { ok: true, pos_id: g('kds_pos_id'), store_name: g('kds_store_name'), dbPath:L.dbPath };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), pos_id: '', store_name: '', dbPath:L.dbPath }; }
  };
L.kdsSetState=function kdsSetState(state){return __fsd958(L,this,arguments,state)};
L.kdsGetOrders=function kdsGetOrders(){return __fsd982(L,this,arguments)};
L.kdsGetHistory=function kdsGetHistory(opts){return __fsd993(L,this,arguments,opts)};
L.kdsAddEvent=function kdsAddEvent(type,payload){return __fsd1005(L,this,arguments,type,payload)};
L.kdsItemStatus=function kdsItemStatus(clientOrderId,clientItemId,status,deviceId,empNo){return __fsd1017(L,this,arguments,clientOrderId,clientItemId,status,deviceId,empNo)};
}
function __fsc1079(L){
L.kdsGetItem=function kdsGetItem(clientOrderId, clientItemId) {
    try {
      const r = L.ctx.db.prepare('SELECT json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?')
        .get(String(clientOrderId || ''), String(clientItemId || ''));
      if (!r) return { ok: true, item: null };
      const it = L.kdsParse(r.json, {});
      it.status = r.status;
      it.station = String(it.station || (it.data && it.data.station) || '');
      return { ok: true, item: it };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), item: null }; }
  };
L.kdsUrge=function kdsUrge(clientOrderId,deviceId,empNo){return __fsd1032(L,this,arguments,clientOrderId,deviceId,empNo)};
L.kdsEventRow=function kdsEventRow(r) {
    const ev = L.kdsParse(r.json, {});
    ev.id = r.id;
    ev.type = r.type;
    if (r.client_order_id) ev.client_order_id = r.client_order_id;
    if (r.client_item_id) ev.client_item_id = r.client_item_id;
    if (r.device_id) ev.device_id = r.device_id;
    ev.created_at = r.created_at;
    return ev;
  };
}
function __fsc1080(L){
L.kdsPeekEvents=function kdsPeekEvents(limit) { // 只看不认领不标记
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      const rows = L.ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ORDER BY id ASC LIMIT ?').all(limit);
      return { ok: true, events: rows.map(L.kdsEventRow) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  };
L.kdsClaimEvents=function kdsClaimEvents(limit, leaseMs) {
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      const lease = Math.max(200, Math.min(600000, parseInt(leaseMs, 10) || 30000));
      const now = Date.now(), until = now + lease;
      const claimId = L.crypto.randomBytes(12).toString('hex');
      let events = [];
      const tx = L.writeTx(() => {
        const rows = L.ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ' +
          'AND (claimed_until IS NULL OR claimed_until<=?) ORDER BY id ASC LIMIT ?').all(now, limit);
        const claim = L.ctx.db.prepare('UPDATE kds_local_events SET claimed_until=?, claim_id=? ' +
          'WHERE id=? AND read_at IS NULL AND (claimed_until IS NULL OR claimed_until<=?)');
        for (L.r of rows)
          if (claim.run(until, claimId, L.r.id, now).changes) events.push(L.kdsEventRow(L.r));
      });
      tx();
      L.pruneEventTables(false);
      return { ok: true, events, claim_id: claimId, lease_ms: lease, claimed_until: until };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  };
}
function __fsc1081(L){
L.kdsAckEvents=function kdsAckEvents(ids, claimId) { // 处理成功才标已读; claimId 不符不生效; 幂等
    try {
      const list = (Array.isArray(ids) ? ids : [ids]).map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 1000);
      let acked = 0;
      const tx = L.writeTx(() => {
        const now = Date.now();
        const up = claimId
          ? L.ctx.db.prepare('UPDATE kds_local_events SET read_at=?, claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL AND claim_id=?')
          : L.ctx.db.prepare('UPDATE kds_local_events SET read_at=?, claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL');
        for (L.id of list) acked += claimId ? up.run(now, L.id, String(claimId)).changes : up.run(now, L.id).changes;
      });
      tx();
      return { ok: true, acked };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), acked: 0 }; }
  };
L.kdsReleaseEvents=function kdsReleaseEvents(ids, claimId) { // 处理失败释放认领, 立即可重投
    try {
      const list = (Array.isArray(ids) ? ids : [ids]).map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 1000);
      let released = 0;
      const tx = L.writeTx(() => {
        const up = claimId
          ? L.ctx.db.prepare('UPDATE kds_local_events SET claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL AND claim_id=?')
          : L.ctx.db.prepare('UPDATE kds_local_events SET claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL');
        for (L.id of list) released += claimId ? up.run(L.id, String(claimId)).changes : up.run(L.id).changes;
      });
      tx();
      return { ok: true, released };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), released: 0 }; }
  };
}
function __fsc1082(L){
L.kdsPollEvents=function kdsPollEvents(limit, opts) {
    if (opts && (opts.mode === 'claim' || opts.ack === false))
      return L.kdsClaimEvents(limit, opts.leaseMs);
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      let events = [];
      const tx = L.writeTx(() => {
        const rows = L.ctx.db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ORDER BY id ASC LIMIT ?').all(limit);
        const now = Date.now();
        const mark = L.ctx.db.prepare('UPDATE kds_local_events SET read_at=? WHERE id=? AND read_at IS NULL');
        events = rows.map(r => { mark.run(now, r.id); return L.kdsEventRow(r); });
      });
      tx();
      L.pruneEventTables(false);
      return { ok: true, events };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  };
L.nonceHash=function nonceHash(scope, key) { return L.sha256(Buffer.from(String(scope) + '|' + String(key), 'utf8')); };
L.nonceTtl=function nonceTtl(ttlMs) { return Math.max(1000, Math.min(86400000, parseInt(ttlMs, 10) || 600000)); };
}
function __fsc1083(L){
L.nonceConsume=function nonceConsume(scope, key, ttlMs) {
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key' };
      const now = Date.now(), ttl = L.nonceTtl(ttlMs), kh = L.nonceHash(scope, key);
      let out = null;
      const tx = L.writeTx(() => {
        L.ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND expires_at<=?').run(String(scope), now);
        const r = L.ctx.db.prepare("INSERT INTO auth_nonces(scope,nonce_key,payload,expires_at,created_at) VALUES(?,?,'',?,?) ON CONFLICT(scope,nonce_key) DO NOTHING")
          .run(String(scope), kh, now + ttl, now);
        out = r.changes ? { ok: true, expires_at: now + ttl } : { ok: false, error: 'nonce_replay' };
      });
      tx();
      return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.nonceStore=function nonceStore(scope, key, payload, ttlMs) {
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key' };
      const now = Date.now(), ttl = L.nonceTtl(ttlMs);
      const tx = L.writeTx(() => {
        L.ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND expires_at<=?').run(String(scope), now);
        L.ctx.db.prepare('INSERT INTO auth_nonces(scope,nonce_key,payload,expires_at,created_at) VALUES(?,?,?,?,?) ' +
          'ON CONFLICT(scope,nonce_key) DO UPDATE SET payload=excluded.payload, expires_at=excluded.expires_at')
          .run(String(scope), L.nonceHash(scope, key),
            typeof payload === 'string' ? payload : JSON.stringify(payload == null ? '' : payload), now + ttl, now);
      });
      tx();
      return { ok: true, expires_at: now + ttl };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
}
function __fsc1084(L){
L.nonceTake=function nonceTake(scope, key) { // 一次性: 取走即删, 过期视为不存在
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key', payload: null };
      let payload = null;
      const tx = L.writeTx(() => {
        const kh = L.nonceHash(scope, key);
        const r = L.ctx.db.prepare('SELECT payload,expires_at FROM auth_nonces WHERE scope=? AND nonce_key=?')
          .get(String(scope), kh);
        if (r) {
          L.ctx.db.prepare('DELETE FROM auth_nonces WHERE scope=? AND nonce_key=?').run(String(scope), kh);
          if (r.expires_at > Date.now()) payload = r.payload;
        }
      });
      tx();
      return { ok: true, payload };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), payload: null }; }
  };
L.kdsTokenHash=function kdsTokenHash(t){ return t ? require('crypto').createHash('sha256').update(String(t)).digest('hex') : ''; };
}
function __fsc1085(L){
L.kdsDeviceRow=function kdsDeviceRow(r) {
    return r ? { device_id: r.device_id, name: r.name || '', device_name: r.name || '',
      token: '', token_hash: r.token || '', status: r.status || '', approved_at: r.approved_at || null,
      emp_no: r.emp_no || '', station: r.station || '',
      created_at: r.created_at || null, updated_at: r.updated_at || null } : null;
  };
}
function __fsc1086(L){
L.kdsGetDevice=function kdsGetDevice(deviceId) {
    try {
      const r = L.ctx.db.prepare('SELECT * FROM kds_local_devices WHERE device_id=?').get(String(deviceId || ''));
      return { ok: true, device: L.kdsDeviceRow(r) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), device: null }; }
  };
L.kdsApproveDevice=function kdsApproveDevice(deviceId,name,token,empNo,station){return __fsd1043(L,this,arguments,deviceId,name,token,empNo,station)};
L.kdsUpsertEmployees=function kdsUpsertEmployees(list,opts){return __fsd1055(L,this,arguments,list,opts)};
}
function __fsc1087(L){
L.kdsGetEmployee=function kdsGetEmployee(empNo) {
    try {
      const r = L.ctx.db.prepare('SELECT * FROM kds_local_employees WHERE emp_no=?').get(String(empNo || ''));
      return { ok: true, employee: r ? { emp_no: r.emp_no, name: r.name || '', title: r.title || '',
        dept: r.dept || '', pin_hash: r.pin_hash || '', salt: r.salt || '',
        login_salt: r.login_salt || '', login_key: r.login_key || '',
        disabled: r.disabled ? 1 : 0, updated_at: r.updated_at || null } : null };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), employee: null }; }
  };
}
function __fsc1088(L){
L.kdsRejectDevice=function kdsRejectDevice(deviceId, name) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const now = Date.now();
      L.ctx.db.prepare(`INSERT INTO kds_local_devices(device_id,name,token,status,approved_at,created_at,updated_at)
        VALUES(?,?,NULL,'rejected',NULL,?,?) ON CONFLICT(device_id) DO UPDATE SET
        name=CASE WHEN excluded.name<>'' THEN excluded.name ELSE kds_local_devices.name END,
        token=NULL, status='rejected', approved_at=NULL, updated_at=excluded.updated_at`)
        .run(id, String(name || ''), now, now);
      return { ok: true, device: L.kdsGetDevice(id).device };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.kdsRevokeDeviceToken=function kdsRevokeDeviceToken(deviceId) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const r = L.ctx.db.prepare('UPDATE kds_local_devices SET token=NULL, updated_at=? WHERE device_id=?')
        .run(Date.now(), id);
      return { ok: true, revoked: r.changes || 0 };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
}
function __fsc1089(L){
L.kdsListDevices=function kdsListDevices() {
    try {
      const rows = L.ctx.db.prepare('SELECT * FROM kds_local_devices ORDER BY updated_at DESC').all();
      return { ok: true, devices: rows.map(L.kdsDeviceRow) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), devices: [] }; }
  };
L.kdsDeviceByToken=function kdsDeviceByToken(token) {
    try {
      if (!token) return { ok: true, device: null };
      const r = L.ctx.db.prepare("SELECT * FROM kds_local_devices WHERE token=? AND status='approved'").get(L.kdsTokenHash(token));
      return { ok: true, device: L.kdsDeviceRow(r) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), device: null }; }
  };
L.kdsInfo=function kdsInfo() {
    try {
      const tables = L.ctx.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'kds_local_%' ORDER BY name").all().map(r => r.name);
      const c = t => L.ctx.db.prepare('SELECT COUNT(*) c FROM ' + t).get().c;
      return { ok: true, dbPath:L.dbPath, tables, orders: c('kds_local_orders'), items: c('kds_local_items'),
        events: c('kds_local_events'),
        unreadEvents: L.ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c,
        devices: c('kds_local_devices'), employees: c('kds_local_employees') };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), dbPath:L.dbPath }; }
  };
}
function __fsc1090(L){
({crypto:L.crypto,dbPath:L.dbPath,sha256:L.sha256}=(L.ctx));
L.pruneEventTables=((...a) => L.ctx.pruneEventTables(...a));
L.waiterSetSnapshot=((...a) => L.ctx.waiterSetSnapshot(...a));
L.writeTx=((...a) => L.ctx.writeTx(...a));
L.ctx.KDS_RANK = { pending: 0, new: 0, waiting: 0, queued: 0, cooking: 1, preparing: 1, making: 1, started: 1, done: 2, ready: 2, served: 3, completed: 3, cancelled: 3, canceled: 3, refunded: 3 };
L.ctx.KDS_ITEM_STATUSES = { pending: 1, new: 1, waiting: 1, queued: 1, cooking: 1,
    preparing: 1, making: 1, started: 1, done: 1, ready: 1, served: 1, completed: 1,
    cancelled: 1, canceled: 1, refunded: 1, returned: 1 };
L.ctx.KDS_ORDER_STATUSES = Object.assign({ open: 1, active: 1, ordering: 1, sent: 1,
    accepted: 1, paid: 1, closed: 1, checked_out: 1 }, L.ctx.KDS_ITEM_STATUSES);
delete L.ctx.KDS_ORDER_STATUSES.returned;
Object.assign(L.ctx, { kdsParse:L.kdsParse, kdsOrderId:L.kdsOrderId, kdsItemId:L.kdsItemId, kdsItemsOf:L.kdsItemsOf, kdsMarkItemUrged:L.kdsMarkItemUrged, kdsIsUrged:L.kdsIsUrged, kdsSetMeta:L.kdsSetMeta, kdsGetMeta:L.kdsGetMeta, kdsSetState:L.kdsSetState, kdsGetOrders:L.kdsGetOrders, kdsGetHistory:L.kdsGetHistory, kdsAddEvent:L.kdsAddEvent, kdsItemStatus:L.kdsItemStatus, kdsGetItem:L.kdsGetItem, kdsUrge:L.kdsUrge, kdsEventRow:L.kdsEventRow, kdsPeekEvents:L.kdsPeekEvents, kdsClaimEvents:L.kdsClaimEvents, kdsAckEvents:L.kdsAckEvents, kdsReleaseEvents:L.kdsReleaseEvents, kdsPollEvents:L.kdsPollEvents, nonceHash:L.nonceHash, nonceTtl:L.nonceTtl, nonceConsume:L.nonceConsume, nonceStore:L.nonceStore, nonceTake:L.nonceTake, kdsTokenHash:L.kdsTokenHash, kdsDeviceRow:L.kdsDeviceRow, kdsGetDevice:L.kdsGetDevice, kdsApproveDevice:L.kdsApproveDevice, kdsUpsertEmployees:L.kdsUpsertEmployees, kdsGetEmployee:L.kdsGetEmployee, kdsRejectDevice:L.kdsRejectDevice, kdsRevokeDeviceToken:L.kdsRevokeDeviceToken, kdsListDevices:L.kdsListDevices, kdsDeviceByToken:L.kdsDeviceByToken, kdsInfo:L.kdsInfo });
L.kdsParse = function (...a) { return L.ctx.kdsParse(...a); };
L.kdsOrderId = function (...a) { return L.ctx.kdsOrderId(...a); };
L.kdsItemId = function (...a) { return L.ctx.kdsItemId(...a); };
L.kdsItemsOf = function (...a) { return L.ctx.kdsItemsOf(...a); };
L.kdsMarkItemUrged = function (...a) { return L.ctx.kdsMarkItemUrged(...a); };
L.kdsIsUrged = function (...a) { return L.ctx.kdsIsUrged(...a); };
L.kdsSetMeta = function (...a) { return L.ctx.kdsSetMeta(...a); };
L.kdsGetMeta = function (...a) { return L.ctx.kdsGetMeta(...a); };
L.kdsSetState = function (...a) { return L.ctx.kdsSetState(...a); };
L.kdsGetOrders = function (...a) { return L.ctx.kdsGetOrders(...a); };
L.kdsGetHistory = function (...a) { return L.ctx.kdsGetHistory(...a); };
L.kdsAddEvent = function (...a) { return L.ctx.kdsAddEvent(...a); };
L.kdsItemStatus = function (...a) { return L.ctx.kdsItemStatus(...a); };
L.kdsGetItem = function (...a) { return L.ctx.kdsGetItem(...a); };
L.kdsUrge = function (...a) { return L.ctx.kdsUrge(...a); };
L.kdsEventRow = function (...a) { return L.ctx.kdsEventRow(...a); };
L.kdsPeekEvents = function (...a) { return L.ctx.kdsPeekEvents(...a); };
L.kdsClaimEvents = function (...a) { return L.ctx.kdsClaimEvents(...a); };
L.kdsAckEvents = function (...a) { return L.ctx.kdsAckEvents(...a); };
L.kdsReleaseEvents = function (...a) { return L.ctx.kdsReleaseEvents(...a); };
L.kdsPollEvents = function (...a) { return L.ctx.kdsPollEvents(...a); };
L.nonceHash = function (...a) { return L.ctx.nonceHash(...a); };
L.nonceTtl = function (...a) { return L.ctx.nonceTtl(...a); };
L.nonceConsume = function (...a) { return L.ctx.nonceConsume(...a); };
L.nonceStore = function (...a) { return L.ctx.nonceStore(...a); };
L.nonceTake = function (...a) { return L.ctx.nonceTake(...a); };
L.kdsTokenHash = function (...a) { return L.ctx.kdsTokenHash(...a); };
L.kdsDeviceRow = function (...a) { return L.ctx.kdsDeviceRow(...a); };
L.kdsGetDevice = function (...a) { return L.ctx.kdsGetDevice(...a); };
L.kdsApproveDevice = function (...a) { return L.ctx.kdsApproveDevice(...a); };
L.kdsUpsertEmployees = function (...a) { return L.ctx.kdsUpsertEmployees(...a); };
L.kdsGetEmployee = function (...a) { return L.ctx.kdsGetEmployee(...a); };
L.kdsRejectDevice = function (...a) { return L.ctx.kdsRejectDevice(...a); };
L.kdsRevokeDeviceToken = function (...a) { return L.ctx.kdsRevokeDeviceToken(...a); };
L.kdsListDevices = function (...a) { return L.ctx.kdsListDevices(...a); };
L.kdsDeviceByToken = function (...a) { return L.ctx.kdsDeviceByToken(...a); };
L.kdsInfo = function (...a) { return L.ctx.kdsInfo(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1076,__fsc1077,__fsc1078,__fsc1079,__fsc1080,__fsc1081,__fsc1082,__fsc1083,__fsc1084,__fsc1085,__fsc1086,__fsc1087,__fsc1088,__fsc1089,__fsc1090];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
