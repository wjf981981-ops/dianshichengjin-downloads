from __future__ import annotations

import json
import tkinter as tk
from dataclasses import asdict
from pathlib import Path
from tkinter import colorchooser, simpledialog, ttk

from .audio_repair import safe_name, templates_dir
from .subtitle_style import SubtitleStyle, get_preset, preset_names


def _user_styles() -> dict[str, SubtitleStyle]:
    result = {}
    for path in sorted(templates_dir().glob("字幕样式-*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            known = {k: v for k, v in data.items()
                     if k in SubtitleStyle.__dataclass_fields__}
            result[path.stem[5:]] = SubtitleStyle(**known)
        except Exception:
            continue
    return result


class StyleMixin:
    """字幕样式控件与预览拖动移动字幕（与主界面分文件）。"""

    def _build_style_row(self, options) -> None:
        self.subtitle_style = SubtitleStyle()
        self.move_subtitle = tk.BooleanVar(value=False)
        self.sub_pos: tuple[float, float] | None = None
        ttk.Label(options, text="字幕样式").grid(row=4, column=0, padx=12, pady=6)
        self.preset_var = tk.StringVar(value="经典白字黑边")
        self.preset_box = ttk.Combobox(
            options, textvariable=self.preset_var, width=16,
            values=preset_names() + list(_user_styles()))
        self.preset_box.bind(
            "<KeyRelease>",
            lambda _e: self.preset_box.configure(values=[
                n for n in preset_names() + list(_user_styles())
                if self.preset_var.get().strip() in n]
                or preset_names()))
        preset = self.preset_box
        preset.grid(row=4, column=1)
        preset.bind("<<ComboboxSelected>>", self._apply_preset)
        self.color_btn = tk.Button(options, text="文字颜色", width=9,
                                   bg=self.subtitle_style.text_color,
                                   command=self._pick_color)
        self.color_btn.grid(row=4, column=2, padx=6)
        ttk.Label(options, text="字号").grid(row=4, column=3, padx=(8, 4))
        self.font_size_var = tk.StringVar(value="54")
        ttk.Spinbox(options, textvariable=self.font_size_var, from_=20, to=120,
                    width=5).grid(row=4, column=4)
        ttk.Label(options, text="位置").grid(row=4, column=5, padx=(8, 4))
        self.sub_position_var = tk.StringVar(value="底部")
        ttk.Combobox(options, textvariable=self.sub_position_var, width=7,
                     state="readonly",
                     values=["底部", "顶部", "中间"]).grid(row=4, column=6)
        ttk.Label(options, text="动画").grid(row=4, column=7, padx=(8, 4))
        self.sub_animation_var = tk.StringVar(value="无")
        ttk.Combobox(options, textvariable=self.sub_animation_var, width=10,
                     state="readonly",
                     values=["无", "淡入淡出", "逐字出现",
                             "向上滚动"]).grid(row=4, column=8, padx=6)
        ttk.Button(options, text="另存样式", command=self._save_style).grid(
            row=4, column=9, padx=4)

    def _save_style(self) -> None:
        name = simpledialog.askstring("另存样式", "样式名字")
        if not name:
            return
        style = self.collect_style()
        path = templates_dir() / f"字幕样式-{safe_name(name)}.json"
        path.write_text(json.dumps(asdict(style), ensure_ascii=False, indent=1),
                        encoding="utf-8")
        self.preset_box.configure(values=preset_names() + list(_user_styles()))
        self.preset_var.set(safe_name(name))

    def _apply_preset(self, _event=None) -> None:
        name = self.preset_var.get()
        self.subtitle_style = _user_styles().get(name) or get_preset(name)
        self.color_btn.configure(bg=self.subtitle_style.text_color)
        self._draw_subtitle_sample()

    def _pick_color(self) -> None:
        _rgb, hex_color = colorchooser.askcolor(
            color=self.subtitle_style.text_color, title="选择文字颜色")
        if hex_color:
            self.subtitle_style.text_color = hex_color.upper()
            self.color_btn.configure(bg=hex_color)
            self._draw_subtitle_sample()

    def collect_style(self) -> SubtitleStyle:
        style = self.subtitle_style
        try:
            style.font_size = max(20, min(120, int(self.font_size_var.get())))
        except ValueError:
            style.font_size = 54
        style.position = self.sub_position_var.get()
        style.animation = self.sub_animation_var.get()
        if self.sub_pos:
            style.pos_x, style.pos_y = self.sub_pos
        else:
            style.pos_x = style.pos_y = None
        return style

    def _toggle_move_subtitle(self) -> None:
        if self.move_subtitle.get():
            self._log("拖动预览画面里的字幕条改变位置")
            self._draw_subtitle_sample()
        else:
            self.canvas.delete("subtitle")

    def _canvas_size(self) -> tuple[float, float]:
        if self.preview_size[0] and self.preview_scale:
            return (self.preview_size[0] / self.preview_scale,
                    self.preview_size[1] / self.preview_scale)
        return (max(1, self.canvas.winfo_width()),
                max(1, self.canvas.winfo_height()))

    def _subtitle_xy(self) -> tuple[float, float]:
        width, height = self._canvas_size()
        ox, oy = getattr(self, "preview_offset", (0, 0))
        if self.sub_pos:
            return ox + self.sub_pos[0] * width, oy + self.sub_pos[1] * height
        y = {"底部": 0.88, "顶部": 0.10, "中间": 0.5}[self.sub_position_var.get()]
        return ox + width / 2, oy + y * height

    def _draw_subtitle_sample(self) -> None:
        old = self.canvas.find_withtag("subtitle")  # 先画新再删旧，不闪
        if not self.move_subtitle.get():
            for item in old:
                self.canvas.delete(item)
            return
        x, y = self._subtitle_xy()
        style = self.subtitle_style
        self.canvas.create_rectangle(
            x - 150, y - 18, x + 150, y + 18, fill="#000000",
            stipple="gray50", outline="", tags="subtitle")
        self.canvas.create_text(
            x, y, text="字幕示例 Subtitle", fill=style.text_color,
            font=("Microsoft YaHei UI", 16, "bold"), tags="subtitle")
        for item in old:
            self.canvas.delete(item)

    def _move_subtitle_to(self, event) -> None:
        width, height = self._canvas_size()
        ox, oy = getattr(self, "preview_offset", (0, 0))
        self.sub_pos = (min(0.98, max(0.02, (event.x - ox) / width)),
                        min(0.98, max(0.02, (event.y - oy) / height)))
        # Canvas 重绘合并：拖动连发只排一次 idle 重绘
        if not getattr(self, "_sub_redraw_pending", False):
            self._sub_redraw_pending = True
            self.after_idle(self._redraw_subtitle)

    def _redraw_subtitle(self) -> None:
        self._sub_redraw_pending = False
        self._draw_subtitle_sample()
