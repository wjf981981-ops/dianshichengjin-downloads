# 834-probes-pack01-fix19 REPORT
父提交 ff5acf86（fix18）。隔离副本，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入；调拨UI为DOM桩派发真实document click处理器，非真实Chromium）。探针连跑两次一致，干净克隆重建后全探针再跑一遍一致：R015 56/56、T122 46/46（fix18的32项全保留+新增14项）、T657 104/104、T799 31/31、T669 8/8、T175 BLOCKED。src-fixed业务代码未改（与fix12-18同SHA），fix19只改探针。
- 批次集合完整核对（8项）：invMoveWh/invConsumeWh四种计价模式（加权平均/先进先出/批次/后进先出）逐行全集独立预期——行数精确、key=id或origBatchId@wh、qty/price/expire/wh/origBatchId/quarantine逐项、id无重复、无新增/伪造/无依据丢失批次、未分配批次（含他仓D）原样不变。样本同fix18（A2@10/B3@20/C5@30后厨仓+D4@40前厅仓）。实测PASS。
- 待检批次独立预期（2项）：invConsumeWh明确排除待检（Q qty1@99效期最早也不扣，批次模式扣B2.5 amt50，Q原样）；invMoveWh仓间移库包含待检（先进先出移1.5=Q1+A0.5 amt104，移入切片保留quarantine标记+origBatchId）。实测PASS，如实记录两条路径待检行为不同。
- 调拨UI到DB保存链（4项）：真实transferModal渲染+填弹窗字段（tr-item/tr-from/tr-kind/tr-to-wh/tr-to-store/tr-qty/tr-note）+经document click处理器派发transfer-save/transfer-undo/transfer-sign-do（与真机点击同入口），应用save()防抖落真实业务SQLite，直读DB state_fields json核transfers/inventory/stockLedger。样本inv-fix19总量15（A/B/C后厨+D前厅+Q待检后厨）。
  - 本店仓库调拨成功：后厨→冷藏2.5，批次模式效期序Q（2026-12-31待检）先于B，alloc=Q1+B1.5、amt129、单据已到仓；DB单据/移入切片（Q切片保留待检）/调拨出入库流水均核。首跑预期amt50被实测推翻——本店移库待检参与分配是正式行为，按实测独立预期记录，不掩盖。
  - 库存不足拒绝：调999无新单据，DB业务表/字段不变（仅_rev/_updatedAt保存元数据可动，diff如实记录）。
  - 撤销回滚：transfer-undo后单据删除、B来源后厨总量回3、冷藏仓0、总量15，DB transfers无此单。
  - 跨店调拨+签收短收：其他门店调1（invConsumeWh排除待检，B1 amt20已调出），签收实收0.6、短收0.4退回本店，总量14.4，DB单据已签收。
  边界：DOM桩非真实Chromium/Electron点击渲染；签收为本机单据状态推进，非对方门店真实系统回执。
- 重建闭合执行链（fix15-18沿用）：probes/rebuild-src.cjs产物写入明确输出目录（默认<pack>/src-fixed），哈希全过才写出并回读核SHA；probes/fix19-probes.cjs只从重建目录读，缺失报错exit=2。干净克隆模拟实跑（证据包副本不含src-fixed）：探针先报错MISSING exit=2、重建PASS写入src-fixed、全探针PASS（R015 56/56、T122 46/46、T657 104/104、T799 31/31、T669 8/8、T175 BLOCKED）；错误基线负例FAIL exit=1且不写出。输出见manifests/REBUILD-LOG.txt。正式源码全文未入仓（私有源码不入公开证据仓 + index.html 5,672,140字节），基线身份以SHA256+字节数+版本1.0.90+路径锚定（manifests/BASELINE-MANIFEST.csv、SOURCE-IDENTITY.csv）；持有正式基线者可凭patches+脚本独立复现，无基线者不能仅凭哈希还原全文，如实标。正式仓库commit仍UNAVAILABLE，不编造。
- 哈希逐项：manifests/SHA256-VERIFY.csv逐项期望/实际/PASS-FAIL-NA（VERIFY与SHA256SUMS自身为NA不冒充PASS，其哈希入SHA256SUMS，sha256sum -c全项核）。
- R015 PASS 56/56 / T657 PASS 104/104 / T799 PASS 31/31 / T669 PASS 8/8：同fix12-18，未改src-fixed业务代码。真机项未做如实标：真实Windows Electron主进程/preload/renderer/IPC、真实Chromium预检+POST、真实打印机（doPrintRaw计数桩）、T657真实certificate-error回调、T799 Windows ACL/原子替换、T669完整应用全进程TCP/UDP IPv4/IPv6扫描——均未跑，不宣称通过。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：同fix12（远程打印关闭、回环非18080拒绝、无密码学随机拒绝打印）；fix19仅加批次集合/待检/调拨UI链探针，未改src-fixed业务代码。注意正式行为：本店仓间移库待检批次参与分配（保留待检标记），门店调拨扣减排除待检。
