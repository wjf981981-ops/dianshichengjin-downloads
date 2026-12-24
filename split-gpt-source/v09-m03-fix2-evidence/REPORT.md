# V09-M03 GPT整改报告（第二轮 fix2）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
S06 冻结，经典 1.0.89 仍禁装未执行。fix1 GPT 静态未过，
本轮只修其数据安全阻塞：迁移前 DDL/补列/索引失败保护。

## fix1 阻塞实证（旧代码）
旧 db.js sha256=b1b4ff0e8553c8dac3a0dfbf4a0cc74e5d72fed25c3e15f49b5af60afdacfa46
bytes=254811。open() 在 migrateConstraints() 前先跑 INDEX_DDL，
缺 card_no/phone 等索引列的旧表抛 no such column，不在
migration_failed 保护内，主库被当损坏隔离改名并从备份恢复，
行丢失。补列 try/catch 静默吞错。旧代码跑本轮新探针原始
日志 logs/old-code-negative.log：M09/M10/M11 共 9 FAIL，
三处 .损坏- 隔离实证，exit=1。

## 本轮修复（正式源 db.js 一处文件，未部署）
新 db.js sha256=e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13
bytes=256936，与正式源 ~/workspace/.dscj-build/app/db.js
同字节；原版备份 db.js.bak-pre-v09-m03-fix2（b1b4ff0e）。
完整 diff：logs/source-diff.txt。改动仅 open() 迁移段 +
hasMissingColumns() + 两处调用门禁：
1. 索引不在迁移前建：缺索引列旧表先由 migrateConstraints()
   整表重建补齐全列（缺列落默认值、行保留），迁移后才建
   INDEX_DDL；已迁移库同样迁移后补建索引。
2. 迁移前 TABLE_DDL/补列（phone_rev、kds 设备/员工/事件列）
   不再静默吞错，失败统一 migFail 抛 migration_failed：
   拒开、不隔离主库、不恢复覆盖、schema_version 不动、
   数据原地 intact、修复后可重试。
3. migrateConstraints() 与迁移后索引/phone_rev 回填失败
   同样 migration_failed；回填移到升版前，失败不升版。
   schema_version 仍只在全部成功后才升（M03 原义不变）。
4. hasMissingColumns()：期望列由 TABLE_DDL 临时表实测，
   任一现存表缺列则不许凭 constraint_v=1 跳过重建；
   这种重建前 preMigrationBackupIfNeeded() 同样先备份。

## 探针（probe-v09-m03-fix2.cjs，真 db.js，52 项）
- M01-M08 fix1 全量保留：全新/旧库迁移保数据/迁移失败
  不隔离可重试/schema_too_new/非法金额隔离/NULL 主键/
  幂等/源码顺序+变异负测。
- M09 新增缺列核心：big_members 缺 phone/card_no/name/
  level/total_spent/phone_rev、big_bills 缺 member_phone
  迁移成功，会员 88.5 与账单 42 行保留、缺列落默认、
  idx_big_members_card 迁移后建成、不隔离、迁移前备份在。
- M10 constraint_v=1 却缺列：重建自愈，会员/设备行保留，
  card_no/phone_rev/emp_no/station 补齐，重建前有备份。
- M11 迁移前 DDL/补列失败注入（big_members 为视图）：
  migration_failed 拒开、schema 停 1、主库不隔离、原数据
  intact，删视图重试成功升 2 且数据仍在。
- M12 迁移后索引失败注入（索引名被表占用，constraint_v=1）：
  migration_failed 拒开、schema 不升、主库不隔离、行 intact，
  删占用表重试成功且索引建成。
- M13 静态负测：迁移前索引环、删 migFail 包装、删缺列
  门禁三项变异均实际证明会被静态断言拒绝。

## 验证（Linux headless，非真机，非独立 Actions）
- wrapper 两遍均 PASS=52 FAIL=0 SKIP=0，原始日志
  logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log。
- HASHES 双实现 checked=16 mismatch=0（17 文件），
  logs/verify-hashes-dual.log，全文件覆盖含隐藏
  .gitattributes，证据全 UTF-8 文本（截图 SVG 内嵌 PNG）。
- node:sqlite 垫片模拟 better-sqlite3 接口，不是
  Electron/Windows 真机证明。node --check db.js 通过。

## 上传口径
拟分支 v09-m03-fix2-evidence，从 v09-m03-fix1-evidence
分支 HEAD 单提交上传（父提交 = fix1 固定 SHA，上传时
远端回读核验，本包不自引用自身 SHA）；证据目录
split-gpt-source/v09-m03-fix2-evidence，17 文件全文本。
workflow 父断言核 HEAD^ 含 fix1 证据且 HEAD 含 fix2 证据。

## 未做/边界（如实 BLOCKED，不算 PASS）
- 独立 Actions 尚未跑 fix2：须 GPT 静态全过后从 fix2
  固定 SHA 建 audit/v09-m03-fix2-rerun 只加
  .github/workflows/v09-m03-fix2.yml 跑双 runner。
- Windows 真机（better-sqlite3/Electron、商家真实旧库、
  杀毒/权限/占用、断电中断迁移）未验 BLOCKED。
- 列类型不符（列在但类型错）不在本轮缺列自愈范围；
  prepareStmts 等迁移后语句失败不隔离主库但未单独注入。
- 提交 unsigned；21:41 原始日志永久缺失与 834 BLOCKED
  不变；整体 NO-GO，M03 未签，S06 冻结。
