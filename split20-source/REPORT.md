# loader 真实 IndexedDB 回归 + 验收包一致性（2026-12-22 00:1x）

未打包，未改 loader 代码。

## 背景
GPT 四轮复核：S1 有条件通过代码静态复核，尚未正式放行；建议转真实环境回归和最终交付文件一致性核验，不再盲目改 loader。

## 真实 Chromium IndexedDB 回归 11/11
脚本 `build-and-run.cjs`（抽真实 loader IDB 段生成 test.html）+ `run-cdp.cjs`（headless Chromium CDP 驱动，file origin，真 IndexedDB）。
日志 `real-idb.log`：
- phase1 8/8：主数据真落盘读回；真 DataCloneError 使 mm 失败记账；main 成功不清 mm 错误、lastError() 主 key 正确；flush(main)=true 不受 mm 失败污染、flush()=false 如实；主数据克隆错 JSON 降级落盘；__proto__/constructor 真落盘不污染原型；flush/lastError 非法 key 拒绝；三 key 并发全落盘 flush()=true。
- phase2 3/3：同 profile 重开浏览器，主数据 rev3、快照 rev9、特殊 key 均还在（真持久化）。

边界：这是桌面 Chromium 真 IndexedDB，不是安卓/Windows 实机；配额满后恢复未测。

## 验收包一致性：发现并修好 3 份过期副本
核查 `accept-pack/01-source/` 发现打包时点早于 loader 二~四轮修复：
- `current-usable-未打包修复版/index.html` 无 lastErrByKey → 已同步当前可用版，sha256 同为 fec37b3d…
- `split20-source/app/renderer/app/loader.js` 过期 → 已同步，sha256 同为 d188e8ce…（与 GitHub 已上传 66d024c 版一致）
- `split20-source/.../01-core-state.js` 过期 → 已同步 GitHub 上传副本
其余 current-usable 7 文件与可用版逐一 sha256 相同。
`MANIFEST.csv` 对应行已更新，真实回归日志已入包 `05-logs/loader-真实IndexedDB回归.log`，`REPORT.md` 已增补，`点食成金-完整验收包.zip` 已更新并 unzip -t 通过。

## 待办
- 把真实回归结果 + 一致性结论发 GPT 做 S1 放行复核（外部发送，待老公点头或主会话按既有合作流程发）。
- 安卓/经典版打包时同步 loader 修复；实机并发失败归属、配额恢复仍待实机。
