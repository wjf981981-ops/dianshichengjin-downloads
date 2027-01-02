from __future__ import annotations
"""项目保存/恢复：源文件引用、字幕段、A2 片段、轨道状态、播放头。

JSON 单文件，版本字段防旧格式误读；恢复时校验结构，
坏文件报错不静默清空当前项目。
"""
import json
from pathlib import Path

VERSION = 1


def save_project(path: Path, *, source, segments, clips=None,
                 lane_state=None, playhead: float = 0.0,
                 settings: dict | None = None) -> Path:
    data = {
        "version": VERSION,
        "source": str(source) if source else "",
        "segments": [dict(s) for s in segments or []],
        "clips": [dict(c) for c in clips or []],
        "lane_state": lane_state or {},
        "playhead": float(playhead),
        "settings": settings or {},
    }
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1),
                   encoding="utf-8")
    tmp.replace(path)
    return path


def load_project(path: Path) -> dict:
    path = Path(path)
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or data.get("version") != VERSION:
        raise ValueError("项目文件版本不对")
    for key in ("source", "segments", "clips", "lane_state",
                "playhead", "settings"):
        if key not in data:
            raise ValueError(f"项目文件缺 {key}")
    if not isinstance(data["segments"], list) or \
            not isinstance(data["clips"], list):
        raise ValueError("项目文件段数据不对")
    return data
