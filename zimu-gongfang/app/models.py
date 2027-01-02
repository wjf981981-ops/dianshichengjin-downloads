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


# 四分类（GPT 方案）：人物对话 / 唱词 / 背景 / 待确认。
# kind 是旧字段（speech/lyric/background/uncertain），与 category 双向同步，
# 旧代码读写 kind、新代码读写 category，数据里两个都存，不会互相打架。
CATEGORIES = ("DIALOGUE", "SINGING", "BACKGROUND", "UNCERTAIN")
CATEGORY_TO_KIND = {"DIALOGUE": "speech", "SINGING": "lyric",
                    "BACKGROUND": "background", "UNCERTAIN": "uncertain"}
KIND_TO_CATEGORY = {v: k for k, v in CATEGORY_TO_KIND.items()}
CATEGORY_LABELS = {"DIALOGUE": "人物对话", "SINGING": "唱词",
                   "BACKGROUND": "背景", "UNCERTAIN": "待确认"}


def normalize_category(value: str | None) -> str:
    """DIALOGUE/speech/对话 等写法统一成四分类大写名；认不出归待确认。"""
    text = str(value or "").strip()
    if text.upper() in CATEGORY_TO_KIND:
        return text.upper()
    return KIND_TO_CATEGORY.get(text.lower(), "UNCERTAIN")


class Segment:
    """一句字幕。kind 与 category 是同一分类的两种写法，改一个另一个跟随。"""

    def __init__(self, start: float, end: float, text: str,
                 translations: dict[str, str] | None = None,
                 kind: str = "uncertain", kind_confidence: float = 0.0,
                 category: str | None = None, source: str = "",
                 review_reason: str = ""):
        self.start = float(start)
        self.end = float(end)
        self.text = text
        self.translations = dict(translations or {})
        self.kind_confidence = float(kind_confidence or 0.0)
        # source: mix 原声主识别 | vocals 人声辅助 | vad+vocals 补漏等
        self.source = source
        self.review_reason = review_reason
        self._category = normalize_category(
            category if category is not None else kind)

    @property
    def category(self) -> str:
        return self._category

    @category.setter
    def category(self, value: str) -> None:
        self._category = normalize_category(value)

    @property
    def kind(self) -> str:
        return CATEGORY_TO_KIND[self._category]

    @kind.setter
    def kind(self, value: str) -> None:
        self._category = normalize_category(value)

    def set_category(self, category: str,
                     confidence: float | None = None,
                     reason: str = "") -> "Segment":
        self.category = category
        if confidence is not None:
            self.kind_confidence = float(confidence)
        if reason:
            self.review_reason = reason
        return self

    def __repr__(self) -> str:
        return (f"Segment({self.start:.2f}, {self.end:.2f}, "
                f"{self.text!r}, category={self._category!r})")

    def to_dict(self) -> dict:
        return {
            "start": self.start,
            "end": self.end,
            "text": self.text,
            "translations": self.translations,
            "kind": self.kind,
            "category": self.category,
            "kind_confidence": self.kind_confidence,
            "source": self.source,
            "review_reason": self.review_reason,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Segment":
        return cls(
            start=float(data["start"]),
            end=float(data["end"]),
            text=str(data["text"]),
            translations=dict(data.get("translations") or {}),
            kind=str(data.get("kind") or "uncertain"),
            kind_confidence=float(data.get("kind_confidence") or 0.0),
            category=data.get("category"),
            source=str(data.get("source") or ""),
            review_reason=str(data.get("review_reason") or ""),
        )


class SegmentList(list):
    """识别结果列表（普通 list 的兼容超集）。

    transcribe 返回 (SegmentList, 语言)，旧调用方解包/迭代/传翻译都不变；
    dialogue_only 时主列表只含确认对话，UNCERTAIN 复核段挂在
    review_segments 上，all_segments 是过滤前的全部分类段。
    pipeline 后续只需 outputs.review_segments =
    getattr(segments, "review_segments", []) 即可把复核段带到界面。
    """

    def __init__(self, items=(), review_segments=None, all_segments=None,
                 audit: dict | None = None):
        super().__init__(items)
        self.review_segments: list[Segment] = list(review_segments or [])
        self.all_segments: list[Segment] = list(
            all_segments if all_segments is not None else self)
        self.audit: dict = dict(audit or {})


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
    split_kinds: bool = True  # 唱词/语音分开分类、翻译、轨道与导出
    # dialogue 只翻译人物对话（默认，唱词不进字幕）| split 分别翻译 | all 一起翻译
    translate_scope: str = "dialogue"
    export_subtitle_files: bool = False  # 默认只出成品视频，勾选才另出字幕文件
    vocal_separation: bool = True  # 歌曲/背景音乐先分离人声再识别对话与唱词
