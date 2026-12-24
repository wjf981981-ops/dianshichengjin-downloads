# V09 U04 GPT 阻塞整改报告（第五十轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix49 上传 SHA
`8a38cde1fb464cb4ea538a9617153828f9800d81`（独立分支
v09-u04-fix49-evidence，父 fix48
`350a2fe0ae0b0d4e60660babb831bd469cfbe24b`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）；GPT 对 fix49 静态
审查不合格一项：probe46 W01 对 HASHES 行只查前缀
未完整验证整条记录格式（verify-hashes-py exit=0
MALFORMED 可通过），SUMMARY 只统计完整格式行、未
统计全部 SUMMARY 开头原始行（格式错误额外 SUMMARY
可绕过恰一行检查）。本轮只修这一项并扫同类全部
前缀记录。M03/S06 未动，正式源零改动。
提交 unsigned（如实记录）：证据提交无 GPG/SSH 签名，
完整性靠固定 SHA + HASHES 双实现 + 独立 Actions
复算，不冒充签名。

## 整改（GPT fix49 静态阻塞）

W01 原始记录完整格式约束（probes/probe-v09-u04-fix46.cjs
validateRun，负向测试折进 W01 本身、共用同一
校验函数）：两份 wrapper 原始日志
logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log 必须同时满足结构完整、
逐探针计数求和等于 SUMMARY、两份 SUMMARY 相同、
每遍尾行 exit=0、SUMMARY FAIL=0、每个探针行
exit=0 且 FAIL=0、探针行数等于 DEFAULT_PROBES、
探针名集合完全一致每名恰好一次、全部 probe- 开头
原始行计数等于 DEFAULT_PROBES 且全部完整解析；
且本轮新增：全部 verify-hashes- 开头原始行计数
恰为 2，每条必须完整匹配
verify-hashes-(py|cjs) exit=0 PASS=<n> FAIL=0
SKIP=<n> 全行格式，py/cjs 各恰好一条（缺字段/
附加非法字段/未知类型一律拒绝）；全部 SUMMARY
开头原始行计数恰为 1 且完整匹配 SUMMARY
PASS=<n> FAIL=<n> SKIP=<n> 全行格式（格式错误
额外 SUMMARY 拒绝）；同类扫描：PASS/FAIL
hashes-count 原始行恰一条且完整格式，wrapper 日志
每一非空原始行必须匹配已知完整记录格式白名单
（# run/# finished/env/evidence/toolchain python/
toolchain node/probe-/verify-hashes-/PASS
hashes-count/SUMMARY），未知或格式错误记录一律
拒绝，无只查前缀的同类断言残留。任一不满足
W01 FAIL。

负向测试（W01 内，对同一 validateRun 真实
变异 run1 原始日志）：原十类（缺探针行/重复探针
行/额外探针行/探针非零退出/verify-hashes-py
重复/cjs 缺行/py 非零退出/未知探针格式/未知
HASHES 类型/格式错误额外探针行）加本轮六类：
已知类型 HASHES 行缺字段（verify-hashes-py
exit=0）、HASHES 行附加非法字段（... SKIP=0
MALFORMED）、SUMMARY 缺字段、格式错误额外
SUMMARY 行、hashes-count 附加非法字段、未知
记录行，十六类全部判 FAIL；未变异日志判 PASS。

同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（含 started/finished
时间、exit 码、逐探针行与 SUMMARY）；全部探针原始
日志取自同一轮最终 wrapper 运行的 runner-out 重新
生成，不是旧轮次残留；报告数字、probe46 日志
W01/W02 数字、两份 wrapper 日志 SUMMARY 三者一致
（probe47 X01/X02 独立复核）。证据文档凡声称两遍必须
同时点名 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix50.md 与画圈截图
shots/v09-u04-fix50-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言存在、HASHES
列入）。资料包内 fix50 自身 SHA 以分支
v09-u04-fix50-evidence HEAD 远端回读为准（自引用
SHA 无法写入自身提交，如实说明），父提交 fix49
8a38cde1fb464cb4ea538a9617153828f9800d81 在包内
明示。

负向变异全拒绝折进 W01（不新增探针，总数
保持 452，避免内嵌日志自引用死锁）。
旧探针适配：workflow/审计分支/证据名改指 fix50，
source-diff 期望 fix50 vs fix49，父提交断言改
fix49 8a38cde1，MAIN-GOVERNANCE 补 fix49 行。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照不混引。
21:41 原始日志永久缺失如实保留（LOG-DIFF-2141.md），
不计 PASS。安装输入正式源零改动，整树
385=app362+运行时23，diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe47 X01–X06 6/6 PASS（W01 含十六类负向）；
  probe46 W01–W06 6/6；probe45 V01–V06 6/6；
  probe44 U01–U05 5/5；probe43 T01–T06 6/6；
  probe42 S01–S05 5/5；
  wrapper（模拟 runner）两遍 PASS=452 FAIL=0 SKIP=4
  （原始日志 logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）；
  HASHES 双实现 checked=151 mismatch=0（152 文件 =
  152 行含隐藏 .gitattributes、GPT-PACKET-fix50.md、
  shots/v09-u04-fix50-circled.png）；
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

- 独立 Actions 尚未真跑 fix50；须 GPT 静态全过后
  从 fix50 固定 SHA 建审计分支
  `audit/v09-u04-fix50-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence 与 36 分片复算）回来后
  再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
- M03/S06、834 BLOCKED 未闭环，不宣称 V09 通过。

下一步：fix50 新 SHA 发 GPT 复审，静态全过请其建
审计分支 push 首跑 Actions；通过后再 M03。
