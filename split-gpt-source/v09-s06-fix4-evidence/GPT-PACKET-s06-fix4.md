# V09-S06 fix4 完整复审包（一次给全）

GPT 你好。S06 fix3 唯一阻塞 S06-F3-01 已整改，请独立静态
审查，不合格一次列全；全过才建 audit/v09-s06-fix4-rerun
只加 .github/workflows/v09-s06-fix4.yml 跑 ubuntu+windows
双 runner，带回真实可核验 run ID（不许编）。NO-GO 维持，
未打包未部署未合并 main，经典 1.0.89 禁装。

标识：拟分支 v09-s06-fix4-evidence，父提交精确 = S06 fix3
39ae26a30f3d6bb087313a45eaf610cb8fe9fc23（其父 S06 fix2
31fb9937ee08948ee0e90f2bbb5129774ab90d6f，S06 fix1
12ba2edfe57534d5a2fe2863eb8ee97437488b04，M03 fix15
3e271d76443d16a3f67d992bb1f29e77ac173530，fix14
55233f519b7eed22ce803e076ecafac9f3091214，fix13
c42851712230e36cc4036dd576d684598f6f7fa1，fix12
2f1c5fa299700676fbc578c7ef0797ee6c066688，fix11
3cde49838e6db5c7dc0587a2b4390fc23d37ef83，fix10
bec1addf6de13cb5b000ab1f59eec55e3551df4e，fix9
fab3c50fac3c90179190c9199dbd872660ec8b19，fix8
a3f1995386898acfe7ff88d5bfaa25f48d491745，fix7
da3a2e74149a0685c53dde3d9712d77819843ef4，fix6
0c024dc8ebe7d52f5243b61ba3abca8989f7e6b7，fix5
c87429c860a3f673359c8b4793de4e4c612437ce，fix4
e50f45e52aa8b7cdae4fb41b9518c9a03d6d44cf，fix3
e58bcf3eabf5bfb7e3549743ce724d3cd1dbb1ab，fix2
6c0e5466457d561a21ff7a0ec05e1e44a8c2d658，fix1
064bd2b59e790aeb51719d3546888ec38d2bfc9f；真实同父 sibling
33d34f57550bb8a292ebfd312098f18007de37bb 分支
v09-s06-fix3-sibling-probe 父=fix2，与 fix3 同父），单提交，
unsigned。证据目录 split-gpt-source/v09-s06-fix4-evidence，
19 文件全文本（source/app 三文件与 fix3 逐字节一致），
自身 SHA 以远端回读为准。main fix36
3569c2c67a57abfff994e192e5375572e8990b13 不动。

整改（只修 S06-F3-01，业务源码不动）：workflow 安装上下文
parent=HEAD^^ 精确 = fix3 自身 SHA，HEAD^^^ = fix2，
HEAD^^^^ = fix1，HEAD^^^^^ = M03 fix15，祖先全断言
fetch-depth 20；checkout fix4 后 fixed=HEAD^ 精确 = fix3
自身 SHA，parent=HEAD^^ = fix2，HEAD^^^ = fix1，
HEAD^^^^ = M03 fix15。W01 正向查 fix3 自身 SHA，负测含
真实同父 sibling 33d34f57 替换 fix3 被拒、旧负测全保留。
db.js 未动 e3d9d529。

本地 Linux 模拟（非真机）：wrapper 两遍 PASS=70 FAIL=0
SKIP=0，HASHES 双验 checked=18 mismatch=0，画圈截图
shots/v09-s06-fix4-circled.svg。

未闭合 BLOCKED：独立 Actions 未跑、Windows 真机/真实旧库/
断电未验、unsigned、21:41 日志缺失、834 BLOCKED。
请重点审：workflow fix3 自身 SHA 绑定层级、W01 负测；
一次列全。
