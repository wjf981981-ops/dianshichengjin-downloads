# Stage0 契约冻结（2026-12-22 20:04 CST，老公批准）

Gemini 建议 Stage0 先行：深拆核验、契约冻结、账务/安全/IPC 定向证据，
再进正式集成。本包只取证，不改正式源码、不打包、不部署、不合并 main，
NO-GO 维持，不自称 Stage0 通过，等 GPT 独立复核。

## 冻结对象：正式源码当前文件（只读，探针跑前跑后哈希一致）

| 文件 | 行数 | sha256 |
|---|---|---|
| index.html | 81519 | 1cc9b2f3dd7b11178fecf8bfdd14112a3e05994c1b54116841a7e633548d83c8 |
| main.js | 4963 | 5c6fa559791ac5b597759d02684411acd480605184d9010547e7d62802c6855b |
| preload.js | 232 | 1d3539b4afa39cb4c833f6816caa1c9e5fa36485c7a4460658a1b749fcfddfed |
| db.js | 4011 | 9a50182c017baec34714c95f6e7eaa685ae3e8d36873fdd58705836745256589 |
| devices.js | - | 6680988d57732738eed626ae12abe501865ce5b8f797a8214f325ac318de1afd |
| waiter.html | - | 696636853012bc53369d9cec3dfe52b29ac15b3aade3c60a0773bd8c4fba4157 |

## 冻结契约（集成时不得悄悄改变，改变须单独登记+复核）

账务：
- 实收 0 结账、押金流水、调拨批次、支付/退款、资金合规 29 项探针口径不变。
- 金额分摊、跨店核销原子性、并发重复扣为既有审计口径，本包探针未覆盖的
  不计 pass（真支付/真退款范围外）。

安全：
- pay secret 哨兵 `__DSCJ_SECRET_SAVED__` 脱敏、保存还原不落库。
- 备份 AES-256-GCM（DSCJENC1 + authTag，密钥文件 0600）。
- passHash 首载/非管理员哨兵化；已验真管理员保留哈希为设计残余，登记在案。
- remember-get 未登录不下发密码；已验真会话可取明文 pw，登记在案，
  不宣称「永不下发」。
- LAN 明文（打印 18080 / KDS 多机 17888 / 点菜宝 TCP）为老公已接受风险，
  兜底令牌哈希/绑网段/90 天轮换/Host-Origin 防护，残余嗅探冒充风险登记。

IPC：
- main 注册 90 通道 0 重复；preload 106 调用/95 唯一通道/18 bridges，
  无通用透传；6 个 preload 独有均为推送通道。
- sender 钉死本机 index.html 主框架全路径；pay-sign/verify、钱箱须主进程
  验真会话；remember-get/passHash 不下发。
- 观察项：dscj-print-agent-token-rotate 正式 preload 无引用，渲染层调不到，
  登记未修。

## 已知失败（不隐藏）
- gemini probe2：19 pass / 3 fail（10 万级加密备份恢复 backup_corrupt +
  连带表恢复失败，根因未查；first-load passHash 探针旧预期过时）。
  小数据备份恢复（backup-restore 16/16、audit189 67/67）全过。
- IPC 15 BLOCKED（真硬件/真网络/真 Windows），清单见 summary-ipc.md。

## 边界
Linux headless / mock Electron / node:sqlite / 假支付通道，非 Windows/
Android 真机、非真支付/真退款/真打印、非 better-sqlite3 生产驱动。
日志中绝对路径为运行出处记录，非工具依赖；探针原件在维护者工作区，
正式源码未随包上传，Actions 独立复跑限证据完整性与 tally 核对，
探针全量复跑待正式源码快照入仓后另行安排。
