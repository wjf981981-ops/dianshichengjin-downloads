# V03 参数修复 + clean-clone 全验 (vpack8)

固定基准: `7c6a8a83387fc83dafc59b33a66188afc94d8d4e` (vpack7, main HEAD)
仓库: `wjf981981-ops/dianshichengjin-downloads`
运行批准: 老公 2026-12-22 批准运行

## 修了什么 (vpack7 发现的参数 bug)
v6 gate 用 `args.indexOf('--log-dir')`; 无 `--log-dir` 时 idx=-1,
positional 过滤 `i !== logDirIdx+1` 即 `i!==0`, 静默丢掉第一个位置参数,
`gate orig split` 实际变成 orig=split。vpack8 `gate-v03.cjs` 改顺序解析:
`--require-git`、`--log-dir DIR` / `--log-dir=DIR`、`--` 分隔、位置参数任意位置;
未知 flag / `--log-dir` 缺值或空值 / 位置参数 >2 一律 exit 2 + usage,
不再静默吞参。gate/probe/BINDING/neg-extra 随 vpack8 入仓 (自包含),
neg-extra N11 改为故意不带 `--log-dir` 跑 gate, 直测原 bug 路径。

## 参数回归 P1-P8 (param-test.cjs, logs/param-test.log)
- P1 位置参数无 --log-dir (原 bug): exit 0, orig 路径正确, RESULT PASS
- P2 位置参数在 flag 前: exit 0 PASS
- P3 --log-dir=DIR: exit 0 PASS
- P4 -- 分隔: exit 0 PASS
- P5 未知 flag: exit 2 USAGE ERROR
- P6 --log-dir 缺值: exit 2 (不吞位置参数)
- P7 位置参数 3 个: exit 2
- P8 --log-dir= 空值: exit 2
`param_tests=8/8 ok`, RESULT PASS。

## clean clone 全验 (非 staging)
全新 clone `--filter=blob:none --sparse`, 路径 split-deep2-source +
split-gpt-source, checkout 固定 SHA, HEAD 一致; vpack8 五文件以未跟踪
方式放入 clone 后运行, 运行前后 tracked `git status --porcelain` 均为 0 行
(logs/cleanclone-meta.log)。/tmp 满 (ENOSPC), MM_TMP 指工作区临时目录。
- gate: `node split-gpt-source/vpack8/gate-v03.cjs --require-git --log-dir <vpack8/logs>`
  exit 0, GIT-LIVE 活核 8/8 (`embedded-blob+live-ls-tree 8/8`), 双跑 34/34,
  stdout_sha256 `6f3e75ef6dc20cd9f3c2a6a4a2ef3fab9f1f3f2c980387a2249e84c75241601c`
  双跑一致, 无参异 cwd exit 0, 负测 N1-N8 8/8 rejected, RESULT PASS。
- param-test: exit 0, P1-P8 8/8。
- neg-extra: exit 0, N9 输出差异 / N10 状态差异 / N11 子进程异常 (无 --log-dir)
  3/3 rejected。

## 日志哈希 (LOG-SHA256.csv, 可独立复算)
- logs/cleanclone-meta.log bytes=897 sha256=f14a222ac4e2d40d48aba424084cb3ffa40d0b56e251ae1d7d89695aec20b504
- logs/gate.log bytes=11738 sha256=59a33d0dcedc86ea98b57e662d42bed6b1c10e60c98553535210d1d2ecc07239
- logs/neg-extra.log bytes=2582 sha256=95ff033ae6ebf581389e3750eac5b8758cf1402c6e51b1ad0da868a23facd76b
- logs/param-test.log bytes=664 sha256=da1c222dfe3bb04a8a955b45c7a3672b1cf3ce19f575ceb5aa88407413577294
- logs/probe-run1.log bytes=4153 sha256=da405fe6208ad44c0d4631771bd76d28d9cda83aa1a222c18087073d7f042aff
- logs/probe-run2.log bytes=4153 sha256=948f514c1b015096d2f037846bd985c724094d2bbf61571bc18463ec9ad95c4b

## 复跑
```
git clone --filter=blob:none --sparse https://github.com/wjf981981-ops/dianshichengjin-downloads.git
cd dianshichengjin-downloads && git sparse-checkout set split-deep2-source split-gpt-source
git checkout <vpack8 新 SHA>
node split-gpt-source/vpack8/gate-v03.cjs --require-git
node split-gpt-source/vpack8/param-test.cjs
node split-gpt-source/vpack8/neg-extra.cjs
```

## 边界
headless node:sqlite 非真机/非生产 better-sqlite3; 大数据行级/HTTP/真双机未覆盖;
NO-GO 维持, 待 GPT 以 vpack8 新 SHA 复核, 不自称 V03 通过。
未打包/未部署/未覆盖原可用版。
