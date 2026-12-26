# 834-probes-pack01-fix8 REPORT
父提交 7407ba2d7495375e972cd94704802db21ce511cb。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。探针连跑两次结果一致。
- T657 PASS 83/83：fix8补IPv4链路本地169.254.0.0/16（169.254.0.1/169.254.255.254/::ffff:169.254.1.1进pin，169.253/169.255/169.254.example.com伪装DNS不进）；其余同fix7严格IP解析矩阵。真实Electron setCertificateVerifyProc未跑，如实标；callback(0)关闭Certificate Transparency校验影响注释保留。
- T122 PASS 17/17：全表全字段门禁——预热触发默认字段初始化后，空/0/50/79.99/-1/abc拦截时全部21表+全部state_fields严格不变（无白名单放过）；80/100成功diff只许白名单表/字段（big_bills/state_fields/state_meta等），received/change内存与DB精确（100/20/80）。新增会员结账：会员价省9、积分100抵1元、余额抵70、应收0，余额200->130、积分500-100+消费积分71=471、累计消费71、会员流水4条（储值消费/积分抵扣/消费积分/短信），calc/bill/member/ledger四方交叉核对，DB diff白名单内（big_bills/big_ledger/big_members/state_fields/state_meta）。DOM桩、node:sqlite垫片，如实标。
- T799 PASS 31/31：同fix7。Windows ACL/目录fsync语义未测，如实标。
- R015 PASS 21/21：同fix7。完整Electron/真实打印设备未跑（doPrintRaw计数桩），如实标。
- T669 PASS 8/8：同fix7。完整应用全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：主机填域名（非IP/localhost）不进pin分支走默认校验，自签证书会被拒，副机须填局域网IP；169.254链路本地地址现可进pin（无DHCP时副机自分配地址可连）。
4e7c0de4ee36da87b389089246cbc06e57484b24d1fc75f41f2f07e3cae970a3  shots/probes-fix8-circled.png（二进制本地保留不入仓）
