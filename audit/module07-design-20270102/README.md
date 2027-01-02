# 点食成金 模块07财务 设计终审证据包

日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834仍NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，关闭+0），不授权实施。

## 口径
- 登录默认磁贴主界面再选营业。浅色苹果玻璃，无桌台不用毛玻璃。
- 中餐高级灰覆盖旧绿 #178A4C（主灰#4B5057/深灰#34383E），不得回退绿；棋牌E浅灰蓝不动、奶茶樱花粉、烘焙奶油白加棕、零售冰川蓝、自助雾青不要绿色、品牌灰。
- FT10实收底栏：顶栏无交班，底栏高92金额44大字交班右端，九业态中餐¥12,846/128单/待结账3桌、棋牌¥4,286/86台次/计时中6桌、快餐¥6,932/214单/制作中3单、奶茶¥3,486/286杯/制作中5杯、咖啡¥2,874/176单/待取4杯、烘焙¥4,618/158单/待取蛋糕2个、零售¥5,274/342单/待自提4单、火锅¥15,682/98桌/待结账4桌、自助¥11,436/286人/计时中12桌；规则图用中餐口径。切换业态退登录选择。留白108不遮挡。
- 涉钱审批：挂账还款/交班差额/退款/强制交班/日结对账调整员工申请店长审批（小李/王店长/授权码/批准驳回/驳回原因必填/时间/审计不可删），待审批最终按钮禁用灰态，未审批不落账。
- 支付未知先查原交易、确认未付才解锁、不得重收；押金/储值负债单列不混收入；挂账不计收入还款才计。
- 真支付/真打印/通道对账未接通，不冒充到账/已打印。价格默认0商家填，演示金额非默认。
- 代码按GPT要求、每文件≤500行（build.py 295行）；教程最后同步。

## 说明
源包 module07-final-gaps-20270102，shots35与源包cmp一致。SHA256SUMS覆盖40项（5文字+35图）。

## 35图清单
| # | 文件 | 字节 | SHA256 |
|---:|---|---:|---|
| 1 | shots/zhongcan-1024-native.png | 781786 | 9658c963bbada1e48f88fb8b4331afa0542078a1d04368d5c5a891be34f99708 |
| 2 | shots/zhongcan-150.png | 363694 | 5910fa5de7028790a97c225609661e826d812a17533f7a877a02db1093cf8213 |
| 3 | shots/zhongcan-150-bottom.png | 279562 | d859412851f73f5dab80f1b796e9498475cfbb7e821e7e1362fc670d6b41b262 |
| 4 | shots/qipai-1024-native.png | 881833 | 2a92aac388c6c649e86f60c06e05bb7db6a2477c090121b2bf6a08739ae2a982 |
| 5 | shots/qipai-150.png | 419437 | f12905657f9bedc521ebc0d97bdae0542e923604f32c121f52b597726af10c28 |
| 6 | shots/qipai-150-bottom.png | 346766 | 009f323209caf21a4c8c410633648b10d485b32cdcdc0c76e23a9a061a910bd1 |
| 7 | shots/fast-1024-native.png | 783850 | b12280495a1ff530e4a225814a5a8ecf08cd5212d96c84ff3c7572037ec943a9 |
| 8 | shots/fast-150.png | 361736 | 67c56cb15cd2043de21f8f572759e3301deec0c7345da9af1f6c1bc806f7a21c |
| 9 | shots/fast-150-bottom.png | 265188 | 7c62ff20292d1497d23668adbc4a5fe88a0ddcea0b4726b670f32e5b5944b3e5 |
| 10 | shots/tea-1024-native.png | 744896 | 6d35a9235d7807db4742532439ff96a6b730ce7e1bf4c5a5b1bb0483c5c12a3a |
| 11 | shots/tea-150.png | 337582 | 727b69a67bf7a4280b8e38074a075c72d38acfd2796bcd2222d97034b3688bf3 |
| 12 | shots/tea-150-bottom.png | 237692 | 7ece3137e96b1fb00bbf749fcaa3b404cbaa4904f85ede8d451b01b8a1a5ce96 |
| 13 | shots/coffee-1024-native.png | 817716 | 59335ffc49b201f1bc999773f4298e6c56027aa8ec8eb7affac9bb2fb023030c |
| 14 | shots/coffee-150.png | 386207 | c24360d3247e041066e35b79ce78505e280e6f94546f78890c3053e34269560b |
| 15 | shots/coffee-150-bottom.png | 299024 | e6154a2bbd709e7d3f9ceaf9b131104c5c80c46b516dda776bf088c605a4b8a4 |
| 16 | shots/bakery-1024-native.png | 828212 | a49eb9f9d0adf14a3d1af7596e6fac7f51b6980b54f5ff80a57faeed47de844a |
| 17 | shots/bakery-150.png | 398380 | 1d4cbe6ab95de81b44fe3567942d81cb7cb0445057e03778190c8bbe7fa763f3 |
| 18 | shots/bakery-150-bottom.png | 306498 | 21688af8aea29f13fc1807c60619ffced7a2b25876e8954b5541c0b4ec3d8445 |
| 19 | shots/retail-1024-native.png | 824864 | d3ed98a893a14c651a261105cc9b50485849c10b959e331614ad68081a6ee86e |
| 20 | shots/retail-150.png | 390600 | c4443f084fcd79b45fd7a9876c5e49fae28f6e6fc251084f30ac1a739b24bbd3 |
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
