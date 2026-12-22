# V05 vpack16 函数遗漏/重复映射
基线 clean clone 4c3e3e0b577588982977b980cb4dc5cf541b039b（vpack15）。
老公已批准运行。headless，非真机/非生产。NO-GO 维持，不自称 V05 通过。
## 口径
深度感知 function 声明提取（剥字符串/注释，记录 brace depth 与行号）；
箭头/赋值/方法函数不在口径。原版对照用仓库内 tracked vpack13/original/*.js；
渲染层原版 index.html 不在仓库，用 deep2 函数映射表（deep2-function-map.csv）对照。
## 结果（gate 19/19，neg 7/7）
- 清单：183 JS，3394 函数声明，3270 唯一名；database 171/main 196/preload 1/renderer 2984/tools-agent 42。
  function-inventory.csv 逐行 name,file,line,depth，gate 精确复算一致。
- 顶层重复：main/database 仅 register（模块作用域，15/14 处）；renderer 仅 md5hex x2
  （全局覆盖，真发现，待治理）；全部重名 54 个见 duplicates.csv，多为闭包内。
- 原版对照：db.js 遗漏 0（多 register）；tools-agent 精确一致；devices.js 遗漏 0；
  main.js 遗漏恰 4：baseVersion/fullFallback/hotRoot/initHotState。
- 已知缺口（如实登记，非通过）：hot-update.js 18 个、setup-fallback.js 11 个函数
  尚未进入拆分树；渲染层 vs deep2 映射遗漏 49（语音/小程序装饰/通讯 cx* 等）、
  多出 33（loader/IndexedDB/安全记住登录等），逐名见 renderer-vs-deep2.csv。
- giant-functions 登记 19 个全部在清单中定位。
- 负测真篡改重跑 6 案 + 基线：改名/加重复顶层函数/删 loader 模块/翻 HASHES/
  追加日志/删清单行，全部 exit 1 被拒。
## 未覆盖
箭头/赋值/方法函数、渲染层原版逐字对照、hot/setup 进拆分树、真机/生产/大数据/HTTP/真双机。
不打包/不转正/不部署/不覆盖原可用版，待 GPT 新 SHA 复核 V05。
