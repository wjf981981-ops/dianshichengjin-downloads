# 点食成金 模块10店面设置 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。

## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进对应业态营业工作台（罗夏2027-01-02拍板）。
- 浅色苹果玻璃；桌台默认黑色毛玻璃商家可调、只桌台毛玻璃，其余按键普通玻璃感/立体感，背景浅色。
- **中餐高级灰是罗夏2027-01-01拍板覆盖旧绿基线**：中餐原绿基线（松柏绿 #178A4C 一系）已作废，本包中餐一律高级灰（主灰 #4B5057、深灰 #34383E），不得按绿基线验收或回退。
- 棋牌E浅灰蓝不动；奶茶樱花粉（学生专区不需要）；烘焙奶油白加棕；零售冰川蓝；自助雾青、不要绿色；品牌名前灰标记。
- **FT10实收底栏定版（罗夏2027-01-02拍板）**：顶栏不放交班（办会员保留），交班只在底部实收底栏右端；底栏深灰条高92、今日实收金额44大字，九业态显示项：中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单/待自提4单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则8图底栏用中餐口径。业态切换退登录界面选择，顶栏不展示全业态导航。内容区底部留白108px，底栏不遮挡内容，150%主按钮吸底于底栏上方。
- **KPI单量与FT10底栏一致**：快餐214单（取餐号至214）、咖啡176单（取餐码至A176）、烘焙158单、零售342单、奶茶286杯（取茶号至286）、中餐128单、棋牌86台次、火锅98桌、自助286人。
- **涉钱/敏感审批定版**：保存商品价格/保存权限/保存业务规则/恢复默认/导出设置，员工申请、店长审批（申请人收银员小李、审批人王店长、授权码、批准/驳回、驳回原因必填回申请人、审批时间批准驳回都记、审计记录写变更日志不可删）；无权限拦截：员工不能直接改价/改权限/改业务规则/恢复默认/导出，未审批前不生效；待审批最终执行按钮禁用灰态「待店长批准后执行 · …」（disabled，未批准不可点；恢复/导出为「… · 待店长批准」禁用，主面与资料页恢复默认同步禁用），批准/驳回可用。保存设置/保存桌台颜色/保存业态规则/查询日志为日常执行，异常转店长。
- 数量口径：九业态已开启+待完善=5组；桌台中餐14+4=18、棋牌6+12=18、火锅18+4=22、自助26+4=30；商品172+14=186种；角色5类、在职8停用1、今日日志12条（敏感3条）。图内金额为演示数据，价格默认0/未设置、商家填不预填，服务费/押金默认0、押金单独核算不计收入。
- **未接通如实标**：真灯/真秤/扫码枪/真打印/团购真通道/云同步未接通，标待完善/未接通，不冒充可用/已同步；总账号不进商家系统、管理员费率不对商家显示、会员导出不在商家端、导出设置不带会员数据。
- 无头设计稿出图，非真机通过；弹窗/空状态/异常/权限为 CHECKLIST 规格，实施后逐项真机验。
- 代码将来严格按 GPT 要求写、不得巨型代码（每文件≤500行，build.py 313行）；操作教程最后同步。

## 说明
- 源包：`workspace/proactivity/module10-final-gaps-20270102/`（35图+REPORT/CHECKLIST/audit.json）。本包 shots/35图与源包逐个 cmp 一致，REPORT 原文加送审前补缺说明，CHECKLIST 按编号表重写，audit.json 原样复制。
- INDEX.md 为35图逐张编号表，规则8图编号已逐张亲眼核对图内文字，九业态27图按目录归属登记。
- SHA256SUMS.txt 覆盖本包全部文件（README/INDEX/REPORT/CHECKLIST/audit.json + shots/35图，共40项），清单自身不计入自身哈希。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 790079 | 6d60edc582a02b4a8007594ce0434707575873d2cfd2c9179c0d0eae0d20c178 |
| 2 | shots/zhongcan-150.png | 362576 | 3c1a104f2c21dadfa1bae319875cd43079d99e6b75c8b6960970e0b24f200dcf |
| 3 | shots/zhongcan-150-bottom.png | 273783 | 409f192a3bfb14849f80be243bf806648a10fd4681e9129f372e7d4720d8f27e |
| 4 | shots/qipai-1024-native.png | 923826 | abcc379f59eeae0b14ae6bc71281c8aaa173675e424591c30e6450dfb3fbe513 |
| 5 | shots/qipai-150.png | 418370 | e00502f26a2189b812db61826a5c1bdc7cf9b26eff327f3589db9a0f256ef35c |
| 6 | shots/qipai-150-bottom.png | 336043 | cc0a579d507f49b73183ca80a1f0b453c0361231faac97f08074d84f7dbaf9a6 |
| 7 | shots/fast-1024-native.png | 811421 | b6f522191f482beb7b4913709ef8ebdfba20a29f8e1176972d591471ce4e1c84 |
| 8 | shots/fast-150.png | 362420 | 8d0c7e350d3c13eed75dd7652561bad9736455a69bb2d23ce3ad1ccff9bf6f0f |
| 9 | shots/fast-150-bottom.png | 257876 | ba18aeb462b20936a7e21471ca491582e4ccd3fe0aa9bb04aa57b5456bc8341f |
| 10 | shots/tea-1024-native.png | 792254 | afbe4eb31fe15a06b1a378526d37b2fe44e81daff9b3d55db86134ff653f3956 |
| 11 | shots/tea-150.png | 344825 | 3d6112b49f5aa074c2fdaaf17a1388a962dd7ef5eed9472bca27a819b373a8ac |
| 12 | shots/tea-150-bottom.png | 234968 | 5817098e111e117978ccca9c47c02f3762e8f8914b0699775235ce346228e8c9 |
| 13 | shots/coffee-1024-native.png | 864542 | f9a3c4f995724022a47eaaf853776749bfedb30d54a2e2817b6c78125c7205ed |
| 14 | shots/coffee-150.png | 391116 | 24abc8fc4e277f528ea681b3f6d0bbcf1691053d18508a168b4e1bf56713288c |
| 15 | shots/coffee-150-bottom.png | 293479 | 76ca8c8190ec6250ec1578b43d4b48213598095174aaafbc5fe61ffe9c899169 |
| 16 | shots/bakery-1024-native.png | 856944 | f0fa45d9630c8945a30ae0dcad647848dbc42e9f36f18ecb418fcf1dd4841eb2 |
| 17 | shots/bakery-150.png | 401889 | d59b6b706bc8f539a4b04a17dcfe618bb2ef0015fb895726a6ad21d43ccefb13 |
| 18 | shots/bakery-150-bottom.png | 298834 | dc9b84c6ae3a7e8a7413dcb503cfac47271945cd8a85109f782630d452be8e07 |
| 19 | shots/retail-1024-native.png | 842979 | 678b3325393a64778c1917c9247e71c8d3fd54900eff170310638d56eded61a4 |
| 20 | shots/retail-150.png | 396369 | 5b49284751716081032f22dd1c6d1855e39163f2c07950f2946f36f3d2db2124 |
| 21 | shots/retail-150-bottom.png | 294422 | 72a2cd8745b02688759b888ffacf30d1c3a42738cad4b40f01bfb3795f5d13b5 |
| 22 | shots/hotpot-1024-native.png | 841279 | d7de7a5fe9ce1b9058252b53ed200fb19c29818c3a049aae39b22f41133a7e2a |
| 23 | shots/hotpot-150.png | 388647 | 14db08cdc930d2a40c52b04a4635740a7a4764a64c89bd5f52a8b7797d9fe4df |
| 24 | shots/hotpot-150-bottom.png | 287656 | 0a1c038ffb43a10e16fa2c645ebdfa330038560b5328eb4368ae23f74d5981a0 |
| 25 | shots/buffet-1024-native.png | 888349 | d3ee4671f752f39dde1cf29ca6ad3ddea1e968e5dce3a1021a97ce76011227f5 |
| 26 | shots/buffet-150.png | 411300 | e06c66b83b0a835120e9ddfbe563b7a4393c35ce133b35559ba9083bdafa2f85 |
| 27 | shots/buffet-150-bottom.png | 310032 | 10551a94bcf872b1eff0240b901be81b01e5bed72ba2bf6de1a01783ce544a43 |
| 28 | shots/rule-profile.png | 642751 | a1da2a4ad4624d5d3c2bf8b3574e56745c68fc3fa552232662fa552dc774537d |
| 29 | shots/rule-mode.png | 660300 | 707c3d0f4d2bcd1788c96550ea75888a3210a1d6928de150407da1922939c928 |
| 30 | shots/rule-area-table.png | 629524 | 26029ae4862de45c61b0fd8b2ccf2d7c239438bb3d8c52a96d52b31627d84bce |
| 31 | shots/rule-product-price.png | 692460 | 731ecd7e28a7be44af819ac5490d3130f5b4907c5a0ee763223c90930965e7db |
| 32 | shots/rule-staff-role.png | 691949 | 33364f7b56da3347bec73f92fc08ca72d6c074079f8d7fb6964ff86dbd18bd47 |
| 33 | shots/rule-business.png | 710164 | 9aae99397483c0522a8a483e20315d5116791a8abc86fb0e0876e75a763b067b |
| 34 | shots/rule-changelog.png | 629005 | 66f85d121cbe2872a29d964c217d05a87425b6f46bb4b259f4b402cbe78c83b5 |
| 35 | shots/rule-save-export.png | 687472 | b48cdcd0f35ddc019bf34b7a2fbbf6d02368ccae890ef092193c308edd84eadd |

## 文字文件
- README.md
- INDEX.md
- REPORT.md
- CHECKLIST.md
- audit.json
- SHA256SUMS.txt
