from __future__ import annotations

import itertools
import json
from pathlib import Path

from .audio_repair import RepairParams
from .subtitle_style import SubtitleStyle

GENRES = {  # 曲风: (均衡偏移, 混响, 压缩阈值)
    "抒情": ([2, 2, 1, 0, 0, 0, 1, 1, 0, -1], 0.45, -16),
    "摇滚": ([3, 2, 0, -1, 0, 1, 2, 3, 2, 1], 0.2, -14),
    "民谣": ([1, 1, 0, 0, 1, 1, 1, 1, 0, 0], 0.3, -18),
    "说唱": ([3, 3, 1, 0, 1, 2, 2, 2, 1, 0], 0.1, -12),
    "电音": ([4, 3, 1, 0, 0, 1, 2, 3, 3, 2], 0.35, -12),
    "古风": ([1, 1, 0, 0, 0, 1, 2, 2, 1, 0], 0.55, -18),
    "爵士": ([2, 2, 1, 1, 0, 0, 1, 1, 0, -1], 0.4, -20),
    "蓝调": ([2, 1, 0, 0, 1, 1, 1, 0, 0, -1], 0.35, -18),
    "乡村": ([1, 1, 0, 0, 1, 2, 2, 1, 1, 0], 0.3, -17),
    "金属": ([4, 3, 0, -2, 0, 1, 3, 4, 3, 2], 0.15, -11),
    "流行": ([2, 2, 0, 0, 1, 1, 2, 2, 2, 1], 0.3, -15),
    "R&B": ([3, 2, 1, 0, 0, 1, 1, 2, 1, 0], 0.4, -15),
}
VOICES = {  # 嗓音: (高通, 高频偏移)
    "男声": (65, 0), "女声": (85, 1), "童声": (110, 2),
    "低音": (55, -1), "高音": (95, 2),
}
SCENES = {  # 场景: (降噪, 响度, 宽度)
    "直播": (12, -14, 1.0), "录音棚": (6, -14, 1.15),
    "现场": (10, -15, 1.35), "电话": (8, -16, 0.05),
    "老唱片": (16, -16, 0.7),
}


def generated_audio_templates() -> dict[str, RepairParams]:
    result = {}
    for (genre, (eq, reverb, threshold)), (voice, (highpass, bright)), \
            (scene, (denoise, lufs, width)) in itertools.product(
                GENRES.items(), VOICES.items(), SCENES.items()):
        adjusted = list(eq)
        adjusted[7] += bright
        adjusted[8] += bright
        name = f"{genre}{voice}·{scene}"
        result[name] = RepairParams(
            eq=[float(v) for v in adjusted], highpass=highpass,
            comp_threshold=float(threshold), comp_ratio=3.0,
            gate_threshold=-50, denoise=float(denoise), reverb=reverb,
            width=width, limiter_db=-1, loudness_lufs=float(lufs),
            declick=scene == "老唱片", declip=scene == "老唱片")
    return result


COLORS = [("白", "#FFFFFF"), ("黄", "#FFE600"), ("粉", "#FF6FA5"),
          ("青", "#4DE8FF"), ("红", "#FF4040"), ("绿", "#5CFF7A"),
          ("橙", "#FF9A3D"), ("紫", "#C77DFF"), ("金", "#F5C542"),
          ("蓝", "#5C8CFF")]
OUTLINES = [("黑边", "#000000", False), ("白边", "#FFFFFF", False),
            ("黑底", "#000000", True), ("无边", "#000000", False)]
ANIMATIONS = ["无", "淡入淡出", "逐字出现", "向上滚动"]


def generated_subtitle_styles() -> dict[str, SubtitleStyle]:
    result = {}
    for (color_name, color), (outline_name, outline, background), \
            animation in itertools.product(COLORS, OUTLINES, ANIMATIONS):
        name = f"{color_name}字{outline_name}"
        if animation != "无":
            name += f"·{animation}"
        result[name] = SubtitleStyle(
            text_color=color, sub_color=color, outline_color=outline,
            outline_width=0 if outline_name == "无边" else 3,
            background=background, background_alpha=0x70,
            bold=True, animation=animation)
    return result


def export_templates_json(path: Path) -> Path:
    from dataclasses import asdict
    data = {
        "修音模板": {k: asdict(v)
                   for k, v in generated_audio_templates().items()},
        "字幕样式": {k: asdict(v)
                   for k, v in generated_subtitle_styles().items()},
    }
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1),
                    encoding="utf-8")
    return path
