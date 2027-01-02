from __future__ import annotations
import shutil
import subprocess
import threading
from pathlib import Path
from typing import Callable
from .media import (MediaInfo, build_video_filter, effective_size, find_tool,
                    probe, qsv_available, target_size, video_encoder_args)
from .models import LANGUAGES, JobOptions, Segment
from .project_cache import (atomic_publish, deterministic_output_path,
                            discard, project_cache_dir, temp_export_path)
from .subtitles import (guess_language, load_subtitle_file, write_ass,
                        write_lrc, write_srt)
from .backend_log import encoder_backend, log_backend
from .transcribe import transcribe
from .translate import translate_segments
LogFn = Callable[[str], None]
class NoDialogueError(RuntimeError):
    """没有确认对话段：异常携带分轨 outputs，界面照样把
    T1/T2/R1 段上轨显示计数，用户一键全部确认后可再导出。"""
    def __init__(self, message: str, outputs) -> None:
        super().__init__(message)
        self.outputs = outputs
class JobOutputs(list):
    """成品路径列表，附带字幕段供界面填字幕轨（不靠字幕文件回读）。
    segments 只含真正翻译/烧录的段；review_segments 是待确认复核段、
    excluded_segments 是唱词/背景段，供界面分轨展示，不进字幕。
    """
    def __init__(self, iterable=()) -> None:
        super().__init__(iterable)
        self.segments: list[Segment] = []
        self.source_lang: str = ""
        self.review_segments: list[Segment] = []
        self.excluded_segments: list[Segment] = []
        self.cache_dir: Path | None = None
        self.stems: dict = {}   # Demucs 双轨路径，供三轨波形填充
def _partition_segments(segments: list[Segment], scope: str,
                        export_tracks=None
                        ) -> tuple[list[Segment], list[Segment],
                                   list[Segment]]:
    """翻译集合闸门：(确认对话, 待确认复核, 歌词/背景排除)。
    T2 歌词与 R1 待确认彻底不进翻译集合，只在各自轨道独立显示；
    scope、轨道导出开关都不能把它们放进来。人工在复核轨把段
    改判为对话（kind=speech/T1）后，才作为确认对话进入。
    T1 导出开关关闭时确认对话也不导出。
    """
    usable: list[Segment] = []
    review: list[Segment] = []
    excluded: list[Segment] = []
    for seg in segments:
        kind = getattr(seg, "kind", "") or "uncertain"
        if kind == "speech":
            if export_tracks is not None and "T1" not in export_tracks:
                excluded.append(seg)
            else:
                usable.append(seg)
        elif kind in ("lyric", "background"):
            excluded.append(seg)
        else:
            review.append(seg)
    return usable, review, excluded
def _merge_track(base: list[Segment],
                 extra: list[Segment]) -> list[Segment]:
    """合并透传轨与闸门分出的轨，按对象去重、保持顺序。"""
    seen = {id(seg) for seg in base}
    return list(base) + [seg for seg in extra if id(seg) not in seen]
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
                          source_lang: str, stem: str,
                          dest_dir: Path | None = None) -> dict[str, Path]:
    # 文件名确定性、重复导出覆盖同一文件，不生成 (2)(3) 增殖；
    # dest 是输出目录还是项目缓存由调用方决定（默认缓存）
    # T2/R1 只独立显示：字幕文件层再过滤一次，只写确认对话
    segments = [seg for seg in segments if seg.kind == "speech"]
    dest = dest_dir or options.output_dir
    dest.mkdir(parents=True, exist_ok=True)
    files: dict[str, Path] = {}
    languages = list(dict.fromkeys([source_lang] + options.targets))
    for lang in languages:
        name = f"{stem}.{LANGUAGES.get(lang, lang)}.srt"
        files[lang] = write_srt(dest / name, segments, lang, source_lang)
        if options.split_kinds:
            # 合并版之外再分开导出，文件名明确标注，不混淆
            for kind, label in (("speech", "语音"),):
                part = [seg for seg in segments if seg.kind == kind]
                if part:
                    files[f"{lang}-{kind}"] = write_srt(
                        dest / f"{stem}.{LANGUAGES.get(lang, lang)}"
                               f".{label}.srt",
                        part, lang, source_lang)
        if options.source.suffix.lower() not in {".mp4", ".mkv", ".mov"}:
            write_lrc(dest / f"{stem}.{LANGUAGES.get(lang, lang)}.lrc",
                      segments, lang, source_lang)
    return files
def _cache_dir(options: JobOptions, work_dir: Path | None) -> Path:
    """中间产物目录：调用方传的项目缓存，没传就按源文件现算，
    永远不回退到输出目录。"""
    if work_dir is not None:
        work_dir.mkdir(parents=True, exist_ok=True)
        return work_dir
    return project_cache_dir(options.source)
def _final_output(options: JobOptions, stem: str, suffix: str) -> Path:
    """确定性成品路径，并拦住覆盖源文件本身。"""
    final = deterministic_output_path(options.output_dir, stem, suffix)
    try:
        same = final.resolve() == options.source.resolve()
    except OSError:
        same = False
    if same:
        raise RuntimeError("成品名和源文件重名，请换一个输出目录，"
                           "避免覆盖源文件")
    return final
def _run_and_publish(runner: Runner, cmd: list[str], temp: Path,
                     final: Path, duration: float, log: LogFn,
                     progress: Callable[[float], None]) -> Path:
    """ffmpeg 写缓存临时文件，成功后原子发布；失败删临时，
    输出目录不留半成品、已有成品不被破坏。"""
    discard(temp)
    try:
        runner.run_ffmpeg(cmd, duration, log, progress)
        if not temp.exists() or temp.stat().st_size == 0:
            raise RuntimeError("导出失败：没有生成成品文件")
        return atomic_publish(temp, final)
    except BaseException:
        discard(temp)
        raise
def _render_video(options: JobOptions, info: MediaInfo, segments: list[Segment],
                  source_lang: str, srt_files: dict[str, Path], runner: Runner,
                  log: LogFn, progress: Callable[[float], None],
                  work_dir: Path | None = None,
                  output_stem: str | None = None) -> Path:
    stem = output_stem or options.source.stem
    cache = _cache_dir(options, work_dir)
    eff_w, eff_h = effective_size(info.width, info.height,
                                  options.crop_ratio, options.rotate)
    out_w, out_h = target_size(eff_w, eff_h, options.resolution)
    ass_path = None
    if options.mode == "burn":
        # 烧录中间 ASS 只进项目缓存，勾选导出字幕文件也不落输出目录
        ass_path = cache / f"{stem}.烧录字幕.ass"
        write_ass(ass_path, segments, options.burn_language, source_lang,
                  out_w, out_h, options.font_size, style=options.style,
                  split_kinds=options.split_kinds)
    suffix = ".mkv" if options.mode == "soft" else ".mp4"
    final = _final_output(options, stem, suffix)
    temp = temp_export_path(cache, stem, suffix)
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(options.source)]
    soft_langs: list[str] = []
    if options.mode == "soft":
        soft_langs = list(dict.fromkeys([source_lang] + options.targets))
        for lang in soft_langs:
            cmd += ["-i", str(srt_files[lang])]
    vf = build_video_filter(info, options.watermarks, options.resolution,
                            ass_path, options.crop_ratio, options.rotate)
    use_qsv = qsv_available()
    log_backend(log, "导出视频", *encoder_backend(use_qsv))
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
    cmd += ["-movflags", "+faststart", str(temp)] if suffix == ".mp4" \
        else [str(temp)]
    log(f"开始导出 {out_w}x{out_h} …")
    return _run_and_publish(runner, cmd, temp, final, info.duration,
                            log, progress)
def _render_song(options: JobOptions, info: MediaInfo, segments: list[Segment],
                 source_lang: str, runner: Runner, log: LogFn,
                 progress: Callable[[float], None],
                 work_dir: Path | None = None,
                 output_stem: str | None = None) -> Path:
    stem = output_stem or options.source.stem
    cache = _cache_dir(options, work_dir)
    from .media import RESOLUTIONS
    out_w, out_h = RESOLUTIONS.get(options.resolution, (1920, 1080))
    ass_path = cache / f"{stem}.歌词.ass"
    write_ass(ass_path, segments, options.burn_language, source_lang,
              out_w, out_h, options.font_size + 10, style=options.style,
              split_kinds=options.split_kinds)
    final = _final_output(options, stem, ".mp4")
    temp = temp_export_path(cache, stem, ".mp4")
    from .media import _escape_filter_path
    vf = (f"gradients=s={out_w}x{out_h}:c0=0x0f172a:c1=0x312e81:"
          f"c2=0x831843:c3=0x0f172a:speed=0.002,"
          f"subtitles='{_escape_filter_path(ass_path)}',format=yuv420p")
    use_qsv = qsv_available()
    log_backend(log, "导出歌词视频", *encoder_backend(use_qsv))
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-f", "lavfi", "-i", vf, "-i", str(options.source),
           "-map", "0:v:0", "-map", "1:a:0",
           *video_encoder_args(use_qsv, options.video_bitrate_mbps),
           "-c:a", "aac", "-b:a", f"{options.audio_bitrate_kbps}k",
           "-t", f"{info.duration:.2f}",
           "-movflags", "+faststart", str(temp)]
    log(f"开始导出歌词视频 {out_w}x{out_h} …")
    return _run_and_publish(runner, cmd, temp, final, info.duration,
                            log, progress)
TEXT_SUB_CODECS = {"subrip", "srt", "ass", "ssa", "mov_text", "webvtt",
                   "text", "tx3g"}
def subtitle_coverage_mismatch(segments: list[Segment],
                               duration: float) -> bool:
    """已有字幕末句时间不到视频时长 20%，多半是别的视频的字幕串了。"""
    if not segments or duration <= 0:
        return False
    return max(seg.end for seg in segments) < duration * 0.2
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
        # 内嵌字幕抽取只进项目缓存，确定性文件名覆盖，不增殖
        out = work_dir / "内嵌字幕.srt"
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
        discard(out)
    if info.subtitle_codecs:
        log("内嵌字幕是图片字幕，读不出文字，改用声音识别")
    return None
def run_job(options: JobOptions, runner: Runner, log: LogFn,
            progress: Callable[[float], None]) -> JobOutputs:
    """主动导出入口：只有调用这里才在输出目录生成一个确定性成品。
    中间产物全进用户缓存区的项目目录；默认输出目录只落一个
    源名_字幕版.mp4（软字幕 .mkv），字幕文件勾选/只出字幕时才另落。
    """
    options.output_dir.mkdir(parents=True, exist_ok=True)
    info = probe(options.source)
    # 全流清单先报：有没有内嵌字幕轨一眼看清，不靠猜
    for line in getattr(info, "streams", None) and info.stream_summary() or []:
        log(line)
    if info.subtitle_codecs:
        log(f"内嵌字幕轨：{'、'.join(info.subtitle_codecs)}"
            + ("（文字轨可秒抽）"
               if getattr(info, "has_text_subtitle",
                          any(c in TEXT_SUB_CODECS
                              for c in info.subtitle_codecs))
               else "（图片轨读不出文字）"))
    else:
        log("没有内嵌字幕轨")
    has_existing = bool(options.external_subtitle) or any(
        c in TEXT_SUB_CODECS for c in info.subtitle_codecs)
    if not info.has_audio and not (has_existing
                                   and options.subtitle_source != "voice"):
        raise RuntimeError("这个文件没有声音轨，也没有已有字幕，没法加字幕")
    if info.duration <= 0:
        raise RuntimeError("读不到文件时长")
    _check_disk(options, info, log)
    # 项目缓存统一到用户缓存区，不在输出目录/桌面建缓存文件夹
    work_dir = project_cache_dir(
        options.source,
        f"{options.model}|{options.source_language}|{options.song_mode}"
        f"|{options.vocal_separation}|{options.split_kinds}"
        f"|{options.translate_scope}")
    log(f"项目缓存：{work_dir}（中间文件都在这里，不进输出目录）")
    segments = None
    carried_review: list[Segment] = []
    carried_excluded: list[Segment] = []
    from_existing = False
    source_lang = options.source_language
    if getattr(options, "preset_segments", None):
        # 轨道上已确认/编辑的段（含复核一键全部确认）直接用，
        # 不重跑识别把确认结果冲掉
        segments = []
        for row in options.preset_segments:
            seg = Segment(float(row["start"]), float(row["end"]),
                          str(row.get("source") or row.get("text") or ""),
                          translations=dict(row.get("translations") or {}),
                          kind=str(row.get("kind") or "uncertain"))
            segments.append(seg)
        if source_lang == "auto":
            source_lang = guess_language(segments)
        log(f"使用轨道已确认字幕 {len(segments)} 段"
            f"（对话 {sum(1 for x in segments if x.kind == 'speech')} 段）")
    if segments is None and options.subtitle_source in {"auto", "existing"}:
        segments = _existing_segments(options, info, work_dir, log)
        from_existing = segments is not None
        if (segments and options.subtitle_source == "auto"
                and subtitle_coverage_mismatch(segments, info.duration)):
            last_end = max(seg.end for seg in segments)
            log(f"警告：已有字幕只到 {last_end:.1f} 秒，视频长 "
                f"{info.duration:.1f} 秒，字幕和视频对不上，"
                "不用这份字幕，改走声音识别")
            if not info.has_audio:
                raise RuntimeError("已有字幕和视频对不上，视频又没有声音轨，"
                                   "没法改走声音识别")
            segments = None
            from_existing = False
        if segments is None and options.subtitle_source == "auto" \
                and info.has_video:
            # 无外挂/内嵌字幕：先查画面硬字幕（OCR），认出成段
            # 直接翻译，认不出才改走声音识别
            from .hard_subtitle_ocr import probe_hard_subtitles
            segments = probe_hard_subtitles(
                options.source, info, work_dir, log)
            from_existing = segments is not None
        if segments is None and options.subtitle_source == "existing":
            raise RuntimeError("这个视频没有可读的已有字幕，请选「自动」或「声音识别」")
    if segments:
        if source_lang == "auto":
            source_lang = guess_language(segments)
        log(f"已有字幕，跳过识别；原语言 {source_lang}，开始翻译")
        progress(0.55)
    else:
        log("根据声音识别字幕…")
        segments, source_lang = transcribe(
            options.source, info.duration, work_dir, options.model,
            options.source_language, options.song_mode, log,
            runner.stop_event, progress,
            vocal_separation=options.vocal_separation,
            classify_kinds=options.split_kinds,
            dialogue_only=True)
        # transcribe 若已分轨（segments 带属性），原样透传给界面
        carried_review = list(getattr(segments, "review_segments", None)
                              or [])
        carried_excluded = list(getattr(segments, "excluded_segments", None)
                                or [])
        segments = list(segments)
    if not segments and not carried_review and not carried_excluded:
        raise RuntimeError("没有识别到说话/歌词，请换大一点的模型或确认有声音")
    dialogue = True  # R10 只译确认对话
    if (options.split_kinds or dialogue) and info.has_audio and segments \
            and not getattr(options, "preset_segments", None) \
            and not any(seg.kind_confidence > 0 for seg in segments):
        from .segment_kind import classify_source_segments
        vocals = work_dir / "人声分离" / "人声轨.wav"
        if vocals.exists():
            classify_source_segments(vocals, segments, log)
        elif from_existing and dialogue:
            # 已有字幕轨本身就是确认过的字幕，未分类段按人物对话处理；
            # 有人声轨时上面已真分类，唱词仍会被闸门分出去
            for seg in segments:
                if seg.kind == "uncertain" and seg.kind_confidence == 0:
                    seg.kind = "speech"
            log("已有字幕未分类：按人物对话翻译")
        elif dialogue:
            # 无人声轨用原声声学分类：无 BGM 对话不全进待确认，
            # 证据不足的仍进复核轨不自动翻译
            from .segment_kind import classify_source_segments
            classify_source_segments(
                options.source,
                [seg for seg in segments if seg.kind == "uncertain"],
                log)
        else:
            log("没有人声轨：不按背景删对话，全部保留翻译")
    # 闸门：翻译与烧录只用 usable，复核/排除段只分轨展示
    usable, review, excluded = _partition_segments(
        segments, options.translate_scope, options.export_tracks)
    review = _merge_track(carried_review, review)
    excluded = _merge_track(carried_excluded, excluded)
    if review or excluded:
        log(f"分轨：确认段 {len(usable)} 段进字幕，"
            f"待确认 {len(review)} 段进复核轨，"
            f"唱词/背景 {len(excluded)} 段不进字幕")
    log(f"分轨计数：T1对话 {len(usable)} 段、"
        f"T2歌词 {sum(1 for x in excluded if x.kind == 'lyric')} 段、"
        f"R1复核 {len(review)} 段、"
        f"A2背景 {sum(1 for x in excluded if x.kind == 'background')} 段")
    if not usable:
        outputs = JobOutputs([])
        outputs.segments = usable
        outputs.source_lang = source_lang
        outputs.review_segments = review
        outputs.excluded_segments = excluded
        outputs.cache_dir = work_dir
        stem_dir = work_dir / "人声分离"
        outputs.stems = {key: stem_dir / name for key, name in
                         (("vocals", "人声轨.wav"),
                          ("no_vocals", "伴奏轨.wav"))
                         if (stem_dir / name).exists()}
        raise NoDialogueError(
            "没有确认的人物对话段，未自动翻译"
            f"（待确认 {len(review)} 段、唱词/背景 {len(excluded)} 段"
            "已分轨上轨）；在复核列表点「全部确认对话」后再导出",
            outputs)
    translate_segments(usable, source_lang, options.targets, work_dir, log,
                       runner.stop_event, progress,
                       online=options.translate_online,
                       split_kinds=options.split_kinds)
    # 默认只出成品视频：字幕文件只在勾选导出/只出字幕时落输出目录，
    # 否则写项目缓存供软字幕封装，烧录 ASS 同样只进缓存
    want_files = options.export_subtitle_files or options.mode == "srt"
    srt_files = _write_subtitle_files(
        options, usable, source_lang, options.source.stem,
        dest_dir=None if want_files else work_dir)
    outputs = JobOutputs(srt_files.values() if want_files else [])
    outputs.segments = usable
    outputs.source_lang = source_lang
    outputs.review_segments = review
    outputs.excluded_segments = excluded
    outputs.cache_dir = work_dir
    stem_dir = work_dir / "人声分离"
    outputs.stems = {key: stem_dir / name for key, name in
                     (("vocals", "人声轨.wav"), ("no_vocals", "伴奏轨.wav"))
                     if (stem_dir / name).exists()}
    progress(0.75)
    if options.mode == "srt":
        progress(1.0)
        return outputs
    if info.has_video:
        render_options = options
        if options.watermark_mode == "ai" and options.watermarks:
            from .ai_watermark import ai_remove_watermark
            # 去水印中间视频只进项目缓存，确定性文件名覆盖，不增殖
            cleaned = work_dir / f"{options.source.stem}_去水印.mp4"
            discard(cleaned)
            try:
                ai_remove_watermark(options.source, info, options.watermarks,
                                    cleaned, runner, log, progress,
                                    preview_time=options.preview_time)
            except BaseException:
                discard(cleaned)
                raise
            render_options = JobOptions(
                **{**options.__dict__, "source": cleaned, "watermarks": []})
            info = probe(cleaned)
        # 去水印中间文件改了源名时才传原名，成品名始终按原源文件
        stem_kw = ({"output_stem": options.source.stem}
                   if render_options.source.stem != options.source.stem
                   else {})
        outputs.append(_render_video(
            render_options, info, usable, source_lang, srt_files, runner,
            log, progress, work_dir=work_dir, **stem_kw))
    else:
        outputs.append(_render_song(
            options, info, usable, source_lang, runner, log, progress,
            work_dir=work_dir))
    progress(1.0)
    return outputs
