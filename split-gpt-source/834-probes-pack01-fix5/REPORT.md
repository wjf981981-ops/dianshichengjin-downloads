# 834-probes-pack01-fix5 REPORT
父提交 d3c0c447e6b226c79ec736c059daccd66ba47fa8。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。
- T657 PASS 31/31：verification字段缺失/类型错/互相矛盾一律fail-closed；一致性映射仅(net::OK,0)与(ERR_CERT_AUTHORITY_INVALID,-202)两组放行，撤销/日期/主机名/未知错误pin对也拒。callback(0)关闭Certificate Transparency校验的影响已在源码注释明示（仅限已配pin局域网主机）。真实Electron setCertificateVerifyProc未跑，如实标。
- T799 PASS 31/31：目录fsync失败不吞（非Windows fail-closed拒执行，fs桩注入实测）；rename失败fail-closed；SIGKILL重启重放拒、nobody EACCES、只读写失败保留。Windows ACL与目录fsync语义未测（win32跳过目录fsync靠文件fsync+rename，源码明示不等效），如实标。
- T122 PASS 16/16：正式入口自动持久化——脚本加载前注入window.dscjDb桥（等同preload IPC，背后真实db.js createDb业务SQLite），结账后由应用自身save()->flushSave防抖->dscjDb落库，探针不手动调用任何保存函数；实收空/0/50/79.99/-1/abc拦截且业务表哈希不变，80/100自动落库；外部持锁后恢复quick_check=ok。DOM为桩、node:sqlite垫片，如实标。
- R015 PASS 21/21：真实HTTP矩阵三接口 + 独立子进程PID；IPv6 ::1未暴露。完整Electron进程与真实打印设备未跑（doPrintRaw计数桩），如实标。
- T669 PASS 8/8：子进程PID /proc监听审计仅18080 tcp4回环；tools-agent.js身份入SOURCE-IDENTITY。完整应用进程全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未接真实路由，不宣称PASS。
回归风险：verification字段异常时副机连不上主机（预期fail-closed）；nonce目录fsync/rename失败时打印开钱箱全拒须人工修复（预期fail-closed）。
5a7cc05930ac403c6043ba17c027d557c53bcb97d13ccab5c7b4a363ac984a50  shots/probes-fix5-circled.png（二进制本地保留不入仓）
