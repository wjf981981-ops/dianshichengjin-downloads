# 热更新 GPT NO-GO 修复报告 v2（2026-12-22，未打包、未部署、真机未验）

## GPT 上轮 NO-GO 点与修复
1. **证据不在仓**：本包 `hot-update-v2/` 含完整 `app/main.js`+`app/hot-update.js`、与 v1 的 diff、探针源码+原始日志、make-hot、hot.json 清单（包体 index.gz 1,725,712B + waiter.gz 20,762B，sha256 在 hot.json）。
2. **增量失败全量兜底没闭环**：新增 `fullFallback()`——needsFull、便携版、无更新对象、增量下载失败、增量安装失败，全部打开下载页覆盖安装（数据保留）并返回 needsFull/fallback。保存失败不打开下载页（未切换任何文件，处理数据后重试），与安装失败用 lastRestartError 区分。
3. **热失败重选同版**：`hotFailedVersion` 记住失败版，check 不再重选，落回增量→全量。
4. **先切换后保存**：改先 `saveDataBeforeUpgrade` 成功才下载切换，崩溃/断电不在没备份时用新界面；切换后重启前再保存，失败 rollbackHot。
5. **tryIdleApply/continueChainUpgrade**：老公定手动升级——空闲不自动、禁止连升自动续跑。函数保留为显式手动规矩（返回 false/只清旧标记走普通提示），不是未实现。
6. **回滚不验上一版**：当前版篡改→验上一版才回滚；两版都坏→清标记回内置；rollbackHot 上一版坏不写坏标记。未确认好满 2 次启动回滚（原 >2 实为 3 次，已修）。
7. **符号链接逃逸**：verifyDir lstat 拒符号链接文件/目录、路径须在 root 内、标记文件白名单/哈希/大小复验（validFiles）。
8. **无界下载**：清单 64KB、gz 按文件上限流式 bounded read（content-length 预检+流式累计），超限拒。
9. **并发/原子性**：downloadHot 进程内互斥；dest 先 rename 到 .old 再换新、落盘复验、标记失败恢复旧 dest+旧标记；marker 写 fsync+目录 fsync；download 内复验清单（降级/minBase）；gz 包名须 .gz 结尾。

## 验证（内部，非实机）
- probe2.mjs 自包含双镜像 31/31：死镜像切换、篡改拒、坏镜像切好、恶意清单 7 拒、超大响应拒、并发互斥、2 次启动回滚、篡改回滚上一版、两版坏回内置、符号链接拒、main 静态闭环 7 项。原始日志 evidence/probe2.log。
- audit189 数据探针 67/67（evidence/audit189.log）；node --check main/hot 通过。
- 真实热包生成：index.gz 1,725,712B + waiter.gz 20,762B ≈1.73MB（全量 142MB）。

## 边界
- 未打包、未部署 hot.json（线上 404 时自动落回增量/全量）、真机升级/回滚未验，不宣称实机通过，NO-GO 是否解除待 GPT 以新 SHA 复核。
- 已装旧版无热更新代码，第一次仍靠增量/全量；全量 nupkg 双镜像 404 老问题未根治，下载页 Setup 兜底。
- 信任模型：清单哈希+HTTPS，未做代码签名（与 Velopack 未签名同级）。
- 打包时须 hot-update.js 入安装包清单、生成热包传双镜像、经典版 velopack=null 禁用热更新断言复核。
