from __future__ import annotations

"""识别音频窗与段缓存：抽窗、读 wav、段 JSON 缓存。"""

import json
import subprocess
from pathlib import Path

from .media import find_tool
from .models import Segment

def extract_chunk(source: Path, start: float, length: float,
                   out: Path) -> None:
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-ss", f"{start:.2f}", "-t", f"{length:.2f}", "-i", str(source),
           "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(out)]
    result = subprocess.run(cmd, capture_output=True, text=True,
                            encoding="utf-8", errors="replace")
    if result.returncode != 0 or not out.exists():
        raise RuntimeError(f"抽取音频失败：{result.stderr.strip()[:300]}")


def load_wav_array(path: Path):
    """自己读 wav 成 float32 数组喂识别，绕开 PyAV 与
    faster-whisper 的 metadata_errors 不兼容。"""
    import wave

    import numpy as np
    with wave.open(str(path), "rb") as handle:
        frames = handle.readframes(handle.getnframes())
    return np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0


def read_cache(cache: Path) -> list[Segment] | None:
    if not cache.exists():
        return None
    try:
        rows = json.loads(cache.read_text(encoding="utf-8"))
        if not isinstance(rows, list):
            raise ValueError("缓存结构不对")
        return [Segment.from_dict(r) for r in rows]
    except Exception:
        cache.unlink(missing_ok=True)
        return None


def write_cache(cache: Path, segments: list[Segment]) -> None:
    tmp = cache.with_suffix(".tmp")
    tmp.write_text(json.dumps([s.to_dict() for s in segments],
                              ensure_ascii=False), encoding="utf-8")
    tmp.replace(cache)
