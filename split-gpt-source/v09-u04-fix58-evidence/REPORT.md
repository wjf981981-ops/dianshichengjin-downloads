# V09 U04 GPT 阻塞整改报告（第五十八轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix57 上传 SHA
`9e7593803bb47b4c306894bbad20d6d7f0ade9da`（独立分支
v09-u04-fix57-evidence，父 fix56
`bce3db525480eaaac755748b3c6d0668391afaa4`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）。fix57 GPT 静态
不合格 A02，未建审计分支、未跑 Actions：
HASHES-PATH-SPEC.md 未同步（仍写 29 例、漏六上标
保留名覆盖、probe 引用旧）。本轮只修 A02。
M03/S06 未动，正式源零改动。提交 unsigned（如实记录）。

## 整改

1. HASHES-PATH-SPEC.md 同步：标题改 fix58 同步；
   共享向量覆盖改 35 例、61 条 paths；覆盖清单补
   六种上标保留名 COM¹/COM²/COM³/LPT¹/LPT²/LPT³
   裸名+扩展名负向（每例 paths=[X,X.txt]，Linux
   checked=0 mismatch=4，Windows checked=0
   mismatch=2）；当前 probe 引用改
   probe-v09-u04-fix47.cjs。向量文件与双验证器不变。
2. probe47 X06 折叠断言规格一致：spec 含
   35 例/61 条 paths、probe47 引用、六上标名，
   且不含 29 例；规格/向量/probe47/REPORT 四者
   一致（不新增探针）。
3. INSTALL-ACTIONS.md 同步 35 向量与 A02 说明；
   MAIN-GOVERNANCE.md 补 fix57 行（A02）。

总数保持 452、文件保持 152，避免内嵌日志自引用死锁。
同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log；全部探针原始日志取自
同一轮最终 wrapper 运行的 runner-out 重新生成；报告
数字、probe46 日志、两份 wrapper 日志 SUMMARY 三者
一致（probe47 X01/X02 独立复核）。证据文档凡声称两遍
必须同时点名 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix58.md 与画圈截图
shots/v09-u04-fix58-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言）。资料包内 fix58
自身 SHA 以分支 v09-u04-fix58-evidence HEAD 远端回读
为准（自引用 SHA 无法写入自身提交），父提交 fix57
9e7593803bb47b4c306894bbad20d6d7f0ade9da 在包内明示。

旧探针适配：workflow/审计分支/证据名改指 fix58，
source-diff 期望 fix58 vs fix57，父提交断言改
fix57 9e759380，MAIN-GOVERNANCE 补 fix57 行。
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
  152 行含隐藏 .gitattributes、GPT-PACKET-fix58.md、
  shots/v09-u04-fix58-circled.png）；
  independent-recalc 本地模拟 pass=5 fail=0（35 向量
  paths=61 双实现精确计数）；代理自测 cases=12 PASS。
  逐项原始日志见 logs/。
- Windows 保留名行为为确定性建模修复+本地
  模拟，未经 Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix58；须 GPT 静态全过后
  从 fix58 固定 SHA 建审计分支
  `audit/v09-u04-fix58-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  回来后再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（如实记录）。
