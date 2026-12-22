# V03 门禁修复 vpack5: 绑定原版 SHA + 真调用探针双跑

修 vpack4 缺口: gate 只查日志文本、探针任意路径未绑原版 commit。

- BINDING.json 钉死: orig_commit=add700938906546ca8fbc7160e828f94165c739d
  (split-deep2-source), split_commit=e46578316a2ebb0284f266695431d40e961e3352
  (split-gpt-source); orig 2 文件 + split 6 文件 sha256 逐项钉死。
- probe-mm-truecall.cjs: 运行前先验绑定哈希, 任一不符 exit 1;
  真 require 两边 db.js/createDb, 真调用 14 个 mm* 方法(计数打印,
  两边次数全同且全 >0), 34 步同输入输出+全量状态深比较。
- gate-v03.cjs: 内嵌期望 commit 常量核 BINDING, 复算 8 文件哈希,
  自行 spawn 探针双跑(非只查日志), 双跑输出逐字一致才过;
  负测: 篡改绑定哈希探针 exit 1 被拒。
- 日志: logs/probe-run1.log, probe-run2.log (diff identical),
  logs/gate.log (RESULT PASS, double_run_identical=true,
  negative_tampered_binding_exit=1)。
- 复跑(仓库根): node split-gpt-source/vpack5/gate-v03.cjs
- 边界: headless node:sqlite 非真机/非生产 better-sqlite3;
  大数据行级/HTTP/真双机未覆盖(vpack4 MM-uncovered.md);
  NO-GO 维持, 待 GPT 以新 SHA 复核, 不自称 V03 通过。
