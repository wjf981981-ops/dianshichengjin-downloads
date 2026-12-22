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
function __bigLoadCache(F){
      if (!F.cache || (!F.L.truncOf(F.field) && !F.cache._complete)) {
          F.cache = new Map();
          if (F.L.truncOf(F.field)) {
            const ids = F.arr.filter(o => o && o.id != null).map(o => String(o.id));
            for (F.L.i=(0); F.L.i < ids.length; F.L.i += 500) {
              const chunk = ids.slice(F.L.i, F.L.i + 500);
              const ph = chunk.map(() => '?').join(',');
              for (F.L.r of F.L.__up.ctx.db.prepare('SELECT id,json FROM ' + F.table + ' WHERE store_key=? AND id IN (' + ph + ')').all(F.L.key, ...chunk)) F.cache.set(F.L.r.id, F.L.r.json);
            }
          } else {
            for (F.L.r of F.L.__up.ctx.db.prepare('SELECT id,json FROM ' + F.table + ' WHERE store_key=?').all(F.L.key)) F.cache.set(F.L.r.id, F.L.r.json);
            F.cache._complete = true;
          }
          F.L.__up.ctx._bigRowCache[F.cacheKey] = F.cache;
        }
}
function __bigLoadExisting(F){
        if (F.L.truncOf(F.field)) {
        const ids = F.arr.filter(o => o && o.id != null).map(o => String(o.id));
        for (F.L.i=(0); F.L.i < ids.length; F.L.i += 500) {
          const chunk = ids.slice(F.L.i, F.L.i + 500);
          const ph = chunk.map(() => '?').join(',');
          for (F.L.r of F.L.__up.ctx.db.prepare('SELECT id,hash FROM ' + F.table + ' WHERE store_key=? AND id IN (' + ph + ')').all(F.L.key, ...chunk)) F.existing[F.L.r.id] = F.L.r.hash;
        }
      } else {
        for (F.L.r of F.L.__up.ctx.db.prepare('SELECT id,hash FROM ' + F.table + ' WHERE store_key=?').all(F.L.key)) F.existing[F.L.r.id] = F.L.r.hash;
      }
}
function __bigPrepare(F){
      F.upMember = F.L.__up.ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json');
      F.upBill = F.L.__up.ctx.db.prepare('INSERT INTO big_bills(store_key,id,member_id,member_phone,ts,total,hash,json) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,total=excluded.total,hash=excluded.hash,json=excluded.json');
      F.upLedger = F.L.__up.ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,type=excluded.type,amount=excluded.amount,hash=excluded.hash,json=excluded.json');
}
function __bigSkip(F,o,id){
          if (F.field === 'members' && (id === '' || F.L.deadSet[id])) return 1;
          if (F.field !== 'members' && F.L.cutoff && F.L.__up.rowTs(o) && F.L.__up.rowTs(o) < F.L.cutoff) return 1; // 已归档不回灌
          return 0;
}
function __bigRunMember(F,o,id,h,json){
          F.upMember.run(F.L.key, id, String(o.phone || ''), String(o.cardNo || ''), String(o.name || ''), String(o.level || ''), +o.balance || 0, +o.points || 0, +o.totalSpent || 0, String(o.joinedAt || ''), String(o.phone || '').split('').reverse().join(''), h, json);
}
function __bigRunBill(F,o,id,h,json){
          F.upBill.run(F.L.key, id, F.L.__up.bigMemberId(F.L.key, o), String(o.memberPhone || ''), F.L.__up.rowTs(o), +(o.paid != null ? o.paid : (o.total || o.amount)) || 0, h, json);
}
function __bigRunLedger(F,o,id,h,json){
          F.upLedger.run(F.L.key, id, F.L.__up.bigMemberId(F.L.key, o), String(o.phone || o.memberPhone || ''), F.L.__up.rowTs(o), String(o.type || ''), +o.amount || 0, h, json);
}
function __bigRow(F){
          const o=F.L.o;
          if (!o || typeof o !== 'object' || o.id == null) return;
          const id = String(o.id);
          if (__bigSkip(F,o,id)) return;
          F.seen[id] = 1;
          const json = JSON.stringify(o);
          if (F.useCache && F.cache.get(id) === json) return; // 未变更: 免 sha256
          const h = F.L.__up.sha256(Buffer.from(json, 'utf8'));
          if (!F.useCache && F.existing[id] === h) return;
          if (F.field === 'members') __bigRunMember(F,o,id,h,json);
          else if (F.field === 'bills') __bigRunBill(F,o,id,h,json);
          else __bigRunLedger(F,o,id,h,json);
          if (F.useCache) F.pendingSets.push([id, json]);
          F.up++;
}
function __bigDelete(F){
        if (!F.L.truncOf(F.field) && F.field !== 'memberLedger') {
          const delStmt = F.L.__up.ctx.db.prepare('DELETE FROM ' + F.table + ' WHERE store_key=? AND id=?');
          const knownIds = F.useCache ? [...F.cache.keys()] : Object.keys(F.existing);
          for (F.L.id of knownIds) if (!F.seen[F.L.id] && F.L.id !== '') { delStmt.run(F.L.key, F.L.id); if (F.useCache) F.pendingDels.push(F.L.id); F.del++; } // ''=哨兵不删
        }
}
function __bigField(L,field){
      const arr = L.parsed[field];
      if (!Array.isArray(arr)) return;
      if (L.changedFields && !L.changedFields[field] && L.__up.bigCount(L.key, L.__up.ctx.BIG_FIELDS[field]) > 0) {
        L.stats[field] = { upserted: 0, deleted: 0, total: L.__up.bigCount(L.key, L.__up.ctx.BIG_FIELDS[field]), skipped: true };
        return;
      }
      const F={L:L,field:field,arr:arr,table:L.__up.ctx.BIG_FIELDS[field],
        cacheKey:L.key + '|' + field,existing:{},pendingSets:[],pendingDels:[],
        seen:{},up:0,del:0};
      F.cache = L.__up.ctx._bigRowCache[F.cacheKey];
      F.useCache = arr.length > L.__up.ctx.BIG_LIMIT[field] || !!F.cache;
      if (F.useCache) __bigLoadCache(F); else __bigLoadExisting(F);
      __bigPrepare(F);
      const tx = L.__up.writeTx(() => {
        for (L.o of arr) __bigRow(F);
        __bigDelete(F);
      });
      tx();
      if (F.useCache) { // 事务落库后才更新缓存
        for ([L.id,L.json] of F.pendingSets) F.cache.set(L.id, L.json);
        for (L.id of F.pendingDels) F.cache.delete(L.id);
      }
      L.stats[field] = { upserted: F.up, deleted: F.del, total: L.__up.bigCount(L.key, F.table) };
}
function __fsc901(L){
for (const field of Object.keys(L.__up.ctx.BIG_FIELDS)) __bigField(L,field);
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
