# multi-machine 入口/常量映射

- 原版: split-deep2-source/app/database/repositories/multi-machine.js 886行 sha256=20d41ebc9e90417851c745e495cc80eff57fc0ef66c61bf74ea22fd72fc1279a
- 四分入口: app/database/repositories/multi-machine.js 11行, 注册顺序 mm-sync-core -> mm-sync-apply -> mm-cross-member -> mm-cross-inventory (=原文件行序 18-243/244-477/478-653/654-848)
- db.js 入口不变: require('./repositories/multi-machine.js')(ctx)
- ctx 常量/状态: MM_ALLOW, MM_HOST_ONLY, MM_BOSS_ONLY, MM_STORE_KEYS, MM_EXCLUDE, _pairCodePlain, _pairCodeExpiresAt, MM_TOKEN_TTL_MS, MM_PAIR_MAX_FAIL, MM_PAIR_LOCK_MS, MM_PAIR_DECAY_MS, mmR3 (mm-sync-core 注册时写入, 与原版同一时点; mmR3 在 mm-cross-inventory)
- 函数 35 个, 逐字相等 35/35 (MM-mapping.csv)
- 入口文件 sha256=2089610daa1a5d7712950b91e735af14d17d12cfd3d90b1263565468885c4a3e
