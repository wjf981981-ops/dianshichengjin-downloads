# 逻辑边界 (GPT/Gemini 标准: 按域不按行数)

冻结契约: loader 顺序 / IPC 通道 / DB ctx 字段 / save() 唯一持久化入口, 改任一须 GPT 确认。

| 域 | 文件数 | 范围 | 红线 |
|---|---|---|---|
| security 安全/宿主 | 9 | main/security, preload, 登录, 25-supply-security | preload 只暴露静态白名单; 密钥不明文进渲染层 |
| funds 资金/账务 | 27 | payment, finance, members, 结账 | 金额整数分口径; 实收/退款/押金/对账状态机冻结 |
| fulfillment 履约/基础设施 | 76 | kitchen/print/waiter/tables/cashier/supply/inventory/多机 | 打印/KDS/多机适配器只经既有 IPC 与 save() |
| shared 共享 | 71 | core/shared/settings 等 | 不得反向依赖补丁层; 全局 S 单例 |

全文件分类见 domain-manifest.csv (183 JS, 覆盖 100%)。
补丁层登记见 patch-registry.csv: 每补丁 = 一个业态/单功能边界, 只 wrap 原函数, 补丁间零引用 (探针验)。
巨型函数登记见 giant-functions.csv (>400 行 19 个, 含补丁 boot 与视图渲染函数)。
ctx 耦合清单见 app/database/CTX.md (224 字段提供方→消费方); multi-machine 已四分, ctx 形状未改。
products 已抽取 42 函数到 modules/products/from-*.js; 未抽 6 个在补丁闭包内。
