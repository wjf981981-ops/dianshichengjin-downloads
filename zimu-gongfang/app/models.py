from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

from .subtitle_style import SubtitleStyle

LANGUAGES = {
    "zh": "中文",
    "ko": "韩语",
    "ja": "日语",
    "en": "英语",
}
GOOGLE_CODES = {"zh": "zh-CN", "ko": "ko", "ja": "ja", "en": "en"}


@dataclass
class Segment:
    start: float
    end: float
    text: str
    translations: dict[str, str] = field(default_factory=dict)

    def to_dict(self) -> dict:
        return {
            "start": self.start,
            "end": self.end,
            "text": self.text,
            "translations": self.translations,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Segment":
        return cls(
            start=float(data["start"]),
            end=float(data["end"]),
            text=str(data["text"]),
            translations=dict(data.get("translations") or {}),
        )


@dataclass
class WatermarkBox:
    x: int
    y: int
    w: int
    h: int

    def clamped(self, width: int, height: int) -> "WatermarkBox":
        x = max(1, min(self.x, max(1, width - 3)))
        y = max(1, min(self.y, max(1, height - 3)))
        w = max(2, min(self.w, width - x - 1))
        h = max(2, min(self.h, height - y - 1))
        return WatermarkBox(x, y, w, h)


@dataclass
class JobOptions:
    source: Path
    output_dir: Path
    targets: list[str]
    burn_language: str = "ko"
    mode: str = "burn"  # burn | soft | srt
    resolution: str = "2K"  # 原分辨率 | 720p | 1080p | 2K | 4K
    song_mode: bool = False
    model: str = "medium"
    source_language: str = "auto"
    watermarks: list[WatermarkBox] = field(default_factory=list)
    font_size: int = 54
    subtitle_source: str = "auto"  # auto | existing | voice
    external_subtitle: Path | None = None
    crop_ratio: str = "原画面"
    rotate: int = 0  # 0 | 90 | 180 | 270
    watermark_mode: str = "fixed"  # fixed | ai
    video_bitrate_mbps: float | None = None  # None = 高质量自动
    audio_bitrate_kbps: int = 192
    preview_time: float = 0.0  # 圈选水印的预览时间点
    style: SubtitleStyle | None = None
    translate_online: bool = False  # 默认严格本地，用户勾选才在线
