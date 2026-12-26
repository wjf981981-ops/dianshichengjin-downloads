# 834 BLOCKED Evidence Closure Pack fix2

整体 NO-GO。只本地整理证据，未改业务源码，745项全部仍BLOCKED，未把BLOCKED写成PASS。双口径并列不合并：严格74/14/1/745，历史749/5/75/5。

## GPT阻塞修复
- T703判定解析错误修正：名称「工具超时/失败」含失败字样，旧提取误判失败；证据判定段实为通过，改归测试缺陷，移出代码缺陷候选。
- 逐项重判（区分已复现代码缺陷/需求缺失/真机环境未验/推测风险，无依据不归代码）：T134真机待验证（未真关程序/重启实机）、T141真机待验证（真打印机未接）、T560需求缺失（默认值规格未定）、T587推测风险（>512MB未实测）、T710推测风险（万级库存未实测）、T716推测风险（RSS已测无阈值）、T719需求缺失（日志上限规格未定）、T728真机待验证（Windows/输入法冲突未验）、T730真机待验证（非中文区域Electron语言未验）、T696推测风险（O(n²)路径确认未实测全程）、T705推测风险（解压路径/zip炸弹未利用复现）。
- observed_product_finding：745项全部写证据判定段后的具体发现原文（截240字），不再是「产品异常发现（证据判定=…）」标签。
- evidence_verdict提取修正：按「/判定/」段定位（判定词表含✅/✅通过/❌/⚠️/⛔/阻塞·模拟通过），名称含失败不再误判；T426/T427/T444/T446/T472/T476的❌正确提取为失败。判定分布：{'通过': 541, '部分通过': 52, '阻塞': 26, '失败': 23, '不通过': 28, '阻塞·模拟通过': 19, '部分': 54, '未接通': 1, '待实机': 1}。
- T583重跑probe：accept-pack/03-tests/834-复测明细/内无T583专用probe脚本，grep仅命中834-分组原测/G18.md:35表格行（判定通过）；找不到probe如实标记，矛盾未闭合，未改判PASS，待补写probe重跑。
- 8未分类保留（探针退出根因未定位）：T557,T566,T567,T577,T581,T589,T590,T619。
- 代码缺陷候选由81降为69（重判12项移出）。

## 根因分类（fix2）
- 测试缺陷: 581
- 代码缺陷: 98
- 真机待验证: 43
- 未分类（探针退出根因未定位）: 8
- 环境不可用: 6
- 推测风险: 5
- 需求缺失: 2
- 材料缺失: 1
- 测试缺陷（标签矛盾）: 1

## SHA256逐文件校验输出（其余7文件，REPORT.md自身哈希登记于SHA256SUMS）
```
e45ba8d39db14d1a7cd14469e509e170226e51f2b20eef0b35888df6abe88d4f  834-blocked-index.csv: OK
b2770c5849972fa4bc7f470e3c2efcd7e4a238950f78e7d20f64dbd4f2d1f9f5  834-testdefect-recheck-candidates.csv: OK
645be779a05bfe886d3e637de8485d60c9433f9344e571cd1803301f9f2fb84d  834-unclassified.csv: OK
2d053beef1f3f35b751c39339c1eb8c73600b3f2492c802acd327f9a1ca90657  834-t583-closure.csv: OK
47200800e34534e84439117c3fda3129b45143f95942c40a43d16f0e53b25a17  834-label-mismatches.csv: OK
82c09f8d390fa631af5e8502f5f23aa5d28fc84ce6ddbe904d3d3bf2d3c876e2  834-detail.csv: OK
e6a4575ad1eec7bac1b7cab6dc2b7d1c2f4ae9a49463f021d5ce35549c3bbdf4  834-stats.json: OK
```

## 文件
9个文本文件：834-blocked-index.csv（745逐项）/834-testdefect-recheck-candidates.csv（69）/834-unclassified.csv（8）/834-t583-closure.csv/834-label-mismatches.csv（6）/834-detail.csv（原始明细）/834-stats.json/REPORT.md/SHA256SUMS（登记其余8个文本文件哈希，自身不自登记）。截图PNG二进制不入仓、仅本地保留（push-files报invalid utf-8）。

## 未闭合
745全部仍BLOCKED。解除须逐项满足retest_requirement并落盘新证据；本包不解除任何一项。
