# 云分单链路核实修复报告

日期：2026-12-22。未打包，Worker 未部署（线上客人 relay 不可覆盖，部署需另行确认），非实机证据。

## 核实结论：属实（full-coop 清单第 8 项「云端分单 claim 未逐菜」）

修前链路：开结账窗按整桌键 `tableId|openedAt` 向云端 `/api/checkout/claim` 认领，分单勾选不参与认领。

复现到的问题（探针修前 7/12，`probe-pre.log`）：

1. **不重叠分单误锁**：两台各结不同菜，第二台被整桌键锁 409。
2. **分单绕过锁**：`finishCheckoutNow` 锁冲突拦截写的是 `co._lockConflict && !co.splitOn`，分单时冲突直接放行——两台结同几道菜，在账单同步到本机前可重复记账（本机分单重叠检查只看已同步账单）。
3. **认领查-写竞态**：Worker 先 SELECT 再无条件 upsert，并发两台同时认领同一键都返回成功（探针并发项修前双 ok），整桌锁与会员锁同受影响。
4. **结完不释放**：结账完成只释放会员锁，整桌锁占满 5 分钟过期，别台整桌结账被挡；分单剩余菜同理。
5. 空 `item_keys` 的分单请求修前会误认领整桌键。

## 修复

Worker `~/workspace/dianshichengjin-cloud/worker-relay.js`（备份 `worker-relay.js.bak-pre-cloud-split`）：

- claim 支持 `split:true + item_keys[]`（1–200 道），逐菜键 `checkoutKey|item|菜key` 服务端拼装，不受 160 字符截断影响。
- 互斥面：分单先查整桌键被别台占；整桌先查任一逐菜键被别台占。
- 逐键条件 upsert（`WHERE expires_at<=t OR device_id=dev`），`changes=0` 即被锁，消除查-写竞态；本轮新认领的键在后续冲突时回滚释放，原已属于本机的键不误放。
- release 支持逐菜批量释放；旧客户端只传 `checkout_key` 行为不变（整桌认领，且会被逐菜认领挡住，属预期互斥）。

客户端 `.dscj-build/app/index.html`（备份 `index.html.bak-pre-cloud-split`）+ split20 两份 `06-order-checkout.js` 同步：

- 新增 `coClaimSplitItems / coSplitGate / coSyncSplitClaimMode / coClaimWholeTable / coReleaseCheckoutClaims`。
- 开分单：释放整桌键、逐菜认领勾选菜；关分单：释放逐菜键、改回整桌认领；勾选变化经 `coRecalc` 自动重认领（同勾选 240 秒内不重复请求，5 分钟过期前续期）。
- 确认收款门禁：分单勾选未认领成功、认领中、改勾选未重认领、或同菜被别台占，一律拦下并提示，不再绕过。
- 结账完成释放整桌键 + 逐菜键 + 会员锁。

兼容降级：新客户端连旧 Worker 时 `item_keys` 被忽略、按整桌键认领，第二台分单会被保守拦下（安全，不重复记账），部署新 Worker 后才有不重叠并行。快餐购物车分单无桌台键，不走云认领（本机购物车，无跨终端同桌问题）。

## 验证（内部探针，非实机）

探针 `probe.cjs`：抽 Worker claim/release 真实代码段 + 真 SQLite（node:sqlite）执行真实 SQL，抽客户端 helper 真实代码段双终端模拟。

- 修前 7/12 → 修后 **19/19**（`probe-pre.log` / `probe-post.log`）：整桌互斥、不重叠分单并行、重叠同菜被锁且顺带认领回滚、整桌↔分单互斥、过期接管、同设备续期、释放后可认领、会员锁不变、空分单拒绝、并发只一台赢、客户端门禁（未认领/改勾选/重叠均拦，释放后别台可结）。
- 回归：audit189 db 探针 67/67（需 `TMPDIR` 指向 workspace，/tmp tmpfs 已满与本次无关）；index 24 脚本块语法 0 错；worker 与 split20 副本 `node --check` 过；split20 两副本一致。
- 修前复现命令：`node probe.cjs ~/.dscj-build/app/index.html.bak-pre-cloud-split ~/workspace/dianshichengjin-cloud/worker-relay.js.bak-pre-cloud-split`

## 待办

- Worker 部署到线上 relay 后真双机验证：两台同桌不重叠分单并行、重叠同菜拦截、整桌与分单互斥、结完立即别台可结。
- 经典版/Android 打包时同步客户端改动；GitHub split20-source 副本已同步本地，待上传。
