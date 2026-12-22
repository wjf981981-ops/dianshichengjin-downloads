# SHA 映射表（Gemini P0，2026-12-22）
仓库 wjf981981-ops/dianshichengjin-downloads，分支 main（证据目录提交，正式源码未集成）
唯一待审候选基线：f775c5b1d1833535d248a8a44b08a32282275a3d（HEAD 已核 list_commits）

| SHA | 父提交 | 时间(CST) | 内容 | 路径 |
|---|---|---|---|---|
| ecebd0b99823c24e10c84ba9da695ec86f35e3a6 | e160a32 | 12-22 19:34前 | 门禁证据，Actions success Run51047508984 | split-gpt-source/gpt-fix-gate-evidence/ |
| e130c5ee97379d9c06a11d13cf71874828835609 | ecebd0b | 12-22 20:03 | 第一阶段 equiv/renderer，GPT签PASS Run51052864453 | split-gpt-source/integration-prep-evidence/ |
| b7676ec421508911e7927190b82a23e59e7bb817 | e130c5e | 12-22 20:27 | Stage0账务116/安全/IPC548，gemini-probe2 19/3 FAIL | split-gpt-source/stage0-finance-security-ipc-evidence/ |
| d268df6c1d52e670bda71a2b04afb86773a3f3c9 | b7676ec | 12-22 20:59 | 10万加密备份恢复修复 221s→7.6s | split-gpt-source/backup-100k-evidence/ |
| 26dd7e5cfcb5353e60fcdf41e4669ee6f103d031 | d268df6 | 12-22 21:16 | Stage0探针原件+口径+workflow，probe2 21/1 | split-gpt-source/stage0-probes-evidence/ |
| 1a55cb4f0a549ad0fc75e8f131e7a25cc296b918 | 26dd7e5 | 12-22 21:18 | passHash旧预期修正 probe2 22/22，Actions249/249局部PASS | split-gpt-source/passhash-fix-evidence/ |
| f775c5b1d1833535d248a8a44b08a32282275a3d | 1a55cb4 | 12-22 21:45 | probe-obs路径/IPC夹具/workflow日志，本地RERUN PASS | split-gpt-source/stage0-rerun-fix-evidence/ |

拓扑：单链线性，无分叉；每包只新增证据目录文件，正式源码六文件未随提交改动（db.js mmap修复在本地正式源码，未集成未打包，如实登记）。
