# 点食成金 模块11打印 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；桌台默认黑色毛玻璃商家可调、只桌台毛玻璃，其余按键普通玻璃感/立体感，背景浅色。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、深灰 #34383E），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉（学生专区不需要）；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- **FT10实收底栏定版（罗夏2027-01-02拍板）**：顶栏不放交班（办会员保留），交班只在底部实收底栏右端；底栏深灰条高92、今日实收金额44大字，九业态显示项：中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单/待自提4单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则8图底栏用中餐口径。业态切换退登录界面选择，顶栏不展示全业态导航。内容区底部留白108px，底栏不遮挡内容，150%主按钮吸底于底栏上方。
- **KPI单量与FT10底栏一致**：快餐214单（取餐号至214、今日打印428张）、咖啡176单（取餐码至A176、今日打印352张）、烘焙158单（今日打印158张）、零售342单（今日打印342张）、奶茶286杯（取茶号至286、今日打印572张）、中餐128单（今日打印256张）、棋牌86台次（172张）、火锅98桌（294张）、自助286人（286张）。
- **敏感审批定版**：保存模板/保存路由/补打上一单/导出日志，员工申请、店长审批（申请人收银员小李、审批人王店长、授权码、批准/驳回、驳回原因必填回申请人、审批时间批准驳回都记、审计记录写打印日志不可删）；无权限拦截：员工不能直接保存模板/保存路由/补打/导出，未审批前不生效不出单；待审批最终执行按钮禁用灰态「待店长批准后执行 · …」（disabled，未批准不可点；导出为「导出日志 · 待店长批准」禁用），批准/驳回可用。测试打印预览/查看队列/查询日志/设备设置为日常执行，异常转店长。
- 数量口径：九业态已开启+待接通=5组；今日打印中餐256=128+128、棋牌172=86+86、快餐428=214+214、奶茶572=286+286、咖啡352=176+176、火锅294=98+196；队列排队2+失败1=3个；模板应付¥474.00；真到纸0张。图内金额为演示数据，价格默认0/未设置、商家填不预填，押金单独核算不计收入。
- **未接通如实标**：真打印/真秤/杯贴机/价签条码机/平台面单未接通，标待接通/未接通，不冒充已出纸/已打印/打印成功；成功须真实设备返回，未知先查原任务不直接重打，补打关联原任务标补打字样。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项真机验。
- 代码将来严格按 GPT 要求写、不得巨型代码（每文件≤500行，build.py 305行）；操作教程最后同步。

## GPT阻断修订（2027-01-02）
- GPT阻断修订(2027-01-02):九业态打印主面「补打上一单」按钮改「申请补打上一单」，点击只提交店长审批、不直接补打不出单；批准后才执行补打(关联原任务标补打字样)，驳回回申请人。27图重出(按钮在150%底部图可见，1024/150%首屏按钮在折叠下方像素未变)，规则页待审批禁用不变。build.py 305行。

## 说明
- 源包：`workspace/proactivity/module11-final-gaps-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包 shots/35图与源包逐个 cmp 一致，REPORT/CHECKLIST 与源包同步，audit.json 原样复制。
- INDEX.md 为35图逐张编号表，规则8图编号已逐张亲眼核对图内文字，九业态27图按目录归属登记。
- SHA256SUMS.txt 覆盖本包全部文件（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图，共40项），清单自身不计入自身哈希。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 823250 | 9310b92a71bdc1969ff94f4822302042351e2642ff2a7b5aea0fd7d0de5865bb |
| 2 | shots/zhongcan-150.png | 359233 | 5ab1498d66ab2f00449521399c0aab591aecda917c69de463a86b85a4b72cf4b |
| 3 | shots/zhongcan-150-bottom.png | 269505 | 0d6590297bbe50d161776f5242ebb1114e19cfefe3f2d2d85e29745f77b81fa2 |
| 4 | shots/qipai-1024-native.png | 915970 | 6047a3a8b1207f9ea36e5c1ede4336a8bcbf6557a20ed98fd162184a30577329 |
| 5 | shots/qipai-150.png | 414199 | 0b29d1d10ca7410ddbee165d8adb409157255b3d49d16e200085d0c63aa3914a |
| 6 | shots/qipai-150-bottom.png | 335011 | 4afbd63097740e97eb69d82103ad88377f42374e8e6df8dfdcd258c2281c1efb |
| 7 | shots/fast-1024-native.png | 820279 | 9d354b514811b9fab0d9b272a125f494a5d9627d081607f65e7b14e1c05111ab |
| 8 | shots/fast-150.png | 356835 | 91e56325cf62464f1cad49d59e539065f8a5ce7d327360eb67703bd5af0e6c0a |
| 9 | shots/fast-150-bottom.png | 256567 | ce8866784675d67530a14990f6ab1f2ad34b5ca6d5bc9125d16bb281e1625eb8 |
| 10 | shots/tea-1024-native.png | 780984 | 17f432208656d7bb8d6cdd8f2a8f3b920dda66aaae3a7b4920067af938e0fbfb |
| 11 | shots/tea-150.png | 338351 | 9b5ad7b1a4f459f1500326abc1921aba2809ac1632212f54ada76d9657b7285c |
| 12 | shots/tea-150-bottom.png | 226669 | fbbec947fbb33d27c574bc246e10d472190bf25ea019bc7027d640f089c821f2 |
| 13 | shots/coffee-1024-native.png | 866177 | ce5da6696ba5159a36f3e01ddf556640104f0cac1411d6d4338eff7d9dd0fe95 |
| 14 | shots/coffee-150.png | 388215 | 64f944083b64493c0d95032b28381229ec4cdf62cd2565fb83da346d5cc13bde |
| 15 | shots/coffee-150-bottom.png | 290429 | 201ea384140a6f201f83fc47ffe9e61fd441004d53c1e5c6148ea86ff1310ac2 |
| 16 | shots/bakery-1024-native.png | 866069 | 7532d5971b6e9daff8ee2a689cee1abf3eb91811f648da50cf3416bf07ba3ed2 |
| 17 | shots/bakery-150.png | 398937 | 6f6d9460c74849d9558c867677210cc6726528f7241e4b7ff5d06c3b4da4bb65 |
| 18 | shots/bakery-150-bottom.png | 295807 | b0b74f8ccee027afd32d5ace3ce3f882b6ec9f142c703ac9bc749f930ebfdd91 |
| 19 | shots/retail-1024-native.png | 874224 | 7c925312beb31e2e175921800f9b2a4f452c4201612204b15b637ba4439b4828 |
| 20 | shots/retail-150.png | 392280 | e0b2b5a1e227d83153e0b5fb56b86a222ba82ff4c6cf4ac398cced9263398a92 |
| 21 | shots/retail-150-bottom.png | 292047 | 107548417e82eea64470ed5fa2004f49c1f44350656865f0972678ef53f8be31 |
| 22 | shots/hotpot-1024-native.png | 850390 | b832150cc3e307aac31a96bac8d08a133a6a789a0595e229dfb22ca5110c5d56 |
| 23 | shots/hotpot-150.png | 384191 | 3e67e0f0c5a019f804b3bdc316d8b16c40af7927655ef53871ad9b0b894a44ea |
| 24 | shots/hotpot-150-bottom.png | 279648 | f9a007bfc2d174d21f6879c1a2d34d42dd303a23bd3893e906d7c57d72b71885 |
| 25 | shots/buffet-1024-native.png | 882054 | a32f8d95994891de1fbb9383d9e88be443e373847c39bf6c5398129b217e10c8 |
| 26 | shots/buffet-150.png | 406312 | 979c5bcf6987ee8cf602b8819ed9d1774120ee6edb7ee85a00d0bbf2fe1c2740 |
| 27 | shots/buffet-150-bottom.png | 308261 | c4d8c766bb393ec1fc9a1e6b42e7297aa2fc6d363daaf4d790438cd6806c79cc |
| 28 | shots/rule-printer.png | 637459 | dcb822466f218db171ee8abdc918beea589a3c02fdd7acd70da94e3b998607dc |
| 29 | shots/rule-task.png | 642261 | 35dc180ef8679765dfd8875216561ae4d0a72d1e4eaf82e2575f6b431b1fdee9 |
| 30 | shots/rule-template.png | 696115 | ffacb05b3b4429613298a05775ffdebd99a3a1fcff658167e50f6db70aa9e5a5 |
| 31 | shots/rule-kitchen-route.png | 671033 | f5d41e0bae9bf8f0cc452aa055f2899b42c6a8ad3e67c090f818d4f085ed43bf |
| 32 | shots/rule-fail-reprint.png | 691985 | f10360f40244700515e8f8c922d4047dd3fba12d53dd11ef3761533d01fac57c |
| 33 | shots/rule-log.png | 672604 | c8b8a362adc6ad84367885830fce25387b806e68aeb0108260a5ae77c8c9231b |
| 34 | shots/rule-device-types.png | 656296 | 73a3f902b5c257dc89db2e124a1808c89e210f051bbc5e62c2c74d112b185086 |
| 35 | shots/rule-not-connected.png | 637384 | 54b7b7e8e4ac9a84b8b2c6a7f080477284c42623c8b7022eff5772f1543bebc5 |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
