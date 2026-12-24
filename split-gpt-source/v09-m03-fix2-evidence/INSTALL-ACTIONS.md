# V09-M03 fix2 独立 Actions 安装说明

前置：GPT 静态审查全过。证据分支 v09-m03-fix2-evidence
单提交，父提交 = v09-m03-fix1-evidence 分支 HEAD
（fix1 固定 SHA，上传时远端回读核验）。审计分支
audit/v09-m03-fix2-rerun 从 fix2 固定 SHA 建，只新增
.github/workflows/v09-m03-fix2.yml（内容 =
workflow-m03-fix2.yml），push 首跑 ubuntu-24.04 +
windows-2022 双 runner，artifact 原始日志回来再判。
维护者本地日志不冒充独立结论。NO-GO 维持，不合并
main、不打包、不部署，S06 冻结，经典 1.0.89 禁装。
