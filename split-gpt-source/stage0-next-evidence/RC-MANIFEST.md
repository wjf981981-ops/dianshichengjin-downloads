# RC Manifest 冻结映射（Gemini 要求，2026-12-22）

仓库 wjf981981-ops/dianshichengjin-downloads，main 线性链。候选标识按累积顺序映射如下
（完整 SHA 与提交信息经 list_commits 读回核对，2026-12-22 本轮）：

| # | 短标识 | 完整 SHA | 提交信息（原文） | 角色 |
|---|---|---|---|---|
| 1 | ecebd0b | ecebd0b99823c24e10c84ba9da695ec86f35e3a6 | gpt fix gate evidence batch9 | gate 证据基座（Actions Run 51047508984 已通过该代） |
| 2 | e130c5e | e130c5ee97379d9c06a11d13cf71874828835609 | phase1 equiv renderer actions pack baseline ecebd0b | 第一阶段 equiv/renderer 复跑包 |
| 3 | b7676ec | b7676ec421508911e7927190b82a23e59e7bb817 | stage0 finance security ipc evidence | Stage0 原包（账务/安全/IPC 取证） |
| 4 | d268df6 | d268df6c1d52e670bda71a2b04afb86773a3f3c9 | backup-100k encrypted restore quick_check mmap fix evidence | 备份/恢复修复证据 |
| 5 | 26dd7e5 | 26dd7e5cfcb5353e60fcdf41e4669ee6f103d031 | stage0 snapshot index parts 4-6 rerun hashes | Stage0 快照索引补包 |
| 6 | 1a55cb4 | 1a55cb4f0a549ad0fc75e8f131e7a25cc296b918 | passhash probe expectation fix rerun evidence | passHash 探针口径修复 |
| 7 | f775c5b | f775c5b1d1833535d248a8a44b08a32282275a3d | stage0 rerun fix batch | Stage0 rerun 修复批末端 |
| 8 | fae65cc | fae65cc16b2b121c2bf90bb44031fb21eb8d3864 | kdsReject token NULL fix + V06 assertion evidence | KDS 拒绝 token NULL 修复（父 0e81ec1 gemini mapping） |
| 9 | 509a8bc | 509a8bc3a47d6e6326f95f8b413a2f843db4307a | kds fix into product source + rebuild evidence | KDS 修复进产品源+重建 |
| 10 | dccde94 | dccde94de313cf1b884f523af91feaf5380d808f | v06-split-sync evidence | V06 修复同步拆分源 |
| 11 | a4435a8 | a4435a8be43046ed96963d7771484111c76b1837 | ast3 residual fix + snapshot hash consistency evidence | 3 AST helper 拆分+快照哈希一致（本轮基线，GPT 审查仍 NO-GO） |
| 12 | 本轮新 SHA | （上传后读回填入 REPORT.md） | stage0 next: V06-491 gate + V06-555 downgrade semantics + negative/helper tests | 本证据包 |

说明：
- 链上另有未列入候选标识的中间提交（batch 分片、0e81ec1 gemini mapping、stage0 rerun
  分批等），上表只冻结候选标识映射，不宣称链上无其他提交。
- RC 冻结口径：以本轮新 SHA 为当前候选；NO-GO 维持，未打包、未部署、正式版未覆盖。
  独立 Actions 复跑未执行（workflow 文件在本包，待 GPT 安装到审计分支），
  无真实 Run URL/ID/Artifact，不宣称已复跑。
- 阻塞项（不变）：真机/Windows/better-sqlite3 验证、15 项 BLOCKED、独立 Actions、
  产品树其余文件整体集成（第二阶段）。
