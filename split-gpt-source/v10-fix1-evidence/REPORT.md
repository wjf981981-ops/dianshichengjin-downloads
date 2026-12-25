# V10 fix1 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，V10 未闭合。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。顺序：U04 → M03 → S06 → V09 全量（fix29 双 runner
已过，run 51772054944，父任务提供、须独立核实）→ **V10（本包）** → 联合回归。
父提交拟 = V09 全量 fix29 `f63747581e6923d7c433d5223711ffd9bb418c5b`
（分支 v09-full-fix29-evidence），祖先全量 fix28..fix1、S06 fix4..fix1、
M03 fix15..fix1 全链逐级精确断言，fetch-depth 50。自身 SHA 以远端回读为准，
不自引用。unsigned。

## 绑定（以 fix29 瘦身结构为底，新写本包文件）

workflow 双 runner（ubuntu-24.04 + windows-2022）安装上下文 fetch
`refs/heads/v09-full-fix29-evidence`，evidence_tip 精确断言 = fix29 SHA，
`test "$parent" = "$evidence_tip"`（parent=HEAD^^=fix29；安装 fixed=HEAD^
=v10-fix1 自身、上传前未知，不得与 fix29 tip 比较），顺序
fetch→tip 赋值→tip 精确断言→parent=tip 比较，全部 checkout 前。
checkout 后五步严格顺序：HEAD 检查 → fixed 重赋值（HEAD^）→ fixed 精确
SHA 断言 → fixed=tip 比较 → HEAD^ 精确断言；4 条相邻交换负测真跑。
保留 fix28..fix17 十三代 fetch/tip/比较（安装 ancestor_fullfix28..17，
checkout parent/ancestor27_checkout..17_checkout），不混代。
evidence_blob = `split-gpt-source/v10-fix1-evidence/workflow-v10-fix1.yml`，
installed/evidence blob 相等检查保留，错误文件名/删检查负测保留。
绑 fix29 SHA 双断言（安装 parent、checkout fixed）。
真实同父 sibling `ca1d8a6cfba5f977813078b7619a10f802331fd4`
（v09-full-fix28-sibling-probe，父=fix27）及历史 sibling 三字段
（sha/branch/parent）REFERENCES 精确固定，改错/缺字段负测真跑。

## V10 内容（可复现，缺口如实）

见 v10/V10-REPRODUCE.md 与 v10/results.csv：
clean-clone 复跑入口 v10/rerun_v10.py（--self-test 只验如实报告逻辑；
--clone-dir 只读 fail-closed，缺输入 exit=1）。
未闭合：生成器输入 split-deep/app、split-deep2/app、audit-fail-fix 不在仓，
build-gpt.cjs 不可独立重建；无 package.json，acorn/playwright-core 走 HOME；
tests/build HOME 依赖 6 处源未替换；probe-db 原版 exit=1、probe-equiv
exit=2 BLOCKED、补丁版 renderer 未装锁定依赖 exit=2 BLOCKED；
三版打包/真机 BLOCKED，经典 1.0.89 禁装、真 Win7 未测、安卓启动未证。
prior v10-closure：21 项 14 PASS/4 FAIL/3 BLOCKED，rerun 12 项 7/5 exit=1。

## 834（双口径保留）

严格 74/14/1/745，历史 749/5/75/5，同 834 唯一编号
R001-R025+T001-T809，标签不符 6 项 T548/T583/T630/T680/T681/T735。
BLOCKED 745 未闭合。瘦身 CSV 原件引用父 fix29 处，不复制。

## 本地验证

wrapper 两遍见 logs/runner-sim-wrapper-run1.log / run2.log，
HASHES 双验见 logs/verify-hashes-dual.log，
rerun self-test 见 logs/v10-rerun-selftest.log。
Linux headless 模拟，非真机、非独立 Actions。
画圈截图 shots/v10-fix1-circled.svg（红圈标 parent=tip 行）。

## 未闭合 BLOCKED

V10 生成器/依赖/输入缺口如上；独立 Actions 未跑（本包）；Windows 真机/
Electron、真实旧库、断电、1.0.69 材料/Authenticode 未验；unsigned；
21:41 日志缺失；834 BLOCKED 745。静态全过前不建 audit、不跑 Actions。
