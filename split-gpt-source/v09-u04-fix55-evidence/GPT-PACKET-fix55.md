# V09-U04 fix55 完整复审包（一次给全，请勿分批索取）

GPT 你好。fix54 静态合格，审计 run 51493528481
双 runner 真跑双 failure：Ubuntu probe41 R03 夹具
假设 /usr/bin/node（runner node 在 toolcache）；
Windows 三向量 ascii-case-duplicate/
self-row-case-variant/fullwidth-case-duplicate
大小写不敏感文件系统计数不符，wrapper 未跑、
validate 缺 wrapper.log。本轮 fix55 一次修完三类，
材料一次给全。请你：(1) 独立静态审查 fix55 固定
SHA；(2) 不合格一次列全全部剩余阻塞；(3) 静态全过
才从该 SHA 建审计分支 `audit/v09-u04-fix55-rerun`，
只加 `.github/workflows/v09-u04-fix55.yml` 一个文件
（与证据 workflow-u04-fix55.yml 逐字节一致）push
首跑 ubuntu-24.04 + windows-2022 双 runner，原始
日志/artifact 回来再判；静态未全过不要建审计分支、
不要跑 Actions。NO-GO 维持，未打包、未部署、未覆盖
正式版，未合并 main，M03/S06 未动，经典 1.0.89
仍禁装，main 未动未强退。

## 固定标识

- fix55 SHA: 以分支 `v09-u04-fix55-evidence` HEAD
  远端回读为准（自引用 SHA 无法写入自身提交）。
- 分支: `v09-u04-fix55-evidence`（实际变更 152 文件
  全为新增证据目录 split-gpt-source/
  v09-u04-fix55-evidence/；正式源同步 10 文件无变更）
- 父提交: fix54 `a11d25e70ec76add9e4a32dc684363753c61b544`
- main: fix36 `3569c2c67a57abfff994e192e5375572e8990b13`
  未推进，protected=true，ruleset 30341435
- 提交 unsigned（如实记录）

## 整改

1. probe41 R03/R04：系统候选改临时模拟文件，
   不依赖 /usr/bin/node；最高匹配、toolcache 无匹配
   前缀 fail-closed 不回退、空 toolcache 回退模拟
   系统候选、无候选 null，双模块同断言。
2. 向量跨平台建模不降标准：清单内部 casefold 重复
   与 FS 精确路径分离。重复向量磁盘只建一种拼写
   （checked=1 mismatch=1 两平台）；新增 ascii/
   fullwidth-case-alias 磁盘拼写≠清单拼写
   MISSING+EXTRA mismatch=2；self-row-case-variant
   mismatch=4 两平台；新增 self-row-duplicate
   mismatch=3。向量 29 例 paths=48，loader/recalc/
   probe36/37 同步。双实现 verify-hashes 先遍历
   精确目录项拼写、逐字一致才哈希，Windows 别名
   不得冒充清单文件。HASHES-PATH-SPEC 同步。
3. validate 缺 wrapper.log 报 BLOCKED
   reason=wrapper-log-missing，退出码仍 1。
4. 同一轮真跑对齐：wrapper 两遍原始日志
   logs/runner-sim-wrapper-run1.log 与
   logs/runner-sim-wrapper-run2.log；探针日志取自
   同一轮 runner-out，报告/probe46/wrapper 一致。
5. 本包 GPT-PACKET-fix55.md 与画圈截图
   shots/v09-u04-fix55-circled.png 入证据，HASHES
   全覆盖（probe47 X03/X04）。总数 452、文件 152。

## 本地验证（Linux headless，非真机/非独立 Actions）

wrapper 两遍 PASS=452 FAIL=0 SKIP=4；HASHES 双实现
checked=151 mismatch=0；independent-recalc 本地
pass=5 fail=0（29 向量双实现精确计数）；probe41
8/8。Windows 行为未经 runner 实测，不宣称已过。

## 未关

Actions 双 runner/36 分片复核/Authenticode/真机
安装升级回滚/21:41 原始日志永久缺失/unsigned/
834 BLOCKED/M03/S06 冻结。NO-GO 维持。
