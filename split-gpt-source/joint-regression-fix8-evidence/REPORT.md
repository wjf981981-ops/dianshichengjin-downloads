# 联合回归 fix8 瘦身包报告（打包时快照）

状态说明（打包时快照）：本文件写于打包时，
当时本包尚未上传；上传后本包身份以远端回读为准
（远端分支 joint-regression-fix8-evidence 回读 SHA），父提交精确 =
联合回归 fix7 `4a6d3a87828a2c3833d334c7b1d0bb60db8aa915`
（分支 joint-regression-fix7-evidence），不以本快照文字为准。
自身 SHA 不自引用。unsigned。

结论：**NO-GO 维持，整体未闭合。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。顺序：U04 → M03 → S06 → V09 全量 →
V10 fix1..fix18 → 联合回归 → 联合回归 fix1 → 联合回归 fix2 → 联合回归 fix3 → 联合回归 fix4 → 联合回归 fix5 → 联合回归 fix6 → 联合回归 fix7 → **联合回归 fix8（本包）**。祖先
联合回归 fix7、联合回归 fix6、联合回归 fix5、联合回归 fix4、联合回归 fix3、联合回归 fix2、联合回归 fix1、联合回归、v10-fix18..fix1、full-fix29..fix1、S06 fix4..fix1、M03 fix15..fix1
全链逐级精确断言，fetch-depth 76，三十九代身份链。

## 五基准（固定 SHA + 独立 run）

| 阶段 | 固定 SHA | 独立 Actions run |
|---|---|---|
| U04 | b59e00810ef498c689b4764f8aeb8b99cca0a31d | 51593712131 |
| M03 | 3e271d76443d16a3f67d992bb1f29e77ac173530 | 51686634906 |
| S06 | 1c225a473fc590cc1f150503fa8092910e20044f | 51702638894 |
| V09-full | f63747581e6923d7c433d5223711ffd9bb418c5b | 51772054944 |
| V10 | d0e790b118dc4a4060f5023b9232cc098f08422c | 51806849372 |

## 身份绑定与 sibling（JR-AUDIT-IDENTITY-01）

绑联合回归 fix7 自身 SHA：workflow 双 runner fetch
`refs/heads/joint-regression-fix7-evidence`，evidence_tip 精确断言 =
4a6d3a87828a2c3833d334c7b1d0bb60db8aa915，安装段（checkout 前）
`test "$parent" = "$evidence_tip"` 且 `test "$parent" = "4a6d3a87828a2c3833d334c7b1d0bb60db8aa915"`
（parent=HEAD^^=联合回归 fix7；安装 fixed=HEAD^=联合回归 fix8
打包时未知、不与 tip 比较），顺序
fetch→tip 赋值→tip 精确断言→parent=tip 比较→parent 精确断言，
全部 checkout 前；checkout 后（HEAD=联合回归 fix8）五步严格顺序：
HEAD 检查（test HEAD=$fixed）→ fixed 重赋值（HEAD^）→
test "$fixed" = "4a6d3a87828a2c3833d334c7b1d0bb60db8aa915" → test "$fixed" = "$evidence_tip"
（即 tip=fixed(HEAD^)）→ test HEAD^ = "4a6d3a87828a2c3833d334c7b1d0bb60db8aa915"。
JR-AUDIT 显式段：再 checkout evidence_tip，断言 HEAD=tip 且
HEAD 精确 =4a6d3a87828a2c3833d334c7b1d0bb60db8aa915，父 HEAD^ 独立断言精确 =
联合回归 fix6 e4d0c159754bd4293ea608daa5857317135ce895，
sibling e3d4f6a4 与 HEAD 不等拒绝，随后 checkout 回 candidate
并复断言 HEAD^=tip、HEAD^ 精确 =4a6d3a87828a2c3833d334c7b1d0bb60db8aa915。
祖先链保留：联合回归 fix7 4a6d3a87828a2c3833d334c7b1d0bb60db8aa915（parent）、联合回归 fix6 e4d0c159754bd4293ea608daa5857317135ce895（ancestor_jointfix6）、
联合回归 fix5 36880af91a974aad6bfdd676b0497ccc64be12ed、联合回归 fix4 abfccb0eca96be9ff9152c567d9dec821db86be9、联合回归 fix3 08f5957104d6393c15f67a4901dcf72b9971ccc7、联合回归 fix2 791d0140d44ca7d111b5958445fa2f3f8fdca169、联合回归 fix1 ce36ff6f99ce3c4e06224ea6e5db098e8db88fa0、联合回归 2bd40e171794bf820f6dc409d1bb2bd6ced31c3c 及全部祖先逐级 caret+1 顺延，
fetch-depth 76，cat-file 逐级。错 SHA、同父 sibling 替代
tip/fixed/HEAD^/HEAD、错分支（joint-regression-fix6-evidence
冒充 fix6 分支）、删除/翻转/换序负测全拒绝，probe 真跑变异。
evidence_blob = `split-gpt-source/joint-regression-fix8-evidence/workflow-joint-regression-fix8.yml`，
installed/evidence blob 相等检查保留。
sibling e3d4f6a4（`e3d4f6a4078a526a182988c2de0b7ccd172e35e1`，
分支 joint-regression-fix7-sibling-probe，父=联合回归 fix6 e4d0c159754bd4293ea608daa5857317135ce895）
进 workflow 实际拒绝路径：fetch、tip/parent 精确断言、
sibling_parent 与 ancestor_jointfix6/evidence_tip_jointfix6 比较、
sibling_tip != parent 且 != evidence_tip、且 != checkout 后 HEAD；
REFERENCES sibling_negative 三字段精确。旧 sibling c1ceb8e3
（`c1ceb8e3dbfc1d1f0a7049c0713b75ef1701b839`，joint-regression-fix6-sibling-probe，
父=联合回归 fix5 36880af91a974aad6bfdd676b0497ccc64be12ed）拒绝比较顺延
ancestor_jointfix5/evidence_tip_jointfix5，
jointfix6_sibling_negative 三字段保留；427d1183
（`427d1183cc8ca66831d8593044256220b54d39f2`）jointfix5_sibling_negative 三字段保留；2b171533
（`2b1715332d4a127162095831cc6a2e1a4f36e9cb`）jointfix4_sibling_negative 三字段保留；92265df8
（`92265df8de99ea18e7b9a4403595d008b8938956`）jointfix3_sibling_negative 三字段保留；f912f6c7
（`f912f6c717f8a8dbba1790bb6063ce15462e3c6a`）jointfix2_sibling_negative 三字段保留；70c81de4
（`70c81de4e400b0231a5daeab98abf37fa0db0ac3`）jointfix1_sibling_negative 三字段保留；c6a68d84
（`c6a68d8439dcbbb9b5bf6c1d9482d5491b76bfa9`，joint-regression-sibling-probe，
父 v10-fix18）joint_sibling_negative 三字段保留；35ee8d25
（v10-fix18 sibling）fix18_sibling_negative 三字段；
96468b80/5dfd1f65/075b98d1/4f86cfb8/7d2814b6/9df4d098/bf0a93c1/
e4764b07/3b6523f4/5c9fc8de/c4bf0913/66ac0c25/9ad9e068/af35c1e3/
de6f1f95/29dfbc43/bb7790d5/ca1d8a6c 实际拒绝 + 三字段保留。

## 联合回归 JR-01..JR-05（跨模块合成真跑 + 负测）

- JR-01 安装完整性：合成安装树 + SHA-256 清单真校验，实际文件
  集合与清单登记集合精确相等；篡改、缺失、未登记多余文件
  （根目录/子目录/深层）负测全拒绝，恢复后复验通过。
- JR-02 数据迁移 + 严格十进制字符串金额转分：schema_version
  必须精确 =1，未知版本（0/2/3/'1'/null/1.5/NaN）拒绝；
  id 非法类型、重复 id、负金额、金额溢出返回
  migration_failed 且版本不变、原数据不变（成功/失败均快照
  核对）；约束先行，成功才升 1→2（元转分）。金额字段必须是
  严格十进制字符串（原始词法文本，如 "12.50"），BigInt 精确
  解析转分；Number 金额一律拒绝——String(Number) 不是原始
  十进制文本，JSON.parse('{"amount":0.30000000000000001}')
  已等于 0.3，精度在进入 amountFen 前已丢失、BigInt/toFixed
  无法恢复。原始 JSON 入口 migrateRawJson 扫描原文词法，
  裸数字 amount token（0.30000000000000001、
  1.23000000000000001、0.3、12.50）与超两位小数字符串
  （"0.30000000000000001"/"1.005"/"0.001"/"12.345"）全拒绝且
  原文/原数据/schema_version 不变；非严格格式（空/空格/正号/
  .5/12./01.50/1e3/千分位）拒绝；临界 "0.29"->29 分、
  "0.01"->1 分、"0.1"->10 分、"999999999.99" 精确、
  最大安全 "90071992547409.91"->9007199254740991 分通过，
  "90071992547409.92" 溢出拒绝（90071992547409.9 的 Number
  形式亦拒绝）。amountFen 源码无 toFixed、无 String( 恢复。
  workflow parents 未定义变量修复：parents="$(git rev-list
  --parents -n 1 HEAD)" 后检查 "$parents" 词数 =2（旧
  $ancestor_jointfix1s 未定义必挂），wfOk 正向锁定两行顺序，
  改名/删赋值/删检查/词数篡改负测全拒绝。
- JR-03 中断恢复 + healthy 严格布尔：健康标记 + 崩溃计数，
  崩溃环 ≥3 自动回退上一版本；typeof healthy!=='boolean' 一律
  manual_rollback 安全失败（"false"/"true"/0/1/null/{}/[]/
  undefined 全 manual_rollback，尤其 "false" 不得 stay、0 不得
  fallback）；回滚目标缺失/null/空/类型损坏/未安装/不可启动/
  记录损坏/与当前相同一律 manual_rollback；2 次不回退、健康
  标记保持当前、标记损坏走手动回滚负测。全部旧 JR-03 测试保留。
- JR-04 模块集成：明确模拟（simulated 标记 + synthetic
  simulation only 说明），订单 → 迁移后库 → 结账链真跑；
  正常优惠、负优惠/小数优惠拒绝、非法数量（0/负/小数/字符串）
  拒绝、非法金额、金额溢出、零价/优惠=总额边界校验；
  未迁移库 / 缺订单模块负测断链拒绝。
- JR-05 证据复现：五基准规范化序列化（键排序、分隔符 ,/:、
  U04/M03/S06/V09-full/V10 顺序）SHA-256 与独立固定预期
  `62b79567f82e47e9dde3b7ecf5d6f36ac9768171382cb1e7c50489a314a702da`
  精确比较（预期值硬编码于 probe，不由 REFERENCES 运行时导出，
  去恒真）；替换/顺序交换/遗漏/新增/run 篡改/预期字段篡改、
  SHA 换 sibling、排除记录删除、合成替代宣称负测全拒绝。

**合成不替代真材料**：JR 全部为合成路径，只证明模块逻辑链不互相
打架；不替代真实 1.0.69 材料、真实旧库、Windows/Android 真机、
Electron 实机、Authenticode 签名链证据。联合回归过 ≠ 可发布。

## 排除记录 V01-V08 / TS（不签）

V01 排除未签；V02 仅源码树排除未签；V03 limited 排除未签；
V04 limited 于 8122193e 关闭、本联合范围排除；V05 HOLD 排除未签；
V06 FAIL unsigned 排除未签；V07 limited 排除未签；
V08 FAIL unsigned 排除未签；TS 原型 2.0.0-alpha.5 未集成排除、NO-GO。
以上均不在本包验收范围，不得因本包通过而签 PASS。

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
BLOCKED 745 未闭合。rerun_v10 顺延 fix7（固定 SHA 4a6d3a87828a2c3833d334c7b1d0bb60db8aa915、
证据子目录 joint-regression-fix7-evidence、self-test 查 sibling
e3d4f6a4 与 c1ceb8e3/427d1183/2b171533/92265df8/f912f6c7/70c81de4/c6a68d84 等）。

## 本地验证

wrapper 两遍 PASS=1494 FAIL=0 SKIP=0（logs/runner-sim-wrapper-run1.log /
run2.log），HASHES 双验 checked=18 mismatch=0（logs/verify-hashes-dual.log），
rerun self-test 见 logs/v10-rerun-selftest.log。
Linux headless 模拟，非真机、非独立 Actions；Windows 结果以
独立 Actions 双 runner 为准，不以本地模拟冒充。
画圈截图 shots/joint-regression-fix8-circled.svg（红圈标 parent=tip 行）。

## 未闭合 BLOCKED（保留）

834 BLOCKED 745 未闭合；真实 1.0.69 材料缺失；unsigned /
Authenticode 未验；Windows/Android 真机未验；2026-12-23 21:41
原始失败日志缺失；V10 生成器/依赖/输入缺口（split-deep/app、
split-deep2/app、audit-fail-fix 不在仓，build-gpt.cjs 不可独立
重建，无 package.json）；经典版 1.0.89 禁装。静态全过前不建
audit、不跑 Actions；不合并 main、不打包、不部署。
