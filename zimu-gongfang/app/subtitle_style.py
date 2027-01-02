from __future__ import annotations

import re
from dataclasses import dataclass, replace


@dataclass
class SubtitleStyle:
    font_name: str = "Microsoft YaHei UI"
    font_size: int = 54
    text_color: str = "#FFFFFF"
    sub_color: str = "#E8F4FF"
    outline_color: str = "#000000"
    outline_width: float = 3.0
    background: bool = False
    background_color: str = "#000000"
    background_alpha: int = 0x90  # ASS alpha: 0=不透明 255=全透明
    shadow: float = 1.0
    bold: bool = True
    italic: bool = False
    position: str = "底部"  # 底部 | 顶部 | 中间
    margin_x: int = 60
    margin_y: int = 0  # 0=按画面高度自动
    pos_x: float | None = None  # 拖动定位的相对坐标 0~1
    pos_y: float | None = None
    animation: str = "无"  # 无 | 淡入淡出 | 逐字出现 | 向上滚动


PRESETS: dict[str, SubtitleStyle] = {
    "经典白字黑边": SubtitleStyle(),
    "亮黄字黑边": SubtitleStyle(text_color="#FFE600", sub_color="#FFF6B0"),
    "黑字白底": SubtitleStyle(text_color="#111111", sub_color="#333333",
                            outline_color="#FFFFFF", background=True,
                            background_color="#FFFFFF", background_alpha=0x10,
                            shadow=0),
    "粉色花字": SubtitleStyle(text_color="#FF6FA5", sub_color="#FFC2D6",
                            outline_color="#FFFFFF", outline_width=4),
    "青色描边": SubtitleStyle(text_color="#FFFFFF", sub_color="#D6FBFF",
                            outline_color="#00B8C9", outline_width=4),
    "红字黄边": SubtitleStyle(text_color="#FF2B2B", sub_color="#FF7A5C",
                            outline_color="#FFE600", outline_width=4),
    "半透明黑底白字": SubtitleStyle(background=True, outline_width=1,
                              background_alpha=0x70, shadow=0),
    "金色字幕": SubtitleStyle(text_color="#F5C542", sub_color="#FFE9A8",
                            outline_color="#3A2A00", outline_width=3),
}


def preset_names() -> list[str]:
    from .template_library import generated_subtitle_styles
    return list(PRESETS) + list(generated_subtitle_styles())


def get_preset(name: str) -> SubtitleStyle:
    if name in PRESETS:
        return replace(PRESETS[name])
    from .template_library import generated_subtitle_styles
    generated = generated_subtitle_styles()
    if name in generated:
        return replace(generated[name])
    return replace(PRESETS["经典白字黑边"])


def ass_color(hex_color: str, alpha: int = 0) -> str:
    """#RRGGBB -> ASS &HAABBGGRR。"""
    match = re.fullmatch(r"#?([0-9A-Fa-f]{6})", (hex_color or "").strip())
    if not match:
        return "&H00FFFFFF"
    value = match.group(1)
    r, g, b = value[0:2], value[2:4], value[4:6]
    return f"&H{alpha & 0xFF:02X}{b}{g}{r}".upper()


def alignment_and_margins(style: SubtitleStyle, width: int,
                          height: int) -> tuple[int, int, int, int]:
    """返回 ASS Alignment, MarginL, MarginR, MarginV。"""
    margin_v = style.margin_y or max(36, int(height * 0.045))
    if style.pos_x is not None and style.pos_y is not None:
        col = 0 if style.pos_x < 0.34 else (2 if style.pos_x > 0.66 else 1)
        if style.pos_y < 0.34:
            row, margin_v = 6, int(style.pos_y * height)
        elif style.pos_y > 0.66:
            row, margin_v = 0, int((1 - style.pos_y) * height)
        else:
            row, margin_v = 3, 0
        margin_l = int(style.pos_x * width) if col == 0 else style.margin_x
        margin_r = int((1 - style.pos_x) * width) if col == 2 else style.margin_x
        return row + col + 1, max(0, margin_l), max(0, margin_r), max(0, margin_v)
    alignment = {"底部": 2, "顶部": 8, "中间": 5}.get(style.position, 2)
    if style.position == "中间":
        margin_v = 0
    return alignment, style.margin_x, style.margin_x, margin_v


def style_lines(style: SubtitleStyle, width: int, height: int) -> tuple[str, int, int]:
    """生成 Main/Sub 两条 Style 行，返回 (文本, 主字号, 副字号)。"""
    main = max(20, int(style.font_size * height / 1440)) if height else style.font_size
    sub = max(16, int(main * 0.78))
    alignment, margin_l, margin_r, margin_v = alignment_and_margins(
        style, width, height)
    border_style = 3 if style.background else 1
    back = ass_color(style.background_color, style.background_alpha)
    bold = -1 if style.bold else 0
    italic = -1 if style.italic else 0
    common = (f"{style.font_name},{{size}},{{color}}," f"{ass_color(style.text_color, 0xB0)},"
              f"{ass_color(style.outline_color)},{back},{bold},{italic},"
              f"0,0,100,100,0,0,{border_style},{style.outline_width:g},"
              f"{style.shadow:g},{alignment},{margin_l},{margin_r},"
              f"{margin_v},1")
    lines = ("Style: Main," + common.format(size=main, color=ass_color(style.text_color))
             + "\nStyle: Sub," + common.format(size=sub, color=ass_color(style.sub_color)))
    return lines, main, sub


def animation_tags(style: SubtitleStyle, text: str, start: float, end: float,
                   width: int, height: int, y_offset: int = 0) -> str:
    """每句字幕的动画/定位标签；逐字出现时返回带 \\k 的完整文本。"""
    tags = ""
    if style.pos_x is not None and style.pos_y is not None \
            and style.animation != "向上滚动":
        x, y = int(style.pos_x * width), int(style.pos_y * height) + y_offset
        tags += f"\\pos({x},{y})"
    if style.animation == "淡入淡出":
        tags += "\\fad(200,200)"
    elif style.animation == "向上滚动":
        if style.pos_x is not None and style.pos_y is not None:
            x, y = int(style.pos_x * width), int(style.pos_y * height) + y_offset
        else:
            x = width // 2
            y = height - max(36, int(height * 0.045)) + y_offset
        tags += f"\\move({x},{y + 60},{x},{y},0,400)"
    elif style.animation == "逐字出现":
        plain = text.replace("\\N", "\n")
        chars = [c for c in plain if c != "\n"]
        if chars:
            per = max(5, int((end - start) * 100 / len(chars)))
            body = "".join(
                ("\\N" if c == "\n" else f"{{\\k{per}}}{c}") for c in plain)
            return f"{{{tags}}}{body}" if tags else body
    return f"{{{tags}}}{text}" if tags else text
