function __fsc922(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e), rows: [], total: 0 })}
}
function __fsc926(L){
try{var __fshs919=[__fsc916,__fsc917],__fso918=null;for(var __fsi920=0;__fsi920<__fshs919.length;__fsi920++){__fso918=__fshs919[__fsi920](L);if(__fso918)break}if(__fso918){if(__fso918.__r)return __fso918;}}catch(__fse921){L.e=__fse921;var __fshs924=[__fsc922],__fso923=null;for(var __fsi925=0;__fsi925<__fshs924.length;__fsi925++){__fso923=__fshs924[__fsi925](L);if(__fso923)break}if(__fso923){if(__fso923.__r)return __fso923;}}
}
function __fsd915(Lup,__this,__args,key,kind,opts){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.kind=kind;L.opts=opts;var __hs=[__fsc926];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc930(L){
L.dead=(L.__up.__up.deletedMembers(L.__up.key));
if (!L.dead.includes(L.__up.id)) L.dead.push(L.__up.id);
L.__up.__up.ctx.upKv.run(L.__up.key + ':deleted_members', JSON.stringify(L.dead), Date.now());
for (L.field of ['members', 'bills', 'memberLedger']) {
          const row = L.__up.__up.ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(L.__up.key, L.field);
          if (!row) continue;
          let arr; try { arr = JSON.parse(row.json); } catch (e) { continue; }
          if (!Array.isArray(arr)) continue;
          let changed = false;
          if (L.field === 'members') {
            const before = arr.length;
            arr = arr.filter(m => !(m && String(m.id) === L.__up.id));
            L.__up.removedFromState = before - arr.length;
            changed = L.__up.removedFromState > 0;
          } else {
            for (L.o of arr)
              if (L.o && L.o.memberId != null && String(L.o.memberId) === L.__up.id) {
                L.o.memberId = ''; L.o.memberDeleted = true; L.__up.detached++; changed = true;
              }
          }
          if (changed) {
            const json = JSON.stringify(arr);
            L.__up.__up.ctx.upField.run(L.__up.key, L.field, json, L.__up.__up.sha256(Buffer.from(json, 'utf8')));
          }
        }
}
function __fsc931(L){
for (L.t of ['big_bills', 'big_ledger', 'big_archive_bills', 'big_archive_ledger'])
          L.__up.detached += L.__up.__up.ctx.db.prepare('UPDATE ' + L.t + " SET member_id='' WHERE store_key=? AND member_id=?").run(L.__up.key, L.__up.id).changes || 0;
L.__up.__up.ctx.db.prepare('DELETE FROM big_members WHERE store_key=? AND id=?').run(L.__up.key, L.__up.id);
}
function __fsd929(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc930,__fsc931];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp928(L){return (()=>__fsd929(L,L.__this,L.__args))}
function __fsc932(L){
L.id = String(L.id);
if (!L.id) return {__r:1,v:({ ok: false, error: 'member_id_required' })}
L.__up.ensureSentinel(L.key);
L.removedFromState=(0);L.detached=(0);
L.tx=((L.__up.writeTx)(__fsp928(L)));
L.tx();
L.__up.ctx._bigRowCache = {};
return {__r:1,v:({ ok: true, removedFromState:L.removedFromState, detached:L.detached, tombstone: true })}
}
function __fsc937(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc941(L){
try{var __fshs934=[__fsc932],__fso933=null;for(var __fsi935=0;__fsi935<__fshs934.length;__fsi935++){__fso933=__fshs934[__fsi935](L);if(__fso933)break}if(__fso933){if(__fso933.__r)return __fso933;}}catch(__fse936){L.e=__fse936;var __fshs939=[__fsc937],__fso938=null;for(var __fsi940=0;__fsi940<__fshs939.length;__fsi940++){__fso938=__fshs939[__fsi940](L);if(__fso938)break}if(__fso938){if(__fso938.__r)return __fso938;}}
}
function __fsd927(Lup,__this,__args,key,id){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.id=id;var __hs=[__fsc941];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc943(L){
if (!L.oldV || !L.newV || typeof L.oldV !== 'object' || typeof L.newV !== 'object' || (L.depth || 0) > 12) return {__r:1,v:(L.newV)}
}
function __fsc944(L){
if (Array.isArray(L.oldV) && Array.isArray(L.newV)) {
      const byId = {};
      for (L.o of L.oldV) if (L.o && typeof L.o === 'object' && L.o.id != null) byId[String(L.o.id)] = L.o;
      L.newV.forEach((n, i) => {
        const o = (n && typeof n === 'object' && n.id != null && byId[String(n.id)]) || L.oldV[i];
        if (o) L.mmPreserveSecrets(o, n, (L.depth || 0) + 1);
      });
      return {__r:1,v:(L.newV)}
    }
}
function __fsc945(L){
if (Array.isArray(L.oldV) || Array.isArray(L.newV)) return {__r:1,v:(L.newV)}
for (L.k of Object.keys(L.oldV)) {
      if ((L.__up.ctx.MM_SECRET_KEYS[L.k] || /Secret$/.test(L.k)) && !(L.k in L.newV)) L.newV[L.k] = L.oldV[L.k];
      else if (L.k in L.newV) L.mmPreserveSecrets(L.oldV[L.k], L.newV[L.k], (L.depth || 0) + 1);
    }
return {__r:1,v:(L.newV)}
}
function __fsd942(Lup,__this,__args,oldV,newV,depth){var L={__up:Lup,__this:__this,__args:__args};L.oldV=oldV;L.newV=newV;L.depth=depth;var __hs=[__fsc943,__fsc944,__fsc945];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc946(L){
L.scrubLogText=function scrubLogText(v) {
    if (typeof v !== 'string') return v;
    return v.replace(/1[3-9]\d{9}/g, m => m.slice(0, 3) + '****' + m.slice(7))
      .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi, '$1***')
      .replace(/\bsecret[-_\w]*/gi, '***')
      .replace(/\b[0-9a-f]{40,}\b/gi, '***');
  };
}
function __fsc947(L){
L.scrubLogsInState=function scrubLogsInState(parsed) {
    for (L.f of ['logs', 'logsArchive', 'accountOps']) {
      if (!Array.isArray(parsed[L.f])) continue;
      for (L.x of parsed[L.f]) {
        if (!L.x || typeof L.x !== 'object') continue;
        for (L.k of ['act', 'detail', 'text', 'note', 'desc'])
          if (typeof L.x[L.k] === 'string') L.x[L.k] = L.scrubLogText(L.x[L.k]);
      }
    }
    if (parsed.sec && Array.isArray(parsed.sec.events))
      for (L.x of parsed.sec.events)
        if (L.x && typeof L.x.detail === 'string') L.x.detail = L.scrubLogText(L.x.detail);
  };
L.extractImages=function extractImages(node,key){return __fsd864(L,this,arguments,node,key)};
L.cleanupOrphanImages=function cleanupOrphanImages(graceDays){return __fsd870(L,this,arguments,graceDays)};
}
function __fsc948(L){
L.bigFieldActive=function bigFieldActive(key, field) {
    if (!L.ctx.BIG_FIELDS[field]) return false;
    if (L.bigCount(key, L.ctx.BIG_FIELDS[field]) > L.ctx.BIG_LIMIT[field]) return true;
    try {
      const r = L.ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
      return !!(r && r.json && r.json.indexOf('"_bigField"') >= 0);
    } catch (e) { return false; }
  };
L.parseDateStr=function parseDateStr(v){return __fsd883(L,this,arguments,v)};
L.rowDateRaw=function rowDateRaw(o){return __fsd890(L,this,arguments,o)};
L.rowTs=function rowTs(o) {
    const v = L.rowDateRaw(o);
    if (v === '' || v == null) return 0;
    if (typeof v === 'number') return isFinite(v) ? Math.round(v > 1e12 ? v : v * 1000) : 0;
    const t = L.parseDateStr(v);
    return isNaN(t) ? 0 : Math.round(t);
  };
}
function __fsc949(L){
L.numField=function numField(o, f, label, issues, warnings, force) {
    const v = o[f];
    if (v == null || v === '') { if (v === '') o[f] = 0; return; }
    if (typeof v === 'number') {
      if (!isFinite(v)) { if (force) { o[f] = 0; warnings.push(label + '.' + f + ' 非有限数已置0'); } else issues.push(label + '.' + f + ' 不是有效数字'); }
      return;
    }
    if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim())) { o[f] = +v; return; }
    if (force) { o[f] = 0; warnings.push(label + '.' + f + '=' + JSON.stringify(v) + ' 非数字已置0'); }
    else issues.push(label + '.' + f + '=' + JSON.stringify(v) + ' 不是数字');
  };
}
function __fsc950(L){
L.dedupeById=function dedupeById(arr, label, warnings) {
    const seen = {}; const out = [];
    for (L.o of arr) {
      if (!L.o || typeof L.o !== 'object' || L.o.id == null || L.o.id === '') { out.push(L.o); continue; }
      const id = String(L.o.id);
      if (seen[id] != null) { out[seen[id]] = null; warnings.push(label + ' 同id重复已去重:' + id); }
      seen[id] = out.length; out.push(L.o);
    }
    return out.filter(x => x != null);
  };
}
function __fsc951(L){
L.validateFieldTypes=function validateFieldTypes(parsed) {
    const issues = [];
    for (L.f of Object.keys(parsed)) {
      const v = parsed[L.f];
      if (L.ctx.FIELD_ARRAY[L.f]) {
        if (!Array.isArray(v)) { issues.push(L.f + ' 应为数组, 实为' + (v === null ? 'null' : typeof v)); continue; }
        if (L.ctx.FIELD_OBJ_ELEMS[L.f])
          for (L.i=(0); L.i < v.length; L.i++)
            if (!v[L.i] || typeof v[L.i] !== 'object' || Array.isArray(v[L.i])) {
              issues.push(L.f + '[' + L.i + '] 不是对象'); break;
            }
      } else if (L.ctx.FIELD_OBJECT[L.f]) {
        if (!v || typeof v !== 'object' || Array.isArray(v))
          issues.push(L.f + ' 应为对象, 实为' + (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v));
      }
    }
    return issues;
  };
L.validateBigArrays=function validateBigArrays(parsed,force){return __fsd893(L,this,arguments,parsed,force)};
}
function __fsc952(L){
L.deletedMembers=function deletedMembers(key) {
    try { const r = L.ctx.qKv.get(key + ':deleted_members'); const a = r ? JSON.parse(r.v) : []; return Array.isArray(a) ? a.map(String) : []; }
    catch (e) { return []; }
  };
L.applyDeletedMembers=function applyDeletedMembers(key,parsed){return __fsd896(L,this,arguments,key,parsed)};
L.bigCount=function bigCount(key, table) {
    try {
      const ex = table === 'big_members' ? " AND id<>''" : '';
      return L.ctx.db.prepare('SELECT COUNT(*) c FROM ' + table + ' WHERE store_key=?' + ex).get(key).c || 0;
    } catch (e) { return 0; }
  };
L.archiveCutoff=function archiveCutoff(key) {
    try { const r = L.ctx.qKv.get(key + ':archive_cutoff'); return r ? (+r.v || 0) : 0; } catch (e) { return 0; }
  };
L.bigMemberId=function bigMemberId(key, o) {
    const mid = String((o && o.memberId) || '');
    if (!mid) return '';
    try {
      const r = L.ctx.db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?').get(key, mid);
      return r ? mid : '';
    } catch (e) { return ''; }
  };
L.indexBig=function indexBig(key,parsed,truncated,changedFields){return __fsd899(L,this,arguments,key,parsed,truncated,changedFields)};
L.bigStats=function bigStats(key) {
    try {
      const m = L.ctx.db.prepare("SELECT COUNT(*) c, COALESCE(SUM(balance),0) bal, COALESCE(SUM(points),0) pts FROM big_members WHERE store_key=? AND id<>''").get(key);
      return { ok: true, members: m.c, memberBalance: m.bal, memberPoints: m.pts,
        bills: L.bigCount(key, 'big_bills'), ledger: L.bigCount(key, 'big_ledger'),
        archiveBills: L.bigCount(key, 'big_archive_bills'), archiveLedger: L.bigCount(key, 'big_archive_ledger'),
        archiveCutoff: L.archiveCutoff(key) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.bigSearch=function bigSearch(key,q,limit){return __fsd903(L,this,arguments,key,q,limit)};
L.bigPage=function bigPage(key,kind,opts){return __fsd915(L,this,arguments,key,kind,opts)};
L.bigDeleteMember=function bigDeleteMember(key,id){return __fsd927(L,this,arguments,key,id)};
}
function __fsc953(L){
L.archiveOld=function archiveOld(key, cutoffTs) {
    try {
      cutoffTs = +cutoffTs || 0;
      if (!cutoffTs) return { ok: false, error: 'cutoff required' };
      /* cutoff 只进不退: 回退会让已归档账单在下次 save 时重复回灌 big_bills */
      cutoffTs = Math.max(cutoffTs, L.archiveCutoff(key));
      let bills = 0, ledger = 0;
      const tx = L.writeTx(() => {
        bills = L.ctx.db.prepare('INSERT OR IGNORE INTO big_archive_bills SELECT * FROM big_bills WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs).changes || 0;
        L.ctx.db.prepare('DELETE FROM big_bills WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs);
        ledger = L.ctx.db.prepare('INSERT OR IGNORE INTO big_archive_ledger SELECT * FROM big_ledger WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs).changes || 0;
        L.ctx.db.prepare('DELETE FROM big_ledger WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs);
        L.ctx.upKv.run(key + ':archive_cutoff', String(cutoffTs), Date.now());
      });
      tx();
      L.ctx._bigRowCache = {}; // 归档移走 big 行, 行缓存失效重载
      return { ok: true, bills, ledger, cutoff: cutoffTs };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  };
L.bucketOf=function bucketOf(id, n) {
    let h = 0x811c9dc5; const s = String(id);
    for (L.i=(0); L.i < s.length; L.i++) { h ^= s.charCodeAt(L.i); h = Math.imul(h, 0x01000193) >>> 0; }
    h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16;
    return (h >>> 0) % n;
  };
}
function __fsc954(L){
L.scrubKdsPin=function scrubKdsPin(node, depth) {
    if (!node || typeof node !== 'object' || (depth || 0) > 12) return node;
    if (Array.isArray(node)) { for (L.x of node) scrubKdsPin(L.x, (depth || 0) + 1); return node; }
    if ('kdsPin' in node) delete node.kdsPin;
    for (L.k of Object.keys(node)) scrubKdsPin(node[L.k], (depth || 0) + 1);
    return node;
  };
}
function __fsc955(L){
L.scrubSecrets=function scrubSecrets(node, depth) {
    if (!node || typeof node !== 'object' || (depth || 0) > 12) return node;
    if (Array.isArray(node)) { for (L.x of node) scrubSecrets(L.x, (depth || 0) + 1); return node; }
    for (L.k of Object.keys(node)) {
      if (L.ctx.MM_SECRET_KEYS[L.k] || /Secret$/.test(L.k)) delete node[L.k];
      else scrubSecrets(node[L.k], (depth || 0) + 1);
    }
    return node;
  };
L.mmPreserveSecrets=function mmPreserveSecrets(oldV,newV,depth){return __fsd942(L,this,arguments,oldV,newV,depth)};
}
function __fsc956(L){
L.dedupeBillsArr=function dedupeBillsArr(arr) {
    if (!Array.isArray(arr)) return arr;
    const seen = {};
    for (L.b of arr) {
      if (!L.b || typeof L.b !== 'object' || L.b.split || L.b.voided) continue;
      const ck = L.b.checkoutKey || (L.b.tableId && L.b.openedAt ? L.b.tableId + '|' + L.b.openedAt : '');
      if (!ck) continue;
      if (seen[ck]) { L.b.voided = true; L.b.dupCheckout = true; }
      else seen[ck] = L.b.id || 1;
    }
    return arr;
  };
}
function __fsc957(L){
({IMG_MAX_BYTES:L.IMG_MAX_BYTES,IMG_MIN:L.IMG_MIN,IMG_RE:L.IMG_RE,fs:L.fs,imgDir:L.imgDir,imgMagicOk:L.imgMagicOk,path:L.path,sha256:L.sha256}=(L.ctx));
L.ensureSentinel=((...a) => L.ctx.ensureSentinel(...a));
L.writeTx=((...a) => L.ctx.writeTx(...a));
L.ctx._imgRejected = 0;
L.ctx.IMG_KEY_RE = /(avatar|logo|qr|image|img|photo|pic|bgImage|serviceQr|cover|thumb)$/i;
L.ctx.BIG_FIELDS = { members: 'big_members', bills: 'big_bills', memberLedger: 'big_ledger' };
L.ctx.BIG_LIMIT = { members: 20000, bills: 30000, memberLedger: 30000 };
L.ctx.BIG_CACHE = { members: 2000, bills: 20000, memberLedger: 20000 };
L.ctx.FIELD_ARRAY = { members: 1, bills: 1, tables: 1, dishes: 1, memberLedger: 1,
    memberLedgerArchive: 1, storeAccounts: 1, cats: 1, areas: 1, types: 1,
    coupons: 1, promos: 1, holds: 1, reservations: 1, queue: 1, waitCall: 1,
    logs: 1, logsArchive: 1, stockItems: 1, inventory: 1, suppliers: 1,
    purchaseOrders: 1, recipes: 1, handovers: 1, handoversArchive: 1,
    payRecords: 1, payRecordsArchive: 1, memberLevels: 1, memberPromos: 1,
    memberCardSchemes: 1, pointsGifts: 1, rechargePacks: 1, dayCloses: 1,
    monthCloses: 1, groups: 1, custFiles: 1, terminals: 1, warehouses: 1,
    employees: 1, staff: 1, staffRoles: 1, dangerAudit: 1, printQueue: 1, smsQueue: 1 };
L.ctx.FIELD_OBJECT = { store: 1, settings: 1, theme: 1, seq: 1, memberRules: 1,
    priceCfg: 1, stockRules: 1, payCfg: 1, checkoutCfg: 1, sec: 1, licClock: 1,
    clockGuard: 1, backupMail: 1, dangerAuth: 1, bossAI: 1,
    reservePay: 1, expiryCfg: 1, _bigData: 1 };
L.ctx.FIELD_OBJ_ELEMS = { members: 1, bills: 1, tables: 1, dishes: 1,
    memberLedger: 1, storeAccounts: 1 };
L.ctx.MM_SECRET_KEYS = { kdsPin: 1, passHash: 1, pass: 1, pinHash: 1, miniSecret: 1,
    mpSecret: 1, mpToken: 1, secret: 1, appSecret: 1, apiKey: 1, api_key: 1,
    unlockCode: 1, managerCode: 1, credential: 1, password: 1 };
Object.assign(L.ctx, { scrubLogText:L.scrubLogText, scrubLogsInState:L.scrubLogsInState, extractImages:L.extractImages, cleanupOrphanImages:L.cleanupOrphanImages, bigFieldActive:L.bigFieldActive, parseDateStr:L.parseDateStr, rowDateRaw:L.rowDateRaw, rowTs:L.rowTs, numField:L.numField, dedupeById:L.dedupeById, validateFieldTypes:L.validateFieldTypes, validateBigArrays:L.validateBigArrays, deletedMembers:L.deletedMembers, applyDeletedMembers:L.applyDeletedMembers, bigCount:L.bigCount, archiveCutoff:L.archiveCutoff, bigMemberId:L.bigMemberId, indexBig:L.indexBig, bigStats:L.bigStats, bigSearch:L.bigSearch, bigPage:L.bigPage, bigDeleteMember:L.bigDeleteMember, archiveOld:L.archiveOld, bucketOf:L.bucketOf, scrubKdsPin:L.scrubKdsPin, scrubSecrets:L.scrubSecrets, mmPreserveSecrets:L.mmPreserveSecrets, dedupeBillsArr:L.dedupeBillsArr });
L.scrubLogText = function (...a) { return L.ctx.scrubLogText(...a); };
L.scrubLogsInState = function (...a) { return L.ctx.scrubLogsInState(...a); };
L.extractImages = function (...a) { return L.ctx.extractImages(...a); };
L.cleanupOrphanImages = function (...a) { return L.ctx.cleanupOrphanImages(...a); };
L.bigFieldActive = function (...a) { return L.ctx.bigFieldActive(...a); };
L.parseDateStr = function (...a) { return L.ctx.parseDateStr(...a); };
L.rowDateRaw = function (...a) { return L.ctx.rowDateRaw(...a); };
L.rowTs = function (...a) { return L.ctx.rowTs(...a); };
L.numField = function (...a) { return L.ctx.numField(...a); };
L.dedupeById = function (...a) { return L.ctx.dedupeById(...a); };
L.validateFieldTypes = function (...a) { return L.ctx.validateFieldTypes(...a); };
L.validateBigArrays = function (...a) { return L.ctx.validateBigArrays(...a); };
L.deletedMembers = function (...a) { return L.ctx.deletedMembers(...a); };
L.applyDeletedMembers = function (...a) { return L.ctx.applyDeletedMembers(...a); };
L.bigCount = function (...a) { return L.ctx.bigCount(...a); };
L.archiveCutoff = function (...a) { return L.ctx.archiveCutoff(...a); };
L.bigMemberId = function (...a) { return L.ctx.bigMemberId(...a); };
L.indexBig = function (...a) { return L.ctx.indexBig(...a); };
L.bigStats = function (...a) { return L.ctx.bigStats(...a); };
L.bigSearch = function (...a) { return L.ctx.bigSearch(...a); };
L.bigPage = function (...a) { return L.ctx.bigPage(...a); };
L.bigDeleteMember = function (...a) { return L.ctx.bigDeleteMember(...a); };
L.archiveOld = function (...a) { return L.ctx.archiveOld(...a); };
L.bucketOf = function (...a) { return L.ctx.bucketOf(...a); };
L.scrubKdsPin = function (...a) { return L.ctx.scrubKdsPin(...a); };
L.scrubSecrets = function (...a) { return L.ctx.scrubSecrets(...a); };
L.mmPreserveSecrets = function (...a) { return L.ctx.mmPreserveSecrets(...a); };
L.dedupeBillsArr = function (...a) { return L.ctx.dedupeBillsArr(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc946,__fsc947,__fsc948,__fsc949,__fsc950,__fsc951,__fsc952,__fsc953,__fsc954,__fsc955,__fsc956,__fsc957];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
