# main 保护证据（fix39，GPT fix38 主阻塞）

## 已核实（远端只读，2026-12-23 晚至 12-24 凌晨 CST）
- 仓库 `wjf981981-ops/dianshichengjin-downloads`。
- GitHub 连接器 `list_branches`（perPage=100，page=1，
  经用户批准的只读调用）返回 64 个分支，**无一
  protected=true**；其中：
  - `main` sha =
    `3569c2c67a57abfff994e192e5375572e8990b13`，
    **protected=false**（fix36，未被推进）；
  - `v09-u04-fix37-evidence` sha =
    `8f28ac6150b58e1f17c8d0e1b0d7f6480cea2613`，
    protected=false；
  - `v09-u04-fix38-evidence` sha =
    `e4e098bd340b2f19318ab4d8fc43ad26a6e1fc9d`，
    protected=false。
- fix39 只上传独立分支 `v09-u04-fix39-evidence`
  （父提交断言 == fix38，workflow 内 PARENT_SHA 断言），
  不写 main、不强退任何分支。

## 现有授权能否启用（逐项查过，不能）
1. GitHub MCP 连接器：`list-tools` 共 47 个工具，
   没有 branch-protection / ruleset 读写工具
   （只有 create_branch / list_branches /
   update_pull_request_branch 与分支有关）；
   连接器无法开启或修改分支保护。
2. 部署密钥 `feifei-push`：只加在私有仓
   `wjf981981-ops/dianshichengjin`，不覆盖
   downloads 仓；且 deploy key 只是 git 传输凭据，
   本来就改不了仓库设置。
3. 本机 `gh` CLI 未登录任何 GitHub 主机；按连接器
   规范禁止另起 `gh auth login` / PAT / 设备授权，
   不在聊天里索要令牌。
- 结论：维护者现有授权**启用不了** main 平台级保护，
  也不宣称 main 已受平台级保护。该项继续按
  **BLOCKED** 计，不计 PASS。

## 需管理员一次开启（仓库所有者已登录浏览器，约 1 分钟）
Settings → Rules → Rulesets → New ruleset →
New branch ruleset：
- Ruleset name: `protect-main`；Enforcement: Active；
- Target branches: Add target → Include default branch
  （即 main）；
- 勾选 **Restrict deletions** 与
  **Block force pushes**（最小集，不要求 PR、
  不要求 status checks，不挡正常证据分支推送）；
- Create 后回读：`list_branches` 应显示
  main protected=true；把 ruleset 设置页截图/API
  响应补进下一轮证据，再由 GPT 核验关闭本项。
- 备选经典保护：Settings → Branches → Add rule →
  pattern `main`（默认即禁止 force-push 与删除，
  不要勾 Allow force pushes / Allow deletions）。
- 开启前治理仍是流程级（MAIN-GOVERNANCE.md +
  workflow 父提交/diff/blob 断言），不是平台强制。
