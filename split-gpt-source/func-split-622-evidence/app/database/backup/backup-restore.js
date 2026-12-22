'use strict';
/* split-deep: 原 db.js 第1846-2207行逐字切分 (备份/恢复/图片同步/库信息)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
function __fsc775(L){
L.dir=(String(L.src || ''));
L.m=(/(\d{4}-\d{2}-\d{2})/.exec(L.__up.path.basename(L.dir)));
if (/\.db$/.test(L.dir) && L.m) L.dir = L.__up.path.join(L.__up.path.dirname(L.dir), '点石成金备份-' + L.m[1] + '-图片');
      else if (/^\d{4}-\d{2}-\d{2}$/.test(L.dir)) L.dir = L.__up.backupImageDir(L.dir);
if (!L.__up.fs.existsSync(L.dir)) return {__r:1,v:({ ok: false, error: 'backup_image_dir_missing:' + L.dir })}
L.__up.fs.mkdirSync(L.__up.imgDir, { recursive: true });
L.images=(0);L.copied=(0);
L.rejected=([]);
for (L.name of L.__up.fs.readdirSync(L.dir)) {
        if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(L.name)) continue;
        const from = L.__up.path.join(L.dir, L.name), to = L.__up.path.join(L.__up.imgDir, L.name);
        L.images++;
        if (!L.__up.imageHashOk(from, L.name) || !L.__up.imageStructOk(from, L.name)) { L.rejected.push(L.name); continue; }
        if (!L.__up.fs.existsSync(to) || !L.__up.imageHashOk(to, L.name)) {
          L.__up.fs.copyFileSync(from, to + '.tmp'); L.__up.fs.renameSync(to + '.tmp', to); L.copied++;
        }
        const im = /^(.*)\.(png|jpeg|gif|webp)$/.exec(L.name);
        L.__up.ctx.upImg.run(im[1], im[2], L.__up.fs.statSync(to).size, Date.now());
      }
if (L.rejected.length)
        return {__r:1,v:({ ok: false, error: 'backup_image_checksum_mismatch:' + L.rejected.join(','),
          imageDir: L.dir, images:L.images, copied:L.copied, rejected:L.rejected })}
return {__r:1,v:({ ok: true, imageDir: L.dir, images:L.images, copied:L.copied, rejected:L.rejected })}
}
function __fsc780(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
function __fsc784(L){
try{var __fshs777=[__fsc775],__fso776=null;for(var __fsi778=0;__fsi778<__fshs777.length;__fsi778++){__fso776=__fshs777[__fsi778](L);if(__fso776)break}if(__fso776){if(__fso776.__r)return __fso776;}}catch(__fse779){L.e=__fse779;var __fshs782=[__fsc780],__fso781=null;for(var __fsi783=0;__fsi783<__fshs782.length;__fsi783++){__fso781=__fshs782[__fsi783](L);if(__fso781)break}if(__fso781){if(__fso781.__r)return __fso781;}}
}
function __fsd774(Lup,__this,__args,src){var L={__up:Lup,__this:__this,__args:__args};L.src=src;var __hs=[__fsc784];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc786(L){
L.kd=(Number.isFinite(+L.keepDays) && +L.keepDays > 0
      ? Math.max(1, Math.min(365, Math.floor(+L.keepDays))) : 30);
L.cutoff=(Date.now() - L.kd * 86400000);
L.removed=(0);
L.delFile=((name) => { try { L.__up.fs.unlinkSync(L.__up.path.join(L.__up.backupDir, name)); L.removed++; } catch (e) {}
      try { L.__up.fs.unlinkSync(L.__up.path.join(L.__up.backupDir, name + '.sha256')); } catch (e) {} });
}
function __fsc787(L){
try {
      /* T598: 当日多次备份的独立副本只留最新 12 份(防每小时一份撑爆盘),
         每日一份的日期备份按 keepDays 留。 */
      const stamped = L.__up.fs.readdirSync(L.__up.backupDir)
        .filter(n => /^点石成金备份-\d{4}-\d{2}-\d{2}-\d{6}(-\d{3})?\.db$/.test(n))
        .map(n => { let mt = 0; try { mt = L.__up.fs.statSync(L.__up.path.join(L.__up.backupDir, n)).mtimeMs; } catch (e) {} return { n, mt }; })
        .sort((a, b) => b.mt - a.mt);
      stamped.forEach((x, i) => { if (i >= 12 || x.mt < L.cutoff) L.delFile(x.n); });
      for (L.name of L.__up.fs.readdirSync(L.__up.backupDir)) {
        const ms = /^恢复前-(\d+)\.db$/.exec(L.name);
        if (ms) { if (+ms[1] < L.cutoff) L.delFile(L.name); continue; }
        const m = /^点石成金备份-(\d{4}-\d{2}-\d{2})(\.db|-图片)$/.exec(L.name);
        if (!m) continue;
        const t = new Date(m[1] + 'T00:00:00').getTime();
        if (t && t < L.cutoff) {
          try {
            if (m[2] === '.db') L.delFile(L.name);
            else { L.__up.fs.rmSync(L.__up.path.join(L.__up.backupDir, L.name), { recursive: true, force: true }); L.removed++; }
          } catch (e) {}
        }
      }
    } catch (e) {}
return {__r:1,v:(L.removed)}
}
function __fsd785(Lup,__this,__args,keepDays){var L={__up:Lup,__this:__this,__args:__args};L.keepDays=keepDays;var __hs=[__fsc786,__fsc787];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
async function __fsc792(L){
L.p2=(n => String(n).padStart(2, '0'));
L.now=(new Date());L.name=('');L.dest=('');
for (;;) { // 同毫秒并发/连点不覆盖上一份时间戳备份
          const stamp = L.p2(L.now.getHours()) + L.p2(L.now.getMinutes()) + L.p2(L.now.getSeconds()) +
            '-' + String(L.now.getMilliseconds()).padStart(3, '0');
          L.name = '点石成金备份-' + L.__up.__up.todayStr(L.now) + '-' + stamp + '.db';
          L.dest = L.__up.__up.path.join(L.__up.__up.backupDir, L.name);
          if (!L.__up.__up.fs.existsSync(L.dest)) break;
          try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2); } catch (e) {}
          L.now = new Date();
        }
L.daily=(L.__up.__up.path.join(L.__up.__up.backupDir, '点石成金备份-' + L.__up.__up.todayStr(L.now) + '.db'));
L.tmp=(L.dest + '.tmp-' + Date.now());
try { if (L.__up.__up.fs.existsSync(L.tmp)) L.__up.__up.fs.unlinkSync(L.tmp); } catch (e) {}
await L.__up.__up.ctx.db.backup(L.tmp);
}
async function __fsc793(L){
if (!L.__up.force) {
          const latest = L.__up.__up.listBackupFiles()[0];
          /* 审计189: 最新一份校验不过(无/坏 sidecar)不许按它跳过报成功, 必须真备一份 */
          if (latest && latest.bt && Date.now() - latest.bt < 50 * 60000 &&
              /^点石成金备份-/.test(latest.name) && L.__up.__up.validateDbFile(latest.file)) {
            // 跳过前真校验最新备份可用(校验和对但内容坏不算), 并补齐图片/身份同步
            try { L.__up.__up.fs.unlinkSync(L.tmp); } catch (e) {}
            const imgS = L.__up.__up.syncBackupImages(L.__up.__up.todayStr());
            let identityS = null;
            try { identityS = L.__up.__up.syncIdentityBackup(); }
            catch (e) { return {__r:1,v:({ ok: false, skipped: true, updated: false, file: latest.file,
              error: 'identity_backup_failed:' + String((e && e.message) || e) })} }
            return {__r:1,v:({ ok: true, skipped: true, updated: false, file: latest.file, removed: 0,
              images: imgS.images, identity: identityS })}
          }
        }
L.__up.__up.fs.renameSync(L.tmp, L.dest);
}
async function __fsc794(L){
try { L.__up.__up.encryptBackupFile(L.dest); } // Gemini: 新备份加密落盘
        catch (e) { try { L.__up.__up.fs.unlinkSync(L.dest); } catch (_) {}
          throw new Error('backup_encrypt_failed:' + String((e && e.message) || e)); }
try { L.__up.__up.writeBackupChecksum(L.dest); } // T800/审计189: 写失败删掉假备份并报错
        catch (e) { try { L.__up.__up.fs.unlinkSync(L.dest); } catch (_) {} throw e; }
try {
          L.__up.__up.fs.copyFileSync(L.dest, L.daily + '.tmp'); L.__up.__up.fs.renameSync(L.daily + '.tmp', L.daily);
          L.__up.__up.writeBackupChecksum(L.daily);
        } catch (e) {
          /* 当日副本/其校验写失败同样不报成功(时间戳副本已验证可用, 一并回报) */
          try { L.__up.__up.fs.unlinkSync(L.daily + '.tmp'); } catch (_) {}
          return {__r:1,v:({ ok: false, skipped: false, updated: true, file: L.dest, dailyFile: L.daily,
            error: 'daily_backup_failed:' + String((e && e.message) || e) })}
        }
L.__up.__up.ctx.lastBackup = new Date().toISOString();
L.__up.__up.ctx.db.prepare("INSERT INTO meta(k,v) VALUES('last_backup',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(L.__up.__up.ctx.lastBackup);
L.img=(L.__up.__up.syncBackupImages(L.__up.__up.todayStr()));
L.identity=(null);
}
async function __fsc795(L){
try { L.identity = L.__up.__up.syncIdentityBackup(); } catch (e) { L.identity = { error: String((e && e.message) || e) }; }
L.removed=(L.__up.__up.pruneBackups(L.__up.keepDays));
if (L.identity && L.identity.error) // 密钥没进身份备份=换机恢复不了, 不报成功
          return {__r:1,v:({ ok: false, skipped: false, updated: true, file: L.dest, dailyFile: L.daily, removed:L.removed,
            error: 'identity_backup_failed:' + L.identity.error })}
return {__r:1,v:({ ok: true, skipped: false, updated: true, file: L.dest, dailyFile: L.daily, removed:L.removed, imageDir: L.img.imageDir, images: L.img.images, imagesCopied: L.img.copied, imagesRejected: L.img.rejected, identity:L.identity })}
}
async function __fsc800(L){
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) })}
}
async function __fsc804(L){
L.__up.__up.ctx._backupPromise = null;
}
async function __fsc808(L){
try{var __fshs797=[__fsc792,__fsc793,__fsc794,__fsc795],__fso796=null;for(var __fsi798=0;__fsi798<__fshs797.length;__fsi798++){__fso796=await __fshs797[__fsi798](L);if(__fso796)break}if(__fso796){if(__fso796.__r)return __fso796;}}catch(__fse799){L.e=__fse799;var __fshs802=[__fsc800],__fso801=null;for(var __fsi803=0;__fsi803<__fshs802.length;__fsi803++){__fso801=await __fshs802[__fsi803](L);if(__fso801)break}if(__fso801){if(__fso801.__r)return __fso801;}}finally{var __fshs806=[__fsc804],__fso805=null;for(var __fsi807=0;__fsi807<__fshs806.length;__fsi807++){__fso805=await __fshs806[__fsi807](L);if(__fso805)break}if(__fso805){if(__fso805.__r)return __fso805;}}
}
async function __fsd791(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc808];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsp790(L){return (async ()=>__fsd791(L,L.__this,L.__args))}
function __fsp789(L){return (__fsp790(L)())}
async function __fsc809(L){
if (L.__up.ctx._backupPromise) return {__r:1,v:(L.__up.ctx._backupPromise)}
void((L.__up.ctx._backupPromise = __fsp789(L)));
return {__r:1,v:(L.__up.ctx._backupPromise)}
}
async function __fsd788(Lup,__this,__args,force,keepDays){var L={__up:Lup,__this:__this,__args:__args};L.force=force;L.keepDays=keepDays;var __hs=[__fsc809];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](L);if(__o&&__o.__r)return __o.v}}
async function __fsc811(L){
L.base=(L.__up.path.basename(String(L.nameOrFile || '')));
if (!L.__up.BACKUP_RE.test(L.base))
        return {__r:1,v:({ ok: false, error: 'backup_name_invalid' })}
L.src=(L.__up.path.join(L.__up.backupDir, L.base));
if (!L.__up.fs.existsSync(L.src)) return {__r:1,v:({ ok: false, error: 'backup_missing:' + L.base })}
if (!L.__up.backupChecksumOk(L.src)) return {__r:1,v:({ ok: false, error: 'backup_checksum_mismatch:' + L.base })}
if (!L.__up.validateDbFile(L.src)) return {__r:1,v:({ ok: false, error: 'backup_corrupt:' + L.base })}
L._rts=(Date.now());
do { L.safetyFile = L.__up.path.join(L.__up.backupDir, '恢复前-' + L._rts + '.db'); L._rts++; }
      while (L.__up.fs.existsSync(L.safetyFile) || L.safetyFile === L.src);
try { await L.__up.ctx.db.backup(L.safetyFile); L.__up.encryptBackupFile(L.safetyFile); L.__up.writeBackupChecksum(L.safetyFile); } catch (e) {
        /* 审计189: 安全备份本体/校验任一写失败中止恢复, 主库不动, 不留假安全备份 */
        try { L.__up.fs.unlinkSync(L.safetyFile); } catch (_) {}
        return {__r:1,v:({ ok: false, error: 'safety_backup_failed:' + String((e && e.message) || e) })}
      }
L.keepSafety=(L.safetyFile);
try { L.__up.ctx.db.close(); } catch (e) {}
L.__up.ctx.db = null;
L.tmp=(L.__up.dbPath + '.restore-tmp');
}
async function __fsc812(L){
try { if (L.__up.fs.existsSync(L.tmp)) L.__up.fs.unlinkSync(L.tmp); } catch (e) {}
L._dec3=(L.__up.decryptBackupToTemp(L.src));
try { L.__up.fs.copyFileSync(L._dec3.file, L.tmp); }
      finally { if (L._dec3.temp) try { L.__up.fs.unlinkSync(L._dec3.file); } catch (e) {} }
for (L.suf of ['-wal', '-shm']) try { if (L.__up.fs.existsSync(L.__up.dbPath + L.suf)) L.__up.fs.unlinkSync(L.__up.dbPath + L.suf); } catch (e) {}
L.__up.fs.renameSync(L.tmp, L.__up.dbPath);
L.replaced = true;
L.__up.open();
L.__up.prepareStmts();
L.__up.ctx.corruptBlock = false;
L.__up.ctx.recoveredFromBackup = L.src;
L.img=(L.__up.restoreBackupImages(L.src));
L.identity=(null);
try { L.identity = L.__up.restoreIdentityFiles(); } catch (e) { L.identity = { warning: String((e && e.message) || e) }; }
}
async function __fsc813(L){
return {__r:1,v:({ ok: true, file: L.src, safetyFile: L.keepSafety,
        images: L.img.images || 0, imagesCopied: L.img.copied || 0,
        imageError: L.img.ok ? '' : L.img.error, identity:L.identity,
        identityWarning: (L.identity && L.identity.warning) || '' })}
}
async function __fsc818(L){
if (L.__up.ctx.db) { try { L.__up.ctx.db.close(); } catch (_) {} L.__up.ctx.db = null; }
}
async function __fsc819(L){
if (L.replaced && L.safetyFile && L.__up.fs.existsSync(L.safetyFile)) {
          const bad = L.__up.dbPath + '.恢复失败-' + Date.now();
          try { if (L.__up.fs.existsSync(L.__up.dbPath)) L.__up.fs.renameSync(L.__up.dbPath, bad); } catch (_) {}
          for (L.suf of ['-wal', '-shm'])
            try { if (L.__up.fs.existsSync(L.__up.dbPath + L.suf)) L.__up.fs.unlinkSync(L.__up.dbPath + L.suf); } catch (_) {}
          const tmp2 = L.__up.dbPath + '.restore-tmp';
          const _decR = L.__up.decryptBackupToTemp(L.safetyFile);
          try { L.__up.fs.copyFileSync(_decR.file, tmp2); }
          finally { if (_decR.temp) try { L.__up.fs.unlinkSync(_decR.file); } catch (_) {} }
          L.__up.fs.renameSync(tmp2, L.__up.dbPath);
          L.__up.open(); L.__up.prepareStmts();
          L.rollback = ';已回滚到恢复前数据';
        } else if (!L.__up.ctx.db) { L.__up.open(); L.__up.prepareStmts(); }
}
async function __fsc824(L){
L.__up.ctx.corruptBlock = true;
L.rollback = ';回滚失败已禁止营业:' + String((L.e2 && L.e2.message) || L.e2);
}
async function __fsc828(L){
L.rollback=('');
try{var __fshs821=[__fsc818,__fsc819],__fso820=null;for(var __fsi822=0;__fsi822<__fshs821.length;__fsi822++){__fso820=await __fshs821[__fsi822](L);if(__fso820)break}if(__fso820){if(__fso820.__r)return __fso820;}}catch(__fse823){L.e2=__fse823;var __fshs826=[__fsc824],__fso825=null;for(var __fsi827=0;__fsi827<__fshs826.length;__fsi827++){__fso825=await __fshs826[__fsi827](L);if(__fso825)break}if(__fso825){if(__fso825.__r)return __fso825;}}
return {__r:1,v:({ ok: false, error: String((L.e && L.e.message) || L.e) + L.rollback, safetyFile:L.safetyFile })}
}
async function __fsc832(L){
L.safetyFile=('');L.replaced=(false);
try{var __fshs815=[__fsc811,__fsc812,__fsc813],__fso814=null;for(var __fsi816=0;__fsi816<__fshs815.length;__fsi816++){__fso814=await __fshs815[__fsi816](L);if(__fso814)break}if(__fso814){if(__fso814.__r)return __fso814;}}catch(__fse817){L.e=__fse817;var __fshs830=[__fsc828],__fso829=null;for(var __fsi831=0;__fsi831<__fshs830.length;__fsi831++){__fso829=await __fshs830[__fsi831](L);if(__fso829)break}if(__fso829){if(__fso829.__r)return __fso829;}}
}
async function __fsd810(Lup,__this,__args,nameOrFile){var L={__up:Lup,__this:__this,__args:__args};L.nameOrFile=nameOrFile;var __hs=[__fsc832];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc834(L){
L.size=(0);L.imgCount=(0);L.imgSize=(0);L.backups=([]);
try { L.size = L.__up.fs.statSync(L.__up.dbPath).size; } catch (e) {}
try {
      const r = L.__up.ctx.db.prepare('SELECT COUNT(*) c, COALESCE(SUM(size),0) s FROM images').get();
      L.imgCount = r.c; L.imgSize = r.s;
    } catch (e) {}
L.backupImages=([]);
try {
      const names = L.__up.fs.readdirSync(L.__up.backupDir);
      L.backups = names.filter(n => /^(点石成金备份-|恢复前-).*\.db$/.test(n))
        .sort((a, b) => { try { return L.__up.fs.statSync(L.__up.path.join(L.__up.backupDir, a)).mtimeMs - L.__up.fs.statSync(L.__up.path.join(L.__up.backupDir, b)).mtimeMs; } catch (e) { return a.localeCompare(b); } });
      L.backupImages = names.filter(n => /^点石成金备份-.*-图片$/.test(n)).sort();
    } catch (e) {}
L.backupHashes=({});
for (L.n of L.backups) {
      try {
        const sf = L.__up.path.join(L.__up.backupDir, L.n + '.sha256');
        L.backupHashes[L.n] = L.__up.fs.existsSync(sf)
          ? L.__up.fs.readFileSync(sf, 'utf8').trim().split(/\s+/)[0].toLowerCase() : null;
      } catch (e) { L.backupHashes[L.n] = null; }
    }
L.identity=({
      present: L.__up.ctx.IDENTITY_FILES.filter(n => L.__up.fs.existsSync(L.__up.path.join(L.__up.dataDir, n))),
      backedUp: L.__up.ctx.IDENTITY_FILES.filter(n => L.__up.fs.existsSync(L.__up.path.join(L.__up.identityBackupDir(), n))),
      excluded: L.__up.ctx.IDENTITY_EXCLUDED,
      note: '多机/打印身份文件随备份(身份文件-最新)，恢复只补缺失；支付密钥未备份换机需重配'
    });
L.orphans=(null);
try {
      L.orphans = {
        kdsItems: L.__up.ctx.db.prepare('SELECT COUNT(*) c FROM kds_local_items i WHERE NOT EXISTS (SELECT 1 FROM kds_local_orders o WHERE o.client_order_id=i.client_order_id)').get().c,
        quarantined: L.__up.ctx.db.prepare('SELECT COUNT(*) c FROM _quarantine').get().c
      };
    } catch (e) {}
L.missingImages=(0);
L.missingImageNames=([]);
}
function __fsc835(L){
try {
      const seenMissing = new Set();
      const checkName = name => {
        if (seenMissing.has(name)) return;
        if (!L.__up.fs.existsSync(L.__up.path.join(L.__up.imgDir, name))) {
          seenMissing.add(name); L.missingImages++;
          if (L.missingImageNames.length < 50) L.missingImageNames.push(name);
        }
      };
      for (L.r of L.__up.ctx.db.prepare('SELECT hash, ext FROM images').all())
        checkName(L.r.hash + '.' + L.r.ext);
      for (L.r of L.__up.ctx.db.prepare('SELECT json FROM state_fields').all())
        for (L.m of String(L.r.json).matchAll(/dscj-img:\/\/([a-f0-9]{64}\.(?:png|jpeg|gif|webp))/g))
          checkName(L.m[1]);
    } catch (e) {}
L.migrationWarnings=(null);L.preMigrationBackup=('');
try {
      const r = L.__up.ctx.db.prepare("SELECT v FROM meta WHERE k='migration_invalid_numeric'").get();
      if (r) L.migrationWarnings = JSON.parse(r.v);
      const r2 = L.__up.ctx.db.prepare("SELECT v FROM meta WHERE k='pre_migration_backup'").get();
      if (r2) L.preMigrationBackup = r2.v || '';
    } catch (e) {}
return {__r:1,v:({ ok: true, dbPath:L.__up.dbPath, imgDir:L.__up.imgDir, backupDir:L.__up.backupDir, size:L.size, imgCount:L.imgCount, imgSize:L.imgSize, backups:L.backups, backupImages:L.backupImages, backupHashes:L.backupHashes, identity:L.identity, orphans:L.orphans, missingImages:L.missingImages, missingImageNames:L.missingImageNames, lastBackup: L.__up.ctx.lastBackup, recoveredFromCorrupt: L.__up.ctx.recoveredFromCorrupt, recoveredFromBackup: L.__up.ctx.recoveredFromBackup, corruptBlock: L.__up.ctx.corruptBlock, schemaVersion: L.__up.SCHEMA_VERSION, migrationWarnings:L.migrationWarnings, preMigrationBackup:L.preMigrationBackup })}
}
function __fsd833(Lup,__this,__args){var L={__up:Lup,__this:__this,__args:__args};var __hs=[__fsc834,__fsc835];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc836(L){
L.backupImageDir=function backupImageDir(dateStr) { return L.path.join(L.backupDir, '点石成金备份-' + dateStr + '-图片'); };
L.imageHashOk=function imageHashOk(file, name) {
    try { return L.sha256(L.fs.readFileSync(file)) === name.slice(0, 64); } catch (e) { return false; }
  };
L.imageStructOk=function imageStructOk(file, name) {
    try { return L.imgMagicOk(L.fs.readFileSync(file), name.slice(65)); } catch (e) { return false; }
  };
L.syncBackupImages=function syncBackupImages(dateStr) {
    const destDir = L.backupImageDir(dateStr);
    L.fs.mkdirSync(destDir, { recursive: true });
    let images = 0, copied = 0, bytes = 0, rejected = 0;
    for (L.name of L.fs.readdirSync(L.imgDir)) {
      if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(L.name)) continue;
      const src = L.path.join(L.imgDir, L.name), dst = L.path.join(destDir, L.name);
      if (!L.imageHashOk(src, L.name) || !L.imageStructOk(src, L.name)) { rejected++; continue; } // 源图已损坏/被篡改/非真图不进备份
      const srcSize = L.fs.statSync(src).size;
      images++; bytes += srcSize;
      if (!L.fs.existsSync(dst) || !L.imageHashOk(dst, L.name)) {
        L.fs.copyFileSync(src, dst + '.tmp'); L.fs.renameSync(dst + '.tmp', dst); copied++;
      }
    }
    return { imageDir: destDir, images, copied, bytes, rejected };
  };
L.restoreBackupImages=function restoreBackupImages(src){return __fsd774(L,this,arguments,src)};
}
function __fsc837(L){
L.syncIdentityBackup=function syncIdentityBackup() {
    const dir = L.identityBackupDir();
    L.fs.mkdirSync(dir, { recursive: true });
    const files = {};
    for (L.name of L.ctx.IDENTITY_FILES) {
      const src = L.path.join(L.dataDir, L.name), dst = L.path.join(dir, L.name);
      if (L.fs.existsSync(src)) {
        L.fs.copyFileSync(src, dst + '.tmp'); L.fs.renameSync(dst + '.tmp', dst);
        if (L.name === '.dscj-backup-key') try { L.fs.chmodSync(dst, 0o600); } catch (e) {}
        files[L.name] = L.sha256(L.fs.readFileSync(dst));
      } else { try { L.fs.unlinkSync(dst); } catch (e) {} }
    }
    const manifest = { at: new Date().toISOString(), files, excluded: L.ctx.IDENTITY_EXCLUDED,
      note: '含多机/打印令牌，只限本机保存不要外发；pay-channel.json支付密钥与remember-login.enc未备份，换机需重新配置' };
    L.fs.writeFileSync(L.path.join(dir, 'manifest.json.tmp'), JSON.stringify(manifest, null, 1), 'utf8');
    L.fs.renameSync(L.path.join(dir, 'manifest.json.tmp'), L.path.join(dir, 'manifest.json'));
    return { dir, files: Object.keys(files), excluded: L.ctx.IDENTITY_EXCLUDED };
  };
}
function __fsc838(L){
L.restoreIdentityFiles=function restoreIdentityFiles() {
    const dir = L.identityBackupDir();
    const out = { restored: [], skippedExisting: [], rejected: [], excluded: L.ctx.IDENTITY_EXCLUDED, warning: '' };
    let manifest = null;
    try { manifest = JSON.parse(L.fs.readFileSync(L.path.join(dir, 'manifest.json'), 'utf8')); } catch (e) {}
    if (!manifest || !manifest.files) {
      out.warning = '备份内无本机身份文件，换机恢复后多机/打印需重新配对';
      return out;
    }
    for (L.name of L.ctx.IDENTITY_FILES) {
      if (!manifest.files[L.name]) continue;
      const src = L.path.join(dir, L.name), dst = L.path.join(L.dataDir, L.name);
      if (L.fs.existsSync(dst)) { out.skippedExisting.push(L.name); continue; }
      if (!L.fs.existsSync(src) || L.sha256(L.fs.readFileSync(src)) !== manifest.files[L.name]) {
        out.rejected.push(L.name); continue;
      }
      L.fs.copyFileSync(src, dst + '.tmp'); L.fs.renameSync(dst + '.tmp', dst);
      if (L.name === '.dscj-backup-key') try { L.fs.chmodSync(dst, 0o600); } catch (e) {}
      out.restored.push(L.name);
    }
    if (out.rejected.length)
      out.warning = '身份文件校验失败未恢复(' + out.rejected.join(',') + ')，多机/打印需重新配对';
    return out;
  };
L.pruneBackups=function pruneBackups(keepDays){return __fsd785(L,this,arguments,keepDays)};
L.backupNow=async function backupNow(force,keepDays){return __fsd788(L,this,arguments,force,keepDays)};
L.restoreBackup=async function restoreBackup(nameOrFile){return __fsd810(L,this,arguments,nameOrFile)};
}
function __fsc839(L){
L.imageData=function imageData(name) {
    try {
      const f = L.imageFile(String(name || '').replace(/^dscj-img:\/\//, ''));
      if (!f) return null;
      const ext = L.path.extname(f).slice(1).toLowerCase();
      const mime = ext === 'jpeg' ? 'image/jpeg' : 'image/' + ext;
      return 'data:' + mime + ';base64,' + L.fs.readFileSync(f).toString('base64');
    } catch (e) { return null; }
  };
L.info=function info(){return __fsd833(L,this,arguments)};
L.imageFile=function imageFile(name) {
    if (!/^[a-f0-9]{64}\.(png|jpeg|gif|webp)$/.test(name || '')) return null;
    const f = L.path.join(L.imgDir, name);
    return L.fs.existsSync(f) ? f : null;
  };
}
function __fsc840(L){
({BACKUP_RE:L.BACKUP_RE,SCHEMA_VERSION:L.SCHEMA_VERSION,backupDir:L.backupDir,dataDir:L.dataDir,dbPath:L.dbPath,fs:L.fs,imgDir:L.imgDir,imgMagicOk:L.imgMagicOk,path:L.path,sha256:L.sha256,todayStr:L.todayStr}=(L.ctx));
L.backupChecksumOk=((...a) => L.ctx.backupChecksumOk(...a));
L.decryptBackupToTemp=((...a) => L.ctx.decryptBackupToTemp(...a));
L.encryptBackupFile=((...a) => L.ctx.encryptBackupFile(...a));
L.identityBackupDir=((...a) => L.ctx.identityBackupDir(...a));
L.listBackupFiles=((...a) => L.ctx.listBackupFiles(...a));
L.open=((...a) => L.ctx.open(...a));
L.prepareStmts=((...a) => L.ctx.prepareStmts(...a));
L.validateDbFile=((...a) => L.ctx.validateDbFile(...a));
L.writeBackupChecksum=((...a) => L.ctx.writeBackupChecksum(...a));
if (L.ctx._pendingRestoreImages) {
    try { L.restoreBackupImages(L.ctx._pendingRestoreImages); } catch (e) {}
    try { L.restoreIdentityFiles(); } catch (e) {} // T619 换机自动恢复补本机身份(只补缺失)
    L.ctx._pendingRestoreImages = '';
  }
L.ctx._backupPromise = null;
Object.assign(L.ctx, { backupImageDir:L.backupImageDir, imageHashOk:L.imageHashOk, imageStructOk:L.imageStructOk, syncBackupImages:L.syncBackupImages, restoreBackupImages:L.restoreBackupImages, syncIdentityBackup:L.syncIdentityBackup, restoreIdentityFiles:L.restoreIdentityFiles, pruneBackups:L.pruneBackups, backupNow:L.backupNow, restoreBackup:L.restoreBackup, imageData:L.imageData, info:L.info, imageFile:L.imageFile });
L.backupImageDir = function (...a) { return L.ctx.backupImageDir(...a); };
L.imageHashOk = function (...a) { return L.ctx.imageHashOk(...a); };
L.imageStructOk = function (...a) { return L.ctx.imageStructOk(...a); };
L.syncBackupImages = function (...a) { return L.ctx.syncBackupImages(...a); };
L.restoreBackupImages = function (...a) { return L.ctx.restoreBackupImages(...a); };
L.syncIdentityBackup = function (...a) { return L.ctx.syncIdentityBackup(...a); };
L.restoreIdentityFiles = function (...a) { return L.ctx.restoreIdentityFiles(...a); };
L.pruneBackups = function (...a) { return L.ctx.pruneBackups(...a); };
L.backupNow = function (...a) { return L.ctx.backupNow(...a); };
L.restoreBackup = function (...a) { return L.ctx.restoreBackup(...a); };
L.imageData = function (...a) { return L.ctx.imageData(...a); };
L.info = function (...a) { return L.ctx.info(...a); };
L.imageFile = function (...a) { return L.ctx.imageFile(...a); };
}
module.exports = function register(ctx){var L={__this:this,__args:arguments};L.ctx=ctx;var __hs=[__fsc836,__fsc837,__fsc838,__fsc839,__fsc840];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}};
