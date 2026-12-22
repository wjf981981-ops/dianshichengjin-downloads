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
