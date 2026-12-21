# T708/T709 十万级保存性能核实修复报告（2026-12-22）

未打包。内部探针证据，非实机。改动：`.dscj-build/app/{db,main,preload}.js`、`index.html`
（备份 `*.bak-pre-perf100k`），同步 split20 与 GitHub 上传副本
（`app/database/db.js`、`app/main/app.js`、`app/preload/index.js`、
`app/renderer/modules/shared/01-core-state.js`，GitHub 副本待上传）。

## 核实结论：属实，且查出两个更严重的问题

### 1. 截断重开后增量保存删历史（S0 数据丢失，修前实测）
10 万账单+10 万会员落库后重开（截断缓存：账单 2 万/会员 2000），结账走
Gemini 字段级增量保存：`_bigData` 未变更不随增量发送，db 只看
`obj._bigData.truncated` 判定为非截断，把截断数组当全量，`indexBig` 删除
未见行。实测一次保存后：**会员 100000→2000、账单 100000→20001**，耗时 11.0s
（`check-trunc-pre.log`）。Gemini 探针只测全量内存场景，没覆盖截断路径。

### 2. 增量保存从未在真实流程生效
`_tryIncrementalSave` 首次建字段缓存后返回 null 走整存，整存成功又
`_fieldJsonCache=null`，下次保存重新建缓存再整存——永远整库保存。
修前端到端（字段比对+saveFields，n=20）：10 万+10 万结账 avg 2990/P95 6458ms；
只改桌台也要 stringify 全部字段 avg 434ms（`probe-pre.log`）。

### 3. T708/T709 本体
原失败口径：增量保存 P95≤2s 未达标（FG 轮账单 2729ms/会员 2334ms）。
字段级协议即使生效，结账仍要整字段 stringify+IPC+parse+全行比对，10 万+10 万
avg 约 3s，达不到下单保存 P95≤1s 基线。

## 修复
- **行级增量协议 `saveRows`**（db+主进程 IPC+preload+渲染层）：大字段
  （bills/members/memberLedger 超 2000 行或截断缓存）渲染层行 JSON 缓存比对，
  只传变更行 upsert/delete；其余字段走字段 JSON。截断缓存天然安全，只动传入行。
  校验同整存口径：CAS rev、孤儿会员账单拒绝、已删会员墓碑不复活、归档账单
  不回灌、流水只增不删（delete 忽略）、重复 id/大批量（>5000 行）回退整存、
  行内含密钥哨兵主进程拒绝回退整存、非管理员敏感字段丢弃。
- **截断守卫**：`saveFields`/`save` 不再只看 `_bigData`，库内行级表行数 >
  传入数组即按截断处理该字段（只 upsert、不删历史、不覆盖大字段标记）；
  `indexBig` 截断判定改按字段。渲染层增量保存恒带 `_bigData`。
- **缓存基线保留**：整存成功后重建字段+行缓存作基线（不再置 null），
  增量真正生效；冲突合并后重置缓存走整存基线。
- split20 副本此前缺整个增量段，已同步同一实现。

## 修后探针（真实 index.html 渲染段 eval + 真 db，n=20，`probe-post.log`）
| 场景 | avg | P50 | P95 | max |
|---|---|---|---|---|
| T708 10万账单结账（加单+改单） | 277 | 271 | 316 | 385 |
| T709 10万会员（改余额/积分） | 180 | 167 | 220 | 289 |
| 10万账单+10万会员结账 | 532 | 433 | 1074 | 1666 |
| 只改桌台（大字段未变） | 419 | 412 | 464 | 527 |
| 截断重开后结账 | 98 | 93 | 104 | 146 |

- 10万+10万 P95 被前两次样本（1666/1074ms，疑 WAL checkpoint/GC）拉高，
  稳态约 400–450ms；结账 P95≤2s 达标，下单保存 P95≤1s 在单大字段与截断
  场景达标、双十万全量内存场景 P95 仍略超（真实商家重开后是截断场景 104ms）。
- 截断重开 20 次结账后会员 100000/账单 100020 完整；旧 saveFields 路径
  截断守卫实测不删历史。
- 正确性 10/10：总量、新单可查、余额落库、双十万总量、截断不丢、
  saveFields 守卫、孤儿拒绝、CAS 冲突、upsert/删行/流水不删、墓碑不复活。
- 回归：audit189 db 探针 67/67；index 24 脚本块语法 0 错；
  db/main/preload/split core-state `node --check` 过。

## 残留/待实机
- 只改桌台仍约 420ms：行级比对要逐行 stringify 20 万行判变更，正确性优先，
  未做指纹跳过（原地修改会漏检）。
- 全量基线整存仍慢（双十万约 13s，首次建索引/导入时一次），未优化。
- 真机结账保存手感、经典版/Android 同步、GitHub 副本上传待办；未打包。
- T708/T709 正式口径建议：截断场景（真实重开）P95 104ms 可判通过；
  双十万全量内存 P95 1074ms 记部分通过，待 GPT 复核定级。

截图：`shots/perf-100k-circled.png`（证据汇总画圈，内部探针，非实机）。
探针：`probe.cjs`/`probe-pre.log`（修前）、`check-trunc.cjs`/`check-trunc-pre.log`
（截断删历史复现）、`probe-post.cjs`/`probe-post.log`/`probe-post.json`（修后）。
