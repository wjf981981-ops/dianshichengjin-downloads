# V09-M03 GPT整改报告（第十五轮 fix15）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
S06 冻结，经典 1.0.89 仍禁装未执行。本轮只修 M14 sibling
负测用了全1虚构 SHA 一项（M03-F14-01），改用真实同父
sibling SHA；db.js 源码与 fix14 逐字节相同。

## fix14 阻塞与本轮修复
fix14 固定 SHA 55233f519b7eed22ce803e076ecafac9f3091214
（远端 v09-m03-fix14-evidence HEAD 回读确认，父
fix13 c42851712230e36cc4036dd576d684598f6f7fa1、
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
fix1 064bd2b59e790aeb51719d3546888ec38d2bfc9f）。
真实 sibling 已建并回读核实：分支 v09-m03-sibling-probe，
提交 b8616def8d04737095fc3fe8183804b63befddd4，
父提交精确 = fix12 2f1c5fa299700676fbc578c7ef0797ee6c066688，
与 fix13 同父，是 fix13 的真实同父 sibling（非虚构）。
fix15 workflow-m03-fix15.yml：审计分支
audit/v09-m03-fix15-rerun 从 fix15 固定 SHA 建、只加
.github/workflows/v09-m03-fix15.yml 一提交 push 首跑；
HEAD=安装提交、HEAD^=fix15、HEAD^^=fix14，
双 runner（ubuntu-24.04 + windows-2022，matrix
fail-fast:false）同一步断言
test "$parent" = "55233f519b7eed22ce803e076ecafac9f3091214"
（parent=HEAD^^，即 fix14 自身 SHA 精确绑定），
并断言 fix13、fix12、fix11、fix10、fix9、fix8、fix7、fix6、fix5、fix4、fix3、fix2、fix1 精确 SHA、安装 diff 仅
workflow 文件、安装 blob 与证据 workflow blob 逐字节
相同、fix15 证据在 HEAD^ 不在 HEAD^^、checkout fix15 后
HEAD^ 精确等于 fix14 SHA 且 HEAD^^ 精确等于 fix13 SHA。
fetch-depth: 16。checkout 前关 CRLF 转换保 HASHES 字节精确。
探针 M14 更新：workflow 精确 fix14 own SHA/双 runner/fetch
深度/blob 绑定正向断言 + 十八项变异负测（错 SHA、
真实同父 sibling b8616def8d04737095fc3fe8183804b63befddd4
替换 fix13 绑定 SHA、fix12..fix1 冒充 fix14 自身、
删自身断言、删 checkout 自身断言、单 runner、浅 fetch
均实际证明会失败）。
logs/old-code-negative.log 为历史负向对照（旧代码跑
新探针的 FAIL 记录，证明探针能抓住原缺陷），不是本轮
执行结果，本轮结果见两份 wrapper 日志。

## 源码（未动，未部署）
source/app/db.js sha256=e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13
bytes=256936，与 fix14 及正式源同字节；迁移修复全保留，
完整 diff 见 logs/source-diff.txt（fix2 原 diff，本轮
源码零改动）。

## 验证（Linux headless，非真机，非独立 Actions）
- wrapper 两遍均 PASS=71 FAIL=0 SKIP=0（M01-M14，
  与 fix14 同数，sibling 负测换真实 SHA），原始日志
  logs/runner-sim-wrapper-run1.log 与 run2.log。
- HASHES 双实现 checked=16 mismatch=0（17 文件），
  logs/verify-hashes-dual.log，全文件覆盖含隐藏
  .gitattributes，证据全 UTF-8 文本（截图 SVG 内嵌 PNG）。
- node:sqlite 垫片模拟 better-sqlite3 接口，不是
  Electron/Windows 真机证明。

## 上传口径
拟分支 v09-m03-fix15-evidence，从 v09-m03-fix14-evidence
分支 HEAD（55233f519b7eed22ce803e076ecafac9f3091214）单提交上传，
父提交精确为该 SHA；证据目录
split-gpt-source/v09-m03-fix15-evidence，17 文件全文本，
自身 SHA 以远端回读为准，不自引用。

## 未做/边界（如实 BLOCKED，不算 PASS）
- 独立 Actions 尚未跑 fix15：须 GPT 静态全过后从 fix15
  固定 SHA 建 audit/v09-m03-fix15-rerun 只加
  .github/workflows/v09-m03-fix15.yml 跑双 runner，
  双 runner 均须实测 fix14 自身 SHA 断言通过。
- Windows 真机（better-sqlite3/Electron、商家真实旧库、
  杀毒/权限/占用、断电中断迁移）未验 BLOCKED。
- 列类型不符不在缺列自愈范围（同 fix14）。
- 提交 unsigned；21:41 原始日志永久缺失与 834 BLOCKED
  不变；整体 NO-GO，M03 未签，S06 冻结。
