'use strict';
/* audit-fail-fix: 多机同步应用: hash/字段拉取/批量/会员守卫/mmApply CAS
   原 split-deep repositories/multi-machine.js 第244-477行 逐字切分, 函数体未改写; 跨模块经 ctx 转发。 */
function __fsc1162(L){
if (!L.m || L.m.id == null) return {__c:1}
if ((+L.m.balance || 0) < 0 || (+L.m.points || 0) < 0 || (+L.m.giftBalance || 0) < 0)
        return {__r:1,v:('member_negative')}
L.o=(L.curMap[String(L.m.id)]);
L.c=(L.credit[String(L.m.id)] || { bal: 0, pts: 0 });
L.balUp=((+L.m.balance || 0) - (L.o ? (+L.o.balance || 0) : 0));
}
function __fsc1163(L){
L.giftUp=((+L.m.giftBalance || 0) - (L.o ? (+L.o.giftBalance || 0) : 0));
L.ptsUp=((+L.m.points || 0) - (L.o ? (+L.o.points || 0) : 0));
if (L.balUp > L.c.bal + 0.01 || L.giftUp > L.c.bal + 0.01 || L.ptsUp > L.c.pts + 0.01)
        return {__r:1,v:('member_increase_without_ledger')}
}
function __fsc1167(L){
L.item=(L.fields && L.fields.members);
if (!L.item || !Array.isArray(L.item.value)) return {__r:1,v:(null)}
L.cur=(L.__up.mmFieldVal(L.key, 'members'));
if (!Array.isArray(L.cur)) return {__r:1,v:(null)}
L.curMap=({});
L.cur.forEach(m => { if (m && m.id != null) L.curMap[String(m.id)] = m; });
L.led=((L.fields.memberLedger && Array.isArray(L.fields.memberLedger.value))
      ? L.fields.memberLedger.value : []);
L.ledIds=(new Set());
L.curLed=(L.__up.mmFieldVal(L.key, 'memberLedger'));
(Array.isArray(L.curLed) ? L.curLed : []).forEach(x => { if (x && x.id != null) L.ledIds.add(String(x.id)); });
L.credit=({});
}
function __fsc1168(L){
L.led.forEach(x => { if (!x || x.id == null || L.ledIds.has(String(x.id))) return;
      const c = L.credit[String(x.memberId)] || (L.credit[String(x.memberId)] = { bal: 0, pts: 0 });
      if ((+x.amount || 0) > 0) c.bal += +x.amount;
      if ((+x.points || 0) > 0) c.pts += +x.points; });
}
function __fsc1169(L){
for(L.m of L.item.value){var __fshs1165=[__fsc1162,__fsc1163],__fso1164=null;for(var __fsi1166=0;__fsi1166<__fshs1165.length;__fsi1166++){__fso1164=__fshs1165[__fsi1166](L);if(__fso1164)break}if(__fso1164){if(__fso1164.__r)return __fso1164;if(__fso1164.__b)break;if(__fso1164.__c)continue;}}
return {__r:1,v:(null)}
}
function __fsd1161(Lup,__this,__args,key,fields){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.fields=fields;var __hs=[__fsc1167,__fsc1168,__fsc1169];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1173(L){
if (L.isBigField) { L.__up.conflicts[L.f] = { value: L.__up.__up.scrubSecrets(L.__up.__up.mmBigSnapshot(L.__up.key, L.f)), hash: L.curHash }; return {__c:1} }
if (L.cur) L.__up.__up.ctx.delField.run(L.__up.key, L.f);
}
function __fsc1177(L){
L.__up.__up.dedupeBillsArr(L.clean);
L.maxDate=(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
L.before=(L.clean.length);
L.clean = L.clean.filter(b => {
                const d = b && String(b.date || '').slice(0, 10);
                const ts = b && (+b.ts || +b.createdAt || 0);
                const future = (d && d > L.maxDate) || (ts > Date.now() + 86400000);
                if (future) L.__up.rejectedBills.push(String((b && b.id) || 'future'));
                return !future;
              });
if (L.clean.length !== L.before) { /* 已记录 rejectedBills */ }
}
function __fsc1181(L){
L.batchMemberIds=({});
L.mv=(L.__up.fields.members && L.__up.fields.members.value);
if (Array.isArray(L.mv)) for (L.m of L.mv) if (L.m && L.m.id != null) L.batchMemberIds[String(L.m.id)] = 1;
for (L.o of L.clean) {
                  if (!L.o || L.o.memberId == null || L.o.memberId === '' || L.batchMemberIds[String(L.o.memberId)]) continue;
                  if (!L.__up.__up.ctx.db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?').get(L.__up.key, String(L.o.memberId))) {
                    L.o.memberId = ''; L.o.memberDeleted = true; L.__up.orphanDetached++;
                  }
                }
}
function __fsc1185(L){
L.wrap=({});
L.wrap[L.f] = L.clean;
L.val=(L.__up.__up.validateBigArrays(L.wrap, false));
L.clean = L.wrap[L.f];
if (L.val.issues.length) {
                let v = null;
                if (L.isBigField) v = L.__up.__up.mmBigSnapshot(L.__up.key, L.f);
                else try { v = L.cur ? L.__up.__up.scrubSecrets(JSON.parse(L.cur.json)) : null; } catch (e) {}
                L.__up.conflicts[L.f] = { value: v, hash: L.curHash, error: 'invalid_data: ' + L.val.issues.slice(0, 3).join('；') };
                return {__c:1}
              }
L.__up.__up.applyDeletedMembers(L.__up.key, L.wrap);
L.clean = L.wrap[L.f];
if(L.f === 'bills' || L.f === 'memberLedger'){var __fshs1183=[__fsc1181],__fso1182=null;for(var __fsi1184=0;__fsi1184<__fshs1183.length;__fsi1184++){__fso1182=__fshs1183[__fsi1184](L);if(__fso1182)break}if(__fso1182){if(__fso1182.__r)return __fso1182;}}
}
function __fsc1189(L){
L.clean=(L.__up.__up.scrubSecrets(L.item.value));
if (L.cur) { try { L.__up.__up.mmPreserveSecrets(JSON.parse(L.cur.json), L.clean); } catch (e) {} }
if(L.f === 'bills' && Array.isArray(L.clean)){var __fshs1179=[__fsc1177],__fso1178=null;for(var __fsi1180=0;__fsi1180<__fshs1179.length;__fsi1180++){__fso1178=__fshs1179[__fsi1180](L);if(__fso1178)break}if(__fso1178){if(__fso1178.__r)return __fso1178;}}
}
function __fsc1190(L){
if(L.__up.__up.ctx.BIG_FIELDS[L.f] && Array.isArray(L.clean)){var __fshs1187=[__fsc1185],__fso1186=null;for(var __fsi1188=0;__fsi1188<__fshs1187.length;__fsi1188++){__fso1186=__fshs1187[__fsi1188](L);if(__fso1186)break}if(__fso1186){if(__fso1186.__r)return __fso1186;}}
L.json=(JSON.stringify(L.clean));
if (L.json.indexOf('data:image') >= 0) {
              L.clean = L.__up.__up.extractImages(JSON.parse(L.json));
              L.json = JSON.stringify(L.clean);
            }
if (!L.isBigField) L.__up.__up.ctx.upField.run(L.__up.key, L.f, L.json, L.__up.__up.sha256(Buffer.from(L.json, 'utf8')));
if (L.__up.__up.ctx.BIG_FIELDS[L.f] && Array.isArray(L.clean)) L.__up.parsedForBig[L.f] = L.clean;
}
function __fsc1194(L){
L.item=(L.__up.fields[L.f] || {});
L.isBigField=(L.__up.__up.bigFieldActive(L.__up.key, L.f));
L.cur=(L.__up.__up.ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(L.__up.key, L.f));
L.curHash=(L.isBigField ? L.__up.__up.mmBigHash(L.__up.key, L.f) : (L.cur ? L.cur.hash : null));
if ((L.item.baseHash || null) !== L.curHash) {
            let v = null;
            if (L.isBigField) v = L.__up.__up.mmBigSnapshot(L.__up.key, L.f);
            else try { v = L.cur ? L.__up.__up.scrubSecrets(JSON.parse(L.cur.json)) : null; } catch (e) {}
            L.__up.conflicts[L.f] = { value: v, hash: L.curHash };
            return {__c:1}
          }
if (L.item.value === undefined || (L.item.value === null && !L.item.del)) {
            /* 多机并发: 缺 value 又没显式 del:true 不是删除指令(旧逻辑 staff
               副机只报 baseHash 就能删掉 tables 等字段), 按冲突回报主机现值 */
            let v = null;
            if (L.isBigField) v = L.__up.__up.mmBigSnapshot(L.__up.key, L.f);
            else try { v = L.cur ? L.__up.__up.scrubSecrets(JSON.parse(L.cur.json)) : null; } catch (e) {}
            L.__up.conflicts[L.f] = { value: v, hash: L.curHash, error: 'missing_value' };
            return {__c:1}
          }
}
function __fsc1195(L){
if(L.item.value === null && L.item.del){var __fshs1175=[__fsc1173],__fso1174=null;for(var __fsi1176=0;__fsi1176<__fshs1175.length;__fsi1176++){__fso1174=__fshs1175[__fsi1176](L);if(__fso1174)break}if(__fso1174){if(__fso1174.__r)return __fso1174;}}else{var __fshs1192=[__fsc1189,__fsc1190],__fso1191=null;for(var __fsi1193=0;__fsi1193<__fshs1192.length;__fsi1193++){__fso1191=__fshs1192[__fsi1193](L);if(__fso1191)break}if(__fso1191){if(__fso1191.__r)return __fso1191;}}
L.__up.applied.push(L.f);
}
function __fsc1199(L){
for(L.f of L.__up.names){var __fshs1197=[__fsc1194,__fsc1195],__fso1196=null;for(var __fsi1198=0;__fsi1198<__fshs1197.length;__fsi1198++){__fso1196=__fshs1197[__fsi1198](L);if(__fso1196)break}if(__fso1196){if(__fso1196.__r)return __fso1196;if(__fso1196.__b)break;if(__fso1196.__c)continue;}}
if (L.__up.applied.length) {
          const meta = L.__up.__up.ctx.qMeta.get(L.__up.key);
          L.__up.__up.ctx.upMeta.run(L.__up.key, ((meta && meta.rev) || 0) + 1, String(L.__up.writer || 'mm'), Date.now());
        }
if (Object.keys(L.__up.parsedForBig).length) L.__up.__up.indexBig(L.__up.key, L.__up.parsedForBig, true, null);
}
function __fsc1200(L){
for (L.f of L.__up.applied) {
          if (L.__up.__up.bigFieldActive(L.__up.key, L.f)) { L.__up.hashes[L.f] = L.__up.__up.mmBigHash(L.__up.key, L.f); continue; }
          const r = L.__up.__up.ctx.db.prepare('SELECT hash FROM state_fields WHERE store_key=? AND field=?').get(L.__up.key, L.f);
          L.__up.hashes[L.f] = r ? r.hash : null;
        }
if (L.__up.batchId) L.__up.__up.mmBatchPut(L.__up.key, { id: L.__up.batchId, writer: String(L.__up.writer || 'mm'),
          applied:L.__up.applied, hashes:L.__up.hashes, conflictFields: Object.keys(L.__up.conflicts), at: Date.now() });
}
function __fsd1172(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1199,__fsc1200];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1171(L){return (()=>__fsd1172(L,L.__this,L.__args))}
function __fsc1201(L){
if (L.__up.ctx.corruptBlock) return {__r:1,v:({ ok: false, error: 'db_corrupt_no_backup', applied: [], conflicts: {} })}
L.batchId = L.batchId ? String(L.batchId).slice(0, 80) : '';
if (L.dev && L.dev.storeKey && L.dev.storeKey !== L.key)
        return {__r:1,v:({ ok: false, error: 'store_key_mismatch', applied: [], conflicts: {},
          rejected: Object.keys(L.fields || {}) })}
L.isBoss=(!L.dev || L.dev.role === 'boss');
L.rejected=(Object.keys(L.fields || {})
        .filter(f => f && (L.__up.ctx.MM_EXCLUDE[f] || !L.__up.ctx.MM_ALLOW[f] || L.__up.ctx.MM_HOST_ONLY[f]
          || (!L.isBoss && L.__up.ctx.MM_BOSS_ONLY[f]))));
}
function __fsc1202(L){
L.memberGuardErr=((!L.isBoss && L.fields && L.fields.members) ? L.__up.mmMemberGuard(L.key, L.fields) : null);
if (L.memberGuardErr && !L.rejected.includes('members')) L.rejected.push('members');
for (L.f of Object.keys(L.fields || {})) {
        const v = L.fields[L.f] && L.fields[L.f].value;
        if (v !== undefined && !(L.fields[L.f] && L.fields[L.f].del) &&
            L.__up.validateFieldTypes({ [L.f]: v }).length && !L.rejected.includes(L.f))
          L.rejected.push(L.f);
      }
}
function __fsc1203(L){
L.names=(Object.keys(L.fields || {})
        .filter(f => f && !L.rejected.includes(f) && !L.__up.ctx.MM_EXCLUDE[f] && L.__up.ctx.MM_ALLOW[f] && !L.__up.ctx.MM_HOST_ONLY[f]).slice(0, 300));
L.prevBatch=(L.__up.mmBatchGet(L.key, L.batchId, L.writer));
}
function __fsc1204(L){
if (L.prevBatch) {
        const conflicts = {};
        for (L.f of (L.prevBatch.conflictFields || [])) {
          if (!L.names.includes(L.f)) continue;
          const isBigField = L.__up.bigFieldActive(L.key, L.f);
          const cur = L.__up.ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(L.key, L.f);
          let v = null;
          if (isBigField) v = L.__up.mmBigSnapshot(L.key, L.f);
          else try { v = cur ? L.__up.scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
          conflicts[L.f] = { value: v, hash: isBigField ? L.__up.mmBigHash(L.key, L.f) : (cur ? cur.hash : null) };
        }
        const meta0 = L.__up.ctx.qMeta.get(L.key);
        return {__r:1,v:({ ok: true, rev: meta0 ? (meta0.rev || 0) : 0, applied: L.prevBatch.applied || [],
          conflicts, hashes: L.prevBatch.hashes || {}, duplicateBatch: true, rejected:L.rejected })}
      }
L.applied=([]);L.conflicts=({});L.rejectedBills=([]);L.hashes=({});
L.orphanDetached=(0);
L.parsedForBig=({});
L.tx=((L.__up.writeTx)(__fsp1171(L)));
try { L.tx(); } catch (e) { L.__up.ctx._bigRowCache = {}; throw e; }
L.meta=(L.__up.ctx.qMeta.get(L.key));
return {__r:1,v:({ ok: true, rev: L.meta ? (L.meta.rev || 0) : 0, applied:L.applied, conflicts:L.conflicts, hashes:L.hashes, rejected:L.rejected,
        rejectedBills:L.rejectedBills, orphanDetached:L.orphanDetached, memberGuardErr: L.memberGuardErr || undefined })}
}
function __fsc1209(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e), applied: [], conflicts: {} })}
}
function __fsc1213(L){
try{var __fshs1206=[__fsc1201,__fsc1202,__fsc1203,__fsc1204],__fso1205=null;for(var __fsi1207=0;__fsi1207<__fshs1206.length;__fsi1207++){__fso1205=__fshs1206[__fsi1207](L);if(__fso1205)break}if(__fso1205){if(__fso1205.__r)return __fso1205;}}catch(__fse1208){L.e=__fse1208;var __fshs1211=[__fsc1209],__fso1210=null;for(var __fsi1212=0;__fsi1212<__fshs1211.length;__fsi1212++){__fso1210=__fshs1211[__fsi1212](L);if(__fso1210)break}if(__fso1210){if(__fso1210.__r)return __fso1210;}}
}
function __fsd1170(Lup,__this,__args,key,writer,fields,batchId,dev){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.writer=writer;L.fields=fields;L.batchId=batchId;L.dev=dev;var __hs=[__fsc1213];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1214(L){
L.mmBigSnapshot=function mmBigSnapshot(key, field) {
    const order = field === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
    const ex = field === 'members' ? " AND id<>''" : ''; // 哨兵会员不同步给副机
    return L.ctx.db.prepare('SELECT json FROM ' + L.ctx.BIG_FIELDS[field] + ' WHERE store_key=?' + ex + ' ORDER BY ' + order + ' LIMIT ?')
      .all(key, L.ctx.BIG_CACHE[field]).map(r => JSON.parse(r.json));
  };
L.mmBigHash=function mmBigHash(key, field) {
    return L.sha256(Buffer.from(JSON.stringify(L.mmBigSnapshot(key, field)), 'utf8'));
  };
L.mmHashes=function mmHashes(key) {
    try {
      const meta = L.ctx.qMeta.get(key);
      const hashes = {};
      for (L.r of L.ctx.qHashes.all(key)) if (!L.ctx.MM_EXCLUDE[L.r.field] && L.ctx.MM_ALLOW[L.r.field]) hashes[L.r.field] = L.r.hash;
      for (L.f of Object.keys(L.ctx.BIG_FIELDS))
        if (L.bigFieldActive(key, L.f)) hashes[L.f] = L.mmBigHash(key, L.f);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, writer: meta ? (meta.writer || '') : '', hashes };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), hashes: {} }; }
  };
}
function __fsc1215(L){
L.mmGetFields=function mmGetFields(key, fields) {
    try {
      const want = (Array.isArray(fields) ? fields : []).filter(f => f && !L.ctx.MM_EXCLUDE[f] && L.ctx.MM_ALLOW[f]).slice(0, 300);
      const out = {}; const hashes = {};
      for (L.f of want) {
        if (L.bigFieldActive(key, L.f)) {
          out[L.f] = L.scrubSecrets(L.mmBigSnapshot(key, L.f)); // T450
          hashes[L.f] = L.sha256(Buffer.from(JSON.stringify(out[L.f]), 'utf8'));
          continue;
        }
        const r = L.ctx.db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, L.f);
        if (r) { try { out[L.f] = L.scrubSecrets(JSON.parse(r.json)); } catch (e) { out[L.f] = null; } hashes[L.f] = r.hash; }
        else { out[L.f] = null; hashes[L.f] = null; }
      }
      const meta = L.ctx.qMeta.get(key);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, fields: out, hashes };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), fields: {}, hashes: {} }; }
  };
}
function __fsc1216(L){
L.mmBatchGet=function mmBatchGet(key, batchId, writer) {
    if (!batchId) return null;
    try {
      const r = L.ctx.qKv.get(key + ':mm_batches');
      const list = r ? JSON.parse(r.v) : [];
      return list.find(b => b.id === batchId && b.writer === String(writer || 'mm')) || null;
    } catch (e) { return null; }
  };
L.mmBatchPut=function mmBatchPut(key, rec) {
    try {
      const r = L.ctx.qKv.get(key + ':mm_batches');
      let list = r ? JSON.parse(r.v) : [];
      if (!Array.isArray(list)) list = [];
      list = list.filter(b => !(b.id === rec.id && b.writer === rec.writer));
      list.push(rec);
      if (list.length > 200) list = list.slice(list.length - 200);
      L.ctx.upKv.run(key + ':mm_batches', JSON.stringify(list), Date.now());
    } catch (e) { throw e; } // 审计189: 幂等记录写失败整批回滚, 不吞
  };
L.mmMemberGuard=function mmMemberGuard(key,fields){return __fsd1161(L,this,arguments,key,fields)};
L.mmApply=function mmApply(key,writer,fields,batchId,dev){return __fsd1170(L,this,arguments,key,writer,fields,batchId,dev)};
}
function __fsc1217(L){
({sha256:L.sha256}=(L.ctx));
L.mmFieldVal=((...a) => L.ctx.mmFieldVal(...a));
L.applyDeletedMembers=((...a) => L.ctx.applyDeletedMembers(...a));
L.bigFieldActive=((...a) => L.ctx.bigFieldActive(...a));
L.dedupeBillsArr=((...a) => L.ctx.dedupeBillsArr(...a));
L.extractImages=((...a) => L.ctx.extractImages(...a));
L.indexBig=((...a) => L.ctx.indexBig(...a));
L.mmPreserveSecrets=((...a) => L.ctx.mmPreserveSecrets(...a));
L.scrubSecrets=((...a) => L.ctx.scrubSecrets(...a));
L.validateBigArrays=((...a) => L.ctx.validateBigArrays(...a));
L.validateFieldTypes=((...a) => L.ctx.validateFieldTypes(...a));
L.writeTx=((...a) => L.ctx.writeTx(...a));
Object.assign(L.ctx, { mmBigSnapshot:L.mmBigSnapshot, mmBigHash:L.mmBigHash, mmHashes:L.mmHashes, mmGetFields:L.mmGetFields, mmBatchGet:L.mmBatchGet, mmBatchPut:L.mmBatchPut, mmMemberGuard:L.mmMemberGuard, mmApply:L.mmApply });
L.mmBigSnapshot = function (...a) { return L.ctx.mmBigSnapshot(...a); };
L.mmBigHash = function (...a) { return L.ctx.mmBigHash(...a); };
L.mmHashes = function (...a) { return L.ctx.mmHashes(...a); };
L.mmGetFields = function (...a) { return L.ctx.mmGetFields(...a); };
L.mmBatchGet = function (...a) { return L.ctx.mmBatchGet(...a); };
L.mmBatchPut = function (...a) { return L.ctx.mmBatchPut(...a); };
L.mmMemberGuard = function (...a) { return L.ctx.mmMemberGuard(...a); };
L.mmApply = function (...a) { return L.ctx.mmApply(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1214,__fsc1215,__fsc1216,__fsc1217];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
