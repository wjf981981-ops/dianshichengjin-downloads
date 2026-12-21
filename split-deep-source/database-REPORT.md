# 审核不通过项之二处理报告: 数据层拆分 (multi-machine / migrateConstraints / ctx 清单)

日期: 2026-12-22 | 范围: 独立副本 `~/workspace/proactivity/audit-fail-fix/database/`
边界: 未动 split-deep 原副本 (md5 核验见 §5)、未动原可用版、未打包、未用浏览器/GitHub。

## 1. 核实结论 (三项均属实)

| 项 | 核实证据 |
|---|---|
| multi-machine.js 885 行职责混合 | `split-deep/app/database/repositories/multi-machine.js` 实测 885 行、35 函数, 混三职责: 多机同步核心/配对鉴权 (18-243行)、同步应用 CAS (244-477)、跨店会员 (478-653)、跨店库存 (654-848)。INDEX.md 自述"多机同步/跨店会员/跨店库存调拨 (函数35)" |
| migrateConstraints 未单独成文件 | 在 `schema/schema-open.js` 95-185 行内 (371 行文件); `migrations/` 只有 README 自述"未单独成文件" |
| ctx 集中耦合清单缺失 | 全数据层无 ctx 清单/矩阵文件; ctx 为单例可变袋 (常量+可变状态+预编译语句+全部跨模块函数), 仅靠各文件头转发声明 |

## 2. 修法 (最小安全拆分, 函数体逐字未改写)

先整目录复制 `split-deep/app/database` -> `audit-fail-fix/database` (diff 验 identical),
只在副本内改。切分方式与既有 split-deep 同构: `register(ctx)` + 解构注入 +
`const f=(...a)=>ctx.f(...a)` 转发 + 尾部 `Object.assign(ctx,{...})` 与本地名重绑。

### 2.1 multi-machine 再分 (885 -> 聚合 11 + 四文件)

| 新文件 | 行 | 原 multi-machine 行段 | 函数 |
|---|---|---|---|
| repositories/mm-sync-core.js | 250 | 18-243 字段原语/配对/鉴权/设备 (含 MM_ALLOW 等常量写入) | 16 |
| repositories/mm-sync-apply.js | 260 | 244-477 hash/拉取/批量/会员守卫/mmApply | 8 |
| repositories/mm-cross-member.js | 196 | 478-653 跨店会员查询/核销 | 6 |
| repositories/mm-cross-inventory.js | 210 | 654-848 跨店库存汇总/批次/调拨 | 5 |
| repositories/multi-machine.js | 11 | 聚合入口, 按原行序注册上四文件 | 0 (35 不变) |

- db.js 入口不变 (仍 require multi-machine.js); 注册顺序 = 原行序, 常量写入时点不变。
- 跨段裸调用改 ctx 转发 (如 mm-sync-apply 转发 mmFieldVal; mm-cross-inventory 转发
  mmFieldVal/mmSetField/mmCrossParseNonNeg), 与原尾部重绑语义一致 (调用时解析 ctx,
  busyRetry 包装 mmApply 后内部调用仍走 ctx)。
- 35 个导出函数名与顺序经脚本断言与原 Object.assign 清单完全一致。

### 2.2 migrateConstraints 独立成文件

| 文件 | 修前 | 修后 |
|---|---|---|
| migrations/migrate-constraints.js | 不存在 | 132 行: createTriggers/validNumericText/migrateConstraints (原 schema-open 64-185 行逐字) |
| schema/schema-open.js | 371 行 / 7 函数 | 247 行 / 4 函数 (ensureSentinel/open/prepareStmts/writeTx) |

- createTriggers 随迁移一并移入: 它在数据层内仅被 migrateConstraints 调用
  (原 98/173 行), 若留在 schema-open, 迁移文件须经 ctx 转发调用, 但 schema-open
  注册期即顶层执行 open()->migrateConstraints(), 此时 ctx.createTriggers 尚未赋值
  (尾部 Object.assign 未执行), 会断。合移避免时序垫片。
- schema-open 在原位置 (原 64 行处) `require('../migrations/migrate-constraints.js')(ctx)`,
  注册时点不变 (开库执行前); open() 裸调用 migrateConstraints 改一行 ctx 转发声明
  (首跑探针抓到缺此转发导致开库失败, 已补并复测通过, 见 §4)。
- 依赖: 迁移文件仅解构 `path`, 其余经 ctx.db/TABLE_DDL/INDEX_DDL/_preMigrationBackup。

### 2.3 ctx 字段清单 / 依赖矩阵

新增 `database/CTX.md` (284 行), 静态扫描全目录 .js 生成:
- 注册顺序与时序耦合说明 (schema 注册期执行开库; kds<->waiter 双向转发靠调用时解析)。
- 模块依赖矩阵: 每模块行数/解构注入/转发入/写 ctx 字段/导出函数数。
- 字段清单: 224 个 ctx 字段名, 逐字段提供方 -> 消费方; db.js 注入/初值 23 个。
- 结果: 读但无提供方 = 无; 提供但模块层内无人读 = busyRetry/close
  (busyRetry 由 db.js 包装时读, close 为对外 API)。
- 局限已写明: 正则静态扫描, 注释/字符串中 ctx.X 可能误计; 动态 ctx[n] 仅 db.js
  busyRetry 包装一处。本次未改变 ctx 形状 (行为不变优先), 清单使耦合可见;
  后续收窄建议 (常量/语句只读注入、状态按归属拆子对象) 已记入 CTX.md, 需另行验证。

另更新副本内 INDEX.md、migrations/README.md、repositories/README.md、schema/README.md
与新结构一致。其余文件与 split-deep 逐字节相同 (diff 仅上述文件, 见 §5)。

## 3. 逐字等价证明 (静态)

脚本断言五段原文均为新文件的连续子串 (函数体零改写):
mm-sync-core / mm-sync-apply / mm-cross-member / mm-cross-inventory /
migrate-constraints 全部 `verbatim-substring True`。
新增内容仅: 文件头注释、register 包装、解构/转发声明、尾部 Object.assign+重绑、
聚合入口、schema-open 的 require 行与 migrateConstraints 转发一行。
全部新/改文件 `node --check` 通过。

## 4. 探针证据 (复用 split-deep/tests, 改指副本; 探针在 audit-fail-fix/tests/)

环境: node v24.22.1, node:sqlite 垫片 (同原探针), 临时目录库, 不碰正式数据。

| 探针 | 内容 | 结果 |
|---|---|---|
| probe-db.cjs (原样改 APP 路径) | 跨店核销负数/幂等/原子回滚、大数据会员/流水、库存调拨单位/原子、KDS 状态白名单、备份校验和故障注入、混合大小模式、waiter 支付/退菜 | **67 pass / 0 fail** (split-deep 基线同跑亦 67/0) |
| probe-equiv-splitdeep.cjs | split-deep vs 本副本同操作序列 (save/load/saveFields/bigStats/mmHashes/kds/nonce/waiter/跨店查询/备份/重开) | **EQUIV PASS** |
| probe-equiv-orig.cjs | 原可用版 db.js (~/.dscj-build/app/db.js) vs 本副本同序列 | **EQUIV PASS** |
| probe-migration-mm.cjs (新增定向) | (1) 旧宽松表+非法数值('abc'/'12x')+孤儿账单首次开库迁移: constraint_v=1、bad 行 balance 落 0/points 12、孤儿 member_id 置 ''、_quarantine invalid_numeric:balance,points、触发器/表清单 (2) 多机配对/鉴权/撤销 + mmApply CAS 成功与冲突 | **MIGRATION EQUIV PASS** (仅 at 时间戳归一) / **MM-PAIR-APPLY EQUIV PASS** (随机配对码/token 只比形状) |

过程记录: 首跑 probe-db 失败 (seed save: qMeta undefined), 根因 schema-open
open() 裸调用已抽出的 migrateConstraints 缺转发 -> 开库失败跳过 prepareStmts。
补一行转发后 67/67。说明探针能抓此类断裂, 非空跑。

## 5. 未动原副本核验

split-deep 三文件 md5 修前修后一致:
- repositories/multi-machine.js `e25a12650e4faea6e94c20c87d93632a`
- schema/schema-open.js `8b0247778564d02afb234b72feec4723`
- db.js `63f29578bb3faa4268445f6096b1703d`

副本 vs split-deep diff 仅: 新增 CTX.md、migrations/migrate-constraints.js、
repositories/mm-*.js (4); 改动 multi-machine.js (聚合)、schema/schema-open.js、
INDEX.md 与三处 README。其余文件 identical。

## 6. 边界与未验

- 本副本未打包、未接入可用版、未做真机/Windows/better-sqlite3 实测; 探针为
  node:sqlite 垫片 + 临时库, 等价结论限于探针覆盖的操作序列。
- ctx 形状未收窄 (只补清单); images-big 623 行、kds 709 行、state-save 639 行
  仍偏大, 不在本项范围, 未动。
- 采纳与否待拍板; 采纳时建议整目录替换数据层并重跑本探针组 + 打包门禁,
  不要只挑单个文件 (聚合入口与转发声明成套)。
