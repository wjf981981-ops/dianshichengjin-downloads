# V09 U04 GPT 阻塞整改报告（第五十七轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix56 上传 SHA
`bce3db525480eaaac755748b3c6d0668391afaa4`（独立分支
v09-u04-fix56-evidence，父 fix55
`bc3789cd297428acf50b1e612e9173315c858781`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）。fix56 GPT 静态
不合格 A01，未建审计分支、未跑 Actions：DOS 保留名
漏 COM¹/COM²/COM³/LPT¹/LPT²/LPT³（含扩展名）。
本轮只修 A01。M03/S06 未动，正式源零改动。
提交 unsigned（如实记录）。

## 整改

1. 双验证器同步补齐六种上标保留名：
   verify-hashes.py 与 verify-hashes.cjs 的
   dos-reserved-name 正则均加
   com[¹²³]|lpt[¹²³]（匹配前完整 casefold；
   上标数字不折叠为 ASCII 数字，显式列）。
   含任意扩展名，如 COM¹.txt 同样拒绝。
2. HASHES-PATH-SPEC.md 第 5 条同步定版。
3. 六名称独立负向向量（dos-reserved-com-sup1/2/3、
   dos-reserved-lpt-sup1/2/3），每例裸名+扩展名
   两行 paths=[X,X.txt] files 同：Linux
   checked=0 mismatch=4（2 TRAVERSAL
   dos-reserved-name + 2 EXTRA）；Windows 建文件
   跳过保留名（independent-recalc 跳过正则同步
   补上标）checked=0 mismatch=2（2 TRAVERSAL），
   expectMismatchWin32=2。向量 29→35 例、
   paths 49→61；严格 loader 双实现、
   independent-recalc、probe36/37 dupkeys
   49→61、total 2244452→2244464 同步。
   probe47 X06 折叠断言六例（不新增探针）。
   双实现逐例精确计数由 independent-recalc
   功能复算核对。

总数保持 452、文件保持 152，避免内嵌日志自引用死锁。
同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log；全部探针原始日志取自
同一轮最终 wrapper 运行的 runner-out 重新生成；报告
数字、probe46 日志、两份 wrapper 日志 SUMMARY 三者
一致（probe47 X01/X02 独立复核）。证据文档凡声称两遍
必须同时点名 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix57.md 与画圈截图
shots/v09-u04-fix57-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言）。资料包内 fix57
自身 SHA 以分支 v09-u04-fix57-evidence HEAD 远端回读
为准（自引用 SHA 无法写入自身提交），父提交 fix56
bce3db525480eaaac755748b3c6d0668391afaa4 在包内明示。

旧探针适配：workflow/审计分支/证据名改指 fix57，
source-diff 期望 fix57 vs fix56，父提交断言改
fix56 bce3db52，MAIN-GOVERNANCE 补 fix56 行。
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
  152 行含隐藏 .gitattributes、GPT-PACKET-fix57.md、
  shots/v09-u04-fix57-circled.png）；
  independent-recalc 本地模拟 pass=5 fail=0（35 向量
  paths=61 双实现精确计数）；代理自测 cases=12 PASS。
  逐项原始日志见 logs/。
- Windows 保留名行为为确定性建模修复+本地
  模拟，未经 Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix57；须 GPT 静态全过后
  从 fix57 固定 SHA 建审计分支
  `audit/v09-u04-fix57-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  回来后再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（如实记录）。
