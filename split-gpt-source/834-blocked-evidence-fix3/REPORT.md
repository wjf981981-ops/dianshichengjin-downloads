# 834 BLOCKED Evidence Closure Pack fix3

整体 NO-GO。只本地整理证据，未改业务源码，745项全部仍BLOCKED，未把BLOCKED写成PASS。双口径并列不合并：严格74/14/1/745，历史749/5/75/5。

## GPT阻塞修复（fix2 FAIL项）
- 12项字段同步：T134/T141/T560/T587/T696/T703/T705/T710/T716/T719/T728/T730的evidence_status/missing/owner/retest/release/retest_requirement全部按新根因重写，不再沿用代码缺陷模板。evidence_status中「BLOCKED_产品异常待修复复测」由110降为98，与代码缺陷98逐项对应。
- T703：测试缺陷、无已观察产品异常，严格阻塞仅缺逐项probe，不安排代码修复。
- 真机4项：T134 Windows关程序重启、T141真打印机、T728 Windows/输入法、T730非中文区域Electron，复测动作均为对应真机验证。
- 需求2项：T560默认值规格、T719日志上限规格，先补规格定版，无规格不安排代码修复。
- 推测5项：T587/T696/T705/T710/T716逐项写明风险验证条件、数据规模与验收阈值（阈值未定的明示先定阈值），未复现不标已复现缺陷。
- T583专用probe已补写并真实重跑：t583-probe.cjs / t583-probe-result.json。外部连接BEGIN IMMEDIATE持写锁1802ms，1.8s时子进程save未完成，释放锁后save成功（rev=2，saveMs=1808），回读含locked-save，quick_check=ok，verdict=PASS，ranAt=2026-12-26T01:32:22.042524+00:00。真实db.js保存逻辑+真实SQLite文件锁；随包better-sqlite3为Windows原生二进制、Linux无法加载，以node:sqlite垫片注入，非Windows/Electron真机证明。当前db.js busy_timeout=1000+busyRetry（总等待约3.5s），与原证据busy_timeout=5000口径不同，如实记录。结论：原证据判定通过属实、历史阻塞标签错误，矛盾闭合；本包745仍BLOCKED不自行解除，待严格口径确认后更正标签解除。
- 交叉一致性检查16项全过（见834-stats.json fix3.cross_checks）：745唯一ID、全BLOCKED、root合计745、各root与evidence_status逐项对应、候选69全代码缺陷、未分类8保留、T583 probe PASS。
- 8未分类保留，候选69不变。

## 根因分类（fix3，与fix2同）
- 测试缺陷: 581
- 代码缺陷: 98
- 真机待验证: 43
- 未分类（探针退出根因未定位）: 8
- 环境不可用: 6
- 推测风险: 5
- 需求缺失: 2
- 材料缺失: 1
- 测试缺陷（标签矛盾）: 1

## evidence_status分布（fix3）
- BLOCKED_缺逐项可执行证据: 581
- BLOCKED_产品异常待修复复测: 98
- BLOCKED_真机待验证: 43
- BLOCKED_probe_nonzero_exit_根因未定位: 8
- BLOCKED_环境不可用: 6
- BLOCKED_推测风险待风险验证: 5
- BLOCKED_需求缺失待补规格: 2
- BLOCKED_材料缺失: 1
- BLOCKED_标签矛盾已闭合待严格解除判定: 1

## SHA256逐文件校验输出（其余9文件，REPORT.md自身哈希登记于SHA256SUMS）
```
8613cf884adfc07c0233161298598763e45da103359acd9c938dd1cb2619f80b  834-blocked-index.csv: OK
b2770c5849972fa4bc7f470e3c2efcd7e4a238950f78e7d20f64dbd4f2d1f9f5  834-testdefect-recheck-candidates.csv: OK
645be779a05bfe886d3e637de8485d60c9433f9344e571cd1803301f9f2fb84d  834-unclassified.csv: OK
7a4379b2cf551fd59e1b39f2e386e106017f2a8815bd95c3b2fff743f75856bd  834-t583-closure.csv: OK
a3ee0453787bb70c57fe4697f9c0d682d97e812f0978d533265e4d506c6cda75  834-label-mismatches.csv: OK
82c09f8d390fa631af5e8502f5f23aa5d28fc84ce6ddbe904d3d3bf2d3c876e2  834-detail.csv: OK
fa181ba386613c4beabb904e869442c52cab5c6897c9711f1cbce045db150fb0  834-stats.json: OK
d88e9f7cfcf7025ed163113d7964ce8b504e9b08849bb18f0b7a8bf8dd3eba4e  t583-probe.cjs: OK
62e6204413d8e0645346653d6d79b1872d9d27d670a247f40ee6ff8fff5ac0ad  t583-probe-result.json: OK
```

## 文件
11个文本文件：834-blocked-index.csv（745逐项）/834-testdefect-recheck-candidates.csv（69）/834-unclassified.csv（8）/834-t583-closure.csv/834-label-mismatches.csv（6）/834-detail.csv（原始明细）/834-stats.json/t583-probe.cjs/t583-probe-result.json/REPORT.md/SHA256SUMS（登记其余10个文本文件哈希，自身不自登记）。截图PNG二进制不入仓、仅本地保留（push-files报invalid utf-8）。

## 未闭合
745全部仍BLOCKED。解除须逐项满足retest_requirement并落盘新证据（T583待严格口径确认probe证据）；本包不解除任何一项。
