# V09 U04 GPT 阻塞整改报告（第四十轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix39 上传 SHA
`2827580b3fa2a6bf1ea5c6f9f0db01cf2b157ee2`（独立分支
v09-u04-fix39-evidence，父 fix38，main 固定 fix36
`3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true，见下）；本轮只修 GPT fix39 NO-GO
全部静态阻塞，一次做完。M03/S06 未动，正式源零改动。
提交 unsigned（如实记录）：证据提交无 GPG/SSH 签名，
完整性靠固定 SHA + HASHES 双实现 + 独立 Actions 复算，
不冒充签名。

## 整改（逐项对应 GPT fix39 阻塞）

1. probe39 P04 硬编码 Windows Python 版本路径：
   删除全部硬编码 toolcache 版本路径（probe39/38、
   regression fix3/fix4 同类一并清零，probe40 Q01
   全证据扫描）；统一改走新模块 `pinned-exec.cjs`
   的已校验绝对路径 `pinnedPython()`。
2. run-probes / independent-recalc 字符串排序选
   Python：删除 `readdirSync().sort().reverse()`
   全部版本选择（pinned_exec.py 的 glob 字符串排序
   同类一并改）；`pinned-exec.cjs`/`pinned_exec.py`
   版本目录数值排序、Python 只认 3.12.x、只取最高
   版，候选运行前执行验证：Python 必须报 3.12.x 且
   unicodedata 15.0.0、node 必须报可解析 vX.Y.Z，
   不符拒绝、fail-closed；realpath 禁区+可执行位
   保留。wrapper/recalc 日志写 toolchain 行
   （python/node 绝对路径+版本+unicodedata）。
3. workflow 裸 node/python：新增 Resolve 步从
   RUNNER_TOOL_CACHE 真实解析 toolcache（数值排序
   sort -V、Python 只选 3.12.x、Windows/Ubuntu
   路径分支），执行验证 node v22.x 与 Python
   3.12.x + unicodedata 15.0.0，绝对路径写
   GITHUB_ENV（U04_NODE/U04_PYTHON）与
   u04-runner-out/toolchain-evidence.log（进
   artifact）；recalc/probes/shards 三步只用
   "$U04_NODE"/"$U04_PYTHON"，无裸调用。
4. main 保护新旧区分：当前状态 = 2026-12-24
   00:49 CST API 回读 protected=true、ruleset
   30341435 protect-main active、deletion +
   non_fast_forward、bypass 空（logs/
   main-protection-current.log）；fix39 的
   protected=false/P01/REPORT 明确标记历史快照
   （MAIN-PROTECTION-EVIDENCE.md），P01 PASS 不当
   当前保护通过。
5. 21:41 原始日志永久缺失：如实保留
   （LOG-DIFF-2141.md），不重新生成、不计 PASS。
6. 提交 unsigned：如实记录（本报告首段 +
   MAIN-GOVERNANCE.md），不冒充签名。
- 新增 probe40 Q01–Q08；旧探针适配注明：workflow/
  审计分支/证据名改指 fix40，source-diff 期望改
  fix40 vs fix39，父提交断言改 fix39，probe15
  run 块 7->8（toolchain resolve 步），probe38/39
  main 断言改新旧区分口径，regression fix3/fix4
  改统一解析模块。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe40 Q01–Q08 8/8 PASS；wrapper（模拟 runner）
  PASS=410 FAIL=0 SKIP=4；HASHES 双实现
  checked=134 mismatch=0；independent-recalc
  本地模拟 pass=5 fail=0；代理自测 cases=12 PASS；
  toolchain python=/usr/bin/python3.12 3.12.3
  unicodedata=15.0.0、node=/usr/bin/node v24.22.1。
  逐项原始日志见 logs/。组装中途 wrapper 曾
  394/16/4（source-diff 期望误替换等适配未齐），
  失败日志保留在工作目录 runner-wrapper-1.log
  不覆盖，对齐后重跑 410/0/4 两遍一致。
- Windows 路径解析为根因修复+本地模拟，未经
  Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix40；须 GPT 从 fix40
  固定 SHA 建审计分支 `audit/v09-u04-fix40-rerun`
  只加 workflow push 首跑，ubuntu+windows 双
  runner 原始日志/artifact（含 toolchain-evidence
  与 36 分片复算）回来后再判。维护者本地日志
  不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
- M03/S06、834 BLOCKED 未闭环，不宣称 V09 通过。

下一步：fix40 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions；通过后再 M03。
