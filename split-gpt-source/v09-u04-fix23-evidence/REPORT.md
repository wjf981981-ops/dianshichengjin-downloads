# V09 U04 GPT 阻塞整改报告（第二十三轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix22 上传 SHA `6a54667a1e3689279a212a2e8cb83208e5f390fa`；
本轮折入 GPT fix22 复审四验收条件，正式源无改动。M03/S06 未动。

## 问题（GPT fix22 复审）

- HASHES 应查 75 文件、双日志只记 74：dual log 在证据内，
  assemble 先 verify 后写日志再重算哈希，日志计数差 1。
- Python/Node 校验器严格度不一致：.cjs 重复行覆盖、路径
  逃逸/保留名/大小写重复/symlink/自行/畸形字段均不查，
  checked=0 也放行；.py 自行缺失不查、CR 清单被换行翻译
  吞掉、missing 重复计数。
- Actions 首次触发路径：workflow_dispatch 只在 workflow
  位于默认分支时可触发，审计分支装 workflow 后无法首跑。
- 双平台真实 Actions/真实分片/整包 SHA256/SHA512/PE 未跑。

## 整改（正式源无改动）

1. **HASHES 不动点**：assemble 迭代 hashes→双 verify→写
   dual log 直至输出稳定，并断言日志 checked == HASHES.csv
   非自行行数、双实现同值。计数含 dual log 自身，不差 1。
2. **校验器等严**：verify-hashes.cjs 按 .py 全规则重写
   （递归含 source/、EXTRA、路径逃逸/反斜杠/冒号/控制符/
   非 NFC/点段/尾点空格/段>255 字节/DOS 保留名、NFC+casefold
   重复、畸形行/字段、自行恰一行、CR/空行/无尾换行清单、
   symlink 全树、missing/extra/内容大小）；.py 补自行必填、
   CR/空行拒绝、missing 只计一次、read_bytes().decode
   防通用换行翻译吞 CR、非 UTF-8 清单拒绝（.cjs 同
   TextDecoder fatal）。双实现同判定同 checked/mismatch 计数。
3. **首跑 push 路径**：workflow 新增 push 触发，钉死分支
   `audit/v09-u04-fix23-rerun` + paths 仅
   `.github/workflows/v09-u04-fix23.yml`；安装提交 push 即
   首跑。固定 SHA 派生为安装提交父提交，断言安装 diff 仅
   workflow 文件，再 checkout 父提交断言 HEAD 与证据
   workflow 存在。dispatch 保留作默认分支重跑，输入只经
   env/ref、run shell 零表达式插值不变。INSTALL-ACTIONS
   改 push 首跑说明，不再声称 dispatch 首跑。
4. workflow/INSTALL/run-probes 同步 fix23；旧探针适配
   （注明）：fix14-fix22 探针 workflow/审计分支名改指
   fix23；fix15 X01 run 块 7→6、X03 inputs.sha 4→2、
   X04 校验计数 2→1；fix22 Y01 改 read_bytes decode 核。
5. 安装输入：正式源未改，整树 385=app362+运行时23，
   清单 diff=0 沿用（logs/install-list-*.txt）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix23.cjs` **10/10 PASS**：
  push 触发钉死、dispatch env-only、父提交派生+diff 钉死、
  真 git 仓库模拟 workflow-only 安装派生固定 SHA/带额外
  文件拒绝、双校验器 18 例（good/重复/大小写重复/自行
  缺失/坏自行/extra/missing/篡改/逃逸/反斜杠/保留名/
  畸形行/坏 sha/坏 size/CR 清单/空行/无尾换行/空清单）
  同判定同计数、symlink 双拒绝、assemble 不动点、
  dual log 计数==HASHES 行数（组装后证据内真核）。
- 回归 fix22 **18/18**、fix21 **12/12**、fix20 **12/12**、
  fix19 **12/12**、fix18 **12/12**、fix17 **11/11**、
  fix16 **11/11**、fix15 **12/12**、fix14 **13/13**、
  fix13 **17/17**、fix12 **8/8**、fix11 **15/15**、
  fix10 **19/19**、fix9 **14/14**、fix8 **24/24**、
  fix7 **21/21**、fix5 **27/27**、fix4 **22/22**、
  fix3 **31/31**、fix2 **58/58**（logs/ 逐探针日志）。
- 真实分片离线全量日志沿用 fix18
  （`logs/fetch-recalc-offline.log`，14/14）；fix23 未重跑
  真实分片下载，在线复算以双 runner 原始日志为准。
- 证据镜像模拟 runner wrapper 全集见
  logs/runner-sim-wrapper.log **SUMMARY PASS=294 FAIL=0 SKIP=2**（本地模拟，非独立 Actions）；
  HASHES 双实现见 logs/verify-hashes-dual.log；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 从 fix23 SHA 建审计分支
  `audit/v09-u04-fix23-rerun`、只加 workflow 文件提交
  push 首跑；本报告不宣称独立 PASS。双平台真实分片/
  整包 SHA256/SHA512/PE 以 runner 原始日志/artifact 为准。
- 无 Authenticode 签名证书，发布方身份仍未证；
  锚摘要只证缓存包与已发布产物逐字节一致。
- Windows 真机 EXE/DLL 占用、权限、杀毒、真实 Electron
  helper、安装/回滚仍待真机单独验证；最终安装产物未证。
- M03/S06、834/745 BLOCKED 未闭环，不宣称 V09 通过。

下一步：新 SHA 发 GPT 复审 U04 并请其建审计分支 push
首跑 Actions，双 runner 原始日志/artifact 回来后再判；
通过后再 M03。
