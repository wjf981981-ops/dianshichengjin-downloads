# V09 U04 GPT 阻塞整改报告（第五十三轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix52 上传 SHA
`69d3e961f2539965103fabcff2cf733cc21185a4`（独立分支
v09-u04-fix52-evidence，父 fix51
`dcb3353b5599d1bda56b480e14e20745cdf0c4a9`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）。fix52 审计
run 51485093464 零 Jobs failure，原因已定位：
workflow 第 83 行 step name
`- name: Resolve and verify toolchain absolute paths (fix52: node 22.x only, highest numeric)`
未加引号，plain scalar 内冒号加空格致 YAML
ScannerError「mapping values are not allowed here」，
GitHub 解析失败、未创建任何 job。本轮只修这一类：
该 name 加引号、全 workflow 同类扫描、新增探针
严格 YAML 解析门禁。M03/S06 未动，正式源零改动。
提交 unsigned（如实记录）：证据提交无 GPG/SSH
签名，完整性靠固定 SHA + HASHES 双实现 + 独立
Actions 复算，不冒充签名。

## 整改（fix52 YAML 零 Jobs）

workflow-u04-fix53.yml 第 83 行改为
`- name: "Resolve and verify toolchain absolute paths (fix53: node 22.x only, highest numeric)"`。
全 workflow 扫描：其余 step name、env、description
等 plain scalar 无未引号冒号加空格同类问题
（Y03 原始行扫描 + Y01 严格解析双证）；
本地 PyYAML 6.0.1 safe_load 对 fix52 原文件复现
ScannerError（line 83），对 fix53 解析成功。

新增探针断言 Y01–Y06（折进 probe47 X05，总数
保持 452、文件保持 152，避免内嵌日志自引用
死锁，fix52 折进先例）：内嵌
Python 标准库严格 YAML 子集解析器（block/flow/
quoted/block scalar、重复键、tab 缩进、plain
scalar 未引号冒号全部拒绝），断言 workflow 可被
严格解析且 on/jobs/steps 结构正确（push 审计
分支与路径、workflow_dispatch sha 输入、matrix
双 runner、timeout 70、13 steps 名称/uses/ids/
步超时 10+25+5+15 精确清单）；所有 step name
原始行无未引号冒号、toolchain name 精确加引号；
六类负向变异全部拒绝（未引号 toolchain 冒号即
fix52 原形状、未引号其他 step 冒号、重复顶层键、
tab 缩进、缺 jobs、未引号 env 冒号）。PyYAML
可导入时（本地）safe_load 交叉核对 steps/on 一致；
干净 Actions Python 无 yaml 模块时以严格子集
解析器为门禁（Y05 如实标注 pyyaml 状态）。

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

GPT-PACKET-fix53.md 与画圈截图
shots/v09-u04-fix53-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言存在、HASHES
列入）。资料包内 fix53 自身 SHA 以分支
v09-u04-fix53-evidence HEAD 远端回读为准（自引用
SHA 无法写入自身提交，如实说明），父提交 fix52
69d3e961f2539965103fabcff2cf733cc21185a4 在包内
明示。

旧探针适配：workflow/审计分支/证据名改指 fix53，
source-diff 期望 fix53 vs fix52，父提交断言改
fix52 69d3e961，MAIN-GOVERNANCE 补 fix52 行。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照不混引。
21:41 原始日志永久缺失如实保留（LOG-DIFF-2141.md），
不计 PASS。安装输入正式源零改动，整树
385=app362+运行时23，diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe47 X01–X06 6/6（X05 含新增 Y01–Y06
  严格 YAML 解析 + on/jobs/steps 结构 + step
  name 扫描 + 六类负向 + PyYAML 交叉核对）；
  probe46 W01–W06 6/6（W01 含三十四类负向）；
  probe45 V01–V06 6/6；probe44 U01–U05 5/5；
  probe43 T01–T06 6/6；probe42 S01–S05 5/5；
  wrapper（模拟 runner）两遍 PASS=452 FAIL=0 SKIP=4
  （原始日志 logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）；
  HASHES 双实现 checked=151 mismatch=0（152 文件 =
  152 行含隐藏 .gitattributes、GPT-PACKET-fix53.md、
  shots/v09-u04-fix53-circled.png）；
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

- 独立 Actions 尚未真跑 fix53；须 GPT 静态全过后
  从 fix53 固定 SHA 建审计分支
  `audit/v09-u04-fix53-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence、validate 日志与
  36 分片复算）回来后再判。维护者本地日志不冒充
  独立结论。fix52 的 run 51485093464 零 Jobs 是
  YAML 解析失败，不计探针 PASS/FAIL 证据。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
