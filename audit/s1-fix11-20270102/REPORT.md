# S1 定点修复包 fix11 报告（2027-01-02）

基线：s1-fix10-20270102（63 PASS，HEAD
c519cbcc7d44e9221445a1fc05ec7ae7f61d88f0，GPT 判 F02 代码
审查通过、F03 阻断）。
本包只隔离定点修复 GPT 对 fix10 指出的 F03，未上传 GitHub、
未碰正式数据、未合并、未换包、未真机、未发布部署。
834 仍 NO-GO（74/14/1/745，关闭+0），S2 未授权，
底座 P0 正式关闭未登记。
文件数口径：全包 37 个文件（含 SHA256SUMS.txt 自身）；
SHA256SUMS.txt 列其余 36 个文件哈希（清单不能自哈希）；
audit.json files 与 MANIFEST.txt 列全部 37 个。
申报/audit/MANIFEST/实际四处一致。

## 修复：释放失败明示（F03）
原缺陷：releaseReclaim() 与 releaseLock() 捕获
removeLockFileAtomically() 异常只在带 residualTrash 时重抛，
普通 rename EIO/EACCES 被静默吞掉。close() 可表面完成但
store.lock 残留、回收互斥残留，后续实例无法打开且上层不知。
现两条释放路径共用 releaseLockFile() 区分三类结果：
ENOENT（锁已不在）与核对不符且他人锁已 link 恢复（已被
替换）视为释放完成，不误删他人锁；其余非 ENOENT 失败抛
cleanupFailure 残留错误——residualTrash=残留锁路径、
manualRecovery 给出人工核对 token/pid 后删残留再重试的
步骤、原始异常保留为 cause。未移除且仍是自己/身份不可
核对的残留同样抛残留错误明示。
close() 释放失败明确拒绝且可重试（故障恢复或人工清残留后
再 close 真正释放），不再表面完成；重复 close 成功后幂等。
回收路径：主锁已取得但互斥释放失败时清理主锁并注销同进程
注册，人工删互斥残留后同进程可立即重开；回收原错误与
释放残留并存时保留原错误、残留附为 releaseError 明示。
初始读入失败释放锁同理附 releaseError，不互相掩盖。
为守每文件≤500 行，锁实现由 file-store.js（fix10 时 499 行）
原样抽到新增 app/data/lock.js（346 行），file-store.js 降为
211 行；抽取为机械拆分，锁逻辑除 F03 外不变，file-store
仍导出 acquireLock/releaseLock/removeLockFileAtomically。

## 故障注入测试（tests/s1-fix11.test.js，+4）
1. releaseLock rename EIO：close 拒绝，残留锁路径+manual
   recovery 明示、cause 保留原 EIO、残锁在位后续打开被拒；
   故障恢复后重试 close 真正释放、立即重开数据一致。
2. releaseReclaim rename EACCES：打开拒绝，互斥残留+cause
   明示、主锁已清理注销；人工删互斥残留后同进程立即重开
   写读一致。
3. 释放瞬间换他人活锁 + rename EIO：失败明示且他人 token
   完好；重试 close 核对不符恢复他人锁不误删、活锁仍生效；
   人工清锁后重开成功。
4. release rename ENOENT（锁已被外部移除）：close 不误报
   残留、无残锁、立即重开成功。

## 验证
node tests/s1.test.js（38）+ s1-fix5（7，含压力三轮
PRESSURE dual=0）+ s1-fix6（3）+ s1-fix7（4）+ s1-fix8（3）
+ s1-fix9（4）+ s1-fix10（4）+ s1-fix11（4）= 67 PASS / 0 FAIL
（logs/test.log，原 63 项回归不退化）。
AST 门禁 PASS：node tools/size-gate.js app tests tools
files=24 vendorSkipped=1 selftest=PASS（logs/size-gate.log）。
最大文件 tests/s1.test.js 486 行、app/data/lock.js 346 行
≤500；函数 ≤80 由门禁校验；core->data refs 0
（logs/deps.log、logs/lines.log）。
sha256sum -c 全 OK（见 SHA256SUMS.txt，36 条）。

## 边界
同机文件锁，跨机器/NFS 不在保证内；pid 复用极小概率误判活锁
需人工删锁；释放 rename 持续失败时残锁须按 manualRecovery
人工核对删除或故障恢复后重试 close，程序不自动强删身份未
核对的残留；真 SQLite WAL/IndexedDB 未接、不称真机通过；
独立 Actions 复跑未做（无 Actions 记录、Combined Status
无状态，仍为 GPT 出口阻断项）。下一步上传送 GPT 代码审
（本包未上传）。
