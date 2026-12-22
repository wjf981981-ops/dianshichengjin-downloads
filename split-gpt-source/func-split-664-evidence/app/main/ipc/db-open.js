'use strict';
/* split-deep: 原 main.js 第485-794行逐字切分 (打开数据库/图片协议/退出/数据迁移)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
module.exports = function register(ctx) {
const { app, electronNet, fs, path, protocol } = ctx;
const diskFreeBytes = (...a) => ctx.diskFreeBytes(...a);
const migrationSpaceOk = (...a) => ctx.migrationSpaceOk(...a);
const writeCrashLog = (...a) => ctx.writeCrashLog(...a);
ctx.dscjDb = null;
ctx.dscjDbTried = false;
ctx.dscjDbError = '';
/* DB003 主进程阻断标志: SQLite 打不开/损坏无备份/数据目录异常时置位,
   db-save 拒绝、开钱箱与支付请求拒绝、界面横幅明示先别营业;
   不许渲染层退回 localStorage 继续记账把账记到另一份数据里。 */
ctx.DSCJ_DB_BLOCKED = '';
function dbBlockedReason() { return ctx.DSCJ_DB_BLOCKED || ''; }
/* DB005 迁移前备份(主进程侧调用顺序): 程序版本变化后首次打开库之前,
   先 checkpoint 再把主库拷到 备份/恢复前-<ts>.db 并写 sha256 sidecar
   (db.js 恢复清单认这个命名), 备份失败就不打开/不迁移。保留最近3份。 */
function preMigrationBackup(Database, dataDir) {
  const marker = path.join(dataDir, '.dscj-app-version');
  let seen = '';
  try { seen = fs.readFileSync(marker, 'utf8').trim(); } catch (e) {}
  const ver = (() => { try { return app.getVersion(); } catch (e) { return ''; } })();
  const dbFile = path.join(dataDir, '点石成金.db');
  if (!ver || seen === ver || !fs.existsSync(dbFile) || !fs.statSync(dbFile).size) return;
  const backupDir = path.join(dataDir, '备份');
  fs.mkdirSync(backupDir, { recursive: true });
  let _mts = Date.now(), dest = '';
  do { dest = path.join(backupDir, '恢复前-' + _mts + '.db'); _mts++; }
  while (fs.existsSync(dest));
  try {
    /* VACUUM INTO 一致快照(含 WAL 数据), 不再拷主库+wal 明文——
       wal 副本恢复流程根本不用, 只留明文账目泄漏面。快照随后同整库备份
       一样 AES-256-GCM 加密(DSCJENC1)再写校验和, 任一步失败抛错中止打开。 */
    const raw = new Database(dbFile);
    try { raw.exec("VACUUM INTO '" + dest.replace(/'/g, "''") + "'"); }
    finally { try { raw.close(); } catch (e) {} }
    const crypto = require('crypto');
    const readKey = f => {
      try {
        const hex = fs.readFileSync(f, 'utf8').trim();
        return /^[0-9a-fA-F]{64}$/.test(hex) ? Buffer.from(hex, 'hex') : null;
      } catch (e) { return null; }
    };
    let key = readKey(path.join(dataDir, '.dscj-backup-key')) ||
      readKey(path.join(backupDir, '身份文件-最新', '.dscj-backup-key'));
    if (!key) {
      key = crypto.randomBytes(32);
      fs.writeFileSync(path.join(dataDir, '.dscj-backup-key'),
        key.toString('hex'), { mode: 0o600 });
    }
    const plain = fs.readFileSync(dest);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
    const encTmp = dest + '.enc-tmp-' + process.pid + '-' + Date.now();
    fs.writeFileSync(encTmp, Buffer.concat(
      [Buffer.from('DSCJENC1'), iv, cipher.getAuthTag(), enc]), { mode: 0o600 });
    fs.renameSync(encTmp, dest);
    const hash = crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex');
    fs.writeFileSync(dest + '.sha256.tmp', hash + '  ' + path.basename(dest) + '\n', 'utf8');
    fs.renameSync(dest + '.sha256.tmp', dest + '.sha256');
  } catch (e) {
    try { fs.unlinkSync(dest); } catch (_) {}
    try { fs.unlinkSync(dest + '.sha256'); } catch (_) {}
    throw new Error('pre_migration_backup_failed:' + String((e && e.message) || e));
  }
  try {
    const olds = fs.readdirSync(backupDir)
      .filter(n => /^恢复前-\d+\.db$/.test(n)).sort().reverse();
    for (const n of olds.slice(12)) // 只留最近12份, 不误删刚做的恢复前安全备份
      for (const suf of ['', '.sha256', '-wal', '-shm'])
        try { fs.unlinkSync(path.join(backupDir, n + suf)); } catch (e) {}
  } catch (e) {}
}
function markAppVersionSeen(dataDir) {
  try { fs.writeFileSync(path.join(dataDir, '.dscj-app-version'),
    String(app.getVersion() || ''), 'utf8'); } catch (e) {}
}
function getDb() {
  if (ctx.dscjDb || ctx.dscjDbTried) return ctx.dscjDb;
  ctx.dscjDbTried = true;
  /* DB004 数据目录配置异常: 不静默改用默认目录打开另一份(空)库营业,
     直接阻断并明示; 恢复走「数据」按钮重新选择数据文件夹。 */
  if (ctx.DSCJ_CONFIG_ERROR) {
    ctx.dscjDbError = ctx.DSCJ_CONFIG_ERROR;
    ctx.DSCJ_DB_BLOCKED = '数据目录异常，已禁止营业记账：' + ctx.DSCJ_CONFIG_ERROR;
    writeCrashLog('db-blocked-config', new Error(ctx.DSCJ_DB_BLOCKED));
    return null;
  }
  try {
    const Database = require('better-sqlite3');
    const { createDb } = require('../../database/db.js');
    preMigrationBackup(Database, app.getPath('userData')); // DB005 先备份后打开/迁移
    const r = createDb({ dataDir: app.getPath('userData'), Database });
    if (!r.ok) {
      ctx.dscjDbError = r.error || 'db open failed';
      ctx.DSCJ_DB_BLOCKED = '数据库打不开，已禁止营业记账：' + ctx.dscjDbError;
      writeCrashLog('db-blocked-open', new Error(ctx.DSCJ_DB_BLOCKED));
      return null;
    }
    ctx.dscjDb = r;
    markAppVersionSeen(app.getPath('userData'));
    try {
      const inf = ctx.dscjDb.info();
      if (inf && inf.corruptBlock)
        ctx.DSCJ_DB_BLOCKED = '数据库损坏且无可用备份，已禁止营业记账，请先恢复备份或导入备份文件';
    } catch (e) {}
    // 每日备份: 启动时补当天, 之后每小时检查跨天
    try { ctx.dscjDb.backupNow(false); } catch (e) {}
    setInterval(() => { try { if (ctx.dscjDb) ctx.dscjDb.backupNow(false); } catch (e) {} }, 3600000);
  } catch (e) {
    ctx.dscjDbError = String((e && e.message) || e); ctx.dscjDb = null;
    ctx.DSCJ_DB_BLOCKED = '数据库不可用，已禁止营业记账：' + ctx.dscjDbError;
    writeCrashLog('db-blocked-exception', e);
  }
  return ctx.dscjDb;
}
app.whenReady().then(() => {
  /* W004 protocol.handle/net.fetch 是 Electron25+ API, 经典版 Electron22
     没有, 旧代码 try/catch 吞掉后 dscj-img 图片全裂且无日志。
     新壳走 handle, 旧壳走 registerFileProtocol 兼容实现, 都没有则记
     崩溃日志+控制台明示降级, 不吞错。 */
  const imgNameOf = (url) => {
    try {
      return decodeURIComponent(new URL(url).pathname.replace(/^\/+/, ''))
        || decodeURIComponent(new URL(url).hostname);
    } catch (e) { return ''; }
  };
  const imgFileOf = (url) => {
    const db = getDb();
    return db && db.imageFile(imgNameOf(url));
  };
  try {
    if (typeof protocol.handle === 'function' && electronNet && typeof electronNet.fetch === 'function') {
      protocol.handle('dscj-img', (request) => {
        try {
          const file = imgFileOf(request.url);
          if (!file) return new Response('not found', { status: 404 });
          return electronNet.fetch('file:///' + file.replace(/\\/g, '/'));
        } catch (e) {
          writeCrashLog('dscj-img-handle-failed', e);
          return new Response('error', { status: 500 });
        }
      });
    } else if (typeof protocol.registerFileProtocol === 'function') {
      protocol.registerFileProtocol('dscj-img', (request, callback) => {
        try {
          const file = imgFileOf(request.url);
          if (!file) return callback({ error: -6 }); // net::ERR_FILE_NOT_FOUND
          callback({ path: file });
        } catch (e) {
          writeCrashLog('dscj-img-file-protocol-failed', e);
          callback({ error: -2 }); // net::ERR_FAILED
        }
      });
    } else {
      const err = new Error('dscj-img 协议不可用: 本机 Electron 既无 protocol.handle 也无 registerFileProtocol, 商品图片将无法显示');
      console.error('[dscj] ' + err.message);
      writeCrashLog('dscj-img-protocol-unavailable', err);
    }
  } catch (e) {
    console.error('[dscj] dscj-img 协议注册失败', e);
    writeCrashLog('dscj-img-protocol-register-failed', e);
  }
});
ctx.allowQuit = false; // 程序主动退出(升级重启等)放行窗口关闭拦截
app.on('before-quit', () => {
  ctx.allowQuit = true;
  try { if (ctx.autoTimer) clearInterval(ctx.autoTimer); } catch (e) {}
  try { Object.values(ctx.deviceConns).forEach(c => { try { c.close(); } catch (e) {} }); } catch (e) {}
  try { if (ctx.toolsAgent && ctx.toolsAgent.shutdown) ctx.toolsAgent.shutdown(); } catch (e) {}
  try { if (ctx.printAgentServer) ctx.printAgentServer.close(); } catch (e) {}
  try { if (ctx.dscjDb) ctx.dscjDb.close(); } catch (e) {}
});
/* 数据目录迁移复制(92/T624/T625/T626):
   - 预检 planMigration: 目标已有不同文件=冲突, 一律不静默覆盖(内容相同才跳过);
     剩余空间 statfs 预检, 不够不开始; 符号链接跟随复制目标内容(断链/特殊文件记失败不静默跳);
   - 复制后全部文件验 SHA256(不只 .db/.json, 图片等同样验内容不只比大小);
   - 任一失败回滚本次新建文件/目录, 目标不留半套副本, 源数据不动。 */
function hashFileSync(file) {
  const crypto = require('crypto');
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(file, 'r');
  try {
    const buf = Buffer.alloc(1024 * 1024);
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n));
  } finally { fs.closeSync(fd); }
  return h.digest('hex');
}
function planMigration(src, dst) {
  const plan = { entries: [], conflicts: [], failed: [], skipped: 0, skippedNames: [],
    identical: 0, links: 0, totalBytes: 0, freeBytes: null, neededBytes: 0, spaceOk: true };
  const seenRealDirs = new Set();
  function walk(sDir, dDir) {
    let ents;
    try { ents = fs.readdirSync(sDir, { withFileTypes: true }); }
    catch (e) { plan.failed.push({ path: sDir, error: String(e && e.message || e) }); return; }
    for (const ent of ents) {
      if (/lock|Singleton/i.test(ent.name)) { plan.skipped++; plan.skippedNames.push(ent.name); continue; }
      const a = path.join(sDir, ent.name), b = path.join(dDir, ent.name);
      let lst;
      try { lst = fs.lstatSync(a); } catch (e) { plan.failed.push({ path: a, error: String(e && e.message || e) }); continue; }
      let st = lst, isLink = false;
      if (lst.isSymbolicLink()) {
        isLink = true; plan.links++;
        try { st = fs.statSync(a); }
        catch (e) { plan.failed.push({ path: a, error: '符号链接目标不存在，未迁移：' + String(e && e.message || e) }); continue; }
      }
      if (st.isDirectory()) {
        let real = a;
        try { real = fs.realpathSync(a); } catch (e) {}
        if (seenRealDirs.has(real)) { plan.failed.push({ path: a, error: '目录符号链接成环，未迁移' }); continue; }
        seenRealDirs.add(real);
        let dl = null;
        try { dl = fs.lstatSync(b); } catch (e) {}
        if (dl && !dl.isDirectory()) { plan.conflicts.push({ path: b, src: a, error: '目标已有同名文件挡住目录，未覆盖' }); continue; }
        walk(a, b);
        seenRealDirs.delete(real);
      } else if (st.isFile()) {
        let dl = null;
        try { dl = fs.lstatSync(b); } catch (e) {}
        if (dl) {
          if (dl.isSymbolicLink() || !dl.isFile()) {
            plan.conflicts.push({ path: b, src: a, error: '目标已有同名链接/特殊文件，未覆盖' }); continue;
          }
          try {
            if (dl.size === st.size && hashFileSync(a) === hashFileSync(b)) { plan.identical++; continue; }
          } catch (e) { plan.failed.push({ path: b, error: '目标文件校验失败：' + String(e && e.message || e) }); continue; }
          plan.conflicts.push({ path: b, src: a, error: '目标已有不同内容文件，未覆盖' });
          continue;
        }
        plan.entries.push({ src: a, dst: b, size: st.size, link: isLink });
        plan.totalBytes += st.size;
      } else {
        plan.failed.push({ path: a, error: '特殊文件(非普通文件/目录)，未迁移' });
      }
    }
  }
  walk(src, dst);
  plan.neededBytes = plan.totalBytes;
  try {
    let probe = dst;
    while (!fs.existsSync(probe) && path.dirname(probe) !== probe) probe = path.dirname(probe);
    plan.freeBytes = diskFreeBytes(probe); // W015 statfs/wmic/PowerShell 兼容
    plan.spaceOk = migrationSpaceOk(plan.freeBytes, plan.neededBytes); // W007 检测不到不放行
    if (plan.freeBytes == null) plan.spaceError = '无法检测目标磁盘剩余空间';
  } catch (e) { plan.freeBytes = null; plan.spaceOk = false; plan.spaceError = String((e && e.message) || e); }
  return plan;
}
function copyDirSync(src, dst, stats) {
  stats = stats || { files: 0, bytes: 0, skipped: 0, failed: [], verified: 0 };
  const plan = planMigration(src, dst);
  stats.skipped += plan.skipped;
  stats.skippedNames = plan.skippedNames;
  stats.conflicts = plan.conflicts;
  stats.identical = plan.identical;
  stats.links = plan.links;
  stats.totalBytes = plan.totalBytes;
  stats.freeBytes = plan.freeBytes;
  stats.neededBytes = plan.neededBytes;
  stats.spaceOk = plan.spaceOk;
  stats.cleaned = 0;
  if (plan.conflicts.length) { // T624 目标已有数据: 一个文件都不动
    for (const c of plan.conflicts) stats.failed.push({ path: c.path, error: c.error });
    return stats;
  }
  if (plan.failed.length) { for (const f of plan.failed) stats.failed.push(f); return stats; }
  if (!plan.spaceOk) { // T625/W007 空间不足或检测不到都不开始, 不盲目复制
    stats.failed.push({ path: dst, error: plan.freeBytes == null
      ? '无法检测目标磁盘剩余空间（' + (plan.spaceError || '检测失败') + '），已取消迁移，数据还在原目录。请确认目标盘可读后重试'
      : '目标剩余空间不足：需要约' + Math.ceil(plan.neededBytes / 1048576) +
        'MB，剩余约' + Math.floor(plan.freeBytes / 1048576) + 'MB，已取消迁移' });
    return stats;
  }
  const copied = [], createdDirs = [];
  function ensureDir(dir) {
    const missing = [];
    let d = dir;
    while (!fs.existsSync(d)) { missing.push(d); const up = path.dirname(d); if (up === d) break; d = up; }
    if (missing.length) { fs.mkdirSync(dir, { recursive: true }); createdDirs.push(...missing); }
  }
  try {
    ensureDir(dst);
    for (const e of plan.entries) {
      ensureDir(path.dirname(e.dst));
      const tmp = e.dst + '.迁移中';
      try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (_) {}
      fs.copyFileSync(e.src, tmp);
      if (hashFileSync(e.src) !== hashFileSync(tmp)) {
        try { fs.unlinkSync(tmp); } catch (_) {}
        throw new Error('哈希不一致：' + e.src);
      }
      fs.renameSync(tmp, e.dst);
      copied.push(e.dst);
      stats.files++; stats.bytes += e.size; stats.verified++;
    }
  } catch (err) {
    stats.failed.push({ path: src, error: String(err && err.message || err) });
    /* T625 失败回滚: 删本次新建文件与空目录, 目标不留半套; 预先存在的相同文件不动 */
    for (const f of copied) { try { fs.unlinkSync(f); stats.cleaned++; } catch (_) {} }
    for (const d of createdDirs.sort((x, y) => y.length - x.length)) {
      try { fs.rmdirSync(d); } catch (_) {}
    }
  }
  return stats;
}
function normDir(p) {
  let s = path.resolve(String(p || ''));
  if (process.platform === 'win32') s = s.toLowerCase();
  return s.replace(/[\\/]+$/, '');
}
function dirContains(parent, child) {
  const a = normDir(parent), b = normDir(child);
  return b === a || b.startsWith(a + path.sep);
}

// ---- 在线升级器 (Velopack, 双镜像: Cloudflare主镜像 + Gitee备镜像, 自动切换) ----
Object.assign(ctx, { dbBlockedReason, preMigrationBackup, markAppVersionSeen, getDb, hashFileSync, planMigration, copyDirSync, normDir, dirContains });
dbBlockedReason = function (...a) { return ctx.dbBlockedReason(...a); };
preMigrationBackup = function (...a) { return ctx.preMigrationBackup(...a); };
markAppVersionSeen = function (...a) { return ctx.markAppVersionSeen(...a); };
getDb = function (...a) { return ctx.getDb(...a); };
hashFileSync = function (...a) { return ctx.hashFileSync(...a); };
planMigration = function (...a) { return ctx.planMigration(...a); };
copyDirSync = function (...a) { return ctx.copyDirSync(...a); };
normDir = function (...a) { return ctx.normDir(...a); };
dirContains = function (...a) { return ctx.dirContains(...a); };
};
