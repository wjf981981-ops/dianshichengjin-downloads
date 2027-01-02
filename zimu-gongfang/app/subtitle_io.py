from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path
from typing import Callable

from .media import find_tool, probe, unique_path
from .models import Segment
from .subtitles import (guess_language, load_subtitle_file, write_ass,
                        write_lrc, write_srt, write_vtt)

LogFn = Callable[[str], None]
TEXT_CODECS = {"subrip", "srt", "ass", "ssa", "mov_text", "webvtt", "text",
               "tx3g"}


def read_subtitles(source: Path, external: Path | None) -> list[Segment]:
    """导入字幕：外挂文件优先，其次视频内嵌文字字幕轨。"""
    if external and external.exists():
        segments = load_subtitle_file(external)
        if not segments:
            raise RuntimeError("字幕文件里没读到字幕")
        return segments
    info = probe(source)
    text_tracks = [(i, c) for i, c in info.subtitle_streams
                   if c in TEXT_CODECS]
    if not text_tracks:
        raise RuntimeError("这个视频没有可导出的文字字幕（图片字幕读不出文字）")
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "embedded.srt"
        result = subprocess.run(
            [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
             "-map", f"0:{text_tracks[0][0]}", "-c:s", "srt", str(out)],
            capture_output=True, text=True, encoding="utf-8", errors="replace")
        if result.returncode != 0 or not out.exists():
            raise RuntimeError("导出内嵌字幕失败")
        return load_subtitle_file(out)


def export_subtitles(source: Path, external: Path | None, output_dir: Path,
                     fmt: str, log: LogFn) -> Path:
    segments = read_subtitles(source, external)
    language = guess_language(segments)
    fmt = fmt.upper()
    output = unique_path(output_dir / f"{source.stem}.字幕.{fmt.lower()}")
    if fmt == "SRT":
        write_srt(output, segments, language, language)
    elif fmt == "VTT":
        write_vtt(output, segments, language, language)
    elif fmt == "LRC":
        write_lrc(output, segments, language, language)
    elif fmt == "ASS":
        info = probe(source)
        write_ass(output, segments, language, language,
                  info.width or 1920, info.height or 1080)
    else:
        raise RuntimeError(f"不支持的字幕格式：{fmt}")
    log(f"已导出字幕 {len(segments)} 句到 {output.name}")
    return output
