# 点食成金 模块06报表 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；报表页无桌台不用毛玻璃，其余按键普通玻璃感/立体感。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、深灰 #34383E），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- **FT10实收底栏定版（罗夏2027-01-02拍板）**：顶栏不放交班（办会员保留），交班只在底部实收底栏右端；底栏深灰条高92、今日实收金额44大字，九业态显示项：中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单/待自提4单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则8图底栏用中餐口径。业态切换退登录界面选择，顶栏不展示全业态导航。内容区底部留白108px，底栏不遮挡内容、无半截行。
- **涉钱调整/导出/口径变更店长审批定版**：支付差异调整/退款审核/挂账核销调整/免单优惠调整/报表口径变更/导出，员工申请、店长审批（申请人收银员小李、审批人王店长、授权码、批准/驳回、驳回原因必填回申请人、审批时间批准驳回都记、审计记录写日志不可删）；无权限拦截：员工不能直接改账/导出/改口径，未审批前不生效；六规则图最终执行按钮为禁用灰态「待店长批准后执行 · …」（disabled，未批准不可点），批准/驳回可用。筛选与商品下钻为只读，不设审批。
- 金额口径：实收=实际收到−已退款；应收−优惠=实收（中餐13,214−368=12,846）；收款构成合计=实收（6,420+3,186+2,140+1,100=12,846）；挂账未还¥1,260、会员储值负债、押金未退¥150单列不混实收/收入；客单价12,846÷128=¥100.36。图内金额为演示数据。
- 真支付对账/真打印未接通，如实标注、不冒充到账/已打印（微信/支付宝为本地记账口径，支付未知先查原交易不得重收）。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项真机验。
- 代码将来严格按 GPT 要求写、不得巨型代码（每文件≤500行，build.py 299行）；操作教程最后同步。

## 说明
- 源包：`workspace/proactivity/module06-final-gaps-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包 shots/35图与源包逐个 cmp 一致，REPORT/CHECKLIST 原文加送审前补缺说明，audit.json 原样复制。
- INDEX.md 为35图逐张编号表，规则8图编号已逐张亲眼核对图内文字，九业态27图按目录归属登记。
- SHA256SUMS.txt 覆盖本包全部文件（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图，共40项），清单自身不计入自身哈希。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 887002 | ae6d7159544565f3f8a388b1ddbccfcfab37a2e9a9cd69ec42b09e81e01bd0a9 |
| 2 | shots/zhongcan-150.png | 409441 | 99cd523135d883d92326d39f622c166cf4d61042bdd299c3ecc6d9e15ff2b0e0 |
| 3 | shots/zhongcan-150-bottom.png | 383653 | 46f35d5a5c0de3ac4b72e544a2992f0dd7c1fc9eb9ec2cd80250efcbe3c9ea10 |
| 4 | shots/qipai-1024-native.png | 982981 | bb6a3f85a487e9d1aeed56ac3e97da0ea8abe866c98ffa472a8238348d28e2d8 |
| 5 | shots/qipai-150.png | 466523 | b40cf3b97f4bf55186018de872b7b8b7c5f72b7b25a6c014954113f6793314f6 |
| 6 | shots/qipai-150-bottom.png | 431760 | 45d00f63116fdf6875feead1e3442ed6258e88fecfcc862094b3522a6c39c95c |
| 7 | shots/fast-1024-native.png | 878832 | 25490171312595df52f84bf733e61de23f9cdb137f925fcb411d5cdd2e1b7df4 |
| 8 | shots/fast-150.png | 403246 | 5d80204f1dd68c6da240cf759fcff00352e25790a9c582e36f8da11fd7ed25d8 |
| 9 | shots/fast-150-bottom.png | 380218 | b6c98e957bc30e2a33613d5980ad8af209a80e5413068225ff1512d9e680b9ae |
| 10 | shots/tea-1024-native.png | 852431 | f097bdc16651c58180d70d52ef01182c2e7a6d358d7907b7feea7bd32be29c48 |
| 11 | shots/tea-150.png | 380513 | 00273f15143a154cc4e5907cd79fa5107daafad7ed4b088c056573b4cb94a38e |
| 12 | shots/tea-150-bottom.png | 368707 | 69d7dd092e7f3dbf9797707249015cb04e7ea39159d7aef59e1d6ca796f6b6f6 |
| 13 | shots/coffee-1024-native.png | 921957 | bca2e721159f0df246ef8d14b8618e5b5fe5a07af0da59c00f9d092de9d5f371 |
| 14 | shots/coffee-150.png | 430883 | 00656649132810a8ea902543c5a8963037ad62bedfefd2b254ac440f1c0e1a6e |
| 15 | shots/coffee-150-bottom.png | 397109 | 090ad10fa61e2833689c4fc1de370f0a5ad61e00d1280c630a48106449384625 |
| 16 | shots/bakery-1024-native.png | 927549 | ba44afbec7ea19214a0ebb351761dd453bcce67abbc468c694529f0c176b5b7b |
| 17 | shots/bakery-150.png | 440602 | 12945e8e16f764c907bafc82bc38632940674f04c18d17a132a93344cb8584bf |
| 18 | shots/bakery-150-bottom.png | 396180 | 2063eea6d3a6ae1e619dacc50f7b231a68e7011ba71600598c2653b3b24f1fea |
| 19 | shots/retail-1024-native.png | 935048 | 30b3a0186640cb153358fd1da339f6ba348ce16f668ec227e369d28b24d95eb4 |
| 20 | shots/retail-150.png | 440333 | c943a55bb4ec471b873e7afb20ee9c7c5cf0a4424f8044ac6954acad27143e85 |
| 21 | shots/retail-150-bottom.png | 397209 | 8a244512c4c9e4f0273004e204f3e81aa983a5efd4b9aeeb1801b93db6a4b560 |
| 22 | shots/hotpot-1024-native.png | 918893 | 1816639c489a3d12934b21dabbbc392af9cc8d0f4c66c4b6d7a0ed38d5881b66 |
| 23 | shots/hotpot-150.png | 429735 | b20dd0d74278785ed682c7ea381d9e1b99e3f7023113a89d7d058b6af486e5b6 |
| 24 | shots/hotpot-150-bottom.png | 378526 | f13d76494eca33ac63e3b9c3f836923960d7873f31b392eeddb3b7e4d35292c5 |
| 25 | shots/buffet-1024-native.png | 962944 | 3286b6b9799aa0f047e57e3d1a2d9d848610f36e641c607681ae623f1835db99 |
| 26 | shots/buffet-150.png | 464945 | eefc2e595772c2323ae30b70236897e0abcfdf75bc8f944fb896c18f2146ffab |
| 27 | shots/buffet-150-bottom.png | 380086 | 7b1f299b477214d21d04cdcf057eccc9b618ec27fb9c491e27a1fb3d29229a06 |
| 28 | shots/rule-filter.png | 689905 | 2cc7678ddea09224cdec6c74f362203ab00286ad8801b9040a57361ca88a01e3 |
| 29 | shots/rule-payment.png | 693645 | 3b9428631cb5ce670083989d996409b9271ab027fd7164863ddefaf6055cf3df |
| 30 | shots/rule-refund.png | 698759 | 1d9a77417998425365c2af9bccaafeabefc54c20fa3aa31f1661f33cee3cf247 |
| 31 | shots/rule-discount.png | 669039 | ce627c01ff24bf53d188ad2b74df87e095cd42e789ba429921d3bc43a20f3764 |
| 32 | shots/rule-handover-export.png | 689688 | f67e4cc4b39bbe0595ca41780d1f4687399bcd29b70ac4d2d8632ab1e2aa1a85 |
| 33 | shots/rule-credit.png | 676108 | a31f61b676c15e3649cfb0470535f799abe7ddc0753b0a4ec84126822c3c5885 |
| 34 | shots/rule-revenue.png | 672891 | b42c9a99da95392ad284389425f7d302e71125d353fad6cd0588d505b3f796c9 |
| 35 | shots/rule-product.png | 647646 | 2bbad603ee8b85aaf87d65dcc6b52954366c1aa3d38b34b1877814dd8cc38183 |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
