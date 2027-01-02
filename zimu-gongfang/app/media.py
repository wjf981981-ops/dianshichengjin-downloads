from __future__ import annotations

import json
import shutil
import subprocess
from dataclasses import dataclass, field
from pathlib import Path

from .models import WatermarkBox

VIDEO_EXTS = {".mp4", ".mkv", ".mov", ".avi", ".webm", ".m4v", ".ts", ".wmv", ".flv"}
AUDIO_EXTS = {".mp3", ".wav", ".flac", ".m4a", ".aac", ".ogg", ".opus", ".wma"}


def find_tool(name: str) -> str:
    found = shutil.which(name)
    if found:
        return found
    for candidate in (Path(__file__).resolve().parent.parent / "bin" / f"{name}.exe",
                      Path(__file__).resolve().parent.parent / "bin" / name):
        if candidate.exists():
            return str(candidate)
    raise RuntimeError(f"找不到 {name}，软件文件可能损坏，请重新安装爱飞视频工具")


@dataclass
class MediaInfo:
    duration: float
    width: int
    height: int
    has_video: bool
    has_audio: bool
    video_codec: str = ""
    audio_codec: str = ""
    subtitle_codecs: list[str] = field(default_factory=list)
    subtitle_streams: list[tuple[int, str]] = field(default_factory=list)
    fps: float = 0.0
    # 全流清单：[{index, codec_type, codec_name, language, title, detail}]
    streams: list[dict] = field(default_factory=list)

    def stream_summary(self) -> list[str]:
        """人话流清单，一行一条流，供日志/界面直接显示。"""
        names = {"video": "视频", "audio": "音频", "subtitle": "字幕",
                 "data": "数据", "attachment": "附件"}
        lines = []
        for s in self.streams:
            kind = names.get(s.get("codec_type") or "", s.get("codec_type") or "?")
            extra = " ".join(x for x in (s.get("language") or "",
                                         s.get("title") or "",
                                         s.get("detail") or "") if x)
            lines.append(f"流{s.get('index')} {kind} {s.get('codec_name') or '?'}"
                         + (f"（{extra}）" if extra else ""))
        return lines

    @property
    def has_text_subtitle(self) -> bool:
        return any(c in TEXT_SUBTITLE_CODECS for c in self.subtitle_codecs)


TEXT_SUBTITLE_CODECS = {"subrip", "srt", "ass", "ssa", "mov_text", "webvtt",
                        "text", "tx3g"}


def probe(path: Path) -> MediaInfo:
    cmd = [find_tool("ffprobe"), "-v", "error", "-show_streams",
           "-show_format", "-of", "json", str(path)]
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                            errors="replace")
    if result.returncode != 0:
        raise RuntimeError(f"读不了这个文件：{result.stderr.strip()[:300]}")
    data = json.loads(result.stdout or "{}")
    streams = data.get("streams") or []
    video = next((s for s in streams if s.get("codec_type") == "video"
                  and not (s.get("disposition") or {}).get("attached_pic")), None)
    audio = next((s for s in streams if s.get("codec_type") == "audio"), None)
    duration = float((data.get("format") or {}).get("duration") or 0)
    if not duration and streams:
        duration = max(float(s.get("duration") or 0) for s in streams)
    fps = 0.0
    if video:
        rate = str(video.get("avg_frame_rate") or "0/1")
        try:
            num, den = rate.split("/")
            fps = float(num) / float(den) if float(den) else 0.0
        except (ValueError, ZeroDivisionError):
            fps = 0.0
    return MediaInfo(
        duration=duration,
        width=int((video or {}).get("width") or 0),
        height=int((video or {}).get("height") or 0),
        has_video=video is not None,
        has_audio=audio is not None,
        video_codec=str((video or {}).get("codec_name") or ""),
        audio_codec=str((audio or {}).get("codec_name") or ""),
        subtitle_codecs=[str(s.get("codec_name") or "") for s in streams
                         if s.get("codec_type") == "subtitle"],
        subtitle_streams=[(int(s.get("index") or 0),
                           str(s.get("codec_name") or ""))
                          for s in streams
                          if s.get("codec_type") == "subtitle"],
        fps=fps,
        streams=[_stream_entry(s) for s in streams],
    )


def _stream_entry(s: dict) -> dict:
    tags = s.get("tags") or {}
    detail = ""
    if s.get("codec_type") == "video":
        detail = f"{s.get('width') or 0}x{s.get('height') or 0}"
    elif s.get("codec_type") == "audio":
        detail = (f"{s.get('channels') or 0}声道 "
                  f"{s.get('sample_rate') or 0}Hz").strip()
    return {"index": int(s.get("index") or 0),
            "codec_type": str(s.get("codec_type") or ""),
            "codec_name": str(s.get("codec_name") or ""),
            "language": str(tags.get("language") or ""),
            "title": str(tags.get("title") or ""),
            "detail": detail}


RESOLUTIONS = {"720p": (1280, 720), "1080p": (1920, 1080),
               "2K": (2560, 1440), "4K": (3840, 2160)}


def target_size(width: int, height: int, resolution: str) -> tuple[int, int]:
    size = RESOLUTIONS.get(resolution)
    if not size or width <= 0 or height <= 0:
        return (max(2, width // 2 * 2), max(2, height // 2 * 2))
    long_side, short_side = size
    if width >= height:
        return (long_side, short_side)
    return (short_side, long_side)


def extract_frame(source: Path, at_seconds: float, out: Path,
                  max_width: int = 960) -> Path:
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-ss", f"{at_seconds:.2f}",
           "-i", str(source), "-frames:v", "1",
           "-vf", f"scale='min({max_width},iw)':-2", str(out)]
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                            errors="replace")
    if result.returncode != 0 or not out.exists():
        raise RuntimeError("截取预览画面失败")
    return out


def _escape_filter_path(path: Path) -> str:
    text = str(path.resolve()).replace("\\", "/")
    return text.replace(":", "\\:").replace("'", "\\'")


def build_video_filter(info: MediaInfo, watermarks: list[WatermarkBox],
                       resolution: str, ass_path: Path | None,
                       crop_ratio: str = "原画面", rotate: int = 0) -> str:
    parts: list[str] = []
    for box in watermarks:
        b = box.clamped(info.width, info.height)
        parts.append(f"delogo=x={b.x}:y={b.y}:w={b.w}:h={b.h}:show=0")
    parts += crop_rotate_filters(info, crop_ratio, rotate)
    eff_w, eff_h = effective_size(info.width, info.height, crop_ratio, rotate)
    out_w, out_h = target_size(eff_w, eff_h, resolution)
    if resolution in RESOLUTIONS:
        parts.append(
            f"scale={out_w}:{out_h}:force_original_aspect_ratio=decrease:flags=lanczos")
        parts.append(f"pad={out_w}:{out_h}:(ow-iw)/2:(oh-ih)/2:black")
        if eff_w < out_w or eff_h < out_h:
            parts.append("unsharp=5:5:0.6:5:5:0.0")
    else:
        parts.append(f"scale={out_w}:{out_h}:flags=lanczos")
    parts.append("setsar=1")
    if ass_path is not None:
        parts.append(f"subtitles='{_escape_filter_path(ass_path)}'")
    parts.append("format=yuv420p")
    return ",".join(parts)


def qsv_available() -> bool:
    """Intel Arc / 核显硬件编码探针：真编一小段，成功才用。"""
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-f", "lavfi",
           "-i", "testsrc=size=320x240:rate=10:duration=0.3",
           "-c:v", "h264_qsv", "-f", "null", "-"]
    try:
        result = subprocess.run(cmd, capture_output=True, timeout=30)
        return result.returncode == 0
    except Exception:
        return False


def video_encoder_args(use_qsv: bool,
                       bitrate_mbps: float | None = None) -> list[str]:
    if bitrate_mbps:
        rate = f"{bitrate_mbps:g}M"
        buf = f"{bitrate_mbps * 2:g}M"
        if use_qsv:
            return ["-c:v", "h264_qsv", "-b:v", rate, "-maxrate", rate,
                    "-bufsize", buf, "-preset", "medium"]
        return ["-c:v", "libx264", "-preset", "medium", "-b:v", rate,
                "-maxrate", rate, "-bufsize", buf]
    if use_qsv:
        return ["-c:v", "h264_qsv", "-global_quality", "19",
                "-look_ahead", "1", "-preset", "medium"]
    return ["-c:v", "libx264", "-preset", "medium", "-crf", "18"]


CROP_RATIOS = {"原画面": None, "16:9": (16, 9), "9:16": (9, 16),
               "1:1": (1, 1), "4:3": (4, 3), "3:4": (3, 4)}


def crop_size(width: int, height: int, ratio: str) -> tuple[int, int]:
    target = CROP_RATIOS.get(ratio)
    if not target or width <= 0 or height <= 0:
        return width, height
    rw, rh = target
    if width / height > rw / rh:
        return int(height * rw / rh) // 2 * 2, height // 2 * 2
    return width // 2 * 2, int(width * rh / rw) // 2 * 2


def effective_size(width: int, height: int, ratio: str,
                   rotate: int) -> tuple[int, int]:
    w, h = crop_size(width, height, ratio)
    if rotate in (90, 270):
        return h, w
    return w, h


def crop_rotate_filters(info: MediaInfo, ratio: str, rotate: int) -> list[str]:
    parts: list[str] = []
    w, h = crop_size(info.width, info.height, ratio)
    if (w, h) != (info.width, info.height):
        parts.append(f"crop={w}:{h}")
    if rotate == 90:
        parts.append("transpose=1")
    elif rotate == 180:
        parts.append("hflip,vflip")
    elif rotate == 270:
        parts.append("transpose=2")
    return parts


def unique_path(path: Path) -> Path:
    """同名成品不覆盖：自动加 (2)(3)…，原子占位防并发撞名。

    用 O_CREAT|O_EXCL 先建空占位文件，后续写入直接覆盖占位；
    冲突再多也继续加后缀，永不退回原路径覆盖已有文件。
    """
    import os
    path.parent.mkdir(parents=True, exist_ok=True)
    candidate, index = path, 2
    while True:
        try:
            fd = os.open(candidate, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
            os.close(fd)
            return candidate
        except FileExistsError:
            candidate = path.with_name(
                f"{path.stem} ({index}){path.suffix}")
            index += 1
