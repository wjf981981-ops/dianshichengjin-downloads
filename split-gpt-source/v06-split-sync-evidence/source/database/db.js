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
const { IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr } = require('./shared/image-validate');

/* split-deep 入口: createDb 建共享 ctx, 模块按原 db.js 行序注册,
   顶层执行顺序 (开库/预编译/待恢复图片) 与原版一致。 */
function __fsc841(L){
L.dataDir=(L.opts.dataDir);
L.Database=(L.opts.Database);
L.dbPath=(path.join(L.dataDir, '点石成金.db'));
L.imgDir=(path.join(L.dataDir, '图片'));
L.backupDir=(path.join(L.dataDir, '备份'));
L.ctx=({ fs, path, crypto, zlib, dataDir:L.dataDir, Database:L.Database, dbPath:L.dbPath, imgDir:L.imgDir, backupDir:L.backupDir,
    IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr,
    db: null, lastBackup: '', recoveredFromCorrupt: '', recoveredFromBackup: '',
    corruptBlock: false, _bigRowCache: {}, SCHEMA_VERSION: 2,
    BACKUP_RE: /^(点石成金备份-\d{4}-\d{2}-\d{2}(?:-\d{6}(?:-\d{3})?)?|恢复前-\d+)\.db$/ });
try {
    for (L.n of fs.readdirSync(L.dataDir)) {
      if (/^\.(dec|validate)-.*\.db(-wal|-shm)?$/.test(L.n) || L.n === '点石成金.db.restore-tmp') {
        const f = path.join(L.dataDir, L.n);
        try { if (fs.statSync(f).isFile()) fs.unlinkSync(f); } catch (e) {}
      }
    }
  } catch (e) {}
require('./backup/backup-files.js')(L.ctx);
require('./migrations/migrate-constraints.js')(L.ctx);
require('./schema/schema-open.js')(L.ctx);
if (L.ctx.openResult && L.ctx.openResult.ok === false) return {__r:1,v:L.ctx.openResult}; // V06: schema_too_new not swallowed
require('./repositories/images-big.js')(L.ctx);
require('./transactions/state-save.js')(L.ctx);
require('./backup/backup-restore.js')(L.ctx);
require('./repositories/kds.js')(L.ctx);
require('./repositories/waiter.js')(L.ctx);
require('./repositories/multi-machine.js')(L.ctx);
require('./transactions/busy-close')(L.ctx);
L._raw=({});
for (const n of ["save","mmApply","kdsSetState","kdsItemStatus","kdsUrge","kdsPollEvents","kdsPeekEvents","kdsClaimEvents","kdsAckEvents","kdsReleaseEvents","nonceConsume","nonceStore","nonceTake","kdsAddEvent","kdsApproveDevice","kdsRejectDevice","kdsRevokeDeviceToken","kdsUpsertEmployees","kdsSetMeta","waiterSetSnapshot","waiterAddOrder","waiterOpAdd","waiterPayCreate","waiterPayMarkPaid","bigDeleteMember","archiveOld"]) {
    L._raw[n] = L.ctx[n];
    L.ctx[n] = function () { const a = arguments; return L.ctx.busyRetry(() => L._raw[n].apply(null, a)); };
  }
return {__r:1,v:({ ok: true, dbPath:L.dbPath, imgDir:L.imgDir, backupDir:L.backupDir,
    recoveredFromCorrupt: L.ctx.recoveredFromCorrupt, recoveredFromBackup: L.ctx.recoveredFromBackup,
    load: L.ctx.load, save: L.ctx.save, saveFields: L.ctx.saveFields, saveRows: L.ctx.saveRows,
    getField: L.ctx.getField, info: L.ctx.info, backupNow: L.ctx.backupNow, restoreBackup: L.ctx.restoreBackup,
    pruneBackups: L.ctx.pruneBackups, restoreBackupImages: L.ctx.restoreBackupImages,
    imageFile: L.ctx.imageFile, imageData: L.ctx.imageData, cleanupOrphanImages: L.ctx.cleanupOrphanImages,
    close: L.ctx.close, bigStats: L.ctx.bigStats, bigSearch: L.ctx.bigSearch, bigPage: L.ctx.bigPage,
    bigDeleteMember: L.ctx.bigDeleteMember, archiveOld: L.ctx.archiveOld,
    shardBackup: L.ctx.shardBackup, shardRestore: L.ctx.shardRestore, indexBig: L.ctx.indexBig,
    kds: L.ctx.kds, kdsSetState: L.ctx.kdsSetState, kdsGetOrders: L.ctx.kdsGetOrders,
    kdsGetHistory: L.ctx.kdsGetHistory, kdsItemStatus: L.ctx.kdsItemStatus, kdsUrge: L.ctx.kdsUrge,
    kdsPollEvents: L.ctx.kdsPollEvents, kdsPeekEvents: L.ctx.kdsPeekEvents,
    kdsClaimEvents: L.ctx.kdsClaimEvents, kdsAckEvents: L.ctx.kdsAckEvents,
    kdsReleaseEvents: L.ctx.kdsReleaseEvents, nonceConsume: L.ctx.nonceConsume,
    nonceStore: L.ctx.nonceStore, nonceTake: L.ctx.nonceTake, kdsAddEvent: L.ctx.kdsAddEvent,
    kdsApproveDevice: L.ctx.kdsApproveDevice, kdsRejectDevice: L.ctx.kdsRejectDevice,
    kdsRevokeDeviceToken: L.ctx.kdsRevokeDeviceToken, kdsGetDevice: L.ctx.kdsGetDevice,
    kdsGetItem: L.ctx.kdsGetItem, kdsListDevices: L.ctx.kdsListDevices,
    kdsDeviceByToken: L.ctx.kdsDeviceByToken, kdsUpsertEmployees: L.ctx.kdsUpsertEmployees,
    kdsGetEmployee: L.ctx.kdsGetEmployee, kdsGetMeta: L.ctx.kdsGetMeta, kdsSetMeta: L.ctx.kdsSetMeta,
    kdsInfo: L.ctx.kdsInfo, waiterSetSnapshot: L.ctx.waiterSetSnapshot,
    waiterGetSnapshot: L.ctx.waiterGetSnapshot, waiterAddOrder: L.ctx.waiterAddOrder,
    waiterOpAdd: L.ctx.waiterOpAdd, waiterOpStatus: L.ctx.waiterOpStatus,
    waiterPayCreate: L.ctx.waiterPayCreate, waiterPayGet: L.ctx.waiterPayGet,
    waiterPayMarkPaid: L.ctx.waiterPayMarkPaid, pruneEventTables: L.ctx.pruneEventTables,
    mmEnsureConfig: L.ctx.mmEnsureConfig, mmSetPairing: L.ctx.mmSetPairing, mmPair: L.ctx.mmPair,
    mmAuth: L.ctx.mmAuth, mmRevoke: L.ctx.mmRevoke, mmRotateToken: L.ctx.mmRotateToken,
    mmDeviceValid: L.ctx.mmDeviceValid, mmHashes: L.ctx.mmHashes, mmGetFields: L.ctx.mmGetFields,
    mmApply: L.ctx.mmApply, mmCrossMemberQuery: L.ctx.mmCrossMemberQuery,
    mmCrossMemberRedeem: L.ctx.mmCrossMemberRedeem,
    mmCrossInventorySummary: L.ctx.mmCrossInventorySummary,
    mmCrossInventoryTransfer: L.ctx.mmCrossInventoryTransfer,
    MM_EXCLUDE: L.ctx.MM_EXCLUDE, MM_ALLOW: L.ctx.MM_ALLOW, MM_HOST_ONLY: L.ctx.MM_HOST_ONLY,
    MM_BOSS_ONLY: L.ctx.MM_BOSS_ONLY, SCHEMA_VERSION: L.ctx.SCHEMA_VERSION })}
}
function createDb(opts){var L={__this:this,__args:arguments};L.opts=opts;var __hs=[__fsc841];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}

module.exports = { createDb, todayStr };
