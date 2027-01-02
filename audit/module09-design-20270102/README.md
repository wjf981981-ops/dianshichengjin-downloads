# 点食成金 模块09小程序 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；小程序页无桌台不用毛玻璃，其余按键普通玻璃感/立体感。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、深灰 #34383E），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉（学生专区不需要）；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- **FT10实收底栏定版（罗夏2027-01-02拍板）**：顶栏不放交班（办会员保留），交班只在底部实收底栏右端；底栏深灰条高92、今日实收金额44大字，九业态显示项：中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单/待自提4单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则8图底栏用中餐口径。业态切换退登录界面选择，顶栏不展示全业态导航。内容区底部留白108px，底栏不遮挡内容，150%主按钮吸底于底栏上方。
- **KPI单量与FT10底栏一致**：快餐214单、咖啡176单、烘焙158单、零售342单、奶茶286杯、中餐128单、棋牌86台次、火锅98桌、自助286人。
- **涉钱审批定版**：商品同步上架/发布配置/保存支付配置/确认退款/导出对账，员工申请、店长审批（申请人收银员小李、审批人王店长、授权码、批准/驳回、驳回原因必填回申请人、审批时间批准驳回都记、审计记录写日志不可删）；无权限拦截：员工不能直接同步上架/发布/保存支付配置/退款/导出，未审批前不生效；待审批最终执行按钮禁用灰态「待店长批准后执行 · …」（disabled，未批准不可点；导出为「导出对账 · 待店长批准」禁用），批准/驳回可用。保存草稿/查看待同步/接单/对账明细为日常执行，异常转店长。
- 金额口径：九业态小程序订单/收入/扫码明细合计对平（见INDEX计数核对）；商品172+14=186种、订单46+18+6+9=79单、桌码12+6=18张、对账7,578−98=¥7,480。图内金额为演示数据，价格默认0/未设置、商家填不预填。
- **未接通如实标**：微信小程序真通道/真支付/真打印/云同步未接通，主面入口标「未接通·演示」、收入标演示真到账¥0、占位码不是真码、打印只预览，不冒充已连接/已收款/已核销/已下单/同步成功；支付未知先查原交易不得重收，退款≤原付累计。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项真机验。
- 代码将来严格按 GPT 要求写、不得巨型代码（每文件≤500行，build.py 317行）；操作教程最后同步。

## 说明
- 源包：`workspace/proactivity/module09-final-gaps-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包 shots/35图与源包逐个 cmp 一致，REPORT 原文加送审前补缺说明，CHECKLIST 按编号表重写，audit.json 原样复制。
- INDEX.md 为35图逐张编号表，规则8图编号已逐张亲眼核对图内文字，九业态27图按目录归属登记。
- SHA256SUMS.txt 覆盖本包全部文件（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图，共40项），清单自身不计入自身哈希。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 714284 | b71bcf79e7185dfad37dda2879b919d3170cdd0cd4e62730c84ec0759d034569 |
| 2 | shots/zhongcan-150.png | 366549 | b9f027d7ccb8d8bf655b06dc0b6330bb9f9fabef5f94a8a41a8ee39d690ee2c0 |
| 3 | shots/zhongcan-150-bottom.png | 270348 | 2f691b33ab74365004ba1436bf4471ca65d07fcb82d770692b33192e9e48a102 |
| 4 | shots/qipai-1024-native.png | 817418 | 00fe974edff2c26decc642d80de85efa98a7ccfec86f2c6ba5090f567194dd84 |
| 5 | shots/qipai-150.png | 425645 | a12a9cacad98692b503fdef0fdedd4819b67f40dab9c5a558938c59fa8a60d8d |
| 6 | shots/qipai-150-bottom.png | 333883 | b4718f0a16852adc7bfae5ba93c79d8b430fd31e896e8a53daa4814fbc354dde |
| 7 | shots/fast-1024-native.png | 716921 | 1a5b77dc52eca0cf55e59bef4fdf9593cf704dca76b68c8846d3e72b916589b2 |
| 8 | shots/fast-150.png | 366619 | 17946c7933bcb6605e4cbd044a0a0b82d6799e290e83bcf36607f7aabd020b70 |
| 9 | shots/fast-150-bottom.png | 259876 | 0454b8ae1ec8f7c471dee17510d6d58a990c7ab4914d3a9dbc045fefbe424b30 |
| 10 | shots/tea-1024-native.png | 682518 | 8884db4a2d45192e6226ae04786f17c2bba7d9dcd38a623f7019d7ec4bf4f6b2 |
| 11 | shots/tea-150.png | 346825 | c24153ee2992d1a17fda2ce9679ba0af32baea0e4b733c739b74cedf06c97e17 |
| 12 | shots/tea-150-bottom.png | 231805 | fba0b25c0458f4f2925b6f4cef37fee49adc4c9e7e56bb5974e10439d8c7c242 |
| 13 | shots/coffee-1024-native.png | 754689 | d262a10103a9c7607c971d0f5340d5ad29868a3e960595f64fc8408fd87d3c0c |
| 14 | shots/coffee-150.png | 394495 | d405a2e06c81784fb72e529c35ef05da24527154ea16cf3a62f7ad710045327b |
| 15 | shots/coffee-150-bottom.png | 293149 | 21ee78114ddc6bde9ad991b153238bd707582a0aa76786dbd2c911c3021cb95b |
| 16 | shots/bakery-1024-native.png | 765636 | 83672b982a17fcf5cdce92b04da163ec3fb0ff44fafae89be96bfdde09b0b6e9 |
| 17 | shots/bakery-150.png | 408337 | 1278329a578742f0638be12c594753255cd267fb9c135b6ea9685efc11e2e27e |
| 18 | shots/bakery-150-bottom.png | 297332 | b4427a4a4def13fef21013c6977d31c6650787b19af5645ee9285d74897eda9f |
| 19 | shots/retail-1024-native.png | 767764 | 5d46e3a19fa4d6e569162f9f27aa5d196a52d94242e4204adcd835c24c9b1781 |
| 20 | shots/retail-150.png | 402024 | 099e0beaa0dd0fcd0d0a6c5170fda063e7cec9a1954c0e429f3c3cae4a59dd3f |
| 21 | shots/retail-150-bottom.png | 293654 | 18ec9c090fefbbfe50e5e21a6ecafdf229573ab021cd0fb7253c5aac281419fa |
| 22 | shots/hotpot-1024-native.png | 750780 | ceb07ce9741ae1fe74b948d2d843784d92230e3be55ad205b7033c42da349e44 |
| 23 | shots/hotpot-150.png | 393902 | c4793674f5e698b04f6911d4cd6011024e76bc39bc014cf39df0e1a099f13130 |
| 24 | shots/hotpot-150-bottom.png | 284427 | 9ba0e17d465d38cbd4eef5e7262d105768ab5e2995a7468b2506bb28c5e70912 |
| 25 | shots/buffet-1024-native.png | 804582 | 9e0ff822209d38e22bb79dd4bbb9c9a213335e3ac4d0d0258b934fb7ffca89e7 |
| 26 | shots/buffet-150.png | 419182 | db76e1db19d3fe48c42deed4346ba29b3734f8b084b2683e50125ca8609b6559 |
| 27 | shots/buffet-150-bottom.png | 310559 | 7af7db0063e733b4ad83c2ef23868226acc8ad3fc582664aaca520841a67152f |
| 28 | shots/rule-product-sync.png | 666253 | d62fb9b6e43c7ea5904feadd6a06e60bf8c7251c504e1f2c8af4ff6e3d2e5021 |
| 29 | shots/rule-orders.png | 624875 | 1aa7052c978180ccc6cd6ed602ca1c688f6ce2c8150747c0e80b4b3169ac84fd |
| 30 | shots/rule-config.png | 669304 | 82830b9437f359900e74102a5e1008fec3f03f5ff064254d32e34d2d8278f2fd |
| 31 | shots/rule-payment-config.png | 679162 | aeed600c9619bffe465069816ef74a53ca707abc0a61e87b5212b2463a2829e4 |
| 32 | shots/rule-not-open.png | 619024 | 564d56889a8deb25122cb16aac56dbdf481915a3c84b958091f4f848b4412d68 |
| 33 | shots/rule-table-code.png | 603115 | a04395bd341535a474711e8b44a7173aa0e0b7804c2de4b48ba5164fda0ad1b7 |
| 34 | shots/rule-member-refund.png | 684096 | 80628bd75d218c5bb5ccdb25062356e53340b5a7ebe2b9f131c9b88d43b553c5 |
| 35 | shots/rule-offline-reconcile.png | 680552 | 2bbcecca04aaa39eb7cd51fcf717353b2a649aad75826afdfbbc4c96d8cf3beb |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
