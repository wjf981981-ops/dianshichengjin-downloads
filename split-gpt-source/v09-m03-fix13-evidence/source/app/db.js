'use strict';
/* 点石成金本地数据库 (SQLite, 主进程)
   - 数据文件: <数据目录>/点石成金.db (WAL, 断电不丢已落账单)
   - 状态按顶层字段增量存 state_fields, 只写改动的字段
   - 图片 dataURL 抽到 <数据目录>/图片/<hash>.<ext>, 状态里只留 dscj-img:// 引用
   - 每日备份到 <数据目录>/备份/, 保留30天
   - 任何失败返回 {ok:false}, 渲染层退回 localStorage, 不白屏 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const IMG_RE = /^data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+/=]+)$/;
const IMG_MIN = 2048; // 小于2KB的小图不外置, 免得文件碎片
const IMG_MAX_BYTES = 4 * 1024 * 1024; // T681 单图上限4MB: 前端先缩放压缩, 超限不进库
function imgMagicOk(buf, ext) { // T680 内容校验: 魔数+结构完整(头尾), 魔数对的垃圾/截断图不进库
  if (!buf || buf.length < 12) return false;
  if (ext === 'png') {
    if (!(buf[0]===0x89&&buf[1]===0x50&&buf[2]===0x4e&&buf[3]===0x47&&
          buf[4]===0x0d&&buf[5]===0x0a&&buf[6]===0x1a&&buf[7]===0x0a)) return false;
    if (buf.toString('ascii',12,16) !== 'IHDR') return false;
    // IEND 块须在文件尾部(容忍尾随空白/零填充)
    const tail = buf.slice(Math.max(0, buf.length - 64));
    const i = tail.indexOf(Buffer.from([0x49,0x45,0x4e,0x44,0xae,0x42,0x60,0x82]));
    if (i < 0) return false;
    for (let j = i + 8; j < tail.length; j++) if (tail[j] !== 0 && tail[j] !== 0x0a && tail[j] !== 0x0d && tail[j] !== 0x20) return false;
    return true;
  }
  if (ext === 'jpeg') {
    if (!(buf[0]===0xff&&buf[1]===0xd8&&buf[2]===0xff)) return false;
    // 须有 EOI(FFD9); 容忍动态照片等在 EOI 后附加数据, 截断图无 EOI 被拒
    for (let i = buf.length - 2; i >= 2; i--) if (buf[i]===0xff&&buf[i+1]===0xd9) return true;
    return false;
  }
  if (ext === 'gif') {
    if (!/^GIF8[79]a$/.test(buf.toString('ascii',0,6))) return false;
    let end = buf.length - 1;
    while (end > 0 && buf[end] === 0) end--;
    return buf[end] === 0x3b; // GIF trailer
  }
  if (ext === 'webp') {
    if (!(buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP')) return false;
    const riffSize = buf.readUInt32LE(4);
    return Math.abs(riffSize + 8 - buf.length) <= 1; // RIFF 尺寸与实际长度自洽(容忍奇数填充)
  }
  return false;
}

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function todayStr(d) {
  d = d || new Date();
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function createDb(opts) {
  const dataDir = opts.dataDir;
  const Database = opts.Database; // 注入以便测试; 主进程传 require('better-sqlite3')
  const dbPath = path.join(dataDir, '点石成金.db');
  const imgDir = path.join(dataDir, '图片');
  const backupDir = path.join(dataDir, '备份');
  let db = null, lastBackup = '', recoveredFromCorrupt = '', recoveredFromBackup = '';
  /* T745: 主库损坏且无可用备份时禁止营业写入(save/mmApply 拒), 恢复备份或
     force 导入备份成功后解除; 全新安装不触发。T747: schema 版本门禁。 */
  let corruptBlock = false;
  /* 备份恢复核实: 清扫上次崩溃残留的明文临时库(.dec-/.validate-/restore-tmp),
     否则解密明文长期留在数据目录。主进程单实例锁下调用, 不会误删在用文件。 */
  try {
    for (const n of fs.readdirSync(dataDir)) {
      if (/^\.(dec|validate)-.*\.db(-wal|-shm)?$/.test(n) || n === '点石成金.db.restore-tmp') {
        const f = path.join(dataDir, n);
        try { if (fs.statSync(f).isFile()) fs.unlinkSync(f); } catch (e) {}
      }
    }
  } catch (e) {}
  /* T708/T709 大表行 JSON 内存缓存(key|field -> Map(id->json), _complete 标记全量):
     增量保存只 stringify 比对, 不再每行 sha256+全表 SELECT id,hash。
     open()/恢复备份时清空, 与库不一致时下次全量重载自愈。 */
  let _bigRowCache = {};
  const SCHEMA_VERSION = 2;
  const BACKUP_RE = /^(点石成金备份-\d{4}-\d{2}-\d{2}(?:-\d{6}(?:-\d{3})?)?|恢复前-\d+)\.db$/;
  /* T800/T600: 每份 .db 备份配 .sha256 校验和 sidecar, 恢复/自动恢复前验;
     sidecar 缺失一律拒绝(删 sidecar 整份替换曾可绕过校验冒充恢复)。
     无 sidecar 的旧备份不再自动/手动恢复, 需维护人员核实后人工补 sidecar。 */
  function backupChecksumOk(file) {
    try {
      const sf = file + '.sha256';
      if (!fs.existsSync(sf)) return false;
      const want = fs.readFileSync(sf, 'utf8').trim().split(/\s+/)[0].toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(want)) return false;
      return sha256(fs.readFileSync(file)) === want;
    } catch (e) { return false; }
  }
  /* 审计189: 校验文件写失败必须抛错, 调用方不得报备份成功——无 sidecar 的
     备份按 T800 一律不可恢复, 报成功等于给商家一份假备份。临时文件+rename
     原子落盘, 写后回读校验, 任一步失败抛 backup_checksum_write_failed。 */
  function writeBackupChecksum(file) {
    const sf = file + '.sha256';
    const tmp = sf + '.tmp-' + process.pid + '-' + Date.now() + '-' +
      Math.random().toString(36).slice(2, 8);
    try {
      fs.writeFileSync(tmp, sha256(fs.readFileSync(file)) + '  ' + path.basename(file) + '\n', 'utf8');
      fs.renameSync(tmp, sf);
    } catch (e) {
      try { fs.unlinkSync(tmp); } catch (_) {}
      throw new Error('backup_checksum_write_failed:' + path.basename(file) + ':' +
        String((e && e.message) || e));
    }
    if (!backupChecksumOk(file))
      throw new Error('backup_checksum_write_failed:' + path.basename(file) + ':verify_mismatch');
    return true;
  }
  /* Gemini审计: 备份加密 AES-256-GCM。密钥独立文件 dataDir/.dscj-backup-key
     (0600, 不在备份目录); 备份文件头 DSCJENC1。旧明文备份兼容恢复,
     新备份一律加密; 校验和 sidecar 对密文计算。密钥丢失则加密备份不可恢复,
     身份文件备份同步带密钥(见 syncIdentityBackup)。 */
  const ENC_MAGIC = Buffer.from('DSCJENC1');
  const IDENTITY_FILES = ['multi-machine.json', 'print-agent.json', 'tool-agent.json', '.dscj-backup-key'];
  const IDENTITY_EXCLUDED = ['pay-channel.json', 'remember-login.enc'];
  function identityBackupDir() { return path.join(backupDir, '身份文件-最新'); }
  function readKeyFile(file) {
    try {
      const hex = fs.readFileSync(file, 'utf8').trim();
      if (!/^[0-9a-fA-F]{64}$/.test(hex)) return null;
      return Buffer.from(hex, 'hex');
    } catch (e) { return null; }
  }
  /* 换机恢复: 根密钥缺失/损坏时先从身份备份找回(清单哈希校验),
     不许直接生成新密钥——新密钥解不开旧加密备份, 等于把备份作废。 */
  function restoreBackupKeyFromIdentity() {
    const src = path.join(identityBackupDir(), '.dscj-backup-key');
    const k = readKeyFile(src);
    if (!k) return null;
    try {
      const manifest = JSON.parse(fs.readFileSync(
        path.join(identityBackupDir(), 'manifest.json'), 'utf8'));
      if (manifest && manifest.files && manifest.files['.dscj-backup-key'] &&
          sha256(fs.readFileSync(src)) !== manifest.files['.dscj-backup-key'])
        return null; // 身份备份密钥被篡改, 不采用
    } catch (e) { /* 无清单时接受手工拷入的密钥文件, 解密认证标签兜底 */ }
    const kf = path.join(dataDir, '.dscj-backup-key');
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(kf, k.toString('hex'), { mode: 0o600 });
    try { fs.chmodSync(kf, 0o600); } catch (e) {}
    return k;
  }
  function backupKey() {
    const kf = path.join(dataDir, '.dscj-backup-key');
    const cur = readKeyFile(kf);
    if (cur) return cur;
    if (fs.existsSync(kf)) { // 损坏密钥隔离留证, 不静默覆盖
      try { fs.renameSync(kf, kf + '.corrupt-' + Date.now()); } catch (e) {}
    }
    const fromIdentity = restoreBackupKeyFromIdentity();
    if (fromIdentity) return fromIdentity;
    const k = crypto.randomBytes(32);
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(kf, k.toString('hex'), { mode: 0o600 });
    try { fs.chmodSync(kf, 0o600); } catch (e) {}
    return k;
  }
  function isEncryptedBackup(file) {
    try {
      const fd = fs.openSync(file, 'r'); const buf = Buffer.alloc(8);
      fs.readSync(fd, buf, 0, 8, 0); fs.closeSync(fd);
      return buf.equals(ENC_MAGIC);
    } catch (e) { return false; }
  }
  function encryptBackupFile(file) {
    if (isEncryptedBackup(file)) return true;
    const plain = fs.readFileSync(file);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', backupKey(), iv);
    const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
    const out = Buffer.concat([ENC_MAGIC, iv, cipher.getAuthTag(), enc]);
    const tmp = file + '.enc-tmp-' + process.pid + '-' + Date.now() + '-' +
      Math.random().toString(36).slice(2, 8);
    const fd = fs.openSync(tmp, 'w', 0o600);
    try { fs.writeSync(fd, out); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    fs.renameSync(tmp, file);
    return true;
  }
  /* 解密到临时明文文件返回路径; 明文旧备份原样返回。调用方负责删临时文件 */
  function decryptBackupToTemp(file) {
    if (!isEncryptedBackup(file)) return { file, temp: false };
    const raw = fs.readFileSync(file);
    if (raw.length < 36) throw new Error('backup_encrypted_truncated:' + path.basename(file));
    const iv = raw.subarray(8, 20), tag = raw.subarray(20, 36);
    const decipher = crypto.createDecipheriv('aes-256-gcm', backupKey(), iv);
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([decipher.update(raw.subarray(36)), decipher.final()]);
    const tmp = path.join(dataDir, '.dec-' + Date.now() + '-' +
      Math.random().toString(36).slice(2, 8) + '.db');
    fs.writeFileSync(tmp, plain, { mode: 0o600 });
    return { file: tmp, temp: true };
  }
  let _pendingRestoreImages = '';
  let _preMigrationBackup = '';
  /* 备份清单(新到旧): 日期名优先, 同名按修改时间 */
  function listBackupFiles() {
    try {
      return fs.readdirSync(backupDir)
        .filter(n => BACKUP_RE.test(n))
        .map(n => { const f = path.join(backupDir, n);
          let mt = 0; try { mt = fs.statSync(f).mtimeMs; } catch (e) {}
          /* 按文件名内嵌时间排序: mtime 会被拷贝/篡改刷新, 不能当新旧依据(T635) */
          let bt = 0;
          const ms = /^恢复前-(\d+)\.db$/.exec(n);
          const ds = /^点石成金备份-(\d{4})-(\d{2})-(\d{2})(?:-(\d{2})(\d{2})(\d{2})(?:-(\d{3}))?)?\.db$/.exec(n);
          if (ms) bt = +ms[1];
          else if (ds) bt = new Date(+ds[1], +ds[2] - 1, +ds[3], +(ds[4] || 0), +(ds[5] || 0), +(ds[6] || 0), +(ds[7] || 0)).getTime();
          return { name: n, file: f, mt, bt }; })
        .sort((a, b) => b.bt - a.bt || b.mt - a.mt || b.name.localeCompare(a.name));
    } catch (e) { return []; }
  }
  /* 校验一份 .db 是否可用: 拷副本打开查 integrity+关键表, 不动原备份文件 */
  function validateDbFile(file, basic) {
    const tmp = path.join(dataDir, '.validate-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.db');
    let vdb = null;
    try {
      if (!fs.existsSync(file) || fs.statSync(file).size === 0) return false;
      if (!backupChecksumOk(file)) return false; // T800 篡改/损坏的备份不恢复
      const _dec = decryptBackupToTemp(file);
      try { fs.copyFileSync(_dec.file, tmp); }
      finally { if (_dec.temp) try { fs.unlinkSync(_dec.file); } catch (e) {} }
      vdb = new Database(tmp);
      /* 10万级大库冷盘 quick_check 随机读页可达百秒(恢复假死): 临时 mmap
         让内核顺序预读, 查完即关, 不长期映射防截断/IO错误 SIGBUS。 */
      try { vdb.pragma('mmap_size = 268435456'); vdb.pragma('cache_size = -65536'); } catch (e) {}
      const chk = vdb.pragma('quick_check', { simple: true });
      try { vdb.pragma('mmap_size = 0'); } catch (e) {}
      if (chk !== 'ok') return false;
      if (basic) { // 迁移前备份: 旧库可能尚无 state 表, 只验能打开+有表
        const bt = vdb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
        if (!bt.length) return false;
      } else {
        const t = vdb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('state_meta','state_fields')").all();
        if (t.length < 2) return false;
      }
      try { // T747: 新版 schema 的备份不许旧版恢复(降级静默丢新字段)
        const sv = vdb.prepare("SELECT v FROM meta WHERE k='schema_version'").get();
        if (sv && (+sv.v || 0) > SCHEMA_VERSION) return false;
      } catch (e) {}
      return true;
    } catch (e) { return false; }
    finally {
      try { if (vdb) vdb.close(); } catch (e) {}
      for (const suf of ['', '-wal', '-shm']) try { fs.unlinkSync(tmp + suf); } catch (e) {}
    }
  }
  /* 把最近一份可用备份拷成主库; 成功返回备份路径 */
  function restoreLatestBackupToMain() {
    for (const b of listBackupFiles()) {
      if (fs.existsSync(dbPath)) return ''; // 主库还在(隔离失败/被占用)绝不覆盖
      if (!validateDbFile(b.file)) continue;
      const tmp = dbPath + '.restore-tmp';
      try {
        try { if (fs.existsSync(tmp) && fs.statSync(tmp).isFile()) fs.unlinkSync(tmp); } catch (e) {}
        const _dec2 = decryptBackupToTemp(b.file);
        try { fs.copyFileSync(_dec2.file, tmp); }
        finally { if (_dec2.temp) try { fs.unlinkSync(_dec2.file); } catch (e) {} }
        for (const suf of ['-wal', '-shm']) try { if (fs.existsSync(dbPath + suf)) fs.unlinkSync(dbPath + suf); } catch (e) {}
        fs.renameSync(tmp, dbPath);
      } catch (e) {
        // 一份恢复拷贝失败不抛穿到空库开业: 清临时文件, 试下一份; 全失败由调用方禁营业
        try { if (fs.existsSync(tmp) && fs.statSync(tmp).isFile()) fs.unlinkSync(tmp); } catch (_) {}
        continue;
      }
      recoveredFromBackup = b.file;
      _pendingRestoreImages = b.file;
      return b.file;
    }
    return '';
  }

  /* 审计classic189 DB005: 旧库约束迁移前先落一份独立可验证备份(VACUUM INTO 同步一致
     快照 + .sha256 sidecar + 回读校验), 任一步失败抛 pre_migration_backup_failed 中止
     迁移——绝不在无后路时重建整表。命名 恢复前-<ts>.db 与现有恢复/清理口径一致,
     可直接走 restoreBackup。已迁移(constraint_v=1)/全新空库不备。 */
  function preMigrationBackupIfNeeded() {
    let tables = [];
    try {
      tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
        .all().map(r => r.name);
    } catch (e) { return ''; }
    if (!tables.length) return '';
    if (tables.includes('meta')) {
      try {
        const r = db.prepare("SELECT v FROM meta WHERE k='constraint_v'").get();
        // fix2: constraint_v=1 却缺列仍要重建, 重建前同样先备份
        if (r && r.v === '1' && !hasMissingColumns()) return '';
      } catch (e) {
        if (/^(migration_failed|pre_migration_backup_failed)/.test(String((e && e.message) || e))) throw e;
      }
    }
    let ts = Date.now(), dest = '';
    do { dest = path.join(backupDir, '恢复前-' + ts + '.db'); ts++; } while (fs.existsSync(dest));
    try {
      fs.mkdirSync(backupDir, { recursive: true });
      db.exec("VACUUM INTO '" + dest.replace(/'/g, "''") + "'");
      encryptBackupFile(dest); // 迁移前备份同样加密, 不留明文账目
      writeBackupChecksum(dest);
      if (!validateDbFile(dest, true)) throw new Error('verify_failed');
    } catch (e) {
      try { fs.unlinkSync(dest); } catch (_) {}
      try { fs.unlinkSync(dest + '.sha256'); } catch (_) {}
      throw new Error('pre_migration_backup_failed:' + String((e && e.message) || e));
    }
    _preMigrationBackup = dest;
    return dest;
  }

  /* T557/T558/T559/T562 约束版表结构: 主键/关键列 NOT NULL(堵 SQLite TEXT 主键可 NULL),
     金额/时间列 CHECK typeof(直写文本金额落不了库), 账单/流水外键到会员(散客用 id='' 哨兵会员),
     KDS 菜品行外键到订单。旧库由 migrateConstraints() 重建迁移, 不丢数据(见下)。 */
  const NUMCHK = c => "CHECK(typeof(" + c + ") IN ('integer','real'))";
  const TABLE_DDL = {
    meta: "CREATE TABLE IF NOT EXISTS meta(k TEXT NOT NULL PRIMARY KEY, v TEXT NOT NULL DEFAULT '')",
    kv: "CREATE TABLE IF NOT EXISTS kv(k TEXT NOT NULL PRIMARY KEY, v TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0)",
    state_meta: "CREATE TABLE IF NOT EXISTS state_meta(store_key TEXT NOT NULL PRIMARY KEY, rev INTEGER NOT NULL DEFAULT 0, writer TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0)",
    state_fields: "CREATE TABLE IF NOT EXISTS state_fields(store_key TEXT NOT NULL, field TEXT NOT NULL, json TEXT NOT NULL DEFAULT 'null', hash TEXT NOT NULL DEFAULT '', PRIMARY KEY(store_key, field))",
    images: "CREATE TABLE IF NOT EXISTS images(hash TEXT NOT NULL PRIMARY KEY, ext TEXT NOT NULL DEFAULT '', size INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL DEFAULT 0)",
    big_members: "CREATE TABLE IF NOT EXISTS big_members(store_key TEXT NOT NULL, id TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', card_no TEXT NOT NULL DEFAULT '', name TEXT NOT NULL DEFAULT '', level TEXT NOT NULL DEFAULT '', balance REAL NOT NULL DEFAULT 0 " + NUMCHK('balance') + ", points REAL NOT NULL DEFAULT 0 " + NUMCHK('points') + ", total_spent REAL NOT NULL DEFAULT 0 " + NUMCHK('total_spent') + ", joined_at TEXT NOT NULL DEFAULT '', phone_rev TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id))",
    big_bills: "CREATE TABLE IF NOT EXISTS big_bills(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), total REAL NOT NULL DEFAULT 0 " + NUMCHK('total') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_ledger: "CREATE TABLE IF NOT EXISTS big_ledger(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), type TEXT NOT NULL DEFAULT '', amount REAL NOT NULL DEFAULT 0 " + NUMCHK('amount') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_archive_bills: "CREATE TABLE IF NOT EXISTS big_archive_bills(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), total REAL NOT NULL DEFAULT 0 " + NUMCHK('total') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_archive_ledger: "CREATE TABLE IF NOT EXISTS big_archive_ledger(store_key TEXT NOT NULL, id TEXT NOT NULL, member_id TEXT NOT NULL DEFAULT '', member_phone TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL DEFAULT 0 CHECK(typeof(ts)='integer'), type TEXT NOT NULL DEFAULT '', amount REAL NOT NULL DEFAULT 0 " + NUMCHK('amount') + ", hash TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', PRIMARY KEY(store_key,id), FOREIGN KEY(store_key,member_id) REFERENCES big_members(store_key,id))",
    big_shards: "CREATE TABLE IF NOT EXISTS big_shards(store_key TEXT NOT NULL, shard TEXT NOT NULL, hash TEXT NOT NULL DEFAULT '', rows INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(store_key,shard))",
    kds_local_orders: "CREATE TABLE IF NOT EXISTS kds_local_orders(client_order_id TEXT NOT NULL PRIMARY KEY, status TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', store_name TEXT NOT NULL DEFAULT '', urge_count INTEGER NOT NULL DEFAULT 0, urged_at INTEGER, json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, checked_out_at INTEGER)",
    kds_local_items: "CREATE TABLE IF NOT EXISTS kds_local_items(client_order_id TEXT NOT NULL, client_item_id TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', qty REAL NOT NULL DEFAULT 0 " + NUMCHK('qty') + ", status TEXT NOT NULL DEFAULT '', present INTEGER NOT NULL DEFAULT 1, json TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(client_order_id,client_item_id), FOREIGN KEY(client_order_id) REFERENCES kds_local_orders(client_order_id) ON DELETE CASCADE)",
    kds_local_events: "CREATE TABLE IF NOT EXISTS kds_local_events(id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL DEFAULT '', client_order_id TEXT NOT NULL DEFAULT '', client_item_id TEXT NOT NULL DEFAULT '', device_id TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, read_at INTEGER, claimed_until INTEGER, claim_id TEXT NOT NULL DEFAULT '')",
    kds_local_devices: "CREATE TABLE IF NOT EXISTS kds_local_devices(device_id TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL DEFAULT '', token TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT '', approved_at INTEGER, created_at INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, emp_no TEXT NOT NULL DEFAULT '', station TEXT NOT NULL DEFAULT '')",
    waiter_snapshot: "CREATE TABLE IF NOT EXISTS waiter_snapshot(id INTEGER NOT NULL PRIMARY KEY CHECK(id=1), json TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL DEFAULT 0)",
    waiter_pay_orders: "CREATE TABLE IF NOT EXISTS waiter_pay_orders(out_trade_no TEXT NOT NULL PRIMARY KEY, table_id TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', amount_fen INTEGER NOT NULL DEFAULT 0 CHECK(typeof(amount_fen)='integer'), status TEXT NOT NULL DEFAULT '', channel TEXT NOT NULL DEFAULT '', trade_no TEXT NOT NULL DEFAULT '', emp_no TEXT NOT NULL DEFAULT '', json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0, paid_at INTEGER)",
    waiter_ops: "CREATE TABLE IF NOT EXISTS waiter_ops(op_id TEXT NOT NULL PRIMARY KEY, type TEXT NOT NULL DEFAULT '', table_id TEXT NOT NULL DEFAULT '', table_name TEXT NOT NULL DEFAULT '', emp_no TEXT NOT NULL DEFAULT '', event_id INTEGER, json TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL DEFAULT 0)",
    kds_local_employees: "CREATE TABLE IF NOT EXISTS kds_local_employees(emp_no TEXT NOT NULL PRIMARY KEY, name TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', dept TEXT NOT NULL DEFAULT '', pin_hash TEXT NOT NULL DEFAULT '', salt TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, disabled INTEGER NOT NULL DEFAULT 0, login_salt TEXT, login_key TEXT)",
    auth_nonces: "CREATE TABLE IF NOT EXISTS auth_nonces(scope TEXT NOT NULL, nonce_key TEXT NOT NULL, payload TEXT NOT NULL DEFAULT '', expires_at INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(scope,nonce_key))",
    _quarantine: "CREATE TABLE IF NOT EXISTS _quarantine(id INTEGER PRIMARY KEY AUTOINCREMENT, tbl TEXT NOT NULL, row_json TEXT NOT NULL, reason TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL DEFAULT 0)"
  };
  const INDEX_DDL = [
    'CREATE INDEX IF NOT EXISTS idx_big_members_phone ON big_members(store_key,phone)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_phone_rev ON big_members(store_key,phone_rev)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_card ON big_members(store_key,card_no)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_name ON big_members(store_key,name)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_level ON big_members(store_key,level,total_spent)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_spent ON big_members(store_key,total_spent DESC)',
    'CREATE INDEX IF NOT EXISTS idx_big_members_bal ON big_members(store_key,balance,points)',
    'CREATE INDEX IF NOT EXISTS idx_big_bills_member_ts ON big_bills(store_key,member_id,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_bills_phone_ts ON big_bills(store_key,member_phone,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_bills_ts ON big_bills(store_key,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_bills_ts_id ON big_bills(store_key,ts DESC,id DESC)',
    'CREATE INDEX IF NOT EXISTS idx_big_ledger_member_ts ON big_ledger(store_key,member_id,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_ledger_ts ON big_ledger(store_key,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_ledger_ts_id ON big_ledger(store_key,ts DESC,id DESC)',
    'CREATE INDEX IF NOT EXISTS idx_big_archive_bills_member_ts ON big_archive_bills(store_key,member_id,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_archive_bills_ts_id ON big_archive_bills(store_key,ts DESC,id DESC)',
    'CREATE INDEX IF NOT EXISTS idx_big_archive_ledger_member_ts ON big_archive_ledger(store_key,member_id,ts)',
    'CREATE INDEX IF NOT EXISTS idx_big_archive_ledger_ts_id ON big_archive_ledger(store_key,ts DESC,id DESC)',
    'CREATE INDEX IF NOT EXISTS idx_kds_local_orders_status ON kds_local_orders(status,created_at)',
    'CREATE INDEX IF NOT EXISTS idx_kds_local_events_unread ON kds_local_events(read_at,id)',
    'CREATE INDEX IF NOT EXISTS idx_waiter_pay_table_status ON waiter_pay_orders(table_id,status,created_at)',
    'CREATE INDEX IF NOT EXISTS idx_waiter_ops_created ON waiter_ops(created_at)'
  ];
  /* V09 M03 fix2: 任一现存表缺 TABLE_DDL 列(缺索引列旧表/constraint_v=1
     却缺列)都必须走整表重建补齐, 不许只靠 constraint_v 标记跳过后在
     建索引时 no such column。期望列由 TABLE_DDL 临时表实测, 不手抄清单。 */
  function hasMissingColumns() {
    for (const name of Object.keys(TABLE_DDL)) {
      const actual = db.pragma('table_info(' + name + ')').map(c => c.name);
      if (!actual.length) continue; // 表不存在由 TABLE_DDL 新建, 非缺列
      const tmp = '__cols_' + name;
      db.exec('DROP TABLE IF EXISTS temp.' + tmp);
      try {
        db.exec(TABLE_DDL[name].replace('CREATE TABLE IF NOT EXISTS ' + name + '(',
          'CREATE TEMP TABLE ' + tmp + '('));
        const expected = db.pragma('temp.table_info(' + tmp + ')').map(c => c.name);
        if (expected.some(c => !actual.includes(c))) return true;
      } finally { try { db.exec('DROP TABLE IF EXISTS temp.' + tmp); } catch (e) {} }
    }
    return false;
  }
  /* 散客/已删会员账单的 member_id='' 指向哨兵会员行, 外键才成立; 哨兵不计入会员数/搜索/列表 */
  function ensureSentinel(key) {
    const j = '{"id":"","_sentinel":true}';
    try { db.prepare("INSERT OR IGNORE INTO big_members(store_key,id,hash,json) VALUES(?,'',?,?)")
      .run(key, sha256(Buffer.from(j, 'utf8')), j); } catch (e) {}
  }
  function createTriggers() {
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS trg_member_del_detach BEFORE DELETE ON big_members WHEN OLD.id<>''
      BEGIN
        INSERT OR IGNORE INTO big_members(store_key,id,json) VALUES(OLD.store_key,'','{"id":"","_sentinel":true}');
        UPDATE big_bills SET member_id='' WHERE store_key=OLD.store_key AND member_id=OLD.id;
        UPDATE big_ledger SET member_id='' WHERE store_key=OLD.store_key AND member_id=OLD.id;
        UPDATE big_archive_bills SET member_id='' WHERE store_key=OLD.store_key AND member_id=OLD.id;
        UPDATE big_archive_ledger SET member_id='' WHERE store_key=OLD.store_key AND member_id=OLD.id;
      END;
      CREATE TRIGGER IF NOT EXISTS trg_sentinel_keep BEFORE DELETE ON big_members WHEN OLD.id=''
      BEGIN SELECT RAISE(ABORT,'sentinel_member'); END;
    `);
  }
  /* T558/T559/T562 旧库约束迁移: 整表重建(NOT NULL/CHECK/外键), 事务内完成, 中断回滚下次重试。
     NULL 主键行/孤儿 KDS 菜品行不硬删: 原样进 _quarantine 留证可查; 孤儿账单 member_id 置 ''
     (账目保留, 只断开不存在的会员关联); 合法文本金额 CAST 归一('12.5'->12.5)。
     审计classic189 B002: 非法数值('abc'/'1,000'/'12abc', 整数列小数'99.9', blob)不再静默
     CAST 成 0/截断——整行原样进 _quarantine(reason=invalid_numeric:列名)保留原值, 主表该行
     仍迁入(金额落 0 待人工核对, 不丢会员/账单行), 并写 meta.migration_invalid_numeric
     供 info().migrationWarnings 提示商家/维护。横扫全部表全部 REAL/INT 列。
     meta.constraint_v=1 后不再重跑。 */
  function validNumericText(v, isInt) {
    if (v == null) return true;
    if (typeof v === 'number') return isFinite(v) && (!isInt || Number.isInteger(v));
    if (typeof v !== 'string') return false; // blob 等一律异常
    const t = v.trim();
    if (t === '') return true; // 空串=缺失, 迁默认值/NULL, 不算异常金额
    return isInt ? /^[+-]?\d+(\.0+)?$/.test(t)
      : /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t);
  }
  function migrateConstraints() {
    let done = false;
    try { const r = db.prepare("SELECT v FROM meta WHERE k='constraint_v'").get(); done = !!(r && r.v === '1'); } catch (e) {}
    if (done && !hasMissingColumns()) { createTriggers(); return; } // fix2 缺列不跳过, 重建补齐保行
    db.pragma('foreign_keys = OFF');
    try {
      const tx = db.transaction(() => {
        db.exec(TABLE_DDL._quarantine);
        const quar = db.prepare('INSERT INTO _quarantine(tbl,row_json,reason,at) VALUES(?,?,?,?)');
        const now = Date.now();
        let invalidNumeric = 0; const invalidTables = {};
        // 孤儿 KDS 菜品行(订单不存在)隔离留证
        try {
          const orphans = db.prepare('SELECT i.* FROM kds_local_items i WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=i.client_order_id)').all();
          for (const r of orphans) quar.run('kds_local_items', JSON.stringify(r), 'orphan_order', now);
          if (orphans.length) db.prepare('DELETE FROM kds_local_items WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=kds_local_items.client_order_id)').run();
        } catch (e) {}
        // 孤儿账单/流水: member_id 置 ''(散客), 账目不丢
        for (const t of ['big_bills', 'big_ledger', 'big_archive_bills', 'big_archive_ledger']) {
          try {
            db.prepare('UPDATE ' + t + " SET member_id='' WHERE member_id IS NULL OR (member_id<>'' AND NOT EXISTS (SELECT 1 FROM big_members m WHERE m.store_key=" + t + '.store_key AND m.id=' + t + '.member_id))').run();
          } catch (e) {}
        }
        for (const name of Object.keys(TABLE_DDL)) {
          if (name === '_quarantine') continue;
          const oldCols = db.pragma('table_info(' + name + ')');
          if (!oldCols.length) { db.exec(TABLE_DDL[name]); continue; }
          const pkCols = oldCols.filter(c => c.pk > 0).sort((a, b) => a.pk - b.pk).map(c => c.name);
          if (pkCols.length) {
            const nullWhere = pkCols.map(c => '"' + c + '" IS NULL').join(' OR ');
            for (const r of db.prepare('SELECT * FROM ' + name + ' WHERE ' + nullWhere).all())
              quar.run(name, JSON.stringify(r), 'null_pk', now);
          }
          const tmp = '__new_' + name;
          db.exec('DROP TABLE IF EXISTS ' + tmp);
          db.exec(TABLE_DDL[name].replace('CREATE TABLE IF NOT EXISTS ' + name + '(', 'CREATE TABLE ' + tmp + '('));
          const newCols = db.pragma('table_info(' + tmp + ')');
          const oldNames = {};
          for (const c of oldCols) oldNames[c.name] = c;
          // B002 横扫: 本表全部数值列的文本/blob 值逐行验, 非法整行隔离留原值
          const numCols = newCols.filter(c => /REAL|INT/.test(c.type || '') && oldNames[c.name]);
          if (numCols.length) {
            const suspect = numCols.map(c =>
              "(typeof(\"" + c.name + "\") IN ('text','blob') AND TRIM(CAST(\"" + c.name + "\" AS TEXT))<>'')").join(' OR ');
            const pkOk = pkCols.length ? ' AND ' + pkCols.map(c => '"' + c + '" IS NOT NULL').join(' AND ') : '';
            let rows = [];
            try { rows = db.prepare('SELECT * FROM ' + name + ' WHERE (' + suspect + ')' + pkOk).all(); } catch (e) {}
            for (const r of rows) {
              const bad = numCols.filter(c =>
                !validNumericText(r[c.name], /INT/.test(c.type || '') && !/REAL/.test(c.type || ''))).map(c => c.name);
              if (bad.length) {
                quar.run(name, JSON.stringify(r), 'invalid_numeric:' + bad.join(','), now);
                invalidNumeric++; invalidTables[name] = (invalidTables[name] || 0) + 1;
              }
            }
          }
          const exprs = newCols.map(c => {
            const dflt = c.dflt_value != null ? c.dflt_value : (/INT|REAL/.test(c.type || '') ? '0' : "''");
            if (!oldNames[c.name]) return dflt;
            let e = '"' + c.name + '"';
            if (/REAL|INT/.test(c.type || '')) {
              const castE = 'CAST(' + e + ' AS ' + (/REAL/.test(c.type || '') ? 'REAL' : 'INTEGER') + ')';
              e = "(CASE WHEN typeof(" + e + ")='text' AND TRIM(" + e + ")='' THEN " +
                (c.notnull ? dflt : 'NULL') + ' ELSE ' + castE + ' END)';
            } else e = 'CAST(' + e + ' AS TEXT)';
            return c.notnull ? 'COALESCE(' + e + ',' + dflt + ')' : e;
          });
          const where = pkCols.length ? ' WHERE ' + pkCols.map(c => '"' + c + '" IS NOT NULL').join(' AND ') : '';
          db.prepare('INSERT INTO ' + tmp + ' SELECT ' + exprs.join(',') + ' FROM ' + name + where).run();
          db.exec('DROP TABLE ' + name);
          db.exec('ALTER TABLE ' + tmp + ' RENAME TO ' + name);
        }
        for (const ix of INDEX_DDL) db.exec(ix);
        // 哨兵会员: 每个出现过的 store_key 一行
        try {
          const keys = db.prepare("SELECT store_key k FROM state_meta UNION SELECT store_key FROM big_bills UNION SELECT store_key FROM big_ledger UNION SELECT store_key FROM big_archive_bills UNION SELECT store_key FROM big_archive_ledger UNION SELECT store_key FROM big_members").all();
          for (const r of keys) if (r.k != null) ensureSentinel(r.k);
        } catch (e) {}
        createTriggers();
        if (invalidNumeric)
          db.prepare("INSERT INTO meta(k,v) VALUES('migration_invalid_numeric',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v")
            .run(JSON.stringify({ count: invalidNumeric, tables: invalidTables, at: now,
              note: '旧库非法金额已隔离保留原值(_quarantine invalid_numeric), 主表金额暂落0请人工核对' }));
        if (_preMigrationBackup)
          db.prepare("INSERT INTO meta(k,v) VALUES('pre_migration_backup',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v")
            .run(path.basename(_preMigrationBackup));
        db.prepare("INSERT INTO meta(k,v) VALUES('constraint_v','1') ON CONFLICT(k) DO UPDATE SET v='1'").run();
      });
      (tx.immediate || tx)();
    } finally { db.pragma('foreign_keys = ON'); }
  }

  function open() {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.mkdirSync(imgDir, { recursive: true });
    try { fs.mkdirSync(backupDir, { recursive: true }); } catch (e) {}
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('wal_autocheckpoint = 1000');
    db.pragma('journal_size_limit = 67108864'); // 72h长跑: WAL封顶64MB, checkpoint后截断不无限涨
    db.pragma('synchronous = FULL');
    db.pragma('foreign_keys = ON');
    db.pragma('busy_timeout = 1000'); // T012: 占用时快速失败, 不让同步保存卡死界面
    /* 同 validateDbFile: 大库冷盘 quick_check 临时 mmap 加速, 查完关映射 */
    try { db.pragma('mmap_size = 268435456'); db.pragma('cache_size = -65536'); } catch (e) {}
    const chk = db.pragma('quick_check', { simple: true });
    try { db.pragma('mmap_size = 0'); } catch (e) {}
    if (chk !== 'ok') throw new Error('integrity:' + chk);
    { // V06-555: 降级先报 schema_too_new, 不许被迁移前备份校验失败掩盖
      let _sv0 = 0;
      try { const r0 = db.prepare("SELECT v FROM meta WHERE k='schema_version'").get(); _sv0 = r0 ? (+r0.v || 0) : 0; } catch (e) {}
      if (_sv0 > SCHEMA_VERSION) throw new Error('schema_too_new: 数据库版本 ' + _sv0 + ' 高于本程序支持的 ' + SCHEMA_VERSION + '，请升级软件后再打开，不要用旧版营业');
    }
    preMigrationBackupIfNeeded(); // DB005: 失败抛错中止, 不带病迁移
    /* V09 M03 fix2: 迁移前 DDL/补列与迁移后索引/回填失败一律
       migration_failed 拒开(不隔离主库、不恢复覆盖、版本不动可重试),
       绝不让 no such column 之类健康旧库错误走损坏隔离丢数据。
       索引绝不在约束迁移前建: 缺 card_no/phone 等索引列的旧表先由
       migrateConstraints() 整表重建补齐全列(缺列落默认值, 行保留),
       之后再建索引; 已迁移库(constraint_v=1)同样在此补建索引。 */
    const migFail = e => {
      const m = String((e && e.message) || e);
      if (/^(migration_failed|schema_too_new|pre_migration_backup_failed)/.test(m)) throw e;
      throw new Error('migration_failed: ' + m);
    };
    try {
      for (const _t of Object.keys(TABLE_DDL)) db.exec(TABLE_DDL[_t]);
      /* T739 旧库补 phone_rev 列(尾号后缀索引) */
      const mcols = db.pragma('table_info(big_members)').map(c => c.name);
      if (mcols.length && !mcols.includes('phone_rev'))
        db.exec("ALTER TABLE big_members ADD COLUMN phone_rev TEXT NOT NULL DEFAULT ''");
      // 旧版 kds_local_devices 无 emp_no/station 列时补列(同库迁移, 不丢已批准设备)
      const cols = db.pragma('table_info(kds_local_devices)').map(c => c.name);
      if (!cols.includes('emp_no')) db.exec('ALTER TABLE kds_local_devices ADD COLUMN emp_no TEXT');
      if (!cols.includes('station')) db.exec('ALTER TABLE kds_local_devices ADD COLUMN station TEXT');
      const ecols = db.pragma('table_info(kds_local_employees)').map(c => c.name);
      if (!ecols.includes('login_salt')) db.exec('ALTER TABLE kds_local_employees ADD COLUMN login_salt TEXT');
      if (!ecols.includes('login_key')) db.exec('ALTER TABLE kds_local_employees ADD COLUMN login_key TEXT');
      if (!ecols.includes('disabled')) db.exec('ALTER TABLE kds_local_employees ADD COLUMN disabled INTEGER DEFAULT 0'); // T029 停用保留账号
      const evcols = db.pragma('table_info(kds_local_events)').map(c => c.name);
      if (evcols.length && !evcols.includes('claimed_until'))
        db.exec('ALTER TABLE kds_local_events ADD COLUMN claimed_until INTEGER');
      if (evcols.length && !evcols.includes('claim_id'))
        db.exec("ALTER TABLE kds_local_events ADD COLUMN claim_id TEXT NOT NULL DEFAULT ''");
    } catch (e) { migFail(e); }
    _bigRowCache = {}; // T708 重开/恢复备份后行缓存失效, 防旧行比对误判未变更
    /* T747 schema 门禁: 库版本高于本程序直接拒开(不隔离健康库、不覆盖)。
       V09 M03: schema_version 只在约束迁移成功后才升。旧顺序先升版本
       再迁移, 迁移失败时库已标新版、constraint_v 未置, 旧版再开撞
       schema_too_new 拒开(部分迁移状态)。新顺序迁移失败版本不动,
       重试靠 constraint_v 缺失, 旧版仍可开(已补列无害)。 */
    let _svBefore = 0;
    {
      try { const r = db.prepare("SELECT v FROM meta WHERE k='schema_version'").get(); _svBefore = r ? (+r.v || 0) : 0; } catch (e) {}
      if (_svBefore > SCHEMA_VERSION) throw new Error('schema_too_new: 数据库版本 ' + _svBefore + ' 高于本程序支持的 ' + SCHEMA_VERSION + '，请升级软件后再打开，不要用旧版营业');
    }
    try { migrateConstraints(); } // T558/T559/T562 旧库约束迁移(事务, 不丢数据)
    catch (e) { migFail(e); } // V09 M03 迁移失败不是损坏, 不隔离主库
    try {
      for (const _ix of INDEX_DDL) db.exec(_ix); // fix2: 索引在迁移补齐全列后建, 失败同拒开不隔离
      /* T739 phone_rev 回填(旧库/约束迁移重建后为空): 一次性, 之后增量维护;
         fix2 移到升版前且失败抛 migration_failed, 不静默留空尾号索引。 */
      const need = db.prepare("SELECT store_key,id,phone FROM big_members WHERE phone<>'' AND phone_rev=''").all();
      if (need.length) {
        const up = db.prepare('UPDATE big_members SET phone_rev=? WHERE store_key=? AND id=?');
        const tx = db.transaction(() => {
          for (const r of need) up.run(String(r.phone).split('').reverse().join(''), r.store_key, r.id);
        });
        (tx.immediate || tx)();
      }
    } catch (e) { migFail(e); }
    if (_svBefore < SCHEMA_VERSION)
      db.prepare("INSERT INTO meta(k,v) VALUES('schema_version',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(String(SCHEMA_VERSION));
    const row = db.prepare("SELECT v FROM meta WHERE k='last_backup'").get();
    if (row) lastBackup = row.v || '';
    return true;
  }

  /* 打开主库; 损坏/零字节/空库但有备份时自动从最近可用备份恢复, 绝不空库开业。
     损坏文件先隔离改名留证; 无可用备份才建空库(recoveredFromCorrupt 供界面强提示)。 */
  {
    let preSize = -1;
    try { preSize = fs.statSync(dbPath).size; } catch (e) {}
    /* T635: 主库文件缺失(误删/杀毒隔离)但备份完好时先自动恢复, 不空库开业。
       全新安装无备份则正常建库。备份全不可用则禁营业(T745)。 */
    if (preSize === -1) {
      try {
        fs.mkdirSync(dataDir, { recursive: true });
        fs.mkdirSync(imgDir, { recursive: true });
        fs.mkdirSync(backupDir, { recursive: true });
        if (listBackupFiles().length) {
          if (restoreLatestBackupToMain()) recoveredFromCorrupt = dbPath + ' (主库缺失，已从备份恢复)';
          else { recoveredFromCorrupt = dbPath + ' (主库缺失且备份不可用)'; corruptBlock = true; }
        }
      } catch (e) {
        // 自动恢复抛错也不许空库开业: 有备份就禁营业等人工恢复
        try {
          if (listBackupFiles().length) {
            recoveredFromCorrupt = dbPath + ' (主库缺失且自动恢复失败)';
            corruptBlock = true;
          }
        } catch (_) {}
      }
    }
    let needRecover = false;
    try {
      open();
      if (preSize === 0) needRecover = true; // 零字节文件被 SQLite 当空库打开
      else {
        try {
          const c1 = db.prepare('SELECT COUNT(*) c FROM state_meta').get().c || 0;
          const c2 = db.prepare('SELECT COUNT(*) c FROM kv').get().c || 0;
          if (!c1 && !c2 && preSize > 0 && listBackupFiles().length) {
            // 库里一条状态都没有但有备份: 疑似被清空/截断, 优先恢复备份
            const hasData = listBackupFiles().some(b => validateDbFile(b.file));
            if (hasData) needRecover = true;
          }
        } catch (e) {}
      }
    } catch (e) {
      // 锁定/权限类错误不是损坏: 不隔离健康库, 直接报失败让渲染层走取新逻辑
      if (/schema_too_new|pre_migration_backup_failed|migration_failed/.test(String((e && e.message) || e))) { // T747/DB005 拒开, 不隔离不覆盖健康主库
        try { if (db) db.close(); } catch (_) {}
        return { ok: false, error: String((e && e.message) || e), dbPath };
      }
      if (preSize > 0 && /locked|busy|EPERM|EACCES|permission/i.test(String((e && e.message) || e))) {
        try { if (db) db.close(); } catch (_) {}
        return { ok: false, error: String((e && e.message) || e), dbPath };
      }
      needRecover = true;
    }
    if (needRecover) {
      try {
        if (db) { try { db.close(); } catch (_) {} db = null; }
        if (fs.existsSync(dbPath) && preSize !== 0) {
          const bad = dbPath + '.损坏-' + Date.now();
          try {
            fs.renameSync(dbPath, bad);
            for (const suf of ['-wal', '-shm']) {
              try { if (fs.existsSync(dbPath + suf)) fs.renameSync(dbPath + suf, bad + suf); } catch (_) {}
            }
            recoveredFromCorrupt = bad;
          } catch (_) {}
        } else if (preSize === 0) {
          recoveredFromCorrupt = dbPath + ' (零字节)';
          try { fs.unlinkSync(dbPath); } catch (_) {}
        }
        if (!restoreLatestBackupToMain()) corruptBlock = true; // T745 无可用备份: 建空库但禁营业写入
        open();
      } catch (e2) {
        return { ok: false, error: String((e2 && e2.message) || e2), dbPath };
      }
    }
  }

  let qMeta, qFields, qHashes, upField, delField, upMeta, qKv, upKv, upImg;
  function prepareStmts() {
    qMeta = db.prepare('SELECT rev, writer FROM state_meta WHERE store_key=?');
    qFields = db.prepare('SELECT field, json FROM state_fields WHERE store_key=?');
    qHashes = db.prepare('SELECT field, hash FROM state_fields WHERE store_key=?');
    upField = db.prepare('INSERT INTO state_fields(store_key,field,json,hash) VALUES(?,?,?,?) ON CONFLICT(store_key,field) DO UPDATE SET json=excluded.json, hash=excluded.hash');
    delField = db.prepare('DELETE FROM state_fields WHERE store_key=? AND field=?');
    upMeta = db.prepare('INSERT INTO state_meta(store_key,rev,writer,updated_at) VALUES(?,?,?,?) ON CONFLICT(store_key) DO UPDATE SET rev=excluded.rev, writer=excluded.writer, updated_at=excluded.updated_at');
    qKv = db.prepare('SELECT v FROM kv WHERE k=?');
    upKv = db.prepare('INSERT INTO kv(k,v,updated_at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated_at=excluded.updated_at');
    upImg = db.prepare('INSERT OR IGNORE INTO images(hash,ext,size,created_at) VALUES(?,?,?,?)');
  }
  prepareStmts();
  /* 写事务一律 BEGIN IMMEDIATE: deferred 事务先读后写升级时报 SQLITE_BUSY_SNAPSHOT,
     busy_timeout 不重试, 多连接并发写会直接丢写。better-sqlite3 与测试垫片均支持 .immediate */
  /* T688 可重入: 外层事务内再调 writeTx 直接执行(同事务), 不再开嵌套事务;
     内层失败抛到外层整单回滚, state 与 big 索引要么全落要么全不落。 */
  let _txDepth = 0;
  function writeTx(fn) {
    return (...args) => {
      if (_txDepth > 0) return fn(...args);
      const tx = db.transaction((...a) => {
        _txDepth++;
        try { return fn(...a); } finally { _txDepth--; }
      });
      return (tx.immediate || tx)(...args);
    };
  }
  /* T665 日志秘密打码(落库前): 手机号保留首尾, 秘密串/令牌/长哈希全打码 */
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

  let _imgRejected = 0; // 本次 save 被拒图片数(超大/伪造), save 结果回给界面提示
  const IMG_KEY_RE = /(avatar|logo|qr|image|img|photo|pic|bgImage|serviceQr|cover|thumb)$/i;
  function extractImages(node, key) {
    if (typeof node === 'string') {
      /* T682 图片白名单: SVG/非法 base64/其他 data:image 一律清掉计数;
         图片字段里的 http(s) 外链不保留(防跟踪/混入脚本图), 只认本机图 */
      if (/^data:image\//i.test(node) && !IMG_RE.test(node)) { _imgRejected++; return ''; }
      if (key && IMG_KEY_RE.test(key) && /^https?:\/\//i.test(node)) { _imgRejected++; return ''; }
      if (node.length < IMG_MIN) {
        // 小图也验内容: 伪造小图同样清掉, 不留破图
        const ms = IMG_RE.exec(node);
        if (ms && !imgMagicOk(Buffer.from(ms[2], 'base64'), ms[1] === 'jpg' ? 'jpeg' : ms[1])) { _imgRejected++; return ''; }
        return node;
      }
      const m = IMG_RE.exec(node);
      if (!m) return node;
      try {
        const buf = Buffer.from(m[2], 'base64');
        const ext = m[1] === 'jpg' ? 'jpeg' : m[1];
        if (buf.length > IMG_MAX_BYTES || !imgMagicOk(buf, ext)) { _imgRejected++; return ''; }
        const hash = sha256(buf);
        const file = path.join(imgDir, hash + '.' + ext);
        if (!fs.existsSync(file)) fs.writeFileSync(file, buf);
        upImg.run(hash, ext, buf.length, Date.now());
        return 'dscj-img://' + hash + '.' + ext;
      } catch (e) { _imgRejected++; return ''; }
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
      for (const r of db.prepare('SELECT json FROM state_fields').all()) scan(r.json);
      for (const t of ['big_members','big_bills','big_ledger','big_archive_bills','big_archive_ledger']) {
        try { for (const r of db.prepare('SELECT json FROM ' + t).all()) scan(r.json); } catch (e) {} }
      try { for (const r of db.prepare('SELECT v FROM kv').all()) scan(r.v); } catch (e) {}
      let removed = 0, bytes = 0, kept = 0;
      const delImg = db.prepare('DELETE FROM images WHERE hash=?');
      for (const name of fs.readdirSync(imgDir)) {
        if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(name)) continue;
        if (refs.has(name)) { kept++; continue; }
        const file = path.join(imgDir, name);
        let mt = 0, size = 0;
        try { const st = fs.statSync(file); mt = st.mtimeMs; size = st.size; } catch (e) { continue; }
        const row = db.prepare('SELECT created_at FROM images WHERE hash=?').get(name.slice(0, 64));
        const born = (row && row.created_at) || mt;
        if (now - born < graceMs) { kept++; continue; }
        try { fs.unlinkSync(file); delImg.run(name.slice(0, 64)); removed++; bytes += size; } catch (e) {}
      }
      // 文件已没、只剩记录的孤儿行一并清
      for (const r of db.prepare('SELECT hash, ext, created_at FROM images').all()) {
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
  const BIG_FIELDS = { members: 'big_members', bills: 'big_bills', memberLedger: 'big_ledger' };
  const BIG_LIMIT = { members: 20000, bills: 30000, memberLedger: 30000 };
  const BIG_CACHE = { members: 2000, bills: 20000, memberLedger: 20000 };
  /* T708/T709 大字段在 state_fields 只存标记 {"_bigField":1,...}, 全量在行级表;
     不再每次结账把 10万账单/会员整字段 JSON 重写落库。load/mm 遇标记走行级表。 */
  function bigFieldActive(key, field) {
    if (!BIG_FIELDS[field]) return false;
    if (bigCount(key, BIG_FIELDS[field]) > BIG_LIMIT[field]) return true;
    try {
      const r = db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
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
  const FIELD_ARRAY = { members: 1, bills: 1, tables: 1, dishes: 1, memberLedger: 1,
    memberLedgerArchive: 1, storeAccounts: 1, cats: 1, areas: 1, types: 1,
    coupons: 1, promos: 1, holds: 1, reservations: 1, queue: 1, waitCall: 1,
    logs: 1, logsArchive: 1, stockItems: 1, inventory: 1, suppliers: 1,
    purchaseOrders: 1, recipes: 1, handovers: 1, handoversArchive: 1,
    payRecords: 1, payRecordsArchive: 1, memberLevels: 1, memberPromos: 1,
    memberCardSchemes: 1, pointsGifts: 1, rechargePacks: 1, dayCloses: 1,
    monthCloses: 1, groups: 1, custFiles: 1, terminals: 1, warehouses: 1,
    employees: 1, staff: 1, staffRoles: 1, dangerAudit: 1, printQueue: 1, smsQueue: 1 };
  const FIELD_OBJECT = { store: 1, settings: 1, theme: 1, seq: 1, memberRules: 1,
    priceCfg: 1, stockRules: 1, payCfg: 1, checkoutCfg: 1, sec: 1, licClock: 1,
    clockGuard: 1, backupMail: 1, dangerAuth: 1, bossAI: 1,
    reservePay: 1, expiryCfg: 1, _bigData: 1 };
  const FIELD_OBJ_ELEMS = { members: 1, bills: 1, tables: 1, dishes: 1,
    memberLedger: 1, storeAccounts: 1 };
  function validateFieldTypes(parsed) {
    const issues = [];
    for (const f of Object.keys(parsed)) {
      const v = parsed[f];
      if (FIELD_ARRAY[f]) {
        if (!Array.isArray(v)) { issues.push(f + ' 应为数组, 实为' + (v === null ? 'null' : typeof v)); continue; }
        if (FIELD_OBJ_ELEMS[f])
          for (let i = 0; i < v.length; i++)
            if (!v[i] || typeof v[i] !== 'object' || Array.isArray(v[i])) {
              issues.push(f + '[' + i + '] 不是对象'); break;
            }
      } else if (FIELD_OBJECT[f]) {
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
    try { const r = qKv.get(key + ':deleted_members'); const a = r ? JSON.parse(r.v) : []; return Array.isArray(a) ? a.map(String) : []; }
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
        try { upKv.run(key + ':deleted_members', JSON.stringify(left), Date.now()); } catch (e) {}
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
      return db.prepare('SELECT COUNT(*) c FROM ' + table + ' WHERE store_key=?' + ex).get(key).c || 0;
    } catch (e) { return 0; }
  }
  function archiveCutoff(key) {
    try { const r = qKv.get(key + ':archive_cutoff'); return r ? (+r.v || 0) : 0; } catch (e) { return 0; }
  }
  /* big 表 member_id 外键口径: 会员行不存在(散客/已删/孤儿)落 '' 哨兵, 不写孤儿外键 */
  function bigMemberId(key, o) {
    const mid = String((o && o.memberId) || '');
    if (!mid) return '';
    try {
      const r = db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?').get(key, mid);
      return r ? mid : '';
    } catch (e) { return ''; }
  }
  function indexBig(key, parsed, truncated, changedFields) {
    const truncOf = f => truncated === true || !!(truncated && truncated[f]);
    ensureSentinel(key); // T562 散客账单外键哨兵
    const deadSet = {}; for (const id of deletedMembers(key)) deadSet[id] = 1; // T591 墓碑会员不回灌
    const cutoff = archiveCutoff(key);
    const stats = {};
    for (const field of Object.keys(BIG_FIELDS)) {
      const arr = parsed[field];
      if (!Array.isArray(arr)) continue;
      if (changedFields && !changedFields[field] && bigCount(key, BIG_FIELDS[field]) > 0) {
        stats[field] = { upserted: 0, deleted: 0, total: bigCount(key, BIG_FIELDS[field]), skipped: true };
        continue;
      }
      const table = BIG_FIELDS[field];
      /* T708/T709 大表增量: 行 JSON 内存缓存比对, 未变更行不再逐行 sha256,
         也不再每次全表 SELECT id,hash。缓存冷启动一次性载入(截断模式只载
         本批 id), 事务成功后才更新缓存, 回滚不污染。 */
      const cacheKey = key + '|' + field;
      let cache = _bigRowCache[cacheKey];
      const useCache = arr.length > BIG_LIMIT[field] || !!cache;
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
              for (const r of db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(key, ...chunk)) cache.set(r.id, r.json);
            }
          } else {
            for (const r of db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=?').all(key)) cache.set(r.id, r.json);
            cache._complete = true;
          }
          _bigRowCache[cacheKey] = cache;
        }
      } else if (truncOf(field)) {
        const ids = arr.filter(o => o && o.id != null).map(o => String(o.id));
        for (let i = 0; i < ids.length; i += 500) {
          const chunk = ids.slice(i, i + 500);
          const ph = chunk.map(() => '?').join(',');
          for (const r of db.prepare('SELECT id,hash FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(key, ...chunk)) existing[r.id] = r.hash;
        }
      } else {
        for (const r of db.prepare('SELECT id,hash FROM ' + table + ' WHERE store_key=?').all(key)) existing[r.id] = r.hash;
      }
      const seen = {};
      let up = 0, del = 0;
      const upMember = db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json');
      const upBill = db.prepare('INSERT INTO big_bills(store_key,id,member_id,member_phone,ts,total,hash,json) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,total=excluded.total,hash=excluded.hash,json=excluded.json');
      const upLedger = db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,type=excluded.type,amount=excluded.amount,hash=excluded.hash,json=excluded.json');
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
          const delStmt = db.prepare('DELETE FROM ' + table + ' WHERE store_key=? AND id=?');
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
      const m = db.prepare("SELECT COUNT(*) c, COALESCE(SUM(balance),0) bal, COALESCE(SUM(points),0) pts FROM big_members WHERE store_key=? AND id<>''").get(key);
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
      pushRows(db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone=? LIMIT ?').all(key, q, limit));
      if (out.length < limit) pushRows(db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND card_no=? LIMIT ?').all(key, q, limit));
      /* 前缀用范围查询走索引(LIKE 中文前缀不走索引, 千万级实测扫全表) */
      const hi = clean + '\ufffd';
      if (out.length < limit) pushRows(db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone>=? AND phone<? LIMIT ?').all(key, clean, hi, limit));
      if (out.length < limit) pushRows(db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND card_no>=? AND card_no<? LIMIT ?').all(key, clean, hi, limit));
      if (out.length < limit) pushRows(db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND name>=? AND name<? LIMIT ?').all(key, clean, hi, limit));
      /* T739 尾号后缀: phone_rev 反转索引做前缀范围查询, 不扫全表 */
      if (!out.length && /^\d{3,}$/.test(clean)) {
        const rev = clean.split('').reverse().join('');
        pushRows(db.prepare('SELECT json FROM big_members WHERE store_key=? AND id<>\'\' AND phone_rev>=? AND phone_rev<? LIMIT ?').all(key, rev, rev + '\ufffd', limit));
      }
      if (!out.length) { /* 包含匹配(姓名/号码中间段): 先只查 id 走覆盖索引,
          再按 id 取 json, 不再 SELECT json 全表扫(10万会员 P95 670ms 根源) */
        const like = '%' + clean + '%';
        const ids = [];
        for (const col of ['phone', 'name']) {
          for (const r of db.prepare('SELECT id FROM big_members WHERE store_key=? AND id<>\'\' AND ' + col + ' LIKE ? LIMIT ?').all(key, like, limit))
            if (!ids.includes(r.id)) ids.push(r.id);
          if (ids.length >= limit) break;
        }
        if (ids.length) {
          const ph = ids.map(() => '?').join(',');
          const byId = {};
          for (const r of db.prepare('SELECT id,json FROM big_members WHERE store_key=? AND id IN (' + ph + ')').all(key, ...ids)) byId[r.id] = r.json;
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
      const total = db.prepare('SELECT COUNT(*) c FROM ' + table + ' WHERE ' + where).get(...args).c;
      const order = kind === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
      const cols = kind === 'members' ? 'id,json' : 'id,ts,json';
      const rows = db.prepare('SELECT ' + cols + ' FROM ' + table + ' WHERE ' + where + ' ORDER BY ' + order + ' LIMIT ? OFFSET ?')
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
        upKv.run(key + ':deleted_members', JSON.stringify(dead), Date.now());
        for (const field of ['members', 'bills', 'memberLedger']) {
          const row = db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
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
            upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
          }
        }
        for (const t of ['big_bills', 'big_ledger', 'big_archive_bills', 'big_archive_ledger'])
          detached += db.prepare('UPDATE ' + t + " SET member_id='' WHERE store_key=? AND member_id=?").run(key, id).changes || 0;
        db.prepare('DELETE FROM big_members WHERE store_key=? AND id=?').run(key, id);
      });
      tx();
      _bigRowCache = {}; // 删会员断关联改了 big 行, 行缓存失效重载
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
        bills = db.prepare('INSERT OR IGNORE INTO big_archive_bills SELECT * FROM big_bills WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs).changes || 0;
        db.prepare('DELETE FROM big_bills WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs);
        ledger = db.prepare('INSERT OR IGNORE INTO big_archive_ledger SELECT * FROM big_ledger WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs).changes || 0;
        db.prepare('DELETE FROM big_ledger WHERE store_key=? AND ts>0 AND ts<?').run(key, cutoffTs);
        upKv.run(key + ':archive_cutoff', String(cutoffTs), Date.now());
      });
      tx();
      _bigRowCache = {}; // 归档移走 big 行, 行缓存失效重载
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
  const MM_SECRET_KEYS = { kdsPin: 1, passHash: 1, pass: 1, pinHash: 1, miniSecret: 1,
    mpSecret: 1, mpToken: 1, secret: 1, appSecret: 1, apiKey: 1, api_key: 1,
    unlockCode: 1, managerCode: 1, credential: 1, password: 1 };
  function scrubSecrets(node, depth) {
    if (!node || typeof node !== 'object' || (depth || 0) > 12) return node;
    if (Array.isArray(node)) { for (const x of node) scrubSecrets(x, (depth || 0) + 1); return node; }
    for (const k of Object.keys(node)) {
      if (MM_SECRET_KEYS[k] || /Secret$/.test(k)) delete node[k];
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
      if ((MM_SECRET_KEYS[k] || /Secret$/.test(k)) && !(k in newV)) newV[k] = oldV[k];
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
  function shardBackup(key) {
    try {
      const dir = path.join(backupDir, '分片');
      fs.mkdirSync(dir, { recursive: true });
      const BUCKETS = 64;
      const manifest = { storeKey: key, at: new Date().toISOString(), buckets: BUCKETS, shards: [] };
      let written = 0, skipped = 0, bytes = 0;
      for (const field of Object.keys(BIG_FIELDS)) {
        const table = BIG_FIELDS[field];
        const rows = db.prepare('SELECT id,hash FROM ' + table + " WHERE store_key=? AND id<>'' ORDER BY id").all(key); // 哨兵会员不进分片
        const buckets = Array.from({ length: BUCKETS }, () => []);
        for (const r of rows) buckets[bucketOf(r.id, BUCKETS)].push(r);
        for (let b = 0; b < BUCKETS; b++) {
          const shard = field + '-' + b;
          const bh = sha256(Buffer.from(buckets[b].map(r => r.id + ':' + r.hash).join('\n'), 'utf8'));
          manifest.shards.push({ shard, field, bucket: b, hash: bh, rows: buckets[b].length });
          const prev = db.prepare('SELECT hash FROM big_shards WHERE store_key=? AND shard=?').get(key, shard);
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
            for (const r of db.prepare('SELECT id,json FROM ' + table + ' WHERE store_key=? AND id IN (' + ph + ')').all(key, ...chunk)) jsonById[r.id] = r.json;
          }
          const body = ids.map(id => jsonById[id] || '').filter(Boolean).join('\n');
          const gz = zlib.gzipSync(Buffer.from(body, 'utf8'), { level: 6 });
          const shardTmp = file + '.tmp-' + process.pid + '-' + Date.now();
          fs.writeFileSync(shardTmp, gz);
          fs.renameSync(shardTmp, file);
          encryptBackupFile(file); // 分片含会员/账单, 与整库备份同等加密
          db.prepare('INSERT INTO big_shards(store_key,shard,hash,rows,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(store_key,shard) DO UPDATE SET hash=excluded.hash,rows=excluded.rows,updated_at=excluded.updated_at')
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
      for (const field of Object.keys(BIG_FIELDS))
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
      try { await db.backup(safetyFile); encryptBackupFile(safetyFile); writeBackupChecksum(safetyFile); }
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
          for (const field of Object.keys(BIG_FIELDS)) {
            if (parsed[field].length <= BIG_LIMIT[field]) {
              const json = JSON.stringify(parsed[field]);
              upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
            }
          }
          const metaS = qMeta.get(key);
          upMeta.run(key, ((metaS && metaS.rev) || 0) + 1, 'shard-restore', Date.now());
        });
        txShard();
      } catch (e) { _bigRowCache = {}; throw e; }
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
      const meta = qMeta.get(key);
      if (!meta) {
        const kv = qKv.get(key);
        return { ok: true, payload: kv ? kv.v : null, rev: 0, writer: '' };
      }
      /* 旧版类型切换 bug 可能同键 kv+state_fields 并存: 以更新时间新者为准自愈 */
      try {
        const kvRow = db.prepare('SELECT v, updated_at FROM kv WHERE k=?').get(key);
        const metaRow = db.prepare('SELECT updated_at FROM state_meta WHERE store_key=?').get(key);
        if (kvRow && kvRow.updated_at && metaRow && kvRow.updated_at > (metaRow.updated_at || 0))
          return { ok: true, payload: kvRow.v, rev: 0, writer: '' };
      } catch (e) {}
      const counts = { members: bigCount(key, 'big_members'), bills: bigCount(key, 'big_bills'), memberLedger: bigCount(key, 'big_ledger') };
      const isBig = Object.keys(BIG_FIELDS).some(f => counts[f] > BIG_LIMIT[f]);
      const obj = {};
      const corruptFields = [];
      const fieldRows = isBig
        ? db.prepare("SELECT field,json FROM state_fields WHERE store_key=? AND field NOT IN ('members','bills','memberLedger')").all(key)
        : qFields.all(key);
      for (const r of fieldRows) {
        /* T577 坏字段不静默消失: 收集并明示拒绝, 界面不得拿残缺状态继续营业/保存固化删除 */
        try { obj[r.field] = JSON.parse(r.json); } catch (e) { corruptFields.push(r.field); }
      }
      if (isBig) {
        const parseBig = (rows, field) => rows.map(r => {
          try { return JSON.parse(r.json); } catch (e) { corruptFields.push(field); return null; }
        }).filter(x => x != null);
        obj.members = parseBig(db.prepare("SELECT json FROM big_members WHERE store_key=? AND id<>'' ORDER BY total_spent DESC, id DESC LIMIT ?").all(key, BIG_CACHE.members), 'members');
        obj.bills = parseBig(db.prepare('SELECT json FROM big_bills WHERE store_key=? ORDER BY ts DESC, id DESC LIMIT ?').all(key, BIG_CACHE.bills), 'bills');
        obj.memberLedger = parseBig(db.prepare('SELECT json FROM big_ledger WHERE store_key=? ORDER BY ts DESC, id DESC LIMIT ?').all(key, BIG_CACHE.memberLedger), 'memberLedger');
        obj._bigData = { truncated: true, totals: counts,
          archiveBills: bigCount(key, 'big_archive_bills'), archiveLedger: bigCount(key, 'big_archive_ledger'),
          cached: { members: obj.members.length, bills: obj.bills.length, memberLedger: obj.memberLedger.length } };
      }
      /* T708/T709 state_fields 大字段标记: 行级表全量重建(数量已降到限内也一样) */
      for (const f of Object.keys(BIG_FIELDS)) {
        if (obj[f] && !Array.isArray(obj[f]) && obj[f]._bigField) {
          const order = f === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
          const excl = f === 'members' ? " AND id<>''" : '';
          obj[f] = db.prepare('SELECT json FROM ' + BIG_FIELDS[f] +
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
      if (corruptBlock && !force)
        return { ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账，请先恢复备份或导入备份文件' };
      const incomingSchema = +parsed._schemaVersion || 1;
      if (incomingSchema > SCHEMA_VERSION)
        return { ok: false, error: 'schema_too_new: 数据版本 ' + incomingSchema + ' 高于本程序支持的 ' + SCHEMA_VERSION + '，请升级软件' };
      parsed._schemaVersion = SCHEMA_VERSION; // T747 落库盖版本戳
      const meta = qMeta.get(key);
      /* T581 严格 CAS: 同 writer 旧窗口(expectedRev 落后)同样拒绝, 不再覆盖新数据;
         force 是显式强制覆盖/导入才放行。rev 只进不退: 落库 rev 至少 meta.rev+1。 */
      if (meta && !force && (meta.rev || 0) !== (expectedRev || 0)) {
        return { ok: false, conflict: true, rev: meta.rev || 0,
          error: 'save_conflict: 数据已被其他窗口更新(rev ' + (meta.rev || 0) + ')，本窗口基于旧版本(rev ' + (expectedRev || 0) + ')，已拒绝覆盖，请刷新后重试' };
      }
      scrubLogsInState(parsed); // T665 日志落库前打码
      _imgRejected = 0;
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
        const qMem = db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?');
        let stateMemberIds = null;
        for (const field of ['bills', 'memberLedger']) {
          if (!Array.isArray(parsed[field])) continue;
          for (const o of parsed[field]) {
            if (!o || o.memberId == null || o.memberId === '' || known[String(o.memberId)]) continue;
            if (!missing[String(o.memberId)] && qMem.get(key, String(o.memberId))) { known[String(o.memberId)] = 1; continue; }
            if (stateMemberIds === null) { // 旧库会员只在 state_fields 未索引时兜底核对
              stateMemberIds = {};
              try {
                const r = db.prepare("SELECT json FROM state_fields WHERE store_key=? AND field='members'").get(key);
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
      for (const r of qHashes.all(key)) oldHash[r.field] = r.hash;
      const seen = {};
      const newFieldHash = {}; // 保存性能: 复用字段哈希, 不再为 changedFields 重序列化大字段
      let changed = 0;
      /* T747 字段版本表: 旧版 payload 没带的新字段不删(降级保存不静默丢新功能数据) */
      let fieldSchema = {};
      try { const fr = qKv.get(key + ':field_schema'); if (fr) fieldSchema = JSON.parse(fr.v) || {}; } catch (e) {}
      const truncated = {};
      for (const f of Object.keys(BIG_FIELDS))
        if (Array.isArray(parsed[f]))
          truncated[f] = !!((parsed._bigData && parsed._bigData.truncated) ||
            (!force && String(oldHash[f] || '').startsWith('big:') &&
             parsed[f].length <= BIG_LIMIT[f] &&
             bigCount(key, BIG_FIELDS[f]) > parsed[f].length));
      /* T577/T631 字段保留: payload 没带的旧字段一律不删(同 schema 旧构建不认识的新字段、
         坏字段 load 后 resave 都不被固化删除)。真要删字段须显式 _deletedFields:[...],
         整库替换须显式 _replaceAll:true(导入快照), 两者都是调用方明示动作。 */
      const deletedFields = Array.isArray(parsed._deletedFields) ? parsed._deletedFields.map(String) : [];
      const replaceAll = parsed._replaceAll === true;
      delete parsed._deletedFields; delete parsed._replaceAll;
      if (replaceAll) { try { upKv.run(key + ':deleted_members', '[]', Date.now()); } catch (e) {} }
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
            const r = db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
            if (r) { try { JSON.parse(r.json); } catch (e) { preserveCorrupt[field] = 1; warnings.push('字段 ' + field + ' 原数据损坏，本次空值未覆盖，已保留待恢复'); } }
          } catch (e) {}
        }
      }
      const tx = writeTx(() => {
        for (const field of Object.keys(parsed)) {
          seen[field] = 1;
          if (preserveCorrupt[field]) continue;
          /* 大数据截断缓存不覆盖 state_fields 全量兜底, 全量在行级表 */
          if (BIG_FIELDS[field] && truncated[field] && Array.isArray(parsed[field])) continue;
          /* T708/T709 超限大字段只存标记, 全量走行级表增量(indexBig 缓存比对);
             省掉整字段 stringify+sha256+整写落库。newFieldHash 留空 =>
             changedFields 恒 true, indexBig 每存必比对, 只写变更行。 */
          if (BIG_FIELDS[field] && Array.isArray(parsed[field]) &&
              parsed[field].length > BIG_LIMIT[field]) {
            if (!String(oldHash[field] || '').startsWith('big:')) {
              upField.run(key, field,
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
          if (oldHash[field] !== h) { upField.run(key, field, json, h); changed++; }
        }
        for (const field of Object.keys(parsed)) fieldSchema[field] = SCHEMA_VERSION;
        for (const field of Object.keys(oldHash)) {
          if (seen[field]) continue;
          if (replaceAll || deletedFields.includes(field)) {
            delField.run(key, field); delete fieldSchema[field]; changed++;
          }
          // 其余没带的字段全部保留(T631), 不静默删
        }
        for (const field of deletedFields)
          if (!seen[field] && !(field in oldHash)) delete fieldSchema[field];
        upKv.run(key + ':field_schema', JSON.stringify(fieldSchema), Date.now());
        db.prepare('DELETE FROM kv WHERE k=?').run(key); // 对象表示与 kv 表示互斥
        upMeta.run(key, newRev, writer || parsed._writer || '', Date.now());
        /* T688: big 索引与 state 同一事务, 索引失败整单回滚,
           不再出现状态已落库、行级索引旧值的不一致窗口 */
        const changedFields = {};
        for (const f of Object.keys(BIG_FIELDS)) {
          if (Array.isArray(parsed[f]))
            changedFields[f] = newFieldHash[f] !== undefined
              ? oldHash[f] !== newFieldHash[f] : true;
        }
        big = indexBig(key, parsed, truncated, changedFields);
      });
      let big = null;
      try { tx(); } catch (e) {
        _bigRowCache = {}; // 事务回滚后行缓存可能超前于库, 清空重载
        return { ok: false, error: 'big_index_failed:' + String((e && e.message) || e),
          rev: meta ? (meta.rev || 0) : 0, changed: 0, big: null };
      }
      if (corruptBlock && force) corruptBlock = false; // T745 显式恢复落库成功解除禁营业
      return { ok: true, rev: newRev, changed, big, imagesRejected: _imgRejected, warnings };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  /* 图片外置在 <数据目录>/图片, 只备 .db 恢复后 dscj-img:// 全丢。
     每份备份配同名图片目录 点石成金备份-<日期>-图片/; 图片按 hash 命名不可变, 只补缺失/大小不符。 */
  /* T708/T709 Gemini增量保存协议: 只传变更顶层字段(field->JSON字符串),
     未变更大字段不 stringify/parse/校验/索引。CAS rev 与整存一致;
     大字段只索引传入的, 其余行级表不动。force 不走增量(整存)。 */
  function getField(key, field) {
    try {
      const r = db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, field);
      return r ? r.json : null;
    } catch (e) { return null; }
  }
  function saveFields(key, fieldJsons, expectedRev, writer) {
    try {
      if (!fieldJsons || typeof fieldJsons !== 'object' || Array.isArray(fieldJsons))
        return { ok: false, error: 'bad_params' };
      const fields = Object.keys(fieldJsons);
      if (!fields.length || fields.length > 300) return { ok: false, error: 'bad_params' };
      if (corruptBlock)
        return { ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账' };
      const meta = qMeta.get(key);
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
      _imgRejected = 0;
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
      for (const f of Object.keys(BIG_FIELDS))
        if (Array.isArray(obj[f]))
          truncated[f] = !!((obj._bigData && obj._bigData.truncated) ||
            bigCount(key, BIG_FIELDS[f]) > obj[f].length);
      let changed = 0, big = null;
      const tx = writeTx(() => {
        for (const field of Object.keys(obj)) {
          if (BIG_FIELDS[field] && truncated[field] && Array.isArray(obj[field])) {
            const c = bigCount(key, BIG_FIELDS[field]);
            upField.run(key, field,
              JSON.stringify({ _bigField: 1, field, count: c }), 'big:' + c);
            continue;
          }
          if (BIG_FIELDS[field] && Array.isArray(obj[field]) &&
              obj[field].length > BIG_LIMIT[field]) {
            upField.run(key, field,
              JSON.stringify({ _bigField: 1, field, count: obj[field].length }),
              'big:' + obj[field].length);
            changed++; continue;
          }
          const json = JSON.stringify(obj[field]);
          if (json === undefined) continue;
          upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
          changed++;
        }
        upMeta.run(key, newRev, writer || '', Date.now());
        const changedFields = {};
        for (const f of Object.keys(BIG_FIELDS))
          if (Array.isArray(obj[f])) changedFields[f] = true;
        big = indexBig(key, obj, truncated, changedFields);
      });
      try { tx(); } catch (e) {
        _bigRowCache = {};
        return { ok: false, error: 'big_index_failed:' + String((e && e.message) || e), rev: meta.rev || 0 };
      }
      return { ok: true, rev: newRev, changed, big, imagesRejected: _imgRejected,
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
        if (BIG_FIELDS[f]) return { ok: false, error: 'big_field_in_fields:' + f };
      const rowFields = Object.keys(rows);
      if (!rowFields.length) return { ok: false, error: 'bad_params:no_rows' };
      let totalRows = 0;
      for (const f of rowFields) {
        if (!BIG_FIELDS[f]) return { ok: false, error: 'bad_row_field:' + f };
        const d = rows[f];
        if (!d || !Array.isArray(d.upsert) || !Array.isArray(d.delete))
          return { ok: false, error: 'bad_params:' + f };
        totalRows += d.upsert.length + d.delete.length;
        if (d.upsert.some(j => typeof j !== 'string' || j.length > 1024 * 1024) ||
            d.delete.some(id => typeof id !== 'string' || !id || id.length > 128))
          return { ok: false, error: 'bad_params:' + f };
      }
      if (totalRows > 10000) return { ok: false, error: 'too_many_rows:' + totalRows };
      if (corruptBlock)
        return { ok: false, error: 'db_corrupt_no_backup: 数据库损坏且无可用备份，已禁止营业记账' };
      const meta = qMeta.get(key);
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
      _imgRejected = 0;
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
          upField.run(key, field, json, sha256(Buffer.from(json, 'utf8')));
        }
        const upMember = db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json');
        const upBill = db.prepare('INSERT INTO big_bills(store_key,id,member_id,member_phone,ts,total,hash,json) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,total=excluded.total,hash=excluded.hash,json=excluded.json');
        const upLedger = db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET member_id=excluded.member_id,member_phone=excluded.member_phone,ts=excluded.ts,type=excluded.type,amount=excluded.amount,hash=excluded.hash,json=excluded.json');
        for (const f of rowFields) {
          const table = BIG_FIELDS[f];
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
            const delStmt = db.prepare('DELETE FROM ' + table + ' WHERE store_key=? AND id=?');
            for (const id of rows[f].delete) {
              if (id === '') continue;
              del += delStmt.run(key, id).changes || 0;
              cacheUpdates.push([key + '|' + f, id, null]);
            }
          }
          const c = bigCount(key, table);
          upField.run(key, f, JSON.stringify({ _bigField: 1, field: f, count: c }), 'big:' + c);
          big[f] = { upserted: up, deleted: del, total: c };
        }
        upMeta.run(key, newRev, writer || '', Date.now());
      });
      try { tx(); } catch (e) {
        _bigRowCache = {};
        return { ok: false, error: 'big_index_failed:' + String((e && e.message) || e), rev: meta.rev || 0 };
      }
      for (const [ck, id, json] of cacheUpdates) {
        const cache = _bigRowCache[ck];
        if (!cache) continue;
        if (json === null) cache.delete(id); else cache.set(id, json);
      }
      return { ok: true, rev: newRev, big, imagesRejected: _imgRejected,
        warnings: _val.warnings, incremental: true, rowLevel: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }

  function backupImageDir(dateStr) { return path.join(backupDir, '点石成金备份-' + dateStr + '-图片'); }
  /* T600 图片按 hash 命名: 备份/恢复都验内容哈希=文件名, 同大小篡改也拒 */
  function imageHashOk(file, name) {
    try { return sha256(fs.readFileSync(file)) === name.slice(0, 64); } catch (e) { return false; }
  }
  /* T680 同类: 备份/恢复只验 hash=文件名不够, hash 名对的垃圾图也能进库;
     再验图片结构。超大真图(旧版本存入)恢复时保留不丢数据, 大小上限只管新进库。 */
  function imageStructOk(file, name) {
    try { return imgMagicOk(fs.readFileSync(file), name.slice(65)); } catch (e) { return false; }
  }
  function syncBackupImages(dateStr) {
    const destDir = backupImageDir(dateStr);
    fs.mkdirSync(destDir, { recursive: true });
    let images = 0, copied = 0, bytes = 0, rejected = 0;
    for (const name of fs.readdirSync(imgDir)) {
      if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(name)) continue;
      const src = path.join(imgDir, name), dst = path.join(destDir, name);
      if (!imageHashOk(src, name) || !imageStructOk(src, name)) { rejected++; continue; } // 源图已损坏/被篡改/非真图不进备份
      const srcSize = fs.statSync(src).size;
      images++; bytes += srcSize;
      if (!fs.existsSync(dst) || !imageHashOk(dst, name)) {
        fs.copyFileSync(src, dst + '.tmp'); fs.renameSync(dst + '.tmp', dst); copied++;
      }
    }
    return { imageDir: destDir, images, copied, bytes, rejected };
  }
  /* 恢复图片: 传备份 .db 路径/图片目录/日期均可; 内容哈希与文件名不符的图拒绝恢复并明示 */
  function restoreBackupImages(src) {
    try {
      let dir = String(src || '');
      const m = /(\d{4}-\d{2}-\d{2})/.exec(path.basename(dir));
      if (/\.db$/.test(dir) && m) dir = path.join(path.dirname(dir), '点石成金备份-' + m[1] + '-图片');
      else if (/^\d{4}-\d{2}-\d{2}$/.test(dir)) dir = backupImageDir(dir);
      if (!fs.existsSync(dir)) return { ok: false, error: 'backup_image_dir_missing:' + dir };
      fs.mkdirSync(imgDir, { recursive: true });
      let images = 0, copied = 0;
      const rejected = [];
      for (const name of fs.readdirSync(dir)) {
        if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(name)) continue;
        const from = path.join(dir, name), to = path.join(imgDir, name);
        images++;
        if (!imageHashOk(from, name) || !imageStructOk(from, name)) { rejected.push(name); continue; }
        if (!fs.existsSync(to) || !imageHashOk(to, name)) {
          fs.copyFileSync(from, to + '.tmp'); fs.renameSync(to + '.tmp', to); copied++;
        }
        const im = /^(.*)\.(png|jpeg|gif|webp)$/.exec(name);
        upImg.run(im[1], im[2], fs.statSync(to).size, Date.now());
      }
      if (rejected.length)
        return { ok: false, error: 'backup_image_checksum_mismatch:' + rejected.join(','),
          imageDir: dir, images, copied, rejected };
      return { ok: true, imageDir: dir, images, copied, rejected };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* T619 本机身份文件进备份: 多机角色/主机地址/副机 token、打印/工具令牌随备份走,
     换机恢复后不用重新配对。支付密钥(pay-channel.json)与本机加密记住密码明确排除并提示。
     注意: 备份目录因此含令牌, 只能本机/可信介质保存, 不要外发。恢复只补缺失文件,
     不覆盖本机现有身份(令牌已轮换时旧备份不能把本机打回旧身份), 哈希对不上拒绝。 */
  function syncIdentityBackup() {
    const dir = identityBackupDir();
    fs.mkdirSync(dir, { recursive: true });
    const files = {};
    for (const name of IDENTITY_FILES) {
      const src = path.join(dataDir, name), dst = path.join(dir, name);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, dst + '.tmp'); fs.renameSync(dst + '.tmp', dst);
        if (name === '.dscj-backup-key') try { fs.chmodSync(dst, 0o600); } catch (e) {}
        files[name] = sha256(fs.readFileSync(dst));
      } else { try { fs.unlinkSync(dst); } catch (e) {} }
    }
    const manifest = { at: new Date().toISOString(), files, excluded: IDENTITY_EXCLUDED,
      note: '含多机/打印令牌，只限本机保存不要外发；pay-channel.json支付密钥与remember-login.enc未备份，换机需重新配置' };
    fs.writeFileSync(path.join(dir, 'manifest.json.tmp'), JSON.stringify(manifest, null, 1), 'utf8');
    fs.renameSync(path.join(dir, 'manifest.json.tmp'), path.join(dir, 'manifest.json'));
    return { dir, files: Object.keys(files), excluded: IDENTITY_EXCLUDED };
  }
  function restoreIdentityFiles() {
    const dir = identityBackupDir();
    const out = { restored: [], skippedExisting: [], rejected: [], excluded: IDENTITY_EXCLUDED, warning: '' };
    let manifest = null;
    try { manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')); } catch (e) {}
    if (!manifest || !manifest.files) {
      out.warning = '备份内无本机身份文件，换机恢复后多机/打印需重新配对';
      return out;
    }
    for (const name of IDENTITY_FILES) {
      if (!manifest.files[name]) continue;
      const src = path.join(dir, name), dst = path.join(dataDir, name);
      if (fs.existsSync(dst)) { out.skippedExisting.push(name); continue; }
      if (!fs.existsSync(src) || sha256(fs.readFileSync(src)) !== manifest.files[name]) {
        out.rejected.push(name); continue;
      }
      fs.copyFileSync(src, dst + '.tmp'); fs.renameSync(dst + '.tmp', dst);
      if (name === '.dscj-backup-key') try { fs.chmodSync(dst, 0o600); } catch (e) {}
      out.restored.push(name);
    }
    if (out.rejected.length)
      out.warning = '身份文件校验失败未恢复(' + out.rejected.join(',') + ')，多机/打印需重新配对';
    return out;
  }
  function pruneBackups(keepDays) {
    const kd = Number.isFinite(+keepDays) && +keepDays > 0
      ? Math.max(1, Math.min(365, Math.floor(+keepDays))) : 30;
    const cutoff = Date.now() - kd * 86400000;
    let removed = 0;
    const delFile = (name) => { try { fs.unlinkSync(path.join(backupDir, name)); removed++; } catch (e) {}
      try { fs.unlinkSync(path.join(backupDir, name + '.sha256')); } catch (e) {} };
    try {
      /* T598: 当日多次备份的独立副本只留最新 12 份(防每小时一份撑爆盘),
         每日一份的日期备份按 keepDays 留。 */
      const stamped = fs.readdirSync(backupDir)
        .filter(n => /^点石成金备份-\d{4}-\d{2}-\d{2}-\d{6}(-\d{3})?\.db$/.test(n))
        .map(n => { let mt = 0; try { mt = fs.statSync(path.join(backupDir, n)).mtimeMs; } catch (e) {} return { n, mt }; })
        .sort((a, b) => b.mt - a.mt);
      stamped.forEach((x, i) => { if (i >= 12 || x.mt < cutoff) delFile(x.n); });
      for (const name of fs.readdirSync(backupDir)) {
        const ms = /^恢复前-(\d+)\.db$/.exec(name);
        if (ms) { if (+ms[1] < cutoff) delFile(name); continue; }
        const m = /^点石成金备份-(\d{4}-\d{2}-\d{2})(\.db|-图片)$/.exec(name);
        if (!m) continue;
        const t = new Date(m[1] + 'T00:00:00').getTime();
        if (t && t < cutoff) {
          try {
            if (m[2] === '.db') delFile(name);
            else { fs.rmSync(path.join(backupDir, name), { recursive: true, force: true }); removed++; }
          } catch (e) {}
        }
      }
    } catch (e) {}
    return removed;
  }

  if (_pendingRestoreImages) {
    try { restoreBackupImages(_pendingRestoreImages); } catch (e) {}
    try { restoreIdentityFiles(); } catch (e) {} // T619 换机自动恢复补本机身份(只补缺失)
    _pendingRestoreImages = '';
  }
  let _backupPromise = null;
  async function backupNow(force, keepDays) {
    // 当天备份必须真更新: 启动/每小时/交班都刷新当天 .db 本体+图片,
    // 旧逻辑当天已备就 skipped, 备份最差旧 24 小时。并发调用合并为一次。
    if (_backupPromise) return _backupPromise;
    _backupPromise = (async () => {
      try {
        /* T598: 每次备份落独立时间戳副本(同日多次互不覆盖, 坏数据刷新后
           还能退到更早一份); 同时更新当日日期名副本兼容旧界面/图片目录。
           自动备份(force=false)距最新一份不足50分钟不重复落盘(每小时一份封顶)。 */
        const p2 = n => String(n).padStart(2, '0');
        let now = new Date(), name = '', dest = '';
        for (;;) { // 同毫秒并发/连点不覆盖上一份时间戳备份
          const stamp = p2(now.getHours()) + p2(now.getMinutes()) + p2(now.getSeconds()) +
            '-' + String(now.getMilliseconds()).padStart(3, '0');
          name = '点石成金备份-' + todayStr(now) + '-' + stamp + '.db';
          dest = path.join(backupDir, name);
          if (!fs.existsSync(dest)) break;
          try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2); } catch (e) {}
          now = new Date();
        }
        const daily = path.join(backupDir, '点石成金备份-' + todayStr(now) + '.db');
        const tmp = dest + '.tmp-' + Date.now();
        try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (e) {}
        await db.backup(tmp);
        if (!force) {
          const latest = listBackupFiles()[0];
          /* 审计189: 最新一份校验不过(无/坏 sidecar)不许按它跳过报成功, 必须真备一份 */
          if (latest && latest.bt && Date.now() - latest.bt < 50 * 60000 &&
              /^点石成金备份-/.test(latest.name) && validateDbFile(latest.file)) {
            // 跳过前真校验最新备份可用(校验和对但内容坏不算), 并补齐图片/身份同步
            try { fs.unlinkSync(tmp); } catch (e) {}
            const imgS = syncBackupImages(todayStr());
            let identityS = null;
            try { identityS = syncIdentityBackup(); }
            catch (e) { return { ok: false, skipped: true, updated: false, file: latest.file,
              error: 'identity_backup_failed:' + String((e && e.message) || e) }; }
            return { ok: true, skipped: true, updated: false, file: latest.file, removed: 0,
              images: imgS.images, identity: identityS };
          }
        }
        fs.renameSync(tmp, dest);
        try { encryptBackupFile(dest); } // Gemini: 新备份加密落盘
        catch (e) { try { fs.unlinkSync(dest); } catch (_) {}
          throw new Error('backup_encrypt_failed:' + String((e && e.message) || e)); }
        try { writeBackupChecksum(dest); } // T800/审计189: 写失败删掉假备份并报错
        catch (e) { try { fs.unlinkSync(dest); } catch (_) {} throw e; }
        try {
          fs.copyFileSync(dest, daily + '.tmp'); fs.renameSync(daily + '.tmp', daily);
          writeBackupChecksum(daily);
        } catch (e) {
          /* 当日副本/其校验写失败同样不报成功(时间戳副本已验证可用, 一并回报) */
          try { fs.unlinkSync(daily + '.tmp'); } catch (_) {}
          return { ok: false, skipped: false, updated: true, file: dest, dailyFile: daily,
            error: 'daily_backup_failed:' + String((e && e.message) || e) };
        }
        lastBackup = new Date().toISOString();
        db.prepare("INSERT INTO meta(k,v) VALUES('last_backup',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(lastBackup);
        const img = syncBackupImages(todayStr());
        let identity = null;
        try { identity = syncIdentityBackup(); } catch (e) { identity = { error: String((e && e.message) || e) }; }
        const removed = pruneBackups(keepDays);
        if (identity && identity.error) // 密钥没进身份备份=换机恢复不了, 不报成功
          return { ok: false, skipped: false, updated: true, file: dest, dailyFile: daily, removed,
            error: 'identity_backup_failed:' + identity.error };
        return { ok: true, skipped: false, updated: true, file: dest, dailyFile: daily, removed, imageDir: img.imageDir, images: img.images, imagesCopied: img.copied, imagesRejected: img.rejected, identity };
      } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
      finally { _backupPromise = null; }
    })();
    return _backupPromise;
  }

  /* 从备份恢复整库(UI 入口后端): 只认备份目录里的备份文件;
     恢复前先把当前库另存 恢复前-<时间>.db 留后路(不覆盖要恢复的那份),
     再停机替换主库文件+补图片+重开。图片只增不删, 现有图片不会丢。 */
  async function restoreBackup(nameOrFile) {
    let safetyFile = '', replaced = false;
    try {
      const base = path.basename(String(nameOrFile || ''));
      if (!BACKUP_RE.test(base))
        return { ok: false, error: 'backup_name_invalid' };
      const src = path.join(backupDir, base);
      if (!fs.existsSync(src)) return { ok: false, error: 'backup_missing:' + base };
      if (!backupChecksumOk(src)) return { ok: false, error: 'backup_checksum_mismatch:' + base }; // T800
      if (!validateDbFile(src)) return { ok: false, error: 'backup_corrupt:' + base };
      let _rts = Date.now();
      do { safetyFile = path.join(backupDir, '恢复前-' + _rts + '.db'); _rts++; }
      while (fs.existsSync(safetyFile) || safetyFile === src);
      try { await db.backup(safetyFile); encryptBackupFile(safetyFile); writeBackupChecksum(safetyFile); } catch (e) {
        /* 审计189: 安全备份本体/校验任一写失败中止恢复, 主库不动, 不留假安全备份 */
        try { fs.unlinkSync(safetyFile); } catch (_) {}
        return { ok: false, error: 'safety_backup_failed:' + String((e && e.message) || e) };
      }
      const keepSafety = safetyFile;
      try { db.close(); } catch (e) {}
      db = null;
      const tmp = dbPath + '.restore-tmp';
      try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (e) {}
      const _dec3 = decryptBackupToTemp(src);
      try { fs.copyFileSync(_dec3.file, tmp); }
      finally { if (_dec3.temp) try { fs.unlinkSync(_dec3.file); } catch (e) {} }
      for (const suf of ['-wal', '-shm']) try { if (fs.existsSync(dbPath + suf)) fs.unlinkSync(dbPath + suf); } catch (e) {}
      fs.renameSync(tmp, dbPath);
      replaced = true;
      open();
      prepareStmts();
      corruptBlock = false; // T745 恢复成功解除禁营业
      recoveredFromBackup = src;
      const img = restoreBackupImages(src);
      let identity = null;
      try { identity = restoreIdentityFiles(); } catch (e) { identity = { warning: String((e && e.message) || e) }; }
      return { ok: true, file: src, safetyFile: keepSafety,
        images: img.images || 0, imagesCopied: img.copied || 0,
        imageError: img.ok ? '' : img.error, identity,
        identityWarning: (identity && identity.warning) || '' };
    } catch (e) {
      /* 恢复中途失败: 已替换主库就回滚到恢复前安全备份(坏库隔离留证),
         未替换就重开原库; 回滚也失败则禁营业, 绝不留坏库继续记账。 */
      let rollback = '';
      try {
        if (db) { try { db.close(); } catch (_) {} db = null; }
        if (replaced && safetyFile && fs.existsSync(safetyFile)) {
          const bad = dbPath + '.恢复失败-' + Date.now();
          try { if (fs.existsSync(dbPath)) fs.renameSync(dbPath, bad); } catch (_) {}
          for (const suf of ['-wal', '-shm'])
            try { if (fs.existsSync(dbPath + suf)) fs.unlinkSync(dbPath + suf); } catch (_) {}
          const tmp2 = dbPath + '.restore-tmp';
          const _decR = decryptBackupToTemp(safetyFile);
          try { fs.copyFileSync(_decR.file, tmp2); }
          finally { if (_decR.temp) try { fs.unlinkSync(_decR.file); } catch (_) {} }
          fs.renameSync(tmp2, dbPath);
          open(); prepareStmts();
          rollback = ';已回滚到恢复前数据';
        } else if (!db) { open(); prepareStmts(); }
      } catch (e2) {
        corruptBlock = true;
        rollback = ';回滚失败已禁止营业:' + String((e2 && e2.message) || e2);
      }
      return { ok: false, error: String((e && e.message) || e) + rollback, safetyFile };
    }
  }
  /* 图片读成 dataURL: JSON 备份嵌入图片用(换电脑不丢菜品图/logo/收款码) */
  function imageData(name) {
    try {
      const f = imageFile(String(name || '').replace(/^dscj-img:\/\//, ''));
      if (!f) return null;
      const ext = path.extname(f).slice(1).toLowerCase();
      const mime = ext === 'jpeg' ? 'image/jpeg' : 'image/' + ext;
      return 'data:' + mime + ';base64,' + fs.readFileSync(f).toString('base64');
    } catch (e) { return null; }
  }

  function info() {
    let size = 0, imgCount = 0, imgSize = 0, backups = [];
    try { size = fs.statSync(dbPath).size; } catch (e) {}
    try {
      const r = db.prepare('SELECT COUNT(*) c, COALESCE(SUM(size),0) s FROM images').get();
      imgCount = r.c; imgSize = r.s;
    } catch (e) {}
    let backupImages = [];
    try {
      const names = fs.readdirSync(backupDir);
      backups = names.filter(n => /^(点石成金备份-|恢复前-).*\.db$/.test(n))
        .sort((a, b) => { try { return fs.statSync(path.join(backupDir, a)).mtimeMs - fs.statSync(path.join(backupDir, b)).mtimeMs; } catch (e) { return a.localeCompare(b); } });
      backupImages = names.filter(n => /^点石成金备份-.*-图片$/.test(n)).sort();
    } catch (e) {}
    const backupHashes = {};
    for (const n of backups) {
      try {
        const sf = path.join(backupDir, n + '.sha256');
        backupHashes[n] = fs.existsSync(sf)
          ? fs.readFileSync(sf, 'utf8').trim().split(/\s+/)[0].toLowerCase() : null;
      } catch (e) { backupHashes[n] = null; }
    }
    const identity = {
      present: IDENTITY_FILES.filter(n => fs.existsSync(path.join(dataDir, n))),
      backedUp: IDENTITY_FILES.filter(n => fs.existsSync(path.join(identityBackupDir(), n))),
      excluded: IDENTITY_EXCLUDED,
      note: '多机/打印身份文件随备份(身份文件-最新)，恢复只补缺失；支付密钥未备份换机需重配'
    };
    let orphans = null;
    try {
      orphans = {
        kdsItems: db.prepare('SELECT COUNT(*) c FROM kds_local_items i WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=i.client_order_id)').get().c,
        quarantined: db.prepare('SELECT COUNT(*) c FROM _quarantine').get().c
      };
    } catch (e) {}
    /* T679 图片缺失清单: 记录在/引用在但文件没了的图明确列出(上限50),
       界面据此提示商家哪张图丢了, 不再只显破图无从知道 */
    let missingImages = 0; const missingImageNames = [];
    try {
      const seenMissing = new Set();
      const checkName = name => {
        if (seenMissing.has(name)) return;
        if (!fs.existsSync(path.join(imgDir, name))) {
          seenMissing.add(name); missingImages++;
          if (missingImageNames.length < 50) missingImageNames.push(name);
        }
      };
      for (const r of db.prepare('SELECT hash, ext FROM images').all())
        checkName(r.hash + '.' + r.ext);
      for (const r of db.prepare('SELECT json FROM state_fields').all())
        for (const m of String(r.json).matchAll(/dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))/g))
          checkName(m[1]);
    } catch (e) {}
    let migrationWarnings = null, preMigrationBackup = '';
    try {
      const r = db.prepare("SELECT v FROM meta WHERE k='migration_invalid_numeric'").get();
      if (r) migrationWarnings = JSON.parse(r.v);
      const r2 = db.prepare("SELECT v FROM meta WHERE k='pre_migration_backup'").get();
      if (r2) preMigrationBackup = r2.v || '';
    } catch (e) {}
    return { ok: true, dbPath, imgDir, backupDir, size, imgCount, imgSize, backups, backupImages, backupHashes, identity, orphans, missingImages, missingImageNames, lastBackup, recoveredFromCorrupt, recoveredFromBackup, corruptBlock, schemaVersion: SCHEMA_VERSION, migrationWarnings, preMigrationBackup };
  }

  function imageFile(name) {
    if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(name || '')) return null;
    const f = path.join(imgDir, name);
    return fs.existsSync(f) ? f : null;
  }

  /* ---------- KDS 同库: 与收银同一 点石成金.db, 同一批 kds_local_* 表 ----------
     收银渲染进程 setState 写订单/菜品行, KDS 经局域网 HTTP 读同一批表,
     KDS 的 item-status/urge 回写表并落 kds_local_events, 收银 pollEvents 取未读。
     批准设备存 kds_local_devices(不另存 json)。全部失败返回 {ok:false}, 不抛。 */
  function kdsParse(s, fb) { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : fb; } catch (e) { return fb; } }
  function kdsOrderId(o) {
    const v = o && (o.client_order_id != null ? o.client_order_id
      : o.id != null ? o.id : o.order_id != null ? o.order_id : o.orderId);
    return v == null || String(v) === '' ? '' : String(v);
  }
  function kdsItemId(it, oid, idx) {
    const v = it && (it.client_item_id != null ? it.client_item_id
      : it.id != null ? it.id : it.item_id != null ? it.item_id : it.itemId);
    return v == null || String(v) === '' ? oid + ':' + idx : String(v);
  }
  function kdsItemsOf(o) {
    for (const k of ['items', 'dishes', 'lines', 'orderItems']) {
      if (Array.isArray(o[k])) return { key: k, items: o[k] };
    }
    return { key: 'items', items: null }; // 无菜品字段: 不动已有菜品行
  }
  /* 催菜徽标: KDS页只认菜品 data.urged, 订单/菜品顶层 urged 一并带上, 轮询不消失 */
  function kdsMarkItemUrged(it) {
    if (!it || typeof it !== 'object') return it;
    it.urged = true;
    it.data = Object.assign({}, (it.data && typeof it.data === 'object') ? it.data : {}, { urged: true });
    return it;
  }
  function kdsIsUrged(o, urgeCount, urgedAt) {
    return (urgeCount || 0) > 0 || !!urgedAt
      || !!(o && (o.urged || o.urgent || (o.urge_count || 0) > 0));
  }
  const KDS_RANK = { pending: 0, new: 0, waiting: 0, queued: 0, cooking: 1, preparing: 1, making: 1, started: 1, done: 2, ready: 2, served: 3, completed: 3, cancelled: 3, canceled: 3, refunded: 3 };
  /* 审计189: KDS 批量(setState)与单菜(itemStatus)同口径状态白名单。
     单菜口只认 pending/cooking/done/served/returned; 批量口收银快照另有
     历史别名(new/waiting/ready 等, KDS_RANK 已认)与订单 open/checked_out,
     白名单外一律跳过不落库并计 skipped/回报 rejected, 不冲掉已有好单。 */
  const KDS_ITEM_STATUSES = { pending: 1, new: 1, waiting: 1, queued: 1, cooking: 1,
    preparing: 1, making: 1, started: 1, done: 1, ready: 1, served: 1, completed: 1,
    cancelled: 1, canceled: 1, refunded: 1, returned: 1 };
  const KDS_ORDER_STATUSES = Object.assign({ open: 1, active: 1, ordering: 1, sent: 1,
    accepted: 1, paid: 1, closed: 1, checked_out: 1 }, KDS_ITEM_STATUSES);
  delete KDS_ORDER_STATUSES.returned;
  function kdsSetMeta(posId, storeName) {
    try {
      const up = db.prepare("INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v");
      if (posId) up.run('kds_pos_id', String(posId));
      if (storeName != null && String(storeName) !== '') up.run('kds_store_name', String(storeName));
      return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsGetMeta() {
    try {
      const g = k => { const r = db.prepare('SELECT v FROM meta WHERE k=?').get(k); return r ? String(r.v || '') : ''; };
      return { ok: true, pos_id: g('kds_pos_id'), store_name: g('kds_store_name'), dbPath };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), pos_id: '', store_name: '', dbPath }; }
  }
  function kdsSetState(state) {
    try {
      const hasOrders = Array.isArray(state) || !!(state && Array.isArray(state.orders));
      const orders = Array.isArray(state) ? state : (hasOrders ? state.orders : []);
      /* 审计189横扫事务: meta/服务员快照与订单同事务落库, 订单失败不留半套 meta */
      const applyMeta = () => {
        if (state && !Array.isArray(state)) {
          kdsSetMeta(state.pos_id, state.store_name);
          if (state.waiter_snapshot) waiterSetSnapshot(state.waiter_snapshot);
        }
      };
      if (!hasOrders) {
        const mtx = writeTx(applyMeta); mtx();
        return { ok: true, orders: 0, items: 0, checkedOut: 0, skipped: 0, metaOnly: true };
      }
      const now = Date.now();
      const storeName = state && !Array.isArray(state) && state.store_name ? String(state.store_name) : '';
      const upOrder = db.prepare(`INSERT INTO kds_local_orders(client_order_id,status,table_name,store_name,urge_count,urged_at,json,created_at,updated_at,checked_out_at)
        VALUES(?,?,?,?,0,NULL,?,?,?,?) ON CONFLICT(client_order_id) DO UPDATE SET
        status=excluded.status, table_name=excluded.table_name,
        store_name=CASE WHEN excluded.store_name<>'' THEN excluded.store_name ELSE kds_local_orders.store_name END,
        json=excluded.json, updated_at=excluded.updated_at,
        checked_out_at=CASE WHEN excluded.status='checked_out'
          THEN COALESCE(kds_local_orders.checked_out_at, excluded.checked_out_at) ELSE NULL END`);
      const upItem = db.prepare(`INSERT INTO kds_local_items(client_order_id,client_item_id,name,qty,status,present,json,updated_at)
        VALUES(?,?,?,?,?,1,?,?) ON CONFLICT(client_order_id,client_item_id) DO UPDATE SET
        name=excluded.name, qty=excluded.qty, status=excluded.status, present=1,
        json=excluded.json, updated_at=excluded.updated_at`);
      const qItem = db.prepare('SELECT status,json FROM kds_local_items WHERE client_order_id=? AND client_item_id=?');
      const qOrder = db.prepare('SELECT urge_count,urged_at,json FROM kds_local_orders WHERE client_order_id=?');
      let nOrders = 0, nItems = 0, checkedOut = 0, skipped = 0;
      const rejected = [];
      const seenOrders = {};
      const tx = writeTx(() => {
        applyMeta();
        for (const o of orders) {
          if (!o || typeof o !== 'object') { skipped++; continue; }
          const oid = kdsOrderId(o);
          if (!oid) { skipped++; continue; }
          seenOrders[oid] = 1; // 非法状态也算"还在", 不触发消失单 checked_out 误伤已有好单
          const status = String(o.status || 'open');
          if (!KDS_ORDER_STATUSES[status]) {
            skipped++;
            if (rejected.length < 50) rejected.push({ client_order_id: oid, status, error: 'bad_order_status' });
            continue;
          }
          const copy = Object.assign({}, o, { client_order_id: oid, status });
          /* setState 重推不冲掉催菜: 库里 urge_count/urged_at 或旧 payload urged 任一在, 就注入 urged */
          const prevOrder = qOrder.get(oid);
          const prevOrderJson = prevOrder ? kdsParse(prevOrder.json, {}) : {};
          const orderUrged = kdsIsUrged(o, prevOrder && prevOrder.urge_count, prevOrder && prevOrder.urged_at)
            || kdsIsUrged(prevOrderJson);
          if (orderUrged) {
            copy.urged = true; copy.urgent = true;
            copy.urge_count = Math.max(o.urge_count || 0, (prevOrder && prevOrder.urge_count) || 0, prevOrderJson.urge_count || 0);
            const urgedAt = o.urged_at || (prevOrder && prevOrder.urged_at) || prevOrderJson.urged_at;
            if (urgedAt) copy.urged_at = urgedAt;
            const f0 = kdsItemsOf(copy);
            if (f0.items) copy[f0.key] = f0.items.map(it => kdsMarkItemUrged(Object.assign({}, it)));
          }
          upOrder.run(oid, status,
            String(o.table_name || o.tableName || o.table || ''), storeName,
            JSON.stringify(copy), now, now, status === 'checked_out' ? now : null);
          nOrders++;
          const found = kdsItemsOf(o);
          if (!found.items) continue;
          const seenItems = [];
          found.items.forEach((it, idx) => {
            if (!it || typeof it !== 'object') { skipped++; return; }
            const iid = kdsItemId(it, oid, idx);
            seenItems.push(iid); // 非法菜也算"还在", 不把已有好菜 present 置0
            let st = String(it.status || 'pending');
            const qtyRaw = it.qty != null ? it.qty : it.quantity;
            const qty = qtyRaw == null || qtyRaw === '' ? 0 : +qtyRaw;
            if (!KDS_ITEM_STATUSES[st] || !isFinite(qty) || qty < 0) {
              skipped++;
              if (rejected.length < 50) rejected.push({ client_order_id: oid, client_item_id: iid,
                status: st, qty: qtyRaw, error: !KDS_ITEM_STATUSES[st] ? 'bad_item_status' : 'bad_qty' });
              return;
            }
            const prev = qItem.get(oid, iid);
            /* KDS 已推进的状态不被收银旧快照回退(收银 pollEvents 落账后自然一致) */
            if (prev && KDS_RANK[prev.status] != null && KDS_RANK[st] != null
              && KDS_RANK[prev.status] > KDS_RANK[st]) st = prev.status;
            const prevItemJson = prev ? kdsParse(prev.json, {}) : {};
            const ic = Object.assign({}, it, { client_order_id: oid, client_item_id: iid, status: st });
            if (orderUrged || it.urged || (it.data && it.data.urged)
              || prevItemJson.urged || (prevItemJson.data && prevItemJson.data.urged)) kdsMarkItemUrged(ic);
            upItem.run(oid, iid, String(it.name || it.dish_name || it.title || ''),
              qty, st, JSON.stringify(ic), now);
            nItems++;
          });
          if (seenItems.length) {
            const ph = seenItems.map(() => '?').join(',');
            db.prepare('UPDATE kds_local_items SET present=0, updated_at=? WHERE client_order_id=? AND client_item_id NOT IN (' + ph + ')')
              .run(now, oid, ...seenItems);
          } else {
            db.prepare('UPDATE kds_local_items SET present=0, updated_at=? WHERE client_order_id=?').run(now, oid);
          }
        }
        /* 消失的单标记 checked_out, 不删行(同库留痕, KDS 读时只给未结单) */
        const active = db.prepare("SELECT client_order_id,json FROM kds_local_orders WHERE status<>'checked_out'").all();
        const mark = db.prepare("UPDATE kds_local_orders SET status='checked_out', checked_out_at=?, updated_at=?, json=? WHERE client_order_id=?");
        for (const r of active) {
          if (seenOrders[r.client_order_id]) continue;
          const j = kdsParse(r.json, { client_order_id: r.client_order_id });
          j.status = 'checked_out';
          mark.run(now, now, JSON.stringify(j), r.client_order_id);
          checkedOut++;
        }
      });
      tx();
      return { ok: true, orders: nOrders, items: nItems, checkedOut, skipped, rejected };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsGetOrders() {
    try {
      const rows = db.prepare("SELECT * FROM kds_local_orders WHERE status<>'checked_out' ORDER BY created_at ASC, client_order_id ASC").all();
      const qItems = db.prepare('SELECT * FROM kds_local_items WHERE client_order_id=? AND present=1 ORDER BY rowid ASC');
      const orders = rows.map(r => {
        const o = kdsParse(r.json, { client_order_id: r.client_order_id });
        o.client_order_id = r.client_order_id;
        o.status = r.status;
        if (r.table_name && !o.table_name) o.table_name = r.table_name;
        o.urge_count = r.urge_count || 0;
        if (r.urged_at) o.urged_at = r.urged_at;
        /* 回包注入 urged: 库里已有 urge_count 的旧单轮询后徽标也保留 */
        const orderUrged = kdsIsUrged(o, r.urge_count, r.urged_at);
        if (orderUrged) { o.urged = true; o.urgent = true; }
        const items = qItems.all(r.client_order_id).map(ir => {
          const it = kdsParse(ir.json, {});
          it.client_order_id = ir.client_order_id;
          it.client_item_id = ir.client_item_id;
          it.status = ir.status;
          if (orderUrged || it.urged || (it.data && it.data.urged)) kdsMarkItemUrged(it);
          return it;
        });
        const found = kdsItemsOf(o);
        o.items = items;
        if (found.key !== 'items') o[found.key] = items;
        return o;
      });
      return { ok: true, orders };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), orders: [] }; }
  }
  /* T415 KDS历史查询: 只读已结单(checked_out), 分页+时间窗, 菜品行一并带回 */
  function kdsGetHistory(opts) {
    try {
      opts = opts || {};
      const limit = Math.max(1, Math.min(200, parseInt(opts.limit, 10) || 50));
      const offset = Math.max(0, parseInt(opts.offset, 10) || 0);
      const since = Math.max(0, parseInt(opts.since, 10) || 0);
      let where = since
        ? "status='checked_out' AND COALESCE(checked_out_at,updated_at,0)>=?"
        : "status='checked_out'";
      const args = since ? [since] : [];
      /* 档口过滤下推到查询: 先过滤再分页, 否则凉菜屏翻页会翻到空页/total对不上 */
      const station = String(opts.station || '');
      if (station) {
        where += " AND EXISTS (SELECT 1 FROM kds_local_items i"
          + " WHERE i.client_order_id=kds_local_orders.client_order_id AND i.present=1"
          + " AND (COALESCE(json_extract(i.json,'$.station'),"
          + " json_extract(i.json,'$.data.station'),'')='' "
          + " OR COALESCE(json_extract(i.json,'$.station'),"
          + " json_extract(i.json,'$.data.station'),'')=?))";
        args.push(station);
      }
      const totalRow = db.prepare('SELECT COUNT(*) AS n FROM kds_local_orders WHERE ' + where).get(...args);
      const rows = db.prepare('SELECT * FROM kds_local_orders WHERE ' + where
        + ' ORDER BY COALESCE(checked_out_at,updated_at,created_at) DESC, client_order_id DESC LIMIT ? OFFSET ?')
        .all(...args, limit, offset);
      const qItems = db.prepare('SELECT * FROM kds_local_items WHERE client_order_id=? AND present=1 ORDER BY rowid ASC');
      const orders = rows.map(r => {
        const o = kdsParse(r.json, { client_order_id: r.client_order_id });
        o.client_order_id = r.client_order_id;
        o.status = r.status;
        if (r.table_name && !o.table_name) o.table_name = r.table_name;
        o.urge_count = r.urge_count || 0;
        o.created_at = r.created_at || null;
        o.checked_out_at = r.checked_out_at || null;
        const items = qItems.all(r.client_order_id).map(ir => {
          const it = kdsParse(ir.json, {});
          it.client_order_id = ir.client_order_id;
          it.client_item_id = ir.client_item_id;
          it.status = ir.status;
          return it;
        });
        const found = kdsItemsOf(o);
        o.items = items;
        if (found.key !== 'items') o[found.key] = items;
        return o;
      });
      return { ok: true, orders, total: (totalRow && totalRow.n) || 0, limit, offset };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), orders: [], total: 0 }; }
  }
  function kdsAddEvent(type, payload) {
    try {
      payload = payload && typeof payload === 'object' ? payload : {};
      const ev = Object.assign({}, payload, { type: String(type || payload.type || ''), ts: payload.ts || Date.now() });
      /* 审计189横扫状态: item-status 事件状态同样白名单, 不绕过 kdsItemStatus 落非法状态 */
      if (ev.type === 'item-status' &&
          !['pending','cooking','done','served','returned'].includes(String(ev.status || '')))
        return { ok: false, error: 'bad_status' };
      const r = db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run(ev.type, String(ev.client_order_id || ''), String(ev.client_item_id || ''),
          String(ev.device_id || ''), JSON.stringify(ev), ev.ts);
      /* T718 写入侧也触发清理(poll 不来时未读不无限涨): 每1000条查一次,
         超封顶立即清, 否则走每小时节流。 */
      if (++_evSincePrune >= 1000) {
        _evSincePrune = 0;
        try {
          const c = db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c || 0;
          pruneEventTables(c > KDS_UNREAD_CAP);
        } catch (e) {}
      }
      return { ok: true, id: Number(r.lastInsertRowid), event: Object.assign({ id: Number(r.lastInsertRowid) }, ev) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsItemStatus(clientOrderId, clientItemId, status, deviceId, empNo) {
    try {
      const oid = String(clientOrderId || ''), iid = String(clientItemId || ''), st = String(status || '');
      if (!oid || !iid || !st) return { ok: false, error: 'missing client_order_id/client_item_id/status' };
      if (!['pending','cooking','done','served','returned'].includes(st))
        return { ok: false, error: 'bad_status' }; // 80: 状态白名单, 任意字符串不落库
      /* 审计189横扫事务: 读当前状态+rank守卫+更新+事件同一 immediate 事务,
         并发两路改状态不基于旧读回退/重复写事件 */
      let out = null;
      const tx = writeTx(() => {
        const row = db.prepare('SELECT json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?').get(oid, iid);
        if (!row) { out = { ok: false, error: 'unknown_item' }; return; }
        /* T407 同状态重复提交幂等: 不写重复事件; T408 rank 守卫: 状态只许前进,
           done/served 不许回退 cooking/pending; returned 可重做(回 pending/cooking/done) */
        const curSt = String(row.status || (kdsParse(row.json, {}) || {}).status || 'pending');
        if (curSt === st) { out = { ok: true, duplicate: true, status: curSt }; return; }
        const RANK = { pending: 0, cooking: 1, done: 2, served: 3 };
        const regress = st === 'returned' ? curSt === 'served'
          : curSt === 'returned' ? st === 'served'
          : (RANK[st] != null && RANK[curSt] != null && RANK[st] < RANK[curSt]);
        if (regress) { out = { ok: false, error: 'status_regression', status: curSt }; return; }
        const now = Date.now();
        const j = kdsParse(row.json, { client_order_id: oid, client_item_id: iid });
        j.status = st;
        db.prepare('UPDATE kds_local_items SET status=?, json=?, updated_at=? WHERE client_order_id=? AND client_item_id=?')
          .run(st, JSON.stringify(j), now, oid, iid);
        const ev = kdsAddEvent('item-status', { client_order_id: oid, client_item_id: iid, status: st, device_id: String(deviceId || ''), emp_no: String(empNo || ''), ts: now });
        if (!ev.ok) throw new Error(ev.error || 'event_write_failed');
        out = { ok: true, event_id: ev.id || 0 };
      });
      tx();
      return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsGetItem(clientOrderId, clientItemId) {
    try {
      const r = db.prepare('SELECT json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?')
        .get(String(clientOrderId || ''), String(clientItemId || ''));
      if (!r) return { ok: true, item: null };
      const it = kdsParse(r.json, {});
      it.status = r.status;
      it.station = String(it.station || (it.data && it.data.station) || '');
      return { ok: true, item: it };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), item: null }; }
  }
  function kdsUrge(clientOrderId, deviceId, empNo) {
    try {
      const oid = String(clientOrderId || '');
      if (!oid) return { ok: false, error: 'missing client_order_id' };
      /* 审计189横扫事务: 读 urge_count+自增+菜行徽标+事件同一事务, 并发催菜不丢计数 */
      let out = null;
      const tx = writeTx(() => {
        const row = db.prepare('SELECT json,urge_count FROM kds_local_orders WHERE client_order_id=?').get(oid);
        if (!row) { out = { ok: false, error: 'unknown_order' }; return; }
        const now = Date.now();
        const count = (row.urge_count || 0) + 1;
        const j = kdsParse(row.json, { client_order_id: oid });
        j.urge_count = count; j.urged_at = now; j.urgent = true; j.urged = true;
        const jf = kdsItemsOf(j);
        if (jf.items) jf.items.forEach(it => kdsMarkItemUrged(it));
        db.prepare('UPDATE kds_local_orders SET urge_count=?, urged_at=?, json=?, updated_at=? WHERE client_order_id=?')
          .run(count, now, JSON.stringify(j), now, oid);
        /* 菜品行 payload 同步 data.urged=true, KDS 轮询 GET /kds/orders 带徽标 */
        const upItemJson = db.prepare('UPDATE kds_local_items SET json=?, updated_at=? WHERE client_order_id=? AND client_item_id=?');
        for (const ir of db.prepare('SELECT client_item_id,json FROM kds_local_items WHERE client_order_id=?').all(oid)) {
          const ij = kdsParse(ir.json, {});
          kdsMarkItemUrged(ij);
          upItemJson.run(JSON.stringify(ij), now, oid, ir.client_item_id);
        }
        const ev = kdsAddEvent('urge', { client_order_id: oid, device_id: String(deviceId || ''), emp_no: String(empNo || ''), urge_count: count, ts: now });
        if (!ev.ok) throw new Error(ev.error || 'event_write_failed');
        out = { ok: true, event_id: ev.id || 0, urge_count: count, urged: true };
      });
      tx();
      return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsEventRow(r) {
    const ev = kdsParse(r.json, {});
    ev.id = r.id;
    ev.type = r.type;
    if (r.client_order_id) ev.client_order_id = r.client_order_id;
    if (r.client_item_id) ev.client_item_id = r.client_item_id;
    if (r.device_id) ev.device_id = r.device_id;
    ev.created_at = r.created_at;
    return ev;
  }
  /* 审计classic189 KDS001 两阶段投递: 旧 poll 先标记已读再交给渲染层处理, 处理失败/
     崩溃事件即丢。改为 claim(租约认领, 不标已读)->处理成功 ack(才标已读); 处理失败
     release 立即重投, 崩溃未 ack 租约过期自动重投。main/index 配合: IPC 改 claim,
     渲染层逐条处理成功后 ack(ids,claim_id), 失败 release; 处理须按 event.id 幂等
     (重投可能重复, 与旧 at-most-once 不同, 是 at-least-once)。 */
  function kdsPeekEvents(limit) { // 只看不认领不标记
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      const rows = db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ORDER BY id ASC LIMIT ?').all(limit);
      return { ok: true, events: rows.map(kdsEventRow) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  }
  function kdsClaimEvents(limit, leaseMs) {
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      const lease = Math.max(200, Math.min(600000, parseInt(leaseMs, 10) || 30000));
      const now = Date.now(), until = now + lease;
      const claimId = crypto.randomBytes(12).toString('hex');
      let events = [];
      const tx = writeTx(() => {
        const rows = db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ' +
          'AND (claimed_until IS NULL OR claimed_until<=?) ORDER BY id ASC LIMIT ?').all(now, limit);
        const claim = db.prepare('UPDATE kds_local_events SET claimed_until=?, claim_id=? ' +
          'WHERE id=? AND read_at IS NULL AND (claimed_until IS NULL OR claimed_until<=?)');
        for (const r of rows)
          if (claim.run(until, claimId, r.id, now).changes) events.push(kdsEventRow(r));
      });
      tx();
      pruneEventTables(false);
      return { ok: true, events, claim_id: claimId, lease_ms: lease, claimed_until: until };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  }
  function kdsAckEvents(ids, claimId) { // 处理成功才标已读; claimId 不符不生效; 幂等
    try {
      const list = (Array.isArray(ids) ? ids : [ids]).map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 1000);
      let acked = 0;
      const tx = writeTx(() => {
        const now = Date.now();
        const up = claimId
          ? db.prepare('UPDATE kds_local_events SET read_at=?, claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL AND claim_id=?')
          : db.prepare('UPDATE kds_local_events SET read_at=?, claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL');
        for (const id of list) acked += claimId ? up.run(now, id, String(claimId)).changes : up.run(now, id).changes;
      });
      tx();
      return { ok: true, acked };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), acked: 0 }; }
  }
  function kdsReleaseEvents(ids, claimId) { // 处理失败释放认领, 立即可重投
    try {
      const list = (Array.isArray(ids) ? ids : [ids]).map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 1000);
      let released = 0;
      const tx = writeTx(() => {
        const up = claimId
          ? db.prepare('UPDATE kds_local_events SET claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL AND claim_id=?')
          : db.prepare('UPDATE kds_local_events SET claimed_until=NULL, claim_id=\'\' WHERE id=? AND read_at IS NULL');
        for (const id of list) released += claimId ? up.run(id, String(claimId)).changes : up.run(id).changes;
      });
      tx();
      return { ok: true, released };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), released: 0 }; }
  }
  /* 旧接口兼容: 默认仍取未读并标记已读(旧 main/index 未接两阶段前行为不变, 勿长期依赖);
     传 {mode:'claim'} 或 {ack:false, leaseMs} 走两阶段认领。 */
  function kdsPollEvents(limit, opts) {
    if (opts && (opts.mode === 'claim' || opts.ack === false))
      return kdsClaimEvents(limit, opts.leaseMs);
    try {
      limit = Math.max(1, Math.min(1000, parseInt(limit, 10) || 200));
      let events = [];
      const tx = writeTx(() => {
        const rows = db.prepare('SELECT * FROM kds_local_events WHERE read_at IS NULL ORDER BY id ASC LIMIT ?').all(limit);
        const now = Date.now();
        const mark = db.prepare('UPDATE kds_local_events SET read_at=? WHERE id=? AND read_at IS NULL');
        events = rows.map(r => { mark.run(now, r.id); return kdsEventRow(r); });
      });
      tx();
      pruneEventTables(false);
      return { ok: true, events };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), events: [] }; }
  }
  /* 审计classic189 nonce 防重放持久化: main 原 kdsSignNonces/kdsChallenges 为内存 Map,
     重启即清, 10 分钟窗口内签名可重放。db 侧 auth_nonces 表落库(只存 sha256(scope|key),
     不存原 nonce): 签名 nonce 用 nonceConsume(scope='kds-sign', key=deviceId+'|'+nonce,
     ttl=600000) 原子消费, 重放/重启后重放均拒; 登录 challenge 用 nonceStore/
     nonceTake(scope='kds-challenge', key=nonce, payload=JSON{empNo,deviceId,scope}) 一次性取走。
     main 需把两处 Map 换成本接口才生效。 */
  function nonceHash(scope, key) { return sha256(Buffer.from(String(scope) + '|' + String(key), 'utf8')); }
  function nonceTtl(ttlMs) { return Math.max(1000, Math.min(86400000, parseInt(ttlMs, 10) || 600000)); }
  function nonceConsume(scope, key, ttlMs) {
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key' };
      const now = Date.now(), ttl = nonceTtl(ttlMs), kh = nonceHash(scope, key);
      let out = null;
      const tx = writeTx(() => {
        db.prepare('DELETE FROM auth_nonces WHERE scope=? AND expires_at<=?').run(String(scope), now);
        const r = db.prepare("INSERT INTO auth_nonces(scope,nonce_key,payload,expires_at,created_at) VALUES(?,?,'',?,?) ON CONFLICT(scope,nonce_key) DO NOTHING")
          .run(String(scope), kh, now + ttl, now);
        out = r.changes ? { ok: true, expires_at: now + ttl } : { ok: false, error: 'nonce_replay' };
      });
      tx();
      return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function nonceStore(scope, key, payload, ttlMs) {
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key' };
      const now = Date.now(), ttl = nonceTtl(ttlMs);
      const tx = writeTx(() => {
        db.prepare('DELETE FROM auth_nonces WHERE scope=? AND expires_at<=?').run(String(scope), now);
        db.prepare('INSERT INTO auth_nonces(scope,nonce_key,payload,expires_at,created_at) VALUES(?,?,?,?,?) ' +
          'ON CONFLICT(scope,nonce_key) DO UPDATE SET payload=excluded.payload, expires_at=excluded.expires_at')
          .run(String(scope), nonceHash(scope, key),
            typeof payload === 'string' ? payload : JSON.stringify(payload == null ? '' : payload), now + ttl, now);
      });
      tx();
      return { ok: true, expires_at: now + ttl };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function nonceTake(scope, key) { // 一次性: 取走即删, 过期视为不存在
    try {
      if (!scope || !key) return { ok: false, error: 'missing_scope_or_key', payload: null };
      let payload = null;
      const tx = writeTx(() => {
        const kh = nonceHash(scope, key);
        const r = db.prepare('SELECT payload,expires_at FROM auth_nonces WHERE scope=? AND nonce_key=?')
          .get(String(scope), kh);
        if (r) {
          db.prepare('DELETE FROM auth_nonces WHERE scope=? AND nonce_key=?').run(String(scope), kh);
          if (r.expires_at > Date.now()) payload = r.payload;
        }
      });
      tx();
      return { ok: true, payload };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), payload: null }; }
  }
  function kdsTokenHash(t){ return t ? require('crypto').createHash('sha256').update(String(t)).digest('hex') : ''; }
  function kdsDeviceRow(r) {
    return r ? { device_id: r.device_id, name: r.name || '', device_name: r.name || '',
      token: '', token_hash: r.token || '', status: r.status || '', approved_at: r.approved_at || null,
      emp_no: r.emp_no || '', station: r.station || '',
      created_at: r.created_at || null, updated_at: r.updated_at || null } : null;
  }
  function kdsGetDevice(deviceId) {
    try {
      const r = db.prepare('SELECT * FROM kds_local_devices WHERE device_id=?').get(String(deviceId || ''));
      return { ok: true, device: kdsDeviceRow(r) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), device: null }; }
  }
  function kdsApproveDevice(deviceId, name, token, empNo, station) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const now = Date.now();
      const prev = kdsGetDevice(id).device;
      // pair 确认走 already(不换token); 员工登录带 empNo 每次发新token并记工号/档口
      if (!empNo && prev && prev.status === 'approved' && prev.token_hash) {
        if (name) db.prepare('UPDATE kds_local_devices SET name=?, updated_at=? WHERE device_id=?').run(String(name), now, id);
        return { ok: true, device: kdsGetDevice(id).device, already: true };
      }
      if (!token) { // 收银审核批准: 只把已存在设备状态改 approved, 不发token(设备重新PIN登录签发)
        if (!prev) return { ok: false, error: 'device_not_found' };
        db.prepare("UPDATE kds_local_devices SET status='approved', approved_at=?, updated_at=? WHERE device_id=?")
          .run(now, now, id);
        return { ok: true, device: kdsGetDevice(id).device };
      }
      db.prepare(`INSERT INTO kds_local_devices(device_id,name,token,status,approved_at,created_at,updated_at,emp_no,station)
        VALUES(?,?,?,'approved',?,?,?,?,?) ON CONFLICT(device_id) DO UPDATE SET
        name=excluded.name, token=excluded.token, status='approved',
        approved_at=excluded.approved_at, updated_at=excluded.updated_at,
        emp_no=CASE WHEN excluded.emp_no<>'' THEN excluded.emp_no ELSE kds_local_devices.emp_no END,
        station=CASE WHEN excluded.station<>'' THEN excluded.station ELSE kds_local_devices.station END`)
        .run(id, String(name || (prev && prev.name) || id), kdsTokenHash(token), now, now, now,
          String(empNo || ''), String(station || ''));
      return { ok: true, device: kdsGetDevice(id).device };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* 员工名册同步: 入参已由主进程把 kds_pin 加盐哈希成 pin_hash/salt(明文不进库)。
     pin_hash/login_key 为空=PIN 已清空/未设, 真清旧哈希(旧密码立即失效)且同事务吊销
     该员工已登录设备 token(只清 token 不改 status: 鉴权认 token_hash 立即踢下线,
     重设 PIN 后同设备可重新登录; 改 rejected 会被登录口永久拦死)。
     名册里消失的员工删行并撤销其设备 token。
     空名册/全无效一律拒绝同步不清库(人员模块异常/未加载完推送不能踢全员), 除非显式 allowEmpty。 */
  function kdsUpsertEmployees(list, opts) {
    try {
      if (!Array.isArray(list)) return { ok: false, error: 'employees not array' };
      const validCount = list.filter(e => e && typeof e === 'object' &&
        String(e.emp_no != null ? e.emp_no : '').trim()).length;
      if (!validCount && !(opts && opts.allowEmpty))
        return { ok: false, error: 'empty_roster_refused', employees: 0, removed: 0 };
      const now = Date.now();
      const seen = [];
      let up = 0;
      const tx = writeTx(() => {
        const stmt = db.prepare(`INSERT INTO kds_local_employees(emp_no,name,title,dept,pin_hash,salt,updated_at,login_salt,login_key,disabled)
          VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(emp_no) DO UPDATE SET
          name=excluded.name, title=excluded.title, dept=excluded.dept,
          pin_hash=excluded.pin_hash, salt=excluded.salt,
          login_salt=excluded.login_salt, login_key=excluded.login_key,
          disabled=excluded.disabled,
          updated_at=excluded.updated_at`);
        const finalHasPin = new Map(); // 重复工号以最后一行为准
        const kick = new Set(); // T041改PIN/T029停用/清PIN 都踢已登录 token
        const oldRows = {};
        try { for (const r0 of db.prepare('SELECT emp_no,pin_hash,login_key,disabled FROM kds_local_employees').all()) oldRows[r0.emp_no] = r0; } catch (e) {}
        for (const e of list) {
          if (!e || typeof e !== 'object') continue;
          const empNo = String(e.emp_no != null ? e.emp_no : '').trim();
          if (!empNo) continue;
          seen.push(empNo);
          const hasPin = !!(String(e.pin_hash || '') || String(e.login_key || ''));
          finalHasPin.set(empNo, hasPin);
          const dis = e.disabled ? 1 : 0;
          const old = oldRows[empNo];
          if (dis) kick.add(empNo);
          if (old && (old.login_key || old.pin_hash)
              && (String(old.login_key || '') !== String(e.login_key || '')
               || String(old.pin_hash || '') !== String(e.pin_hash || ''))) kick.add(empNo); // PIN 变了
          stmt.run(empNo, String(e.name || ''), String(e.title || ''), String(e.dept || ''),
            String(e.pin_hash || ''), String(e.salt || ''), now,
            String(e.login_salt || ''), String(e.login_key || ''), dis);
          up++;
        }
        /* 清 PIN/改 PIN/停用 踢已登录: 设备 token 同事务吊销 */
        let revokedTokens = 0;
        const cleared = Array.from(new Set(
          Array.from(finalHasPin.entries()).filter(([, has]) => !has).map(([n]) => n).concat(Array.from(kick))));
        if (cleared.length) {
          const cph = cleared.map(() => '?').join(',');
          revokedTokens = db.prepare('UPDATE kds_local_devices SET token=\'\', updated_at=?'
            + " WHERE emp_no IN (" + cph + ") AND token IS NOT NULL AND token<>''")
            .run(now, ...cleared).changes || 0;
        }
        let removed = 0;
        if (seen.length) {
          const ph = seen.map(() => '?').join(',');
          removed = db.prepare('DELETE FROM kds_local_employees WHERE emp_no NOT IN (' + ph + ')').run(...seen).changes || 0;
          db.prepare("UPDATE kds_local_devices SET status='rejected', token='', updated_at=? WHERE emp_no<>'' AND emp_no NOT IN (" + ph + ')')
            .run(now, ...seen);
        } else {
          removed = db.prepare('DELETE FROM kds_local_employees').run().changes || 0;
          db.prepare("UPDATE kds_local_devices SET status='rejected', token='', updated_at=? WHERE emp_no<>''").run(now);
        }
        return { removed, revokedTokens };
      });
      const r = tx();
      return { ok: true, employees: up, removed: r.removed, revoked_tokens: r.revokedTokens };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsGetEmployee(empNo) {
    try {
      const r = db.prepare('SELECT * FROM kds_local_employees WHERE emp_no=?').get(String(empNo || ''));
      return { ok: true, employee: r ? { emp_no: r.emp_no, name: r.name || '', title: r.title || '',
        dept: r.dept || '', pin_hash: r.pin_hash || '', salt: r.salt || '',
        login_salt: r.login_salt || '', login_key: r.login_key || '',
        disabled: r.disabled ? 1 : 0, updated_at: r.updated_at || null } : null };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), employee: null }; }
  }
  function kdsRejectDevice(deviceId, name) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const now = Date.now();
      db.prepare(`INSERT INTO kds_local_devices(device_id,name,token,status,approved_at,created_at,updated_at)
        VALUES(?,?,'','rejected',NULL,?,?) ON CONFLICT(device_id) DO UPDATE SET
        name=CASE WHEN excluded.name<>'' THEN excluded.name ELSE kds_local_devices.name END,
        token='', status='rejected', approved_at=NULL, updated_at=excluded.updated_at`)
        .run(id, String(name || ''), now, now);
      return { ok: true, device: kdsGetDevice(id).device };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* T365: 退出注销本设备 token(只清 token 不改 status, 重新登录可再签发) */
  function kdsRevokeDeviceToken(deviceId) {
    try {
      const id = String(deviceId || '');
      if (!id) return { ok: false, error: 'missing device_id' };
      const r = db.prepare('UPDATE kds_local_devices SET token=\'\', updated_at=? WHERE device_id=?')
        .run(Date.now(), id);
      return { ok: true, revoked: r.changes || 0 };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function kdsListDevices() {
    try {
      const rows = db.prepare('SELECT * FROM kds_local_devices ORDER BY updated_at DESC').all();
      return { ok: true, devices: rows.map(kdsDeviceRow) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), devices: [] }; }
  }
  function kdsDeviceByToken(token) {
    try {
      if (!token) return { ok: true, device: null };
      const r = db.prepare("SELECT * FROM kds_local_devices WHERE token=? AND status='approved'").get(kdsTokenHash(token));
      return { ok: true, device: kdsDeviceRow(r) };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), device: null }; }
  }
  function kdsInfo() {
    try {
      const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'kds_local_%' ORDER BY name").all().map(r => r.name);
      const c = t => db.prepare('SELECT COUNT(*) c FROM ' + t).get().c;
      return { ok: true, dbPath, tables, orders: c('kds_local_orders'), items: c('kds_local_items'),
        events: c('kds_local_events'),
        unreadEvents: db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c,
        devices: c('kds_local_devices'), employees: c('kds_local_employees') };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), dbPath }; }
  }

  function waiterSetSnapshot(snap){try{db.prepare("INSERT INTO waiter_snapshot(id,json,updated_at) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET json=excluded.json,updated_at=excluded.updated_at").run(JSON.stringify(snap||{}),Date.now());return{ok:true}}catch(e){return{ok:false,error:String((e&&e.message)||e)}}}
  function waiterGetSnapshot(){try{const r=db.prepare('SELECT json,updated_at FROM waiter_snapshot WHERE id=1').get();return{ok:true,snapshot:r?kdsParse(r.json,{}):{},updated_at:r?r.updated_at:0}}catch(e){return{ok:false,error:String((e&&e.message)||e),snapshot:{}}}}
  function waiterAddOrder(o){try{const now=Date.now();const oid=String(o.client_order_id||('waiter-'+now));
    const items=(Array.isArray(o.items)?o.items:[]).slice(0,200);
    let dup=false;
    const tx=writeTx(()=>{
      const prev=db.prepare('SELECT op_id FROM waiter_ops WHERE op_id=?').get(oid);
      if(prev){dup=true;return}
      db.prepare('INSERT INTO waiter_ops(op_id,type,table_id,table_name,emp_no,event_id,json,created_at) VALUES(?,?,?,?,?,NULL,?,?)')
        .run(oid,'order',String(o.table_id||''),String(o.table_name||''),String(o.emp_no||''),
          JSON.stringify({items:items,people:o.people||0,order_note:o.order_note||''}),now);
      db.prepare(`INSERT INTO kds_local_orders(client_order_id,status,table_name,store_name,urge_count,urged_at,json,created_at,updated_at,checked_out_at) VALUES(?,'open',?,'',0,NULL,?,?,?,NULL) ON CONFLICT(client_order_id) DO UPDATE SET json=excluded.json,updated_at=excluded.updated_at`)
        .run(oid,String(o.table_name||''),JSON.stringify({client_order_id:oid,tableId:o.table_id,table_no:o.table_name,source:'服务员点餐',emp_no:o.emp_no,emp_name:o.emp_name,people:o.people||0,order_note:o.order_note||''}),now,now);
      const up=db.prepare(`INSERT INTO kds_local_items(client_order_id,client_item_id,name,qty,status,present,json,updated_at) VALUES(?,?,?,?, 'pending',1,?,?) ON CONFLICT(client_order_id,client_item_id) DO UPDATE SET qty=excluded.qty,json=excluded.json,updated_at=excluded.updated_at`);
      items.forEach((it,i)=>{const iid=String(it.key||it.client_item_id||(oid+':'+i));
        /* 审计189横扫负数: 负/非有限数量价钱不落库(数量兜底1, 价钱兜底0) */
        const _q=(isFinite(+it.qty)&&+it.qty>0)?+it.qty:1;
        const _pr=(isFinite(+it.price)&&+it.price>0)?+it.price:0;
        up.run(oid,iid,String(it.name||''),_q,JSON.stringify({key:iid,client_item_id:iid,dishId:it.dishId||'',name:it.name||'',qty:_q,price:_pr,note:it.note||'',cat:it.cat||'',tableId:o.table_id,table_no:o.table_name,status:'pending',waitCall:!!it.waitCall,
          data:{key:iid,dishId:it.dishId||'',note:it.note||'',cat:it.cat||'',tableId:o.table_id,table_no:o.table_name,waitCall:!!it.waitCall}}),now)});
      const ev=db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run('waiter-order',oid,'',String(o.device_id||''),JSON.stringify({type:'waiter-order',op_id:oid,client_order_id:oid,tableId:o.table_id,table_no:o.table_name,emp_no:o.emp_no,emp_name:o.emp_name,people:o.people||0,order_note:o.order_note||'',items:items}),now);
      db.prepare('UPDATE waiter_ops SET event_id=? WHERE op_id=?').run(Number(ev.lastInsertRowid),oid);
    });tx();return{ok:true,client_order_id:oid,op_id:oid,duplicate:dup,stage:1}}catch(e){return{ok:false,error:String((e&&e.message)||e)}}}

  /* 服务员操作(开台/退菜/催菜/等叫/叫起/换台/结账记账/删未落): 幂等落 waiter_ops + 事件给收银应用;
     催/等叫/叫起/退同时标记后厨单(tbl-桌id)对应菜行, KDS轮询能看到。 */
  function waiterKitchenMark(tableId,itemKey,patch){
    try{
      patch=(patch&&typeof patch==='object')?patch:{};
      /* 审计189横扫状态/事务: patch.status 白名单外不落库; 多行标记同一事务
         (waiterOpAdd 内调用时 writeTx 可重入同事务) */
      let n=0;
      const tx=writeTx(()=>{
        const oid='tbl-'+String(tableId||'');
        const rows=itemKey
          ? db.prepare('SELECT client_item_id,json,status FROM kds_local_items WHERE client_order_id=? AND client_item_id=?').all(oid,String(itemKey))
          : db.prepare('SELECT client_item_id,json,status FROM kds_local_items WHERE client_order_id=? AND present=1').all(oid);
        const now=Date.now();
        for(const r of rows){
          const j=kdsParse(r.json,{});
          j.data=Object.assign({},(j.data&&typeof j.data==='object')?j.data:{});
          for(const k of Object.keys(patch)){j[k]=patch[k];j.data[k]=patch[k]}
          if(patch.urged)kdsMarkItemUrged(j);
          let st=String(patch.status||j.status||r.status||'pending');
          if(!KDS_ITEM_STATUSES[st]){st=KDS_ITEM_STATUSES[r.status]?r.status:'pending';j.status=st;j.data.status=st}
          db.prepare('UPDATE kds_local_items SET json=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),st,now,oid,r.client_item_id);
        }
        n=rows.length;
      });tx();
      return n;
    }catch(e){return 0}
  }
  /* 部分退菜: 只减数量保留原状态, 退光才整行 returned (幂等由 waiter_ops 去重保证) */
  function waiterKitchenReturn(tableId,itemKey,qty,reason){
    try{
      /* 审计189横扫负数: 负退菜数量直接拒绝不动作(旧逻辑落 else 整行 returned);
         qty=0 仍是整行退(主进程口径), 正数部分退。 */
      if(qty!=null&&qty!==''&&(!isFinite(+qty)||+qty<0))return 0;
      let n=0;
      const tx=writeTx(()=>{
      const oid='tbl-'+String(tableId||'');
      const rows=db.prepare('SELECT client_item_id,qty,status,json FROM kds_local_items WHERE client_order_id=? AND client_item_id=?')
        .all(oid,String(itemKey));
      const now=Date.now();
      for(const r of rows){
        const j=kdsParse(r.json,{});
        j.data=Object.assign({},(j.data&&typeof j.data==='object')?j.data:{});
        const cur=Number(j.qty!=null?j.qty:(j.data.qty!=null?j.data.qty:r.qty))||0;
        const rq=parseInt(qty,10)||0;
        if(rq>0&&cur>rq){
          const left=Math.round((cur-rq)*1000)/1000;
          const retQty=(Number(j.returnedQty||j.data.returnedQty)||0)+rq;
          j.qty=left;j.data.qty=left;
          j.returnedQty=retQty;j.data.returnedQty=retQty;
          j.returnReason=reason;j.data.returnReason=reason;
          delete j.returned;delete j.data.returned;
          const st=j.status||r.status||'pending';
          db.prepare('UPDATE kds_local_items SET json=?,qty=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),left,st,now,oid,r.client_item_id);
        }else{
          j.status='returned';j.data.status='returned';
          j.returned=true;j.data.returned=true;
          j.returnReason=reason;j.data.returnReason=reason;
          db.prepare('UPDATE kds_local_items SET json=?,status=?,updated_at=? WHERE client_order_id=? AND client_item_id=?')
            .run(JSON.stringify(j),'returned',now,oid,r.client_item_id);
        }
      }
      n=rows.length;
      });tx();
      return n;
    }catch(e){return 0}
  }
  function waiterOpAdd(o){try{const now=Date.now();const oid=String(o.op_id||('wop-'+now+'-'+Math.random().toString(36).slice(2,8)));
    const type=String(o.type||'');if(!type)return{ok:false,error:'missing type'};
    /* 审计189横扫状态/负数: 操作类型白名单; 结账记账金额须正数; 退菜数量不得为负 */
    if(!['order','open','delete-new','urge','wait','call','move','return','checkout-record'].includes(type))
      return{ok:false,error:'bad_type'};
    if(type==='checkout-record'&&!(isFinite(+((o.payload&&o.payload.amount)))&&+o.payload.amount>0))
      return{ok:false,error:'bad_amount'};
    if(type==='return'&&o.payload&&o.payload.qty!=null&&o.payload.qty!==''&&
       (!isFinite(+o.payload.qty)||+o.payload.qty<0))return{ok:false,error:'bad_qty'};
    let dup=false,eventId=0,alreadyRecorded=false;
    const tx=writeTx(()=>{
      const prev=db.prepare('SELECT op_id,event_id FROM waiter_ops WHERE op_id=?').get(oid);
      if(prev){dup=true;eventId=prev.event_id||0;return}
      /* T388: 同桌同开台已记账拦截(多手机不同 op_id 重复记账): 以 opened_at+amount
         标识本桌次; 无 opened_at 时同桌同金额 2 分钟内视为同一次, 防并发双记 */
      if(type==='checkout-record'){
        const _sess=String((o.payload&&o.payload.opened_at)||'');
        const _amt=+((o.payload&&o.payload.amount)||0);
        const _rows=db.prepare("SELECT json,created_at FROM waiter_ops WHERE type='checkout-record' AND table_id=? ORDER BY created_at DESC LIMIT 5").all(String(o.table_id||''));
        for(const _r of _rows){
          const _j=kdsParse(_r.json,{});
          const _sameAmt=Math.abs((+_j.amount||0)-_amt)<0.005;
          if(!_sameAmt)continue;
          if(_sess&&String(_j.opened_at||'')===_sess){alreadyRecorded=true;break}
          if(!_sess&&!_j.opened_at&&now-(_r.created_at||0)<120000){alreadyRecorded=true;break}
        }
        if(alreadyRecorded)return;
      }
      const payload=Object.assign({},o.payload||{},{type:'waiter-'+type,op_id:oid,tableId:o.table_id,table_no:o.table_name,emp_no:o.emp_no,emp_name:o.emp_name});
      const ev=db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)')
        .run('waiter-'+type,oid,String((o.payload&&o.payload.item_key)||''),String(o.device_id||''),JSON.stringify(payload),now);
      eventId=Number(ev.lastInsertRowid);
      db.prepare('INSERT INTO waiter_ops(op_id,type,table_id,table_name,emp_no,event_id,json,created_at) VALUES(?,?,?,?,?,?,?,?)')
        .run(oid,type,String(o.table_id||''),String(o.table_name||''),String(o.emp_no||''),eventId,JSON.stringify(payload),now);
      const itemKey=o.payload&&o.payload.item_key;
      if(type==='urge'&&!itemKey){
        /* 整桌催: 同事务内给后厨单(tbl-桌id)加催菜计数+菜行徽标, 不套kdsUrge(免嵌套事务/双事件) */
        const _oid='tbl-'+String(o.table_id||'');
        const _row=db.prepare('SELECT json,urge_count FROM kds_local_orders WHERE client_order_id=?').get(_oid);
        if(_row){const _j=kdsParse(_row.json,{});_j.urge_count=(_row.urge_count||0)+1;
          _j.urged_at=now;_j.urgent=true;_j.urged=true;
          db.prepare('UPDATE kds_local_orders SET urge_count=?,urged_at=?,json=?,updated_at=? WHERE client_order_id=?')
            .run(_j.urge_count,now,JSON.stringify(_j),now,_oid);
          waiterKitchenMark(o.table_id,'',{urged:true})}}
      else if(type==='urge')waiterKitchenMark(o.table_id,itemKey,{urged:true});
      else if(type==='wait')waiterKitchenMark(o.table_id,itemKey||'',{waitCall:!!(o.payload&&o.payload.on),called:false});
      else if(type==='call')waiterKitchenMark(o.table_id,itemKey||'',{waitCall:false,called:true});
      else if(type==='return'&&itemKey)waiterKitchenReturn(o.table_id,itemKey,o.payload&&o.payload.qty,String((o.payload&&o.payload.reason)||''));
    });tx();if(alreadyRecorded)return{ok:false,error:'already_recorded',op_id:oid};
    return{ok:true,op_id:oid,duplicate:dup,event_id:eventId,stage:1}}catch(e){return{ok:false,error:String((e&&e.message)||e)}}}

  /* 三级状态: 1=已到收银机数据库(事件待收银应用) 2=收银已读事件(已应用) 3=后厨单已含本单/已更新。
     本机未发出(已录本机)由服务员端队列自己标, 这里查不到的op不回, 客户端保持已录本机。 */
  /* 106: 事件/操作/支付表清理: 已读事件留7天, 服务员操作留30天(幂等窗口),
     已支付单留180天。T718 未读事件不再永不清: 超30天未读删除(订单状态在
     kds_local_orders 仍可查), 且未读总数封顶10000条只留最新, KDS长期离线
     +高频催菜时事件表不再只增不减。poll/写入时节流触发。 */
  let _lastPruneAt = 0, _evSincePrune = 0;
  const KDS_UNREAD_CAP = 10000, KDS_UNREAD_MAX_AGE_DAYS = 30;
  function pruneEventTables(force, opts) {
    try {
      const now = Date.now();
      if (!force && now - _lastPruneAt < 3600e3) return { ok: true, skipped: true };
      _lastPruneAt = now;
      const cap = Math.max(1, (opts && +opts.unreadCap) || KDS_UNREAD_CAP);
      const ageDays = Math.max(1, (opts && +opts.unreadMaxAgeDays) || KDS_UNREAD_MAX_AGE_DAYS);
      const tx = writeTx(() => {
        var r1 = db.prepare('DELETE FROM kds_local_events WHERE read_at IS NOT NULL AND read_at<?').run(now - 7 * 86400e3);
        var rU1 = db.prepare('DELETE FROM kds_local_events WHERE read_at IS NULL AND created_at<? ' +
          'AND (claimed_until IS NULL OR claimed_until<=?)').run(now - ageDays * 86400e3, now);
        var rU2 = db.prepare('DELETE FROM kds_local_events WHERE read_at IS NULL ' +
          'AND (claimed_until IS NULL OR claimed_until<=?) AND id NOT IN ' +
          '(SELECT id FROM kds_local_events WHERE read_at IS NULL ORDER BY id DESC LIMIT ?)').run(now, cap);
        var unreadLeft = db.prepare('SELECT COUNT(*) c FROM kds_local_events WHERE read_at IS NULL').get().c || 0;
        var r2 = db.prepare('DELETE FROM waiter_ops WHERE created_at<?').run(now - 30 * 86400e3);
        var r3 = db.prepare("DELETE FROM waiter_pay_orders WHERE status='paid' AND paid_at IS NOT NULL AND paid_at<?").run(now - 180 * 86400e3);
        db.prepare("DELETE FROM kds_local_items WHERE client_order_id IN (SELECT client_order_id FROM kds_local_orders WHERE status='checked_out' AND checked_out_at IS NOT NULL AND checked_out_at<?)").run(now - 30 * 86400e3);
        var r4 = db.prepare("DELETE FROM kds_local_orders WHERE status='checked_out' AND checked_out_at IS NOT NULL AND checked_out_at<?").run(now - 30 * 86400e3);
        pruneEventTables._last = { events: r1.changes || 0, ops: r2.changes || 0,
          payOrders: r3.changes || 0, kdsOrders: r4.changes || 0, at: now,
          unreadExpired: rU1.changes || 0, unreadCapped: rU2.changes || 0,
          unreadLeft, unreadCap: cap };
      });
      tx();
      return Object.assign({ ok: true }, pruneEventTables._last);
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function waiterOpStatus(ids, empNo){try{
    const list=(Array.isArray(ids)?ids:[]).slice(0,50).map(String).filter(Boolean);
    const out=[];
    for(const id of list){
      const r=db.prepare('SELECT * FROM waiter_ops WHERE op_id=?').get(id);
      if(!r)continue;
      if(empNo!=null&&String(r.emp_no||'')!==String(empNo))continue; /* 103: 不查别人单 */
      let stage=1;
      const ev=r.event_id?db.prepare('SELECT read_at FROM kds_local_events WHERE id=?').get(r.event_id):null;
      if(ev&&ev.read_at)stage=2;
      else if(r.event_id&&!ev)stage=2; /* 事件已读后被清理=收银已应用 */
      if(stage>=2&&['order','urge','wait','call','return'].includes(r.type)){
        const tbl=db.prepare('SELECT updated_at FROM kds_local_orders WHERE client_order_id=?').get('tbl-'+r.table_id);
        if(tbl&&tbl.updated_at>=r.created_at){
          if(r.type==='order'){
            const payload=kdsParse(r.json,{});
            const keys=(payload.items||[]).map(it=>String(it.key||it.client_item_id||'')).filter(Boolean);
            const hit=keys.length?db.prepare('SELECT COUNT(*) c FROM kds_local_items WHERE client_order_id=? AND present=1 AND client_item_id IN ('+keys.map(()=>'?').join(',')+')').get('tbl-'+r.table_id,...keys):null;
            if(hit&&hit.c>0)stage=3;
          }else stage=3;
        }
      }
      out.push({op_id:id,type:r.type,table_id:r.table_id,stage:stage,created_at:r.created_at});
    }
    return{ok:true,ops:out}}catch(e){return{ok:false,error:String((e&&e.message)||e),ops:[]}}}

  /* 97: 同桌只许一笔 pending——查+插同一 immediate 事务原子完成, 并发连点/多服务员
     不同 idem_key 也只建一笔; 已有 pending 直接复用其 out_trade_no 回给调用方
     (金额是否一致由主进程判: 同额复用出码, 异额 409 拒绝第二笔, 不再新建)。 */
  function waiterPayCreate(o) {
    try {
      if (!o || !o.out_trade_no) return { ok: false, error: 'missing out_trade_no' };
      /* 审计189横扫负数: 支付金额(分)须正整数, 负/零/非有限/小数不建单
         (旧逻辑 amount_fen|0 负数直落 pending) */
      if (!Number.isInteger(+o.amount_fen) || +o.amount_fen <= 0 ||
          typeof o.amount_fen === 'boolean')
        return { ok: false, error: 'bad_amount' };
      o = Object.assign({}, o, { amount_fen: +o.amount_fen });
      const now = Date.now(); let out = null;
      const tx = writeTx(() => {
        const cur = db.prepare('SELECT out_trade_no,status,amount_fen,table_id,emp_no FROM waiter_pay_orders WHERE out_trade_no=?').get(String(o.out_trade_no));
        if (cur) { out = { ok: true, duplicate: true, out_trade_no: cur.out_trade_no, status: cur.status, amount_fen: cur.amount_fen, table_id: cur.table_id, emp_no: cur.emp_no || '' }; return; }
        const tableId = String(o.table_id || '');
        if (tableId) {
          /* T379 同桌同开台周期已付同额: 换新幂等键也不许再建 pending 重复收款。
             开台周期以 json.opened_at 为准(新开台 opened_at 变化即放行);
             无周期标记的旧单: 同桌同额已付且在12小时内同样拦截, 防无标记串收。 */
          const openedAt = String((o.json && o.json.opened_at) || o.opened_at || '');
          const paidRows = db.prepare("SELECT out_trade_no,amount_fen,emp_no,json,paid_at FROM waiter_pay_orders WHERE table_id=? AND status='paid' AND amount_fen=? ORDER BY paid_at DESC,rowid DESC LIMIT 20").all(tableId, o.amount_fen | 0);
          for (const pr of paidRows) {
            let prOpened = '';
            try { prOpened = String((JSON.parse(pr.json || '{}') || {}).opened_at || ''); } catch (e) {}
            const sameCycle = openedAt && prOpened ? openedAt === prOpened
              : !!(pr.paid_at && now - pr.paid_at < 12 * 3600e3);
            if (sameCycle) {
              out = { ok: false, error: 'already_paid', duplicate: true, already_paid: true,
                out_trade_no: pr.out_trade_no, status: 'paid', amount_fen: pr.amount_fen,
                table_id: tableId, emp_no: pr.emp_no || '' };
              return;
            }
          }
          const pend = db.prepare("SELECT out_trade_no,status,amount_fen,table_id,emp_no FROM waiter_pay_orders WHERE table_id=? AND status='pending' ORDER BY created_at DESC,rowid DESC LIMIT 1").get(tableId);
          if (pend) { out = { ok: true, duplicate: true, reused_pending: true, out_trade_no: pend.out_trade_no, status: pend.status, amount_fen: pend.amount_fen, table_id: pend.table_id, emp_no: pend.emp_no || '' }; return; }
        }
        db.prepare("INSERT INTO waiter_pay_orders(out_trade_no,table_id,table_name,amount_fen,status,channel,trade_no,emp_no,json,created_at,paid_at) VALUES(?,?,?,?, 'pending',?,'',?,?,?,NULL)")
          .run(String(o.out_trade_no), tableId, String(o.table_name || ''), o.amount_fen | 0, String(o.channel || ''), String(o.emp_no || ''), JSON.stringify(o.json || {}), now);
        out = { ok: true, duplicate: false, out_trade_no: String(o.out_trade_no), status: 'pending', amount_fen: o.amount_fen | 0, table_id: tableId, emp_no: String(o.emp_no || '') };
      });
      tx(); return out;
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function waiterPayGet(no){try{const r=db.prepare('SELECT * FROM waiter_pay_orders WHERE out_trade_no=?').get(String(no||''));return{ok:true,order:r||null}}catch(e){return{ok:false,error:String((e&&e.message)||e),order:null}}}
  function waiterPayMarkPaid(no,tradeNo,amountFen){try{const now=Date.now();let out=null;const tx=writeTx(()=>{const o=db.prepare('SELECT * FROM waiter_pay_orders WHERE out_trade_no=?').get(String(no||''));const anomaly=(type,extra)=>{const ex=db.prepare('SELECT id FROM kds_local_events WHERE type=? AND client_order_id=?').get(type,String(no||''));if(!ex)db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)').run(type,String(no||''),'','',JSON.stringify(Object.assign({type:type,out_trade_no:String(no||''),trade_no:String(tradeNo||'')},extra||{})),now);};if(!o){anomaly('pay-orphan-notify',{amount_fen:amountFen==null?null:amountFen});out={ok:false,error:'order_not_found',changed:false};return}if(amountFen==null||!isFinite(+amountFen)){anomaly('pay-amount-missing',{amount_fen:null,order_amount_fen:o.amount_fen,tableId:o.table_id,table_no:o.table_name,emp_no:o.emp_no});out={ok:false,error:'amount_missing',changed:false,amount_fen:o.amount_fen};return}if(Math.round(+amountFen)!==o.amount_fen){anomaly('pay-amount-mismatch',{amount_fen:Math.round(+amountFen),order_amount_fen:o.amount_fen,tableId:o.table_id,table_no:o.table_name,emp_no:o.emp_no});out={ok:false,error:'amount_mismatch',changed:false,amount_fen:o.amount_fen};return}if(o.status==='paid'){out={ok:true,changed:false,already_paid:true,amount_fen:o.amount_fen};return}const r=db.prepare("UPDATE waiter_pay_orders SET status='paid',trade_no=?,paid_at=? WHERE out_trade_no=? AND status!='paid'").run(String(tradeNo||''),now,String(no||''));if(r.changes)db.prepare('INSERT INTO kds_local_events(type,client_order_id,client_item_id,device_id,json,created_at,read_at) VALUES(?,?,?,?,?,?,NULL)').run('waiter-paid',String(no),'','',JSON.stringify({type:'waiter-paid',out_trade_no:String(no),tableId:o.table_id,table_no:o.table_name,amount_fen:o.amount_fen,trade_no:String(tradeNo||''),emp_no:o.emp_no}),now);out={ok:true,changed:!!r.changes,amount_fen:o.amount_fen};});tx();return out}catch(e){return{ok:false,error:String((e&&e.message)||e)}}}
  const kds = { setState: kdsSetState, getOrders: kdsGetOrders, itemStatus: kdsItemStatus,
    urge: kdsUrge, pollEvents: kdsPollEvents, addEvent: kdsAddEvent,
    approveDevice: kdsApproveDevice, rejectDevice: kdsRejectDevice, getDevice: kdsGetDevice,
    listDevices: kdsListDevices, deviceByToken: kdsDeviceByToken,
    upsertEmployees: kdsUpsertEmployees, getEmployee: kdsGetEmployee,
    getMeta: kdsGetMeta, setMeta: kdsSetMeta, info: kdsInfo };

  /* ---------- 多机同步核心: 主机权威, 字段级 CAS ----------
     副机(完整系统)经局域网 HTTP 连主机, 读写主机同一 state_fields;
     每字段带 hash, 副机推送时报 baseHash: 与主机现值一致才落, 不一致
     返回冲突+主机现值, 副机三方合并后重推。主机渲染层靠 rev 变化拉取。
     配对: 主机生成 6 位连接码(存 kv), 副机填码验证通过直接发 token,
     不需主机确认; 主机可看已连副机并断开(revoke)。 */
  /* T446: 副机字段白名单(系统真实字段, 由 index.html S.* 提取); 白名单外新字段
     一律拒绝推送/不下发。MM_HOST_ONLY: 账号/人员/集团类只许主机改, 副机只读拉取 */
const MM_ALLOW = { _batchSoldoutPrev:1,_bfVoidReason:1,_bkVoidReason:1,_cfVoidReason:1,_demoClearedV1:1,_fastReverseCount:1,_fc2VoidReason:1,_grpLockDefaultFix:1,_mktSeeded:1,_mktSeeded2:1,_mtVoidReason:1,_permJialeifu:1,_permMiniapp:1,_permR3:1,_permRound1:1,_rtVoidReason:1,_seedLoginResetV1:1,_seedPromoOffV1:1,_stockSeeded:1,account:1,afterFullReset:1,apDevices:1,applications:1,areas:1,assetStock:1,backupMail:1,bakery:1,bakeryCfg:1,bakeryMemberId:1,bakerySeeded:1,barStorage:1,bills:1,bossAI:1,brand:1,brandArchiveMeta:1,brandArchives:1,buffetCfg:1,buffetSeeded:1,buffetWaitCare:1,buttonLayout:1,callLogs:1,cameraAlarms:1,cameraRecords:1,cameraSnaps:1,cameras:1,cardSizes:1,cats:1,checkoutCfg:1,cleanup:1,coffeeCfg:1,coffeeMemberId:1,coffeePickupMin:1,coffeeQueueAnomaly:1,coffeeQueueDay:1,coffeeSeeded:1,comboCats:1,comm:1,countSheets:1,couponLog:1,couponUseLog:1,couponVerifyLog:1,coupons:1,creditPayments:1,currentStoreId:1,currentUser:1,custFiles:1,customLabels:1,dangerAudit:1,dangerAuth:1,dayCloses:1,dayLockedDates:1,delivery:1,demoFillV1:1,dianbao:1,dishTrash:1,dishes:1,douyin:1,douyinQueue:1,dvrs:1,employees:1,expiryCfg:1,fastAddOnStats:1,fastCart:1,fastCfg:1,fastMemberId:1,fastNote:1,fastOrderType:1,fastQueueAnomaly:1,fastQueueDay:1,financeExtra:1,foldOrder:1,formalBiz:1,formalBizAt:1,gap:1,gap2:1,gap3:1,group:1,groupBuyLog:1,groupChannels:1,groupOps:1,groups:1,guideDone:1,handovers:1,holds:1,inboundDocs:1,inventory:1,inviteLogs:1,invoiceRecords:1,issueSheets:1,kds:1,lastAutoBackup:1,licClock:1,localeHabits:1,loginUser:1,lotteryRecords:1,memberCardSchemes:1,memberImportTpl:1,memberLedger:1,memberLevels:1,memberPromos:1,memberRules:1,memberTags:1,members:1,menuHidden:1,menuHiddenLabels:1,menuItemStyles:1,menuOrders:1,milkCfg:1,milkMemberId:1,milkQueueAnomaly:1,milkQueueDay:1,milkSeeded:1,milkSpec:1,mini2:1,miniDecor:1,miniOrder:1,mktChannels:1,mktExtra:1,mktPlans:1,mktRules:1,mmPrintJobs:1,mmPrinters:1,mobileQuota:1,modeAudit:1,modeCfg:1,moduleLayout:1,monthCloses:1,netDevices:1,ops:1,payCfg:1,payRecords:1,pointsGifts:1,priceCfg:1,promos:1,purchaseOrders:1,queue:1,receiptCfg:1,rechargePacks:1,rechargePending:1,recipes:1,reclaimLogs:1,repFavorites:1,resWaitlist:1,reservations:1,reserveCfg:1,reserveMenuOrder:1,reservePay:1,reserveTasks:1,reserveV2Seeded:1,retailCfg:1,retailExchanges:1,retailMemberId:1,retailPromoId:1,retailSeeded:1,reviews:1,riskLogs:1,salesTargets:1,semiJobs:1,seq:1,settings:1,shiftReserves:1,smsAccount:1,smsApplications:1,smsQueue:1,smsRecharges:1,smsTemplates:1,soldoutLog:1,staff:1,staffRoles:1,stk2:1,stockCatTree:1,stockCloses:1,stockDepts:1,stockItems:1,stockLedger:1,stockLedgerSeq:1,stockModeLog:1,stockMonthCloses:1,stockOpening:1,stockPeriod:1,stockRules:1,store:1,storeAccounts:1,suppliers:1,supply:1,supportDesk:1,sysBrand:1,tables:1,terminals:1,ticketCfg:1,todayCfg:1,toolLinks:1,toolNotes:1,topLayout:1,transferShortages:1,transfers:1,types:1,uiLang:1,waitCall:1,waiterSync:1,warehouses:1,wechat:1,unknownScans:1,mmAnomalies:1 };
  const MM_HOST_ONLY = { storeAccounts: 1, account: 1, groups: 1, employees: 1,
    staffRoles: 1, currentStoreId: 1, dangerAuth: 1, dangerAudit: 1 };
  /* T446 服务端角色校验: 敏感配置字段只有 boss 角色副机可写, staff 副机只读拉取;
     members 单独做增额守卫(见 mmMemberGuard), 正常扣款/储值(带流水)放行 */
  const MM_BOSS_ONLY = { payCfg: 1, settings: 1, store: 1, brand: 1, sysBrand: 1,
    memberRules: 1, memberLevels: 1, memberCardSchemes: 1, rechargePacks: 1,
    priceCfg: 1, checkoutCfg: 1, receiptCfg: 1, modeCfg: 1, smsAccount: 1,
    group: 1, groupOps: 1, terminals: 1, netDevices: 1, cameras: 1, dvrs: 1 };
  const MM_STORE_KEYS = { pcpos_v1: 1, pcpos_test_v1: 1 };
  function mmFieldVal(key, f) {
    try { const r = db.prepare('SELECT json FROM state_fields WHERE store_key=? AND field=?').get(key, f);
      return r ? JSON.parse(r.json) : null; } catch (e) { return null; }
  }
  function mmSetField(key, f, v, writer) {
    /* 审计189横扫事务: 字段+rev 同一事务(外层事务内可重入), 不留字段已改 rev 未涨 */
    const tx = writeTx(() => {
      const json = JSON.stringify(v);
      upField.run(key, f, json, sha256(Buffer.from(json, 'utf8')));
      const meta = qMeta.get(key);
      upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
    });
    tx();
  }
  function mmBumpRev(key, writer) {
    const meta = qMeta.get(key);
    upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
  }
  function mmDeviceExpired(d, now) { // T426: tokenExpiresAt 为准, 旧设备按 pairedAt+TTL
    if (!d) return true;
    const exp = d.tokenExpiresAt || (d.pairedAt ? d.pairedAt + MM_TOKEN_TTL_MS : 0);
    return !exp || (now || Date.now()) > exp;
  }
  const MM_EXCLUDE = { _rev: 1, _writer: 1, _updatedAt: 1, _bigData: 1, _schemaVersion: 1, sec: 1, printers: 1, printQueue: 1, printRecords: 1, printFaults: 1, printCfg: 1, logs: 1, accountOps: 1, theme: 1, memberLedgerArchive: 1, stockLedgerArchive: 1, handoversArchive: 1, logsArchive: 1, payRecordsArchive: 1 }; // printers/logs/theme 每台本地, 不同步覆盖
  function mmCfgRead() {
    try { const r = qKv.get('mm_config'); const c = r ? JSON.parse(r.v) : null;
      return c && typeof c === 'object' ? c : {}; } catch (e) { return {}; }
  }
  function mmCfgWrite(c) { try { upKv.run('mm_config', JSON.stringify(c), Date.now()); } catch (e) {} }
  /* T673: 配对码明文只在本进程内存, 库里只存加盐哈希+过期; 重启后旧码作废,
     主机打开多机设置看新码。副机 token 90 天过期, 重配对即轮换。 */
  let _pairCodePlain = '', _pairCodeExpiresAt = 0;
  const MM_TOKEN_TTL_MS = 90 * 86400000;
  function mmNewPairCode(c) {
    _pairCodePlain = String(100000 + crypto.randomInt(900000));
    _pairCodeExpiresAt = Date.now() + 24 * 3600000;
    c.pairSalt = crypto.randomBytes(16).toString('hex');
    c.pairCodeHash = sha256(Buffer.from(c.pairSalt + ':' + _pairCodePlain, 'utf8'));
    c.pairCodeExpiresAt = _pairCodeExpiresAt;
    delete c.pairCode; // 清掉旧版明文
  }
  /* T670 配对默认关闭: 新装/无已连副机时不生成配对码, 商家在多机设置里
     点「开启配对」才生成; 已有副机的老商家保持开启不打断重配对。 */
  function mmPairingEnabled(c) {
    if (c.pairingEnabled !== undefined) return !!c.pairingEnabled;
    return !!(c.devices && Object.keys(c.devices).length);
  }
  function mmSetPairing(enabled) {
    try {
      const c = mmCfgRead();
      c.pairingEnabled = !!enabled;
      if (!c.devices || typeof c.devices !== 'object') c.devices = {};
      if (enabled) mmNewPairCode(c);
      else { _pairCodePlain = ''; _pairCodeExpiresAt = 0; delete c.pairCodeHash; delete c.pairSalt; }
      mmCfgWrite(c);
      return { ok: true, pairingEnabled: !!enabled,
        pairCode: enabled ? _pairCodePlain : '' };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function mmEnsureConfig() {
    const c = mmCfgRead();
    if (!c.devices || typeof c.devices !== 'object') c.devices = {};
    const pairingEnabled = mmPairingEnabled(c);
    if (c.pairingEnabled === undefined) c.pairingEnabled = pairingEnabled;
    if (pairingEnabled) {
      if (!_pairCodePlain || Date.now() > _pairCodeExpiresAt || !c.pairCodeHash) mmNewPairCode(c);
      else delete c.pairCode;
    } else { _pairCodePlain = ''; delete c.pairCode; }
    mmCfgWrite(c);
    return { ok: true, pairingEnabled,
      pairCode: pairingEnabled ? _pairCodePlain : '', pairCodeExpiresAt: _pairCodeExpiresAt,
      devices: Object.keys(c.devices).map(id => ({ id, name: c.devices[id].name || id,
        ip: c.devices[id].ip || '', lastSeen: c.devices[id].lastSeen || 0,
        pairedAt: c.devices[id].pairedAt || 0,
        storeKey: c.devices[id].storeKey || 'pcpos_v1',
        role: c.devices[id].role || 'staff' })) };
  }
  // 配对失败限流: 同一来源IP连续错5次锁5分钟(锁定期间正确码也拒),
  // 成功清零, 15分钟无失败计数衰减清零; 状态存 mm_config.pairFail
  // 持久化, 重启不解除。按IP锁: 攻击者锁的是自己, 正常副机不受影响。
  const MM_PAIR_MAX_FAIL = 5, MM_PAIR_LOCK_MS = 5 * 60 * 1000, MM_PAIR_DECAY_MS = 15 * 60 * 1000;
  function mmSubnet(ip) {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/.exec(String(ip || '').trim());
    return m ? m[1] + '.' + m[2] + '.' + m[3] : '';
  }
  function mmPair(code, deviceId, name, ip, opts) {
    try {
      const c = mmCfgRead();
      if (!mmPairingEnabled(c)) return { ok: false, error: 'pairing_disabled' }; // T670
      const now = Date.now();
      /* T424 锁定按 IP+deviceId: 同NAT下攻击者锁自己设备, 合法副机(不同deviceId)不受连带;
         同IP总失败>25次仍锁IP防换deviceId爆破 */
      const failKey = (String(ip || 'unknown') + '|' + String(deviceId || 'nodev')).slice(0, 128);
      const ipKey = ('ip|' + String(ip || 'unknown')).slice(0, 80);
      if (!c.pairFail || typeof c.pairFail !== 'object') c.pairFail = {};
      for (const k of Object.keys(c.pairFail)) {
        const f = c.pairFail[k] || {};
        if ((!f.lockedUntil || f.lockedUntil <= now) && now - (f.lastFailAt || 0) > MM_PAIR_DECAY_MS)
          delete c.pairFail[k];
      }
      const ipFail = c.pairFail[ipKey] || { count: 0, lockedUntil: 0, lastFailAt: 0 };
      if (ipFail.lockedUntil > now) { mmCfgWrite(c);
        return { ok: false, error: 'locked', retryAfterSec: Math.ceil((ipFail.lockedUntil - now) / 1000) }; }
      const fail = c.pairFail[failKey] || { count: 0, lockedUntil: 0, lastFailAt: 0 };
      if (fail.lockedUntil > now) {
        mmCfgWrite(c);
        return { ok: false, error: 'locked', retryAfterSec: Math.ceil((fail.lockedUntil - now) / 1000) };
      }
      if (fail.lockedUntil) { fail.count = 0; fail.lockedUntil = 0; } // 锁过期, 重新计数
      const given = String(code || '');
      const givenHash = c.pairSalt ? sha256(Buffer.from(c.pairSalt + ':' + given, 'utf8')) : '';
      const codeOk = !!_pairCodePlain && Date.now() <= _pairCodeExpiresAt &&
        !!c.pairCodeHash && givenHash.length === String(c.pairCodeHash).length &&
        crypto.timingSafeEqual(Buffer.from(givenHash), Buffer.from(String(c.pairCodeHash)));
      if (!codeOk) {
        if (now - (fail.lastFailAt || 0) > MM_PAIR_DECAY_MS) fail.count = 0;
        fail.count = (fail.count || 0) + 1;
        fail.lastFailAt = now;
        if (now - (ipFail.lastFailAt || 0) > MM_PAIR_DECAY_MS) ipFail.count = 0;
        ipFail.count = (ipFail.count || 0) + 1; ipFail.lastFailAt = now;
        if (ipFail.count >= 25) ipFail.lockedUntil = now + MM_PAIR_LOCK_MS;
        c.pairFail[ipKey] = ipFail;
        if (fail.count >= MM_PAIR_MAX_FAIL) {
          fail.lockedUntil = now + MM_PAIR_LOCK_MS;
          c.pairFail[failKey] = fail; mmCfgWrite(c);
          return { ok: false, error: 'locked', retryAfterSec: Math.ceil(MM_PAIR_LOCK_MS / 1000) };
        }
        c.pairFail[failKey] = fail; mmCfgWrite(c);
        return { ok: false, error: 'bad_code', attemptsLeft: MM_PAIR_MAX_FAIL - fail.count };
      }
      delete c.pairFail[failKey]; delete c.pairFail[ipKey]; // 成功清零
      const id = String(deviceId || '').slice(0, 64) || ('mm-' + crypto.randomBytes(6).toString('hex'));
      const token = crypto.randomBytes(24).toString('hex');
      if (!c.devices || typeof c.devices !== 'object') c.devices = {};
      const storeKey = MM_STORE_KEYS[opts && opts.storeKey] ? opts.storeKey : 'pcpos_v1'; // T443 token绑store_key
      const role = (opts && opts.role === 'boss') ? 'boss' : 'staff'; // T446 角色
      c.devices[id] = { name: String(name || '副机').slice(0, 40), ip: String(ip || ''),
        boundSubnet: mmSubnet(ip), // T650 token 绑配对网段
        storeKey, role,
        tokenHash: sha256(Buffer.from(token, 'utf8')),
        pairedAt: (c.devices[id] && c.devices[id].pairedAt) || Date.now(), lastSeen: Date.now(),
        tokenIssuedAt: Date.now(), tokenExpiresAt: Date.now() + MM_TOKEN_TTL_MS }; // T673 过期+重配对轮换
      mmCfgWrite(c);
      return { ok: true, deviceId: id, token, tokenExpiresAt: c.devices[id].tokenExpiresAt,
        storeKey, role };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  function mmAuth(token, ip, deviceId) {
    try {
      if (!token) return null;
      const h = sha256(Buffer.from(String(token), 'utf8'));
      const c = mmCfgRead(); const devs = c.devices || {};
      for (const id of Object.keys(devs)) {
        if (devs[id].tokenHash === h) {
          /* T650 防重放: 设备ID对不上拒; 来源网段与配对网段不同拒
             (同网段 DHCP 换 IP 放行并更新, 明文局域网已接受风险的残留);
             老设备无绑定网段首次验真时补绑。 */
          if (deviceId && String(deviceId) !== id) return null;
          const subnet = mmSubnet(ip);
          if (devs[id].boundSubnet && subnet && subnet !== devs[id].boundSubnet) return null;
          if (!devs[id].boundSubnet && subnet) devs[id].boundSubnet = subnet;
          if (devs[id].tokenExpiresAt && Date.now() > devs[id].tokenExpiresAt) return null; // T673 过期须重新配对
          if (!devs[id].tokenExpiresAt) {
            if (devs[id].pairedAt && Date.now() - devs[id].pairedAt > MM_TOKEN_TTL_MS) return null; // T426
            devs[id].tokenExpiresAt = Date.now() + MM_TOKEN_TTL_MS; // 旧设备宽限起算
          }
          devs[id].lastSeen = Date.now(); if (ip) devs[id].ip = String(ip);
          mmCfgWrite(c);
          return { id, name: devs[id].name || id, tokenExpiresAt: devs[id].tokenExpiresAt,
            storeKey: MM_STORE_KEYS[devs[id].storeKey] ? devs[id].storeKey : 'pcpos_v1',
            role: devs[id].role === 'boss' ? 'boss' : 'staff' };
        }
      }
      return null;
    } catch (e) { return null; }
  }
  /* T427: SSE 心跳查设备仍有效(未撤销/未过期), 无效即断开长连接 */
  function mmDeviceValid(deviceId) {
    try {
      const c = mmCfgRead(); const d = c.devices && c.devices[String(deviceId || '')];
      return !!d && !mmDeviceExpired(d);
    } catch (e) { return false; }
  }
  function mmRevoke(deviceId) {
    try { const c = mmCfgRead();
      if (c.devices) delete c.devices[String(deviceId || '')];
      mmCfgWrite(c); return { ok: true };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* T673 token 轮换: 持现 token 的副机换新 token, 旧 token 立即作废 */
  function mmRotateToken(token, ip, deviceId) {
    const dev = mmAuth(token, ip, deviceId);
    if (!dev) return { ok: false, error: 'unauthorized' };
    try {
      const c = mmCfgRead();
      const nt = crypto.randomBytes(24).toString('hex');
      c.devices[dev.id].tokenHash = sha256(Buffer.from(nt, 'utf8'));
      c.devices[dev.id].tokenIssuedAt = Date.now();
      c.devices[dev.id].tokenExpiresAt = Date.now() + MM_TOKEN_TTL_MS;
      if (mmSubnet(ip)) c.devices[dev.id].boundSubnet = mmSubnet(ip);
      mmCfgWrite(c);
      return { ok: true, deviceId: dev.id, token: nt, tokenExpiresAt: c.devices[dev.id].tokenExpiresAt };
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
  }
  /* 大数据模式下 members/bills/memberLedger 的权威值在行级表, mm 对外 hash 统一为
     截断缓存快照的 hash(mmGetFields/mmHashes/mmApply 三处一致), 否则副机永远 CAS 冲突 */
  function mmBigSnapshot(key, field) {
    const order = field === 'members' ? 'total_spent DESC, id DESC' : 'ts DESC, id DESC';
    const ex = field === 'members' ? " AND id<>''" : ''; // 哨兵会员不同步给副机
    return db.prepare('SELECT json FROM ' + BIG_FIELDS[field] + ' WHERE store_key=?' + ex + ' ORDER BY ' + order + ' LIMIT ?')
      .all(key, BIG_CACHE[field]).map(r => JSON.parse(r.json));
  }
  function mmBigHash(key, field) {
    return sha256(Buffer.from(JSON.stringify(mmBigSnapshot(key, field)), 'utf8'));
  }
  function mmHashes(key) {
    try {
      const meta = qMeta.get(key);
      const hashes = {};
      for (const r of qHashes.all(key)) if (!MM_EXCLUDE[r.field] && MM_ALLOW[r.field]) hashes[r.field] = r.hash;
      for (const f of Object.keys(BIG_FIELDS))
        if (bigFieldActive(key, f)) hashes[f] = mmBigHash(key, f);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, writer: meta ? (meta.writer || '') : '', hashes };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), hashes: {} }; }
  }
  function mmGetFields(key, fields) {
    try {
      const want = (Array.isArray(fields) ? fields : []).filter(f => f && !MM_EXCLUDE[f] && MM_ALLOW[f]).slice(0, 300);
      const out = {}; const hashes = {};
      for (const f of want) {
        if (bigFieldActive(key, f)) {
          out[f] = scrubSecrets(mmBigSnapshot(key, f)); // T450
          hashes[f] = sha256(Buffer.from(JSON.stringify(out[f]), 'utf8'));
          continue;
        }
        const r = db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
        if (r) { try { out[f] = scrubSecrets(JSON.parse(r.json)); } catch (e) { out[f] = null; } hashes[f] = r.hash; }
        else { out[f] = null; hashes[f] = null; }
      }
      const meta = qMeta.get(key);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, fields: out, hashes };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), fields: {}, hashes: {} }; }
  }
  /* 推送批次幂等: 副机推送已落主机但响应丢失时, 同 batchId 重推直接回原结果,
     不进冲突合并——否则客户端三方合并把同一笔扣款/储值增量叠加两次。 */
  function mmBatchGet(key, batchId, writer) {
    if (!batchId) return null;
    try {
      const r = qKv.get(key + ':mm_batches');
      const list = r ? JSON.parse(r.v) : [];
      return list.find(b => b.id === batchId && b.writer === String(writer || 'mm')) || null;
    } catch (e) { return null; }
  }
  function mmBatchPut(key, rec) {
    try {
      const r = qKv.get(key + ':mm_batches');
      let list = r ? JSON.parse(r.v) : [];
      if (!Array.isArray(list)) list = [];
      list = list.filter(b => !(b.id === rec.id && b.writer === rec.writer));
      list.push(rec);
      if (list.length > 200) list = list.slice(list.length - 200);
      upKv.run(key + ':mm_batches', JSON.stringify(list), Date.now());
    } catch (e) { throw e; } // 审计189: 幂等记录写失败整批回滚, 不吞
  }
  /* T446 members增额守卫: 余额/积分/赠送余额增加必须同批带 memberLedger 流水且增额<=流水额,
     否则整字段拒绝(防副机把balance改88888); 扣减/正常营业放行, 负数拒绝 */
  function mmMemberGuard(key, fields) {
    const item = fields && fields.members;
    if (!item || !Array.isArray(item.value)) return null;
    const cur = mmFieldVal(key, 'members');
    if (!Array.isArray(cur)) return null;
    const curMap = {}; cur.forEach(m => { if (m && m.id != null) curMap[String(m.id)] = m; });
    const led = (fields.memberLedger && Array.isArray(fields.memberLedger.value))
      ? fields.memberLedger.value : [];
    const ledIds = new Set(); const curLed = mmFieldVal(key, 'memberLedger');
    (Array.isArray(curLed) ? curLed : []).forEach(x => { if (x && x.id != null) ledIds.add(String(x.id)); });
    const credit = {};
    led.forEach(x => { if (!x || x.id == null || ledIds.has(String(x.id))) return;
      const c = credit[String(x.memberId)] || (credit[String(x.memberId)] = { bal: 0, pts: 0 });
      if ((+x.amount || 0) > 0) c.bal += +x.amount;
      if ((+x.points || 0) > 0) c.pts += +x.points; });
    for (const m of item.value) {
      if (!m || m.id == null) continue;
      if ((+m.balance || 0) < 0 || (+m.points || 0) < 0 || (+m.giftBalance || 0) < 0)
        return 'member_negative';
      const o = curMap[String(m.id)]; const c = credit[String(m.id)] || { bal: 0, pts: 0 };
      const balUp = (+m.balance || 0) - (o ? (+o.balance || 0) : 0);
      const giftUp = (+m.giftBalance || 0) - (o ? (+o.giftBalance || 0) : 0);
      const ptsUp = (+m.points || 0) - (o ? (+o.points || 0) : 0);
      if (balUp > c.bal + 0.01 || giftUp > c.bal + 0.01 || ptsUp > c.pts + 0.01)
        return 'member_increase_without_ledger';
    }
    return null;
  }
  function mmApply(key, writer, fields, batchId, dev) {
    try {
      if (corruptBlock) return { ok: false, error: 'db_corrupt_no_backup', applied: [], conflicts: {} }; // T745
      batchId = batchId ? String(batchId).slice(0, 80) : '';
      /* T443 token绑store_key: 副机只能写配对时绑定的库 */
      if (dev && dev.storeKey && dev.storeKey !== key)
        return { ok: false, error: 'store_key_mismatch', applied: [], conflicts: {},
          rejected: Object.keys(fields || {}) };
      /* T446: 白名单外/主机专属/staff写敏感配置 一律拒绝并回报 rejected, 不落库 */
      const isBoss = !dev || dev.role === 'boss'; // 本机直调(dev空)=主机
      const rejected = Object.keys(fields || {})
        .filter(f => f && (MM_EXCLUDE[f] || !MM_ALLOW[f] || MM_HOST_ONLY[f]
          || (!isBoss && MM_BOSS_ONLY[f])));
      const memberGuardErr = (!isBoss && fields && fields.members) ? mmMemberGuard(key, fields) : null;
      if (memberGuardErr && !rejected.includes('members')) rejected.push('members');
      /* T757 副机推送字段类型错同样拒绝该字段, 不落库 */
      for (const f of Object.keys(fields || {})) {
        const v = fields[f] && fields[f].value;
        if (v !== undefined && !(fields[f] && fields[f].del) &&
            validateFieldTypes({ [f]: v }).length && !rejected.includes(f))
          rejected.push(f);
      }
      const names = Object.keys(fields || {})
        .filter(f => f && !rejected.includes(f) && !MM_EXCLUDE[f] && MM_ALLOW[f] && !MM_HOST_ONLY[f]).slice(0, 300);
      const prevBatch = mmBatchGet(key, batchId, writer);
      if (prevBatch) {
        const conflicts = {};
        for (const f of (prevBatch.conflictFields || [])) {
          if (!names.includes(f)) continue;
          const isBigField = bigFieldActive(key, f);
          const cur = db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          let v = null;
          if (isBigField) v = mmBigSnapshot(key, f);
          else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
          conflicts[f] = { value: v, hash: isBigField ? mmBigHash(key, f) : (cur ? cur.hash : null) };
        }
        const meta0 = qMeta.get(key);
        return { ok: true, rev: meta0 ? (meta0.rev || 0) : 0, applied: prevBatch.applied || [],
          conflicts, hashes: prevBatch.hashes || {}, duplicateBatch: true, rejected };
      }
      const applied = [], conflicts = {}, rejectedBills = [], hashes = {};
      let orphanDetached = 0; // T562 副机孤儿账单断开关联计数, 回报不静默
      const parsedForBig = {};
      const tx = writeTx(() => {
        for (const f of names) {
          const item = fields[f] || {};
          const isBigField = bigFieldActive(key, f);
          const cur = db.prepare('SELECT json,hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          const curHash = isBigField ? mmBigHash(key, f) : (cur ? cur.hash : null);
          if ((item.baseHash || null) !== curHash) {
            let v = null;
            if (isBigField) v = mmBigSnapshot(key, f);
            else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
            conflicts[f] = { value: v, hash: curHash };
            continue;
          }
          if (item.value === undefined || (item.value === null && !item.del)) {
            /* 多机并发: 缺 value 又没显式 del:true 不是删除指令(旧逻辑 staff
               副机只报 baseHash 就能删掉 tables 等字段), 按冲突回报主机现值 */
            let v = null;
            if (isBigField) v = mmBigSnapshot(key, f);
            else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
            conflicts[f] = { value: v, hash: curHash, error: 'missing_value' };
            continue;
          }
          if (item.value === null && item.del) {
            if (isBigField) { conflicts[f] = { value: scrubSecrets(mmBigSnapshot(key, f)), hash: curHash }; continue; }
            if (cur) delField.run(key, f);
          } else {
            let clean = scrubSecrets(item.value);
            if (cur) { try { mmPreserveSecrets(JSON.parse(cur.json), clean); } catch (e) {} } // T450 主机敏感键不被剥空覆盖
            if (f === 'bills' && Array.isArray(clean)) {
              dedupeBillsArr(clean);
              /* T447 未来账单拒绝: 日期晚于明天/时间戳晚于24h的账单剔除不落库, 其余正常 */
              const maxDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
              const before = clean.length;
              clean = clean.filter(b => {
                const d = b && String(b.date || '').slice(0, 10);
                const ts = b && (+b.ts || +b.createdAt || 0);
                const future = (d && d > maxDate) || (ts > Date.now() + 86400000);
                if (future) rejectedBills.push(String((b && b.id) || 'future'));
                return !future;
              });
              if (clean.length !== before) { /* 已记录 rejectedBills */ }
            }
            /* T557/T562/T589/T591 多机同口径: 坏金额/坏日期字段整字段冲突拒绝不落库;
               墓碑会员过滤; 孤儿账单 memberId 断开保留账目并计数回报。 */
            if (BIG_FIELDS[f] && Array.isArray(clean)) {
              const wrap = {}; wrap[f] = clean;
              const val = validateBigArrays(wrap, false);
              clean = wrap[f];
              if (val.issues.length) {
                let v = null;
                if (isBigField) v = mmBigSnapshot(key, f);
                else try { v = cur ? scrubSecrets(JSON.parse(cur.json)) : null; } catch (e) {}
                conflicts[f] = { value: v, hash: curHash, error: 'invalid_data: ' + val.issues.slice(0, 3).join('；') };
                continue;
              }
              applyDeletedMembers(key, wrap); clean = wrap[f];
              if (f === 'bills' || f === 'memberLedger') {
                const batchMemberIds = {};
                const mv = fields.members && fields.members.value;
                if (Array.isArray(mv)) for (const m of mv) if (m && m.id != null) batchMemberIds[String(m.id)] = 1;
                for (const o of clean) {
                  if (!o || o.memberId == null || o.memberId === '' || batchMemberIds[String(o.memberId)]) continue;
                  if (!db.prepare('SELECT 1 x FROM big_members WHERE store_key=? AND id=?').get(key, String(o.memberId))) {
                    o.memberId = ''; o.memberDeleted = true; orphanDetached++;
                  }
                }
              }
            }
            let json = JSON.stringify(clean);
            if (json.indexOf('data:image') >= 0) {
              clean = extractImages(JSON.parse(json));
              json = JSON.stringify(clean);
            }
            /* 大字段只落行级表, 不拿截断缓存覆盖 state_fields 全量兜底 */
            if (!isBigField) upField.run(key, f, json, sha256(Buffer.from(json, 'utf8')));
            if (BIG_FIELDS[f] && Array.isArray(clean)) parsedForBig[f] = clean;
          }
          applied.push(f);
        }
        if (applied.length) {
          const meta = qMeta.get(key);
          upMeta.run(key, ((meta && meta.rev) || 0) + 1, String(writer || 'mm'), Date.now());
        }
        /* T688 多机推送同样同事务: 索引失败整批回滚, 不吞错误 */
        if (Object.keys(parsedForBig).length) indexBig(key, parsedForBig, true, null);
        /* 审计189横扫事务: 批次幂等记录与本批落库同一事务, 崩溃窗口不重复叠加增量 */
        for (const f of applied) {
          if (bigFieldActive(key, f)) { hashes[f] = mmBigHash(key, f); continue; }
          const r = db.prepare('SELECT hash FROM state_fields WHERE store_key=? AND field=?').get(key, f);
          hashes[f] = r ? r.hash : null;
        }
        if (batchId) mmBatchPut(key, { id: batchId, writer: String(writer || 'mm'),
          applied, hashes, conflictFields: Object.keys(conflicts), at: Date.now() });
      });
      try { tx(); } catch (e) { _bigRowCache = {}; throw e; }
      const meta = qMeta.get(key);
      return { ok: true, rev: meta ? (meta.rev || 0) : 0, applied, conflicts, hashes, rejected,
        rejectedBills, orphanDetached, memberGuardErr: memberGuardErr || undefined };
    } catch (e) { return { ok: false, error: String((e && e.message) || e), applied: [], conflicts: {} }; }
  }

  /* T444 跨店会员互通: 集团内(本机各store_key)按手机号/卡号/姓名/id 精确查询会员,
     核销扣余额/积分/券/权益卡次数并写流水, redeemId幂等防重复核销。
     审计189: (1)负金额/负积分/非有限/空核销一律拒绝(旧逻辑负数反向刷余额积分);
     (2)查-扣-流水-幂等记录同一 immediate 事务, 任一步失败整单回滚;
     (3)大数据模式 members/memberLedger 权威值在 big 行级表(state_fields 只是
     _bigField 标记), 查询/核销走行级表, 不再查不到人/覆盖标记丢全量。 */
  function mmCrossParseNonNeg(v) {
    if (v === undefined) return 0;
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim())) return +v;
    return NaN;
  }
  /* 某店某大字段是否走行级表: 超限/marker 时行级表权威; state 非数组(marker/缺失)
     也走行级表兜底, 不拿截断缓存/标记当全量。 */
  function mmCrossBigMode(key, field) {
    if (bigFieldActive(key, field)) return true;
    return !Array.isArray(mmFieldVal(key, field));
  }
  function mmCrossMembersExact(key, q) {
    const dead = {}; for (const id of deletedMembers(key)) dead[id] = 1;
    let list;
    if (mmCrossBigMode(key, 'members')) {
      list = db.prepare("SELECT json FROM big_members WHERE store_key=? AND id<>''" +
        ' AND (id=? OR phone=? OR card_no=? OR name=?)').all(key, q, q, q, q)
        .map(r => { try { return JSON.parse(r.json); } catch (e) { return null; } })
        .filter(m => m && typeof m === 'object');
    } else {
      list = (mmFieldVal(key, 'members') || []).filter(m => m &&
        (String(m.phone || '') === q || String(m.cardNo || '') === q ||
         String(m.id || '') === q || String(m.name || '') === q));
    }
    return list.filter(m => !dead[String(m.id)]);
  }
  function mmCrossMemberQuery(query) {
    const q = String(query || '').trim(); if (!q) return { ok: false, error: 'empty_query', members: [] };
    const out = [];
    for (const key of Object.keys(MM_STORE_KEYS)) {
      const rules = mmFieldVal(key, 'memberRules');
      if (rules && rules.crossStore === false) continue;
      for (const m of mmCrossMembersExact(key, q)) {
        out.push({ storeKey: key, id: m.id, name: m.name || '', phone: m.phone || '',
          cardNo: m.cardNo || '', balance: +m.balance || 0, points: +m.points || 0,
          coupons: (Array.isArray(m.coupons) ? m.coupons : []).filter(c => c && !c.used)
            .map(c => ({ id: c.id, name: c.name || '' })),
          cards: (Array.isArray(m.cards) ? m.cards : [])
            .map(c => ({ id: c.id, name: c.name || '', usesLeft: c.usesLeft })) });
      }
    }
    return { ok: true, members: out };
  }
  function mmCrossUpsertBigMember(key, m, pendingCache) {
    ensureSentinel(key);
    const json = JSON.stringify(m);
    const h = sha256(Buffer.from(json, 'utf8'));
    db.prepare('INSERT INTO big_members(store_key,id,phone,card_no,name,level,balance,points,total_spent,joined_at,phone_rev,hash,json)' +
      ' VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(store_key,id) DO UPDATE SET phone=excluded.phone,' +
      'card_no=excluded.card_no,name=excluded.name,level=excluded.level,balance=excluded.balance,' +
      'points=excluded.points,total_spent=excluded.total_spent,joined_at=excluded.joined_at,' +
      'phone_rev=excluded.phone_rev,hash=excluded.hash,json=excluded.json')
      .run(key, String(m.id), String(m.phone || ''), String(m.cardNo || ''), String(m.name || ''),
        String(m.level || ''), +m.balance || 0, +m.points || 0, +m.totalSpent || 0,
        String(m.joinedAt || ''), String(m.phone || '').split('').reverse().join(''), h, json);
    pendingCache.push([key + '|members', String(m.id), json]);
  }
  function mmCrossMemberRedeem(body) {
    body = body || {};
    const redeemId = String(body.redeemId || '').slice(0, 80);
    if (!redeemId) return { ok: false, error: 'redeem_id_required' };
    const amtRaw = mmCrossParseNonNeg(body.amount);
    const ptsRaw = mmCrossParseNonNeg(body.points);
    if (!isFinite(amtRaw) || amtRaw < 0) return { ok: false, error: 'bad_amount' };
    if (!isFinite(ptsRaw) || ptsRaw < 0) return { ok: false, error: 'bad_points' };
    const amount = Math.round(amtRaw * 100) / 100;
    const points = Math.round(ptsRaw);
    if (!amount && !points && !body.couponId && !body.cardId)
      return { ok: false, error: 'empty_redeem' };
    if (body.storeKey && !MM_STORE_KEYS[body.storeKey])
      return { ok: false, error: 'bad_store_key' };
    const doneKey = 'mm_cross_redeem:' + redeemId;
    const pendingCache = [];
    let out = null;
    try {
      const tx = writeTx(() => {
        const done = qKv.get(doneKey);
        if (done) { out = Object.assign(JSON.parse(done.v), { duplicate: true }); return; }
        const q = String(body.memberId || body.phone || body.cardNo || '').trim();
        if (!q) { out = { ok: false, error: 'member_not_found' }; return; }
        /* 指定店只查该店, 不回退到别店同号会员; 未指定按店序找第一家命中 */
        const keys = body.storeKey ? [body.storeKey] : Object.keys(MM_STORE_KEYS);
        let key = '', hit = null;
        for (const k of keys) {
          const rules = mmFieldVal(k, 'memberRules');
          if (rules && rules.crossStore === false) continue;
          const rows = mmCrossMembersExact(k, q);
          /* memberId 精确优先于同号/同名多命中 */
          hit = (body.memberId && rows.find(m => String(m.id) === String(body.memberId))) || rows[0] || null;
          if (hit) { key = k; break; }
        }
        if (!hit) { out = { ok: false, error: 'member_not_found' }; return; }
        const membersBig = mmCrossBigMode(key, 'members');
        let ms = null, m = hit;
        if (!membersBig) {
          ms = mmFieldVal(key, 'members') || [];
          m = ms.find(x => x && String(x.id) === String(hit.id));
          if (!m) { out = { ok: false, error: 'member_not_found' }; return; }
        }
        const bal = +m.balance, pts = +m.points;
        if (!isFinite(bal) || !isFinite(pts)) { out = { ok: false, error: 'member_data_invalid' }; return; }
        if (amount > bal) { out = { ok: false, error: 'insufficient_balance', balance: bal }; return; }
        if (points > pts) { out = { ok: false, error: 'insufficient_points', points: pts }; return; }
        let coupon = null, card = null;
        if (body.couponId) {
          coupon = (Array.isArray(m.coupons) ? m.coupons : [])
            .find(c => c && String(c.id) === String(body.couponId));
          if (!coupon || coupon.used) { out = { ok: false, error: 'coupon_used_or_missing' }; return; }
        }
        if (body.cardId) {
          card = (Array.isArray(m.cards) ? m.cards : [])
            .find(c => c && String(c.id) === String(body.cardId));
          if (!card || !isFinite(+card.usesLeft) || !(+card.usesLeft > 0)) {
            out = { ok: false, error: 'card_no_uses_left' }; return;
          }
        }
        if (amount) m.balance = Math.round((bal - amount) * 100) / 100;
        if (points) m.points = pts - points;
        if (coupon) { coupon.used = true; coupon.usedAt = new Date().toISOString(); coupon.crossStore = true; }
        if (card) card.usesLeft = (+card.usesLeft || 0) - 1;
        let revBumped = false;
        if (membersBig) {
          mmCrossUpsertBigMember(key, m, pendingCache);
        } else {
          mmSetField(key, 'members', ms, 'mm-cross'); revBumped = true;
          mmCrossUpsertBigMember(key, m, pendingCache); // 行级镜像同事务, bigSearch/统计不 stale
        }
        const now = Date.now();
        const entry = { id: 'cross-' + redeemId, memberId: m.id,
          phone: m.phone || '', memberPhone: m.phone || '', type: '跨店核销',
          amount: -amount, points: -points, couponId: body.couponId || '', cardId: body.cardId || '',
          fromStoreKey: body.fromStoreKey || '', at: now, ts: now,
          balanceAfter: +m.balance || 0, pointsAfter: +m.points || 0 };
        if (mmCrossBigMode(key, 'memberLedger')) {
          const json = JSON.stringify(entry);
          db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json)' +
            ' VALUES(?,?,?,?,?,?,?,?,?)')
            .run(key, entry.id, String(m.id), String(m.phone || ''), now, entry.type,
              entry.amount, sha256(Buffer.from(json, 'utf8')), json);
          pendingCache.push([key + '|memberLedger', entry.id, json]);
        } else {
          const led = mmFieldVal(key, 'memberLedger') || [];
          if (led.some(x => x && String(x.id) === entry.id))
            throw new Error('duplicate_ledger:' + entry.id);
          led.unshift(entry);
          mmSetField(key, 'memberLedger', led.slice(0, 5000), 'mm-cross'); revBumped = true;
          const json = JSON.stringify(entry);
          db.prepare('INSERT INTO big_ledger(store_key,id,member_id,member_phone,ts,type,amount,hash,json)' +
            ' VALUES(?,?,?,?,?,?,?,?,?)')
            .run(key, entry.id, String(m.id), String(m.phone || ''), now, entry.type,
              entry.amount, sha256(Buffer.from(json, 'utf8')), json);
          pendingCache.push([key + '|memberLedger', entry.id, json]);
        }
        if (!revBumped) mmBumpRev(key, 'mm-cross'); // 纯大数据核销也涨 rev, 旧窗口 CAS 失效重载
        out = { ok: true, storeKey: key, memberId: m.id, balance: m.balance, points: m.points,
          couponUsed: !!coupon, cardUsesLeft: card ? card.usesLeft : undefined };
        upKv.run(doneKey, JSON.stringify(out), Date.now()); // 幂等记录同事务, 写失败整单回滚
      });
      tx();
    } catch (e) {
      _bigRowCache = {}; // 回滚后行缓存可能超前于库
      return { ok: false, error: String((e && e.message) || e) };
    }
    for (const [ck, id, json] of pendingCache) {
      const cache = _bigRowCache[ck];
      if (cache && typeof cache.set === 'function') cache.set(id, json);
    }
    return out;
  }
  /* T445 跨店库存: 集团汇总 + 调拨(扣出店/入入店, transferId幂等, 不足拒绝)。
     审计189: 单位不一致拒绝(kg 不直加到斤; 入店无此货按出店单位建行,
     入店单位为空时补出店单位); 查-扣-入-幂等记录同一 immediate 事务。 */
  function mmCrossUnit(u) { return String(u || '').trim().toLowerCase(); }
  function mmCrossInventorySummary() {
    const stores = {}, totals = {}, totalsByUnit = {};
    for (const key of Object.keys(MM_STORE_KEYS)) {
      const inv = mmFieldVal(key, 'inventory');
      stores[key] = (Array.isArray(inv) ? inv : [])
        .filter(i => i && typeof i === 'object')
        .map(i => ({ id: i.id, name: i.name || '', qty: +i.qty || 0, unit: i.unit || '' }));
      stores[key].forEach(i => {
        const k = String(i.name || i.id);
        totals[k] = Math.round(((totals[k] || 0) + i.qty) * 100) / 100;
        const bu = totalsByUnit[k] || (totalsByUnit[k] = {});
        const u = String(i.unit || '');
        bu[u] = Math.round(((bu[u] || 0) + i.qty) * 100) / 100;
      });
    }
    return { ok: true, stores, totals, totalsByUnit };
  }
  /* 跨店调拨批次: 只改 qty 会让批次合计与 qty 脱节, 加载对账再猜着
     扣/补批。调出按出店计价方式扣真实批次记 alloc, 调入按 alloc
     建批保留价/效期/原批次ID; 待检批次不算可调量。 */
  const mmR3 = n => Math.round(n * 1000) / 1000;
  function mmInvReconcileBatches(item) {
    if (!Array.isArray(item.batches)) item.batches = [];
    item.batches = item.batches.filter(b => b && +b.qty > 0.0001);
    const sum = item.batches.reduce((n, b) => n + (+b.qty || 0), 0);
    const diff = mmR3((+item.qty || 0) - sum);
    if (diff > 0.0001) item.batches.push({ qty: diff,
      price: +item.cost || 0, expire: item.expire || '', inAt: '期初',
      wh: item.warehouse || '后厨仓' });
    else if (diff < -0.0001) {
      let left = -diff;
      for (const b of item.batches) {
        if (left <= 0.0001) break;
        const take = Math.min(+b.qty || 0, left);
        b.qty = mmR3(b.qty - take); left = mmR3(left - take);
      }
      item.batches = item.batches.filter(b => +b.qty > 0.0001);
    }
    mmInvSyncBatches(item);
  }
  function mmInvSyncBatches(item) {
    if (!Array.isArray(item.batches)) item.batches = [];
    item.batches = item.batches.filter(b => b && +b.qty > 0.0001);
    const seen = {};
    item.batches.forEach(b => {
      if (!b.id || seen[b.id])
        b.id = 'bt' + Date.now().toString(36)
          + Math.random().toString(36).slice(2, 9);
      seen[b.id] = 1;
    });
    const q = item.batches.reduce((n, b) => n + (+b.qty || 0), 0);
    item.qty = mmR3(q - (+item._qtyDebt || 0));
    if (q > 0) {
      item.cost = Math.round(item.batches.reduce(
        (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0) / q * 10000) / 10000;
      const ex = item.batches.map(b => b.expire || '').filter(Boolean).sort();
      if (ex.length) item.expire = ex[0];
    }
  }
  function mmCrossInventoryTransfer(body) {
    body = body || {};
    const tid = String(body.transferId || '').slice(0, 80);
    if (!tid) return { ok: false, error: 'transfer_id_required' };
    const from = body.fromKey, to = body.toKey;
    if (!MM_STORE_KEYS[from] || !MM_STORE_KEYS[to] || from === to)
      return { ok: false, error: 'bad_store_key' };
    const qtyRaw = mmCrossParseNonNeg(body.qty);
    if (!isFinite(qtyRaw) || qtyRaw <= 0) return { ok: false, error: 'bad_qty' };
    const qty = Math.round(qtyRaw * 100) / 100;
    if (!(qty > 0)) return { ok: false, error: 'bad_qty' };
    const doneKey = 'mm_cross_transfer:' + tid;
    let out = null;
    try {
      const tx = writeTx(() => {
        const done = qKv.get(doneKey);
        if (done) { out = Object.assign(JSON.parse(done.v), { duplicate: true }); return; }
        const fromInv = mmFieldVal(from, 'inventory');
        if (!Array.isArray(fromInv)) { out = { ok: false, error: 'item_not_found' }; return; }
        /* 给 id 只认 id, 给名只认名, 不 id 查不到拿同名另一货顶替 */
        const item = body.itemId != null && String(body.itemId) !== ''
          ? fromInv.find(i => i && String(i.id) === String(body.itemId))
          : (body.itemName ? fromInv.find(i => i && String(i.name) === String(body.itemName)) : null);
        if (!item) { out = { ok: false, error: 'item_not_found' }; return; }
        if (body.unit != null && String(body.unit).trim() !== '' &&
            mmCrossUnit(body.unit) !== mmCrossUnit(item.unit)) {
          out = { ok: false, error: 'unit_mismatch', unit: item.unit || '', bodyUnit: body.unit };
          return;
        }
        const fromQty = +item.qty;
        if (!isFinite(fromQty) || fromQty < qty) {
          out = { ok: false, error: 'insufficient_stock', qty: isFinite(fromQty) ? fromQty : 0 };
          return;
        }
        mmInvReconcileBatches(item);
        const availQty = mmR3(item.batches.filter(b => !b.quarantine)
          .reduce((n, b) => n + (+b.qty || 0), 0));
        if (availQty < qty - 0.0001) {
          out = { ok: false, error: 'insufficient_stock', qty: availQty };
          return;
        }
        const toInvRaw = mmFieldVal(to, 'inventory');
        const toInv = Array.isArray(toInvRaw) ? toInvRaw : [];
        let dst = toInv.find(i => i && String(i.id) === String(item.id)) ||
          toInv.find(i => i && String(i.name) === String(item.name));
        if (dst) {
          const du = mmCrossUnit(dst.unit), iu = mmCrossUnit(item.unit);
          if (du && iu && du !== iu) {
            out = { ok: false, error: 'unit_mismatch', unit: item.unit || '', dstUnit: dst.unit || '' };
            return;
          }
          if (!isFinite(+dst.qty) || +dst.qty < 0) {
            out = { ok: false, error: 'dst_stock_invalid', qty: +dst.qty || 0 }; return;
          }
          if (!du && iu) dst.unit = item.unit; // 入店单位缺失补齐, 之后不一致可判
        } else {
          dst = { id: item.id, name: item.name, qty: 0, unit: item.unit || '',
            cost: +item.cost || 0, warehouse: item.warehouse || '后厨仓',
            expire: item.expire || '', batches: [] };
          toInv.push(dst);
        }
        mmInvReconcileBatches(dst);
        const rules = mmFieldVal(from, 'stockRules');
        const mode = (rules && rules.costMode) || '加权平均';
        const elig = item.batches.filter(b => !b.quarantine);
        const batchAlloc = [];
        let amt = 0;
        const allocPush = (b, take, price) => {
          if (take <= 0.0001) return;
          batchAlloc.push({ batchId: b.id || '',
            qty: mmR3(take), price, expire: b.expire || '',
            inAt: b.inAt || '', wh: b.wh || item.warehouse || '后厨仓',
            restored: 0 });
          amt += take * price;
        };
        if (mode === '加权平均' || mode === '移动平均') {
          const tot = elig.reduce((n, b) => n + (+b.qty || 0), 0);
          const avg = tot > 0 ? elig.reduce(
            (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0) / tot
            : (+item.cost || 0);
          elig.forEach(b => {
            const take = (+b.qty || 0) * qty / tot;
            allocPush(b, take, Math.round(avg * 10000) / 10000);
            b.qty = Math.round((b.qty - take) * 1000000) / 1000000;
          });
          mmInvSyncBatches(item);
          const rem = item.batches.filter(b => !b.quarantine);
          const remQty = rem.reduce((n, b) => n + (+b.qty || 0), 0);
          const remVal = rem.reduce(
            (n, b) => n + (+b.qty || 0) * (+b.price || 0), 0);
          if (remQty > 0 && remVal > 0 && avg > 0) {
            const factor = remQty * avg / remVal;
            if (Math.abs(factor - 1) > 0.000001) rem.forEach(b => {
              b.price = Math.round((+b.price || 0) * factor * 10000) / 10000;
            });
            mmInvSyncBatches(item);
          }
        } else {
          let order = elig.slice();
          if (mode === '后进先出') order.reverse();
          else if (mode === '批次') order.sort((a, b) =>
            String(a.expire || '9999') < String(b.expire || '9999') ? -1 : 1);
          let left = qty;
          for (const b of order) {
            if (left <= 0.0001) break;
            const take = Math.min(+b.qty || 0, left);
            allocPush(b, take, +b.price || 0);
            b.qty = Math.round((b.qty - take) * 1000000) / 1000000;
            left = mmR3(left - take);
          }
          mmInvSyncBatches(item);
        }
        batchAlloc.forEach(a => {
          dst.batches.push({ qty: a.qty, price: a.price,
            expire: a.expire, inAt: a.inAt || '调拨',
            wh: dst.warehouse || a.wh || '后厨仓',
            origBatchId: a.batchId || '' });
        });
        mmInvSyncBatches(dst);
        mmSetField(from, 'inventory', fromInv, 'mm-cross');
        mmSetField(to, 'inventory', toInv, 'mm-cross');
        out = { ok: true, itemId: item.id, name: item.name, qty,
          unit: item.unit || '', fromQty: item.qty, toQty: dst.qty,
          amt: Math.round(amt * 100) / 100, batchAlloc };
        upKv.run(doneKey, JSON.stringify(out), Date.now()); // 幂等记录同事务
      });
      tx();
    } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
    return out;
  }
  /* 多连接并发写: busy_timeout 排队仍可能超时(慢盘 fsync), save/mmApply 锁失败整单重试,
     事务已回滚故重试安全; 单进程正常路径不触发 */
  function busyRetry(fn) {
    /* T012: 总等待上限约3.5秒(busy_timeout 1秒/次), 超时快速返回 locked,
       渲染层退回浏览器存储并弹横幅, 不再 5秒x15次 卡死约85秒 */
    let r; const deadline = Date.now() + 3500;
    for (let i = 0; ; i++) {
      r = fn();
      if (!r || r.ok !== false || !/locked|SQLITE_BUSY/i.test(String(r.error || ''))) return r;
      if (Date.now() >= deadline) return r;
      try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 40 + i * 30 + Math.floor(Math.random() * 50)); } catch (e) {}
    }
  }
  const _raw = { save, mmApply, kdsSetState, kdsItemStatus, kdsUrge, kdsPollEvents, kdsPeekEvents, kdsClaimEvents, kdsAckEvents, kdsReleaseEvents, nonceConsume, nonceStore, nonceTake, kdsAddEvent, kdsApproveDevice, kdsRejectDevice, kdsRevokeDeviceToken, kdsUpsertEmployees, kdsSetMeta, waiterSetSnapshot, waiterAddOrder, waiterOpAdd, waiterPayCreate, waiterPayMarkPaid, bigDeleteMember, archiveOld };
  save = function () { const a = arguments; return busyRetry(() => _raw.save.apply(null, a)); };
  mmApply = function () { const a = arguments; return busyRetry(() => _raw.mmApply.apply(null, a)); };
  kdsSetState = function () { const a = arguments; return busyRetry(() => _raw.kdsSetState.apply(null, a)); };
  kdsItemStatus = function () { const a = arguments; return busyRetry(() => _raw.kdsItemStatus.apply(null, a)); };
  kdsUrge = function () { const a = arguments; return busyRetry(() => _raw.kdsUrge.apply(null, a)); };
  kdsPollEvents = function () { const a = arguments; return busyRetry(() => _raw.kdsPollEvents.apply(null, a)); };
  kdsPeekEvents = function () { const a = arguments; return busyRetry(() => _raw.kdsPeekEvents.apply(null, a)); };
  kdsClaimEvents = function () { const a = arguments; return busyRetry(() => _raw.kdsClaimEvents.apply(null, a)); };
  kdsAckEvents = function () { const a = arguments; return busyRetry(() => _raw.kdsAckEvents.apply(null, a)); };
  kdsReleaseEvents = function () { const a = arguments; return busyRetry(() => _raw.kdsReleaseEvents.apply(null, a)); };
  nonceConsume = function () { const a = arguments; return busyRetry(() => _raw.nonceConsume.apply(null, a)); };
  nonceStore = function () { const a = arguments; return busyRetry(() => _raw.nonceStore.apply(null, a)); };
  nonceTake = function () { const a = arguments; return busyRetry(() => _raw.nonceTake.apply(null, a)); };
  kdsAddEvent = function () { const a = arguments; return busyRetry(() => _raw.kdsAddEvent.apply(null, a)); };
  kdsApproveDevice = function () { const a = arguments; return busyRetry(() => _raw.kdsApproveDevice.apply(null, a)); };
  kdsRejectDevice = function () { const a = arguments; return busyRetry(() => _raw.kdsRejectDevice.apply(null, a)); };
  kdsRevokeDeviceToken = function () { const a = arguments; return busyRetry(() => _raw.kdsRevokeDeviceToken.apply(null, a)); };
  kdsUpsertEmployees = function () { const a = arguments; return busyRetry(() => _raw.kdsUpsertEmployees.apply(null, a)); };
  kdsSetMeta = function () { const a = arguments; return busyRetry(() => _raw.kdsSetMeta.apply(null, a)); };
  waiterSetSnapshot = function () { const a = arguments; return busyRetry(() => _raw.waiterSetSnapshot.apply(null, a)); };
  waiterAddOrder = function () { const a = arguments; return busyRetry(() => _raw.waiterAddOrder.apply(null, a)); };
  waiterOpAdd = function () { const a = arguments; return busyRetry(() => _raw.waiterOpAdd.apply(null, a)); };
  waiterPayCreate = function () { const a = arguments; return busyRetry(() => _raw.waiterPayCreate.apply(null, a)); };
  waiterPayMarkPaid = function () { const a = arguments; return busyRetry(() => _raw.waiterPayMarkPaid.apply(null, a)); };
  bigDeleteMember = function () { const a = arguments; return busyRetry(() => _raw.bigDeleteMember.apply(null, a)); };
  archiveOld = function () { const a = arguments; return busyRetry(() => _raw.archiveOld.apply(null, a)); };

  function close() { try { if (db) db.close(); } catch (e) {} db = null; }

  return { ok: true, dbPath, imgDir, backupDir, recoveredFromCorrupt, recoveredFromBackup, load, save, saveFields, saveRows, getField, info, backupNow, restoreBackup, pruneBackups, restoreBackupImages, imageFile, imageData, cleanupOrphanImages, close, bigStats, bigSearch, bigPage, bigDeleteMember, archiveOld, shardBackup, shardRestore, indexBig,
    kds, kdsSetState, kdsGetOrders, kdsGetHistory, kdsItemStatus, kdsUrge, kdsPollEvents, kdsPeekEvents, kdsClaimEvents, kdsAckEvents, kdsReleaseEvents, nonceConsume, nonceStore, nonceTake, kdsAddEvent,
    kdsApproveDevice, kdsRejectDevice, kdsRevokeDeviceToken, kdsGetDevice, kdsGetItem, kdsListDevices, kdsDeviceByToken,
    kdsUpsertEmployees, kdsGetEmployee, kdsGetMeta, kdsSetMeta, kdsInfo, waiterSetSnapshot, waiterGetSnapshot, waiterAddOrder, waiterOpAdd, waiterOpStatus, waiterPayCreate, waiterPayGet, waiterPayMarkPaid, pruneEventTables, mmEnsureConfig, mmSetPairing, mmPair, mmAuth, mmRevoke, mmRotateToken, mmDeviceValid, mmHashes, mmGetFields, mmApply, mmCrossMemberQuery, mmCrossMemberRedeem, mmCrossInventorySummary, mmCrossInventoryTransfer, MM_EXCLUDE, MM_ALLOW, MM_HOST_ONLY, MM_BOSS_ONLY, SCHEMA_VERSION };
}

module.exports = { createDb, todayStr };
