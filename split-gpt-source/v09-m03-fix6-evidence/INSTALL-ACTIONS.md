# V09-M03 fix6 独立 Actions 安装说明

前置：GPT 静态审查全过。证据分支 v09-m03-fix6-evidence
单提交，父提交精确 = fix5 c87429c860a3f673359c8b4793de4e4c612437ce。
审计分支 audit/v09-m03-fix6-rerun 从 fix6 固定 SHA 建，
只新增 .github/workflows/v09-m03-fix6.yml（内容 =
workflow-m03-fix6.yml，逐字节），push 首跑
ubuntu-24.04 + windows-2022 双 runner；双 runner 均
断言 HEAD^^ 精确等于 fix5 SHA c87429c860a3f673359c8b4793de4e4c612437ce，
artifact 原始日志回来再判。维护者本地日志不冒充独立
结论。NO-GO 维持，不合并 main、不打包、不部署，
S06 冻结，经典 1.0.89 禁装。
