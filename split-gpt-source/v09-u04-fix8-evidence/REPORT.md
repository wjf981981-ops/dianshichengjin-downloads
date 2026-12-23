# V09 U04 GPT 阻塞整改报告（第八轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准 SHA `1b1457bb412fa3d58aef9e12632997e1f6a49e35`（fix7）；本轮做 GPT fix6 复审三项优先整改（fix7 未覆盖）：journal 目标身份绑定、helper 生命周期闭环、真实安装产物范围。M03/S06 未动，等 U04 复审。

## 整改（正式源 `.dscj-build/app`，备份 backup-pre/）

1. **Journal 目标身份验证**：journal 不能自己决定可被 rename/删除的目录。`commitDeferredRollback/recoverDeferredRollback` 必须由调用方传入真实安装根 `expectedTargetDir`（main 由自身 `__dirname` 推导 `rbInstallDir()`，helper 由 exe 路径推导），缺失直接拒绝；`readJournal/validJournalPaths` 校验 `journal.targetDir` 与 expected 一致，且已存在的目标树必须带安装树标记（`Dianshichengjin.exe`+`resources/app/main.js`）。stage 同样要求标记。伪造 targetDir 指向其他目录/系统目录、路径替换、journal 篡改一律 fail-closed，破坏性负测证明 victim 目录完好。
2. **Helper 生命周期闭环**：ready 只证明 helper 起来。交换遇 `target_busy/staging_busy/swap_resume_failed`（占用/权限/杀毒瞬时锁）退避重试（默认 40 次×3s）；重试耗尽 journal 停 STAGED，下次启动 main 检出 STAGED 强制续跑回滚链（不等崩溃计数），不留无人处理事务。helper 仍由 main 用复制到 userData 的运行时 exe 启动（探针以复制出的 exe 真跑验证，非 `process.execPath` 直跑替代）。稳定版成功不再以存活 3 秒判定：main 在 cur===previous 完整集合复验通过后写 `rollback-verified.json`（版本+清单摘要），helper 等标记与 journal 摘要/stableVersion 一致才报 `relaunch-verified` 退出 0；超时非零退出、journal DONE 保留待下次复验，不假报成功。
3. **真实安装产物范围**：查明差异——slim-stage app 352 vs 当前源 362（后 359）：差为回滚/热更新 7 模块（hot-update、rollback-guard/manifest/deferred/helper/setup、setup-fallback）未进 stage，另 3 项开发杂物（`.syntax-check/`、chain-upgrade-test.mjs）已移出 app（backup-pre/app-junk）。`sync-install-inputs.py` 同步 Velopack slim-stage 与 NSIS payload 的 resources/app = 当前源 collectEntries 359，整树 382=app359+运行时23，两输入逐文件清单+哈希在 logs/install-list-*.txt，diff=0，回滚模块真进两产物输入。NSIS 不再是旧 78 文件 payload。

## 验证（Linux headless，真文件/哈希，非 Windows 真机）
- 新探针 `probe-v09-u04-fix8.cjs` **24/24 PASS**：stage 非安装目录拒绝、commit 无 expected/expected 不符拒绝且目标未碰、伪造 journal 指向 victim 拒绝且 victim 完好、系统目录拒绝、busy 留 STAGED→recover staged→续跑交换成功、复制 exe helper 交换+复验标记 exit0、无标记 helper 非零退出且 DONE 保留、main 接线、slim/payload 382/359/23+回滚模块在内+与源 diff0。
- 回归 fix7 **21/21**、fix5 **27/27**、fix4 **22/22**（expectedTargetDir API 适配+helper relaunch 未复验退出5，探针内注明）、fix3 **31/31**、fix2 **58/58**。
- 语法 main/rollback-deferred/rollback-helper `node --check` PASS；deferred 228 行、helper 131 行 <500。
- index.html sha256 `1cc9b2f3…` 冻结一致，未动界面。
- HASHES.csv 双实现（py+cjs）复算 mismatch=0。
- 独立 Actions 准备：`workflow-u04-fix8.yml`（ubuntu+windows 双 runner），待 GPT 装审计分支触发；维护者日志不冒充独立验证。

## 未做/边界（如实）
- 未打包（NO-GO 禁止），slim-stage/payload 是同步后的产物输入树，未生成 Velopack/NSIS 最终安装包逐项证明；Windows 真机 EXE/DLL 占用、权限、杀毒、恢复中断、真实 Electron helper 启动仍待真机/Actions Windows runner。
- Setup 包未签名（fix7 已述），无 Authenticode 发布方验证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04，通过后再 M03。
