# V09 U04 GPT 阻塞整改报告（第二十八轮）

NO-GO 维持，未打包、未部署、未覆盖正式版，未合并 main。
经典 1.0.89 仍禁装。基准为 fix27 上传 SHA
`db1965c95090ebc988387add783a10b68879c280`；本轮修 GPT
fix27 复审阻塞，正式源无改动。M03/S06 未动。

## 整改（正式源无改动）

1. **36 分片 URL 钉 SHA**：setup-sources.json 两版共
   36 个分片 URL 与 fetch-recalc-setup-shards.py 白名单
   由可变 `main` 改钉父提交 fix26 SHA
   `35ba365ef13eb22e2a52381ca17fbaaed7dfbcab`
   （pc/ 36 片在 fix26/fix27 相同，无循环依赖；
   内容仍由 manifest 逐片 SHA-256 + 整包
   SHA-256/SHA-512/PE 钉死，换 ref 不降标准）。
   维护者 HEAD 抽查两版首/尾片均 200 且大小与
   manifest 一致（8,388,608 / 7,204,157 / 7,314,636）。
2. **过期措辞**：workflow「14 个原始分片」改
   「36 个原始分片（每版18片x8MB）」；source-diff
   更新为 fix28 vs fix27。
3. workflow/INSTALL/run-probes/assemble 同步 fix28，
   默认探针集加入 fix27；旧探针适配（注明）：探针
   workflow/审计分支/证据名改指 fix28，fix18/fix27
   分片 URL 期望改钉 SHA。
4. 安装输入：正式源未改，整树 385=app362+运行时23，
   diff=0，index.html 冻结哈希未动。

## 验证（Linux headless，非 Windows 真机，非独立 Actions）

- 新探针 `probe-v09-u04-fix28.cjs` **6/6 PASS**
  （36 URL 全钉 SHA 无 main、白名单钉 SHA、
  36 片措辞、审计分支、source-diff、manifest 不变）。
- 回归 fix27–fix2 全过，见 logs/ 逐探针日志；
  wrapper 见 logs/runner-sim-wrapper.log；HASHES
  双实现见 logs/verify-hashes-dual.log。
- 在线 36 片复算未跑，不冒充通过。

## 未做/边界（如实）

- Actions 尚未真跑 fix28；须 GPT 从 fix28 SHA 建
  审计分支 `audit/v09-u04-fix28-rerun` 只加 workflow
  push 首跑，双 runner 证据回来后再判。
- pages.dev 上 1.0.88 仍 fallback（无权限恢复），
  恢复源为 downloads 仓 pc/ raw 钉 SHA，如上。
- 无 Authenticode，发布方身份仍未证；Windows 真机
  安装/回滚、最终产物仍未证；M03/S06、834 BLOCKED
  未闭环，不宣称 V09 通过。

下一步：fix28 新 SHA 发 GPT 复审并请其建审计分支
push 首跑 Actions（含钉 SHA 36 片复算）；通过后再 M03。
