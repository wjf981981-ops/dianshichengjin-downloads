# V09-M03 GPT整改报告（第一轮 fix1）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
S06 冻结，经典 1.0.89 仍禁装未执行。老公 2026-12-24
22:57 批准 U04 fix67 双 runner 成功后继续 M03。

## 前置（已核实）
- U04 fix67 SHA `b59e00810ef498c689b4764f8aeb8b99cca0a31d`，
  父 fix66 `c9632069fdd7d00f36a43cbf8aac7c7095dca050`，
  分支 v09-u04-fix67-evidence，unsigned。
- 独立 Actions run 51593712131 Success：Ubuntu
  PASS=457 FAIL=0 SKIP=0，Windows PASS=454 FAIL=0
  SKIP=3，setup-shards 两平台 36/0，HASHES 151/0。
- main 固定 fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
  protected=true ruleset 30341435（U04 证据回读）。

## M03 定义与本轮范围
M03 = 数据库约束迁移顺序：schema_version 只在
migrateConstraints() 成功后才升；迁移失败抛
migration_failed，不隔离主库，版本不动可重试，旧版
仍可开。该修复已在正式源 db.js（2026-12-22 V09
修复），本轮正式源零改动，只做独立可复跑证据包：
真 db.js 探针 + 变异负测 + wrapper 两遍 + HASHES
双验。S06 未动。

- 证据源 source/app/db.js sha256=b1b4ff0e8553c8dac3a0dfbf4a0cc74e5d72fed25c3e15f49b5af60afdacfa46 bytes=254811
  （与正式源 ~/workspace/.dscj-build/app/db.js 同字节，
  组装时复制，探针日志 SOURCE 行复核）。
- 拟上传分支 v09-m03-fix1-evidence，父提交必须是
  fix67 b59e00810ef498c689b4764f8aeb8b99cca0a31d，
  单提交，证据 15 文件全 UTF-8 文本。
  本包自身 SHA 以远端回读为准（自引用无法写入自身）。

## 探针覆盖（probe-v09-m03-fix1.cjs，真 db.js）
- M01 全新库 schema=2/constraint_v=1。
- M02 旧库迁移数据保留、phone_rev 回填、孤儿账单
  保留且 member_id 置空、迁移前备份+sha256 sidecar。
- M03 核心：CHECK 冲突注入迁移失败 -> migration_failed
  拒开、schema 停 1、constraint_v 未置、主库不隔离
  改名、坏行回滚 intact；删坏行重试成功升 2/1。
- M04 schema=3 拒开 schema_too_new，版本不动不隔离。
- M05 非法金额 abc 整行隔离留原值、主行保留落 0、
  migration_invalid_numeric 警告 meta。
- M06 NULL 主键行隔离、合法行保留。
- M07 重开幂等、无重复隔离行。
- M08 源码顺序静态断言（先迁移后升版、
  migration_failed 在不隔离正则内）+ 两项变异负测
  实际证明会失败。

## 验证（Linux headless，非真机，非独立 Actions）
- wrapper 两遍均 PASS=29 FAIL=0 SKIP=0，原始日志
  logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log。
- HASHES 双实现 checked=14 mismatch=0（15 文件），
  logs/verify-hashes-dual.log，全文件覆盖含隐藏
  .gitattributes，证据全 UTF-8 文本（截图 SVG 内嵌
  PNG base64）。
- node:sqlite 垫片模拟 better-sqlite3 接口，不是
  Electron/Windows 真机证明。

## 未做/边界（如实 BLOCKED，不算 PASS）
- 独立 Actions 尚未跑 M03：须 GPT 静态全过后从
  fix1 固定 SHA 建 audit/v09-m03-fix1-rerun 只加
  workflow-m03-fix1.yml 跑 ubuntu+windows 双 runner。
- Windows 真机（better-sqlite3/Electron、商家真实
  旧库、杀毒/权限/占用、断电中断迁移）未验 BLOCKED。
- 迁移前 DDL/索引/补列失败路径未单独注入（不在
  migration_failed 包装内），列为 GPT 静态审查点，
  不宣称已覆盖。
- 本轮实测发现（未修，不算 PASS）：合成旧表缺索引列
  (card_no/phone) 时，迁移前 INDEX_DDL 先抛
  no such column，不在 migration_failed 包装内，
  主库被隔离改名并从迁移前备份恢复，数据行丢失于
  恢复后库。真实旧版表含这些列时不触发（本探针
  M02/M05 按真实旧列种子通过）；缺列旧库路径列
  GPT 审查阻塞，下一轮修或证伪。
- 提交 unsigned（如实记录）；21:41 原始日志永久
  缺失与 834 BLOCKED 不变；整体 NO-GO，M03 未签。
