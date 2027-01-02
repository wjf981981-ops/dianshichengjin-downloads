from __future__ import annotations

import queue
import tempfile
import threading
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

from .media import AUDIO_EXTS, VIDEO_EXTS, extract_frame, probe
from .models import LANGUAGES, JobOptions, WatermarkBox
from .pipeline import Runner, run_job
from .gui_actions import ActionsMixin
from .gui_style import StyleMixin
from .audio_studio import RepairMixin
from .watermark import detect_watermark


class App(ActionsMixin, StyleMixin, RepairMixin, tk.Tk):
    def __init__(self) -> None:
        super().__init__()
        self.title("爱飞视频工具")
        try:
            from pathlib import Path as _P
            _icon = _P(__file__).resolve().parent.parent / "assets" / "icon.ico"
            if _icon.exists():
                self.iconbitmap(default=str(_icon))
        except Exception:
            pass
        self.geometry("1060x940")
        self.minsize(880, 760)
        self.runner = Runner()
        self.messages: queue.Queue = queue.Queue()
        self.watermarks: list[WatermarkBox] = []
        self.preview_image = None
        self.preview_scale = 1.0
        self.preview_size = (0, 0)
        self.drag_start: tuple[int, int] | None = None
        self._build()
        self.after(120, self._poll)

    def _build(self) -> None:
        pad = {"padx": 10, "pady": 6}
        top = ttk.Frame(self)
        top.pack(fill="x", **pad)
        ttk.Label(top, text="视频/歌曲").grid(row=0, column=0, sticky="w")
        self.source_var = tk.StringVar()
        ttk.Entry(top, textvariable=self.source_var).grid(
            row=0, column=1, sticky="ew", padx=8)
        ttk.Button(top, text="选择文件", command=self._pick_source).grid(row=0, column=2)
        ttk.Label(top, text="输出文件夹").grid(row=1, column=0, sticky="w", pady=6)
        self.output_var = tk.StringVar(value=str(Path.home() / "Videos" / "爱飞视频工具输出"))
        ttk.Entry(top, textvariable=self.output_var).grid(
            row=1, column=1, sticky="ew", padx=8)
        ttk.Button(top, text="选择文件夹", command=self._pick_output).grid(row=1, column=2)
        top.columnconfigure(1, weight=1)

        options = ttk.LabelFrame(self, text="字幕")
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
        self._build_style_row(options)

        mark = ttk.LabelFrame(self, text="水印 / AI擦除不要的东西")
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

        video = ttk.LabelFrame(self, text="视频")
        video.pack(fill="x", **pad)
        ttk.Label(video, text="画面裁剪").grid(row=0, column=0, padx=6, pady=6)
        self.crop_var = tk.StringVar(value="原画面")
        ttk.Combobox(video, textvariable=self.crop_var, width=8, state="readonly",
                     values=["原画面", "16:9", "9:16", "1:1", "4:3", "3:4"]).grid(
            row=0, column=1, padx=4)
        ttk.Label(video, text="旋转").grid(row=0, column=2, padx=(12, 4))
        self.rotate_var = tk.StringVar(value="不旋转")
        ttk.Combobox(video, textvariable=self.rotate_var, width=8, state="readonly",
                     values=["不旋转", "90°", "180°", "270°"]).grid(row=0, column=3)
        ttk.Label(video, text="开始 时:分:秒.毫秒").grid(row=0, column=4, padx=(12, 4))
        self.trim_start = tk.StringVar()
        ttk.Entry(video, textvariable=self.trim_start, width=14).grid(row=0, column=5)
        ttk.Label(video, text="结束").grid(row=0, column=6, padx=(8, 4))
        self.trim_end = tk.StringVar()
        ttk.Entry(video, textvariable=self.trim_end, width=14).grid(row=0, column=7)
        ttk.Button(video, text="裁剪旋转导出", command=self._trim).grid(
            row=0, column=8, padx=10)
        ttk.Label(video, text="转换格式").grid(row=1, column=0, padx=6, pady=6)
        self.format_var = tk.StringVar(value="MP4")
        ttk.Combobox(video, textvariable=self.format_var, width=8, state="readonly",
                     values=["MP4", "MKV", "MOV", "WebM", "AVI", "GIF"]).grid(
            row=1, column=1, padx=4)
        ttk.Button(video, text="转换", command=self._convert).grid(
            row=1, column=2, padx=6)
        ttk.Label(video, text="视频码率").grid(row=1, column=3, padx=(16, 4))
        self.vbitrate_var = tk.StringVar(value="高质量自动")
        ttk.Combobox(video, textvariable=self.vbitrate_var, width=11,
                     state="readonly",
                     values=["高质量自动", "2 Mbps", "5 Mbps", "8 Mbps",
                             "12 Mbps", "20 Mbps", "40 Mbps"]).grid(row=1, column=4)
        ttk.Label(video, text="音频码率").grid(row=1, column=5, padx=(12, 4))
        self.abitrate_var = tk.StringVar(value="192k")
        ttk.Combobox(video, textvariable=self.abitrate_var, width=7,
                     state="readonly",
                     values=["128k", "192k", "256k", "320k"]).grid(row=1, column=6)

        ttk.Label(video, text="压缩").grid(row=2, column=0, padx=6, pady=6)
        self.compress_level = tk.StringVar(value="均衡压缩")
        ttk.Combobox(video, textvariable=self.compress_level, width=9,
                     state="readonly",
                     values=["轻度压缩", "均衡压缩", "强力压缩"]).grid(row=2, column=1)
        ttk.Label(video, text="目标大小 MB").grid(row=2, column=2, padx=(12, 4))
        self.compress_mb = tk.StringVar()
        ttk.Entry(video, textvariable=self.compress_mb, width=8).grid(row=2, column=3)
        ttk.Label(video, text="编码").grid(row=2, column=4, padx=(12, 4))
        self.compress_codec = tk.StringVar(value="H.264")
        ttk.Combobox(video, textvariable=self.compress_codec, width=8,
                     state="readonly", values=["H.264", "H.265", "AV1", "VP9", "VP8", "MPEG-4",
                             "ProRes", "DNxHD", "MJPEG", "WMV", "Theora"]).grid(row=2, column=5)
        ttk.Button(video, text="压缩视频", command=self._compress).grid(
            row=2, column=6, padx=10)

        ttk.Button(video, text="拼接视频（多选）", command=self._concat_videos).grid(
            row=3, column=0, columnspan=2, padx=6, pady=6)
        ttk.Label(video, text="宽").grid(row=3, column=2, padx=(12, 4))
        self.custom_w = tk.StringVar()
        ttk.Entry(video, textvariable=self.custom_w, width=7).grid(row=3, column=3)
        ttk.Label(video, text="高").grid(row=3, column=4, padx=(8, 4))
        self.custom_h = tk.StringVar()
        ttk.Entry(video, textvariable=self.custom_h, width=7).grid(row=3, column=5)
        ttk.Label(video, text="速度").grid(row=3, column=6, padx=(12, 4))
        self.video_speed = tk.StringVar(value="1.0")
        ttk.Combobox(video, textvariable=self.video_speed, width=6,
                     values=["0.25", "0.5", "0.75", "1.0", "1.25", "1.5",
                             "2.0", "3.0", "4.0"]).grid(row=3, column=7)
        self.curve_var = tk.StringVar(value="匀速")
        ttk.Combobox(video, textvariable=self.curve_var, width=13,
                     state="readonly",
                     values=["匀速", "先慢后快", "先快后慢", "中间慢两头快",
                             "中间快两头慢"]).grid(row=3, column=8, padx=6)
        ttk.Button(video, text="调整宽高速度", command=self._resize_speed).grid(
            row=3, column=9, padx=10)

        audio = ttk.LabelFrame(self, text="音频")
        audio.pack(fill="x", **pad)
        ttk.Button(audio, text="视频转音频", command=self._extract_audio).grid(
            row=0, column=0, padx=6, pady=6)
        self.extract_fmt = tk.StringVar(value="MP3")
        ttk.Combobox(audio, textvariable=self.extract_fmt, width=7, state="readonly",
                     values=["MP3", "WAV", "FLAC"]).grid(row=0, column=1, padx=6)
        ttk.Button(audio, text="分离人声和伴奏", command=self._separate).grid(
            row=0, column=2, padx=6)
        self.four_stems = tk.BooleanVar(value=False)
        ttk.Checkbutton(audio, text="四轨（人声/鼓/贝斯/其他）",
                        variable=self.four_stems).grid(row=0, column=3, padx=6)
        ttk.Label(audio, text="要添加的音频").grid(row=1, column=0, padx=6, pady=6)
        self.add_audio_var = tk.StringVar()
        ttk.Entry(audio, textvariable=self.add_audio_var).grid(
            row=1, column=1, columnspan=2, sticky="ew", padx=6)
        ttk.Button(audio, text="选择音频", command=self._pick_audio).grid(
            row=1, column=3, padx=6)
        self.add_mode = tk.StringVar(value="replace")
        ttk.Radiobutton(audio, text="替换原声", value="replace",
                        variable=self.add_mode).grid(row=1, column=4, padx=6)
        ttk.Radiobutton(audio, text="与原声混音", value="mix",
                        variable=self.add_mode).grid(row=1, column=5, padx=6)
        ttk.Button(audio, text="添加到视频", command=self._add_audio).grid(
            row=1, column=6, padx=6)
        audio.columnconfigure(1, weight=1)
        ttk.Label(audio, text="转换格式").grid(row=2, column=0, padx=6, pady=6)
        self.audio_fmt = tk.StringVar(value="MP3")
        ttk.Combobox(audio, textvariable=self.audio_fmt, width=7, state="readonly",
                     values=["MP3", "WAV", "FLAC", "AAC", "OGG"]).grid(row=2, column=1)
        ttk.Button(audio, text="转换音频", command=self._convert_audio).grid(
            row=2, column=2, padx=6)
        ttk.Button(audio, text="拼接音频（多选）", command=self._concat_audios).grid(
            row=2, column=3, padx=6)
        ttk.Label(audio, text="裁剪开始").grid(row=3, column=0, padx=6, pady=6)
        self.audio_start = tk.StringVar()
        ttk.Entry(audio, textvariable=self.audio_start, width=14).grid(row=3, column=1)
        ttk.Label(audio, text="结束").grid(row=3, column=2, padx=(8, 4))
        self.audio_end = tk.StringVar()
        ttk.Entry(audio, textvariable=self.audio_end, width=14).grid(row=3, column=3)
        ttk.Label(audio, text="速度").grid(row=3, column=4, padx=(12, 4))
        self.audio_speed = tk.StringVar(value="1.0")
        ttk.Combobox(audio, textvariable=self.audio_speed, width=6,
                     values=["0.25", "0.5", "0.75", "1.0", "1.25", "1.5",
                             "2.0", "3.0", "4.0"]).grid(row=3, column=5)
        ttk.Button(audio, text="裁剪调速音频", command=self._trim_speed_audio).grid(
            row=3, column=6, padx=6)

        self._build_repair_row(audio)
        bottom = ttk.Frame(self)
        bottom.pack(fill="x", **pad)
        self.start_btn = ttk.Button(bottom, text="开始", command=self._start)
        self.start_btn.pack(side="left")
        self.stop_btn = ttk.Button(bottom, text="停止", command=self.runner.stop,
                                   state="disabled")
        self.stop_btn.pack(side="left", padx=8)
        self.progress = ttk.Progressbar(bottom, maximum=1.0)
        self.progress.pack(side="left", fill="x", expand=True, padx=8)
        self.log = tk.Text(self, height=5, state="disabled")
        self.log.pack(fill="x", padx=10, pady=(0, 10))

    def _pick_source(self) -> None:
        exts = " ".join(f"*{e}" for e in sorted(VIDEO_EXTS | AUDIO_EXTS))
        path = filedialog.askopenfilename(
            title="选择视频或歌曲",
            filetypes=[("视频/歌曲", exts), ("所有文件", "*.*")])
        if path:
            self.source_var.set(path)
            self.song_var.set(Path(path).suffix.lower() in AUDIO_EXTS)

    def _pick_output(self) -> None:
        path = filedialog.askdirectory(title="选择输出文件夹")
        if path:
            self.output_var.set(path)

    def _source_path(self) -> Path | None:
        path = Path(self.source_var.get().strip())
        if not path.exists():
            messagebox.showwarning("爱飞视频工具", "先选择视频或歌曲文件")
            return None
        return path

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

    def _run_task(self, fn) -> None:
        self.runner = Runner()
        self.stop_btn.configure(command=self.runner.stop)
        self.start_btn.configure(state="disabled")
        self.stop_btn.configure(state="normal")
        self.progress.configure(value=0)

        def work() -> None:
            try:
                result = fn(self.runner,
                            lambda text: self.messages.put(("log", text)),
                            lambda value: self.messages.put(("progress", value)))
                outputs = result if isinstance(result, list) else [result]
                self.messages.put(("done", outputs))
            except Exception as exc:
                self.messages.put(("error", str(exc)))

        threading.Thread(target=work, daemon=True).start()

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
            style=self.collect_style())
        self.runner = Runner()
        self.stop_btn.configure(command=self.runner.stop)
        self.start_btn.configure(state="disabled")
        self.stop_btn.configure(state="normal")
        self.progress.configure(value=0)

        def work() -> None:
            try:
                outputs = run_job(
                    options, self.runner,
                    lambda text: self.messages.put(("log", text)),
                    lambda value: self.messages.put(("progress", value)))
                self.messages.put(("done", outputs))
            except Exception as exc:
                self.messages.put(("error", str(exc)))

        threading.Thread(target=work, daemon=True).start()

    def _log(self, text: str) -> None:
        self.log.configure(state="normal")
        self.log.insert("end", text + "\n")
        self.log.see("end")
        self.log.configure(state="disabled")

    def _poll(self) -> None:
        try:
            while True:
                kind, payload = self.messages.get_nowait()
                if kind == "log":
                    self._log(str(payload))
                elif kind == "progress":
                    self.progress.configure(value=float(payload))
                elif kind == "mark":
                    if payload is None:
                        self._log("没自动找到水印，请预览画面手动拖框")
                    else:
                        self.watermarks = [payload]
                        self.mark_label.configure(text="已选 1 个水印框（可预览确认）")
                        self._preview()
                elif kind == "done":
                    self.start_btn.configure(state="normal")
                    self.stop_btn.configure(state="disabled")
                    self._log("完成：" + "；".join(str(p) for p in payload))
                    messagebox.showinfo("爱飞视频工具", "完成了，文件在输出文件夹里")
                elif kind == "error":
                    self.start_btn.configure(state="normal")
                    self.stop_btn.configure(state="disabled")
                    self._log(str(payload))
                    messagebox.showerror("爱飞视频工具", str(payload))
        except queue.Empty:
            pass
        self.after(120, self._poll)


def main() -> None:
    App().mainloop()
