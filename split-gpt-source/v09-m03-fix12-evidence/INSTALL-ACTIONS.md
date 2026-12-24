# V09-M03 fix12 独立 Actions 安装说明

前置：GPT 静态审查全过。证据分支 v09-m03-fix12-evidence
单提交，父提交精确 = fix11 3cde49838e6db5c7dc0587a2b4390fc23d37ef83。
审计分支 audit/v09-m03-fix12-rerun 从 fix12 固定 SHA 建，
只新增 .github/workflows/v09-m03-fix12.yml（内容 =
workflow-m03-fix12.yml，逐字节），push 首跑
ubuntu-24.04 + windows-2022 双 runner；双 runner 均
断言 HEAD^^ 精确等于 fix11 SHA 3cde49838e6db5c7dc0587a2b4390fc23d37ef83，
artifact 原始日志回来再判。维护者本地日志不冒充独立
结论。NO-GO 维持，不合并 main、不打包、不部署，
S06 冻结，经典 1.0.89 禁装。
