# V10 可复现（真 clean-clone 复跑入口与缺口）

结论：**V10 未闭合，NO-GO 维持。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。本包只把复跑入口与缺口如实固定，不宣称可复现通过。
历史关闭记录（历史编号保留）：
F10-FIX10-DOC-01 已由 v10-fix11 修复关闭；
F10-FIX9-DOC-01 已由 v10-fix10 修复关闭；
F10-FIX8-IDENTITY-01 与 F10-FIX8-DOC-01 已由 v10-fix9 修复关闭；
F10-FIX7-IDENTITY-01 与 F10-FIX7-DOC-01 已由 v10-fix8 修复关闭；
证据状态文字快照口径保留；
bb7790d5/ca1d8a6c/29dfbc43/de6f1f95/af35c1e3/9ad9e068/66ac0c25/c4bf0913/5c9fc8de/3b6523f4/e4764b07/bf0a93c1 sibling 实际拒绝路径保留；
F10-REPRO-04 入口保留。

## 入口（v10/rerun_v10.py，F10-REPRO-04）

- 固定 SHA：`5a0d3523127cb735d93cf907b46b0eca47dbd2e1`（v10-fix11，`--expected-sha` 可改，
  改后须与 `--evidence-subdir` 对应证据目录一致）。
- `--clone-url <url> --dest <新目录>`：真 clean-clone——
  `git clone --no-local` 到不存在的 dest（已存在拒绝复用，exit=2），
  `git checkout --detach` 固定 SHA，再做下面全部检查。
  这是唯一写模式，只写显式给的 dest。
- `--clone-dir <已有克隆>`：只读检查——git 工作树、HEAD 精确等于
  固定 SHA、porcelain 为空（含未跟踪文件，脏树 FAIL）、
  生成器输入与依赖声明逐项检查（`split-deep/app`、`split-deep2/app`、
  `audit-fail-fix`、`build-gpt.cjs`、`package.json`，且 package.json
  须声明 `acorn` / `playwright-core`）、再**真执行**克隆内可运行测试
  （证据 `run-probes.cjs` wrapper、HASHES 双验 python+node），
  逐项打印真实 exit code；缺测试文件本身记 FAIL。
- `--self-test`：只查本包固定事实（父 SHA、sibling bf0a93c1/e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c、834 双口径、
  缺口清单），exit=0 只表示如实报告逻辑正常，不表示 V10 通过。
- 退出码：clone 模式只要 FAIL/BLOCKED 缺口还在就 exit=1（非零），
  即使 HEAD/clean/可运行测试全过也不假过；用法错误 exit=2。
- 先例：prior v10-closure 真 clean-clone 1707 文件、21 项
  14 PASS / 4 FAIL / 3 BLOCKED，rerun 12 项 7 PASS / 5 FAIL exit=1。
  本地模拟不是独立 Actions、不是真机。

## 生成器 / 输入缺口（FAIL，未修源）

- 生成器输入不在仓：`split-deep/app`、`split-deep2/app`、`audit-fail-fix`；
  `build-gpt.cjs` 仓库内不可独立重建（副本实测 exit=1）。
- 仓库外相对依赖 5 处，干净克隆内不存在。

## 依赖缺口（FAIL/BLOCKED）

- 依赖未声明：无 `package.json`；`acorn` / `playwright-core` 走 HOME 本地路径。
- 锁定清单先例：playwright-core 1.66.1 / chromium_headless_shell 1260 /
  acorn 8.19.2 / node v24.22.1（prior deps-lock.json），未入仓自包含。
- tests/build 原样仍含 HOME 依赖 6 处（tests 5 + build 1）；
  patched 替代版存在但源文件未替换，须 GPT/老公决定是否入仓替换。
- 原 probe-db 干净环境 exit=1；probe-equiv 需仓库外原版 db.js，exit=2 BLOCKED；
  补丁版 probe-renderer 未装锁定 playwright/chromium 时 exit=2 BLOCKED（不假过），
  注入锁定路径后先例 20/20。

## 身份（sibling 实际拒绝路径）

- v10-fix11 `5a0d3523127cb735d93cf907b46b0eca47dbd2e1`（分支 v10-fix11-evidence）为本包父提交，
  workflow fetch `refs/heads/v10-fix11-evidence` tip 精确比较
  （安装 parent=tip、checkout fixed=tip 五步，身份绑定顺延）。
- v10-fix10 `6ff3438dc6629f7256376057e1c25dcd1d5010f7`（分支 v10-fix10-evidence）、
  v10-fix9 `078b84405cd073a629dc6eecea9d235d033b7320`（分支 v10-fix9-evidence）、
  v10-fix8 `630b2365decabaadc8a2ced318a7dd38aad047d3`（分支 v10-fix8-evidence）、
  v10-fix7 `48fe31f2d410eb432cb55419aa74fac951fe69a3`（分支 v10-fix7-evidence）、
  v10-fix6 `a44dc02474708899983e8665491550f8ef3dd415`（分支 v10-fix6-evidence）、
  v10-fix5 `e666392d69adb136bc24f7db5ce4e66bc6de2bd1`（分支 v10-fix5-evidence）、
  v10-fix4 `1e9c0f83806043e54dbec3633323d577041b684c`（分支 v10-fix4-evidence）、
  v10-fix3 `4b884cc1fa3623dfaf38d286257bfc79f7d7cf52`（分支 v10-fix3-evidence）、
  v10-fix2 `ce846c8a78912254745455f4c21357db6b67beca`（分支 v10-fix2-evidence）、
  v10-fix1 `897092bfefd60af79a7c30278cc3055fc62b6776`（分支 v10-fix1-evidence）祖先 tip 精确比较保留。
- 真实同父 sibling `bf0a93c1` 全称 `bf0a93c1760f9020807088ee4219d3050345c9f3`
  （v10-fix11-sibling-probe，父=v10-fix10）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != parent/evidence_tip。
- 真实同父 sibling `e4764b07` 全称 `e4764b07ed0e81067c3e8444b5ddec5c998dada3`
  （v10-fix10-sibling-probe，父=v10-fix9）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix10/evidence_tip_v10fix10。
- 真实同父 sibling `3b6523f4` 全称 `3b6523f4c2c5d37483140fa55cb3719f75e9867b`
  （v10-fix9-sibling-probe，父=v10-fix8）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix9/evidence_tip_v10fix9。
- 真实同父 sibling `5c9fc8de` 全称 `5c9fc8dea1aab4465bd061504a42625650c4fa05`
  （v10-fix8-sibling-probe，父=v10-fix7）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix8/evidence_tip_v10fix8。
- 真实同父 sibling `c4bf0913` 全称 `c4bf09130645c95f02ea3a3a2ebc3ba3291b3618`
  （v10-fix7-sibling-probe，父=v10-fix6）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix7/evidence_tip_v10fix7。
- 真实同父 sibling `66ac0c25` 全称 `66ac0c2515727eaacd36cf473a20fb9bfd4a39a0`
  （v10-fix6-sibling-probe，父=v10-fix5）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix6/evidence_tip_v10fix6。
- 真实同父 sibling `9ad9e068` 全称 `9ad9e068e7baaaeee08937d80379072eef370ba1`
  （v10-fix5-sibling-probe，父=v10-fix4）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix5/evidence_tip_v10fix5。
- 真实同父 sibling `af35c1e3` 全称 `af35c1e3b18c2d9cc500c798e4566f0cfaee6408`
  （v10-fix4-sibling-probe，父=v10-fix3）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix4/evidence_tip_v10fix4。
- 真实同父 sibling `de6f1f95` 全称 `de6f1f956656edc3794c7131b1dd964097ccdeeb`
  （v10-fix3-sibling-probe，父=v10-fix2）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix3/evidence_tip_v10fix3。
- 真实同父 sibling `29dfbc43` 全称 `29dfbc43d2565df206151c511de61e76ad547347`
  （v10-fix2-sibling-probe，父=v10-fix1）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix2/evidence_tip_v10fix2。
- 真实同父 sibling `bb7790d5` 全称 `bb7790d5302a732af900f3e4eedc635712c47089`
  （v10-fix1-sibling-probe，父=full-fix29）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_v10fix1/evidence_tip_v10fix1。
- 历史 fix28 sibling `ca1d8a6c` 全称 `ca1d8a6cfba5f977813078b7619a10f802331fd4`
  （v09-full-fix28-sibling-probe，父=full-fix27）workflow 实际拒绝：
  fetch sibling 分支、tip/parent 精确核验、tip != ancestor_fullfix28/evidence_tip28，
  永不当身份。

## 三版 / 真机（BLOCKED）

- 豪华/经典/安卓三版打包与真机验收未做；经典 1.0.89 主脚本截断禁装未解除，
  真 Win7 未测；安卓 Testin 21 台启动失败未解，真机启动未证。
- Windows 真机/Electron、真实商家旧库、断电中断、真实 1.0.69 材料/
  Authenticode 未验；unsigned；21:41 原始日志缺失。

## 834（保留，不回退）

- 严格口径 PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745 = 834。
- 历史口径 PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5 = 834。
- 同 834 唯一编号 R001-R025 + T001-T809；标签不符 6 项
  T548 T583 T630 T680 T681 T735。BLOCKED 745 未闭合，不宣称通过。
- 瘦身 CSV 原件引用祖先 full-fix29 SHA 处 mapping834/834-mapping-slim.csv，不复制。

## 闭合条件（未满足）

build 输入与依赖入仓自包含（或改自包含生成器）、patched 探针入仓替换、
deps-lock 入仓，再绑新 SHA 用本入口真 clean-clone + 独立双 runner 复跑；
三版真机另行验收。在此之前 V10 不能签 PASS。
