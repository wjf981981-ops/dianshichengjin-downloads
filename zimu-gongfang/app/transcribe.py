from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import threading
import zlib
from pathlib import Path
from typing import Callable

from .media import find_tool
from .models import Segment
from .recognition import (coverage_gaps, filter_dialogue_only,
                          merge_gap_segments, recognition_params,
                          recommended_model)
from .subtitles import clean_text
from .whisper_model import ensure_whisper_model

LogFn = Callable[[str], None]
CHUNK_SECONDS = 600
MAX_SEGMENT_SECONDS = 7.0
_PUNCT_END = "，。！？；,.!?;、…"
_CJK = re.compile(r"[一-鿿぀-ヿ가-힯]")


def _units(text: str) -> list[str]:
    """重复检测的最小单位：中日韩按字，其余按词。"""
    compact = re.sub(r"[\s，。！？；,.!?;、…·\-—_]+", "", text or "")
    if compact and len(_CJK.findall(compact)) >= len(compact) * 0.4:
        return list(compact.lower())
    return [w.lower() for w in re.findall(r"[^\s，。！？；,.!?;、…]+", text or "")]


def compression_ratio(text: str) -> float:
    data = (text or "").encode("utf-8")
    if len(data) < 24:
        return 1.0
    return len(data) / max(1, len(zlib.compress(data)))


def truncate_repetition(text: str) -> str:
    """截断幻听式连续重复：同一短语连重复>=3 次只保留 2 次
    （副歌真重复两遍不误删，whisper 幻听通常连刷很多遍）。"""
    text = clean_text(text)
    units = _units(text)
    if len(units) < 6:
        return text
    is_cjk = bool(_CJK.search(text))
    for size in range(1, 13):
        if len(units) < size * 3:
            continue
        i = 0
        while i + size * 3 <= len(units):
            phrase = units[i:i + size]
            repeats = 1
            j = i + size
            while units[j:j + size] == phrase:
                repeats += 1
                j += size
            if repeats >= 3 and size * repeats >= 6:
                keep = units[:i + size * 2]
                rest = units[j:]
                merged = keep + rest
                return "".join(merged) if is_cjk else " ".join(merged)
            i += 1
    return text


def is_hallucination(text: str, no_speech_prob=None, avg_logprob=None,
                     ratio=None) -> bool:
    """置信度过滤：无声概率高且 logprob 低、或压缩比异常高，
    判为幻听丢弃；单项略差不丢，避免误删真唱词。"""
    if avg_logprob is not None and avg_logprob < -1.6:
        return True
    if (no_speech_prob is not None and avg_logprob is not None
            and no_speech_prob > 0.7 and avg_logprob < -1.0):
        return True
    # whisper 在音乐/静音段的经典幻听套话
    lowered = (text or "").lower()
    if any(p in lowered for p in (
            "ご視聴ありがとう", "視聴してくださってありがとう",
            "最後まで視聴", "thank you for watching",
            "thanks for watching", "谢谢观看", "感谢观看",
            "请订阅", "チャンネル登録")):
        return True
    effective = ratio if ratio is not None else compression_ratio(text)
    if effective > 2.6 and len(_units(text)) >= 12:
        return True
    return False


def _join_words(words) -> str:
    return clean_text("".join(str(w[2]) for w in words))


def split_words(words, offset: float = 0.0,
                max_seconds: float = MAX_SEGMENT_SECONDS) -> list[Segment]:
    """逐词切句：每句<=max_seconds，优先在停顿/标点处断。"""
    words = [(float(w[0]), float(w[1]), str(w[2])) for w in words
             if str(w[2]).strip()]
    segments: list[Segment] = []
    current: list = []
    for idx, word in enumerate(words):
        if current:
            start = current[0][0]
            dur_if_add = word[1] - start
            pause = word[0] - current[-1][1]
            prev_text = current[-1][2].rstrip()
            punct = bool(prev_text) and prev_text[-1] in _PUNCT_END
            cur_dur = current[-1][1] - start
            should_break = (
                dur_if_add > max_seconds
                or (pause >= 0.8 and cur_dur >= 1.2)
                or (pause >= 0.35 and cur_dur >= 2.5)
                or (punct and cur_dur >= 3.0))
            if should_break:
                text = truncate_repetition(_join_words(current))
                if text:
                    segments.append(Segment(
                        start=offset + current[0][0],
                        end=offset + max(current[-1][1],
                                         current[0][0] + 0.4), text=text))
                current = []
        current.append(word)
    if current:
        text = truncate_repetition(_join_words(current))
        if text:
            segments.append(Segment(
                start=offset + current[0][0],
                end=offset + max(current[-1][1], current[0][0] + 0.4),
                text=text))
    return segments


def split_long_segment(seg: Segment,
                       max_seconds: float = MAX_SEGMENT_SECONDS
                       ) -> list[Segment]:
    """无逐词时间戳时的兜底：按标点分句、时长比例分配。"""
    if seg.end - seg.start <= max_seconds:
        text = truncate_repetition(seg.text)
        return [Segment(seg.start, seg.end, text)] if text else []
    parts = [p.strip() for p in
             re.split(r"(?<=[，。！？；,.!?;])\s*", seg.text) if p.strip()]
    if len(parts) <= 1:
        units = _units(seg.text)
        step = max(4, int(len(units) * max_seconds
                          / (seg.end - seg.start)))
        parts = ["".join(units[i:i + step])
                 for i in range(0, len(units), step)] or [seg.text]
    total = sum(max(1, len(_units(p))) for p in parts)
    out, cursor = [], seg.start
    for part in parts:
        span = (seg.end - seg.start) * max(1, len(_units(part))) / total
        # 单份仍超长则再等分
        pieces = max(1, int(span // max_seconds) + (1 if span % max_seconds else 0))
        p_units = _units(part)
        for k in range(pieces):
            chunk = p_units[k * len(p_units) // pieces:
                            (k + 1) * len(p_units) // pieces]
            text = truncate_repetition(
                "".join(chunk) if _CJK.search(part) else " ".join(chunk))
            if text:
                out.append(Segment(cursor, cursor + span / pieces, text))
            cursor += span / pieces
    return out


def postprocess(segments: list[Segment]) -> list[Segment]:
    """拆长句 + 丢弃相邻完全重复的幻听段（间隔<2秒同文）。"""
    out: list[Segment] = []
    for seg in segments:
        for piece in split_long_segment(seg):
            if not piece.text or is_hallucination(piece.text):
                continue
            if out and _units(piece.text) == _units(out[-1].text) \
                    and piece.start - out[-1].end < 2.0:
                continue
            out.append(piece)
    return out


def looks_like_music(audio) -> bool:
    """连续高能量、几乎无停顿 -> 疑似歌曲/音乐（伴奏不断）。
    普通说话停顿多，静音帧占比明显更高。"""
    try:
        import numpy as np
        data = np.asarray(audio, dtype=np.float32)
        frame = 800  # 16kHz * 0.05s
        usable = len(data) // frame * frame
        if usable < frame * 100:
            return False
        rms = np.sqrt(np.mean(
            data[:usable].reshape(-1, frame) ** 2, axis=1))
        silence_ratio = float(np.mean(rms < 0.01))
        active_ratio = float(np.mean(rms > 0.03))
        return silence_ratio < 0.08 and active_ratio > 0.75 \
            and float(np.mean(rms)) > 0.03
    except Exception:
        return False


def work_dir_for(source: Path, base: Path, params: str = "") -> Path:
    stat = source.stat()
    key = hashlib.sha1(
        f"{source.resolve()}|{stat.st_size}|{stat.st_mtime_ns}|{params}"
        .encode()).hexdigest()[:16]
    folder = base / f".爱飞视频工具缓存-{key}"
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def _extract_chunk(source: Path, start: float, length: float, out: Path) -> None:
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-ss", f"{start:.2f}", "-t", f"{length:.2f}", "-i", str(source),
           "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(out)]
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                            errors="replace")
    if result.returncode != 0 or not out.exists():
        raise RuntimeError(f"抽取音频失败：{result.stderr.strip()[:300]}")


def _load_wav_array(path: Path):
    """自己读 wav 成 float32 数组喂识别，绕开 PyAV 19 与
    faster-whisper 1.2.1 的 metadata_errors 不兼容。"""
    import wave

    import numpy as np
    with wave.open(str(path), "rb") as handle:
        frames = handle.readframes(handle.getnframes())
    return np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0


def _run_recognition(model, audio, start: float, language: str | None,
                     profile: str, stop_event) -> tuple[list[Segment], str, int]:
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
            seg = Segment(start=start + float(item.start),
                          end=start + float(item.end), text=text)
            pieces = split_long_segment(seg)
        for piece in pieces:
            if piece.end <= piece.start:
                piece.end = piece.start + 0.8
            segments.append(piece)
    return segments, (getattr(info, "language", "") or ""), dropped


def transcribe(source: Path, duration: float, work_dir: Path, model_name: str,
               source_language: str, song_mode: bool, log: LogFn,
               stop_event: threading.Event,
               progress: Callable[[float], None],
               vocal_separation: bool = True,
               classify_kinds: bool = False,
               dialogue_only: bool = False) -> tuple[list[Segment], str]:
    """分段识别：20G 文件也不整段载入内存；每段落盘，中断可续。"""
    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:
        raise RuntimeError("识别组件未安装，请先双击「安装并启动.bat」") from exc

    meta_path = work_dir / "识别信息.json"
    detected = source_language
    if detected == "auto" and meta_path.exists():
        try:
            detected = json.loads(meta_path.read_text(encoding="utf-8")).get(
                "language", detected)
        except Exception:
            pass

    # 多点探测背景音乐：只探片头会漏掉中后段 BGM 下的人物对话
    effective_song = song_mode
    if not effective_song:
        starts = sorted({0.0, max(0.0, duration / 2 - 15),
                         max(0.0, duration - 30)})
        for probe_start in starts:
            probe_wav = work_dir / "探测.wav"
            try:
                _extract_chunk(source, probe_start,
                               min(30.0, duration - probe_start), probe_wav)
                if looks_like_music(_load_wav_array(probe_wav)):
                    effective_song = True
                    break
            except Exception:
                pass
            finally:
                probe_wav.unlink(missing_ok=True)
    chosen_model = recommended_model(model_name, effective_song)
    if chosen_model != model_name:
        log(f"歌曲/背景音乐素材默认推荐 large 模型："
            f"{model_name} → {chosen_model}（本地直下，只下一次）")
    recognition_source = source
    separated = False
    if vocal_separation and effective_song:
        try:
            from .audio_tools import separate_vocals_for_asr
            recognition_source = separate_vocals_for_asr(
                source, work_dir / "人声分离", log, stop_event)
            separated = True
        except Exception as exc:
            if stop_event.is_set():
                raise
            log(f"人声分离没成功（{exc}），回退原音识别，"
                "对话覆盖可能下降")
    if effective_song and not song_mode:
        log("检测到歌曲/背景音乐：30秒小段逐段识别，"
            "空档再用对话参数补识别人物对话")
    log(f"加载识别模型 {chosen_model}（第一次会自动下载）…")
    model = WhisperModel(str(ensure_whisper_model(chosen_model, log)),
                         device="cpu", compute_type="int8",
                         cpu_threads=0, num_workers=1)
    segments: list[Segment] = []
    votes: dict[str, int] = {}
    chunk_seconds = 30 if effective_song else CHUNK_SECONDS
    # 只翻译对话：全片用对话参数识别，不用唱词参数，唱词段后面剔除
    profile = ("dialogue" if dialogue_only
               else "song" if effective_song else "speech")
    cache_tag = (f"v6-{chosen_model}-{profile}-"
                 f"{'vocals' if separated else 'mix'}"
                 f"{'-dlg' if dialogue_only else ''}")
    total_chunks = max(1, int((duration + chunk_seconds - 1)
                              // chunk_seconds))

    for index in range(total_chunks):
        if stop_event.is_set():
            raise RuntimeError("已停止（进度已保存，下次继续）")
        start = index * chunk_seconds
        length = min(chunk_seconds, max(1.0, duration - start))
        # v4：模型/人声轨/参数都进缓存名，旧粗识别不复用
        cache = work_dir / f"段{index:04d}-{cache_tag}-{chunk_seconds}.json"
        if cache.exists():
            try:
                rows = json.loads(cache.read_text(encoding="utf-8"))
                if not isinstance(rows, list):
                    raise ValueError("缓存结构不对")
                [Segment.from_dict(r) for r in rows]
            except Exception:
                rows = None
            if rows is None:
                cache.unlink(missing_ok=True)
            else:
                segments += [Segment.from_dict(r) for r in rows]
                log(f"第 {index + 1}/{total_chunks} 段已识别，跳过")
                progress((index + 1) / total_chunks * 0.55)
                continue
        wav = work_dir / f"段{index:04d}.wav"
        _extract_chunk(recognition_source, start, length, wav)
        language = None if source_language == "auto" else detected
        try:
            pieces, found_language, dropped = _run_recognition(
                model, _load_wav_array(wav), start, language,
                profile, stop_event)
        finally:
            wav.unlink(missing_ok=True)
        if source_language == "auto" and found_language:
            votes[found_language] = votes.get(found_language, 0) + max(1, len(pieces))
            detected = max(votes, key=votes.get)
            meta_path.write_text(json.dumps({"language": detected},
                                            ensure_ascii=False), encoding="utf-8")
            log(f"本段原语言：{found_language}（累计判定 {detected}）")
        rows = [piece.to_dict() for piece in pieces]
        segments += pieces
        if dropped:
            log(f"已过滤 {dropped} 段疑似幻听（无声/低置信/重复）")
        tmp_cache = cache.with_suffix(".tmp")
        tmp_cache.write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
        tmp_cache.replace(cache)
        wav.unlink(missing_ok=True)
        log(f"识别完成第 {index + 1}/{total_chunks} 段，累计 {len(segments)} 句")
        progress((index + 1) / total_chunks * 0.55)

    segments = postprocess(sorted(segments, key=lambda s: s.start))
    if effective_song:
        gaps = coverage_gaps(segments, duration)
        if gaps:
            log(f"字幕空档 {len(gaps)} 处，用对话参数补识别人物对话："
                + "、".join(f"{a:.0f}–{b:.0f}秒" for a, b in gaps[:8]))
        found_all: list[Segment] = []
        for gap_index, (gap_start, gap_end) in enumerate(gaps):
            cursor = gap_start
            part = 0
            while cursor < gap_end:
                if stop_event.is_set():
                    raise RuntimeError("已停止（进度已保存，下次继续）")
                length = min(30.0, gap_end - cursor)
                cache = work_dir / (
                    f"空档{gap_index:03d}-{part:02d}-{cache_tag}.json")
                if cache.exists():
                    try:
                        rows = json.loads(cache.read_text(encoding="utf-8"))
                        found_all += [Segment.from_dict(r) for r in rows]
                        cursor += length
                        part += 1
                        continue
                    except Exception:
                        cache.unlink(missing_ok=True)
                wav = work_dir / "空档补识别.wav"
                _extract_chunk(recognition_source, cursor, length, wav)
                try:
                    pieces, _lang, _drop = _run_recognition(
                        model, _load_wav_array(wav), cursor,
                        None if source_language == "auto" else detected,
                        "dialogue_loose" if dialogue_only else "dialogue",
                        stop_event)
                finally:
                    wav.unlink(missing_ok=True)
                # 只收空档内新段，避免与唱词段重复
                pieces = [p for p in pieces
                          if p.end > gap_start and p.start < gap_end]
                tmp_cache = cache.with_suffix(".tmp")
                tmp_cache.write_text(json.dumps(
                    [p.to_dict() for p in pieces], ensure_ascii=False),
                    encoding="utf-8")
                tmp_cache.replace(cache)
                found_all += pieces
                cursor += length
                part += 1
        if found_all:
            before = len(segments)
            segments = postprocess(merge_gap_segments(segments, found_all))
            log(f"空档补识别找回 {len(segments) - before} 句人物对话/唱词")
    if (classify_kinds or dialogue_only) and segments and separated:
        # 只在人声轨上分类；原混音分类会把 BGM 下对话误判背景删掉
        from .segment_kind import classify_source_segments
        classify_source_segments(recognition_source, segments, log)
    elif (classify_kinds or dialogue_only) and segments:
        log("人声分离未成功：唱词/对话暂标待确认，全部保留翻译，不按背景删")
    if dialogue_only and segments and separated:
        # 待确认段逐段松参数复核：两次识别一致才算对话，唱词/幻听剔除
        recheck: dict[int, str] = {}
        uncertain = [s for s in segments if s.kind == "uncertain"]
        if uncertain:
            log(f"待确认 {len(uncertain)} 段逐段复核，只留两次一致的对话…")
        for seg in uncertain:
            if stop_event.is_set():
                raise RuntimeError("已停止（进度已保存，下次继续）")
            lo = max(0.0, seg.start - 0.3)
            length = min(duration - lo, seg.end - seg.start + 0.6)
            wav = work_dir / "待确认复核.wav"
            try:
                _extract_chunk(recognition_source, lo, length, wav)
                pieces, _l, _d = _run_recognition(
                    model, _load_wav_array(wav), lo,
                    None if source_language == "auto" else detected,
                    "dialogue_loose", stop_event)
                recheck[id(seg)] = "".join(p.text for p in pieces)
            except Exception:
                recheck[id(seg)] = ""
            finally:
                wav.unlink(missing_ok=True)
        segments, dropped = filter_dialogue_only(segments, recheck)
        log(f"只翻译对话：剔除唱词 {dropped['lyric']} 段、"
            f"背景 {dropped['background']} 段、"
            f"待确认未通过复核 {dropped['uncertain']} 段，"
            f"保留人物对话 {len(segments)} 句")
    if segments:
        longest = max(s.end - s.start for s in segments)
        log(f"识别共 {len(segments)} 句，最长一句 {longest:.1f} 秒，"
            f"覆盖 {segments[0].start:.1f}–{segments[-1].end:.1f} 秒")
    return segments, (detected if detected != "auto" else "zh")
