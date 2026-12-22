# V06 IPC 契约证据报告

- 基准：8e831bf9387c0915377b1dc1798beefd52ab0761（V05 证据 HEAD，sparse clone 直接 checkout，HEAD 一致）
- 仓：wjf981981-ops/dianshichengjin-downloads，split-gpt-source/app
- 静态对照（原版 vpack21 vs 深拆）：main 注册 90=90、preload 引用 106=106、并集 96 通道，见 ipc-map.csv
- 本扩展：逐通道参数/返回值/权限/调用方 + 伪造 sender + 升级降级迁移，实际运行探针
- 结论：NO-GO 维持。证据一致性 gate 通过不等于 IPC 安全；13 FAIL 未修、15 BLOCKED 未真机，不打包不部署

## 逐通道契约（ipc-inventory.csv，96 行）

- 入站 90（handle 75 + on 15），主进程推送 6（device-data/dianbao-order/mm-changed/quit-request/remote-emergency/update-status）
- 每行：handler 文件:行、参数名、权限类、preload 桥/方法/模式/校验提示、渲染层调用方文件、返回形态提示
- 权限：管理员（已验真）40、sender-only（未登录可调）46、session-self 3、钱箱结账门禁 1
- preload：18 桥 112 方法，无通用 invoke/send 透传；无桥通道仅 dscj-print-agent-token-rotate（渲染层不可达）
- 渲染层无直接 ipcRenderer/require('electron')；零调用方 27 通道（SUMMARY.json 列明，渲染树扫描口径，主进程注入调用不计）
- 条件注册：7 设备通道仅单实例锁+设备层可用时注册；第二实例进程实测 83 通道
- 返回契约不一致：print-raw/print-driver/print-test/drawer 等 handler 抛错（invoke reject），其余多为 {ok:false,error} 信封，逐项见 ipc-results.csv

## 运行时探针（probe-ipc.cjs，原始日志 logs/probe.log）

mock Electron + 真主进程/preload/数据库代码，node:sqlite 适配 better-sqlite3，
global fetch 离线桩，临时目录真 SQLite。563 项：535 PASS / 13 FAIL / 15 BLOCKED；
preload 校验套件 13/13 PASS。

- 伪造 sender 矩阵 360/360 拦截：90 通道 × 非窗口 sender / 远程 frame / file 其他页 / null sender，handler 未执行、副作用计数 0
- 管理员通道未登录 40/40 拦截；钱箱未登录拦截；data-path-choose 配置异常恢复例外实测
- 会话：管理员自报拒绝、错密拒绝、正确登录发令牌、降级清验真+令牌、旧令牌重升拒绝、锁屏清会话、12h 过期清会话、重启令牌恢复、5 次错密锁定，均 PASS
- 未登录/管理员逐通道 benign/非法参数实测返回，见 ipc-results.csv

## FAIL（13，未修）

1. sender 校验正则 /index\.html/ 未锚定：任意路径 index.html、index.html.evil、index.html 路径段、子 frame（父远程）、senderFrame 缺失走 getURL 回退，均放行（V06-364~368）
2. INDEX.HTML 大写被拒（V06-370，影响低，loadFile 小写）
3. 未登录支付签名/验签 oracle：secret 配置后任何主窗口脚本可得有效 MD5 签名（V06-489/490）
4. 未登录 remember-get 返回记住的密码明文（V06-492，登录前自动填充设计面）
5. 未登录 db-load 下发 passHash（V06-494，代码注释自认残余风险；pay secret 已哨兵脱敏 PASS）
6. 钱箱门禁认自报：收银角色自报、服务员+自报 checkout 标志均过门禁（V06-495/496）
7. schema 降级错误被吞：v3 库被 v2 代码打开，createDb/info 报 ok:true，save 报 cryptic undefined-get，schema_too_new 未上浮（V06-552；写拒绝、meta 未动 PASS）

## 升级/降级/迁移

- cmpVer 升/降/等/短版本 PASS；降级清单 hasUpdate=false
- schema v1→v2 开库：版本戳 2、phone_rev 等补列、旧行保留 PASS
- payload _schemaVersion=3 保存拒绝 schema_too_new，=1 落库盖戳 2 PASS
- 版本变化迁移前备份：升级与降级均生成 DSCJENC1 加密「恢复前-*.db」+ sha256 sidecar，同版本不生成 PASS
- 数据目录迁移复制：冲突不覆盖且整批不动、相同跳过、新文件复制+哈希验、断链报错不静默 PASS
- 会话升降级见上；通道集 hot-update 与深拆一致（静态对照）

## BLOCKED（15）

真实硬件/网络/Windows 有效路径：设备连接、打印机状态/打印/测试、支付 https、LLM、升级应用/桥接待更新路径、真截屏、SendInput 控制、驱动/软件安装；真实 Velopack 安装包升级降级、旧渲染层↔新主进程实机兼容。headless 不假报。

## 复跑

```
git clone --filter=blob:none --sparse https://github.com/wjf981981-ops/dianshichengjin-downloads.git
git sparse-checkout set split-gpt-source hot-update-v3
git checkout 8e831bf9387c0915377b1dc1798beefd52ab0761
node split-gpt-source/v06-closure-evidence/probe-ipc.cjs --clone . --out probe-results.json
python3 split-gpt-source/v06-closure-evidence/gate-v06.py --clone .
python3 split-gpt-source/v06-closure-evidence/neg-test.py --clone .
python3 split-gpt-source/v06-closure-evidence/verify-hashes.py
```

## GPT缺口修复（send/on完整 · preload重复 · IPC遗漏负测）
- gate 21→32：main/preload Counter精确（handle75/on15；invoke80/send11/sendSync8/on7）、send/sendSync→on完整、invoke→handle（原+拆）、preload重复多重集精确（11通道×2登记）、push 6通道与preload on双向配对、动态通道名0；遗漏时gate优雅FAIL不崩溃
- 负测 11→18：新增clone篡改7案 omit-main-on/omit-main-handle/omit-preload-send/omit-preload-invoke/omit-preload-on/dup-preload-ref/dup-main-reg，全部被gate拒绝（原始日志logs/neg.log逐案gate_fails）
- 结果 gate 32/32、neg 18/18；IPC findings 13 FAIL/15 BLOCKED不变，NO-GO维持


## 13 FAIL 修复（2026-12-22）
- sender 钉死本机 index.html 主框架（任意路径/后缀/子框架/缺 frame 拒，大写放行）
- pay-sign/verify、钱箱须主进程验真会话，自报角色/结账标志拒；职务预览降级清验真
- remember-get 未登录只回商户/账号，密码不下发
- db-load passHash 全哨兵，登录改主进程验真
- schema 降级 createDb 直接回 schema_too_new
- 探针 548 PASS / 0 FAIL / 15 BLOCKED；audit189 db 67/67、main 73/74（flushSaveDone 时序旧项）
- 正式版 main.js/index.html 与拆分版同步修，未打包，NO-GO 维持
