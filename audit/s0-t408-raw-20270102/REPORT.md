# S0 T408原始证据补齐报告（2027-01-02）

只证据，不改代码。834仍NO-GO（PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，正式关闭增量+0），T408正式仍FAIL_item未关闭（主营业主链P0/次底座P0/745外）。

## 原件入包（6/6逐字节一致，清单MANIFEST.csv）
- originals/initial_G13.md ← full-test-table-20261221/groups/G13.md，6538字节，SHA b93fdbbf…e780。行29初测：done→cooking=200、served→pending=200，FAIL。
- originals/retest_R3.md ← full-test-table-20261221/retest/groups/R3.md，11347字节，SHA 1faf8ad7…be5a。行44复测摘要409。
- originals/rerun_R3-http.cjs.stdout.log ← vpack19-834-item/probe-out/，7168字节/51行，SHA a62aeffb…920。行31 done回退409 PASS、行32 served回退409 PASS、行33读回served PASS、行50重启served FAIL login401连锁。
- originals/rerun_R3-http.cjs.stderr.log，0字节空文件，SHA e3b0c442…855。
- originals/rerun_R3-http-result.json ← vpack19-834-item/work/，9747字节，SHA f7e41f03…758。T408 ok=true,true,true,false。
- originals/probe_R3-http.cjs ← vpack19-834-item/work/，26969字节，SHA 7b13217f…374。探针脚本原件。

## 覆盖说明
初测200与重跑409为修复前后两阶段；前三PASS不等于T408通过，第四断言401 FAIL未证DB丢失，受S1底座PIN根因前置，排S2出口单项关闭。
