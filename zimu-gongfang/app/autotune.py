from __future__ import annotations

import math
import subprocess
import tempfile
from pathlib import Path
from typing import Callable

from .audio_repair import available_filters
from .media import find_tool, probe

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]
KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]


def _decode_mono(source: Path, sample_rate: int = 22050):
    import numpy as np
    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(source),
           "-vn", "-ac", "1", "-ar", str(sample_rate), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32), sample_rate


def _pitch_hz(frame, sample_rate: int) -> float:
    """自相关测基频（numpy 实现，不依赖 librosa）。"""
    import numpy as np
    frame = frame - frame.mean()
    if float(np.sqrt((frame ** 2).mean())) < 0.01:
        return 0.0
    corr = np.correlate(frame, frame, mode="full")[len(frame) - 1:]
    min_lag, max_lag = sample_rate // 600, sample_rate // 60
    if max_lag >= len(corr):
        return 0.0
    lag = min_lag + int(np.argmax(corr[min_lag:max_lag]))
    if corr[lag] < 0.3 * corr[0]:
        return 0.0
    return sample_rate / lag


def detect_notes(source: Path, segment: float = 0.12) -> list[tuple[float, float, float]]:
    """返回 [(开始秒, 结束秒, MIDI音高)]，无声段音高为 0。"""
    samples, rate = _decode_mono(source)
    step = int(segment * rate)
    notes = []
    for i in range(0, max(1, len(samples) - step), step):
        hz = _pitch_hz(samples[i:i + step], rate)
        midi = 69 + 12 * math.log2(hz / 440) if hz > 0 else 0.0
        notes.append((i / rate, (i + step) / rate, midi))
    return notes


def snap_midi(midi: float, key: str, minor: bool) -> float:
    scale = MINOR if minor else MAJOR
    root = KEYS.index(key)
    allowed = {(root + step) % 12 for step in scale}
    candidates = [m for m in range(int(midi) - 2, int(midi) + 3)
                  if m % 12 in allowed]
    return float(min(candidates, key=lambda m: abs(m - midi)))


def auto_detect_key(notes: list[tuple[float, float, float]]) -> tuple[str, bool]:
    histogram = [0.0] * 12
    for _s, _e, midi in notes:
        if midi:
            histogram[int(round(midi)) % 12] += 1
    best, best_score = ("C", False), -1.0
    for root in range(12):
        for minor, scale in [(False, MAJOR), (True, MINOR)]:
            score = sum(histogram[(root + step) % 12] for step in scale)
            if score > best_score:
                best, best_score = (KEYS[root], minor), score
    return best


def autotune(source: Path, output_dir: Path, key: str, minor: bool,
             strength: float, runner, log: LogFn,
             progress: ProgressFn) -> Path:
    """逐段音准修正：测音高→拉到调内最近音→分段变调拼接。"""
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音轨")
    notes = detect_notes(source)
    voiced = [n for n in notes if n[2]]
    if not voiced:
        raise RuntimeError("没检测到人声/旋律音高，无法自动修音准")
    if key == "自动":
        key, minor = auto_detect_key(notes)
        log(f"自动检测调式：{key}{'小调' if minor else '大调'}")
    # 合并相邻同修正量段，减少拼接点
    segments: list[list[float]] = []
    for start, end, midi in notes:
        shift = 0.0
        if midi:
            shift = (snap_midi(midi, key, minor) - midi) * strength
            shift = max(-3.0, min(3.0, shift))
        if segments and abs(segments[-1][2] - shift) < 0.08:
            segments[-1][1] = end
        else:
            segments.append([start, end, shift])
    use_rubber = "rubberband" in available_filters()
    if not use_rubber:
        log("当前 ffmpeg 没有 rubberband，音准修正改用备用变调方式")
    filters = [f"[0:a]asplit={len(segments)}"
               + "".join(f"[a{i}]" for i in range(len(segments)))]
    for i, (start, end, shift) in enumerate(segments):
        factor = 2 ** (shift / 12)
        if abs(shift) < 0.03:
            pitch = "anull"
        elif use_rubber:
            pitch = f"rubberband=pitch={factor:.5f}"
        else:
            pitch = (f"asetrate=48000*{factor:.5f},aresample=48000,"
                     f"atempo={1 / factor:.5f}")
        filters.append(
            f"[a{i}]atrim=start={start:.3f}:end={end:.3f},"
            f"asetpts=PTS-STARTPTS,aresample=48000,{pitch}[s{i}]")
    if len(segments) == 1:
        filters.append("[s0]anull[a]")
    else:
        joined = "".join(f"[s{i}]" for i in range(len(segments)))
        filters.append(f"{joined}concat=n={len(segments)}:v=0:a=1[a]")
    if info.has_video:
        output = output_dir / f"{source.stem}_音准修正版.mp4"
        cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
               "-filter_complex", ";".join(filters), "-map", "0:v:0",
               "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
               "-movflags", "+faststart", str(output)]
    else:
        output = output_dir / f"{source.stem}_音准修正版.wav"
        cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
               "-filter_complex", ";".join(filters), "-map", "[a]",
               "-c:a", "pcm_s16le", str(output)]
    log(f"正在自动修音准（{key}{'小调' if minor else '大调'}，"
        f"强度 {strength:.0%}）…")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    log(f"音准修正完成：{output.name}")
    return output
