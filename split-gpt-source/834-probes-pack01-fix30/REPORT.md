# 834-probes-pack01-fix30 REPORT
父提交 fc9a2b90ba9b9d7ea50a4eafd8cd9fafefcc482a（fix29）。隔离副本，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写（PASS74/FAIL14/EXPECTED_REJECTION1/BLOCKED745），整体NO-GO，未合并未打包未部署，Classic 1.0.89禁装。fix30只修nonce日志防回退完整性链+运行期检测+多进程互斥，fix24–fix29原始证据保留不覆盖，4项Windows BLOCKED原样保留。
- 根因：fix29日志记录只有逐行crc，整文件回退到旧快照/截断尾部记录/中间替换后重算crc均不可检，已提交nonce可随回退消失重放；运行期只查文件存在，截断/替换/外部追加不检；单进程串行假定，多进程同userData可双加载双消费同一nonce。
- 修复（src-fixed/main.js新SHA c467686a…/342767字节，patches/main.patch重生成，index.patch未改）：完整性链——每条新记录含seq单调递增+prev前一链头，链头head=sha256(prev|payload)，创世prev=sha256(genesis:gen)，header可带baseSeq/baseHead（全过期回收不重置链）；加载逐行验crc+seq连续+prev衔接，中间篡改/删行/换序/跳号损坏fail-closed。标记升级v2定长512字节锚点{gen,seq,head}：persist顺序日志追加+文件fsync→锚点原地覆写+文件fsync→才COMMITTED允许打印/开钱箱。崩溃在两步之间=日志领先锚点，加载验链确为锚点前缀延伸后向前收养锚点；日志seq落后锚点（截断/回退/替换）或同seq链头不符或领先但非锚点延伸，启动阻断绝不重建。标记单独回退而日志完整时向前收养不丢记录。legacy存活记录加载时迁入链日志（追加+fsync+锚点），此后legacy文件删除/回退不开重放窗口。
- 运行期检测：每次persist前全量复验锁所有权+标记锚点+日志dev/ino/大小+全链seq/head与内存期望逐项相等；运行期截断/替换/外部追加/标记篡改=503 STORE_TAMPERED、删除=503 STORE_LOST，闩锁拒绝不打印不开钱箱（分类不再伪装BLOCKED/401）。锚点落后于内存链（上次锚点更新失败）先向前补锚再继续。
- 多进程互斥：print-nonces.lockdir目录mkdir原子抢锁，owner含pid+随机id+心跳2s；持锁进程才判定/初始化/加载/监听/消费，第二进程同userData启动阻断不监听、绝不抢活锁。锁主pid已死（SIGKILL/崩溃）或心跳过期>10s才rename抢占陈锁；服务关闭释放锁清缓存，重启重新验盘。
- 边界如实：标记+日志一致回退到同一旧状态本地无外部锚不可检，不宣称；fix29及更早无seq/prev记录首次fix30加载按序纳入链并锚定，此前已发生的回退不可检（迁移边界）；Windows目录项/ACL语义同fix29未变。
- 测试：T799 70→80（Linux），原70项保留（运行期删日志分类由BLOCKED收紧为STORE_LOST；全过期回收改已锚定过期链构造，断言header baseSeq/baseHead+新记录seq续排）。新增10项：链seq/prev衔接+锚点一致、日志回退旧快照启动阻断不重建、标记单回退向前收养重放拒、中间记录篡改重算crc链断裂启动阻断、运行期截断503 STORE_TAMPERED闩锁、运行期外部追加503、运行期标记篡改503、多进程第二进程活锁阻断且第一进程重放拒、SIGKILL陈锁抢占重启重放拒+新nonce200、源码静态链/锚点/复验/锁齐备。Windows runner另加1项真文件fsync正常打印200，Linux不冒充。4项Windows BLOCKED（0600/nobody/只读/无文件ACL无等价）原样保留。
- 本地Linux实跑：R015 56/56、T122 53/53、T657 104/104、T669 18/18、T799 80/80、T175 BLOCKED。干净克隆：缺src exit=2、无HOME显式formal重建PASS（main c467686a…逐字节对）、重建产物全探针同上PASS、错误基线FAIL exit=1不写出（manifests/REBUILD-LOG.txt）。
- 未证/风险如实：Windows真文件fsync/锁目录/锚点覆写尚未实跑，待静态复审后同一新SHA双runner（预期Windows T799 81项中77 PASS+4 BLOCKED=BLOCKED_UNVERIFIABLE）；真实打印机/Electron/Chromium未跑；正式源码仓库commit identity仍不可用，SHA清单为包内自报核验。
- 哈希逐项：manifests/SHA256-VERIFY.csv（VERIFY与SHA256SUMS自身NA不冒充PASS）。
回归风险：日志/标记被外部工具同步回退（备份还原/云同步旧版覆盖）将拒绝启动打印服务（fail-closed可用性代价，运维显式重置标记+日志+json+令牌恢复）；同userData双开第二进程打印服务不监听（单实例语义）。双runner回来前不宣称修复完成。
