from __future__ import annotations

import json
import re
import subprocess
from dataclasses import asdict, dataclass, field, replace
from pathlib import Path
from typing import Callable

from .media import find_tool, probe, unique_path

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]
EQ_FREQS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]


@dataclass
class RepairParams:
    eq: list[float] = field(default_factory=lambda: [0.0] * 10)
    highpass: int = 0  # Hz, 0=关
    comp_threshold: float = 0.0  # dB, 0=关
    comp_ratio: float = 3.0
    comp_attack: float = 20.0  # ms
    comp_release: float = 250.0  # ms
    gate_threshold: float = 0.0  # dB, 0=关
    limiter_db: float = 0.0  # dB 上限, 0=关
    denoise: float = 0.0  # afftdn nr 0~97, 0=关
    declick: bool = False
    declip: bool = False
    pitch_semitones: float = 0.0
    reverb: float = 0.0  # 0~1
    slap_delay: bool = False
    width: float = 1.0  # 立体声宽度 0~2
    loudness_lufs: float = 0.0  # 0=关, 如 -14
    deess: bool = False  # 动态去齿开关
    deess_strength: float = 0.6  # 去齿强度 0~1（画像定制时按齿音峰调）
    hum_notch: bool = False  # 去嗡嗡声 50Hz 谐波陷波
    spectral_denoise: int = 0  # 频谱降噪档位 0关 1轻 2中 3强
    autotune_strength: float = 0.0  # 模板携带的音准修正强度 0~1
    autotune_speed_ms: float = 50.0  # 修正速度（越小越电音）
    true_peak_db: float = -1.0  # 母带真峰值上限 dBTP
    ai_denoise: bool = False  # RNNoise 实验降噪，默认关（未真人声验证）
    sample_rate: int = 48000  # 母带采样率 44100/48000
    wav_bit_depth: int = 24  # WAV 位深：24 母带交付，16 仅兼容导出
    multiband: bool = False  # 五段多段压缩（母带粘合）

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict) -> "RepairParams":
        known = {k: v for k, v in data.items() if k in cls.__dataclass_fields__}
        params = cls(**known)
        params.eq = (list(params.eq) + [0.0] * 10)[:10]
        return params


def _p(**kw) -> RepairParams:
    return RepairParams(**kw)


TEMPLATES: dict[str, RepairParams] = {
    "人声清晰": _p(highpass=80, eq=[0, 0, -2, -1, 0, 1, 3, 3, 2, 0],
                comp_threshold=-18, comp_ratio=3, limiter_db=-1,
                loudness_lufs=-16),
    "去除噪音": _p(denoise=18, highpass=60, gate_threshold=-45),
    "去除回声": _p(denoise=14, gate_threshold=-38, highpass=80,
                eq=[0, 0, -2, -2, -1, 0, 1, 1, 0, 0]),
    "音量均衡": _p(comp_threshold=-20, comp_ratio=2.5, limiter_db=-1,
                loudness_lufs=-14),
    "老录音修复": _p(declip=True, declick=True, denoise=16, highpass=70,
                  eq=[2, 2, 1, 0, 0, 1, 2, 2, 1, 0], limiter_db=-1,
                  loudness_lufs=-16),
    "播客录音": _p(highpass=75, eq=[0, 0, -2, -1, 0, 1, 2, 2, 1, 0],
                comp_threshold=-16, comp_ratio=3.5, gate_threshold=-48,
                denoise=10, limiter_db=-1, loudness_lufs=-16),
    "直播人声": _p(highpass=85, eq=[0, -1, -2, 0, 1, 2, 3, 3, 2, 1],
                comp_threshold=-14, comp_ratio=4, gate_threshold=-45,
                denoise=12, limiter_db=-1, loudness_lufs=-14),
    "唱歌修音": _p(highpass=70, eq=[1, 1, 0, 0, 1, 1, 2, 2, 2, 1],
                comp_threshold=-16, comp_ratio=3, reverb=0.35, deess=True,
                limiter_db=-1, loudness_lufs=-14),
    "会议录音": _p(highpass=100, eq=[0, 0, -3, -1, 1, 2, 3, 2, 1, 0],
                denoise=20, gate_threshold=-42, comp_threshold=-20,
                comp_ratio=2.5, loudness_lufs=-16),
    "电影感": _p(eq=[3, 3, 2, 0, 0, 0, 1, 2, 3, 3], reverb=0.25, width=1.4,
              comp_threshold=-22, comp_ratio=2, limiter_db=-1,
              loudness_lufs=-16),
    "电话音效": _p(highpass=300, eq=[-12, -12, -6, 0, 3, 3, 2, -6, -12, -12],
                comp_threshold=-18, comp_ratio=4, width=0.0),
    "原声增强": _p(eq=[1, 1, 0, 0, 0, 1, 1, 1, 1, 0], comp_threshold=-22,
                comp_ratio=2, limiter_db=-1, loudness_lufs=-16),
    "抒情男声混音": _p(
        highpass=65, eq=[2, 3, 2, 1, 0, 0, 1, 1, 0, -2],
        comp_threshold=-16, comp_ratio=3.5, comp_attack=15,
        comp_release=220, gate_threshold=-50, denoise=8, reverb=0.45,
        slap_delay=True, width=1.15, deess=True, multiband=True,
        limiter_db=-1, loudness_lufs=-14),
}

PRESET_NAMES = ["人声清晰", "去除噪音", "去除回声", "音量均衡", "老录音修复"]


def templates_dir() -> Path:
    folder = Path(__file__).resolve().parent.parent / "templates"
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def user_templates() -> dict[str, RepairParams]:
    result = {}
    for path in sorted(templates_dir().glob("修音-*.json")):
        try:
            result[path.stem[3:]] = RepairParams.from_dict(
                json.loads(path.read_text(encoding="utf-8")))
        except Exception:
            continue
    return result


def all_templates() -> dict[str, RepairParams]:
    from .template_library import generated_audio_templates
    merged = dict(TEMPLATES)
    merged.update(generated_audio_templates())
    merged.update(user_templates())
    return merged


def safe_name(name: str) -> str:
    """净化用户模板名：防路径穿越（../、绝对路径、分隔符）。"""
    cleaned = re.sub(r'[\\/:*?"<>|\x00-\x1f]', "_", name).strip(" .")
    cleaned = cleaned.replace("..", "_")[:60].strip(" .")
    if not cleaned:
        raise RuntimeError("模板名字不能为空")
    return cleaned


def save_user_template(name: str, params: RepairParams) -> Path:
    path = templates_dir() / f"修音-{safe_name(name)}.json"
    path.write_text(json.dumps(params.to_dict(), ensure_ascii=False, indent=1),
                    encoding="utf-8")
    return path


def delete_user_template(name: str) -> bool:
    path = templates_dir() / f"修音-{safe_name(name)}.json"
    if path.exists():
        path.unlink()
        return True
    return False


_filter_cache: set[str] | None = None


def available_filters() -> set[str]:
    global _filter_cache
    if _filter_cache is None:
        try:
            out = subprocess.run([find_tool("ffmpeg"), "-hide_banner",
                                  "-filters"], capture_output=True, text=True,
                                 encoding="utf-8", errors="replace").stdout
            _filter_cache = {line.split()[1] for line in out.splitlines()
                             if len(line.split()) > 1}
        except Exception:
            _filter_cache = set()
    return _filter_cache


def rnnoise_model() -> Path | None:
    path = Path(__file__).resolve().parent.parent / "models" / "rnnoise-cb.rnnn"
    return path if path.exists() else None


def build_filter(params: RepairParams, log: LogFn,
                 mastering_stage: bool = False) -> str:
    """按参数拼 ffmpeg 音频滤镜链；缺失滤镜跳过并说明。
    mastering_stage=True 时响度/限制交给 mastering 两遍母带，不进链。"""
    have = available_filters()
    chain: list[str] = []

    def add(name: str, expr: str) -> None:
        if have and name not in have:
            log(f"当前 ffmpeg 没有 {name} 滤镜，已跳过这一项")
            return
        chain.append(expr)

    if params.ai_denoise:
        log("AI 降噪（RNNoise 实验功能，未经真人声验证）已启用")
        model = rnnoise_model()
        if model is None:
            log("AI 降噪模型文件不在，已跳过（models/rnnoise-cb.rnnn）")
        else:
            escaped = str(model).replace("\\", "/").replace(":", "\\:")
            add("arnndn", f"arnndn=m='{escaped}':mix=0.9")
    if params.declick:
        add("adeclick", "adeclick")
    if params.declip:
        add("adeclip", "adeclip")
    if params.denoise > 0:
        add("afftdn", f"afftdn=nr={params.denoise:.0f}:nf=-35")
    if params.spectral_denoise > 0:
        nr = {1: 8, 2: 16, 3: 26}.get(params.spectral_denoise, 16)
        add("anlmdn", f"anlmdn=s={nr / 10:.1f}:p=0.002:r=0.006")
        add("afftdn", f"afftdn=nr={nr}:nf=-35")
    if params.hum_notch:
        for freq in (50, 100, 150, 200):
            add("equalizer",
                f"equalizer=f={freq}:width_type=h:width=8:g=-18")
    if params.deess:
        # 动态去齿：只在齿音出现时压，不像静态 EQ 全程削高频
        if not have or "deesser" in have:
            strength = max(0.0, min(1.0, params.deess_strength))
            chain.append(f"deesser=i={strength:.2f}:m=0.6:f=0.5")
        else:
            log("当前 ffmpeg 没有 deesser，改用静态 EQ 近似去齿")
            add("equalizer", "equalizer=f=6500:width_type=o:width=1:g=-5")
            add("equalizer", "equalizer=f=9000:width_type=o:width=1:g=-4")
    if params.highpass > 0:
        add("highpass", f"highpass=f={params.highpass}")
    for freq, gain in zip(EQ_FREQS, params.eq):
        if abs(gain) >= 0.1:
            add("equalizer",
                f"equalizer=f={freq}:width_type=o:width=1:g={gain:.1f}")
    if params.gate_threshold < 0:
        ratio = 10 ** (params.gate_threshold / 20)
        add("agate", f"agate=threshold={ratio:.5f}:ratio=4:attack=5:release=150")
    if params.comp_threshold < 0:
        ratio = 10 ** (params.comp_threshold / 20)
        add("acompressor",
            f"acompressor=threshold={ratio:.5f}:ratio={params.comp_ratio:.1f}"
            f":attack={params.comp_attack:.0f}:release={params.comp_release:.0f}"
            ":makeup=1.5")
    if abs(params.pitch_semitones) >= 0.05:
        factor = 2 ** (params.pitch_semitones / 12)
        if not have or "rubberband" in have:
            chain.append(f"rubberband=pitch={factor:.5f}")
        else:
            log("当前 ffmpeg 没有 rubberband，音高修正改用备用方式")
            chain.append(f"asetrate=48000*{factor:.5f},aresample=48000,"
                         f"atempo={1 / factor:.5f}")
    if params.slap_delay:
        add("aecho", "aecho=0.8:0.55:110:0.22")
    if params.reverb > 0:
        wet = min(0.9, params.reverb)
        add("aecho",
            f"aecho=0.8:{0.9 - wet * 0.4:.2f}:"
            f"43|67|97|131:{wet * 0.5:.2f}|{wet * 0.4:.2f}|"
            f"{wet * 0.3:.2f}|{wet * 0.2:.2f}")
    if abs(params.width - 1.0) > 0.01:
        add("stereotools",
            f"stereotools=mlev=1:slev={max(0.02, params.width):.2f}")
    if params.multiband:
        add("mcompand", "mcompand")  # 五段多段压缩默认曲线，母带粘合
    if params.loudness_lufs < 0 and not mastering_stage:
        add("loudnorm",
            f"loudnorm=I={params.loudness_lufs:.0f}:TP=-1.5:LRA=11"
            ":linear=true,aresample=48000")
    if params.limiter_db < 0 and not mastering_stage:
        limit = 10 ** (params.limiter_db / 20)
        add("alimiter", f"alimiter=limit={limit:.4f}:level=false")
    return ",".join(chain) if chain else "anull"


class RepairOutput(Path):
    """修音成品路径，带母带 QC 结果（.qc: QCResult|None）。
    仍是 Path，旧调用方（播放器打开等）不受影响。"""
    qc = None
    float_master = None  # 保留的 32-bit float 中间母带路径


def _output_codec(audio_fmt: str, params: RepairParams):
    """(后缀, 编码参数, 是否整数 PCM 量化)。WAV 默认 24-bit 母带交付，
    16-bit 仅兼容导出（wav_bit_depth=16 或格式 WAV16）；FLAC 24-bit。"""
    fmt = audio_fmt.upper()
    if fmt in ("WAV", "WAV24", "WAV16"):
        depth = 16 if fmt == "WAV16" else params.wav_bit_depth
        if depth not in (16, 24):
            raise ValueError(f"WAV 位深只支持 16/24，收到 {depth}")
        return ".wav", ["-c:a", f"pcm_s{depth}le"], True
    if fmt == "FLAC":
        return (".flac", ["-c:a", "flac", "-sample_fmt", "s32",
                          "-bits_per_raw_sample", "24"], True)
    return ".mp3", ["-c:a", "libmp3lame", "-b:a", "320k"], False


def _finish(output: Path, params: RepairParams, log: LogFn,
            float_master: Path | None = None, audio_fmt: str = "MP3",
            has_video: bool = False) -> RepairOutput:
    """最终编码文件过 QC 硬门：不合格不显示合格完成，返回值带 .qc。
    交付规格硬门（第八轮）：按所选格式定编码/位深/采样率/声道，
    QC 查实际文件，不符不 PASS。"""
    from .master_qc import QCSpec, qc_check
    fmt = audio_fmt.upper()
    if has_video:
        codec, depth = "aac", None
    elif fmt in ("WAV", "WAV24", "WAV16"):
        depth = 16 if fmt == "WAV16" else params.wav_bit_depth
        codec = f"pcm_s{depth}le"
    elif fmt == "FLAC":
        codec, depth = "flac", 24
    else:
        codec, depth = "mp3", None
    spec = QCSpec(
        target_lufs=params.loudness_lufs if params.loudness_lufs < 0 else None,
        true_peak_max_db=params.true_peak_db,
        expected_codec=codec, expected_bit_depth=depth,
        expected_sample_rate=params.sample_rate, expected_channels=2)
    qc = qc_check(output, spec, log)
    result = RepairOutput(output)
    result.qc = qc
    result.float_master = float_master
    if qc.ok:
        log(f"修音完成（母带QC PASS）：{output.name}")
    else:
        log(f"修音已导出，但母带QC为 {qc.status}，不算合格完成："
            f"{output.name}（问题见上方QC明细）")
    return result


def repair_audio(source: Path, output_dir: Path, params: RepairParams,
                 runner, log: LogFn, progress: ProgressFn,
                 audio_fmt: str = "MP3", preview_seconds: float = 0) -> Path:
    """修音：视频画面拷贝只换音频；纯音频按所选格式输出。
    母带链：混音 → 32-bit float 中间母带（保留）→ 最终编码文件
    → 对最终文件跑 QC 硬门（不拿中间 PCM 替代）。"""
    if params.sample_rate not in (44100, 48000):
        raise ValueError(f"采样率只支持 44100/48000，收到 {params.sample_rate}")
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音轨")
    audio_filter = build_filter(params, log)
    if preview_seconds > 0:
        output = unique_path(output_dir / f"{source.stem}_修音试听.wav")
        cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
               "-t", f"{preview_seconds:.0f}", "-vn", "-af", audio_filter,
               "-c:a", "pcm_s16le", str(output)]
        log("正在生成试听…")
        runner.run_ffmpeg(cmd, preview_seconds, log, progress)
        return output
    suffix, codec, quantize = _output_codec(audio_fmt, params)
    sr = str(params.sample_rate)
    if params.loudness_lufs < 0:
        from .mastering import master_audio
        mix_filter = build_filter(params, log, mastering_stage=True)
        temp = unique_path(output_dir / f".{source.stem}_母带前.wav")
        log("正在修音…")
        runner.run_ffmpeg(
            [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
             "-vn", "-af", mix_filter, "-ac", "2", "-ar", sr,
             "-c:a", "pcm_f32le", str(temp)], info.duration, log, progress)
        try:
            # 32-bit float 中间母带保留交付，不删
            float_master = unique_path(
                output_dir / f"{source.stem}_母带32bit浮点.wav")
            master_audio(temp, float_master, params.loudness_lufs,
                         params.true_peak_db, ["-c:a", "pcm_f32le"],
                         runner, log, progress, info.duration,
                         sample_rate=params.sample_rate, dither=False)
            log(f"32-bit float 中间母带已保留：{float_master.name}")
            if info.has_video:
                output = unique_path(output_dir / f"{source.stem}_修音版.mp4")
                runner.run_ffmpeg(
                    [find_tool("ffmpeg"), "-y", "-v", "error",
                     "-i", str(source), "-i", str(float_master),
                     "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                     "-c:a", "aac", "-b:a", "256k", "-ar", sr,
                     "-movflags", "+faststart", str(output)],
                    info.duration, log, progress)
            else:
                output = unique_path(output_dir / f"{source.stem}_修音版{suffix}")
                # 最终编码：整数 PCM 量化带三角高通抖动
                final_filter = (f"aresample={sr}:dither_method=triangular_hp"
                                if quantize else f"aresample={sr}")
                runner.run_ffmpeg(
                    [find_tool("ffmpeg"), "-y", "-v", "error",
                     "-i", str(float_master), "-vn", "-af", final_filter,
                     *codec, str(output)], info.duration, log, progress)
        finally:
            temp.unlink(missing_ok=True)
        return _finish(output, params, log, float_master,
                       audio_fmt, info.has_video)
    # 非母带：采样率统一，整数 PCM 量化带抖动
    tail = (f",aresample={sr}:dither_method=triangular_hp" if quantize
            else f",aresample={sr}")
    if info.has_video:
        output = unique_path(output_dir / f"{source.stem}_修音版.mp4")
        cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
               "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
               "-af", audio_filter + f",aresample={sr}", "-ac", "2",
               "-c:a", "aac", "-b:a", "256k",
               "-movflags", "+faststart", str(output)]
    else:
        output = unique_path(output_dir / f"{source.stem}_修音版{suffix}")
        cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
               "-vn", "-af", audio_filter + tail, "-ac", "2",
               *codec, str(output)]
    log("正在修音…")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    return _finish(output, params, log, None, audio_fmt,
                   info.has_video)


def preset_params(name: str) -> RepairParams:
    return replace(all_templates().get(name, TEMPLATES["人声清晰"]))


def one_click_repair(source: Path, output_dir: Path, template: str,
                     runner, log: LogFn, progress: ProgressFn,
                     mode: str = "自动", key: str = "自动",
                     minor: bool = False,
                     strength: float | None = None) -> Path:
    """一键修音：先分歌声/说话。说话不修音准；歌声修音准失败明确报错。

    mode: 自动（保守判断+音色画像量身定制）/ 歌声 / 说话
    （手动模式用所选模板原样，覆盖自动定制）。
    """
    from .autotune import autotune, classify_material, detect_notes
    params = preset_params(template)
    material = mode
    if mode == "自动":
        notes = detect_notes(source, cache_dir=output_dir / ".音高缓存")
        material = classify_material(notes)
        log(f"素材判断：{material}"
            + ("，做音准修正" if material == "歌声"
               else "，不做音准修正，只做降噪混音"
               + ("（判断不确定，如是唱歌请手动选「歌声」）"
                  if material == "不确定" else "")))
        try:
            from .template_library import recommend_template
            from .voice_profile import analyze_voice, customize_params
            profile = analyze_voice(source, notes=notes)
            log(profile.report())
            if profile.accompaniment_risk:
                log(f"画像可信度不足（{profile.confidence:.0%}，疑似伴奏"
                    "污染）：量身定制参数仅供参考，建议先分离人声或"
                    "用干声重测")
            recommended = recommend_template(profile.f0_median_hz)
            params, reasons = customize_params(
                profile, preset_params(recommended),
                material if material in ("歌声", "说话") else "说话")
            log(f"量身定制：以推荐模板「{recommended}」为底微调"
                + ("；" + "；".join(reasons) if reasons else "（参数已贴合）"))
        except Exception as exc:  # 画像失败不挡修音，回退所选模板
            log(f"音色画像没做成（{exc}），按所选模板「{template}」修")
    current = source
    if material == "歌声":
        # 模板没带强度时默认 1.0：每个音完美修复，残差归零；
        # 模板带强度（如电音 1.0）按模板走。
        use_strength = (strength if strength is not None
                        else params.autotune_strength or 1.0)
        use_strength = max(0.0, min(1.0, use_strength))
        current = autotune(source, output_dir, key, minor, use_strength,
                           runner, log, progress)  # 失败直接报错
    return repair_audio(current, output_dir, params, runner, log, progress)
