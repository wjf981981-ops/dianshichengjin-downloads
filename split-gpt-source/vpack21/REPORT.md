# vpack21 固定源码绑定原始证据

基线 clean clone 固定 SHA `d6707540b2dfc5cd9dfc1849fd568154296c0337`（vpack20）。老公已批准运行。
NO-GO 维持，不自称通过；不打包/不转正/不部署/不覆盖原可用版。

## 绑定方法
被测核心源码 10 文件 byte-identical 提交在本包 `source-app/`，
哈希在 `source-binding.json`；探针只改读 `DSCJ_APP` 环境变量指向
`source-app/`（其余逻辑未改），运行前哈希校验在
`logs/pre-run-verify.log`（10/10 PASS）。
38 探针逐个真跑，原始 stdout/stderr/结果 JSON 全量提交
`logs/probes/`（98 文件），`evidence-manifest.csv` 逐项
path/bytes/sha256，gate 逐项验证存在性/字节/哈希/路径对应。
834-ITEM-BOUND.csv 每条 PASS/FAIL/EXPECTED 带 evidence_paths
与对齐的 evidence_sha256、command、exit。
T747=EXPECTED_REJECTION，gate 解析 R8-db2-results.json 验证
ok=false、error=schema_too_new、dbKept=true。
index.html 单文件推送被拒 HTTP413，改以 9 分片提交于
source-app/index-parts/，gate 验证拼接 sha256 与绑定哈希一致。
负测：删 FAIL 证据/伪造 PASS 哈希/改 exit/T747 语义翻转/
篡改 source-app/删 evidence-manifest 行，全部须被 gate 拒绝。

## 结果
探针退出码 {'0': 29, '2': 2, '1': 6, '-9': 1}。
逐项判定 {'BLOCKED_no_executable_probe': 611, 'FAIL_item': 14, 'PASS_item': 86, 'BLOCKED_suite_no_item_verdict': 122, 'EXPECTED_REJECTION': 1}。历史 {'通过': 749, '阻塞': 75, '未测试': 5, '失败（局域网明文，商家已接受风险）': 3, '失败（性能P95未达标，FG部分通过）': 2} 不改判。

## 边界（如实）
阻塞项仍阻塞，未消除；headless 非真机/非生产 better-sqlite3/
真支付/真双机未覆盖。待 GPT 以新 SHA 独立复核。
