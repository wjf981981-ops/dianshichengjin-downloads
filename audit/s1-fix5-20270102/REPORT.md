# S1 定点修复包 fix5 报告（2027-01-02）

基线：s1-fix4-20270102（38 PASS）。本包只隔离定点修复 GPT fix4
裁定三项 P0，未碰正式数据、未合并、未换包、未真机、未发布部署。
834 仍 NO-GO（74/14/1/745，关闭+0），底座 P0 正式关闭未登记。
相对 fix4 仅改 app/data/file-store.js，新增 tests/s1-fix5.test.js
（s1.test.js 已 486 行，为守每文件≤500 不再往里堆）（+logs/文档）。
文件数口径：全包 29 个文件（含 SHA256SUMS.txt 自身）；
SHA256SUMS.txt 列其余 28 个文件哈希（清单不能自哈希）；
audit.json files 列全部 29 个。申报/audit/实际三处一致。

## 三项修复
1. 陈旧锁原子竞争（file-store.js acquireReclaim/reclaimStaleLock）：
   原缺陷：双进程同时判陈旧后先后 unlink，后者可能删掉前者刚
   创建的新锁，双方都以为独占。现回收须先 O_EXCL 取得回收互斥
   store.lock.reclaim（活互斥短暂等待重试），在互斥内复核主锁
   token 未变且仍陈旧才 unlink，并在互斥内创建新主锁后才释放
   互斥；复核不符（已被他人回收/新建）直接拒绝，绝不 unlink
   新锁。回收互斥本身陈旧（死 pid/损坏 mtime>30s）时 rename 到
   唯一 trash 后核对 token 清理，核对不符说明抢到活互斥，恢复
   原文件并拒绝 contended，不凭此放行。取得主锁后回读 token
   核对才登记同进程注册表。
2. 锁初始化失败清理（writeLockFile）：原缺陷：store.lock 创建后
   写入/fsync 失败遗留不完整锁，后续打开被阻断至损坏锁回收。
   现主锁与回收互斥统一走 writeLockFile，写入/fsync 任一步失败
   按 inode 核对只删自己刚建的文件（不误删已被替换的新锁）后
   上抛，不留残锁，可立即重试打开。
3. 目录 fsync 持续 EIO 回滚失败毒化（withRollbackLocked/enqueue）：
   原缺陷：rename 已替换 store.json 后目录 fsync 抛 EIO，内存
   回滚后重写旧状态失败被吞，磁盘/内存可能不一致仍继续读写。
   现回滚持久失败不再吞：store 毒化 broken，原错误附
   rollbackError 上抛，后续 get/list/put/事务/备份/恢复等读写
   一律拒绝 store broken, reopen required（close 仍可释放锁），
   须重开以磁盘为准对账；该次操作结果未知明示，不假装成功。

## 新增测试（tests/s1-fix5.test.js，+5，共 43 PASS）
- lock init fsync failure leaves no lock：注入锁 fsync EIO，
  打开拒绝、无 store.lock/reclaim 残留，立即重试打开成功。
- lock init write failure leaves no lock：注入锁 write EIO，
  同上无残锁、重试成功。
- stale main+reclaim locks reclaimed：主锁与回收互斥同为死 pid
  陈旧锁时可回收打开，互斥文件不残留，close 后主锁删除。
- multi-process stale reclaim exclusive：预置死 pid 陈旧主锁，
  8 子进程同刻（go 文件同步）争抢回收；持锁者写 holder 标记
  并停留 250ms 自检标记唯一（双持有 exit 9），其余须 locked
  拒绝（exit 3）；断言无双持有、至少一胜、胜者行数与重开
  orders 行数一致、审计链完整、锁/互斥无残留。连跑 3 轮全过。
- persistent dir fsync EIO poisons store：目录 fsync 持续 EIO
  注入，put 拒绝且报 store broken，随后 get/put/list 全拒绝，
  close 释放锁；重开以磁盘为准 keep 在、unknown 不在（回滚
  rename 已落地，但 fsync 持续失败时 rename 持久性未证、断电
  可能复活任一状态，故当时必须毒化），审计链完整、恢复读写。
原 38 项回归全过（含四类失败注入、并发、会员重开、单次 EIO
回滚成功不毒化）。

## 测试与门禁
node tests/s1.test.js + node tests/s1-fix5.test.js：
38 + 5 = 43 PASS / 0 FAIL（logs/test.log）。
node tools/size-gate.js app tests tools：PASS AST acorn，
files=17 vendorSkipped=1 selftest=PASS（logs/size-gate.log）。
行数 logs/lines.log（最大 tests/s1.test.js 486、file-store 343、
s1-fix5.test.js 175，均≤500）。依赖 logs/deps.log：core->data 0。
SHA256SUMS.txt 28 条，sha256sum -c 全 OK。

## 边界/未做
锁为同机文件锁：跨机器/NFS 共享目录不在保证内（host 不同不
回收陈旧锁，宁可拒绝）；pid 复用极小概率下陈旧锁可能误判活锁，
需人工删锁；回收互斥被活进程长期持有时等待约 2 秒后拒绝
contended（不无限等）。员工实收可见默认隐藏待罗夏拍板；真 PC
SQLite WAL/安卓 IndexedDB 未接（同端口后续），不称真机通过；
真支付/打印/短信/硬件未接通；domain/modules/industry/adapters
属 S2+ 未动；独立 Actions 复跑未做（GPT 要求固定 SHA 后提交
run ID/原始日志/artifacts）；GPT 代码审待送。
