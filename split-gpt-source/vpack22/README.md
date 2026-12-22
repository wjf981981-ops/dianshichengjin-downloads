# vpack22 gate 逐项判定

基线 vpack21 `e5c8f7ab0bce004e133635e571e3eac41675f814`。NO-GO 维持，不自称通过；不打包/不转正/不部署/不覆盖原可用版。

`gate-v22.cjs` 不信任登记表：从 vpack21 原始探针 stdout 日志（38 份）逐行解析
点名条目 ID 的 PASS/FAIL 行，独立重推全部 834 项判定（T747 解析结果 JSON
验证 schema_too_new 预期拒绝），再与 vpack21 `834-ITEM-BOUND.csv` 和本包
`834-GATE-VERDICT.csv` 逐项对账；同时复算 101 项已判定条目的证据
path/bytes/sha256（对 evidence-manifest）、command/exit（对 probe-runs）、
10 个绑定源码文件哈希（index.html 分片拼接），历史 749/75/5/5 不改判。
任一不一致 exit 1（fail-closed）。

结果：gate 14/14，重推与登记表 834/834 一致（mismatch=0）；
判定 PASS 86 / FAIL 14 / EXPECTED_REJECTION 1 /
BLOCKED_no_executable_probe 611 / BLOCKED_suite_no_item_verdict 122。
负测 7/7（翻判定/删行/改 fail_lines 全部被拒）。
`834-GATE-VERDICT.csv` 含每项 pass/fail 行数与 FAIL 断言原文。

边界：733 项仍阻塞、834 未全闭合；headless 非真机/非生产
better-sqlite3/真支付/真双机未覆盖。下一步父级把新 SHA 发 GPT 复核。

运行：`node gate-v22.cjs`（默认读 ../vpack21）；`node neg-test.cjs`；
`python3 verify-hashes.py`。
