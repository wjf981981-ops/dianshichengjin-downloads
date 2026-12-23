# V09 U04 GPT 阻塞整改报告（第二十七轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix26 上传 SHA
`35ba365ef13eb22e2a52381ca17fbaaed7dfbcab`；本轮修 GPT
fix26 复审阻塞并恢复 1.0.88 分片，正式源无改动。M03/S06 未动。

## 整改（正式源无改动）

1. **manifest generatedBy 不一致**：生成器写
   `(+ sha256sum when available)`，fetch 钉死
   `+ sha256sum (three implementations agree)`，生成器
   重跑即被自家校验拒绝。现生成器逐字写钉死串，且
   sha256sum 缺失直接失败——不再产出 Windows 2-impl
   manifest，三实现（python-hashlib/node-crypto/
   coreutils-sha256sum）为唯一口径。
2. **workflow tee 日志目录竞态**：probes 步先
   `mkdir -p u04-runner-out` 再
   `tee u04-runner-out/wrapper.log`，artifact 路径同步。
3. **source-diff 过期**：logs/source-diff.txt 停在
   fix23 vs fix22，现更新为 fix27 vs fix26。
4. **1.0.88 分片恢复**：pages.dev 七片被 1.0.89 部署
   覆盖（35 字节 SPA fallback），维护者 Cloudflare
   连接器无 page.read 权限（insufficient_scope，本轮
   复核仍 403），无法重传 Pages。恢复方式：七片
   （逐片大小/SHA-256 与 manifest 一致，本地核验）
   随本轮提交入 downloads 仓 `setup-shards/1.0.88/`，
   setup-sources.json 与 fetch 白名单 1.0.88 改指
   raw.githubusercontent.com 该路径；1.0.89 仍
   pages.dev。内容由 manifest 逐片 SHA-256 + 整包
   SHA-256/SHA-512/PE 钉死，换源不降标准；14 片
   在线复算须 Actions 真跑后才算数，不宣称通过。
5. workflow/INSTALL/run-probes/assemble 同步 fix27，
   默认探针集加入 fix26；旧探针适配（注明）：探针
   workflow/审计分支/证据名改指 fix27，fix17 D03/fix18 S01/S02/S05/S09
   分片数/大小改 18x8MB 口径。
6. 安装输入：正式源未改，整树 385=app362+运行时23，
   diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix27.cjs` **6/6 PASS**。
- 回归见 logs/ 逐探针日志；wrapper 见
  logs/runner-sim-wrapper.log；HASHES 双实现见
  logs/verify-hashes-dual.log。
- 两版 8MB parts 本地重算与整包摘要一致；在线
  36 片复算未跑，不冒充通过。

## 未做/边界（如实）

- Actions 尚未真跑 fix27；须 GPT 从 fix27 SHA 建
  审计分支 `audit/v09-u04-fix27-rerun` 只加 workflow
  push 首跑，双 runner 证据回来后再判。
- pages.dev 上 1.0.88 仍 fallback（无权限恢复），
  恢复源为 downloads 仓 pc/ raw，如上。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix27 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含恢复源 36 片复算）；通过后再 M03。
