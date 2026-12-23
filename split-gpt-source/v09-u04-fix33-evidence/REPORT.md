# V09 U04 GPT 阻塞整改报告（第三十三轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix32 上传 SHA
`0ac2c7a99e2e5983c0dd078967974802f2b4b156`；本轮只修 GPT
complete casefold 阻塞。M03/S06 未动，正式源零改动。

## 整改（complete casefold，正式源零改动）

- ASCII-only（fix25–fix32）作废：`verify-hashes.py/.cjs`
  双实现完整 Unicode case folding（CaseFolding.txt C+F
  全部 1530 条映射）+ NFC，重复键 `NFC(casefold(path))`；
  非 ASCII NFC 路径允许，non-NFC 以 `non-nfc` 拒绝。
- 不用运行时折叠/规范化（Python casefold 与 Node
  toLowerCase 不等价、NFC 表随版本不同）：双实现内嵌同一
  钉死 Unicode 15.0.0 表 CASEFOLD1530/DECOMP2061/
  CCC922/COMP941（含 Hangul 算法），数据字符串逐字节
  相同，probe33 I01 断言；I02 断言无运行时
  casefold/lower/toLowerCase/normalize 调用。
- 同类横扫：bidi/format 控制 `format-control`、C1 控制
  拒绝；段长改 255 UTF-16 code unit 双实现同口径（星平面
  计 2）；DOS 保留名匹配前完整 casefold；EXTRA/MISSING
  精确路径口径不变。
- 向量 26 例期望按 complete casefold 更新（µ/μ、ß/ss、
  ﬀ/ff、և/եւ、Deseret 星平面判重复；全角 Ａ/a 不重复
  通过、Ａ/ａ 重复；café NFC 单列通过；K/Å/Hangul jamo
  non-nfc），双实现逐例精确计数（probe33 I03）。
- 新增 probe33（表逐字节一致、向量、Q 跨表块重复、
  format/C1 控制、段长、workflow/source-diff）。
- 旧探针适配（注明）：probe25/30/31 的 ASCII-only 断言
  改 complete-casefold 口径（A02/A04/F03/F05/G02）；
  workflow/审计分支/证据名改指 fix33，source-diff 期望
  改 fix33 vs fix32。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix33.cjs` 见 logs/；
  回归 fix32–fix2 见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log。
- 维护者全码点核对（本地，非独立证据）：双实现重复键
  摘要一致，Python 侧与标准库 casefold/NFC 全码点一致。
- Windows 修复为根因+本地模拟，未经 Windows runner
  实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix33；须 GPT 从 fix33 SHA 建
  审计分支 `audit/v09-u04-fix33-rerun` 只加 workflow
  push 首跑，双 runner 原始日志/artifact 回来后再判。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix33 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
