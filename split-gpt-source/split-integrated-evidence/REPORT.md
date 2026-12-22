# 拆分接loader整合完整源码副本报告（2026-12-22）

副本 `split-integrated/`，正式版未覆盖、未打包、未部署，NO-GO维持。

## 整合
- 基座 split-gpt/app（271文件）+ split-rest58 剩余5.8% parts 入源码树：30组 *.parts（patch7×5、巨型13组、CSS9组、loader3 part），products余6抽出登记 `closure-extracted/`。
- 源码树 app/ 339文件（js241/css56/md40/html2），最大part≤347行（rest58登记）。
- md5hex双定义入树修复：print版改名 md5hexPrint，调用方不变（devices版为原全局赢家，零行为变化）；verify验单定义。
- build.cjs：构建时30组parts按序合并回loader目标文件，loader清单146不变；三版同源构建 dist/{luxury,classic,android}/app，各277文件+MANIFEST.json（逐文件sha256）。
- classic/android注入 hide13+no-effects 标记（__DSCJ_HIDE13__/__DSCJ_NO_EFFECTS__），luxury无hide。注：标记注入为构建层，UI实际隐藏逻辑沿用正式版既有机制，真机未验。

## 验证（实跑，headless非真机）
- verify.cjs 三版各6/6：全JS语法、loader146齐全、edition标记、hide/no-effects、md5hex单定义。
- probe-renderer（luxury dist）：21/21，Chromium加载146/146、pageerror0、登录23磁贴、模块巡检23/23、主链开台→点菜→送单→结账现金账单已付。
- probe-db 67/67；probe-equiv EQUIV PASS。
- 原始日志 logs/。

## 边界
Linux headless，非Windows/Android/经典真机；三版安装包未打（Electron33/22、APK构建未跑）；正式版哈希本轮未动（并发其他工作可能推进，以正式树为准）；GPT复核未做。下一步：GPT按V04标准复核本SHA，三版打包须老公批准。
