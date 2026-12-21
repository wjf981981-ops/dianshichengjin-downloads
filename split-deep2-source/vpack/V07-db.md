# V07 DB 事务/保存/回滚/备份恢复

- probe-db exit 0 (logs/probe-db.log): 跨店核销事务/幂等/负数拒绝/调拨/备份校验等 67 项口径
- probe-equiv exit 0 (logs/probe-equiv.log): 原 db.js vs deep2 database 同序列 save/saveFields/getField/KDS/nonce/跨店/backupNow/重开 等值
- 边界如实: 本机 node:sqlite 适配层, 非 Windows better-sqlite3 实机; 真机备份恢复/换机未验 (V09)
