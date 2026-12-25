# V10 fix18 瘦身包报告（打包时快照）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后本包身份以远端回读为准
（远端分支 v10-fix18-evidence 回读 SHA），父提交精确 = V10 fix17
`a713cb6c4cea0bdd35712f560727d82c82a8d7fa`（分支 v10-fix17-evidence），
不以本快照文字为准。自身 SHA 不自引用。unsigned。

结论：**NO-GO 维持，V10 未闭合。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。顺序：U04 → M03 → S06 → V09 全量（fix29 双 runner
已过，run 51772054944）→ V10 fix1 → fix2 → fix3 → fix4 → fix5 → fix6 → fix7 → fix8 → fix9 → fix10 → fix11 → fix12 → fix13 → fix14 → fix15 → fix16 → fix17 → **V10 fix18（本包）**
→ 联合回归。祖先 v10-fix16、v10-fix15、v10-fix14、v10-fix13、v10-fix12、v10-fix11、v10-fix10、v10-fix9、v10-fix8、v10-fix7、v10-fix6、v10-fix5、v10-fix4、v10-fix3、v10-fix2、v10-fix1、full-fix29..fix1、
S06 fix4..fix1、M03 fix15..fix1 全链逐级精确断言，fetch-depth 67。

## F10-FIX17-PROBE-01 修复（GPT 唯一阻塞）

diagCompleteOk 不再只查 DIAG_FIELDS 清单与函数名：锁定
diag_complete() 实际逻辑逐行精确顺序——splitlines() 逐行、
pos = 0、line.find(field, pos)、pos = i + len(field) 推进、
for-else 全部七字段同行按序才 return True、否则 return False；
全局 out.find(field)、无 pos 的 line.find(field)、pos = i
不推进一律拒绝。语义变异负测全拒绝：七字段拆两行（join
splitlines / 整输出扫描）、相邻字段换序、删 pos 推进、
pos 不加 len、字段循环内重置 pos、全局 out.find、无 pos
find、删 pos 初始化、删缺字段 break、return True 无条件。
运行时真跑 diag_complete：同行按序 True，拆两行/相邻换序/
逆序/孤立伪装全 False。
F10-FIX16-DIAG-01 保留：fail_full 不以孤立子串
"DIAG command=" 判断 DIAG 已存在，七字段
command/args/status/signal/error/stdout/stderr 按序同行
才确认完整、不追加；不完整无条件追加完整 DIAG。未跟踪
文件名含 "DIAG command=" 伪装进 porcelain 输出时，最终
输出仍追加 DIAG command='git' 全七字段（probe 真跑负测）。
逐字段删除/篡改 DIAG_FIELDS、删除 diag_complete、恢复旧
孤立子串检查、只查首字段变异全拒绝。
F10-FIX15-DIAG-01 保留：check_clone/clone_fresh 所有子进程失败
分支完整输出 out，不截断、不只取末行，六分支 fail_full；
git 失败/checkout 失败/Git 不存在/测试脚本失败（300 字符首/中/末
标记全保留）/Python 不存在负测验证最终输出七字段；静态锁定无
[:120]/[:200]/[-1:]/tail 截断。
F10-FIX14-WIN-01 保留：fix14 独立 Actions run 51803078860
Windows PASS=737 FAIL=1（rerun self-test），本地 PASS=738；
rerun_v10.py 所有文本 open() 明确 encoding="utf-8"，子进程
utf-8 解码、stdout/stderr reconfigure utf-8；workflow 双
runner actions/setup-python@v5 固定 Python 3.12.7，job env
V10_PYTHON=python 单一解释器入口，版本断言
sys.version_info[:3]==(3,12,7)，probe 设 V10_PYTHON 只用它、
未设 --version 探测 python3/python，workflow 内无 python3；
Windows 中文 UTF-8 字节精确/缺 Python 负测保留；self-test
仍 exit0 + V10 NOT CLOSED + BLOCKED，断言不删。
F10-FIX13-PROBE-01 保留：DOC_BANNED 独立固定规范清单三方精确
校验内容/数量/顺序，负测全保留；v10/V10-REPRODUCE.md 只保留
F10-FIX10/F9/F8/F7 历史关闭记录，无当前状态表述。本 REPORT 与
GPT-PACKET 仍如实写 NO-GO 与未闭合，不弱化（probe 锁定）。
身份绑定顺延：绑 v10-fix17 自身 SHA `a713cb6c4cea0bdd35712f560727d82c82a8d7fa`：
workflow 双 runner fetch `refs/heads/v10-fix17-evidence`，evidence_tip
精确断言 = 该 SHA，安装 `test "$parent" = "$evidence_tip"`
（parent=HEAD^^=v10-fix17；安装 fixed=HEAD^=v10-fix18 不与 tip 比较，
错代 `fixed=tip` 安装比较为负测拒绝），顺序 fetch→tip 赋值→tip 精确
断言→parent=tip 比较，全部 checkout 前；checkout 后五步严格顺序：
HEAD 检查 → fixed 重赋值（HEAD^=v10-fix17）→ fixed 精确 SHA 断言 →
fixed=tip 比较 → HEAD^ 精确断言。probe 锁定命令顺序，删除/错代/
错分支/翻转/五步换序变异全拒绝。
三十代（v10-fix17、v10-fix16、v10-fix15、v10-fix14、v10-fix13、v10-fix12、v10-fix11、v10-fix10、v10-fix9、v10-fix8、v10-fix7、v10-fix6、v10-fix5、v10-fix4、v10-fix3、v10-fix2、v10-fix1、full-fix29..17）
fetch/tip/比较精确顺序、逐 caret 精确 SHA（安装+checkout）、
cat-file 逐级、每代删除/错代负测保留。
evidence_blob = `split-gpt-source/v10-fix18-evidence/workflow-v10-fix18.yml`，
installed/evidence blob 相等检查保留。fetch-depth 67。
证据状态文字快照口径保留，probe 锁定。

## sibling 实际拒绝（顺延 + 保留）

- **96468b80**（v10-fix17 真实同父 sibling，`96468b80a0b92781177d190f6dc63c484b1d0b3d`，
  分支 v10-fix17-sibling-probe，父=v10-fix16）：进 workflow 实际拒绝路径——
  fetch sibling 分支、tip/parent 精确断言、parent 与
  ancestor_v10fix16 / evidence_tip_v10fix16 比较、替换身份实际拒绝
  `test "$sibling_v10fix17_tip" != "$parent"` 且 `!= "$evidence_tip"`；
  REFERENCES sibling_negative 三字段；probe 顺序锁定 +
  删除/错 SHA/错分支/错 parent/翻转拒绝变异（按块定位变异，
  共享 parent 比较行不掩盖缺检）。
- 保留：5dfd1f65（v10-fix16 sibling，父=v10-fix15，拒绝比较顺延为
  ancestor_v10fix16 / evidence_tip_v10fix16）、075b98d1（v10-fix15 sibling，父=v10-fix14）、4f86cfb8（v10-fix14 sibling，父=v10-fix13）、7d2814b6（v10-fix13 sibling，父=v10-fix12）、9df4d098（v10-fix12 sibling，父=v10-fix11）、bf0a93c1（v10-fix11 sibling，父=v10-fix10）、e4764b07（v10-fix10 sibling，父=v10-fix9）、3b6523f4（v10-fix9 sibling，父=v10-fix8）、5c9fc8de（v10-fix8 sibling，父=v10-fix7）、
  c4bf0913（v10-fix7 sibling，父=v10-fix6）、66ac0c25（v10-fix6 sibling，父=v10-fix5）、
  9ad9e068（v10-fix5 sibling，父=v10-fix4）、af35c1e3（v10-fix4 sibling，父=v10-fix3）、
  de6f1f95（v10-fix3 sibling，父=v10-fix2）、
  29dfbc43（v10-fix2 sibling，父=v10-fix1）、
  bb7790d5（v10-fix1 sibling，父=full-fix29）、
  ca1d8a6c（full-fix28 sibling，父=full-fix27）实际拒绝路径 + 三字段
  （fix16_sibling_negative / fix15_sibling_negative / fix14_sibling_negative / fix13_sibling_negative / fix12_sibling_negative / fix11_sibling_negative / fix10_sibling_negative / fix9_sibling_negative / fix8_sibling_negative / fix7_sibling_negative / fix6_sibling_negative /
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
真 clean-clone 入口 v10/rerun_v10.py 固定 SHA 顺延 v10-fix17，缺口非零退出保留。

## 834（双口径保留）

严格 74/14/1/745，历史 749/5/75/5，同 834 唯一编号
R001-R025+T001-T809，标签不符 6 项 T548/T583/T630/T680/T681/T735。
BLOCKED 745 未闭合。瘦身 CSV 原件引用祖先 full-fix29 处，不复制。

## 本地验证

wrapper 两遍 PASS=972 FAIL=0 SKIP=0（logs/runner-sim-wrapper-run1.log /
run2.log），HASHES 双验 checked=18 mismatch=0（logs/verify-hashes-dual.log），
rerun self-test 见 logs/v10-rerun-selftest.log。
Linux headless 模拟，非真机、非独立 Actions；Windows 结果以
独立 Actions 双 runner 为准，不以本地模拟冒充。
画圈截图 shots/v10-fix18-circled.svg（红圈标 parent=tip 行）。

## 未闭合 BLOCKED

V10 生成器/依赖/输入缺口如上；独立 Actions 未跑（本包）；Windows 真机/
Electron、真实旧库、断电、1.0.69 材料/Authenticode 未验；unsigned；
21:41 日志缺失；834 BLOCKED 745。静态全过前不建 audit、不跑 Actions。
