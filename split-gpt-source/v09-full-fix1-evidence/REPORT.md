# V09 全量 fix1 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = S06 fix4 `1c225a473fc590cc1f150503fa8092910e20044f`
（祖先 S06 fix3..fix1、M03 fix15..fix1 全链精确断言，fetch-depth 21）。
自身 SHA 以远端回读为准，不自引用。unsigned。

## 为什么瘦身

原全量包 202 文件 5.9M，push-files 上传 HTTP 413 失败。本包不复制
u04/m03/s06 证据原件，改为 REFERENCES.json 引用清单（固定 SHA+分支+
独立 Actions run ID），原件仍在 GitHub 对应 SHA 处：

- U04 fix67 `b59e00810ef498c689b4764f8aeb8b99cca0a31d`，分支
  v09-u04-fix67-evidence，run 51593712131 双 runner 成功已核实
  （Ubuntu 457/0/0、Windows 454/0/3）。
- M03 fix15 `3e271d76443d16a3f67d992bb1f29e77ac173530`，分支
  v09-m03-fix15-evidence，run 51686634906 双 runner 成功已核实。
- S06 fix4 `1c225a473fc590cc1f150503fa8092910e20044f`，分支
  v09-s06-fix4-evidence，run 51702638894 双 runner 70/0/0 已核实。
- 真实同父 sibling `eb8e36beb5452adb6d40f3f57ba45d965d197ed2`
  （分支 v09-s06-fix4-sibling-probe，父 = S06 fix3 39ae26a3）。

全量探针校验：引用清单精确值（含 sibling 冒充/错 run ID/缺关负测）、
workflow 绑定 S06 fix4 自身 SHA（parent=HEAD^^ 与 checkout 后
fixed=HEAD^ 双精确断言）、祖先链、双 runner、fetch-depth 正测；
错 SHA、祖先冒充、真实 sibling、删断言、单 runner、浅 fetch 负测；
包内无 u04/m03/s06 复制目录；保留的本地合并跑日志含三关与合并
SUMMARY。本地合并跑日志 logs/merged-local-run1.log / run2.log 为原
全量包本地真跑记录（U04 457 + M03 71 + S06 70 + 全量 32 = 630/0/0），
Linux headless 模拟，非真机、非独立 Actions。

## 834 口径对账（如实，不编）

- 严格口径：PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，
  合计 834。
- 历史口径：PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5，合计 834。
- 两口径同为 834 唯一编号（v09-closure 834-mapping.csv 逐项映射），
  差异来自严格重评级：大量历史 PASS 因证据不足降为 BLOCKED
  （PASS -675、BLOCKED +670、FAIL +9、UNTESTED 5 与 EXPECTED 1
  类别不同不可直接相减）。两口径并列不合并；标签/证据不符 6 项
  （T548 T583 T630 T680 T681 T735）标注未擅改。834 BLOCKED 未闭合，
  不宣称通过。

## 本地验证（Linux headless 模拟，非真机、非独立 Actions）

wrapper 两遍均 PASS=38 FAIL=0 SKIP=0，见
logs/runner-sim-wrapper-run1.log / run2.log。
HASHES 双验 checked=16 mismatch=0，见 logs/verify-hashes-dual.log。
画圈截图 shots/v09-full-fix1-circled.svg（红圈标 S06 fix4 SHA 绑定行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron、
真实商家旧库、断电中断、真实 1.0.69 材料/Authenticode 未验；
unsigned；21:41 原始日志缺失；834 BLOCKED 745。静态全过前不建
audit 分支、不跑 Actions。下一步顺序：V09 全量 → V10 → 联合回归。
