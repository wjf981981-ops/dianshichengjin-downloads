# S1 共享底座报告

## 范围（impl-plan v3 S1）
shell（登录默认磁贴主界面、直显11+更多11、FT10九业态底栏投影、组合根装配）、
core（ports 存储接口、事件总线、权限判权、审批禁用态、审计只追加、配置、错误）、
ui（金额/禁用态/空态组件状态）、data（内存存储实现端口、隔离 fail-closed、备份不带会员）。

## 依赖方向（B1）
core 定义存储端口，data 实现且只依赖 core/errors 类型，不反向调用 core 业务；
core/ui 不 import data/adapters；实现仅 shell 组合根注入。grep 证据 logs/deps.log。

## 规模门禁（B5）
每文件≤500、函数≤80。tools/size-gate.js 含箭头/回调/Vue SFC 超限自测样本，
自测 PASS、13 文件门禁 PASS（logs/size-gate.log）。最大文件 87 行。
注：离线无 AST 库，门禁为 tokenizer 括号跨度识别，非 AST；请 GPT 裁定是否须换 AST 实现后才算 B5 全过。

## 测试
node tests/s1.test.js：16 PASS / 0 FAIL（logs/test.log）。覆盖磁贴22无重叠、
FT10口径、员工金额默认隐藏、权限隐藏、审批待批禁用+先执行阻断、审计只追加、
隔离 fail-closed 三例、备份不带会员、配置默认。本地隔离结果，不称实机通过。

## 未做/边界
PC SQLite/安卓 IndexedDB 真存储未接（内存实现同端口）；domain/modules/industry/adapters 属 S2+ 未动；
底座 P0 正式关闭未登记（隔离通过不自动映射）；员工实收可见开关默认隐藏待罗夏拍板；
834 NO-GO（74/14/1/745，关闭+0）不变。
