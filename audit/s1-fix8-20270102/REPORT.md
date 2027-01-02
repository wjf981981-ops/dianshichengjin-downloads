# S1 定点修复包 fix8 报告（2027-01-02）

基线：s1-fix7-20270102（52 PASS）。本包只隔离定点修复 GPT 对
fix7 指出的两个删除异常边界，未碰正式数据、未合并、未换包、
未真机、未发布部署。834 仍 NO-GO（74/14/1/745，关闭+0），
底座 P0 正式关闭未登记。
相对 fix7 改 app/data/file-store.js（440 行），新增
tests/s1-fix8.test.js（139 行）（+logs/文档）。
文件数口径：全包 32 个文件（含 SHA256SUMS.txt 自身）；
SHA256SUMS.txt 列其余 31 个文件哈希（清单不能自哈希）；
audit.json files 列全部 32 个。申报/audit/实际三处一致。

## 修复1：trash unlink 失败不吞残留处理
原缺陷：removeLockFileAtomically 核对通过后 unlinkSync(trash)
失败被 catch 吞掉，可能留下 .rm- 残留（含锁 payload）而调用方
以为已清理；acquireReclaim 的 trash 删除同理。
现统一 unlinkTrashOrThrow：ENOENT（已不在）放行，其余错误抛
residualError——错误消息含 lock 路径、residual trash 路径与人工
恢复步骤，error.residualTrash / error.manualRecovery 可机读。
人工流程：核对残留内 token 确认是应删的锁后删除残留文件，
再重试打开/关闭。releaseLock/releaseReclaim/cleanupOwnLockFile
对带 residualTrash 的错误一律上抛不吞；writeLockFile 初始化
失败时清理残留错误附到原错误 cleanupError 并写入消息。

## 修复2：link 恢复失败人工流程
原缺陷：核对不符时 linkSync(trash, lockFile) 恢复失败被吞，
被夺的他人锁留在 trash、原路径无锁，调用方只看到未移除，
无人工恢复指引；acquireReclaim 互斥恢复同理。
现 link 失败抛 residualError：明示残留路径与人工流程——核对
残留 token，原路径无活锁时把残留 rename 回锁路径（恢复他人
活锁，打开应被拒）；原路径已有新锁时勿覆盖，核对两把 token
后人工删残留。绝不覆盖活锁、绝不假装已恢复。

## 故障注入测试（tests/s1-fix8.test.js，+3）
1. trash unlink EIO：close 拒绝报 trash unlink failed+manual
   recovery，残留保留；人工核对 token 删残留后重开数据一致。
2. link 恢复 EIO（释放瞬间换他人锁+link 注入失败）：close
   拒绝报 restore via link failed，残留保留、锁路径为空；人工
   核对 token=他人锁后 rename 回锁路径，打开被活锁拒绝，
   人工清锁后重开数据一致。
3. 锁初始化 close EIO+清理 trash unlink EIO：原错误附
   cleanupError/residualTrash 不吞；人工删残留后可立即重试。

## 验证
node tests/s1.test.js（38）+ s1-fix5（7，含压力三轮
PRESSURE dual=0）+ s1-fix6（3）+ s1-fix7（4）+ s1-fix8（3）
= 55 PASS / 0 FAIL（logs/test.log）。
AST 门禁 PASS：node tools/size-gate.js app tests tools
files=20 vendorSkipped=1 selftest=PASS（logs/size-gate.log）。
最大文件 tests/s1.test.js 486 行、file-store.js 440 行 ≤500；
core->data refs 0（logs/deps.log、logs/lines.log）。
sha256sum -c 全 OK（见 SHA256SUMS.txt，31 条）。

## 边界
同机文件锁，跨机器/NFS 不在保证内；pid 复用极小概率误判活锁
需人工删锁；真 SQLite WAL/IndexedDB 未接、不称真机通过；
独立 Actions 复跑未做。下一步上传送 GPT 代码审。
