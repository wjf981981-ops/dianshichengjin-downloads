# HASHES.csv 路径验收规格（fix67 同步，GPT complete casefold 定版）

状态：本文件为 U04 证据 HASHES.csv 路径规则的正式验收
规格，取代 fix30–fix32 的 ASCII-only 口径。两个独立实现
`verify-hashes.py` 与 `verify-hashes.cjs` 必须逐条一致执行
本规格；共享测试向量见 `unicode-path-vectors.json`，由
`probe-v09-u04-fix47.cjs`（X06 规格/向量一致断言）与
independent-recalc 在每次复跑时对双实现逐例核对
判定与计数。

## 定版决定：complete casefold + NFC，钉死表

HASHES.csv 列出的路径可以是非 ASCII，但必须是 NFC 形式。
重复检测使用完整 Unicode case folding（CaseFolding.txt
status C+F 全部映射），重复键为 `NFC(casefold(path))`。

不使用任何运行时折叠/规范化：Python `casefold()` 与 Node
`toLowerCase()` 本就不等价（U+00B5 µ 与 U+03BC μ 只在完整
case folding 下折叠相同；词尾 sigma 在 toLowerCase 中上下文
敏感；ﬀ 连字完整折叠为 ff、toLowerCase 不变），运行时 NFC
表随 Unicode 版本不同。双实现内嵌同一份钉死 Unicode
15.0.0 表（CASEFOLD 1530 条 C+F 映射、DECOMP 2061 条典范
分解、CCC 922 条组合类、COMP 941 条组合对，含 Hangul 算法
组合/分解），数据字符串在 .py/.cjs 中逐字节相同，由
probe33 I01 断言；算法（典范排序+阻塞规则组合）双实现
一致。维护者已对全码点（除代理区）核对双实现重复键摘要
一致，且 Python 侧与标准库 casefold/NFC 全码点一致（本地
核对，非独立 Actions 证据）。

## 路径规则（双实现同判定同计数）

1. 必须以 `./` 开头；空体、首尾空格拒绝。
2. 非 NFC 路径拒绝，理由 `non-nfc`（如 é 的 NFD 写法、
   K、Å、Hangul jamo 序列）。
3. 反斜杠、冒号、Windows 非法字符 `<>"|?*`、控制字符
   （C0/C1/DEL）拒绝；bidi/format 控制（U+061C、U+200E/F、
   U+2028/2029、U+202A–202E、U+2066–2069、U+FEFF）以
   `format-control` 拒绝，防日志伪装。
4. 路径段为空、`.`、`..`，或以 `.`/空格结尾，拒绝；
   单段超过 255 个 UTF-16 code unit 拒绝（星平面字符计 2，
   双实现同口径）。
5. DOS 保留名（con/prn/aux/nul/com1-9/lpt1-9/
   com¹/com²/com³/lpt¹/lpt²/lpt³/conin$/conout$，
   含任意扩展名，如 COM¹.txt）拒绝；匹配前做完整
   casefold（上标数字不折叠为 ASCII 数字，须显式列）。
6. 重复检测键 = `NFC(casefold(path))`：µ/μ、ß/ss、ẞ/ss、
   ς/σ、ΟΣ/ος、İ/i̇、Ꭰ/ꭰ、ﬀ/ff、և/եւ、全角 Ａ/ａ、
   星平面大小写对均判重复；全角 Ａ 与 ASCII a 不重复
   （casefold 结果为全角 ａ；这是 casefold 不是 NFKC）。
7. 任一路径组件为符号链接、或解析后逃出证据根，拒绝；
   树中任何符号链接、未列文件（EXTRA，含嵌套目录）、
   已列缺失、内容/大小不符、不可读文件/目录，均失败
   并计数。EXTRA/MISSING 按精确路径匹配（大小写别名文件
   = MISSING+EXTRA，其字节从未按清单名核过）。fix56/fix57：
   双实现先遍历目录取精确目录项拼写集合，仅当清单拼写
   与目录项逐字一致才打开哈希；大小写不敏感文件系统
   （Windows）上别名不得经不敏感查找冒充清单文件，
   两平台计数一致。清单内部 casefold 重复检测与文件
   系统无关。fix57：全部重复对（µ/μ、ß/ss、ς/σ、K/k、
   Å/å、İ/i̇、切罗基、ﬀ/ff、é NFC/NFD、և/եւ、Deseret、
   Hangul、希腊 ΐ、ASCII、全角）磁盘只建一种 NFC 合法
   拼写，Windows 大小写不敏感文件系统无从合并目录项，
   双平台 checked=1 mismatch=1（第二行 DUPLICATE 或
   non-nfc TRAVERSAL；K/Å 为首行 non-nfc、次行合法
   checked）。self-row 两例输入结构不同：变体例
   paths=[a.txt,HASHES.CSV] checked=2 mismatch=3
   （MISSING HASHES.CSV+自行 DUPLICATE+自行缺失）；
   重复例 paths=[HASHES.csv] checked=0 mismatch=3
   （MALFORMED 自行+DUPLICATE+EXTRA a.txt）。
8. 清单本身：BOM、CR、空行、畸形行/字段、自行
   `./HASHES.csv,,0` 缺失或重复，均失败。checked 计数
   必须等于 HASHES.csv 非自行行数（由实际清单推导，
   不得写死），mismatch 必须为 0 才退出 0。

## 共享向量覆盖（unicode-path-vectors.json，35 例，61 条 paths）

µ/μ、ß/ss、ẞ/ss、ς/σ、ΟΣ/ος、K/k（non-nfc）、Å/Å
（non-nfc）、İ/i̇、切罗基大小写、全角 Ａ/a（不重复，通过）、
全角 Ａ/ａ（重复）、ﬀ/ff、և/եւ、星平面 Deseret 大小写、
Hangul NFC/jamo、é 的 NFC/NFD、非 ASCII 单列（NFC 通过）、
非 ASCII 未列文件、ASCII 大小写重复、ASCII 精确重复、
自行大小写变体、自行重复、ASCII/全角大小写别名
（磁盘拼写≠清单拼写，MISSING+EXTRA）、DOS 保留名
混合大小写、六种上标保留名 COM¹/COM²/COM³/
LPT¹/LPT²/LPT³ 裸名+扩展名负向（每例 paths=[X,X.txt]，
Linux checked=0 mismatch=4，Windows checked=0
mismatch=2）、希腊 ΐ、合法
ASCII 好例。每例双实现必须同判定、同 checked/mismatch
计数，且与向量期望一致；non-NFC 行必须被双实现点名
`non-nfc` 拒绝。
