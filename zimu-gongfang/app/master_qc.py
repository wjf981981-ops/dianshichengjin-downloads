"""母带 QC 硬门（第七轮，GPT 第六轮 NO-GO 整改）。

对最终编码文件（WAV/FLAC/MP3/视频 AAC）逐项复测：响度、真峰值、
削波、DC 偏移、静音段、单声道兼容。任一不达所选规格标记
FAIL/REVIEW，日志与返回值明示，不合格不显示合格完成。
统计走流式分块解码，长文件内存有界；解码/测量失败即 FAIL，不放行。"""
from __future__ import annotations

import math
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

from .mastering import (LoudnessReport, audio_stream_detail,
                        audio_stream_info, measure_loudness, mono_compat,
                        stream_stereo)

LogFn = Callable[[str], None]
PASS, REVIEW, FAIL = "PASS", "REVIEW", "FAIL"
_RANK = {PASS: 0, REVIEW: 1, FAIL: 2}
_CLIP_LEVEL = 0.999          # |采样| 达到即算削波
_SILENCE_LEVEL = 10 ** (-60 / 20)  # -60dBFS 以下算静音帧


@dataclass
class QCSpec:
    """所选交付规格。target_lufs=None 表示没设响度规格（只能 REVIEW）。"""
    target_lufs: float | None = -14.0
    lufs_tolerance: float = 1.0
    true_peak_max_db: float = -1.0
    dc_review: float = 0.001     # |DC| 超过进 REVIEW
    dc_fail: float = 0.01        # |DC| 超过 FAIL
    edge_silence_review_s: float = 2.0    # 头/尾静音超过进 REVIEW
    inner_silence_review_s: float = 5.0   # 中段最长静音超过进 REVIEW
    # 最终交付规格硬门（第八轮）：None=未指定该项，不查；
    # 指定了就查实际文件，不符直接 FAIL，不许 PASS。
    expected_codec: str | None = None       # 如 pcm_s24le/flac/mp3/aac
    expected_bit_depth: int | None = None   # 如 24；有损编码不设
    expected_sample_rate: int | None = None
    expected_channels: int | None = None
    # 单声道兼容（与修音理论手册统一：相关>0.7、合并损失<1dB）
    mono_corr_pass: float = 0.7
    mono_loss_pass_db: float = -1.0         # 合并损失须 > 此值
    mono_loss_fail_db: float = -6.0         # ≤ 此值严重抵消 FAIL


@dataclass
class QCCheck:
    name: str
    status: str
    detail: str


@dataclass
class QCResult:
    path: Path
    status: str = PASS
    checks: list[QCCheck] = field(default_factory=list)
    loudness: LoudnessReport | None = None
    mono_compat: dict | None = None
    stats: dict = field(default_factory=dict)

    @property
    def ok(self) -> bool:
        return self.status == PASS

    def summary(self) -> str:
        lines = [f"母带QC {self.status}（{self.path.name}）"]
        lines += [f"  [{c.status}] {c.name}：{c.detail}" for c in self.checks]
        return "\n".join(lines)


def stream_stats(path: Path) -> dict:
    """流式统计：峰值、削波采样数/最长连续削波、DC 偏移、静音段。"""
    _, sample_rate = audio_stream_info(path)
    sample_rate = sample_rate or 48000
    frames = clip_samples = clip_run = clip_max_run = 0
    silent_frames = lead = trail = inner_run = inner_max = 0
    peak = 0.0
    sum_l = sum_r = 0.0
    seen_sound = False
    for block in stream_stereo(path):
        n = len(block)
        frames += n
        sum_l += float(block[:, 0].sum())
        sum_r += float(block[:, 1].sum())
        peak = max(peak, float(abs(block).max()))
        clipped = abs(block) >= _CLIP_LEVEL
        clip_samples += int(clipped.sum())
        frame_clip = clipped.any(axis=1)
        frame_silent = abs(block).max(axis=1) < _SILENCE_LEVEL
        silent_frames += int(frame_silent.sum())
        # 段边界统计（只遍历段，不逐帧，长文件仍有界）
        def segments(flags):
            import numpy as np
            edges = np.flatnonzero(np.diff(flags.astype(np.int8))) + 1
            bounds = [0, *(int(e) for e in edges), n]
            for a, b in zip(bounds, bounds[1:]):
                yield bool(flags[a]), b - a
        for is_clip, run in segments(frame_clip):
            clip_run = clip_run + run if is_clip else 0
            clip_max_run = max(clip_max_run, clip_run)
        for is_silent, run in segments(frame_silent):
            if is_silent:
                if not seen_sound:
                    lead += run
                inner_run += run
            else:
                if seen_sound:  # 以声音结束的静音段才算中段静音
                    inner_max = max(inner_max, inner_run)
                seen_sound = True
                inner_run = 0
    trail = inner_run if seen_sound else frames
    if not seen_sound:  # 全静音：头尾即全长
        lead = frames
    sr = float(sample_rate)
    return {
        "frames": frames, "sample_rate": sample_rate,
        "duration_s": round(frames / sr, 3),
        "peak_dbfs": round(20 * math.log10(peak), 2) if peak else -120.0,
        "clip_samples": clip_samples,
        "clip_ratio": clip_samples / max(1, frames * 2),
        "clip_max_run": clip_max_run,
        "dc_offset": round(max(abs(sum_l), abs(sum_r)) / max(1, frames), 6),
        "silence_ratio": round(silent_frames / max(1, frames), 4),
        "lead_silence_s": round(lead / sr, 3),
        "trail_silence_s": round(trail / sr, 3),
        "inner_silence_max_s": round(inner_max / sr, 3),
    }


def qc_check(path: Path, spec: QCSpec | None = None,
             log: LogFn | None = None) -> QCResult:
    """对最终文件跑 QC 硬门。任何测量失败记 FAIL，绝不默认放行。"""
    spec = spec or QCSpec()
    result = QCResult(path=Path(path))

    def add(name: str, status: str, detail: str) -> None:
        result.checks.append(QCCheck(name, status, detail))
        if _RANK[status] > _RANK[result.status]:
            result.status = status

    try:
        loud = measure_loudness(result.path)
        result.loudness = loud
    except Exception as exc:
        add("响度/真峰值测量", FAIL, f"测不了：{exc}")
        loud = None
    if loud is not None:
        if spec.target_lufs is None:
            add("响度", REVIEW,
                f"{loud.integrated_lufs:.1f} LUFS，未设响度规格不能判合格")
        else:
            diff = abs(loud.integrated_lufs - spec.target_lufs)
            status = (PASS if diff <= spec.lufs_tolerance
                      else REVIEW if diff <= spec.lufs_tolerance + 1 else FAIL)
            add("响度", status,
                f"{loud.integrated_lufs:.1f} LUFS（目标 "
                f"{spec.target_lufs:.0f}±{spec.lufs_tolerance:.0f}）")
        over = loud.true_peak_dbtp - spec.true_peak_max_db
        add("真峰值", PASS if over <= 0 else REVIEW if over <= 0.3 else FAIL,
            f"{loud.true_peak_dbtp:.1f} dBTP（上限 "
            f"{spec.true_peak_max_db:.1f} dBTP）")
    try:
        stats = stream_stats(result.path)
        result.stats = stats
    except Exception as exc:
        add("削波/DC/静音检测", FAIL, f"测不了：{exc}")
        stats = None
    if stats is not None:
        if stats["clip_samples"] == 0:
            add("削波", PASS, f"无削波，峰值 {stats['peak_dbfs']} dBFS")
        elif stats["clip_ratio"] < 1e-5 and stats["clip_max_run"] < 3:
            add("削波", REVIEW,
                f"零星触顶 {stats['clip_samples']} 个采样，"
                f"最长连续 {stats['clip_max_run']} 帧")
        else:
            add("削波", FAIL,
                f"削波 {stats['clip_samples']} 个采样"
                f"（占比 {stats['clip_ratio']:.2%}，最长连续 "
                f"{stats['clip_max_run']} 帧）")
        dc = stats["dc_offset"]
        add("DC偏移", PASS if dc <= spec.dc_review
            else REVIEW if dc <= spec.dc_fail else FAIL,
            f"|DC|={dc:.5f}（REVIEW>{spec.dc_review}，FAIL>{spec.dc_fail}）")
        if stats["silence_ratio"] >= 0.99:
            add("静音段", FAIL, "几乎全静音，没有有效声音")
        elif (stats["lead_silence_s"] > spec.edge_silence_review_s
              or stats["trail_silence_s"] > spec.edge_silence_review_s
              or stats["inner_silence_max_s"]
              > spec.inner_silence_review_s):
            add("静音段", REVIEW,
                f"头静音 {stats['lead_silence_s']}s、尾静音 "
                f"{stats['trail_silence_s']}s、中段最长 "
                f"{stats['inner_silence_max_s']}s，需人工确认")
        else:
            add("静音段", PASS,
                f"头 {stats['lead_silence_s']}s、尾 "
                f"{stats['trail_silence_s']}s、中段最长 "
                f"{stats['inner_silence_max_s']}s")
    # 最终交付规格硬门：查实际编码/位深/采样率/声道，不符不 PASS
    if any(v is not None for v in (spec.expected_codec,
                                   spec.expected_bit_depth,
                                   spec.expected_sample_rate,
                                   spec.expected_channels)):
        try:
            detail = audio_stream_detail(result.path)
            result.stats["stream"] = detail
            problems = []
            if (spec.expected_codec
                    and detail["codec"] != spec.expected_codec):
                problems.append(f"编码 {detail['codec'] or '未知'}"
                                f"≠规格 {spec.expected_codec}")
            if (spec.expected_bit_depth
                    and detail["bit_depth"] != spec.expected_bit_depth):
                problems.append(f"位深 {detail['bit_depth'] or '未知'}bit"
                                f"≠规格 {spec.expected_bit_depth}bit")
            if (spec.expected_sample_rate
                    and detail["sample_rate"]
                    != spec.expected_sample_rate):
                problems.append(f"采样率 {detail['sample_rate']}Hz"
                                f"≠规格 {spec.expected_sample_rate}Hz")
            if (spec.expected_channels
                    and detail["channels"] != spec.expected_channels):
                problems.append(f"声道 {detail['channels']}"
                                f"≠规格 {spec.expected_channels}")
            actual = (f"{detail['codec']}、{detail['bit_depth'] or '-'}bit、"
                      f"{detail['sample_rate']}Hz、{detail['channels']}声道")
            add("交付规格", FAIL if problems else PASS,
                actual + ("；不符：" + "；".join(problems)
                          if problems else "，与规格一致"))
        except Exception as exc:
            add("交付规格", FAIL, f"规格测不了：{exc}")
    try:
        compat = mono_compat(result.path)
        result.mono_compat = compat
        corr, loss = compat["correlation"], compat["mono_loss_db"]
        if corr < -0.05 or loss <= spec.mono_loss_fail_db:
            mono_status = FAIL      # 反相 / 严重抵消
        elif corr <= spec.mono_corr_pass or loss <= spec.mono_loss_pass_db:
            mono_status = REVIEW    # 偏宽，未达理论手册标准
        else:
            mono_status = PASS      # 相关>0.7 且合并损失<1dB
        add("单声道兼容", mono_status,
            f"相关系数 {corr}（标准>{spec.mono_corr_pass}），"
            f"合并损失 {loss} dB（标准>{spec.mono_loss_pass_db:.0f}），"
            f"{compat['verdict']}")
    except Exception as exc:
        add("单声道兼容", FAIL, f"测不了：{exc}")
    if log:
        for line in result.summary().splitlines():
            log(line)
    return result


def completion_verdict(outputs) -> tuple[str, str]:
    """QC 状态闭环（第八轮）：完成弹窗与日志共用同一判定，界面结果一致。

    返回 (等级, 文案)：等级 PASS/REVIEW/FAIL/NONE（无 QC 的普通任务）。
    PASS 才合格完成；REVIEW 待人工审核；FAIL 不合格、禁止发行交付。
    多个成品取最差等级。"""
    qcs = [getattr(p, "qc", None) for p in outputs]
    qcs = [q for q in qcs if q is not None]
    names = "；".join(str(p) for p in outputs)
    if not qcs:
        return "NONE", f"完成了，文件在输出文件夹里\n{names}"
    worst = max(qcs, key=lambda q: _RANK[q.status]).status
    if worst == PASS:
        return PASS, f"合格完成（母带QC PASS），文件在输出文件夹里\n{names}"
    if worst == REVIEW:
        return REVIEW, (f"已导出，但母带QC为 REVIEW，待人工审核，"
                        f"审核通过前不要发行交付\n{names}")
    return FAIL, (f"已导出，但母带QC为 FAIL，不合格，禁止发行交付，"
                  f"问题见日志QC明细\n{names}")
