# V09 U04 GPT 阻塞整改报告（第二十九轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix28 上传 SHA
`af343f13974e6a6db5007b4dfb548f5d3cd4cf01`；本轮修 fix27
Actions run 51296919961 双平台失败（artifact 原始日志
17646553511/17647193930 核实）。M03/S06 未动。

## 失败根因与整改

1. **Windows fsync EPERM（正式源真 bug）**：rollback-guard
   prepareStableBackup/completeRollback、rollback-deferred
   stageRollback 复制后对只读 fd('r') fsyncSync，Windows
   抛 EPERM（探针 fix13/12/11/10、regression fix4/fix3
   失败；正式回滚在 Windows 真机同样会挂）。三处改
   'r+' 可写 fd 再 fsync，不降落盘标准。
2. **Windows 编码崩溃**：verify-hashes.py 打印非 ASCII
   路径时 cp1252 stdout UnicodeEncodeError，counts 行
   未出（A03 py counts=none）；fetch 分片步 node PE JSON
   含中文 productName，subprocess text=True 按 cp1252
   解码崩溃。两脚本 stdout 强制 UTF-8，fetch/gen 的
   node 子进程 encoding='utf-8' 钉死。
3. **Ubuntu ETXTBSY**：probe10 helper runtime exe
   link 失败后 copyFileSync 运行中的 node 二进制，
   Linux ETXTBSY（fix10 T17 后崩）。改 read+write
   复制（probe8 同类一并改）。
4. **Windows 非法文件名**：probe24 caseDir 建 a<b.txt
   ENOENT 崩（W06 未跑完）；win32 跳过建 windows-
   illegal 名（同 DOS 保留名口径），清单行仍须被双
   校验器拒绝。
5. workflow/INSTALL/run-probes/assemble 同步 fix29，
   默认探针集加入 fix29；旧探针适配（注明）：
   workflow/审计分支/证据名改指 fix29。INSTALL 过期
   22MB 措辞改 8MB。36 分片 URL 仍钉 fix26 SHA
   （pc/ 内容不变，无循环依赖）。
6. 安装输入：正式源改动已同步，整树 385=app362+
   运行时23，diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix29.cjs` **7/7 PASS**
  （r+ fsync 三处、cp1252 stdout 功能复现双校验器
  parity、fetch utf-8、ETXTBSY 复制法、illegal 跳过、
  fix29 分支、source-diff）。
- 回归 fix28–fix2 全过，见 logs/ 逐探针日志；
  wrapper 见 logs/runner-sim-wrapper.log；HASHES
  双实现见 logs/verify-hashes-dual.log。
- 在线 36 片复算未跑，不冒充通过；Windows 修复为
  根因+本地模拟，未经 Windows runner 实测不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix29；须 GPT 从 fix29 SHA 建
  审计分支 `audit/v09-u04-fix29-rerun` 只加 workflow
  push 首跑，双 runner 证据回来后再判。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix29 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
