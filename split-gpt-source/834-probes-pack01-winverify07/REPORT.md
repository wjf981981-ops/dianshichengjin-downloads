# 834-probes-pack01-winverify07 REPORT（Windows标准用户启动链多策略修复包）
父提交 9c7fb0914c9dfe7f38dea7609efc12a28cda5342（winverify06，双runner run 52029232884：Ubuntu PASS 96/96、Windows T799 99 PASS/0 FAIL/1 BLOCKED/100，标准用户isAdmin=False但diag exit为空、diagOut/stage/out/err均ENOENT、LAUNCHER pid空，正控未启动，deny-read inconclusive如实BLOCKED，审计门禁FAIL）。winverify07只改探针，业务代码与fix32逐字节相同（src-fixed/main.js 86efa497…/349757字节，patches未改），正式源码未覆盖，745基线不改写（PASS74/FAIL14/EXPECTED_REJECTION1/BLOCKED745），整体NO-GO，未合并未打包未部署，Classic 1.0.89禁装。fix24–fix32及winverify01–06原始证据保留不覆盖。
- winverify06失败定位：psRun丢弃stderr，Start-Process -Credential失败原因被吞，只见exit/pid为空。winverify07：psTry合并stdout+stderr不抛、-ErrorAction Stop+catch原文进detail；去-WindowStyle Hidden（与-Credential组合疑似静默失败）；powershell全路径；node.exe副本进stdHome（排除runner toolcache目录标准用户不可穿越）；dirW授权F、stdHome授权M。
- 多策略自动降级（diag/launch/readtest同）：A Start-Process -Credential -LoadUserProfile；无产物自动试B无LoadUserProfile；仍无试C计划任务schtasks以标准用户运行（密码经env不入日志）。任一策略产物出现即用该链继续，全部失败detail带每策略错误原文，仍如实BLOCKED不冒充PASS。
- deny-read判定不变：标准用户dscjstd07（断言不在Administrators）先diag+正控打印200，再deny其Read journal、自验UNREADABLE、该用户启动阻断不监听status=0；deny后仍可读或服务仍响应=真实FAIL。Windows预期100 PASS/0 FAIL/0 BLOCKED。
- winverify03已PASS项全部保留：ACL收紧、deny-write两项、linkSync排他、死锁rename竞态、异常退出持久化、真文件fsync、活锁/fencing。
- 本地Linux实跑：R015 56/56、T122 53/53、T657 104/104、T669 18/18、T799 96/96、T175 BLOCKED。干净克隆重建见manifests/REBUILD-LOG.txt。
- 未证：Windows标准用户二次登录/计划任务本地未跑，须同一SHA双runner实跑；真实打印机/Electron/Chromium未跑；正式源码commit identity不可用；artifact存在性连接器无法独立核验。
- 哈希逐项：manifests/SHA256-VERIFY.csv（VERIFY与SHA256SUMS自身NA）。
