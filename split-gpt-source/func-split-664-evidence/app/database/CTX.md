# ctx 字段清单 / 依赖矩阵 (audit-fail-fix/database)

生成方式: 静态正则扫描本目录全部 .js (`ctx.X` 读/写、`const{...}=ctx` 解构、
`const f=(...a)=>ctx.f(...a)` 转发、`Object.assign(ctx,{...})` 导出)。
局限: 动态 `ctx[n]` 仅 db.js busyRetry 包装一处(见下); 字符串/注释中的 ctx.X 可能误计,
故本表是耦合清单而非运行时证明。函数体逐字未改, 字段集合与拆分前一致(见 REPORT 等价探针)。

## 注册顺序 (db.js, 与 split-deep 相同)

backup/backup-files -> schema/schema-open(内含 migrations/migrate-constraints, 原位注册)
-> repositories/images-big -> transactions/state-save -> backup/backup-restore
-> repositories/kds -> repositories/waiter -> repositories/multi-machine
(聚合: mm-sync-core -> mm-sync-apply -> mm-cross-member -> mm-cross-inventory)
-> transactions/busy-close -> db.js busyRetry 包装 26 个写操作。

注意时序耦合: schema-open 注册期即执行开库块(open())与 prepareStmts(),
故 migrateConstraints/createTriggers 必须在该执行前已注册(本次在原位 require, 满足);
images-big/state-save 等后注册模块的函数只能被运行时调用, 不能在 schema 注册期调用。
kds.js 转发 waiter 的 pruneEventTables/waiterSetSnapshot、waiter 转发 kds 的
kdsParse/kdsMarkItemUrged: 双向转发靠调用时才解析 ctx, 注册期不调用故不循环。

## 模块依赖矩阵

| 模块 | 行 | 解构注入 | 转发入(ctx函数) | 写 ctx 字段 | 导出函数数 |
|---|---|---|---|---|---|
| backup/backup-files.js | 244 | BACKUP_RE, Database, SCHEMA_VERSION, backupDir, crypto, dataDir, dbPath, fs, path, sha256 | - | ENC_MAGIC, IDENTITY_EXCLUDED, IDENTITY_FILES, _pendingRestoreImages, _preMigrationBackup, recoveredFromBackup | 13 |
| backup/backup-restore.js | 391 | BACKUP_RE, SCHEMA_VERSION, backupDir, dataDir, dbPath, fs, imgDir, imgMagicOk, path, sha256, todayStr | backupChecksumOk, decryptBackupToTemp, encryptBackupFile, identityBackupDir, listBackupFiles, open, prepareStmts, validateDbFile, writeBackupChecksum | _backupPromise, _pendingRestoreImages, corruptBlock, db, lastBackup, recoveredFromBackup | 13 |
| db.js | 88 | - | - | - | 0 |
| migrations/migrate-constraints.js | 132 | path | - | - | 3 |
| repositories/images-big.js | 623 | IMG_MAX_BYTES, IMG_MIN, IMG_RE, fs, imgDir, imgMagicOk, path, sha256 | ensureSentinel, writeTx | BIG_CACHE, BIG_FIELDS, BIG_LIMIT, FIELD_ARRAY, FIELD_OBJECT, FIELD_OBJ_ELEMS, IMG_KEY_RE, MM_SECRET_KEYS, _bigRowCache, _imgRejected | 28 |
| repositories/kds.js | 709 | crypto, dbPath, sha256 | pruneEventTables, waiterSetSnapshot, writeTx | KDS_ITEM_STATUSES, KDS_ORDER_STATUSES, KDS_RANK, _evSincePrune | 37 |
| repositories/mm-cross-inventory.js | 210 | - | mmFieldVal, mmSetField, mmCrossParseNonNeg, writeTx | mmR3 | 5 |
| repositories/mm-cross-member.js | 196 | sha256 | mmFieldVal, mmSetField, mmBumpRev, bigFieldActive, deletedMembers, ensureSentinel, writeTx | _bigRowCache | 6 |
| repositories/mm-sync-apply.js | 260 | sha256 | mmFieldVal, applyDeletedMembers, bigFieldActive, dedupeBillsArr, extractImages, indexBig, mmPreserveSecrets, scrubSecrets, validateBigArrays, validateFieldTypes, writeTx | _bigRowCache | 8 |
| repositories/mm-sync-core.js | 250 | crypto, sha256 | writeTx | MM_ALLOW, MM_BOSS_ONLY, MM_EXCLUDE, MM_HOST_ONLY, MM_PAIR_DECAY_MS, MM_PAIR_LOCK_MS, MM_PAIR_MAX_FAIL, MM_STORE_KEYS, MM_TOKEN_TTL_MS, _pairCodeExpiresAt, _pairCodePlain | 16 |
| repositories/multi-machine.js | 11 | - | - | - | 0 |
| repositories/waiter.js | 282 | - | kdsMarkItemUrged, kdsParse, writeTx | KDS_UNREAD_CAP, KDS_UNREAD_MAX_AGE_DAYS, _evSincePrune, _lastPruneAt, kds | 11 |
| schema/schema-open.js | 247 | Database, SCHEMA_VERSION, backupDir, dataDir, dbPath, fs, imgDir, path, sha256 | listBackupFiles, preMigrationBackupIfNeeded, restoreLatestBackupToMain, validateDbFile, migrateConstraints | INDEX_DDL, NUMCHK, TABLE_DDL, _bigRowCache, _txDepth, corruptBlock, db, delField, lastBackup, qFields, qHashes, qKv, qMeta, recoveredFromCorrupt, upField, upImg, upKv, upMeta | 4 |
| shared/image-validate.js | 46 | - | - | - | 0 |
| transactions/busy-close.js | 17 | - | - | db | 2 |
| transactions/state-save.js | 639 | SCHEMA_VERSION, backupDir, fs, path, sha256, zlib | applyDeletedMembers, archiveCutoff, bigCount, bigMemberId, bucketOf, decryptBackupToTemp, dedupeBillsArr, deletedMembers, encryptBackupFile, ensureSentinel, extractImages, indexBig, isEncryptedBackup, rowTs, scrubLogsInState, validateBigArrays, validateFieldTypes, writeBackupChecksum, writeTx | _bigRowCache, _imgRejected, corruptBlock | 7 |

## ctx 字段清单 (提供方 -> 消费方)

共 224 个字段名被提及; 其中 db.js 注入/初值 23 个: fs, path, crypto, zlib, dataDir, Database, dbPath, imgDir, backupDir, IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr, db, lastBackup, recoveredFromCorrupt, recoveredFromBackup, corruptBlock, _bigRowCache, SCHEMA_VERSION, BACKUP_RE。

| 字段 | 提供方 | 消费方(文件数) |
|---|---|---|
| BACKUP_RE | db.js (注入/初值) | 2: backup/backup-files.js, backup/backup-restore.js |
| BIG_CACHE | repositories/images-big.js (write) | 3: repositories/images-big.js, repositories/mm-sync-apply.js, transactions/state-save.js |
| BIG_FIELDS | repositories/images-big.js (write) | 3: repositories/images-big.js, repositories/mm-sync-apply.js, transactions/state-save.js |
| BIG_LIMIT | repositories/images-big.js (write) | 2: repositories/images-big.js, transactions/state-save.js |
| Database | db.js (注入/初值) | 2: backup/backup-files.js, schema/schema-open.js |
| ENC_MAGIC | backup/backup-files.js (write) | 1: backup/backup-files.js |
| FIELD_ARRAY | repositories/images-big.js (write) | 1: repositories/images-big.js |
| FIELD_OBJECT | repositories/images-big.js (write) | 1: repositories/images-big.js |
| FIELD_OBJ_ELEMS | repositories/images-big.js (write) | 1: repositories/images-big.js |
| IDENTITY_EXCLUDED | backup/backup-files.js (write) | 2: backup/backup-files.js, backup/backup-restore.js |
| IDENTITY_FILES | backup/backup-files.js (write) | 2: backup/backup-files.js, backup/backup-restore.js |
| IMG_KEY_RE | repositories/images-big.js (write) | 1: repositories/images-big.js |
| IMG_MAX_BYTES | db.js (注入/初值) | 1: repositories/images-big.js |
| IMG_MIN | db.js (注入/初值) | 1: repositories/images-big.js |
| IMG_RE | db.js (注入/初值) | 1: repositories/images-big.js |
| INDEX_DDL | schema/schema-open.js (write) | 2: migrations/migrate-constraints.js, schema/schema-open.js |
| KDS_ITEM_STATUSES | repositories/kds.js (write) | 2: repositories/kds.js, repositories/waiter.js |
| KDS_ORDER_STATUSES | repositories/kds.js (write) | 1: repositories/kds.js |
| KDS_RANK | repositories/kds.js (write) | 1: repositories/kds.js |
| KDS_UNREAD_CAP | repositories/waiter.js (write) | 2: repositories/kds.js, repositories/waiter.js |
| KDS_UNREAD_MAX_AGE_DAYS | repositories/waiter.js (write) | 1: repositories/waiter.js |
| MM_ALLOW | repositories/mm-sync-core.js (write) | 2: repositories/mm-sync-apply.js, repositories/mm-sync-core.js |
| MM_BOSS_ONLY | repositories/mm-sync-core.js (write) | 2: repositories/mm-sync-apply.js, repositories/mm-sync-core.js |
| MM_EXCLUDE | repositories/mm-sync-core.js (write) | 2: repositories/mm-sync-apply.js, repositories/mm-sync-core.js |
| MM_HOST_ONLY | repositories/mm-sync-core.js (write) | 2: repositories/mm-sync-apply.js, repositories/mm-sync-core.js |
| MM_PAIR_DECAY_MS | repositories/mm-sync-core.js (write) | 1: repositories/mm-sync-core.js |
| MM_PAIR_LOCK_MS | repositories/mm-sync-core.js (write) | 1: repositories/mm-sync-core.js |
| MM_PAIR_MAX_FAIL | repositories/mm-sync-core.js (write) | 1: repositories/mm-sync-core.js |
| MM_SECRET_KEYS | repositories/images-big.js (write) | 1: repositories/images-big.js |
| MM_STORE_KEYS | repositories/mm-sync-core.js (write) | 3: repositories/mm-cross-inventory.js, repositories/mm-cross-member.js, repositories/mm-sync-core.js |
| MM_TOKEN_TTL_MS | repositories/mm-sync-core.js (write) | 1: repositories/mm-sync-core.js |
| NUMCHK | schema/schema-open.js (write) | 1: schema/schema-open.js |
| SCHEMA_VERSION | db.js (注入/初值) | 4: backup/backup-files.js, backup/backup-restore.js, schema/schema-open.js, transactions/state-save.js |
| TABLE_DDL | schema/schema-open.js (write) | 2: migrations/migrate-constraints.js, schema/schema-open.js |
| _backupPromise | backup/backup-restore.js (write) | 1: backup/backup-restore.js |
| _bigRowCache | db.js (注入/初值); repositories/images-big.js (write); repositories/mm-cross-member.js (write); repositories/mm-sync-apply.js (write); schema/schema-open.js (write); transactions/state-save.js (write) | 5: repositories/images-big.js, repositories/mm-cross-member.js, repositories/mm-sync-apply.js, schema/schema-open.js, transactions/state-save.js |
| _evSincePrune | repositories/kds.js (write); repositories/waiter.js (write) | 2: repositories/kds.js, repositories/waiter.js |
| _imgRejected | repositories/images-big.js (write); transactions/state-save.js (write) | 2: repositories/images-big.js, transactions/state-save.js |
| _lastPruneAt | repositories/waiter.js (write) | 1: repositories/waiter.js |
| _pairCodeExpiresAt | repositories/mm-sync-core.js (write) | 1: repositories/mm-sync-core.js |
| _pairCodePlain | repositories/mm-sync-core.js (write) | 1: repositories/mm-sync-core.js |
| _pendingRestoreImages | backup/backup-files.js (write); backup/backup-restore.js (write) | 2: backup/backup-files.js, backup/backup-restore.js |
| _preMigrationBackup | backup/backup-files.js (write) | 2: backup/backup-files.js, migrations/migrate-constraints.js |
| _txDepth | schema/schema-open.js (write) | 1: schema/schema-open.js |
| applyDeletedMembers | repositories/images-big.js (fn) | 3: repositories/images-big.js, repositories/mm-sync-apply.js, transactions/state-save.js |
| archiveCutoff | repositories/images-big.js (fn) | 2: repositories/images-big.js, transactions/state-save.js |
| archiveOld | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| backupChecksumOk | backup/backup-files.js (fn) | 2: backup/backup-files.js, backup/backup-restore.js |
| backupDir | db.js (注入/初值) | 4: backup/backup-files.js, backup/backup-restore.js, schema/schema-open.js, transactions/state-save.js |
| backupImageDir | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| backupKey | backup/backup-files.js (fn) | 1: backup/backup-files.js |
| backupNow | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| bigCount | repositories/images-big.js (fn) | 2: repositories/images-big.js, transactions/state-save.js |
| bigDeleteMember | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| bigFieldActive | repositories/images-big.js (fn) | 3: repositories/images-big.js, repositories/mm-cross-member.js, repositories/mm-sync-apply.js |
| bigMemberId | repositories/images-big.js (fn) | 2: repositories/images-big.js, transactions/state-save.js |
| bigPage | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| bigSearch | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| bigStats | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| bucketOf | repositories/images-big.js (fn) | 2: repositories/images-big.js, transactions/state-save.js |
| busyRetry | transactions/busy-close.js (fn) | 0: - |
| cleanupOrphanImages | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| close | transactions/busy-close.js (fn) | 0: - |
| corruptBlock | db.js (注入/初值); backup/backup-restore.js (write); schema/schema-open.js (write); transactions/state-save.js (write) | 4: backup/backup-restore.js, repositories/mm-sync-apply.js, schema/schema-open.js, transactions/state-save.js |
| createTriggers | migrations/migrate-constraints.js (fn) | 1: migrations/migrate-constraints.js |
| crypto | db.js (注入/初值) | 3: backup/backup-files.js, repositories/kds.js, repositories/mm-sync-core.js |
| dataDir | db.js (注入/初值) | 3: backup/backup-files.js, backup/backup-restore.js, schema/schema-open.js |
| db | db.js (注入/初值); backup/backup-restore.js (write); schema/schema-open.js (write); transactions/busy-close.js (write) | 12: backup/backup-files.js, backup/backup-restore.js, migrations/migrate-constraints.js, repositories/images-big.js, repositories/kds.js, repositories/mm-cross-member.js, repositories/mm-sync-apply.js, repositories/mm-sync-core.js, repositories/waiter.js, schema/schema-open.js, transactions/busy-close.js, transactions/state-save.js |
| dbPath | db.js (注入/初值) | 4: backup/backup-files.js, backup/backup-restore.js, repositories/kds.js, schema/schema-open.js |
| decryptBackupToTemp | backup/backup-files.js (fn) | 3: backup/backup-files.js, backup/backup-restore.js, transactions/state-save.js |
| dedupeBillsArr | repositories/images-big.js (fn) | 3: repositories/images-big.js, repositories/mm-sync-apply.js, transactions/state-save.js |
| dedupeById | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| delField | schema/schema-open.js (write) | 3: repositories/mm-sync-apply.js, schema/schema-open.js, transactions/state-save.js |
| deletedMembers | repositories/images-big.js (fn) | 3: repositories/images-big.js, repositories/mm-cross-member.js, transactions/state-save.js |
| encryptBackupFile | backup/backup-files.js (fn) | 3: backup/backup-files.js, backup/backup-restore.js, transactions/state-save.js |
| ensureSentinel | schema/schema-open.js (fn) | 4: repositories/images-big.js, repositories/mm-cross-member.js, schema/schema-open.js, transactions/state-save.js |
| extractImages | repositories/images-big.js (fn) | 3: repositories/images-big.js, repositories/mm-sync-apply.js, transactions/state-save.js |
| fs | db.js (注入/初值) | 5: backup/backup-files.js, backup/backup-restore.js, repositories/images-big.js, schema/schema-open.js, transactions/state-save.js |
| getField | transactions/state-save.js (fn) | 1: transactions/state-save.js |
| identityBackupDir | backup/backup-files.js (fn) | 2: backup/backup-files.js, backup/backup-restore.js |
| imageData | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| imageFile | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| imageHashOk | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| imageStructOk | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| imgDir | db.js (注入/初值) | 3: backup/backup-restore.js, repositories/images-big.js, schema/schema-open.js |
| imgMagicOk | db.js (注入/初值) | 2: backup/backup-restore.js, repositories/images-big.js |
| indexBig | repositories/images-big.js (fn) | 3: repositories/images-big.js, repositories/mm-sync-apply.js, transactions/state-save.js |
| info | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| isEncryptedBackup | backup/backup-files.js (fn) | 2: backup/backup-files.js, transactions/state-save.js |
| kds | repositories/waiter.js (write) | 1: repositories/waiter.js |
| kdsAckEvents | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsAddEvent | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsApproveDevice | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsClaimEvents | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsDeviceByToken | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsDeviceRow | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsEventRow | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsGetDevice | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsGetEmployee | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsGetHistory | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsGetItem | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsGetMeta | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsGetOrders | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsInfo | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsIsUrged | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsItemId | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsItemStatus | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsItemsOf | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsListDevices | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsMarkItemUrged | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsOrderId | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsParse | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsPeekEvents | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsPollEvents | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsRejectDevice | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsReleaseEvents | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsRevokeDeviceToken | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsSetMeta | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsSetState | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsTokenHash | repositories/kds.js (fn) | 1: repositories/kds.js |
| kdsUpsertEmployees | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| kdsUrge | repositories/kds.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| lastBackup | db.js (注入/初值); backup/backup-restore.js (write); schema/schema-open.js (write) | 2: backup/backup-restore.js, schema/schema-open.js |
| listBackupFiles | backup/backup-files.js (fn) | 3: backup/backup-files.js, backup/backup-restore.js, schema/schema-open.js |
| load | transactions/state-save.js (fn) | 1: transactions/state-save.js |
| migrateConstraints | migrations/migrate-constraints.js (fn) | 2: migrations/migrate-constraints.js, schema/schema-open.js |
| mmApply | repositories/mm-sync-apply.js (fn) | 1: repositories/mm-sync-apply.js |
| mmAuth | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmBatchGet | repositories/mm-sync-apply.js (fn) | 1: repositories/mm-sync-apply.js |
| mmBatchPut | repositories/mm-sync-apply.js (fn) | 1: repositories/mm-sync-apply.js |
| mmBigHash | repositories/mm-sync-apply.js (fn) | 1: repositories/mm-sync-apply.js |
| mmBigSnapshot | repositories/mm-sync-apply.js (fn) | 1: repositories/mm-sync-apply.js |
| mmBumpRev | repositories/mm-sync-core.js (fn) | 2: repositories/mm-cross-member.js, repositories/mm-sync-core.js |
| mmCfgRead | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmCfgWrite | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmCrossBigMode | repositories/mm-cross-member.js (fn) | 1: repositories/mm-cross-member.js |
| mmCrossInventorySummary | repositories/mm-cross-inventory.js (fn) | 1: repositories/mm-cross-inventory.js |
| mmCrossInventoryTransfer | repositories/mm-cross-inventory.js (fn) | 1: repositories/mm-cross-inventory.js |
| mmCrossMemberQuery | repositories/mm-cross-member.js (fn) | 1: repositories/mm-cross-member.js |
| mmCrossMemberRedeem | repositories/mm-cross-member.js (fn) | 1: repositories/mm-cross-member.js |
| mmCrossMembersExact | repositories/mm-cross-member.js (fn) | 1: repositories/mm-cross-member.js |
| mmCrossParseNonNeg | repositories/mm-cross-member.js (fn) | 2: repositories/mm-cross-inventory.js, repositories/mm-cross-member.js |
| mmCrossUnit | repositories/mm-cross-inventory.js (fn) | 1: repositories/mm-cross-inventory.js |
| mmCrossUpsertBigMember | repositories/mm-cross-member.js (fn) | 1: repositories/mm-cross-member.js |
| mmDeviceExpired | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmDeviceValid | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmEnsureConfig | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmFieldVal | repositories/mm-sync-core.js (fn) | 4: repositories/mm-cross-inventory.js, repositories/mm-cross-member.js, repositories/mm-sync-apply.js, repositories/mm-sync-core.js |
| mmGetFields | repositories/mm-sync-apply.js (fn) | 1: repositories/mm-sync-apply.js |
| mmHashes | repositories/mm-sync-apply.js (fn) | 1: repositories/mm-sync-apply.js |
| mmInvReconcileBatches | repositories/mm-cross-inventory.js (fn) | 1: repositories/mm-cross-inventory.js |
| mmInvSyncBatches | repositories/mm-cross-inventory.js (fn) | 1: repositories/mm-cross-inventory.js |
| mmMemberGuard | repositories/mm-sync-apply.js (fn) | 1: repositories/mm-sync-apply.js |
| mmNewPairCode | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmPair | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmPairingEnabled | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmPreserveSecrets | repositories/images-big.js (fn) | 2: repositories/images-big.js, repositories/mm-sync-apply.js |
| mmR3 | repositories/mm-cross-inventory.js (write) | 1: repositories/mm-cross-inventory.js |
| mmRevoke | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmRotateToken | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmSetField | repositories/mm-sync-core.js (fn) | 3: repositories/mm-cross-inventory.js, repositories/mm-cross-member.js, repositories/mm-sync-core.js |
| mmSetPairing | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| mmSubnet | repositories/mm-sync-core.js (fn) | 1: repositories/mm-sync-core.js |
| nonceConsume | repositories/kds.js (fn) | 1: repositories/kds.js |
| nonceHash | repositories/kds.js (fn) | 1: repositories/kds.js |
| nonceStore | repositories/kds.js (fn) | 1: repositories/kds.js |
| nonceTake | repositories/kds.js (fn) | 1: repositories/kds.js |
| nonceTtl | repositories/kds.js (fn) | 1: repositories/kds.js |
| numField | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| open | schema/schema-open.js (fn) | 2: backup/backup-restore.js, schema/schema-open.js |
| parseDateStr | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| path | db.js (注入/初值) | 6: backup/backup-files.js, backup/backup-restore.js, migrations/migrate-constraints.js, repositories/images-big.js, schema/schema-open.js, transactions/state-save.js |
| preMigrationBackupIfNeeded | backup/backup-files.js (fn) | 2: backup/backup-files.js, schema/schema-open.js |
| prepareStmts | schema/schema-open.js (fn) | 2: backup/backup-restore.js, schema/schema-open.js |
| pruneBackups | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| pruneEventTables | repositories/waiter.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| qFields | schema/schema-open.js (write) | 2: schema/schema-open.js, transactions/state-save.js |
| qHashes | schema/schema-open.js (write) | 3: repositories/mm-sync-apply.js, schema/schema-open.js, transactions/state-save.js |
| qKv | schema/schema-open.js (write) | 7: repositories/images-big.js, repositories/mm-cross-inventory.js, repositories/mm-cross-member.js, repositories/mm-sync-apply.js, repositories/mm-sync-core.js, schema/schema-open.js, transactions/state-save.js |
| qMeta | schema/schema-open.js (write) | 4: repositories/mm-sync-apply.js, repositories/mm-sync-core.js, schema/schema-open.js, transactions/state-save.js |
| readKeyFile | backup/backup-files.js (fn) | 1: backup/backup-files.js |
| recoveredFromBackup | db.js (注入/初值); backup/backup-files.js (write); backup/backup-restore.js (write) | 2: backup/backup-files.js, backup/backup-restore.js |
| recoveredFromCorrupt | db.js (注入/初值); schema/schema-open.js (write) | 2: backup/backup-restore.js, schema/schema-open.js |
| restoreBackup | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| restoreBackupImages | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| restoreBackupKeyFromIdentity | backup/backup-files.js (fn) | 1: backup/backup-files.js |
| restoreIdentityFiles | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| restoreLatestBackupToMain | backup/backup-files.js (fn) | 2: backup/backup-files.js, schema/schema-open.js |
| rowDateRaw | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| rowTs | repositories/images-big.js (fn) | 2: repositories/images-big.js, transactions/state-save.js |
| save | transactions/state-save.js (fn) | 1: transactions/state-save.js |
| saveFields | transactions/state-save.js (fn) | 1: transactions/state-save.js |
| saveRows | transactions/state-save.js (fn) | 1: transactions/state-save.js |
| scrubKdsPin | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| scrubLogText | repositories/images-big.js (fn) | 1: repositories/images-big.js |
| scrubLogsInState | repositories/images-big.js (fn) | 2: repositories/images-big.js, transactions/state-save.js |
| scrubSecrets | repositories/images-big.js (fn) | 2: repositories/images-big.js, repositories/mm-sync-apply.js |
| sha256 | db.js (注入/初值) | 9: backup/backup-files.js, backup/backup-restore.js, repositories/images-big.js, repositories/kds.js, repositories/mm-cross-member.js, repositories/mm-sync-apply.js, repositories/mm-sync-core.js, schema/schema-open.js, transactions/state-save.js |
| shardBackup | transactions/state-save.js (fn) | 1: transactions/state-save.js |
| shardRestore | transactions/state-save.js (fn) | 1: transactions/state-save.js |
| syncBackupImages | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| syncIdentityBackup | backup/backup-restore.js (fn) | 1: backup/backup-restore.js |
| todayStr | db.js (注入/初值) | 1: backup/backup-restore.js |
| upField | schema/schema-open.js (write) | 5: repositories/images-big.js, repositories/mm-sync-apply.js, repositories/mm-sync-core.js, schema/schema-open.js, transactions/state-save.js |
| upImg | schema/schema-open.js (write) | 3: backup/backup-restore.js, repositories/images-big.js, schema/schema-open.js |
| upKv | schema/schema-open.js (write) | 7: repositories/images-big.js, repositories/mm-cross-inventory.js, repositories/mm-cross-member.js, repositories/mm-sync-apply.js, repositories/mm-sync-core.js, schema/schema-open.js, transactions/state-save.js |
| upMeta | schema/schema-open.js (write) | 4: repositories/mm-sync-apply.js, repositories/mm-sync-core.js, schema/schema-open.js, transactions/state-save.js |
| validNumericText | migrations/migrate-constraints.js (fn) | 1: migrations/migrate-constraints.js |
| validateBigArrays | repositories/images-big.js (fn) | 3: repositories/images-big.js, repositories/mm-sync-apply.js, transactions/state-save.js |
| validateDbFile | backup/backup-files.js (fn) | 3: backup/backup-files.js, backup/backup-restore.js, schema/schema-open.js |
| validateFieldTypes | repositories/images-big.js (fn) | 3: repositories/images-big.js, repositories/mm-sync-apply.js, transactions/state-save.js |
| waiterAddOrder | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterGetSnapshot | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterKitchenMark | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterKitchenReturn | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterOpAdd | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterOpStatus | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterPayCreate | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterPayGet | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterPayMarkPaid | repositories/waiter.js (fn) | 1: repositories/waiter.js |
| waiterSetSnapshot | repositories/waiter.js (fn) | 2: repositories/kds.js, repositories/waiter.js |
| writeBackupChecksum | backup/backup-files.js (fn) | 3: backup/backup-files.js, backup/backup-restore.js, transactions/state-save.js |
| writeTx | schema/schema-open.js (fn) | 9: repositories/images-big.js, repositories/kds.js, repositories/mm-cross-inventory.js, repositories/mm-cross-member.js, repositories/mm-sync-apply.js, repositories/mm-sync-core.js, repositories/waiter.js, schema/schema-open.js, transactions/state-save.js |
| zlib | db.js (注入/初值) | 1: transactions/state-save.js |

## 读但无提供方 / 提供但层内无人读

- 读但无提供方: 无
- 提供但模块层内无人读: ['busyRetry', 'close'] (busyRetry 由 db.js 包装写操作时读, close 为对外 API 出口; 消费方统计不含 db.js)

## 集中耦合判断

- ctx 是单例可变袋: 常量(MM_*/BIG_*/TABLE_DDL 等)、可变状态(db/corruptBlock/_bigRowCache/
  _pairCodePlain/_txDepth 等)、预编译语句(qMeta/upField/upKv 等)、全部跨模块函数同袋。
- 本次拆分未改变 ctx 形状(保持行为不变优先); 清单使耦合可见, 后续若要收窄,
  建议按上表把常量与语句改为只读注入、状态字段按模块归属拆子对象, 需另行等价验证。
