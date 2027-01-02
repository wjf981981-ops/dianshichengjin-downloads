from __future__ import annotations

import subprocess
import sys
from pathlib import Path
from typing import Callable

from .media import find_tool, probe, unique_path

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]

EXTRACT_FORMATS = {
    "MP3": (".mp3", ["-c:a", "libmp3lame", "-b:a", "320k"]),
    "WAV": (".wav", ["-c:a", "pcm_s16le"]),
    "FLAC": (".flac", ["-c:a", "flac"]),
}


def extract_audio(source: Path, output_dir: Path, fmt: str, runner,
                  log: LogFn, progress: ProgressFn) -> Path:
    """把视频里的声音单独分离出来。"""
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音轨")
    suffix, codec = EXTRACT_FORMATS[fmt]
    output = unique_path(output_dir / f"{source.stem}_音频{suffix}")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
           "-vn", *codec, str(output)]
    log(f"正在提取音频（{fmt}）…")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    return output


def add_audio(video: Path, audio: Path, output_dir: Path, mode: str,
              runner, log: LogFn, progress: ProgressFn) -> Path:
    """给视频添加音频：replace 换掉原声，mix 与原声混在一起。画面不重编码。"""
    info = probe(video)
    if not info.has_video:
        raise RuntimeError("先选一个视频文件，再给它添加音频")
    audio_info = probe(audio)
    if not audio_info.has_audio:
        raise RuntimeError("选的音频文件里没有声音")
    output = unique_path(output_dir / f"{video.stem}_加音频.mp4")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-i", str(video), "-i", str(audio)]
    if mode == "mix" and info.has_audio:
        cmd += ["-filter_complex",
                "[0:a][1:a]amix=inputs=2:duration=longest:dropout_transition=0[a]",
                "-map", "0:v:0", "-map", "[a]"]
    else:
        cmd += ["-map", "0:v:0", "-map", "1:a:0"]
    cmd += ["-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", str(output)]
    log("正在给视频添加音频…")
    runner.run_ffmpeg(cmd, max(info.duration, audio_info.duration), log, progress)
    return output


def demucs_installed() -> bool:
    try:
        import demucs  # noqa: F401
        return True
    except ImportError:
        return False


def install_demucs(log: LogFn) -> None:
    """人声分离组件按需安装（体积大，不拖慢字幕功能首次安装）。"""
    log("正在安装人声分离组件（第一次约下载 2GB，请耐心等）…")
    result = subprocess.run(
        [sys.executable, "-m", "pip", "install", "demucs==4.0.1"],
        capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        raise RuntimeError(f"人声分离组件安装失败：{result.stderr.strip()[-400:]}")


def ensure_demucs_runtime(log: LogFn) -> None:
    """Demucs 已装但缺 torchcodec 时 torchaudio 保存人声轨会失败，补装。"""
    if not demucs_installed():
        install_demucs(log)
        return
    # 保存 wav 走自研 demucs_sep，不依赖 torchcodec


def separate_vocals(source: Path, output_dir: Path, four_stems: bool,
                    runner, log: LogFn, progress: ProgressFn) -> list[Path]:
    """分离人声和伴奏（Demucs htdemucs，本地运行）。"""
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音轨")
    ensure_demucs_runtime(log)
    work = output_dir / f"{source.stem}_分离"
    work.mkdir(parents=True, exist_ok=True)
    # 视频文件先抽音频再分离，歌曲直接分离
    if source.suffix.lower() in {".mp4", ".mkv", ".mov", ".webm",
                                  ".avi", ".flv", ".ts", ".m4v"}:
        extracted = work / f"{source.stem}.wav"
        log("视频文件：先抽取音频…")
        runner.run_ffmpeg(
            [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
             "-vn", "-ac", "2", "-ar", "44100", str(extracted)],
            info.duration, log, progress)
        source = extracted
    if source.suffix.lower() != ".wav":
        extracted = work / f"{source.stem}.wav"
        runner.run_ffmpeg(
            [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
             "-vn", "-ac", "2", "-ar", "44100", str(extracted)],
            info.duration, log, progress)
        source = extracted
    from .demucs_sep import demucs_stems, save_stem
    log("正在分离人声和伴奏（CPU 较慢，一首歌约几分钟）…")
    stems = demucs_stems(source, log, runner.stop_event)
    names = ({"drums": "鼓", "bass": "贝斯", "other": "其他乐器",
              "vocals": "人声"} if four_stems else
             {"vocals": "人声", "no_vocals": "伴奏"})
    outputs: list[Path] = []
    for key, label in names.items():
        if key in stems:
            target = unique_path(output_dir / f"{source.stem}_{label}.wav")
            save_stem(target, stems[key])
            outputs.append(target)
    if not outputs:
        raise RuntimeError("分离完成但没找到输出文件")
    progress(1.0)
    return outputs


def _cached_stem(path: Path) -> bool:
    return path.exists() and path.stat().st_size > 1024


def separate_stems_for_asr(source: Path, work_dir: Path, log: LogFn,
                           stop_event=None) -> dict[str, Path]:
    """识别辅助分离：同时产出 vocals 与 no_vocals 两轨并缓存。

    GPT 方案里原声做主识别，人声轨辅助补漏/复核，伴奏轨做对照
    （只在伴奏出现、人声没有的文本判背景/唱词嫌疑），所以两轨
    都要留。返回 {"vocals": 人声轨, "no_vocals": 伴奏轨}。
    Demucs 未装时按需安装；失败由调用方决定是否回退原音。
    """
    work_dir.mkdir(parents=True, exist_ok=True)
    vocals = work_dir / "人声轨.wav"
    accompaniment = work_dir / "伴奏轨.wav"
    if _cached_stem(vocals) and _cached_stem(accompaniment):
        log("已有人声/伴奏双轨分离缓存，直接复用")
        return {"vocals": vocals, "no_vocals": accompaniment}
    ensure_demucs_runtime(log)
    extracted = work_dir / "待分离原音.wav"
    if not _cached_stem(extracted):
        result = subprocess.run(
            [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
             "-vn", "-ac", "2", "-ar", "44100", "-c:a", "pcm_s16le",
             str(extracted)], capture_output=True, text=True,
            encoding="utf-8", errors="replace")
        if result.returncode != 0 or not extracted.exists():
            raise RuntimeError(
                f"抽取待分离音频失败：{result.stderr.strip()[-300:]}")
    from .demucs_sep import demucs_stems, save_stem
    stems = demucs_stems(extracted, log, stop_event)
    if "vocals" not in stems:
        raise RuntimeError("人声分离完成但没找到人声轨")
    if "no_vocals" not in stems:
        raise RuntimeError("人声分离完成但没找到伴奏轨")
    save_stem(vocals, stems["vocals"])
    save_stem(accompaniment, stems["no_vocals"])
    log("人声/伴奏双轨分离完成：原声主识别，人声轨辅助补漏复核，"
        "伴奏轨对照判背景/唱词")
    return {"vocals": vocals, "no_vocals": accompaniment}


def separate_vocals_for_asr(source: Path, work_dir: Path, log: LogFn,
                            stop_event=None) -> Path:
    """旧调用兼容：返回人声轨路径；新分离同时产出伴奏轨缓存。

    旧任务只有人声轨缓存时直接复用不重跑分离（伴奏对照缺失，
    需要双轨的调用方走 separate_stems_for_asr）。
    """
    vocals = work_dir / "人声轨.wav"
    accompaniment = work_dir / "伴奏轨.wav"
    if _cached_stem(vocals) and not _cached_stem(accompaniment):
        log("已有人声轨缓存（旧任务无伴奏轨），直接复用人声轨")
        return vocals
    return separate_stems_for_asr(source, work_dir, log,
                                  stop_event)["vocals"]


AUDIO_FORMATS = {
    "MP3": (".mp3", ["-c:a", "libmp3lame", "-b:a", "320k"]),
    "WAV": (".wav", ["-c:a", "pcm_s16le"]),
    "FLAC": (".flac", ["-c:a", "flac"]),
    "AAC": (".m4a", ["-c:a", "aac", "-b:a", "256k"]),
    "OGG": (".ogg", ["-c:a", "libvorbis", "-q:a", "6"]),
}


def convert_audio(source: Path, output_dir: Path, fmt: str, runner,
                  log: LogFn, progress: ProgressFn) -> Path:
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音")
    suffix, codec = AUDIO_FORMATS[fmt]
    output = output_dir / f"{source.stem}{suffix}"
    if output.resolve() == source.resolve():
        output = output_dir / f"{source.stem}_转换{suffix}"
    output = unique_path(output)
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
           "-vn", *codec, str(output)]
    log(f"正在转换音频为 {fmt}…")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    return output


def trim_speed_audio(source: Path, output_dir: Path, start: float | None,
                     end: float | None, speed: float, runner,
                     log: LogFn, progress: ProgressFn) -> Path:
    """裁剪音频（毫秒级）+ 调整速度，可只用其中一项。"""
    from .video_tools import atempo_chain

    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音")
    if not 0.1 <= speed <= 8:
        raise RuntimeError("速度填 0.1 到 8 之间")
    start = start or 0.0
    if end is not None and end <= start:
        raise RuntimeError("结束时间要比开始时间晚")
    length = (end - start) if end else (info.duration - start)
    output = unique_path(output_dir / f"{source.stem}_裁剪调速.mp3")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-ss", f"{start:.3f}", "-t", f"{length:.3f}", "-i", str(source),
           "-vn"]
    if speed != 1.0:
        cmd += ["-af", atempo_chain(speed)]
    cmd += ["-c:a", "libmp3lame", "-b:a", "320k", str(output)]
    log("正在裁剪/调速音频…")
    runner.run_ffmpeg(cmd, length / speed, log, progress)
    return output


def concat_audios(sources: list[Path], output_dir: Path, runner,
                  log: LogFn, progress: ProgressFn) -> Path:
    if len(sources) < 2:
        raise RuntimeError("至少选两个音频拼接")
    infos = [probe(s) for s in sources]
    if any(not i.has_audio for i in infos):
        raise RuntimeError("选的文件里有没声音的")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error"]
    for source in sources:
        cmd += ["-i", str(source)]
    filters = [f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo[a{i}]"
               for i in range(len(sources))]
    joined = "".join(f"[a{i}]" for i in range(len(sources)))
    filters.append(f"{joined}concat=n={len(sources)}:v=0:a=1[a]")
    output = unique_path(output_dir / "拼接音频.mp3")
    cmd += ["-filter_complex", ";".join(filters), "-map", "[a]",
            "-c:a", "libmp3lame", "-b:a", "320k", str(output)]
    log(f"正在拼接 {len(sources)} 个音频…")
    runner.run_ffmpeg(cmd, sum(i.duration for i in infos), log, progress)
    return output
