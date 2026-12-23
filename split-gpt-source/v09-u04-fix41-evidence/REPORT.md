# V09 U04 GPT 阻塞整改报告（第四十一轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix40 上传 SHA
`d5ffa628d55b2e479d4e33197d0bb594c73df2eb`（独立分支
v09-u04-fix40-evidence，父 fix39，main 固定 fix36
`3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）；本轮只修 GPT fix40
NO-GO 全部三项静态阻塞，一次做完。M03/S06 未动，
正式源零改动。提交 unsigned（如实记录）：证据提交无
GPG/SSH 签名，完整性靠固定 SHA + HASHES 双实现 +
独立 Actions 复算，不冒充签名。

## 整改（逐项对应 GPT fix40 三项阻塞）

A. workflow Resolve 选 Node 矛盾：原从所有版本选最高
   却断言只接受 v22。现只从 22.x 候选数值排序
   （grep '^22\.[0-9]+\.[0-9]+$' | sort -V | tail -1）
   选最高，与 setup-node '22' 及 v22 断言一致；
   Python 同理只从 3.12.x 选最高。probe41 R01。
B. Job 总超时不足：原 40 分钟 < 三步骤
   10+25+15=50 分钟。现 job timeout-minutes=70
   （步骤和 50 + 20 分钟 checkout/setup/resolve/
   upload 准备余量），workflow 内注释写明。R02。
C. pinned_exec.py 与 pinned-exec.cjs 策略不一致：
   两模块统一为同一最高版单候选策略——toolcache
   存在版本目录时只取匹配前缀（Python 3.12.x /
   Node 22.x）数值最高版一个候选，无匹配即
   fail-closed，不回退其它大版本、低版或系统路径；
   无 toolcache（本地）时只取第一个存在的固定系统
   候选。单候选须过 realpath 禁区+可执行位+执行
   版本验证（Python 3.12.x+unicodedata 15.0.0；
   toolcache Node v22.x；系统 Node 可解析 vX.Y.Z
   并记 toolchain 证据），不符即 null/None，
   绝不试低版。删除 cjs 多候选依次回退循环与 py
   多目录回退；fixedPath/clean_path 同步只含最高
   匹配版目录。R03–R06。
- 新增 probe41 R01–R08；旧探针适配注明：workflow/
  审计分支/证据名改指 fix41，source-diff 期望改
  fix41 vs fix40，父提交断言改 fix40，probe40
  versionDirs 改前缀 API（'3.12.'/null）与
  PY_PREFIX/NODE_PREFIX 断言，probe39 扫描排除
  fix40/fix41 探针自身模式。
- main 保护：当前 protected=true、ruleset 30341435
  （logs/main-protection-current.log，2026-12-24
  00:49 CST 回读）；fix39 protected=false 为历史
  快照（MAIN-PROTECTION-EVIDENCE.md），不混引。
- 21:41 原始日志永久缺失：如实保留
  （LOG-DIFF-2141.md），不重新生成、不计 PASS。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe41 R01–R08 8/8 PASS；wrapper（模拟 runner）
  PASS=418 FAIL=0 SKIP=4；HASHES 双实现
  checked=136 mismatch=0；independent-recalc
  本地模拟 pass=5 fail=0；代理自测 cases=12 PASS；
  toolchain python=/usr/bin/python3.12 3.12.3
  unicodedata=15.0.0、node=/usr/bin/node v24.22.1
  （本地无 toolcache 走系统单候选；workflow/runner
  内 Node 只选 22.x 并断言 v22）。逐项原始日志
  见 logs/。
- Windows 路径解析为根因修复+本地模拟，未经
  Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix41；须 GPT 从 fix41
  固定 SHA 建审计分支 `audit/v09-u04-fix41-rerun`
  只加 workflow push 首跑，ubuntu+windows 双
  runner 原始日志/artifact（含 toolchain-evidence
  与 36 分片复算）回来后再判。维护者本地日志
  不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
- M03/S06、834 BLOCKED 未闭环，不宣称 V09 通过。

下一步：fix41 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions；通过后再 M03。
