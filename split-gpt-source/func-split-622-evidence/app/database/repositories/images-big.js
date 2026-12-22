'use strict';
/* split-deep: 原 db.js 第654-1239行逐字切分 (图片外置/字段校验/大表索引查询)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc865(L){
if (/^data:image\//i.test(L.node) && !L.__up.IMG_RE.test(L.node)) { L.__up.ctx._imgRejected++; return {__r:1,v:('')} }
if (L.key && L.__up.ctx.IMG_KEY_RE.test(L.key) && /^https?:\/\//i.test(L.node)) { L.__up.ctx._imgRejected++; return {__r:1,v:('')} }
if (L.node.length < L.__up.IMG_MIN) {
        // 小图也验内容: 伪造小图同样清掉, 不留破图
        const ms = L.__up.IMG_RE.exec(L.node);
        if (ms && !L.__up.imgMagicOk(Buffer.from(ms[2], 'base64'), ms[1] === 'jpg' ? 'jpeg' : ms[1])) { L.__up.ctx._imgRejected++; return {__r:1,v:('')} }
        return {__r:1,v:(L.node)}
      }
L.m=(L.__up.IMG_RE.exec(L.node));
if (!L.m) return {__r:1,v:(L.node)}
try {
        const buf = Buffer.from(L.m[2], 'base64');
        const ext = L.m[1] === 'jpg' ? 'jpeg' : L.m[1];
        if (buf.length > L.__up.IMG_MAX_BYTES || !L.__up.imgMagicOk(buf, ext)) { L.__up.ctx._imgRejected++; return {__r:1,v:('')} }
        const hash = L.__up.sha256(buf);
        const file = L.__up.path.join(L.__up.imgDir, hash + '.' + ext);
        if (!L.__up.fs.existsSync(file)) L.__up.fs.writeFileSync(file, buf);
        L.__up.ctx.upImg.run(hash, ext, buf.length, Date.now());
        return {__r:1,v:('dscj-img://' + hash + '.' + ext)}
      } catch (e) { L.__up.ctx._imgRejected++; return {__r:1,v:('')} }
}
function __fsc869(L){
if(typeof L.node === 'string'){var __fshs867=[__fsc865],__fso866=null;for(var __fsi868=0;__fsi868<__fshs867.length;__fsi868++){__fso866=__fshs867[__fsi868](L);if(__fso866)break}if(__fso866){if(__fso866.__r)return __fso866;}}
if (Array.isArray(L.node)) { for (L.i=(0); L.i < L.node.length; L.i++) L.node[L.i] = L.extractImages(L.node[L.i], L.key); return {__r:1,v:(L.node)} }
if (L.node && typeof L.node === 'object') {
      if ('kdsPin' in L.node) delete L.node.kdsPin; // 与 scrubKdsPin 合并一次遍历(保存性能)
      for (L.k of Object.keys(L.node)) L.node[L.k] = L.extractImages(L.node[L.k], L.k);
      return {__r:1,v:(L.node)}
    }
return {__r:1,v:(L.node)}
}
function __fsd864(Lup,__this,__args,node,key){var L={__up:Lup,__this:__this,__args:__args};L.node=node;L.key=key;var __hs=[__fsc869];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc871(L){
L.graceMs=(Math.max(0, +L.graceDays || 0) * 86400000);L.now=(Date.now());
L.refs=(new Set());
L.scan=(txt => { if (!txt) return;
        for (L.m of String(txt).matchAll(/dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))/g)) L.refs.add(L.m[1]); });
for (L.r of L.__up.ctx.db.prepare('SELECT json FROM state_fields').all()) L.scan(L.r.json);
for (L.t of ['big_members','big_bills','big_ledger','big_archive_bills','big_archive_ledger']) {
        try { for (L.r of L.__up.ctx.db.prepare('SELECT json FROM ' + L.t).all()) L.scan(L.r.json); } catch (e) {} }
try { for (L.r of L.__up.ctx.db.prepare('SELECT v FROM kv').all()) L.scan(L.r.v); } catch (e) {}
L.removed=(0);L.bytes=(0);L.kept=(0);
L.delImg=(L.__up.ctx.db.prepare('DELETE FROM images WHERE hash=?'));
}
function __fsc872(L){
for (L.name of L.__up.fs.readdirSync(L.__up.imgDir)) {
        if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(L.name)) continue;
        if (L.refs.has(L.name)) { L.kept++; continue; }
        const file = L.__up.path.join(L.__up.imgDir, L.name);
        let mt = 0, size = 0;
        try { const st = L.__up.fs.statSync(file); mt = st.mtimeMs; size = st.size; } catch (e) { continue; }
        const row = L.__up.ctx.db.prepare('SELECT created_at FROM images WHERE hash=?').get(L.name.slice(0, 64));
        const born = (row && row.created_at) || mt;
        if (L.now - born < L.graceMs) { L.kept++; continue; }
        try { L.__up.fs.unlinkSync(file); L.delImg.run(L.name.slice(0, 64)); L.removed++; L.bytes += size; } catch (e) {}
      }
}
function __fsc873(L){
for (L.r of L.__up.ctx.db.prepare('SELECT hash, ext, created_at FROM images').all()) {
        const name = L.r.hash + '.' + L.r.ext;
        if (!L.refs.has(name) && !L.__up.fs.existsSync(L.__up.path.join(L.__up.imgDir, name))
            && L.now - (L.r.created_at || 0) >= L.graceMs) { L.delImg.run(L.r.hash); L.removed++; }
      }
return {__r:1,v:({ ok: true, removed:L.removed, bytes:L.bytes, kept:L.kept, referenced: L.refs.size })}
}
function __fsc878(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc882(L){
try{var __fshs875=[__fsc871,__fsc872,__fsc873],__fso874=null;for(var __fsi876=0;__fsi876<__fshs875.length;__fsi876++){__fso874=__fshs875[__fsi876](L);if(__fso874)break}if(__fso874){if(__fso874.__r)return __fso874;}}catch(__fse877){L.e=__fse877;var __fshs880=[__fsc878],__fso879=null;for(var __fsi881=0;__fsi881<__fshs880.length;__fsi881++){__fso879=__fshs880[__fsi881](L);if(__fso879)break}if(__fso879){if(__fso879.__r)return __fso879;}}
}
function __fsd870(Lup,__this,__args,graceDays){var L={__up:Lup,__this:__this,__args:__args};L.graceDays=graceDays;var __hs=[__fsc882];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc884(L){
L.Y=(+L.m[1]);L.Mo=(+L.m[2]);L.D=(+L.m[3]);L.H=(+(L.m[4] || 0));L.Mi=(+(L.m[5] || 0));L.Se=(+(L.m[6] || 0));
L.ms=(L.m[7] ? +String(L.m[7]).padEnd(3, '0') : 0);
if (L.Mo < 1 || L.Mo > 12 || L.D < 1 || L.D > 31 || L.H > 23 || L.Mi > 59 || L.Se > 59) return {__r:1,v:(NaN)}
L.chk=(new Date(Date.UTC(L.Y, L.Mo - 1, L.D)));
}
function __fsc885(L){
if (L.chk.getUTCFullYear() !== L.Y || L.chk.getUTCMonth() !== L.Mo - 1 || L.chk.getUTCDate() !== L.D) return {__r:1,v:(NaN)}
L.offMin=(8 * 60);
if (L.m[8] === 'Z') L.offMin = 0;
      else if (L.m[8]) { const om = /^([+-])(\d{2}):?(\d{2})$/.exec(L.m[8]); L.offMin = (om[1] === '-' ? -1 : 1) * (+om[2] * 60 + +om[3]); }
return {__r:1,v:(Date.UTC(L.Y, L.Mo - 1, L.D, L.H, L.Mi, L.Se, L.ms) - L.offMin * 60000)}
}
function __fsc889(L){
L.str=(String(L.v).trim());
if (/^-?\d+(\.\d+)?$/.test(L.str)) { const n = +L.str; return {__r:1,v:(n > 1e12 ? n : n * 1000)} }
L.m=(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/.exec(L.str));
if(L.m){var __fshs887=[__fsc884,__fsc885],__fso886=null;for(var __fsi888=0;__fsi888<__fshs887.length;__fsi888++){__fso886=__fshs887[__fsi888](L);if(__fso886)break}if(__fso886){if(__fso886.__r)return __fso886;}}
if (/(Z|[+-]\d{2}:?\d{2})$/.test(L.str)) return {__r:1,v:(Date.parse(L.str))}
return {__r:1,v:(NaN)}
}
function __fsd883(Lup,__this,__args,v){var L={__up:Lup,__this:__this,__args:__args};L.v=v;var __hs=[__fsc889];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc891(L){
L.v=((L.o.ts != null && L.o.ts !== '') ? L.o.ts : (L.o.createdAt || L.o.datetime || ''));
if ((L.v === '' || L.v == null) && L.o.date) L.v = L.o.date + (L.o.time && String(L.o.time).length >= 4 ? ' ' + L.o.time : '');
if ((L.v === '' || L.v == null) && L.o.time && String(L.o.time).length > 8) L.v = L.o.time;
}
function __fsc892(L){
if (L.v === '' || L.v == null) L.v = L.o.joinedAt || '';
return {__r:1,v:(L.v)}
}
function __fsd890(Lup,__this,__args,o){var L={__up:Lup,__this:__this,__args:__args};L.o=o;var __hs=[__fsc891,__fsc892];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc894(L){
L.issues=([]);L.warnings=([]);
if (Array.isArray(L.parsed.members)) {
      L.parsed.members = L.__up.dedupeById(L.parsed.members, 'members', L.warnings);
      L.parsed.members.forEach((m, i) => {
        if (!m || typeof m !== 'object') { L.issues.push('members[' + i + '] 不是对象'); return; }
        if (m.id == null || m.id === '')
          m.id = 'm-auto-' + L.__up.sha256(Buffer.from(String(m.phone || '') + '|' + String(m.name || '') + '|' + i, 'utf8')).slice(0, 12);
        for (L.f of ['balance', 'points', 'totalSpent', 'giftBalance'])
          L.__up.numField(m, L.f, 'members[' + m.id + ']', L.issues, L.warnings, L.force);
      });
    }
}
function __fsc895(L){
for (const field of ['bills', 'memberLedger']) {
      if (!Array.isArray(L.parsed[field])) continue;
      L.parsed[field] = L.__up.dedupeById(L.parsed[field], field, L.warnings);
      L.parsed[field].forEach((o, i) => {
        if (!o || typeof o !== 'object') { L.issues.push(field + '[' + i + '] 不是对象'); return; }
        if (o.id == null || o.id === '')
          o.id = (field === 'bills' ? 'b-auto-' : 'l-auto-') +
            L.__up.sha256(Buffer.from(JSON.stringify(o) + '|' + i, 'utf8')).slice(0, 12);
        for (L.f of field === 'bills' ? ['total', 'paid', 'amount'] : ['amount', 'balanceAfter', 'pointsAfter'])
          L.__up.numField(o, L.f, field + '[' + o.id + ']', L.issues, L.warnings, L.force);
        const raw = L.__up.rowDateRaw(o);
        if (raw !== '' && raw != null) {
          const t = typeof raw === 'number' ? raw : L.__up.parseDateStr(raw);
          if (!isFinite(t) || t <= 0) {
            if (L.force) L.warnings.push(field + '[' + o.id + '] 日期无效(' + JSON.stringify(raw) + '), ts 置0待人工核对');
            else L.issues.push(field + '[' + o.id + '] 日期无效:' + JSON.stringify(raw));
          }
        }
      });
    }
return {__r:1,v:({ issues:L.issues, warnings:L.warnings })}
}
function __fsd893(Lup,__this,__args,parsed,force){var L={__up:Lup,__this:__this,__args:__args};L.parsed=parsed;L.force=force;var __hs=[__fsc894,__fsc895];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc897(L){
L.dead=(L.__up.deletedMembers(L.key));
if (!L.dead.length) return {__r:1,v:(0)}
L.deadSet=({});
for (L.id of L.dead) L.deadSet[L.id] = 1;
L.n=(0);
if (Array.isArray(L.parsed.members)) {
      const before = L.parsed.members.length;
      L.parsed.members = L.parsed.members.filter(m => !(m && L.deadSet[String(m.id)] && !m._undeleted));
      L.n += before - L.parsed.members.length;
      const revived = L.parsed.members.filter(m => m && m._undeleted).map(m => String(m.id));
      if (revived.length) {
        const left = L.dead.filter(id => !revived.includes(id));
        try { L.__up.ctx.upKv.run(L.key + ':deleted_members', JSON.stringify(left), Date.now()); } catch (e) {}
        for (L.m of L.parsed.members) delete L.m._undeleted;
      }
    }
}
function __fsc898(L){
for (L.field of ['bills', 'memberLedger']) {
      if (!Array.isArray(L.parsed[L.field])) continue;
      for (L.o of L.parsed[L.field])
        if (L.o && L.o.memberId != null && L.deadSet[String(L.o.memberId)]) { L.o.memberId = ''; L.o.memberDeleted = true; L.n++; }
    }
return {__r:1,v:(L.n)}
}
function __fsd896(Lup,__this,__args,key,parsed){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.parsed=parsed;var __hs=[__fsc897,__fsc898];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc900(L){
L.truncOf=(f => L.truncated === true || !!(L.truncated && L.truncated[f]));
L.__up.ensureSentinel(L.key);
L.deadSet=({});
for (L.id of L.__up.deletedMembers(L.key)) L.deadSet[L.id] = 1;
L.cutoff=(L.__up.archiveCutoff(L.key));
L.stats=({});
}
function __fsc901(L){
for (const field of Object.keys(L.__up.ctx.BIG_FIELDS)) {
      const arr = L.parsed[field];
      if (!Array.isArray(arr)) continue;
      if (L.changedFields && !L.changedFields[field] && L.__up.bigCount(L.key, L.__up.ctx.BIG_FIELDS[field]) > 0) {
        L.stats[field] = { upserted: 0, deleted: 0, total: L.__up.bigCount(L.key, L.__up.ctx.BIG_FIELDS[field]), skipped: true };
        continue;
      }
      const table = L.__up.ctx.BIG_FIELDS[field];
      /* T708/T709 大表增量: 行 JSON 内存缓存比对, 未变更行不再逐行 sha256,
         也不再每次全表 SELECT id,hash。缓存冷启动一次性载入(截断模式只载
         本批 id), 事务成功后才更新缓存, 回滚不污染。 */
      const cacheKey = L.key + '|' + field;
      let cache = L.__up.ctx._bigRowCache[cacheKey];
      const useCache = arr.length > L.__up.ctx.BIG_LIMIT[field] || !!cache;
      const existing = {};
      const pendingSets = [], pendingDels = [];
      if (useCache) {
        if (!cache || (!L.truncOf(field) && !cache._complete)) {
          cache = new Map();
          if (L.truncOf(field)) {
            const ids = arr.filter(o => o && o.id != null).map(o => String(o.id));
            for (L.i=(0); L.i < ids.length; L.i += 500) {
              const chunk = ids.slice(L.i, L.i + 500);
              const ph = chunk.map(() => '?').join(',');
              for (L.r of L.__up.ctx.db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(L.key, ...chunk)) cache.set(L.r.id, L.r.json);
            }
          } else {
            for (L.r of L.__up.ctx.db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=?').all(L.key)) cache.set(L.r.id, L.r.json);
            cache._complete = true;
          }
          L.__up.ctx._bigRowCache[cacheKey] = cache;
        }
      } else if (L.truncOf(field)) {
        const ids = arr.filter(o => o && o.id != null).map(o => String(o.id));
        for (L.i=(0); L.i < ids.length; L.i += 500) {
          const chunk = ids.slice(L.i, L.i + 500);
          const ph = chunk.map(() => '?').join(',');
          for (L.r of L.__up.ctx.db.prepare('SELECT id,hash FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(L.key, ...chunk)) existing[L.r.id] = L.r.hash;
        }
      } else {
        for (L.r of L.__up.ctx.db.prepare('SELECT id,hash FROM ' + table + ' WHERE store_key=?').all(L.key)) existing[L.r.id] = L.r.hash;
      }
      const seen = {};
      let up = 0, del = 0;
      const upMember = L.__up.ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json');
      const upBill = L.__up.ctx.db.prepare('INSERT INTO big_bills(store_key,id,member_id,member_phone,ts,total,hash,json) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,total=excluded.total,hash=excluded.hash,json=excluded.json');
      const upLedger = L.__up.ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,type=excluded.type,amount=excluded.amount,hash=excluded.hash,json=excluded.json');
      const tx = L.__up.writeTx(() => {
        for (L.o of arr) {
          if (!L.o || typeof L.o !== 'object' || L.o.id == null) continue;
          const id = String(L.o.id);
          if (field === 'members' && (id === '' || L.deadSet[id])) continue;
          if (field !== 'members' && L.cutoff && L.__up.rowTs(L.o) && L.__up.rowTs(L.o) < L.cutoff) continue; // 已归档不回灌
          seen[id] = 1;
          /* 行指纹 = 整行 JSON 哈希: 备注/公司/商品名数量价格等任一字段变化都必须落 big 表,
             只拼关键字段会漏更新(big json 留旧值)。旧指纹行在该字段下次变化时全量重写自愈。 */
          const json = JSON.stringify(L.o);
          if (useCache && cache.get(id) === json) continue; // 未变更: 免 sha256
          const h = L.__up.sha256(Buffer.from(json, 'utf8'));
          if (!useCache && existing[id] === h) continue;
          if (field === 'members') upMember.run(L.key, id, String(L.o.phone || ''), String(L.o.cardNo || ''), String(L.o.name || ''), String(L.o.level || ''), +L.o.balance || 0, +L.o.points || 0, +L.o.totalSpent || 0, String(L.o.joinedAt || ''), String(L.o.phone || '').split('').reverse().join(''), h, json);
          else if (field === 'bills') upBill.run(L.key, id, L.__up.bigMemberId(L.key, L.o), String(L.o.memberPhone || ''), L.__up.rowTs(L.o), +(L.o.paid != null ? L.o.paid : (L.o.total || L.o.amount)) || 0, h, json);
          else upLedger.run(L.key, id, L.__up.bigMemberId(L.key, L.o), String(L.o.phone || L.o.memberPhone || ''), L.__up.rowTs(L.o), String(L.o.type || ''), +L.o.amount || 0, h, json);
          if (useCache) pendingSets.push([id, json]);
          up++;
        }
        /* 会员流水只增不删: 内存截断/归档移出的旧流水在 big_ledger 永久保留,
           物理删除只走显式 archiveOld 归档迁移。否则截断一次历史全丢。 */
        if (!L.truncOf(field) && field !== 'memberLedger') {
          const delStmt = L.__up.ctx.db.prepare('DELETE FROM ' + table + ' WHERE store_key=? AND id=?');
          const knownIds = useCache ? [...cache.keys()] : Object.keys(existing);
          for (L.id of knownIds) if (!seen[L.id] && L.id !== '') { delStmt.run(L.key, L.id); if (useCache) pendingDels.push(L.id); del++; } // ''=哨兵不删
        }
      });
      tx();
      if (useCache) { // 事务落库后才更新缓存
        for ([L.id,L.json] of pendingSets) cache.set(L.id, L.json);
        for (L.id of pendingDels) cache.delete(L.id);
      }
      L.stats[field] = { upserted: up, deleted: del, total: L.__up.bigCount(L.key, table) };
    }
}
function __fsc902(L){
return {__r:1,v:(L.stats)}
}
function __fsd899(Lup,__this,__args,key,parsed,truncated,changedFields){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.parsed=parsed;L.truncated=truncated;L.changedFields=changedFields;var __hs=[__fsc900,__fsc901,__fsc902];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc904(L){
L.q = String(L.q || '').trim();
L.limit = Math.max(1, Math.min(200, L.limit || 50));
if (!L.q) return {__r:1,v:({ ok: true, rows: [] })}
L.clean=(L.q.replace(/[%_]/g, ''));
L.seen=({});
L.out=([]);
L.pushRows=(rows => { for (L.r of rows) { const o = JSON.parse(L.r.json);
        if (!L.seen[o.id]) { L.seen[o.id] = 1; L.out.push(o); } } });
L.pushRows(L.__up.ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone=? LIMIT ?').all(L.key, L.q, L.limit));
if (L.out.length < L.limit) L.pushRows(L.__up.ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND card_no=? LIMIT ?').all(L.key, L.q, L.limit));
L.hi=(L.clean + '\ufffd');
if (L.out.length < L.limit) L.pushRows(L.__up.ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone>=? AND phone<? LIMIT ?').all(L.key, L.clean, L.hi, L.limit));
if (L.out.length < L.limit) L.pushRows(L.__up.ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND card_no>=? AND card_no<? LIMIT ?').all(L.key, L.clean, L.hi, L.limit));
if (L.out.length < L.limit) L.pushRows(L.__up.ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND name>=? AND name<? LIMIT ?').all(L.key, L.clean, L.hi, L.limit));
if (!L.out.length && /^\d{3,}$/.test(L.clean)) {
        const rev = L.clean.split('').reverse().join('');
        L.pushRows(L.__up.ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone_rev>=? AND phone_rev<? LIMIT ?').all(L.key, rev, rev + '\ufffd', L.limit));
      }
}
function __fsc905(L){
if (!L.out.length) { /* 包含匹配(姓名/号码中间段): 先只查 id 走覆盖索引,
          再按 id 取 json, 不再 SELECT json 全表扫(10万会员 P95 670ms 根源) */
        const like = '%' + L.clean + '%';
        const ids = [];
        for (L.col of ['phone', 'name']) {
          for (L.r of L.__up.ctx.db.prepare('SELECT id FROM big_members WHERE store_key=? AND id<>\'\' AND ' + L.col + ' LIKE ? LIMIT ?').all(L.key, like, L.limit))
            if (!ids.includes(L.r.id)) ids.push(L.r.id);
          if (ids.length >= L.limit) break;
        }
        if (ids.length) {
          const ph = ids.map(() => '?').join(',');
          const byId = {};
          for (L.r of L.__up.ctx.db.prepare('SELECT id,json FROM big_members WHERE store_key=? AND id IN (' + ph + ')').all(L.key, ...ids)) byId[L.r.id] = L.r.json;
          L.pushRows(ids.filter(id => byId[id]).map(id => ({ json: byId[id] })));
        }
      }
return {__r:1,v:({ ok: true, rows: L.out.slice(0, L.limit) })}
}
function __fsc910(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e), rows: [] })}
}
function __fsc914(L){
try{var __fshs907=[__fsc904,__fsc905],__fso906=null;for(var __fsi908=0;__fsi908<__fshs907.length;__fsi908++){__fso906=__fshs907[__fsi908](L);if(__fso906)break}if(__fso906){if(__fso906.__r)return __fso906;}}catch(__fse909){L.e=__fse909;var __fshs912=[__fsc910],__fso911=null;for(var __fsi913=0;__fsi913<__fshs912.length;__fsi913++){__fso911=__fshs912[__fsi913](L);if(__fso911)break}if(__fso911){if(__fso911.__r)return __fso911;}}
}
function __fsd903(Lup,__this,__args,key,q,limit){var L={__up:Lup,__this:__this,__args:__args};L.key=key;L.q=q;L.limit=limit;var __hs=[__fsc914];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc916(L){
L.opts = L.opts || {};
L.table=(L.kind === 'ledger' ? (L.opts.archive ? 'big_archive_ledger' : 'big_ledger')
        : L.kind === 'members' ? 'big_members'
        : (L.opts.archive ? 'big_archive_bills' : 'big_bills'));
L.limit=(Math.max(1, Math.min(1000, L.opts.limit || 100)));
L.offset=(Math.max(0, L.opts.offset || 0));
L.where=('store_key=?');
L.args=([L.key]);
if (L.kind === 'members') L.where += " AND id<>''";
if (L.opts.memberId && L.kind !== 'members') { L.where += ' AND member_id=?'; L.args.push(String(L.opts.memberId)); }
if (L.opts.memberPhone && L.kind !== 'members') { L.where += ' AND member_phone=?'; L.args.push(String(L.opts.memberPhone)); }
if (L.opts.fromTs && L.kind !== 'members') { L.where += ' AND ts>=?'; L.args.push(+L.opts.fromTs); }
if (L.opts.toTs && L.kind !== 'members') { L.where += ' AND ts<=?'; L.args.push(+L.opts.toTs); }
}
function __fsc917(L){
L.cur=((L.opts.cursor && typeof L.opts.cursor === 'object') ? L.opts.cursor
        : (L.opts.beforeId != null && L.opts.beforeTs != null ? { ts: L.opts.beforeTs, id: L.opts.beforeId } : null));
if (L.cur && L.kind !== 'members') {
        L.where += ' AND (ts<? OR (ts=? AND id<?))';
        L.args.push(+L.cur.ts, +L.cur.ts, String(L.cur.id));
      } else if (L.opts.beforeTs && L.kind !== 'members') { L.where += ' AND ts<?'; L.args.push(+L.opts.beforeTs); }
if (L.opts.level && L.kind === 'members') { L.where += ' AND level=?'; L.args.push(String(L.opts.level)); }
L.total=(L.__up.ctx.db.prepare('SELECT COUNT(*) c FROM ' + L.table + ' WHERE ' + L.where).get(...L.args).c);
L.order=(L.kind === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC');
L.cols=(L.kind === 'members' ? 'id,json' : 'id,ts,json');
L.rows=(L.__up.ctx.db.prepare('SELECT ' + L.cols + ' FROM ' + L.table + ' WHERE ' + L.where + ' ORDER BY ' + L.order + ' LIMIT ? OFFSET ?')
        .all(...L.args, L.limit, L.offset));
L.last=(L.rows[L.rows.length - 1]);
L.nextCursor=((L.kind !== 'members' && L.last) ? { ts: L.last.ts, id: L.last.id } : null);
return {__r:1,v:({ ok: true, total:L.total, limit:L.limit, offset:L.offset, nextCursor:L.nextCursor,
        hasMore: L.offset + L.rows.length < L.total,
        rows: L.rows.map(r => JSON.parse(r.json)) })}
}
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
