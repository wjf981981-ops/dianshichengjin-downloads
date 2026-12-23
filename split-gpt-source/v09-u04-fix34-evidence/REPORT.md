# V09 U04 GPT 阻塞整改报告（第三十四轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix33 上传 SHA
`619fd8d6e9202a2881165be2c7000773a95318a9`；本轮只修 GPT
官方 Unicode 数据阻塞。M03/S06 未动，正式源零改动。

## 整改（官方 Unicode，正式源零改动）

- GPT 指 fix33 只证明双实现表相同、未证表内容正确。
  本轮随证据附官方 Unicode 15.0.0 UCD 原文件
  `unicode-official/`（CaseFolding.txt / UnicodeData.txt /
  DerivedNormalizationProps.txt，来源
  https://www.unicode.org/Public/15.0.0/ucd/ ，SHA-256
  钉死于 probe34 J01）。
- `gen-unicode-tables.py` 生成链：CaseFolding C+F →
  CASEFOLD 1530；UnicodeData canonical 分解 → DECOMP
  2061、CCC 非零 → CCC 922；2 码点 canonical 分解且非
  Full_Composition_Exclusion（DerivedNormalizationProps）
  → COMP 941。重导四表与 verify-hashes.py/.cjs 双实现
  内嵌字符串逐字节 MATCH（logs/gen-unicode-tables.log，
  含四表 SHA-256）。表内容本身未改——已证与官方一致。
- `unicode-full-test.py` 可复现全量测试：全码点
  1,112,064 单字 NFC/casefold、2061 分解串、11172
  Hangul 音节、CCC 顺序对 2970、官方 NFC_QC 1231 条
  （Y 必不变、N 必变、幂等），全 PASS
  （logs/unicode-full-test.log）。unicodedata oracle
  仅在其版本恰为 15.0.0 时参与比对，NFC_QC 官方检查
  与运行时版本无关。
- 新增 probe34（J01 官方文件钉哈希、J02 生成链重导
  MATCH、J03 全量测试、J04 workflow、J05 source-diff）。
- 旧探针适配（注明）：workflow/审计分支/证据名改指
  fix34，source-diff 期望改 fix34 vs fix33。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix34.cjs` 见 logs/；
  回归 fix33–fix2 见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log。
- Windows 修复为根因+本地模拟，未经 Windows runner
  实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix34；须 GPT 从 fix34 SHA 建
  审计分支 `audit/v09-u04-fix34-rerun` 只加 workflow
  push 首跑，双 runner 原始日志/artifact 回来后再判。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix34 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
