# main 分支治理（fix67，历史基线标题为 fix53）

- `main` 当前固定在 fix36
  `3569c2c67a57abfff994e192e5375572e8990b13`，
  **protected=true**（2026-12-24 00:49 CST API 回读，
  ruleset 30341435 protect-main active，
  deletion + non_fast_forward，bypass 空；
  见 MAIN-PROTECTION-EVIDENCE.md 当前状态节与
  logs/main-protection-current.log）。
  历史证据提交不强退：禁止 force-push、reset、revert
  改写或删除 main 历史，禁止覆盖既有证据目录。
  开启前的 protected=false 记录是历史快照
  （logs/main-protection-readback.log），已被当前
  回读取代，不得当当前状态引用。
- fix37 证据在独立分支 `v09-u04-fix37-evidence`
  HEAD `8f28ac6150b58e1f17c8d0e1b0d7f6480cea2613`，
  父提交 fix36（远端已核）。
- fix38 证据在独立分支 `v09-u04-fix38-evidence`
  HEAD `e4e098bd340b2f19318ab4d8fc43ad26a6e1fc9d`，
  父提交 fix37（远端已核）。
- fix39 证据在独立分支 `v09-u04-fix39-evidence`
  HEAD `2827580b3fa2a6bf1ea5c6f9f0db01cf2b157ee2`，
  父提交 fix38（远端已核）。
- fix40 证据在独立分支 `v09-u04-fix40-evidence`
  HEAD `d5ffa628d55b2e479d4e33197d0bb594c73df2eb`，
  父提交 fix39（远端已核）。
- fix41 证据在独立分支 `v09-u04-fix41-evidence`
  HEAD `3108c54396c8f9863d38cb6b85790f793464b6c0`，
  父提交 fix40（远端已核）。
- fix42 证据在独立分支 `v09-u04-fix42-evidence`
  HEAD `cc2d96001c91f382bddc1807630329ab3f10079e`，
  父提交 fix41 `3108c54396c8f9863d38cb6b85790f793464b6c0`
  （远端已核；fix42 本文件曾把父 SHA 误写为 fix40
  d5ffa628，fix43 已纠正）。
- fix43 证据在独立分支 `v09-u04-fix43-evidence`
  HEAD `186f9bd7c32fd88f1a6bcc0ea4480b4114c65bc5`，
  父提交 fix42 `cc2d96001c91f382bddc1807630329ab3f10079e`
  （远端已核）。
- fix44 证据在独立分支 `v09-u04-fix44-evidence`
  HEAD `63461b02f74d044b99d5b5777aa12f01eab3247e`，
  父提交 fix43 `186f9bd7c32fd88f1a6bcc0ea4480b4114c65bc5`
  （远端已核）。
- fix45 证据在独立分支 `v09-u04-fix45-evidence`
  HEAD `9d3ca51cab784e2e0986ade3cb9859277204f424`，
  父提交 fix44 `63461b02f74d044b99d5b5777aa12f01eab3247e`
  （远端已核）。
- fix46 证据在独立分支 `v09-u04-fix46-evidence`
  HEAD `dabaa9001ef75f647013131c2167ba277ace19d8`，
  父提交 fix45 `9d3ca51cab784e2e0986ade3cb9859277204f424`
  （远端已核）。
- fix47 证据在独立分支 `v09-u04-fix47-evidence`
  HEAD `66cb9bc9d5df6d4ae3fe69ea3d7f96ee9b6a39da`，
  父提交 fix46 `dabaa9001ef75f647013131c2167ba277ace19d8`
  （远端已核）。
- fix48 证据在独立分支 `v09-u04-fix48-evidence`
  HEAD `350a2fe0ae0b0d4e60660babb831bd469cfbe24b`，
  父提交 fix47 `66cb9bc9d5df6d4ae3fe69ea3d7f96ee9b6a39da`
  （远端已核）。
- fix49 证据在独立分支 `v09-u04-fix49-evidence`
  HEAD `8a38cde1fb464cb4ea538a9617153828f9800d81`，
  父提交 fix48 `350a2fe0ae0b0d4e60660babb831bd469cfbe24b`
  （远端已核）。
- fix51 证据在独立分支 `v09-u04-fix51-evidence`
  HEAD `dcb3353b5599d1bda56b480e14e20745cdf0c4a9`，
  父提交 fix50 `0aaca2b7cde545af54c6d89fe45811acd21af01f`
  （远端已核）。
- fix52 证据在独立分支 `v09-u04-fix52-evidence`
  HEAD `69d3e961f2539965103fabcff2cf733cc21185a4`，
  父提交 fix51 `dcb3353b5599d1bda56b480e14e20745cdf0c4a9`
  （远端已核；其审计 run 51485093464 因 workflow
  第 83 行未引号冒号 YAML ScannerError 零 jobs，
  fix53 整改）。
- fix53 证据在独立分支 `v09-u04-fix53-evidence`
  HEAD `3b96d9ff442b81902f8d0de8e991b12a8e417354`，
  父提交 fix52 `69d3e961f2539965103fabcff2cf733cc21185a4`
  （远端已核；GPT 静态合格，其审计 run
  51489424978 因 workflow env 大小写重复键校验
  失败零 jobs，fix54 整改）。
- fix54 证据在独立分支 `v09-u04-fix54-evidence`
  HEAD `a11d25e70ec76add9e4a32dc684363753c61b544`，
  父提交 fix53 `3b96d9ff442b81902f8d0de8e991b12a8e417354`
  （远端已核；GPT 静态合格，双 runner 真跑均失败：
  Ubuntu probe41 R03、Windows 三向量，fix55 整改）。
- fix55 证据在独立分支 `v09-u04-fix55-evidence`
  HEAD `bc3789cd297428acf50b1e612e9173315c858781`，
  父提交 fix54 `a11d25e70ec76add9e4a32dc684363753c61b544`
  （远端已核；GPT 静态不合格：self-row 两向量输入
  相同期望矛盾、Unicode 双拼写 Windows 可能合并，
  未建审计分支，fix56 整改）。
- fix56 证据在独立分支 `v09-u04-fix56-evidence`
  HEAD `bce3db525480eaaac755748b3c6d0668391afaa4`，
  父提交 fix55 `bc3789cd297428acf50b1e612e9173315c858781`
  （远端已核；GPT 静态不合格 A01：DOS 保留名漏
  COM¹/COM²/COM³/LPT¹/LPT²/LPT³，未建审计分支，
  fix57 整改）。
- fix57 证据在独立分支 `v09-u04-fix57-evidence`
  HEAD `9e7593803bb47b4c306894bbad20d6d7f0ade9da`，
  父提交 fix56 `bce3db525480eaaac755748b3c6d0668391afaa4`
  （远端已核；GPT 静态不合格 A02：HASHES-PATH-SPEC
  未同步 35 例/61 paths，未建审计分支，fix58 整改）。
- fix58 证据在独立分支 `v09-u04-fix58-evidence`
  HEAD `1e046ab2928b2c98aec84da8fe333ff805f092eb`，
  父提交 fix57 `9e7593803bb47b4c306894bbad20d6d7f0ade9da`
  （远端已核；GPT 静态不合格 A02 未完全关闭：
  probe47 X06 未断言 REPORT 数量；另一 GPT 对话
  静态 GO 建审计分支 run 51504770766，Ubuntu 成功
  Windows wrapper 429/11/16 失败，fix60 整改）。
- fix59 证据在独立分支 `v09-u04-fix59-evidence`
  HEAD `5f4c742bbdb0f2b2544aeb79db59d58d906fb7f0`，
  父提交 fix58 `1e046ab2928b2c98aec84da8fe333ff805f092eb`
  （远端已核；GPT 静态不合格：Windows 11 失败未修、
  REPORT 身份错误、X06 负向缺一项，未建审计分支，
  fix60 整改）。
- fix60 证据在独立分支 `v09-u04-fix60-evidence`
  HEAD `34446040ae6118b59cd534ef5b3db91acd9ea751`，
  父提交 fix59 `5f4c742bbdb0f2b2544aeb79db59d58d906fb7f0`
  （GPT 静态合格，审计 run 51509208961 双 runner
  成功 Ubuntu 454/0/2、Windows 440/0/16；SKIP 覆盖
  缺口 fix61 补，真实材料/真机仍 BLOCKED）。
- fix61 证据在独立分支 `v09-u04-fix61-evidence`
  HEAD `b1bf78e5e3f2e0949c96e0d601260439745f6eb8`（
  补 SKIP 覆盖，本地 wrapper 两遍 457/0/0
  （logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log），真实材料
  仍 BLOCKED；workflow 父提交断言待 fix65 修正）。
- fix62 证据在独立分支 `v09-u04-fix62-evidence`
  HEAD `881dd1d58060a693cc31d54d42b8233e7b7fad7f`
  （文本提交 995227004c731f765421fe2380097b1567bd0074
  +截图提交；workflow 断言错位一层，fix65 整改）。
- fix63 证据在独立分支 `v09-u04-fix63-evidence`
  HEAD `25282a89457cba882d4a39b172cc07b1f4b934ac`（Actions run 51553307011 截图
  base64 文本存入致 HASHES mismatch=1，fix65 整改）。
- fix64 证据在独立分支 `v09-u04-fix64-evidence`
  HEAD `2412b423af7f7b8ca840a1b55c6c9cb99ce57c1f`（GPT 静态未过三项，fix65 整改）。
- fix65 证据在独立分支 `v09-u04-fix65-evidence`
  HEAD `f209c4387f117ace76b74ff8fd5c441cb336f5ff`（静态合格；双跑 run 51584021851
  Windows probe-fix10 T11/T16 失败，fix66 整改）。
- fix66 证据在独立分支 `v09-u04-fix66-evidence`
  HEAD `c9632069fdd7d00f36a43cbf8aac7c7095dca050`（GPT 静态未过一项：MAIN-PROTECTION
  父 SHA 矛盾，父轮 fix65 却写父提交 2412b423=fix64，
  fix67 整改统一）。
- fix67 证据不直接推进 main：上传到独立分支
  `v09-u04-fix67-evidence`，父轮 fix66 `c9632069fdd7d00f36a43cbf8aac7c7095dca050`；
  上传单提交全文本，fix67
  父提交必须是
  `c9632069fdd7d00f36a43cbf8aac7c7095dca050`，
  祖先 fix65 `f209c4387f117ace76b74ff8fd5c441cb336f5ff`、fix64 `2412b423af7f7b8ca840a1b55c6c9cb99ce57c1f`、fix63 `25282a89457cba882d4a39b172cc07b1f4b934ac`、
  fix62 `881dd1d58060a693cc31d54d42b8233e7b7fad7f`，
  其后 99522700/b1bf78e5/0eec6569/fix60
  `34446040ae6118b59cd534ef5b3db91acd9ea751`
  （workflow fetch-depth 12 在 runner 上断言全链）。上传前核远端 main HEAD
  仍为 fix36；若 main 已被他人推进，停下对账，
  不强推、不覆盖。
- 审计分支 `audit/v09-u04-fix67-rerun` 从 fix67 固定
  SHA 建，只加 `.github/workflows/v09-u04-fix67.yml`
  一个文件；不修改 main、不修改证据分支。
- 合并回 main 的条件：GPT 对 fix67 固定 SHA 签署
  U04、独立 Actions 双 runner 原始日志/artifact
  齐全、main 平台级保护回读 protected=true（已满足，
  见上）、且经罗夏批准；合并只能 fast-forward 或
  正常 merge commit，禁止强退改写。
- 证据提交 unsigned（如实记录）：无 GPG/SSH 签名。
- 正式源零改动，M03/S06 未动，未打包、未部署、
  未覆盖正式版，经典 1.0.89 仍禁装，NO-GO 维持。
