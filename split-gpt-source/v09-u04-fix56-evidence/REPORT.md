# V09 U04 GPT 阻塞整改报告（第五十六轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix55 上传 SHA
`bc3789cd297428acf50b1e612e9173315c858781`（独立分支
v09-u04-fix55-evidence，父 fix54
`a11d25e70ec76add9e4a32dc684363753c61b544`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）。fix55 GPT 静态
不合格，未建审计分支、未跑 Actions：self-row 两向量
被指输入相同期望矛盾；其他 Unicode 大小写对 files
双拼写在 Windows 大小写不敏感文件系统可能合并。
本轮只修这两类。M03/S06 未动，正式源零改动。
提交 unsigned（如实记录）。

## 整改

1. self-row 两例输入真正不同，期望由实际逻辑推导：
   - self-row-case-variant：files=[a.txt]，
     paths=[a.txt,HASHES.CSV]。a.txt checked；
     HASHES.CSV checked 但磁盘无此精确拼写 MISSING；
     追加自行 ./HASHES.csv 与 HASHES.CSV 同
     NFC(casefold) 键 DUPLICATE；自行缺失。
     checked=2 mismatch=3。
   - self-row-duplicate：files=[a.txt]，
     paths=[HASHES.csv]。HASHES.csv 作数据行
     MALFORMED 自行；追加自行 DUPLICATE；a.txt
     EXTRA。checked=0 mismatch=3。
   两例 paths 结构不同（条数与拼写均不同）。
   probe47 X06 折叠断言两例输入与期望（不新增
   探针，总数不变）。
2. 全部 Unicode 重复对磁盘只建一种拼写：micro-vs-mu、
   sharp-s、capital-sharp-s、final-sigma、sigma-word、
   kelvin-vs-k、angstrom、dotted-I、cherokee、ligature、
   nfc-vs-nfd、armenian、deseret、hangul、greek 共
   15 对（ascii/fullwidth 此前已如此）files 只保留
   NFC 合法的一种拼写，清单 paths 仍双拼写测清单
   内部 NFC(casefold) 重复，与文件系统无关，Windows
   无从合并目录项。双平台 checked=1 mismatch=1：
   合法行 checked，第二行 DUPLICATE（或 non-nfc
   TRAVERSAL：é NFD、Hangul jamo、希腊 ΐ 次行；
   K/Å 首行 non-nfc TRAVERSAL、合法次行 checked）。
   non-ascii-unlisted 只留一个未列文件 µ.txt，
   mismatch=1。fullwidth-vs-ascii 通过例保留双文件
   （全角与 ASCII 在 Windows 亦为不同目录项）。
   别名例 ascii/fullwidth-case-alias 不变
   （MISSING+EXTRA mismatch=2）。
   向量保持 29 例，paths 48→49；严格 loader 双实现、
   independent-recalc、probe36/37 dupkeys 计数
   48→49、total 2244451→2244452 同步。
   HASHES-PATH-SPEC 同步定版。

总数保持 452、文件保持 152，避免内嵌日志自引用死锁。
同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log；全部探针原始日志取自
同一轮最终 wrapper 运行的 runner-out 重新生成；报告
数字、probe46 日志、两份 wrapper 日志 SUMMARY 三者
一致（probe47 X01/X02 独立复核）。证据文档凡声称两遍
必须同时点名 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix56.md 与画圈截图
shots/v09-u04-fix56-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言）。资料包内 fix56
自身 SHA 以分支 v09-u04-fix56-evidence HEAD 远端回读
为准（自引用 SHA 无法写入自身提交），父提交 fix55
bc3789cd297428acf50b1e612e9173315c858781 在包内明示。

旧探针适配：workflow/审计分支/证据名改指 fix56，
source-diff 期望 fix56 vs fix55，父提交断言改
fix55 bc3789cd，MAIN-GOVERNANCE 补 fix55 行。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照不混引。
21:41 原始日志永久缺失如实保留（LOG-DIFF-2141.md），
不计 PASS。安装输入正式源零改动，整树
385=app362+运行时23，diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe47 X01–X06 6/6；probe46 W01–W06 6/6；
  wrapper（模拟 runner）两遍 PASS=452 FAIL=0 SKIP=4
  （原始日志 logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）；
  HASHES 双实现 checked=151 mismatch=0（152 文件 =
  152 行含隐藏 .gitattributes、GPT-PACKET-fix56.md、
  shots/v09-u04-fix56-circled.png）；
  independent-recalc 本地模拟 pass=5 fail=0（29 向量
  paths=49 双实现精确计数）；代理自测 cases=12 PASS。
  逐项原始日志见 logs/。
- Windows 大小写不敏感行为为确定性建模修复+本地
  模拟，未经 Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix56；须 GPT 静态全过后
  从 fix56 固定 SHA 建审计分支
  `audit/v09-u04-fix56-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  回来后再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（如实记录）。
