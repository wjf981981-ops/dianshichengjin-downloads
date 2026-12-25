# V10 fix2 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，V10 未闭合。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。顺序：U04 → M03 → S06 → V09 全量（fix29 双 runner
已过，run 51772054944）→ **V10 fix2（本包）** → 联合回归。
父提交拟 = V10 fix1 `897092bfefd60af79a7c30278cc3055fc62b6776`（分支 v10-fix1-evidence），
祖先 full-fix29..fix1、S06 fix4..fix1、M03 fix15..fix1 全链逐级精确断言，
fetch-depth 51。自身 SHA 以远端回读为准，不自引用。unsigned。

## GPT 四阻塞整改

- **F10-IDENTITY-01**：绑 fix1 自身 `897092bfefd60af79a7c30278cc3055fc62b6776`——workflow 双 runner
  fetch `refs/heads/v10-fix1-evidence`，evidence_tip 精确断言，
  安装 `test "$parent" = "$evidence_tip"`（parent=HEAD^^=fix1；
  安装 fixed=HEAD^=fix2 不与 tip 比较），顺序
  fetch→tip 赋值→tip 精确断言→parent=tip 比较，全部 checkout 前；
  checkout 后五步严格顺序：HEAD 检查 → fixed 重赋值（HEAD^）→
  fixed 精确 SHA 断言 → fixed=tip 比较 → HEAD^ 精确断言。
  真实同父 sibling `bb7790d5302a732af900f3e4eedc635712c47089`
  （v10-fix1-sibling-probe，父=full-fix29）负测 + REFERENCES 三字段。
- **F10-PROBE-02**：祖先链每代（fix1、full-fix29..17 共 14 代）
  fetch/tip 赋值/tip 断言/安装比较精确顺序门禁，代际顺序、
  checkout 比较顺序、祖先赋值先于本代 fetch、逐 caret 精确 SHA
  （安装+checkout）、cat-file 逐级；每代删除/错代负测真跑
  （参考 full-fix29 探针加厚）。evidence_blob =
  `split-gpt-source/v10-fix2-evidence/workflow-v10-fix2.yml`，
  installed/evidence blob 相等检查保留。
- **F10-SIBLING-03**：fix28 sibling
  `ca1d8a6cfba5f977813078b7619a10f802331fd4` workflow 负测
  （tip/parent/fix28 tip/祖先/checkout 身份变异全拒绝）+
  REFERENCES fix28_sibling_negative 三字段；历史 sibling 三字段保留。
- **F10-REPRO-04**：真 clean-clone 复跑入口 `v10/rerun_v10.py`——
  `--clone-url/--dest` 真克隆 + detach 固定 SHA，`--clone-dir` 只读；
  固定 SHA 精确、porcelain clean、输入/依赖逐项检查、
  真执行克隆内可运行测试（probe wrapper + HASHES 双验）并报真实
  exit code，缺口 FAIL/BLOCKED 非零退出（exit=1）。探针含 fixture
  克隆实测：clean/HEAD 过、可运行测试真执行、脏树/错 SHA 拒绝、
  缺口仍 exit=1。详见 v10/V10-REPRODUCE.md。

## V10 内容（缺口如实，未闭合）

生成器输入 split-deep/app、split-deep2/app、audit-fail-fix 不在仓，
build-gpt.cjs 不可独立重建；无 package.json，acorn/playwright-core 走 HOME；
tests/build HOME 依赖 6 处源未替换；probe-db 原版 exit=1、probe-equiv
exit=2 BLOCKED、补丁版 renderer 未装锁定依赖 exit=2 BLOCKED；
三版打包/真机 BLOCKED，经典 1.0.89 禁装、真 Win7 未测、安卓启动未证。
prior v10-closure：21 项 14 PASS/4 FAIL/3 BLOCKED，rerun 12 项 7/5 exit=1。

## 834（双口径保留）

严格 74/14/1/745，历史 749/5/75/5，同 834 唯一编号
R001-R025+T001-T809，标签不符 6 项 T548/T583/T630/T680/T681/T735。
BLOCKED 745 未闭合。瘦身 CSV 原件引用祖先 full-fix29 处，不复制。

## 本地验证

wrapper 两遍见 logs/runner-sim-wrapper-run1.log / run2.log，
HASHES 双验见 logs/verify-hashes-dual.log，
rerun self-test 见 logs/v10-rerun-selftest.log。
Linux headless 模拟，非真机、非独立 Actions。
画圈截图 shots/v10-fix2-circled.svg（红圈标 parent=tip 行）。

## 未闭合 BLOCKED

V10 生成器/依赖/输入缺口如上；独立 Actions 未跑（本包）；Windows 真机/
Electron、真实旧库、断电、1.0.69 材料/Authenticode 未验；unsigned；
21:41 日志缺失；834 BLOCKED 745。静态全过前不建 audit、不跑 Actions。
