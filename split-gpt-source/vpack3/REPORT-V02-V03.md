# V02+V03 报告

- V02: 固定 e46578316a2ebb0284f266695431d40e961e3352 Git tree 全量枚举 315 文件/81 目录, 逐文件 size+blob 复算,
  与 HASHES-ALL.csv sha256 交叉核, missing/duplicate/mismatch/extra 全 0, 双跑 RESULT PASS。
- V03: app 271 文件关系全登记 UNEXPLAINED 0; identical 225;
  products 42 函数重构 19 origin 逐字节还原 deep2; loader 还原逐字节;
  multi-machine 行为等价非逐字节(标注)。门禁双跑 RESULT PASS, 不等价即 exit 1。
- 边界: NO-GO 维持, 待 GPT 复核新 SHA, 不自称通过。
