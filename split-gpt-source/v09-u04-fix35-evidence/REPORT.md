# V09 U04 GPT 阻塞整改报告（第三十五轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix34 上传 SHA
`6e4f067fe2c31c1919c1c19e37a12ac4b5a0ac57`；本轮只修 GPT
fix34 四项阻塞。M03/S06 未动，正式源零改动。

## 整改（Node 全量差分 + oracle fail-closed + M 上下文）

- GPT 阻塞1：全码点测试只验 Python，Node 无全量差分。
  新增 `unicode-full-test.cjs`（Node 侧：从 verify-hashes.cjs
  加载 casefold/nfc 与钉死表，逐类输出计数+SHA-256 摘要）
  与 `unicode-full-differential.py`（Python 侧同口径生成、
  逐例对 Unicode 15.0.0 unicodedata oracle 核对、再与 Node
  摘要逐类比对）。10 类：singles-nfc / singles-casefold
  各 1,112,064、casefold-mappings 1530、decomp-strings
  2061、comp-pairs 941、hangul 11172、ccc-order 2970、
  nfc-qc-entries 1231、nfc-qc-m-contexts 370、
  path-vector-dupkeys 45。Node 自带 Unicode 非 15.0.0，
  不作 oracle，只报告版本；等式为 Python 实现 = Node
  实现 = 15.0.0 oracle。
- GPT 阻塞2：oracle 版本非 15.0.0 时静默跳过。
  `unicode-full-test.py` 与差分驱动均改为 fail-closed：
  unicodedata 非恰好 15.0.0 时在任何比对前 FAIL 退出 2；
  `--simulate-oracle-version` 只供 probe35 负测证明，
  模拟 15.0.0 不能绕过真实版本不符（两者都须 15.0.0）。
  workflow 钉 Python 3.12（unicodedata 15.0.0）。
- GPT 阻塞3：NFC_QC=M 缺上下文组合验证。M 共 111 个，
  逐个上下文：单独不变 111、组合上下文必变 111
  （COMP 首选 starter / Hangul L+V、LV+T）、非组合上下文
  不变 111、等 CCC intervening mark 阻断组合 37/37
  （其余 M 的 CCC=0 或无同 CCC mark，不适用阻断构造）。
  双实现与 oracle 三方一致（差分类 nfc-qc-m-contexts）。
- GPT 阻塞4：HASHES 与全部向量无独立 runner 复算。
  本地不能冒充独立；证据使 runner 可复算：wrapper 双实现
  验 HASHES 并断言 checked == 非自行行数，probe35 K06 在
  证据目录内双实现精确计数，26 向量在 probe33 逐例精确
  计数 + 差分 dupkey 类。独立结论仍须 GPT 建审计分支
  真跑 Actions 后才有。
- 新增 probe35（K01 fail-closed 负测、K02 全量差分、
  K03 M 上下文、K04 workflow、K05 source-diff、
  K06 HASHES 精确计数、K07 表逐字节一致+26 向量）。
- 旧探针适配（注明）：workflow/审计分支/证据名改指
  fix35，source-diff 期望改 fix35 vs fix34；probe34 的
  J03 全量测试现为 fail-closed 版。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix35.cjs` 见 logs/；
  回归 fix34–fix2 见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log；差分原始输出见
  logs/unicode-full-differential.log。
- Windows 修复为根因+本地模拟，未经 Windows runner
  实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix35；须 GPT 从 fix35 SHA 建
  审计分支 `audit/v09-u04-fix35-rerun` 只加 workflow
  push 首跑，双 runner 原始日志/artifact 回来后再判。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix35 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
