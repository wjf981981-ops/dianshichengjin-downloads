# V10 fix3 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，V10 未闭合。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。顺序：U04 → M03 → S06 → V09 全量（fix29 双 runner
已过，run 51772054944）→ V10 fix2 → **V10 fix3（本包）** → 联合回归。
父提交拟 = V10 fix2 `ce846c8a78912254745455f4c21357db6b67beca`（分支 v10-fix2-evidence），
祖先 v10-fix1、full-fix29..fix1、S06 fix4..fix1、M03 fix15..fix1 全链逐级精确断言，
fetch-depth 52。自身 SHA 以远端回读为准，不自引用。unsigned。

## GPT 两阻塞整改（sibling 实际拒绝路径）

- **bb7790d5**（v10-fix1 真实同父 sibling，`bb7790d5302a732af900f3e4eedc635712c47089`，
  分支 v10-fix1-sibling-probe，父=full-fix29）：进 workflow 实际拒绝路径——
  fetch `refs/heads/v10-fix1-sibling-probe`、sibling_v10fix1_tip 精确断言、
  sibling_v10fix1_parent（tip^）精确断言 = full-fix29 且与
  ancestor_fullfix29 / evidence_tip29 比较、替换身份实际拒绝
  `test "$sibling_v10fix1_tip" != "$ancestor_v10fix1"` 且
  `!= "$evidence_tip_v10fix1"`。probe 锁定命令顺序（代际组后、blob 前、
  checkout 前逐行顺序），删除/错 SHA/错分支/错 parent/翻转拒绝变异全拒绝。
- **ca1d8a6c**（full-fix28 真实同父 sibling，`ca1d8a6cfba5f977813078b7619a10f802331fd4`，
  分支 v09-full-fix28-sibling-probe，父=full-fix27）：同上实际拒绝路径——
  fetch sibling 分支、tip/parent 精确核验、parent 与
  ancestor_fullfix27 / evidence_tip27 比较、
  `test "$sibling_fullfix28_tip" != "$ancestor_fullfix28"` 且 `!= "$evidence_tip28"`，
  probe 顺序锁定 + 删除/错 SHA/错分支/错 parent/翻转拒绝变异。
- 顺延同法：真实同父 sibling 29dfbc43（`29dfbc43d2565df206151c511de61e76ad547347`，
  分支 v10-fix2-sibling-probe，父=v10-fix1）实际拒绝路径 +
  REFERENCES sibling_negative 三字段；bb/ca 三字段保留
  （fix1_sibling_negative / fix28_sibling_negative），历史 sibling 三字段保留。

## 身份绑定（顺延）

workflow 双 runner fetch `refs/heads/v10-fix2-evidence`，evidence_tip
精确断言 = `ce846c8a78912254745455f4c21357db6b67beca`，安装 `test "$parent" = "$evidence_tip"`
（parent=HEAD^^=v10-fix2；安装 fixed=HEAD^=v10-fix3 不与 tip 比较），
顺序 fetch→tip 赋值→tip 精确断言→parent=tip 比较，全部 checkout 前；
checkout 后五步严格顺序：HEAD 检查 → fixed 重赋值（HEAD^）→
fixed 精确 SHA 断言 → fixed=tip 比较 → HEAD^ 精确断言。
十五代（v10-fix2、v10-fix1、full-fix29..17）fetch/tip/比较精确顺序、
逐 caret 精确 SHA（安装+checkout）、cat-file 逐级、每代删除/错代负测保留。
evidence_blob = `split-gpt-source/v10-fix3-evidence/workflow-v10-fix3.yml`，
installed/evidence blob 相等检查保留。fetch-depth 52。

## V10 内容（缺口如实，未闭合）

生成器输入 split-deep/app、split-deep2/app、audit-fail-fix 不在仓，
build-gpt.cjs 不可独立重建；无 package.json，acorn/playwright-core 走 HOME；
tests/build HOME 依赖 6 处源未替换；probe-db 原版 exit=1、probe-equiv
exit=2 BLOCKED、补丁版 renderer 未装锁定依赖 exit=2 BLOCKED；
三版打包/真机 BLOCKED，经典 1.0.89 禁装、真 Win7 未测、安卓启动未证。
prior v10-closure：21 项 14 PASS/4 FAIL/3 BLOCKED，rerun 12 项 7/5 exit=1。
真 clean-clone 入口 v10/rerun_v10.py 固定 SHA 顺延 v10-fix2，缺口非零退出保留。

## 834（双口径保留）

严格 74/14/1/745，历史 749/5/75/5，同 834 唯一编号
R001-R025+T001-T809，标签不符 6 项 T548/T583/T630/T680/T681/T735。
BLOCKED 745 未闭合。瘦身 CSV 原件引用祖先 full-fix29 处，不复制。

## 本地验证

wrapper 两遍 PASS=283 FAIL=0 SKIP=0（logs/runner-sim-wrapper-run1.log /
run2.log），HASHES 双验 checked=18 mismatch=0（logs/verify-hashes-dual.log），
rerun self-test 见 logs/v10-rerun-selftest.log。
Linux headless 模拟，非真机、非独立 Actions。
画圈截图 shots/v10-fix3-circled.svg（红圈标 sibling 实际拒绝行）。

## 未闭合 BLOCKED

V10 生成器/依赖/输入缺口如上；独立 Actions 未跑（本包）；Windows 真机/
Electron、真实旧库、断电、1.0.69 材料/Authenticode 未验；unsigned；
21:41 日志缺失；834 BLOCKED 745。静态全过前不建 audit、不跑 Actions。
