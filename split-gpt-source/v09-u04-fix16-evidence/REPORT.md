# V09 U04 fix16 独立复跑补充报告（GPT 审计）

## 结论

**代码级跨平台回归复跑通过；U04 总体验收仍为 NO-GO。** 本报告只确认固定提交在 GitHub Ubuntu/Windows 托管 runner 上通过现有探针，不代表真实 Windows 安装验收，也不证明 Setup 发布者身份。

## 固定基准与执行

- 仓库：`wjf981981-ops/dianshichengjin-downloads`
- 审计分支：`audit/u04-fix16-gpt-fsync`
- 固定提交：`f312d031cb7208afbb07f845694a44e3e9df6eeb`
- Actions：`https://github.com/wjf981981-ops/dianshichengjin-downloads/actions/runs/51252051274`
- 两个 job 均为 Success，checkout 后均断言 HEAD 等于上述固定 SHA。
- Ubuntu 24.04：**210 PASS / 0 FAIL / 2 SKIP**
- Windows Server 2022：**203 PASS / 0 FAIL / 9 SKIP**
- SKIP 单独计数，不计入 PASS。两平台 Python 与 Node 双哈希校验均为 `checked=51 mismatch=0`。

## 本轮审计分支修正及证据

1. 修正 Linux helper probe 的 shell wrapper 换行，Linux 下不再尝试硬链接/复制当前正在运行的 Node ELF。
2. 更新 fix10 probe、fix4 regression probe 和 rollback source 镜像的 SHA256/size 清单；双实现校验均为 51 项、0 mismatch。
3. 对证据目录禁用 Git 行尾转换，避免 Windows checkout 将受哈希保护文件改写成 CRLF；Windows workflow 明确恢复 Git blob 原始字节后再校验。
4. 新增审计分支专用双平台 workflow，不修改 `main`。
5. 复跑结果：fix10 probe Linux 19/19、Windows 12/12（另有 7 SKIP）；fix4 regression probe 两平台均 25/25。两平台完整 wrapper 结果见上述 Actions 原始日志及 artifact。

生产 `rollback-guard.js`、`rollback-deferred.js` 与证据镜像的 Git Blob SHA 一致；相关 fsync 句柄使用可写模式 `r+`。本轮审计分支主要修正探针、哈希清单、行尾策略和审计 workflow，未把证据修正冒充为生产安装验证。

## 未闭环事项（阻止 U04 PASS）

- Setup 1.0.88/1.0.89 的锚表记录 `signed=false`。SHA256 只能证明文件与已登记摘要一致，不能证明 Authenticode 签名或发布者身份；目前没有可独立验证的可信签名链/发布者公钥。
- GitHub Windows Server 2022 runner 不是商家 Windows 真机。真实 EXE/DLL 占用、UAC、ACL、杀毒软件干扰、Electron helper、安装/升级/回滚及失败恢复仍未实机验证。
- 本轮没有合并 `main`、没有打包、没有部署、没有覆盖正式版。
- M03/S06 及其他既有阻塞项不因本次双平台探针通过而自动关闭。

**最终门禁：U04 仍 NO-GO。** 允许记录为“fix16 代码级 Ubuntu/Windows CI 探针通过”，不得标记为“U04 全面通过”或放行生产安装。
