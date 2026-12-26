# 834 BLOCKED Evidence Closure Pack fix4

整体 NO-GO。只本地整理证据，未改业务源码，745项全部仍BLOCKED。双口径：严格74/14/1/745，历史749/5/75/5。

## GPT阻塞修复（fix3 B3/B7部分通过项，只修T583）
- 固定测试对象：t583-db.js为业务db.js（~/workspace/.dscj-build/app/db.js）逐字节副本入包，SHA256=e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13，可独立回读重算；probe直接require包内t583-db.js，自包含。
- busy_timeout差异解释：原证据5000；当前db.js第521行busy_timeout=1000（注释T012占用快速失败）+busyRetry总等待约3.5s（第4007-4018行，注释明示不再5秒x15次卡约85秒），源码在原证据后有意调小，非记录错误。
- 两口径真实复测（ranAt=2026-12-26T01:55:32.246172+00:00）：original5000由垫片拦截pragma改写1000->5000模拟原配置（不改业务源码，appliedBusyTimeouts=[5000]），持锁1802ms、aliveAt1800=true、释放后save ok rev=2 saveMs=1836、回读locked-save、quick_check=ok、PASS；current1000源码原样applied=[1000] saveMs=1892 PASS。见t583-probe.cjs/t583-probe-result.json。
- 适配器如实标：随包better-sqlite3为Windows PE原生二进制，Linux加载FAIL ERR_DLOPEN_FAILED invalid ELF header（nativeAttempt落盘），以node:sqlite垫片注入真实SQLite文件/锁语义；非Windows/Electron真机证明。
- 状态拆分：新增baseline_strict_status/closure_review_status/closure_review_basis三列（index/label-mismatches/t583-closure同步）。T583 baseline=BLOCKED_no_executable_probe历史基线保留不改写，closure_review=PROBE_PASS_BOTH_CALIBERS_AWAITING_STRICT_RELEASE；其余744 closure_review=NO_CLOSURE_REVIEW。B7其余5项（T548/T630/T680/T681/T735）解释保留未动，T583 mismatch/strict_block_reason/evidence_status/关闭结论一致指向待严格解除。
- 交叉一致性检查14项全过（见834-stats.json fix4.cross_checks）。

## 根因分类（fix4，与fix3同）
- 测试缺陷: 581
- 环境不可用: 6
- 代码缺陷: 98
- 真机待验证: 43
- 材料缺失: 1
- 未分类（探针退出根因未定位）: 8
- 需求缺失: 2
- 测试缺陷（标签矛盾）: 1
- 推测风险: 5

## evidence_status分布（fix4）
- BLOCKED_缺逐项可执行证据: 581
- BLOCKED_环境不可用: 6
- BLOCKED_产品异常待修复复测: 98
- BLOCKED_真机待验证: 43
- BLOCKED_材料缺失: 1
- BLOCKED_probe_nonzero_exit_根因未定位: 8
- BLOCKED_需求缺失待补规格: 2
- BLOCKED_标签矛盾关闭复核probe通过待严格解除: 1
- BLOCKED_推测风险待风险验证: 5

## SHA256逐文件校验输出（其余10文件，REPORT.md自身哈希登记于SHA256SUMS）
```
83c3def6292d7560266a26673ac66b5cac7fa09b5fc242161d67550325e687c6  834-blocked-index.csv: OK
b2770c5849972fa4bc7f470e3c2efcd7e4a238950f78e7d20f64dbd4f2d1f9f5  834-testdefect-recheck-candidates.csv: OK
645be779a05bfe886d3e637de8485d60c9433f9344e571cd1803301f9f2fb84d  834-unclassified.csv: OK
623d4db2305eb036e57d5df0516bc39e545bed326735fd07ad72c63aa5eda4ce  834-t583-closure.csv: OK
6a3618bcf60e1fb977d19f9271d7911219756a47fb483855b5dbebaa4bd87d63  834-label-mismatches.csv: OK
82c09f8d390fa631af5e8502f5f23aa5d28fc84ce6ddbe904d3d3bf2d3c876e2  834-detail.csv: OK
a587ac155ba51e3cb70d2010beed27490b8986a466c0be602f2fd78f0392d031  834-stats.json: OK
76f8e5be2119ecb1cc410dae7a02684e36eb0d0ae244a0a47198845e1771b322  t583-probe.cjs: OK
ed3d1470298bef1e2aa18a21c17a3924a549bf1c6e9684886ea52290dfa19e81  t583-probe-result.json: OK
e3d9d529977821ab447a08d992e3d2f979f0dabcf7c205e01d422cf66a102d13  t583-db.js: OK
```

## 文件
12个文本文件：834-blocked-index.csv（745逐项）/834-testdefect-recheck-candidates.csv（69）/834-unclassified.csv（8）/834-t583-closure.csv/834-label-mismatches.csv（6）/834-detail.csv（原始明细）/834-stats.json/t583-probe.cjs/t583-probe-result.json/t583-db.js（固定db.js副本）/REPORT.md/SHA256SUMS（登记其余11个文本文件哈希，自身不自登记）。截图PNG二进制不入仓、仅本地保留（push-files报invalid utf-8）。

## 未闭合
745全部仍BLOCKED。T583待严格口径按两口径probe解除判定；本包不解除任何一项。
