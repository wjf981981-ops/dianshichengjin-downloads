# 清 3 AST 超限 + V06-491/555 独立探针（2026-12-22）

基线 dd5240c80ffc71e1a94698afa6351ad5c0a4b02e。NO-GO 维持，未打包、
未部署、正式版未覆盖。Linux headless（mock Electron + node:sqlite），
非真机/非 Windows/非 better-sqlite3。独立 Actions 待 GPT 装 workflow 复跑，
无 Run/Artifact 不宣称。

## 1. 3 AST 超限清零（over_limit_own 3 -> 0）
基线 AST：over_limit_own=3，全部在第三方 qrcodejs
`renderer/shared/00-qrcode.js`：setupPositionProbePattern cx_own=18、
getLengthInBits cx_own=17、getLostPoint cx_own=42。另自有
`main/ipc/pay-tools.js` __fsc101607 子树 cx=17（cx_own=1）一并清。
- setupPositionProbePattern：格值判定抽嵌套 helper cell(c,d)，cx_own 18->7。
- getLengthInBits：三段 switch 改查表（模式序 NUMBER/ALPHA/8BIT/KANJI），
  type/mode 抛错语义逐字保留（b<1 落第二档、b>=41 先抛 type），cx_own 17-><15，
  不再出现在 OVER 列表。
- getLostPoint：五组计分拆 p1..p5 嵌套 helper（邻域/2x2/行图案/列图案/黑比），
  顺序与公式不变，cx_own 42->1。
- pay-tools：pay-sign/pay-verify/pay-config-status 三 handler 抽顶层
  __paySignHandler/__payVerifyHandler/__payConfigStatusHandler，函数体逐字搬，
  __fsc101607 子树 cx 17->不再超限。
改后 AST（logs/ast-gate.log）：files=331 parse_failures=0 functions=25233
max_lines=90，over_limit_own=0（第三方含在内），GATE PASS。
如实登记：子树口径 over_limit 仍 4 项，全部 qrcode 第三方
（IIFE 包装 cx209/16、setupPositionProbePattern cx18、getLostPoint cx42，
均为含嵌套 helper 的子树计数，cx_own 均 <=7）；旧检查器 residual
false-positive 2 + third-party 4，true-residual=0。
qrcode 为修改过的第三方：CODE_EXCEPTIONS.json 已更新 sha256/bytes/reason，
review 标 pending GPT re-approve（哈希已变，不冒充旧批准）；MIT 许可保留，
文件头注释未动。原文件备份 backup-pre/（本地），修改前后见
logs/source-diff.txt 与 probes/patch.py（逐字替换串）。

## 2. QR 行为等价（改第三方必须证）
probes/qr-equiv.cjs：旧版（backup-pre）vs 新版同输入同纠错级比模块矩阵，
11 文本（短/URL/中文/长 1100/符号）x L/M/Q/H = 44/44 PASS（logs/qr-equiv.log），
含两边同抛 code length overflow 的既有估长缺陷，等价未变。

## 3. V06-491/555 独立探针（不依赖 ipc-v06 套件）
probes/probe-491-555-independent.cjs 直载 dist luxury 产物：
491 用 mock ipcMain/ctx 注册 pay-tools、切换 ipcProofOk 调
dscj-pay-config-status；555 用 createDb 开 schema_version=3 临时库。
15/15 PASS（logs/probe-491-555.log）：
- 491 未验真拒 ipc_not_allowed、无 configured/enabled/signType/hasSecret
  字段、payload 无 secret；未验真 pay-sign 同拒；验真回状态且无 secret 本体；
  sign/verify 往返通；撤销验真再拒。
- 555 createDb 拒、error 含 schema_too_new、不含
  pre_migration_backup_failed、meta schema_version 仍 3；对照新库正常开。

## 4. 全套回归（Linux headless，非真机）
- build 三版 luxury/classic/android merged 116 / files 277；verify 各 6/6。
- ipc-v06（dist luxury 组装克隆，无 overlay）：551 PASS / 0 FAIL /
  15 BLOCKED，preload 13/13；V06-491/555 在套件内亦 PASS。
- probe-db 67/67；file-gate checked=390 excluded=41 failures=0；
  AST gate PASS over_limit_own=0；QR 等价 44/44；独立探针 15/15。
- 15 BLOCKED 不变，单列不计 PASS。

## 快照哈希一致
source/ 两文件与拆分源 gpt-fix-gate/app/ 对应文件逐字节一致，且与仓库
产品路径 split-gpt-source/app/ 同路径同内容上传；三方 sha256 见
SHA256-CONSISTENCY.txt。仓库产品树其余文件仍旧一代拆分，整体集成属
第二阶段，本次只同步这 2 个文件，不宣称产品树已集成。正式源 main.js
未改（491 门已在正式源，handler 抽取仅拆分源 AST 治理，语义同）。

## 还剩阻塞
NO-GO 不变：独立 Actions 待 GPT 复跑；真机/Windows/better-sqlite3 未验；
15 BLOCKED；产品树整体集成；qrcode 例外哈希待 GPT 重新批准；
子树口径 qrcode 4 项第三方登记在案。
