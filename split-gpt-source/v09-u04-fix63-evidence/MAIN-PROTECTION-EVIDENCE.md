# main 保护证据（fix57，GPT fix39 阻塞 4：新旧证据区分）

## 当前状态（2026-12-24 00:49 CST API 回读，当前有效）

- 仓库 `wjf981981-ops/dianshichengjin-downloads`。
- `main` sha =
  `3569c2c67a57abfff994e192e5375572e8990b13`（fix36，
  未被推进、未强退），**protected=true**。
- Ruleset：id `30341435`，name `protect-main`，
  enforcement `active`，target 默认分支（main），
  rules = `deletion` + `non_fast_forward`
  （即 Restrict deletions + Block force pushes），
  bypass 列表为空（无绕过者）。
- 回读原始记录见 `logs/main-protection-current.log`。
- 该保护只防删除与 force-push，不要求 PR、不要求
  status checks，不挡正常证据分支推送；它不证明
  U04 代码正确，不等于 GPT 签字、不等于放行。

## 历史快照（开启前，已被上节取代，不得当当前状态）

以下为 fix39 轮（2026-12-23 晚至 12-24 凌晨、ruleset
开启前）的历史快照，原文保留供追溯：
`logs/main-protection-readback.log` 记录当时
`list_branches`（perPage=100）64 个分支无一 protected，
`main` protected=false，`v09-u04-fix37-evidence`
`8f28ac6150b58e1f17c8d0e1b0d7f6480cea2613`、
`v09-u04-fix38-evidence`
`e4e098bd340b2f19318ab4d8fc43ad26a6e1fc9d` 亦
protected=false；当时现有授权（MCP 没有
branch-protection/ruleset 工具、部署密钥只覆盖
dianshichengjin 私有仓、gh 未登录）启用不了，按
BLOCKED 计。**fix39 probe P01 的 PASS 只证明这份
历史取证与边界记录属实，不证明当前保护已开启；
当前保护是否开启只以上节 00:49 回读为准。**

## fix63 分支治理

- fix63 只上传独立分支 `v09-u04-fix63-evidence`，
  父轮 fix62 `881dd1d58060a693cc31d54d42b8233e7b7fad7f`；
  workflow fetch-depth 8，上传两提交，fix63 固定 SHA 父=文本提交、祖父=fix62
  `881dd1d58060a693cc31d54d42b8233e7b7fad7f`；fix62
  父提交必须是
  `995227004c731f765421fe2380097b1567bd0074`，
  祖父提交必须是
  `b1bf78e5e3f2e0949c96e0d601260439745f6eb8`，
  三级祖先必须是
  `0eec656903bf92e24293c565b379ebb06374ceec`，
  四级祖先必须是 fix60
  `34446040ae6118b59cd534ef5b3db91acd9ea751`
  （workflow 内全链断言），
  不写 main、
  不强退任何分支。
- 提交 unsigned（如实记录，见 REPORT.md）：证据
  提交无 GPG/SSH 签名，完整性靠固定 SHA + HASHES
  双实现 + 独立 Actions 复算，不冒充签名。
