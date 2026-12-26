# 834-probes-pack01-fix7 REPORT
父提交 235b563b86058274095e2b91fbc4ab0dfebce5a3。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。探针连跑两次结果一致。
- T657 PASS 77/77：fix6私有网段前缀正则漏洞已修——lanHostIsPrivate()严格IP解析（net.isIP先验合法IPv4/IPv6，拒绝前导零/越界/伪装域名），再按10/8、172.16/12、192.168/16、127/8、::1、fc00::/7 ULA、fe80::/10链路本地、IPv4-mapped IPv6内嵌地址判断；10.example.com/192.168.example.com/172.16.example.com/127.example.com等伪装DNS实测不进pin分支，公网/边界172.15/172.32/非法地址同样排除；pin分支异常fail-closed明确拒绝(-2)不回落。Electron官方字段口径（OK/CERT_*）与callback(0)关闭Certificate Transparency校验影响注释保留。真实Electron setCertificateVerifyProc未跑（Linux无Electron运行时），如实标。
- T122 PASS 16/16：表级快照——全部21张业务表逐表行数+内容哈希、state_fields全部字段哈希；空/0/50/79.99/-1/abc拦截时业务表（big_bills/big_members/big_ledger/归档/waiter_pay_orders/kds_local_orders）与业务字段（bills/members/stock/ledger/holds/stockLedger）全不变（应用首次flush默认字段初始化如实记录在diff）；80/100成功时big_bills+1、bills字段变化、big_members表不变、逐表/逐字段diff记录（stockLedger等随结账变化），received/change内存与DB精确（100/20/80）。DOM桩、node:sqlite垫片，如实标；会员积分/余额链未覆盖（无会员结账），如实标。
- T799 PASS 31/31：同fix6（目录fsync/rename失败fail-closed、SIGKILL重启重放拒、EACCES、写失败）。Windows ACL/目录fsync语义未测，如实标。
- R015 PASS 21/21：真实HTTP矩阵+独立子进程，IPv6未暴露。完整Electron/真实打印设备未跑（doPrintRaw计数桩），如实标。
- T669 PASS 8/8：子进程PID监听审计仅18080回环。完整应用全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：主机填域名（非IP/localhost）将不进pin分支走默认校验，自签证书会被拒，副机须填局域网IP；verification字段异常副机连不上主机（预期fail-closed）。
3cc595c8370539855858a20e5b690c1267522f5e8d7add04f31e4fbda03c98dd  shots/probes-fix7-circled.png（二进制本地保留不入仓）
