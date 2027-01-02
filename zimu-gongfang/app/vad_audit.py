from __future__ import annotations

"""全片语音活动（VAD）覆盖审计：哪段有人声活动却没有字幕覆盖。

GPT 方案参数：threshold=0.4、min_speech=150ms、min_silence=400ms、
pad=300ms。优先 Silero VAD（silero-vad 包，其次 faster-whisper 自带的
Silero ONNX vad 模块）；两者都不可用时用能量 VAD 兜底并在日志明说，
能量法在伴奏下会把音乐也算活动，补漏清单只会偏多不会偏少。

纯函数（区间合并/未覆盖审计/能量 VAD）不依赖任何模型，可直接测。
"""

import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Iterable, Sequence

from .media import find_tool

LogFn = Callable[[str], None]
Interval = tuple[float, float]
SAMPLE_RATE = 16000


@dataclass(frozen=True)
class VadParams:
    threshold: float = 0.4
    min_speech_ms: int = 150
    min_silence_ms: int = 400
    speech_pad_ms: int = 300


DEFAULT_PARAMS = VadParams()


def merge_intervals(intervals: Iterable[Interval],
                    max_gap: float = 0.0) -> list[Interval]:
    """合并重叠/相邻（间隔<=max_gap）区间，输入可乱序。"""
    rows = sorted((float(a), float(b)) for a, b in intervals if b > a)
    merged: list[list[float]] = []
    for start, end in rows:
        if merged and start - merged[-1][1] <= max_gap:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return [(a, b) for a, b in merged]


def postprocess_intervals(raw: Iterable[Interval],
                          params: VadParams = DEFAULT_PARAMS,
                          duration: float | None = None) -> list[Interval]:
    """原始活动区间 -> 合并短静音、丢太短活动、两端 pad。

    Silero 库内部已做这套，这里给能量 VAD 和外部原始区间用；
    pad 后再合并一次，避免相邻段 pad 完重叠。
    """
    rows = merge_intervals(raw, max_gap=params.min_silence_ms / 1000.0)
    rows = [(a, b) for a, b in rows
            if (b - a) * 1000 >= params.min_speech_ms]
    pad = params.speech_pad_ms / 1000.0
    padded = [(max(0.0, a - pad),
               min(duration, b + pad) if duration else b + pad)
              for a, b in rows]
    return merge_intervals(padded)


def energy_vad_intervals(audio, sample_rate: int = SAMPLE_RATE,
                         params: VadParams = DEFAULT_PARAMS,
                         frame_ms: int = 30) -> list[Interval]:
    """能量 VAD 兜底：逐帧 RMS 超过自适应门限算活动。

    门限取 max(绝对下限, 全片 RMS 的 threshold 分位附近)：
    threshold=0.4 时约为噪声底与峰值之间的低位，宁可多报活动
    让补识别去核，也不漏掉 BGM 下的人声。
    """
    import numpy as np

    data = np.asarray(audio, dtype=np.float32).reshape(-1)
    frame = max(1, int(sample_rate * frame_ms / 1000))
    usable = len(data) // frame * frame
    if usable < frame:
        return []
    rms = np.sqrt(np.mean(
        data[:usable].reshape(-1, frame).astype(np.float64) ** 2, axis=1))
    if not len(rms) or float(rms.max()) <= 0:
        return []
    floor = float(np.percentile(rms, 20))
    peak = float(np.percentile(rms, 95))
    gate = max(0.008, floor + params.threshold * 0.5 * (peak - floor))
    active = rms > gate
    raw: list[Interval] = []
    start = None
    for idx, on in enumerate(active):
        if on and start is None:
            start = idx
        elif not on and start is not None:
            raw.append((start * frame / sample_rate,
                        idx * frame / sample_rate))
            start = None
    if start is not None:
        raw.append((start * frame / sample_rate,
                    len(active) * frame / sample_rate))
    return postprocess_intervals(raw, params,
                                 duration=len(data) / sample_rate)


_SILERO_MODEL = None


def _silero_package_intervals(audio, params: VadParams):
    """silero-vad 包（需 torch）；不可用抛 ImportError 由调用方降级。"""
    global _SILERO_MODEL
    import torch
    from silero_vad import get_speech_timestamps, load_silero_vad

    if _SILERO_MODEL is None:
        _SILERO_MODEL = load_silero_vad()
    model = _SILERO_MODEL
    kwargs = dict(sampling_rate=SAMPLE_RATE, threshold=params.threshold,
                  min_speech_duration_ms=params.min_speech_ms,
                  min_silence_duration_ms=params.min_silence_ms,
                  speech_pad_ms=params.speech_pad_ms)
    try:
        stamps = get_speech_timestamps(
            torch.from_numpy(audio), model, return_seconds=True, **kwargs)
        return [(float(s["start"]), float(s["end"])) for s in stamps]
    except TypeError:  # 旧版 silero-vad 无 return_seconds，返回采样点
        stamps = get_speech_timestamps(
            torch.from_numpy(audio), model, **kwargs)
        return [(s["start"] / SAMPLE_RATE, s["end"] / SAMPLE_RATE)
                for s in stamps]


def _faster_whisper_intervals(audio, params: VadParams):
    """faster-whisper 自带 Silero ONNX vad；不可用抛 ImportError。"""
    from faster_whisper.vad import VadOptions, get_speech_timestamps

    options = VadOptions(
        threshold=params.threshold,
        min_speech_duration_ms=params.min_speech_ms,
        min_silence_duration_ms=params.min_silence_ms,
        speech_pad_ms=params.speech_pad_ms)
    stamps = get_speech_timestamps(audio, options)
    return [(s["start"] / SAMPLE_RATE, s["end"] / SAMPLE_RATE)
            for s in stamps]


# 引擎顺序：silero-vad 包 -> faster-whisper 自带 Silero -> 能量兜底
_ENGINES = (("silero-vad", _silero_package_intervals),
            ("faster-whisper-silero", _faster_whisper_intervals))


def detect_activity(audio, params: VadParams = DEFAULT_PARAMS,
                    log: LogFn | None = None,
                    engine: str | None = None) -> tuple[list[Interval], str]:
    """一段 16k 单声道音频 -> (活动区间, 实际用的引擎名)。

    engine 可指定强制某引擎（测试/复现用）；指定引擎不可用直接抛错，
    不悄悄换。未指定时逐级降级，降到能量 VAD 时日志明说。
    """
    import numpy as np

    data = np.asarray(audio, dtype=np.float32).reshape(-1)
    errors = []
    for name, fn in _ENGINES:
        if engine and name != engine:
            continue
        try:
            return merge_intervals(fn(data, params)), name
        except Exception as exc:  # 未装/模型加载失败都降级，不中断识别
            if engine:
                raise
            errors.append(f"{name}: {exc.__class__.__name__}")
    if engine and engine != "energy":
        raise RuntimeError(f"未知 VAD 引擎：{engine}")
    if log:
        log("Silero VAD 不可用（" + "；".join(errors)
            + "），改用能量 VAD 兜底审计：伴奏段也可能算活动，"
              "补漏清单偏多，补识别会逐段核")
    return energy_vad_intervals(data, SAMPLE_RATE, params), "energy"


def uncovered_intervals(activity: Sequence[Interval], segments,
                        min_uncovered: float = 0.4) -> list[Interval]:
    """活动区间里没有字幕覆盖的部分（补漏清单）。

    segments 可以是 Segment 列表或 (start, end) 区间列表。
    覆盖按区间相减算：活动段被字幕盖住一半、露出一半，
    露出的那截>=min_uncovered 秒就进清单，不整段误报。
    """
    cover = merge_intervals(
        (float(s[0]), float(s[1])) if isinstance(s, (tuple, list))
        else (float(s.start), float(s.end)) for s in segments)
    gaps: list[Interval] = []
    for start, end in merge_intervals(activity):
        cursor = start
        for cov_start, cov_end in cover:
            if cov_end <= cursor:
                continue
            if cov_start >= end:
                break
            if cov_start > cursor:
                gaps.append((cursor, min(cov_start, end)))
            cursor = max(cursor, cov_end)
            if cursor >= end:
                break
        if cursor < end:
            gaps.append((cursor, end))
    return [(a, b) for a, b in gaps if b - a >= min_uncovered]


def audit_coverage(activity: Sequence[Interval], segments,
                   min_uncovered: float = 0.4) -> dict:
    """审计汇总：活动总时长、已覆盖、未覆盖清单（日志/数据共用）。"""
    merged = merge_intervals(activity)
    gaps = uncovered_intervals(merged, segments, min_uncovered)
    active_seconds = sum(b - a for a, b in merged)
    gap_seconds = sum(b - a for a, b in gaps)
    return {
        "activity": merged,
        "uncovered": gaps,
        "active_seconds": round(active_seconds, 2),
        "uncovered_seconds": round(gap_seconds, 2),
        "coverage_ratio": (round(1 - gap_seconds / active_seconds, 4)
                           if active_seconds else 1.0),
    }


def activity_intervals_source(source: Path, duration: float,
                              log: LogFn,
                              params: VadParams = DEFAULT_PARAMS,
                              block_seconds: float = 600.0,
                              stop_event=None
                              ) -> tuple[list[Interval], str]:
    """全片流式审计：ffmpeg 解码 16k 单声道，分块跑 VAD 再合并。

    长文件不整段载入内存；块边界靠合并相邻区间（间隔<=min_silence）
    接上。返回 (活动区间, 引擎名)。
    """
    import numpy as np

    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(source),
           "-vn", "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "f32le", "-"]
    process = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    assert process.stdout is not None
    block_bytes = int(block_seconds * SAMPLE_RATE) * 4
    intervals: list[Interval] = []
    engine_used = ""
    offset = 0.0
    logged_fallback = False
    try:
        while True:
            if stop_event is not None and stop_event.is_set():
                raise RuntimeError("已停止（进度已保存，下次继续）")
            raw = process.stdout.read(block_bytes)
            if not raw:
                break
            audio = np.frombuffer(raw[:len(raw) // 4 * 4],
                                  dtype=np.float32)
            # 只在第一块报降级，避免每块重复刷日志
            rows, engine_used = detect_activity(
                audio, params, log=None if logged_fallback else log)
            logged_fallback = logged_fallback or engine_used == "energy"
            intervals += [(a + offset, b + offset) for a, b in rows]
            offset += len(audio) / SAMPLE_RATE
    finally:
        if process.stdout:
            process.stdout.close()
        process.wait()
    merged = merge_intervals(
        [(a, min(b, duration) if duration else b) for a, b in intervals],
        max_gap=params.min_silence_ms / 1000.0)
    return merged, engine_used or "energy"
