# GPT 复审包：联合回归 fix8（打包时快照，NO-GO）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后以远端回读为准
（远端分支 joint-regression-fix8-evidence 回读 SHA），不以本快照文字为准。

顺序：U04 → M03 → S06 → V09 全量 → V10 fix18 → 联合回归 →
联合回归 fix1 → 联合回归 fix2 → 联合回归 fix3 → 联合回归 fix4 → 联合回归 fix5 → 联合回归 fix6 → 联合回归 fix7 → 联合回归 fix8（本包）。父提交精确 = 联合回归 fix7
4a6d3a87828a2c3833d334c7b1d0bb60db8aa915，分支
joint-regression-fix8-evidence，证据
split-gpt-source/joint-regression-fix8-evidence/，unsigned，
main 不动，经典 1.0.89 禁装。整体未闭合，NO-GO 维持。
请一次列全静态阻塞。

## 五基准

| 阶段 | 固定 SHA | 独立 Actions run |
|---|---|---|
| U04 | b59e00810ef498c689b4764f8aeb8b99cca0a31d | 51593712131 |
| M03 | 3e271d76443d16a3f67d992bb1f29e77ac173530 | 51686634906 |
| S06 | 1c225a473fc590cc1f150503fa8092910e20044f | 51702638894 |
| V09-full | f63747581e6923d7c433d5223711ffd9bb418c5b | 51772054944 |
| V10 | d0e790b118dc4a4060f5023b9232cc098f08422c | 51806849372 |

## 修复项（JR-AUDIT-IDENTITY-01 + JR-01..JR-05）

- JR-AUDIT-IDENTITY-01：workflow 精确锁定联合回归 fix7 自身
  4a6d3a87828a2c3833d334c7b1d0bb60db8aa915，checkout 前后断言
  （fetch joint-regression-fix7-evidence tip 精确、安装
  parent=tip 且 parent 精确 =4a6d、checkout fixed=tip 五步
  即 tip=fixed(HEAD^)；再 checkout tip 断言 HEAD=tip、父
  HEAD^ 独立断言精确 =e4d0 e4d0c159754bd4293ea608daa5857317135ce895，
  sibling e3d4f6a4 e3d4f6a4078a526a182988c2de0b7ccd172e35e1 实际拒绝，
  checkout 回 candidate 复断言 HEAD^=tip；安装
  fixed=HEAD^=fix8 打包时未知不断言 =4a6d），错 SHA /
  sibling e3d4f6a4 替代 tip/fixed/HEAD^/HEAD / 错分支
  joint-regression-fix6-evidence 冒充 / 错父 fix6 负测全拒绝。
- JR-01：未登记多余文件拒绝（实际集合与清单精确相等，
  根/子目录/深层负测）。
- JR-02：schema_version 精确 =1 校验 + 金额严格十进制
  字符串输入（原始词法文本）BigInt 精确转分；Number 金额
  一律拒绝，禁 String(Number) 冒充原始文本（JSON
  0.30000000000000001 解析后已等于 0.3、精度已丢）；
  原始 JSON 词法扫描拒绝裸数字 token
  0.30000000000000001/1.23000000000000001/0.3/12.50 与
  超两位小数字符串，拒绝后原文/原数据/schema_version
  不变；"0.29"->29、最大安全 "90071992547409.91" 精确
  通过、"90071992547409.92" 溢出拒绝（90071992547409.9
  Number 形式亦拒绝）。
- JR-03：healthy 严格布尔（typeof!=='boolean' 一律
  manual_rollback，"false"/"true"/0/1/null/{}/[]/undefined
  负测）+ 回滚目标缺失/损坏/未安装/不可启动/与当前相同
  一律 manual_rollback 负测。
- JR-04：明确模拟标记，正常/负优惠/非法数量/金额边界校验。
- JR-05：独立固定预期 SHA-256
  62b79567f82e47e9dde3b7ecf5d6f36ac9768171382cb1e7c50489a314a702da
  规范化序列化比较，替换/顺序/遗漏/run 篡改负测，去恒真。

**合成不替代真材料**：JR 全部为合成路径，只证明模块逻辑链不互相
打架；不替代真实 1.0.69 材料、真实旧库、Windows/Android 真机、
Electron 实机、Authenticode 签名链证据。联合回归过 ≠ 可发布。

## 排除记录 V01-V08 / TS（不签）

V01 排除未签；V02 仅源码树排除未签；V03 limited 排除未签；
V04 limited 于 8122193e 关闭、本联合范围排除；V05 HOLD 排除未签；
V06 FAIL unsigned 排除未签；V07 limited 排除未签；
V08 FAIL unsigned 排除未签；TS 原型 2.0.0-alpha.5 未集成排除、NO-GO。
以上均不在本包验收范围，不得因本包通过而签 PASS。

身份绑定：绑联合回归 fix7 自身 4a6d3a87828a2c3833d334c7b1d0bb60db8aa915，
fetch refs/heads/joint-regression-fix7-evidence tip 精确断言，安装
parent=tip 且 parent 精确（parent=HEAD^^）、checkout fixed=tip 五步，
再 checkout tip 断言 HEAD=tip、父 e4d0 独立断言，probe 锁定
顺序 + 删除/错代/错分支/翻转/换序负测。sibling e3d4f6a4
（e3d4f6a4078a526a182988c2de0b7ccd172e35e1，
joint-regression-fix7-sibling-probe，父联合回归 fix6 e4d0c159754bd4293ea608daa5857317135ce895）实际拒绝 +
REFERENCES 三字段；c1ceb8e3（c1ceb8e3dbfc1d1f0a7049c0713b75ef1701b839）拒绝比较顺延
ancestor_jointfix5/evidence_tip_jointfix5 三字段保留（祖先 fix5 36880af91a974aad6bfdd676b0497ccc64be12ed、祖先 fix4 abfccb0eca96be9ff9152c567d9dec821db86be9）；427d1183
（427d1183cc8ca66831d8593044256220b54d39f2）三字段保留；2b171533（2b1715332d4a127162095831cc6a2e1a4f36e9cb）三字段保留；
92265df8（92265df8de99ea18e7b9a4403595d008b8938956）三字段保留；f912f6c7（f912f6c717f8a8dbba1790bb6063ce15462e3c6a）三字段保留；70c81de4（70c81de4e400b0231a5daeab98abf37fa0db0ac3）三字段保留；c6a68d84
（c6a68d8439dcbbb9b5bf6c1d9482d5491b76bfa9）三字段保留；
35ee8d25 及全部历史 sibling 实际拒绝保留。
evidence_blob workflow-joint-regression-fix8.yml，fetch-depth 76，
三十九代祖先全链、834 双口径保留。
保留项：F10-FIX17-PROBE-01 diagCompleteOk 锁定 diag_complete
实际逻辑（splitlines/pos/line.find(field, pos)/推进，语义变异
全拒绝）；F10-FIX16-DIAG-01 七字段完整确认才不追加 DIAG；
F10-FIX15-DIAG-01 子进程失败完整输出不截断、七诊断字段；
F10-FIX14-WIN-01 fix14 run 51803078860 Windows PASS=737 FAIL=1，
encoding="utf-8" + Python 3.12.7 双 runner 固定 + V10_PYTHON
单一入口；F10-FIX13-PROBE-01 DOC_BANNED 独立规范清单精确校验，
v10/V10-REPRODUCE.md 只保留历史关闭记录。本 REPORT 与
GPT-PACKET 仍如实写 NO-GO 与未闭合，不弱化（probe 锁定）。
834 双口径保留：严格 74/14/1/745，历史 749/5/75/5，
BLOCKED 745 未闭合。

本地 wrapper 两遍 PASS=1494 FAIL=0、HASHES checked=18 mismatch=0，
Linux 模拟非真机、非 Windows 证明。全过才建
audit/joint-regression-fix8-rerun 只加
.github/workflows/joint-regression-fix8.yml 跑双 runner，带回真实
run ID 不许编。未闭合项不得因本包通过而签 PASS。
## 未闭合 BLOCKED（保留）

834 BLOCKED 745 未闭合；真实 1.0.69 材料缺失；unsigned /
Authenticode 未验；Windows/Android 真机未验；2026-12-23 21:41
原始失败日志缺失；V10 生成器/依赖/输入缺口（split-deep/app、
split-deep2/app、audit-fail-fix 不在仓，build-gpt.cjs 不可独立
重建，无 package.json）；经典版 1.0.89 禁装。静态全过前不建
audit、不跑 Actions；不合并 main、不打包、不部署。
