# 3 AST残留修复 + 快照哈希一致（2026-12-22）

NO-GO 维持，未打包、未部署、正式版未覆盖。

V06 同步后 AST 旧检查器 true-residual 3 项（子树复杂度超 15），本次抽 helper 清零，语义不变：

1. `main/security/ipc-session.js`：`__fsc101848`(cx22) / `ipcSenderOk`(cx18) → 顶层 `__ipcNormPath` / `__ipcHotPathOk` / `__ipcSenderPathOk`，chunk 只做委托赋值。sender 钉死逻辑（主框架、本机 index.html/renderer/index.html、热更新路径、后缀/子框架拒）逐字保留。
2. `renderer/modules/staff/02-login-cloud-kds/part-01.parts/part-02.js`：`__fsc106161`(cx23) → 顶层 `__loginFirstSetup` / `__loginSentinel`，chunk 只分发。首次设密、哨兵主进程验真、失败锁定计数逻辑保留。
3. 附带同类：`main/print/print-raw.js` `__fsc101824`(cx20，旧检查器未报) → 顶层 `__rawSpoolPrint` / `__stripDrawerKick`（循环变量改局部 `let i`，原为共享槽位，无外部引用）。

## 验证（Linux headless，非真机）
- AST gate：files=331 parse_failures=0 functions=25224 max_lines=90；over_limit(subtree) 仅第三方 qrcode 5 项，自有 0；old checker true-residual=0（false-positive 2、third-party 5）；GATE PASS（logs/ast-gate.log）
- build 三版 merged 116 / files 277；verify 三版各 6/6 VERIFY PASS；file-gate oversize=0
- ipc-v06 探针（dist luxury 组装克隆，无 overlay）：551 PASS / 0 FAIL / 15 BLOCKED，preload 13/13
- probe-db 67/67
- 边界：mock Electron + node:sqlite，非 Windows better-sqlite3/真机；15 BLOCKED 不变

## 快照哈希一致
证据包 `source/` 三文件与拆分源 `gpt-fix-gate/app/` 对应文件逐字节一致，且与仓库产品路径 `split-gpt-source/app/` 同路径文件同内容上传；三方 sha256 见 `SHA256-CONSISTENCY.txt`，HASHES.csv 由 verify-hashes.py 校验 checked/mismatch 见日志。
注意：仓库产品树其余文件仍为旧一代拆分，整体集成属第二阶段，本次只同步这 3 个文件，不宣称产品树已集成。
