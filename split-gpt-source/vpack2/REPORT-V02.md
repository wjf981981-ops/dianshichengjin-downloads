# V02 闭环报告

- 固定上游: 596ce4b417c60c3e486c37733d6826d7e9976020 split-gpt-source 286 文件 / 6626626 字节, 本包未改上游。
- HASHES-ALL.csv: 列全上游 286 + vpack2 全部文件(除自身), 每行 bytes/sha256/git_blob_sha1/origin;
  自身锚 = 新 commit tree blob; verify-v02.cjs 独立复算, uncovered 恰 1(HASHES-ALL.csv)。
- 双跑: boundaries/db/db-behavior/main/renderer 各跑 2 次, 原始日志 logs/, 对比 logs/double-run-diff.log。
  结果: boundaries 8/8, db 67/67, renderer 21/21(headless, 非实机)。
- 覆盖: coverage.csv(分母明示, 行覆盖未测)。
- 截图: screenshots/*.png.b64(4 张, decode.cjs 还原并验 sha256)。
- 边界: NO-GO 维持; 真机/真支付/真打印/双机/72h/打包适配未完成, 不冒充通过。
