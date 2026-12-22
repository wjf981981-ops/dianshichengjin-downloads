# Stage0 下一步：V06-491/492/494/495/496/555 + AST helper 行为测试（2026-12-22）

基线 a4435a8be43046ed96963d7771484111c76b1837（GPT 审查 NO-GO）。
NO-GO 维持，未打包、未部署、正式版未覆盖。Linux headless（mock Electron +
node:sqlite），非真机/非 Windows/非 better-sqlite3。

## 编号核对（先说清）
当前 probe（566 条，kds-reject 修订版）编号：V06-555 = schema downgrade error
surfacing（降级错误语义），V06-558 = 降级前备份。旧 563 条 probe 里同义项是
V06-552、降级备份是 V06-555。GPT 说的 V06-555 降级错误语义与当前编号一致，
本轮按此修；报告与断言均以当前 566 编号为准。

## 1. V06-491 未认证读支付配置状态（真披露，已修）
- 威胁：未验真会话可读 configured/enabled/signType/hasSecret，泄露支付通道
  配置存在性与启用状态（无 secret 本体）。
- 调用方核查：渲染端无 configStatus 调用（grep 全拆分源：仅 preload 暴露
  dscjPay.configStatus，支付设置页不依赖它），登录前不需要。
- 修复：`dscj-pay-config-status` 加与 pay-sign/pay-verify 相同的验真门
  `ipcProofOk()`，未验真回 `{ok:false,error:'ipc_not_allowed'}`，不带任何
  配置字段。落两处：拆分源 `main/ipc/pay-tools.js` + 正式源 `main.js`。
- 验证：probe V06-491 负向断言（ipc_not_allowed 且无 configured/enabled/
  signType/hasSecret 字段）PASS；验真会话正向 EXTRA 检查 PASS
  （configured/enabled/hasSecret 正常返回、无 secret 本体），设置页路径不坏。

## 2. V06-492 / 494 / 495 / 496 威胁分析 + 负向断言锁死
- 492 remember-get：未认证只回 merchantId/account，pw 严格为 ""。威胁为
  主窗口任意脚本读记住的密码——已不下发。负向断言：pw==='' 且全 payload
  不含存储密码。PASS。
- 494 db-load passHash：全哨兵 `__DSCJ_SECRET_SAVED__`，登录改主进程验真。
  负向断言：payload 不含 passHash 且含哨兵。PASS。
- 495 drawer 自报收银角色 / 496 自报结账标志：`ipcCanDrawer` 先要求
  ipcProofOk，自报不算数。负向断言：严格 ipc_not_allowed（在 IP 校验前
  拒绝，handler 未被触达）。PASS。
- 以上为既有修复的断言强化（probe verdict 由描述性 PASS 改为负向断言），
  编号不变、无增删 rec；改动见 probes/patch-probe.py。

## 3. V06-555 数据库降级错误语义（已修）
- 根因：open() 先做迁移前备份、后查 schema_version；备份校验
  validateDbFile 拒绝 sv>支持版本 → verify_failed →
  `pre_migration_backup_failed:verify_failed`，掩盖真实的 schema_too_new，
  商家/客服看到的是备份失败而非「版本太高请升级」。
- 修复：open() 在 quick_check 后、迁移前备份前先查 schema_version，
  高于支持版本直接抛 schema_too_new（原文案）。落两处：拆分源
  `database/schema/schema-open.js` + 正式源 `db.js`。升级路径不变
  （v1→v2 仍先备份后迁移，V06-553/557 PASS）；降级 meta 不动、无写入
  （V06-554 PASS，metaAfter=3）；app 版本降级备份 V06-558 不变。
- 验证：V06-555 负向断言（createDb error 含 schema_too_new 且不含
  pre_migration_backup_failed）PASS，实测 error=
  `schema_too_new: 数据库版本 3 高于本程序支持的 2，请升级软件后再打开，不要用旧版营业`。

## 4. 三个 AST helper 拆分行为回归测试（新增）
probes/ast-helpers-behavior.cjs：从拆分源逐字提取 helper（平衡括号，
改名/删除即提取失败）vm 执行，38/38 PASS（logs/ast-helpers.log）：
- ipc-session：__ipcNormPath 2、__ipcHotPathOk 4（热更新路径/嵌套/后缀/
  异根）、__ipcSenderPathOk 11（index/renderer/大写放行，他页/后缀/前缀
  目录/远程/子框架/缺 frame/未知窗口拒，热更新放行，null 拒）。
- 登录 part-02：__loginFirstSetup 4（短密码拒、首次提示确认、两次不一致
  清除、一致设 hash 返回 null）、__loginSentinel 5（无桥 fail-closed、
  成功存 token+记住+finish、不记住则 forget、错密码计数、桥异常失败）。
- print-raw：__stripDrawerKick 5（无 kick 不变、单/双 kick 剥除、截断
  kick 保留、ESC q 保留）、__rawSpoolPrint 6（OK resolve+临时文件清理、
  powershell -File、单引号转义、非 OK reject、超时 reject、写失败 reject）。
本地跑法：`node probes/ast-helpers-behavior.cjs`（默认读
../../gpt-fix-gate/app，可用 DSCJ_APP 覆盖指向产品源）。

## 5. 独立 Actions 复跑（未执行，如实登记）
本包含 workflow-stage0-rerun.yml（fail-closed + artifact），维护者无法装
workflow，待 GPT 装到审计分支 .github/workflows/ 后独立复跑。
无真实 Run URL/ID/Artifact，不宣称已复跑。

## 6. RC Manifest
见 RC-MANIFEST.md：ecebd0b→e130c5e→b7676ec→d268df6→26dd7e5→1a55cb4→
f775c5b→fae65cc→509a8bc→dccde94→a4435a8→本轮新 SHA 映射表
（完整 SHA 经 list_commits 读回核对）。

## 验证数字（Linux headless，非真机）
- build 三版 luxury/classic/android merged 116 / files 277；verify 各 6/6
  VERIFY PASS；修复已确认进入三版 dist（pay-tools V06-491 门、
  schema-open V06-555 均在 dist 内 grep 命中）。
- ipc-v06 probe（dist luxury 组装克隆）：551 PASS / 0 FAIL / 15 BLOCKED，
  preload 13/13，EXTRA V06-491 验真正向 PASS。
- probe-db 67/67；AST helper 行为 38/38。
- AST gate PASS（own over_limit=0，仅第三方 qrcode）；file-gate
  checked=390 excluded=41 failures=0。
- 15 BLOCKED 不变，单列不计 PASS。

## 快照哈希一致
证据包 source/ 两文件与拆分源 gpt-fix-gate/app/ 对应文件逐字节一致，
且与仓库产品路径 split-gpt-source/app/ 同路径同内容上传；三方 sha256 见
SHA256-CONSISTENCY.txt。正式源改动见 logs/formal-diff.txt（main.js/db.js
各一处，与拆分源同语义）。仓库产品树其余文件仍为旧一代拆分，整体集成
属第二阶段，本次只同步这 2 个文件，不宣称产品树已集成。

## 还剩阻塞
NO-GO 不变：独立 Actions 待 GPT 安装复跑；真机/Windows/better-sqlite3
未验；15 BLOCKED（真支付/真打印/硬件/升级器等）；产品树整体集成；
云端/测试店无本地验真时支付签名/钱箱/配置状态会被拦（既有口径，待真机确认）。

## 上传状态（2026-12-22 本轮）
证据包已组装在 staging/（23 文件，paths.bin 为 NUL 分隔清单），但本轮后台
会话 GitHub 写操作被策略拒绝（policy_denied: not permitted during background
preparation），未上传、无新 SHA。待主对话用 github push-files 上传
（owner wjf981981-ops / repo dianshichengjin-downloads / branch main /
source-dir staging / paths-file paths.bin），上传后 list_commits 读回新完整
SHA 并回填 RC-MANIFEST 第 12 行。在此之前候选仍冻结在 a4435a8。
