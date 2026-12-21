# 豪华版20模块拆分深化报告（split20）

日期：2026-12-21 夜。内部无头验证，实机为准。**单独副本，未打包，原可用版未动**
（index.html sha256 d6bd85b8… 与拆分前一致，80726行）。

## 口径对齐（不糊弄）
- 审计说 index.html 80039行/2949函数；当前可用版 80726行、函数声明2997个
  （含审计修复新增；计数口径不同）。本报告以当前可用版实测为准。
- 逐函数归属共 **3472个函数** = 渲染层2998（split80k 49文件）+ main162 + db145
  + devices19 + tools-agent42 + preload0 + waiter106。
  明细 `functions.csv`（逐行：模块/函数/文件/行号/调用/全局/IPC/S/save/DB），
  机器可读 `deps20.json`，脚本 `analyze.py` 可重跑。

## 20模块函数归属
| 模块 | 函数 | 模块 | 函数 |
|---|---|---|---|
| 01 收银核心 | 406 | 11 KDS厨房 | 88 |
| 02 桌台管理 | 233 | 12 服务员端 | 77 |
| 03 商品管理 | 111 | 13 设备中心 | 98 |
| 04 会员中心 | 173 | 14 员工权限 | 236 |
| 05 优惠营销 | 111 | 15 多机协同 | 184 |
| 06 库存管理 | 177 | 16 系统设置 | 146 |
| 07 采购供应链 | 18 | 17 AI辅助 | 166 |
| 08 支付中心 | 91 | 18 Electron主进程 | 72 |
| 09 财务报表 | 246 | 19 数据访问层 | 79 |
| 10 打印中心 | 259 | 20 公共基础 | 501 |

归属法：函数名关键词优先（1515个），其余按所在文件默认模块（1957个）；
每模块目录有 INDEX.md。⚠ 07/03/11 函数散在库存/设置/登录等文件里，
目录暂无独立文件——下一步逐个抽出并回归，不冒充已抽完。

## 目录（按方案）
`app/`：main/{app.js,window,ipc,security,update,print,devices,network}、
preload/{index.js,api}、renderer/{index.html,app/loader.js,core,components,
modules/<17模块>,shared/css}、database/{db.js,schema,migrations,repositories,
transactions,backup}、tools-agent/、tests/{unit,integration,regression,e2e}、config/。
共118+文件；渲染47 JS按模块归位、43 CSS进 shared/css。
**加载顺序与 split80k 完全一致，只改路径**（loader MODULES 顺序断言47）。
main/app.js 只改 require/preload/页面/waiter/icon/drivers 路径（见 contracts.md）。

## 依赖图要点
- 调用矩阵最重：01→20（175）、02→20（93）、10→20（89）、09→20（86）、
  14→20（84）、15→20（84）、01→17（77）、01→14（73）——公共层是全系统地基，
  抽公共命名空间须最后做、逐步做。完整矩阵 deps20.json matrix。
- 全局：979函数用 S.，226函数调 save()（唯一落盘入口）；window.dscj* 桥17个。
- IPC：主进程87通道 = preload87，一一对应；6个 sendSync 型单列 contracts.md。
- DB：88函数带 DB 引用；db.js 只导出 createDb/todayStr，内部不外露。

## 接口契约
见 `contracts.md`：加载顺序/全局状态/IPC/DB/主进程路径五契约，拆分时不变。

## 回归（拆分版单独测，原版基准同 split80k）
| 项 | 结果 |
|---|---|
| 47模块加载 | 全加载 done，pageerror 0（打印助手127.0.0.1请求失败为无硬件预期） |
| 登录→首页 | 23磁贴全出，文字一致 |
| 23模块逐个打开 | 23/23 非空，pageerror 0，延迟队列零错误 |
| 真点主链 | 开台A2→招牌水煮鱼→送单→结账现金→账单 paid=92 ✓ |
| 语法 | app内54个JS node --check 全过 |
| 审计探针 | audit189 db 67/67、classic A60/B29/D39 全过，修复未回退 |
| 原可用版 | sha256 不变，未打包 |

截图（红圈）：shots/02-home-circled.png、shots/03-chain-circled.png；
模块截图 shots/mod-{biz,reports,members,stock,system}.png。
测试脚本 tests/{verify,sweep,chain}.cjs；构建 build.py 可重复生成。

## 未完成/待拍板（慢工，不图快）
1. main/app.js、database/db.js、动作层21–23 仍整文件，未按函数剪切
   （window/ipc/security/update/print/network、schema/migrations 等目录为契约占位+说明）。
2. products/supply/kitchen 独立文件未抽；618全局var未收命名空间。
3. 经典版/安卓/豪华版打包适配（带 modules/shared 目录）未做，适配前不要用拆分版打包。
4. Electron/安卓/经典版真机未验；是否转正等老公拍板。
