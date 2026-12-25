# GPT 复审包：V10 fix14（打包时快照，NO-GO）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后以远端回读为准
（远端分支 v10-fix14-evidence 回读 SHA），不以本快照文字为准。

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父提交精确 = V10 fix13 a6b24cba2d824f6375cc3c3465156e835a795c71，
分支 v10-fix14-evidence，证据 split-gpt-source/v10-fix14-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。V10 未闭合，NO-GO 维持。

请一次列全静态阻塞。修复 F10-FIX13-PROBE-01：
DOC_BANNED 独立固定规范清单 DOC_BANNED_CANONICAL（probe 内
分开定义）+ REFERENCES doc_banned_canonical 三方精确校验
内容/数量/顺序（27 词逐位相等）；负测逐词删除、逐词替换、
换序、逆序、增词、截断、末词篡改，REFERENCES 清单
删除/替换/换序/缺失；逐词状态负测与历史关闭负测保留，
v10/V10-REPRODUCE.md 只保留 F10-FIX10/F9/F8/F7 历史关闭记录、
无当前状态表述。本包 REPORT/GPT-PACKET 仍如实写 NO-GO
与未闭合，不弱化。
身份绑定顺延：绑 v10-fix13 自身
a6b24cba2d824f6375cc3c3465156e835a795c71，fetch
refs/heads/v10-fix13-evidence tip 精确断言，安装 parent=tip
（parent=HEAD^^）、checkout fixed=tip 五步
（HEAD 检查→fixed=HEAD^→fixed 精确 SHA→fixed=tip→HEAD^ 精确），
probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测，
安装 fixed=tip 错代比较负测拒绝。
证据状态文字快照口径保留，probe 锁定。
顺延 sibling 7d2814b6（7d2814b6fcfd3790f7589cddccf1723c7134b030，
v10-fix13-sibling-probe，父 v10-fix12）实际拒绝 + REFERENCES 三字段；
9df4d098/bf0a93c1/e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝保留。
evidence_blob workflow-v10-fix14.yml，fetch-depth 63，
二十六代祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=738 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机。全过才建 audit/v10-fix14-rerun 只加
.github/workflows/v10-fix14.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
