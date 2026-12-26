# 834-probes-pack01-winverify01 REPORT（Windows专项验证包）
父提交 91acb6ce44bdc0084192ded83b7305fcedc312d3（fix32，GPT静态PASS、双runner run 51970642832：Ubuntu PASS 96/96、Windows 93 PASS/4 BLOCKED/97）。GPT裁定：不做fix33业务修复，先做Windows专项验证（锁原子性/ACL逐项/持久化），发现真实缺陷再fix33。隔离副本，业务代码与fix32逐字节相同（src-fixed/main.js 86efa497…/349757字节，patches未改），正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3…前后一致），745基线不改写（PASS74/FAIL14/EXPECTED_REJECTION1/BLOCKED745），整体NO-GO，未合并未打包未部署，Classic 1.0.89禁装。fix24–fix32原始证据保留不覆盖。
- 本包只改探针（probes/winverify01-probes.cjs），Linux行为与计数不变（T799 96/96实跑），Windows计数预期 97→100（4项BLOCKED换等价实测 +3项Windows专项，fsync项保留）。
- ACL逐项等价（原4 BLOCKED）：①0600→icacls查journal+marker+token DACL，仅当前用户/SYSTEM/Administrators可访问才PASS，BUILTIN\Users/Everyone/Authenticated Users等宽主体出现即FAIL（真实发现不掩盖，届时fix33收紧ACL）；②nobody EACCES→icacls deny当前用户读journal，真子进程启动必须阻断不监听；③只读目录→icacls deny当前用户写目录（令牌锚在场），初始化写失败阻断不监听；④写失败不建文件→同③断言journal不存在。icacls工具本身失败如实BLOCKED分类不冒充PASS。注：产品代码未显式设置ACL，①实际测的是userData目录继承ACL是否足够收紧——这是本包要回答的真实问题，结果以Windows runner为准。
- 锁原子性专项（Windows真跑）：linkSync排他竞态（A mkdir后暂停、owner已被他人写入，A恢复link必须EEXIST、owner不被覆写、不服务不打印）；死进程锁rename并发抢占（4进程同时启动抢同一死锁，恰一owner服务、fence只递增一次、打印一次重放401）。fix32 Windows已实跑通过的活锁阻断/初始化暂停/4进程争锁/fencing/心跳原子更新全部保留不删。
- 持久化专项（Windows真跑）：异常退出多轮（打印→强杀→重启重放拒+新nonce 200→强杀→重启双重放拒，marker锚点seq与journal记录数一致、head为64位链头）；Windows真文件fsync正常打印200项保留。
- 本地Linux实跑：R015 56/56、T122 53/53、T657 104/104、T669 18/18、T799 96/96、T175 BLOCKED。干净克隆：缺src exit=2、无HOME重建PASS（86efa497逐字节对）、错误基线FAIL exit=1不写出（manifests/REBUILD-LOG.txt）。
- 未证/风险如实：本包Windows项本地未跑（无Windows环境），须同一SHA双runner实跑后才有结论；ACL①若FAIL即真实缺陷转fix33（显式收紧ACL），不改判PASS；真实打印机/Electron/Chromium未跑；正式源码仓库commit identity仍不可用，SHA清单为包内自报核验；artifact存在性连接器无法独立核验（同fix32）。
- 哈希逐项：manifests/SHA256-VERIFY.csv（VERIFY与SHA256SUMS自身NA不冒充PASS）。
回归风险：无业务代码变更；探针icacls deny用例在临时目录执行并在断言后移除deny。双runner回来前不宣称Windows闭合。
