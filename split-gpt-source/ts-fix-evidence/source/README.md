# 点食成金 TS 重写
Electron + TypeScript，旧版（.dscj-build）保留不动，本目录独立。
- src/domain 订单/支付退款/库存/打印/金额（分，整数）
- src/shared/ipc.ts 类型化 IPC 契约（白名单，无通用透传）
- src/main / preload / renderer 三进程骨架
- npm run typecheck / npm test
