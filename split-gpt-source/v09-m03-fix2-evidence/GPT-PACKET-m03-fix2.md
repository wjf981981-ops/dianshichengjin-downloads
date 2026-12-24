# V09-M03 fix2 完整复审包（一次给全）

GPT 你好。fix1 静态未过的数据安全阻塞已修。独立静态审查，
不合格一次列全；全过才建 audit/v09-m03-fix2-rerun 只加
.github/workflows/v09-m03-fix2.yml 跑 ubuntu+windows
双 runner，带回真实 run ID（不许编，须可核验）。NO-GO
维持，未打包未部署未合并 main，S06 冻结，经典 1.0.89 禁装。

标识：M03 fix2 拟分支 v09-m03-fix2-evidence，父提交 =
v09-m03-fix1-evidence 分支 HEAD（fix1 固定 SHA，上传时
远端回读），单提交，unsigned。证据目录
split-gpt-source/v09-m03-fix2-evidence，17 文件全文本，
自身 SHA 以远端分支 HEAD 回读为准。main fix36
3569c2c67a57abfff994e192e5375572e8990b13 protected 不动。

修复（正式源 db.js，未部署；原版备份
db.js.bak-pre-v09-m03-fix2，完整 diff logs/source-diff.txt）：
旧 db.js b1b4ff0e8553c8dac3a0dfbf4a0cc74e5d72fed25c3e15f49b5af60afdacfa46
-> 新 e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13
bytes=256936。①索引移到约束迁移后建，缺 card_no/phone
等索引列旧表先整表重建补齐全列保行再建索引；②迁移前
TABLE_DDL/补列不再静默吞错，失败统一 migration_failed
拒开、不隔离主库、不恢复覆盖、版本不动、数据 intact
可重试；③迁移/迁移后索引/phone_rev 回填失败同口径，
回填在升版前，schema_version 仍最后才升；
④hasMissingColumns() 实测 TABLE_DDL 期望列，缺列不许
凭 constraint_v=1 跳过重建，重建前同样先迁移前备份。

本地 Linux headless（node:sqlite 垫片，非真机）：
wrapper 两遍均 PASS=52 FAIL=0 SKIP=0（logs/
runner-sim-wrapper-run1.log、run2.log）；M01-M08 fix1
全量 + M09 缺索引列迁移保行 + M10 constraint_v=1 缺列
自愈 + M11 视图 DDL/补列失败不隔离可重试 + M12 索引
失败不隔离不升版可重试 + M13 三项变异负测。旧代码跑
新探针 logs/old-code-negative.log 9 FAIL 三处隔离实证。
HASHES 双验 checked=16 mismatch=0
（logs/verify-hashes-dual.log）；画圈截图
shots/v09-m03-fix2-circled.svg。

未闭合 BLOCKED：独立 Actions 未跑、Windows 真机/真实
旧库/断电中断未验、列类型不符不在缺列自愈范围、
unsigned、21:41 日志永久缺失、834 BLOCKED。
请重点审：diff 是否只动迁移段、缺列探针是否真覆盖、
失败路径是否真不隔离不丢数据、workflow 父断言、
证据完整性；一次列全阻塞。
