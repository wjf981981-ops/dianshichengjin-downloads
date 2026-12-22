# 热更新+全量兜底 完整证据包（待GPT审核，未打包未部署，NO-GO维持）

- app/ 完整源码：hot-update.js（新）、main.js（接入+升级器修复）、preload.js、waiter.html、db.js、devices.js、tools-agent.js、package.json
- index.html（5671310B，sha256 c29354804afd6b48982a96a3a73f713903c6c1edcd50b80fefbc1baabb6b93fd）因单文件过大以 base64 分 11 块入 index-chunks/，node index-chunks/decode-index.cjs 可逐字节还原并验哈希（logs/decode-index.log）
- tests/ 探针源码 verbatim；logs/ 本次实跑原始日志（命令+exit_code+stdout/stderr）：make-hot、probe-hot双跑、node-check、probe-updater-online（线上双镜像）、audit189 db/main、decode-index
- evidence/ 两份报告 + hot.json 示例清单；screenshots/ 3张PNG的base64+SCREENSHOTS.csv哈希
- HASHES.csv 逐文件 bytes+sha256（除自身）

边界：内部探针非实机；未打包未部署；hot.json线上404属预期；已装旧版无热更新代码，首升靠增量/全量；主进程/db变更热更新覆盖不了；全量nupkg双镜像404未根治，下载页Setup兜底；信任模型=清单哈希+HTTPS，未做代码签名。
探针退出码：{"makehot":0,"probeHot":0,"probeHot2":0,"syntax":0,"updater":0,"auditDb":0,"auditMain":1,"decode":0}
