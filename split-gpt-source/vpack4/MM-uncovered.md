# multi-machine 未覆盖清单 (如实)

- 大数据模式 members/bills/memberLedger 行级表快照路径 (mmBigSnapshot/mmBatchGet/mmBatchPut/mmCrossUpsertBigMember) 未双跑: 探针为小状态; 仅函数逐字相等+既有 probe-db 67/67 覆盖部分。
- HTTP 层 (main/network/multi-machine.js 路由/鉴权中间件) 未双跑, 仅 IPC/路由静态映射。
- 真双机局域网、断网重连、并发同字段冲突时序未测 (headless 单进程)。
- 生产 better-sqlite3 未用: 探针 node:sqlite 适配同接口。
- token 过期/配对锁定衰减的时间路径未等时验证 (常量逐字相等)。
- 归一化字段: token/pairCode/hash/rev/时间戳等易变值只比存在性与结构, 不比原值。
