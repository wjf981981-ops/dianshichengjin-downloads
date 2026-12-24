# V09 U04 GPT 阻塞整改报告（第六十轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。本轮 fix60 证据上传到独立分支
v09-u04-fix60-evidence，父提交 fix59
`5f4c742bbdb0f2b2544aeb79db59d58d906fb7f0`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435。fix59 GPT 静态
不合格：fix58 审计 run 51504770766 Ubuntu 成功、
Windows wrapper PASS=429 FAIL=11 SKIP=16，11 项
失败未修；REPORT 身份错误；X06 负向缺一项。
M03/S06 未动，正式源零改动。提交 unsigned（如实记录）。

## 整改（Windows 11 项全修，不改 SKIP、不放宽门禁）

1. CRLF 五处：probe41 R04 按 /\r?\n/ 分行；
   probe42 S04、probe44 U02、probe45 V03/V04
   Python stdout 先规范化 \r\n 再与 LF 字面量比较。
2. 上标保留名三处：probe30 F04、probe31 G02、
   probe33 I03 的 Windows 建文件跳过正则同步
   com[¹²³]|lpt[¹²³]（probe24/25 同类一并同步），
   与双验证器/independent-recalc 一致。
3. probe33 I04 Q/q 碰撞：清单内部重复检测只建
   一种磁盘拼写（Q.txt、µ.txt），双平台
   checked=1 mismatch=1 DUPLICATE；文件系统别名
   由共享向量 alias 例单独覆盖。
4. Git 模拟两处：probe23 Z05/Z06、probe24
   W03/W04/W05 改 JS 实现 resolve 逻辑（不依赖
   Windows bash），每步 git 诊断输出命令/状态/
   stdout/stderr，core.autocrlf=false。
5. X06 补 35 例独立负向变异，四项数量
   （35 向量/paths=61/35 例/61 条 paths）均有
   独立变异验证；REPORT 含 35 例、61 条 paths、
   35 向量、paths=61 及六上标保留名
   COM¹/COM²/COM³/LPT¹/LPT²/LPT³。
   规格/向量/REPORT 三者一致。

总数保持 452、文件保持 152，避免内嵌日志自引用死锁。
同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log；全部探针原始日志取自
同一轮最终 wrapper 运行的 runner-out 重新生成；报告
数字、probe46 日志、两份 wrapper 日志 SUMMARY 三者
一致（probe47 X01/X02 独立复核）。证据文档凡声称两遍
必须同时点名 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix60.md 与画圈截图
shots/v09-u04-fix60-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言）。资料包内 fix60
自身 SHA 以分支 v09-u04-fix60-evidence HEAD 远端回读
为准（自引用 SHA 无法写入自身提交），父提交 fix59
5f4c742bbdb0f2b2544aeb79db59d58d906fb7f0 在包内明示。

旧探针适配：workflow/审计分支/证据名改指 fix60，
source-diff 期望 fix60 vs fix59，父提交断言改
fix59 5f4c742b，MAIN-GOVERNANCE 补 fix59 行。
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
  152 行含隐藏 .gitattributes、GPT-PACKET-fix60.md、
  shots/v09-u04-fix60-circled.png）；
  independent-recalc 本地模拟 pass=5 fail=0（35 向量
  paths=61 双实现精确计数）；代理自测 cases=12 PASS。
  逐项原始日志见 logs/。
- Windows 修复为确定性建模+本地模拟，未经
  Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix60；须 GPT 静态全过后
  从 fix60 固定 SHA 建审计分支
  `audit/v09-u04-fix60-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  回来后再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（如实记录）。
