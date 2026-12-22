'use strict';
/* split-deep: 原 main.js 第485-794行逐字切分 (打开数据库/图片协议/退出/数据迁移)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc101564(__fsL101562){
__fsL101562.marker=(__fsL101562.__up.path.join(__fsL101562.dataDir, '.dscj-app-version'));
__fsL101562.seen=('');
try { __fsL101562.seen = __fsL101562.__up.fs.readFileSync(__fsL101562.marker, 'utf8').trim(); } catch (e) {}
__fsL101562.ver=((() => { try { return __fsL101562.__up.app.getVersion(); } catch (e) { return ''; } })());
__fsL101562.dbFile=(__fsL101562.__up.path.join(__fsL101562.dataDir, '点石成金.db'));
if (!__fsL101562.ver || __fsL101562.seen === __fsL101562.ver || !__fsL101562.__up.fs.existsSync(__fsL101562.dbFile) || !__fsL101562.__up.fs.statSync(__fsL101562.dbFile).size) return {__r:1,v:undefined};
__fsL101562.backupDir=(__fsL101562.__up.path.join(__fsL101562.dataDir, '备份'));
__fsL101562.__up.fs.mkdirSync(__fsL101562.backupDir, { recursive: true });
__fsL101562._mts=(Date.now());__fsL101562.dest=('');
do { __fsL101562.dest = __fsL101562.__up.path.join(__fsL101562.backupDir, '恢复前-' + __fsL101562._mts + '.db'); __fsL101562._mts++; }
  while (__fsL101562.__up.fs.existsSync(__fsL101562.dest));
}
function __fsc101565(__fsL101562){
try {
    /* VACUUM INTO 一致快照(含 WAL 数据), 不再拷主库+wal 明文——
       wal 副本恢复流程根本不用, 只留明文账目泄漏面。快照随后同整库备份
       一样 AES-256-GCM 加密(DSCJENC1)再写校验和, 任一步失败抛错中止打开。 */
    const raw = new __fsL101562.Database(__fsL101562.dbFile);
    try { raw.exec("VACUUM INTO '" + __fsL101562.dest.replace(/'/g, "''") + "'"); }
    finally { try { raw.close(); } catch (e) {} }
    const crypto = require('crypto');
    const readKey = f => {
      try {
        const hex = __fsL101562.__up.fs.readFileSync(f, 'utf8').trim();
        return /^[0-9a-fA-F]{64}$/.test(hex) ? Buffer.from(hex, 'hex') : null;
      } catch (e) { return null; }
    };
    let key = readKey(__fsL101562.__up.path.join(__fsL101562.dataDir, '.dscj-backup-key')) ||
      readKey(__fsL101562.__up.path.join(__fsL101562.backupDir, '身份文件-最新', '.dscj-backup-key'));
    if (!key) {
      key = crypto.randomBytes(32);
      __fsL101562.__up.fs.writeFileSync(__fsL101562.__up.path.join(__fsL101562.dataDir, '.dscj-backup-key'),
        key.toString('hex'), { mode: 0o600 });
    }
    const plain = __fsL101562.__up.fs.readFileSync(__fsL101562.dest);
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
    const encTmp = __fsL101562.dest + '.enc-tmp-' + process.pid + '-' + Date.now();
    __fsL101562.__up.fs.writeFileSync(encTmp, Buffer.concat(
      [Buffer.from('DSCJENC1'), iv, cipher.getAuthTag(), enc]), { mode: 0o600 });
    __fsL101562.__up.fs.renameSync(encTmp, __fsL101562.dest);
    const hash = crypto.createHash('sha256').update(__fsL101562.__up.fs.readFileSync(__fsL101562.dest)).digest('hex');
    __fsL101562.__up.fs.writeFileSync(__fsL101562.dest + '.sha256.tmp', hash + '  ' + __fsL101562.__up.path.basename(__fsL101562.dest) + '\n', 'utf8');
    __fsL101562.__up.fs.renameSync(__fsL101562.dest + '.sha256.tmp', __fsL101562.dest + '.sha256');
  } catch (e) {
    try { __fsL101562.__up.fs.unlinkSync(__fsL101562.dest); } catch (_) {}
    try { __fsL101562.__up.fs.unlinkSync(__fsL101562.dest + '.sha256'); } catch (_) {}
    throw new Error('pre_migration_backup_failed:' + String((e && e.message) || e));
  }
}
function __fsc101566(__fsL101562){
try {
    const olds = __fsL101562.__up.fs.readdirSync(__fsL101562.backupDir)
      .filter(n => /^恢复前-\d+\.db$/.test(n)).sort().reverse();
    for (__fsL101562.n of olds.slice(12)) // 只留最近12份, 不误删刚做的恢复前安全备份
      for (__fsL101562.suf of ['', '.sha256', '-wal', '-shm'])
        try { __fsL101562.__up.fs.unlinkSync(__fsL101562.__up.path.join(__fsL101562.backupDir, __fsL101562.n + __fsL101562.suf)); } catch (e) {}
  } catch (e) {}
}
function __fsd101563(Lup,__this,__args,Database,dataDir){var __fsL101562={__up:Lup,__this:__this,__args:__args};__fsL101562.Database=Database;__fsL101562.dataDir=dataDir;var __hs=[__fsc101564,__fsc101565,__fsc101566];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101562);if(__o&&__o.__r)return __o.v}}
function __fsc101568(__fsL101562){
if (__fsL101562.__up.ctx.dscjDb || __fsL101562.__up.ctx.dscjDbTried) return {__r:1,v:(__fsL101562.__up.ctx.dscjDb)};
__fsL101562.__up.ctx.dscjDbTried = true;
if (__fsL101562.__up.ctx.DSCJ_CONFIG_ERROR) {
    __fsL101562.__up.ctx.dscjDbError = __fsL101562.__up.ctx.DSCJ_CONFIG_ERROR;
    __fsL101562.__up.ctx.DSCJ_DB_BLOCKED = '数据目录异常，已禁止营业记账：' + __fsL101562.__up.ctx.DSCJ_CONFIG_ERROR;
    __fsL101562.__up.writeCrashLog('db-blocked-config', new Error(__fsL101562.__up.ctx.DSCJ_DB_BLOCKED));
    return {__r:1,v:(null)};
  }
}
function __fsc101569(__fsL101562){
try {
    const Database = require('better-sqlite3');
    const { createDb } = require('../../database/db.js');
    __fsL101562.__up.preMigrationBackup(Database, __fsL101562.__up.app.getPath('userData')); // DB005 先备份后打开/迁移
    const r = createDb({ dataDir: __fsL101562.__up.app.getPath('userData'), Database });
    if (!r.ok) {
      __fsL101562.__up.ctx.dscjDbError = r.error || 'db open failed';
      __fsL101562.__up.ctx.DSCJ_DB_BLOCKED = '数据库打不开，已禁止营业记账：' + __fsL101562.__up.ctx.dscjDbError;
      __fsL101562.__up.writeCrashLog('db-blocked-open', new Error(__fsL101562.__up.ctx.DSCJ_DB_BLOCKED));
      return {__r:1,v:(null)};
    }
    __fsL101562.__up.ctx.dscjDb = r;
    __fsL101562.__up.markAppVersionSeen(__fsL101562.__up.app.getPath('userData'));
    try {
      const inf = __fsL101562.__up.ctx.dscjDb.info();
      if (inf && inf.corruptBlock)
        __fsL101562.__up.ctx.DSCJ_DB_BLOCKED = '数据库损坏且无可用备份，已禁止营业记账，请先恢复备份或导入备份文件';
    } catch (e) {}
    // 每日备份: 启动时补当天, 之后每小时检查跨天
    try { __fsL101562.__up.ctx.dscjDb.backupNow(false); } catch (e) {}
    setInterval(() => { try { if (__fsL101562.__up.ctx.dscjDb) __fsL101562.__up.ctx.dscjDb.backupNow(false); } catch (e) {} }, 3600000);
  } catch (e) {
    __fsL101562.__up.ctx.dscjDbError = String((e && e.message) || e); __fsL101562.__up.ctx.dscjDb = null;
    __fsL101562.__up.ctx.DSCJ_DB_BLOCKED = '数据库不可用，已禁止营业记账：' + __fsL101562.__up.ctx.dscjDbError;
    __fsL101562.__up.writeCrashLog('db-blocked-exception', e);
  }
return {__r:1,v:(__fsL101562.__up.ctx.dscjDb)};
}
function __fsd101567(Lup,__this,__args){var __fsL101562={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc101568,__fsc101569];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101562);if(__o&&__o.__r)return __o.v}}
function __fsc101572(__fsL101562){
__fsL101562.real=(__fsL101562.a);
try { __fsL101562.real = __fsL101562.__up.__up.fs.realpathSync(__fsL101562.a); } catch (e) {}
if (__fsL101562.__up.seenRealDirs.has(__fsL101562.real)) { __fsL101562.__up.plan.failed.push({ path: __fsL101562.a, error: '目录符号链接成环，未迁移' }); return {__c:1}; }
__fsL101562.__up.seenRealDirs.add(__fsL101562.real);
__fsL101562.dl=(null);
try { __fsL101562.dl = __fsL101562.__up.__up.fs.lstatSync(__fsL101562.b); } catch (e) {}
if (__fsL101562.dl && !__fsL101562.dl.isDirectory()) { __fsL101562.__up.plan.conflicts.push({ path: __fsL101562.b, src: __fsL101562.a, error: '目标已有同名文件挡住目录，未覆盖' }); return {__c:1}; }
__fsL101562.__up.walk(__fsL101562.a, __fsL101562.b);
__fsL101562.__up.seenRealDirs.delete(__fsL101562.real);
}
function __fsc101574(__fsL101562){
if (__fsL101562.st.isFile()) {
        let dl = null;
        try { dl = __fsL101562.__up.__up.fs.lstatSync(__fsL101562.b); } catch (e) {}
        if (dl) {
          if (dl.isSymbolicLink() || !dl.isFile()) {
            __fsL101562.__up.plan.conflicts.push({ path: __fsL101562.b, src: __fsL101562.a, error: '目标已有同名链接/特殊文件，未覆盖' }); return {__c:1};
          }
          try {
            if (dl.size === __fsL101562.st.size && __fsL101562.__up.__up.hashFileSync(__fsL101562.a) === __fsL101562.__up.__up.hashFileSync(__fsL101562.b)) { __fsL101562.__up.plan.identical++; return {__c:1}; }
          } catch (e) { __fsL101562.__up.plan.failed.push({ path: __fsL101562.b, error: '目标文件校验失败：' + String(e && e.message || e) }); return {__c:1}; }
          __fsL101562.__up.plan.conflicts.push({ path: __fsL101562.b, src: __fsL101562.a, error: '目标已有不同内容文件，未覆盖' });
          return {__c:1};
        }
        __fsL101562.__up.plan.entries.push({ src: __fsL101562.a, dst: __fsL101562.b, size: __fsL101562.st.size, link: __fsL101562.isLink });
        __fsL101562.__up.plan.totalBytes += __fsL101562.st.size;
      } else {
        __fsL101562.__up.plan.failed.push({ path: __fsL101562.a, error: '特殊文件(非普通文件/目录)，未迁移' });
      }
}
function __fsc101576(__fsL101562){
if (/lock|Singleton/i.test(__fsL101562.ent.name)) { __fsL101562.__up.plan.skipped++; __fsL101562.__up.plan.skippedNames.push(__fsL101562.ent.name); return {__c:1}; }
__fsL101562.a=(__fsL101562.__up.__up.path.join(__fsL101562.sDir, __fsL101562.ent.name));__fsL101562.b=(__fsL101562.__up.__up.path.join(__fsL101562.dDir, __fsL101562.ent.name));
__fsL101562.lst=__fsL101562.lst;
try { __fsL101562.lst = __fsL101562.__up.__up.fs.lstatSync(__fsL101562.a); } catch (e) { __fsL101562.__up.plan.failed.push({ path: __fsL101562.a, error: String(e && e.message || e) }); return {__c:1}; }
__fsL101562.st=(__fsL101562.lst);__fsL101562.isLink=(false);
if (__fsL101562.lst.isSymbolicLink()) {
        __fsL101562.isLink = true; __fsL101562.__up.plan.links++;
        try { __fsL101562.st = __fsL101562.__up.__up.fs.statSync(__fsL101562.a); }
        catch (e) { __fsL101562.__up.plan.failed.push({ path: __fsL101562.a, error: '符号链接目标不存在，未迁移：' + String(e && e.message || e) }); return {__c:1}; }
      }
}
function __fsc101577(__fsL101562){
if(__fsL101562.st.isDirectory()){var __fso101573=__fsc101572(__fsL101562);if(__fso101573&&(__fso101573.__r||__fso101573.__b||__fso101573.__c))return __fso101573;}else{var __fso101575=__fsc101574(__fsL101562);if(__fso101575&&(__fso101575.__r||__fso101575.__b||__fso101575.__c))return __fso101575;}
}
function __fsc101579(__fsL101562){
__fsL101562.ents=__fsL101562.ents;
try { __fsL101562.ents = __fsL101562.__up.__up.fs.readdirSync(__fsL101562.sDir, { withFileTypes: true }); }
    catch (e) { __fsL101562.__up.plan.failed.push({ path: __fsL101562.sDir, error: String(e && e.message || e) }); return {__r:1,v:undefined}; }
for(__fsL101562.ent of __fsL101562.ents){var __fso101578=__fsc101576(__fsL101562);if(!__fso101578)__fso101578=__fsc101577(__fsL101562);if(__fso101578){if(__fso101578.__b)break;if(__fso101578.__c)continue;if(__fso101578.__r)return __fso101578}}
}
function __fsd101571(Lup,__this,__args,sDir,dDir){var __fsL101562={__up:Lup,__this:__this,__args:__args};__fsL101562.sDir=sDir;__fsL101562.dDir=dDir;var __hs=[__fsc101579];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101562);if(__o&&__o.__r)return __o.v}}
function __fsc101580(__fsL101562){
__fsL101562.walk=function walk(sDir,dDir){return __fsd101571(__fsL101562,this,arguments,sDir,dDir)};
}
function __fsc101581(__fsL101562){
__fsL101562.plan=({ entries: [], conflicts: [], failed: [], skipped: 0, skippedNames: [],
    identical: 0, links: 0, totalBytes: 0, freeBytes: null, neededBytes: 0, spaceOk: true });
__fsL101562.seenRealDirs=(new Set());
__fsL101562.walk(__fsL101562.src, __fsL101562.dst);
__fsL101562.plan.neededBytes = __fsL101562.plan.totalBytes;
try {
    let probe = __fsL101562.dst;
    while (!__fsL101562.__up.fs.existsSync(probe) && __fsL101562.__up.path.dirname(probe) !== probe) probe = __fsL101562.__up.path.dirname(probe);
    __fsL101562.plan.freeBytes = __fsL101562.__up.diskFreeBytes(probe); // W015 statfs/wmic/PowerShell 兼容
    __fsL101562.plan.spaceOk = __fsL101562.__up.migrationSpaceOk(__fsL101562.plan.freeBytes, __fsL101562.plan.neededBytes); // W007 检测不到不放行
    if (__fsL101562.plan.freeBytes == null) __fsL101562.plan.spaceError = '无法检测目标磁盘剩余空间';
  } catch (e) { __fsL101562.plan.freeBytes = null; __fsL101562.plan.spaceOk = false; __fsL101562.plan.spaceError = String((e && e.message) || e); }
return {__r:1,v:(__fsL101562.plan)};
}
function __fsd101570(Lup,__this,__args,src,dst){var __fsL101562={__up:Lup,__this:__this,__args:__args};__fsL101562.src=src;__fsL101562.dst=dst;var __hs=[__fsc101580,__fsc101581];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101562);if(__o&&__o.__r)return __o.v}}
function __fsc101583(__fsL101562){
__fsL101562.ensureDir=function ensureDir(dir) {
    const missing = [];
    let d = dir;
    while (!__fsL101562.__up.fs.existsSync(d)) { missing.push(d); const up = __fsL101562.__up.path.dirname(d); if (up === d) break; d = up; }
    if (missing.length) { __fsL101562.__up.fs.mkdirSync(dir, { recursive: true }); __fsL101562.createdDirs.push(...missing); }
  };
}
function __fsc101584(__fsL101562){
__fsL101562.stats = __fsL101562.stats || { files: 0, bytes: 0, skipped: 0, failed: [], verified: 0 };
__fsL101562.plan=(__fsL101562.__up.planMigration(__fsL101562.src, __fsL101562.dst));
__fsL101562.stats.skipped += __fsL101562.plan.skipped;
__fsL101562.stats.skippedNames = __fsL101562.plan.skippedNames;
__fsL101562.stats.conflicts = __fsL101562.plan.conflicts;
__fsL101562.stats.identical = __fsL101562.plan.identical;
__fsL101562.stats.links = __fsL101562.plan.links;
__fsL101562.stats.totalBytes = __fsL101562.plan.totalBytes;
__fsL101562.stats.freeBytes = __fsL101562.plan.freeBytes;
__fsL101562.stats.neededBytes = __fsL101562.plan.neededBytes;
__fsL101562.stats.spaceOk = __fsL101562.plan.spaceOk;
__fsL101562.stats.cleaned = 0;
if (__fsL101562.plan.conflicts.length) { // T624 目标已有数据: 一个文件都不动
    for (__fsL101562.c of __fsL101562.plan.conflicts) __fsL101562.stats.failed.push({ path: __fsL101562.c.path, error: __fsL101562.c.error });
    return {__r:1,v:(__fsL101562.stats)};
  }
if (__fsL101562.plan.failed.length) { for (__fsL101562.f of __fsL101562.plan.failed) __fsL101562.stats.failed.push(__fsL101562.f); return {__r:1,v:(__fsL101562.stats)}; }
if (!__fsL101562.plan.spaceOk) { // T625/W007 空间不足或检测不到都不开始, 不盲目复制
    __fsL101562.stats.failed.push({ path: __fsL101562.dst, error: __fsL101562.plan.freeBytes == null
      ? '无法检测目标磁盘剩余空间（' + (__fsL101562.plan.spaceError || '检测失败') + '），已取消迁移，数据还在原目录。请确认目标盘可读后重试'
      : '目标剩余空间不足：需要约' + Math.ceil(__fsL101562.plan.neededBytes / 1048576) +
        'MB，剩余约' + Math.floor(__fsL101562.plan.freeBytes / 1048576) + 'MB，已取消迁移' });
    return {__r:1,v:(__fsL101562.stats)};
  }
__fsL101562.copied=([]);__fsL101562.createdDirs=([]);
}
function __fsc101585(__fsL101562){
try {
    __fsL101562.ensureDir(__fsL101562.dst);
    for (__fsL101562.e of __fsL101562.plan.entries) {
      __fsL101562.ensureDir(__fsL101562.__up.path.dirname(__fsL101562.e.dst));
      const tmp = __fsL101562.e.dst + '.迁移中';
      try { if (__fsL101562.__up.fs.existsSync(tmp)) __fsL101562.__up.fs.unlinkSync(tmp); } catch (_) {}
      __fsL101562.__up.fs.copyFileSync(__fsL101562.e.src, tmp);
      if (__fsL101562.__up.hashFileSync(__fsL101562.e.src) !== __fsL101562.__up.hashFileSync(tmp)) {
        try { __fsL101562.__up.fs.unlinkSync(tmp); } catch (_) {}
        throw new Error('哈希不一致：' + __fsL101562.e.src);
      }
      __fsL101562.__up.fs.renameSync(tmp, __fsL101562.e.dst);
      __fsL101562.copied.push(__fsL101562.e.dst);
      __fsL101562.stats.files++; __fsL101562.stats.bytes += __fsL101562.e.size; __fsL101562.stats.verified++;
    }
  } catch (err) {
    __fsL101562.stats.failed.push({ path: __fsL101562.src, error: String(err && err.message || err) });
    /* T625 失败回滚: 删本次新建文件与空目录, 目标不留半套; 预先存在的相同文件不动 */
    for (__fsL101562.f of __fsL101562.copied) { try { __fsL101562.__up.fs.unlinkSync(__fsL101562.f); __fsL101562.stats.cleaned++; } catch (_) {} }
    for (__fsL101562.d of __fsL101562.createdDirs.sort((x, y) => y.length - x.length)) {
      try { __fsL101562.__up.fs.rmdirSync(__fsL101562.d); } catch (_) {}
    }
  }
return {__r:1,v:(__fsL101562.stats)};
}
function __fsd101582(Lup,__this,__args,src,dst,stats){var __fsL101562={__up:Lup,__this:__this,__args:__args};__fsL101562.src=src;__fsL101562.dst=dst;__fsL101562.stats=stats;var __hs=[__fsc101583,__fsc101584,__fsc101585];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101562);if(__o&&__o.__r)return __o.v}}
function __fsc101586(__fsL101562){
__fsL101562.dbBlockedReason=function dbBlockedReason() { return __fsL101562.ctx.DSCJ_DB_BLOCKED || ''; };
__fsL101562.preMigrationBackup=function preMigrationBackup(Database,dataDir){return __fsd101563(__fsL101562,this,arguments,Database,dataDir)};
__fsL101562.markAppVersionSeen=function markAppVersionSeen(dataDir) {
  try { __fsL101562.fs.writeFileSync(__fsL101562.path.join(dataDir, '.dscj-app-version'),
    String(__fsL101562.app.getVersion() || ''), 'utf8'); } catch (e) {}
};
__fsL101562.getDb=function getDb(){return __fsd101567(__fsL101562,this,arguments)};
__fsL101562.hashFileSync=function hashFileSync(file) {
  const crypto = require('crypto');
  const h = crypto.createHash('sha256');
  const fd = __fsL101562.fs.openSync(file, 'r');
  try {
    const buf = Buffer.alloc(1024 * 1024);
    let n;
    while ((n = __fsL101562.fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n));
  } finally { __fsL101562.fs.closeSync(fd); }
  return h.digest('hex');
};
__fsL101562.planMigration=function planMigration(src,dst){return __fsd101570(__fsL101562,this,arguments,src,dst)};
__fsL101562.copyDirSync=function copyDirSync(src,dst,stats){return __fsd101582(__fsL101562,this,arguments,src,dst,stats)};
__fsL101562.normDir=function normDir(p) {
  let s = __fsL101562.path.resolve(String(p || ''));
  if (process.platform === 'win32') s = s.toLowerCase();
  return s.replace(/[\\/]+$/, '');
};
__fsL101562.dirContains=function dirContains(parent, child) {
  const a = __fsL101562.normDir(parent), b = __fsL101562.normDir(child);
  return b === a || b.startsWith(a + __fsL101562.path.sep);
};
}
function __fsc101587(__fsL101562){
({app:__fsL101562.app,electronNet:__fsL101562.electronNet,fs:__fsL101562.fs,path:__fsL101562.path,protocol:__fsL101562.protocol}=(__fsL101562.ctx));
__fsL101562.diskFreeBytes=((...a) => __fsL101562.ctx.diskFreeBytes(...a));
__fsL101562.migrationSpaceOk=((...a) => __fsL101562.ctx.migrationSpaceOk(...a));
__fsL101562.writeCrashLog=((...a) => __fsL101562.ctx.writeCrashLog(...a));
__fsL101562.ctx.dscjDb = null;
__fsL101562.ctx.dscjDbTried = false;
__fsL101562.ctx.dscjDbError = '';
__fsL101562.ctx.DSCJ_DB_BLOCKED = '';
__fsL101562.app.whenReady().then(() => {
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
    const db = __fsL101562.getDb();
    return db && db.imageFile(imgNameOf(url));
  };
  try {
    if (typeof __fsL101562.protocol.handle === 'function' && __fsL101562.electronNet && typeof __fsL101562.electronNet.fetch === 'function') {
      __fsL101562.protocol.handle('dscj-img', (request) => {
        try {
          const file = imgFileOf(request.url);
          if (!file) return new Response('not found', { status: 404 });
          return __fsL101562.electronNet.fetch('file:///' + file.replace(/\\/g, '/'));
        } catch (e) {
          __fsL101562.writeCrashLog('dscj-img-handle-failed', e);
          return new Response('error', { status: 500 });
        }
      });
    } else if (typeof __fsL101562.protocol.registerFileProtocol === 'function') {
      __fsL101562.protocol.registerFileProtocol('dscj-img', (request, callback) => {
        try {
          const file = imgFileOf(request.url);
          if (!file) return callback({ error: -6 }); // net::ERR_FILE_NOT_FOUND
          callback({ path: file });
        } catch (e) {
          __fsL101562.writeCrashLog('dscj-img-file-protocol-failed', e);
          callback({ error: -2 }); // net::ERR_FAILED
        }
      });
    } else {
      const err = new Error('dscj-img 协议不可用: 本机 Electron 既无 protocol.handle 也无 registerFileProtocol, 商品图片将无法显示');
      console.error('[dscj] ' + err.message);
      __fsL101562.writeCrashLog('dscj-img-protocol-unavailable', err);
    }
  } catch (e) {
    console.error('[dscj] dscj-img 协议注册失败', e);
    __fsL101562.writeCrashLog('dscj-img-protocol-register-failed', e);
  }
});
__fsL101562.ctx.allowQuit = false;
}
function __fsc101588(__fsL101562){
__fsL101562.app.on('before-quit', () => {
  __fsL101562.ctx.allowQuit = true;
  try { if (__fsL101562.ctx.autoTimer) clearInterval(__fsL101562.ctx.autoTimer); } catch (e) {}
  try { Object.values(__fsL101562.ctx.deviceConns).forEach(c => { try { c.close(); } catch (e) {} }); } catch (e) {}
  try { if (__fsL101562.ctx.toolsAgent && __fsL101562.ctx.toolsAgent.shutdown) __fsL101562.ctx.toolsAgent.shutdown(); } catch (e) {}
  try { if (__fsL101562.ctx.printAgentServer) __fsL101562.ctx.printAgentServer.close(); } catch (e) {}
  try { if (__fsL101562.ctx.dscjDb) __fsL101562.ctx.dscjDb.close(); } catch (e) {}
});
Object.assign(__fsL101562.ctx, { dbBlockedReason:__fsL101562.dbBlockedReason, preMigrationBackup:__fsL101562.preMigrationBackup, markAppVersionSeen:__fsL101562.markAppVersionSeen, getDb:__fsL101562.getDb, hashFileSync:__fsL101562.hashFileSync, planMigration:__fsL101562.planMigration, copyDirSync:__fsL101562.copyDirSync, normDir:__fsL101562.normDir, dirContains:__fsL101562.dirContains });
__fsL101562.dbBlockedReason = function (...a) { return __fsL101562.ctx.dbBlockedReason(...a); };
__fsL101562.preMigrationBackup = function (...a) { return __fsL101562.ctx.preMigrationBackup(...a); };
__fsL101562.markAppVersionSeen = function (...a) { return __fsL101562.ctx.markAppVersionSeen(...a); };
__fsL101562.getDb = function (...a) { return __fsL101562.ctx.getDb(...a); };
__fsL101562.hashFileSync = function (...a) { return __fsL101562.ctx.hashFileSync(...a); };
__fsL101562.planMigration = function (...a) { return __fsL101562.ctx.planMigration(...a); };
__fsL101562.copyDirSync = function (...a) { return __fsL101562.ctx.copyDirSync(...a); };
__fsL101562.normDir = function (...a) { return __fsL101562.ctx.normDir(...a); };
__fsL101562.dirContains = function (...a) { return __fsL101562.ctx.dirContains(...a); };
}
module.exports = function register(ctx){var __fsL101562={__this:this,__args:arguments};__fsL101562.ctx=ctx;var __hs=[__fsc101586,__fsc101587,__fsc101588];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101562);if(__o&&__o.__r)return __o.v}};
