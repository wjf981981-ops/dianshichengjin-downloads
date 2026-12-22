# V10 干净重建证据报告

- 基准：8e831bf9387c0915377b1dc1798beefd52ab0761（V05 closure，HEAD 实测一致，porcelain 0 字节）
- 仓库：wjf981981-ops/dianshichengjin-downloads，sparse split-gpt-source + hot-update-v3
- 干净环境：env -i，PATH=/usr/bin:/bin，HOME=/tmp 空目录，异 cwd=/tmp；仅透传 VM 网络代理/CA 变量名（无 HOME/workspace 依赖）。克隆在 /tmp，未写仓库、未上传、未打包。
- 结果：21 项 = 14 PASS / 4 FAIL / 3 BLOCKED。**NO-GO 维持。**

## 逐项（results.csv，日志 logs/01–12）

PASS：干净 clone/sparse/checkout/HEAD 干净（01–04）；全量扫描 121 命中（05）；app 源码 HOME/绝对路径 0 命中（06）；依赖锁定清单 deps-lock.json（08，playwright-core 1.66.1 / chromium_headless_shell 1260 / acorn 8.19.2 / node v24.22.1）；app 183 JS 语法 0 失败（09）；probe-boundaries 8/8（10）；补丁版 probe-db 67/67（12）；补丁版 probe-renderer 锁定路径注入后 20/20、146/146 模块、23/23 巡检、结账主链、pageerror 0（15，子项 I18N_EXTRA BLOCKED）；三版静态适配（17–19，见下）。

FAIL（真缺口，未修源）：
- V10-07 tests/build 原样仍含 HOME 依赖 6 处（tests 5 + build 1，deps-scan.csv）；本包 patched/ 给相对路径/环境变量版替代，源文件未改，GPT 需决定是否入仓替换。
- V10-11 原 probe-db 干净环境 exit=1（os.homedir 指向空 HOME）。
- V10-16 build-gpt.cjs 仓库内不可独立重建：先缺 acorn（HOME 兜底路径），且输入为仓库外 ../split-deep2 + ../audit-fail-fix。在副本上实测 exit=1，未动克隆本体。
- V10-21 仓库外相对依赖 5 处（external-relative-deps.txt：split-deep2/audit-fail-fix 等），干净克隆内不存在。

BLOCKED：
- V10-13 probe-equiv 需仓库外原版 db.js（~/.dscj-build），干净环境无此输入，exit=2。
- V10-14 补丁版 probe-renderer 在未装锁定 playwright/chromium 时明确 exit=2，不假过；注入锁定路径后 PASS（15）。
- V10-20 三版打包/真机验收：本轮不打包（任务限定）；豪华/经典/安卓真机均未验。

## 三版适配证据（不打包，静态+headless，非真机）

- 豪华版（PC）：main/app.js 仅 Win7(6.1) 或内存≤4.5GB 才 disableHardwareAcceleration，正常机不动（three-edition-static.json hits=4）。
- 经典版（PC Win7）：兜底 19 处命中——PS2.0 无 ConvertFrom-Json/Get-CimInstance 兜底、printui.dll 经典打印入口、Get-WmiObject、statfsSync→wmic、Electron22 protocol 兼容。**1.0.89 经典版主脚本截断禁装未解除，真 Win7 未测。**
- 安卓高级版：renderer loader IndexedDB 存储层（dscj-store，突破 localStorage 上限，电脑版走 SQLite 不走此路）hits=2。APK 未打包，Testin 21 台启动失败未解，真机启动未证。

## 边界

headless 干净环境证据，非真机、非打包、非部署、未上传。V10 不能签 PASS：build 自包含性 FAIL + 原探针 HOME 依赖 FAIL + 三版真机 BLOCKED。下一步：把 patched 探针与 deps-lock 入仓替换原探针、build 输入（split-deep2/audit-fail-fix/acorn）入仓或改自包含，再绑新 SHA 独立复跑；三版真机另行验收。NO-GO。

## V04 标准整合（真 clean-clone/负测/复跑/Actions）
- 真 full clone（1707 文件）checkout 基准 8e831bf，HEAD 一致、porcelain 0（logs/00-full-clone.log、logs/rerun/cleanclone-*.log）。
- 复跑入口 rerun_v10.py：默认 fresh full clone+checkout，--clone 可用已有克隆；12 项 7 PASS / 5 FAIL，exit=1（logs/rerun/）。
  PASS：head/status/生成器存在/probe-boundaries/probe-main/HASHES 285 行/负测 9/9。
  FAIL：生成器输入不在仓（split-deep/app、split-deep2/app、audit-fail-fix）、依赖未声明（无 package.json，acorn/playwright 走 HOME）、probe-db/equiv exit=2、probe-renderer exit=1。
- 负测 9/9（baseline+missing/empty/header-only/delete/duplicate/extra/bad-header/malformed），verify-hashes fail-closed。
- Actions 独立复跑准备：v10-independent-rerun.yml（ubuntu+node24，fresh clone 复跑，artifact 上传原始日志，gate FAIL 时 job 红）。
- 结论不变：V10 不能签 PASS，NO-GO，不打包。
