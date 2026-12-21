# V08 完整构建+原始日志

- 干净相对路径复现: cp -r split-deep split-deep2 到空目录, 删 split-deep2/app, node split-deep2/build-deep2.cjs, exit 0, logs/clean-rebuild.log
- 重生成与现 app 对照: 一致 247 文件, 不一致 0
- 全部命令/退出码/原始 stdout+stderr 在 logs/*.log, 每份首行命令+exit_code
- 依赖披露: build-deep2.cjs acorn 走 code-scan-20261221/node_modules 绝对路径回退, 换机需装 acorn 后 require('acorn') 命中
