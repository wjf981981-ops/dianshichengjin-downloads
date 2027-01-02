# S1 定点修复包 fix6 报告（2027-01-02）

基线：s1-fix5-20270102（43 PASS）。本包只隔离定点修复 GPT fix5
裁定阻断项，未碰正式数据、未合并、未换包、未真机、未发布部署。
834 仍 NO-GO（74/14/1/745，关闭+0），底座 P0 正式关闭未登记。
相对 fix5 改 app/data/file-store.js、tests/s1-fix5.test.js，
新增 tests/s1-fix6.test.js（+logs/文档）。
文件数口径：全包 30 个文件（含 SHA256SUMS.txt 自身）；
SHA256SUMS.txt 列其余 29 个文件哈希（清单不能自哈希）；
audit.json files 列全部 30 个。申报/audit/实际三处一致。

## 两项修复
1. closeSync 纳入锁初始化失败清理（file-store.js writeLockFile）：
   原缺陷：writeLockFile 成功路径的 fs.closeSync(fd) 在异常清理
   之外，close 失败直接上抛且不清理，主锁/回收互斥锁可能残留，
   后续打开被不完整锁阻断。现 write/fsync/close 三步同在 try 内，
   任一失败（含 closeSync）走 cleanupOwnLockFile：先核对 inode
   与自己刚建文件相同，再核对锁内 token——token 为自己才 unlink；
   token 可解析且不是自己说明锁已被替换为他人新锁，绝不误删；
   token 不可解析说明是自己写一半的不完整锁（inode 已核对），
   清理。close 失败视为初始化失败上抛，不假装锁已完整落盘，
   清理后可立即重试。主锁 store.lock 与回收互斥
   store.lock.reclaim 同走 writeLockFile，两处同受保护。
2. 压力三轮脚本体现（tests/s1-fix5.test.js）：原声明「连跑 3 轮」
   未由提交脚本体现。现 multiProcessPressure 显式
   for (round=1..3) 循环，每轮全新目录 test-reclaim-race-<round>、
   全新死 pid 陈旧主锁、全新 go 同步文件，8 子进程同刻争抢；
   持锁者 holder 标记停留 250ms 自检唯一（双持有 exit 9），
   逐轮断言无双持有、至少一胜、胜者行数与重开一致、审计链
   完整、锁/互斥无残留，并打印 PRESSURE round=<n>/3 kids=8
   wins=<w> locked=<l> dual=0 证据行（logs/test.log 三行齐）。

## 新增/变更测试（共 48 PASS）
- lock init close failure leaves no lock（s1-fix6）：注入主锁
  closeSync EIO（真关 fd 后报错），打开拒绝、无 store.lock/
  reclaim 残留，立即重试打开成功。
- reclaim mutex close failure leaves no mutex（s1-fix6）：预置
  陈旧主锁，注入回收互斥 closeSync EIO，打开拒绝、无 reclaim
  残留、陈旧主锁 token 不动，重试回收打开成功、close 无残留。
- close failure cleanup keeps replaced lock（s1-fix6）：close
  报错前把锁替换为他人 token，清理放过不删（token 核对生效），
  自清理后可正常打开。
- multi-process stale reclaim exclusive round 1/3、2/3、3/3
  （s1-fix5，脚本内三轮）：见上，PRESSURE 三行证据在日志。
原 38 项（s1.test.js）+ fix5 其余 4 项回归全过（含锁 write/fsync
失败清理、陈旧主锁+互斥回收、持续 EIO 毒化）。

## 测试与门禁
node tests/s1.test.js + node tests/s1-fix5.test.js +
node tests/s1-fix6.test.js：38 + 7 + 3 = 48 PASS / 0 FAIL
（logs/test.log）。
node tools/size-gate.js app tests tools：PASS AST acorn，
files=18 vendorSkipped=1 selftest=PASS（logs/size-gate.log）。
行数 logs/lines.log（最大 tests/s1.test.js 486、file-store 354、
s1-fix5.test.js 185、s1-fix6.test.js 96，均≤500）。
依赖 logs/deps.log：core->data 0。
SHA256SUMS.txt 29 条，sha256sum -c 全 OK。

## 边界/未做
锁为同机文件锁：跨机器/NFS 共享目录不在保证内（host 不同不
回收陈旧锁，宁可拒绝）；pid 复用极小概率下陈旧锁可能误判活锁，
需人工删锁；回收互斥被活进程长期持有时等待约 2 秒后拒绝
contended（不无限等）。员工实收可见默认隐藏待罗夏拍板；真 PC
SQLite WAL/安卓 IndexedDB 未接（同端口后续），不称真机通过；
真支付/打印/短信/硬件未接通；domain/modules/industry/adapters
属 S2+ 未动；独立 Actions 复跑未做（GPT 要求固定 SHA 后提交
run ID/原始日志/artifacts）；GPT 代码审待送。
