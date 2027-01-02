from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from .audio_repair import available_filters
from .media import find_tool, probe, unique_path

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]


@dataclass
class VoiceEffect:
    pitch_semitones: float = 0.0
    formant: float = 1.0  # rubberband formant 倍率
    ring_mod_hz: float = 0.0  # 环形调制频率
    distortion: float = 0.0  # 0~1
    bandpass: bool = False
    echo: float = 0.0  # 0~1
    autotune_strength: float = 0.0


VOICE_PRESETS: dict[str, VoiceEffect] = {
    "原声": VoiceEffect(),
    "萝莉音": VoiceEffect(pitch_semitones=7, formant=1.25),
    "大叔音": VoiceEffect(pitch_semitones=-5, formant=0.85),
    "女声": VoiceEffect(pitch_semitones=4, formant=1.12),
    "男声": VoiceEffect(pitch_semitones=-3, formant=0.92),
    "机器人": VoiceEffect(ring_mod_hz=60, distortion=0.25),
    "电音": VoiceEffect(autotune_strength=1.0, echo=0.15),
    "怪物音": VoiceEffect(pitch_semitones=-10, formant=0.7, distortion=0.6,
                        echo=0.3),
    "电话音": VoiceEffect(bandpass=True, distortion=0.1),
    "回声洞穴": VoiceEffect(echo=0.85),
}


def build_voice_filter(effect: VoiceEffect, log: LogFn) -> str:
    have = available_filters()
    chain: list[str] = []
    if abs(effect.pitch_semitones) >= 0.05:
        factor = 2 ** (effect.pitch_semitones / 12)
        if not have or "rubberband" in have:
            chain.append(f"rubberband=pitch={factor:.5f}"
                         f":formant={effect.formant:.3f}")
        else:
            log("当前 ffmpeg 没有 rubberband，变声改用备用变调方式")
            chain.append(f"asetrate=48000*{factor:.5f},aresample=48000,"
                         f"atempo={1 / factor:.5f}")
    if effect.bandpass:
        chain.append("highpass=f=300,lowpass=f=3400")
    if effect.ring_mod_hz > 0:
        hz = effect.ring_mod_hz
        chain.append(
            f"aeval='val(0)*sin(2*PI*{hz:.0f}*t)':c=same")
    if effect.distortion > 0:
        bits = max(2, int(12 - effect.distortion * 8))
        chain.append(f"acrusher=bits={bits}:mix={0.4 + effect.distortion * 0.6:.2f}")
    if effect.echo > 0:
        wet = effect.echo
        chain.append(f"aecho=0.8:{0.9 - wet * 0.3:.2f}:"
                     f"120|240|480:{wet * 0.6:.2f}|{wet * 0.45:.2f}|{wet * 0.3:.2f}")
    return ",".join(chain) if chain else "anull"


def voice_change(source: Path, output_dir: Path, preset: str,
                 runner, log: LogFn, progress: ProgressFn) -> Path:
    """文件变声：视频画面拷贝只换声音，音频输出 MP3。"""
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音轨")
    effect = VOICE_PRESETS.get(preset, VOICE_PRESETS["原声"])
    if effect.autotune_strength > 0:
        from .autotune import autotune
        tuned = autotune(source, output_dir, "自动", False,
                         effect.autotune_strength, runner, log, progress)
        if effect.echo <= 0:
            return tuned
        # 电音预设的 echo 必须真正应用：音准修正后再过回声链
        echo_filter = build_voice_filter(
            VoiceEffect(echo=effect.echo), log)
        if info.has_video:
            output = unique_path(output_dir / f"{source.stem}_{preset}版.mp4")
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                   "-i", str(tuned), "-map", "0:v:0", "-map", "0:a:0",
                   "-c:v", "copy", "-af", echo_filter, "-c:a", "aac",
                   "-b:a", "256k", "-movflags", "+faststart", str(output)]
        else:
            output = unique_path(output_dir / f"{source.stem}_{preset}版.mp3")
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                   "-i", str(tuned), "-vn", "-af", echo_filter,
                   "-c:a", "libmp3lame", "-b:a", "320k", str(output)]
        log(f"正在变声（{preset}：音准修正+回声）…")
        runner.run_ffmpeg(cmd, info.duration, log, progress)
        log(f"变声完成：{output.name}")
        return output
    audio_filter = build_voice_filter(effect, log)
    if info.has_video:
        output = unique_path(output_dir / f"{source.stem}_{preset}版.mp4")
        cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
               "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
               "-af", audio_filter, "-c:a", "aac", "-b:a", "256k",
               "-movflags", "+faststart", str(output)]
    else:
        output = unique_path(output_dir / f"{source.stem}_{preset}版.mp3")
        cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
               "-vn", "-af", audio_filter, "-c:a", "libmp3lame",
               "-b:a", "320k", str(output)]
    log(f"正在变声（{preset}）…")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    log(f"变声完成：{output.name}")
    return output
