from __future__ import annotations
import tempfile, threading, tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk
from .media import AUDIO_EXTS, VIDEO_EXTS, extract_frame, probe
from .models import LANGUAGES, JobOptions, WatermarkBox
from .pipeline import run_job
from .gui_actions import AudioActionsMixin, VideoActionsMixin
from .gui_build import BuildMixin
from .gui_common import ShellMixin
from .gui_style import StyleMixin
from .subtitle_io import read_subtitles
from .timeline_view import TimelineView
from .tutorial import VIDEO_STEPS  # noqa
from .watermark import detect_watermark
class App(VideoActionsMixin, AudioActionsMixin, BuildMixin, StyleMixin,
          ShellMixin, tk.Tk):
    """爱飞视频工具：字幕/翻译/去水印/剪辑/编码/抽音频换音轨/朗读。
    修音功能在独立的「爱飞修音」（tune_main.py），共用 app 底层。"""
    app_name, icon_file = "爱飞视频工具", "icon.ico"
    start_text, tutorial_steps = "一键翻译加字幕", VIDEO_STEPS
    def __init__(self) -> None:
        super().__init__()
        self._init_shell("爱飞视频工具", "1180x840", (980, 640))
        self.watermarks: list[WatermarkBox] = []
        self.preview_image, self.preview_scale = None, 1.0
        self.preview_size = self.preview_offset = (0, 0)
        self._preview_token = 0
        self._preview_busy, self._pending_seek = False, None
        self.drag_start: tuple[int, int] | None = None
        self._build()
        self._last_source = self.source_var.get()
        self.source_var.trace_add("write", self._on_source_changed)
        self.ext_sub_var.trace_add("write", self._on_ext_sub_changed)
        self.after(120, self._poll)
    def _on_source_changed(self, *_args) -> None:
        """换视频文件自动清空外挂字幕栏，防上一条视频的字幕串过来。"""
        current = self.source_var.get()
        if current == self._last_source:
            return
        self._last_source = current
        if self.ext_sub_var.get():
            self.ext_sub_var.set("")
            if self.sub_source_var.get() == "已有字幕":
                self.sub_source_var.set("自动")
            self._log("已换视频，外挂字幕栏已清空")
        if hasattr(self, "timeline"):
            self.timeline.clear_segments()
        if getattr(self, "_preview_after", None):
            self.after_cancel(self._preview_after)
        self._preview_after = self.after(600, self._auto_preview)
    def _auto_preview(self) -> None:
        self._preview_after = None
        path = Path(self.source_var.get().strip())
        if path.exists() and path.suffix.lower() in VIDEO_EXTS | AUDIO_EXTS:
            self.timeline.load(path)
            if path.suffix.lower() in VIDEO_EXTS:
                self._preview(auto=True)
    def _on_ext_sub_changed(self, *_args) -> None:
        """外挂字幕选好即填充时间轴字幕轨，清空则清轨。"""
        if getattr(self, "_ext_sub_after", None):
            self.after_cancel(self._ext_sub_after)
        self._ext_sub_after = self.after(400, self._load_ext_sub_timeline)
    def _load_ext_sub_timeline(self) -> None:
        self._ext_sub_after = None
        path = Path(self.ext_sub_var.get().strip())
        if not path.exists():
            self.timeline.clear_segments()
            return
        def work() -> None:
            try:
                segments = read_subtitles(path, path)
            except Exception:
                return
            self.timeline.post_segments(segments)
        threading.Thread(target=work, daemon=True).start()
    def _timeline_seek(self, seconds: float, precise: bool) -> None:
        """拖播放头实时抽帧（节流合并），松手精确定帧到毫秒。"""
        self._preview(auto=True, at_seconds=seconds, precise=precise)
    def _on_done(self, outputs) -> None:
        """完成后填充字幕轨：分开导出时按唱词/语音/待确认文件回填 kind。"""
        if getattr(outputs, "segments", None):
            self.timeline.post_segments(list(outputs.segments)); return
        paths = [Path(p) for p in outputs or []]
        burn_name = self.burn_var.get()
        kind_files = [(p, kind) for p in paths
                      for label, kind in (("唱词", "lyric"),
                                          ("语音", "speech"),
                                          ("待确认", "uncertain"))
                      if p.suffix.lower() == ".srt"
                      and burn_name in p.name and f".{label}." in p.name]
        srt = next((p for p in paths if p.suffix.lower() == ".srt"
                    and burn_name in p.name
                    and not any(f".{label}." in p.name
                                for label in ("唱词", "语音", "待确认"))),
                   None) or next(
            (p for p in paths if p.suffix.lower() == ".srt"), None)
        if srt is None and not kind_files:
            return
        def work() -> None:
            try:
                if kind_files:
                    segments = []
                    for path, kind in kind_files:
                        for seg in read_subtitles(path, path):
                            seg.kind = kind
                            segments.append(seg)
                    segments.sort(key=lambda seg: seg.start)
                elif srt is not None and srt.exists():
                    segments = read_subtitles(srt, srt)
                else:
                    return
            except Exception:
                return
            self.timeline.post_segments(segments)
        threading.Thread(target=work, daemon=True).start()
    def _build(self) -> None:
        pad = {"padx": 10, "pady": 6}
        body = self._build_shell()
        # 大按钮黑金：底部开始键放大加粗
        style = ttk.Style(self)
        style.configure("Big.TButton", font=("Microsoft YaHei UI", 14, "bold"),
                        padding=(28, 10))
        self.start_btn.configure(style="Big.TButton")
        self._build_source_rows(
            body, "视频/歌曲", self._pick_source,
            str(Path.home() / "Videos" / "爱飞视频工具输出"))
        # —— 核心区：只留语言勾选 ——
        core = ttk.Frame(body)
        core.pack(fill="x", **pad)
        ttk.Label(core, text="翻译成",
                  font=("Microsoft YaHei UI", 12, "bold")).pack(side="left", padx=6)
        self.target_vars = {}
        for code, name in LANGUAGES.items():
            var = tk.BooleanVar(value=code in {"ko", "ja", "en"})
            self.target_vars[code] = var
            ttk.Checkbutton(core, text=name, variable=var).pack(
                side="left", padx=14)
        self.scope_var = tk.StringVar(value="dialogue")
        ttk.Radiobutton(core, text="只翻译对话",
                        variable=self.scope_var,
                        value="dialogue").pack(side="left", padx=(28, 4))
        ttk.Radiobutton(core, text="唱词/对话分别翻译",
                        variable=self.scope_var,
                        value="split").pack(side="left", padx=4)
        ttk.Radiobutton(core, text="一起翻译",
                        variable=self.scope_var,
                        value="all").pack(side="left", padx=4)
        # —— 预览 + 时间轴轨道 ——
        self.canvas = tk.Canvas(body, bg="#0d0d0f", height=230,
                                highlightthickness=1,
                                highlightbackground="#d4af37")
        self.canvas.pack(fill="x", padx=10, pady=6)
        self.canvas.bind("<ButtonPress-1>", self._drag_begin)
        self.canvas.bind("<B1-Motion>", self._drag_move)
        self.canvas.bind("<ButtonRelease-1>", self._drag_end)
        self.timeline = TimelineView(body, on_seek=self._timeline_seek)
        self.timeline.pack(fill="x", padx=10, pady=(0, 6))
        # —— 高级折叠（默认收起）：字幕/水印/视频/音频/朗读全收进来 ——
        self.advanced_open = False
        self.advanced_btn = ttk.Button(body, text="高级 ▸",
                                       command=self._toggle_advanced)
        self.advanced_btn.pack(anchor="w", padx=10, pady=6)
        self.advanced = ttk.Frame(body)
        self._build_advanced(self.advanced, pad)
    def _toggle_advanced(self) -> None:
        self.advanced_open = not self.advanced_open
        if self.advanced_open:
            self.advanced.pack(fill="x", padx=0, pady=0)
            self.advanced_btn.configure(text="高级 ▾")
        else:
            self.advanced.pack_forget()
            self.advanced_btn.configure(text="高级 ▸")
    def _build_advanced(self, body, pad) -> None:
        options = ttk.LabelFrame(body, text="字幕")
        options.pack(fill="x", **pad)
        ttk.Label(options, text="烧录语言").grid(row=0, column=0, padx=12, pady=6)
        self.burn_var = tk.StringVar(value="中文")
        ttk.Combobox(options, textvariable=self.burn_var, width=8, state="readonly",
                     values=list(LANGUAGES.values())).grid(row=0, column=1)
        self.mode_var = tk.StringVar(value="burn")
        for i, (value, name) in enumerate(
                [("burn", "烧录双语"), ("soft", "多轨字幕"), ("srt", "只出字幕文件")]):
            ttk.Radiobutton(options, text=name, value=value,
                            variable=self.mode_var).grid(row=0, column=2 + i, padx=12)
        ttk.Label(options, text="分辨率").grid(row=1, column=0, padx=12, pady=6)
        self.resolution_var = tk.StringVar(value="2K")
        ttk.Combobox(options, textvariable=self.resolution_var, width=8,
                     state="readonly",
                     values=["原分辨率", "720p", "1080p", "2K", "4K"]).grid(
            row=1, column=1)
        self.song_var = tk.BooleanVar(value=False)
        ttk.Checkbutton(options, text="歌曲模式", variable=self.song_var,
                        command=lambda: self.song_var.get()
                        and self.model_var.set("large-v3")).grid(
            row=1, column=2, padx=12)
        ttk.Label(options, text="识别模型").grid(row=1, column=3, padx=(12, 4))
        self.model_var = tk.StringVar(value="medium")
        ttk.Combobox(options, textvariable=self.model_var, width=16, state="readonly",
                     values=["small", "medium", "large-v3", "large-v3-turbo"]).grid(
            row=1, column=4, padx=6)
        self.vocal_sep_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(options, text="识别前分离人声",
                        variable=self.vocal_sep_var).grid(row=1, column=5, padx=12)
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
        self.export_sub_files_var = tk.BooleanVar(value=False)
        ttk.Checkbutton(options, text="同时导出字幕文件", variable=self.export_sub_files_var).grid(row=3, column=6, padx=12)
        self.translate_online_var = tk.BooleanVar(value=False)
        ttk.Checkbutton(options, text="允许在线翻译",
                        variable=self.translate_online_var).grid(
            row=3, column=5, padx=12)
        self._build_style_row(options)
        mark = ttk.LabelFrame(body, text="水印 / AI擦除不要的东西")
        mark.pack(fill="x", **pad)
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
        self._build_video_audio(body, pad)
        tts = ttk.LabelFrame(body, text="文本朗读")
        tts.pack(fill="x", **pad)
        ttk.Button(tts, text="文本朗读（后续）",
                   command=self._tts_later).grid(row=0, column=0, padx=6, pady=6)
    def _pick_source(self) -> None:
        exts = " ".join(f"*{e}" for e in sorted(VIDEO_EXTS | AUDIO_EXTS))
        path = filedialog.askopenfilename(
            title="选择视频或歌曲",
            filetypes=[("视频/歌曲", exts), ("所有文件", "*.*")])
        if path:
            self.source_var.set(path)
            self.song_var.set(Path(path).suffix.lower() in AUDIO_EXTS)
            if self.song_var.get():
                self.model_var.set("large-v3")  # 歌曲默认推荐 large
    def _preview(self, auto: bool = False,
                 at_seconds: float | None = None,
                 precise: bool = True) -> None:
        source = self._source_path()
        if source is None:
            return
        if self._preview_busy:
            # 抽帧进行中只保留最新位置，拖动不排队卡顿，松手位置优先
            self._pending_seek = (at_seconds, precise)
            return
        self._preview_busy = True
        self._preview_token += 1
        token = self._preview_token
        canvas_w = max(320, self.canvas.winfo_width())
        def work() -> None:
            try:
                info = probe(source)
                if not info.has_video:
                    self.messages.put(("preview", (token, None, None, auto)))
                    return
                frame = (Path(tempfile.gettempdir())
                         / f"爱飞视频工具预览-{token}.jpg")
                at = (info.duration * 0.5 if at_seconds is None else
                      max(0.0, min(at_seconds, max(0.0, info.duration - 0.001))))
                extract_frame(source, at, frame,
                              max_width=1120 if precise else 640)
                from PIL import Image
                pil = Image.open(frame).convert("RGB")
                # 原始宽高比完整显示：等比缩放进预览区，不拉伸不裁切
                scale = min(canvas_w / info.width, 230 / info.height)
                disp = (max(1, round(info.width * scale)),
                        max(1, round(info.height * scale)))
                pil = pil.resize(disp)
                self.messages.put(
                    ("preview", (token, pil, (info, at, disp), auto)))
            except Exception as exc:
                self.messages.put(("preview_error", (token, str(exc), auto)))
        threading.Thread(target=work, daemon=True).start()
    def _preview_finished(self) -> None:
        self._preview_busy = False
        if self._pending_seek is not None:
            at_seconds, precise = self._pending_seek
            self._pending_seek = None
            self._preview(auto=True, at_seconds=at_seconds, precise=precise)
    def _on_preview(self, payload) -> None:
        token, pil, meta, auto = payload
        if token != self._preview_token:
            return
        if pil is None:
            self._preview_finished()
            if not auto:
                messagebox.showinfo("爱飞视频工具",
                                    "歌曲没有画面，不用水印框")
            return
        from PIL import ImageTk
        info, at, disp = meta
        self.preview_time = at
        image = ImageTk.PhotoImage(pil)
        self.preview_image = image
        self.preview_size = (info.width, info.height)
        self.preview_scale = info.width / disp[0]
        canvas_w = max(disp[0], self.canvas.winfo_width())
        self.preview_offset = ((canvas_w - disp[0]) // 2,
                               (230 - disp[1]) // 2)
        self.canvas.delete("all")
        self.canvas.create_image(*self.preview_offset, anchor="nw",
                                 image=image)
        self.canvas.configure(
            scrollregion=(0, 0, canvas_w, 230))
        self._draw_marks()
        self._draw_subtitle_sample()
        if not auto:
            self._log("在画面上拖框圈住水印")
        self._preview_finished()
    def _on_preview_error(self, payload) -> None:
        token, message, auto = payload
        if token != self._preview_token:
            return
        self._preview_finished()
        if auto:
            self._log(f"预览画面没抽出来：{message}")
        else:
            messagebox.showerror("爱飞视频工具", message)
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
            ox, oy = self.preview_offset
            self.canvas.create_rectangle(
                ox + box.x / s, oy + box.y / s,
                ox + (box.x + box.w) / s, oy + (box.y + box.h) / s,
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
        ox, oy = self.preview_offset
        x0, y0, ex, ey = x0 - ox, y0 - oy, ex - ox, ey - oy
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
            translate_online=self.translate_online_var.get(),
            split_kinds=self.scope_var.get() != "all",
            translate_scope=self.scope_var.get(),
            export_subtitle_files=self.export_sub_files_var.get(),
            vocal_separation=self.vocal_sep_var.get())
        self._run_task(lambda r, log, prog: run_job(options, r, log, prog))
def main() -> None:
    App().mainloop()
