function __fsc1489(L){
for (L.f of Object.keys(L.__up.ctx.BIG_FIELDS))
        if (Array.isArray(L.parsed[L.f]))
          L.truncated[L.f] = !!((L.parsed._bigData && L.parsed._bigData.truncated) ||
            (!L.force && String(L.oldHash[L.f] || '').startsWith('big:') &&
             L.parsed[L.f].length <= L.__up.ctx.BIG_LIMIT[L.f] &&
             L.__up.bigCount(L.key, L.__up.ctx.BIG_FIELDS[L.f]) > L.parsed[L.f].length));
L.deletedFields=(Array.isArray(L.parsed._deletedFields) ? L.parsed._deletedFields.map(String) : []);
L.replaceAll=(L.parsed._replaceAll === true);
delete L.parsed._deletedFields;
delete L.parsed._replaceAll;
if (L.replaceAll) { try { L.__up.ctx.upKv.run(L.key + ':deleted_members', '[]', Date.now()); } catch (e) {} }
L.preserveCorrupt=({});
}
function __fsc1490(L){
if (!L.force) {
        for (L.field of Object.keys(L.parsed)) {
          const v = L.parsed[L.field];
          const empty = v == null || (Array.isArray(v) && !v.length) ||
            (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
          if (!empty || !(L.field in L.oldHash)) continue;
          try {
            const r = L.__up.ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(L.key, L.field);
            if (r) { try { JSON.parse(r.json); } catch (e) { L.preserveCorrupt[L.field] = 1; L.warnings.push('字段 ' + L.field + ' 原数据损坏，本次空值未覆盖，已保留待恢复'); } }
          } catch (e) {}
        }
      }
L.tx=((L.__up.writeTx)(__fsp1481(L)));
L.big=(null);
}
function __fsc1491(L){
try { L.tx(); } catch (e) {
        L.__up.ctx._bigRowCache = {}; // 事务回滚后行缓存可能超前于库, 清空重载
        return {__r:1,v:({ ok: false, error: 'big_index_failed:' + String((e && e.message) || e),
          rev: L.meta ? (L.meta.rev || 0) : 0, changed: 0, big: null })}
      }
if (L.__up.ctx.corruptBlock && L.force) L.__up.ctx.corruptBlock = false;
return {__r:1,v:({ ok: true, rev: L.newRev, changed:L.changed, big:L.big, imagesRejected: L.__up.ctx._imgRejected, warnings:L.warnings })}
}
function __fsc1496(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1500(L){
try{var __fshs1493=[__fsc1485,__fsc1486,__fsc1487,__fsc1488,__fsc1489,__fsc1490,__fsc1491],__fso1492=null;for(var __fsi1494=0;__fsi1494<__fshs1493.length;__fsi1494++){__fso1492=__fshs1493[__fsi1494](L);if(__fso1492)break}if(__fso1492){if(__fso1492.__r)return __fso1492;}}catch(__fse1495){L.e=__fse1495;var __fshs1498=[__fsc1496],__fso1497=null;for(var __fsi1499=0;__fsi1499<__fshs1498.length;__fsi1499++){__fso1497=__fshs1498[__fsi1499](L);if(__fso1497)break}if(__fso1497){if(__fso1497.__r)return __fso1497;}}
}
function __fsd1471(Lup,__this,__args,key,payload,expectedRev,writer,force){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.payload=payload;L.expectedRev=expectedRev;L.writer=writer;L.force=force;var __hs=[__fsc1500];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1502(L){
if (!L.fieldJsons || typeof L.fieldJsons !== 'object' || Array.isArray(L.fieldJsons))
        return {__r:1,v:({ ok: false, error: 'bad_params' })}
L.fields=(Object.keys(L.fieldJsons));
if (!L.fields.length || L.fields.length > 300) return {__r:1,v:({ ok: false, error: 'bad_params' })}
if (L.__up.ctx.corruptBlock)
        return {__r:1,v:({ ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账' })}
L.meta=(L.__up.ctx.qMeta.get(L.key));
if (!L.meta) return {__r:1,v:({ ok: false, error: 'no_base_state' })}
if ((L.meta.rev || 0) !== (L.expectedRev || 0))
        return {__r:1,v:({ ok: false, conflict: true, rev: L.meta.rev || 0,
          error: 'save_conflict: 数据已被其他窗口更新(rev ' + (L.meta.rev || 0) + ')，已拒绝覆盖，请刷新后重试' })}
L.parsed=({});
}
function __fsc1503(L){
for (L.f of L.fields) {
        if (typeof L.fieldJsons[L.f] !== 'string' || L.fieldJsons[L.f].length > 256 * 1024 * 1024)
          return {__r:1,v:({ ok: false, error: 'bad_params:' + L.f })}
        try { L.parsed[L.f] = JSON.parse(L.fieldJsons[L.f]); }
        catch (e) { return {__r:1,v:({ ok: false, error: 'field_not_json:' + L.f })} }
      }
L._typeIssues=(L.__up.validateFieldTypes(L.parsed));
if (L._typeIssues.length)
        return {__r:1,v:({ ok: false, error: 'field_type_invalid: ' + L._typeIssues.slice(0, 5).join('；'), issues: L._typeIssues })}
L.__up.scrubLogsInState(L.parsed);
L.__up.ctx._imgRejected = 0;
L.needImg=(L.fields.some(f => L.fieldJsons[f].indexOf('data:image/') >= 0 ||
        L.fieldJsons[f].indexOf('"kdsPin"') >= 0));
L.obj=(L.parsed);
if (L.needImg) L.obj = L.__up.extractImages(L.parsed);
L._val=(L.__up.validateBigArrays(L.obj, false));
L.__up.applyDeletedMembers(L.key, L.obj);
if (L._val.issues.length)
        return {__r:1,v:({ ok: false, error: 'invalid_data: ' + L._val.issues.slice(0, 5).join('；'),
          issues: L._val.issues, warnings: L._val.warnings })}
if (Array.isArray(L.obj.bills)) L.__up.dedupeBillsArr(L.obj.bills);
L.newRev=((L.meta.rev || 0) + 1);
L.obj._rev = L.newRev;
L.truncated=({});
}
function __fsc1504(L){
for (L.f of Object.keys(L.__up.ctx.BIG_FIELDS))
        if (Array.isArray(L.obj[L.f]))
          L.truncated[L.f] = !!((L.obj._bigData && L.obj._bigData.truncated) ||
            L.__up.bigCount(L.key, L.__up.ctx.BIG_FIELDS[L.f]) > L.obj[L.f].length);
L.changed=(0);L.big=(null);
}
function __fsc1505(L){
L.tx=(L.__up.writeTx(() => {
        for (L.field of Object.keys(L.obj)) {
          if (L.__up.ctx.BIG_FIELDS[L.field] && L.truncated[L.field] && Array.isArray(L.obj[L.field])) {
            const c = L.__up.bigCount(L.key, L.__up.ctx.BIG_FIELDS[L.field]);
            L.__up.ctx.upField.run(L.key, L.field,
              JSON.stringify({ _bigField: 1, field:L.field, count: c }), 'big:' + c);
            continue;
          }
          if (L.__up.ctx.BIG_FIELDS[L.field] && Array.isArray(L.obj[L.field]) &&
              L.obj[L.field].length > L.__up.ctx.BIG_LIMIT[L.field]) {
            L.__up.ctx.upField.run(L.key, L.field,
              JSON.stringify({ _bigField: 1, field:L.field, count: L.obj[L.field].length }),
              'big:' + L.obj[L.field].length);
            L.changed++; continue;
          }
          const json = JSON.stringify(L.obj[L.field]);
          if (json === undefined) continue;
          L.__up.ctx.upField.run(L.key, L.field, json, L.__up.sha256(Buffer.from(json, 'utf8')));
          L.changed++;
        }
        L.__up.ctx.upMeta.run(L.key, L.newRev, L.writer || '', Date.now());
        const changedFields = {};
        for (L.f of Object.keys(L.__up.ctx.BIG_FIELDS))
          if (Array.isArray(L.obj[L.f])) changedFields[L.f] = true;
        L.big = L.__up.indexBig(L.key, L.obj, L.truncated, changedFields);
      }));
}
function __fsc1506(L){
try { L.tx(); } catch (e) {
        L.__up.ctx._bigRowCache = {};
        return {__r:1,v:({ ok: false, error: 'big_index_failed:' + String((e && e.message) || e), rev: L.meta.rev || 0 })}
      }
return {__r:1,v:({ ok: true, rev: L.newRev, changed:L.changed, big:L.big, imagesRejected: L.__up.ctx._imgRejected,
        warnings: L._val.warnings, incremental: true })}
}
function __fsc1511(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1515(L){
try{var __fshs1508=[__fsc1502,__fsc1503,__fsc1504,__fsc1505,__fsc1506],__fso1507=null;for(var __fsi1509=0;__fsi1509<__fshs1508.length;__fsi1509++){__fso1507=__fshs1508[__fsi1509](L);if(__fso1507)break}if(__fso1507){if(__fso1507.__r)return __fso1507;}}catch(__fse1510){L.e=__fse1510;var __fshs1513=[__fsc1511],__fso1512=null;for(var __fsi1514=0;__fsi1514<__fshs1513.length;__fsi1514++){__fso1512=__fshs1513[__fsi1514](L);if(__fso1512)break}if(__fso1512){if(__fso1512.__r)return __fso1512;}}
}
function __fsd1501(Lup,__this,__args,key,fieldJsons,expectedRev,writer){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.fieldJsons=fieldJsons;L.expectedRev=expectedRev;L.writer=writer;var __hs=[__fsc1515];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1519(L){
L.upMember.run(L.__up.key, L.id, String(L.o.phone || ''), String(L.o.cardNo || ''), String(L.o.name || ''), String(L.o.level || ''), +L.o.balance || 0, +L.o.points || 0, +L.o.totalSpent || 0, String(L.o.joinedAt || ''), String(L.o.phone || '').split('').reverse().join(''), L.h, L.json);
}
function __fsc1523(L){
if (L.f === 'bills') L.upBill.run(L.__up.key, L.id, L.__up.__up.bigMemberId(L.__up.key, L.o), String(L.o.memberPhone || ''), L.__up.__up.rowTs(L.o), +(L.o.paid != null ? L.o.paid : (L.o.total || L.o.amount)) || 0, L.h, L.json);
            else L.upLedger.run(L.__up.key, L.id, L.__up.__up.bigMemberId(L.__up.key, L.o), String(L.o.phone || L.o.memberPhone || ''), L.__up.__up.rowTs(L.o), String(L.o.type || ''), +L.o.amount || 0, L.h, L.json);
}
function __fsc1527(L){
L.id=(String(L.o.id));
if (L.f === 'members' && L.__up.deadSet[L.id]) return {__c:1}
if (L.f !== 'members' && L.__up.cutoff && L.__up.__up.rowTs(L.o) && L.__up.__up.rowTs(L.o) < L.__up.cutoff) return {__c:1}
L.json=(JSON.stringify(L.o));
L.h=(L.__up.__up.sha256(Buffer.from(L.json, 'utf8')));
}
function __fsc1528(L){
if(L.f === 'members'){var __fshs1521=[__fsc1519],__fso1520=null;for(var __fsi1522=0;__fsi1522<__fshs1521.length;__fsi1522++){__fso1520=__fshs1521[__fsi1522](L);if(__fso1520)break}if(__fso1520){if(__fso1520.__r)return __fso1520;}}else{var __fshs1525=[__fsc1523],__fso1524=null;for(var __fsi1526=0;__fsi1526<__fshs1525.length;__fsi1526++){__fso1524=__fshs1525[__fsi1526](L);if(__fso1524)break}if(__fso1524){if(__fso1524.__r)return __fso1524;}}
L.__up.cacheUpdates.push([L.__up.key + '|' + L.f, L.id, L.json]);
L.up++;
}
function __fsc1532(L){
L.table=(L.__up.__up.ctx.BIG_FIELDS[L.f]);
L.up=(0);L.del=(0);
for(L.o of L.__up.upserts[L.f]){var __fshs1530=[__fsc1527,__fsc1528],__fso1529=null;for(var __fsi1531=0;__fsi1531<__fshs1530.length;__fsi1531++){__fso1529=__fshs1530[__fsi1531](L);if(__fso1529)break}if(__fso1529){if(__fso1529.__r)return __fso1529;if(__fso1529.__b)break;if(__fso1529.__c)continue;}}
if (L.f !== 'memberLedger') { // 流水只增不删
            const delStmt = L.__up.__up.ctx.db.prepare('DELETE FROM ' + L.table + ' WHERE store_key=? AND id=?');
            for (L.id of L.__up.rows[L.f].delete) {
              if (L.id === '') continue;
              L.del += delStmt.run(L.__up.key, L.id).changes || 0;
              L.__up.cacheUpdates.push([L.__up.key + '|' + L.f, L.id, null]);
            }
          }
L.c=(L.__up.__up.bigCount(L.__up.key, L.table));
L.__up.__up.ctx.upField.run(L.__up.key, L.f, JSON.stringify({ _bigField: 1, field: L.f, count: L.c }), 'big:' + L.c);
L.__up.big[L.f] = { upserted: L.up, deleted: L.del, total: L.c };
}
function __fsc1536(L){
for (L.field of Object.keys(L.__up.obj)) {
          const json = JSON.stringify(L.__up.obj[L.field]);
          if (json === undefined) continue;
          L.__up.__up.ctx.upField.run(L.__up.key, L.field, json, L.__up.__up.sha256(Buffer.from(json, 'utf8')));
        }
L.upMember=(L.__up.__up.ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json'));
L.upBill=(L.__up.__up.ctx.db.prepare('INSERT INTO big_bills(store_key,id,member_id,member_phone,ts,total,hash,json) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,total=excluded.total,hash=excluded.hash,json=excluded.json'));
L.upLedger=(L.__up.__up.ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,type=excluded.type,amount=excluded.amount,hash=excluded.hash,json=excluded.json'));
for(L.f of L.__up.rowFields){var __fshs1534=[__fsc1532],__fso1533=null;for(var __fsi1535=0;__fsi1535<__fshs1534.length;__fsi1535++){__fso1533=__fshs1534[__fsi1535](L);if(__fso1533)break}if(__fso1533){if(__fso1533.__r)return __fso1533;if(__fso1533.__b)break;if(__fso1533.__c)continue;}}
L.__up.__up.ctx.upMeta.run(L.__up.key, L.__up.newRev, L.__up.writer || '', Date.now());
}
function __fsd1518(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1536];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1517(L){return (()=>__fsd1518(L,L.__this,L.__args))}
function __fsc1537(L){
if (!L.fieldJsons || typeof L.fieldJsons !== 'object' || Array.isArray(L.fieldJsons) ||
          !L.rows || typeof L.rows !== 'object' || Array.isArray(L.rows))
        return {__r:1,v:({ ok: false, error: 'bad_params' })}
L.fields=(Object.keys(L.fieldJsons));
if (L.fields.length > 300) return {__r:1,v:({ ok: false, error: 'bad_params' })}
for (L.f of L.fields)
        if (L.__up.ctx.BIG_FIELDS[L.f]) return {__r:1,v:({ ok: false, error: 'big_field_in_fields:' + L.f })}
L.rowFields=(Object.keys(L.rows));
if (!L.rowFields.length) return {__r:1,v:({ ok: false, error: 'bad_params:no_rows' })}
L.totalRows=(0);
}
function __fsc1538(L){
for (L.f of L.rowFields) {
        if (!L.__up.ctx.BIG_FIELDS[L.f]) return {__r:1,v:({ ok: false, error: 'bad_row_field:' + L.f })}
        const d = L.rows[L.f];
        if (!d || !Array.isArray(d.upsert) || !Array.isArray(d.delete))
          return {__r:1,v:({ ok: false, error: 'bad_params:' + L.f })}
        L.totalRows += d.upsert.length + d.delete.length;
        if (d.upsert.some(j => typeof j !== 'string' || j.length > 1024 * 1024) ||
            d.delete.some(id => typeof id !== 'string' || !id || id.length > 128))
          return {__r:1,v:({ ok: false, error: 'bad_params:' + L.f })}
      }
if (L.totalRows > 10000) return {__r:1,v:({ ok: false, error: 'too_many_rows:' + L.totalRows })}
if (L.__up.ctx.corruptBlock)
        return {__r:1,v:({ ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账' })}
L.meta=(L.__up.ctx.qMeta.get(L.key));
}
function __fsc1539(L){
if (!L.meta) return {__r:1,v:({ ok: false, error: 'no_base_state' })}
if ((L.meta.rev || 0) !== (L.expectedRev || 0))
        return {__r:1,v:({ ok: false, conflict: true, rev: L.meta.rev || 0,
          error: 'save_conflict: 数据已被其他窗口更新(rev ' + (L.meta.rev || 0) + ')，已拒绝覆盖，请刷新后重试' })}
L.parsed=({});
for (L.f of L.fields) {
        if (typeof L.fieldJsons[L.f] !== 'string' || L.fieldJsons[L.f].length > 256 * 1024 * 1024)
          return {__r:1,v:({ ok: false, error: 'bad_params:' + L.f })}
        try { L.parsed[L.f] = JSON.parse(L.fieldJsons[L.f]); }
        catch (e) { return {__r:1,v:({ ok: false, error: 'field_not_json:' + L.f })} }
      }
L._typeIssues=(L.__up.validateFieldTypes(L.parsed));
if (L._typeIssues.length)
        return {__r:1,v:({ ok: false, error: 'field_type_invalid: ' + L._typeIssues.slice(0, 5).join('；'), issues: L._typeIssues })}
L.upserts=({});
}
function __fsc1540(L){
for (L.f of L.rowFields) {
        L.upserts[L.f] = [];
        for (L.j of L.rows[L.f].upsert) {
          let o; try { o = JSON.parse(L.j); } catch (e) { return {__r:1,v:({ ok: false, error: 'row_not_json:' + L.f })} }
          if (!o || typeof o !== 'object' || Array.isArray(o) || o.id == null || o.id === '')
            return {__r:1,v:({ ok: false, error: 'row_bad_id:' + L.f })}
          L.upserts[L.f].push(o);
        }
      }
L.__up.scrubLogsInState(L.parsed);
L.__up.ctx._imgRejected = 0;
L.needImg=(L.fields.some(f => L.fieldJsons[f].indexOf('data:image/') >= 0 ||
        L.fieldJsons[f].indexOf('"kdsPin"') >= 0) ||
        L.rowFields.some(f => L.rows[f].upsert.some(j =>
          j.indexOf('data:image/') >= 0 || j.indexOf('"kdsPin"') >= 0)));
L.obj=(L.parsed);
}
function __fsc1541(L){
if (L.needImg) { L.obj = L.__up.extractImages(L.parsed); for (L.f of L.rowFields) L.upserts[L.f] = L.__up.extractImages(L.upserts[L.f]); }
L._val=(L.__up.validateBigArrays(L.upserts, false));
if (L._val.issues.length)
        return {__r:1,v:({ ok: false, error: 'invalid_data: ' + L._val.issues.slice(0, 5).join('；'),
          issues: L._val.issues, warnings: L._val.warnings })}
L.deadSet=({});
for (L.id of L.__up.deletedMembers(L.key)) L.deadSet[L.id] = 1;
L.batchMembers=({});
for (L.m of (L.upserts.members || [])) if (!L.deadSet[String(L.m.id)]) L.batchMembers[String(L.m.id)] = 1;
}
function __fsc1542(L){
for (L.f of ['bills', 'memberLedger']) {
        for (L.o of (L.upserts[L.f] || [])) {
          const mid = L.o.memberId == null ? '' : String(L.o.memberId);
          if (!mid) continue;
          if (L.deadSet[mid]) { L.o.memberId = ''; L.o.memberDeleted = true; continue; }
          if (L.batchMembers[mid] || L.__up.bigMemberId(L.key, L.o) === mid) continue;
          return {__r:1,v:({ ok: false, error: 'invalid_data: ' + L.f + '[' + L.o.id + '] 会员不存在:' + mid })}
        }
      }
if (Array.isArray(L.upserts.bills)) L.__up.dedupeBillsArr(L.upserts.bills);
L.newRev=((L.meta.rev || 0) + 1);
L.obj._rev = L.newRev;
L.cutoff=(L.__up.archiveCutoff(L.key));
L.__up.ensureSentinel(L.key);
L.big=({});
L.cacheUpdates=([]);
L.tx=((L.__up.writeTx)(__fsp1517(L)));
}
function __fsc1543(L){
try { L.tx(); } catch (e) {
        L.__up.ctx._bigRowCache = {};
        return {__r:1,v:({ ok: false, error: 'big_index_failed:' + String((e && e.message) || e), rev: L.meta.rev || 0 })}
      }
for ([L.ck,L.id,L.json] of L.cacheUpdates) {
        const cache = L.__up.ctx._bigRowCache[L.ck];
        if (!cache) continue;
        if (L.json === null) cache.delete(L.id); else cache.set(L.id, L.json);
      }
return {__r:1,v:({ ok: true, rev: L.newRev, big:L.big, imagesRejected: L.__up.ctx._imgRejected,
        warnings: L._val.warnings, incremental: true, rowLevel: true })}
}
function __fsc1548(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1552(L){
try{var __fshs1545=[__fsc1537,__fsc1538,__fsc1539,__fsc1540,__fsc1541,__fsc1542,__fsc1543],__fso1544=null;for(var __fsi1546=0;__fsi1546<__fshs1545.length;__fsi1546++){__fso1544=__fshs1545[__fsi1546](L);if(__fso1544)break}if(__fso1544){if(__fso1544.__r)return __fso1544;}}catch(__fse1547){L.e=__fse1547;var __fshs1550=[__fsc1548],__fso1549=null;for(var __fsi1551=0;__fsi1551<__fshs1550.length;__fsi1551++){__fso1549=__fshs1550[__fsi1551](L);if(__fso1549)break}if(__fso1549){if(__fso1549.__r)return __fso1549;}}
}
function __fsd1516(Lup,__this,__args,key,fieldJsons,rows,expectedRev,writer){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.fieldJsons=fieldJsons;L.rows=rows;L.expectedRev=expectedRev;L.writer=writer;var __hs=[__fsc1552];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1553(L){
L.shardBackup=function shardBackup(key){return __fsd1429(L,this,arguments,key)};
L.shardRestore=async function shardRestore(key){return __fsd1440(L,this,arguments,key)};
L.load=function load(key){return __fsd1459(L,this,arguments,key)};
L.save=function save(key,payload,expectedRev,writer,force){return __fsd1471(L,this,arguments,key,payload,expectedRev,writer,force)};
L.getField=function getField(key, field) {
    try {
      const r = L.ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
      return r ? r.json : null;
    } catch (e) { return null; }
  };
L.saveFields=function saveFields(key,fieldJsons,expectedRev,writer){return __fsd1501(L,this,arguments,key,fieldJsons,expectedRev,writer)};
L.saveRows=function saveRows(key,fieldJsons,rows,expectedRev,writer){return __fsd1516(L,this,arguments,key,fieldJsons,rows,expectedRev,writer)};
}
function __fsc1554(L){
({SCHEMA_VERSION:L.SCHEMA_VERSION,backupDir:L.backupDir,fs:L.fs,path:L.path,sha256:L.sha256,zlib:L.zlib}=(L.ctx));
L.applyDeletedMembers=((...a) => L.ctx.applyDeletedMembers(...a));
L.archiveCutoff=((...a) => L.ctx.archiveCutoff(...a));
L.bigCount=((...a) => L.ctx.bigCount(...a));
L.bigMemberId=((...a) => L.ctx.bigMemberId(...a));
L.bucketOf=((...a) => L.ctx.bucketOf(...a));
L.decryptBackupToTemp=((...a) => L.ctx.decryptBackupToTemp(...a));
L.dedupeBillsArr=((...a) => L.ctx.dedupeBillsArr(...a));
L.deletedMembers=((...a) => L.ctx.deletedMembers(...a));
L.encryptBackupFile=((...a) => L.ctx.encryptBackupFile(...a));
L.ensureSentinel=((...a) => L.ctx.ensureSentinel(...a));
L.extractImages=((...a) => L.ctx.extractImages(...a));
L.indexBig=((...a) => L.ctx.indexBig(...a));
L.isEncryptedBackup=((...a) => L.ctx.isEncryptedBackup(...a));
L.rowTs=((...a) => L.ctx.rowTs(...a));
L.scrubLogsInState=((...a) => L.ctx.scrubLogsInState(...a));
L.validateBigArrays=((...a) => L.ctx.validateBigArrays(...a));
L.validateFieldTypes=((...a) => L.ctx.validateFieldTypes(...a));
L.writeBackupChecksum=((...a) => L.ctx.writeBackupChecksum(...a));
L.writeTx=((...a) => L.ctx.writeTx(...a));
Object.assign(L.ctx, { shardBackup:L.shardBackup, shardRestore:L.shardRestore, load:L.load, save:L.save, getField:L.getField, saveFields:L.saveFields, saveRows:L.saveRows });
L.shardBackup = function (...a) { return L.ctx.shardBackup(...a); };
L.shardRestore = function (...a) { return L.ctx.shardRestore(...a); };
L.load = function (...a) { return L.ctx.load(...a); };
L.save = function (...a) { return L.ctx.save(...a); };
L.getField = function (...a) { return L.ctx.getField(...a); };
L.saveFields = function (...a) { return L.ctx.saveFields(...a); };
L.saveRows = function (...a) { return L.ctx.saveRows(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc1553,__fsc1554];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
