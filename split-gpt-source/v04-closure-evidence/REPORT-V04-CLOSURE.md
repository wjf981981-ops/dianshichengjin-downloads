# V04 闭环证据：Python 九类破坏性负测 + 真 clean-clone

老公已多次批准运行 clone 脚本。NO-GO 维持，不自称 V04 通过；不扩 vpack25/834，
不打包、不部署、不覆盖原可用版。固定审核基准：`8122193ea49a766c1f044b0fed5aa7accb31eda2`（vpack17）。

## 1. 真 clean-clone（公开仓全新完整 clone，不复用旧目录）
- clone：`git clone https://github.com/wjf981981-ops/dianshichengjin-downloads.git /home/hatch/workspace/proactivity/v04-closure/cleanclone-20261222071300-11553/repo`（full，无 sparse/blobless/depth，新目录）
- checkout：`git -C /home/hatch/workspace/proactivity/v04-closure/cleanclone-20261222071300-11553/repo checkout --detach 8122193ea49a766c1f044b0fed5aa7accb31eda2`（直接 checkout 固定 SHA）
- HEAD actual：`8122193ea49a766c1f044b0fed5aa7accb31eda2`，match=true
- status porcelain 行数：0
- clone 内 Python verifier：`python3 verify-hashes.py`（cwd=split-gpt-source/vpack17），exit=0
- 原始日志：logs/cleanclone-clone.log、logs/cleanclone-checkout.log、
  logs/cleanclone-head.log、logs/cleanclone-status.log、logs/cleanclone-verify-hashes.log

## 2. Python 九类破坏性负测 + 正常基线（隔离副本，独立 subprocess，不用 JS 代替）
每案复制 baseline vpack17 到独立目录，只篡改 HASHES.csv（content-tamper 篡改 README.md 内容），
独立子进程运行 `python3 verify-hashes.py`。结果 10/10 PASS。

| case | command | expected_exit | actual_exit | expected_diagnostic | diagnostic_found | result | log | log_sha256 |
|---|---|---:|---:|---|---|---|---|---|
| baseline | `python3 verify-hashes.py` | 0 | 0 | verify total=13 mismatch=0 | true | PASS | logs/case-00-baseline.log | d27b3f441b9f7d17bfb550d2b7d7fea42803be2825294f58426d05eb6543f7cb |
| missing | `python3 verify-hashes.py` | 1 | 1 | MISMATCH HASHES.csv missing | true | PASS | logs/case-01-missing.log | e6da6c630aaa7cccfd051fce05077f4975551366d1a99690451396f6c901d543 |
| empty | `python3 verify-hashes.py` | 1 | 1 | MISMATCH HASHES.csv empty | true | PASS | logs/case-02-empty.log | 5995ee2faba2c94b96a837e83053e5e0df1796cd6eeec756d8af33be0915d054 |
| header-only | `python3 verify-hashes.py` | 1 | 1 | MISMATCH HASHES.csv row-count=0 expected=6 | true | PASS | logs/case-03-header-only.log | 9f9de12c9ab2352192d6d58d7ac16dbdac835d718e3e46f96dde695a8e4ed466 |
| delete-record | `python3 verify-hashes.py` | 1 | 1 | MISMATCH missing-record:README.md | true | PASS | logs/case-04-delete-record.log | 4a371e76321b1cd7243cb47ffc0d138491b6ad4d4c31bd7a7164574258215ecf |
| duplicate | `python3 verify-hashes.py` | 1 | 1 | MISMATCH duplicate:README.md | true | PASS | logs/case-05-duplicate.log | bc9096becce3c0f659f6d83d6aeaff927bd684fa1e707032a56690bc406da1d8 |
| extra | `python3 verify-hashes.py` | 1 | 1 | MISMATCH unexpected-path:extra.txt | true | PASS | logs/case-06-extra.log | 305470a954b5913aa16952222e2faffdca9f3b91c6a034ab96e36c62aae5568c |
| malformed-bytes | `python3 verify-hashes.py` | 1 | 1 | MISMATCH bad-bytes:README.md | true | PASS | logs/case-07-malformed-bytes.log | 0bb97190c2f1e08c9394eaaadaf722b89fc30d3a9ef50873f93b1bc509e33a53 |
| malformed-sha | `python3 verify-hashes.py` | 1 | 1 | MISMATCH bad-sha256:README.md | true | PASS | logs/case-08-malformed-sha.log | 849fc00a5ad84b003cf4de6832b7608e920a152a06cda039d0c56ae457026bf8 |
| content-tamper | `python3 verify-hashes.py` | 1 | 1 | MISMATCH README.md | true | PASS | logs/case-09-content-tamper.log | 0c453ef53bb58108e245789651234e9acdc5bb62c3b3372020d96c4cf784ef53 |

## 3. 证据日志清单（bytes / sha256）
| path | bytes | sha256 |
|---|---:|---|
| logs/case-00-baseline.log | 729 | d27b3f441b9f7d17bfb550d2b7d7fea42803be2825294f58426d05eb6543f7cb |
| logs/case-01-missing.log | 656 | e6da6c630aaa7cccfd051fce05077f4975551366d1a99690451396f6c901d543 |
| logs/case-02-empty.log | 646 | 5995ee2faba2c94b96a837e83053e5e0df1796cd6eeec756d8af33be0915d054 |
| logs/case-03-header-only.log | 921 | 9f9de12c9ab2352192d6d58d7ac16dbdac835d718e3e46f96dde695a8e4ed466 |
| logs/case-04-delete-record.log | 815 | 4a371e76321b1cd7243cb47ffc0d138491b6ad4d4c31bd7a7164574258215ecf |
| logs/case-05-duplicate.log | 819 | bc9096becce3c0f659f6d83d6aeaff927bd684fa1e707032a56690bc406da1d8 |
| logs/case-06-extra.log | 806 | 305470a954b5913aa16952222e2faffdca9f3b91c6a034ab96e36c62aae5568c |
| logs/case-07-malformed-bytes.log | 768 | 0bb97190c2f1e08c9394eaaadaf722b89fc30d3a9ef50873f93b1bc509e33a53 |
| logs/case-08-malformed-sha.log | 764 | 849fc00a5ad84b003cf4de6832b7608e920a152a06cda039d0c56ae457026bf8 |
| logs/case-09-content-tamper.log | 765 | 0c453ef53bb58108e245789651234e9acdc5bb62c3b3372020d96c4cf784ef53 |
| logs/cleanclone-checkout.log | 438 | ec9168bc35b68d81890ec46d2b7e844fa1d49f10fc105a3eb7569b8c039e6261 |
| logs/cleanclone-clone.log | 4089 | 12c2a13157f687dbb42f7f1aca0eaca4c5409d2f0a508da0f8249724ed41045a |
| logs/cleanclone-head.log | 661 | e7030489793709ae4f8624f0e3e4c9c00c53a3a106366f87bae1b20b5e24c930 |
| logs/cleanclone-status.log | 722 | 5329e50f068dff356e032130c88187a9363ae92e3404c4b2348f4a7c587e8323 |
| logs/cleanclone-verify-hashes.log | 666 | 3ddd22ff9305c87f13b6069b95097e2bd55fa0ed070a930a66c34f8dc8dce7b3 |

其余文件（README.md / REPORT-V04-CLOSURE.md / SUMMARY.json / results.csv）的
bytes+sha256 见 EVIDENCE-SHA256.csv（该清单列除自身外全部文件）。

边界：Linux VM headless，非 Windows 真机、非生产 better-sqlite3、非真支付/真双机；
834/V05-V10 不在本包范围。下一步父级把新固定 SHA 发 GPT 复核 V04。
