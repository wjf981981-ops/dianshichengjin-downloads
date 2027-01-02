# S1 修订包报告（2027-01-02）

基线：s1-base-20270102（16 PASS，tokenizer 门禁）。本包只隔离修订，
未碰正式数据、未合并、未换包、未真机、未发布部署。834 仍 NO-GO
（74/14/1/745，关闭+0），底座 P0 正式关闭未登记。

## 六项修订
1. 真 AST 门禁多目录扫描：tools/size-gate.js 用 vendored acorn 8.19.2
   （tools/vendor/acorn，含 LICENSE/package.json，第三方例外跳过并计数
   vendorSkipped）真解析 AST，覆盖函数声明/表达式/箭头/async/生成器/
   类与对象方法/getter/setter/回调/Vue script+script setup（行偏移还原）。
   支持多目录参数、缺目录红灯、解析失败红灯。自测含箭头/回调/getter/
   Vue 超限样本 + 字符串内 function 不误报。实跑：
   `node tools/size-gate.js app tests tools` → files=16 vendorSkipped=1
   selftest=PASS，size gate PASS (AST acorn)（logs/size-gate.log）。
2. FT10 数据源：删除写死九业态金额。ft10FromRecords/ft10FromStore 从
   orders+ledger 实时投影：金额=receipt-refund、押金不计收入、单量=
   已完成订单 count、待处理按状态算、九业态单位/待处理文案保留；
   员工金额默认隐藏不变。测试以订单/账务记录复现中餐 12846/128单/待结账3桌。
3. 审计不可改：审计表 put/delete 一律拒绝；append 带 seq+prevHash+hash
   哈希链且条目冻结；verifyAudit/verifyChain 可检篡改；恢复时校验链。
4. 审批原子：端口新增 transaction/verifyAudit 必需能力；request/decide
   在事务内完成（记录+审计同事务、异常快照回滚）；decide 并发只有一个
   成功；idempotencyKey 重复申请返回原单不重复记审计。
5. 符号链接隔离：assertIsolatedDir 先 realpath（不存在路径解析最近存在
   祖先），链接指向正式目录、其子目录或父目录一律阻断；测试含真实
   symlink 指向正式目录及子路径两例。
6. 存储备份证据：新增 app/data/file-store.js（隔离目录内文件存储）：
   原子写 tmp+fsync+rename；backup manifest（schema/时间/表清单/
   auditCount/SHA256）且不带会员；恢复校验 SHA+审计链、恢复前自动
   备份现库、篡改备份拒绝且现库不变；重开持久化、integrityCheck。
   真 PC SQLite WAL/安卓 IndexedDB 未接（同端口后续），不称真机通过。

## 测试
node tests/s1.test.js：22 PASS / 0 FAIL（logs/test.log），覆盖上述六项
及磁贴 11+11、权限隐藏、审批禁用态、配置默认。行数 logs/lines.log
（最大 tests 153、memory-store 118，均≤500；函数≤80 由 AST 门禁验）。
依赖 logs/deps.log：core 不 import data，装配只在 shell 组合根。

## 边界/未做
员工实收可见默认隐藏待罗夏拍板；domain/modules/industry/adapters 属
S2+ 未动；真支付/打印/短信/硬件未接通；GPT 代码审待送。
