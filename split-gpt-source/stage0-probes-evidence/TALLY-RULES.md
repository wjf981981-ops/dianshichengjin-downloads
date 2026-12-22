# Stage0 计数口径（2026-12-22 补，GPT 复核要求）

## 定义
- PASS：探针断言实际执行且结果符合预期。只计探针日志中逐项断言，不计静态存在性核查。
- FAIL：断言实际执行且不符合预期。已知失败不隐藏、不改预期凑数；探针预期过时单独标注，仍计 FAIL 直至探针修订并复核。
- BLOCKED：断言因真硬件/真网络/真 Windows/真支付等环境缺失未执行。未执行绝不计 PASS。
- 范围外：真支付/真退款/真打印/真机等探针未设计覆盖的事项，既不计 PASS 也不计 BLOCKED，在边界中明示。
- 观察型探针（security-gemini-probe-obs）：无断言，exit 0 只代表未崩溃，不计入任何 tally。
- 静态核查（security 38/38、ipc 13/13）：与探针 tally 分开报告，不合并、不互相替代。
- exit code：多数探针 exit 非 0 即失败；ipc-v06 探针 finish() 恒 exit 0，判定以日志 TALLY 为准，exit 0 本身不是门禁。rerun.cjs 对 ipc 解析 TALLY，FAIL>0 判失败。

## Stage0 原 tally（b7676ec，冻结哈希）
- 账务 5 探针：116 PASS / 0 FAIL / 0 BLOCKED（29+25+23+19+20）。
- 安全探针：admin-secret 18/18、gemini-preload 10/10、backup-restore 16/16、audit189 67/67；
  gemini-probe2 19 PASS / 3 FAIL（10万加密备份恢复 backup_corrupt+连带、first-load passHash 旧预期），exit 1。
- IPC：548 PASS / 0 FAIL / 15 BLOCKED（总 563，含 preload 子套件汇总项 V06-563，子套件 13/13 不重复计数）。
- 三域 tally 不合并成单一总分：对象不同（正式源码 / 拼装拆分源码）、环境不同，合并会掩盖失败。

## 本包复跑口径
- 对象：source-snapshot/ 四文件。index/main/preload 与 Stage0 冻结哈希一致；
  db.js 已变更（备份 100k mmap 修复，冻结 9a50182c… → 现 4b8bb17f…），如实登记，
  本包 tally 以复跑日志为准，不沿用旧数冒充。
- 探针原件逐字节入包（PROBE-INDEX.csv 含 sha256），不改探针逻辑；
  rerun.cjs 用假 HOME 把快照挂到探针硬编码路径，隔离临时 DB/截图/log。
- checkout 探针需 Chromium（CHROMIUM_CACHE 或本机 playwright 缓存）；无则记 BLOCKED 不计 PASS。
- ipc 探针需拆分源码 clone（CLONE 环境变量）；无则记 BLOCKED，不计 PASS，
  其 548/0/15 为 Stage0 原记录，待 Actions 拼装 clone 后复跑确认。
- rerun.cjs fail-closed：任一已执行探针 FAIL 或 tally 解析失败，整体 exit 1；
  已知 probe2 失败不设白名单豁免，复跑结果如实呈现。
