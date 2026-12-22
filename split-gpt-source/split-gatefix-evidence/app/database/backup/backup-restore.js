'use strict';
/* split-deep: 原 db.js 第1846-2207行逐字切分 (备份/恢复/图片同步/库信息)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { BACKUP_RE, SCHEMA_VERSION, backupDir, dataDir, dbPath, fs, imgDir, imgMagicOk, path, sha256, todayStr } = ctx;
const backupChecksumOk = (...a) => ctx.backupChecksumOk(...a);
const decryptBackupToTemp = (...a) => ctx.decryptBackupToTemp(...a);
const encryptBackupFile = (...a) => ctx.encryptBackupFile(...a);
const identityBackupDir = (...a) => ctx.identityBackupDir(...a);
const listBackupFiles = (...a) => ctx.listBackupFiles(...a);
const open = (...a) => ctx.open(...a);
const prepareStmts = (...a) => ctx.prepareStmts(...a);
const validateDbFile = (...a) => ctx.validateDbFile(...a);
const writeBackupChecksum = (...a) => ctx.writeBackupChecksum(...a);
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
        ctx.upImg.run(im[1], im[2], fs.statSync(to).size, Date.now());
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
    for (const name of ctx.IDENTITY_FILES) {
      const src = path.join(dataDir, name), dst = path.join(dir, name);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, dst + '.tmp'); fs.renameSync(dst + '.tmp', dst);
        if (name === '.dscj-backup-key') try { fs.chmodSync(dst, 0o600); } catch (e) {}
        files[name] = sha256(fs.readFileSync(dst));
      } else { try { fs.unlinkSync(dst); } catch (e) {} }
    }
    const manifest = { at: new Date().toISOString(), files, excluded: ctx.IDENTITY_EXCLUDED,
      note: '含多机/打印令牌，只限本机保存不要外发；pay-channel.json支付密钥与remember-login.enc未备份，换机需重新配置' };
    fs.writeFileSync(path.join(dir, 'manifest.json.tmp'), JSON.stringify(manifest, null, 1), 'utf8');
    fs.renameSync(path.join(dir, 'manifest.json.tmp'), path.join(dir, 'manifest.json'));
    return { dir, files: Object.keys(files), excluded: ctx.IDENTITY_EXCLUDED };
  }
  function restoreIdentityFiles() {
    const dir = identityBackupDir();
    const out = { restored: [], skippedExisting: [], rejected: [], excluded: ctx.IDENTITY_EXCLUDED, warning: '' };
    let manifest = null;
    try { manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')); } catch (e) {}
    if (!manifest || !manifest.files) {
      out.warning = '备份内无本机身份文件，换机恢复后多机/打印需重新配对';
      return out;
    }
    for (const name of ctx.IDENTITY_FILES) {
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

  if (ctx._pendingRestoreImages) {
    try { restoreBackupImages(ctx._pendingRestoreImages); } catch (e) {}
    try { restoreIdentityFiles(); } catch (e) {} // T619 换机自动恢复补本机身份(只补缺失)
    ctx._pendingRestoreImages = '';
  }
  ctx._backupPromise = null;
  async function backupNow(force, keepDays) {
    // 当天备份必须真更新: 启动/每小时/交班都刷新当天 .db 本体+图片,
    // 旧逻辑当天已备就 skipped, 备份最差旧 24 小时。并发调用合并为一次。
    if (ctx._backupPromise) return ctx._backupPromise;
    ctx._backupPromise = (async () => {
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
        await ctx.db.backup(tmp);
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
        ctx.lastBackup = new Date().toISOString();
        ctx.db.prepare("INSERT INTO meta(k,v) VALUES('last_backup',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(ctx.lastBackup);
        const img = syncBackupImages(todayStr());
        let identity = null;
        try { identity = syncIdentityBackup(); } catch (e) { identity = { error: String((e && e.message) || e) }; }
        const removed = pruneBackups(keepDays);
        if (identity && identity.error) // 密钥没进身份备份=换机恢复不了, 不报成功
          return { ok: false, skipped: false, updated: true, file: dest, dailyFile: daily, removed,
            error: 'identity_backup_failed:' + identity.error };
        return { ok: true, skipped: false, updated: true, file: dest, dailyFile: daily, removed, imageDir: img.imageDir, images: img.images, imagesCopied: img.copied, imagesRejected: img.rejected, identity };
      } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
      finally { ctx._backupPromise = null; }
    })();
    return ctx._backupPromise;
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
      try { await ctx.db.backup(safetyFile); encryptBackupFile(safetyFile); writeBackupChecksum(safetyFile); } catch (e) {
        /* 审计189: 安全备份本体/校验任一写失败中止恢复, 主库不动, 不留假安全备份 */
        try { fs.unlinkSync(safetyFile); } catch (_) {}
        return { ok: false, error: 'safety_backup_failed:' + String((e && e.message) || e) };
      }
      const keepSafety = safetyFile;
      try { ctx.db.close(); } catch (e) {}
      ctx.db = null;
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
      ctx.corruptBlock = false; // T745 恢复成功解除禁营业
      ctx.recoveredFromBackup = src;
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
        if (ctx.db) { try { ctx.db.close(); } catch (_) {} ctx.db = null; }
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
        } else if (!ctx.db) { open(); prepareStmts(); }
      } catch (e2) {
        ctx.corruptBlock = true;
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
      const r = ctx.db.prepare('SELECT COUNT(*) c, COALESCE(SUM(size),0) s FROM images').get();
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
      present: ctx.IDENTITY_FILES.filter(n => fs.existsSync(path.join(dataDir, n))),
      backedUp: ctx.IDENTITY_FILES.filter(n => fs.existsSync(path.join(identityBackupDir(), n))),
      excluded: ctx.IDENTITY_EXCLUDED,
      note: '多机/打印身份文件随备份(身份文件-最新)，恢复只补缺失；支付密钥未备份换机需重配'
    };
    let orphans = null;
    try {
      orphans = {
        kdsItems: ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_items i WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=i.client_order_id)').get().c,
        quarantined: ctx.db.prepare('SELECT COUNT(*) c FROM _quarantine').get().c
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
      for (const r of ctx.db.prepare('SELECT hash, ext FROM images').all())
        checkName(r.hash + '.' + r.ext);
      for (const r of ctx.db.prepare('SELECT json FROM state_fields').all())
        for (const m of String(r.json).matchAll(/dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))/g))
          checkName(m[1]);
    } catch (e) {}
    let migrationWarnings = null, preMigrationBackup = '';
    try {
      const r = ctx.db.prepare("SELECT v FROM meta WHERE k='migration_invalid_numeric'").get();
      if (r) migrationWarnings = JSON.parse(r.v);
      const r2 = ctx.db.prepare("SELECT v FROM meta WHERE k='pre_migration_backup'").get();
      if (r2) preMigrationBackup = r2.v || '';
    } catch (e) {}
    return { ok: true, dbPath, imgDir, backupDir, size, imgCount, imgSize, backups, backupImages, backupHashes, identity, orphans, missingImages, missingImageNames, lastBackup: ctx.lastBackup, recoveredFromCorrupt: ctx.recoveredFromCorrupt, recoveredFromBackup: ctx.recoveredFromBackup, corruptBlock: ctx.corruptBlock, schemaVersion: SCHEMA_VERSION, migrationWarnings, preMigrationBackup };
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
Object.assign(ctx, { backupImageDir, imageHashOk, imageStructOk, syncBackupImages, restoreBackupImages, syncIdentityBackup, restoreIdentityFiles, pruneBackups, backupNow, restoreBackup, imageData, info, imageFile });
backupImageDir = function (...a) { return ctx.backupImageDir(...a); };
imageHashOk = function (...a) { return ctx.imageHashOk(...a); };
imageStructOk = function (...a) { return ctx.imageStructOk(...a); };
syncBackupImages = function (...a) { return ctx.syncBackupImages(...a); };
restoreBackupImages = function (...a) { return ctx.restoreBackupImages(...a); };
syncIdentityBackup = function (...a) { return ctx.syncIdentityBackup(...a); };
restoreIdentityFiles = function (...a) { return ctx.restoreIdentityFiles(...a); };
pruneBackups = function (...a) { return ctx.pruneBackups(...a); };
backupNow = function (...a) { return ctx.backupNow(...a); };
restoreBackup = function (...a) { return ctx.restoreBackup(...a); };
imageData = function (...a) { return ctx.imageData(...a); };
info = function (...a) { return ctx.info(...a); };
imageFile = function (...a) { return ctx.imageFile(...a); };
};
