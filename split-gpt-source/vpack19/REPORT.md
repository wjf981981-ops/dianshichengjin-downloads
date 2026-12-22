# vpack19 834逐项重跑（38探针真跑）

基线 clean clone 固定 SHA `ab90c313ecec21326f624339605fb098163f876a`（vpack18）。老公已批准运行。
NO-GO 维持，不自称通过；不打包/不转正/不部署/不覆盖原可用版。

## 方法
现有全部 38 个可执行探针（probes/）于 2026-12-22 逐个真跑
（命令/退出码/秒数/stdout 字节与 SHA256 在 probe-runs.csv，
原始 stdout/stderr 在 logs/probes/，结果 JSON 同目录）。
834-ITEM-RERUN.csv 全 834 行逐项：id/组/历史状态/基线SHA/判定/
探针/命令/退出码/证据SHA256/说明。
判定口径（不糊弄）：只有探针输出或结果 JSON 明确点名该编号
PASS/FAIL 才记 PASS_item/FAIL_item（混合记 FAIL）；
探针跑了但没给逐项判定记 BLOCKED_suite_no_item_verdict；
没有可执行探针记 BLOCKED_no_executable_probe，历史状态不改判。

## 结果
探针退出码分布 {'0': 29, '2': 2, '1': 6, '-9': 1}（29 个 exit0，
6 个 exit1，2 个 exit2，R8-db 超时180s exit-9）。
逐项判定 {'BLOCKED_no_executable_probe': 611, 'FAIL_item': 15, 'PASS_item': 86, 'BLOCKED_suite_no_item_verdict': 122}。
历史计数 {'通过': 749, '阻塞': 75, '未测试': 5, '失败（局域网明文，商家已接受风险）': 3, '失败（性能P95未达标，FG部分通过）': 2}。

## 边界（如实）
逐项 PASS 只覆盖有明确输出的编号；其余仍阻塞，未消除。
headless 非真机/非生产 better-sqlite3/真支付/真双机未覆盖。
待 GPT 以新 SHA 独立复核。
