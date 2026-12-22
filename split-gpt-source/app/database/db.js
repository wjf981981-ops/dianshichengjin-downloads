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
function createDb(opts) {
  const dataDir = opts.dataDir;
  const Database = opts.Database; // 注入以便测试; 主进程传 require('better-sqlite3')
  const dbPath = path.join(dataDir, '点石成金.db');
  const imgDir = path.join(dataDir, '图片');
  const backupDir = path.join(dataDir, '备份');
  const ctx = { fs, path, crypto, zlib, dataDir, Database, dbPath, imgDir, backupDir,
    IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr,
    db: null, lastBackup: '', recoveredFromCorrupt: '', recoveredFromBackup: '',
    corruptBlock: false, _bigRowCache: {}, SCHEMA_VERSION: 2,
    BACKUP_RE: /^(点石成金备份-\d{4}-\d{2}-\d{2}(?:-\d{6}(?:-\d{3})?)?|恢复前-\d+)\.db$/ };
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
require('./backup/backup-files.js')(ctx);
require('./migrations/migrate-constraints.js')(ctx);
require('./schema/schema-open.js')(ctx);
  if (ctx.openResult && ctx.openResult.ok === false) return ctx.openResult;
require('./repositories/images-big.js')(ctx);
require('./transactions/state-save.js')(ctx);
require('./backup/backup-restore.js')(ctx);
require('./repositories/kds.js')(ctx);
require('./repositories/waiter.js')(ctx);
require('./repositories/multi-machine.js')(ctx);
require('./transactions/busy-close')(ctx);
  /* 原 3969-3995: 写操作 busyRetry 包装 (锁失败整单重试) */
  const _raw = {};
  for (const n of ["save","mmApply","kdsSetState","kdsItemStatus","kdsUrge","kdsPollEvents","kdsPeekEvents","kdsClaimEvents","kdsAckEvents","kdsReleaseEvents","nonceConsume","nonceStore","nonceTake","kdsAddEvent","kdsApproveDevice","kdsRejectDevice","kdsRevokeDeviceToken","kdsUpsertEmployees","kdsSetMeta","waiterSetSnapshot","waiterAddOrder","waiterOpAdd","waiterPayCreate","waiterPayMarkPaid","bigDeleteMember","archiveOld"]) {
    _raw[n] = ctx[n];
    ctx[n] = function () { const a = arguments; return ctx.busyRetry(() => _raw[n].apply(null, a)); };
  }
  return { ok: true, dbPath, imgDir, backupDir,
    recoveredFromCorrupt: ctx.recoveredFromCorrupt, recoveredFromBackup: ctx.recoveredFromBackup,
    load: ctx.load, save: ctx.save, saveFields: ctx.saveFields, saveRows: ctx.saveRows,
    getField: ctx.getField, info: ctx.info, backupNow: ctx.backupNow, restoreBackup: ctx.restoreBackup,
    pruneBackups: ctx.pruneBackups, restoreBackupImages: ctx.restoreBackupImages,
    imageFile: ctx.imageFile, imageData: ctx.imageData, cleanupOrphanImages: ctx.cleanupOrphanImages,
    close: ctx.close, bigStats: ctx.bigStats, bigSearch: ctx.bigSearch, bigPage: ctx.bigPage,
    bigDeleteMember: ctx.bigDeleteMember, archiveOld: ctx.archiveOld,
    shardBackup: ctx.shardBackup, shardRestore: ctx.shardRestore, indexBig: ctx.indexBig,
    kds: ctx.kds, kdsSetState: ctx.kdsSetState, kdsGetOrders: ctx.kdsGetOrders,
    kdsGetHistory: ctx.kdsGetHistory, kdsItemStatus: ctx.kdsItemStatus, kdsUrge: ctx.kdsUrge,
    kdsPollEvents: ctx.kdsPollEvents, kdsPeekEvents: ctx.kdsPeekEvents,
    kdsClaimEvents: ctx.kdsClaimEvents, kdsAckEvents: ctx.kdsAckEvents,
    kdsReleaseEvents: ctx.kdsReleaseEvents, nonceConsume: ctx.nonceConsume,
    nonceStore: ctx.nonceStore, nonceTake: ctx.nonceTake, kdsAddEvent: ctx.kdsAddEvent,
    kdsApproveDevice: ctx.kdsApproveDevice, kdsRejectDevice: ctx.kdsRejectDevice,
    kdsRevokeDeviceToken: ctx.kdsRevokeDeviceToken, kdsGetDevice: ctx.kdsGetDevice,
    kdsGetItem: ctx.kdsGetItem, kdsListDevices: ctx.kdsListDevices,
    kdsDeviceByToken: ctx.kdsDeviceByToken, kdsUpsertEmployees: ctx.kdsUpsertEmployees,
    kdsGetEmployee: ctx.kdsGetEmployee, kdsGetMeta: ctx.kdsGetMeta, kdsSetMeta: ctx.kdsSetMeta,
    kdsInfo: ctx.kdsInfo, waiterSetSnapshot: ctx.waiterSetSnapshot,
    waiterGetSnapshot: ctx.waiterGetSnapshot, waiterAddOrder: ctx.waiterAddOrder,
    waiterOpAdd: ctx.waiterOpAdd, waiterOpStatus: ctx.waiterOpStatus,
    waiterPayCreate: ctx.waiterPayCreate, waiterPayGet: ctx.waiterPayGet,
    waiterPayMarkPaid: ctx.waiterPayMarkPaid, pruneEventTables: ctx.pruneEventTables,
    mmEnsureConfig: ctx.mmEnsureConfig, mmSetPairing: ctx.mmSetPairing, mmPair: ctx.mmPair,
    mmAuth: ctx.mmAuth, mmRevoke: ctx.mmRevoke, mmRotateToken: ctx.mmRotateToken,
    mmDeviceValid: ctx.mmDeviceValid, mmHashes: ctx.mmHashes, mmGetFields: ctx.mmGetFields,
    mmApply: ctx.mmApply, mmCrossMemberQuery: ctx.mmCrossMemberQuery,
    mmCrossMemberRedeem: ctx.mmCrossMemberRedeem,
    mmCrossInventorySummary: ctx.mmCrossInventorySummary,
    mmCrossInventoryTransfer: ctx.mmCrossInventoryTransfer,
    MM_EXCLUDE: ctx.MM_EXCLUDE, MM_ALLOW: ctx.MM_ALLOW, MM_HOST_ONLY: ctx.MM_HOST_ONLY,
    MM_BOSS_ONLY: ctx.MM_BOSS_ONLY, SCHEMA_VERSION: ctx.SCHEMA_VERSION };
}

module.exports = { createDb, todayStr };
