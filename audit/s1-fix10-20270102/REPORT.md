# S1 定点修复包 fix10 报告（2027-01-02）

基线：s1-fix9-20270102（59 PASS，HEAD e856af45b01c1d1a274ad94fd848046751e9c606）。
本包只隔离定点修复 GPT 对 fix9 指出的 F02，未上传 GitHub、
未碰正式数据、未合并、未换包、未真机、未发布部署。
834 仍 NO-GO（74/14/1/745，关闭+0），S2 未授权，
底座 P0 正式关闭未登记。
相对 fix9 改 app/data/file-store.js（499 行），新增
tests/s1-fix10.test.js（171 行）与 MANIFEST.txt（+logs/文档）。
文件数口径：全包 35 个文件（含 SHA256SUMS.txt 自身）；
SHA256SUMS.txt 列其余 34 个文件哈希（清单不能自哈希）；
audit.json files 与 MANIFEST.txt 列全部 35 个。
申报/audit/MANIFEST/实际四处一致。

## 修复：清理失败明示（F02）
原缺陷：cleanupOwnLockFile 的 catch 只重抛带 residualTrash 的
错误，其余一律静默吞掉。removeLockFileAtomically 的 rename
出现 EIO/EACCES 等非 ENOENT 失败时抛原始异常（无
residualTrash），被 cleanup 吞掉：残锁留在锁路径，上层却
不知情，与“清理失败明示”声明不一致。
现 catch 路径：residualTrash 错误原样重抛；ENOENT（文件已
不在）视为已清理返回；其余非 ENOENT 失败抛 cleanupFailure
残留错误——residualTrash=残留锁路径、manualRecovery 给出
人工核对 token/pid 后删残留再重试的步骤、原始异常保留为
cause 不丢失。writeLockFile 将其附到原初始化错误
cleanupError 并在 message 明示 lock cleanup residual。
另补同路径静默残留：ino 已知分支 remove 未移除且文件还在
时复核 inode——inode 已变说明他人锁已恢复保留、不误删；
inode 仍是自己刚建的（清理未成）抛残留错误明示，不静默。
主锁与回收互斥同走 writeLockFile/cleanupOwnLockFile，
此路径一并覆盖。

## 故障注入测试（tests/s1-fix10.test.js，+4）
1. 主锁 cleanup rename EIO：打开拒绝，cleanupError 明示
   残留锁路径+manual recovery，cause 保留原 EIO 异常；
   人工核对 token/pid 删残留后立即重开、写读重开一致。
2. 回收互斥 cleanup rename EACCES：残留互斥明示、cause
   保留 EACCES、陈旧主锁 token 未动；人工只删互斥残留后
   重试回收成功。
3. fstat 失败瞬间换他人活锁 + cleanup rename EIO：失败
   明示且他人 token 完好、打开仍被活锁拒绝（未误删）；
   人工清锁后重开成功。
4. cleanup rename ENOENT（锁已被外部移除）：只抛原初始化
   错误、无 cleanupError 误报残留、无残锁、立即重开成功。

## 验证
node tests/s1.test.js（38）+ s1-fix5（7，含压力三轮
PRESSURE dual=0）+ s1-fix6（3）+ s1-fix7（4）+ s1-fix8（3）
+ s1-fix9（4）+ s1-fix10（4）= 63 PASS / 0 FAIL
（logs/test.log，原 59 项回归不退化）。
AST 门禁 PASS：node tools/size-gate.js app tests tools
files=22 vendorSkipped=1 selftest=PASS（logs/size-gate.log）。
最大文件 file-store.js 499 行、tests/s1.test.js 486 行 ≤500；
函数 ≤80 由门禁校验；core->data refs 0
（logs/deps.log、logs/lines.log）。
sha256sum -c 全 OK（见 SHA256SUMS.txt，34 条）。

## 边界
同机文件锁，跨机器/NFS 不在保证内；pid 复用极小概率误判活锁
需人工删锁；清理 rename 持续失败时残锁须按 manualRecovery
人工核对删除，程序不自动强删身份未核对的残留；真 SQLite
WAL/IndexedDB 未接、不称真机通过；独立 Actions 复跑未做
（该固定 SHA 无 Actions 记录、Combined Status 无状态，
仍为 GPT 出口阻断项）。下一步上传送 GPT 代码审（本包未上传）。
