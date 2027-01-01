# 点食成金 模块01营业 设计终审文字证据包

日期：2027-01-02。只设计稿，未改代码、未真机、未换包。FT05/FT06/FT10 待罗夏拍板。真支付/打印等未接通。

## 说明
- 本包只含 UTF-8 文字文件（INDEX/OPS/RULES/TUTORIAL/REPORT/CHECKLIST/SHA清单/audit.json）。
- 34张设计图与3张跳转图为二进制，未进 GitHub snapshot；下表列本地文件名与 SHA256，供与本地原件/证据包 zip 核对。
- 本地证据包 module01-evidence-20270102.zip SHA256: 2f6872d542ac6d8714e68471a4bddbfcf30687f78a58efb9b2097461b560cd2c
- 登录默认磁贴主界面再选营业；代码严格按 GPT 要求、不得巨型代码（每文件≤500行）；教程最后同步。

## 34图清单（34张）
| 文件 | 字节 | SHA256 |
|---|---:|---|
| shots/bakery-1024-native.png | 1481434 | 9a10a3adfcd3b5c00c1a3a8a842d7585b4d5803651731e37bbb004528b03cd04 |
| shots/bakery-150-bottom.png | 158580 | e5e46b8d6868eaced1d12af5470a503b3713db6fb4f84384193a7d9b44d4c44b |
| shots/bakery-150.png | 1264564 | 3e3643a57335bc5c62aadaa8ee9cdf44e67b63534cb717ffde118180e9a2486d |
| shots/buffet-1024-native.png | 482970 | def89c06f20065064390f8770d0b76f5487ca53ce80c8b3d58b2652db023b8e1 |
| shots/buffet-150-bottom.png | 169797 | 3125b5581351ccac4802cade55254b27ddaabd22d2bab92fa87d14a58a6fce4f |
| shots/buffet-150.png | 257732 | 8fe442f731c3a86a85f5e43115668d118fd4dcfa391886b2027277f850733e0e |
| shots/coffee-1024-native.png | 681539 | db0d3b46886f0b72fb790c72fdffd6226564daeac143961f16e965a6a2cf4ddf |
| shots/coffee-150-bottom.png | 225952 | 3a67aae537094acf15f58ded938b6d68bb2498cd738f1dfea4c2ab61ec7ef4f2 |
| shots/coffee-150.png | 303229 | 53a5aaafed0abd959d5b9d2e63d3caf600973d7519db3f11d5f3f49616700699 |
| shots/fast-1024-native.png | 1739741 | d133bfdf83354e825f81fc0019f8b9799f17357a084c7c899b062ffcdc357fa4 |
| shots/fast-150-bottom.png | 174066 | 361ca33dea26eec96f4d22e05e0972db5509f20db53c9150f6ec1da8bd576858 |
| shots/fast-150.png | 1169487 | 346052848108fccb06218f2a0d91377b378ffa11978053b231e5bd1dc36dde09 |
| shots/hotpot-1024-native.png | 417043 | 4c18ccc192672c9681d248a4ff63014ab25e7eee6c2fd10832db60d70eee5f9c |
| shots/hotpot-150-bottom.png | 178774 | c4d0ef37189fc2d33543300dd0339a7db203617b183d876d07660b3986670ac6 |
| shots/hotpot-150.png | 318649 | 29bd7cf0d4b0b27d9ab1e4e7763e2a2eff0274163f88f5c385acc78ca6ded03b |
| shots/qipai-1024-native.png | 385330 | e3f7dea9fa2007413998632928b9c10deb71a5c5e66736aa4f22a008601daf4c |
| shots/qipai-150-bottom.png | 234145 | 4fa331f9dd7d79ebe4e8efbbfb6ab54c0947690daad77158644fd639a0a2e176 |
| shots/qipai-150.png | 263497 | 8472483a407d325bddc2c32ca72e50420abc7e03ffc8edaca06432d1c310f912 |
| shots/retail-1024-native.png | 397335 | e7453ebbf9b83a6c0a1fcc860237abec4d41b5da312dae9e3cdf032df3e96832 |
| shots/retail-150-bottom.png | 235823 | 98f5cce0f8561cf490fc67481f11370d338a35574a2be2d5d281e2a2d6164487 |
| shots/retail-150.png | 339084 | 07a5a9ee3455bfb5c3bdf8d87119f67ef9e87e94832ee9f081da63dc2ac61696 |
| shots/rule-bakery-weighing.png | 286402 | b4266053d82986ce0764dcff833216394c611ba6f68f9848f5d5b96f2f0b5669 |
| shots/rule-buffet-deposit.png | 285190 | f15d818985dce763315950707e95d8dc4c9e562511d61a0e01fe02772060a6c4 |
| shots/rule-coffee-member.png | 276456 | 5c9a6ed4696157ebf81476dc07480683b6fb0e00ba99e14327200239cdb6843b |
| shots/rule-coffee-ops.png | 297122 | ce04033dd3064c9f1b39fb54e9d40437b5365ccefb6053af2c9e4ad44194e513 |
| shots/rule-discount-rounding.png | 303821 | 081737df17f49d5d7d61185466680210b7aa17efdc2be37cfa707e60fbf48fe0 |
| shots/rule-hotpot-half-urge.png | 280457 | 795df2723c54b14dfe834f74cf563a13b8a74cb8777606ce8605f05373d3621c |
| shots/rule-retail-three.png | 285593 | e9d7892434d3324050d661393f663bd40e0d768a997592cb3894fd4ef56711b8 |
| shots/tea-1024-native.png | 602024 | 41b01c7dcb45bb564ffc4e20fe59c5cac97ce58c7a944e04145c9c7192f15821 |
| shots/tea-150-bottom.png | 192088 | b8d8296de7a87d14535b3a3e912666cca86739c6b8cc7943999e221efae77502 |
| shots/tea-150.png | 254070 | 8b99ecf2fe03c97dda9429927ca10a69aa528c9dd39b03a65630895cab2d2168 |
| shots/zhongcan-1024-native.png | 1224128 | 14a525aeeec4c8e39ad18e2a6fe21a342e5544d85efe1930bcdd399c4a742aea |
| shots/zhongcan-150-bottom.png | 318051 | a448caa97065e2b0a1abf331a6e58c9f738e2628a973380d630c9ed638432595 |
| shots/zhongcan-150.png | 911076 | 3fa244d7be730d3adab04cd14a853993e5b311586368142dd9620564b2a94f54 |

## 跳转图（3张）
| 文件 | 字节 | SHA256 |
|---|---:|---|
| nav/nav-01-login-to-business.png | 294962 | 5c365a02c69d5d90ce7c52eb405cf649469c72de21dcb03db51cbf7cae72ff40 |
| nav/nav-02-switch-module.png | 240643 | 9f356b1fe127baf8039e8046b2eb0b7f65dd7396b9ec12422914f3ed8576b35c |
| nav/nav-03-return-tiles.png | 241322 | 2eca749c3f9a9faf458df39a0659e63be3e1911068861caa64d16ccf96ff0367 |

## 文字文件
- INDEX.md
- OPS-CHECK.md
- RULES-CHECK.md
- TUTORIAL-SPEC.md
- REPORT-EVIDENCE.md
- SHA256SUMS-EVIDENCE.txt
- REPORT-GAPS.md
- CHECKLIST.md
- SHA256SUMS-GAPS.txt
- audit.json
