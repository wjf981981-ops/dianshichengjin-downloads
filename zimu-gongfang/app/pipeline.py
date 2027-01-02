from __future__ import annotations

import shutil
import subprocess
import threading
from pathlib import Path
from typing import Callable

from .media import (MediaInfo, build_video_filter, effective_size, find_tool,
                    probe, qsv_available, target_size, unique_path, video_encoder_args)
from .models import LANGUAGES, JobOptions, Segment
from .subtitles import (guess_language, load_subtitle_file, write_ass,
                        write_lrc, write_srt)
from .transcribe import transcribe, work_dir_for
from .translate import translate_segments

LogFn = Callable[[str], None]


class Runner:
    """持有当前 ffmpeg 进程，界面「停止」能真正停掉它。"""

    def __init__(self) -> None:
        self.process: subprocess.Popen | None = None
        self.decoder: subprocess.Popen | None = None
        self.stop_event = threading.Event()

    def stop(self) -> None:
        self.stop_event.set()
        if self.process and self.process.poll() is None:
            self.process.terminate()
        if self.decoder and self.decoder.poll() is None:
            self.decoder.terminate()

    def run_ffmpeg(self, cmd: list[str], duration: float, log: LogFn,
                   progress: Callable[[float], None]) -> None:
        cmd = cmd[:1] + ["-progress", "pipe:1", "-nostats"] + cmd[1:]
        self.process = subprocess.Popen(
            cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
            text=True, encoding="utf-8", errors="replace")
        assert self.process.stdout is not None
        for line in self.process.stdout:
            if line.startswith("out_time_ms=") and duration > 0:
                try:
                    done = int(line.split("=", 1)[1]) / 1_000_000
                    progress(0.75 + 0.24 * min(1.0, done / duration))
                except ValueError:
                    pass
        stderr = self.process.stderr.read() if self.process.stderr else ""
        code = self.process.wait()
        self.process = None
        if self.stop_event.is_set():
            raise RuntimeError("已停止")
        if code != 0:
            raise RuntimeError(f"导出失败：{stderr.strip()[-500:]}")


def _check_disk(options: JobOptions, info: MediaInfo, log: LogFn) -> None:
    free = shutil.disk_usage(options.output_dir).free
    source_size = options.source.stat().st_size
    log(f"源文件 {source_size / 1e9:.2f} GB，输出盘可用 {free / 1e9:.1f} GB")
    est = info.duration * (options.video_bitrate_mbps or 12) * 1e6 / 8
    if options.mode != "srt" and free < max(source_size * 0.6, est):
        raise RuntimeError("输出盘空间可能不够，请换一个空间大的盘再导出")


def _write_subtitle_files(options: JobOptions, segments: list[Segment],
                          source_lang: str, stem: str) -> dict[str, Path]:
    files: dict[str, Path] = {}
    languages = list(dict.fromkeys([source_lang] + options.targets))
    for lang in languages:
        name = f"{stem}.{LANGUAGES.get(lang, lang)}.srt"
        files[lang] = write_srt(
            unique_path(options.output_dir / name), segments, lang,
            source_lang)
        if not options.source.suffix.lower() in {".mp4", ".mkv", ".mov"}:
            write_lrc(unique_path(
                options.output_dir / f"{stem}.{LANGUAGES.get(lang, lang)}.lrc"),
                segments, lang, source_lang)
    return files


def _render_video(options: JobOptions, info: MediaInfo, segments: list[Segment],
                  source_lang: str, srt_files: dict[str, Path], runner: Runner,
                  log: LogFn, progress: Callable[[float], None]) -> Path:
    stem = options.source.stem
    eff_w, eff_h = effective_size(info.width, info.height,
                                  options.crop_ratio, options.rotate)
    out_w, out_h = target_size(eff_w, eff_h, options.resolution)
    ass_path = None
    if options.mode == "burn":
        ass_path = unique_path(options.output_dir / f"{stem}.烧录字幕.ass")
        write_ass(ass_path, segments, options.burn_language, source_lang,
                  out_w, out_h, options.font_size, style=options.style)
    suffix = ".mkv" if options.mode == "soft" else ".mp4"
    tag = options.resolution
    output = unique_path(options.output_dir / f"{stem}_{tag}字幕版{suffix}")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(options.source)]
    soft_langs: list[str] = []
    if options.mode == "soft":
        soft_langs = list(dict.fromkeys([source_lang] + options.targets))
        for lang in soft_langs:
            cmd += ["-i", str(srt_files[lang])]
    vf = build_video_filter(info, options.watermarks, options.resolution,
                            ass_path, options.crop_ratio, options.rotate)
    use_qsv = qsv_available()
    log("使用 Intel 硬件编码" if use_qsv else "使用 CPU 编码（较慢）")
    cmd += ["-vf", vf, "-map", "0:v:0"]
    if info.has_audio:
        cmd += ["-map", "0:a:0"]
    for i in range(len(soft_langs)):
        cmd += ["-map", f"{i + 1}:s:0"]
    cmd += video_encoder_args(use_qsv, options.video_bitrate_mbps)
    if info.has_audio:
        if info.audio_codec == "aac" and suffix == ".mp4":
            cmd += ["-c:a", "copy"]
        else:
            cmd += ["-c:a", "aac", "-b:a", f"{options.audio_bitrate_kbps}k"]
    if soft_langs:
        cmd += ["-c:s", "srt"]
        for i, lang in enumerate(soft_langs):
            cmd += [f"-metadata:s:s:{i}", f"language={lang}",
                    f"-metadata:s:s:{i}", f"title={LANGUAGES.get(lang, lang)}"]
    cmd += ["-movflags", "+faststart", str(output)] if suffix == ".mp4" \
        else [str(output)]
    log(f"开始导出 {out_w}x{out_h} …")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    return output


def _render_song(options: JobOptions, info: MediaInfo, segments: list[Segment],
                 source_lang: str, runner: Runner, log: LogFn,
                 progress: Callable[[float], None]) -> Path:
    stem = options.source.stem
    from .media import RESOLUTIONS
    out_w, out_h = RESOLUTIONS.get(options.resolution, (1920, 1080))
    ass_path = unique_path(options.output_dir / f"{stem}.歌词.ass")
    write_ass(ass_path, segments, options.burn_language, source_lang,
              out_w, out_h, options.font_size + 10, style=options.style)
    output = unique_path(options.output_dir / f"{stem}_歌词视频.mp4")
    from .media import _escape_filter_path
    vf = (f"gradients=s={out_w}x{out_h}:c0=0x0f172a:c1=0x312e81:"
          f"c2=0x831843:c3=0x0f172a:speed=0.002,"
          f"subtitles='{_escape_filter_path(ass_path)}',format=yuv420p")
    use_qsv = qsv_available()
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-f", "lavfi", "-i", vf, "-i", str(options.source),
           "-map", "0:v:0", "-map", "1:a:0",
           *video_encoder_args(use_qsv, options.video_bitrate_mbps),
           "-c:a", "aac", "-b:a", f"{options.audio_bitrate_kbps}k",
           "-t", f"{info.duration:.2f}",
           "-movflags", "+faststart", str(output)]
    log(f"开始导出歌词视频 {out_w}x{out_h} …")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    return output


TEXT_SUB_CODECS = {"subrip", "srt", "ass", "ssa", "mov_text", "webvtt",
                   "text", "tx3g"}


def _existing_segments(options: JobOptions, info: MediaInfo, work_dir: Path,
                       log: LogFn):
    """读已有字幕：外挂字幕文件优先，其次内嵌文字字幕轨。"""
    if options.external_subtitle and options.external_subtitle.exists():
        segments = load_subtitle_file(options.external_subtitle)
        if segments:
            log(f"已读取外挂字幕 {len(segments)} 句")
            return segments
        raise RuntimeError("外挂字幕文件里没读到字幕")
    text_tracks = [(i, c) for i, c in info.subtitle_streams
                   if c in TEXT_SUB_CODECS]
    if text_tracks:
        out = unique_path(work_dir / "内嵌字幕.srt")
        cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i",
               str(options.source), "-map", f"0:{text_tracks[0][0]}",
               "-c:s", "srt", str(out)]
        result = subprocess.run(cmd, capture_output=True, text=True,
                                encoding="utf-8", errors="replace")
        if result.returncode == 0 and out.exists():
            segments = load_subtitle_file(out)
            if segments:
                log(f"已读取视频内嵌字幕 {len(segments)} 句")
                return segments
    if info.subtitle_codecs:
        log("内嵌字幕是图片字幕，读不出文字，改用声音识别")
    return None


def run_job(options: JobOptions, runner: Runner, log: LogFn,
            progress: Callable[[float], None]) -> list[Path]:
    options.output_dir.mkdir(parents=True, exist_ok=True)
    info = probe(options.source)
    has_existing = bool(options.external_subtitle) or any(
        c in TEXT_SUB_CODECS for c in info.subtitle_codecs)
    if not info.has_audio and not (has_existing
                                   and options.subtitle_source != "voice"):
        raise RuntimeError("这个文件没有声音轨，也没有已有字幕，没法加字幕")
    if info.duration <= 0:
        raise RuntimeError("读不到文件时长")
    _check_disk(options, info, log)
    work_dir = work_dir_for(
        options.source, options.output_dir,
        f"{options.model}|{options.source_language}|{options.song_mode}")
    segments = None
    source_lang = options.source_language
    if options.subtitle_source in {"auto", "existing"}:
        segments = _existing_segments(options, info, work_dir, log)
        if segments is None and options.subtitle_source == "existing":
            raise RuntimeError("这个视频没有可读的已有字幕，请选「自动」或「声音识别」")
    if segments:
        if source_lang == "auto":
            source_lang = guess_language(segments)
        log(f"字幕原语言：{source_lang}，开始翻译")
        progress(0.55)
    else:
        log("根据声音识别字幕…")
        segments, source_lang = transcribe(
            options.source, info.duration, work_dir, options.model,
            options.source_language, options.song_mode, log,
            runner.stop_event, progress)
    if not segments:
        raise RuntimeError("没有识别到说话/歌词，请换大一点的模型或确认有声音")
    translate_segments(segments, source_lang, options.targets, work_dir, log,
                       runner.stop_event, progress,
                       online=options.translate_online)
    srt_files = _write_subtitle_files(options, segments, source_lang,
                                      options.source.stem)
    outputs = list(srt_files.values())
    progress(0.75)
    if options.mode == "srt":
        progress(1.0)
        return outputs
    if info.has_video:
        if options.watermark_mode == "ai" and options.watermarks:
            from .ai_watermark import ai_remove_watermark
            cleaned = unique_path(work_dir / f"{options.source.stem}_去水印.mp4")
            ai_remove_watermark(options.source, info, options.watermarks,
                                cleaned, runner, log, progress,
                                preview_time=options.preview_time)
            options = JobOptions(
                **{**options.__dict__, "source": cleaned, "watermarks": []})
            info = probe(cleaned)
        outputs.append(_render_video(options, info, segments, source_lang,
                                     srt_files, runner, log, progress))
    else:
        outputs.append(_render_song(options, info, segments, source_lang,
                                    runner, log, progress))
    progress(1.0)
    return outputs
