# V09 U04 GPT 阻塞整改报告（第三十二轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix31 上传 SHA
`d3ebef79998936533a82f019c1395eca906f81e8`；本轮只修
Actions 真跑剩余失败。M03/S06 未动，正式源零改动。

## Actions 剩余失败（fix29 run 51302489830）

- 双平台 36/36 分片、整包摘要、PE 均 PASS；Ubuntu
  探针 331 PASS/1 FAIL/2 SKIP，Windows 322/2/10。
- 剩余：probe10 同 scenario 二次 runHelper 覆盖已存在
  runtime exe，Linux ETXTBSY、Windows EBUSY；probe4
  W04 大小写重复文件在 Windows 大小写不敏感文件系统
  上无法存在，collect 不可能遇到。

## 整改（探针层，正式源零改动）

- probe10/probe8：runtimeExe 已存在且大小与当前 node
  一致则复用，绝不覆盖（chmod 亦只在新建时）。
- probe4 W04：win32 如实 SKIP（不计 PASS）；清单层
  大小写重复拒绝 W03 双平台真跑，磁盘收集抛错在
  大小写敏感文件系统（Linux runner）真跑，不降标准。
- 新增 probe32：双 guard 静态核、W04 分支核、运行中
  exe 覆盖失败/ guard 复用功能核、workflow/source-diff。
- workflow/INSTALL/run-probes/assemble 同步 fix32，
  默认探针集加入 fix32；旧探针适配（注明）：
  workflow/审计分支/证据名改指 fix32，source-diff
  期望改 fix32 vs fix31。36 分片 URL 仍钉 fix26 SHA。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix32.cjs` 见 logs/；
  回归 fix31–fix2 见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log。
- Windows 修复为根因+本地模拟，未经 Windows runner
  实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix32；须 GPT 从 fix32 SHA 建
  审计分支 `audit/v09-u04-fix32-rerun` 只加 workflow
  push 首跑，双 runner 原始日志/artifact 回来后再判。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix32 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
