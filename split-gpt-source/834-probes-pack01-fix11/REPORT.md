# 834-probes-pack01-fix11 REPORT
父提交 8efb9682eb6897196e9181477c87a42250d0a616。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。探针连跑两次结果一致（首跑抓到0x7f.0.0.1/2130706433被URL解析成127的绕过，已修原始主机字面量校验后复跑）。patch从正式基线重建已验SHA与src-fixed一致。
- R015 PASS 46/46：fix11凭据边界+CORS预检——IPC自动取本机令牌只许严格回环字面量(localhost/127.0.0.0/8/[::1]，原始主机校验拒0x7f/整数IP/userinfo/伪装域名/公网/局域网)，恶意agentUrl实测不调用printAgentTokenFetch、不发请求、不带本机令牌，远程无显式令牌直接拒绝并提示填远程令牌，远程显式凭据与本机令牌分离；CORS预检lanPreflight验Origin(null/file/same-host)+方法+请求头白名单，返回ACAO(null回显null/同源回显)+Allow-Headers(含X-Print-*)+Allow-Methods+Max-Age，坏头/坏方法/外站403无ACAO，KDS预检同样先于guard带ACAO；实际请求仍令牌/nonce/Origin全验。完整Electron/真实打印设备未跑（doPrintRaw计数桩），真实Chromium预检未跑（HTTP级响应头断言），如实标。
- T122 PASS 17/17：fix11全字段——短信流水独立预期(0/0,130/471)，账单DB json与内存逐项(payable/paid/balUsed/pointsUsed/pointsEarned/memberId/method/received/change/总额71)，四流水预期值同fix10。DOM桩、node:sqlite垫片，如实标。
- T657 PASS 104/104：同fix10。真实Electron回调未跑，如实标。
- T799 PASS 31/31：同fix10。Windows ACL未测，如实标。
- T669 PASS 8/8：同fix10。完整应用全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：远程打印助手此前靠自动取本机令牌的配置现在必须填远程令牌(有意收紧)；null/file预检放行只到预检层，实际请求无令牌仍403/401。
07833fea7f6c23d0f688f1a96625151c4e9a5646c9aaec0b4d7e716c47963d82  shots/probes-fix11-circled.png （二进制本地保留不入仓）
