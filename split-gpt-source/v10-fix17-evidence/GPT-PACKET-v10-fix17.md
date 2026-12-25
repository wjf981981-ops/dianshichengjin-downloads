# GPT 复审包：V10 fix17（打包时快照，NO-GO）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后以远端回读为准
（远端分支 v10-fix17-evidence 回读 SHA），不以本快照文字为准。

顺序已到 V10：V09 全量 fix29 双 runner 已过（run 51772054944）。
本包父提交精确 = V10 fix16 1a27be9eb33d1048200f5f4a2545c4e03ce1b613，
分支 v10-fix17-evidence，证据 split-gpt-source/v10-fix17-evidence/，
unsigned，main 不动，经典 1.0.89 禁装。V10 未闭合，NO-GO 维持。

请一次列全静态阻塞。修复 F10-FIX16-DIAG-01（唯一阻塞）：
fail_full 必须确认七字段 command/args/status/signal/error/
stdout/stderr 按序同行完整才不追加 DIAG；不完整无条件追加
完整 DIAG。负测：未跟踪文件名含 "DIAG command=" 伪装进
porcelain 输出仍追加全七字段；DIAG_FIELDS 逐字段删除/篡改、
diag_complete 删除、旧孤立子串检查恢复变异全拒绝。
F10-FIX15-DIAG-01 保留：所有子进程失败分支完整输出不截断，
git/测试脚本/Python/Git 不存在负测七字段。
F10-FIX14-WIN-01 保留：fix14 run 51803078860 Windows
PASS=737 FAIL=1；所有文本 open() encoding="utf-8"、子进程
utf-8 解码；workflow 双 runner setup-python 固定 3.12.7 +
V10_PYTHON=python 单一入口 + 版本断言；Windows UTF-8/缺
Python 负测；self-test 仍 exit0 + V10 NOT CLOSED + BLOCKED。
F10-FIX13-PROBE-01 保留：DOC_BANNED 独立规范清单三方精确校验，
v10/V10-REPRODUCE.md 只保留 F10-FIX10/F9/F8/F7 历史关闭记录、
无当前状态表述。本包 REPORT/GPT-PACKET 仍如实写 NO-GO
与未闭合，不弱化。
身份绑定顺延：绑 v10-fix16 自身
1a27be9eb33d1048200f5f4a2545c4e03ce1b613，fetch
refs/heads/v10-fix16-evidence tip 精确断言，安装 parent=tip
（parent=HEAD^^）、checkout fixed=tip 五步
（HEAD 检查→fixed=HEAD^→fixed 精确 SHA→fixed=tip→HEAD^ 精确），
probe 锁定顺序 + 删除/错代/错分支/翻转/换序负测，
安装 fixed=tip 错代比较负测拒绝。
证据状态文字快照口径保留，probe 锁定。
顺延 sibling 5dfd1f65（5dfd1f6594ce818d28715c9a1f073bf82658a274，
v10-fix16-sibling-probe，父 v10-fix15）实际拒绝 + REFERENCES 三字段；
075b98d1/4f86cfb8/7d2814b6/9df4d098/bf0a93c1/e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝保留。
evidence_blob workflow-v10-fix17.yml，fetch-depth 66，
二十九代祖先全链、834 双口径保留。
本地 wrapper 两遍 PASS=926 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机、非 Windows 证明。全过才建 audit/v10-fix17-rerun 只加
.github/workflows/v10-fix17.yml 跑双 runner，带回真实 run ID 不许编。
V10 未闭合项不得因本包通过而签 PASS。
