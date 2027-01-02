from __future__ import annotations
"""识别管线（GPT 方案）：原声主识别 + 人声辅助 + 伴奏对照 + VAD 补漏。
1. 原声（混音）主识别：large-v3（歌曲/只译对话时）、beam_size=5、
   condition_on_previous_text=False、word_timestamps=True；
   指定语言直接传，auto 先探测、锁定后全片用锁定语言。
2. Demucs 双轨：vocals 辅助补漏/复核，no_vocals 对照——只在伴奏轨
   出现、人声轨没有的文本判 BACKGROUND（背景/唱词嫌疑）。
3. Silero VAD 全片覆盖审计（vad_audit）：活动区间没字幕覆盖的
   逐段补识别，不靠字幕空档猜。
4. 四分类 DIALOGUE/SINGING/BACKGROUND/UNCERTAIN；UNCERTAIN 进
   复核列表不自动翻译（SegmentList.review_segments）。
5. 原文校正闸门（recognition.apply_source_gate）翻译前拦截，
   只译确认对话。
"""
import hashlib
import json
import math
import time
import subprocess
import threading
from pathlib import Path
from typing import Callable
from .backend_log import log_backend
from .models import Segment, SegmentList
from .recognition import (apply_source_gate, category_counts,
                          compression_ratio, coverage_gaps,
                          filter_dialogue_only, is_hallucination,
                          low_confidence_reason,
                          looks_like_music, merge_gap_segments,
                          postprocess, recognition_params,
                          recommended_model, split_dialogue_segments,
                          split_long_segment, split_words,
                          text_similarity, truncate_repetition)
from .subtitles import clean_text
from .vad_audit import (DEFAULT_PARAMS as VAD_PARAMS, activity_intervals_source,
                        audit_coverage, merge_intervals)
from .audio_chunks import (extract_chunk, load_wav_array,
                           read_cache, write_cache)
from .whisper_model import ensure_whisper_model  # noqa: F401 兼容旧引用
from .result_cache import (load_result_cache, result_cache_path,
                           save_result_cache)
__all__ = ["transcribe", "work_dir_for", "split_words",
           "split_long_segment", "postprocess", "looks_like_music",
           "compression_ratio", "is_hallucination", "truncate_repetition",
           "filter_dialogue_only"]
LogFn = Callable[[str], None]
CHUNK_SECONDS = 600
# 旧名兼容（测试/外部引用）：实现已拆到 audio_chunks
_extract_chunk = extract_chunk
_load_wav_array = load_wav_array
_read_cache = read_cache
_write_cache = write_cache
def work_dir_for(source: Path, base: Path, params: str = "") -> Path:
    stat = source.stat()
    key = hashlib.sha1(
        f"{source.resolve()}|{stat.st_size}|{stat.st_mtime_ns}|{params}"
        .encode()).hexdigest()[:16]
    folder = base / f".爱飞视频工具缓存-{key}"
    folder.mkdir(parents=True, exist_ok=True)
    return folder
def _run_recognition(model, audio, start: float, language: str | None,
                     profile: str, stop_event,
                     source_tag: str = "mix"
                     ) -> tuple[list[Segment], str, int]:
    """一次识别：beam_size=5（参数档内）、不带上文、逐词时间戳。"""
    raw, info = model.transcribe(
        audio, language=language, condition_on_previous_text=False,
        word_timestamps=True, **recognition_params(profile))
    segments: list[Segment] = []
    dropped = 0
    for item in raw:
        if stop_event.is_set():
            raise RuntimeError("已停止（进度已保存，下次继续）")
        text = clean_text(item.text)
        if not text:
            continue
        if is_hallucination(
                text, no_speech_prob=getattr(item, "no_speech_prob", None),
                avg_logprob=getattr(item, "avg_logprob", None),
                ratio=getattr(item, "compression_ratio", None)):
            dropped += 1
            continue
        words = getattr(item, "words", None) or []
        word_rows = [(float(w.start), float(w.end), w.word) for w in words]
        if word_rows:
            pieces = split_words(word_rows, offset=start)
        else:
            pieces = split_long_segment(Segment(
                start=start + float(item.start),
                end=start + float(item.end), text=text))
        reason = low_confidence_reason(
            getattr(item, "no_speech_prob", None),
            getattr(item, "avg_logprob", None))
        # ASR 置信：exp(avg_logprob) * (1-no_speech_prob)，供 AI 判断
        logprob = getattr(item, "avg_logprob", None)
        no_speech = getattr(item, "no_speech_prob", None)
        asr_conf = None
        if logprob is not None:
            asr_conf = math.exp(max(-5.0, min(0.0, float(logprob))))
            if no_speech is not None:
                asr_conf *= max(0.0, 1.0 - float(no_speech))
        for piece in pieces:
            if piece.end <= piece.start:
                piece.end = piece.start + 0.8
            piece.source = source_tag
            piece.asr_confidence = asr_conf
            piece.avg_logprob = (float(logprob)
                                 if logprob is not None else None)
            piece.no_speech_prob = (float(no_speech)
                                    if no_speech is not None else None)
            if reason:
                # 低 logprob 不删对话：保留原段，标待复核原因
                piece.review_reason = reason
                piece.kind_confidence = min(piece.kind_confidence, 0.4)
            segments.append(piece)
    return segments, (getattr(info, "language", "") or ""), dropped
def _recognize_window(model, source_path: Path, start: float,
                      length: float, work_dir: Path,
                      language: str | None, profile: str, stop_event,
                      source_tag: str) -> tuple[list[Segment], str, int]:
    wav = work_dir / f"识别窗-{source_tag.replace('+', '-')}.wav"
    extract_chunk(source_path, start, length, wav)
    try:
        return _run_recognition(model, load_wav_array(wav), start,
                                language, profile, stop_event, source_tag)
    finally:
        wav.unlink(missing_ok=True)
def _vad_activity(work_dir: Path, audit_source: Path, tag: str,
                  duration: float, log: LogFn, stop_event):
    """全片 VAD 活动区间（缓存）；失败抛错由调用方兜底空档补漏。"""
    cache = work_dir / f"vad活动区间-{tag}.json"
    if cache.exists():
        try:
            data = json.loads(cache.read_text(encoding="utf-8"))
            return ([(float(a), float(b)) for a, b in data["intervals"]],
                    str(data.get("engine") or "缓存"))
        except Exception:
            cache.unlink(missing_ok=True)
    intervals, engine = activity_intervals_source(
        audit_source, duration, log, VAD_PARAMS, stop_event=stop_event)
    tmp = cache.with_suffix(".tmp")
    tmp.write_text(json.dumps(
        {"engine": engine, "intervals": intervals}, ensure_ascii=False),
        encoding="utf-8")
    tmp.replace(cache)
    return intervals, engine
def _evidence_pass(model, segments, stems, duration, work_dir, language,
                   log, stop_event, cache_tag) -> dict:
    """vocals 复核 + no_vocals 对照，融合改四分类。返回统计。
    按 30 秒分块批量识别对照轨（不是逐段调用，整片也跑得动）：
    每段与对照轨同时间窗文本算相似度，证据缓存可中断续跑。
    """
    from .segment_kind import fuse_evidence
    tracks = (("vocals", stems.get("vocals"),
               ("DIALOGUE", "UNCERTAIN", "BACKGROUND")),
              ("accompaniment", stems.get("no_vocals"),
               ("DIALOGUE", "UNCERTAIN", "BACKGROUND")))
    stats = {"vocals_checked": 0, "accompaniment_checked": 0,
             "promoted_dialogue": 0, "background_suspect": 0}
    cache_path = work_dir / f"对照证据-{cache_tag}.json"
    cache: dict = {}
    if cache_path.exists():
        try:
            cache = json.loads(cache_path.read_text(encoding="utf-8"))
        except Exception:
            cache = {}
    def key_of(seg: Segment) -> str:
        return hashlib.sha1(
            f"{seg.start:.2f}|{seg.end:.2f}|{seg.text}".encode()
        ).hexdigest()[:16]
    try:
        for field, path, categories in tracks:
            if not path:
                continue
            pending = [seg for seg in segments
                       if seg.category in categories
                       and cache.setdefault(key_of(seg), {}).get(field)
                       is None]
            blocks: dict[int, list[Segment]] = {}
            for seg in pending:
                blocks.setdefault(int(seg.start // 30), []).append(seg)
            tag = "vocals" if field == "vocals" else "no_vocals"
            for block, rows in sorted(blocks.items()):
                if stop_event.is_set():
                    raise RuntimeError("已停止（进度已保存，下次继续）")
                lo = block * 30.0
                pieces, _lang, _drop = _recognize_window(
                    model, path, lo, min(30.0, duration - lo), work_dir,
                    language, "dialogue_loose", stop_event, tag)
                for seg in rows:
                    window_text = "".join(
                        piece.text for piece in pieces
                        if piece.end > seg.start - 0.3
                        and piece.start < seg.end + 0.3)
                    cache[key_of(seg)][field] = text_similarity(
                        seg.text, window_text)
                    stats[f"{field}_checked"] += 1
        for seg in segments:
            if seg.category == "SINGING":
                continue
            row = cache.get(key_of(seg), {})
            before = seg.category
            category, reason = fuse_evidence(
                before, row.get("vocals"), row.get("accompaniment"),
                text=seg.text, duration=max(0.0, seg.end - seg.start),
                acoustic_confidence=seg.kind_confidence,
                asr_confidence=getattr(seg, "asr_confidence", None))
            if category != before:
                seg.set_category(category,
                                 max(seg.kind_confidence, 0.7), reason)
                if category == "DIALOGUE":
                    stats["promoted_dialogue"] += 1
                elif category == "BACKGROUND":
                    stats["background_suspect"] += 1
            elif reason:
                seg.review_reason = reason
    finally:
        tmp = cache_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(cache, ensure_ascii=False),
                       encoding="utf-8")
        tmp.replace(cache_path)
    if stats["vocals_checked"] or stats["accompaniment_checked"]:
        log(f"对照复核：人声轨复核 {stats['vocals_checked']} 段、"
            f"伴奏轨对照 {stats['accompaniment_checked']} 段，"
            f"确认对话 +{stats['promoted_dialogue']} 段，"
            f"背景/唱词嫌疑 {stats['background_suspect']} 段")
    return stats
def transcribe(source: Path, duration: float, work_dir: Path,
               model_name: str, source_language: str, song_mode: bool,
               log: LogFn, stop_event: threading.Event,
               progress: Callable[[float], None],
               vocal_separation: bool = True,
               classify_kinds: bool = False,
               dialogue_only: bool = False) -> tuple[SegmentList, str]:
    """原声主识别 + 双轨辅助/对照 + VAD 补漏 + 四分类 + 原文闸门。
    返回 (SegmentList, 语言)：旧调用方解包不变；dialogue_only 时
    主列表只含确认对话，UNCERTAIN 复核段在 .review_segments，
    全部分类段在 .all_segments，审计数据在 .audit。
    """
    from .perf import EtaTracker, StageTimer, format_eta
    timer = StageTimer(log); eta = EtaTracker()
    _raw_progress = progress
    _eta_logged = {"value": -1.0}
    def progress(value: float) -> None:  # noqa: F811
        _raw_progress(value)
        remaining = eta.remaining(value * 2)  # 识别占总进度前半
        if remaining is not None and abs(
                remaining - _eta_logged["value"]) >= 5:
            _eta_logged["value"] = remaining
            log(f"识别进度 {value * 200:.0f}%，{format_eta(remaining)}")
    meta_path = work_dir / "识别信息.json"; locked: str | None = None
    if source_language != "auto":
        locked = source_language
    elif meta_path.exists():
        try:
            cached = json.loads(
                meta_path.read_text(encoding="utf-8")).get("language")
            if cached and cached != "auto":
                locked = cached
                log(f"原语言沿用上次探测锁定：{locked}")
        except Exception: pass
    effective_song = song_mode
    if not effective_song:  # 多点探测背景音乐，片头会漏中后段 BGM
        for probe_start in sorted({0.0, max(0.0, duration / 2 - 15),
                                   max(0.0, duration - 30)}):
            probe_wav = work_dir / "探测.wav"
            try:
                extract_chunk(source, probe_start,
                               min(30.0, duration - probe_start), probe_wav)
                if looks_like_music(load_wav_array(probe_wav)):
                    effective_song = True
                    break
            except Exception:
                pass
            finally:
                probe_wav.unlink(missing_ok=True)
    chosen_model = recommended_model(model_name, effective_song,
                                     dialogue_only)
    log_backend(log, "声音识别", "CPU", "faster-whisper int8", detail=f"模型={chosen_model}")
    if chosen_model != model_name:
        log(f"主识别模型升级：{model_name} → {chosen_model}"
            "（本地直下，只下一次）")
    profile = ("dialogue" if dialogue_only
               else "song" if effective_song else "speech")
    result_cache = result_cache_path(
        work_dir, chosen_model, profile, dialogue_only,
        classify_kinds, vocal_separation)
    hit = load_result_cache(result_cache)
    if hit is not None:
        log(f"全结果缓存命中，字幕秒出（{timer.total():.1f} 秒）"); progress(0.5)
        return hit
    # Demucs 与原声主识别并行：分离在后台线程，主识别不等它，
    # 到 VAD/分类前才汇合。两边都吃 CPU 时靠常驻+缓存摊薄。
    stems: dict[str, Path] = {}
    stem_box: dict = {}
    stem_thread = None
    if vocal_separation and (effective_song or dialogue_only
                             or classify_kinds):
        def _separate() -> None:
            try:
                from .audio_tools import separate_stems_for_asr
                stem_box["stems"] = separate_stems_for_asr(
                    source, work_dir / "人声分离", log, stop_event)
            except Exception as exc:  # 汇合时统一回退处理
                stem_box["error"] = exc
        stem_thread = threading.Thread(target=_separate, daemon=True)
        stem_thread.start()
        log("人声分离与原声主识别并行进行")
        if effective_song and not song_mode:
            log("检测到歌曲/背景音乐：原声主识别 + 人声辅助 + 伴奏对照，"
                "只留人物对话" if dialogue_only else
                "检测到歌曲/背景音乐：原声主识别 + 人声辅助 + 伴奏对照")
    try:
        from faster_whisper import WhisperModel  # noqa: F401
    except ImportError as exc:
        raise RuntimeError("识别组件未安装，请先双击「安装并启动.bat」") from exc
    from .perf import get_whisper_model
    model = get_whisper_model(chosen_model, log)
    timer.lap("模型加载")
    cache_tag = f"v8-p0-{chosen_model}-{profile}-mix"
    chunk_seconds = 30 if effective_song else CHUNK_SECONDS
    total_chunks = max(1, int((duration + chunk_seconds - 1)
                              // chunk_seconds))
    segments: list[Segment] = []
    for index in range(total_chunks):
        if stop_event.is_set():
            raise RuntimeError("已停止（进度已保存，下次继续）")
        start = index * chunk_seconds
        length = min(chunk_seconds, max(1.0, duration - start))
        cache = work_dir / f"段{index:04d}-{cache_tag}-{chunk_seconds}.json"
        cached_rows = read_cache(cache)
        if cached_rows is not None:
            segments += cached_rows
            log(f"第 {index + 1}/{total_chunks} 段已识别，跳过")
            progress((index + 1) / total_chunks * 0.5)
            continue
        pieces, found_language, dropped = _recognize_window(
            model, source, start, length, work_dir, locked, profile,
            stop_event, "mix")
        if locked is None and found_language and pieces:
            locked = found_language  # auto 探测后锁定，全片不再漂移
            meta_path.write_text(json.dumps({"language": locked},
                                            ensure_ascii=False),
                                 encoding="utf-8")
            log(f"原语言探测锁定：{locked}（后续全片用此语言识别）")
        write_cache(cache, pieces)
        segments += pieces
        if dropped:
            log(f"已过滤 {dropped} 段疑似幻听（无声/低置信/重复）")
        log(f"原声主识别第 {index + 1}/{total_chunks} 段，"
            f"累计 {len(segments)} 句")
        progress((index + 1) / total_chunks * 0.5)
    segments = postprocess(sorted(segments, key=lambda s: s.start))
    timer.lap("原声主识别")
    if stem_thread is not None:
        stem_thread.join()
        timer.lap("等分离汇合")
        if "stems" in stem_box:
            stems = stem_box["stems"]
        else:
            exc = stem_box.get("error")
            if stop_event.is_set():
                raise RuntimeError("已停止（进度已保存，下次继续）")
            vocals_cache = work_dir / "人声分离" / "人声轨.wav"
            if vocals_cache.exists() and vocals_cache.stat().st_size > 1024:
                stems = {"vocals": vocals_cache}
                log(f"双轨分离没成功（{exc}），只有人声轨可用，"
                    "伴奏对照缺失")
            else:
                log(f"人声分离没成功（{exc}），只用原声识别，"
                    "唱词/对话无法可靠区分")
    # VAD 全片覆盖审计补漏（审计人声轨优先，伴奏不算活动）
    audit: dict = {"model": chosen_model, "profile": profile,
                   "language_locked": locked or ""}
    audit_source = stems.get("vocals") or source
    audit_tag = "vocals" if "vocals" in stems else "mix"
    try:
        activity, engine = _vad_activity(
            work_dir, audit_source, audit_tag, duration, log, stop_event)
        report = audit_coverage(activity, segments)
        uncovered = merge_intervals(report["uncovered"], max_gap=1.0)
        audit.update({"vad_engine": engine,
                      "vad_activity": len(activity),
                      "vad_uncovered": len(uncovered),
                      "vad_coverage_ratio": report["coverage_ratio"]})
        log(f"VAD 覆盖审计（{engine}，threshold={VAD_PARAMS.threshold}）："
            f"语音活动 {len(activity)} 处，字幕覆盖 "
            f"{report['coverage_ratio']:.0%}，未覆盖 {len(uncovered)} 处"
            f"共 {report['uncovered_seconds']:.0f} 秒，逐段补识别")
    except Exception as exc:
        if stop_event.is_set():
            raise
        uncovered = coverage_gaps(segments, duration)
        audit.update({"vad_engine": "failed", "vad_error": str(exc)})
        log(f"VAD 审计没成功（{exc}），改用字幕空档补识别 "
            f"{len(uncovered)} 处")
    # VAD 覆盖率作 vad_prob（直译门槛 VAD>=0.5）；审计失败不拦截
    try:
        for seg in segments:
            span = max(0.01, seg.end - seg.start)
            covered = sum(max(0.0, min(seg.end, b) - max(seg.start, a))
                          for a, b in activity)
            seg.vad_prob = min(1.0, covered / span)
    except Exception:
        pass
    fill_source = stems.get("vocals") or source
    fill_tag = "vad+vocals" if "vocals" in stems else "vad+mix"
    found_all: list[Segment] = []
    for gap_index, (gap_start, gap_end) in enumerate(uncovered):
        cursor = gap_start
        while cursor < gap_end:
            if stop_event.is_set():
                raise RuntimeError("已停止（进度已保存，下次继续）")
            length = min(30.0, gap_end - cursor)
            cache = work_dir / (
                f"补漏{int(cursor * 10):08d}-{cache_tag}.json")
            pieces = read_cache(cache)
            if pieces is None:
                pieces, _lang, _drop = _recognize_window(
                    model, fill_source, cursor, length, work_dir, locked,
                    "dialogue_loose", stop_event, fill_tag)
                pieces = [p for p in pieces if p.end > gap_start - 0.5
                          and p.start < gap_end + 0.5]
                write_cache(cache, pieces)
            found_all += pieces
            cursor += length
    if found_all:
        before = len(segments)
        segments = postprocess(merge_gap_segments(segments, found_all))
        log(f"补漏找回 {len(segments) - before} 句")
    for seg in segments:  # 补漏段 VAD 覆盖率同样补上
        if getattr(seg, "vad_prob", None) is None:
            try:
                span = max(0.01, seg.end - seg.start)
                seg.vad_prob = min(1.0, sum(
                    max(0.0, min(seg.end, b) - max(seg.start, a))
                    for a, b in activity) / span)
            except Exception:
                pass
    classified = False
    if (classify_kinds or dialogue_only) and segments:
        if "vocals" in stems:
            from .segment_kind import classify_source_segments
            classify_source_segments(stems["vocals"], segments, log)
            classified = True
            # GPT 裁定：Demucs/YIN/双轨不作门槛，跳过对照复核省时；
            # 达标段已在 AI 判断层直译，强唱证据才进 T2
            audit["evidence"] = {"skipped": "dual_track_not_gate"}
            log("双轨不作门槛：跳过对照复核，识别达标段直接判对话")
        else:
            # 无人声轨（分离失败/关分离）也不能把对话全打成待确认：
            # 用原声做声学分类，无 BGM 的对话按音高跳变判对话，
            # 证据不足的仍是 UNCERTAIN 进复核，不自动放行
            from .segment_kind import classify_source_segments
            classify_source_segments(source, segments, log)
            classified = True
            log("无人声轨：已用原声声学分类，待确认段进复核不自动翻译")
    # 原文校正闸门：只拦确认对话（或未分类的 presumed 对话）
    gate_targets = [s for s in segments if s.category == "DIALOGUE"] \
        if classified else list(segments)
    _passed, held = apply_source_gate(gate_targets, locked, segments)
    audit["gate_held"] = len(held)
    if held:
        log(f"原文闸门拦截 {len(held)} 段进复核（不自动翻译）："
            + "；".join(f"{s.start:.0f}秒 {s.review_reason}"
                        for s in held[:5]))
    counts = category_counts(segments)
    audit["category_counts"] = counts
    language = locked or "zh"
    if dialogue_only and classified:
        kept, review, dropped = split_dialogue_segments(segments)
        log("四分类结果："
            + "，".join(f"{c} {counts[c]} 段" for c in counts)
            + f"；只译人物对话 {len(kept)} 句，唱词剔除 "
              f"{dropped['SINGING']} 段、背景剔除 {dropped['BACKGROUND']} "
              f"段，UNCERTAIN {len(review)} 段进复核不自动翻译")
        excluded = [seg for seg in segments
                    if seg.category in ("SINGING", "BACKGROUND")]
        result = SegmentList(kept, review, segments, audit,
                             excluded_segments=excluded)
        timer.lap("分类与闸门")
        save_result_cache(result_cache, result, language)
        log(f"识别总耗时 {timer.total():.1f} 秒，瓶颈 "
            f"{timer.bottleneck()}")
        return result, language
    review = [s for s in segments if s.category == "UNCERTAIN"] \
        if classified else held
    if classified:
        log("四分类结果："
            + "，".join(f"{c} {counts[c]} 段" for c in counts)
            + f"；UNCERTAIN {len(review)} 段已标复核")
    if segments:
        longest = max(s.end - s.start for s in segments)
        log(f"识别共 {len(segments)} 句，最长一句 {longest:.1f} 秒，"
            f"覆盖 {segments[0].start:.1f}–{segments[-1].end:.1f} 秒")
    result = SegmentList(segments, review, segments, audit)
    timer.lap("分类与闸门")
    save_result_cache(result_cache, result, language)
    log(f"识别总耗时 {timer.total():.1f} 秒，瓶颈 {timer.bottleneck()}")
    return result, language
