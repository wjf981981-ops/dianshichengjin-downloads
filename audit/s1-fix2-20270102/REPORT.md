# S1 定点修复包 fix2 报告（2027-01-02）

基线：s1-fix-20270102（22 PASS）。本包只隔离定点修复四项，未碰正式
数据、未合并、未换包、未真机、未发布部署。834 仍 NO-GO
（74/14/1/745，关闭+0），底座 P0 正式关闭未登记。

## 四项修复（相对 s1-fix 仅改 3 个源文件 + 测试）
1. 事务持久失败回滚（app/data/file-store.js + memory-store.js）：
   原缺陷：inner 事务提交后 persist 失败，内存已变、磁盘旧文件，
   内存与磁盘不一致。现 withRollback 包裹 transaction/put/delete/
   appendAudit/restore：操作前取全量快照（_fullSnapshot，含 members，
   对外 backup 仍不带会员），操作或持久任一失败即 _fullRestore 回滚
   并尽力 persist 回滚后状态；atomicWrite 失败清 tmp，磁盘旧文件
   因 rename 未发生保持不变。
2. backup 路径穿越防护（file-store.js backupPath/restorePath）：
   原缺陷：backupToFile(name) 直接 path.join，`../evil.json` 可写出
   隔离根；restoreFromFile 任意路径可读。现 backup 只许纯文件名
   （basename 一致、无 / 与 \、.json 结尾）；restore 先 realResolve，
   必须位于隔离根真实路径内，`..`、根外文件、指向根外的符号链接
   一律拒绝。
3. restore 失败回滚：restoreFromFile 经 withRollback 执行 inner.restore
   +persist；校验失败（篡改）或持久失败均回滚到恢复前全量状态
   （含 members），恢复前自动备份 pre-restore-backup.json 保留。
4. 隔离白名单真实路径（app/data/isolation.js）：
   原缺陷：正则子串匹配，contest/latest/production-test-data 含
   "test" 即放行。现先 realpath 再判定：传 allowedRoots 时 resolved
   必须位于某个真实白名单根内（段名不兜底）；未传时真实路径须含
   完整隔离段 test/isolation/sandbox/dscj-test*（段级匹配，子串不算）；
   根目录本身阻断；与正式目录互为父子、链接指向正式目录仍阻断。
   createFileStore 新增 allowedRoots 透传参数。

## 四类失败注入测试（tests/s1.test.js part3，注入方式真实）
- 持久失败：stub fs.renameSync 对 store.json 抛错一次（原子写 rename
  阶段失败）：事务回滚（新订单/审计不残留、members 保留、重开磁盘
  无新订单、无 tmp 残留）、单 put 回滚。
- backup 穿越：../、子目录、绝对路径、反斜杠、非 .json、.. 六种
  backup 名全拒且根外无文件生成；restore 根外文件/根外链接/..
  三种全拒。
- restore 失败：恢复时注入 rename 失败，恢复后新增订单与 members
  均保留、重开磁盘一致；随后正常恢复成功。
- 隔离白名单：contest-data/latest-data/production-test-data/mytest/
  data 在隔离根外全拒；test-data/sandbox-a 放行；显式白名单根内
  放行、根外 test-data 拒、白名单内链接指正式目录拒。

## 测试与门禁
node tests/s1.test.js：27 PASS / 0 FAIL（logs/test.log，含原 22 项
回归）。node tools/size-gate.js app tests tools：PASS AST acorn，
files=16 vendorSkipped=1 selftest=PASS（logs/size-gate.log；part3
曾 81 行超限已拆函数）。行数 logs/lines.log（最大 tests 249、
memory-store 131，均≤500）。依赖 logs/deps.log：core 不 import data。

## 边界/未做
员工实收可见默认隐藏待罗夏拍板；真 PC SQLite WAL/安卓 IndexedDB
未接（同端口后续），不称真机通过；真支付/打印/短信/硬件未接通；
domain/modules/industry/adapters 属 S2+ 未动；GPT 代码审待送。
