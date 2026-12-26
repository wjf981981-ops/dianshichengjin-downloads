# 834-probes-pack01-fix3 REPORT
父提交 35699dee2f8ff96c679a7416cab840c8fc18e7d3。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + index.html全部25脚本vm加载）。
- T657 PASS 16/16：lanCertVerifyOk 须 pin+有效期(Electron validStart/validExpiry 与 X509 validFrom/validTo)+主机SAN(checkHost)全过；pin已配但任一不过 callback(-2)明确拒绝不回落默认。实测：真过期证书(2021,SAN对,pin对)拒、错主机名拒、无cert data拒、validExpiry过去拒；TLS客户端 pin CA通/无CA拒/换证书拒。真实Electron setCertificateVerifyProc未跑（Linux无Electron），如实标。
- T799 PASS 21/21：nonce文件存在但损坏/截断/类型错/不可读(目录占位)一律fail-closed拒打印与开钱箱、不重置空缓存；人工删文件重启恢复。同进程/跨路径/并发/重启重放全拒（本轮关服务等端口释放后重启，旧缓存应答问题已排除）。LAN/IPv6连不上18080。
- T122 PASS 13/13：index.html全部25脚本vm加载零错误，checkoutModal+finishCheckoutNow完整链实跑，应收80：空/0/50/79.99/-1/abc拦截且账单/库存/会员积分余额/挂单/购物车快照哈希不变；80落账paid80 received80 change0，100落账change20。快照16行落node:sqlite真库logs/T122/checkout-snapshots.db并回读（二进制不入仓，哈希见manifest）。旧cashRequireReceived=false迁移删除。DOM为注册表桩，非真机UI。
- R015 PASS 20/20：真实HTTP矩阵/print /drawer /printers，空错令牌401、null/file/外站Origin403、无Origin对令牌200、拒绝零副作用；IPv6 ::1未暴露。完整Electron进程未跑，如实标。
- T669 PASS 7/7：探针进程/proc监听审计实测18080仅127.0.0.1 tcp4无tcp6；源码审计17888 HTTPS/18080回环/18081回环，明文打TLS端口失败。完整应用进程全端口扫描未做（Linux），如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未接真实路由，不宣称PASS。
回归风险：nonce文件损坏后打印/开钱箱全拒，须人工删print-nonces.json重启恢复（预期fail-closed）；pin.txt已配但证书过期/主机名不符时副机连不上主机，须换证书并同步pin（预期）；旧cashRequireReceived=false商家升级后实收守卫强制（预期）。
87856ac950bce4ea50085eb07e1910d64de9f50bbe6c901a02a1dbafc5b29127  logs/T122/checkout-snapshots.db
c8a62edbcf3b03c080054b70aaeec7fb3fbbe475c7b473d8c468402d12e046ee  shots/probes-fix3-circled.png
（上两行二进制本地保留不入仓：快照库+画圈截图）
