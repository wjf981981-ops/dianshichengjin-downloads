# 834-probes-pack01-fix9 REPORT
父提交 b2cd4fbfae2b46f45dd7ebfc420f5f05b8bc055e。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。探针连跑两次结果一致。
- T657 PASS 104/104：fix9 zone id仅fe80::/10——10.0.0.1%eth0/192.168.1.1%eth0/127.0.0.1%lo/169.254.1.1%eth0/fd00::1%eth0/::1%lo/::ffff:192.168.1.1%eth0/::ffff:c0a8:101%eth0/fec0::1%eth0/fe80::1%(空)/fe80::1%bad/name/超长zone/双%/[192.168.1.1]方括号IPv4全拒绝；febf::1%eth0/fe80::1%en0/[fe80::1%eth0]/fe9a::1%wlan0进pin；zone名限[a-z0-9_.-]{1,32}。其余同fix8严格IP矩阵。真实Electron setCertificateVerifyProc未跑，如实标；callback(0)关闭Certificate Transparency校验影响注释保留。
- T122 PASS 17/17：fix9数据库逐条核——会员结账后直读SQLite big_members行（列balance=130/points=471/total_spent=71 + json同值 + phone/id）、big_bills行（member_id/json balUsed=70/pointsUsed=100/pointsEarned=71）、big_ledger新增4行逐条与内存流水按id核（类型/amount列/points/memberId/note/balanceAfter/pointsAfter）：储值消费-70/0 note含账单id、积分抵扣0/-100、消费积分0/+71、短信0/0；余额200->130、积分500-100+71=471、累计消费71，内存/DB列/DB json/calc四方一致。其余同fix8全表全字段门禁+80/100找零。DOM桩、node:sqlite垫片，如实标。
- T799 PASS 31/31：同fix8。Windows ACL/目录fsync语义未测，如实标。
- R015 PASS 21/21：同fix8。完整Electron/真实打印设备未跑（doPrintRaw计数桩），如实标。
- T669 PASS 8/8：同fix8。完整应用全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：主机填域名（非IP/localhost）不进pin分支走默认校验，自签证书会被拒，副机须填局域网IP；fe80链路本地带zone可进pin，其余地址带zone被拒（正常副机IP不带zone不受影响）。
896319610829af80e2c265218d9054d776868243c4722cc1ca9277fd1a144199  shots/probes-fix9-circled.png （二进制本地保留不入仓）
