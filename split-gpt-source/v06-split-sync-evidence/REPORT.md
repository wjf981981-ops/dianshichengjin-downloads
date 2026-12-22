# V06 13项进拆分源（2026-12-22）

NO-GO 维持，未打包、未部署、正式版未覆盖。

此前拆分源（gpt-fix-gate/app，函数变换版）缺 V06 13 项，IPC 探针靠 overlay 覆盖 7 文件才过。本次直接改拆分源 7 处，不再靠覆盖：

1. sender 6：main/security/ipc-session.js 钉死本机 index.html/renderer/index.html 主框架全路径，子框架/任意路径/后缀拒，热更新路径锚定放行；新增 ipcProofOk 并导出 ctx。
2. pay-sign/pay-verify 2：main/ipc/pay-tools.js 须 ipcProofOk 验真会话。
3. remember-get 1：main/window/data-dir.js 未验真只回商户/账号，pw 清空。
4. db-load passHash 1：main/ipc/db-ipc.parts/part-01.js 全哨兵（仅验真管理员保留）；renderer 登录 part-02.js 哨兵分支走主进程 dscjSession.login 验真后进。
5. 钱箱 2：ipcCanDrawer 须验真；session-set 非管理员须 verified/token，降级清 verified（与克隆版 S002 逻辑一致）。
6. schema 降级 1：database/schema/schema-open.js 记录 ctx.openResult，database/db.js 传播返回，不吞 schema_too_new。

改前备份 backup-pre/，diff logs/source-diff.txt（165 行）。

## 验证（Linux headless，非真机）
- build 三版 merged 116 / files 277，verify 三版各 6/6 VERIFY PASS
- ipc-v06 探针（dist luxury 组装克隆，无 overlay）：551 PASS / 0 FAIL / 15 BLOCKED，preload 13/13
- probe-db 67/67；file-gate oversize=0；AST gate PASS（第三方 qrcode 白名单）
- 边界：mock Electron + node:sqlite，非 Windows better-sqlite3/真机；15 BLOCKED 不变
- 注意：记住密码不再自动填密码；云端/测试店无本地验真时支付签名/钱箱会被拦，待真机确认
