# 10万加密备份恢复失败查修报告（2026-12-22）

未打包，正式版未覆盖，NO-GO 维持。改动：`.dscj-build/app/db.js`（备份 `db.js.bak-pre-backup100k`），同步拆分副本 `gpt-fix-gate/app/database/backup/backup-files.js` + `schema/schema-open.js` 并重建三版 dist（merged 116/files 277）。

## 复现（真实 db.js + node:sqlite 适配，合成数据）

10万账单 + 10万会员，主库 110.4MB：

- 加密备份本身正常：`backupNow(true)` 4.9s，DSCJENC1 头，110.4MB。
- **恢复假死**：`restoreBackup` 195s / 207s / 221s 三次（数据最终完整，bigStats 账单100000/会员100000），商家界面同步阻塞数分钟 = 恢复失败观感。
- 分段计时定位：validateDbFile 110s、open() 105s；其中两处 `PRAGMA quick_check` 分别 76s、81s。校验和/解密/拷贝/安全备份合计仅约6s。
- 冷盘单测 quick_check：默认缓存 102s，大缓存 88.8s，**mmap 0.5s**。根源：quick_check 随机读 B-tree 页，冷盘/慢盘抖动；mmap 让内核顺序预读。

注：`load()` 返回账单20000/会员2000 是大数据截断缓存设计（BIG_CACHE），非数据丢失；全量以 bigStats 行级表为准。

## 修复

两处 quick_check（validateDbFile、open）前临时 `PRAGMA mmap_size=268435456` + `cache_size=-65536`，查完 `mmap_size=0` 关映射（不长期映射，防文件截断/IO错误 SIGBUS）。完整性校验不降级，quick_check 仍全量执行。

## 验证（实跑）

- 冷缓存（fadvise 逐文件驱逐）恢复：createDb 81s→0.7s，restoreBackup 221s→**7.6s**。
- 全新端到端探针 `probe.cjs` **3/3 PASS**（`probe-post.log`）：加密备份 3.9s；改数据后恢复 6.1s，账单/会员各100000完整；换机只拷备份目录自动恢复 13.6s 完整（恢复前安全备份移除后验原备份；安全备份更新时自动恢复先选它为正确行为）。
- 回归：backup-restore 探针 **16/16**，audit189 db 探针 **67/67**。
- 拆分版 dist 入口恢复实跑 6.9s，bigStats 100000/100000。
- `node --check` db.js 及拆分两文件通过。

## 边界

Linux headless + node:sqlite，非 Windows better-sqlite3 实机；mmap 在 Windows 的实际加速与商家慢盘表现待实机。未打包、未部署、未集成正式源码（证据副本口径不变）。
