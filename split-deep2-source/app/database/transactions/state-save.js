'use strict';
/* split-deep: 原 db.js 第1240-1845行逐字切分 (分片备份/载入/保存/增量保存)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { SCHEMA_VERSION, backupDir, fs, path, sha256, zlib } = ctx;
const applyDeletedMembers = (...a) => ctx.applyDeletedMembers(...a);
const archiveCutoff = (...a) => ctx.archiveCutoff(...a);
const bigCount = (...a) => ctx.bigCount(...a);
const bigMemberId = (...a) => ctx.bigMemberId(...a);
const bucketOf = (...a) => ctx.bucketOf(...a);
const decryptBackupToTemp = (...a) => ctx.decryptBackupToTemp(...a);
const dedupeBillsArr = (...a) => ctx.dedupeBillsArr(...a);
const deletedMembers = (...a) => ctx.deletedMembers(...a);
const encryptBackupFile = (...a) => ctx.encryptBackupFile(...a);
const ensureSentinel = (...a) => ctx.ensureSentinel(...a);
const extractImages = (...a) => ctx.extractImages(...a);
const indexBig = (...a) => ctx.indexBig(...a);
const isEncryptedBackup = (...a) => ctx.isEncryptedBackup(...a);
const rowTs = (...a) => ctx.rowTs(...a);
const scrubLogsInState = (...a) => ctx.scrubLogsInState(...a);
const validateBigArrays = (...a) => ctx.validateBigArrays(...a);
const validateFieldTypes = (...a) => ctx.validateFieldTypes(...a);
const writeBackupChecksum = (...a) => ctx.writeBackupChecksum(...a);
const writeTx = (...a) => ctx.writeTx(...a);
  function shardBackup(key) {
    try {
      const dir = path.join(backupDir, '分片');
      fs.mkdirSync(dir, { recursive: true });
      const BUCKETS = 64;
      const manifest = { storeKey: key, at: new Date().toISOString(), buckets: BUCKETS, shards: [] };
      let written = 0, skipped = 0, bytes = 0;
      for (const field of Object.keys(ctx.BIG_FIELDS)) {
        const table = ctx.BIG_FIELDS[field];
        const rows = ctx.db.prepare('SELECT id,hash FROM ' + table + " WHERE store_key=? AND id<>'' ORDER BY id").all(key); // 哨兵会员不进分片
        const buckets = Array.from({ length: BUCKETS }, () => []);
        for (const r of rows) buckets[bucketOf(r.id, BUCKETS)].push(r);
        for (let b = 0; b < BUCKETS; b++) {
          const shard = field + '-' + b;
          const bh = sha256(Buffer.from(buckets[b].map(r => r.id + ':' + r.hash).join('\n'), 'utf8'));
          manifest.shards.push({ shard, field, bucket: b, hash: bh, rows: buckets[b].length });
          const prev = ctx.db.prepare('SELECT hash FROM big_shards WHERE store_key=? AND shard=?').get(key, shard);
          const file = path.join(dir, shard + '.jsonl.gz');
          if (prev && prev.hash === bh && fs.existsSync(file)) {
            if (!isEncryptedBackup(file)) encryptBackupFile(file); // 旧明文分片就地加密
            skipped++; continue;
          }
          const ids = buckets[b].map(r => r.id);
          const jsonById = {};
          for (let i = 0; i < ids.length; i += 500) {
            const chunk = ids.slice(i, i + 500);
            const ph = chunk.map(() => '?').join(',');
            for (const r of ctx.db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(key, ...chunk)) jsonById[r.id] = r.json;
          }
          const body = ids.map(id => jsonById[id] || '').filter(Boolean).join('\n');
          const gz = zlib.gzipSync(Buffer.from(body, 'utf8'), { level: 6 });
          const shardTmp = file + '.tmp-' + process.pid + '-' + Date.now();
          fs.writeFileSync(shardTmp, gz);
          fs.renameSync(shardTmp, file);
          encryptBackupFile(file); // 分片含会员/账单, 与整库备份同等加密
          ctx.db.prepare('INSERT INTO big_shards(store_key,shard,hash,rows,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(store_key,shard) DO UPDATE SET hash=excluded.hash,rows=excluded.rows,updated_at=excluded.updated_at')
            .run(key, shard, bh, buckets[b].length, Date.now());
          written++; bytes += gz.length;
        }
      }
      // manifest 原子写: 中途崩溃不留半截 manifest 误导恢复
      const mf = path.join(dir, 'manifest.json');
      fs.writeFileSync(mf + '.tmp', JSON.stringify(manifest, null, 1), 'utf8');
      fs.renameSync(mf + '.tmp', mf);
      return { ok: true, dir, written, skipped, bytes, shards: manifest.shards.length };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* 分片恢复(91): 先全量校验再动现有数据——manifest 完整性(每表每桶恰一片、
     storeKey 对得上)、分片文件存在、行数、逐片桶哈希、行 id 归属桶/不重复,
     任一不一致整单中止报错, 绝不按残缺数据 indexBig 删除现有记录。
     校验全过后先备份当前库(恢复前-<时间>.db, 失败中止), 才执行恢复。 */
  async function shardRestore(key) {
    try {
      const dir = path.join(backupDir, '分片');
      let manifest;
      try { manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')); }
      catch (e) { return { ok: false, error: 'shard_manifest_unreadable:' + String((e && e.message) || e) }; }
      if (!manifest || typeof manifest !== 'object' || !Array.isArray(manifest.shards))
        return { ok: false, error: 'shard_manifest_invalid' };
      if (manifest.storeKey !== key)
        return { ok: false, error: 'shard_storekey_mismatch: manifest=' + manifest.storeKey + ' key=' + key };
      const BUCKETS = manifest.buckets;
      if (!Number.isInteger(BUCKETS) || BUCKETS < 1 || BUCKETS > 1024)
        return { ok: false, error: 'shard_manifest_buckets_invalid' };
      const expected = new Set();
      for (const field of Object.keys(ctx.BIG_FIELDS))
        for (let b = 0; b < BUCKETS; b++) expected.add(field + '-' + b);
      if (manifest.shards.length !== expected.size)
        return { ok: false, error: 'shard_manifest_incomplete: manifest=' +
          manifest.shards.length + ' expected=' + expected.size };
      const parsed = { members: [], bills: [], memberLedger: [] };
      const seenShard = new Set(), seenId = { members: new Set(), bills: new Set(), memberLedger: new Set() };
      for (const sh of manifest.shards) {
        if (!sh || !parsed[sh.field] || !Number.isInteger(sh.bucket) ||
            sh.bucket < 0 || sh.bucket >= BUCKETS || sh.shard !== sh.field + '-' + sh.bucket ||
            !expected.has(sh.shard) || seenShard.has(sh.shard))
          return { ok: false, error: 'shard_manifest_entry_invalid:' + (sh && sh.shard) };
        seenShard.add(sh.shard);
        if (!Number.isInteger(sh.rows) || sh.rows < 0 || !/^[0-9a-f]{64}$/.test(String(sh.hash || '')))
          return { ok: false, error: 'shard_manifest_rows_hash_invalid:' + sh.shard };
        const file = path.join(dir, sh.shard + '.jsonl.gz');
        if (!fs.existsSync(file)) return { ok: false, error: 'shard_missing:' + sh.shard };
        let body;
        try {
          const _decS = decryptBackupToTemp(file); // 加密分片透明解密, 旧明文原样
          try { body = zlib.gunzipSync(fs.readFileSync(_decS.file)).toString('utf8'); }
          finally { if (_decS.temp) try { fs.unlinkSync(_decS.file); } catch (e) {} }
        }
        catch (e) { return { ok: false, error: 'shard_corrupt:' + sh.shard }; }
        const lines = body ? body.split('\n').filter(Boolean) : [];
        if (lines.length !== sh.rows)
          return { ok: false, error: 'shard_rows_mismatch:' + sh.shard + ' manifest=' + sh.rows + ' file=' + lines.length };
        const entries = [];
        for (const line of lines) {
          let row;
          try { row = JSON.parse(line); }
          catch (e) { return { ok: false, error: 'shard_row_json_invalid:' + sh.shard }; }
          if (!row || typeof row !== 'object' || row.id == null)
            return { ok: false, error: 'shard_row_id_missing:' + sh.shard };
          const id = String(row.id);
          if (seenId[sh.field].has(id))
            return { ok: false, error: 'shard_row_duplicate:' + sh.field + ':' + id };
          if (bucketOf(id, BUCKETS) !== sh.bucket)
            return { ok: false, error: 'shard_row_wrong_bucket:' + sh.shard + ':' + id };
          seenId[sh.field].add(id);
          entries.push({ id, row, lineHash: sha256(Buffer.from(line, 'utf8')) });
        }
        entries.sort((x, y) => x.id < y.id ? -1 : x.id > y.id ? 1 : 0);
        const bh = sha256(Buffer.from(entries.map(e => e.id + ':' + e.lineHash).join('\n'), 'utf8'));
        if (bh !== sh.hash)
          return { ok: false, error: 'shard_hash_mismatch:' + sh.shard };
        for (const e of entries) parsed[sh.field].push(e.row);
      }
      // 恢复前备份当前库, 备份失败中止不恢复
      let _sts = Date.now(), safetyFile = '';
      do { safetyFile = path.join(backupDir, '恢复前-' + _sts + '.db'); _sts++; }
      while (fs.existsSync(safetyFile));
      try { await ctx.db.backup(safetyFile); encryptBackupFile(safetyFile); writeBackupChecksum(safetyFile); }
      catch (e) { try { fs.unlinkSync(safetyFile); } catch (_) {}
        return { ok: false, error: 'shard_safety_backup_failed:' + String((e && e.message) || e) }; }
      /* 审计189横扫事务: big 索引与 state_fields 回写同一事务, 任一失败整单回滚
         (indexBig 内层 writeTx 可重入同事务); 回滚后行缓存可能超前, 清空重载。 */
      let stats;
      try {
        const txShard = writeTx(() => {
          stats = indexBig(key, parsed, false);
          /* 分片恢复少会员根源: 只回 big 表不回 state_fields, 非大数据模式 load 读 state_fields 旧值。
             三表同步回 state_fields(超大表 load 走 big 表, 不写整字段防爆), rev 递增防旧窗口覆盖。 */
          for (const field of Object.keys(ctx.BIG_FIELDS)) {
            if (parsed[field].length <= ctx.BIG_LIMIT[field]) {
              const json = JSON.stringify(parsed[field]);
              ctx.upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
            }
          }
          const metaS = ctx.qMeta.get(key);
          ctx.upMeta.run(key, ((metaS && metaS.rev) || 0) + 1, 'shard-restore', Date.now());
        });
        txShard();
      } catch (e) { ctx._bigRowCache = {}; throw e; }
      const memNow = bigCount(key, 'big_members');
      if (memNow !== parsed.members.length)
        return { ok: false, error: 'shard_restore_count_mismatch: members manifest=' +
          parsed.members.length + ' db=' + memNow, safetyFile };
      return { ok: true, safetyFile,
        counts: { members: parsed.members.length, bills: parsed.bills.length, ledger: parsed.memberLedger.length }, stats };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  function load(key) {
    try {
      const meta = ctx.qMeta.get(key);
      if (!meta) {
        const kv = ctx.qKv.get(key);
        return { ok: true, payload: kv ? kv.v : null, rev: 0, writer: '' };
      }
      /* 旧版类型切换 bug 可能同键 kv+state_fields 并存: 以更新时间新者为准自愈 */
      try {
        const kvRow = ctx.db.prepare('SELECT v, updated_at FROM kv WHERE k=?').get(key);
        const metaRow = ctx.db.prepare('SELECT updated_at FROM state_meta WHERE store_key=?').get(key);
        if (kvRow && kvRow.updated_at && metaRow && kvRow.updated_at > (metaRow.updated_at || 0))
          return { ok: true, payload: kvRow.v, rev: 0, writer: '' };
      } catch (e) {}
      const counts = { members: bigCount(key, 'big_members'), bills: bigCount(key, 'big_bills'), memberLedger: bigCount(key, 'big_ledger') };
      const isBig = Object.keys(ctx.BIG_FIELDS).some(f => counts[f] > ctx.BIG_LIMIT[f]);
      const obj = {};
      const corruptFields = [];
      const fieldRows = isBig
        ? ctx.db.prepare("SELECT field,json FROM state_fields WHERE store_key=? AND field NOT IN ('members','bills','memberLedger')").all(key)
        : ctx.qFields.all(key);
      for (const r of fieldRows) {
        /* T577 坏字段不静默消失: 收集并明示拒绝, 界面不得拿残缺状态继续营业/保存固化删除 */
        try { obj[r.field] = JSON.parse(r.json); } catch (e) { corruptFields.push(r.field); }
      }
      if (isBig) {
        const parseBig = (rows, field) => rows.map(r => {
          try { return JSON.parse(r.json); } catch (e) { corruptFields.push(field); return null; }
        }).filter(x => x != null);
        obj.members = parseBig(ctx.db.prepare("SELECT json FROM big_members WHERE store_key=? AND id<>'' ORDER BY total_spent DESC, id DESC LIMIT ?").all(key, ctx.BIG_CACHE.members), 'members');
        obj.bills = parseBig(ctx.db.prepare('SELECT json FROM big_bills WHERE store_key=? ORDER BY ts DESC, id DESC LIMIT ?').all(key, ctx.BIG_CACHE.bills), 'bills');
        obj.memberLedger = parseBig(ctx.db.prepare('SELECT json FROM big_ledger WHERE store_key=? ORDER BY ts DESC, id DESC LIMIT ?').all(key, ctx.BIG_CACHE.memberLedger), 'memberLedger');
        obj._bigData = { truncated: true, totals: counts,
          archiveBills: bigCount(key, 'big_archive_bills'), archiveLedger: bigCount(key, 'big_archive_ledger'),
          cached: { members: obj.members.length, bills: obj.bills.length, memberLedger: obj.memberLedger.length } };
      }
      /* T708/T709 state_fields 大字段标记: 行级表全量重建(数量已降到限内也一样) */
      for (const f of Object.keys(ctx.BIG_FIELDS)) {
        if (obj[f] && !Array.isArray(obj[f]) && obj[f]._bigField) {
          const order = f === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
          const excl = f === 'members' ? " AND id<>''" : '';
          obj[f] = ctx.db.prepare('SELECT json FROM ' + ctx.BIG_FIELDS[f] +
            ' WHERE store_key=?' + excl + ' ORDER BY ' + order).all(key)
            .map(r => { try { return JSON.parse(r.json); } catch (e) { corruptFields.push(f); return null; } })
            .filter(x => x != null);
        }
      }
      applyDeletedMembers(key, obj); // T591 墓碑会员 load 不出现
      if (corruptFields.length) {
        const uniq = [...new Set(corruptFields)];
        return { ok: false, error: 'field_corrupt:' + uniq.join(',') +
            ' 数据库字段损坏，已停止用残缺数据营业，请恢复备份或联系维护',
          corruptFields: uniq, payload: JSON.stringify(obj), rev: meta.rev || 0, writer: meta.writer || '' };
      }
      return { ok: true, payload: JSON.stringify(obj), rev: meta.rev || 0, writer: meta.writer || '' };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  function save(key, payload, expectedRev, writer, force) {
    try {
      if (typeof payload !== 'string' || payload.length > 512 * 1024 * 1024) {
        return { ok: false, error: 'payload invalid' };
      }
      let parsed;
      try { parsed = JSON.parse(payload); } catch (e) { return { ok: false, error: 'payload not json' }; }
      /* T686: 非对象 JSON(数组/null/数字/字符串)一律拒绝, 绝不整存清掉状态表。
         快照等数组数据走各自 localStorage, 不进主状态库。 */
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
        return { ok: false, error: 'payload_not_object' };
      /* T757 字段级类型校验: 类型错拒绝整存, 本机原数据不动 */
      const _typeIssues = validateFieldTypes(parsed);
      if (_typeIssues.length)
        return { ok: false, error: 'field_type_invalid: ' + _typeIssues.slice(0, 5).join('；') +
          '，已拒绝保存，数据未改动', issues: _typeIssues };
      /* T745: 损坏无备份禁营业; force(导入备份/恢复快照等显式恢复动作)放行并解除 */
      if (ctx.corruptBlock && !force)
        return { ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账，请先恢复备份或导入备份文件' };
      const incomingSchema = +parsed._schemaVersion || 1;
      if (incomingSchema > SCHEMA_VERSION)
        return { ok: false, error: 'schema_too_new: 数据版本 ' + incomingSchema + ' 高于本程序支持的 ' + SCHEMA_VERSION + '，请升级软件' };
      parsed._schemaVersion = SCHEMA_VERSION; // T747 落库盖版本戳
      const meta = ctx.qMeta.get(key);
      /* T581 严格 CAS: 同 writer 旧窗口(expectedRev 落后)同样拒绝, 不再覆盖新数据;
         force 是显式强制覆盖/导入才放行。rev 只进不退: 落库 rev 至少 meta.rev+1。 */
      if (meta && !force && (meta.rev || 0) !== (expectedRev || 0)) {
        return { ok: false, conflict: true, rev: meta.rev || 0,
          error: 'save_conflict: 数据已被其他窗口更新(rev ' + (meta.rev || 0) + ')，本窗口基于旧版本(rev ' + (expectedRev || 0) + ')，已拒绝覆盖，请刷新后重试' };
      }
      scrubLogsInState(parsed); // T665 日志落库前打码
      ctx._imgRejected = 0;
      /* T708 无图片 dataURL 且无 kdsPin 时跳过全状态递归遍历(10万账单省一整遍) */
      if (payload.indexOf('data:image/') >= 0 || payload.indexOf('"kdsPin"') >= 0)
        parsed = extractImages(parsed); // kdsPin 已在 extractImages 内剥
      /* T557/T562/T566/T589/T591 保存前校验归一: 坏金额/坏日期/孤儿会员账单拒绝整存(不落半套),
         force 导入则归一并 warnings 明示。 */
      const _val = validateBigArrays(parsed, !!force);
      const warnings = _val.warnings;
      applyDeletedMembers(key, parsed);
      {
        const known = {}, missing = {}; // T708 查无会员也缓存, 10万账单不逐单查库/刷警告
        if (Array.isArray(parsed.members)) for (const m of parsed.members) if (m && m.id != null) known[String(m.id)] = 1;
        const qMem = ctx.db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?');
        let stateMemberIds = null;
        for (const field of ['bills', 'memberLedger']) {
          if (!Array.isArray(parsed[field])) continue;
          for (const o of parsed[field]) {
            if (!o || o.memberId == null || o.memberId === '' || known[String(o.memberId)]) continue;
            if (!missing[String(o.memberId)] && qMem.get(key, String(o.memberId))) { known[String(o.memberId)] = 1; continue; }
            if (stateMemberIds === null) { // 旧库会员只在 state_fields 未索引时兜底核对
              stateMemberIds = {};
              try {
                const r = ctx.db.prepare("SELECT json FROM state_fields WHERE store_key=? AND field='members'").get(key);
                const arr = r ? JSON.parse(r.json) : [];
                if (Array.isArray(arr)) for (const m of arr) if (m && m.id != null) stateMemberIds[String(m.id)] = 1;
              } catch (e) {}
            }
            if (stateMemberIds[String(o.memberId)]) { known[String(o.memberId)] = 1; continue; }
            const firstMissing = !missing[String(o.memberId)];
            missing[String(o.memberId)] = 1;
            if (force) { if (firstMissing) warnings.push(field + '[' + o.id + '] 会员不存在(' + o.memberId + ')，已断开关联保留账目'); o.memberId = ''; o.memberDeleted = true; }
            else if (firstMissing) _val.issues.push(field + '[' + o.id + '] 会员不存在:' + o.memberId);
          }
        }
      }
      if (_val.issues.length)
        return { ok: false, error: 'invalid_data: ' + _val.issues.slice(0, 5).join('；') +
          (_val.issues.length > 5 ? ' 等' + _val.issues.length + '处' : '') + '，已拒绝保存，数据未改动',
          issues: _val.issues, warnings };
      if (Array.isArray(parsed.bills)) dedupeBillsArr(parsed.bills);
      const newRev = meta ? Math.max(+parsed._rev || 0, (meta.rev || 0) + 1)
        : (parsed._rev != null ? +parsed._rev || 1 : 1);
      parsed._rev = newRev;
      const oldHash = {};
      for (const r of ctx.qHashes.all(key)) oldHash[r.field] = r.hash;
      const seen = {};
      const newFieldHash = {}; // 保存性能: 复用字段哈希, 不再为 changedFields 重序列化大字段
      let changed = 0;
      /* T747 字段版本表: 旧版 payload 没带的新字段不删(降级保存不静默丢新功能数据) */
      let fieldSchema = {};
      try { const fr = ctx.qKv.get(key + ':field_schema'); if (fr) fieldSchema = JSON.parse(fr.v) || {}; } catch (e) {}
      const truncated = {};
      for (const f of Object.keys(ctx.BIG_FIELDS))
        if (Array.isArray(parsed[f]))
          truncated[f] = !!((parsed._bigData && parsed._bigData.truncated) ||
            (!force && String(oldHash[f] || '').startsWith('big:') &&
             parsed[f].length <= ctx.BIG_LIMIT[f] &&
             bigCount(key, ctx.BIG_FIELDS[f]) > parsed[f].length));
      /* T577/T631 字段保留: payload 没带的旧字段一律不删(同 schema 旧构建不认识的新字段、
         坏字段 load 后 resave 都不被固化删除)。真要删字段须显式 _deletedFields:[...],
         整库替换须显式 _replaceAll:true(导入快照), 两者都是调用方明示动作。 */
      const deletedFields = Array.isArray(parsed._deletedFields) ? parsed._deletedFields.map(String) : [];
      const replaceAll = parsed._replaceAll === true;
      delete parsed._deletedFields; delete parsed._replaceAll;
      if (replaceAll) { try { ctx.upKv.run(key + ':deleted_members', '[]', Date.now()); } catch (e) {} }
      /* 坏字段保护: 旧字段 JSON 已损坏而本次传入空值([]/{}/null)时保留坏字段原文待恢复,
         不让 repairState 补的空值覆盖掉可恢复数据; 传入真数据或 force 才覆盖修复。 */
      const preserveCorrupt = {};
      if (!force) {
        for (const field of Object.keys(parsed)) {
          const v = parsed[field];
          const empty = v == null || (Array.isArray(v) && !v.length) ||
            (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
          if (!empty || !(field in oldHash)) continue;
          try {
            const r = ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
            if (r) { try { JSON.parse(r.json); } catch (e) { preserveCorrupt[field] = 1; warnings.push('字段 ' + field + ' 原数据损坏，本次空值未覆盖，已保留待恢复'); } }
          } catch (e) {}
        }
      }
      const tx = writeTx(() => {
        for (const field of Object.keys(parsed)) {
          seen[field] = 1;
          if (preserveCorrupt[field]) continue;
          /* 大数据截断缓存不覆盖 state_fields 全量兜底, 全量在行级表 */
          if (ctx.BIG_FIELDS[field] && truncated[field] && Array.isArray(parsed[field])) continue;
          /* T708/T709 超限大字段只存标记, 全量走行级表增量(indexBig 缓存比对);
             省掉整字段 stringify+sha256+整写落库。newFieldHash 留空 =>
             changedFields 恒 true, indexBig 每存必比对, 只写变更行。 */
          if (ctx.BIG_FIELDS[field] && Array.isArray(parsed[field]) &&
              parsed[field].length > ctx.BIG_LIMIT[field]) {
            if (!String(oldHash[field] || '').startsWith('big:')) {
              ctx.upField.run(key, field,
                JSON.stringify({ _bigField: 1, field, count: parsed[field].length }),
                'big:' + parsed[field].length);
              changed++;
            }
            continue;
          }
          const json = JSON.stringify(parsed[field]);
          if (json === undefined) continue;
          const h = sha256(Buffer.from(json, 'utf8'));
          newFieldHash[field] = h;
          if (oldHash[field] !== h) { ctx.upField.run(key, field, json, h); changed++; }
        }
        for (const field of Object.keys(parsed)) fieldSchema[field] = SCHEMA_VERSION;
        for (const field of Object.keys(oldHash)) {
          if (seen[field]) continue;
          if (replaceAll || deletedFields.includes(field)) {
            ctx.delField.run(key, field); delete fieldSchema[field]; changed++;
          }
          // 其余没带的字段全部保留(T631), 不静默删
        }
        for (const field of deletedFields)
          if (!seen[field] && !(field in oldHash)) delete fieldSchema[field];
        ctx.upKv.run(key + ':field_schema', JSON.stringify(fieldSchema), Date.now());
        ctx.db.prepare('DELETE FROM kv WHERE k=?').run(key); // 对象表示与 kv 表示互斥
        ctx.upMeta.run(key, newRev, writer || parsed._writer || '', Date.now());
        /* T688: big 索引与 state 同一事务, 索引失败整单回滚,
           不再出现状态已落库、行级索引旧值的不一致窗口 */
        const changedFields = {};
        for (const f of Object.keys(ctx.BIG_FIELDS)) {
          if (Array.isArray(parsed[f]))
            changedFields[f] = newFieldHash[f] !== undefined
              ? oldHash[f] !== newFieldHash[f] : true;
        }
        big = indexBig(key, parsed, truncated, changedFields);
      });
      let big = null;
      try { tx(); } catch (e) {
        ctx._bigRowCache = {}; // 事务回滚后行缓存可能超前于库, 清空重载
        return { ok: false, error: 'big_index_failed:' + String((e && e.message) || e),
          rev: meta ? (meta.rev || 0) : 0, changed: 0, big: null };
      }
      if (ctx.corruptBlock && force) ctx.corruptBlock = false; // T745 显式恢复落库成功解除禁营业
      return { ok: true, rev: newRev, changed, big, imagesRejected: ctx._imgRejected, warnings };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  /* 图片外置在 <数据目录>/图片, 只备 .db 恢复后 dscj-img:// 全丢。
     每份备份配同名图片目录 点石成金备份-<日期>-图片/; 图片按 hash 命名不可变, 只补缺失/大小不符。 */
  /* T708/T709 Gemini增量保存协议: 只传变更顶层字段(field->JSON字符串),
     未变更大字段不 stringify/parse/校验/索引。CAS rev 与整存一致;
     大字段只索引传入的, 其余行级表不动。force 不走增量(整存)。 */
  function getField(key, field) {
    try {
      const r = ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
      return r ? r.json : null;
    } catch (e) { return null; }
  }
  function saveFields(key, fieldJsons, expectedRev, writer) {
    try {
      if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons))
        return { ok: false, error: 'bad_params' };
      const fields = Object.keys(fieldJsons);
      if (!fields.length || fields.length > 300) return { ok: false, error: 'bad_params' };
      if (ctx.corruptBlock)
        return { ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账' };
      const meta = ctx.qMeta.get(key);
      if (!meta) return { ok: false, error: 'no_base_state' }; // 无基线必须整存
      if ((meta.rev || 0) !== (expectedRev || 0))
        return { ok: false, conflict: true, rev: meta.rev || 0,
          error: 'save_conflict: 数据已被其他窗口更新(rev ' + (meta.rev || 0) + ')，已拒绝覆盖，请刷新后重试' };
      const parsed = {};
      for (const f of fields) {
        if (typeof fieldJsons[f] !== 'string' || fieldJsons[f].length > 256 * 1024 * 1024)
          return { ok: false, error: 'bad_params:' + f };
        try { parsed[f] = JSON.parse(fieldJsons[f]); }
        catch (e) { return { ok: false, error: 'field_not_json:' + f }; }
      }
      const _typeIssues = validateFieldTypes(parsed);
      if (_typeIssues.length)
        return { ok: false, error: 'field_type_invalid: ' + _typeIssues.slice(0, 5).join('；'), issues: _typeIssues };
      scrubLogsInState(parsed);
      ctx._imgRejected = 0;
      const needImg = fields.some(f => fieldJsons[f].indexOf('data:image/') >= 0 ||
        fieldJsons[f].indexOf('"kdsPin"') >= 0);
      let obj = parsed;
      if (needImg) obj = extractImages(parsed);
      const _val = validateBigArrays(obj, false);
      applyDeletedMembers(key, obj);
      if (_val.issues.length)
        return { ok: false, error: 'invalid_data: ' + _val.issues.slice(0, 5).join('；'),
          issues: _val.issues, warnings: _val.warnings };
      if (Array.isArray(obj.bills)) dedupeBillsArr(obj.bills);
      const newRev = (meta.rev || 0) + 1;
      obj._rev = newRev;
      /* T708/T709 截断守卫: _bigData 常未变更不随增量发送, 不能只看它。
         库内行级表行数 > 传入数组 = 截断缓存, 该字段只 upsert 不删历史、
         不覆盖大字段标记。实测修前: 重开后结账增量保存删 9.8 万会员/8 万账单。 */
      const truncated = {};
      for (const f of Object.keys(ctx.BIG_FIELDS))
        if (Array.isArray(obj[f]))
          truncated[f] = !!((obj._bigData && obj._bigData.truncated) ||
            bigCount(key, ctx.BIG_FIELDS[f]) > obj[f].length);
      let changed = 0, big = null;
      const tx = writeTx(() => {
        for (const field of Object.keys(obj)) {
          if (ctx.BIG_FIELDS[field] && truncated[field] && Array.isArray(obj[field])) {
            const c = bigCount(key, ctx.BIG_FIELDS[field]);
            ctx.upField.run(key, field,
              JSON.stringify({ _bigField: 1, field, count: c }), 'big:' + c);
            continue;
          }
          if (ctx.BIG_FIELDS[field] && Array.isArray(obj[field]) &&
              obj[field].length > ctx.BIG_LIMIT[field]) {
            ctx.upField.run(key, field,
              JSON.stringify({ _bigField: 1, field, count: obj[field].length }),
              'big:' + obj[field].length);
            changed++; continue;
          }
          const json = JSON.stringify(obj[field]);
          if (json === undefined) continue;
          ctx.upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
          changed++;
        }
        ctx.upMeta.run(key, newRev, writer || '', Date.now());
        const changedFields = {};
        for (const f of Object.keys(ctx.BIG_FIELDS))
          if (Array.isArray(obj[f])) changedFields[f] = true;
        big = indexBig(key, obj, truncated, changedFields);
      });
      try { tx(); } catch (e) {
        ctx._bigRowCache = {};
        return { ok: false, error: 'big_index_failed:' + String((e && e.message) || e), rev: meta.rev || 0 };
      }
      return { ok: true, rev: newRev, changed, big, imagesRejected: ctx._imgRejected,
        warnings: _val.warnings, incremental: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  /* T708/T709 行级增量保存: 大字段(bills/members/memberLedger)只传变更行,
     渲染层行 JSON 缓存比对出 upsert/delete; 其余字段走字段 JSON。
     截断缓存天然安全: 只动传入行, 未装入内存的历史行不删。
     流水只增不删(delete 忽略); 已删会员墓碑不复活; 归档账单不回灌。 */
  function saveRows(key, fieldJsons, rows, expectedRev, writer) {
    try {
      if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons) ||
          !rows || typeof rows !== 'object' || Array.isArray(rows))
        return { ok: false, error: 'bad_params' };
      const fields = Object.keys(fieldJsons);
      if (fields.length > 300) return { ok: false, error: 'bad_params' };
      for (const f of fields)
        if (ctx.BIG_FIELDS[f]) return { ok: false, error: 'big_field_in_fields:' + f };
      const rowFields = Object.keys(rows);
      if (!rowFields.length) return { ok: false, error: 'bad_params:no_rows' };
      let totalRows = 0;
      for (const f of rowFields) {
        if (!ctx.BIG_FIELDS[f]) return { ok: false, error: 'bad_row_field:' + f };
        const d = rows[f];
        if (!d || !Array.isArray(d.upsert) || !Array.isArray(d.delete))
          return { ok: false, error: 'bad_params:' + f };
        totalRows += d.upsert.length + d.delete.length;
        if (d.upsert.some(j => typeof j !== 'string' || j.length > 1024 * 1024) ||
            d.delete.some(id => typeof id !== 'string' || !id || id.length > 128))
          return { ok: false, error: 'bad_params:' + f };
      }
      if (totalRows > 10000) return { ok: false, error: 'too_many_rows:' + totalRows };
      if (ctx.corruptBlock)
        return { ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账' };
      const meta = ctx.qMeta.get(key);
      if (!meta) return { ok: false, error: 'no_base_state' };
      if ((meta.rev || 0) !== (expectedRev || 0))
        return { ok: false, conflict: true, rev: meta.rev || 0,
          error: 'save_conflict: 数据已被其他窗口更新(rev ' + (meta.rev || 0) + ')，已拒绝覆盖，请刷新后重试' };
      const parsed = {};
      for (const f of fields) {
        if (typeof fieldJsons[f] !== 'string' || fieldJsons[f].length > 256 * 1024 * 1024)
          return { ok: false, error: 'bad_params:' + f };
        try { parsed[f] = JSON.parse(fieldJsons[f]); }
        catch (e) { return { ok: false, error: 'field_not_json:' + f }; }
      }
      const _typeIssues = validateFieldTypes(parsed);
      if (_typeIssues.length)
        return { ok: false, error: 'field_type_invalid: ' + _typeIssues.slice(0, 5).join('；'), issues: _typeIssues };
      const upserts = {};
      for (const f of rowFields) {
        upserts[f] = [];
        for (const j of rows[f].upsert) {
          let o; try { o = JSON.parse(j); } catch (e) { return { ok: false, error: 'row_not_json:' + f }; }
          if (!o || typeof o !== 'object' || Array.isArray(o) || o.id == null || o.id === '')
            return { ok: false, error: 'row_bad_id:' + f };
          upserts[f].push(o);
        }
      }
      scrubLogsInState(parsed);
      ctx._imgRejected = 0;
      const needImg = fields.some(f => fieldJsons[f].indexOf('data:image/') >= 0 ||
        fieldJsons[f].indexOf('"kdsPin"') >= 0) ||
        rowFields.some(f => rows[f].upsert.some(j =>
          j.indexOf('data:image/') >= 0 || j.indexOf('"kdsPin"') >= 0));
      let obj = parsed;
      if (needImg) { obj = extractImages(parsed); for (const f of rowFields) upserts[f] = extractImages(upserts[f]); }
      const _val = validateBigArrays(upserts, false);
      if (_val.issues.length)
        return { ok: false, error: 'invalid_data: ' + _val.issues.slice(0, 5).join('；'),
          issues: _val.issues, warnings: _val.warnings };
      /* 孤儿会员账单/流水拒绝(与整存同口径): 会员须在库内或本批 upsert 中 */
      const deadSet = {}; for (const id of deletedMembers(key)) deadSet[id] = 1;
      const batchMembers = {};
      for (const m of (upserts.members || [])) if (!deadSet[String(m.id)]) batchMembers[String(m.id)] = 1;
      for (const f of ['bills', 'memberLedger']) {
        for (const o of (upserts[f] || [])) {
          const mid = o.memberId == null ? '' : String(o.memberId);
          if (!mid) continue;
          if (deadSet[mid]) { o.memberId = ''; o.memberDeleted = true; continue; }
          if (batchMembers[mid] || bigMemberId(key, o) === mid) continue;
          return { ok: false, error: 'invalid_data: ' + f + '[' + o.id + '] 会员不存在:' + mid };
        }
      }
      if (Array.isArray(upserts.bills)) dedupeBillsArr(upserts.bills);
      const newRev = (meta.rev || 0) + 1;
      obj._rev = newRev;
      const cutoff = archiveCutoff(key);
      ensureSentinel(key);
      const big = {};
      const cacheUpdates = [];
      const tx = writeTx(() => {
        for (const field of Object.keys(obj)) {
          const json = JSON.stringify(obj[field]);
          if (json === undefined) continue;
          ctx.upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
        }
        const upMember = ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json');
        const upBill = ctx.db.prepare('INSERT INTO big_bills(store_key,id,member_id,member_phone,ts,total,hash,json) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,total=excluded.total,hash=excluded.hash,json=excluded.json');
        const upLedger = ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,type=excluded.type,amount=excluded.amount,hash=excluded.hash,json=excluded.json');
        for (const f of rowFields) {
          const table = ctx.BIG_FIELDS[f];
          let up = 0, del = 0;
          for (const o of upserts[f]) {
            const id = String(o.id);
            if (f === 'members' && deadSet[id]) continue; // 墓碑不复活
            if (f !== 'members' && cutoff && rowTs(o) && rowTs(o) < cutoff) continue; // 已归档不回灌
            const json = JSON.stringify(o);
            const h = sha256(Buffer.from(json, 'utf8'));
            if (f === 'members') upMember.run(key, id, String(o.phone || ''), String(o.cardNo || ''), String(o.name || ''), String(o.level || ''), +o.balance || 0, +o.points || 0, +o.totalSpent || 0, String(o.joinedAt || ''), String(o.phone || '').split('').reverse().join(''), h, json);
            else if (f === 'bills') upBill.run(key, id, bigMemberId(key, o), String(o.memberPhone || ''), rowTs(o), +(o.paid != null ? o.paid : (o.total || o.amount)) || 0, h, json);
            else upLedger.run(key, id, bigMemberId(key, o), String(o.phone || o.memberPhone || ''), rowTs(o), String(o.type || ''), +o.amount || 0, h, json);
            cacheUpdates.push([key + '|' + f, id, json]);
            up++;
          }
          if (f !== 'memberLedger') { // 流水只增不删
            const delStmt = ctx.db.prepare('DELETE FROM ' + table + ' WHERE store_key=? AND id=?');
            for (const id of rows[f].delete) {
              if (id === '') continue;
              del += delStmt.run(key, id).changes || 0;
              cacheUpdates.push([key + '|' + f, id, null]);
            }
          }
          const c = bigCount(key, table);
          ctx.upField.run(key, f, JSON.stringify({ _bigField: 1, field: f, count: c }), 'big:' + c);
          big[f] = { upserted: up, deleted: del, total: c };
        }
        ctx.upMeta.run(key, newRev, writer || '', Date.now());
      });
      try { tx(); } catch (e) {
        ctx._bigRowCache = {};
        return { ok: false, error: 'big_index_failed:' + String((e && e.message) || e), rev: meta.rev || 0 };
      }
      for (const [ck, id, json] of cacheUpdates) {
        const cache = ctx._bigRowCache[ck];
        if (!cache) continue;
        if (json === null) cache.delete(id); else cache.set(id, json);
      }
      return { ok: true, rev: newRev, big, imagesRejected: ctx._imgRejected,
        warnings: _val.warnings, incremental: true, rowLevel: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

Object.assign(ctx, { shardBackup, shardRestore, load, save, getField, saveFields, saveRows });
shardBackup = function (...a) { return ctx.shardBackup(...a); };
shardRestore = function (...a) { return ctx.shardRestore(...a); };
load = function (...a) { return ctx.load(...a); };
save = function (...a) { return ctx.save(...a); };
getField = function (...a) { return ctx.getField(...a); };
saveFields = function (...a) { return ctx.saveFields(...a); };
saveRows = function (...a) { return ctx.saveRows(...a); };
};
