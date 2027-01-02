# S1 定点修复包 fix9 报告（2027-01-02）

基线：s1-fix8-20270102（55 PASS）。本包只隔离定点修复 GPT 对
fix8 指出的 F01，未碰正式数据、未合并、未换包、未真机、
未发布部署。834 仍 NO-GO（74/14/1/745，关闭+0），
底座 P0 正式关闭未登记。
相对 fix8 改 app/data/file-store.js（478 行），新增
tests/s1-fix9.test.js（132 行）（+logs/文档）。
文件数口径：全包 33 个文件（含 SHA256SUMS.txt 自身）；
SHA256SUMS.txt 列其余 32 个文件哈希（清单不能自哈希）；
audit.json files 列全部 33 个。申报/audit/实际三处一致。

## 修复：fstatSync 失败安全清理（F01）
原缺陷：writeLockFile 先 fstatSync(fd).ino 再写 payload；
fstatSync 自身失败时 ino=undefined，cleanupOwnLockFile 直接
返回，刚建的空锁文件遗留，后续打开被不完整锁阻断。
现 catch 路径：ino 未知时先经原 fd 把自己的 token payload
写进刚建 inode 作身份标记（路径已被替换时写的是旧 inode，
不污染他人锁），再 cleanupOwnLockFile 按 token 走
removeLockFileAtomically 原子夺取核对（allowCorrupt=false）：
路径文件 token 是自己的才删；已被替换为他人锁时核对不符
link 恢复保留，绝不仅凭路径删除。标记写也失败（身份不可
证）时抛 residualError 明示残留路径与人工核对步骤，附到
原错误 cleanupError，不静默留锁、也不误删。主锁与回收互斥
同走 writeLockFile，此路径一并覆盖。

## 故障注入测试（tests/s1-fix9.test.js，+4）
1. 主锁 fstat EIO（持续注入）：打开拒绝、无 store.lock
   残留、无 .rm- 残留；恢复后立即重开、写读重开一致。
2. 回收互斥 fstat EIO（死 pid 陈旧主锁在场）：打开拒绝、
   无 store.lock.reclaim 残留、陈旧主锁 token 未动；
   恢复后重试回收成功。
3. fstat 失败瞬间换他人活锁：cleanup 核对不符恢复保留，
   他人 token 完好、打开被活锁拒绝；人工清锁后重开成功。
4. fstat+标记写双失败：原错误附 cleanupError/residualTrash
   明示 identity unverified+manual recovery，不静默；
   人工核对删残留后立即重开成功。

## 验证
node tests/s1.test.js（38）+ s1-fix5（7，含压力三轮
PRESSURE dual=0）+ s1-fix6（3）+ s1-fix7（4）+ s1-fix8（3）
+ s1-fix9（4）= 59 PASS / 0 FAIL（logs/test.log）。
AST 门禁 PASS：node tools/size-gate.js app tests tools
files=21 vendorSkipped=1 selftest=PASS（logs/size-gate.log）。
最大文件 tests/s1.test.js 486 行、file-store.js 478 行 ≤500；
core->data refs 0（logs/deps.log、logs/lines.log）。
sha256sum -c 全 OK（见 SHA256SUMS.txt，32 条）。

## 边界
同机文件锁，跨机器/NFS 不在保证内；pid 复用极小概率误判活锁
需人工删锁；真 SQLite WAL/IndexedDB 未接、不称真机通过；
独立 Actions 复跑未做。下一步上传送 GPT 代码审。
