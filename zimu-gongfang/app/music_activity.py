from __future__ import annotations
"""音乐活动检测：区分背景音乐 / 环境声 / 音效 / 待确认。

no_vocals 伴奏轨不等于纯 BGM：里面还有环境声和音效。
A2 块必须由逐帧谱特征证据分类；没有帧、帧不覆盖块或块内
没有有效活动时一律标 uncertain（待确认），绝不默认冒充 BGM。
"""
import math
import subprocess
from pathlib import Path

LABELS = {"bgm": "背景音乐", "ambient": "环境声", "sfx": "音效",
          "uncertain": "待确认"}
RATE = 16000
HOP = 0.1
WINDOW = 2048


def _frame_feature(raw, sample_rate: int = RATE) -> dict:
    import numpy as np
    raw = np.asarray(raw, dtype=np.float64)
    if len(raw) < WINDOW:
        raw = np.pad(raw, (0, WINDOW - len(raw)))
    frame = raw[:WINDOW] * np.hanning(WINDOW)
    spec = np.abs(np.fft.rfft(frame)) + 1e-12
    freqs = np.fft.rfftfreq(WINDOW, 1 / sample_rate)
    flat = float(np.exp(np.mean(np.log(spec))) / np.mean(spec))
    centroid = float(np.sum(freqs * spec) / np.sum(spec))
    zcr = float(np.mean(np.abs(np.diff(np.sign(raw[:WINDOW]))) > 0))
    rms = float(np.sqrt(np.mean(raw[:WINDOW] ** 2)))
    peak = float(np.max(np.abs(raw[:WINDOW])))
    return {"rms": rms, "flatness": flat, "centroid": centroid,
            "zcr": zcr, "peak": peak}


def frame_spectral(audio, sample_rate: int = RATE,
                   hop: float = HOP) -> list[dict]:
    """逐帧谱特征：rms/平坦度/质心/过零率。"""
    import numpy as np
    data = np.asarray(audio, dtype=np.float64)
    step = max(1, int(hop * sample_rate))
    return [_frame_feature(data[start:start + WINDOW], sample_rate)
            for start in range(0, max(0, len(data) - WINDOW + 1), step)]


def decode_activity_frames(source: Path, sample_rate: int = RATE,
                           hop: float = HOP) -> list[dict]:
    """流式解码伴奏轨并逐帧算谱特征，供 A2 真生成使用。

    长文件不整段载入内存；解码失败返回空列表，调用方据此把
    A2 块标待确认，而不是凭能量默认背景音乐。
    """
    import numpy as np
    from .media import find_tool
    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(source),
           "-vn", "-ac", "1", "-ar", str(sample_rate), "-f", "f32le", "-"]
    try:
        process = subprocess.Popen(cmd, stdout=subprocess.PIPE,
                                   stderr=subprocess.DEVNULL)
    except Exception:
        return []
    assert process.stdout is not None
    step = max(1, int(hop * sample_rate))
    buffer = np.zeros(0, dtype=np.float32)
    frames: list[dict] = []
    try:
        while True:
            raw = process.stdout.read(step * 4 * 64)
            if raw:
                usable = len(raw) - len(raw) % 4
                if usable:
                    buffer = np.concatenate([
                        buffer,
                        np.frombuffer(raw[:usable], dtype=np.float32)])
            while len(buffer) >= WINDOW:
                frames.append(_frame_feature(buffer[:WINDOW], sample_rate))
                buffer = buffer[step:]
            if not raw:
                break
    finally:
        process.stdout.close()
        process.wait()
    return frames if process.returncode == 0 else []


def classify_activity(frames: list[dict]) -> tuple[str, float]:
    """一段帧特征 -> (bgm/ambient/sfx/uncertain, 置信度)。"""
    if not frames:
        return "uncertain", 0.0
    active = [f for f in frames if f["rms"] >= 0.01]
    if not active:
        return "uncertain", 0.0
    flat = sum(f["flatness"] for f in active) / len(active)
    rms_vals = [f["rms"] for f in active]
    mean_rms = sum(rms_vals) / len(rms_vals)
    crest = max(f["peak"] for f in active) / max(mean_rms, 1e-9)
    bursts = sum(1 for i in range(1, len(frames))
                 if frames[i]["rms"] > 4 * max(frames[i - 1]["rms"], 1e-4)
                 and frames[i]["rms"] >= 0.05)
    duration = len(frames) * HOP
    duty = len(active) / max(1, len(frames))
    if bursts >= 1 and duration <= 2.0 and (crest >= 6 or duty <= 0.4):
        return "sfx", 0.85
    if flat >= 0.35:
        return "ambient", min(0.95, 0.6 + flat)
    if flat <= 0.18:
        return "bgm", min(0.95, 0.75 + (0.18 - flat))
    cents = [f["centroid"] for f in active]
    spread = (max(cents) - min(cents)) / max(sum(cents) / len(cents), 1)
    if spread > 0.8:
        return "bgm", 0.65
    return "ambient", 0.6


def activity_blocks(peaks: dict | None, frames: list[dict] | None = None,
                    threshold: float = 0.03) -> list[dict]:
    """伴奏能量块 + 帧特征活动分类，生成 A2 正式块。

    frames 是唯一分类证据：无帧、帧未覆盖或块内无有效活动均标
    activity=uncertain / classification=UNCERTAIN / text=待确认。
    只有帧证据判 bgm 的块才叫背景音乐。
    """
    from .track_lanes import energy_blocks
    blocks = energy_blocks(peaks, threshold=threshold)
    for block in blocks:
        if frames:
            lo = int(block["start"] / HOP)
            hi = max(lo + 1, int(math.ceil(block["end"] / HOP)))
            kind, conf = classify_activity(frames[lo:hi])
        else:
            kind, conf = "uncertain", 0.0
        block["activity"] = kind
        block["activity_confidence"] = round(conf, 3)
        block["text"] = LABELS[kind]
        block["classification"] = ("UNCERTAIN" if kind == "uncertain"
                                   else "BACKGROUND")
        block["kind"] = "uncertain" if kind == "uncertain" else "background"
        block["track_id"] = "A2"
        block["export_enabled"] = False
    return blocks
