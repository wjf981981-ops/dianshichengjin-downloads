# V09 U04 GPT 阻塞整改报告（第四十二轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix41 上传 SHA
`3108c54396c8f9863d38cb6b85790f793464b6c0`（独立分支
v09-u04-fix41-evidence，父 fix40，main 固定 fix36
`3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）；GPT 对 fix41 静态
不通过：A/B 过，C 一处。本轮只修该一处。M03/S06
未动，正式源零改动。提交 unsigned（如实记录）：证据
提交无 GPG/SSH 签名，完整性靠固定 SHA + HASHES
双实现 + 独立 Actions 复算，不冒充签名。

## 整改（GPT fix41 阻塞 C）

pinned_exec.py 的 _VER_RE 用 \d，Python \d 匹配
Unicode 十进制数字（如阿拉伯-印度数字、全角数字），
JS \d 只匹配 ASCII，双模块对 Unicode 数字版本目录
选版可分歧。整改：证据全部 .py/.cjs 正则 \d 改
显式 [0-9]（pinned_exec.py、pinned-exec.cjs、
gen-setup-trust.py、recalc-setup-digests.py/.cjs、
unicode-full-differential.py、unicode-full-test.cjs、
independent-recalc.cjs、run-probes.cjs 及旧探针），
\w 改 [A-Za-z0-9_]（gen-setup-trust.py），\s 改
显式空白类（gen-unicode-tables.py）；对应正则逐一
对齐。新增 probe42 S01–S05：S01 静态扫描无 \d/\w
残留；S02 Unicode 数字目录（22.١٠.0、２２.1.0、
3.12.١٠）双模块同拒、versionDirs 输出一致；
S03 混合目录双模块同选 ASCII 最高 22.10.0，
Unicode 目录数值再高不入选；S04 版本输出含非
ASCII 数字（v22.١٠.0 / 3.12.١٠ 15.0.0）双 verify
同拒；S05 ASCII 回归 + fix41 A/B 维持（timeout70、
父断言 fix41、审计分支 fix42）。
旧探针适配：workflow/审计分支/证据名改指 fix42，
source-diff 期望 fix42 vs fix41，父提交断言改
fix41 3108c543，probe39 扫描排除 fix42。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照
不混引。21:41 原始日志永久缺失如实保留
（LOG-DIFF-2141.md），不计 PASS。安装输入正式源
零改动，整树 385=app362+运行时23，diff=0，
index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe42 S01–S05 5/5 PASS；wrapper（模拟 runner）
  两遍 PASS=423 FAIL=0 SKIP=4；HASHES 双实现
  checked=138 mismatch=0；independent-recalc
  本地模拟 pass=5 fail=0；代理自测 cases=12 PASS；
  toolchain python=/usr/bin/python3.12 3.12.3
  unicodedata=15.0.0、node=/usr/bin/node v24.22.1
  （本地无 toolcache 走系统单候选；workflow/runner
  内 Node 只选 22.x 并断言 v22）。逐项原始日志
  见 logs/。
- Windows 路径解析为根因修复+本地模拟，未经
  Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix42；须 GPT 静态全过后
  从 fix42 固定 SHA 建审计分支
  `audit/v09-u04-fix42-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence 与 36 分片复算）回来后
  再判。维护者本地日志不冒充独立结论。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
- M03/S06、834 BLOCKED 未闭环，不宣称 V09 通过。

下一步：fix42 新 SHA 发 GPT 复审，静态全过请其建
审计分支 push 首跑 Actions；通过后再 M03。
