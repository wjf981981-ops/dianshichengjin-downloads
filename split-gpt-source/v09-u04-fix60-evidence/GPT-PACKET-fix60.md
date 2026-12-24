# V09-U04 fix60 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix59 静态不合格：fix58 审计 run
51504770766 Windows wrapper 429/11/16，11 项失败
未修；REPORT 身份错误；X06 负向缺一项。本轮 fix60
一次修完，材料一次给全。请你：
(1) 独立静态审查 fix60 固定 SHA；(2) 不合格一次
列全全部剩余阻塞；(3) 静态全过才从该 SHA 建审计
分支 `audit/v09-u04-fix60-rerun`，只加
`.github/workflows/v09-u04-fix60.yml` 一个文件
（与证据 workflow-u04-fix60.yml 逐字节一致）push
首跑 ubuntu-24.04 + windows-2022 双 runner，原始
日志/artifact 回来再判；静态未全过不要建审计分支、
不要跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装，main 未动未强退。

## 固定标识

- fix60 SHA: 以分支 `v09-u04-fix60-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交）。
- 分支: `v09-u04-fix60-evidence`（实际变更 152 文件
  全为新增证据目录 split-gpt-source/
  v09-u04-fix60-evidence/；正式源同步 10 文件无变更）
- 父提交: fix59 `5f4c742bbdb0f2b2544aeb79db59d58d906fb7f0`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. Windows 11 项全修：CRLF 五处规范化
   （probe41 R04/42 S04/44 U02/45 V03 V04）；
   上标保留名跳过正则同步（probe30 F04/31 G02/
   33 I03，24/25 同类）；probe33 I04 Q/q 单拼写
   重复检测 1/1；Git 模拟 JS 化带诊断
   （probe23 Z05/24 W03）。不改 SKIP、不放宽。
2. X06 四项数量独立负向（含 35 例）；REPORT
   身份修正，含 35 例、61 条 paths、35 向量、
   paths=61 及六上标保留名 COM¹/COM²/COM³/
   LPT¹/LPT²/LPT³。规格/向量/REPORT 三者一致。
   向量与双验证器不变（35 例 paths=61）。
3. 同一轮真跑对齐：wrapper 两遍原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；探针日志取自
   同一轮 runner-out，报告/probe46/wrapper 一致。
4. 本包 GPT-PACKET-fix60.md 与画圈截图
   shots/v09-u04-fix60-circled.png 入证据，HASHES
   全覆盖（probe47 X03/X04）。总数 452、文件 152。

## 本地验证（Linux headless，非真机/非独立 Actions）

wrapper 两遍 PASS=452 FAIL=0 SKIP=4；HASHES 双实现
checked=151 mismatch=0；independent-recalc 本地
pass=5 fail=0（35 向量 paths=61 双实现精确计数）。
Windows 行为未经 runner 实测，不宣称已过。

## 未关

Actions 双 runner/36 分片复核/Authenticode/真机
安装升级回滚/21:41 原始日志永久缺失/unsigned/
834 BLOCKED/M03/S06 冻结。NO-GO 维持。
