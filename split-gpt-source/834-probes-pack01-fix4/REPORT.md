# 834-probes-pack01-fix4 REPORT
父提交 7b8dcdd9bd05c647265767a298bfd62fd6bf3395。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。
- T657 PASS 23/23：lanCertVerifyOk新增verificationResult/errorCode分类——仅ERR_CERT_AUTHORITY_INVALID(-202,自签未知CA)可由pin替代信任链；撤销(-206)/日期(-201)/主机名(-200)/未知Chromium错误 pin对也拒；回调透传request.verificationResult/errorCode。真实Electron setCertificateVerifyProc未跑（Linux无Electron），如实标。
- T799 PASS 28/28：独立子进程SIGKILL异常退出后nonce文件持久、重启重放拒；nobody(uid65534)读0600 nonce文件EACCES fail-closed；只读目录落盘写失败fail-closed不执行；persist rename后目录fsync。Windows ACL未测（Linux nobody等效权限拒绝），如实标。
- T122 PASS 14/14：真实业务SQLite(db.js createDb)表级快照——state_fields(bills/members/stock/ledger/holds)+big_bills/big_members/big_ledger；实收空/0/50/79.99/-1/abc拦截且业务表哈希不变，80/100落账big_bills增长；外部BEGIN IMMEDIATE持锁save后quick_check=ok。易变UI字段不入业务快照。
- R015 PASS 21/21：真实HTTP矩阵三接口 + 独立子进程(PID)运行打印服务；IPv6 ::1未暴露。完整Electron进程未跑，如实标。
- T669 PASS 8/8：子进程PID /proc fd+net/tcp*监听审计仅18080 tcp4回环；tools-agent.js(18081)身份哈希入SOURCE-IDENTITY。完整应用进程全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未接真实路由，不宣称PASS。
回归风险：pin已配时Chromium报非-202错误副机连不上（预期安全）；nonce文件损坏/无权限/只读时打印开钱箱全拒须人工修复（预期fail-closed）。
075d83decc172a13e481e62babaa3364b38ec99df399dd80673e61b9807f11dc  shots/probes-fix4-circled.png（二进制本地保留不入仓）
