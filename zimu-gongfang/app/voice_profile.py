"""量身定制音色画像：先分析干声，再在推荐模板基础上微调修复参数。

指标均为可测近似（频谱能量比），不是医学/声学诊断：
- F0 中位数/音域：复用 autotune 的 YIN 检测
- 明暗：频谱重心 + 4kHz 以上能量比
- 谐波丰富度：频谱平坦度取反（谐波峰越突出越丰富）
- 气声：6-12kHz 非谐波（噪声性）能量占比近似
- 齿音：5-9kHz 能量比 + 逐帧峰值比（齿音是突发高频）
- 浑浊：200-500Hz 能量比；鼻音：800-1200Hz 相对邻带突出度
- 动态范围：逐帧 RMS 分位差；噪声底：安静帧 RMS 分位
映射规则依据修音调研.md 40 组参数与专业共识（高通男 80-100/
女 100-150、浑浊 200-500 切 2-4dB、齿音 5-9k 动态压、
压缩歌唱 2:1-4:1），所有微调有界，不推翻模板。
"""
from __future__ import annotations

import math
import statistics
import subprocess
from dataclasses import dataclass, field, replace
from pathlib import Path

from .audio_repair import RepairParams
from .media import find_tool

RATE = 48000
ANALYZE_SECONDS = 180  # 画像取前 3 分钟，足够代表音色且不拖慢长文件


@dataclass
class VoiceProfile:
    f0_median_hz: float = 0.0
    f0_low_hz: float = 0.0       # 有声帧 F0 10 分位
    f0_high_hz: float = 0.0      # 有声帧 F0 90 分位
    range_semitones: float = 0.0
    centroid_hz: float = 0.0     # 频谱重心，越高越亮
    brightness: float = 0.0      # 4kHz 以上能量占比 0~1
    harmonic_richness: float = 0.0  # 0~1，越高谐波越丰富
    breathiness: float = 0.0     # 0~1 气声近似
    sibilance: float = 0.0       # 5-9kHz 能量占比
    sibilance_peak: float = 0.0  # 逐帧 5-9kHz 占比 95 分位
    mud_ratio: float = 0.0       # 200-500Hz 能量占比
    nasal_ratio: float = 0.0     # 800-1200Hz 相对邻带突出度（倍）
    dynamic_range_db: float = 0.0
    noise_floor_db: float = -90.0
    labels: list[str] = field(default_factory=list)
    # 可信度（第八轮）：疑似伴奏污染时画像只作参考，日志明示
    confidence: float = 1.0          # 0~1
    accompaniment_risk: bool = False
    bass_ratio: float = 0.0          # 50-200Hz 能量占比（伴奏低频）
    voiced_ratio: float = 0.0        # 有声帧占比

    def report(self) -> str:
        return (
            f"音色画像：F0中位 {self.f0_median_hz:.0f}Hz"
            f"（音域 {self.f0_low_hz:.0f}-{self.f0_high_hz:.0f}Hz，"
            f"{self.range_semitones:.0f}半音），"
            f"频谱重心 {self.centroid_hz:.0f}Hz，"
            f"明亮度 {self.brightness:.2f}，"
            f"谐波丰富度 {self.harmonic_richness:.2f}，"
            f"气声 {self.breathiness:.2f}，"
            f"齿音 {self.sibilance:.2f}/峰{self.sibilance_peak:.2f}，"
            f"浑浊 {self.mud_ratio:.2f}，鼻音突出 {self.nasal_ratio:.2f}倍，"
            f"动态 {self.dynamic_range_db:.0f}dB，"
            f"噪声底 {self.noise_floor_db:.0f}dBFS，"
            f"画像可信度 {self.confidence:.0%}"
            + ("（可信度不足：疑似伴奏污染，定制参数仅供参考，"
               "建议用干声重测）" if self.accompaniment_risk else "")
            + (f"；判定：{'、'.join(self.labels)}" if self.labels else ""))


def _band(power, freqs, lo: float, hi: float) -> float:
    import numpy as np
    mask = (freqs >= lo) & (freqs < hi)
    return float(power[mask].sum())


def analyze_voice(source: Path,
                  notes: list[tuple[float, float, float]] | None = None,
                  cache_dir: Path | None = None) -> VoiceProfile:
    """分析干声音色。notes 可传入已检测音高避免重复解码。"""
    import numpy as np
    if notes is None:
        from .autotune import detect_notes
        notes = detect_notes(source, cache_dir=cache_dir)
    voiced = sorted(m for _s, _e, m in notes if m)
    profile = VoiceProfile()
    if voiced:
        def hz(midi: float) -> float:
            return 440 * 2 ** ((midi - 69) / 12)
        n = len(voiced)
        profile.f0_median_hz = hz(statistics.median(voiced))
        profile.f0_low_hz = hz(voiced[int(n * 0.10)])
        profile.f0_high_hz = hz(voiced[min(n - 1, int(n * 0.90))])
        profile.range_semitones = (voiced[min(n - 1, int(n * 0.90))]
                                   - voiced[int(n * 0.10)])

    cmd = [find_tool("ffmpeg"), "-v", "error", "-t",
           str(ANALYZE_SECONDS), "-i", str(source), "-vn", "-ac", "1",
           "-ar", str(RATE), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    samples = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if samples.size < RATE // 2:
        raise RuntimeError("音频太短，没法分析音色")
    frame, hop = 4096, 2048
    window = np.hanning(frame)
    freqs = np.fft.rfftfreq(frame, 1 / RATE)
    rms_db: list[float] = []
    sib_frames: list[float] = []
    power_sum = np.zeros(len(freqs))
    voiced_frames = 0
    for start in range(0, len(samples) - frame, hop):
        chunk = samples[start:start + frame]
        rms = float(np.sqrt((chunk ** 2).mean()))
        rms_db.append(20 * math.log10(rms + 1e-9))
        power = np.abs(np.fft.rfft(chunk * window)) ** 2
        total = float(power[(freqs >= 50) & (freqs < 16000)].sum())
        if total > 0:
            sib_frames.append(_band(power, freqs, 5000, 9000) / total)
    if not rms_db:
        raise RuntimeError("音频太短，没法分析音色")
    # 有声帧 = RMS 高于噪声底 12dB 以上，只拿它们算频谱，避免静音稀释
    sorted_rms = sorted(rms_db)
    quiet = sorted_rms[int(len(sorted_rms) * 0.05)]
    loud = sorted_rms[int(len(sorted_rms) * 0.90)]
    # 无停顿素材安静帧就是信号本身，测不出底噪：标未知不误触发降噪
    profile.noise_floor_db = quiet if loud - quiet >= 15 else -90.0
    # 动态只算有声帧内部起伏，停顿不算动态
    voiced_rms = sorted(r for r in rms_db if r >= quiet + 12) \
        if loud - quiet >= 15 else sorted_rms
    if voiced_rms:
        profile.dynamic_range_db = max(0.0,
            voiced_rms[int(len(voiced_rms) * 0.95)]
            - voiced_rms[int(len(voiced_rms) * 0.25)])
    threshold = quiet + 12 if loud - quiet >= 15 else loud - 20
    for i, start in enumerate(range(0, len(samples) - frame, hop)):
        if rms_db[i] < threshold:
            continue
        chunk = samples[start:start + frame]
        power_sum += np.abs(np.fft.rfft(chunk * window)) ** 2
        voiced_frames += 1
    if voiced_frames == 0:  # 全程很安静：退回全部帧
        for start in range(0, len(samples) - frame, hop):
            chunk = samples[start:start + frame]
            power_sum += np.abs(np.fft.rfft(chunk * window)) ** 2
    total = _band(power_sum, freqs, 50, 16000) or 1.0
    mask = (freqs >= 50) & (freqs < 16000)
    profile.centroid_hz = float(
        (freqs[mask] * power_sum[mask]).sum() / total)
    profile.brightness = _band(power_sum, freqs, 4000, 16000) / total
    clean = power_sum.copy()
    if profile.f0_median_hz > 0:
        for k in range(1, 9):
            centre = profile.f0_median_hz * k
            clean[(freqs > centre * 0.92) & (freqs < centre * 1.08)] = 0
    profile.mud_ratio = _band(clean, freqs, 200, 500) / total
    profile.sibilance = _band(power_sum, freqs, 5000, 9000) / total
    loud_sib = sorted(v for v, r in zip(sib_frames, rms_db)
                      if r >= threshold) or sorted(sib_frames)
    if loud_sib:
        profile.sibilance_peak = loud_sib[
            min(len(loud_sib) - 1, int(len(loud_sib) * 0.95))]
    neighbours = (_band(clean, freqs, 500, 800)
                  + _band(clean, freqs, 1200, 2000)) / 2
    profile.nasal_ratio = (_band(clean, freqs, 800, 1200)
                           / neighbours if neighbours > 0 else 0.0)
    # 谐波丰富度：100-8000Hz 频谱平坦度（几何/算术均值）取反
    band = power_sum[(freqs >= 100) & (freqs < 8000)] + 1e-12
    flatness = float(np.exp(np.log(band).mean()) / band.mean())
    profile.harmonic_richness = max(0.0, min(1.0, 1.0 - flatness ** 0.08))
    # 气声：6-12kHz 里非谐波峰能量占比近似（谐波峰取局部突出频点）
    hf_mask = (freqs >= 6000) & (freqs < 12000)
    hf = power_sum[hf_mask]
    if hf.size and hf.sum() > 0:
        smooth = np.convolve(hf, np.ones(15) / 15, mode="same")
        peak_energy = float(np.maximum(hf - smooth, 0).sum())
        hf_share = float(hf.sum()) / total
        profile.breathiness = max(0.0, min(1.0,
            (1.0 - peak_energy / float(hf.sum()))
            * min(1.0, hf_share / 0.08)))
    profile.labels = _labels(profile)
    # 可信度：伴奏污染信号——低频伴奏占比高、谐波不突出（宽带乐器/
    # 鼓组）、有声帧占比低（F0 跟不住）。干声谐波峰突出、低频占比低。
    profile.bass_ratio = _band(power_sum, freqs, 50, 200) / total
    profile.voiced_ratio = (len(voiced) / len(notes)) if notes else 0.0
    risk = 0.0
    if profile.bass_ratio > 0.35:
        risk += 0.4
    elif profile.bass_ratio > 0.25:
        risk += 0.2
    if profile.harmonic_richness < 0.35:
        risk += 0.3
    elif profile.harmonic_richness < 0.5:
        risk += 0.15
    if profile.voiced_ratio < 0.4:
        risk += 0.3
    elif profile.voiced_ratio < 0.6:
        risk += 0.15
    profile.confidence = round(max(0.0, 1.0 - risk), 2)
    profile.accompaniment_risk = profile.confidence < 0.6
    if profile.accompaniment_risk:
        profile.labels.append("疑似伴奏污染")
    return profile


def _labels(p: VoiceProfile) -> list[str]:
    labels = []
    if p.f0_median_hz and p.f0_median_hz < 130:
        labels.append("低沉男声区")
    elif p.f0_median_hz > 190:
        labels.append("女声/高音区")
    if p.centroid_hz >= 2200 or p.brightness >= 0.20:
        labels.append("明亮")
    elif p.centroid_hz and p.centroid_hz < 800:
        labels.append("偏暗")
    if p.mud_ratio >= 0.30:
        labels.append("浑浊偏重")
    if p.sibilance_peak >= 0.35 or p.sibilance >= 0.16:
        labels.append("齿音偏重")
    if p.breathiness >= 0.55:
        labels.append("气声明显")
    if p.nasal_ratio >= 1.6:
        labels.append("鼻音突出")
    if p.noise_floor_db > -45:
        labels.append("底噪偏高")
    if p.dynamic_range_db >= 20:
        labels.append("动态大")
    return labels


def _clamp(value: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, value))


def customize_params(profile: VoiceProfile, base: RepairParams,
                     material: str = "歌声"
                     ) -> tuple[RepairParams, list[str]]:
    """在推荐模板基础上按画像有界微调，返回 (参数, 中文依据)。"""
    p = replace(base, eq=list(base.eq))
    reasons: list[str] = []
    eq = p.eq  # [31,62,125,250,500,1k,2k,4k,8k,16k]

    # 高通：贴 F0 下方切隆隆声（调研：男 80-100、女 100-150）
    if profile.f0_median_hz > 0:
        target = int(_clamp(round(profile.f0_median_hz * 0.55), 55, 150))
        if p.highpass:
            target = int(_clamp(target, p.highpass - 30, p.highpass + 30))
        if target != p.highpass:
            reasons.append(f"高通 {p.highpass}→{target}Hz（贴F0下方）")
            p.highpass = target
    # 浑浊 200-500：偏重切、偏薄补温暖（调研切 2-4dB，微调≤2）
    if profile.mud_ratio >= 0.30:
        cut = min(2.0, (profile.mud_ratio - 0.30) * 8)
        eq[3] -= cut
        eq[4] -= cut * 0.6
        reasons.append(f"浑浊{profile.mud_ratio:.2f}偏重，250Hz切{cut:.1f}dB")
    elif 0 < profile.mud_ratio < 0.12:
        eq[3] += 1.0
        reasons.append("低中频偏薄，250Hz补1dB温暖")
    # 鼻音 800-1200 突出：1k 窄切
    if profile.nasal_ratio >= 1.6:
        eq[5] -= 1.5
        reasons.append(f"鼻音突出{profile.nasal_ratio:.1f}倍，1kHz切1.5dB")
    # 明暗：偏暗提临场/空气，太亮压刺耳
    if profile.centroid_hz and profile.centroid_hz < 800:
        eq[7] += 1.5
        eq[8] += 1.0
        eq[9] += 1.0
        reasons.append(f"音色偏暗（重心{profile.centroid_hz:.0f}Hz），"
                       "4k/8k/16k提亮")
    elif profile.centroid_hz >= 2400:
        eq[7] -= 1.0
        eq[8] -= 1.5
        reasons.append(f"音色过亮（重心{profile.centroid_hz:.0f}Hz），"
                       "4k/8k压刺耳")
    # 齿音 5-9k：动态去齿，强度随齿音峰走（专业 de-esser 动态压）
    if profile.sibilance_peak >= 0.35 or profile.sibilance >= 0.16:
        p.deess = True
        p.deess_strength = round(_clamp(
            0.4 + profile.sibilance_peak, 0.5, 0.95), 2)
        reasons.append(f"齿音峰{profile.sibilance_peak:.2f}，"
                       f"动态去齿强度{p.deess_strength:.2f}")
    # 底噪：高则加降噪+噪声门贴噪声底上方（AI降噪实验功能不自动开）
    if profile.noise_floor_db > -45:
        p.denoise = _clamp(p.denoise + 8, 0, 30)
        gate = _clamp(profile.noise_floor_db + 8, -55, -30)
        if not p.gate_threshold or gate > p.gate_threshold:
            p.gate_threshold = gate
        reasons.append(f"噪声底{profile.noise_floor_db:.0f}dBFS偏高，"
                       f"降噪{p.denoise:.0f}+门{gate:.0f}dB")
    elif profile.breathiness >= 0.55:
        # 气声是音色一部分：降噪收手保气息，只轻混响托住
        p.denoise = min(p.denoise, 6.0)
        p.reverb = round(_clamp(p.reverb + 0.03, 0, 0.9), 3)
        reasons.append("气声明显，降噪收手保气息、混响微加")
    # 动态：大则压稳、小则别压扁（歌唱压缩比 2:1-4:1 区间内微调）
    if p.comp_threshold < 0:
        if profile.dynamic_range_db >= 20:
            p.comp_ratio = _clamp(p.comp_ratio + 0.5, 2.0, 4.5)
            p.comp_threshold = _clamp(p.comp_threshold - 2, -28, -8)
            reasons.append(f"动态{profile.dynamic_range_db:.0f}dB大，"
                           f"压缩比{p.comp_ratio:.1f}阈值{p.comp_threshold:.0f}")
        elif 0 < profile.dynamic_range_db < 9:
            p.comp_ratio = _clamp(p.comp_ratio - 0.5, 1.8, 4.5)
            p.comp_threshold = _clamp(p.comp_threshold + 2, -28, -8)
            reasons.append(f"动态{profile.dynamic_range_db:.0f}dB小，"
                           "压缩放轻不压扁")
    # 谐波单薄：低中频补厚度、多段压缩粘合
    if 0 < profile.harmonic_richness < 0.35:
        eq[2] += 1.0
        p.multiband = True
        reasons.append("谐波偏单薄，125Hz补厚度+多段压缩粘合")
    # 混响：暗嗓多一点空间、亮嗓少一点防糊（微调≤0.05）
    if material == "歌声" and p.reverb > 0:
        if profile.centroid_hz and profile.centroid_hz < 800:
            p.reverb = round(_clamp(p.reverb + 0.04, 0, 0.9), 3)
        elif profile.centroid_hz >= 2400:
            p.reverb = round(_clamp(p.reverb - 0.04, 0, 0.9), 3)
    # 响度目标：模板没带时歌声 -14 流媒体、说话 -16
    if not p.loudness_lufs:
        p.loudness_lufs = -14.0 if material == "歌声" else -16.0
        reasons.append(f"响度目标{p.loudness_lufs:.0f}LUFS")
    # 每音完美修复：歌声音准强度拉满（恒定移调保颤音与音色）
    if material == "歌声" and p.autotune_strength < 1.0:
        p.autotune_strength = 1.0
        reasons.append("音准强度1.0每音完美修复")
    p.eq = [round(_clamp(v, -8, 8), 1) for v in eq]
    return p, reasons
