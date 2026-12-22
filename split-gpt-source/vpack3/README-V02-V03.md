# V02 Git Tree 全量 Blob 核验 + V03 等价门禁 (split-gpt-source/vpack3)

固定基准: wjf981981-ops/dianshichengjin-downloads main @ e46578316a2ebb0284f266695431d40e961e3352 的 split-gpt-source/
(315 文件 / 81 目录 / 8236647 字节)。本包 vpack3 随新 commit 推入, 不改基准一字节。

## V02 独立复算
```
git clone https://github.com/wjf981981-ops/dianshichengjin-downloads.git
cd dianshichengjin-downloads && git checkout <含vpack3的新SHA>
git ls-tree -r e46578316a2ebb0284f266695431d40e961e3352 split-gpt-source   # 与 vpack3/git-tree-e465.csv 逐项对 path/size/blob
node split-gpt-source/vpack3/verify-v02-tree.cjs split-gpt-source
# 期望: tree_files=315 missing=0 duplicate=0 size_mismatch=0 blob_mismatch=0
#       hashes_all_mismatch=0 extra_outside_vpack3=0 RESULT PASS
```
git-tree-e465.csv 由 GitHub API 对固定 SHA 逐目录枚举生成(enumerate-tree.cjs 随包,
原始枚举日志 logs/enumerate-tree.log), 含 vpack2/HASHES-ALL.csv 自身的 blob,
闭合上一轮自引用缺口; verify 脚本同时交叉核 HASHES-ALL.csv 的 sha256 列。

## V03 等价门禁(基准 split-deep2, 参考哈希随包嵌入)
```
node split-gpt-source/vpack3/gate-v03.cjs split-gpt-source
# 期望: RESULT PASS; 任一不等价 exit 1 并逐项打印 FAIL
```
口径: app 271 文件逐项关系登记 V03-reference.csv(identical 225 /
products-origin 19 / products-extracted 19 /
loader 1 / products-index 1 / multi-machine-entry 1 / multi-machine-part 4 / ctx-doc 1,
UNEXPLAINED 0)。products 42 函数逐字文本长度+sha256 钉在 V03-functions.csv,
指针替换重构 19 个 origin 与 deep2 原文件逐字节相等; loader 还原 deep2 逐字节相等。
multi-machine 四分是行为等价(probe-db 67/67 + probe-equiv, 见 vpack2 日志), 非逐字节, 如实标注。
deep2 与原可用版的等价链见 split-deep2-source/vpack/V03-diff.md(47 条目 46 逐字 + 05-i18n 例外探针等值)。

## 边界(如实)
内部 headless/静态验证, 非真机; 补丁大闭包/巨型函数内部未拆; 三版打包/真机/
真支付/真打印/双机/72h 未完成。正式放行维持 NO-GO, 待 GPT 以新 SHA 复核, 不自称通过。
双跑原始日志 logs/*-run1.log / *-run2.log(命令+exit_code+stdout+stderr, 双跑 stdout 一致)。
