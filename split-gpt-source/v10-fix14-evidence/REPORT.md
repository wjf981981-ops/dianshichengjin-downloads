# V10 fix14 瘦身包报告（打包时快照）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后本包身份以远端回读为准
（远端分支 v10-fix14-evidence 回读 SHA），父提交精确 = V10 fix13
`a6b24cba2d824f6375cc3c3465156e835a795c71`（分支 v10-fix13-evidence），
不以本快照文字为准。自身 SHA 不自引用。unsigned。

结论：**NO-GO 维持，V10 未闭合。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。顺序：U04 → M03 → S06 → V09 全量（fix29 双 runner
已过，run 51772054944）→ V10 fix1 → fix2 → fix3 → fix4 → fix5 → fix6 → fix7 → fix8 → fix9 → fix10 → fix11 → fix12 → fix13 → **V10 fix14（本包）**
→ 联合回归。祖先 v10-fix12、v10-fix11、v10-fix10、v10-fix9、v10-fix8、v10-fix7、v10-fix6、v10-fix5、v10-fix4、v10-fix3、v10-fix2、v10-fix1、full-fix29..fix1、
S06 fix4..fix1、M03 fix15..fix1 全链逐级精确断言，fetch-depth 63。

## F10-FIX13-PROBE-01 修复 + 身份绑定顺延

DOC_BANNED 不再自引用自证：probe 内独立固定规范清单
DOC_BANNED_CANONICAL（27 词，与 DOC_BANNED 分开定义、不由其派生）
与 REFERENCES.json 的 doc_banned_canonical 三方精确校验
内容/数量/顺序（docBannedOk：长度相等且逐位相等）；
负测覆盖逐词删除、逐词替换、换序、逆序、增词、截断、
末词篡改，以及 REFERENCES 清单删除/替换/换序/缺失。
逐词状态负测与历史关闭负测全部保留：v10/V10-REPRODUCE.md
只保留 F10-FIX10/F9/F8/F7 历史关闭记录，无当前状态表述，
probe docClosed 验证无状态表述（中英文状态词全表）。
rerun_v10.py self-test 同步独立规范清单并与 REFERENCES
doc_banned_canonical 精确比对。本 REPORT 与 GPT-PACKET
仍如实写 NO-GO 与未闭合，不弱化（probe 锁定）。
身份绑定顺延：绑 v10-fix13 自身 SHA `a6b24cba2d824f6375cc3c3465156e835a795c71`：
workflow 双 runner fetch `refs/heads/v10-fix13-evidence`，evidence_tip
精确断言 = 该 SHA，安装 `test "$parent" = "$evidence_tip"`
（parent=HEAD^^=v10-fix13；安装 fixed=HEAD^=v10-fix14 不与 tip 比较，
错代 `fixed=tip` 安装比较为负测拒绝），顺序 fetch→tip 赋值→tip 精确
断言→parent=tip 比较，全部 checkout 前；checkout 后五步严格顺序：
HEAD 检查 → fixed 重赋值（HEAD^=v10-fix13）→ fixed 精确 SHA 断言 →
fixed=tip 比较 → HEAD^ 精确断言。probe 锁定命令顺序，删除/错代/
错分支/翻转/五步换序变异全拒绝。
二十六代（v10-fix13、v10-fix12、v10-fix11、v10-fix10、v10-fix9、v10-fix8、v10-fix7、v10-fix6、v10-fix5、v10-fix4、v10-fix3、v10-fix2、v10-fix1、full-fix29..17）
fetch/tip/比较精确顺序、逐 caret 精确 SHA（安装+checkout）、
cat-file 逐级、每代删除/错代负测保留。
evidence_blob = `split-gpt-source/v10-fix14-evidence/workflow-v10-fix14.yml`，
installed/evidence blob 相等检查保留。fetch-depth 63。
证据状态文字快照口径保留，probe 锁定。

## sibling 实际拒绝（顺延 + 保留）

- **7d2814b6**（v10-fix13 真实同父 sibling，`7d2814b6fcfd3790f7589cddccf1723c7134b030`，
  分支 v10-fix13-sibling-probe，父=v10-fix12）：进 workflow 实际拒绝路径——
  fetch sibling 分支、tip/parent 精确断言、parent 与
  ancestor_v10fix12 / evidence_tip_v10fix12 比较、替换身份实际拒绝
  `test "$sibling_v10fix13_tip" != "$parent"` 且 `!= "$evidence_tip"`；
  REFERENCES sibling_negative 三字段；probe 顺序锁定 +
  删除/错 SHA/错分支/错 parent/翻转拒绝变异（按块定位变异，
  共享 parent 比较行不掩盖缺检）。
- 保留：9df4d098（v10-fix12 sibling，父=v10-fix11，拒绝比较顺延为
  ancestor_v10fix12 / evidence_tip_v10fix12）、bf0a93c1（v10-fix11 sibling，父=v10-fix10）、e4764b07（v10-fix10 sibling，父=v10-fix9）、3b6523f4（v10-fix9 sibling，父=v10-fix8）、5c9fc8de（v10-fix8 sibling，父=v10-fix7）、c4bf0913（v10-fix7 sibling，父=v10-fix6）、
  66ac0c25（v10-fix6 sibling，父=v10-fix5）、9ad9e068（v10-fix5 sibling，
  父=v10-fix4）、af35c1e3（v10-fix4 sibling，父=v10-fix3）、
  de6f1f95（v10-fix3 sibling，父=v10-fix2）、
  29dfbc43（v10-fix2 sibling，父=v10-fix1）、
  bb7790d5（v10-fix1 sibling，父=full-fix29）、
  ca1d8a6c（full-fix28 sibling，父=full-fix27）实际拒绝路径 + 三字段
  （fix12_sibling_negative / fix11_sibling_negative / fix10_sibling_negative / fix9_sibling_negative / fix8_sibling_negative / fix7_sibling_negative / fix6_sibling_negative /
  fix5_sibling_negative / fix4_sibling_negative / fix3_sibling_negative /
  fix2_sibling_negative / fix1_sibling_negative / fix28_sibling_negative），
  历史 sibling 三字段保留。

## V10 内容（缺口如实，未闭合）

生成器输入 split-deep/app、split-deep2/app、audit-fail-fix 不在仓，
build-gpt.cjs 不可独立重建；无 package.json，acorn/playwright-core 走 HOME；
tests/build HOME 依赖 6 处源未替换；probe-db 原版 exit=1、probe-equiv
exit=2 BLOCKED；补丁版 renderer 未装锁定依赖 exit=2 BLOCKED；
三版打包/真机 BLOCKED，经典 1.0.89 禁装、真 Win7 未测、安卓启动未证。
prior v10-closure：21 项 14 PASS/4 FAIL/3 BLOCKED，rerun 12 项 7/5 exit=1。
真 clean-clone 入口 v10/rerun_v10.py 固定 SHA 顺延 v10-fix13，缺口非零退出保留。

## 834（双口径保留）

严格 74/14/1/745，历史 749/5/75/5，同 834 唯一编号
R001-R025+T001-T809，标签不符 6 项 T548/T583/T630/T680/T681/T735。
BLOCKED 745 未闭合。瘦身 CSV 原件引用祖先 full-fix29 处，不复制。

## 本地验证

wrapper 两遍 PASS=738 FAIL=0 SKIP=0（logs/runner-sim-wrapper-run1.log /
run2.log），HASHES 双验 checked=18 mismatch=0（logs/verify-hashes-dual.log），
rerun self-test 见 logs/v10-rerun-selftest.log。
Linux headless 模拟，非真机、非独立 Actions。
画圈截图 shots/v10-fix14-circled.svg（红圈标 parent=tip 行）。

## 未闭合 BLOCKED

V10 生成器/依赖/输入缺口如上；独立 Actions 未跑（本包）；Windows 真机/
Electron、真实旧库、断电、1.0.69 材料/Authenticode 未验；unsigned；
21:41 日志缺失；834 BLOCKED 745。静态全过前不建 audit、不跑 Actions。
