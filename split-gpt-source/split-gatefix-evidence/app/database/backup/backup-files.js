'use strict';
/* split-deep: 原 db.js 第85-308行逐字切分 (备份校验/加密/身份文件/损坏恢复/迁移前备份)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BACKUP_RE, Database, SCHEMA_VERSION, backupDir, crypto, dataDir, dbPath, fs, path, sha256 } = ctx;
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
  ctx.ENC_MAGIC = Buffer.from('DSCJENC1');
  ctx.IDENTITY_FILES = ['multi-machine.json', 'print-agent.json', 'tool-agent.json', '.dscj-backup-key'];
  ctx.IDENTITY_EXCLUDED = ['pay-channel.json', 'remember-login.enc'];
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
      return buf.equals(ctx.ENC_MAGIC);
    } catch (e) { return false; }
  }
  function encryptBackupFile(file) {
    if (isEncryptedBackup(file)) return true;
    const plain = fs.readFileSync(file);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', backupKey(), iv);
    const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
    const out = Buffer.concat([ctx.ENC_MAGIC, iv, cipher.getAuthTag(), enc]);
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
  ctx._pendingRestoreImages = '';
  ctx._preMigrationBackup = '';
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
      const chk = vdb.pragma('quick_check', { simple: true });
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
      ctx.recoveredFromBackup = b.file;
      ctx._pendingRestoreImages = b.file;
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
      tables = ctx.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
        .all().map(r => r.name);
    } catch (e) { return ''; }
    if (!tables.length) return '';
    if (tables.includes('meta')) {
      try {
        const r = ctx.db.prepare("SELECT v FROM meta WHERE k='constraint_v'").get();
        if (r && r.v === '1') return '';
      } catch (e) {}
    }
    let ts = Date.now(), dest = '';
    do { dest = path.join(backupDir, '恢复前-' + ts + '.db'); ts++; } while (fs.existsSync(dest));
    try {
      fs.mkdirSync(backupDir, { recursive: true });
      ctx.db.exec("VACUUM INTO '" + dest.replace(/'/g, "''") + "'");
      encryptBackupFile(dest); // 迁移前备份同样加密, 不留明文账目
      writeBackupChecksum(dest);
      if (!validateDbFile(dest, true)) throw new Error('verify_failed');
    } catch (e) {
      try { fs.unlinkSync(dest); } catch (_) {}
      try { fs.unlinkSync(dest + '.sha256'); } catch (_) {}
      throw new Error('pre_migration_backup_failed:' + String((e && e.message) || e));
    }
    ctx._preMigrationBackup = dest;
    return dest;
  }

  /* T557/T558/T559/T562 约束版表结构: 主键/关键列 NOT NULL(堵 SQLite TEXT 主键可 NULL),
     金额/时间列 CHECK typeof(直写文本金额落不了库), 账单/流水外键到会员(散客用 id='' 哨兵会员),
     KDS 菜品行外键到订单。旧库由 migrateConstraints() 重建迁移, 不丢数据(见下)。 */
Object.assign(ctx, { backupChecksumOk, writeBackupChecksum, identityBackupDir, readKeyFile, restoreBackupKeyFromIdentity, backupKey, isEncryptedBackup, encryptBackupFile, decryptBackupToTemp, listBackupFiles, validateDbFile, restoreLatestBackupToMain, preMigrationBackupIfNeeded });
backupChecksumOk = function (...a) { return ctx.backupChecksumOk(...a); };
writeBackupChecksum = function (...a) { return ctx.writeBackupChecksum(...a); };
identityBackupDir = function (...a) { return ctx.identityBackupDir(...a); };
readKeyFile = function (...a) { return ctx.readKeyFile(...a); };
restoreBackupKeyFromIdentity = function (...a) { return ctx.restoreBackupKeyFromIdentity(...a); };
backupKey = function (...a) { return ctx.backupKey(...a); };
isEncryptedBackup = function (...a) { return ctx.isEncryptedBackup(...a); };
encryptBackupFile = function (...a) { return ctx.encryptBackupFile(...a); };
decryptBackupToTemp = function (...a) { return ctx.decryptBackupToTemp(...a); };
listBackupFiles = function (...a) { return ctx.listBackupFiles(...a); };
validateDbFile = function (...a) { return ctx.validateDbFile(...a); };
restoreLatestBackupToMain = function (...a) { return ctx.restoreLatestBackupToMain(...a); };
preMigrationBackupIfNeeded = function (...a) { return ctx.preMigrationBackupIfNeeded(...a); };
};
