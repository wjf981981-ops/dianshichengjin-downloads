from __future__ import annotations

"""识别参数、文本证据与原文校正闸门（纯函数为主，可直接测）。

GPT 方案管线：原声主识别（large-v3、beam_size=5、
condition_on_previous_text=False、word_timestamps=True，后两项在
transcribe 调用处固定）+ Demucs vocals 辅助补漏/复核 +
no_vocals 对照判背景/唱词嫌疑 + VAD 全片覆盖审计补漏。
分类统一 DIALOGUE/SINGING/BACKGROUND/UNCERTAIN（见 models）。
"""

import re
import zlib

from .credits_filter import find_credits_segments, is_credits_phrase
from .models import CATEGORIES, Segment, normalize_category

def recommended_model(model_name: str, music: bool,
                      dialogue_only: bool = False) -> str:
    """歌曲/背景音乐或只译对话默认升 large-v3，普通说话尊重用户选择。"""
    if (music or dialogue_only) and not model_name.startswith("large"):
        return "large-v3"
    return model_name

def recognition_params(profile: str) -> dict:
    """dialogue 专补人物对话，song 识别唱词，speech 普通说话。

    所有档位 beam_size=5（GPT 方案）；差别只在 VAD 灵敏度与
    幻听阈值：对话档最松，宁可多出候选再靠分类/对照/闸门剔。
    """
    if profile == "dialogue":
        return dict(
            beam_size=5, vad_filter=True,
            vad_parameters={"threshold": 0.30,
                            "min_speech_duration_ms": 100,
                            "min_silence_duration_ms": 250,
                            "speech_pad_ms": 500},
            temperature=[0.0, 0.2, 0.4], no_speech_threshold=0.45,
            compression_ratio_threshold=2.6, log_prob_threshold=-1.4,
            repetition_penalty=1.05)
    if profile == "dialogue_loose":
        # 待确认复核/补漏：更松的 VAD 与阈值，只认与主识别一致的文本
        return dict(
            beam_size=5, vad_filter=True,
            vad_parameters={"threshold": 0.20,
                            "min_speech_duration_ms": 80,
                            "min_silence_duration_ms": 200,
                            "speech_pad_ms": 400},
            temperature=0.0, no_speech_threshold=0.65,
            compression_ratio_threshold=2.8, log_prob_threshold=-1.8,
            repetition_penalty=1.0)
    if profile == "song":
        return dict(
            beam_size=5, vad_filter=True,
            vad_parameters={"threshold": 0.35,
                            "min_speech_duration_ms": 150,
                            "min_silence_duration_ms": 300,
                            "speech_pad_ms": 500},
            temperature=[0.0, 0.2], no_speech_threshold=0.55,
            compression_ratio_threshold=2.5, log_prob_threshold=-1.3,
            repetition_penalty=1.08)
    return dict(
        beam_size=5, vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 500},
        temperature=0.0, no_speech_threshold=0.5,
        compression_ratio_threshold=2.4, log_prob_threshold=-1.0,
        repetition_penalty=1.1, no_repeat_ngram_size=3)

def coverage_gaps(segments: list[Segment], duration: float,
                  min_gap: float = 5.0) -> list[tuple[float, float]]:
    """找字幕空档（VAD 审计不可用时的兜底补漏范围）。"""
    gaps: list[tuple[float, float]] = []
    cursor = 0.0
    for seg in sorted(segments, key=lambda s: s.start):
        if seg.start - cursor >= min_gap:
            gaps.append((cursor, seg.start))
        cursor = max(cursor, seg.end)
    if duration - cursor >= min_gap:
        gaps.append((cursor, duration))
    return gaps

def merge_gap_segments(existing: list[Segment],
                       found: list[Segment]) -> list[Segment]:
    """把补识别结果并入；与已有段重叠过半的丢弃防重复。"""
    merged = list(existing)
    for seg in found:
        span = max(0.1, seg.end - seg.start)
        overlap = 0.0
        for old in existing:
            overlap = max(overlap, min(seg.end, old.end)
                          - max(seg.start, old.start))
        if overlap / span < 0.5:
            merged.append(seg)
    return sorted(merged, key=lambda s: s.start)

def _units(text: str) -> set:
    compact = re.sub(r"[\s，。！？；,.!?;、…·\-—_♪]+", "", text or "")
    if len(compact) <= 2:
        return {compact} if compact else set()
    return {compact[i:i + 2] for i in range(len(compact) - 1)}

def text_similarity(a: str, b: str) -> float:
    """两段识别文本的二元组重合率 0~1，复核/对照投票用。"""
    ua, ub = _units(a), _units(b)
    if not ua or not ub:
        return 0.0
    return len(ua & ub) / max(1, min(len(ua), len(ub)))

# ---- 幻听套话 / 重复（原 transcribe 逻辑，搬到这里供闸门共用） ----

HALLUCINATION_PHRASES = (
    "ご視聴ありがとう", "視聴してくださってありがとう",
    "最後まで視聴", "thank you for watching", "thanks for watching",
    "谢谢观看", "感谢观看", "请订阅", "チャンネル登録",
    "字幕由", "字幕提供", "subtitles by", "amara.org",
    "请不吝点赞", "订阅转发", "打赏支持",
)
_CJK = re.compile(r"[一-鿿぀-ヿ가-힯]")
_PUNCT = r"[\s，。！？；,.!?;、…·\-—_♪]+"

def _text_units(text: str) -> list[str]:
    """重复检测最小单位：中日韩按字，其余按词。"""
    compact = re.sub(_PUNCT, "", text or "")
    if compact and len(_CJK.findall(compact)) >= len(compact) * 0.4:
        return list(compact.lower())
    return [w.lower() for w in re.findall(r"[^\s，。！？；,.!?;、…]+",
                                          text or "")]

def compression_ratio(text: str) -> float:
    data = (text or "").encode("utf-8")
    if len(data) < 24:
        return 1.0
    return len(data) / max(1, len(zlib.compress(data)))

def truncate_repetition(text: str) -> str:
    """截断幻听式连续重复：同一短语连重复>=3 次只保留 2 次
    （副歌真重复两遍不误删，whisper 幻听通常连刷很多遍）。"""
    text = re.sub(r"\s+", " ", text or "").strip()
    units = _text_units(text)
    if len(units) < 6:
        return text
    is_cjk = bool(_CJK.search(text))
    for size in range(1, 13):
        if len(units) < size * 3:
            continue
        i = 0
        while i + size * 3 <= len(units):
            phrase = units[i:i + size]
            repeats, j = 1, i + size
            while units[j:j + size] == phrase:
                repeats += 1
                j += size
            if repeats >= 3 and size * repeats >= 6:
                merged = units[:i + size * 2] + units[j:]
                return "".join(merged) if is_cjk else " ".join(merged)
            i += 1
    return text

def is_hallucination_phrase(text: str) -> bool:
    lowered = (text or "").lower()
    return any(p in lowered for p in HALLUCINATION_PHRASES)

def is_hallucination(text: str, no_speech_prob=None, avg_logprob=None,
                     ratio=None) -> bool:
    """只凭文本证据判幻听：套话或重复压缩比异常。

    低 avg_logprob / 高 no_speech_prob 只是置信度弱，绝不单独
    或组合起来直接删除人物对话；这类段保留并标待复核，由声学
    分类与人工复核决定。
    """
    if is_hallucination_phrase(text):
        return True
    units = _text_units(text)
    effective = ratio if ratio is not None else compression_ratio(text)
    repeated = len(units) >= 12 and len(set(units)) <= 2
    return repeated or (effective > 2.6 and len(units) >= 12)

def low_confidence_reason(no_speech_prob=None,
                          avg_logprob=None) -> str:
    """低置信原因（保留段进复核，不删对话）。""" 
    reasons = []
    if avg_logprob is not None and avg_logprob < -1.2:
        reasons.append(f"识别 logprob 低（{avg_logprob:.2f}）")
    if no_speech_prob is not None and no_speech_prob > 0.6:
        reasons.append(f"无声概率高（{no_speech_prob:.2f}）")
    return "、".join(reasons)

# ---- 原文校正闸门：翻译前校验，只译确认对话 ----

GATE_LABELS = {
    "empty": "空文本",
    "hallucination_phrase": "幻听套话",
    "repetition": "重复刷屏",
    "language_mismatch": "语言不符",
    "duration_too_short": "时长过短",
    "duration_too_long": "时长异常",
    "text_too_dense": "字数与时长不符",
    "duplicate_of_previous": "与上一句重复",
}

def correct_source_text(text: str) -> str:
    """原文校正（纯函数）：压空白、截连续重复、去首尾标点噪音。

    只做无争议的机械校正，不改词、不补字；校正完仍过不了闸门的
    段进复核，不自动翻译。
    """
    cleaned = re.sub(r"\s+", " ", text or "").strip()
    cleaned = truncate_repetition(cleaned)
    return cleaned.strip(" ♪·-—_")

def _script_counts(text: str) -> dict[str, int]:
    return {
        "han": len(re.findall(r"[一-鿿]", text)),
        "kana": len(re.findall(r"[぀-ヿ]", text)),
        "hangul": len(re.findall(r"[가-힯]", text)),
        "latin": len(re.findall(r"[A-Za-z]", text)),
    }

def language_mismatch(text: str, language: str | None) -> bool:
    """文字系统与锁定语言明显不符才判（汉字日语短句不误伤）。

    ja 出现谚文、ko 无谚文却满是假名/汉字、zh 出现假名/谚文、
    en 以 CJK 为主——这类多半是背景外语歌/幻听，进复核。
    """
    if not language or language == "auto":
        return False
    counts = _script_counts(text or "")
    total = sum(counts.values())
    if total < 4:
        return False
    if language == "ja":
        return counts["hangul"] >= 2
    if language == "ko":
        return counts["hangul"] == 0 and (
            counts["kana"] >= 2 or counts["han"] / total > 0.6)
    if language == "zh":
        return counts["kana"] >= 2 or counts["hangul"] >= 2
    if language == "en":
        return (counts["han"] + counts["kana"]
                + counts["hangul"]) / total > 0.5
    return False

def gate_issues(segment: Segment, language: str | None = None,
                previous_text: str = "",
                previous_end: float | None = None) -> list[str]:
    """一段原文的闸门问题清单（空=通过）。纯函数。"""
    issues: list[str] = []
    text = correct_source_text(segment.text)
    duration = segment.end - segment.start
    if not re.sub(_PUNCT, "", text):
        issues.append("empty")
        return issues
    if is_hallucination_phrase(text):
        issues.append("hallucination_phrase")
    units = _text_units(text)
    raw_units = _text_units(segment.text)  # 校正截断前查重复刷屏
    if len(raw_units) >= 12 and (
            compression_ratio(segment.text) > 2.6
            or len(units) < len(raw_units) * 0.6):
        issues.append("repetition")
    if language_mismatch(text, language):
        issues.append("language_mismatch")
    if duration < 0.25:
        issues.append("duration_too_short")
    if duration > 15.0:
        issues.append("duration_too_long")
    # 语速上限：CJK 约 12 字/秒、英文约 4 词/秒，远超多半时间戳错位
    if duration > 0 and len(units) / duration > 14:
        issues.append("text_too_dense")
    # 与上一句同文且紧挨着才算幻听重复；隔很久再说一遍是真对话
    if previous_text and _text_units(text) \
            and _text_units(text) == _text_units(previous_text) \
            and (previous_end is None
                 or segment.start - previous_end < 2.0):
        issues.append("duplicate_of_previous")
    return issues

def apply_source_gate(segments: list[Segment],
                      language: str | None = None,
                      context_segments=None
                      ) -> tuple[list[Segment], list[Segment]]:
    """翻译前闸门：通过的校正文本后放行；不过的标 UNCERTAIN 进复核。

    返回 (通过, 拦截)。拦截不删段，review_reason 写明原因，
    调用方把拦截段并入复核列表，不自动翻译。片尾声明/感谢类
    例外：改 BACKGROUND 直接剔除（不进复核不翻译），碎片靠
    context_segments 全段连读判定（如 족 前三段是 SINGING）。
    """
    credits = find_credits_segments(context_segments or segments)
    passed, held, previous, previous_end = [], [], "", None
    for seg in sorted(segments, key=lambda s: s.start):
        seg.text = correct_source_text(seg.text)
        if id(seg) in credits or is_credits_phrase(seg.text):
            seg.set_category("BACKGROUND", reason=credits.get(
                id(seg), "片尾声明/感谢类（单段命中）"))
            held.append(seg)
            continue
        issues = gate_issues(seg, language, previous, previous_end)
        # GPT 裁定直译：只拦空/幻听套话/重复刷屏，语言不符/时长/
        # 语速/重复句不再把对话卡进复核（防对话 0 句）
        issues = [i for i in issues if i in
                  ("empty", "hallucination_phrase", "repetition")]
        if issues:
            seg.set_category(
                "UNCERTAIN",
                reason="原文闸门拦截：" + "、".join(
                    GATE_LABELS.get(i, i) for i in issues))
            held.append(seg)
        else:
            passed.append(seg)
            previous, previous_end = seg.text, seg.end
    return passed, held

def category_counts(segments) -> dict[str, int]:
    counts = {c: 0 for c in CATEGORIES}
    for seg in segments:
        counts[normalize_category(getattr(seg, "category", seg.kind))] += 1
    return counts

def split_dialogue_segments(segments: list[Segment]):
    """只译对话拆分：(确认对话, UNCERTAIN复核, 剔除计数)。

    SINGING/BACKGROUND 剔除计数；UNCERTAIN 不进翻译集、进复核列表。
    """
    kept, review = [], []
    dropped = {"SINGING": 0, "BACKGROUND": 0, "UNCERTAIN": 0}
    for seg in segments:
        category = normalize_category(getattr(seg, "category", seg.kind))
        if category == "DIALOGUE":
            kept.append(seg)
        elif category == "UNCERTAIN":
            review.append(seg)
            dropped["UNCERTAIN"] += 1
        else:
            dropped[category] += 1
    return kept, review, dropped

def filter_dialogue_only(segments, recheck_texts=None):
    """旧接口兼容：唱词/背景剔除；待确认二次一致或 AI 置信达标
    自动确认对话（不再全卡复核导致对话 0 句）。

    recheck_texts: {id(seg): 人声轨复核文本}，相似度达标即二次一致。
    返回 (保留, 剔除计数dict)。
    """
    from .ai_judge import judge_segment
    kept, dropped = [], {"lyric": 0, "background": 0, "uncertain": 0}
    for seg in segments:
        if seg.kind == "speech":
            kept.append(seg)
        elif seg.kind == "uncertain":
            recheck = (recheck_texts or {}).get(id(seg))
            similarity = text_similarity(seg.text, recheck) \
                if recheck else None
            result = judge_segment(
                text=seg.text, duration=max(0.0, seg.end - seg.start),
                acoustic_category="UNCERTAIN",
                vocals_similarity=similarity,
                asr_confidence=getattr(seg, "asr_confidence", None),
                vad_prob=getattr(seg, "vad_prob", None),
                avg_logprob=getattr(seg, "avg_logprob", None),
                no_speech_prob=getattr(seg, "no_speech_prob", None))
            if result.category == "DIALOGUE":
                seg.judge_confidence = result.confidence
                seg.set_category("DIALOGUE", result.confidence,
                                 result.reason_text)
                kept.append(seg)
            else:
                dropped["uncertain"] += 1
        elif seg.kind in dropped:
            dropped[seg.kind] += 1
        else:
            kept.append(seg)
    return kept, dropped

# ---- 切句 / 后处理（transcribe 再导出，旧 import 不变） ----

MAX_SEGMENT_SECONDS = 7.0
_PUNCT_END = "，。！？；,.!?;、…"

def _join_words(words) -> str:
    return re.sub(r"\s+", " ", "".join(str(w[2]) for w in words)).strip()

def _clone(seg: Segment, start: float, end: float, text: str) -> Segment:
    return Segment(start, end, text, kind=seg.kind,
                   kind_confidence=seg.kind_confidence,
                   source=seg.source, review_reason=seg.review_reason,
                   asr_confidence=getattr(seg, "asr_confidence", None),
                   judge_confidence=getattr(seg, "judge_confidence", None),
                   avg_logprob=getattr(seg, "avg_logprob", None),
                   no_speech_prob=getattr(seg, "no_speech_prob", None),
                   vad_prob=getattr(seg, "vad_prob", None))

def split_words(words, offset: float = 0.0,
                max_seconds: float = MAX_SEGMENT_SECONDS) -> list[Segment]:
    """逐词切句：每句<=max_seconds，优先在停顿/标点处断。"""
    words = [(float(w[0]), float(w[1]), str(w[2])) for w in words
             if str(w[2]).strip()]
    segments: list[Segment] = []
    current: list = []

    def flush(rows):
        text = truncate_repetition(_join_words(rows))
        if text:
            segments.append(Segment(
                start=offset + rows[0][0],
                end=offset + max(rows[-1][1], rows[0][0] + 0.4),
                text=text))

    for word in words:
        if current:
            start = current[0][0]
            pause = word[0] - current[-1][1]
            prev_text = current[-1][2].rstrip()
            punct = bool(prev_text) and prev_text[-1] in _PUNCT_END
            cur_dur = current[-1][1] - start
            if (word[1] - start > max_seconds
                    or (pause >= 0.8 and cur_dur >= 1.2)
                    or (pause >= 0.35 and cur_dur >= 2.5)
                    or (punct and cur_dur >= 3.0)):
                flush(current)
                current = []
        current.append(word)
    if current:
        flush(current)
    return segments

def split_long_segment(seg: Segment,
                       max_seconds: float = MAX_SEGMENT_SECONDS
                       ) -> list[Segment]:
    """无逐词时间戳时的兜底：按标点分句、时长比例分配。"""
    if seg.end - seg.start <= max_seconds:
        text = truncate_repetition(seg.text)
        return [_clone(seg, seg.start, seg.end, text)] if text else []
    parts = [p.strip() for p in
             re.split(r"(?<=[，。！？；,.!?;])\s*", seg.text) if p.strip()]
    if len(parts) <= 1:
        units = _text_units(seg.text)
        step = max(4, int(len(units) * max_seconds
                          / (seg.end - seg.start)))
        joiner = "" if _CJK.search(seg.text) else " "
        parts = [joiner.join(units[i:i + step])
                 for i in range(0, len(units), step)] or [seg.text]
    total = sum(max(1, len(_text_units(p))) for p in parts)
    out, cursor = [], seg.start
    for part in parts:
        span = (seg.end - seg.start) * max(
            1, len(_text_units(part))) / total
        pieces = max(1, int(span // max_seconds)
                     + (1 if span % max_seconds else 0))
        units = _text_units(part)
        for k in range(pieces):
            chunk = units[k * len(units) // pieces:
                          (k + 1) * len(units) // pieces]
            text = truncate_repetition(
                "".join(chunk) if _CJK.search(part) else " ".join(chunk))
            if text:
                out.append(_clone(seg, cursor, cursor + span / pieces,
                                  text))
            cursor += span / pieces
    return out

def postprocess(segments: list[Segment]) -> list[Segment]:
    """拆长句 + 丢弃相邻完全重复的幻听段（间隔<2秒同文）。"""
    out: list[Segment] = []
    for seg in segments:
        for piece in split_long_segment(seg):
            if not piece.text or is_hallucination(piece.text):
                continue
            if out and _text_units(piece.text) \
                    and _text_units(piece.text) == _text_units(out[-1].text) \
                    and piece.start - out[-1].end < 2.0:
                continue
            out.append(piece)
    return out

def looks_like_music(audio) -> bool:
    """连续高能量、几乎无停顿 -> 疑似歌曲/音乐（伴奏不断）。"""
    try:
        import numpy as np
        data = np.asarray(audio, dtype=np.float32)
        frame = 800  # 16kHz * 0.05s
        usable = len(data) // frame * frame
        if usable < frame * 100:
            return False
        rms = np.sqrt(np.mean(
            data[:usable].reshape(-1, frame) ** 2, axis=1))
        return float(np.mean(rms < 0.01)) < 0.08 \
            and float(np.mean(rms > 0.03)) > 0.75 \
            and float(np.mean(rms)) > 0.03
    except Exception:
        return False

