# CHECKLIST
- [x] 事务持久失败回滚：withRollback 全量快照，注入 rename 失败验证
- [x] backup 路径穿越防护：纯文件名 + restore 限隔离根真实路径
- [x] restore 失败回滚：校验/持久失败均回滚含 members，恢复前备份保留
- [x] 隔离白名单真实路径：段级匹配/显式 allowedRoots，子串不放行
- [x] 四类失败注入测试 + 原 22 项回归，27 PASS（logs/test.log）
- [x] 每文件≤500、函数≤80（AST 门禁 logs/size-gate.log）
- [x] 未碰正式数据/未合并/未换包/未真机/未部署，834 NO-GO
- [ ] GPT 代码审（待送）
- [ ] 底座 P0 正式关闭登记（未做）
