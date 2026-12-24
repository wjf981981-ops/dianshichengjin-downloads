# V09 U04 GPT 阻塞整改报告（第五十四轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix53 上传 SHA
`3b96d9ff442b81902f8d0de8e991b12a8e417354`（独立分支
v09-u04-fix53-evidence，父 fix52
`69d3e961f2539965103fabcff2cf733cc21185a4`，main 固定
fix36 `3569c2c67a57abfff994e192e5375572e8990b13`，
protected=true ruleset 30341435）。fix53 GPT 静态
合格，审计分支 audit/v09-u04-fix53-rerun 首跑
run 51489424978 仍零 Jobs failure，原因已定位：
workflow 三个 step 的 env 大小写双写代理变量
（http_proxy/HTTP_PROXY、https_proxy/HTTPS_PROXY、
all_proxy/ALL_PROXY、ftp_proxy/FTP_PROXY、
socks_proxy/SOCKS_PROXY、no_proxy/NO_PROXY），
GitHub Actions env 键大小写不敏感，同一步骤内
仅大小写不同的键致 workflow 校验失败、未创建
任何 job（actionlint 实测 18 处 duplicated in env
case-insensitive；本地 PyYAML 层面键不同故解析
成功，此前查不出）。本轮只修这一类。M03/S06
未动，正式源零改动。提交 unsigned（如实记录）：
证据提交无 GPG/SSH 签名，完整性靠固定 SHA +
HASHES 双实现 + 独立 Actions 复算，不冒充签名。

## 整改（fix53 env 大小写重复零 Jobs）

workflow-u04-fix54.yml 三 step（recalc/probes/
shards）env 每对代理变量只保留大写一份
（HTTP_PROXY/HTTPS_PROXY/ALL_PROXY/FTP_PROXY/
SOCKS_PROXY/NO_PROXY 均为空），小写变体在 run
脚本首行 `unset http_proxy https_proxy all_proxy
ftp_proxy socks_proxy no_proxy` 清除（validate 步
同加），清除语义不减弱，Linux/Windows bash 下
大小写双清均成立。全 workflow 无其它大小写
重复 env 键。

探针同步：probe39 P05 改断言大写代理+注入变量
env x3、小写 unset x3、无小写 env 行残留；
probe47 X05 严格 YAML 门禁新增 env 键大小写
不敏感重复拒绝（env_ok 遍历全部 env 映射），
负向变异新增 env_case_duplicate（HTTP_PROXY 后
插入 http_proxy 必须判 FAIL），负向共七类。
总数保持 452、文件保持 152，避免内嵌日志
自引用死锁。

同一轮真跑与日志对齐：wrapper 真跑两遍，独立原始
日志 logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（含 started/finished
时间、exit 码、逐探针行与 SUMMARY）；全部探针原始
日志取自同一轮最终 wrapper 运行的 runner-out 重新
生成；报告数字、probe46 日志 W01/W02 数字、两份
wrapper 日志 SUMMARY 三者一致（probe47 X01/X02
独立复核）。证据文档凡声称两遍必须同时点名
logs/runner-sim-wrapper-run1.log 与
logs/runner-sim-wrapper-run2.log（probe46 W03）。

GPT-PACKET-fix54.md 与画圈截图
shots/v09-u04-fix54-circled.png 本轮入证据目录并入
HASHES 全覆盖（probe47 X03/X04 断言存在、HASHES
列入）。资料包内 fix54 自身 SHA 以分支
v09-u04-fix54-evidence HEAD 远端回读为准（自引用
SHA 无法写入自身提交，如实说明），父提交 fix53
3b96d9ff442b81902f8d0de8e991b12a8e417354 在包内
明示。

旧探针适配：workflow/审计分支/证据名改指 fix54，
source-diff 期望 fix54 vs fix53，父提交断言改
fix53 3b96d9ff，MAIN-GOVERNANCE 补 fix53 行。
main 保护当前 protected=true、ruleset 30341435
（logs/main-protection-current.log）；历史快照不混引。
21:41 原始日志永久缺失如实保留（LOG-DIFF-2141.md），
不计 PASS。安装输入正式源零改动，整树
385=app362+运行时23，diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- probe47 X01–X06 6/6（X05 含 Y01–Y06 严格
  YAML + env 大小写重复拒绝 + 七类负向）；
  probe46 W01–W06 6/6（W01 含三十四类负向）；
  probe45 V01–V06 6/6；probe44 U01–U05 5/5；
  probe43 T01–T06 6/6；probe42 S01–S05 5/5；
  wrapper（模拟 runner）两遍 PASS=452 FAIL=0 SKIP=4
  （原始日志 logs/runner-sim-wrapper-run1.log 与
  logs/runner-sim-wrapper-run2.log）；
  HASHES 双实现 checked=151 mismatch=0（152 文件 =
  152 行含隐藏 .gitattributes、GPT-PACKET-fix54.md、
  shots/v09-u04-fix54-circled.png）；
  independent-recalc 本地模拟 pass=5 fail=0；
  代理自测 cases=12 PASS；toolchain
  python=/usr/bin/python3.12 3.12.3
  unicodedata=15.0.0、node=/usr/bin/node v24.22.1
  （本地无 toolcache 走系统单候选；workflow/runner
  内 Node 只选 22.x 并断言 v22）。逐项原始日志
  见 logs/。
- Windows .cmd 纯 ASCII 字节输出为根因修复+本地模拟
  （Linux 走 sh printf 分支，字节串同一），未经
  Windows runner 实测，不宣称已过。

## 未做/边界（如实）

- 独立 Actions 尚未真跑 fix54；须 GPT 静态全过后
  从 fix54 固定 SHA 建审计分支
  `audit/v09-u04-fix54-rerun` 只加 workflow push
  首跑，ubuntu+windows 双 runner 原始日志/artifact
  （含 toolchain-evidence、validate 日志与
  36 分片复算）回来后再判。维护者本地日志不冒充
  独立结论。fix53 的 run 51489424978 零 Jobs 是
  env 大小写重复校验失败，不计探针 PASS/FAIL 证据。
- 36 分片/Authenticode/Windows 真机安装回滚仍
  未证：Setup unsigned、发布方身份未证。
- 21:41 原始日志永久缺失（见 LOG-DIFF-2141.md）。
- 提交 unsigned（见首段）。
