from __future__ import annotations

import tempfile
import threading
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

from .media import AUDIO_EXTS, VIDEO_EXTS, extract_frame, probe
from .models import LANGUAGES, JobOptions, WatermarkBox
from .pipeline import run_job
from .gui_actions import AudioActionsMixin, VideoActionsMixin
from .gui_build import BuildMixin
from .gui_common import ShellMixin
from .gui_style import StyleMixin
from .watermark import detect_watermark


class App(VideoActionsMixin, AudioActionsMixin, BuildMixin, StyleMixin,
          ShellMixin, tk.Tk):
    """爱飞视频工具：字幕/翻译/去水印/剪辑/编码/抽音频换音轨/朗读。
    修音功能在独立的「爱飞修音」（tune_main.py），共用 app 底层。"""

    app_name = "爱飞视频工具"
    icon_file = "icon.ico"

    def __init__(self) -> None:
        super().__init__()
        self._init_shell("爱飞视频工具", "1060x860", (880, 600))
        self.watermarks: list[WatermarkBox] = []
        self.preview_image = None
        self.preview_scale = 1.0
        self.preview_size = (0, 0)
        self.drag_start: tuple[int, int] | None = None
        self._build()
        self.after(120, self._poll)

    def _build(self) -> None:
        pad = {"padx": 10, "pady": 6}
        body = self._build_shell()
        self._build_source_rows(
            body, "视频/歌曲", self._pick_source,
            str(Path.home() / "Videos" / "爱飞视频工具输出"))

        options = ttk.LabelFrame(body, text="字幕")
        options.pack(fill="x", **pad)
        self.target_vars = {}
        for i, (code, name) in enumerate(LANGUAGES.items()):
            var = tk.BooleanVar(value=code in {"ko", "ja", "en"})
            self.target_vars[code] = var
            ttk.Checkbutton(options, text=name, variable=var).grid(
                row=0, column=i, padx=12, pady=6, sticky="w")
        ttk.Label(options, text="烧录语言").grid(row=0, column=4, padx=(24, 4))
        self.burn_var = tk.StringVar(value="韩语")
        ttk.Combobox(options, textvariable=self.burn_var, width=8, state="readonly",
                     values=list(LANGUAGES.values())).grid(row=0, column=5)
        self.mode_var = tk.StringVar(value="burn")
        for i, (value, name) in enumerate(
                [("burn", "烧录双语"), ("soft", "多轨字幕"), ("srt", "只出字幕文件")]):
            ttk.Radiobutton(options, text=name, value=value,
                            variable=self.mode_var).grid(row=1, column=i, padx=12, pady=6)
        ttk.Label(options, text="分辨率").grid(row=1, column=3, padx=(12, 4))
        self.resolution_var = tk.StringVar(value="2K")
        ttk.Combobox(options, textvariable=self.resolution_var, width=8,
                     state="readonly",
                     values=["原分辨率", "720p", "1080p", "2K", "4K"]).grid(
            row=1, column=4, padx=4)
        self.song_var = tk.BooleanVar(value=False)
        ttk.Checkbutton(options, text="歌曲模式", variable=self.song_var).grid(
            row=1, column=5, padx=12)
        ttk.Label(options, text="识别模型").grid(row=1, column=6)
        self.model_var = tk.StringVar(value="medium")
        ttk.Combobox(options, textvariable=self.model_var, width=16, state="readonly",
                     values=["small", "medium", "large-v3-turbo"]).grid(
            row=1, column=7, padx=6)

        ttk.Label(options, text="字幕来源").grid(row=2, column=0, padx=12, pady=6)
        self.sub_source_var = tk.StringVar(value="自动")
        ttk.Combobox(options, textvariable=self.sub_source_var, width=10,
                     state="readonly",
                     values=["自动", "已有字幕", "声音识别"]).grid(row=2, column=1)
        ttk.Label(options, text="原语言").grid(row=2, column=2, padx=(12, 4))
        self.src_lang_var = tk.StringVar(value="自动")
        ttk.Combobox(options, textvariable=self.src_lang_var, width=8,
                     state="readonly",
                     values=["自动", "中文", "韩语", "日语", "英语"]).grid(
            row=2, column=3)
        ttk.Label(options, text="外挂字幕").grid(row=2, column=4, padx=(12, 4))
        self.ext_sub_var = tk.StringVar()
        ttk.Entry(options, textvariable=self.ext_sub_var, width=28).grid(
            row=2, column=5, columnspan=2, sticky="ew")
        ttk.Button(options, text="选择字幕文件",
                   command=self._pick_subtitle).grid(row=2, column=7, padx=6)

        ttk.Button(options, text="导入字幕", command=self._import_subtitle).grid(
            row=3, column=0, padx=12, pady=6)
        ttk.Label(options, text="导出格式").grid(row=3, column=1, padx=(12, 4))
        self.export_fmt = tk.StringVar(value="SRT")
        ttk.Combobox(options, textvariable=self.export_fmt, width=7,
                     state="readonly",
                     values=["SRT", "ASS", "VTT", "LRC"]).grid(row=3, column=2)
        ttk.Button(options, text="导出字幕", command=self._export_subtitle).grid(
            row=3, column=3, padx=6)
        ttk.Button(options, text="批量编辑字幕",
                   command=self._batch_edit).grid(row=3, column=4, padx=6)
        self.translate_online_var = tk.BooleanVar(value=False)
        ttk.Checkbutton(options, text="允许在线翻译",
                        variable=self.translate_online_var).grid(
            row=3, column=5, padx=12)
        self._build_style_row(options)

        mark = ttk.LabelFrame(body, text="水印 / AI擦除不要的东西")
        mark.pack(fill="both", expand=True, **pad)
        bar = ttk.Frame(mark)
        bar.pack(fill="x")
        ttk.Button(bar, text="预览画面", command=self._preview).pack(side="left", padx=6, pady=6)
        ttk.Button(bar, text="自动找水印", command=self._auto_mark).pack(side="left", padx=6)
        ttk.Button(bar, text="清除框", command=self._clear_marks).pack(side="left", padx=6)
        ttk.Checkbutton(bar, text="移动字幕", variable=self.move_subtitle,
                        command=self._toggle_move_subtitle).pack(side="left", padx=6)
        self.mark_label = ttk.Label(bar, text="未选框")
        self.mark_label.pack(side="left", padx=12)
        ttk.Label(bar, text="去除方式").pack(side="left", padx=(16, 4))
        self.mark_mode_var = tk.StringVar(value="AI修复（移动水印/擦除物体）")
        ttk.Combobox(bar, textvariable=self.mark_mode_var, width=18,
                     state="readonly",
                     values=["AI修复（移动水印/擦除物体）", "快速修复（固定水印）"]).pack(side="left")
        self.canvas = tk.Canvas(mark, bg="#111827", height=170, highlightthickness=0)
        self.canvas.pack(fill="both", expand=True, padx=6, pady=6)
        self.canvas.bind("<ButtonPress-1>", self._drag_begin)
        self.canvas.bind("<B1-Motion>", self._drag_move)
        self.canvas.bind("<ButtonRelease-1>", self._drag_end)

        self._build_video_audio(body, pad)
        tts = ttk.LabelFrame(body, text="文本朗读")
        tts.pack(fill="x", **pad)
        ttk.Button(tts, text="文本朗读（后续）",
                   command=self._tts_later).grid(row=0, column=0, padx=6, pady=6)
        ttk.Label(tts, text="字幕配音朗读还没接通，做好了在这里用").grid(
            row=0, column=1, padx=6)

    def _pick_source(self) -> None:
        exts = " ".join(f"*{e}" for e in sorted(VIDEO_EXTS | AUDIO_EXTS))
        path = filedialog.askopenfilename(
            title="选择视频或歌曲",
            filetypes=[("视频/歌曲", exts), ("所有文件", "*.*")])
        if path:
            self.source_var.set(path)
            self.song_var.set(Path(path).suffix.lower() in AUDIO_EXTS)

    def _preview(self) -> None:
        source = self._source_path()
        if source is None:
            return
        try:
            info = probe(source)
            if not info.has_video:
                messagebox.showinfo("爱飞视频工具", "歌曲没有画面，不用水印框")
                return
            frame = Path(tempfile.gettempdir()) / "爱飞视频工具预览.jpg"
            self.preview_time = info.duration * 0.25
            extract_frame(source, self.preview_time, frame, max_width=880)
            from PIL import Image, ImageTk
            pil = Image.open(frame)
            image = ImageTk.PhotoImage(pil)
            self.preview_image = image
            self.preview_size = (info.width, info.height)
            self.preview_scale = info.width / pil.width
            self.canvas.delete("all")
            self.canvas.create_image(0, 0, anchor="nw", image=image)
            self.canvas.configure(scrollregion=(0, 0, pil.width, pil.height))
            self._draw_marks()
            self._draw_subtitle_sample()
            self._log("在画面上拖框圈住水印")
        except Exception as exc:
            messagebox.showerror("爱飞视频工具", str(exc))

    def _auto_mark(self) -> None:
        source = self._source_path()
        if source is None:
            return
        self._log("正在找水印…")

        def work() -> None:
            try:
                info = probe(source)
                box = detect_watermark(source, info)
                self.messages.put(("mark", box))
            except Exception as exc:
                self.messages.put(("error", str(exc)))

        threading.Thread(target=work, daemon=True).start()

    def _clear_marks(self) -> None:
        self.watermarks.clear()
        self.mark_label.configure(text="未选框")
        self._draw_marks()

    def _draw_marks(self) -> None:
        self.canvas.delete("mark")
        for box in self.watermarks:
            s = self.preview_scale or 1
            self.canvas.create_rectangle(
                box.x / s, box.y / s, (box.x + box.w) / s, (box.y + box.h) / s,
                outline="#ff3355", width=2, tags="mark")

    def _drag_begin(self, event) -> None:
        if self.move_subtitle.get():
            self._move_subtitle_to(event)
            return
        self.drag_start = (self.canvas.canvasx(event.x),
                           self.canvas.canvasy(event.y))

    def _drag_move(self, event) -> None:
        if self.move_subtitle.get():
            self._move_subtitle_to(event)
            return
        if not self.drag_start:
            return
        self.canvas.delete("drag")
        self.canvas.create_rectangle(*self.drag_start,
                                     self.canvas.canvasx(event.x),
                                     self.canvas.canvasy(event.y),
                                     outline="#ff3355", width=2, tags="drag")

    def _drag_end(self, event) -> None:
        if self.move_subtitle.get():
            self._move_subtitle_to(event)
            return
        if not self.drag_start or not self.preview_size[0]:
            return
        x0, y0 = self.drag_start
        self.drag_start = None
        self.canvas.delete("drag")
        s = self.preview_scale
        ex, ey = self.canvas.canvasx(event.x), self.canvas.canvasy(event.y)
        box = WatermarkBox(int(min(x0, ex) * s), int(min(y0, ey) * s),
                           int(abs(ex - x0) * s), int(abs(ey - y0) * s))
        if box.w >= 8 and box.h >= 6:
            self.watermarks.append(box.clamped(*self.preview_size))
            self.mark_label.configure(text=f"已选 {len(self.watermarks)} 个水印框")
            self._draw_marks()

    def _tts_later(self) -> None:
        messagebox.showinfo("爱飞视频工具",
                            "文本朗读还没接通，做好了会放在这里")

    def _on_mark(self, payload) -> None:
        if payload is None:
            self._log("没自动找到水印，请预览画面手动拖框")
        else:
            self.watermarks = [payload]
            self.mark_label.configure(text="已选 1 个水印框（可预览确认）")
            self._preview()

    def _start(self) -> None:
        source = self._source_path()
        if source is None:
            return
        targets = [c for c, v in self.target_vars.items() if v.get()]
        if not targets:
            messagebox.showwarning("爱飞视频工具", "至少选一种字幕语言")
            return
        burn = next(c for c, n in LANGUAGES.items() if n == self.burn_var.get())
        if burn not in targets:
            targets.append(burn)
        options = JobOptions(
            source=source, output_dir=Path(self.output_var.get().strip()),
            targets=targets, burn_language=burn, mode=self.mode_var.get(),
            resolution=self.resolution_var.get(),
            song_mode=self.song_var.get(),
            model=self.model_var.get(), watermarks=list(self.watermarks),
            subtitle_source={"自动": "auto", "已有字幕": "existing",
                             "声音识别": "voice"}[self.sub_source_var.get()],
            source_language={"自动": "auto", "中文": "zh", "韩语": "ko",
                             "日语": "ja", "英语": "en"}[self.src_lang_var.get()],
            external_subtitle=(Path(self.ext_sub_var.get().strip())
                               if self.ext_sub_var.get().strip() else None),
            crop_ratio=self.crop_var.get(), rotate=self._rotate_degrees(),
            watermark_mode=("ai" if self.mark_mode_var.get().startswith("AI")
                            else "fixed"),
            preview_time=getattr(self, "preview_time", 0.0),
            video_bitrate_mbps=self._bitrates()[0],
            audio_bitrate_kbps=self._bitrates()[1],
            style=self.collect_style(),
            translate_online=self.translate_online_var.get())
        self._run_task(lambda r, log, prog: run_job(options, r, log, prog))

def main() -> None:
    App().mainloop()
