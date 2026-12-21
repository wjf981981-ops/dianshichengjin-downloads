# 数据层深拆 (split-deep)

- `database/backup/backup-files.js` 原db.js 85-308行 备份校验/加密/身份文件/损坏恢复/迁移前备份 (函数13)
- `database/schema/schema-open.js` 原db.js 309-653行 表结构/约束迁移/开库/预编译语句/事务 (函数7)
- `database/repositories/images-big.js` 原db.js 654-1239行 图片外置/字段校验/大表索引查询 (函数28)
- `database/transactions/state-save.js` 原db.js 1240-1845行 分片备份/载入/保存/增量保存 (函数7)
- `database/backup/backup-restore.js` 原db.js 1846-2207行 备份/恢复/图片同步/库信息 (函数13)
- `database/repositories/kds.js` 原db.js 2208-2869行 KDS 订单/事件/设备/员工 (函数37)
- `database/repositories/waiter.js` 原db.js 2870-3123行 服务员快照/订单/支付单 (函数11)
- `database/repositories/multi-machine.js` 原db.js 3130-3957行 多机同步/跨店会员/跨店库存调拨 (函数35)

入口 `db.js` 只建 ctx 并按原行序注册模块; 另有 `shared/image-validate.js`、`transactions/busy-close.js`。
