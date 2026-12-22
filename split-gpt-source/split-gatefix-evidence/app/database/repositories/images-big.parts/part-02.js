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
