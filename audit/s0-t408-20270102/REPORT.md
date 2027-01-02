# S0 T408证据一致性补丁报告（2027-01-02）

只证据，不改代码，不自称S0通过、不授权S1。834仍NO-GO（PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，正式关闭增量+0）。

## 核查问题
s0-exit包称T408前三PASS（done/served回退409），但CSV摘要仍混有「done后提cooking=200、served后提pending=200、无rank守卫」，两处看似矛盾。须查原始日志前两回退409证据；无证据则保留200 FAIL、不标PASS。

## 结论：409证据存在，200与409是修复前后两阶段
- 初测200 FAIL：`full-test-table-20261221/groups/G13.md:29`（SHA256 b93fdbbf…e780）T408 ❌，done→cooking=200读回cooking、served→pending=200读回pending，KDS直写无rank守卫。
- 重跑409 PASS：原始日志 `vpack19-834-item/probe-out/R3-http.cjs.stdout.log`（7168字节/51行，SHA256 a62aeffb…920）第31行 `PASS T408 done回退cooking409 | 409 status_regression status=done`；第32行 `PASS T408 served回退pending409 | 409 status_regression status=served`；第33行读回仍served PASS。第50行第四断言 FAIL 重启后状态仍served，login401/orders401 unauthorized，为PIN/名册连锁，未证DB状态丢失。
- 机器结果佐证：`vpack19-834-item/work/R3-http-result.json`（SHA256 f7e41f03…758）T408四条ok=true,true,true,false，与日志逐条一致。复测摘要 `retest/groups/R3.md:44`（SHA256 1faf8ad7…be5a）同记409。

## CSV同步
`S0-FAIL14-EXPECTED1.csv` 仅改T408行四字段（qualification/detail_evidence_summary/evidence_pointer/fail_assertions）：摘要改两阶段标注、指针补原始日志31-33/50行及各文件SHA；其余14行逐字段不变（脚本断言changed=[T408]）。T408主营业主链P0/次底座P0/745外不变。

## 边界
前三PASS不等于T408通过：第四断言FAIL、正式仍FAIL_item未关闭，排S2营业主链出口、受S1底座PIN根因前置，修复后单项申请关闭。historical_status「通过」为复测标签，非正式关闭。
