# 主进程深拆 (split-deep)

- `main/security/ipc-session.js` 原main.js 26-260行 IPC 会话/角色校验 (函数12)
- `main/window/data-dir.js` 原main.js 261-484行 磁盘/数据目录/崩溃日志/自启/记住登录 (函数15)
- `main/ipc/db-open.js` 原main.js 485-794行 打开数据库/图片协议/退出/数据迁移 (函数9)
- `main/update/update.js` 原main.js 795-1217行 自动升级 (函数26)
- `main/window/window.js` 原main.js 1218-1675行 自检/窗口/全屏/CSP/防火墙/窗口IPC (函数10)
- `main/ipc/db-ipc.js` 原main.js 1676-2133行 DB 保存守卫/脱敏/DB IPC (函数7)
- `main/ipc/pay-tools.js` 原main.js 2134-2524行 支付签名/工具助手/系统信息/软件安装/截图 (函数10)
- `main/devices/control-drivers.js` 原main.js 2525-2716行 远程控制/驱动安装 (函数0)
- `main/print/print-raw.js` 原main.js 2717-2951行 原始打印/驱动打印/钱箱 (函数8)
- `main/network/print-agent.js` 原main.js 2952-3117行 局域网打印代理 (函数11)
- `main/devices/device-ipc.js` 原main.js 3118-3219行 电子秤/扫码枪/支付与大模型代理 IPC (函数1)
- `main/network/kds-lan.js` 原main.js 3220-3732行 KDS 发现/登录鉴权/内存镜像/服务员校验 (函数39)
- `main/network/kds-http.js` 原main.js 3733-4285行 KDS/服务员 HTTP 处理 (函数3)
- `main/network/multi-machine.js` 原main.js 4286-4548行 多机配置/发现/同步 HTTP (函数9)
- `main/network/kds-ipc.js` 原main.js 4549-4767行 KDS 局域网 IPC (函数0)

入口 `app.js` 只建 ctx 并按原行序注册模块; 共享变量在 ctx, 跨模块函数经 ctx 转发。
