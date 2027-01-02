from __future__ import annotations
"""后端日志：每个任务统一记录 设备 / 编码 / 回退。

GPT 第十二轮：不能只说「开始导出」，要能从日志看出这次任务
实际跑在什么设备、用什么编码、有没有回退及回退原因。
格式固定一行：后端[任务] 设备=.. 编码=.. 回退=无|原因
"""


def format_backend_log(task: str, device: str, encoder: str,
                       fallback: str | None = None,
                       detail: str = "") -> str:
    line = (f"后端[{task}] 设备={device} 编码={encoder} "
            f"回退={fallback or '无'}")
    return f"{line} {detail}".rstrip()


def log_backend(log, task: str, device: str, encoder: str,
                fallback: str | None = None, detail: str = "") -> str:
    line = format_backend_log(task, device, encoder, fallback, detail)
    if log:
        log(line)
    return line


def encoder_backend(use_qsv: bool) -> tuple[str, str, str | None]:
    """视频编码后端三元组：QSV 不可用即回退 CPU 并写明。"""
    if use_qsv:
        return "Intel QSV", "h264_qsv", None
    return "CPU", "libx264", "QSV 探针未通过，改 CPU 编码"
