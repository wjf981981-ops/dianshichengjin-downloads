# 834-probes-pack01-fix2 REPORT
父提交 ee4a36fe3a9621570fb58bde2c82ff326de636a8。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket+抽取函数）。
- T799 PASS 12/12：nonce持久化userData/print-nonces.json(0600原子写fsync)，绑定令牌哈希/路径/主体摘要，执行前同步消费；同进程/跨路径/并发(3并发仅1过)/重启后重放全拒，LAN IP连不上18080。
- T122 PASS 16/16：cashRequireReceived开关UI/保存/默认全删，ensureCheckoutCfg迁移delete历史false；守卫抽取实测空/0/50/79.99/负/非数字拦截且账单/库存/积分/余额快照不变，80/100放行。完整finishCheckoutNow落账链未整函数执行（如实标）。
- R015 PASS 19/19：真实HTTP服务矩阵/print /drawer /printers空错令牌401、null/file/外站Origin403、无Origin+对令牌200，拒绝零副作用。IPv6未实测（服务只绑IPv4回环）。
- T657 PASS 9/9：客户端pin校验函数(lanCertPinOk+session setCertificateVerifyProc，pin.txt指纹对上放行、无pin默认校验)；TLS实测pin CA通、无CA拒、换证书拒；mmHostBase默认/强制https不降级；无rejectUnauthorized:false。
- T669 PASS 5/5：监听审计17888 HTTPS(0.0.0.0)/18080回环/18081工具回环，明文打TLS端口失败。真实进程全端口扫描未做（源码listen清单+socket实测）。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未接真实路由，不宣称PASS。
回归风险：pin.txt未配时自签17888客户端被默认校验拒（部署须配pin或正式证书）；nonce落盘失败fail-closed拒打印；旧cashRequireReceived=false商家升级后实收守卫强制（预期）。
