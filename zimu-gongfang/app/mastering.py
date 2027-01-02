"""母带阶段：两遍 loudnorm（先测后线性增益）、真峰值限制、响度报告、
单声道兼容检查。对照发行标准：流媒体约 -14 LUFS、发行母带 -9~-11 LUFS，
真峰值 ≤ -1 dBTP（AAC/MP3 编码余量）。

第七轮（GPT 第六轮 NO-GO 整改）：mono_compat 改分块流式解码（长文件
内存有界）、查 ffmpeg 返回码失败即抛错；母带支持 44.1/48kHz 采样率
选择与量化抖动。成品 QC 硬门在 master_qc.py，对最终编码文件复测。"""
from __future__ import annotations

import json
import math
import re
import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Iterator

from .media import find_tool

LogFn = Callable[[str], None]
_CHUNK_FRAMES = 1 << 18  # 每块 262144 帧立体声 f32 ≈ 2MB，内存有界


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
    if proc.returncode != 0 or not match:
        raise RuntimeError(
            f"响度测量失败（ffmpeg 返回码 {proc.returncode}）："
            f"{proc.stderr[-300:]}")
    data = json.loads(match.group(0))
    return LoudnessReport(
        integrated_lufs=float(data["input_i"]),
        true_peak_dbtp=float(data["input_tp"]),
        lra=float(data["input_lra"]),
        threshold=float(data["input_thresh"]),
        offset=float(data.get("target_offset", 0.0)))


def audio_stream_info(path: Path) -> tuple[int, int]:
    """(声道数, 采样率)；ffprobe 失败抛错，不猜。"""
    cmd = [find_tool("ffprobe"), "-v", "error", "-select_streams", "a:0",
           "-show_entries", "stream=channels,sample_rate",
           "-of", "json", str(path)]
    proc = subprocess.run(cmd, capture_output=True, text=True,
                          encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"读不了音频流信息：{proc.stderr.strip()[:300]}")
    streams = (json.loads(proc.stdout or "{}").get("streams") or [])
    if not streams:
        raise RuntimeError("这个文件没有声音轨")
    return (int(streams[0].get("channels") or 0),
            int(streams[0].get("sample_rate") or 0))


def audio_stream_detail(path: Path) -> dict:
    """最终交付规格实测：编码/采样率/声道/位深。ffprobe 失败抛错不猜。
    位深优先 bits_per_raw_sample（FLAC 24-bit），其次 bits_per_sample；
    有损编码（MP3/AAC）位深为 None，不冒充。"""
    cmd = [find_tool("ffprobe"), "-v", "error", "-select_streams", "a:0",
           "-show_entries",
           "stream=codec_name,channels,sample_rate,bits_per_sample,"
           "bits_per_raw_sample",
           "-of", "json", str(path)]
    proc = subprocess.run(cmd, capture_output=True, text=True,
                          encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"读不了音频流规格：{proc.stderr.strip()[:300]}")
    streams = (json.loads(proc.stdout or "{}").get("streams") or [])
    if not streams:
        raise RuntimeError("这个文件没有声音轨")
    s = streams[0]
    bits = int(s.get("bits_per_raw_sample") or s.get("bits_per_sample")
               or 0) or None
    return {"codec": s.get("codec_name") or "",
            "channels": int(s.get("channels") or 0),
            "sample_rate": int(s.get("sample_rate") or 0),
            "bit_depth": bits}


def stream_stereo(path: Path) -> Iterator:
    """分块流式解码为立体声 float64 帧块 (n,2)，原生采样率不重采样。
    ffmpeg 返回码非零或无数据时抛 RuntimeError，绝不静默当空音频。"""
    import numpy as np
    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(path), "-vn",
           "-ac", "2", "-f", "f32le", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE)
    assert proc.stdout is not None and proc.stderr is not None
    frames = 0
    leftover = b""
    try:
        while True:
            raw = proc.stdout.read(_CHUNK_FRAMES * 8)
            if not raw:
                break
            raw = leftover + raw
            usable = len(raw) // 8 * 8
            leftover = raw[usable:]
            if usable:
                block = np.frombuffer(raw[:usable], dtype=np.float32)
                frames += block.size // 2
                yield block.reshape(-1, 2).astype(np.float64)
    finally:
        proc.stdout.close()
        err = proc.stderr.read().decode("utf-8", "replace")
        proc.stderr.close()
        proc.wait()
    if proc.returncode != 0:
        raise RuntimeError(
            f"音频解码失败（ffmpeg 返回码 {proc.returncode}）：{err[-300:]}")
    if frames == 0:
        raise RuntimeError("音频解码失败：没有解出任何采样")


def master_filter(measured: LoudnessReport, target_lufs: float,
                  true_peak_db: float = -1.0, sample_rate: int = 48000,
                  dither: bool = False) -> tuple[str, bool]:
    """第二遍滤镜。增益后真峰值不超限走线性（只改增益，不动动态）；
    超限走 loudnorm 动态模式。loudnorm 输出 192kHz，限制器在其后
    即按过采样真峰值限制，最后降回所选采样率；量化到整数 PCM 时
    加三角高通抖动（dither=True），32-bit float 中间母带不抖动。"""
    if sample_rate not in (44100, 48000):
        raise ValueError(f"母带采样率只支持 44100/48000，收到 {sample_rate}")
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
    resample = f"aresample={sample_rate}"
    if dither:
        resample += ":dither_method=triangular_hp"
    chain += f",alimiter=limit={limit:.4f}:level=false,{resample}"
    return chain, linear


def mono_compat(path: Path) -> dict:
    """单声道兼容（流式分块统计，长文件内存有界）：左右相关系数、
    合并单声道电平损失、侧/中能量比。阈值与修音理论手册统一：
    相关系数 >0.7 且合并损失 <1dB 才算兼容好；相关 <0 反相危险，
    合并损失 ≥6dB 严重抵消。解码失败抛 RuntimeError。"""
    channels, _ = audio_stream_info(path)
    n = 0
    sum_l2 = sum_r2 = sum_lr = sum_mid2 = sum_side2 = 0.0
    for block in stream_stereo(path):
        left, right = block[:, 0], block[:, 1]
        mid, side = (left + right) / 2, (left - right) / 2
        n += len(block)
        sum_l2 += float((left ** 2).sum())
        sum_r2 += float((right ** 2).sum())
        sum_lr += float((left * right).sum())
        sum_mid2 += float((mid ** 2).sum())
        sum_side2 += float((side ** 2).sum())
    if channels <= 1:
        return {"correlation": 1.0, "mono_loss_db": 0.0,
                "side_mid_db": -60.0, "verdict": "单声道素材，无兼容问题"}
    denom = math.sqrt(sum_l2 * sum_r2)
    corr = sum_lr / denom if denom > 0 else 1.0
    mid_rms = math.sqrt(sum_mid2 / n) or 1e-12
    side_rms = math.sqrt(sum_side2 / n)
    stereo_rms = math.sqrt((sum_l2 + sum_r2) / (2 * n)) or 1e-12
    mono_loss = 20 * math.log10(mid_rms / stereo_rms)
    side_mid = 20 * math.log10((side_rms or 1e-12) / mid_rms)
    if corr < -0.05:
        verdict = "危险：左右反相，合并单声道会严重抵消"
    elif mono_loss <= -6:
        verdict = "严重抵消：合并单声道电平损失过大"
    elif corr <= 0.7 or mono_loss <= -1:
        verdict = "偏宽：单声道播放会变薄，需人工确认"
    else:
        verdict = "单声道兼容好（相关>0.7、合并损失<1dB）"
    return {"correlation": round(corr, 3),
            "mono_loss_db": round(mono_loss, 2),
            "side_mid_db": round(side_mid, 2),
            "verdict": verdict}


def master_audio(source: Path, output: Path, target_lufs: float,
                 true_peak_db: float, codec: list[str], runner,
                 log: LogFn, progress, duration: float,
                 sample_rate: int = 48000, dither: bool = False) -> dict:
    """母带一遍：测源 → 两遍 loudnorm+真峰值限制 → 复测并报告。
    注意：这里复测的是本步输出；最终交付文件（MP3/AAC 等编码后）
    必须再过 master_qc.qc_check 硬门，不拿中间 PCM 替代。"""
    before = measure_loudness(source)
    log(f"母带前：{before.summary()}")
    chain, linear = master_filter(before, target_lufs, true_peak_db,
                                  sample_rate, dither)
    log(f"母带目标 {target_lufs:.0f} LUFS / 真峰值 ≤{true_peak_db:.1f} dBTP"
        f" / {sample_rate}Hz" + ("（线性增益，不动动态）" if linear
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
