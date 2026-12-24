# V09-M03 GPT整改报告（第七轮 fix7）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
S06 冻结，经典 1.0.89 仍禁装未执行。本轮只修 workflow
未绑定 fix6 精确 SHA 一项，db.js 源码与 fix6 逐字节相同。

## fix6 阻塞与本轮修复
fix6 固定 SHA 0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7
（远端 v09-m03-fix6-evidence HEAD 回读确认，父 fix5
c87429c860a3f673359c8b4793de4e4c612437ce，
其父 fix4 e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf，
fix3 e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab，
fix2 6c0e5466457d561a21ff7a0ec05e1e44a8c2d658，
fix1 064bd2b59e790aeb51719d3546888ec38d2bfc9f）。
fix7 workflow-m03-fix7.yml：审计分支
audit/v09-m03-fix7-rerun 从 fix7 固定 SHA 建、只加
.github/workflows/v09-m03-fix7.yml 一提交 push 首跑；
HEAD=安装提交、HEAD^=fix7、HEAD^^=fix6 父提交，
双 runner（ubuntu-24.04 + windows-2022，matrix
fail-fast:false）同一步断言
test "$parent" = "0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7"，
并断言祖父 fix5、曾祖 fix4、fix3、fix2、fix1 精确 SHA、安装 diff 仅
workflow 文件、安装 blob 与证据 workflow blob 逐字节
相同、fix7 证据在 HEAD^ 不在 HEAD^^、checkout fix7 后
HEAD^ 仍精确等于 fix6 SHA。fetch-depth: 8。
checkout 前关 CRLF 转换保 HASHES 字节精确。
探针 M14 更新：workflow 精确 fix6 SHA/双 runner/fetch
深度/blob 绑定正向断言 + 九项变异负测（错 SHA、
fix5 冒充父、fix4 冒充父、fix3 冒充父、fix2 冒充父、删父断言、删 checkout 父断言、
单 runner、浅 fetch 均实际证明会失败）。

## 源码（未动，未部署）
source/app/db.js sha256=e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13
bytes=256936，与 fix6 及正式源同字节；迁移修复全保留，
完整 diff 见 logs/source-diff.txt（fix2 原 diff，本轮
源码零改动）。

## 验证（Linux headless，非真机，非独立 Actions）
- wrapper 两遍均 PASS=62 FAIL=0 SKIP=0（M01-M14，
  fix6 的 61 项 + M14 新增 1 项负测），原始日志
  logs/runner-sim-wrapper-run1.log 与 run2.log。
- HASHES 双实现 checked=16 mismatch=0（17 文件），
  logs/verify-hashes-dual.log，全文件覆盖含隐藏
  .gitattributes，证据全 UTF-8 文本（截图 SVG 内嵌 PNG）。
- node:sqlite 垫片模拟 better-sqlite3 接口，不是
  Electron/Windows 真机证明。

## 上传口径
拟分支 v09-m03-fix7-evidence，从 v09-m03-fix6-evidence
分支 HEAD（0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7）单提交上传，
父提交精确为该 SHA；证据目录
split-gpt-source/v09-m03-fix7-evidence，17 文件全文本，
自身 SHA 以远端回读为准，不自引用。

## 未做/边界（如实 BLOCKED，不算 PASS）
- 独立 Actions 尚未跑 fix7：须 GPT 静态全过后从 fix7
  固定 SHA 建 audit/v09-m03-fix7-rerun 只加
  .github/workflows/v09-m03-fix7.yml 跑双 runner，
  双 runner 均须实测 fix6 父 SHA 断言通过。
- Windows 真机（better-sqlite3/Electron、商家真实旧库、
  杀毒/权限/占用、断电中断迁移）未验 BLOCKED。
- 列类型不符不在缺列自愈范围（同 fix6）。
- 提交 unsigned；21:41 原始日志永久缺失与 834 BLOCKED
  不变；整体 NO-GO，M03 未签，S06 冻结。
