# V04 主进程15+数据层10 加载

- probe-main (mock Electron 加载 app/main/app.js, IPC/事件/ctx): exit 0, logs/probe-main.log
- probe-db (数据层 createDb 全模块): exit 0, logs/probe-db.log
- probe-renderer (loader 127 加载+主链, Chromium): exit 0, logs/probe-renderer.log
- 语法全量 160 JS: exit 0, logs/syntax-all.log
