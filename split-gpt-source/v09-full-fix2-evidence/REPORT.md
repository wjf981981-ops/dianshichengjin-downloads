# V09 全量 fix2 瘦身包报告（本地，未上传）

结论：**NO-GO 维持，不打包、不部署、不合并 main。** 经典版 1.0.89 禁装。
父提交拟 = 全量 fix1 `e05aa94df7981d0268c32c9e385494de77f0c583`
（祖先 S06 fix4..fix1、M03 fix15..fix1 全链精确断言，fetch-depth 22）。
自身 SHA 以远端回读为准，不自引用。unsigned。

## 为什么瘦身

fix2 胖包 204 文件 5.9M，push-files 上传会 HTTP 413。本包以
fix1 瘦身包为底：不复制 u04/m03/s06 证据原件，REFERENCES.json
引用清单（固定 SHA+分支+独立 Actions run ID），原件仍在 GitHub
对应 SHA 处：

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

## 本轮两修复（同胖包 fix2）

1. 自身 SHA 绑定：workflow 安装上下文 parent=HEAD^^ 精确断言
   fix1 自身 SHA e05aa94df7981d0268c32c9e385494de77f0c583；
   checkout fix2 后 fixed=HEAD^ 精确断言同一 SHA（安装上下文
   fixed=HEAD^ 是 fix2 自身、上传前未知，故精确断言在
   parent 与 checkout 后 fixed 两处，实质绑定不变）。
   探针自身 SHA 正测 + 真实同父 sibling
   `f95be2fb74d4478a92db20bfb07846dfd0bbefd2`（分支
   v09-full-fix1-sibling-probe，父 = S06 fix4，与 fix1 同父）
   替换负测；保留错 SHA、祖先冒充、删断言、单 runner、
   浅 fetch、旧 S06fix4 sibling
   `eb8e36beb5452adb6d40f3f57ba45d965d197ed2` 负测。
2. 834 映射纳入证据：mapping834/834-mapping-slim.csv
   （源 v09-closure 834-mapping.csv 瘦身：只留
   id/group/historical_mapped/strict_verdict/
   label_evidence_mismatch 五列，38,549 字节；原 evidence_summary
   长文未纳入）+ 834-mapping-summary.json 原样。
   探针真解析校验：总数 834、唯一编号 834、严格
   PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745、
   历史 PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5 精确分类数、
   六项标签差异 T548/T583/T630/T680/T681/T735 精确集合，
   并有删行/重号/改分类/清标/加标变异负测。BLOCKED 745 保留，
   不宣称通过。

## 834 口径对账（如实，不编）

- 严格口径：PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，
  合计 834。
- 历史口径：PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5，合计 834。
- 两口径同为 834 唯一编号（mapping834 逐项映射），差异来自严格
  重评级：大量历史 PASS 因证据不足降为 BLOCKED。两口径并列不
  合并；标签/证据不符 6 项（T548 T583 T630 T680 T681 T735）
  标注未擅改。834 BLOCKED 未闭合，不宣称通过。

## 本地验证（Linux headless 模拟，非真机、非独立 Actions）

wrapper 两遍数字见 logs/runner-sim-wrapper-run1.log / run2.log。
HASHES 双验见 logs/verify-hashes-dual.log。
画圈截图 shots/v09-full-fix2-circled.svg（红圈标 fix1 SHA 绑定行）。

## 未闭合 BLOCKED

独立 Actions 未跑；Windows 真机/Electron、
真实商家旧库、断电中断、真实 1.0.69 材料/Authenticode 未验；
unsigned；21:41 原始日志缺失；834 BLOCKED 745。静态全过前不建
audit 分支、不跑 Actions。下一步顺序：V09 全量 → V10 → 联合回归。
