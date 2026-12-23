# V09 U04 GPT 阻塞整改报告（第三十七轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix36 上传 SHA
`3569c2c67a57abfff994e192e5375572e8990b13`；本轮只修 GPT
fix36 六项阻塞。M03/S06 未动，正式源零改动。

## 整改（六项一次修全）

1. main 治理不强退：新增 `MAIN-GOVERNANCE.md`。main
   固定在 fix36，不 force-push/reset/revert 改写历史；
   fix37 证据上传独立分支 `v09-u04-fix37-evidence`，
   父提交必须为 fix36，workflow 在 runner 上断言固定
   SHA 父提交 == fix36；审计分支只加 workflow；
   合并 main 须 GPT 签署 + 独立 Actions + 罗夏批准，
   只能 fast-forward/正常 merge。
2. 删重复 Node：差分驱动删除第二遍 Python 循环与
   第二次 Node 子进程（宽松 json.loads 逐行解析、
   无超时）整段；只保留一次 Node 执行、严格解析、
   一次比较。probe37 M02 断言单次执行。
3. 数字 lexeme 边界：Python 用 parse_int 捕获原始
   lexeme，只接受规范 `0|[1-9][0-9]{0,14}`（拒 -0、
   前导零、加号、指数、float、16 位以上/超 JS 安全
   整数）；Node 严格解析器要求数字后必须是 JSON
   分隔符（拒 1abc/01/1./1e/0x1/1+1），向量整数
   同样 ≤15 位且 isSafeInteger。自测变异扩至
   Node 输出 42 类 + 向量 17 类，probe37 M03 双
   loader stdin 注入 8 类全拒绝。
4. 子进程执行注入：删除 DSCJ_NODE / DSCJ_VECTORS_FILE
   / DSCJ_PYTHON / DSCJ_PE_IDENTITY /
   DSCJ_DIGEST_MANIFEST_OUT / DSCJ_NODE_TIMEOUT_SECONDS
   环境覆盖；Node 用 shutil.which 钉死、Python 按
   平台钉死、向量文件钉死路径（故障注入改 stdin）、
   timeout 固定 600s；差分/recalc/wrapper 子进程
   环境白名单，继承的 DSCJ_* 不能注入可执行文件
   或 loader；wrapper 输出目录限定 cwd/tmp 内。
   probe37 M04 以恶意环境真跑证明被忽略。
5. 代理/UTF-8/C1 负测：双实现拒绝 C1 控制字符
   U+0080–U+009F 与 DEL（原始 UTF-8 与 \u 转义
   两路）、lone surrogate 转义、代理 UTF-8 字节、
   overlong UTF-8、BOM。probe37 M05 双 loader
   stdin 注入 6 类全拒绝，L03 扩至 10 类。
6. 独立复算准备：independent-recalc 强化 HASHES
   严格解析（BOM/C1/控制字符、规范 size lexeme、
   安全路径、唯一/排序/self 末尾）、向量改经严格
   loader 的 --dump-vectors 取数（不再 JSON.parse
   原始向量文件）、新增 oracle 15.0.0 + 解析器自测
   42/42+17/17 在 runner 上复算（SUMMARY pass=5）；
   workflow recalc 步在 probes 前、final gate 三步
   全 success。维护者日志不冒充独立结论。
- 新增 probe37 M01–M06（K01–K07、L01–L05 保留，
  probe36 同步保留回归）；旧探针适配注明：workflow/
  审计分支/证据名改指 fix37，source-diff 期望改
  fix37 vs fix36，Python 钉死、向量注入改 stdin、
  recalc pass=5。
- 安装输入：正式源零改动，整树 385=app362+运行时23，
  diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix37.cjs` 见 logs/；
  回归 fix36–fix2 见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log；独立复算本地模拟见
  logs/independent-recalc.log；差分原始输出见
  logs/unicode-full-differential.log。
- Windows 修复为根因+本地模拟，未经 Windows runner
  实测，不宣称已过。

## 未做/边界（如实）

- Actions 尚未真跑 fix37；须 GPT 从 fix37 SHA 建
  审计分支 `audit/v09-u04-fix37-rerun` 只加 workflow
  push 首跑，双 runner 原始日志/artifact 回来后再判。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix37 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
