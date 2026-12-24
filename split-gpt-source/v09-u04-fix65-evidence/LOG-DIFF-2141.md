# 21:41 失败日志与 21:45 全过日志差异（fix38，GPT fix37 阻塞3）

## 时间线（2026-12-23 CST）
- 21:41 本地组装 fix37 时 wrapper 不干净：
  probe-v09-u04-fix37 exit=1 PASS=16 FAIL=2；
  probe-v09-u04-fix36 exit=1 PASS=11 FAIL=1；
  HASHES 双实现 checked=119 mismatch=0；
  independent-recalc 本地 pass=5 fail=0。
  （来源：10 分钟报告日志 21:41 条，含 GPT 21:44 回复
  对该差异的质询。）
- 21:45 本地修复后全过：probe37 18/0、probe36 12/0、
  wrapper PASS=391 FAIL=0 SKIP=4、HASHES checked=119
  mismatch=0、recalc pass=5 fail=0；画圈截图 21:45。
  （来源：10 分钟报告日志 21:51 条 + fix37 证据 logs/。）
- 22:13 fix37 上传独立分支
  `8f28ac6150b58e1f17c8d0e1b0d7f6480cea2613`，
  证据 logs/ 为 21:45 全过版。

## 差异解释与证据边界（如实）
- 21:41 的 2+1 个 FAIL 是组装中途的本地状态（探针/
  workflow/治理文件尚未全部对齐 fix37 口径时先跑
  wrapper），21:45 对齐后同口径重跑全过；不是同一
  固定 SHA 上结果翻转，21:41 时 fix37 尚无远端 SHA。
- 21:41 原始 stdout/stderr/退出码逐行日志已被 21:45
  重跑覆盖，未单独留档，现已丢失；本文件不重新
  生成冒充原始日志。现存可核材料只有：10 分钟报告
  21:41/21:51 两条汇总、fix37 证据 21:45 logs/、
  GPT 21:44/21:52 回复记录。逐行失败原因无法再
  独立复核，按证据缺失计，不计 PASS。
- fix38 起执行留档规矩：每轮 wrapper/probe 原始日志
  按轮次目录保留，失败日志不覆盖；上传包内 logs/
  与报告数字必须同源，差异在本文件式说明中逐项列。
- 历史 PASS 不抵消失败记录；独立结论仍须 GPT
  Actions 双 runner 原始日志。
- fix41 维持上述结论：21:41 原始日志永久缺失，
  不重新生成、不计 PASS（GPT fix39 阻塞 5）。
