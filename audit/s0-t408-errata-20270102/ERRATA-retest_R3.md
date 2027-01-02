# 勘误：retest_R3.md 复测摘要与原始重跑日志矛盾（2027-01-02）

原件 `originals/retest_R3.md`（SHA256 1faf8ad7f988db9001553215c5afe66f3eacb0a68c3f82c9b8cf8a1a6630be5a）逐字节保留、不回改；本勘误为其唯一纠正口径。原始重跑日志 `originals/rerun_R3-http.cjs.stdout.log`（SHA256 a62aeffbe615641ab4f3ab264885e529a2ddc81c78851fb6dcb5311e20d9f920，TOTAL 42 PASS / 6 FAIL）与机器结果 `originals/rerun_R3-http-result.json`（SHA256 f7e41f0338de7233cffef3b2835a1bc4f72135f52f3bd76970a9a42f6cfc5758）为准。

## 矛盾逐项
1. T408：摘要行44标「✅通过…服务重启后DB状态仍served」，且行51计数23通过、行54「原不通过已修复转通过」含T408。原始日志行31-33前三PASS（done/served回退409、读回served），行50第四断言FAIL（重启后served，login401/orders401）。摘要「通过」不成立，勘误为3PASS/1FAIL、正式FAIL_item未关闭；401为PIN/名册连锁，未证DB状态丢失。
2. T398（T408第四断言根因链）：摘要行42标「✅通过 改PIN后旧token401/旧PIN401/新PIN200」，原始日志行36-38三条全FAIL（旧token仍200、旧PIN仍200、新PIN401）。摘要通过不成立。
3. T365：摘要行34标「✅通过 退出后旧token401」，原始日志行6 FAIL（退出后旧token仍200）。摘要通过不成立。
4. T415：摘要行47记失败原因为「GET /kds/history=404无接口」，原始日志行40为401 unauthorized。失败结论不变，原因勘误为401连锁、非404接口缺失（与s0-final定性一致）。
5. 汇总计数：摘要行51「通过23/失败8/阻塞1」及行54修复转通过12项含T365/T398/T408，与原始日志矛盾；且摘要方法段自记R3-http「48子断言42过6败」与日志TOTAL一致，逐项表与自身方法计数不一致。若仅按日志把T365/T398/T408由通过改失败，32项算术为通过20/失败11/阻塞1——此为勘误算术说明，不改834正式台账。

## 口径
- historical_status「通过」系复测摘要标签，已勘误，不得引作正式关闭或S0通过依据。
- 834仍NO-GO（PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745，正式关闭增量+0）；T408主营业主链P0/次底座P0/745外，排S2出口、受S1底座PIN根因前置。
