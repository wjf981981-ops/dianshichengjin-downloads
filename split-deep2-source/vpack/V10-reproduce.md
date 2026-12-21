# V10 可复现脚本/原始输出

- 生成器: build-deep2.cjs (已在 split-deep2-source/ 根), 输入 ../split-deep/app 只读, 输出 ./app
- 本证据包生成脚本: vpack/build-vpack.cjs 副本随包 (相对 workspace/proactivity 运行: node vpack/build-vpack.cjs)
- 复现命令 (相对路径):
  1. cp -r split-deep split-deep2 <空目录>/ && cd <空目录>
  2. rm -rf split-deep2/app && node split-deep2/build-deep2.cjs  (exit 见 logs/clean-rebuild.log)
  3. node split-deep2/tests/probe-db.cjs; node split-deep2/tests/probe-equiv.cjs; node split-deep2/tests/probe-main.cjs split-deep2/app/main/app.js; node split-deep2/tests/probe-renderer.cjs
- 原始输出 logs/*.log 全量保留, 含失败 stderr, 未只留 PASS
