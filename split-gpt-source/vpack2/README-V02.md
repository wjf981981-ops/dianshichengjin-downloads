# V02 自包含闭环证据包 (split-gpt-source/vpack2)

固定上游: wjf981981-ops/dianshichengjin-downloads main @ 596ce4b417c60c3e486c37733d6826d7e9976020 的 split-gpt-source/(286 文件, 本包不改上游一字节)。
本包随新 commit 推入; 新 commit SHA 由维护者给出, 是 HASHES-ALL.csv 自身的锚(git tree blob)。

## 独立复算(干净环境)
```
git clone https://github.com/wjf981981-ops/dianshichengjin-downloads.git
cd dianshichengjin-downloads && git checkout <新SHA>
node split-gpt-source/vpack2/verify-v02.cjs split-gpt-source
# 期望: listed=上游286+vpack2全部(除HASHES-ALL.csv自身) actual=listed+1
#       missing=0 mismatch=0 blob_mismatch=0 uncovered=1 [vpack2/HASHES-ALL.csv] RESULT PASS
git ls-tree -r <新SHA> split-gpt-source   # 每行 blob sha 应与 HASHES-ALL.csv 的 git_blob_sha1 列逐项一致
```

## 双跑探针(相对路径, 无本机绝对路径)
```
cd split-gpt-source
node tests/probe-boundaries.cjs
node vpack2/tests/probe-db-rel.cjs
node vpack2/tests/probe-db-behavior.cjs
node tests/probe-main.cjs app/main/app.js
PLAYWRIGHT_CORE=<playwright-core路径> CHROMIUM_PATH=<chromium路径> node vpack2/tests/probe-renderer-rel.cjs
# 无 playwright 时 renderer 浏览器段 SKIP 并明示, 不冒充通过
```
原始日志 logs/*-run1.log / *-run2.log(命令+exit_code+stdout+stderr), 对比 logs/double-run-diff.log。
覆盖口径 coverage.csv(分母明示; 行覆盖未测, 不冒充)。

## 截图
push-files 仅 UTF-8, PNG 以 base64 文本入仓: screenshots/*.png.b64 + SCREENSHOTS.csv(png sha256)。
还原: node vpack2/screenshots/decode.cjs

## 边界(如实)
内部 headless/模拟验证, 非真机; db 用 node:sqlite 适配, 非生产 better-sqlite3/Windows 实机;
db-behavior 是同码双跑确定性, 不是与原版 db.js 等价(原版不在仓内);
补丁大闭包/巨型函数内部未拆; 三版打包适配未做; 正式放行维持 NO-GO, 待 GPT 复核。
生成器: vpack2/build-v02.cjs(用法 node build-v02.cjs <split-gpt-source> <shots-dir>)。
