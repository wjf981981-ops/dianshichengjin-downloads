# S1 定点修复包 fix3 报告（2027-01-02）

基线：s1-fix2-20270102（27 PASS）。本包只隔离定点修复 GPT 新增
两项 P0，未碰正式数据、未合并、未换包、未真机、未发布部署。
834 仍 NO-GO（74/14/1/745，关闭+0），底座 P0 正式关闭未登记。
相对 fix2 仅改 app/data/file-store.js、app/data/memory-store.js、
tests/s1.test.js（+logs/文档）。

## 两项修复
1. 串行临界区（file-store.js + memory-store.js）：
   原缺陷：file-store 快照在事务队列外取得，并发失败回滚可能抹掉
   已成功数据；非事务写无统一互斥；memory-store 同理可与事务交错。
   现两层各一条串行队列：file 层读/写/事务/备份/恢复/完整性检查
   全部入队，快照→操作→持久→回滚在同一临界区内完成；memory 层
   所有公开操作入队，事务回调须用 tx 句柄（原始操作不入队防死锁，
   嵌套事务为 savepoint），事务期间外部读写排队、不看中间态。
   原子写 tmp 名加随机后缀，rename 后加目录 fsync。
2. 内部快照含会员 / 对外备份不带会员（memory-store.js）：
   原缺陷：persist() 经 backup() 排除 members，会员重启丢失。
   现严格区分：_internalSnapshot（kind=internal-persist、
   includesMembers=true）仅供同层持久化 store.json，含会员；
   backup()/backupToFile（kind=external-backup）不带会员，且
   restore 拒绝 internal 快照、内部读入拒绝 external 快照。
   对外备份恢复不删除现有会员（备份里没有会员，无权删）。
   旧无 kind 的 store.json 允许迁移读入，下次写入升级为 internal；
   损坏文件直接抛错，不静默清空/覆盖。

## 新增测试（tests/s1.test.js part4，+6，共 33 PASS）
- member write-close-reopen-read：会员写入→重开读回字段一致；
  store.json 为 internal 含 members、对外备份为 external 无
  members；恢复对外备份后新旧会员均保留且重开仍在。
- concurrent puts+tx+audit all persist：30 put+10 事务+10 审计
  并发全成功，订单 40、审计 seq 1..20 连续、链验过、重开一致。
- concurrent fail rollback keeps neighbours：第 2 次持久注入失败
  （put c1 成功、事务 c2 失败回滚、put c3 成功并发），内存与重开
  均 c1/c3/keep/members 在、c2 与其审计不在、链验过。
- outer write queued during transaction：事务未提交时外部 put
  排队未完成、事务内看不到 outer-row，提交后两者重开都在。
- legacy store.json migrates to internal：旧格式读入、写会员后
  升级 internal、重开订单与会员都在。
- memory store serial queue：20 事务+20 put 并发，订单 40、
  审计 20、链验过。
另加强原断言：file store reopen 含 members、good backup restore
后会员保留且重开在。原 27 项回归全过（含四类失败注入）。

## 测试与门禁
node tests/s1.test.js：33 PASS / 0 FAIL（logs/test.log）。
node tools/size-gate.js app tests tools：PASS AST acorn，
files=16 vendorSkipped=1 selftest=PASS（logs/size-gate.log；
createMemoryStore/createFileStore 曾超 80 行已拆分）。
行数 logs/lines.log（最大 tests 432、memory-store 194，均≤500）。
依赖 logs/deps.log：core->data refs 0。

## 边界/未做
单实例假设：同一目录同时只开一个 file-store 实例写，多进程/多
实例文件锁未做（重开验证用第二实例只读核对磁盘状态）。
员工实收可见默认隐藏待罗夏拍板；真 PC SQLite WAL/安卓 IndexedDB
未接（同端口后续），不称真机通过；真支付/打印/短信/硬件未接通；
domain/modules/industry/adapters 属 S2+ 未动；独立 Actions 复跑
未做；GPT 代码审待送。
