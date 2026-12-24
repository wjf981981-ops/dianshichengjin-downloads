# V09-M03 fix1 完整复审包（一次给全）

GPT 你好。老公批准 U04 后继续 M03。独立静态审查，
不合格一次列全；全过才建 audit/v09-m03-fix1-rerun
只加 .github/workflows/v09-m03-fix1.yml 跑双 runner，
带回真实 run ID（不许编，须可核验）。NO-GO 维持，
未打包未部署未合并 main，S06 冻结，经典 1.0.89 禁装。

标识：M03 fix1 拟分支 v09-m03-fix1-evidence，父提交
fix67 b59e00810ef498c689b4764f8aeb8b99cca0a31d（U04
run 51593712131 双 runner Success），main fix36
3569c2c67a57abfff994e192e5375572e8990b13 protected，
unsigned。证据目录 split-gpt-source/v09-m03-fix1-evidence，
自身 SHA 以远端分支 HEAD 回读为准。

M03 定义：schema_version 只在约束迁移成功后才升；
迁移失败 migration_failed 不隔离主库、版本不动可重试。
修复已在正式源 db.js，本轮正式源零改动。
source/app/db.js sha256=b1b4ff0e8553c8dac3a0dfbf4a0cc74e5d72fed25c3e15f49b5af60afdacfa46 bytes=254811。

本地 Linux headless（node:sqlite 垫片，非真机）：
wrapper 两遍均 PASS=29 FAIL=0 SKIP=0，日志
logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log；探针 M01-M08 含
失败不隔离/重试/非法金额隔离/NULL 主键/幂等/变异
负测；HASHES 双验 checked=14 mismatch=0，
logs/verify-hashes-dual.log；证据 15 文件全文本；
画圈截图 shots/v09-m03-fix1-circled.svg。

未闭合 BLOCKED：独立 Actions 未跑、Windows 真机/
真实旧库/断电中断未验、迁移前 DDL 失败路径未注入、缺索引列旧表迁移前索引失败隔离实测发现未修、
unsigned、21:41 日志永久缺失、834 BLOCKED。
请重点审：探针是否真覆盖 M03、负测是否有效、
workflow 父提交断言、证据完整性；一次列全阻塞。
