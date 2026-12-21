# 备份恢复核实修复报告（2026-12-22）

未打包。改动：`.dscj-build/app/db.js`、`.dscj-build/app/main.js`（备份 `db.js.bak-pre-backup-restore` / `main.js.bak-pre-backup-restore`），已同步 split20 与 GitHub 上传副本（`app/database/db.js` 三处 md5 一致，`app/main/app.js` 两处同改）。GitHub 副本待上传（db.js + main/app.js）。

探针：`probe.cjs`（真实 db.js + node:sqlite 适配，临时目录合成数据），修前 **5/16** → 修后 **16/16**（`probe-pre.log` / `probe-post.log`）。回归 audit189 db 探针 **67/67**（`regress-audit189.log`），六文件 `node --check` 全过。截图：`shots/backup-restore-circled.png`（内部探针证据汇总画圈，非实机）。

## 核实结论：以下均属实，已修

### 1. 换机恢复断链（最重）
- 原：新机只拷 `备份/` 目录（身份备份里有密钥）时，解密前不恢复密钥，`backupKey()` 直接生成新密钥，旧加密备份全部解不开 → corruptBlock 恢复不了。Gemini 轮「密钥随身份备份、换机可恢复」实际没走通。
- 修：根密钥缺失/损坏时先从 `备份/身份文件-最新/.dscj-backup-key` 找回（清单哈希校验，篡改不采用，无清单接受手工拷入、解密认证标签兜底），损坏根密钥隔离为 `.corrupt-<ts>` 不静默覆盖；实在没有才生成新密钥。
- 探针 1/2：换机只拷备份目录自动恢复数据回来；根密钥截断损坏后旧备份仍可恢复。PASS。

### 2. 分片备份明文
- 原：`shardBackup` 的 `.jsonl.gz` 是明文 gzip，会员手机号/账单直接可读，绕过整库备份加密。
- 修：分片文件同等 AES-256-GCM 加密（DSCJENC1）；哈希未变跳过的旧明文分片就地加密；`shardRestore` 透明解密，旧明文分片兼容恢复。
- 探针 3a/3b/3c：无明文泄漏、加密分片恢复可用、旧明文分片仍可恢复。PASS。

### 3. 迁移前备份明文（db.js + main.js 两处）
- 原：db.js `preMigrationBackupIfNeeded` VACUUM 快照明文落盘；main.js `preMigrationBackup` 拷主库+wal/shm 明文（wal 副本恢复流程根本不用，只留泄漏面），且清理只留 3 份会误删恢复前安全备份。
- 修：两处快照后同等加密再写校验和；main 改 VACUUM INTO 一致快照（含 WAL 数据）、失败删残件抛 `pre_migration_backup_failed` 中止打开、清理放宽到 12 份。
- 探针 4a/4b/12：迁移前备份头 DSCJENC1 无明文、可恢复；main 静态核查加密且无 wal 明文拷。PASS。

### 4. 恢复中途失败无回滚
- 原：`restoreBackup` 替换主库后 `open()` 失败，坏库留在原地、旧语句句柄失效，load/save 全废，安全备份在旁边也不回滚。
- 修：跟踪已替换状态，失败时坏库隔离为 `.恢复失败-<ts>` 留证、回滚到恢复前安全备份并重开；回滚也失败置 corruptBlock 禁营业。未替换时重开原库。
- 探针 5（validate 能过但 open 触发器炸的备份）：恢复报错带「已回滚到恢复前数据」，当前数据在、保存可用。PASS。

### 5. 自动恢复抛错空库开业
- 原：主库缺失时自动恢复拷贝抛错被 `catch{}` 吞掉，随后建空库且 corruptBlock=false，商家会在空库上营业。
- 修：`restoreLatestBackupToMain` 单份失败清临时文件试下一份不抛穿；调用方抛错且有备份时置 corruptBlock 禁营业等人工恢复。
- 探针 6：restore-tmp 被目录占位时 corruptBlock=true，不空库开业。PASS。

### 6. backupNow 假成功三处
- 原：最新备份 50 分钟内只验校验和就 skipped 报成功（校验和对但内容是垃圾也跳过）；身份同步失败（密钥没进身份备份）仍报 ok；keepDays 负数 cutoff 变未来、prune 删光备份。
- 修：跳过前 `validateDbFile` 真校验且只认 `点石成金备份-`（恢复前安全备份不算），跳过时补齐图片/身份同步；身份同步失败返回 `ok:false identity_backup_failed`（备份文件已落盘一并回报）；keepDays 钳制 1–365。
- 探针 7/8/9：坏最新备份真备份、负天数不删、身份失败不报成功。PASS。

### 7. 同类横扫
- 明文临时残留：启动清扫 `.dec-*.db` / `.validate-*.db` / `restore-tmp`（单实例锁下）；探针 10 PASS。
- 加密临时文件唯一名 + fsync 后 rename；解密截断文件明确报错 `backup_encrypted_truncated`。
- 时间戳备份/恢复前安全备份同毫秒不覆盖（等待重算/递增找空名，安全备份不与要恢复的那份同名）。
- 身份备份/恢复的密钥副本 chmod 0600。

### 正常链回归
- 探针 11a/11b：备份→改数据→恢复数据回来；篡改备份校验和拒绝且数据不动。PASS。

## 证据边界 / 待实机
- 内部探针（合成数据、node:sqlite 适配），非 Windows/Android 实机；真机换机恢复、经典版/Android 同步此修复、打包均未做。
- 身份备份目录含密钥与多机/打印令牌，只能本机/可信介质保存不要外发（原有口径不变）；密钥与备份一起丢，加密备份仍不可恢复。
- 跳过备份前真校验会多拷一份库做 quick_check（每小时最多一次），大库耗时待实机观察。
