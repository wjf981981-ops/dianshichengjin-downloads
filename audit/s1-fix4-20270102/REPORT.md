# S1 定点修复包 fix4 报告（2027-01-02）

基线：s1-fix3-20270102（33 PASS）。本包只隔离定点修复 GPT fix3
裁定三项，未碰正式数据、未合并、未换包、未真机、未发布部署。
834 仍 NO-GO（74/14/1/745，关闭+0），底座 P0 正式关闭未登记。
相对 fix3 仅改 app/data/file-store.js、tests/s1.test.js（+logs/文档）。
文件数口径：全包 28 个文件（含 SHA256SUMS.txt 自身）；
SHA256SUMS.txt 列其余 27 个文件哈希（清单不能自哈希）；
audit.json files 列全部 28 个。申报/audit/实际三处一致。

## 三项修复
1. 跨实例/跨进程独占锁（file-store.js）：
   原缺陷：单实例队列不等同全局串行，第二实例/进程可同时写。
   现 createFileStore 先以 O_EXCL（'wx'）创建 store.lock
   （pid/host/token/createdAt，写入后 fsync），同进程另有注册表
   防第二实例；活锁一律拒绝并报 owner pid；同机死 pid 陈旧锁
   回收后重试；锁文件损坏仅 mtime 超 30s 才回收，避免抢活锁；
   读入 store.json 失败释放锁。close() 排队等在途操作完成、
   校验 token 后删锁、幂等，关闭后操作拒绝。原有重开测试
   全部改 close→reopen（真关店重开，不再双开只读核对）。
2. 目录 fsync 错误处理（file-store.js atomicWrite/fsyncDir）：
   原缺陷：rename 后目录 fsync 错误被全部吞掉。
   现仅忽略平台不支持错误码 EINVAL/ENOTSUP/EOPNOTSUPP/EPERM
   （如 Windows 无法打开目录句柄）；EIO 等真实错误上抛，
   withRollback 回滚内存并重写旧状态，不静默假装落盘。
3. 文件数口径 28 一致：见上；audit.json 新增 file_count=28、
   sha256sums_entries=27 并列明 SHA256SUMS.txt 为第 28 项。

## 新增测试（tests/s1.test.js part5，+5，共 38 PASS）
- second instance same process blocked：同进程第二实例拒绝，
  原实例不受影响。
- close releases lock and blocks ops：close 幂等、锁文件删除、
  关闭后操作拒绝、重开数据在。
- cross-process lock blocks, stale reclaimed：子进程持锁写入后
  父进程打开被拒（locked by pid）；子进程 SIGKILL 未释放锁，
  死 pid 陈旧锁回收，子进程与原有数据均不丢。
- dir fsync real error rolls back：注入目录 fsync EIO，put 拒绝、
  内存与重开磁盘均无新行、旧数据在。
- dir fsync unsupported code tolerated：注入 EINVAL 降级成功，
  重开数据在。
原 33 项回归全过（含四类失败注入、并发、会员重开）。

## 测试与门禁
node tests/s1.test.js：38 PASS / 0 FAIL（logs/test.log）。
node tools/size-gate.js app tests tools：PASS AST acorn，
files=16 vendorSkipped=1 selftest=PASS（logs/size-gate.log）。
行数 logs/lines.log（最大 tests 486、file-store 229，均≤500）。
依赖 logs/deps.log：core->data refs 0。
SHA256SUMS.txt 27 条，sha256sum -c 全 OK。

## 边界/未做
锁为同机文件锁：跨机器/NFS 共享目录不在保证内（host 不同不
回收陈旧锁，宁可拒绝）；pid 复用极小概率下陈旧锁可能误判活锁，
需人工删锁。员工实收可见默认隐藏待罗夏拍板；真 PC SQLite WAL/
安卓 IndexedDB 未接（同端口后续），不称真机通过；真支付/打印/
短信/硬件未接通；domain/modules/industry/adapters 属 S2+ 未动；
独立 Actions 复跑未做（GPT 要求固定 SHA 后提交）；GPT 代码审待送。
