# Stage0 IPC 证据汇总（2026-12-22 20:05 CST 复跑）

边界：headless mock Electron + node:sqlite 临时 DB（`/tmp/stage0-ipc-tmp/v06-ipc-BnPd6C`），
非真机、非 Windows、fetch 桩离线。未改正式源码、未打包、未部署。失败如实登记，本轮探针无 FAIL。

## 实际测的源码（拼装，非现成克隆）

探针 `~/workspace/proactivity/v06-fix/probe-ipc.cjs`
（sha256 `3b1ca04aa84c25b4d2e99ace6d9076d6ac20f92eda5d1e504a614a362a7e20df`）
要求 `<clone>/split-gpt-source/app/{main/app.js,preload/index.js,database/db.js,renderer/index.html}`。
本地无完整现成 clone，故拼装到 `/tmp/stage0-ipc-clone/split-gpt-source/app`：

1. 基座：`~/workspace/proactivity/gpt-fix-gate/dist/luxury/app`
   （gpt-fix-gate/app 是 `.parts` 拆分形态不能直跑，dist/luxury 是其 build.cjs 合并出的可运行拆分版；
   该基座为 V06 修复前的变换版，sender 仍是未锚定 `/index\.html/` 正则、钱箱仍认自报角色）。
2. 覆盖：`~/workspace/proactivity/v06-fix/upload/split-gpt-source/app/` 全部 7 文件
   （main/security/ipc-session.js、main/window/data-dir.js、main/ipc/db-ipc.js、
   main/ipc/pay-tools.js、database/db.js、database/schema/schema-open.js、
   renderer/modules/staff/02-login-cloud-kds/part-01.js），即 V06 13 FAIL 修复的拆分版文件。

与正式版关系：拼装体是「V06 修复后拆分源码」的等价重组，**不是已发布产物、不是正式版本身**；
探针没有直接执行正式版 `~/workspace/.dscj-build/app/main.js`。
正式版与拆分版的对应关系靠下方静态核查锚定：正式 main.js 已含同一套 V06 修复
（sender 钉死、pay-sign/verify 验真、钱箱验真，见静态节），与 v06-fix/REPORT.md
「正式版 main.js/index.html 与拆分版同步修」一致。拼装体其余模块为 gate 变换版，
与正式版逐字节不等价，探针 PASS 不能替代正式版真机验收。

## 探针复跑结果

命令：`TMPDIR=/tmp/stage0-ipc-tmp node ~/workspace/proactivity/v06-fix/probe-ipc.cjs --clone /tmp/stage0-ipc-clone --out logs/ipc-probe-results.json`
日志：`logs/ipc-probe.log`（+ `ipc-probe-results.json` / `ipc-probe-results-preload.json`）

- exit code：0（注意探针 finish() 恒 exit 0，判定以 TALLY 为准，exit 0 本身不是门禁）
- **TALLY：548 PASS / 0 FAIL / 15 BLOCKED，总 563**（含 preload 子套件 13/13 PASS，
  18 bridges / 112 methods；主套件 V06-563 为 preload 汇总项）
- 与 v06-fix/REPORT.md 上轮 548/0/15 一致，无新增失败、无回归。
- 关键 PASS：注册 90 通道无重复（handle 75 / on 15）、admin-only 40、
  伪造 sender 矩阵 4 变体×90 通道全拒且无副作用、sender 冒充 6 项全拒
  （任意路径/后缀/路径段/子框架/缺 senderFrame，V06-364~368）、
  未登录 admin 通道全拒、pay-sign/pay-verify 未验真拒签/拒验（V06-489/490，secret 已配置时）、
  钱箱自报收银/服务员+结账标志拒（V06-495/496）、remember-get 未登录不下发密码（V06-492）、
  db-load 不下发 passHash（V06-494）、会话登录/降级清验真/过期/限流、schema 升降级与预迁移备份。

### 15 BLOCKED 清单（未执行，非 PASS）

| ID | 通道 | 场景 | 阻塞原因 |
|---|---|---|---|
| V06-462 | dscj-device-connect | 真串口/TCP 连接 | 真电子秤/扫码枪硬件 |
| V06-463 | dscj-printer-status | 真私有 IP socket 探活 | 局域网真打印机 |
| V06-464 | dscj-pay-request | 真 https 支付 POST | 网络+真支付服务商 |
| V06-465 | dscj-llm-chat | 真 key 对话 | 网络+真 LLM key |
| V06-466 | dscj-print-raw | 真打印机出纸 | 真打印机（mock 列表为空） |
| V06-467 | dscj-print-test | 真私有 IP 连接 | 局域网真打印机 |
| V06-468 | dscj-update-apply | 有待更新时管理员应用 | Velopack+网络下载 |
| V06-469 | dscj-upgrade-bridge | 有待更新时页面升级 | Velopack+网络下载 |
| V06-470 | dscj-capture | 真桌面截图 | 真 Windows 桌面（admin 阶段用 mock 源） |
| V06-471 | dscj-control-start | Win32 SendInput 控制 | 真 Windows 桌面 |
| V06-472 | dscj-driver-run | 真驱动安装器启动 | Windows+安装器二进制 |
| V06-473 | dscj-drivers-install | 真 PrintManagement 安装 | Windows 管理员 |
| V06-474 | dscj-soft-install | 真软件下载/安装 | 网络+Windows 安装器 |
| V06-560 | (migration) | Windows 真安装器升/降级 | headless Linux mock |
| V06-561 | (migration) | 旧渲染层↔新主进程 IPC 兼容 | 无旧安装器可跑（仅静态通道集对照） |

## 正式版静态核查（main.js / preload.js，只读）

日志：`logs/ipc-static-formal.log`（全通道清单+行号+摘录+布尔检查 13/13 PASS）
正式版未改动，核查前后 sha256 一致：
main.js `5c6fa559791ac5b597759d02684411acd480605184d9010547e7d62802c6855b`（281235 B / 4964 行）、
preload.js `1d3539b4afa39cb4c833f6816caa1c9e5fa36485c7a4460658a1b749fcfddfed`（13848 B / 233 行）。

- **ipcMain 注册数：90 通道、0 重复** = ipcMain.handle 72 + ipcMain.on 14
  + 包装器内 `_handle` 3（session-set/login/lock）+ `_on` 1（pbkdf2），后 4 者自带 sender 校验；
  其余 86 者经重写的 ipcMain.handle/on 统一过 `ipcAllowed`。
  IPC_ADMIN_ONLY = 40，与探针一致，全部有注册。
- **preload 引用数：106 处调用 / 95 个唯一通道**（invoke 80 / send 11 / sendSync 8 / on 7），
  18 个 bridge，无通用 invoke/send 透传暴露。
  通道集对账：preload 独有 6 个均为 main→renderer 推送（on）且 main 有 webContents.send
  （update-status/quit-request/dianbao-order/remote-emergency/device-data/mm-changed）；
  main 独有 1 个 `dscj-print-agent-token-rotate`（main.js:3310，admin-only）
  在正式 preload.js 无引用，渲染层经正式 bridge 调不到——登记为观察项，未修。
- **sender 钉死（main.js:161-180 ipcSenderOk）**：必须有 senderFrame、子框架（parent）一律拒、
  sender 必须是现有窗口 webContents、只认 file:、路径小写归一后全等
  `__dirname/index.html` 或 `__dirname/renderer/index.html`，
  或锚定全路径正则 `userData/hot-update/<版本>/index.html`；
  无旧版未锚定 `/index.html/` 正则、无 getURL 回退。
- **pay-sign / pay-verify 验真会话（main.js:2356-2376）**：两者均在取 secret 后、
  签名/比对前查 `ipcProofOk()`（verified+role+未过期，181-184），未验真回 `ipc_not_allowed`；
  verify 用 timingSafeEqual。顺序备注：bad_params / pay_not_configured / sign_type 检查在验真之前，
  未登录可探知「是否已配置支付」，但拿不到签名、验不了签。
  pay-config-status 未登录可读 configured/enabled/hasSecret（无 secret 本体）。
- **钱箱验真会话（main.js:190-194 ipcCanDrawer + 201 ipcAllowed + 3030 doPrintRaw）**：
  `ipcCanDrawer` 先查 `ipcProofOk()`，自报收银/结账标志不算数；
  验真后仍须管理员/店长/收银(员)职务或 checkout+person。
  print-drawer 通道在 ipcAllowed 层拦截；doPrintRaw 对无授权的 ESC p 开钱箱指令剥离，
  剥后为空则抛错。注释残留（185-188 旧模型描述）与代码实际行为不一致，仅注释问题。

## 结论口径

- 探针（拼装拆分源码）：548 PASS / 0 FAIL / 15 BLOCKED，exit 0。
- 正式版静态：90 注册 / preload 95 通道引用，sender 钉死、pay-sign/verify 与钱箱验真均在位，
  13/13 布尔检查 PASS；观察项 1（token-rotate 无 preload 引用）。
- 边界不变：headless mock Electron 非真机，15 BLOCKED 全部待真机/真硬件/真网络证据；
  本证据不构成 V06 通过或正式放行结论，NO-GO 口径不变。
