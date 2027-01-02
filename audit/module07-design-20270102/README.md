# 点食成金 模块07财务 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834仍NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，关闭+0），不授权实施。

## 口径
- 登录默认磁贴主界面再选营业。浅色苹果玻璃，无桌台不用毛玻璃。
- 中餐高级灰覆盖旧绿 #178A4C（主灰#4B5057/深灰#34383E），不得回退绿；棋牌E浅灰蓝不动、奶茶樱花粉、烘焙奶油白加棕、零售冰川蓝、自助雾青不要绿色、品牌灰。
- FT10实收底栏：顶栏无交班，底栏高92金额44大字交班右端，九业态中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单/待自提4单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则图用中餐口径。切换业态退登录选择。留白108不遮挡。
- 涉钱审批：挂账还款/交班差额/退款/强制交班/日结对账调整员工申请店长审批（小李/王店长/授权码/批准驳回/驳回原因必填/时间/审计不可删），待审批最终按钮禁用灰态，未审批不落账。
- 支付未知先查原交易、确认未付才解锁、不得重收；押金/储值负债单列不混收入；挂账不计收入还款才计。
- 真支付/真打印/通道对账未接通，不冒充到账/已打印。价格默认0商家填，演示金额非默认。
- 代码按GPT要求、每文件≤500行（build.py 303行）；教程最后同步。

## 说明
源包 module07-final-gaps-20270102，shots35与源包cmp一致。SHA256SUMS覆盖40项（5文字+35图）。

## GPT阻断修订（2027-01-02，顶部统计与底栏同源）
- 左栏今日量改与FT10实收底栏一致：快餐412→214单、奶茶286单→286杯、咖啡196→176单、烘焙324→158单、零售486→342单。
- 派生分项按原比例同步、分项合计=总量：快餐堂食139+打包75=214（取餐号至214）；奶茶堂食118杯+打包168杯=286杯；咖啡堂食77+自提99=176（取餐码至A176）；烘焙无数量分项（现烤·称重·蛋糕）；零售扫码318+手输24=342。
- 客单（收入/总量）：快餐6,932/214=¥32.39、奶茶3,486/286杯=¥12.19/杯、咖啡2,874/176=¥16.33、烘焙4,618/158=¥29.23、零售5,274/342=¥15.42。收入/支出/利润金额未动。
- 五业态各3图（1024原生/150%首屏/150%底部）共15图重出，亲眼核左栏/分项/底栏三处一致（烘焙1024左栏脚注在折叠下方、像素与旧图一致，150%图可见今日158单）；无头审计溢出/小触控/截断三0。build.py inject()加同源校正防重跑回退，303行（≤500）。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 781786 | 9658c963bbada1e48f88fb8b4331afa0542078a1d04368d5c5a891be34f99708 |
| 2 | shots/zhongcan-150.png | 363694 | 5910fa5de7028790a97c225609661e826d812a17533f7a877a02db1093cf8213 |
| 3 | shots/zhongcan-150-bottom.png | 279562 | d859412851f73f5dab80f1b796e9498475cfbb7e821e7e1362fc670d6b41b262 |
| 4 | shots/qipai-1024-native.png | 881833 | 2a92aac388c6c649e86f60c06e05bb7db6a2477c090121b2bf6a08739ae2a982 |
| 5 | shots/qipai-150.png | 419437 | f12905657f9bedc521ebc0d97bdae0542e923604f32c121f52b597726af10c28 |
| 6 | shots/qipai-150-bottom.png | 346766 | 009f323209caf21a4c8c410633648b10d485b32cdcdc0c76e23a9a061a910bd1 |
| 7 | shots/fast-1024-native.png | 783645 | 84700669ffe123b8711331f0ea2bc44ff3a27e8bdcd86ea988b2387fa5ddc1f7 |
| 8 | shots/fast-150.png | 361605 | fb1e0385ca77b30885d139f09b98c098b7c2bd4bb87ea18bd77e17110f099457 |
| 9 | shots/fast-150-bottom.png | 265165 | 43b42a60cbc64d0daa25f7de8ec268476cd8a313f41dc4963441e56015807ac7 |
| 10 | shots/tea-1024-native.png | 746595 | 45f2eb599736a6fe42057929e1c5c2385a92834c724d7a2a63ca2a28177c4724 |
| 11 | shots/tea-150.png | 339270 | 9a5286c5105ebdd9435f457f36c5cc5403846b75d6775bfb724088e909d870a9 |
| 12 | shots/tea-150-bottom.png | 237692 | 7ece3137e96b1fb00bbf749fcaa3b404cbaa4904f85ede8d451b01b8a1a5ce96 |
| 13 | shots/coffee-1024-native.png | 817062 | b56f61dc86aa56010434f3be3d24b124bcd4d7edb462b0e95e55b60d4a85d25f |
| 14 | shots/coffee-150.png | 385299 | afb1982855601fc190e04113e5313b625e824e895064c5f2af0228da19d32a0d |
| 15 | shots/coffee-150-bottom.png | 298813 | 27a202cc1e3f4a0a4b717aa5dc6afff372303fa9e1695eda621fd7cfcc58ee6b |
| 16 | shots/bakery-1024-native.png | 828212 | a49eb9f9d0adf14a3d1af7596e6fac7f51b6980b54f5ff80a57faeed47de844a |
| 17 | shots/bakery-150.png | 398440 | 508585dfdc63f85e55616d7506c55c0dd729573d5b4e882675eddcffbaf92af0 |
| 18 | shots/bakery-150-bottom.png | 306498 | 21688af8aea29f13fc1807c60619ffced7a2b25876e8954b5541c0b4ec3d8445 |
| 19 | shots/retail-1024-native.png | 825017 | 92de8917b8993a163c9150ae93439d4a2ac62f1eeeaf362c791de41249c7b198 |
| 20 | shots/retail-150.png | 390468 | ebf73f735de0d7c83d13c9c811ffca8c355f745a7f4d54683e15136e5e6a81cd |
| 21 | shots/retail-150-bottom.png | 302463 | 1e4d8d6cf6166702783c1672c92d72dc1288700781d7860ae9c0f3fb48e78507 |
| 22 | shots/hotpot-1024-native.png | 810514 | 97403c49902cff749e2cee683c2ea8e810b768f475aeca5b999111de32972d2b |
| 23 | shots/hotpot-150.png | 383203 | b297a724ad68c95d0514d0bd64a2dda7d2103fd77a0746674677b2275dc4313f |
| 24 | shots/hotpot-150-bottom.png | 294492 | f1b970efe6bd9af763e104f5b4834e90e2c22e1a451b1765f3bed038e696cc2d |
| 25 | shots/buffet-1024-native.png | 855943 | 1fa18c56076818273fa8093fb58ec60db2c5c0f53bf26b3e29e084bba8d1e341 |
| 26 | shots/buffet-150.png | 413788 | cc5183a1aa5cbf0dfb93341fd65e48690d7985ae981a00db4002ffaca3c66961 |
| 27 | shots/buffet-150-bottom.png | 318971 | e400dcb8939ac857283cab1bcf30368b716b89509697a2f39c55356b13f1df50 |
| 28 | shots/rule-payment-state.png | 650563 | a8c02d80c9ea8d5c5f8cb9ac12d01df520674667239f0b514f6c69d27df407de |
| 29 | shots/rule-unknown.png | 643616 | 4bb19c2b63aab49b0dc20f3840aff55f552af25049bbfbe2ab84f2bd5aa9f131 |
| 30 | shots/rule-credit.png | 678641 | 0fb7cfbdcbf99ae326c1b81ae261ac00631df5337ca17b52480b887d200a8042 |
| 31 | shots/rule-handover.png | 682283 | 279c43006c14fb589d617580d83641145be270167ba8972dcd3bb58709795254 |
| 32 | shots/rule-refund.png | 670247 | d2b89279e44de98234b59e364acdfe93cf3f1af858d4e2260b1e0654f0b11131 |
| 33 | shots/rule-block.png | 688424 | 0a70bfbd4950ad6e8695d7194823cb688db13038bab4950c6a3e4c4ba4a5d3ab |
| 34 | shots/rule-dayclose.png | 665149 | 745bde54465a06643e6af2e81c098511e81c4c8826d171ea6ab57a6d7b187b32 |
| 35 | shots/rule-arrival.png | 641930 | 2e6a6cf0f263845a25034bf609216d1c768ea4489263456a3af6dbc72b7b86d0 |
