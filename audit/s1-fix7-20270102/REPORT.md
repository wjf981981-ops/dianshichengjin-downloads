# S1 定点修复包 fix7 报告（2027-01-02）

基线：s1-fix6-20270102（48 PASS）。本包只隔离定点修复 GPT 对
fix6 代码审查指出的锁清理检查-删除竞态窗口，未碰正式数据、
未合并、未换包、未真机、未发布部署。834 仍 NO-GO
（74/14/1/745，关闭+0），底座 P0 正式关闭未登记。
相对 fix6 改 app/data/file-store.js，新增 tests/s1-fix7.test.js
（+logs/文档）。
文件数口径：全包 31 个文件（含 SHA256SUMS.txt 自身）；
SHA256SUMS.txt 列其余 30 个文件哈希（清单不能自哈希）；
audit.json files 列全部 31 个。申报/audit/实际三处一致。

## 修复：锁删除检查-删除竞态窗口（file-store.js）
原缺陷：三处锁删除都是「先检查后 unlinkSync(lockFile)」——
cleanupOwnLockFile 先 stat inode/read token 核对再 unlink；
releaseLock/releaseReclaim 先 read token 核对再 unlink；
reclaimStaleLock 互斥内复核 token/陈旧后 unlink。核对与删除
之间文件若被他人替换（新进程建新锁），unlink 删掉的是他人
新锁，独占保护被破坏。
现统一走 removeLockFileAtomically(lockFile, expect)：
1. renameSync(lockFile, 唯一 trash) 原子夺取该路径当时的文件；
2. 核对 trash 的 inode（expect.ino）与锁内 token
   （expect.token；allowCorrupt 时不可解析才算匹配，损坏陈旧锁
   回收与写一半清理用）；
3. 核对通过才 unlink trash，返回 true；
4. 核对不符（已被替换为他人锁）用 linkSync(trash, lockFile)
   原子恢复原路径（不覆盖窗口内新建文件）后删 trash，
   返回 false；若原路径已有新文件（link EEXIST），被夺文件
   保留 trash 不强行覆盖，调用方按未移除处理。
四处调用：cleanupOwnLockFile（ino+token+allowCorrupt）、
releaseReclaim（token）、releaseLock（token）、
reclaimStaleLock（陈旧锁 token，损坏锁 allowCorrupt；
移除返回 false 即拒绝打开报 store locked，不误删不放行）。

## 新增测试（tests/s1-fix7.test.js，共 52 PASS）
确定性故障注入：fs.renameSync 首次命中目标锁路径时，先把锁
替换为他人 token 再执行真实 rename，模拟检查后删除前窗口内
替换；删除逻辑夺取到的正是他人新锁，必须核对不符并恢复。
- cleanup race: swapped lock restored not deleted：主锁 close
  EIO 清理时锁被替换，他人锁恢复完好、无 .rm- 残留，
  自清理后可正常打开、close 无残留。
- release race: swapped lock restored not deleted：close 释放
  时锁被替换，他人锁恢复完好、数据重开一致。
- reclaim race: swapped live lock restored, open rejected：
  陈旧锁回收删除时被替换为活锁，打开拒绝 store locked、
  他人锁完好、无 reclaim/.rm- 残留。
- corrupt stale race: swapped live lock not deleted：损坏陈旧锁
  回收时被替换为活锁，不误删、打开拒绝。
原 48 项回归全过（38+7+3，含压力三轮 PRESSURE 三行）。

## 测试与门禁
node tests/s1.test.js + node tests/s1-fix5.test.js +
node tests/s1-fix6.test.js + node tests/s1-fix7.test.js：
38 + 7 + 3 + 4 = 52 PASS / 0 FAIL（logs/test.log）。
node tools/size-gate.js app tests tools：PASS AST acorn，
files=19 vendorSkipped=1 selftest=PASS（logs/size-gate.log）。
行数 logs/lines.log（最大 tests/s1.test.js 486、file-store 401、
s1-fix7.test.js 138，均≤500）。
依赖 logs/deps.log：core->data 0。
SHA256SUMS.txt 30 条，sha256sum -c 全 OK。

## 边界/未做
锁为同机文件锁：跨机器/NFS 共享目录不在保证内（host 不同不
回收陈旧锁，宁可拒绝）；pid 复用极小概率下陈旧锁可能误判活锁，
需人工删锁；回收互斥被活进程长期持有时等待约 2 秒后拒绝
contended（不无限等）；removeLockFileAtomically 恢复时原路径
已有新文件的极端窗口下被夺文件保留 .rm- trash 待人工核对，
不覆盖不放行。员工实收可见默认隐藏待罗夏拍板；真 PC
SQLite WAL/安卓 IndexedDB 未接（同端口后续），不称真机通过；
真支付/打印/短信/硬件未接通；domain/modules/industry/adapters
属 S2+ 未动；独立 Actions 复跑未做；GPT 代码审待送。
