from __future__ import annotations
"""项目保存/恢复（v2）：源媒体、分离轨、波形、设置、字幕段、
A2 片段、轨道状态、播放头。v1 旧项目仍可读（缺的字段给空）。
JSON 单文件，恢复校验结构，坏文件报错不静默清空当前项目。
"""
import json
from pathlib import Path

VERSION = 2
_MAX_BUCKETS = 4000  # 波形落盘上限，抽稀保峰值，项目文件不膨胀


def peaks_to_data(peaks: dict | None) -> dict | None:
    """波形包络 -> 可 JSON 数据（超限按桶抽稀，峰值取极值）。"""
    if not peaks:
        return None
    import numpy as np
    mins = np.asarray(peaks["mins"], dtype=np.float64)
    maxs = np.asarray(peaks["maxs"], dtype=np.float64)
    rms = np.asarray(peaks["rms"], dtype=np.float64)
    n = len(mins)
    if n > _MAX_BUCKETS:
        edges = np.linspace(0, n, _MAX_BUCKETS + 1).astype(int)
        mins = np.array([mins[a:b].min() if b > a else 0.0
                         for a, b in zip(edges, edges[1:])])
        maxs = np.array([maxs[a:b].max() if b > a else 0.0
                         for a, b in zip(edges, edges[1:])])
        rms = np.array([rms[a:b].max() if b > a else 0.0
                        for a, b in zip(edges, edges[1:])])
    return {"duration": float(peaks.get("duration") or 0.0),
            "mins": [round(float(v), 5) for v in mins],
            "maxs": [round(float(v), 5) for v in maxs],
            "rms": [round(float(v), 5) for v in rms]}


def peaks_from_data(data: dict | None) -> dict | None:
    if not data:
        return None
    import numpy as np
    return {"duration": float(data.get("duration") or 0.0),
            "mins": np.array(data.get("mins") or [], np.float32),
            "maxs": np.array(data.get("maxs") or [], np.float32),
            "rms": np.array(data.get("rms") or [], np.float32)}


def save_project(path: Path, *, source, segments, clips=None,
                 lane_state=None, playhead: float = 0.0,
                 settings: dict | None = None, stems: dict | None = None,
                 peaks: dict | None = None,
                 stem_peaks: dict | None = None,
                 duration: float = 0.0) -> Path:
    data = {
        "version": VERSION,
        "source": str(source) if source else "",
        "duration": float(duration or 0.0),
        "stems": {k: str(v) for k, v in (stems or {}).items() if v},
        "peaks": peaks,
        "stem_peaks": stem_peaks or {},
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
    if not isinstance(data, dict) or data.get("version") not in (1, VERSION):
        raise ValueError("项目文件版本不对")
    for key in ("source", "segments", "clips", "lane_state",
                "playhead", "settings"):
        if key not in data:
            raise ValueError(f"项目文件缺 {key}")
    if not isinstance(data["segments"], list) or \
            not isinstance(data["clips"], list):
        raise ValueError("项目文件段数据不对")
    # v1 兼容：分离轨/波形/时长缺失给空，不报错不清空
    data.setdefault("stems", {})
    data.setdefault("peaks", None)
    data.setdefault("stem_peaks", {})
    data.setdefault("duration", 0.0)
    return data


def collect_settings(obj) -> dict:
    """界面设置全量收集：所有 *_var 变量 + 目标语言勾选。"""
    settings = {}
    for name, var in vars(obj).items():
        if name.endswith("_var") and not name.startswith("seg_") \
                and hasattr(var, "get"):
            try:
                settings[name] = var.get()
            except Exception:
                pass
    settings["target_vars"] = {
        code: bool(var.get())
        for code, var in getattr(obj, "target_vars", {}).items()}
    return settings


def apply_settings(obj, settings: dict) -> None:
    for name, value in (settings or {}).items():
        if name == "target_vars":
            for code, on in (value or {}).items():
                var = getattr(obj, "target_vars", {}).get(code)
                if var is not None:
                    var.set(bool(on))
            continue
        var = getattr(obj, name, None)
        if var is not None and hasattr(var, "set"):
            try:
                var.set(value)
            except Exception:
                pass
