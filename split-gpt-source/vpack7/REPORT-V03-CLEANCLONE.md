# V03 clean-clone 复算 + 负测补齐 (vpack7)

固定基准: `c225ab8895c54d9115c43dd622d92ece0f11981d` (vpack6, main HEAD, 老公批准运行)
仓库: `wjf981981-ops/dianshichengjin-downloads`

## clean clone 实跑 (非 staging)
- 全新 clone: `git clone --filter=blob:none --sparse --no-checkout`, sparse 路径
  `split-deep2-source` + `split-gpt-source`, checkout 固定 SHA, HEAD 一致,
  运行前后 `git status --porcelain` 均为 0 行 (见 logs/cleanclone-meta.log)。
- 命令 (clone 根目录): `node split-gpt-source/vpack6/gate-v03.cjs --require-git --log-dir <vpack7/logs>`
- 结果 exit 0: GIT-LIVE 活核 8/8 OK (`git_verify_mode=embedded-blob+live-ls-tree 8/8`,
  不再是 SKIPPED), 双跑 34/34, stdout_sha256
  `6f3e75ef6dc20cd9f3c2a6a4a2ef3fab9f1f3f2c980387a2249e84c75241601c` 双跑一致,
  无参异 cwd exit 0, 负测 N1-N8 8/8 rejected, RESULT PASS (logs/gate.log)。
- 本机 /tmp 满 (ENOSPC), 用门禁支持的 MM_TMP 指向工作区临时目录, 已记录。

## 负测补齐 N9-N11 (neg-extra.cjs, logs/neg-extra.log)
故障注入: 复制 split 数据库树到临时目录, 改一处, 重算该文件 BINDING 使绑定
校验通过, 必须由行为对照抓出。
- N9 输出差异: 查询返回 balance+1 (状态不动) -> probe exit 1,
  `FAIL cross-query-phone out=DIFF state=same`, rejected=true。
- N10 状态差异: 核销多扣库存余额 1, 返回值 +1 补偿 (输出不变) -> exit 1,
  `FAIL redeem-ok out=same state=DIFF`, rejected=true。
- N11 子进程异常: probe 子进程抛未捕获异常 -> gate exit 1, rejected=true。
- 发现: v6 gate 无 --log-dir 时位置参数解析丢 argv[0] (logDirIdx=-1),
  N11 带 --log-dir 绕开; 无参默认路径不受影响, 待后续修 gate 时一并处理。

## 日志哈希 (LOG-SHA256.csv, 可独立复算)
- logs/gate.log bytes=11738 sha256=e92dba3a7feee94af735284bf030a91699c1c1bb9e7331d700314775cb713a0c
- logs/probe-run1.log bytes=4153 sha256=c5dc76217c7689c84adf43b6f08513663dd6ae27023fd7fe08163f79041b51a8
- logs/probe-run2.log bytes=4153 sha256=89618cfa22aa767b83bf56f1a763f2d52e41007666ebe99e3290085f629f9db0
- logs/neg-extra.log bytes=2582 sha256=95ff033ae6ebf581389e3750eac5b8758cf1402c6e51b1ad0da868a23facd76b
- logs/cleanclone-meta.log bytes=550 sha256=b18a528bffa1fc4d9c04ae3bdfabd7739555035fb8281cd1d434489481af00f0

## 复跑
```
git clone --filter=blob:none --sparse https://github.com/wjf981981-ops/dianshichengjin-downloads.git
cd dianshichengjin-downloads && git sparse-checkout set split-deep2-source split-gpt-source
git checkout c225ab8895c54d9115c43dd622d92ece0f11981d
node split-gpt-source/vpack6/gate-v03.cjs --require-git
node split-gpt-source/vpack7/neg-extra.cjs   # vpack7 入仓后
```

## 边界
headless node:sqlite 非真机/非生产 better-sqlite3; 大数据行级/HTTP/真双机未覆盖;
NO-GO 维持, 待 GPT 以 vpack7 新 SHA 复核, 不自称 V03 通过。
未打包/未部署/未覆盖原可用版。
