# 834-probes-pack01-fix6 REPORT
父提交 1926e92ff8b06b35d45f1dda12f553c9fee2d34d。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。
- T657 PASS 35/35：Electron官方字段口径修正——verificationResult正常='OK'、异常='CERT_REVOKED'/'CERT_AUTHORITY_INVALID'/'CERT_DATE_INVALID'/'CERT_COMMON_NAME_INVALID'（无net::前缀，fix5写法错误已纠正，旧net::格式实测拒绝）；一致性映射仅('OK',0)与('CERT_AUTHORITY_INVALID',-202)放行，缺失/类型错/矛盾/撤销/日期/主机名/未知错误pin对也拒；pin范围限定私有网段/localhost，公网IP不走pin。callback(0)关闭Certificate Transparency校验影响已注释明示。真实Electron setCertificateVerifyProc未跑（Linux无Electron运行时），如实标。
- T122 PASS 16/16：真实输入事件链——DOM桩真存监听，实收逐字键入派发input走应用监听(co._receivedManual+coRecalc)，不再直接赋值；应收80实收100内存与DB big_bills json均received=100/change=20/paid=80，80找零0；空/0/50/79.99/-1/abc拦截且业务表(state_fields bills/members/holds哈希、big_bills/big_members/big_ledger计数)不变；正式dscjDb桥自动落库探针不手动保存。DOM桩、node:sqlite垫片，如实标。
- T799 PASS 31/31：同fix5（目录fsync/rename失败fail-closed、SIGKILL重启重放拒、EACCES、写失败）。Windows ACL/目录fsync语义未测，如实标。
- R015 PASS 21/21：真实HTTP矩阵+独立子进程，IPv6未暴露。完整Electron/真实打印设备未跑（doPrintRaw计数桩），如实标。
- T669 PASS 8/8：子进程PID监听审计仅18080回环。完整应用全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：verification字段异常副机连不上主机（预期fail-closed）；pin仅私有网段，公网地址主机须改局域网地址或走默认校验。
a3b335a5e1bf005997d8e9fba2e9b57222887b67757d4b6a4abfa3ca3bedc7a5  shots/probes-fix6-circled.png（二进制本地保留不入仓）
