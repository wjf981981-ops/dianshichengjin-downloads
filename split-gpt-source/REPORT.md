# 按 GPT 标准改深拆报告 (split-gpt)

日期: 2026-12-22 · 独立副本 `workspace/proactivity/split-gpt/app/`(split-deep2 基础上按 GPT/Gemini 逻辑边界标准改)
**未打包, 原可用版未动** (index.html sha256 `c2935480…`, main.js `281c87c7…`, db.js `4c7ce757…`)。
GPT 标准: 按逻辑边界(安全/宿主、资金/账务、履约/基础设施)拆, 不按行数硬切; 冻结契约
(loader 顺序/IPC/DB ctx/save() 唯一持久化); 不改业务行为; 证据可复现。转正须老公拍板 + GPT 确认。

## 本轮真改 (可验证)

1. **逻辑边界**: 全 183 JS 按域分类 `domain-manifest.csv` 覆盖 100%:
   security 9 / funds 27 / fulfillment 76 / shared 71; 边界与红线见 `BOUNDARIES.md`。
2. **products 抽取**: INDEX 48 函数中 **42 个顶层函数逐字抽到** `modules/products/from-*.js`(19 文件),
   loader 中紧贴原文件之前加载(定义时点不晚于原版), 原文件留注释指针;
   loader 127 → **146**, 延迟队列触发点同步移到 patch-01 之前(下标 125)。
   未抽 6 个在补丁闭包内(bfAddDish/bfAddDishes/bkDishBatchBadge/bkIsDrinkDish/fc2OptDish/rtFindDish),
   强抽改作用域, 已在 products/INDEX.md 逐项登记。
3. **ctx 耦合**: 数据层 multi-machine 885 行 → 聚合入口 + 四文件
   (mm-sync-core/mm-sync-apply/mm-cross-member/mm-cross-inventory, audit-fail 已验证版合入本副本);
   `app/database/CTX.md` 224 字段提供方→消费方清单入副本; ctx 形状未改(行为不变优先)。
4. **补丁闭包**: 21 个补丁登记 `patch-registry.csv`(每补丁=一业态/单功能边界, 只 wrap 原函数);
   探针验补丁间零互引。7 个大闭包(925–1,147 行, patch-04~09+12)内部是单 boot 函数+闭包共享局部,
   本轮**不强拆**(命名空间改写须逐业态真机回归, 未做不冒充); 边界已冻结登记。
5. **巨型函数**: >400 行共 19 个登记 `giant-functions.csv`(补丁 boot 6 个 900–1,083 行,
   vData 812/vStock 808/handleMemberAct 786 等视图/动作函数); 本轮**未切函数内部**
   (共享局部变量多, 强切改行为风险高), 登记+域归属已明, 下一步逐个抽纯计算段须 GPT 确认后做。

## 回归 (内部验证, 非实机, 全部实跑)

| 项 | 结果 |
|---|---|
| 边界探针 tests/probe-boundaries.cjs | **8/8** (loader 146 齐全/defer/products 一次定义+顺序/语法 183/域覆盖/补丁零互引/ctx 四分) |
| 渲染探针 tests/probe-renderer.cjs | **21/21** (Chromium 加载 146/146, pageerror 0, 登录 23 磁贴, 模块巡检 23/23, 主链开台→点菜→送单→结账现金账单已付) |
| 数据探针 tests/probe-db.cjs | **67/67** |
| 等价探针 tests/probe-equiv.cjs | **EQUIV PASS** |
| 原可用版 | 哈希不变, 未打包 |

生成器 `build-gpt.cjs` 可重复生成(输入 split-deep2 + audit-fail database 只读)。
截图(红圈): `shots/split-gpt-circled.png`(主链结账后界面, 红圈圈结账区)。

## 未完成/边界 (如实, 不冒充通过)

- 补丁大闭包 7 个、巨型函数内部未拆(理由见上); products 余 6 函数在闭包内。
- 三版打包适配未做, Electron/安卓/经典版真机未验; 正式放行维持 NO-GO, 待 GPT V01–V10 复核本 SHA。
- GitHub: `split-gpt-source/` (SHA 见推送记录 README-PUSH.md)。
