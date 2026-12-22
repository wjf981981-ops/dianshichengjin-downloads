# V03 multi-machine 等价六类证据 (vpack4)

基准: V02 已通过 (cc26dec vpack3); 本包只补 GPT 要求的 multi-machine 六类。

1. 文件/入口映射: MM-mapping.csv (35 函数原版行号->四分文件行号, 逐字相等 35/35) + MM-entry.md (入口/注册顺序/常量)
2. IPC 映射: MM-ipc.csv (preload->ipcMain.handle->db.mm* 调用链 + db.js exports)
3. 输入输出对照: probe-mm-equiv.cjs 同输入双跑 34 步, 每步归一化输出深比较
4. 状态变化对照: 每步后两 store_key 全量状态深比较 (34/34 same)
5. 未覆盖清单: MM-uncovered.md (大数据行级/HTTP层/真双机/并发/过期时间路径)
6. 可重复测试+原始日志: probe 双跑 logs/probe-mm-equiv-run1/2.log 均 RESULT PASS 34/34; gate-v03-mm.cjs + logs/gate-v03-mm.log

边界: headless node:sqlite 非真机/非生产 better-sqlite3; NO-GO 维持, 待 GPT 以新 SHA 复核, 不自称 V03 通过。
