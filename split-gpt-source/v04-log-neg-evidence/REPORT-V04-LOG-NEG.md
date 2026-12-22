# V04 LOG-SHA256.csv 十一类破坏性负测证据

固定基准 `8122193ea49a766c1f044b0fed5aa7accb31eda2`。GPT指出此前九类负测只篡改 HASHES.csv，未覆盖 LOG-SHA256.csv；本包补齐，并新增 bad-header、CSV malformed 两项。

- 真 clean-clone：全新 full clone，直接 checkout 固定 SHA，HEAD 一致，status porcelain 0 行（logs/cleanclone-*.log）。
- git status rc 检查 fail-closed：rev-parse/status 退出码写入 cleanclone-head-status.log，非 0 直接 SystemExit，不继续。
- 十一类负测+正常基线：隔离副本独立 subprocess，只篡改 LOG-SHA256.csv（content-tamper 篡改其列出的 logs/gate.stdout.log），12/12 PASS。
- GPT 独立复跑入口：`python3 rerun_log_neg.py --out rerun-out`（需可写大临时目录，如 TMPDIR 指向磁盘目录；全 PASS 才 exit 0）；维护者实际运行完整原始输出见 logs/rerun-entry-raw.log（exit=0）。
- 边界：Linux VM headless，非 Windows 真机；完整源码 NO-GO 维持，不自称 V04 通过。

| case | expected_exit | actual_exit | expected_diagnostic | result | log_sha256 |
|---|---:|---:|---|---|---|
| 00-baseline | 0 | 0 | verify total=13 mismatch=0 | PASS | 32d4bfaff6089330ce881b98a54f8e40ba40136bd86d0d004bf7b5c6994d500d |
| 01-missing | 1 | 1 | MISMATCH LOG-SHA256.csv missing | PASS | d57cdd0953050274ff1682394f66c1cc9eab19822afe26a2d00b55b6b1b2a78c |
| 02-empty | 1 | 1 | MISMATCH LOG-SHA256.csv empty | PASS | f00bd61f7cc7f8ee34a3c10bafcb03b2bb9598c7bdbce4e98c935c8f9530794b |
| 03-header-only | 1 | 1 | MISMATCH LOG-SHA256.csv row-count=0 expected=7 | PASS | a17d5b3f025e4e478d1f97898f0d560e6796fe5574cc62c0a61f8972dbe598d1 |
| 04-delete-record | 1 | 1 | MISMATCH missing-record:logs/cleanclone-raw.log | PASS | 8091f7e53c7579852d7bca9ae2b25edc43cbb23a06bcb12279a17a4238198d8f |
| 05-duplicate | 1 | 1 | MISMATCH duplicate:logs/cleanclone-raw.log | PASS | ae96109a92a19034d037c78b59b3d24ce6b71252ea189f80108b4e9dbd24743b |
| 06-extra | 1 | 1 | MISMATCH unexpected-path:extra.txt | PASS | 36c74596f51d006172d015db290dafc966465755d9cd90ec580309010056e352 |
| 07-malformed-bytes | 1 | 1 | MISMATCH bad-bytes:logs/cleanclone-raw.log | PASS | fe38638d18078537de54357ac8c525609aa3f2ff61b1389d08b02ab9fc00e85e |
| 08-malformed-sha | 1 | 1 | MISMATCH bad-sha256:logs/cleanclone-raw.log | PASS | 1878e3989eb33490498cbebbbe92f2b6dd79f5c031ed854b65c8f2b4d71203d9 |
| 09-content-tamper | 1 | 1 | MISMATCH logs/gate.stdout.log | PASS | 443b6cec44ca831c7d43f2e9bea698a7b69a24a5f3d246aa61736a68c6d3daf8 |
| 10-bad-header | 1 | 1 | MISMATCH LOG-SHA256.csv bad-header | PASS | d8fdeb1b249de22d6f1d2253af1d4c52a95a642155b93ae53ef6770b5c7f752e |
| 11-csv-malformed | 1 | 1 | MISMATCH malformed:logs/cleanclone-raw.log | PASS | d4305e208473731cee90c17436ac73765fb3e6a45dbdaae7e4d0fc6e3a3ef515 |
