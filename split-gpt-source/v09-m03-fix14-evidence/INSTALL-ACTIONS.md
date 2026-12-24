# V09-M03 fix14 独立 Actions 安装说明

前置：GPT 静态审查全过。证据分支 v09-m03-fix14-evidence
单提交，父提交精确 = fix13 c42851712230e36cc4036dd576d684598f6f7fa1。
审计分支 audit/v09-m03-fix14-rerun 从 fix14 固定 SHA 建，
只新增 .github/workflows/v09-m03-fix14.yml（内容 =
workflow-m03-fix14.yml，逐字节），push 首跑
ubuntu-24.04 + windows-2022 双 runner；双 runner 均
断言 HEAD^^ 精确等于 fix13 自身 SHA c42851712230e36cc4036dd576d684598f6f7fa1
且 HEAD^^^ 精确等于 fix12 SHA 2f1c5fa299700676fbc578c7ef0797ee6c066688，
artifact 原始日志回来再判。维护者本地日志不冒充独立
结论。NO-GO 维持，不合并 main、不打包、不部署，
S06 冻结，经典 1.0.89 禁装。
