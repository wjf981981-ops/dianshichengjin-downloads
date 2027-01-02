# 勘误与一致性口径：retest_R3.md 复测摘要 vs 原始重跑日志（2027-01-02）

原件 `originals/retest_R3.md`（SHA256 1faf8ad7f988db9001553215c5afe66f3eacb0a68c3f82c9b8cf8a1a6630be5a）逐字节保留、不回改；本文件为其唯一纠正口径，取代 s0-t408-errata-20270102 版勘误。原始重跑日志 `originals/rerun_R3-http.cjs.stdout.log`（SHA256 a62aeffbe615641ab4f3ab264885e529a2ddc81c78851fb6dcb5311e20d9f920）与机器结果 `originals/rerun_R3-http-result.json`（SHA256 f7e41f0338de7233cffef3b2835a1bc4f72135f52f3bd76970a9a42f6cfc5758）为准。

## 矛盾逐项（FAIL14相关四项）
1. T365：摘要行34标「✅通过 退出后旧token401」，日志行6 FAIL（退出后旧token仍200）。historical_status已同步勘误；4PASS/1FAIL，正式FAIL未关闭。
2. T398：摘要行42标「✅通过 旧token401/旧PIN401/新PIN200」，日志行36-38三FAIL（旧token200、旧PIN200、新PIN401），名册/PIN推送未生效，代码级根因未证。historical_status已同步勘误；正式FAIL未关闭。
3. T408：摘要行44标通过含重启served，日志行31-33前三PASS、行50第四FAIL（login401连锁，未证DB丢失）。3PASS/1FAIL，正式FAIL未关闭。
4. T415：摘要行47记404无接口，日志行40为401 unauthorized；顺序紧随T398行36-38，系无效token连锁，非history接口缺失/自身鉴权缺陷。本体其他、根因底座P0，随T398修复后复测；FB有效token历史全过仅历史证据。historical_status/detail已同步。

## R3计数统一口径（三层分开，禁止混引）
- 摘要原文计数（retest_R3行51-54）：32项 通过23/失败8/阻塞1，修复转通过12项含T365/T398/T408。此计数已被日志推翻，不得引用。
- 最小勘误算术（旧勘误口径）：仅把T365/T398/T408由通过改失败，得20/11/1。此算术忽略日志与摘要另四项反向矛盾（T369/T379/T381/T385摘要失败、日志对应断言PASS），故20/11/1亦不得作R3最终计数引用，仅保留说明旧勘误来源。
- 可引用计数只有子断言层：R3-http原始日志TOTAL 42 PASS/6 FAIL（48子断言，行51）；摘要方法段CDP 44过/4败（48子断言）为另一探针，两者不合并。32项逐项最终计数因摘要与重跑日志非同一运行证据、且四项反向矛盾未有同运行原始记录裁定，标**未证/不可合并**，不给出伪造统一总数。
- 无论何层计数，834正式台账不变：PASS 74/FAIL 14/EXPECTED_REJECTION 1/BLOCKED 745，NO-GO，关闭增量+0；historical_status「通过」不得引作正式关闭或S0通过依据。
