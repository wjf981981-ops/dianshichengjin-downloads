'use strict';
/* split-deep: 原 db.js 第1240-1845行逐字切分 (分片备份/载入/保存/增量保存)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc1430(L){
L.dir=(L.__up.path.join(L.__up.backupDir, '分片'));
L.__up.fs.mkdirSync(L.dir, { recursive: true });
L.BUCKETS=(64);
L.manifest=({ storeKey: L.key, at: new Date().toISOString(), buckets: L.BUCKETS, shards: [] });
L.written=(0);L.skipped=(0);L.bytes=(0);
for (L.field of Object.keys(L.__up.ctx.BIG_FIELDS)) {
        const table = L.__up.ctx.BIG_FIELDS[L.field];
        const rows = L.__up.ctx.db.prepare('SELECT id,hash FROM ' + table + " WHERE store_key=? AND id<>'' ORDER BY id").all(L.key); // 哨兵会员不进分片
        const buckets = Array.from({ length: L.BUCKETS }, () => []);
        for (L.r of rows) buckets[L.__up.bucketOf(L.r.id, L.BUCKETS)].push(L.r);
        for (L.b=(0); L.b < L.BUCKETS; L.b++) {
          const shard = L.field + '-' + L.b;
          const bh = L.__up.sha256(Buffer.from(buckets[L.b].map(r => r.id + ':' + r.hash).join('\n'), 'utf8'));
          L.manifest.shards.push({ shard, field:L.field, bucket: L.b, hash: bh, rows: buckets[L.b].length });
          const prev = L.__up.ctx.db.prepare('SELECT hash FROM big_shards WHERE store_key=? AND shard=?').get(L.key, shard);
          const file = L.__up.path.join(L.dir, shard + '.jsonl.gz');
          if (prev && prev.hash === bh && L.__up.fs.existsSync(file)) {
            if (!L.__up.isEncryptedBackup(file)) L.__up.encryptBackupFile(file); // 旧明文分片就地加密
            L.skipped++; continue;
          }
          const ids = buckets[L.b].map(r => r.id);
          const jsonById = {};
          for (L.i=(0); L.i < ids.length; L.i += 500) {
            const chunk = ids.slice(L.i, L.i + 500);
            const ph = chunk.map(() => '?').join(',');
            for (L.r of L.__up.ctx.db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(L.key, ...chunk)) jsonById[L.r.id] = L.r.json;
          }
          const body = ids.map(id => jsonById[id] || '').filter(Boolean).join('\n');
          const gz = L.__up.zlib.gzipSync(Buffer.from(body, 'utf8'), { level: 6 });
          const shardTmp = file + '.tmp-' + process.pid + '-' + Date.now();
          L.__up.fs.writeFileSync(shardTmp, gz);
          L.__up.fs.renameSync(shardTmp, file);
          L.__up.encryptBackupFile(file); // 分片含会员/账单, 与整库备份同等加密
          L.__up.ctx.db.prepare('INSERT INTO big_shards(store_key,shard,hash,rows,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(store_key,shard) DO UPDATE SET hash=excluded.hash,rows=excluded.rows,updated_at=excluded.updated_at')
            .run(L.key, shard, bh, buckets[L.b].length, Date.now());
          L.written++; L.bytes += gz.length;
        }
      }
L.mf=(L.__up.path.join(L.dir, 'manifest.json'));
L.__up.fs.writeFileSync(L.mf + '.tmp', JSON.stringify(L.manifest, null, 1), 'utf8');
L.__up.fs.renameSync(L.mf + '.tmp', L.mf);
return {__r:1,v:({ ok: true, dir:L.dir, written:L.written, skipped:L.skipped, bytes:L.bytes, shards: L.manifest.shards.length })}
}
function __fsc1435(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1439(L){
try{var __fshs1432=[__fsc1430],__fso1431=null;for(var __fsi1433=0;__fsi1433<__fshs1432.length;__fsi1433++){__fso1431=__fshs1432[__fsi1433](L);if(__fso1431)break}if(__fso1431){if(__fso1431.__r)return __fso1431;}}catch(__fse1434){L.e=__fse1434;var __fshs1437=[__fsc1435],__fso1436=null;for(var __fsi1438=0;__fsi1438<__fshs1437.length;__fsi1438++){__fso1436=__fshs1437[__fsi1438](L);if(__fso1436)break}if(__fso1436){if(__fso1436.__r)return __fso1436;}}
}
function __fsd1429(Lup,__this,__args,key){var L={__up:Lup,__this:__this,__args:__args};L.key=key;var __hs=[__fsc1439];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
async function __fsc1441(L){
if (!L.sh || !L.parsed[L.sh.field] || !Number.isInteger(L.sh.bucket) ||
            L.sh.bucket < 0 || L.sh.bucket >= L.BUCKETS || L.sh.shard !== L.sh.field + '-' + L.sh.bucket ||
            !L.expected.has(L.sh.shard) || L.seenShard.has(L.sh.shard))
          return {__r:1,v:({ ok: false, error: 'shard_manifest_entry_invalid:' + (L.sh && L.sh.shard) })}
L.seenShard.add(L.sh.shard);
}
async function __fsc1442(L){
if (!Number.isInteger(L.sh.rows) || L.sh.rows < 0 || !/^[0-9a-f]{64}$/.test(String(L.sh.hash || '')))
          return {__r:1,v:({ ok: false, error: 'shard_manifest_rows_hash_invalid:' + L.sh.shard })}
L.file=(L.__up.path.join(L.dir, L.sh.shard + '.jsonl.gz'));
if (!L.__up.fs.existsSync(L.file)) return {__r:1,v:({ ok: false, error: 'shard_missing:' + L.sh.shard })}
L.body=L.body;
try {
          const _decS = L.__up.decryptBackupToTemp(L.file); // 加密分片透明解密, 旧明文原样
          try { L.body = L.__up.zlib.gunzipSync(L.__up.fs.readFileSync(_decS.file)).toString('utf8'); }
          finally { if (_decS.temp) try { L.__up.fs.unlinkSync(_decS.file); } catch (e) {} }
        }
        catch (e) { return {__r:1,v:({ ok: false, error: 'shard_corrupt:' + L.sh.shard })} }
L.lines=(L.body ? L.body.split('\n').filter(Boolean) : []);
if (L.lines.length !== L.sh.rows)
          return {__r:1,v:({ ok: false, error: 'shard_rows_mismatch:' + L.sh.shard + ' manifest=' + L.sh.rows + ' file=' + L.lines.length })}
L.entries=([]);
}
async function __fsc1443(L){
for (L.line of L.lines) {
          let row;
          try { row = JSON.parse(L.line); }
          catch (e) { return {__r:1,v:({ ok: false, error: 'shard_row_json_invalid:' + L.sh.shard })} }
          if (!row || typeof row !== 'object' || row.id == null)
            return {__r:1,v:({ ok: false, error: 'shard_row_id_missing:' + L.sh.shard })}
          const id = String(row.id);
          if (L.seenId[L.sh.field].has(id))
            return {__r:1,v:({ ok: false, error: 'shard_row_duplicate:' + L.sh.field + ':' + id })}
          if (L.__up.bucketOf(id, L.BUCKETS) !== L.sh.bucket)
            return {__r:1,v:({ ok: false, error: 'shard_row_wrong_bucket:' + L.sh.shard + ':' + id })}
          L.seenId[L.sh.field].add(id);
          L.entries.push({ id, row, lineHash: L.__up.sha256(Buffer.from(L.line, 'utf8')) });
        }
L.entries.sort((x, y) => x.id < y.id ? -1 : x.id > y.id ? 1 : 0);
L.bh=(L.__up.sha256(Buffer.from(L.entries.map(e => e.id + ':' + e.lineHash).join('\n'), 'utf8')));
if (L.bh !== L.sh.hash)
          return {__r:1,v:({ ok: false, error: 'shard_hash_mismatch:' + L.sh.shard })}
for (L.e of L.entries) L.parsed[L.sh.field].push(L.e.row);
}
async function __fsc1447(L){
L.dir=(L.__up.path.join(L.__up.backupDir, '分片'));
L.manifest=L.manifest;
try { L.manifest = JSON.parse(L.__up.fs.readFileSync(L.__up.path.join(L.dir, 'manifest.json'), 'utf8')); }
      catch (e) { return {__r:1,v:({ ok: false, error: 'shard_manifest_unreadable:' + String((e && e.message) || e) })} }
if (!L.manifest || typeof L.manifest !== 'object' || !Array.isArray(L.manifest.shards))
        return {__r:1,v:({ ok: false, error: 'shard_manifest_invalid' })}
if (L.manifest.storeKey !== L.key)
        return {__r:1,v:({ ok: false, error: 'shard_storekey_mismatch: manifest=' + L.manifest.storeKey + ' key=' + L.key })}
L.BUCKETS=(L.manifest.buckets);
if (!Number.isInteger(L.BUCKETS) || L.BUCKETS < 1 || L.BUCKETS > 1024)
        return {__r:1,v:({ ok: false, error: 'shard_manifest_buckets_invalid' })}
L.expected=(new Set());
for (L.field of Object.keys(L.__up.ctx.BIG_FIELDS))
        for (L.b=(0); L.b < L.BUCKETS; L.b++) L.expected.add(L.field + '-' + L.b);
}
async function __fsc1448(L){
if (L.manifest.shards.length !== L.expected.size)
        return {__r:1,v:({ ok: false, error: 'shard_manifest_incomplete: manifest=' +
          L.manifest.shards.length + ' expected=' + L.expected.size })}
L.parsed=({ members: [], bills: [], memberLedger: [] });
L.seenShard=(new Set());L.seenId=({ members: new Set(), bills: new Set(), memberLedger: new Set() });
for(L.sh of L.manifest.shards){var __fshs1445=[__fsc1441,__fsc1442,__fsc1443],__fso1444=null;for(var __fsi1446=0;__fsi1446<__fshs1445.length;__fsi1446++){__fso1444=await __fshs1445[__fsi1446](L);if(__fso1444)break}if(__fso1444){if(__fso1444.__r)return __fso1444;if(__fso1444.__b)break;if(__fso1444.__c)continue;}}
L._sts=(Date.now());L.safetyFile=('');
do { L.safetyFile = L.__up.path.join(L.__up.backupDir, '恢复前-' + L._sts + '.db'); L._sts++; }
      while (L.__up.fs.existsSync(L.safetyFile));
}
async function __fsc1449(L){
try { await L.__up.ctx.db.backup(L.safetyFile); L.__up.encryptBackupFile(L.safetyFile); L.__up.writeBackupChecksum(L.safetyFile); }
      catch (e) { try { L.__up.fs.unlinkSync(L.safetyFile); } catch (_) {}
        return {__r:1,v:({ ok: false, error: 'shard_safety_backup_failed:' + String((e && e.message) || e) })} }
L.stats=L.stats;
try {
        const txShard = L.__up.writeTx(() => {
          L.stats = L.__up.indexBig(L.key, L.parsed, false);
          /* 分片恢复少会员根源: 只回 big 表不回 state_fields, 非大数据模式 load 读 state_fields 旧值。
             三表同步回 state_fields(超大表 load 走 big 表, 不写整字段防爆), rev 递增防旧窗口覆盖。 */
          for (L.field of Object.keys(L.__up.ctx.BIG_FIELDS)) {
            if (L.parsed[L.field].length <= L.__up.ctx.BIG_LIMIT[L.field]) {
              const json = JSON.stringify(L.parsed[L.field]);
              L.__up.ctx.upField.run(L.key, L.field, json, L.__up.sha256(Buffer.from(json, 'utf8')));
            }
          }
          const metaS = L.__up.ctx.qMeta.get(L.key);
          L.__up.ctx.upMeta.run(L.key, ((metaS && metaS.rev) || 0) + 1, 'shard-restore', Date.now());
        });
        txShard();
      } catch (e) { L.__up.ctx._bigRowCache = {}; throw e; }
L.memNow=(L.__up.bigCount(L.key, 'big_members'));
if (L.memNow !== L.parsed.members.length)
        return {__r:1,v:({ ok: false, error: 'shard_restore_count_mismatch: members manifest=' +
          L.parsed.members.length + ' db=' + L.memNow, safetyFile:L.safetyFile })}
return {__r:1,v:({ ok: true, safetyFile:L.safetyFile,
        counts: { members: L.parsed.members.length, bills: L.parsed.bills.length, ledger: L.parsed.memberLedger.length }, stats:L.stats })}
}
async function __fsc1454(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
async function __fsc1458(L){
try{var __fshs1451=[__fsc1447,__fsc1448,__fsc1449],__fso1450=null;for(var __fsi1452=0;__fsi1452<__fshs1451.length;__fsi1452++){__fso1450=await __fshs1451[__fsi1452](L);if(__fso1450)break}if(__fso1450){if(__fso1450.__r)return __fso1450;}}catch(__fse1453){L.e=__fse1453;var __fshs1456=[__fsc1454],__fso1455=null;for(var __fsi1457=0;__fsi1457<__fshs1456.length;__fsi1457++){__fso1455=await __fshs1456[__fsi1457](L);if(__fso1455)break}if(__fso1455){if(__fso1455.__r)return __fso1455;}}
}
async function __fsd1440(Lup,__this,__args,key){var L={__up:Lup,__this:__this,__args:__args};L.key=key;var __hs=[__fsc1458];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1460(L){
L.meta=(L.__up.ctx.qMeta.get(L.key));
if (!L.meta) {
        const kv = L.__up.ctx.qKv.get(L.key);
        return {__r:1,v:({ ok: true, payload: kv ? kv.v : null, rev: 0, writer: '' })}
      }
try {
        const kvRow = L.__up.ctx.db.prepare('SELECT v, updated_at FROM kv WHERE k=?').get(L.key);
        const metaRow = L.__up.ctx.db.prepare('SELECT updated_at FROM state_meta WHERE store_key=?').get(L.key);
        if (kvRow && kvRow.updated_at && metaRow && kvRow.updated_at > (metaRow.updated_at || 0))
          return {__r:1,v:({ ok: true, payload: kvRow.v, rev: 0, writer: '' })}
      } catch (e) {}
L.counts=({ members: L.__up.bigCount(L.key, 'big_members'), bills: L.__up.bigCount(L.key, 'big_bills'), memberLedger: L.__up.bigCount(L.key, 'big_ledger') });
L.isBig=(Object.keys(L.__up.ctx.BIG_FIELDS).some(f => L.counts[f] > L.__up.ctx.BIG_LIMIT[f]));
L.obj=({});
L.corruptFields=([]);
L.fieldRows=(L.isBig
        ? L.__up.ctx.db.prepare("SELECT field,json FROM state_fields WHERE store_key=? AND field NOT IN ('members','bills','memberLedger')").all(L.key)
        : L.__up.ctx.qFields.all(L.key));
for (L.r of L.fieldRows) {
        /* T577 坏字段不静默消失: 收集并明示拒绝, 界面不得拿残缺状态继续营业/保存固化删除 */
        try { L.obj[L.r.field] = JSON.parse(L.r.json); } catch (e) { L.corruptFields.push(L.r.field); }
      }
if (L.isBig) {
        const parseBig = (rows, field) => rows.map(r => {
          try { return JSON.parse(r.json); } catch (e) { L.corruptFields.push(field); return null; }
        }).filter(x => x != null);
        L.obj.members = parseBig(L.__up.ctx.db.prepare("SELECT json FROM big_members WHERE store_key=? AND id<>'' ORDER BY total_spent DESC, id DESC LIMIT ?").all(L.key, L.__up.ctx.BIG_CACHE.members), 'members');
        L.obj.bills = parseBig(L.__up.ctx.db.prepare('SELECT json FROM big_bills WHERE store_key=? ORDER BY ts DESC, id DESC LIMIT ?').all(L.key, L.__up.ctx.BIG_CACHE.bills), 'bills');
        L.obj.memberLedger = parseBig(L.__up.ctx.db.prepare('SELECT json FROM big_ledger WHERE store_key=? ORDER BY ts DESC, id DESC LIMIT ?').all(L.key, L.__up.ctx.BIG_CACHE.memberLedger), 'memberLedger');
        L.obj._bigData = { truncated: true, totals: L.counts,
          archiveBills: L.__up.bigCount(L.key, 'big_archive_bills'), archiveLedger: L.__up.bigCount(L.key, 'big_archive_ledger'),
          cached: { members: L.obj.members.length, bills: L.obj.bills.length, memberLedger: L.obj.memberLedger.length } };
      }
}
function __fsc1461(L){
for (const f of Object.keys(L.__up.ctx.BIG_FIELDS)) {
        if (L.obj[f] && !Array.isArray(L.obj[f]) && L.obj[f]._bigField) {
          const order = f === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
          const excl = f === 'members' ? " AND id<>''" : '';
          L.obj[f] = L.__up.ctx.db.prepare('SELECT json FROM ' + L.__up.ctx.BIG_FIELDS[f] +
            ' WHERE store_key=?' + excl + ' ORDER BY ' + order).all(L.key)
            .map(r => { try { return JSON.parse(r.json); } catch (e) { L.corruptFields.push(f); return null; } })
            .filter(x => x != null);
        }
      }
L.__up.applyDeletedMembers(L.key, L.obj);
if (L.corruptFields.length) {
        const uniq = [...new Set(L.corruptFields)];
        return {__r:1,v:({ ok: false, error: 'field_corrupt:' + uniq.join(',') +
            ' 数据库字段损坏，已停止用残缺数据营业，请恢复备份或联系维护',
          corruptFields: uniq, payload: JSON.stringify(L.obj), rev: L.meta.rev || 0, writer: L.meta.writer || '' })}
      }
return {__r:1,v:({ ok: true, payload: JSON.stringify(L.obj), rev: L.meta.rev || 0, writer: L.meta.writer || '' })}
}
function __fsc1466(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc1470(L){
try{var __fshs1463=[__fsc1460,__fsc1461],__fso1462=null;for(var __fsi1464=0;__fsi1464<__fshs1463.length;__fsi1464++){__fso1462=__fshs1463[__fsi1464](L);if(__fso1462)break}if(__fso1462){if(__fso1462.__r)return __fso1462;}}catch(__fse1465){L.e=__fse1465;var __fshs1468=[__fsc1466],__fso1467=null;for(var __fsi1469=0;__fsi1469<__fshs1468.length;__fsi1469++){__fso1467=__fshs1468[__fsi1469](L);if(__fso1467)break}if(__fso1467){if(__fso1467.__r)return __fso1467;}}
}
function __fsd1459(Lup,__this,__args,key){var L={__up:Lup,__this:__this,__args:__args};L.key=key;var __hs=[__fsc1470];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1472(L){
if (!L.o || L.o.memberId == null || L.o.memberId === '' || L.known[String(L.o.memberId)]) return {__c:1}
if (!L.missing[String(L.o.memberId)] && L.qMem.get(L.key, String(L.o.memberId))) { L.known[String(L.o.memberId)] = 1; return {__c:1} }
if (L.stateMemberIds === null) { // 旧库会员只在 state_fields 未索引时兜底核对
              L.stateMemberIds = {};
              try {
                const r = L.__up.ctx.db.prepare("SELECT json FROM state_fields WHERE store_key=? AND field='members'").get(L.key);
                const arr = r ? JSON.parse(r.json) : [];
                if (Array.isArray(arr)) for (L.m of arr) if (L.m && L.m.id != null) L.stateMemberIds[String(L.m.id)] = 1;
              } catch (e) {}
            }
}
function __fsc1473(L){
if (L.stateMemberIds[String(L.o.memberId)]) { L.known[String(L.o.memberId)] = 1; return {__c:1} }
L.firstMissing=(!L.missing[String(L.o.memberId)]);
L.missing[String(L.o.memberId)] = 1;
if (L.force) { if (L.firstMissing) L.warnings.push(L.field + '[' + L.o.id + '] 会员不存在(' + L.o.memberId + ')，已断开关联保留账目'); L.o.memberId = ''; L.o.memberDeleted = true; }
            else if (L.firstMissing) L._val.issues.push(L.field + '[' + L.o.id + '] 会员不存在:' + L.o.memberId);
}
function __fsc1477(L){
if (!Array.isArray(L.parsed[L.field])) return {__c:1}
for(L.o of L.parsed[L.field]){var __fshs1475=[__fsc1472,__fsc1473],__fso1474=null;for(var __fsi1476=0;__fsi1476<__fshs1475.length;__fsi1476++){__fso1474=__fshs1475[__fsi1476](L);if(__fso1474)break}if(__fso1474){if(__fso1474.__r)return __fso1474;if(__fso1474.__b)break;if(__fso1474.__c)continue;}}
}
function __fsc1483(L){
for (L.field of Object.keys(L.__up.parsed)) {
          L.__up.seen[L.field] = 1;
          if (L.__up.preserveCorrupt[L.field]) continue;
          /* 大数据截断缓存不覆盖 state_fields 全量兜底, 全量在行级表 */
          if (L.__up.__up.ctx.BIG_FIELDS[L.field] && L.__up.truncated[L.field] && Array.isArray(L.__up.parsed[L.field])) continue;
          /* T708/T709 超限大字段只存标记, 全量走行级表增量(indexBig 缓存比对);
             省掉整字段 stringify+sha256+整写落库。newFieldHash 留空 =>
             changedFields 恒 true, indexBig 每存必比对, 只写变更行。 */
          if (L.__up.__up.ctx.BIG_FIELDS[L.field] && Array.isArray(L.__up.parsed[L.field]) &&
              L.__up.parsed[L.field].length > L.__up.__up.ctx.BIG_LIMIT[L.field]) {
            if (!String(L.__up.oldHash[L.field] || '').startsWith('big:')) {
              L.__up.__up.ctx.upField.run(L.__up.key, L.field,
                JSON.stringify({ _bigField: 1, field:L.field, count: L.__up.parsed[L.field].length }),
                'big:' + L.__up.parsed[L.field].length);
              L.__up.changed++;
            }
            continue;
          }
          const json = JSON.stringify(L.__up.parsed[L.field]);
          if (json === undefined) continue;
          const h = L.__up.__up.sha256(Buffer.from(json, 'utf8'));
          L.__up.newFieldHash[L.field] = h;
          if (L.__up.oldHash[L.field] !== h) { L.__up.__up.ctx.upField.run(L.__up.key, L.field, json, h); L.__up.changed++; }
        }
}
function __fsc1484(L){
for (L.field of Object.keys(L.__up.parsed)) L.__up.fieldSchema[L.field] = L.__up.__up.SCHEMA_VERSION;
for (L.field of Object.keys(L.__up.oldHash)) {
          if (L.__up.seen[L.field]) continue;
          if (L.__up.replaceAll || L.__up.deletedFields.includes(L.field)) {
            L.__up.__up.ctx.delField.run(L.__up.key, L.field); delete L.__up.fieldSchema[L.field]; L.__up.changed++;
          }
          // 其余没带的字段全部保留(T631), 不静默删
        }
for (L.field of L.__up.deletedFields)
          if (!L.__up.seen[L.field] && !(L.field in L.__up.oldHash)) delete L.__up.fieldSchema[L.field];
L.__up.__up.ctx.upKv.run(L.__up.key + ':field_schema', JSON.stringify(L.__up.fieldSchema), Date.now());
L.__up.__up.ctx.db.prepare('DELETE FROM kv WHERE k=?').run(L.__up.key);
L.__up.__up.ctx.upMeta.run(L.__up.key, L.__up.newRev, L.__up.writer || L.__up.parsed._writer || '', Date.now());
L.changedFields=({});
for (L.f of Object.keys(L.__up.__up.ctx.BIG_FIELDS)) {
          if (Array.isArray(L.__up.parsed[L.f]))
            L.changedFields[L.f] = L.__up.newFieldHash[L.f] !== undefined
              ? L.__up.oldHash[L.f] !== L.__up.newFieldHash[L.f] : true;
        }
L.__up.big = L.__up.__up.indexBig(L.__up.key, L.__up.parsed, L.__up.truncated, L.changedFields);
}
function __fsd1482(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc1483,__fsc1484];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp1481(L){return (()=>__fsd1482(L,L.__this,L.__args))}
function __fsc1485(L){
if (typeof L.payload !== 'string' || L.payload.length > 512 * 1024 * 1024) {
        return {__r:1,v:({ ok: false, error: 'payload invalid' })}
      }
L.parsed=L.parsed;
try { L.parsed = JSON.parse(L.payload); } catch (e) { return {__r:1,v:({ ok: false, error: 'payload not json' })} }
if (!L.parsed || typeof L.parsed !== 'object' || Array.isArray(L.parsed))
        return {__r:1,v:({ ok: false, error: 'payload_not_object' })}
L._typeIssues=(L.__up.validateFieldTypes(L.parsed));
if (L._typeIssues.length)
        return {__r:1,v:({ ok: false, error: 'field_type_invalid: ' + L._typeIssues.slice(0, 5).join('；') +
          '，已拒绝保存，数据未改动', issues: L._typeIssues })}
if (L.__up.ctx.corruptBlock && !L.force)
        return {__r:1,v:({ ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账，请先恢复备份或导入备份文件' })}
L.incomingSchema=(+L.parsed._schemaVersion || 1);
if (L.incomingSchema > L.__up.SCHEMA_VERSION)
        return {__r:1,v:({ ok: false, error: 'schema_too_new: 数据版本 ' + L.incomingSchema + ' 高于本程序支持的 ' + L.__up.SCHEMA_VERSION + '，请升级软件' })}
L.parsed._schemaVersion = L.__up.SCHEMA_VERSION;
L.meta=(L.__up.ctx.qMeta.get(L.key));
}
function __fsc1486(L){
if (L.meta && !L.force && (L.meta.rev || 0) !== (L.expectedRev || 0)) {
        return {__r:1,v:({ ok: false, conflict: true, rev: L.meta.rev || 0,
          error: 'save_conflict: 数据已被其他窗口更新(rev ' + (L.meta.rev || 0) + ')，本窗口基于旧版本(rev ' + (L.expectedRev || 0) + ')，已拒绝覆盖，请刷新后重试' })}
      }
L.__up.scrubLogsInState(L.parsed);
L.__up.ctx._imgRejected = 0;
if (L.payload.indexOf('data:image/') >= 0 || L.payload.indexOf('"kdsPin"') >= 0)
        L.parsed = L.__up.extractImages(L.parsed);
L._val=(L.__up.validateBigArrays(L.parsed, !!L.force));
L.warnings=(L._val.warnings);
L.__up.applyDeletedMembers(L.key, L.parsed);
L.known=({});L.missing=({});
}
function __fsc1487(L){
if (Array.isArray(L.parsed.members)) for (L.m of L.parsed.members) if (L.m && L.m.id != null) L.known[String(L.m.id)] = 1;
L.qMem=(L.__up.ctx.db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?'));
L.stateMemberIds=(null);
for(L.field of ['bills', 'memberLedger']){var __fshs1479=[__fsc1477],__fso1478=null;for(var __fsi1480=0;__fsi1480<__fshs1479.length;__fsi1480++){__fso1478=__fshs1479[__fsi1480](L);if(__fso1478)break}if(__fso1478){if(__fso1478.__r)return __fso1478;if(__fso1478.__b)break;if(__fso1478.__c)continue;}}
if (L._val.issues.length)
        return {__r:1,v:({ ok: false, error: 'invalid_data: ' + L._val.issues.slice(0, 5).join('；') +
          (L._val.issues.length > 5 ? ' 等' + L._val.issues.length + '处' : '') + '，已拒绝保存，数据未改动',
          issues: L._val.issues, warnings:L.warnings })}
}
function __fsc1488(L){
if (Array.isArray(L.parsed.bills)) L.__up.dedupeBillsArr(L.parsed.bills);
L.newRev=(L.meta ? Math.max(+L.parsed._rev || 0, (L.meta.rev || 0) + 1)
        : (L.parsed._rev != null ? +L.parsed._rev || 1 : 1));
L.parsed._rev = L.newRev;
L.oldHash=({});
for (L.r of L.__up.ctx.qHashes.all(L.key)) L.oldHash[L.r.field] = L.r.hash;
L.seen=({});
L.newFieldHash=({});
L.changed=(0);
L.fieldSchema=({});
try { const fr = L.__up.ctx.qKv.get(L.key + ':field_schema'); if (fr) L.fieldSchema = JSON.parse(fr.v) || {}; } catch (e) {}
L.truncated=({});
}
