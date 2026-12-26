# 834 BLOCKED Evidence Closure Pack fix1

整体 NO-GO。只本地整理证据，未改业务源码，745项全部仍BLOCKED，未把BLOCKED写成PASS。

## GPT阻塞B1-B8修复
- B1 662测试缺陷逐条复核：以原始证据判定为准，严格原因（strict_block_reason）与根因（root_cause_category）分开；证据判定不通过/部分通过/部分/失败的81项改归代码缺陷（834-testdefect-recheck-candidates.csv，含T188/T242/T261/T280/T641/T658/T659/T671/T672/T673/T696/T713/T718等；T549原已代码缺陷保留）。
- B2 8未分类：探针非零退出与产品发现分开记录，退出根因未定位不判定产品（834-unclassified.csv）。
- B3 T583单独闭合：明细阻塞与证据通过矛盾单列（834-t583-closure.csv），未改判PASS，待重跑probe更正标签。
- B4 原始明细834-detail.csv已纳入本包。
- B5 SHA256SUMS只列实际提交的文本文件；截图PNG为二进制，push-files报invalid utf-8，故不入仓、仅本地保留（见下）。
- B6 新增字段strict_block_reason/observed_product_finding/root_cause_category/evidence_status/retest_requirement（另evidence_verdict）。
- B7 6标签差异保留解释（834-label-mismatches.csv）。
- B8 双口径并列不合并：严格74/14/1/745，历史749/5/75/5。

## 根因分类（fix1复核后）
- 测试缺陷: 580
- 代码缺陷: 110
- 真机待验证: 39
- 未分类（探针退出根因未定位）: 8
- 环境不可用: 6
- 材料缺失: 1
- 测试缺陷（标签矛盾）: 1

## 6标签差异
- T548 平台核对 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细=未测试 根因=环境不可用 mismatch=label=untested but nature=blocked (platform not connected) 定位=834-detail.csv:574
- T583 锁定 历史=BLOCKED 严格=BLOCKED_no_executable_probe 明细=阻塞 根因=测试缺陷（标签矛盾） mismatch=label=blocked but evidence verdict=pass, no blocked reason given 定位=834-detail.csv:609
- T630 升级断电 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细=未测试 根因=真机待验证 mismatch=label=untested but nature=blocked (needs Windows real device) 定位=834-detail.csv:656
- T680 损坏图片内容 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细=未测试 根因=代码缺陷 mismatch=label=untested but evidence verdict=fail (known defect) 定位=834-detail.csv:706
- T681 超大图片 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细=未测试 根因=代码缺陷 mismatch=label=untested but evidence verdict=fail (known defect) 定位=834-detail.csv:707
- T735 崩溃日志 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细=未测试 根因=代码缺陷 mismatch=label=untested but evidence verdict=fail (known defect) 定位=834-detail.csv:761

## 文件
入仓9个文本文件：834-blocked-index.csv（745逐项）/834-testdefect-recheck-candidates.csv（81）/834-unclassified.csv（8）/834-t583-closure.csv/834-label-mismatches.csv（6）/834-detail.csv（原始明细）/834-stats.json/REPORT.md/SHA256SUMS（SHA256SUMS登记其余8个文本文件哈希，自身不自登记）。
- 截图不入仓：本地路径 `~/workspace/proactivity/834-blocked-evidence-fix1/shots/834-blocked-fix1-circled.png`，SHA256 `9a03a590f413a0b37172b46f444427257a2d5d5b7d0ef95b7e75dd35e57e26b1`，仅本地保留。

## 未闭合
745全部仍BLOCKED。解除须逐项满足retest_requirement并落盘新证据；本包不解除任何一项。
