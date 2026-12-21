# 后厨 kitchen

独立文件: `kds-sync.js`(KDS 事件同步/局域网桥), 原 02-login-cloud-kds.js 第二段整段抽出, loader 顺序不变。其余 kds 函数见下表。

共 16 个函数:

- `kdsApplyStatus` — modules/staff/02-login-cloud-kds/part-01.js
- `kdsEventSync` — modules/kitchen/kds-sync.js
- `kdsLanAckRelease` — modules/kitchen/kds-sync.js
- `kdsLanBridge` — modules/kitchen/kds-sync.js
- `kdsLanClaimId` — modules/kitchen/kds-sync.js
- `kdsLanEventId` — modules/kitchen/kds-sync.js
- `kdsLanField` — modules/kitchen/kds-sync.js
- `kdsLanHandleEvent` — modules/kitchen/kds-sync.js
- `kdsLanPoll` — modules/kitchen/kds-sync.js
- `kdsLanPush` — modules/kitchen/kds-sync.js
- `kdsLanTableId` — modules/kitchen/kds-sync.js
- `kdsPinSetFor` — modules/shared/01-core-state/part-03.js
- `kdsSync` — modules/kitchen/kds-sync.js
- `kitchenTicketText` — modules/print/07-params-receipt/part-02.js
- `printKitchenTickets` — modules/print/07-params-receipt/part-02.js
- `spKitchenHtml` — modules/supply/supply.js
