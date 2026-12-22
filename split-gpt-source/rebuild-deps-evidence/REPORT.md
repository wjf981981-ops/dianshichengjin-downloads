# V08/V10 重建依赖入仓锁定

NO-GO维持，不自称V08/V10通过，不打包不部署。老公已批准运行。

- 基准HEAD（push前）：e341cfd32394acd6e2b2bde957493f6500eb0bb9
- 入仓：audit-fail-fix-source/（6文件）、split-gpt-source/package.json+package-lock.json（acorn 8.19.2 / playwright-core 1.66.1，sha512 integrity）、split-gpt-source/vendor/acorn/（LICENSE+package.json+dist/acorn.js）、split-gpt-source/build-gpt.repo.cjs（仓内路径、无HOME兜底）、split-gpt-source/rebuild-inputs/manual-tests/probe-boundaries.cjs
- split-deep2 输入已在仓 split-deep2-source，build 改指该路径
- 实测：全新sparse clone checkout基准 + overlay入仓文件，空HOME干净环境 node build-gpt.repo.cjs exit0，重建 app271/tests6/根5文件与仓内逐字节一致 diff0（logs/05-rebuild.log、06-diff.log）
- 复跑：python3 split-gpt-source/rebuild-deps-evidence/rerun_rebuild_deps.py --sha <新SHA> --out rerun-out
- 仍未闭环：单体原版未入仓锁定（已漂移）、chromium二进制未入仓、三版真机未验、Actions独立复跑待GPT audit分支启用
