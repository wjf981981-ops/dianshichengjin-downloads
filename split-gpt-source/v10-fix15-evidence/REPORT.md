# V10 fix15 瘦身包报告（打包时快照）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后本包身份以远端回读为准
（远端分支 v10-fix15-evidence 回读 SHA），父提交精确 = V10 fix14
`496f645e913787912f12b92931947cfd0b5ebe49`（分支 v10-fix14-evidence），
不以本快照文字为准。自身 SHA 不自引用。unsigned。

结论：**NO-GO 维持，V10 未闭合。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。顺序：U04 → M03 → S06 → V09 全量（fix29 双 runner
已过，run 51772054944）→ V10 fix1 → fix2 → fix3 → fix4 → fix5 → fix6 → fix7 → fix8 → fix9 → fix10 → fix11 → fix12 → fix13 → fix14 → **V10 fix15（本包）**
→ 联合回归。祖先 v10-fix13、v10-fix12、v10-fix11、v10-fix10、v10-fix9、v10-fix8、v10-fix7、v10-fix6、v10-fix5、v10-fix4、v10-fix3、v10-fix2、v10-fix1、full-fix29..fix1、
S06 fix4..fix1、M03 fix15..fix1 全链逐级精确断言，fetch-depth 64。

## fix14 Windows 失败记录 + F10-FIX14-WIN-01 修复

fix14 独立 Actions run **51803078860**：Windows **PASS=737 FAIL=1**
（rerun self-test），本地 PASS=738。失败如实记录，不掩盖、不改数。
根因口径：rerun_v10.py 文本 open() 未写 encoding，Windows 默认
locale 编码读中文 JSON/MD 不可靠；probe 无条件 spawnSync('python3')，
Windows 上 python3 入口不保证存在/一致；子进程失败诊断不全。
本包修复：
- rerun_v10.py 所有文本 open() 明确 encoding="utf-8"（REFERENCES/
  834 summary/V10-REPRODUCE/package.json 四处），子进程 text 解码
  encoding="utf-8" errors="replace"，stdout/stderr reconfigure
  utf-8；probe 逐 open 锁定 + 逐个删除 encoding 负测 + gbk 替换
  负测 + python3 argv 恢复负测。
- probe 不再无条件依赖 python3：workflow 双 runner
  actions/setup-python@v5 固定 Python 3.12.7，job env
  V10_PYTHON=python 单一解释器入口，版本断言
  sys.version_info[:3]==(3,12,7)；probe 设 V10_PYTHON 时只用它，
  未设时以 --version 探测 python3/python；workflow 内无 python3，
  HASHES 双验改 "$V10_PYTHON"，probe 负测锁定版本未固定/
  setup-python 删除/V10_PYTHON 改 python3/回退 fallback。
- 子进程失败完整诊断：probe/run-probes/rerun_v10.py 失败打印
  command/args/status/signal/error/stdout/stderr（DIAG 行）。
- Windows 专项负测：中文 JSON/MD/27 词 UTF-8 字节精确（严格
  fatal 解码 + 原始字节包含）、逐词损坏/非法 UTF-8 字节拒绝；
  Python 不存在明确失败（error 非空、DIAG 全字段、不误报 PASS、
  不出现 V10 NOT CLOSED 冒充跑通）。
- self-test 仍 exit0 + V10 NOT CLOSED + BLOCKED，断言不删。
F10-FIX13-PROBE-01 保留：DOC_BANNED 独立固定规范清单三方精确
校验内容/数量/顺序，负测全保留；v10/V10-REPRODUCE.md 只保留
F10-FIX10/F9/F8/F7 历史关闭记录，无当前状态表述。本 REPORT 与
GPT-PACKET 仍如实写 NO-GO 与未闭合，不弱化（probe 锁定）。
身份绑定顺延：绑 v10-fix14 自身 SHA `496f645e913787912f12b92931947cfd0b5ebe49`：
workflow 双 runner fetch `refs/heads/v10-fix14-evidence`，evidence_tip
精确断言 = 该 SHA，安装 `test "$parent" = "$evidence_tip"`
（parent=HEAD^^=v10-fix14；安装 fixed=HEAD^=v10-fix15 不与 tip 比较，
错代 `fixed=tip` 安装比较为负测拒绝），顺序 fetch→tip 赋值→tip 精确
断言→parent=tip 比较，全部 checkout 前；checkout 后五步严格顺序：
HEAD 检查 → fixed 重赋值（HEAD^=v10-fix14）→ fixed 精确 SHA 断言 →
fixed=tip 比较 → HEAD^ 精确断言。probe 锁定命令顺序，删除/错代/
错分支/翻转/五步换序变异全拒绝。
二十七代（v10-fix14、v10-fix13、v10-fix12、v10-fix11、v10-fix10、v10-fix9、v10-fix8、v10-fix7、v10-fix6、v10-fix5、v10-fix4、v10-fix3、v10-fix2、v10-fix1、full-fix29..17）
fetch/tip/比较精确顺序、逐 caret 精确 SHA（安装+checkout）、
cat-file 逐级、每代删除/错代负测保留。
evidence_blob = `split-gpt-source/v10-fix15-evidence/workflow-v10-fix15.yml`，
installed/evidence blob 相等检查保留。fetch-depth 64。
证据状态文字快照口径保留，probe 锁定。

## sibling 实际拒绝（顺延 + 保留）

- **4f86cfb8**（v10-fix14 真实同父 sibling，`4f86cfb886810d0e98e67249eb8b5250c96fa277`，
  分支 v10-fix14-sibling-probe，父=v10-fix13）：进 workflow 实际拒绝路径——
  fetch sibling 分支、tip/parent 精确断言、parent 与
  ancestor_v10fix13 / evidence_tip_v10fix13 比较、替换身份实际拒绝
  `test "$sibling_v10fix14_tip" != "$parent"` 且 `!= "$evidence_tip"`；
  REFERENCES sibling_negative 三字段；probe 顺序锁定 +
  删除/错 SHA/错分支/错 parent/翻转拒绝变异（按块定位变异，
  共享 parent 比较行不掩盖缺检）。
- 保留：7d2814b6（v10-fix13 sibling，父=v10-fix12，拒绝比较顺延为
  ancestor_v10fix13 / evidence_tip_v10fix13）、9df4d098（v10-fix12 sibling，父=v10-fix11）、bf0a93c1（v10-fix11 sibling，父=v10-fix10）、e4764b07（v10-fix10 sibling，父=v10-fix9）、3b6523f4（v10-fix9 sibling，父=v10-fix8）、5c9fc8de（v10-fix8 sibling，父=v10-fix7）、c4bf0913（v10-fix7 sibling，父=v10-fix6）、
  66ac0c25（v10-fix6 sibling，父=v10-fix5）、9ad9e068（v10-fix5 sibling，
  父=v10-fix4）、af35c1e3（v10-fix4 sibling，父=v10-fix3）、
  de6f1f95（v10-fix3 sibling，父=v10-fix2）、
  29dfbc43（v10-fix2 sibling，父=v10-fix1）、
  bb7790d5（v10-fix1 sibling，父=full-fix29）、
  ca1d8a6c（full-fix28 sibling，父=full-fix27）实际拒绝路径 + 三字段
  （fix13_sibling_negative / fix12_sibling_negative / fix11_sibling_negative / fix10_sibling_negative / fix9_sibling_negative / fix8_sibling_negative / fix7_sibling_negative / fix6_sibling_negative /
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
真 clean-clone 入口 v10/rerun_v10.py 固定 SHA 顺延 v10-fix14，缺口非零退出保留。

## 834（双口径保留）

严格 74/14/1/745，历史 749/5/75/5，同 834 唯一编号
R001-R025+T001-T809，标签不符 6 项 T548/T583/T630/T680/T681/T735。
BLOCKED 745 未闭合。瘦身 CSV 原件引用祖先 full-fix29 处，不复制。

## 本地验证

wrapper 两遍 PASS=826 FAIL=0 SKIP=0（logs/runner-sim-wrapper-run1.log /
run2.log），HASHES 双验 checked=18 mismatch=0（logs/verify-hashes-dual.log），
rerun self-test 见 logs/v10-rerun-selftest.log。
Linux headless 模拟，非真机、非独立 Actions；Windows 结果以
独立 Actions 双 runner 为准，不以本地模拟冒充。
画圈截图 shots/v10-fix15-circled.svg（红圈标 parent=tip 行）。

## 未闭合 BLOCKED

V10 生成器/依赖/输入缺口如上；独立 Actions 未跑（本包）；Windows 真机/
Electron、真实旧库、断电、1.0.69 材料/Authenticode 未验；unsigned；
21:41 日志缺失；834 BLOCKED 745。静态全过前不建 audit、不跑 Actions。
