# 剩下5.8%深拆报告（2026-12-22）

深拆副本 `split-rest58/`，正式版未覆盖（index/main/db哈希拆前拆后一致，sha256 -c OK）。
方法：保作用域拼接式——子文件按逻辑段切分、按序拼接与原文件逐字节一致（sha256+cmp），不改作用域不改行为。part不可单独加载，须拼接/构建时合并；未接loader、未打包、未转正、NO-GO维持。

## 逐项
- 7 patch闭包：patch-04~09+12 → 35 part（每patch 5 part，最大313行），拼接7/7一致，node--check过。明细 patch-parts/RESULT.md
- 19巨型函数：6 boot在patch内随上项切；余13 → 35 part（最大341行），拼接13/13一致，语法13/13。明细 giant-parts/RESULT.md
- products余6：bfAddDish/bfAddDishes/bkDishBatchBadge/bkIsDrinkDish/fc2OptDish/rtFindDish 原文抽出+闭包依赖登记，拼回原位一致，语法6/6。明细 misc-parts-RESULT.md
- CSS：9个>350行源 → 19 part（最大347行），拼接9/9一致。登记源缺陷：01-base-tables.css 10处顶层游离`}`，animation:none不生效，未改。
- loader：171行→3 part（IDB/清单/启动），拼接一致语法过。
- markup：index.html 77行结构登记（46样式链/45 id唯一/无内联script），长行不可行内切。

## 逐模块测试（实跑）
- 拼接等价：patch 7/7、giant 13/13、CSS 9/9、loader 1/1、products拼回6/6
- 语法 node--check：全部拼接文件通过
- 边界探针 probe-boundaries 8/8；数据探针 probe-db 67/67；等价探针 EQUIV PASS（TMPDIR改磁盘后；/tmp tmpfs满曾致失败，已记录）
- 正式版哈希不变

## 边界
静态拼接等价+headless探针，非真机；part接loader/构建合并、三版打包、GPT复核未做。覆盖率口径：剩余5.8%已全部切分登记，文件级深拆覆盖不再有未切大块（最大part 347行）。
