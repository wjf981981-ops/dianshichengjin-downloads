from __future__ import annotations

import re
import textwrap
from pathlib import Path

from .models import Segment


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
        text = segment_text(seg, language, source_language)
        if clean_text(text):
            lines.append(f"{_lrc_time(seg.start)}{clean_text(text)}")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8-sig")
    return path


def _ass_escape(text: str) -> str:
    return (text.replace("\\", "\\\\").replace("{", "\\{")
            .replace("}", "\\}").replace("\n", "\\N"))


def write_ass(path: Path, segments: list[Segment], burn_language: str,
              source_language: str, width: int, height: int,
              font_size: int = 54) -> Path:
    """双语烧录字幕：译文在上、原文在下（同语言时只显示一行）。"""
    main = max(30, int(font_size * height / 1440)) if height else font_size
    sub = max(24, int(main * 0.78))
    margin_v = max(36, int(height * 0.045))
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Microsoft YaHei UI,{main},&H00FFFFFF,&H000000FF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,3,1,2,60,60,{margin_v},1
Style: Sub,Microsoft YaHei UI,{sub},&H00E8F4FF,&H000000FF,&H00000000,&H90000000,0,0,0,0,100,100,0,0,1,3,1,2,60,60,{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = []
    for seg in segments:
        original = clean_text(seg.text)
        translated = clean_text(segment_text(seg, burn_language, source_language))
        if not original and not translated:
            continue
        start, end = _ass_time(seg.start), _ass_time(max(seg.end, seg.start + 0.4))
        if translated and burn_language != source_language:
            text = _ass_escape(wrap_line(translated, burn_language))
            events.append(
                f"Dialogue: 0,{start},{end},Main,,0,0,{margin_v + sub + 14},,{text}")
            if original:
                text = _ass_escape(wrap_line(original, source_language))
                events.append(f"Dialogue: 0,{start},{end},Sub,,0,0,0,,{text}")
        else:
            text = _ass_escape(wrap_line(translated or original, burn_language))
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
        text = segment_text(seg, language, source_language)
        if not clean_text(text):
            continue
        start = _srt_time(seg.start).replace(",", ".")
        end = _srt_time(max(seg.end, seg.start + 0.4)).replace(",", ".")
        lines += [f"{start} --> {end}", wrap_line(text, language), ""]
    path.write_text("\n".join(lines), encoding="utf-8-sig")
    return path
