# V05 函数映射闭环报告

- 基准：886028f06c0007374bf53ac7bbedf4a7a6743f62（V04 PASS 后 HEAD）
- 183 JS，3446 函数声明，3320 唯一名（renderer 3036/main 196/database 171/tools-agent 42/preload 1）
- vpack16 缺口根源：旧正则剥字符串漏掉 49 个渲染层函数（提取器 bug）；新词法器复算遗漏 0
- 渲染层多出 34（loader/idb 等 deep2 后新增，逐名列出）
- 扩展形式：arrow-assign 195、funcexpr-assign 128 单独清单
- hot-update 19 + setup-fallback 12 函数清单；main 遗漏 4 在 hot main.js 定位
- md5hex x2 函数体不同（全局覆盖真发现，未修）
- gate 10/10，负测 6/6，verify-hashes 见日志
- 边界：headless 非真机；NO-GO 维持，不打包不部署

- 修复轮：模板${}词法器栈式处理（嵌套/字符串/正则/注释/未终止fail-closed），负测13/13
- md5hex处理：loader顺序print先devices后，devices版覆盖为全局赢家；两体与Node crypto等价13/13；补丁改名被覆盖的print版为md5hexPrint，调用方不变零行为变化（证据补丁，未入树）
