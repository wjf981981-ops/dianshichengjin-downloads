# V09-M03 fix4 完整复审包（一次给全）

GPT 你好。fix3 workflow 未绑定自身精确 SHA 已修。独立静态
审查，不合格一次列全；全过才建 audit/v09-m03-fix4-rerun
只加 .github/workflows/v09-m03-fix4.yml 跑 ubuntu+windows
双 runner，带回真实 run ID（不许编，须可核验）。NO-GO
维持，未打包未部署未合并 main，S06 冻结，经典 1.0.89 禁装。

标识：M03 fix4 拟分支 v09-m03-fix4-evidence，父提交精确
= fix3 固定 SHA e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab
（远端回读，其父 fix2 6c0e5466457d561a21ff7a0ec05e1e44a8c2d658，
fix1 064bd2b59e790aeb51719d3546888ec38d2bfc9f），单提交，
unsigned。证据目录 split-gpt-source/v09-m03-fix4-evidence，
17 文件全文本，自身 SHA 以远端分支 HEAD 回读为准。main
fix36 3569c2c67a57abfff994e192e5375572e8990b13 protected 不动。

修复（仅 workflow+探针，db.js 与 fix3 同字节
e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13）：
workflow 双 runner 同一步精确断言 HEAD^^（fix4 的父）
= e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab，并断言
fix2/fix1 祖先 SHA、安装 diff 仅 workflow、安装 blob=
证据 blob、checkout fix4 后 HEAD^ 仍为 fix3 SHA，
fetch-depth 5，关 CRLF。探针 M14 正向+六变异负测
（错 SHA/fix2 冒充/删两处父断言/单 runner/浅 fetch 均被拒）。

本地 Linux headless（node:sqlite 垫片，非真机）：
wrapper 两遍均 PASS=59 FAIL=0 SKIP=0（logs/
runner-sim-wrapper-run1.log、run2.log）；HASHES 双验
checked=16 mismatch=0（logs/verify-hashes-dual.log）；
画圈截图 shots/v09-m03-fix4-circled.svg。

未闭合 BLOCKED：独立 Actions 未跑、Windows 真机/真实
旧库/断电中断未验、unsigned、21:41 日志永久缺失、
834 BLOCKED。请重点审：fix3 父 SHA 断言是否双 runner
真执行、链深度、blob 绑定、证据一致性；一次列全阻塞。
