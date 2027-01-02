# S0 T408复测摘要纠错报告（2027-01-02）

只证据，不改代码。834仍NO-GO（PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，正式关闭增量+0），T408正式仍FAIL_item未关闭（主营业主链P0/次底座P0/745外）。

## 六原件保留
originals/六份与s0-t408-raw-20270102逐字节一致（MANIFEST.csv清单，SHA复算一致）：initial_G13.md、retest_R3.md、rerun_R3-http.cjs.stdout.log、rerun_R3-http.cjs.stderr.log、rerun_R3-http-result.json、probe_R3-http.cjs。原件不回改，纠正只走勘误。

## 勘误（ERRATA-retest_R3.md）
retest_R3摘要行44标T408✅通过（含重启DB仍served）、行51计数通过23、行54修复转通过含T408，与原始日志行50 FAIL（login401连锁）矛盾；同源矛盾另有T398摘要通过vs日志行36-38三FAIL、T365摘要通过vs行6 FAIL、T415摘要404vs行40 401。勘误以原始日志+机器结果为准：T408为3PASS/1FAIL，汇总23/8/1不成立（勘误算术20/11/1，不改正式台账）。

## CSV同步
S0-FAIL14-EXPECTED1.csv仅改T408行historical_status（通过→勘误标注）并在evidence_pointer追加勘误指向；其余14行逐字段不变（脚本断言）。
