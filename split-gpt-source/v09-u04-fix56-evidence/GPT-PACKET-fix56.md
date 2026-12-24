# V09-U04 fix56 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix55 静态不合格：self-row 两向量被指输入
相同期望矛盾；其他 Unicode 大小写对 files 双拼写在
Windows 大小写不敏感文件系统可能合并。本轮 fix56
一次修完两类，材料一次给全。请你：(1) 独立静态审查
fix56 固定 SHA；(2) 不合格一次列全全部剩余阻塞；
(3) 静态全过才从该 SHA 建审计分支
`audit/v09-u04-fix56-rerun`，只加
`.github/workflows/v09-u04-fix56.yml` 一个文件
（与证据 workflow-u04-fix56.yml 逐字节一致）push
首跑 ubuntu-24.04 + windows-2022 双 runner，原始
日志/artifact 回来再判；静态未全过不要建审计分支、
不要跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装，main 未动未强退。

## 固定标识

- fix56 SHA: 以分支 `v09-u04-fix56-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交）。
- 分支: `v09-u04-fix56-evidence`（实际变更 152 文件
  全为新增证据目录 split-gpt-source/
  v09-u04-fix56-evidence/；正式源同步 10 文件无变更）
- 父提交: fix55 `bc3789cd297428acf50b1e612e9173315c858781`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. self-row 两例输入结构不同，期望实际推导：
   变体 files=[a.txt] paths=[a.txt,HASHES.CSV]
   checked=2 mismatch=3（MISSING HASHES.CSV+
   自行 DUPLICATE+自行缺失）；重复 files=[a.txt]
   paths=[HASHES.csv] checked=0 mismatch=3
   （MALFORMED 自行+DUPLICATE+EXTRA a.txt）。
   probe47 X06 折叠断言。
2. 全部 15 对 Unicode 重复向量（micro/sharp-s/
   sigma/kelvin/angstrom/dotted-I/cherokee/ligature/
   NFC-NFD/armenian/deseret/hangul/greek 等）files
   只建一种 NFC 合法拼写，paths 双拼写测清单内部
   NFC(casefold) 重复，Windows 无从合并目录项，
   双平台 checked=1 mismatch=1（DUPLICATE 或
   non-nfc TRAVERSAL）。non-ascii-unlisted 单未列
   mismatch=1；别名例不变 mismatch=2。向量 29 例
   paths=49，loader/recalc/probe36/37 同步
   （dupkeys 49、total 2244452）。
   HASHES-PATH-SPEC 同步。
3. 同一轮真跑对齐：wrapper 两遍原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；探针日志取自
   同一轮 runner-out，报告/probe46/wrapper 一致。
4. 本包 GPT-PACKET-fix56.md 与画圈截图
   shots/v09-u04-fix56-circled.png 入证据，HASHES
   全覆盖（probe47 X03/X04）。总数 452、文件 152。

## 本地验证（Linux headless，非真机/非独立 Actions）

wrapper 两遍 PASS=452 FAIL=0 SKIP=4；HASHES 双实现
checked=151 mismatch=0；independent-recalc 本地
pass=5 fail=0（29 向量 paths=49 双实现精确计数）。
Windows 行为未经 runner 实测，不宣称已过。

## 未关

Actions 双 runner/36 分片复核/Authenticode/真机
安装升级回滚/21:41 原始日志永久缺失/unsigned/
834 BLOCKED/M03/S06 冻结。NO-GO 维持。
