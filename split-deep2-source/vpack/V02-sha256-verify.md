# V02 逐文件 SHA-256 重算

- 对象: GitHub add700938906546ca8fbc7160e828f94165c739d 的 split-deep2-source/ 本地 staging (258 文件)
- 重算清单: V02-sha256-all.csv (258 行, path,bytes,sha256)
- 与已推 HASHES.csv (255 条, 自身/VERIFY/README 除外) 对照: 一致 255, 不一致 0
- 方法: node crypto sha256 逐文件重算, 脚本 build-vpack.cjs (随包 vpack/build-vpack.cjs 副本说明见 V10)
