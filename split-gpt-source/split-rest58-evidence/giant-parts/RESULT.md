# 深拆巨型函数（非 patch 13 个）结果

日期: 2026-12-22 · 清单 `~/workspace/proactivity/split-gpt/giant-functions.csv`（19 个）
跳过 patch-04~09 的 6 个 boot（bkBoot/bfBoot/cfBoot/rtBoot/fc2Boot/mtBoot），
只做其余 13 个。源只读 `~/workspace/proactivity/split-gpt/app/`，**源未改**
（13 个源文件 sha256 与切分前一致，见 manifest.csv 的 source_sha256）。

## 方法（保作用域拼接式）

- 每函数所在文件整文件切成 part，每 part ≤350 行（实际最大 341 行），
  共 13 文件 → 35 个 part。
- 切点全部选在巨型函数**内部**的逻辑段/语句边界：注释段头、switch case、
  `if(sub===…)` 报表分支、路由分支、内层函数结束、卡片段结束；
  不切在模板字符串/块注释/多行表达式中间，不切在 if/else 之间。
  函数跨度（起止行）与 giant-functions.csv 登记行数逐个交叉核对一致。
- part 不加任何头注释、不改一字：按 part-01→part-NN 顺序拼接与原文件
  **逐字节一致**，作用域靠拼接保真（函数体/闭包不拆到不同作用域）。
  ⚠️ part 是片段，**不可单独加载执行**；拼接后的整文件才是等价单元。
- 输出按源相对路径镜像：`giant-parts/<源路径去 .js 后缀>/part-01.js…`
  例 `renderer/modules/finance/11-reports-data/part-06/part-01.js`。
- 可复现：`split.py`（切点表在内，重跑重新生成 part + manifest 并自验）。

## 明细

| 函数 | 源文件 | 函数行 | 文件行 | part 行数 | 切点（该行后切 → 下一段） |
|---|---|---|---|---|---|
| vData | renderer/modules/finance/11-reports-data/part-06.js | 2–813 (812) | 813 | 274/275/264 | 274→营收趋势+支付情况；549→报表补全（周报/年报/…） |
| vStock | renderer/modules/inventory/14-stock/part-06.js | 2–809 (808) | 809 | 260/284/265 | 260→stockTab="buy" 入库/采购；544→stockTab="transfer" 调拨领料 |
| handleMemberAct | renderer/modules/cashier/21-actions-b/part-07.js | 3–788 (786) | 788 | 246/266/276 | 246→case member-recharge；512→case member-points-do |
| repBizTable | renderer/modules/finance/11-reports-data/part-02.js | 234–857 (624) | 857 | 283/288/286 | 283→sub="支付渠道手续费"；571→sub="押金签单挂账" |
| createToolsAgent | tools-agent/tools-agent.js | 148–771 (624) | 774 | 265/249/260 | 265→async status()；514→dbSeen/pushDbOrder 点餐宝订单段 |
| repMemberTable | renderer/modules/finance/11-reports-data/part-03.js | 2–569 (568) | 734 | 257/243/234 | 257→sub="会员信息报表"；500→sub="RFM分群" |
| vReserve | renderer/modules/tables/10-home-reserve-delivery/part-04.js | 95–655 (561) | 727 | 246/239/242 | 246→新增预订；485→闲钟空档 |
| kdsHttpHandler | main/network/kds-http.js | 32–541 (510) | 589 | 316/273 | 316→GET /waiter/pay/query（pay/create 分支结束之后） |
| vMarketing | renderer/modules/marketing/12-marketing/part-02.js | 272–756 (485) | 756 | 288/206/262 | 288→活动列表；494→券包/权益包/… |
| vCustom | renderer/modules/settings/17-store-miniapp-system/part-04.js | 78–561 (484) | 561 | 276/285 | 276→小助手外观卡段（发光特效卡结束之后） |
| finishCheckoutNow | renderer/modules/cashier/06-order-checkout/part-04.js | 2–469 (468) | 602 | 299/303 | 299→会员积分/累计段（库存预警块结束之后） |
| vMonitor | renderer/modules/devices/16-devices-monitor/part-02.js | 141–597 (457) | 800 | 282/177/341 | 282→店面接入设备；459→AP网络情况卡段 |
| vSystem | renderer/modules/shared/19-actions-a/part-05.js | 2–455 (454) | 475 | 261/214 | 261→语音播报·小助手卡段 |

注: vMonitor 第二 part 只有 177 行、第三 part 341 行，是因为 AP 网络情况卡
是单个 `h+=` 长语句（460–595 行），中间没有语句边界可切，只能在卡前（459）
切；仍满足 ≤350 行。

## 验证（全部实跑，内部验证，非实机）

| 项 | 结果 |
|---|---|
| 拼接 sha256 == 原文件 sha256 | 13/13 一致（split.py 自验 + 独立 shell `cat` 拼接复验，均逐字节相等） |
| node --check 原文件 | 13/13 pass（node v24.22.1） |
| node --check 拼接结果 | 13/13 pass |
| 每 part ≤350 行 | 35/35，最大 341 行（vMonitor part-03） |
| part 行号区间连续覆盖整文件 | 13/13（manifest start/end_line 核对 + wc -l 复核） |
| 源文件未改 | 13 个源 sha256 切分前后一致 |

## 产物

- `manifest.csv`：35 行（每 part 一行）：函数、源文件、函数起止行、源行数/
  sha256、part 文件/行号区间/行数/字节数/sha256、切点与下一段说明、
  拼接 sha256 与 node --check 结果。
- `split.py`：可复现切分+验证脚本（切点表、断言切点在函数内、≤350 行）。
- 35 个 part 文件（路径见 manifest 的 part_file 列）。

## 边界（如实）

- 本轮是**拼接式深拆**：证明的是切分后拼接与原文件逐字节等价、语法成立；
  没有把 part 接入 loader，也没有做运行时/真机回归，不冒充已上线或已实测。
  若要让 part 成为可独立加载的模块（改 loader 顺序/作用域），须另行批准
  并做完整运行回归 + GPT 确认。
- patch-04~09 的 6 个 boot 按任务要求未动。
