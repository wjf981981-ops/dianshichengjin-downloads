# V09-S06 fix2 独立 Actions 安装说明

前置：GPT 静态审查全过。证据分支 v09-s06-fix2-evidence
单提交，父提交精确 = S06 fix1 12ba2edfe57534d5a2fe2863eb8ee97437488b04。
审计分支 audit/v09-s06-fix2-rerun 从 fix2 固定 SHA 建，
只新增 .github/workflows/v09-s06-fix2.yml（内容 =
workflow-s06-fix2.yml，逐字节），push 首跑
ubuntu-24.04 + windows-2022 双 runner；双 runner 均
断言 HEAD^^ 精确等于 S06 fix1 自身 SHA 12ba2edfe57534d5a2fe2863eb8ee97437488b04
且 HEAD^^^ 精确等于 M03 fix15 SHA 3e271d76443d16a3f67d992bb1f29e77ac173530，
artifact 原始日志回来再判。维护者本地日志不冒充独立
结论。NO-GO 维持，不合并 main、不打包、不部署，
经典 1.0.89 禁装。
