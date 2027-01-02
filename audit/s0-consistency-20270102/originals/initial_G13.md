# 第13组 KDS(T391-T420)

测试方法: 独立测试数据,只测不改(未改源码)。抽取 main.js 第1728行起 KDS/MM 真代码段 + db.js 真库,以 node:sqlite 适配 better-sqlite3 接口,在 /tmp 独立目录起真 HTTP 服务(端口18988-18991),以真 HTTP 请求模拟 KDS 屏/副机;副机三方合并直接抽取 index.html mmMerge3/mmDedupeBills 真代码执行。过期类用回拨时间戳模拟(证据中注明),非真等。真机 KDS 客户端/副机界面不在本源码内,相关项标待实机。
状态: ✅通过 ❌不通过 ⚠️部分通过/有风险/待实机。

结果: ✅24 ❌4 ⚠️2 / 共30项。❌:T398,T407,T408,T412。⚠️:T411,T415。

重点问题: T398 改PIN不吊销旧token; T407 同状态重复提交产生重复事件(无幂等键); T408 KDS直写状态无rank守卫,done/served可被回退cooking/pending; T412 服务端不按档口过滤、全单下发且可跨档口划菜,隔离只靠KDS客户端(待实机); T415 无历史查询接口。性能: 20并发划菜1396ms、250次催菜10.4s(约41ms/次,WAL FULL同步),高峰多屏需关注。

| 编号 | 项目 | 状态 | 证据 |
|---|---|---|---|
| T391 | KDS配对正确(pair引导登录+PIN签发) | ✅ | pair=200/login_required token下发=false; login=200 token长=64 加密下发校验tag=true; orders=200 单数=1 |
| T392 | KDS配对错误(错PIN/缺device/未知设备/坏签名) | ✅ | 错PIN=401/bad_credentials; 缺device_id=400; 未知设备pair-status=unknown token=false; 坏签名=401 |
| T393 | KDS配对过期(挑战2min/token24h) | ✅ | 过期挑战登录=401/bad_credentials; 正常登录=200; approved_at回拨25h后orders=401(token TTL 24h) 注:时间回拨模拟,非真等24h |
| T394 | KDS连续错误限流(同IP+工号5次/5min) | ✅ | 5次错PIN=401,401,401,401,401; 第6次正确PIN=429/rate_limited(限流期内正确也拒) |
| T395 | KDS登录授权(请求签名+nonce防重放) | ✅ | 签名请求=200; 同nonce重放=401; 无签名=401; 仅Bearer明文token=401(token不上网) |
| T396 | 登录授权撤销(reject设备) | ✅ | 撤销前=200; reject={"ok":true,"device_id":"KDS-6","status":"rejected"}; 撤销后token=401; 被拒设备再PIN登录=403/device_rejected |
| T397 | PIN登录(挑战-应答/明文密码拒/工号不存在同形) | ✅ | 明文password=400/challenge_required; 不存在工号=401/bad_credentials(与错PIN同为bad_credentials,不漏工号存在性) |
| T398 | PIN修改(旧PIN失效/新PIN可用/旧token) | ❌ | 改PIN后旧PIN登录=401; 新PIN登录=200; 改PIN前已签发token访问orders=200 ←旧token未吊销,改密不踢已登录设备(最长24h) |
| T399 | PIN清除(踢已登录/不能登录/重设可再登录) | ✅ | 清PIN推送后日志:吊销已登录token 3台; 已登录token=401; 清后登录=401; 重设PIN同设备再登录=200(未被rejected锁死) |
| T400 | 新单显示(桌号/菜品/数量/备注/档口) | ✅ | orders=tbl-A1,tbl-A2; A2 items=地三鲜x1@热菜/pending;酸梅汤x1@吧台/pending 备注=少油 |
| T401 | 制作状态-开始(cooking+事件回写收银) | ✅ | item-status=200; KDS读回i1=cooking; pollEvents=["item-status:i1:cooking:E1"] |
| T402 | 制作状态-完成(done→served/POS旧快照不回退) | ✅ | done=200 served=200; POS以pending旧快照重推后i1=served(rank保护) |
| T403 | 退菜同步(returned事件+POS删行减量) | ✅ | returned=200 事件=returned; POS删i2/米饭2→1后KDS items=i1x1/served;i3x1/pending |
| T404 | 改菜同步(改名/备注/价,已上菜状态不回退) | ✅ | i3=糙米饭/软一点/¥5; i1仍=served |
| T405 | 加菜同步(新菜pending/旧菜状态保留) | ✅ | A1 items=i1/served;i3/pending;i4/pending |
| T406 | 催菜同步(urge_count/徽标/事件/重推不消失) | ✅ | urge=200; urge_count=1 items data.urged=true,true; 事件=urge:1 |
| T407 | 重复事件(同状态重复提交幂等) | ❌ | 同菜cooking连提2次(不同nonce)→事件2条; 无客户端事件幂等键,收银靠状态应用幂等兜底,事件表重复增长 |
| T408 | 乱序事件(done→cooking/served→pending回退) | ❌ | done后提cooking=200 读回i4=cooking; served后提pending=200 读回i1=pending; KDS直写无rank守卫(仅POS快照有) |
| T409 | 丢失事件(收银离线积压30条后补取) | ✅ | 离线积压urge×30→poll取回30条 id唯一30 id区间13..42; 未读事件prune永不删(代码口径) |
| T410 | 断网重连(主机停服重启/同库恢复) | ✅ | 停服请求错误=ECONNREFUSED; 重启ping=200 store=测试店G13; 旧token仍可用=200 单数=3; 未读urge事件保留=1条 |
| T411 | 多KDS(双屏互见/同菜并发) | ⚠️ | 凉菜屏改j1=cooking,热菜屏读回=cooking; 同菜j2并发cooking/done均200,最终=done(后写赢,无冲突提示/无版本校验) |
| T412 | 区域/档口隔离(热菜屏vs凉菜屏) | ❌ | 热菜屏见档口=热菜/吧台; 凉菜屏见档口=热菜/吧台(服务端不按station过滤,全单全菜下发); 凉菜屏改热菜i4=200成功; 隔离只靠KDS客户端自过滤(客户端不在本源码,待实机) |
| T413 | 撤销后再连(approve+重新PIN登录) | ✅ | approve={"ok":true,"device_id":"KDS-6","status":"approved"}; 旧token仍=401(不复活); 重新PIN登录=200 新token orders=200 |
| T414 | 非法状态/非法请求(白名单/未知菜/跨角色) | ✅ | 非法status=400/bad_status; 未知菜=404; 未知单催菜=404; 缺字段=400; 服务员token进KDS=401; KDS token进服务员=401; GET item-status=405 |
| T415 | 历史查询(已结单可见性/保留期) | ⚠️ | 结账后orders含C1=false; GET /kds/history=404(无历史查询接口); 库行保留status=checked_out,checked_out回拨31天prune后行数=0(30天自动删) |
| T416 | 事件增长(250条积压/分页取/清理) | ✅ | 250次urge HTTP耗时10393ms; poll每批200共取250条; 事件表总行=317; 已读回拨8天prune删=317条,未读3条保留取回=3 |
| T417 | 账单一致(KDS划菜不改金额/POS重推后对账) | ✅ | A1 total=59 明细Σ=59 (锅包肉¥38x1/served;糙米饭¥5x1/pending;加:蒜蓉油麦菜¥16x1/served); KDS只改status不碰price/qty/total |
| T418 | KDS时钟偏差(签名时间窗±10min) | ✅ | 慢9min=200; 慢11min=401; 快11min=401; 偏差>10min整屏401且无校时提示接口 |
| T419 | 并发划菜(20菜同时cooking) | ✅ | 20并发全200=true 耗时1396ms 事件20条 id唯一20 |
| T420 | 大单负载(100单×10菜推送/拉取) | ✅ | setState 103单/1025菜 ok=true 耗时17ms; GET orders=103单 响应142KB 耗时100ms; 无分页,整包下发 |
