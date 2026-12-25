# V10 可复现（clean-clone 复跑入口与缺口）

结论：**V10 未闭合，NO-GO 维持。** 不打包、不部署、不合并 main。
经典版 1.0.89 禁装。本包只把复跑入口与缺口如实固定，不宣称可复现通过。

## 入口

- `v10/rerun_v10.py --self-test`：只查本包内固定事实（缺口清单、834 双口径、
  REFERENCES 父 SHA），不克隆、不联网；缺口存在时打印 BLOCKED/FAIL 行，
  self-test 本身 exit=0 表示“如实报告”逻辑正常，不表示 V10 通过。
- `v10/rerun_v10.py --clone-dir <已有干净克隆>`：在已有克隆内只读检查
  生成器输入/依赖声明是否存在；缺失即 FAIL 行并 exit=1（fail-closed）。
- 真 clean-clone（fresh full clone + checkout 固定 SHA + porcelain 0）
  先例见 prior v10-closure 证据（856ff5e1，1707 文件，21 项
  14 PASS / 4 FAIL / 3 BLOCKED；rerun 12 项 7 PASS / 5 FAIL，exit=1）。
  本地模拟不是独立 Actions、不是真机。

## 生成器 / 输入缺口（FAIL，未修源）

- 生成器输入不在仓：`split-deep/app`、`split-deep2/app`、`audit-fail-fix`；
  `build-gpt.cjs` 仓库内不可独立重建（副本实测 exit=1）。
- 仓库外相对依赖 5 处，干净克隆内不存在。

## 依赖缺口（FAIL/BLOCKED）

- 依赖未声明：无 `package.json`；`acorn` / `playwright-core` 走 HOME 本地路径。
- 锁定清单先例：playwright-core 1.66.1 / chromium_headless_shell 1260 /
  acorn 8.19.2 / node v24.22.1（prior deps-lock.json），未入仓自包含。
- tests/build 原样仍含 HOME 依赖 6 处（tests 5 + build 1）；
  patched 替代版存在但源文件未替换，须 GPT/老公决定是否入仓替换。
- 原 probe-db 干净环境 exit=1；probe-equiv 需仓库外原版 db.js，exit=2 BLOCKED；
  补丁版 probe-renderer 未装锁定 playwright/chromium 时 exit=2 BLOCKED（不假过），
  注入锁定路径后先例 20/20。

## 三版 / 真机（BLOCKED）

- 豪华/经典/安卓三版打包与真机验收未做；经典 1.0.89 主脚本截断禁装未解除，
  真 Win7 未测；安卓 Testin 21 台启动失败未解，真机启动未证。
- Windows 真机/Electron、真实商家旧库、断电中断、真实 1.0.69 材料/
  Authenticode 未验；unsigned；21:41 原始日志缺失。

## 834（保留，不回退）

- 严格口径 PASS 74 / FAIL 14 / EXPECTED_REJECTION 1 / BLOCKED 745 = 834。
- 历史口径 PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5 = 834。
- 同 834 唯一编号 R001-R025 + T001-T809；标签不符 6 项
  T548 T583 T630 T680 T681 T735。BLOCKED 745 未闭合，不宣称通过。
- 瘦身 CSV 原件引用父 fix29 SHA 处 mapping834/834-mapping-slim.csv，不复制。

## 闭合条件（未满足）

build 输入与依赖入仓自包含（或改自包含生成器）、patched 探针入仓替换、
deps-lock 入仓，再绑新 SHA 独立双 runner 复跑；三版真机另行验收。
在此之前 V10 不能签 PASS。
