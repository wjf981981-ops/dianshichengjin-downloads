# 834-probes-pack01-fix12 REPORT
父提交 aa55a4fc（fix11）。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。探针连跑两次结果一致。patch从正式基线重建已验SHA与src-fixed一致（main b141ccd7…/index ca38b101…）。
- R015 PASS 56/56：fix12三收紧——(1)自动令牌限18080：printAgentLoopbackUrl只认 http+回环字面量/localhost+端口恰18080，127.0.0.1:9999/:80/无端口/https:18080/localhost:18081/[::1]:9999/:018080 实测不取令牌、不发请求；(2)nonce删Math.random兜底：printAgentNonce只用crypto.getRandomValues，无crypto/getRandomValues抛错返回空，printAgentHeaders fail-closed拒绝组装、不发请求（静态查该函数无Math.random）；(3)远程打印明确关闭：非本机18080目标 sendAgent/printAgentHeaders 一律拒绝（显式填远程令牌也不发），打印页保存远程地址不保存、测试按钮不向远程发任何请求。CORS预检/鉴权矩阵同fix11。完整Electron/真实打印设备未跑（doPrintRaw计数桩），真实Chromium预检未跑（HTTP级响应头断言），如实标。
- T122 PASS 17/17：同fix11。DOM桩、node:sqlite垫片，如实标。
- T657 PASS 104/104：同fix11。真实Electron回调未跑，如实标。
- T799 PASS 31/31：同fix11。Windows ACL未测，如实标。
- T669 PASS 8/8：同fix11。完整应用全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：此前靠远程打印助手/回环非18080端口/显式远程令牌的配置现在一律拒绝（有意关闭，须改本机127.0.0.1:18080或IPC直连）；无密码学随机的环境拒绝打印（fail-closed）。
48b04df29aedc40dd6b70313cf7d64bfcf261f12985f6f20fb13871c5449d561  shots/probes-fix12-circled.png （二进制本地保留不入仓）
