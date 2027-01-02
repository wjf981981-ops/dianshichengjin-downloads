from __future__ import annotations

import itertools
import json
import math
from dataclasses import replace
from pathlib import Path

from .audio_repair import RepairParams
from .subtitle_style import SubtitleStyle

# 年龄×性别基础参数（据 修音调研.md 40 组参数表）：
# (说话F0 Hz, 高通, 浑浊切dB, 临场感dB, 压缩比, 启动ms, 释放ms,
#  混响干湿, 音准强度, 音准速度ms)
BASE = {
    ("儿童", "男"): (223, 150, -2.0, 1.5, 2.0, 15, 150, 0.18, 0.70, 80),
    ("儿童", "女"): (223, 150, -2.0, 1.5, 2.0, 15, 150, 0.18, 0.70, 80),
    ("少年", "男"): (160, 100, -2.5, 2.0, 2.5, 12, 130, 0.16, 0.80, 60),
    ("少年", "女"): (210, 120, -2.5, 2.0, 2.5, 12, 130, 0.16, 0.80, 60),
    ("青年", "男"): (120, 80, -3.0, 2.0, 3.0, 10, 110, 0.15, 0.85, 50),
    ("青年", "女"): (205, 110, -3.0, 2.0, 3.0, 10, 110, 0.15, 0.85, 50),
    ("中年", "男"): (118, 80, -3.0, 2.5, 3.0, 12, 120, 0.14, 0.85, 55),
    ("中年", "女"): (195, 105, -3.0, 2.5, 3.0, 12, 120, 0.14, 0.85, 55),
    ("老年", "男"): (145, 90, -2.5, 3.0, 2.5, 15, 150, 0.12, 0.75, 70),
    ("老年", "女"): (185, 100, -2.5, 3.0, 2.5, 15, 150, 0.12, 0.75, 70),
}
# 嗓音修饰：(高通偏移, 125Hz, 250Hz, 4k, 8k, 16k, 压缩比偏移,
#            释放偏移, 混响偏移, 去齿音, 降噪)
VOICE_MOD = {
    "低音浑厚": (-10, 1.5, 0.0, 0.0, 0.0, 0.0, 0.5, 0, -0.02, False, 6),
    "中音磁性": (0, 0.5, 1.0, 0.0, 0.0, 0.0, 0.0, 0, 0.0, False, 6),
    "高音清亮": (0, 0.0, 0.0, -1.0, 0.5, 2.0, -0.5, 0, 0.02, True, 6),
    "沙哑质感": (0, 0.0, -2.0, 0.0, -1.5, -1.0, 0.5, 30, -0.03, True, 10),
}
# 场景层：(混响倍率, 降噪, 响度, 宽度, 噪声门, slap)
SCENES = {
    "录音棚": (1.2, 6, -14, 1.15, 0, False),
    "直播": (0.6, 12, -14, 1.0, -45, False),
    "现场": (1.5, 10, -15, 1.35, 0, True),
}
GENRES = {  # 曲风叠加修饰层: (均衡偏移, 混响偏移, 压缩阈值偏移)
    "抒情": ([2, 2, 1, 0, 0, 0, 1, 1, 0, -1], 0.10, 0),
    "摇滚": ([3, 2, 0, -1, 0, 1, 2, 3, 2, 1], -0.05, 2),
    "民谣": ([1, 1, 0, 0, 1, 1, 1, 1, 0, 0], -0.05, -2),
    "说唱": ([3, 3, 1, 0, 1, 2, 2, 2, 1, 0], -0.08, 4),
    "电音": ([4, 3, 1, 0, 0, 1, 2, 3, 3, 2], 0.05, 4),
    "古风": ([1, 1, 0, 0, 0, 1, 2, 2, 1, 0], 0.12, -2),
    "爵士": ([2, 2, 1, 1, 0, 0, 1, 1, 0, -1], 0.08, -4),
    "蓝调": ([2, 1, 0, 0, 1, 1, 1, 0, 0, -1], 0.05, -2),
    "乡村": ([1, 1, 0, 0, 1, 2, 2, 1, 1, 0], 0.0, -1),
    "金属": ([4, 3, 0, -2, 0, 1, 3, 4, 3, 2], -0.08, 5),
    "流行": ([2, 2, 0, 0, 1, 1, 2, 2, 2, 1], 0.0, 1),
    "R&B": ([3, 2, 1, 0, 0, 1, 1, 2, 1, 0], 0.06, 1),
}


def core_templates() -> dict[str, RepairParams]:
    """40 组核心：年龄5 × 性别2 × 嗓音4，参数按调研表逐组不同。"""
    result = {}
    for (age, gender), base in BASE.items():
        (_f0, highpass, mud, presence, ratio, attack, release,
         reverb, strength, speed) = base
        for voice, mod in VOICE_MOD.items():
            (hp_off, g125, g250, g4k, g8k, g16k, ratio_off,
             release_off, reverb_off, deess, denoise) = mod
            eq = [0.0, 0.0, g125, mud + g250, mud * 0.6, 0.5,
                  presence * 0.7, presence + g4k, presence * 0.5 + g8k,
                  g16k]
            result[f"{age}{gender}·{voice}"] = RepairParams(
                eq=[round(v, 1) for v in eq],
                highpass=max(40, highpass + hp_off),
                comp_threshold=-16.0, comp_ratio=ratio + ratio_off,
                comp_attack=float(attack),
                comp_release=float(release + release_off),
                denoise=float(denoise), deess=deess,
                reverb=round(max(0.0, reverb + reverb_off), 3),
                limiter_db=-1, loudness_lufs=-14,
                autotune_strength=strength, autotune_speed_ms=float(speed))
    return result


def generated_audio_templates() -> dict[str, RepairParams]:
    """120 正式模板：40 核心 × 3 场景（录音棚/直播/现场）。"""
    result = {}
    for name, core in core_templates().items():
        for scene, (wet_mul, denoise, lufs, width, gate, slap) \
                in SCENES.items():
            result[f"{name}·{scene}"] = replace(
                core, eq=list(core.eq),
                reverb=round(min(0.9, core.reverb * wet_mul), 3),
                denoise=float(max(core.denoise, denoise)),
                loudness_lufs=float(lufs), width=width,
                gate_threshold=float(gate), slap_delay=slap)
    return result


def apply_genre(params: RepairParams, genre: str) -> RepairParams:
    """曲风作叠加修饰层，不单独占模板名额。"""
    if genre not in GENRES:
        return replace(params, eq=list(params.eq))
    eq_off, reverb_off, threshold_off = GENRES[genre]
    return replace(
        params,
        eq=[round(a + b * 0.5, 1) for a, b in zip(params.eq, eq_off)],
        reverb=round(max(0.0, min(0.9, params.reverb + reverb_off)), 3),
        comp_threshold=params.comp_threshold + threshold_off)


def recommend_template(f0_median_hz: float, scene: str = "录音棚") -> str:
    """按实测 F0 中位数推荐最接近的年龄/性别核心模板。"""
    if f0_median_hz <= 0:
        return f"青年男·中音磁性·{scene}"
    best, best_diff = None, 1e9
    for (age, gender), base in BASE.items():
        diff = abs(math.log2(f0_median_hz / base[0]))
        if diff < best_diff:
            best, best_diff = (age, gender), diff
    age, gender = best
    return f"{age}{gender}·中音磁性·{scene}"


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
