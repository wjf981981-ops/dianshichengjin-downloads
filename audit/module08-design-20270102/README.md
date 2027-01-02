# 点食成金 模块08营销活动 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；营销页无桌台不用毛玻璃，其余按键普通玻璃感/立体感。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、深灰 #34383E），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉（学生专区不需要）；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- **FT10实收底栏定版（罗夏2027-01-02拍板）**：顶栏不放交班（办会员保留），交班只在底部实收底栏右端；底栏深灰条高92、今日实收金额44大字，九业态显示项：中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单/待自提4单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则8图底栏用中餐口径。业态切换退登录界面选择，顶栏不展示全业态导航。内容区底部留白108px，底栏不遮挡内容、无半截行。
- **KPI单量与FT10底栏一致**：快餐214单、咖啡176单、烘焙158单、零售342单、奶茶286杯、中餐128单、棋牌86台次、火锅98桌、自助286人。
- **涉钱审批定版**：审核发布/暂停撤销/适用范围变更/退款冲销/导出统计，员工申请、店长审批（申请人收银员小李、审批人王店长、授权码、批准/驳回、驳回原因必填回申请人、审批时间批准驳回都记、审计记录写日志不可删）；无权限拦截：员工不能直接发布/撤销/改范围/冲销/导出，未审批前不生效；待审批最终执行按钮禁用灰态「待店长批准后执行 · …」（disabled，未批准不可点；导出为「导出统计 · 待店长批准」禁用），批准/驳回可用。新建活动为申请态（保存待审核、不自动发布）；叠加确认/核销为收银员日常执行，逐项/逐张留痕，异常（不可叠加/已核销/过期）阻断转店长。
- 金额口径：应收−优惠=实收（叠加示例230−30=200）；今日核销张数/优惠额逐业态分项合计对平（中餐42张/¥1,260等，见INDEX计数核对）；发放−已核销=剩余；退款冲销后优惠¥0，未过期券恢复、已过期不恢复。图内金额为演示数据，活动门槛/优惠商家填不预填、价格默认0/未设置。
- 团购平台/小程序发券真通道未接通，如实标注不可选、不冒充平台已核销/到账/已发放；本地输码核销逐张留痕防重复。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项真机验。
- 代码将来严格按 GPT 要求写、不得巨型代码（每文件≤500行，build.py 304行）；操作教程最后同步。

## 说明
- 源包：`workspace/proactivity/module08-final-gaps-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包 shots/35图与源包逐个 cmp 一致，REPORT/CHECKLIST 原文加送审前补缺说明，audit.json 原样复制。
- INDEX.md 为35图逐张编号表，规则8图编号已逐张亲眼核对图内文字，九业态27图按目录归属登记。
- SHA256SUMS.txt 覆盖本包全部文件（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图，共40项），清单自身不计入自身哈希。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 805264 | 24c6b9e61d24aa090dfd10a2cb6868fac2a7c010c495d39996d908e722494f44 |
| 2 | shots/zhongcan-150.png | 359648 | b0200c0df3d1213ea9eeb001ff64be5e33a6a56d891b1af494618a9a698e93a2 |
| 3 | shots/zhongcan-150-bottom.png | 276413 | 93a03e0c6319146df0e0c9f58e43fabe7e1031535a1efaaf17f5d0bdd386667a |
| 4 | shots/qipai-1024-native.png | 909212 | 1d87025bea8daafed790ed4957e7c248e783ced889beffeb05dff1fb1edfcd68 |
| 5 | shots/qipai-150.png | 417117 | 2441d1f2fd1a4aeac696c099b80e4721deda0f0f8f9efb70f08975640ce6f7fb |
| 6 | shots/qipai-150-bottom.png | 339924 | 04ca627bbf76eab600cbc2fcc3bae2cde85d8f8f6425ac788aff79f2db47f4c7 |
| 7 | shots/fast-1024-native.png | 813433 | f23766e0336341ee04be092b485b7313b1dad8364b5f70f88c3f4cdd21e8ab60 |
| 8 | shots/fast-150.png | 357594 | b3e348dc700e454098a545106e4adbaf8f9de2a89ee8bb1c8d9f2edc6fc81a08 |
| 9 | shots/fast-150-bottom.png | 265142 | 7802513ff71636b6077775eb5d3a7c8f151b4663d9a43175bd13fd67316b5f5c |
| 10 | shots/tea-1024-native.png | 758367 | 2d611b915315b17ded5ff936e1dde993b5477c27a6ded32d11b08f8bb5ec1a09 |
| 11 | shots/tea-150.png | 338194 | 43ce4f921326e08d81069f1b1a521f1603af3d7dcd1a811a2e360a03b6f8b205 |
| 12 | shots/tea-150-bottom.png | 236892 | 851147d51b13f8a7ef755c40c14bc3a8b6325aca246d7d9ed925efec8a1dda42 |
| 13 | shots/coffee-1024-native.png | 844553 | 7f83b9376cb0c3659cf79a8b7a3f35c49cb3a25424296122ec020942d7806954 |
| 14 | shots/coffee-150.png | 380493 | ece6af5c6ea6d847814cd60a502e00f70ac917ab054cf536029c3623d1cb3d70 |
| 15 | shots/coffee-150-bottom.png | 297600 | 1ccd3ecfb990c47cae63d915b73f0327ef6e10cf8c8ee1e296af8047fe93441e |
| 16 | shots/bakery-1024-native.png | 849915 | 86cc202aa191dac4463c3c7e2771f4618f7f3f5bca39878f9c91a10c5c4ca79e |
| 17 | shots/bakery-150.png | 397556 | c4407530b15a16f665f10d973f9816a61a62547358cfc4ed542fe431a656170a |
| 18 | shots/bakery-150-bottom.png | 303638 | 1df480cd6b6aa9c4e3ec50ac7c49a5537b25db2cb928e2404044952f2bafdc4c |
| 19 | shots/retail-1024-native.png | 859521 | b7ce0387276053d9ab426753eb0f7d4192cfaa9cd83debfdffedf781122bafbe |
| 20 | shots/retail-150.png | 391903 | 74d0f194c5035f0a18b40816223bfa258e09125b77e283a5e6642e387484cdaa |
| 21 | shots/retail-150-bottom.png | 301172 | 1511f80ef22d717180b3e1d3f341a64e609c5db7c3a8c4c0e8db0aaee559b1e5 |
| 22 | shots/hotpot-1024-native.png | 836221 | 93b074caabbff814ca6f5f9e58cc3f13a42fc8ec55f4f09d57af75957bb56dd5 |
| 23 | shots/hotpot-150.png | 386047 | 2aa6b4706080f5be2607765c6b4d472693adaa2664932ca161556c9b7a4dee25 |
| 24 | shots/hotpot-150-bottom.png | 288141 | 16e320c815ea99d8cef17931f308a23e87dc20f0d80ab86a925eaf9858d59c2d |
| 25 | shots/buffet-1024-native.png | 866131 | aaa071c1b0dc117db37f0ed0aaf902cad2255e192e5d0f43cd58543c7afc4b80 |
| 26 | shots/buffet-150.png | 408759 | 163a338031d30faf61e4d998fbf98f29c484741d99af969acddf69a5e59c25c6 |
| 27 | shots/buffet-150-bottom.png | 314881 | 2449605d00173a280ad093d3516ef3eada10c311390cb23ae6252b2860afd16e |
| 28 | shots/rule-create.png | 675761 | 3123397e341a74f1f6eca63a5e03ce63cab71b7850c7c7b7925886b4d2dac879 |
| 29 | shots/rule-review-publish.png | 668713 | aed52f4a07f91c8ea92c2c1cbaecca939d0ed58c032f34b148f7b131b632076a |
| 30 | shots/rule-pause-expire.png | 703585 | 41ea2c987f7b3c3ec44666ae121e8d2f5145d2409e349551d7312e1a238d0385 |
| 31 | shots/rule-scope.png | 676080 | bed9fe5090b641ed01758fe5c5e410ffabe7a9316d69e26f1ed5fce2df2c6939 |
| 32 | shots/rule-stacking.png | 637808 | 2ddc709da528cc5bab357b6f4c7e589a0bd7a396d13720cd9f2f21112bf58df7 |
| 33 | shots/rule-redeem.png | 652685 | f8b1c0ed8c1b1cc05747d433fdff3d1fef3dca7a5a414bde1aa0ec7865800bce |
| 34 | shots/rule-refund-reversal.png | 676502 | c5a1f480b602aad4bb3f6c4386420ac8ffa5fa33d15e0f7188107346185ba17c |
| 35 | shots/rule-stats-groupbuy.png | 700541 | 6b1c14ab8eadf8c07c643e1344e42376c7b7481cb186a2e36e4e0cadc2d9e9cd |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
