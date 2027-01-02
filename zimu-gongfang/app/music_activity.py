from __future__ import annotations
"""音乐活动检测：区分背景音乐 / 环境声 / 音效。

no_vocals 伴奏轨不等于纯 BGM：里面还有环境声和音效。
逐帧算谱平坦度、谱质心、过零率、能量起伏：
- 背景音乐：谐波性强（平坦度低）、能量持续、质心稳定；
- 环境声：宽带噪声（平坦度高）、能量平稳无起伏；
- 音效：突发瞬态（峰值/均值比高、持续短）。
纯函数可测，分类带置信度，拿不准标 ambient 不冒充 BGM。
"""
import math

LABELS = {"bgm": "背景音乐", "ambient": "环境声", "sfx": "音效"}


def frame_spectral(audio, sample_rate: int = 16000,
                   hop: float = 0.1) -> list[dict]:
    """逐帧谱特征：rms/平坦度/质心/过零率。"""
    import numpy as np
    data = np.asarray(audio, dtype=np.float64)
    step = max(1, int(hop * sample_rate))
    win = 2048
    out = []
    for start in range(0, max(0, len(data) - win + 1), step):
        frame = data[start:start + win] * np.hanning(win)
        spec = np.abs(np.fft.rfft(frame)) + 1e-12
        freqs = np.fft.rfftfreq(win, 1 / sample_rate)
        flat = float(np.exp(np.mean(np.log(spec))) / np.mean(spec))
        centroid = float(np.sum(freqs * spec) / np.sum(spec))
        raw = data[start:start + win]
        zcr = float(np.mean(np.abs(np.diff(np.sign(raw))) > 0))
        rms = float(np.sqrt(np.mean(raw ** 2)))
        peak = float(np.max(np.abs(raw))) if len(raw) else 0.0
        out.append({"rms": rms, "flatness": flat,
                    "centroid": centroid, "zcr": zcr, "peak": peak})
    return out


def classify_activity(frames: list[dict]) -> tuple[str, float]:
    """一段帧特征 -> (bgm/ambient/sfx, 置信度)。"""
    active = [f for f in frames if f["rms"] >= 0.01]
    if not active:
        return "ambient", 0.9
    flat = sum(f["flatness"] for f in active) / len(active)
    rms_vals = [f["rms"] for f in active]
    mean_rms = sum(rms_vals) / len(rms_vals)
    crest = max(f["peak"] for f in active) / max(mean_rms, 1e-9)
    # 能量起伏：相邻帧变化大且突发 -> 音效
    bursts = sum(1 for i in range(1, len(frames))
                 if frames[i]["rms"] > 4 * max(frames[i - 1]["rms"], 1e-4)
                 and frames[i]["rms"] >= 0.05)
    duration = len(frames) * 0.1
    duty = len(active) / max(1, len(frames))
    if bursts >= 1 and duration <= 2.0 and (crest >= 6 or duty <= 0.4):
        return "sfx", 0.85
    if flat >= 0.35:
        return "ambient", min(0.95, 0.6 + flat)
    if flat <= 0.18:
        return "bgm", min(0.95, 0.75 + (0.18 - flat))
    # 中间地带看质心稳定性：音乐质心随旋律动，环境声恒定
    cents = [f["centroid"] for f in active]
    spread = (max(cents) - min(cents)) / max(sum(cents) / len(cents), 1)
    if spread > 0.8:
        return "bgm", 0.65
    return "ambient", 0.6


def activity_blocks(peaks: dict | None, frames: list[dict] | None = None,
                    threshold: float = 0.03) -> list[dict]:
    """伴奏能量块 + 活动分类：每块标 activity=bgm/ambient/sfx。

    只有 bgm 块进 A2 背景音乐轨；ambient/sfx 标明类别不冒充 BGM，
    仍以 background 分类留在 A2 供查看，activity 字段区分。
    """
    from .track_lanes import energy_blocks
    blocks = energy_blocks(peaks, threshold=threshold)
    if frames:
        for block in blocks:
            lo = int(block["start"] / 0.1)
            hi = max(lo + 1, int(math.ceil(block["end"] / 0.1)))
            kind, conf = classify_activity(frames[lo:hi])
            block["activity"] = kind
            block["activity_confidence"] = round(conf, 3)
            block["text"] = LABELS[kind]
    else:
        for block in blocks:
            block["activity"] = "bgm"
            block["activity_confidence"] = 0.0
    return blocks
