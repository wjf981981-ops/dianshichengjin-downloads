# main 保护证据（fix38，GPT fix37 阻塞4）

## 已核实（远端只读，2026-12-23 晚）
- 仓库 `wjf981981-ops/dianshichengjin-downloads`。
- `main` HEAD = fix36
  `3569c2c67a57abfff994e192e5375572e8990b13`，
  父提交 fix35 `342b142c29949ae906666ae90702efd451370204`
  （list_commits 远端核对，main 未被 fix37/fix38 推进）。
- `v09-u04-fix37-evidence` HEAD = fix37
  `8f28ac6150b58e1f17c8d0e1b0d7f6480cea2613`，
  父提交 fix36（list_commits 远端核对）。
- fix38 只上传独立分支 `v09-u04-fix38-evidence`
  （父提交断言 == fix37，workflow 内 PARENT_SHA 断言），
  不写 main、不强退任何分支。

## 未证（如实，不冒充）
- GitHub 分支保护 / ruleset 是否已在仓库设置中开启
  （require PR、禁止 force-push、禁止删除、required
  status checks）：维护者连接器无 branch-protection
  读取工具，本轮无法独立核验，故不宣称 main 已受
  平台级保护。治理目前是流程级（MAIN-GOVERNANCE.md
  + workflow 父提交/diff/blob 断言），不是平台强制。
- 需仓库管理员在 Settings → Branches / Rulesets 对
  `main` 开启：禁止 force-push、禁止删除、合并须
  PR 或至少 required checks 通过；开启后把设置页
  截图/API 响应补进下一轮证据，再由 GPT 核验。
  在此之前该项按 BLOCKED 计，不计 PASS。
