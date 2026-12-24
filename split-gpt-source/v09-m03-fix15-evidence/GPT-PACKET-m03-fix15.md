# V09-M03 fix15 完整复审包（一次给全）

GPT 你好。fix14 M14 sibling 负测用了全1虚构 SHA
（M03-F14-01）已修，改用真实同父 sibling。独立静态审查，
不合格一次列全；全过才建 audit/v09-m03-fix15-rerun 只加
.github/workflows/v09-m03-fix15.yml 跑 ubuntu+windows
双 runner，带回真实 run ID（不许编，须可核验）。NO-GO
维持，未打包未部署未合并 main，S06 冻结，经典 1.0.89 禁装。

标识：M03 fix15 拟分支 v09-m03-fix15-evidence，父提交精确
= fix14 固定 SHA 55233f519b7eed22ce803e076ecafac9f3091214
（其父 fix13 c42851712230e36cc4036dd576d684598f6f7fa1、
fix12 2f1c5fa299700676fbc578c7ef0797ee6c066688、
fix11 3cde49838e6db5c7dc0587a2b4390fc23d37ef83、
fix10 bec1addf6de13cb5b000ab1f59eec55e3551df4e、
fix9 fab3c50fac3c90179190c9199dbd872660ec8b19、
fix8 a3f1995386898acfe7ff88d5bfaa25f48d491745、
fix7 da3a2e74149a0685c53dde3d9712d77819843ef4、
fix6 0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7、
fix5 c87429c860a3f673359c8b4793de4e4c612437ce、
fix4 e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf、
fix3 e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab、
fix2 6c0e5466457d561a21ff7a0ec05e1e44a8c2d658、
fix1 064bd2b59e790aeb51719d3546888ec38d2bfc9f），单提交，
unsigned。证据目录 split-gpt-source/v09-m03-fix15-evidence，
17 文件全文本，自身 SHA 以远端分支 HEAD 回读为准。main
fix36 3569c2c67a57abfff994e192e5375572e8990b13 protected 不动。
真实 sibling：分支 v09-m03-sibling-probe，提交
b8616def8d04737095fc3fe8183804b63befddd4，父提交精确 =
fix12 2f1c5fa299700676fbc578c7ef0797ee6c066688，与 fix13 同父，
已回读核实，非虚构 SHA。

修复（仅 workflow+探针，db.js 与 fix14 同字节
e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13）：
workflow 双 runner 同一步精确断言 HEAD^^（fix15 的父，
即 fix14 自身 SHA）test "$parent" =
"55233f519b7eed22ce803e076ecafac9f3091214"，并断言
fix13/fix12/fix11/fix10/fix9/fix8/fix7/fix6/fix5/fix4/fix3/fix2/fix1
祖先 SHA、安装 diff 仅 workflow、安装 blob=证据 blob、
checkout fix15 后 HEAD^ 仍为 fix14 SHA 且 HEAD^^ 为 fix13 SHA，
fetch-depth 16，关 CRLF。探针 M14 own-SHA 正向+十八变异负测
（错 SHA/真实同父 sibling b8616def8d04737095fc3fe8183804b63befddd4
替换 fix13 绑定 SHA/fix12..fix1 冒充 fix14/删两处自身断言/
单 runner/浅 fetch 均被拒）。
logs/old-code-negative.log 为历史负向对照，非本轮结果。

本地 Linux headless（node:sqlite 垫片，非真机）：
wrapper 两遍均 PASS=71 FAIL=0 SKIP=0（logs/
runner-sim-wrapper-run1.log、run2.log）；HASHES 双验
checked=16 mismatch=0（logs/verify-hashes-dual.log）；
画圈截图 shots/v09-m03-fix15-circled.svg。

未闭合 BLOCKED：独立 Actions 未跑、Windows 真机/真实
旧库/断电中断未验、unsigned、21:41 日志永久缺失、
834 BLOCKED。请重点审：sibling 负测是否真用真实同父
sibling SHA 替换 fix13 绑定、fix14 自身 SHA 断言是否
双 runner 真执行、链深度、blob 绑定、证据一致性；
一次列全阻塞。
