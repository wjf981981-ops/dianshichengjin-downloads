# V04 vpack17 哈希清单 fail-closed 修正

老公已批准运行。NO-GO 维持，不自称 V04 通过。基线 clean clone
e62064271d54197f594c481c47b8e64d38c2e39d（vpack16），V05 不混包。

## GPT 缺口 → 修正
vpack15 gate 缺清单只 NOTE、未强制条数/路径集，删清单/删记录可绕过。
本包 gate-v04.cjs 与 verify-hashes.py 均 fail-closed：
- HASHES.csv 强制恰 6 行、LOG-SHA256.csv 强制恰 7 行，路径集精确相等
- 缺失/空文件/仅表头/删记录/重复记录/额外记录/畸形 bytes/畸形 sha256/
  内容篡改，全部 FAIL（gate exit 1，verify exit 1）
- 负测真篡改真实文件后子进程重跑 gate，要求 exit 1 + 指定 FAIL 行：
  N1-N5 原案（通道/todayStr/loader/HASHES 翻位/日志追加字节）+
  N6 删 HASHES、N7 删 LOG、N8 清空 HASHES、N9 清空 LOG、
  N10/N11 仅表头、N12/N13 删一记录、N14/N15 重复记录、
  N16 畸形 sha、N17 畸形 bytes、N18 额外记录；未篡改基线 exit 0
- 结果：gate 16/16、neg 19/19（基线+N1-N18）、verify total=13 mismatch=0
- clean clone：status_before 0 行，拷贝新包后仅 vpack17 未跟踪，
  tracked diff 空；日志为本轮新跑，未复用旧 PASS 日志

边界：headless node:sqlite 非真机/非生产 better-sqlite3；渲染层原版对照、
istanbul、834 重跑、大数据/HTTP/真双机未覆盖。未打包/未部署/未覆盖原可用版。
下一步父级把新 SHA 发 GPT 复核 V04。
