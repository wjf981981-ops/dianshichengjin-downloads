# V09-M03 fix1 独立 Actions 安装说明

前置：GPT 静态审查全过。父提交必须是 fix67
b59e00810ef498c689b4764f8aeb8b99cca0a31d，证据分支
v09-m03-fix1-evidence 单提交。审计分支
audit/v09-m03-fix1-rerun 从 fix1 固定 SHA 建，只新增
.github/workflows/v09-m03-fix1.yml（内容 =
workflow-m03-fix1.yml），push 首跑 ubuntu-24.04 +
windows-2022 双 runner，artifact 原始日志回来再判。
维护者本地日志不冒充独立结论。NO-GO 维持，不合并
main、不打包、不部署，S06 冻结，经典 1.0.89 禁装。
