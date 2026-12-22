# vpack18 834重跑登记 + domain精确路径集

基线 clean clone 固定 SHA `8122193ea49a766c1f044b0fed5aa7accb31eda2`（vpack17）。老公已批准运行。
NO-GO 维持，不自称通过；不打包/不转正/不部署/不覆盖原可用版。

## GPT 下一优先 → 本包
1. domain 路径集（旧 gate 只比行数 183=183，可删一行加一行绕过）：
   gate-v18 精确路径集校验：manifest 路径集与 app/**/*.js 实际集逐项相等
   （missing=0 extra=0）、无重复、表头精确、domain 值域
   {funds 27, fulfillment 76, security 9, shared 71}、lines 按
   「换行数+1」口径逐文件复算 183/183、路径排序。
   负测真篡改副本子进程重跑：删行/加行/重复/非法domain/错lines/改名/
   缺失/空/坏表头全 exit 1；如实登记 D10：改成另一个合法 domain
   路径集门禁测不出，domain 语义需人工审，不宣称覆盖。
2. 834 重跑：在基线 SHA 拆分树上真跑套件 boundaries + vpack17 gate
   （含主进程/数据库原版-拆分双跑）+ vpack16 gate，exit 全 0，
   原始输出在 logs/gate.stdout.log 的 SUITE 行。
   834-RERUN.csv 全 834 行逐项登记：历史通过749 项记
   not_item_rerun_suite_pass（套件回归证据，非逐项重跑，不改判）；
   阻塞75/未测5/失败5 记 not_rerun。gate 校验 834 行/ID唯一/
   历史计数749-75-5-5/重跑表与映射逐项一致/无 item_rerun_pass 宣称。
   负测删行/重复ID/翻状态/缺失全 exit 1。

## 结果
gate 20/20、neg 16/16、verify-hashes total=15 mismatch=0。
clean clone status 前 0 行；拷贝后仅 vpack18 未跟踪、tracked diff 空。

## 边界（如实）
逐项 834 重跑未做（套件级回归）；渲染层原版对照、istanbul、
生产 better-sqlite3、真机/大数据/HTTP/真双机未覆盖。
headless node:sqlite 非真机。待 GPT 以新 SHA 独立复核。
