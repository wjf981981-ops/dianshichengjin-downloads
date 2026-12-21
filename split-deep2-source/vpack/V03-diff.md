# V03 原版 vs 深拆 diff

- 渲染 47 条目(26 主模块+21 补丁 kept): split-deep 原模块 vs split-deep2 parts 拼接(去 part 头注释)逐字相等 46/47, 明细 V03-diff-modules.csv (含双方 bytes+sha256)
- 例外如实: 05-i18n I18N_EXTRA 按元素切 var+push, 拼接不逐字, 等值由 probe-renderer 验 (见 logs/probe-renderer.log); supply/kitchen 抽出段在 manifest partFiles 内计入拼接
- 原可用版哈希(未动): index.html 5671310B sha256 c29354804afd6b48982a96a3a73f713903c6c1edcd50b80fefbc1baabb6b93fd; main.js 267851B sha256 281c87c7cace0be20294366d3b3931b5798215280f30f9430cd53f20ad0ede08; db.js 253246B sha256 4c7ce7576faa7af942f1290bf2fe5cdd44c46b1ab69c6d98e561316c32f953be; preload.js 13848B sha256 1d3539b4afa39cb4c833f6816caa1c9e5fa36485c7a4460658a1b749fcfddfed
- main/db 深拆在 split-deep 轮已推 split-deep-source/, 本轮 deep2 只动渲染+约束迁移; 约束迁移 diff 见 V07 日志与 manifest
