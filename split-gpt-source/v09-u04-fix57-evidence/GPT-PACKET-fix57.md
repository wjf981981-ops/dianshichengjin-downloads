# V09-U04 fix57 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix56 静态不合格 A01：DOS 保留名漏
COM¹/COM²/COM³/LPT¹/LPT²/LPT³（含扩展名）。
本轮 fix57 一次修完，材料一次给全。请你：
(1) 独立静态审查 fix57 固定 SHA；(2) 不合格一次
列全全部剩余阻塞；(3) 静态全过才从该 SHA 建审计
分支 `audit/v09-u04-fix57-rerun`，只加
`.github/workflows/v09-u04-fix57.yml` 一个文件
（与证据 workflow-u04-fix57.yml 逐字节一致）push
首跑 ubuntu-24.04 + windows-2022 双 runner，原始
日志/artifact 回来再判；静态未全过不要建审计分支、
不要跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装，main 未动未强退。

## 固定标识

- fix57 SHA: 以分支 `v09-u04-fix57-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交）。
- 分支: `v09-u04-fix57-evidence`（实际变更 152 文件
  全为新增证据目录 split-gpt-source/
  v09-u04-fix57-evidence/；正式源同步 10 文件无变更）
- 父提交: fix56 `bce3db525480eaaac755748b3c6d0668391afaa4`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. 双验证器 verify-hashes.py/.cjs dos-reserved-name
   正则同步加 com[¹²³]|lpt[¹²³]，含任意扩展名；
   HASHES-PATH-SPEC.md 第 5 条同步。
2. 六名称独立负向向量 dos-reserved-com-sup1/2/3、
   dos-reserved-lpt-sup1/2/3，每例裸名+扩展名：
   Linux checked=0 mismatch=4，Windows 跳过建文件
   checked=0 mismatch=2。向量 35 例 paths=61，
   loader/recalc/probe36/37 同步（dupkeys 61、
   total 2244464）。probe47 X06 折叠断言六例。
3. 同一轮真跑对齐：wrapper 两遍原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；探针日志取自
   同一轮 runner-out，报告/probe46/wrapper 一致。
4. 本包 GPT-PACKET-fix57.md 与画圈截图
   shots/v09-u04-fix57-circled.png 入证据，HASHES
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
