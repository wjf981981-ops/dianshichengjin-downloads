# vpack23 gate exit 绑定

基线 vpack22 `cb201a5364916e64a0982373e90e605e40bbfa0f`，证据基线
vpack21 `e5c8f7ab0bce004e133635e571e3eac41675f814` 原始探针日志。
NO-GO 维持，不自称通过；不打包/不转正/不部署/不覆盖原可用版。

## 规则（fail-closed）
- `PASS_item` 必须有 PASS 行点名该条目，且贡献 PASS 行的每个探针
  exit=0 且无致命 stderr（TypeError/ReferenceError/SyntaxError/
  ERR_INVALID_ARG_TYPE/PROBE FATAL/TIMEOUT 等）。
- PASS 行来自非零退出/致命 stderr/超时探针 => 降级
  `BLOCKED_probe_nonzero_exit`（不算 PASS，也不算 FAIL：崩溃前打印的
  断言不作为完整运行证据）。
- 任一 FAIL 行点名 => `FAIL_item`，与探针 exit 无关。
- T747 仅当结果 JSON 解析为 ok=false + schema_too_new + dbKept=true
  时才是 `EXPECTED_REJECTION`。
- 38 个探针的 probe-runs 记录与实际日志绑定：stdout bytes+sha256、
  stderr bytes 逐个复算。

## 结果
- vpack22 的 86 PASS 中 12 项降级：T557 T558 T559 T562 T566 T567
  T577 T581 T589 T590 T591 T619。原因：FD-probe.cjs exit=2，stderr
  为 TypeError [ERR_INVALID_ARG_TYPE]，运行未干净完成。
- 判定：PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 /
  BLOCKED_probe_nonzero_exit 12 / BLOCKED_no_executable_probe 611 /
  BLOCKED_suite_no_item_verdict 122。阻塞合计 745。
- gate 19/19；负测 9/9，每项负测同时要求 exit=1 且命中预期
  FAIL 诊断名（含把降级项改回 PASS、篡改干净探针 exit、伪造
  FD exit=0 并清致命 stderr、篡改 T747 JSON dbKept、伪造证据哈希）。
- 89 项已判定条目证据 path/bytes/sha256 复算 bad=0；10 个绑定源码
  哈希复算 bad=0；历史 749/75/5/5 不改判。
- 超时探针 R8-db.cjs exit=-9，未贡献任何条目判定行，gate 单独校验。

## 边界（如实）
745 项仍阻塞、834 未全闭合。探针 exit 值是 vpack21 probe-runs.csv
的维护者记录，gate 将判定绑定到该记录加实际日志 bytes/哈希；
仅凭日志不能独立证明记录的 exit 值本身。headless 非真机/非生产
better-sqlite3/真支付/真双机未覆盖。下一步父级把新 SHA 发 GPT 复核。

运行：`node gate-v23.cjs`（默认读 ../vpack21）；`node neg-test.cjs`；
`python3 verify-hashes.py`。
