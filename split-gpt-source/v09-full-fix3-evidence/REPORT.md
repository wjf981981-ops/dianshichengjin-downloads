# V09 全量 fix3 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = 全量 fix2 `cd98b835bff23ee8090b0a9b5054e3c969c779c0`
（祖先全量 fix1、S06 fix4..fix1、M03 fix15..fix1 全链精确断言，
fetch-depth 23）。自身 SHA 以远端回读为准，不自引用。unsigned。

## 为什么瘦身

胖包 push-files 上传 HTTP 413。本包以 fix2 瘦身包为底：不复制
u04/m03/s06 证据原件，REFERENCES.json 引用清单（固定 SHA+分支+
独立 Actions run ID），原件仍在 GitHub 对应 SHA 处：

- U04 fix67 `b59e00810ef498c689b4764f8aeb8b99cca0a31d`，分支
  v09-u04-fix67-evidence，run 51593712131 双 runner 成功已核实
  （Ubuntu 457/0/0、Windows 454/0/3）。
- M03 fix15 `3e271d76443d16a3f67d992bb1f29e77ac173530`，分支
  v09-m03-fix15-evidence，run 51686634906 双 runner 成功已核实。
- S06 fix4 `1c225a473fc590cc1f150503fa8092910e20044f`，分支
  v09-s06-fix4-evidence，run 51702638894 双 runner 70/0/0 已核实。

本地合并跑日志 logs/merged-local-run1.log / run2.log 为原全量包
本地真跑记录（U04 457 + M03 71 + S06 70 + 全量 32 = 630/0/0），
Linux headless 模拟，非真机、非独立 Actions。

## 本轮三修复（GPT fix2 静态复审三阻塞）

1. fix2 自身 SHA 绑定：workflow 安装上下文 parent=HEAD^^ 精确断言
   fix2 自身 SHA cd98b835bff23ee8090b0a9b5054e3c969c779c0；
   checkout fix3 后 fixed=HEAD^ 精确断言同一 SHA
   （test "$fixed" = "cd98b835..."，安装上下文 fixed=HEAD^ 是
   fix3 自身、上传前未知，故精确断言在 parent 与 checkout 后
   fixed 两处）。探针 fix2 自身 SHA 正测 + 真实同父 sibling
   `c0f5f5f9204745d45374d2f550f41521da8764e9`（分支
   v09-full-fix2-sibling-probe，父 = 全量 fix1 e05aa94，与 fix2
   同父）替换负测；保留错 SHA、祖先冒充、删断言、单 runner、
   浅 fetch、旧 sibling f95be2fb / eb8e36be 负测。
2. 834 完整 ID 集合：探针校验 ID 集合精确等于 R001-R025 +
   T001-T809（双向），伪 ID（X999 替换 T100、R026 替换 R001）
   变异负测必须拒绝，不只靠行数/唯一数。
3. 834 summary 交叉验证：summary JSON 历史四类
   （PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5）与严格四类
   （PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745）
   逐项与 CSV 实际统计比较，改任一数字负测必须失败。

834 映射 mapping834/834-mapping-slim.csv（五列瘦身 38,549 字节）
+ 834-mapping-summary.json 原样。BLOCKED 745 保留，不宣称通过。

## 834 口径对账（如实，不编）

- 严格口径：PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，
  合计 834。
- 历史口径：PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5，合计 834。
- 两口径同为 834 唯一编号 R001-R025 + T001-T809，差异来自严格
  重评级。两口径并列不合并；标签/证据不符 6 项
  （T548 T583 T630 T680 T681 T735）标注未擅改。
  834 BLOCKED 未闭合，不宣称通过。

## 本地验证（Linux headless 模拟，非真机、非独立 Actions）

wrapper 两遍数字见 logs/runner-sim-wrapper-run1.log / run2.log。
HASHES 双验见 logs/verify-hashes-dual.log。
画圈截图 shots/v09-full-fix3-circled.svg（红圈标 fix2 SHA 绑定行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron、
真实商家旧库、断电中断、真实 1.0.69 材料/Authenticode 未验；
unsigned；21:41 原始日志缺失；834 BLOCKED 745。静态全过前不建
audit 分支、不跑 Actions。下一步顺序：V09 全量 → V10 → 联合回归。
