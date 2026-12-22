'use strict';
/* split-deep: 原 db.js 第85-308行逐字切分 (备份校验/加密/身份文件/损坏恢复/迁移前备份)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc743(L){
if (!L.__up.fs.existsSync(L.file) || L.__up.fs.statSync(L.file).size === 0) return {__r:1,v:(false)}
if (!L.__up.backupChecksumOk(L.file)) return {__r:1,v:(false)}
L._dec=(L.__up.decryptBackupToTemp(L.file));
try { L.__up.fs.copyFileSync(L._dec.file, L.tmp); }
      finally { if (L._dec.temp) try { L.__up.fs.unlinkSync(L._dec.file); } catch (e) {} }
L.vdb = new L.__up.Database(L.tmp);
try { L.vdb.pragma('mmap_size = 268435456'); L.vdb.pragma('cache_size = -65536'); } catch (e) {}
L.chk=(L.vdb.pragma('quick_check', { simple: true }));
try { L.vdb.pragma('mmap_size = 0'); } catch (e) {}
if (L.chk !== 'ok') return {__r:1,v:(false)}
if (L.basic) { // 迁移前备份: 旧库可能尚无 state 表, 只验能打开+有表
        const bt = L.vdb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
        if (!bt.length) return {__r:1,v:(false)}
      } else {
        const t = L.vdb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('state_meta','state_fields')").all();
        if (t.length < 2) return {__r:1,v:(false)}
      }
}
function __fsc744(L){
try { // T747: 新版 schema 的备份不许旧版恢复(降级静默丢新字段)
        const sv = L.vdb.prepare("SELECT v FROM meta WHERE k='schema_version'").get();
        if (sv && (+sv.v || 0) > L.__up.SCHEMA_VERSION) return {__r:1,v:(false)}
      } catch (e) {}
return {__r:1,v:(true)}
}
function __fsc749(L){
return {__r:1,v:(false)}
}
function __fsc753(L){
try { if (L.vdb) L.vdb.close(); } catch (e) {}
for (L.suf of ['', '-wal', '-shm']) try { L.__up.fs.unlinkSync(L.tmp + L.suf); } catch (e) {}
}
function __fsc757(L){
L.tmp=(L.__up.path.join(L.__up.dataDir, '.validate-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.db'));
L.vdb=(null);
}
function __fsc758(L){
try{var __fshs746=[__fsc743,__fsc744],__fso745=null;for(var __fsi747=0;__fsi747<__fshs746.length;__fsi747++){__fso745=__fshs746[__fsi747](L);if(__fso745)break}if(__fso745){if(__fso745.__r)return __fso745;}}catch(__fse748){L.e=__fse748;var __fshs751=[__fsc749],__fso750=null;for(var __fsi752=0;__fsi752<__fshs751.length;__fsi752++){__fso750=__fshs751[__fsi752](L);if(__fso750)break}if(__fso750){if(__fso750.__r)return __fso750;}}finally{var __fshs755=[__fsc753],__fso754=null;for(var __fsi756=0;__fsi756<__fshs755.length;__fsi756++){__fso754=__fshs755[__fsi756](L);if(__fso754)break}if(__fso754){if(__fso754.__r)return __fso754;}}
}
function __fsd742(Lup,__this,__args,file,basic){var L={__up:Lup,__this:__this,__args:__args};L.file=file;L.basic=basic;var __hs=[__fsc757,__fsc758];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc760(L){
if (L.__up.fs.existsSync(L.__up.dbPath)) return {__r:1,v:('')}
if (!L.__up.validateDbFile(L.b.file)) return {__c:1}
L.tmp=(L.__up.dbPath + '.restore-tmp');
}
function __fsc761(L){
try {
        try { if (L.__up.fs.existsSync(L.tmp) && L.__up.fs.statSync(L.tmp).isFile()) L.__up.fs.unlinkSync(L.tmp); } catch (e) {}
        const _dec2 = L.__up.decryptBackupToTemp(L.b.file);
        try { L.__up.fs.copyFileSync(_dec2.file, L.tmp); }
        finally { if (_dec2.temp) try { L.__up.fs.unlinkSync(_dec2.file); } catch (e) {} }
        for (L.suf of ['-wal', '-shm']) try { if (L.__up.fs.existsSync(L.__up.dbPath + L.suf)) L.__up.fs.unlinkSync(L.__up.dbPath + L.suf); } catch (e) {}
        L.__up.fs.renameSync(L.tmp, L.__up.dbPath);
      } catch (e) {
        // 一份恢复拷贝失败不抛穿到空库开业: 清临时文件, 试下一份; 全失败由调用方禁营业
        try { if (L.__up.fs.existsSync(L.tmp) && L.__up.fs.statSync(L.tmp).isFile()) L.__up.fs.unlinkSync(L.tmp); } catch (_) {}
        return {__c:1}
      }
L.__up.ctx.recoveredFromBackup = L.b.file;
L.__up.ctx._pendingRestoreImages = L.b.file;
return {__r:1,v:(L.b.file)}
}
function __fsc765(L){
for(L.b of L.__up.listBackupFiles()){var __fshs763=[__fsc760,__fsc761],__fso762=null;for(var __fsi764=0;__fsi764<__fshs763.length;__fsi764++){__fso762=__fshs763[__fsi764](L);if(__fso762)break}if(__fso762){if(__fso762.__r)return __fso762;if(__fso762.__b)break;if(__fso762.__c)continue;}}
return {__r:1,v:('')}
}
function __fsd759(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc765];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc767(L){
L.tables=([]);
try {
      L.tables = L.__up.ctx.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
        .all().map(r => r.name);
    } catch (e) { return {__r:1,v:('')} }
if (!L.tables.length) return {__r:1,v:('')}
if (L.tables.includes('meta')) {
      try {
        const r = L.__up.ctx.db.prepare("SELECT v FROM meta WHERE k='constraint_v'").get();
        if (r && r.v === '1') return {__r:1,v:('')}
      } catch (e) {}
    }
L.ts=(Date.now());L.dest=('');
do { L.dest = L.__up.path.join(L.__up.backupDir, '恢复前-' + L.ts + '.db'); L.ts++; } while (L.__up.fs.existsSync(L.dest));
}
function __fsc768(L){
try {
      L.__up.fs.mkdirSync(L.__up.backupDir, { recursive: true });
      L.__up.ctx.db.exec("VACUUM INTO '" + L.dest.replace(/'/g, "''") + "'");
      L.__up.encryptBackupFile(L.dest); // 迁移前备份同样加密, 不留明文账目
      L.__up.writeBackupChecksum(L.dest);
      if (!L.__up.validateDbFile(L.dest, true)) throw new Error('verify_failed');
    } catch (e) {
      try { L.__up.fs.unlinkSync(L.dest); } catch (_) {}
      try { L.__up.fs.unlinkSync(L.dest + '.sha256'); } catch (_) {}
      throw new Error('pre_migration_backup_failed:' + String((e && e.message) || e));
    }
L.__up.ctx._preMigrationBackup = L.dest;
return {__r:1,v:(L.dest)}
}
function __fsd766(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc767,__fsc768];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc769(L){
L.backupChecksumOk=function backupChecksumOk(file) {
    try {
      const sf = file + '.sha256';
      if (!L.fs.existsSync(sf)) return false;
      const want = L.fs.readFileSync(sf, 'utf8').trim().split(/\s+/)[0].toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(want)) return false;
      return L.sha256(L.fs.readFileSync(file)) === want;
    } catch (e) { return false; }
  };
L.writeBackupChecksum=function writeBackupChecksum(file) {
    const sf = file + '.sha256';
    const tmp = sf + '.tmp-' + process.pid + '-' + Date.now() + '-' +
      Math.random().toString(36).slice(2, 8);
    try {
      L.fs.writeFileSync(tmp, L.sha256(L.fs.readFileSync(file)) + '  ' + L.path.basename(file) + '\n', 'utf8');
      L.fs.renameSync(tmp, sf);
    } catch (e) {
      try { L.fs.unlinkSync(tmp); } catch (_) {}
      throw new Error('backup_checksum_write_failed:' + L.path.basename(file) + ':' +
        String((e && e.message) || e));
    }
    if (!L.backupChecksumOk(file))
      throw new Error('backup_checksum_write_failed:' + L.path.basename(file) + ':verify_mismatch');
    return true;
  };
L.identityBackupDir=function identityBackupDir() { return L.path.join(L.backupDir, '身份文件-最新'); };
L.readKeyFile=function readKeyFile(file) {
    try {
      const hex = L.fs.readFileSync(file, 'utf8').trim();
      if (!/^[0-9a-fA-F]{64}$/.test(hex)) return null;
      return Buffer.from(hex, 'hex');
    } catch (e) { return null; }
  };
}
function __fsc770(L){
L.restoreBackupKeyFromIdentity=function restoreBackupKeyFromIdentity() {
    const src = L.path.join(L.identityBackupDir(), '.dscj-backup-key');
    const k = L.readKeyFile(src);
    if (!k) return null;
    try {
      const manifest = JSON.parse(L.fs.readFileSync(
        L.path.join(L.identityBackupDir(), 'manifest.json'), 'utf8'));
      if (manifest && manifest.files && manifest.files['.dscj-backup-key'] &&
          L.sha256(L.fs.readFileSync(src)) !== manifest.files['.dscj-backup-key'])
        return null; // 身份备份密钥被篡改, 不采用
    } catch (e) { /* 无清单时接受手工拷入的密钥文件, 解密认证标签兜底 */ }
    const kf = L.path.join(L.dataDir, '.dscj-backup-key');
    L.fs.mkdirSync(L.dataDir, { recursive: true });
    L.fs.writeFileSync(kf, k.toString('hex'), { mode: 0o600 });
    try { L.fs.chmodSync(kf, 0o600); } catch (e) {}
    return k;
  };
L.backupKey=function backupKey() {
    const kf = L.path.join(L.dataDir, '.dscj-backup-key');
    const cur = L.readKeyFile(kf);
    if (cur) return cur;
    if (L.fs.existsSync(kf)) { // 损坏密钥隔离留证, 不静默覆盖
      try { L.fs.renameSync(kf, kf + '.corrupt-' + Date.now()); } catch (e) {}
    }
    const fromIdentity = L.restoreBackupKeyFromIdentity();
    if (fromIdentity) return fromIdentity;
    const k = L.crypto.randomBytes(32);
    L.fs.mkdirSync(L.dataDir, { recursive: true });
    L.fs.writeFileSync(kf, k.toString('hex'), { mode: 0o600 });
    try { L.fs.chmodSync(kf, 0o600); } catch (e) {}
    return k;
  };
}
function __fsc771(L){
L.isEncryptedBackup=function isEncryptedBackup(file) {
    try {
      const fd = L.fs.openSync(file, 'r'); const buf = Buffer.alloc(8);
      L.fs.readSync(fd, buf, 0, 8, 0); L.fs.closeSync(fd);
      return buf.equals(L.ctx.ENC_MAGIC);
    } catch (e) { return false; }
  };
L.encryptBackupFile=function encryptBackupFile(file) {
    if (L.isEncryptedBackup(file)) return true;
    const plain = L.fs.readFileSync(file);
    const iv = L.crypto.randomBytes(12);
    const cipher = L.crypto.createCipheriv('aes-256-gcm', L.backupKey(), iv);
    const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
    const out = Buffer.concat([L.ctx.ENC_MAGIC, iv, cipher.getAuthTag(), enc]);
    const tmp = file + '.enc-tmp-' + process.pid + '-' + Date.now() + '-' +
      Math.random().toString(36).slice(2, 8);
    const fd = L.fs.openSync(tmp, 'w', 0o600);
    try { L.fs.writeSync(fd, out); L.fs.fsyncSync(fd); } finally { L.fs.closeSync(fd); }
    L.fs.renameSync(tmp, file);
    return true;
  };
L.decryptBackupToTemp=function decryptBackupToTemp(file) {
    if (!L.isEncryptedBackup(file)) return { file, temp: false };
    const raw = L.fs.readFileSync(file);
    if (raw.length < 36) throw new Error('backup_encrypted_truncated:' + L.path.basename(file));
    const iv = raw.subarray(8, 20), tag = raw.subarray(20, 36);
    const decipher = L.crypto.createDecipheriv('aes-256-gcm', L.backupKey(), iv);
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([decipher.update(raw.subarray(36)), decipher.final()]);
    const tmp = L.path.join(L.dataDir, '.dec-' + Date.now() + '-' +
      Math.random().toString(36).slice(2, 8) + '.db');
    L.fs.writeFileSync(tmp, plain, { mode: 0o600 });
    return { file: tmp, temp: true };
  };
}
function __fsc772(L){
L.listBackupFiles=function listBackupFiles() {
    try {
      return L.fs.readdirSync(L.backupDir)
        .filter(n => L.BACKUP_RE.test(n))
        .map(n => { const f = L.path.join(L.backupDir, n);
          let mt = 0; try { mt = L.fs.statSync(f).mtimeMs; } catch (e) {}
          /* 按文件名内嵌时间排序: mtime 会被拷贝/篡改刷新, 不能当新旧依据(T635) */
          let bt = 0;
          const ms = /^恢复前-(\d+)\.db$/.exec(n);
          const ds = /^点石成金备份-(\d{4})-(\d{2})-(\d{2})(?:-(\d{2})(\d{2})(\d{2})(?:-(\d{3}))?)?\.db$/.exec(n);
          if (ms) bt = +ms[1];
          else if (ds) bt = new Date(+ds[1], +ds[2] - 1, +ds[3], +(ds[4] || 0), +(ds[5] || 0), +(ds[6] || 0), +(ds[7] || 0)).getTime();
          return { name: n, file: f, mt, bt }; })
        .sort((a, b) => b.bt - a.bt || b.mt - a.mt || b.name.localeCompare(a.name));
    } catch (e) { return []; }
  };
L.validateDbFile=function validateDbFile(file,basic){return __fsd742(L,this,arguments,file,basic)};
L.restoreLatestBackupToMain=function restoreLatestBackupToMain(){return __fsd759(L,this,arguments)};
L.preMigrationBackupIfNeeded=function preMigrationBackupIfNeeded(){return __fsd766(L,this,arguments)};
}
function __fsc773(L){
({BACKUP_RE:L.BACKUP_RE,Database:L.Database,SCHEMA_VERSION:L.SCHEMA_VERSION,backupDir:L.backupDir,crypto:L.crypto,dataDir:L.dataDir,dbPath:L.dbPath,fs:L.fs,path:L.path,sha256:L.sha256}=(L.ctx));
L.ctx.ENC_MAGIC = Buffer.from('DSCJENC1');
L.ctx.IDENTITY_FILES = ['multi-machine.json', 'print-agent.json', 'tool-agent.json', '.dscj-backup-key'];
L.ctx.IDENTITY_EXCLUDED = ['pay-channel.json', 'remember-login.enc'];
L.ctx._pendingRestoreImages = '';
L.ctx._preMigrationBackup = '';
Object.assign(L.ctx, { backupChecksumOk:L.backupChecksumOk, writeBackupChecksum:L.writeBackupChecksum, identityBackupDir:L.identityBackupDir, readKeyFile:L.readKeyFile, restoreBackupKeyFromIdentity:L.restoreBackupKeyFromIdentity, backupKey:L.backupKey, isEncryptedBackup:L.isEncryptedBackup, encryptBackupFile:L.encryptBackupFile, decryptBackupToTemp:L.decryptBackupToTemp, listBackupFiles:L.listBackupFiles, validateDbFile:L.validateDbFile, restoreLatestBackupToMain:L.restoreLatestBackupToMain, preMigrationBackupIfNeeded:L.preMigrationBackupIfNeeded });
L.backupChecksumOk = function (...a) { return L.ctx.backupChecksumOk(...a); };
L.writeBackupChecksum = function (...a) { return L.ctx.writeBackupChecksum(...a); };
L.identityBackupDir = function (...a) { return L.ctx.identityBackupDir(...a); };
L.readKeyFile = function (...a) { return L.ctx.readKeyFile(...a); };
L.restoreBackupKeyFromIdentity = function (...a) { return L.ctx.restoreBackupKeyFromIdentity(...a); };
L.backupKey = function (...a) { return L.ctx.backupKey(...a); };
L.isEncryptedBackup = function (...a) { return L.ctx.isEncryptedBackup(...a); };
L.encryptBackupFile = function (...a) { return L.ctx.encryptBackupFile(...a); };
L.decryptBackupToTemp = function (...a) { return L.ctx.decryptBackupToTemp(...a); };
L.listBackupFiles = function (...a) { return L.ctx.listBackupFiles(...a); };
L.validateDbFile = function (...a) { return L.ctx.validateDbFile(...a); };
L.restoreLatestBackupToMain = function (...a) { return L.ctx.restoreLatestBackupToMain(...a); };
L.preMigrationBackupIfNeeded = function (...a) { return L.ctx.preMigrationBackupIfNeeded(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc769,__fsc770,__fsc771,__fsc772,__fsc773];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
