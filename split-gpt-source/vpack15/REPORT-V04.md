# V04 vpack15 负测修正闭环
基线 clean clone 773ee778dfa383e979f2fc4df6d723463a10741e（vpack14，V03 P14/P15 六日志）。
老公已批准运行。headless node:sqlite，非真机/非生产 better-sqlite3。NO-GO 维持。
## GPT 缺口修正
1. 负测不再内存篡改：neg-test.cjs 复制 split 树到临时目录、篡改真实文件、
   子进程重跑 gate，要求 exit 1 + 指定 FAIL 行；未篡改副本基线 exit 0。
   N1 改拆分主进程 IPC 通道名 / N2 改拆分数据库 todayStr /
   N3 删真实 loader 模块 / N4 翻 HASHES.csv 一位 / N5 追加日志字节。
2. gate 内验 HASHES.csv + LOG-SHA256.csv（bytes+sha256 逐行）；
   verify-hashes.py 实跑输出入 logs/verify-hashes.stdout.log。
3. gate 正测同 vpack13：语法183 loader146 通道68/15/6 数据库双跑一致
   覆盖率 V8（非 istanbul，如实标注）834 映射 834 行（未重跑，如实标注）。
## 未覆盖
渲染层原版对照、istanbul、834 重跑、生产 better-sqlite3/真机/大数据/HTTP/真双机。
不打包/不转正/不部署/不覆盖原可用版，待 GPT 新 SHA 复核 V04，不自称通过。
