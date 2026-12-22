# misc 深拆登记：products 余6闭包函数 + CSS + loader + markup

源（只读，未改）：`~/workspace/proactivity/split-gpt/app/renderer/`；产物：`~/workspace/proactivity/split-rest58/{products-parts,css-parts,loader-parts}/` 与本文件。所有 part 均为源字节原文切分（不加文件头/注释），故拼接 sha256 与源一致。

## 1. products 余6函数（products-parts/）

每函数原文抽为 `products-parts/<函数名>.js`（含原行尾换行，无增删）。原文件均为 IIFE 内 Boot 函数作用域：patch-08 `bfBoot`（22–1000行）、patch-09 `bkBoot`（22–1104行）、patch-04 `fc2Boot`（13–926行）、patch-07 `rtBoot`（19–968行）。

| 函数 | 原文件:起止行 | 行/字节 | sha256（抽出文件） | 闭包依赖：外部局部名（同 Boot 作用域） | 主脚本全局（非闭包） | 参数/内部名（不算依赖） |
|---|---|---|---|---|---|---|
| `bfAddDish` | `modules/cashier/patch-08-patch-76056.js`:391–402 | 12/607 | `b938a05c88c3f93388e821f0cc6cbce7b0faa720c51c7d49290ab7ac6268a141` | `bfR2`（同作用域函数，patch-08:28）。注：不直接引用 `_bfHalf/_bfAddQ`，半份标记由参数 `half` 传入 | `dishById`、`toast`、`uid`、`save`、`render`、`money` | 参 `t,dishId,half`；内部 `d,price,name,ex`、回调参 `i` |
| `bfAddDishes` | `modules/cashier/patch-08-patch-76056.js`:385–390 | 6/199 | `27e8fd66188fc0c619572f28cb35272965d7f86b1a223896ccf0861f488769b7` | `_bfAddQ`（同作用域 var，patch-08:384，与 `_bfHalf` 同声明）、`bfCatHidden`（同作用域函数，patch-08:199） | `S` | 无参；内部 `q`、回调参 `d` |
| `bkDishBatchBadge` | `modules/cashier/patch-09-patch-77069.js`:66–72 | 7/347 | `d6de080126974e745de850f0f2e2cfffd0621979fdb1eb3707e7f2cf85b2872c` | `bkBatchesOf`（patch-09:64）、`bkBatchState`（patch-09:53）、`bkCfg`（patch-09:27），均为同作用域函数 | 无 | 参 `d`；内部 `bs,keys`、回调参 `x,k` |
| `bkIsDrinkDish` | `modules/cashier/patch-09-patch-77069.js`:41–41 | 1/60 | `d8a8a6a163ac7187d1493a293409d9af857c65c54d846059fa95e650f1479ee3` | 无 | 无 | 参 `d` |
| `fc2OptDish` | `modules/cashier/patch-04-patch-72205.js`:157–157 | 1/64 | `0324202c30448af191ce41e6fb7a93bf050f9ceba04fad55f65e535f61933ed0` | 无 | `dishById` | 参 `o` |
| `rtFindDish` | `modules/cashier/patch-07-patch-75075.js`:242–246 | 5/214 | `bd390c44c3bb2606de11a0addcc3e6664d14420dc5c37c809afadc9548450d51` | 无 | `S`（另用内置 `String`） | 参 `q`（体内重赋值）；回调参 `x` |

验证：6/6 抽出文件 `node --check` 通过；逐函数把抽出文件拼回原文件对应行位（前段+抽出+后段）sha256 与原文件一致（6/6 splice-back OK）。注原序 `bfAddDishes`(385–390) 在 `bfAddDish`(391–402) 之前，与任务列序相反，登记按原序。

**拼接回原位保作用域说明**：这 6 个文件是登记/深拆副本，不是可独立 `<script>` 加载的模块——单独加载会脱离 Boot 闭包，`_bfAddQ/bfCatHidden/bfR2/bkBatchesOf/bkBatchState/bkCfg` 全部未定义（且函数名会污染全局）。唯一等价用法是文本级拼回原文件原行位、仍在同一 Boot 函数体内：此时函数声明提升、同作用域 var/函数解析、调用方（如 patch-08:408 `bfAddDishes()`、796/992 `bfAddDish`，patch-09:280/327/615/814，patch-04:158/159/181，patch-07:257/562）与全局 `S/dishById/...` 的解析与原版逐字相同。特别地 `bfAddDishes` 须拼在 `_bfAddQ` 声明（384行）之后原位；`bkDishBatchBadge` 依赖的三个函数均为同作用域函数声明、靠提升解析，拼回原位即不变。

## 2. CSS >350行文件（css-parts/，共9源文件→19 part）

切分规则：注释/字符串感知的花括号深度=0 的规则边界切分（不切进规则/@media/@keyframes 内部），每 part ≤350 行，尽量均分且优先落在章节注释前。part 命名 `<源stem>-part-NN.css`，按 NN 顺序 `cat` 拼接。

| 源文件 | 源行数 | 切点（切于该行后） | parts（行范围=行数） | 源=拼接 sha256 |
|---|---|---|---|---|
| `shared/css/01-base-tables.css` | 689 | 347 | `01-base-tables-part-01.css` 1–347=347；`01-base-tables-part-02.css` 348–689=342 | `fc726b2737b0863bb2f73c92f4ab065989f6d1b2589b30a3d77e7ff0eeddd064` |
| `shared/css/02-nav-home.css` | 662 | 331 | `02-nav-home-part-01.css` 1–331=331；`02-nav-home-part-02.css` 332–662=331 | `526dfb7716c7450b6335069ae0c2f7fb3f74859b379ae095634f90e3f69d070e` |
| `shared/css/03-order-member.css` | 783 | 257, 526 | `03-order-member-part-01.css` 1–257=257；`03-order-member-part-02.css` 258–526=269；`03-order-member-part-03.css` 527–783=257 | `23939a44fe019481a81ad31166e7affd909d7b8233a202f6ba302fe078563173` |
| `shared/css/04-theme-keyboard-a.css` | 434 | 221 | `04-theme-keyboard-a-part-01.css` 1–221=221；`04-theme-keyboard-a-part-02.css` 222–434=213 | `7b79bce51fd263a3bf7877b8479d9d1b264ea79568447645fa7f8d4391d48e51` |
| `shared/css/04-theme-keyboard-b.css` | 433 | 216 | `04-theme-keyboard-b-part-01.css` 1–216=216；`04-theme-keyboard-b-part-02.css` 217–433=217 | `5d3bea989baf3b0883ac8df82782a7586152b15472fe2b1bf1be7c31adb598b2` |
| `shared/css/05-miniapp-glass-a.css` | 431 | 212 | `05-miniapp-glass-a-part-01.css` 1–212=212；`05-miniapp-glass-a-part-02.css` 213–431=219 | `24bc67113e53ff3e18023128acc4740f14d24f798417529747d1080ac9a7d89e` |
| `shared/css/05-miniapp-glass-b.css` | 431 | 223 | `05-miniapp-glass-b-part-01.css` 1–223=223；`05-miniapp-glass-b-part-02.css` 224–431=208 | `8bc035ec36cf004780c9411f427ccb451c712b552986dff5fe5903c373933ea9` |
| `shared/css/06-login-reports-fix-a.css` | 435 | 217 | `06-login-reports-fix-a-part-01.css` 1–217=217；`06-login-reports-fix-a-part-02.css` 218–435=218 | `607a355ae2c4ea939365134af3974fbbedf6ecffc4fcc9b237ee5147d757d6ab` |
| `shared/css/06-login-reports-fix-b.css` | 434 | 222 | `06-login-reports-fix-b-part-01.css` 1–222=222；`06-login-reports-fix-b-part-02.css` 223–434=212 | `cf4d79077ea9635fdcf4d2d768785427f0906bbac6d81ea7b963d1df58818c3f` |

验证：9/9 `cat <stem>-part-*.css | sha256sum` 与源文件 sha256 一致（shell 独立复验 MATCH）；最大 part 347 行（`01-base-tables-part-01.css`），全部 ≤350；每切点深度=0。

**源缺陷登记（未改源）**：`01-base-tables.css` 有 10 处顶层游离 `}`（237、238、242、243、247、248、252、253、257、258 行，形如 `...!important};animation:none!important}`，多出一个闭括号，`animation:none` 声明落在规则外）。浏览器会忽略游离 `}` 与规则外声明，故该 `animation:none` 实际不生效；其余 8 源文件括号平衡。切分时按浏览器语义钳制深度（游离 `}` 不使深度为负），切点 347 在其后、深度为 0。此为既有源问题，是否修由上层决定，本次不改源、拼接逐字保留。

## 3. loader（loader-parts/，3 part）

源 `app/loader.js` 171行/16662字节，sha256 `d1f6d4a8a5315c4e233f6658f7489b4a72073b37b8585a7ab0dc5bfd17535348`。文件实际顺序为 IDB层→清单→启动（任务列序 IDB/启动/清单与文件序不同，按文件序切以保拼接一致）：

| part | 源行范围 | 行/字节 | 内容 | sha256 |
|---|---|---|---|---|
| `part-01-idb.js` | 1–132 | 132/7425 | IIFE 开头+IDB 存储层：openDb/idbGet/idbPut/idbFlush/idbLastError、per-key 泵/flush 契约，至 `window.dscjIdb` 导出（131–132行） | `e724eeb5af8eb431e431dd157a6b3e1a6f104aaaab2534cd25dd480bfe0ff89a` |
| `part-02-modules.js` | 133–133 | 1/6924 | `var MODULES=[...]` 单行清单（146 个模块路径，首 `modules/products/from-shared-01-core-state-part-01.js`，尾 `modules/payment/patch-21-dscj-checkout-mempay-js.js`） | `0104bfe8feb952e4e30ffa48d5392d03bc0d373a4af74b570e09c926119cd7bf` |
| `part-03-boot.js` | 134–171 | 38/2313 | 启动：runMain 顺序加载 MODULES、dscjDb 直启、IDB/localStorage rev 比对预载、IIFE 关闭 | `e9cf6c588e6c796569f195ff29cfec6e69af23a3ee299383cf193f1b76ca31e0` |

验证：三 part 顺序拼接 sha256 = 源 `d1f6d4a8a5315c4e233f6658f7489b4a72073b37b8585a7ab0dc5bfd17535348`（一致）；拼接文件与源文件均 `node --check` 通过。单 part 不可独立执行/检查（part-01 未闭合 IIFE、part-03 含关闭括号），只能拼接后使用。

## 4. markup 核查登记（index.html，未切分）

源 `index.html` 77行/56716字节，sha256 `46a340aa8b4d2e6cd36deed613b81a6f207e4d2304ce2ac9bf3dedfa18a926bc`，标题「点食成金收银点餐系统」，`app-version` v1.0.90。结构：

- 1–7行 head 头：doctype、`<html lang="zh-CN">`、charset、CSP meta（3行）、app-version（4行）、viewport（5行）、color-scheme/theme-color/PWA meta+manifest+apple-touch-icon base64（6行，43742字符全文件最长行）、icon+title（7行）。
- 8–50行样式表：46 个 `<link rel=stylesheet>`，与 `shared/css/` 下 46 个 css 文件一一对应（无漏链、无链向不存在文件）；顺序即层叠顺序：01-base-tables、02-nav-home、03-order-member、04-theme-keyboard-a/b、05-miniapp-glass-a/b、06-login-reports-fix-a/b，其后 02-klm-fix 与 03–38 号 dscj 修复层。11–13行每行含 a/b 两个 link。
- 51行 `</head><body>`；52行 `#bgLayer`；53–68行 `#app>main`：`#langBar`（55）、顶栏 `#top`（56–63，品牌 `#sysBrand/#sbSeal/#sysBrandName/#storeName`、`#clock`、全局搜索 `#globalSearch/#globalResults`、`#viewTitle`、等位/告警/终端/登录/返回/最小化/消息/设置/语言等按钮）、`#maintBar`（64）、`#winTabs`（65）、`#view`（66，主视图挂载点）。
- 69–74行 body 尾浮层：`#verPanelWrap>#verPanel`（69）、`#mask>#modalBox`（70）、`#kb` 触摸键盘（71）、`#toast`（72）、`#joinFab` 办会员（73，内嵌 SVG）、`#aiFab` 小助手（74，4700字符，内嵌猫 SVG 与 `#catBubble/#catOutfit/#catName/#catStatus`）。
- 75–77行脚本与收尾：`shared/00-qrcode.js`（75）、`app/loader.js`（76）、`</body></html>`（77）。无内联 script 块。
- id 共 45 个、全部唯一（无重复 id）：`bgLayer`, `app`, `langBar`, `top`, `sysBrand`, `sbSeal`, `sysBrandName`, `storeName`, `clock`, `globalSearch`, `globalResults`, `viewTitle`, `waitTopBtn`, `storeAlertBtn`, `printAlertBtn`, `printAlertClose`, `termTopBtn`, `termTopDot`, `loginChip`, `backBtn`, `minBtn`, `bellBtn`, `bellDot`, `topSetWrap`, `topSetBtn`, `topSetMenu`, `topLangBtn`, `topLangArrow`, `topLangMenu`, `fabRestoreBtn`, `maintBar`, `winTabs`, `view`, `verPanelWrap`, `verPanel`, `mask`, `modalBox`, `kb`, `toast`, `joinFab`, `aiFab`, `catBubble`, `catOutfit`, `catName`, `catStatus`。
- 结论：77 行是长行压缩形态（6行 base64 图标、74行 SVG、62行顶栏按钮群），结构完整、无需按行切分；如后续深拆 markup，应按 head/样式链/顶栏/浮层/脚本五段在行边界切，6、62、74 三长行不可行内切。

## 5. 汇总

- products：6 函数抽取+依赖登记，splice-back 6/6 一致，node --check 6/6。
- CSS：9 源（>350行）→19 part，全部 ≤350 行、规则边界切分、拼接 sha 9/9 一致；登记 01-base-tables 10 处游离 `}` 源缺陷（未改）。
- loader：171行→3 part（IDB 1–132 / 清单 133 / 启动 134–171），拼接 sha 一致，拼接 node --check 通过。
- markup：77行结构核查登记完毕，未切分。源文件全程未改。
