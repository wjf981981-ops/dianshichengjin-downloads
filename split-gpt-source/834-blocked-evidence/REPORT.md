# 834 BLOCKED Evidence Closure Pack

整体 NO-GO。只本地整理证据，未改业务源码，未把 BLOCKED 写成 PASS。

## 固定来源
- 834清单: `/home/hatch/workspace/proactivity/v09-full-fix29-slim/staging/split-gpt-source/v09-full-fix29-evidence/mapping834/834-mapping-slim.csv` SHA256 `4c3dd1d9e1af7eb1b2b54c54626f53c5e0eac20e9680d5d29f6583a42d71c2d0` 行数 835（含表头）唯一ID 834（R001-R025+T001-T809）
- 汇总: `/home/hatch/workspace/proactivity/joint-regression-fix8-slim/staging/split-gpt-source/joint-regression-fix8-evidence/mapping834/834-mapping-summary.json` SHA256 `f1d5595602a980aeca1c4a009bc9b32c5a5e9c9303653c034e072bc4e2f84973`
- 原始明细: `/home/hatch/workspace/proactivity/accept-pack/03-tests/834-明细.csv` SHA256 `82c09f8d390fa631af5e8502f5f23aa5d28fc84ce6ddbe904d3d3bf2d3c876e2` 行数 835（含表头）
- 清单来源提交: v09-full-fix29 f63747581e6923d7c433d5223711ffd9bb418c5b（slim csv 原件在此祖先包，联合回归 fix8 dff8803a07bc100d26f0939babf8debc3354b1f0 汇总引用）

## 双口径（并列不合并）
- 严格: PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745 = 834
- 历史: PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5 = 834

## BLOCKED 745 严格原因
- BLOCKED_no_executable_probe: 611
- BLOCKED_suite_no_item_verdict: 122
- BLOCKED_probe_nonzero_exit: 12

## 五类归类（原始证据定位，逐项见索引 basis+evidence_loc）
- 代码缺陷: 29
- 测试缺陷: 662
- 材料缺失: 1
- 环境不可用: 6
- 真机待验证: 39
- 未分类: 8

分类规则优先级: 证据明示失败/缺陷→代码缺陷；probe非零退出且根因未定位→未分类保持BLOCKED；证据明示待/需实机→真机待验证；明示未接通/无沙箱/环境无→环境不可用；明示材料缺失→材料缺失；其余严格缺逐项可执行证据→测试缺陷。不凭名称推测。

## 6个标签不匹配（单列 834-label-mismatches.csv）
- T548 平台核对 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细状态=未测试 类别=环境不可用 mismatch=label=untested but nature=blocked (platform not connected) 定位=834-明细.csv:574
- T583 锁定 历史=BLOCKED 严格=BLOCKED_no_executable_probe 明细状态=阻塞 类别=测试缺陷 mismatch=label=blocked but evidence verdict=pass, no blocked reason given 定位=834-明细.csv:609
- T630 升级断电 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细状态=未测试 类别=真机待验证 mismatch=label=untested but nature=blocked (needs Windows real device) 定位=834-明细.csv:656
- T680 损坏图片内容 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细状态=未测试 类别=代码缺陷 mismatch=label=untested but evidence verdict=fail (known defect) 定位=834-明细.csv:706
- T681 超大图片 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细状态=未测试 类别=代码缺陷 mismatch=label=untested but evidence verdict=fail (known defect) 定位=834-明细.csv:707
- T735 崩溃日志 历史=UNTESTED 严格=BLOCKED_no_executable_probe 明细状态=未测试 类别=代码缺陷 mismatch=label=untested but evidence verdict=fail (known defect) 定位=834-明细.csv:761

## 文件
- 834-blocked-index.csv 745逐项索引（ID/模块组/名称/双口径/严格类别/五类/依据/缺失证据/责任方/复测入口/解除条件/证据定位）
- 834-unclassified.csv 未分类清单
- 834-label-mismatches.csv 6标签不匹配
- 834-stats.json 分类与分组统计
- SHA256SUMS

## 未闭合
745全部仍BLOCKED。解除须逐项满足索引 release 条件并落盘新证据；本包不解除任何一项。
