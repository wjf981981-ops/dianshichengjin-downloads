# V09 U04 GPT 阻塞整改报告（第二十五轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix24 上传 SHA `404932a9a262c04bcdb6b4b31ae775a446c791e4`；
本轮修 GPT fix24 复审的校验器折叠不等价，正式源无改动。M03/S06 未动。

## 问题（GPT fix24 复审）

- Python/Node 双校验器等严 FAIL：两边仅 lower/toLowerCase
  加十个手工映射，不等价于完整 Unicode casefold。反例
  U+00B5 微符号与 U+03BC 希腊 mu 在完整 casefold 下相同，
  当前算法不同，双实现都漏判重复。
- 该 SHA 的 Actions 为 0 条：Ubuntu/Windows 双平台独立
  复跑、真实 14 分片、整包 SHA256/SHA512、PE 均 NOT RUN
  （审计分支不存在，维护者无 workflows 写权限，见
  INSTALL-ACTIONS.md，须复审方建分支 push 首跑）。

## 整改（正式源无改动）

1. **HASHES 路径 ASCII-only**：完整 Unicode 折叠在
   Python casefold 与 Node toLowerCase 间本就不等价
   （µ/μ、词尾 sigma 上下文敏感、NFC 表随 Unicode 版本
   不同），不靠手工映射表硬凑。清单路径只许可打印
   ASCII，非 ASCII 路径在双实现里于重复检测之前一律
   以 `non-ascii` 拒绝；重复检测只剩显式 ASCII A-Z
   折叠函数，双实现逐字节同算法。证据文件名本就全
   ASCII，不收窄任何真实证据。
2. **同类等严横扫**：空行定义改显式 `[ \t]*`（原
   Python strip 与 Node trim 的 Unicode 空白集不同）；
   路径首尾空格显式判定；DOS 保留名改 ASCII 折叠后
   匹配（去掉两边语义不同的忽略大小写正则）；size
   比较改十进制字符串精确比（Node Number 对 18 位
   size 有精度上限）；EXTRA/MISSING 排序改码点序与
   Python sorted 一致；不可读的已列文件计 MISMATCH、
   不可读目录计 UNREADABLE（原 Python rglob 静默跳过、
   Node 抛错无计数，双判定可相反），双实现同计数。
3. workflow/INSTALL/run-probes/assemble 同步 fix25，
   默认探针集加入 fix24；旧探针适配（注明）：fix10、
   fix14–fix24 探针 workflow/审计分支/证据目录名改指
   fix25，其余断言不变。
4. 安装输入：正式源未改，整树 385=app362+运行时23，
   清单 diff=0（logs/install-list-*.txt，沿用 fix24
   同步日志，正式源文件未动）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix25.cjs` **4/4 PASS + 2 SKIP**
  （本地 root 下 chmod 不可读项如实 SKIP；不可读
  文件/目录双实现同计数已另以 nobody 用户手工核：
  均 checked=1 mismatch=1。runner 非 root 时探针内
  A05/A06 真跑）：workflow/INSTALL 指 fix25、双校验器
  无 casefold/lower/NFC 残留、20 例折叠/等严用例
  （µ/μ、ß/ẞ 与 ss、ς/σ、ΟΣ/ος 上下文、K/k、Å/Å、
  İ、切罗基大小写、全角、连字、非 ASCII 单列/未列、
  ASCII 大小写与精确重复、自行大小写变体、DOS
  保留名混合大小写、空格空行、18 位 size）双实现
  同判定同计数、µ/μ 双双以 non-ascii 拒绝。
- 回归 fix24 **8/8**、fix23 **10/10**、fix22 **18/18**、
  fix21 **12/12**、fix20 **12/12**、fix19 **12/12**、
  fix18 **12/12**、fix17 **11/11**、fix16 **11/11**、
  fix15 **12/12**、fix14 **13/13**、fix13 **17/17**、
  fix12 **8/8**、fix11 **15/15**、fix10 **19/19**、
  fix9 **14/14**、fix8 **24/24**、fix7 **21/21**、
  fix5 **27/27**、fix4 **22/22**、fix3 **31/31**、
  fix2 **58/58**（logs/ 逐探针日志）。
- 真实分片离线全量日志沿用 fix18
  （`logs/fetch-recalc-offline.log`，14/14）；fix25 未重跑
  真实分片下载，在线复算以双 runner 原始日志为准。
- 证据镜像模拟 runner wrapper 全集见
  logs/runner-sim-wrapper.log **SUMMARY PASS=307 FAIL=0 SKIP=4**
  （本地模拟，非独立 Actions；SKIP 含本地 root 下 A05/A06）；
  HASHES 双实现见 logs/verify-hashes-dual.log；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 从 fix25 SHA 建审计分支
  `audit/v09-u04-fix25-rerun`、只加 workflow 文件提交
  push 首跑；本报告不宣称独立 PASS。双平台真实分片/
  整包 SHA256/SHA512/PE 以 runner 原始日志/artifact 为准。
- workflow_dispatch 重跑路径不做 blob 绑定（dispatch 的
  workflow 来自默认分支，无法在 job 内与证据逐字节比对）；
  首跑 push 路径已绑定，复审以 push 首跑证据为准。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其建审计分支 push
首跑 Actions，双 runner 原始日志/artifact 回来后再判；
通过后再 M03。
