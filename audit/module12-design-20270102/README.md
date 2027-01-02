# 点食成金 模块12更多功能 设计终审证据包
日期：2027-01-02。只设计稿，未改正式/隔离代码、未真机、未换包。834 整体仍 NO-GO（PASS74/FAIL14/预期拒绝1/BLOCKED745，正式关闭+0），本包不改变834、不授权实施。
## 口径（定版，不得回退）
- 登录默认磁贴主界面，再点营业进营业工作台；主界面直显11（营业/预订/等位/会员/库存/报表/财务/营销活动/小程序/店面设置/打印），更多功能收纳11（人员/集团管理/智能中心/客服/设备/网络监控/工具/通讯中心/安全防护/申请开通/系统设置），本包11入口与收纳清单逐项一致、无重叠无遗漏，逐层返回磁贴主界面不丢单。
- 浅色苹果玻璃；中餐高级灰覆盖旧绿（主灰 #4B5057、深灰 #34383E，旧绿 #178A4C 作废）；棋牌E浅灰蓝、奶茶樱花粉、烘焙奶油白加棕、零售冰川蓝、自助雾青不要绿色；品牌名前灰标记；桌台默认黑色毛玻璃商家可调、只桌台毛玻璃。
- **FT10实收底栏**：顶栏无交班（办会员保留）、无全业态导航（切换业态退登录选择），交班只在底栏右端；底栏高92、金额44大字。更多功能非业态页统一中餐口径 ¥12,846/128单/待结账3桌（九业态底栏规格：中餐12846/128单、棋牌4286/86台次、快餐6932/214单、奶茶3486/286杯、咖啡2874/176单、烘焙4618/158单、零售5274/342单/待自提4单、火锅15682/98桌、自助11436/286人）。内容底部留白108px，底栏不遮挡。
- **KPI与底栏一致**：集团/智能今日营业额 ¥12,846、128单、客单价 ¥100.36（12846÷128）；人员6在岗+2未到岗=8人；客服待处理1+处理中1=未解决2件。
- **敏感审批**：保存权限/停用员工、保存总部规则、保存设备设置、恢复备份、发送短信、保存安全设置、提交开通申请、保存系统设置，员工申请店长审批（小李/王店长/授权码/批准驳回/驳回原因必填/时间都记/审计不可删/无权限拦截），待审批最终按钮禁用灰态「待店长批准后执行·…」，批准/驳回可用。智能建议只读、客服工单、网络查看为日常执行，异常转店长。
- **未接通如实标**：跨店同步/真结算/云同步/远程维护/云备份/短信真发送/叫号器/真支付/团购/小程序/真硬件（打印机钱箱秤扫码枪灯控）/授权系统全部未接通未实施，计数均为0，不冒充已通；备份不带会员、能存U盘；到期只读不锁账、不宣称绝对防复制；价格默认0商家填。
- 无头审计11入口×(1024+150%)溢出0/小触控0/截断0；build.py 230行（≤500）；代码将来严格按GPT、不得巨型；教程最后同步。
## 说明
源包 workspace/proactivity/module12-final-gaps-20270102/，shots/44图与源包逐个cmp一致。SHA256SUMS覆盖README/INDEX/REPORT/CHECKLIST/audit.json+shots/44图共49项，自身不计。
## 44图清单
| # | 编号 | 页面 | 文件 | 字节 | SHA256 |
|---:|---|---|---|---:|---|
| 1 | M12-ALL-01 | 人员·1024原生 | shots/personnel-1024-native.png | 344246 | d7233eb1f3fcf1c7fc05b8d7540e50174d8b7bd422d4a643935246501161838c |
| 2 | M12-ALL-01 | 人员·150%首屏 | shots/personnel-150.png | 176051 | cb6e1b0a3a49df53e231df3b505f01156ceffb4aa0bfdf891ec9443517943b9b |
| 3 | M12-ALL-01 | 人员·150%底部 | shots/personnel-150-bottom.png | 137340 | a89cda6186ff64b878b64313d4c3eccf2cc5f9b0f106a7a04efd7ef1c687265b |
| 4 | M12-ALL-02 | 集团管理·1024原生 | shots/group-1024-native.png | 327313 | 3efc60afd508e01fcda67a113504d4b654ffdea4edb9d83c1ae1b4415ae571cd |
| 5 | M12-ALL-02 | 集团管理·150%首屏 | shots/group-150.png | 173686 | 4eac6f3a48f98ed57ee1f42b65e2a997e26ca57c96fb2dd383418a8a66780c5b |
| 6 | M12-ALL-02 | 集团管理·150%底部 | shots/group-150-bottom.png | 141457 | 573aeacec748f8659638a7c242a4a6d97e31b2ab146cef54faf89389155d7cc1 |
| 7 | M12-ALL-03 | 智能中心·1024原生 | shots/smart-1024-native.png | 354044 | c4989b9c1ec251436922fdcd118c6f439f697c87764f468f64329d104f4887bd |
| 8 | M12-ALL-03 | 智能中心·150%首屏 | shots/smart-150.png | 172753 | 647e24194acfaad8ab0d17d8f5255a4a753641de504a0a663db55ded17725e32 |
| 9 | M12-ALL-03 | 智能中心·150%底部 | shots/smart-150-bottom.png | 126540 | bd5abd9e688efab59a1fa11e74a5a7b4f02e8d94cb9c9f57c1b10c89ca9e0c4e |
| 10 | M12-ALL-04 | 客服·1024原生 | shots/service-1024-native.png | 352530 | a98c2ab887da23ad1e903d11c84f1c5148c286202e957cc7a2c3c7231e873a68 |
| 11 | M12-ALL-04 | 客服·150%首屏 | shots/service-150.png | 172080 | 605073fa0c77e8f769ada2e96663b2e59796e9ee5887aa35fb26d0e99cdabb2d |
| 12 | M12-ALL-04 | 客服·150%底部 | shots/service-150-bottom.png | 137762 | 957e9747592316773ba703fa481cd7cad8ef908ce0646ff38b4c0b9bfa5dd810 |
| 13 | M12-ALL-05 | 设备·1024原生 | shots/device-1024-native.png | 376310 | 8cd44133bf0862845c2928faa049d0abfc650a169b95aa8734c3dc695ce8943c |
| 14 | M12-ALL-05 | 设备·150%首屏 | shots/device-150.png | 172460 | dab8e300af8edd9c47f58d7d3a48a0297fde01ca569288e823353f6bdeb92985 |
| 15 | M12-ALL-05 | 设备·150%底部 | shots/device-150-bottom.png | 147335 | 51ae838b1213c2fb6153db916b2a453639dc1e691d36ef1a19f558e52b247532 |
| 16 | M12-ALL-06 | 网络监控·1024原生 | shots/network-1024-native.png | 331407 | d38db92a72b0478a9aab952a7ddcca69866d756a942814af1f4f93e0516cd225 |
| 17 | M12-ALL-06 | 网络监控·150%首屏 | shots/network-150.png | 172751 | 62d94c60d6d718b96ebaa0bf3ccafa2fdfa4f6a06b9465bf08b4d36477d5479b |
| 18 | M12-ALL-06 | 网络监控·150%底部 | shots/network-150-bottom.png | 140490 | bd51565af3acd4173a75054358f1dc0b8d01dc8fbbae06f5ece508dae71b5def |
| 19 | M12-ALL-07 | 工具·1024原生 | shots/tools-1024-native.png | 373487 | cbca1dd20b377f0b77de27d619ea0247bb1bf6b7e2ed82569acaa8f2f37699e7 |
| 20 | M12-ALL-07 | 工具·150%首屏 | shots/tools-150.png | 177216 | f5308184a792caffbee2b7b4114b70980bc14509b4f619f83b5d503771eb1a12 |
| 21 | M12-ALL-07 | 工具·150%底部 | shots/tools-150-bottom.png | 216784 | a7ac77fa723c9c46a12dafcbc974608896f1948ff2a0adfbf8dde177535dcc16 |
| 22 | M12-ALL-08 | 通讯中心·1024原生 | shots/comm-1024-native.png | 331778 | fdc8c898569731eba8d6222e12ad3f5216742f1482473b1f75ab3204e6186ffd |
| 23 | M12-ALL-08 | 通讯中心·150%首屏 | shots/comm-150.png | 174874 | 182bc2a30eeaa9135c904514da83c64e228cc6268231c6460625cd085c8e7baa |
| 24 | M12-ALL-08 | 通讯中心·150%底部 | shots/comm-150-bottom.png | 142585 | 1e1f2e97a71ad9c04eb0b2ea870bc374fce09b462f4acb2fe510d026cc6d6c4a |
| 25 | M12-ALL-09 | 安全防护·1024原生 | shots/security-1024-native.png | 342862 | 5984e654175072bb2fe4d78b5855018aa3fb5c26e0aa0d955ad503bdf58f84f7 |
| 26 | M12-ALL-09 | 安全防护·150%首屏 | shots/security-150.png | 181711 | 2b4344911a3752d0ad6ec4fe4f46a89510a8a3b6a55723daee6c8657684c78b3 |
| 27 | M12-ALL-09 | 安全防护·150%底部 | shots/security-150-bottom.png | 125775 | 896d47cb85bc276fb09d22cd16df78401e07dd813da589520407f19c937fee5c |
| 28 | M12-ALL-10 | 申请开通·1024原生 | shots/apply-1024-native.png | 368078 | 1b13cacd7555092e81ccd25f7b681aa44d5c1263eda8fce42c94b8ba8d786605 |
| 29 | M12-ALL-10 | 申请开通·150%首屏 | shots/apply-150.png | 177932 | 9ecc0930ca87c1bb201e65c32a757a9bc70f8e24c1fbc3448067c639c5a2a8be |
| 30 | M12-ALL-10 | 申请开通·150%底部 | shots/apply-150-bottom.png | 149421 | 4165181690a7aa82af5fb3e32f2dd6f8b1659afa895c223437c79cef480f3901 |
| 31 | M12-ALL-11 | 系统设置·1024原生 | shots/settings-1024-native.png | 318520 | edaf42a9aa64da982a3eb6b61136e8c313ae40cad34371c5771330725def5b8b |
| 32 | M12-ALL-11 | 系统设置·150%首屏 | shots/settings-150.png | 180591 | 3e6cb526a0702c197ad7452bc8ef66a83f4c7a7f656aa84546723054e2f437d9 |
| 33 | M12-ALL-11 | 系统设置·150%底部 | shots/settings-150-bottom.png | 146723 | 593b829c57b5b247c884909b276467cb5787c899ba8a15e5e03c6acfb3c16366 |
| 34 | M12-ALL-12 | 人员子流程规则页 | shots/rule-personnel.png | 785142 | 0b96c08caf369c57701cd34902a31aab5373234a1ce7fdcebd3ac5d2b902e1af |
| 35 | M12-ALL-13 | 集团管理子流程规则页 | shots/rule-group.png | 781894 | 75704980efd7c5f5beffa542a8623ec1fe9fc27a4bd31aaf7b98ee286ae500dc |
| 36 | M12-ALL-14 | 智能中心子流程规则页 | shots/rule-smart.png | 733137 | 500fa08d5453827afd3e106bd2abd05191db7dff36faa58a9ce2a195c91299b1 |
| 37 | M12-ALL-15 | 客服子流程规则页 | shots/rule-service.png | 720404 | fcba6d504c73e194ac97dac2d08327eda14ad062401c770638fa3ef0bbea392b |
| 38 | M12-ALL-16 | 设备子流程规则页 | shots/rule-device.png | 776651 | f38143c437b9fdd4d1b49286009405bbd89f339f5fdb66ddbbfbc86201f1d191 |
| 39 | M12-ALL-17 | 网络监控子流程规则页 | shots/rule-network.png | 721035 | 3f0115a1c6ea9cb6cd66c4fc4c30770eeff77568f8cdbaebffba05016fac35f8 |
| 40 | M12-ALL-18 | 工具子流程规则页 | shots/rule-tools.png | 770843 | f592b30bf129084ccda249d8b5b386d7f09b4c910715059848546e8c792acc7f |
| 41 | M12-ALL-19 | 通讯中心子流程规则页 | shots/rule-comm.png | 769263 | e780a72ef639734cef20df07b9b5408faa0a4d45596551d5779abee6b6d0ede8 |
| 42 | M12-ALL-20 | 安全防护子流程规则页 | shots/rule-security.png | 796810 | bde9c65b979e387a0a90a26d17905bd87ac6e92bf237f1c31f655e4f67140947 |
| 43 | M12-ALL-21 | 申请开通子流程规则页 | shots/rule-apply.png | 770526 | 328983bfaf834193c5fdc54cc10a0f5ed767741c90f18e0e066a50dee79f8cb5 |
| 44 | M12-ALL-22 | 系统设置子流程规则页 | shots/rule-settings.png | 788846 | d3119f80e18c60f87c7a5c458ebbd68ed9961581cd11674200c6a90e6cf44f43 |
