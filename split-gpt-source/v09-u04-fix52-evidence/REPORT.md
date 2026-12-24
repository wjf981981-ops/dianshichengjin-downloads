# V09 U04 GPT 阻塞整改报告（第五十二轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix51 上传 SHA
`dcb3353b5599d1bda56b480e14e20745cdf0c4a9`（独立分支
v09-u04-fix51-evidence，父 fix50
`0aaca2b7cde545af54c6d89fe45811acd21af01f`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）；GPT 对 fix51 静态
审查不合格一项：W01 结构约束只验证证据内两份预生成
Linux 模拟日志，Actions 实际运行的 run-probes.cjs
输出无 # run/# finished 首尾记录，workflow 直接 tee
为 wrapper.log 且未对实际输出跑同一 validateRun
校验，证据断层。本轮只修这一项：实际 runner 日志
具备同一完整 schema 并经同一校验。M03/S06 未动，
正式源零改动。提交 unsigned（如实记录）：证据提交
无 GPG/SSH 签名，完整性靠固定 SHA + HASHES 双实现
+ 独立 Actions 复算，不冒充签名。

## 整改（GPT fix51 静态阻塞）

run-probes.cjs 统一生成首尾记录：进程启动即输出唯一
`# run=<name> started=<ISO> platform=<platform>
wrapper=node run-probes.cjs evidence=split-gpt-source/
<证据目录名>` 首行（name 经 DSCJ_RUN_NAME 注入并
限 [A-Za-z0-9._-]+，缺省 wrapper；workflow 注入
actions-wrapper，本地两遍注入
runner-sim-wrapper-run1/run2），SUMMARY 后输出唯一
`# finished=<ISO> exit=<code>` 尾行；早期失败
（runner-out 越界、pinned python 缺失）同样先输出
首行、失败后输出 exit=1 尾行。本地
run-wrapper-twice.sh 不再外加首尾，日志
logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log 即 run-probes.cjs
原始输出本身，与 Actions 的 wrapper.log 同构。

probe46 新增 --validate-log 模式：以同一
parseRunText/validateRun 对给定实际日志按
DEFAULT_PROBES 精确清单校验，拒绝即退出 1。
workflow-u04-fix52.yml 在探针步后新增 validate 步
（timeout 5 分钟，job timeout 70 > 步超时
10+25+5+15=55），对 u04-runner-out/wrapper.log
跑该校验并 tee validate-wrapper-log.log；final gate
新增要求 validate outcome=success。实际日志缺失、
重复、乱序、非零退出均被同一 validateRun 拒绝，
job 失败。probe46 W05 断言 workflow 注入
DSCJ_RUN_NAME、validate 步与 final gate 存在，
run-probes.cjs 输出首尾、validate 脚本复用同一
validateRun。

负向测试（W01 内，对同一 validateRun 变异 run1
原始日志）：原三十三类加本轮一类——剥除首尾两行
模拟旧 Actions 输出形状，三十四类全部判 FAIL；
未变异日志判 PASS。W01 其余约束不变：完整结构
序列、探针精确清单、原始行全计数、HASHES 与
SUMMARY 完整格式、exit=0、FAIL=0、求和、两遍
SUMMARY 相同，两份日志
logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log 均须满足。

同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（含 started/finished
时间、exit 码、逐探针行与 SUMMARY）；全部探针原始
日志取自同一轮最终 wrapper 运行的 runner-out 重新
生成；报告数字、probe46 日志 W01/W02 数字、两份
wrapper 日志 SUMMARY 三者一致（probe47 X01/X02
独立复核）。证据文档凡声称两遍必须同时点名
logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix52.md 与画圈截图
shots/v09-u04-fix52-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言存在、HASHES
列入）。资料包内 fix52 自身 SHA 以分支
v09-u04-fix52-evidence HEAD 远端回读为准（自引用
SHA 无法写入自身提交，如实说明），父提交 fix51
dcb3353b5599d1bda56b480e14e20745cdf0c4a9 在包内
明示。

负向变异全拒绝折进 W01（不新增探针，总数
保持 452，避免内嵌日志自引用死锁）。
旧探针适配：workflow/审计分支/证据名改指 fix52，
source-diff 期望 fix52 vs fix51，父提交断言改
fix51 dcb3353b，MAIN-GOVERNANCE 补 fix51 行。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照不混引。
21:41 原始日志永久缺失如实保留（LOG-DIFF-2141.md），
不计 PASS。安装输入正式源零改动，整树
385=app362+运行时23，diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe47 X01–X06 6/6 PASS（W01 含三十四类负向）；
  probe46 W01–W06 6/6；probe45 V01–V06 6/6；
  probe44 U01–U05 5/5；probe43 T01–T06 6/6；
  probe42 S01–S05 5/5；
  wrapper（模拟 runner）两遍 PASS=452 FAIL=0 SKIP=4
  （原始日志 logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）；
  HASHES 双实现 checked=151 mismatch=0（152 文件 =
  152 行含隐藏 .gitattributes、GPT-PACKET-fix52.md、
  shots/v09-u04-fix52-circled.png）；
  independent-recalc 本地模拟 pass=5 fail=0；
  代理自测 cases=12 PASS；toolchain
  python=/usr/bin/python3.12 3.12.3
  unicodedata=15.0.0、node=/usr/bin/node v24.22.1
  （本地无 toolcache 走系统单候选；workflow/runner
  内 Node 只选 22.x 并断言 v22）。逐项原始日志
  见 logs/。
- Windows .cmd 纯 ASCII 字节输出为根因修复+本地模拟
  （Linux 走 sh printf 分支，字节串同一），未经
  Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix52；须 GPT 静态全过后
  从 fix52 固定 SHA 建审计分支
  `audit/v09-u04-fix52-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence、validate 日志与
  36 分片复算）回来后再判。维护者本地日志不冒充
  独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
