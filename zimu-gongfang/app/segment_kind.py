from __future__ import annotations

"""唱词 / 语音 / 待确认 / 背景 分类。

依据音高轨迹稳定性 + 能量 + 人声活动（VAD）：
- 唱词：有声帧多、音高持续稳定（长持续音）、停顿少；
- 语音：音高逐帧跳变大、短促音节、停顿多；
- 背景：几乎测不到人声音高（背景音乐/环境声/音效），不进字幕；
- 待确认：证据不足或两边接近，不强行归类，明确标注。

分类是声学特征近似，不是声纹诊断；伴奏很强时置信度会下降，
低置信一律标「待确认」，不把唱词和语音混为一谈。
"""
import math
import statistics
import subprocess
from pathlib import Path
from typing import Callable

from .media import find_tool
from .models import (CATEGORIES, CATEGORY_LABELS, CATEGORY_TO_KIND,
                     KIND_TO_CATEGORY, Segment, normalize_category)

LogFn = Callable[[str], None]

KIND_LABELS = {"lyric": "唱词", "speech": "语音",
               "uncertain": "待确认", "background": "背景"}
__all__ = ["CATEGORIES", "CATEGORY_LABELS", "CATEGORY_TO_KIND",
           "KIND_TO_CATEGORY", "KIND_LABELS", "classify_features",
           "classify_segments", "classify_audio_segments",
           "classify_source_segments", "fuse_evidence",
           "frame_features", "segment_features"]
RATE = 16000
HOP = 0.1            # 帧步长秒
WINDOW = 2048        # YIN 窗（16kHz 约 128ms）


def frame_features(audio, sample_rate: int = RATE,
                   hop: float = HOP) -> list[tuple[float, float, float]]:
    """逐帧 (MIDI音高, YIN置信度, RMS)，无声帧音高为 0。"""
    import numpy as np

    from .autotune import _yin_pitch_conf

    data = np.asarray(audio, dtype=np.float32)
    step = max(1, int(hop * sample_rate))
    frames = []
    for start in range(0, max(0, len(data) - WINDOW + 1), step):
        frame = data[start:start + WINDOW]
        hz, conf = _yin_pitch_conf(frame, sample_rate)
        midi = 69 + 12 * math.log2(hz / 440) if hz > 0 else 0.0
        rms = float(np.sqrt(np.mean(frame.astype(np.float64) ** 2)))
        frames.append((midi, conf, rms))
    return frames


def segment_features(frames, start: float, end: float,
                     hop: float = HOP) -> dict:
    """一段字幕时间范围内的分类特征。"""
    lo = max(0, int(start / hop))
    hi = min(len(frames), max(lo + 1, int(math.ceil(end / hop))))
    rows = frames[lo:hi]
    if not rows:
        return {"frames": 0, "voiced_ratio": 0.0, "conf": 0.0,
                "sustained": 0.0, "jitter": 0.0, "silence": 1.0,
                "active": 0.0, "run_seconds": 0.0, "pitch_range": 0.0}
    voiced = [(m, c) for m, c, _r in rows if m and c >= 0.6]
    diffs = [abs(rows[i][0] - rows[i - 1][0])
             for i in range(1, len(rows))
             if rows[i][0] and rows[i - 1][0]
             and rows[i][1] >= 0.6 and rows[i - 1][1] >= 0.6]
    # 最长持续音（相邻帧差<0.7 半音的连续有声帧）
    run = best = 0
    for i, (midi, conf, _r) in enumerate(rows):
        if midi and conf >= 0.6 and (
                run == 0 or abs(midi - rows[i - 1][0]) < 0.7):
            run += 1
        elif midi and conf >= 0.6:
            run = 1
        else:
            run = 0
        best = max(best, run)
    midis = sorted(m for m, _c in voiced)
    pitch_range = 0.0
    if len(midis) >= 4:
        pitch_range = (midis[int(len(midis) * 0.9)]
                       - midis[int(len(midis) * 0.1)])
    return {
        "frames": len(rows),
        "voiced_ratio": len(voiced) / len(rows),
        "conf": statistics.fmean(c for _m, c, _r in rows),
        "sustained": (sum(1 for d in diffs if d < 0.7) / len(diffs)
                      if diffs else 0.0),
        "jitter": statistics.median(diffs) if diffs else 0.0,
        "silence": sum(1 for _m, _c, r in rows if r < 0.01) / len(rows),
        "active": sum(1 for _m, _c, r in rows if r >= 0.01) / len(rows),
        "run_seconds": best * hop,
        "pitch_range": pitch_range,
    }


def classify_features(feat: dict, duration: float) -> tuple[str, float]:
    """特征 -> (kind, 置信度0~1)。证据不足标待确认，不强行归类。"""
    if feat["frames"] == 0 or feat["active"] < 0.15:
        return "background", 0.9
    # 背景：有能量但测不到人声音高（伴奏/环境声/音效）
    if feat["voiced_ratio"] < 0.25 and feat["conf"] < 0.55:
        return "background", min(0.95, 0.65 + (0.25 - feat["voiced_ratio"]))
    lyric = (feat["sustained"] * 2.2
             + min(feat["run_seconds"] / 1.2, 1.0) * 1.2
             + feat["voiced_ratio"] * 0.8
             + (1 - feat["silence"]) * 0.4
             - min(feat["jitter"], 3.0) * 0.35)
    speech = (min(feat["jitter"] / 2.0, 1.5) * 1.6
              + (1 - feat["sustained"]) * 1.2
              + feat["silence"] * 0.8
              + feat["voiced_ratio"] * 0.4)
    if duration < 0.6:
        # 太短的段证据不足，除非音高极稳
        if feat["sustained"] >= 0.8 and feat["voiced_ratio"] >= 0.8:
            return "lyric", 0.6
        return "uncertain", 0.4
    margin = lyric - speech
    confidence = min(0.97, 0.55 + abs(margin) * 0.18)
    if abs(margin) < 0.45 or feat["voiced_ratio"] < 0.45:
        return "uncertain", min(confidence, 0.55)
    return ("lyric" if margin > 0 else "speech"), confidence


def classify_features_category(feat: dict,
                               duration: float) -> tuple[str, float]:
    """特征 -> (四分类 DIALOGUE/SINGING/BACKGROUND/UNCERTAIN, 置信度)。"""
    kind, confidence = classify_features(feat, duration)
    return KIND_TO_CATEGORY[kind], confidence


# 对照证据阈值：文本二元组重合率（recognition.text_similarity）
VOCALS_MATCH = 0.45        # 人声轨复核与主识别一致
ACCOMPANIMENT_MATCH = 0.60  # 伴奏轨也识别出同一文本（强嫌疑）


def fuse_evidence(acoustic_kind: str,
                  vocals_similarity: float | None = None,
                  accompaniment_similarity: float | None = None
                  ) -> tuple[str, str]:
    """声学分类 + vocals 复核 + no_vocals 对照 -> (四分类, 原因)。

    核心规则（GPT 方案）：只在伴奏轨出现、人声轨没有的文本
    判 BACKGROUND（背景/唱词嫌疑）；两轨都出现说明分离串音，
    证据打架标 UNCERTAIN 进复核，不自动当对话翻译。
    相似度为 None 表示没做该项对照，不当作不匹配。
    """
    acoustic = normalize_category(acoustic_kind)
    vocals = vocals_similarity
    accomp = accompaniment_similarity
    vocals_hit = vocals is not None and vocals >= VOCALS_MATCH
    accomp_hit = accomp is not None and accomp >= ACCOMPANIMENT_MATCH
    if acoustic == "SINGING":
        return "SINGING", "声学判唱词（音高持续稳定）"
    if acoustic == "BACKGROUND":
        if vocals_hit and not accomp_hit:
            return "UNCERTAIN", "声学判背景但人声轨复核一致，待人工确认"
        return "BACKGROUND", "声学判背景（测不到人声音高）"
    if accomp_hit and vocals is not None and not vocals_hit:
        return "BACKGROUND", "只在伴奏轨出现、人声轨没有，背景/唱词嫌疑"
    if accomp_hit and vocals_hit:
        return "UNCERTAIN", "人声轨与伴奏轨都识别出同一文本，分离串音待确认"
    if acoustic == "DIALOGUE":
        if accomp_hit:  # 没做人声复核、伴奏却有同文
            return "UNCERTAIN", "伴奏轨也有同一文本，背景嫌疑待确认"
        return "DIALOGUE", "声学判人物对话"
    # 声学待确认：ASR 相似度不自动升级（R10 人工复核闸门），
    # 人声轨复核一致也只进复核轨等人工确认，伴奏同文则降背景
    if vocals_hit and not accomp_hit:
        return "UNCERTAIN", "人声轨复核一致，待人工确认（不自动升级）"
    if accomp_hit:
        return "BACKGROUND", "伴奏轨出现同一文本，背景/唱词嫌疑"
    return "UNCERTAIN", "证据不足，待人工确认"


def classify_segments(segments: list[Segment], frames,
                      hop: float = HOP) -> list[Segment]:
    """给每段打四分类 + 置信度标记（原地修改并返回，kind 同步）。
    没有音频帧（解码失败/假文件）时不乱判，原分类原样保留。"""
    if not frames:
        return segments
    for seg in segments:
        feat = segment_features(frames, seg.start, seg.end, hop)
        category, confidence = classify_features_category(
            feat, max(0.0, seg.end - seg.start))
        seg.set_category(category, confidence)
    return segments


def classify_audio_segments(segments: list[Segment], audio,
                            sample_rate: int = RATE) -> list[Segment]:
    return classify_segments(
        segments, frame_features(audio, sample_rate))


def classify_source_segments(source: Path, segments: list[Segment],
                             log: LogFn | None = None) -> list[Segment]:
    """流式解码源音频逐帧分类（长文件不整段载入内存）。"""
    import numpy as np

    from .autotune import _yin_pitch_conf

    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(source),
           "-vn", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"]
    process = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    assert process.stdout is not None
    step = int(HOP * RATE)
    buffer = np.zeros(0, dtype=np.float32)
    frames: list[tuple[float, float, float]] = []
    while True:
        raw = process.stdout.read(step * 4 * 32)
        if raw:
            buffer = np.concatenate(
                [buffer, np.frombuffer(raw, dtype=np.float32)])
        while len(buffer) >= WINDOW:
            frame = buffer[:WINDOW]
            hz, conf = _yin_pitch_conf(frame, RATE)
            midi = 69 + 12 * math.log2(hz / 440) if hz > 0 else 0.0
            rms = float(np.sqrt(np.mean(frame.astype(np.float64) ** 2)))
            frames.append((midi, conf, rms))
            buffer = buffer[step:]
        if not raw:
            break
    process.wait()
    classify_segments(segments, frames)
    if log:
        counts = {c: sum(1 for s in segments if s.category == c)
                  for c in CATEGORIES}
        log("四分类（声学初判）："
            + "，".join(f"{c} {CATEGORY_LABELS[c]} {counts[c]} 段"
                        for c in CATEGORIES)
            + "（背景段不进字幕，待确认段进复核）")
    return segments
