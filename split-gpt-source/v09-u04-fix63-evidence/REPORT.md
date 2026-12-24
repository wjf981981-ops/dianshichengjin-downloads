# V09 U04 GPT 阻塞整改报告（第六十三轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装未执行。本轮 fix63 证据上传到独立分支
v09-u04-fix63-evidence，父轮 fix62
`881dd1d58060a693cc31d54d42b8233e7b7fad7f`；
workflow 祖先链断言修正：fetch-depth 8，上传两提交，fix63 固定 SHA 父=文本提交、祖父=fix62
`881dd1d58060a693cc31d54d42b8233e7b7fad7f`；fix62
父提交必须是
`995227004c731f765421fe2380097b1567bd0074`，
祖父提交必须是
`b1bf78e5e3f2e0949c96e0d601260439745f6eb8`，
三级祖先必须是
`0eec656903bf92e24293c565b379ebb06374ceec`，
四级祖先必须是 fix60
`34446040ae6118b59cd534ef5b3db91acd9ea751`。main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435。fix60 GPT 静态合格，
审计 run 51509208961 双 runner 成功：Ubuntu
PASS=454 FAIL=0 SKIP=2，Windows PASS=440 FAIL=0
SKIP=16。fix61 已补 SKIP 覆盖缺口（合成确定性覆盖，
真实材料明确 BLOCKED 不算 PASS）；本轮 fix63 只修
workflow 祖先链断言（fix62 断言错位一层），其余不变。
M03/S06 未动，正式源零改动。提交 unsigned（如实记录）。

## 整改（只修 workflow 祖先链断言，其余不变）

workflow-u04-fix63.yml：fetch-depth 改 8（覆盖安装
提交+固定+文本+fix62+99522700+b1bf78e5+0eec6569
+fix60）；上传两提交，fix63 固定 SHA 父=文本提交、
祖父=fix62 881dd1d5，其父 99522700、祖父 b1bf78e5、
三级 0eec6569、四级 fix60 34446040 全链完整 SHA
断言。probe46 W05/probe47 X05 同步断言 fetch-depth 8
与全链，probe23 Z03 同步 fetch-depth 8。fix61 的 SKIP 覆盖整改原样保留：

1. probe-regression-fix7 P05/P06：真实 1.0.69 包不在
   证据/runner 内时，合成无效 PE 确定性断言身份
   fail-closed 为空、signed=false；真实包 PE 身份
   核验明确 BLOCKED，不以合成冒充真实。
2. probe-regression-fix3 S12：合成 slim-stage 确定性
   覆盖安装树枚举逻辑；真实舞台树核验 BLOCKED。
3. probe-v09-u04-fix15 X08–X11：Windows Git Bash 发现
   增加经 PATH 中 git.exe 定位安装根与已知路径，
   有望在 Windows runner 真跑（未经实测不宣称）。
4. probe-v09-u04-fix25 A05/A06：root 下以 nobody
   降权跑双验证器（验证器复制到可读临时目录），
   chmod 不可读真实生效；Windows 仍 SKIP 并明确
   BLOCKED（chmod 无法模拟）。
5. probe-v09-u04-fix10 T10–T17：Windows 合成 exe =
   node 运行时副本（read+write）+ NODE_OPTIONS
   require 写标记脚本，不再 SKIP；真实 Electron
   exe/helper 仍真机 BLOCKED，未经 Windows 实测。
6. probe-regression-fix4 W04：Windows 大小写双磁盘
   文件物理不可能，仍 SKIP/BLOCKED（如实保留）。
   向量与双验证器不变：35 例、61 条 paths、
   35 向量、paths=61，六上标保留名
   COM¹/COM²/COM³/LPT¹/LPT²/LPT³ 覆盖不变。
   规格/向量/REPORT 三者一致（probe47 X06）。

本地总数 457（SKIP 4 项转 PASS）、文件保持 152。
同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log；全部探针原始日志取自
同一轮最终 wrapper 运行的 runner-out 重新生成；报告
数字、probe46 日志、两份 wrapper 日志 SUMMARY 三者
一致（probe47 X01/X02 独立复核）。证据文档凡声称两遍
必须同时点名 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix63.md 与画圈截图
shots/v09-u04-fix63-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言）。资料包内 fix63
自身 SHA 以分支 v09-u04-fix63-evidence HEAD 远端回读
为准（自引用 SHA 无法写入自身提交），父轮 fix62
881dd1d58060a693cc31d54d42b8233e7b7fad7f 及
99522700/b1bf78e5/0eec6569/fix60 全链在包内明示。

旧探针适配：workflow/审计分支/证据名改指 fix63，
source-diff 期望 fix63 vs fix62，祖先链断言改
881dd1d5/99522700/b1bf78e5/0eec6569/fix60，
MAIN-GOVERNANCE 补 fix62/fix63 行。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照不混引。
21:41 原始日志永久缺失如实保留（LOG-DIFF-2141.md），
不计 PASS。安装输入正式源零改动，整树
385=app362+运行时23，diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe47 X01–X06 6/6；probe46 W01–W06 6/6；
  wrapper（模拟 runner）两遍 PASS=457 FAIL=0 SKIP=0
  （原始日志 logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）；
  HASHES 双实现 checked=151 mismatch=0（152 文件 =
  152 行含隐藏 .gitattributes、GPT-PACKET-fix63.md、
  shots/v09-u04-fix63-circled.png）；
  independent-recalc 本地模拟 pass=5 fail=0（35 向量
  paths=61 双实现精确计数）；代理自测 cases=12 PASS。
  逐项原始日志见 logs/。
- Windows 新增覆盖为确定性建模+本地模拟，未经
  Windows runner 实测，不宣称已过；预计 Windows
  SKIP 大幅减少但未实测不报数。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix63；须 GPT 静态全过后
  从 fix63 固定 SHA 建审计分支
  `audit/v09-u04-fix63-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  回来后再判。维护者本地日志不冒充独立结论。
- 真实 1.0.69 Setup PE 核验、真实 slim-stage 舞台
  树、Windows chmod 不可读 parity、Windows 大小写
  双磁盘文件、真实 Electron exe/helper 仍 BLOCKED。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（如实记录）。
