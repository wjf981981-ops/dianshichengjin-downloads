# main 分支治理（fix37，GPT fix36 阻塞1）

- `main` 当前固定在 fix36
  `3569c2c67a57abfff994e192e5375572e8990b13`。
  历史证据提交不强退：禁止 force-push、reset、revert
  改写或删除 main 历史，禁止覆盖既有证据目录。
- fix37 证据不直接推进 main：上传到独立分支
  `v09-u04-fix37-evidence`，其父提交必须是 fix36
  `3569c2c67a57abfff994e192e5375572e8990b13`
  （workflow 在 runner 上断言固定 SHA 的父提交）。
  上传前核远端 main HEAD 仍为 fix36、目标分支基点
  为 fix36；若 main 已被他人推进，停下对账，
  不强推、不覆盖。
- 审计分支 `audit/v09-u04-fix37-rerun` 从 fix37 固定
  SHA 建，只加 `.github/workflows/v09-u04-fix37.yml`
  一个文件；不修改 main、不修改证据分支。
- 合并回 main 的条件：GPT 对 fix37 固定 SHA 签署
  U04、独立 Actions 双 runner 原始日志/artifact
  齐全、且经罗夏批准；合并只能 fast-forward 或
  正常 merge commit，禁止强退改写。
- 正式源零改动，M03/S06 未动，未打包、未部署、
  未覆盖正式版，经典 1.0.89 仍禁装，NO-GO 维持。
