# V09 U04 GPT 阻塞整改报告（第五十五轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix54 上传 SHA
`a11d25e70ec76add9e4a32dc684363753c61b544`（独立分支
v09-u04-fix54-evidence，父 fix53
`3b96d9ff442b81902f8d0de8e991b12a8e417354`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）。fix54 GPT 静态
合格，审计 run 51493528481 双 runner 真跑双 failure：
Ubuntu probe41 R03 失败（夹具假设 /usr/bin/node 存在，
runner 上 node 在 toolcache）；Windows 独立重算三向量
ascii-case-duplicate/self-row-case-variant/
fullwidth-case-duplicate 计数不符（大小写不敏感文件
系统无法建双拼写、别名查找改变计数），wrapper 未跑，
validate 因缺 wrapper.log 失败。HASHES 双实现与
36 分片双平台均通过。本轮只修这三类。M03/S06 未动，
正式源零改动。提交 unsigned（如实记录）。

## 整改

1. probe41 R03/R04 确定性夹具：系统候选改临时目录
   模拟文件传给 pickCandidate/_pick_candidate，不依赖
   /usr/bin/node；保留最高匹配、toolcache 有版本但无
   匹配前缀返回 null 不回退、空 toolcache 回退模拟
   系统候选、无系统候选返回 null。双模块同断言。
2. Windows 向量跨平台建模（不降标准）：区分清单内部
   casefold 重复检测与实际文件系统精确路径匹配。
   重复向量（ascii/fullwidth-case-duplicate）磁盘只建
   一种拼写，重复判定与文件系统无关，两平台同计数
   checked=1 mismatch=1（DUPLICATE）。新增
   ascii-case-alias/fullwidth-case-alias：磁盘拼写≠
   清单拼写，必须 MISSING+EXTRA mismatch=2 两平台。
   self-row-case-variant 期望 checked=1 mismatch=4
   两平台（自行键 DUPLICATE+自行缺失+EXTRA+MISSING）；
   新增 self-row-duplicate checked=0 mismatch=3。
   向量 26→29 例、paths 45→48，严格 loader 与
   independent-recalc/probe36/37 同步。
   双实现 verify-hashes 先遍历目录取精确目录项拼写
   集合，仅清单拼写逐字一致才打开哈希；Windows
   大小写别名不得经不敏感查找冒充清单文件。
   HASHES-PATH-SPEC 同步定版。
3. validate 缺 wrapper.log 报 BLOCKED
   validate-wrapper-log ... reason=wrapper-log-missing，
   退出码仍 1（job 仍失败，不冒充独立 wrapper FAIL，
   也不放宽门禁）；probe46 W05 折叠断言。

总数保持 452、文件保持 152，避免内嵌日志自引用死锁。
同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log；全部探针原始日志取自
同一轮最终 wrapper 运行的 runner-out 重新生成；报告
数字、probe46 日志、两份 wrapper 日志 SUMMARY 三者
一致（probe47 X01/X02 独立复核）。证据文档凡声称两遍
必须同时点名 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix55.md 与画圈截图
shots/v09-u04-fix55-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言）。资料包内 fix55
自身 SHA 以分支 v09-u04-fix55-evidence HEAD 远端回读
为准（自引用 SHA 无法写入自身提交），父提交 fix54
a11d25e70ec76add9e4a32dc684363753c61b544 在包内明示。

旧探针适配：workflow/审计分支/证据名改指 fix55，
source-diff 期望 fix55 vs fix54，父提交断言改
fix54 a11d25e7，MAIN-GOVERNANCE 补 fix54 行。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照不混引。
21:41 原始日志永久缺失如实保留（LOG-DIFF-2141.md），
不计 PASS。安装输入正式源零改动，整树
385=app362+运行时23，diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe47 X01–X06 6/6；probe46 W01–W06 6/6；
  probe41 R01–R08 8/8（R03/R04 确定性夹具）；
  wrapper（模拟 runner）两遍 PASS=452 FAIL=0 SKIP=4
  （原始日志 logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）；
  HASHES 双实现 checked=151 mismatch=0（152 文件 =
  152 行含隐藏 .gitattributes、GPT-PACKET-fix55.md、
  shots/v09-u04-fix55-circled.png）；
  independent-recalc 本地模拟 pass=5 fail=0（29 向量
  双实现精确计数）；代理自测 cases=12 PASS。
  逐项原始日志见 logs/。
- Windows 大小写不敏感行为为建模修复+本地模拟，
  未经 Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix55；须 GPT 静态全过后
  从 fix55 固定 SHA 建审计分支
  `audit/v09-u04-fix55-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  回来后再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（如实记录）。
