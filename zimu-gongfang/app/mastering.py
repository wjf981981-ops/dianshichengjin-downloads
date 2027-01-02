"""母带阶段：两遍 loudnorm（先测后线性增益）、真峰值限制、响度报告、
单声道兼容检查。对照发行标准：流媒体约 -14 LUFS、发行母带 -9~-11 LUFS，
真峰值 ≤ -1 dBTP（AAC/MP3 编码余量）。"""
from __future__ import annotations

import json
import math
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from .media import find_tool

LogFn = Callable[[str], None]


@dataclass
class LoudnessReport:
    integrated_lufs: float
    true_peak_dbtp: float
    lra: float
    threshold: float
    offset: float = 0.0

    def summary(self) -> str:
        return (f"响度 {self.integrated_lufs:.1f} LUFS，"
                f"真峰值 {self.true_peak_dbtp:.1f} dBTP，"
                f"动态范围 LRA {self.lra:.1f} LU")


def measure_loudness(path: Path) -> LoudnessReport:
    """第一遍：loudnorm 只测不改，解析 JSON 测量值。"""
    cmd = [find_tool("ffmpeg"), "-hide_banner", "-i", str(path),
           "-vn", "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json",
           "-f", "null", "-"]
    proc = subprocess.run(cmd, capture_output=True, text=True,
                          encoding="utf-8", errors="replace")
    match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", proc.stderr, re.S)
    if not match:
        raise RuntimeError(f"响度测量失败：{proc.stderr[-300:]}")
    data = json.loads(match.group(0))
    return LoudnessReport(
        integrated_lufs=float(data["input_i"]),
        true_peak_dbtp=float(data["input_tp"]),
        lra=float(data["input_lra"]),
        threshold=float(data["input_thresh"]),
        offset=float(data.get("target_offset", 0.0)))


def master_filter(measured: LoudnessReport, target_lufs: float,
                  true_peak_db: float = -1.0) -> tuple[str, bool]:
    """第二遍滤镜。增益后真峰值不超限走线性（只改增益，不动动态）；
    超限走 loudnorm 动态模式。loudnorm 输出 192kHz，限制器在其后
    即按过采样真峰值限制，最后降回 48kHz。"""
    gain = target_lufs - measured.integrated_lufs
    linear = measured.true_peak_dbtp + gain <= true_peak_db
    chain = (
        f"loudnorm=I={target_lufs:.1f}:TP={true_peak_db:.1f}:LRA=11"
        f":measured_I={measured.integrated_lufs:.2f}"
        f":measured_TP={measured.true_peak_dbtp:.2f}"
        f":measured_LRA={measured.lra:.2f}"
        f":measured_thresh={measured.threshold:.2f}"
        f":offset={measured.offset:.2f}"
        f":linear={'true' if linear else 'false'}")
    limit = 10 ** (true_peak_db / 20)
    chain += f",alimiter=limit={limit:.4f}:level=false,aresample=48000"
    return chain, linear


def mono_compat(path: Path) -> dict:
    """单声道兼容：左右相关系数、合并单声道电平损失、侧/中能量比。
    相关系数 <0 危险（合并会抵消），0~0.3 偏宽需注意。"""
    import numpy as np
    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(path), "-vn",
           "-ac", "2", "-ar", "48000", "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    data = np.frombuffer(raw, dtype=np.float32)
    if data.size < 4:
        return {"correlation": 1.0, "mono_loss_db": 0.0, "side_mid_db": -60.0,
                "verdict": "单声道素材，无兼容问题"}
    stereo = data[: data.size // 2 * 2].reshape(-1, 2).astype(np.float64)
    left, right = stereo[:, 0], stereo[:, 1]
    denom = math.sqrt(float((left ** 2).mean() * (right ** 2).mean()))
    corr = float((left * right).mean() / denom) if denom > 0 else 1.0
    mid, side = (left + right) / 2, (left - right) / 2
    mid_rms = math.sqrt(float((mid ** 2).mean())) or 1e-12
    side_rms = math.sqrt(float((side ** 2).mean()))
    stereo_rms = math.sqrt(float((stereo ** 2).mean())) or 1e-12
    mono_loss = 20 * math.log10(mid_rms / stereo_rms)
    side_mid = 20 * math.log10((side_rms or 1e-12) / mid_rms)
    if corr < 0:
        verdict = "危险：左右反相，合并单声道会严重抵消"
    elif corr < 0.3:
        verdict = "偏宽：单声道播放会明显变薄"
    elif corr < 0.7:
        verdict = "正常立体声，单声道兼容可接受"
    else:
        verdict = "接近单声道，兼容性好"
    return {"correlation": round(corr, 3),
            "mono_loss_db": round(mono_loss, 2),
            "side_mid_db": round(side_mid, 2),
            "verdict": verdict}


def master_audio(source: Path, output: Path, target_lufs: float,
                 true_peak_db: float, codec: list[str], runner,
                 log: LogFn, progress, duration: float) -> dict:
    """母带一遍：测源 → 两遍 loudnorm+真峰值限制 → 复测成品并报告。"""
    before = measure_loudness(source)
    log(f"母带前：{before.summary()}")
    chain, linear = master_filter(before, target_lufs, true_peak_db)
    log(f"母带目标 {target_lufs:.0f} LUFS / 真峰值 ≤{true_peak_db:.1f} dBTP"
        + ("（线性增益，不动动态）" if linear
           else "（增益会超真峰值，走动态响度处理）"))
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
           "-vn", "-af", chain, *codec, str(output)]
    runner.run_ffmpeg(cmd, duration, log, progress)
    after = measure_loudness(output)
    compat = mono_compat(output)
    log(f"母带后：{after.summary()}；单声道兼容：相关系数 "
        f"{compat['correlation']}，合并损失 {compat['mono_loss_db']} dB，"
        f"{compat['verdict']}")
    return {"before": before, "after": after, "linear": linear,
            "mono_compat": compat}
