from __future__ import annotations

import re
import textwrap
from pathlib import Path

from .models import Segment
from .subtitle_style import SubtitleStyle, animation_tags, style_lines


def _srt_time(seconds: float) -> str:
    seconds = max(0.0, seconds)
    ms = int(round((seconds - int(seconds)) * 1000))
    total = int(seconds)
    if ms == 1000:
        total += 1
        ms = 0
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def _ass_time(seconds: float) -> str:
    seconds = max(0.0, seconds)
    cs = int(round((seconds - int(seconds)) * 100))
    total = int(seconds)
    if cs == 100:
        total += 1
        cs = 0
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def _lrc_time(seconds: float) -> str:
    seconds = max(0.0, seconds)
    m = int(seconds // 60)
    s = seconds - m * 60
    return f"[{m:02d}:{s:05.2f}]"


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "")).strip()


def wrap_line(text: str, language: str) -> str:
    text = clean_text(text)
    width = 42 if language == "en" else 22
    if len(text) <= width:
        return text
    if language == "en":
        return "\n".join(textwrap.wrap(text, width=width))
    mid = len(text) // 2
    cut = min(range(max(1, mid - 4), min(len(text) - 1, mid + 5)),
              key=lambda i: abs(i - mid) + (0 if text[i - 1] in "，。！？、 " else 3))
    return text[:cut].strip() + "\n" + text[cut:].strip()


def segment_text(seg: Segment, language: str, source_language: str) -> str:
    if language == source_language:
        return seg.text
    return seg.translations.get(language, "")


def write_srt(path: Path, segments: list[Segment], language: str,
              source_language: str) -> Path:
    lines: list[str] = []
    index = 1
    for seg in segments:
        if getattr(seg, "kind", "") == "background":
            continue  # 背景音不进字幕
        text = segment_text(seg, language, source_language)
        if not clean_text(text):
            continue
        lines += [str(index),
                  f"{_srt_time(seg.start)} --> {_srt_time(max(seg.end, seg.start + 0.4))}",
                  wrap_line(text, language), ""]
        index += 1
    path.write_text("\n".join(lines), encoding="utf-8-sig")
    return path


def write_lrc(path: Path, segments: list[Segment], language: str,
              source_language: str) -> Path:
    lines = []
    for seg in segments:
        if getattr(seg, "kind", "") == "background":
            continue
        text = segment_text(seg, language, source_language)
        if clean_text(text):
            lines.append(f"{_lrc_time(seg.start)}{clean_text(text)}")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8-sig")
    return path


def _ass_escape(text: str) -> str:
    return (text.replace("\\", "\\\\").replace("{", "\\{")
            .replace("}", "\\}").replace("\n", "\\N"))


KIND_ASS_COLORS = {"lyric": "#FFD75E", "speech": "#FFFFFF",
                   "uncertain": "#B8B8B8"}


def write_ass(path: Path, segments: list[Segment], burn_language: str,
              source_language: str, width: int, height: int,
              font_size: int = 54, style: SubtitleStyle | None = None,
              split_kinds: bool = False) -> Path:
    """双语烧录字幕：译文在上、原文在下（同语言时只显示一行）。"""
    if style is None:
        style = SubtitleStyle(font_size=font_size)
    styles, main, sub = style_lines(style, width, height)
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
{styles}

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    if style.position == "中间" and style.pos_y is None:
        from dataclasses import replace
        style = replace(style, pos_x=0.5, pos_y=0.5)
    top = style.position == "顶部" or (
        style.pos_y is not None and style.pos_y < 0.34)
    gap = sub + 14
    events = []
    for seg in segments:
        if getattr(seg, "kind", "") == "background":
            continue  # 背景音不烧进画面
        original = clean_text(seg.text)
        translated = clean_text(segment_text(seg, burn_language, source_language))
        if not original and not translated:
            continue
        kind_tag = ""
        if split_kinds:
            from .subtitle_style import ass_color
            color = KIND_ASS_COLORS.get(seg.kind, "#FFFFFF")
            kind_tag = "{\\c" + ass_color(color) + "}"
            if seg.kind == "lyric" and translated:
                translated = "♪ " + translated
            elif seg.kind == "uncertain" and translated:
                translated = "[待确认] " + translated
        end_s = max(seg.end, seg.start + 0.4)
        start, end = _ass_time(seg.start), _ass_time(end_s)
        if translated and burn_language != source_language:
            main_off = 0 if top else -gap
            text = kind_tag + animation_tags(
                style, _ass_escape(wrap_line(translated, burn_language)),
                seg.start, end_s, width, height, y_offset=main_off)
            base = max(36, int(height * 0.045))
            margin = 0 if (style.pos_y is not None or top) else base + gap
            events.append(
                f"Dialogue: 0,{start},{end},Main,,0,0,{margin},,{text}")
            if original:
                text = animation_tags(
                    style, _ass_escape(wrap_line(original, source_language)),
                    seg.start, end_s, width, height,
                    y_offset=gap if top else 0)
                sub_margin = base + gap if (top and style.pos_y is None) else 0
                events.append(
                    f"Dialogue: 0,{start},{end},Sub,,0,0,{sub_margin},,{text}")
        else:
            text = kind_tag + animation_tags(
                style,
                _ass_escape(wrap_line(translated or original, burn_language)),
                seg.start, end_s, width, height)
            events.append(f"Dialogue: 0,{start},{end},Main,,0,0,0,,{text}")
    path.write_text(header + "\n".join(events) + "\n", encoding="utf-8-sig")
    return path

def _parse_timestamp(value: str) -> float:
    value = value.strip().replace(",", ".")
    parts = value.split(":")
    try:
        if len(parts) == 3:
            return int(parts[0]) * 3600 + int(parts[1]) * 60 + float(parts[2])
        if len(parts) == 2:
            return int(parts[0]) * 60 + float(parts[1])
        return float(value)
    except ValueError:
        return -1.0


def parse_srt_or_vtt(text: str) -> list[Segment]:
    segments: list[Segment] = []
    blocks = re.split(r"\n\s*\n", text.replace("\r\n", "\n"))
    for block in blocks:
        lines = [ln.strip() for ln in block.split("\n") if ln.strip()]
        timing = next((ln for ln in lines if "-->" in ln), None)
        if not timing:
            continue
        start_raw, end_raw = timing.split("-->", 1)
        body = [ln for ln in lines if "-->" not in ln and not ln.isdigit()
                and not ln.startswith("WEBVTT")]
        content = clean_text(re.sub(r"<[^>]+>", "", " ".join(body)))
        if content and _parse_timestamp(start_raw) >= 0:
            segments.append(Segment(_parse_timestamp(start_raw),
                                    _parse_timestamp(end_raw.split()[0]),
                                    content))
    return segments


def parse_ass(text: str) -> list[Segment]:
    segments: list[Segment] = []
    for line in text.splitlines():
        if not line.startswith("Dialogue:"):
            continue
        parts = line.split(",", 9)
        if len(parts) < 10:
            continue
        content = clean_text(re.sub(r"\{[^}]*\}", "",
                                    parts[9].replace("\\N", " ")))
        if content and _parse_timestamp(parts[1]) >= 0:
            segments.append(Segment(_parse_timestamp(parts[1]),
                                    _parse_timestamp(parts[2]), content))
    return segments


def load_subtitle_file(path: Path) -> list[Segment]:
    raw = path.read_bytes()
    text = None
    if raw.startswith((b"\xef\xbb\xbf",)):
        text = raw.decode("utf-8-sig", errors="replace")
    else:
        try:
            text = raw.decode("utf-8")  # 合法 UTF-8 是强信号，直接采用
        except UnicodeDecodeError:
            text = None
    if text is None:
        # 多编码试解码后按文字特征打分，避免 gb18030 抢先吞掉日韩字幕
        best_score, best_text = -1, None
        for encoding in ("shift_jis", "euc_kr", "gb18030"):
            try:
                candidate = raw.decode(encoding)
            except UnicodeDecodeError:
                continue
            score = (len(re.findall(r"[぀-ヿ가-힣一-鿿]", candidate)) * 2
                     - candidate.count("\ufffd") * 10
                     - len(re.findall(r"[\x00-\x08\x0e-\x1f]", candidate)) * 5)
            if score > best_score:
                best_score, best_text = score, candidate
        text = best_text if best_text is not None else raw.decode(
            "utf-8", errors="replace")
    if path.suffix.lower() in {".ass", ".ssa"}:
        segments = parse_ass(text)
    else:
        segments = parse_srt_or_vtt(text)
    segments = [s for s in segments if s.end > s.start]
    segments.sort(key=lambda s: s.start)
    return segments


def guess_language(segments: list[Segment]) -> str:
    text = "".join(s.text for s in segments[:80])
    counts = {
        "ko": len(re.findall(r"[가-힣]", text)),
        "ja": len(re.findall(r"[぀-ヿ]", text)),
        "zh": len(re.findall(r"[一-鿿]", text)),
        "en": len(re.findall(r"[A-Za-z]", text)),
    }
    if counts["ja"] > 0 and counts["ja"] >= counts["ko"]:
        return "ja"
    best = max(counts, key=lambda k: counts[k])
    return best if counts[best] else "zh"


def write_vtt(path: Path, segments: list[Segment], language: str,
              source_language: str) -> Path:
    lines = ["WEBVTT", ""]
    for seg in segments:
        if getattr(seg, "kind", "") == "background":
            continue
        text = segment_text(seg, language, source_language)
        if not clean_text(text):
            continue
        start = _srt_time(seg.start).replace(",", ".")
        end = _srt_time(max(seg.end, seg.start + 0.4)).replace(",", ".")
        lines += [f"{start} --> {end}", wrap_line(text, language), ""]
    path.write_text("\n".join(lines), encoding="utf-8-sig")
    return path
