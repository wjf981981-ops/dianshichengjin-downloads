# 主进程/数据层深拆报告 (split-deep)

日期: 2026-12-22 · 单独副本 `workspace/proactivity/split-deep/app/` (split20 副本基础上深拆)
**未打包, 原可用版未动** (main.js sha256 `281c87c7…`, db.js `4c7ce757…`, index.html `c2935480…`, 与封版清单一致)。
转正须老公拍板 + GPT 确认 (每项修改完都要 GPT 确认, 本轮待转 GPT)。

## 结论

split20 留的两个整文件已真拆完:

- 主进程 `main.js` 4767 行 → 入口 `main/app.js` **46 行** + **15 个模块**, 160 个顶层函数全部分配, 最大模块 589 行。
- 数据层 `db.js` 4005 行 → 入口 `database/db.js` **90 行** + **10 个模块**, 153 个函数全部分配, 最大模块 885 行 (多机同步), 其余均 <710 行。
- app 文件 138 → 163 个; 原占位 README 已改指向真模块。

## 拆法 (不改函数体)

生成器 `build-deep.cjs` 可重复生成 (需 acorn, 优先 `require('acorn')`, 否则用 code-scan 工具目录):

1. 按连续行段逐字切片, 模块按原行序注册, 顶层执行顺序与原版一致 (开库/预编译/待恢复图片/IPC 注册顺序不变)。
2. 共享状态全放一个 `ctx` 对象; 共享变量引用经 AST 作用域分析改 `ctx.x` (跳过被局部变量遮蔽的同名引用, 字符串/注释不动), 声明改 `ctx.x = 初值`。
3. 跨模块函数用转发 `const f = (...a) => ctx.f(...a)`; 本模块函数注册进 ctx 后本地名也转发到 ctx, 保持原版 busyRetry 包装语义 (内部调用同样走包装)。
4. 例外如实记: db 的 `kds` 对象 (原 3124-3128 行) 捕获注册时的原函数不经包装, 与原版一致; busyRetry/close 单独成 `transactions/busy-close.js`; 图片校验 (原 13-54 行) 单独成 `database/shared/image-validate.js`。
5. 路径适配: `__dirname` 改 `ctx.appDir` (app 根); preload → `preload/index.js`, 页面 → `renderer/index.html`, 服务员页 → `renderer/modules/waiter/waiter.html`, db/tools-agent/devices 的 require 改新相对路径。split20 原 main 路径未适配的问题一并修了。

## 主进程模块

| 文件 | 来源 | 行数 | 函数 | 内容 |
|---|---|---|---|---|
| `main/security/ipc-session.js` | main.js 26-260 | 255 | 12 | IPC 会话/角色校验 |
| `main/window/data-dir.js` | main.js 261-484 | 246 | 15 | 磁盘/数据目录/崩溃日志/自启/记住登录 |
| `main/ipc/db-open.js` | main.js 485-794 | 331 | 9 | 打开数据库/图片协议/退出/数据迁移 |
| `main/update/update.js` | main.js 795-1217 | 467 | 26 | 自动升级 |
| `main/window/window.js` | main.js 1218-1675 | 492 | 10 | 自检/窗口/全屏/CSP/防火墙/窗口IPC |
| `main/ipc/db-ipc.js` | main.js 1676-2133 | 475 | 7 | DB 保存守卫/脱敏/DB IPC |
| `main/ipc/pay-tools.js` | main.js 2134-2524 | 412 | 10 | 支付签名/工具助手/系统信息/软件安装/截图 |
| `main/devices/control-drivers.js` | main.js 2525-2716 | 199 | 0 | 远程控制/驱动安装 |
| `main/print/print-raw.js` | main.js 2717-2951 | 251 | 8 | 原始打印/驱动打印/钱箱 |
| `main/network/print-agent.js` | main.js 2952-3117 | 187 | 11 | 局域网打印代理 |
| `main/devices/device-ipc.js` | main.js 3118-3219 | 111 | 1 | 电子秤/扫码枪/支付与大模型代理 IPC |
| `main/network/kds-lan.js` | main.js 3220-3732 | 562 | 39 | KDS 发现/登录鉴权/内存镜像/服务员校验 |
| `main/network/kds-http.js` | main.js 3733-4285 | 589 | 3 | KDS/服务员 HTTP 处理 |
| `main/network/multi-machine.js` | main.js 4286-4548 | 285 | 9 | 多机配置/发现/同步 HTTP |
| `main/network/kds-ipc.js` | main.js 4549-4767 | 234 | 0 | KDS 局域网 IPC |

## 数据层模块

| 文件 | 来源 | 行数 | 函数 | 内容 |
|---|---|---|---|---|
| `database/backup/backup-files.js` | db.js 85-308 | 244 | 13 | 备份校验/加密/身份文件/损坏恢复/迁移前备份 |
| `database/schema/schema-open.js` | db.js 309-653 | 371 | 7 | 表结构/约束迁移/开库/预编译语句/事务 |
| `database/repositories/images-big.js` | db.js 654-1239 | 623 | 28 | 图片外置/字段校验/大表索引查询 |
| `database/transactions/state-save.js` | db.js 1240-1845 | 639 | 7 | 分片备份/载入/保存/增量保存 |
| `database/backup/backup-restore.js` | db.js 1846-2207 | 391 | 13 | 备份/恢复/图片同步/库信息 |
| `database/repositories/kds.js` | db.js 2208-2869 | 709 | 37 | KDS 订单/事件/设备/员工 |
| `database/repositories/waiter.js` | db.js 2870-3123 | 282 | 11 | 服务员快照/订单/支付单 |
| `database/repositories/multi-machine.js` | db.js 3130-3957 | 885 | 35 | 多机同步/跨店会员/跨店库存调拨 |
| `database/shared/image-validate.js` | db.js 13-54 | 46 | 3 | 图片结构校验/哈希/日期 |
| `database/transactions/busy-close.js` | db.js 3958-3968+3997 | 17 | 2 | 锁重试/关库 |

逐模块函数清单见 `manifest.json`; 目录索引 `app/main/INDEX.md`、`app/database/INDEX.md`。

## 回归 (内部验证, 非实机)

| 项 | 结果 |
|---|---|
| 数据探针 (audit189 probe 改指拆分版, `tests/probe-db.cjs`) | **67/67** |
| 原版 vs 拆分版同操作等价 (`tests/probe-equiv.cjs`: 保存/增量/大表/KDS/nonce/服务员/跨店查/备份/重开) | **EQUIV PASS** (仅 nonce 过期时间戳不同, 已归一化) |
| 主进程 mock Electron 加载 (`tests/probe-main.cjs`) | 拆分版与原版 IPC 通道 **68 handle + 15 on 逐一相同**, app 事件 6 个相同; stripDrawerKick/cmpVer/dbKeyOk/ipcErr 行为一致 |
| 语法 | 全 app **79 个 JS** `node --check` 全过 |
| 函数分配 | 主进程 160/160, 数据层 151+2=153/153, 无遗漏无重复 |
| 原可用版 | 哈希不变, 未打包 |

## 未完成/边界 (慢工, 不图快)

1. 渲染层动作层 21-23、products/supply/kitchen 独立文件仍未抽 (split20 遗留, 本轮只做主进程+数据层)。
2. 约束迁移 migrateConstraints 与开库同段在 `schema/schema-open.js`, 未单独成文件。
3. 经典版/安卓/豪华版打包适配未做 (打包脚本要带 main/database 子目录), 适配前不要用拆分版打包; Electron/安卓/经典版真机未验。
4. 生成器依赖 acorn (code-scan 工具目录), 换机器重跑需先装 acorn。
5. 主进程入口多导出一个 ctx (供探针检查), 原版无导出; Electron 主进程忽略导出, 无行为影响。

截图 (红圈): `shots/split-deep-circled.png`
