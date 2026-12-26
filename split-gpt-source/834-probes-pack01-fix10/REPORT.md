# 834-probes-pack01-fix10 REPORT
父提交 78f3ebc780970341498b9f132b877d7750b6f03c。隔离副本修复，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。探针连跑两次结果一致。patch从正式基线重建已验SHA与src-fixed一致。
- R015 PASS 29/29：fix10正式客户端链——nativePrintFn补dscjPrint桥(preload暴露但客户端此前漏检)；sendAgent本机回环+IPC桥走IPC直连不经HTTP(file:// Origin null不再被403)；无IPC桥时自动取令牌(IPC printAgentTokenFetch或设置值)+每次新X-Print-Timestamp/X-Print-Nonce；服务端null/file Origin仅带密钥头(X-Print-Token/Authorization,下游验真)放行到鉴权层,无令牌403/错令牌401无副作用,外站403；OPTIONS预检先于guard(外站拒)；新增/status路由(令牌+子网验后TCP探口,此前客户端调它恒404)。探针从index.html抽sendAgent/nativePrintFn/printAgentHeaders真跑两条链。完整Electron/真实打印设备未跑（doPrintRaw计数桩），如实标。KDS mmApi仍renderer fetch Bearer+设备绑定,Origin null带Authorization可达鉴权层,CORS回显null;证书分发/轮换流程未验,如实标。
- T122 PASS 17/17：fix10预期值——流水balanceAfter/pointsAfter逐条预期(储值130/500、积分抵扣130/400、消费积分130/471),账单DB json payable=0/paid=70/memberId预期;其余同fix9。DOM桩、node:sqlite垫片，如实标。
- T657 PASS 104/104：同fix9。真实Electron回调未跑，如实标。
- T799 PASS 31/31：同fix9。Windows ACL未测，如实标。
- T669 PASS 8/8：同fix9。完整应用全端口扫描未做，如实标。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：显式选agent通道且本机回环时改走IPC直连(标签变本地版直连);副机借打印仍须填令牌或同机IPC自动取;null Origin带错令牌可达鉴权层但401无副作用。
55f97d2a6f93859d5224d0ced3f1aca0192ed4bb522dea411a91af017db2844f  shots/probes-fix10-circled.png （二进制本地保留不入仓）
