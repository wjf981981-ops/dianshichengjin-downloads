# V09 U04 GPT 阻塞整改报告（第二十四轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。经典 1.0.89 仍禁装。
基准为 fix23 上传 SHA `a908d5b66e076c6e3c4dd9e848c145c2e51d4e06`；
本轮审计 fix23 证据修三处真缺陷，正式源无改动。M03/S06 未动。

## 问题（审计 fix23 证据实测）

- 安装 workflow 未与证据绑定：push 首跑只钉死改动路径，
  装的 workflow 内容可与证据 workflow 不同而 job 不察；
  rename 进 workflow 路径、merge 安装提交也可掩盖改动。
- 双校验器仍有等严漏洞（本地实测复现）：
  BOM 清单 Node TextDecoder 默认剥 BOM 放行、Python 拒绝，
  同一证据双判定相反；ß/ss、ς/σ、ﬀ/ff 全折叠重复
  Python casefold 判重复、Node toLowerCase 不判；
  大小写/NFC 别名文件（如清单 `./A.txt`、盘上 `a.txt`
  内容错误）双实现都 PASS——别名字节从未按清单名哈希核过；
  Windows 非法字符与 CONIN$/CONOUT$ 双实现都放行。
- wrapper 不核计数：run-probes 只看 verify-hashes 退出码，
  校验器报 checked 与 HASHES.csv 行数不符（或谎报）也放行，
  HASHES 计数断言只在维护者 assemble 里、不在 runner 上。

## 整改（正式源无改动）

1. **workflow blob 绑定**：push 解析步新增单父提交断言、
   `git diff --no-renames`，并断言安装副本
   `.github/workflows/v09-u04-fix24.yml` 的 blob 与固定 SHA
   证据 `workflow-u04-fix24.yml` 的 blob 逐字节一致，
   改过的 workflow 装进来即 job 失败。INSTALL-ACTIONS 同步。
2. **校验器等严补齐**：BOM 清单双实现同判 MALFORMED
   （Node `ignoreBOM:true` 不再剥）；重复键双实现同折叠
   （NFC+lower+ß→ss/ς→σ/ſ→s/连字展开显式表）；
   EXTRA/MISSING 改精确路径匹配，别名文件 = MISSING+EXTRA
   不再冒充已核；清单路径拒绝 Windows 非法字符与
   CONIN$/CONOUT$ 保留名。双实现同判定同 checked/mismatch。
3. **wrapper 计数断言**：run-probes 在 runner 上解析双
   校验器输出，断言双 checked == HASHES.csv 非自行行数
   且 mismatch=0，计入 PASS/FAIL 总数；校验器谎报计数
   的假证据负测 wrapper 非零退出。
4. workflow/INSTALL/run-probes/assemble 同步 fix24，
   默认探针集加入 fix23；旧探针适配（注明）：fix14-fix23
   探针 workflow/审计分支名改指 fix24；fix14 W02/W05
   期望 PASS 各 +1（hashes-count 新增一行）。
5. 安装输入：正式源未改，整树 385=app362+运行时23，
   清单 diff=0（logs/install-list-*.txt）。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix24.cjs` **8/8 PASS**：
  workflow blob 绑定/单父/no-renames 静态核、真 git 仓库
  模拟精确副本放行/篡改副本拒绝/rename 拒绝、双校验器
  11 例（good/BOM/大小写别名错内容/大小写别名对内容/
  NFC 别名/ß 重复/ς 重复/ﬀ 重复/非法字符/CONIN$/CONOUT$）
  同判定同计数、wrapper 计数断言真跑（一致放行、
  校验器谎报 checked=999 拒绝）。
- 回归 fix23 **10/10**、fix22 **18/18**、fix21 **12/12**、
  fix20 **12/12**、fix19 **12/12**、fix18 **12/12**、
  fix17 **11/11**、fix16 **11/11**、fix15 **12/12**、
  fix14 **13/13**、fix13 **17/17**、fix12 **8/8**、
  fix11 **15/15**、fix10 **19/19**、fix9 **14/14**、
  fix8 **24/24**、fix7 **21/21**、fix5 **27/27**、
  fix4 **22/22**、fix3 **31/31**、fix2 **58/58**
  （logs/ 逐探针日志）。
- 真实分片离线全量日志沿用 fix18
  （`logs/fetch-recalc-offline.log`，14/14）；fix24 未重跑
  真实分片下载，在线复算以双 runner 原始日志为准。
- 证据镜像模拟 runner wrapper 全集见
  logs/runner-sim-wrapper.log **SUMMARY PASS=303 FAIL=0 SKIP=2**（本地模拟，非独立 Actions）；
  HASHES 双实现见 logs/verify-hashes-dual.log；
  index.html 冻结哈希 `1cc9b2f3…` 未动。

## 未做/边界（如实）

- Actions 尚未真跑：须 GPT 从 fix24 SHA 建审计分支
  `audit/v09-u04-fix24-rerun`、只加 workflow 文件提交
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
