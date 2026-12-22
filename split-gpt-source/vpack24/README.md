# vpack24 stderr SHA256 绑定 + clean clone 复验

基线 vpack23 `ce0d581f4523c3324d9d443347d6cb802e474832`，证据基线
vpack21 `e5c8f7ab0bce004e133635e571e3eac41675f814` 原始探针日志。
NO-GO 维持，不自称通过；不打包/不转正/不部署/不覆盖原可用版。

## 本包修正（GPT vpack23 缺口）
- `probe-stderr-manifest.csv`：38 探针 stderr 的 path/bytes/sha256/exit/fatal。
- `gate-v24.cjs` 新增 fail-closed 两项：
  - `stderr_manifest_38_exact`：38 行、探针集合与 probe-runs 精确一致。
  - `probe_stderr_sha256_bound_38`：每份 stderr 实际 bytes+sha256 对
    manifest、vpack21 evidence-manifest、probe-runs stderr_bytes 三方
    复算，fatal/exit 一致。同字节数篡改 stderr 内容也会被拒。
- 负测 12/12（exit=1 且命中预期诊断名），新增同字节篡改 stderr、
  伪造 manifest sha256、删 manifest 行；伪造 FD exit=0 并清 stderr
  现被 stderr 哈希绑定直接拒绝（diag=probe_stderr_sha256_bound_38）。

## clean clone 复验（历史固定证据 vs 本轮重跑，分开标注）
- 历史固定证据：vpack21 原始探针日志（未重跑探针）。
- 本轮重跑：全新 clone（blobless + sparse 仅 vpack21/vpack23 两目录，
  如实记录在 logs/cleanclone-raw.log），checkout 固定 SHA
  ce0d581f4523c3324d9d443347d6cb802e474832，rev-parse HEAD 一致，
  status 0 行；clone 内 tracked 脚本实跑：gate-v23 19/19 exit 0、
  neg-test 9/9 exit 0、verify-hashes total=10 mismatch=0 exit 0，
  原始 stdout/stderr/退出码在 logs/cleanclone-*.log；跑后 status 仍 0 行。
- vpack24 gate/neg 对 clone 内 vpack21 证据实跑：gate 21/21、
  neg 12/12（logs/gate.log、logs/neg.log）。

## 判定（不变）
PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 /
BLOCKED_probe_nonzero_exit 12 / BLOCKED_no_executable_probe 611 /
BLOCKED_suite_no_item_verdict 122。阻塞合计 745，历史 749/75/5/5 不改判。

## 边界（如实）
745 项仍阻塞、834 未全闭合。探针 exit 值是 vpack21 probe-runs.csv
维护者记录，gate 绑定到 stdout+stderr bytes/sha256；仅凭日志不能
独立证明记录 exit 本身。clean clone 为 sparse checkout（仅两目录），
非全仓文件检出。headless 非真机/非生产 better-sqlite3/真支付/
真双机未覆盖。下一步父级把新 SHA 发 GPT 复核。

运行：`node gate-v24.cjs`（默认读 ../vpack21）；`node neg-test.cjs`；
`python3 verify-hashes.py`。
