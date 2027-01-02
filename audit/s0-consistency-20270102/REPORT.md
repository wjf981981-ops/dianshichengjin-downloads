# S0出口一致性修订报告（2027-01-02）

只证据，不改代码、不关闭、不授权S1。834仍NO-GO（PASS 74/FAIL 14/EXPECTED_REJECTION 1/BLOCKED 745，正式关闭增量+0）。

## 本包修订（相对s0-t408-errata-20270102）
- T365/T398：CSV historical_status由「通过」同步为勘误标注（摘要误标，日志T365行6 FAIL、T398行36-38三FAIL），detail/evidence_pointer同步。
- T415：historical_status/detail同步401根因——R3日志行40 401系T398名册/PIN推送未生效连锁（无效token），非404接口缺失；本体其他、根因底座P0，随T398修复后复测。
- T408：仅evidence_pointer勘误路径更新至本包，定性不变（3PASS/1FAIL正式FAIL）。
- 其余11行逐字段不变（脚本断言changed=[T365,T398,T408,T415]）。
- R3计数统一口径见ERRATA：摘要23/8/1作废；旧最小勘误20/11/1亦不作最终计数（忽略T369/T379/T381/T385反向矛盾）；可引用仅R3-http子断言TOTAL 42PASS/6FAIL，CDP 44/4为另一探针不合并；32项逐项最终计数未证/不可合并，不伪造总数。CSV/勘误/audit三处口径一致。

## 六原件保留
originals/六份与s0-t408-raw/errata逐字节一致（MANIFEST.csv，SHA复算一致），原件不回改。
