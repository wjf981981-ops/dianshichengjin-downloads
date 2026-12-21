'use strict';
/* split-deep: 原 db.js 第654-1239行逐字切分 (图片外置/字段校验/大表索引查询)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { IMG_MAX_BYTES, IMG_MIN, IMG_RE, fs, imgDir, imgMagicOk, path, sha256 } = ctx;
const ensureSentinel = (...a) => ctx.ensureSentinel(...a);
const writeTx = (...a) => ctx.writeTx(...a);
  function scrubLogText(v) {
    if (typeof v !== 'string') return v;
    return v.replace(/1[3-9]\d{9}/g, m => m.slice(0, 3) + '****' + m.slice(7))
      .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi, '$1***')
      .replace(/\bsecret[-_\w]*/gi, '***')
      .replace(/\b[0-9a-f]{40,}\b/gi, '***');
  }
  function scrubLogsInState(parsed) {
    for (const f of ['logs', 'logsArchive', 'accountOps']) {
      if (!Array.isArray(parsed[f])) continue;
      for (const x of parsed[f]) {
        if (!x || typeof x !== 'object') continue;
        for (const k of ['act', 'detail', 'text', 'note', 'desc'])
          if (typeof x[k] === 'string') x[k] = scrubLogText(x[k]);
      }
    }
    if (parsed.sec && Array.isArray(parsed.sec.events))
      for (const x of parsed.sec.events)
        if (x && typeof x.detail === 'string') x.detail = scrubLogText(x.detail);
  }

  ctx._imgRejected = 0; // 本次 save 被拒图片数(超大/伪造), save 结果回给界面提示
  ctx.IMG_KEY_RE = /(avatar|logo|qr|image|img|photo|pic|bgImage|serviceQr|cover|thumb)$/i;
  function extractImages(node, key) {
    if (typeof node === 'string') {
      /* T682 图片白名单: SVG/非法 base64/其他 data:image 一律清掉计数;
         图片字段里的 http(s) 外链不保留(防跟踪/混入脚本图), 只认本机图 */
      if (/^data:image\//i.test(node) && !IMG_RE.test(node)) { ctx._imgRejected++; return ''; }
      if (key && ctx.IMG_KEY_RE.test(key) && /^https?:\/\//i.test(node)) { ctx._imgRejected++; return ''; }
      if (node.length < IMG_MIN) {
        // 小图也验内容: 伪造小图同样清掉, 不留破图
        const ms = IMG_RE.exec(node);
        if (ms && !imgMagicOk(Buffer.from(ms[2], 'base64'), ms[1] === 'jpg' ? 'jpeg' : ms[1])) { ctx._imgRejected++; return ''; }
        return node;
      }
      const m = IMG_RE.exec(node);
      if (!m) return node;
      try {
        const buf = Buffer.from(m[2], 'base64');
        const ext = m[1] === 'jpg' ? 'jpeg' : m[1];
        if (buf.length > IMG_MAX_BYTES || !imgMagicOk(buf, ext)) { ctx._imgRejected++; return ''; }
        const hash = sha256(buf);
        const file = path.join(imgDir, hash + '.' + ext);
        if (!fs.existsSync(file)) fs.writeFileSync(file, buf);
        ctx.upImg.run(hash, ext, buf.length, Date.now());
        return 'dscj-img://' + hash + '.' + ext;
      } catch (e) { ctx._imgRejected++; return ''; }
    }
    if (Array.isArray(node)) { for (let i = 0; i < node.length; i++) node[i] = extractImages(node[i], key); return node; }
    if (node && typeof node === 'object') {
      if ('kdsPin' in node) delete node.kdsPin; // 与 scrubKdsPin 合并一次遍历(保存性能)
      for (const k of Object.keys(node)) node[k] = extractImages(node[k], k);
      return node;
    }
    return node;
  }
  /* T677 孤儿图清理: 全库引用扫描(state_fields+行级表+kv)后, 只删无引用且
     超过宽限期的图片文件与 images 记录。宽限期防误删快照/刚替换待恢复的图。 */
  function cleanupOrphanImages(graceDays) {
    try {
      const graceMs = Math.max(0, +graceDays || 0) * 86400000, now = Date.now();
      const refs = new Set();
      const scan = txt => { if (!txt) return;
        for (const m of String(txt).matchAll(/dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))/g)) refs.add(m[1]); };
      for (const r of ctx.db.prepare('SELECT json FROM state_fields').all()) scan(r.json);
      for (const t of ['big_members','big_bills','big_ledger','big_archive_bills','big_archive_ledger']) {
        try { for (const r of ctx.db.prepare('SELECT json FROM ' + t).all()) scan(r.json); } catch (e) {} }
      try { for (const r of ctx.db.prepare('SELECT v FROM kv').all()) scan(r.v); } catch (e) {}
      let removed = 0, bytes = 0, kept = 0;
      const delImg = ctx.db.prepare('DELETE FROM images WHERE hash=?');
      for (const name of fs.readdirSync(imgDir)) {
        if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(name)) continue;
        if (refs.has(name)) { kept++; continue; }
        const file = path.join(imgDir, name);
        let mt = 0, size = 0;
        try { const st = fs.statSync(file); mt = st.mtimeMs; size = st.size; } catch (e) { continue; }
        const row = ctx.db.prepare('SELECT created_at FROM images WHERE hash=?').get(name.slice(0, 64));
        const born = (row && row.created_at) || mt;
        if (now - born < graceMs) { kept++; continue; }
        try { fs.unlinkSync(file); delImg.run(name.slice(0, 64)); removed++; bytes += size; } catch (e) {}
      }
      // 文件已没、只剩记录的孤儿行一并清
      for (const r of ctx.db.prepare('SELECT hash, ext, created_at FROM images').all()) {
        const name = r.hash + '.' + r.ext;
        if (!refs.has(name) && !fs.existsSync(path.join(imgDir, name))
            && now - (r.created_at || 0) >= graceMs) { delImg.run(r.hash); removed++; }
      }
      return { ok: true, removed, bytes, kept, referenced: refs.size };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }


  /* ---------- 大数据层: 会员/账单/流水行级表 ----------
     单店会员大/集团千万级: 不全装内存。保存时增量落行级表+索引,
     启动大数据模式只载缓存(会员2000/账单流水各20000), 搜索分页查库,
     历史归档到 archive 表, 备份按桶分片只写变化桶。
     云端集团全量应放服务器数据库(Postgres/MySQL)按集团/门店/年分片,
     本地 SQLite 是门店缓存层, 设计见 proactivity/bigdata-member 报告。 */
  ctx.BIG_FIELDS = { members: 'big_members', bills: 'big_bills', memberLedger: 'big_ledger' };
  ctx.BIG_LIMIT = { members: 20000, bills: 30000, memberLedger: 30000 };
  ctx.BIG_CACHE = { members: 2000, bills: 20000, memberLedger: 20000 };
  /* T708/T709 大字段在 state_fields 只存标记 {"_bigField":1,...}, 全量在行级表;
     不再每次结账把 10万账单/会员整字段 JSON 重写落库。load/mm 遇标记走行级表。 */
  function bigFieldActive(key, field) {
    if (!ctx.BIG_FIELDS[field]) return false;
    if (bigCount(key, ctx.BIG_FIELDS[field]) > ctx.BIG_LIMIT[field]) return true;
    try {
      const r = ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
      return !!(r && r.json && r.json.indexOf('"_bigField"') >= 0);
    } catch (e) { return false; }
  }
  /* T589/T590 日期统一口径: 数字/数字字符串秒或毫秒归一; 带时区 ISO 按其时区;
     无时区墙钟('2026-12-21 00:30:00'/date+time/纯日期)一律按北京时间(+08:00)解析,
     不随设备时区漂移(跨时区设备同一账单 ts 一致)。无效日期返回 NaN 由校验层拒绝,
     不再静默落 ts=0。 */
  function parseDateStr(v) {
    const str = String(v).trim();
    if (/^-?\d+(\.\d+)?$/.test(str)) { const n = +str; return n > 1e12 ? n : n * 1000; }
    const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/.exec(str);
    if (m) {
      const Y = +m[1], Mo = +m[2], D = +m[3], H = +(m[4] || 0), Mi = +(m[5] || 0), Se = +(m[6] || 0);
      const ms = m[7] ? +String(m[7]).padEnd(3, '0') : 0;
      if (Mo < 1 || Mo > 12 || D < 1 || D > 31 || H > 23 || Mi > 59 || Se > 59) return NaN;
      const chk = new Date(Date.UTC(Y, Mo - 1, D));
      if (chk.getUTCFullYear() !== Y || chk.getUTCMonth() !== Mo - 1 || chk.getUTCDate() !== D) return NaN;
      let offMin = 8 * 60; // 无时区默认北京时间
      if (m[8] === 'Z') offMin = 0;
      else if (m[8]) { const om = /^([+-])(\d{2}):?(\d{2})$/.exec(m[8]); offMin = (om[1] === '-' ? -1 : 1) * (+om[2] * 60 + +om[3]); }
      return Date.UTC(Y, Mo - 1, D, H, Mi, Se, ms) - offMin * 60000;
    }
    if (/(Z|[+-]\d{2}:?\d{2})$/.test(str)) return Date.parse(str); // 其他带时区格式
    return NaN;
  }
  function rowDateRaw(o) {
    let v = (o.ts != null && o.ts !== '') ? o.ts : (o.createdAt || o.datetime || '');
    if ((v === '' || v == null) && o.date) v = o.date + (o.time && String(o.time).length >= 4 ? ' ' + o.time : '');
    if ((v === '' || v == null) && o.time && String(o.time).length > 8) v = o.time;
    if (v === '' || v == null) v = o.joinedAt || '';
    return v;
  }
  function rowTs(o) {
    const v = rowDateRaw(o);
    if (v === '' || v == null) return 0;
    if (typeof v === 'number') return isFinite(v) ? Math.round(v > 1e12 ? v : v * 1000) : 0;
    const t = parseDateStr(v);
    return isNaN(t) ? 0 : Math.round(t);
  }
  /* T557/T566/T589 保存前校验与归一(就地改 parsed, 与 big 表同口径):
     数字字符串金额转数字; 非数字金额/无效日期/重复 id 收集 issues, 调用方拒绝保存。
     无 id 会员补确定性 id(旧数据不丢、不再 state 有 big 无); 同 id 重复保留最后一条。 */
  function numField(o, f, label, issues, warnings, force) {
    const v = o[f];
    if (v == null || v === '') { if (v === '') o[f] = 0; return; }
    if (typeof v === 'number') {
      if (!isFinite(v)) { if (force) { o[f] = 0; warnings.push(label + '.' + f + ' 非有限数已置0'); } else issues.push(label + '.' + f + ' 不是有效数字'); }
      return;
    }
    if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim())) { o[f] = +v; return; }
    if (force) { o[f] = 0; warnings.push(label + '.' + f + '=' + JSON.stringify(v) + ' 非数字已置0'); }
    else issues.push(label + '.' + f + '=' + JSON.stringify(v) + ' 不是数字');
  }
  function dedupeById(arr, label, warnings) {
    const seen = {}; const out = [];
    for (const o of arr) {
      if (!o || typeof o !== 'object' || o.id == null || o.id === '') { out.push(o); continue; }
      const id = String(o.id);
      if (seen[id] != null) { out[seen[id]] = null; warnings.push(label + ' 同id重复已去重:' + id); }
      seen[id] = out.length; out.push(o);
    }
    return out.filter(x => x != null);
  }
  /* T757 db 层字段类型校验: 已知字段类型错(members={}/bills="x"/store=[])
     一律拒绝整存, 不原样落库等界面 repairState 兜底; 未知字段放行(新版兼容)。
     只列类型无歧义的核心字段, 避免误拒历史数据。 */
  ctx.FIELD_ARRAY = { members: 1, bills: 1, tables: 1, dishes: 1, memberLedger: 1,
    memberLedgerArchive: 1, storeAccounts: 1, cats: 1, areas: 1, types: 1,
    coupons: 1, promos: 1, holds: 1, reservations: 1, queue: 1, waitCall: 1,
    logs: 1, logsArchive: 1, stockItems: 1, inventory: 1, suppliers: 1,
    purchaseOrders: 1, recipes: 1, handovers: 1, handoversArchive: 1,
    payRecords: 1, payRecordsArchive: 1, memberLevels: 1, memberPromos: 1,
    memberCardSchemes: 1, pointsGifts: 1, rechargePacks: 1, dayCloses: 1,
    monthCloses: 1, groups: 1, custFiles: 1, terminals: 1, warehouses: 1,
    employees: 1, staff: 1, staffRoles: 1, dangerAudit: 1, printQueue: 1, smsQueue: 1 };
  ctx.FIELD_OBJECT = { store: 1, settings: 1, theme: 1, seq: 1, memberRules: 1,
    priceCfg: 1, stockRules: 1, payCfg: 1, checkoutCfg: 1, sec: 1, licClock: 1,
    clockGuard: 1, backupMail: 1, dangerAuth: 1, bossAI: 1,
    reservePay: 1, expiryCfg: 1, _bigData: 1 };
  ctx.FIELD_OBJ_ELEMS = { members: 1, bills: 1, tables: 1, dishes: 1,
    memberLedger: 1, storeAccounts: 1 };
  function validateFieldTypes(parsed) {
    const issues = [];
    for (const f of Object.keys(parsed)) {
      const v = parsed[f];
      if (ctx.FIELD_ARRAY[f]) {
        if (!Array.isArray(v)) { issues.push(f + ' 应为数组, 实为' + (v === null ? 'null' : typeof v)); continue; }
        if (ctx.FIELD_OBJ_ELEMS[f])
          for (let i = 0; i < v.length; i++)
            if (!v[i] || typeof v[i] !== 'object' || Array.isArray(v[i])) {
              issues.push(f + '[' + i + '] 不是对象'); break;
            }
      } else if (ctx.FIELD_OBJECT[f]) {
        if (!v || typeof v !== 'object' || Array.isArray(v))
          issues.push(f + ' 应为对象, 实为' + (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v));
      }
    }
    return issues;
  }
  function validateBigArrays(parsed, force) {
    const issues = [], warnings = [];
    if (Array.isArray(parsed.members)) {
      parsed.members = dedupeById(parsed.members, 'members', warnings);
      parsed.members.forEach((m, i) => {
        if (!m || typeof m !== 'object') { issues.push('members[' + i + '] 不是对象'); return; }
        if (m.id == null || m.id === '')
          m.id = 'm-auto-' + sha256(Buffer.from(String(m.phone || '') + '|' + String(m.name || '') + '|' + i, 'utf8')).slice(0, 12);
        for (const f of ['balance', 'points', 'totalSpent', 'giftBalance'])
          numField(m, f, 'members[' + m.id + ']', issues, warnings, force);
      });
    }
    for (const field of ['bills', 'memberLedger']) {
      if (!Array.isArray(parsed[field])) continue;
      parsed[field] = dedupeById(parsed[field], field, warnings);
      parsed[field].forEach((o, i) => {
        if (!o || typeof o !== 'object') { issues.push(field + '[' + i + '] 不是对象'); return; }
        if (o.id == null || o.id === '')
          o.id = (field === 'bills' ? 'b-auto-' : 'l-auto-') +
            sha256(Buffer.from(JSON.stringify(o) + '|' + i, 'utf8')).slice(0, 12);
        for (const f of field === 'bills' ? ['total', 'paid', 'amount'] : ['amount', 'balanceAfter', 'pointsAfter'])
          numField(o, f, field + '[' + o.id + ']', issues, warnings, force);
        const raw = rowDateRaw(o);
        if (raw !== '' && raw != null) {
          const t = typeof raw === 'number' ? raw : parseDateStr(raw);
          if (!isFinite(t) || t <= 0) {
            if (force) warnings.push(field + '[' + o.id + '] 日期无效(' + JSON.stringify(raw) + '), ts 置0待人工核对');
            else issues.push(field + '[' + o.id + '] 日期无效:' + JSON.stringify(raw));
          }
        }
      });
    }
    return { issues, warnings };
  }
  /* T591 已删会员墓碑: bigDeleteMember 落墓碑, 之后任何整存(旧窗口)带回该会员一律过滤,
     其账单/流水 memberId 置 ''(账目保留备查, 不再挂已删会员)。_undeleted 显式恢复才清墓碑。 */
  function deletedMembers(key) {
    try { const r = ctx.qKv.get(key + ':deleted_members'); const a = r ? JSON.parse(r.v) : []; return Array.isArray(a) ? a.map(String) : []; }
    catch (e) { return []; }
  }
  function applyDeletedMembers(key, parsed) {
    const dead = deletedMembers(key);
    if (!dead.length) return 0;
    const deadSet = {}; for (const id of dead) deadSet[id] = 1;
    let n = 0;
    if (Array.isArray(parsed.members)) {
      const before = parsed.members.length;
      parsed.members = parsed.members.filter(m => !(m && deadSet[String(m.id)] && !m._undeleted));
      n += before - parsed.members.length;
      const revived = parsed.members.filter(m => m && m._undeleted).map(m => String(m.id));
      if (revived.length) {
        const left = dead.filter(id => !revived.includes(id));
        try { ctx.upKv.run(key + ':deleted_members', JSON.stringify(left), Date.now()); } catch (e) {}
        for (const m of parsed.members) delete m._undeleted;
      }
    }
    for (const field of ['bills', 'memberLedger']) {
      if (!Array.isArray(parsed[field])) continue;
      for (const o of parsed[field])
        if (o && o.memberId != null && deadSet[String(o.memberId)]) { o.memberId = ''; o.memberDeleted = true; n++; }
    }
    return n;
  }
  function bigCount(key, table) {
    try {
      const ex = table === 'big_members' ? " AND id<>''" : '';
      return ctx.db.prepare('SELECT COUNT(*) c FROM ' + table + ' WHERE store_key=?' + ex).get(key).c || 0;
    } catch (e) { return 0; }
  }
  function archiveCutoff(key) {
    try { const r = ctx.qKv.get(key + ':archive_cutoff'); return r ? (+r.v || 0) : 0; } catch (e) { return 0; }
  }
  /* big 表 member_id 外键口径: 会员行不存在(散客/已删/孤儿)落 '' 哨兵, 不写孤儿外键 */
  function bigMemberId(key, o) {
    const mid = String((o && o.memberId) || '');
    if (!mid) return '';
    try {
      const r = ctx.db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?').get(key, mid);
      return r ? mid : '';
    } catch (e) { return ''; }
  }
  function indexBig(key, parsed, truncated, changedFields) {
    const truncOf = f => truncated === true || !!(truncated && truncated[f]);
    ensureSentinel(key); // T562 散客账单外键哨兵
    const deadSet = {}; for (const id of deletedMembers(key)) deadSet[id] = 1; // T591 墓碑会员不回灌
    const cutoff = archiveCutoff(key);
    const stats = {};
    for (const field of Object.keys(ctx.BIG_FIELDS)) {
      const arr = parsed[field];
      if (!Array.isArray(arr)) continue;
      if (changedFields && !changedFields[field] && bigCount(key, ctx.BIG_FIELDS[field]) > 0) {
        stats[field] = { upserted: 0, deleted: 0, total: bigCount(key, ctx.BIG_FIELDS[field]), skipped: true };
        continue;
      }
      const table = ctx.BIG_FIELDS[field];
      /* T708/T709 大表增量: 行 JSON 内存缓存比对, 未变更行不再逐行 sha256,
         也不再每次全表 SELECT id,hash。缓存冷启动一次性载入(截断模式只载
         本批 id), 事务成功后才更新缓存, 回滚不污染。 */
      const cacheKey = key + '|' + field;
      let cache = ctx._bigRowCache[cacheKey];
      const useCache = arr.length > ctx.BIG_LIMIT[field] || !!cache;
      const existing = {};
      const pendingSets = [], pendingDels = [];
      if (useCache) {
        if (!cache || (!truncOf(field) && !cache._complete)) {
          cache = new Map();
          if (truncOf(field)) {
            const ids = arr.filter(o => o && o.id != null).map(o => String(o.id));
            for (let i = 0; i < ids.length; i += 500) {
              const chunk = ids.slice(i, i + 500);
              const ph = chunk.map(() => '?').join(',');
              for (const r of ctx.db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(key, ...chunk)) cache.set(r.id, r.json);
            }
          } else {
            for (const r of ctx.db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=?').all(key)) cache.set(r.id, r.json);
            cache._complete = true;
          }
          ctx._bigRowCache[cacheKey] = cache;
        }
      } else if (truncOf(field)) {
        const ids = arr.filter(o => o && o.id != null).map(o => String(o.id));
        for (let i = 0; i < ids.length; i += 500) {
          const chunk = ids.slice(i, i + 500);
          const ph = chunk.map(() => '?').join(',');
          for (const r of ctx.db.prepare('SELECT id,hash FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(key, ...chunk)) existing[r.id] = r.hash;
        }
      } else {
        for (const r of ctx.db.prepare('SELECT id,hash FROM ' + table + ' WHERE store_key=?').all(key)) existing[r.id] = r.hash;
      }
      const seen = {};
      let up = 0, del = 0;
      const upMember = ctx.db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json');
      const upBill = ctx.db.prepare('INSERT INTO big_bills(store_key,id,member_id,member_phone,ts,total,hash,json) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,total=excluded.total,hash=excluded.hash,json=excluded.json');
      const upLedger = ctx.db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,type=excluded.type,amount=excluded.amount,hash=excluded.hash,json=excluded.json');
      const tx = writeTx(() => {
        for (const o of arr) {
          if (!o || typeof o !== 'object' || o.id == null) continue;
          const id = String(o.id);
          if (field === 'members' && (id === '' || deadSet[id])) continue;
          if (field !== 'members' && cutoff && rowTs(o) && rowTs(o) < cutoff) continue; // 已归档不回灌
          seen[id] = 1;
          /* 行指纹 = 整行 JSON 哈希: 备注/公司/商品名数量价格等任一字段变化都必须落 big 表,
             只拼关键字段会漏更新(big json 留旧值)。旧指纹行在该字段下次变化时全量重写自愈。 */
          const json = JSON.stringify(o);
          if (useCache && cache.get(id) === json) continue; // 未变更: 免 sha256
          const h = sha256(Buffer.from(json, 'utf8'));
          if (!useCache && existing[id] === h) continue;
          if (field === 'members') upMember.run(key, id, String(o.phone || ''), String(o.cardNo || ''), String(o.name || ''), String(o.level || ''), +o.balance || 0, +o.points || 0, +o.totalSpent || 0, String(o.joinedAt || ''), String(o.phone || '').split('').reverse().join(''), h, json);
          else if (field === 'bills') upBill.run(key, id, bigMemberId(key, o), String(o.memberPhone || ''), rowTs(o), +(o.paid != null ? o.paid : (o.total || o.amount)) || 0, h, json);
          else upLedger.run(key, id, bigMemberId(key, o), String(o.phone || o.memberPhone || ''), rowTs(o), String(o.type || ''), +o.amount || 0, h, json);
          if (useCache) pendingSets.push([id, json]);
          up++;
        }
        /* 会员流水只增不删: 内存截断/归档移出的旧流水在 big_ledger 永久保留,
           物理删除只走显式 archiveOld 归档迁移。否则截断一次历史全丢。 */
        if (!truncOf(field) && field !== 'memberLedger') {
          const delStmt = ctx.db.prepare('DELETE FROM ' + table + ' WHERE store_key=? AND id=?');
          const knownIds = useCache ? [...cache.keys()] : Object.keys(existing);
          for (const id of knownIds) if (!seen[id] && id !== '') { delStmt.run(key, id); if (useCache) pendingDels.push(id); del++; } // ''=哨兵不删
        }
      });
      tx();
      if (useCache) { // 事务落库后才更新缓存
        for (const [id, json] of pendingSets) cache.set(id, json);
        for (const id of pendingDels) cache.delete(id);
      }
      stats[field] = { upserted: up, deleted: del, total: bigCount(key, table) };
    }
    return stats;
  }
  function bigStats(key) {
    try {
      const m = ctx.db.prepare("SELECT COUNT(*) c, COALESCE(SUM(balance),0) bal, COALESCE(SUM(points),0) pts FROM big_members WHERE store_key=? AND id<>''").get(key);
      return { ok: true, members: m.c, memberBalance: m.bal, memberPoints: m.pts,
        bills: bigCount(key, 'big_bills'), ledger: bigCount(key, 'big_ledger'),
        archiveBills: bigCount(key, 'big_archive_bills'), archiveLedger: bigCount(key, 'big_archive_ledger'),
        archiveCutoff: archiveCutoff(key) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function bigSearch(key, q, limit) {
    try {
      q = String(q || '').trim();
      limit = Math.max(1, Math.min(200, limit || 50));
      if (!q) return { ok: true, rows: [] };
      const clean = q.replace(/[%_]/g, '');
      const seen = {}; const out = [];
      const pushRows = rows => { for (const r of rows) { const o = JSON.parse(r.json);
        if (!seen[o.id]) { seen[o.id] = 1; out.push(o); } } };
      pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone=? LIMIT ?').all(key, q, limit));
      if (out.length < limit) pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND card_no=? LIMIT ?').all(key, q, limit));
      /* 前缀用范围查询走索引(LIKE 中文前缀不走索引, 千万级实测扫全表) */
      const hi = clean + '\ufffd';
      if (out.length < limit) pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone>=? AND phone<? LIMIT ?').all(key, clean, hi, limit));
      if (out.length < limit) pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND card_no>=? AND card_no<? LIMIT ?').all(key, clean, hi, limit));
      if (out.length < limit) pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND name>=? AND name<? LIMIT ?').all(key, clean, hi, limit));
      /* T739 尾号后缀: phone_rev 反转索引做前缀范围查询, 不扫全表 */
      if (!out.length && /^\d{3,}$/.test(clean)) {
        const rev = clean.split('').reverse().join('');
        pushRows(ctx.db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone_rev>=? AND phone_rev<? LIMIT ?').all(key, rev, rev + '\ufffd', limit));
      }
      if (!out.length) { /* 包含匹配(姓名/号码中间段): 先只查 id 走覆盖索引,
          再按 id 取 json, 不再 SELECT json 全表扫(10万会员 P95 670ms 根源) */
        const like = '%' + clean + '%';
        const ids = [];
        for (const col of ['phone', 'name']) {
          for (const r of ctx.db.prepare('SELECT id FROM big_members WHERE store_key=? AND id<>\'\' AND ' + col + ' LIKE ? LIMIT ?').all(key, like, limit))
            if (!ids.includes(r.id)) ids.push(r.id);
          if (ids.length >= limit) break;
        }
        if (ids.length) {
          const ph = ids.map(() => '?').join(',');
          const byId = {};
          for (const r of ctx.db.prepare('SELECT id,json FROM big_members WHERE store_key=? AND id IN (' + ph + ')').all(key, ...ids)) byId[r.id] = r.json;
          pushRows(ids.filter(id => byId[id]).map(id => ({ json: byId[id] })));
        }
      }
      return { ok: true, rows: out.slice(0, limit) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), rows: [] }; }
  }
  /* T567 游标分页复合游标 (ts,id): 同毫秒批量单翻页不遗漏不重复。
     用法: 第一页不带游标, 后续页传上一页返回的 nextCursor({ts,id}),
     或等价的 beforeTs+beforeId。单独 beforeTs 是严格 ts< 的时间过滤, 不是翻页游标。 */
  function bigPage(key, kind, opts) {
    try {
      opts = opts || {};
      const table = kind === 'ledger' ? (opts.archive ? 'big_archive_ledger' : 'big_ledger')
        : kind === 'members' ? 'big_members'
        : (opts.archive ? 'big_archive_bills' : 'big_bills');
      const limit = Math.max(1, Math.min(1000, opts.limit || 100));
      const offset = Math.max(0, opts.offset || 0);
      let where = 'store_key=?'; const args = [key];
      if (kind === 'members') where += " AND id<>''"; // 哨兵会员不进列表
      if (opts.memberId && kind !== 'members') { where += ' AND member_id=?'; args.push(String(opts.memberId)); }
      if (opts.memberPhone && kind !== 'members') { where += ' AND member_phone=?'; args.push(String(opts.memberPhone)); }
      if (opts.fromTs && kind !== 'members') { where += ' AND ts>=?'; args.push(+opts.fromTs); }
      if (opts.toTs && kind !== 'members') { where += ' AND ts<=?'; args.push(+opts.toTs); }
      const cur = (opts.cursor && typeof opts.cursor === 'object') ? opts.cursor
        : (opts.beforeId != null && opts.beforeTs != null ? { ts: opts.beforeTs, id: opts.beforeId } : null);
      if (cur && kind !== 'members') {
        where += ' AND (ts<? OR (ts=? AND id<?))';
        args.push(+cur.ts, +cur.ts, String(cur.id));
      } else if (opts.beforeTs && kind !== 'members') { where += ' AND ts<?'; args.push(+opts.beforeTs); }
      if (opts.level && kind === 'members') { where += ' AND level=?'; args.push(String(opts.level)); }
      const total = ctx.db.prepare('SELECT COUNT(*) c FROM ' + table + ' WHERE ' + where).get(...args).c;
      const order = kind === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
      const cols = kind === 'members' ? 'id,json' : 'id,ts,json';
      const rows = ctx.db.prepare('SELECT ' + cols + ' FROM ' + table + ' WHERE ' + where + ' ORDER BY ' + order + ' LIMIT ? OFFSET ?')
        .all(...args, limit, offset);
      const last = rows[rows.length - 1];
      const nextCursor = (kind !== 'members' && last) ? { ts: last.ts, id: last.id } : null;
      return { ok: true, total, limit, offset, nextCursor,
        hasMore: offset + rows.length < total,
        rows: rows.map(r => JSON.parse(r.json)) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), rows: [], total: 0 }; }
  }
  /* T591 删会员真生效: 落墓碑(旧窗口整存带回也过滤) + state_fields 同步删会员并把其
     账单/流水 memberId 置 ''(账目保留备查) + big 表删行/断关联, 一事务完成。
     不 bump rev: 界面删后紧接着的整存 expectedRev 仍对得上, 墓碑负责防复活。 */
  function bigDeleteMember(key, id) {
    try {
      id = String(id);
      if (!id) return { ok: false, error: 'member_id_required' };
      ensureSentinel(key);
      let removedFromState = 0, detached = 0;
      const tx = writeTx(() => {
        const dead = deletedMembers(key);
        if (!dead.includes(id)) dead.push(id);
        ctx.upKv.run(key + ':deleted_members', JSON.stringify(dead), Date.now());
        for (const field of ['members', 'bills', 'memberLedger']) {
          const row = ctx.db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
          if (!row) continue;
          let arr; try { arr = JSON.parse(row.json); } catch (e) { continue; }
          if (!Array.isArray(arr)) continue;
          let changed = false;
          if (field === 'members') {
            const before = arr.length;
            arr = arr.filter(m => !(m && String(m.id) === id));
            removedFromState = before - arr.length;
            changed = removedFromState > 0;
          } else {
            for (const o of arr)
              if (o && o.memberId != null && String(o.memberId) === id) {
                o.memberId = ''; o.memberDeleted = true; detached++; changed = true;
              }
          }
          if (changed) {
            const json = JSON.stringify(arr);
            ctx.upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
          }
        }
        for (const t of ['big_bills', 'big_ledger', 'big_archive_bills', 'big_archive_ledger'])
          detached += ctx.db.prepare('UPDATE ' + t + " SET member_id='' WHERE store_key=? AND member_id=?").run(key, id).changes || 0;
        ctx.db.prepare('DELETE FROM big_members WHERE store_key=? AND id=?').run(key, id);
      });
      tx();
      ctx._bigRowCache = {}; // 删会员断关联改了 big 行, 行缓存失效重载
      return { ok: true, removedFromState, detached, tombstone: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function archiveOld(key, cutoffTs) {
    try {
      cutoffTs = +cutoffTs || 0;
      if (!cutoffTs) return { ok: false, error: 'cutoff required' };
      /* cutoff 只进不退: 回退会让已归档账单在下次 save 时重复回灌 big_bills */
      cutoffTs = Math.max(cutoffTs, archiveCutoff(key));
      let bills = 0, ledger = 0;
      const tx = writeTx(() => {
        bills = ctx.db.prepare('INSERT OR IGNORE INTO big_archive_bills SELECT * FROM big_bills WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs).changes || 0;
        ctx.db.prepare('DELETE FROM big_bills WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs);
        ledger = ctx.db.prepare('INSERT OR IGNORE INTO big_archive_ledger SELECT * FROM big_ledger WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs).changes || 0;
        ctx.db.prepare('DELETE FROM big_ledger WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs);
        ctx.upKv.run(key + ':archive_cutoff', String(cutoffTs), Date.now());
      });
      tx();
      ctx._bigRowCache = {}; // 归档移走 big 行, 行缓存失效重载
      return { ok: true, bills, ledger, cutoff: cutoffTs };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function bucketOf(id, n) {
    let h = 0x811c9dc5; const s = String(id);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16;
    return (h >>> 0) % n;
  }
  /* 99: KDS PIN 明文永不落库/不同步: 入库与多机出入都剥 kdsPin 键(验证器只在 kds_local_employees) */
  function scrubKdsPin(node, depth) {
    if (!node || typeof node !== 'object' || (depth || 0) > 12) return node;
    if (Array.isArray(node)) { for (const x of node) scrubKdsPin(x, (depth || 0) + 1); return node; }
    if ('kdsPin' in node) delete node.kdsPin;
    for (const k of Object.keys(node)) scrubKdsPin(node[k], (depth || 0) + 1);
    return node;
  }
  /* T450: 多机同步剥敏感键(passHash/密钥/PIN), 只用于 mm 出入, 本机 save 不剥;
     副机推送时主机原有敏感键保留(mmPreserveSecrets), 不被剥空值覆盖 */
  ctx.MM_SECRET_KEYS = { kdsPin: 1, passHash: 1, pass: 1, pinHash: 1, miniSecret: 1,
    mpSecret: 1, mpToken: 1, secret: 1, appSecret: 1, apiKey: 1, api_key: 1,
    unlockCode: 1, managerCode: 1, credential: 1, password: 1 };
  function scrubSecrets(node, depth) {
    if (!node || typeof node !== 'object' || (depth || 0) > 12) return node;
    if (Array.isArray(node)) { for (const x of node) scrubSecrets(x, (depth || 0) + 1); return node; }
    for (const k of Object.keys(node)) {
      if (ctx.MM_SECRET_KEYS[k] || /Secret$/.test(k)) delete node[k];
      else scrubSecrets(node[k], (depth || 0) + 1);
    }
    return node;
  }
  function mmPreserveSecrets(oldV, newV, depth) {
    if (!oldV || !newV || typeof oldV !== 'object' || typeof newV !== 'object' || (depth || 0) > 12) return newV;
    if (Array.isArray(oldV) && Array.isArray(newV)) {
      const byId = {};
      for (const o of oldV) if (o && typeof o === 'object' && o.id != null) byId[String(o.id)] = o;
      newV.forEach((n, i) => {
        const o = (n && typeof n === 'object' && n.id != null && byId[String(n.id)]) || oldV[i];
        if (o) mmPreserveSecrets(o, n, (depth || 0) + 1);
      });
      return newV;
    }
    if (Array.isArray(oldV) || Array.isArray(newV)) return newV;
    for (const k of Object.keys(oldV)) {
      if ((ctx.MM_SECRET_KEYS[k] || /Secret$/.test(k)) && !(k in newV)) newV[k] = oldV[k];
      else if (k in newV) mmPreserveSecrets(oldV[k], newV[k], (depth || 0) + 1);
    }
    return newV;
  }
  /* 多机同桌重复结账防重(服务端兜底): 同 checkoutKey/同桌同开台时间只留一单,
     重复单标 voided+dupCheckout 留审计不计营业额; 分单/已作废不占位(反结账后重结不误杀) */
  function dedupeBillsArr(arr) {
    if (!Array.isArray(arr)) return arr;
    const seen = {};
    for (const b of arr) {
      if (!b || typeof b !== 'object' || b.split || b.voided) continue;
      const ck = b.checkoutKey || (b.tableId && b.openedAt ? b.tableId + '|' + b.openedAt : '');
      if (!ck) continue;
      if (seen[ck]) { b.voided = true; b.dupCheckout = true; }
      else seen[ck] = b.id || 1;
    }
    return arr;
  }
  /* 分片增量备份: 每表64桶, 桶哈希不变不重写; manifest 记录桶哈希/行数 */
Object.assign(ctx, { scrubLogText, scrubLogsInState, extractImages, cleanupOrphanImages, bigFieldActive, parseDateStr, rowDateRaw, rowTs, numField, dedupeById, validateFieldTypes, validateBigArrays, deletedMembers, applyDeletedMembers, bigCount, archiveCutoff, bigMemberId, indexBig, bigStats, bigSearch, bigPage, bigDeleteMember, archiveOld, bucketOf, scrubKdsPin, scrubSecrets, mmPreserveSecrets, dedupeBillsArr });
scrubLogText = function (...a) { return ctx.scrubLogText(...a); };
scrubLogsInState = function (...a) { return ctx.scrubLogsInState(...a); };
extractImages = function (...a) { return ctx.extractImages(...a); };
cleanupOrphanImages = function (...a) { return ctx.cleanupOrphanImages(...a); };
bigFieldActive = function (...a) { return ctx.bigFieldActive(...a); };
parseDateStr = function (...a) { return ctx.parseDateStr(...a); };
rowDateRaw = function (...a) { return ctx.rowDateRaw(...a); };
rowTs = function (...a) { return ctx.rowTs(...a); };
numField = function (...a) { return ctx.numField(...a); };
dedupeById = function (...a) { return ctx.dedupeById(...a); };
validateFieldTypes = function (...a) { return ctx.validateFieldTypes(...a); };
validateBigArrays = function (...a) { return ctx.validateBigArrays(...a); };
deletedMembers = function (...a) { return ctx.deletedMembers(...a); };
applyDeletedMembers = function (...a) { return ctx.applyDeletedMembers(...a); };
bigCount = function (...a) { return ctx.bigCount(...a); };
archiveCutoff = function (...a) { return ctx.archiveCutoff(...a); };
bigMemberId = function (...a) { return ctx.bigMemberId(...a); };
indexBig = function (...a) { return ctx.indexBig(...a); };
bigStats = function (...a) { return ctx.bigStats(...a); };
bigSearch = function (...a) { return ctx.bigSearch(...a); };
bigPage = function (...a) { return ctx.bigPage(...a); };
bigDeleteMember = function (...a) { return ctx.bigDeleteMember(...a); };
archiveOld = function (...a) { return ctx.archiveOld(...a); };
bucketOf = function (...a) { return ctx.bucketOf(...a); };
scrubKdsPin = function (...a) { return ctx.scrubKdsPin(...a); };
scrubSecrets = function (...a) { return ctx.scrubSecrets(...a); };
mmPreserveSecrets = function (...a) { return ctx.mmPreserveSecrets(...a); };
dedupeBillsArr = function (...a) { return ctx.dedupeBillsArr(...a); };
};
