# 第十五轮证据包

- `41句逐句清单.md`：新跑41段逐句（时间/分类/原文/三字段/依据）
- `pytest-204完整日志.txt`：本地全量 pytest -v 完整日志（204 passed, 6 skipped）
- `最终中文.srt` / `最终韩语.srt`：最终字幕各18句（仅DIALOGUE）
- `42样本对应说明.md`：旧42句到新41段时间重叠对应与口径
- `全结果-v4-p0-*.json` / `全结果-v3-direct-*.json`：真机项目缓存原始全结果
- `十四轮P0回归报告.md`：上一轮修复与重跑报告

未宣称：分类准确率（无人工真值）、正式发布GO。
- `41段逐段复核清单.md`：41段逐段复核，片尾声明/感谢类剔除8句，清单对应时间戳与SRT句号
- `修正后中文.srt` / `修正后韩语.srt`：修正字幕各10句（只留真对话）
- 代码：`app/credits_filter.py`（新）+ recognition/ai_judge/transcribe 接入，`tests/test_credits_filter.py`；全量 207 passed, 6 skipped
