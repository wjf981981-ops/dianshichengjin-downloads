# HASHES.csv 路径验收规格（fix30，GPT B 项正式定版）

状态：本文件为 U04 证据 HASHES.csv 路径规则的正式验收
规格，取代此前仅散落在校验器注释中的口径。两个独立
实现 `verify-hashes.py` 与 `verify-hashes.cjs` 必须逐条
一致执行本规格；共享测试向量见 `unicode-path-vectors.json`，
由 `probe-v09-u04-fix30.cjs` 在每次复跑时对双实现逐例
核对判定与计数。

## 定版决定：ASCII-only，不做 Unicode 折叠

HASHES.csv 列出的每条路径必须是可打印 ASCII
（码点 0x20–0x7E，且首尾不得为空格）。任何非 ASCII
路径在双实现中一律以 `non-ascii` 拒绝，拒绝发生在
重复检测之前。

不实现 NFC + 完整 Unicode casefold，理由（已实测）：
Python `casefold()` 与 Node `toLowerCase()` 本就不等价
（如 U+00B5 µ 与 U+03BC μ 在 casefold 下折叠相同、
toLowerCase 下不同；词尾 sigma 在 toLowerCase 中上下文
敏感），NFC 表随 Unicode 版本不同。用手工映射硬凑
等价已被 GPT 在 fix24 复审以 µ/μ 反例否决。证据文件名
本就全 ASCII，ASCII-only 无功能损失，且使双实现算法
逐字节相同、可独立复算。

## 路径规则（双实现同判定同计数）

1. 必须以 `./` 开头；空体、首尾空格拒绝。
2. 非 ASCII（码点 >126）拒绝，理由 `non-ascii`。
3. 反斜杠、冒号、Windows 非法字符 `<>"|?*`、控制字符
   （<32 或 127）拒绝。
4. 路径段为空、`.`、`..`，或以 `.`/空格结尾，拒绝；
   单段长度 >255 拒绝。
5. DOS 保留名（con/prn/aux/nul/com1-9/lpt1-9/conin$/
   conout$，含任意扩展名）拒绝；匹配前只做显式 ASCII
   A-Z 折叠。
6. 重复检测只用显式 ASCII A-Z 折叠（A-Z → a-z，其余
   字节不变），双实现逐字节同算法；折叠后相同的两条
   路径判重复。非 ASCII 路径永不进入折叠。
7. 任一路径组件为符号链接、或解析后逃出证据根，拒绝；
   树中任何符号链接、未列文件（EXTRA，含嵌套目录）、
   已列缺失、内容/大小不符、不可读文件/目录，均失败
   并计数。
8. 清单本身：BOM、CR、空行、畸形行/字段、自行
   `./HASHES.csv,,0` 缺失或重复，均失败。checked 计数
   必须等于 HASHES.csv 非自行行数（由实际清单推导，
   不得写死），mismatch 必须为 0 才退出 0。

## 共享向量覆盖（unicode-path-vectors.json）

µ/μ、ß/ss、ẞ/ss、ς/σ、ΟΣ/ος、K/k、Å/Å、İ/i̇、
切罗基大小写、全角 Ａ/a、ﬀ/ff、é 的 NFC/NFD 两种
写法、非 ASCII 单列、非 ASCII 未列文件、ASCII 大小写
重复、ASCII 精确重复、自行大小写变体、DOS 保留名
混合大小写、合法 ASCII 好例。每例双实现必须同判定、
同 checked/mismatch 计数，且与向量期望一致。
