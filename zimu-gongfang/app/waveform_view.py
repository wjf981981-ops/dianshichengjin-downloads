from __future__ import annotations
import json, math, queue, subprocess, threading
import tkinter as tk
from pathlib import Path
from tkinter import ttk

from .media import find_tool, probe
from .pitch_info import current_pitch_text, summarize_pitch
BG, PANEL = "#232323", "#2b2b2b"  # Audition 式深灰轨道底
GOLD, GOLD_DIM = "#35d05a", "#2e7d46"  # 绿色细线波形（用户定版）
RMS_COLOUR, AFTER = "#27a844", "#7ee787"  # RMS 深绿 / 修后浅绿
PITCH = PLAYHEAD = "#ffffff"  # 白色音高线与播放头
GRID, GRID_MAJOR, TEXT, MUTED = "#333333", "#454545", "#c9c9ce", "#8b8b93"
SELECT = "#b9f6c9"  # 选区半透明高亮（stipple）
RATE, BUCKETS = 22050, 120000  # 峰值密度：常见窗口宽下每像素多桶，深度缩放仍≥1桶/像素
GUTTER, RULER_H = 36, 24  # dB栏宽/标尺高
DB_MARKS = (0, -6, -12, -24, -48)
def _channels(source: Path) -> int:
    """ffprobe 读声道数，读不到按立体声解码兜底。"""
    try:
        out = subprocess.run(
            [find_tool("ffprobe"), "-v", "error", "-select_streams", "a:0",
             "-show_entries", "stream=channels", "-of", "json", str(source)],
            capture_output=True, text=True, encoding="utf-8", timeout=30)
        streams = json.loads(out.stdout or "{}").get("streams") or []
        return max(1, min(2, int(streams[0].get("channels") or 2)))
    except Exception:
        return 2
def compute_waveform(source: Path, buckets: int = BUCKETS) -> dict:
    """流式解码算每声道峰值+RMS 包络，长文件不全载入。

    返回 {duration, channels:[(mins, maxs, rms) numpy 数组]}，归一化 -1..1。
    ffmpeg 按原生声道（最多 2）s16le 分块读，逐块更新桶统计。"""
    import numpy as np

    duration = probe(source).duration
    if duration <= 0:
        raise RuntimeError("读不了这个文件的时长")
    channels = _channels(source)
    total = max(1, int(duration * RATE))
    per_bucket = max(1, total // buckets)
    count = max(1, (total + per_bucket - 1) // per_bucket)
    mins = np.zeros((channels, count), dtype=np.float32)
    maxs = np.zeros((channels, count), dtype=np.float32)
    sumsq = np.zeros((channels, count), dtype=np.float64)
    counts = np.zeros(count, dtype=np.int64)
    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(source),
           "-vn", "-ac", str(channels), "-ar", str(RATE), "-f", "s16le", "-"]
    process = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    assert process.stdout is not None
    frame_bytes = 2 * channels
    index = 0
    leftover = b""
    while True:
        raw = process.stdout.read(1 << 18)
        if not raw:
            break
        raw = leftover + raw
        usable = len(raw) - len(raw) % frame_bytes
        leftover, raw = raw[usable:], raw[:usable]
        if not raw:
            continue
        samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
        samples = (samples / 32768.0).reshape(-1, channels).T
        pos = 0
        while pos < samples.shape[1]:
            bucket = min(count - 1, index // per_bucket)
            take = min(samples.shape[1] - pos,
                       (bucket + 1) * per_bucket - index)
            chunk = samples[:, pos:pos + take]
            if chunk.shape[1]:
                mins[:, bucket] = np.minimum(mins[:, bucket], chunk.min(1))
                maxs[:, bucket] = np.maximum(maxs[:, bucket], chunk.max(1))
                sumsq[:, bucket] += (chunk.astype(np.float64) ** 2).sum(1)
                counts[bucket] += take
            pos += take
            index += take
    process.wait()
    if process.returncode != 0 or index == 0:
        raise RuntimeError("解码不出音频，波形显示不了")
    used = max(1, min(count, (index + per_bucket - 1) // per_bucket))
    rms = np.sqrt(sumsq[:, :used] / np.maximum(counts[:used], 1))
    return {"duration": index / RATE,
            "channels": [(mins[c, :used], maxs[c, :used],
                          rms[c].astype(np.float32))
                         for c in range(channels)]}
def compute_peaks(source: Path, buckets: int = BUCKETS
                  ) -> tuple[list[tuple[float, float]], float]:
    """兼容旧接口：第一声道峰值包络 [(min, max)], 时长。"""
    data = compute_waveform(source, buckets)
    mins, maxs, _rms = data["channels"][0]
    return ([(float(a), float(b)) for a, b in zip(mins, maxs)],
            data["duration"])
def _fmt_time(seconds: float, fine: bool = False) -> str:
    seconds = max(0.0, seconds)
    if fine and seconds < 60:
        return f"{int(seconds // 60)}:{seconds % 60:06.3f}"
    minutes, sec = divmod(int(round(seconds)), 60)
    if minutes < 60:
        return f"{minutes}:{sec:02d}"
    hours, minutes = divmod(minutes, 60)
    return f"{hours}:{minutes:02d}:{sec:02d}"
def _db_to_amp(db: float) -> float:
    """dB 刻度显示位置（sqrt 幅度缩放，-48dB 仍可辨）。"""
    return math.sqrt(10 ** (db / 20.0))
def _disp(value: float) -> float:
    """波形显示缩放：sqrt 幅度，弱信号不贴中线（专业 dB 视图同理）。"""
    return math.copysign(math.sqrt(abs(value)), value)

class WaveformView(ttk.Frame):
    """专业波形轨道：立体声双声道、峰值+RMS、时间标尺+网格、dB 刻度、
    选区拖拽、滚轮锚定缩放、播放头拖动、修前/修后上下双轨对比。"""

    def __init__(self, parent) -> None:
        super().__init__(parent)
        self._tracks: dict[str, dict] = {}
        self._mode = "before"        # before / after / compare
        self._view_start = 0.0
        self._view_span = 0.0        # 0=全长
        self._playhead = 0.0
        self._selection: tuple[float, float] | None = None
        self._drag: dict | None = None
        self._loading = 0; self._draw_after = None; self._last_size = (0,0)
        self._queue: queue.Queue = queue.Queue()  # 后台只入队
        self._build(); self._draw(); self.after(80, self._poll_queue)

    def _build(self) -> None:
        pitch_bar = ttk.Frame(self)
        pitch_bar.pack(fill="x", pady=(0, 4))
        bold = ("Microsoft YaHei UI", 11, "bold")
        self._key_label = ttk.Label(pitch_bar, text="原调：—", font=bold)
        self._key_label.pack(side="left")
        self._current_label = ttk.Label(
            pitch_bar, text="当前音：—", font=bold)
        self._current_label.pack(side="left", padx=18)
        self._range_label = ttk.Label(pitch_bar, text="音域：—", font=bold)
        self._range_label.pack(side="left")
        bar = ttk.Frame(self)
        bar.pack(fill="x")
        self._mode_btns = {}
        for mode, label in (("before", "修前"), ("after", "修后"),
                            ("compare", "对比")):
            btn = ttk.Button(bar, text=label, width=6,
                             command=lambda m=mode: self._switch(m))
            btn.pack(side="left", padx=(0, 4))
            self._mode_btns[mode] = btn
        self._mode_btns["after"].configure(state="disabled")
        self._mode_btns["compare"].configure(state="disabled")
        self._pitch_var = tk.BooleanVar(value=True)
        ttk.Checkbutton(bar, text="音高曲线", variable=self._pitch_var,
                        command=self._draw).pack(side="left", padx=(6, 0))
        ttk.Button(bar, text="－", width=3,
                   command=lambda: self._zoom(1.6)).pack(side="right")
        ttk.Button(bar, text="＋", width=3,
                   command=lambda: self._zoom(1 / 1.6)).pack(
                       side="right", padx=4)
        ttk.Button(bar, text="全长", width=5,
                   command=self._zoom_full).pack(side="right")
        self._info_label = ttk.Label(bar, text="")
        self._info_label.pack(side="right", padx=10)
        self.canvas = tk.Canvas(self, height=300, bg=BG,
                                highlightthickness=0, cursor="crosshair")
        self.canvas.pack(fill="both", expand=True, pady=(4, 0))
        self._scroll = ttk.Scrollbar(self, orient="horizontal",
                                     command=self._on_scroll)
        self._scroll.pack(fill="x")
        c = self.canvas
        c.bind("<Configure>", self._on_configure)
        c.bind("<Button-1>", self._on_press)
        c.bind("<B1-Motion>", self._on_drag)
        c.bind("<ButtonRelease-1>", self._on_release)
        c.bind("<MouseWheel>", self._on_wheel)
        c.bind("<Button-4>", lambda e: self._wheel_at(e, 1 / 1.25))
        c.bind("<Button-5>", lambda e: self._wheel_at(e, 1.25))

    def load(self, path: Path, which: str = "before") -> None:
        """后台流式算波形+音高，好了自动画，不卡界面。"""
        self._loading += 1
        token = self._loading

        def work() -> None:
            try:
                data = compute_waveform(path)
                segment = max(0.1, data["duration"] / 3000)
                from .autotune import detect_notes
                data["notes"] = detect_notes(path, segment=segment)
                data["pitch"] = summarize_pitch(data["notes"])
                data["path"] = str(path)
            except Exception:
                data = None
            self._queue.put((token, which, data))  # 不碰 Tk

        threading.Thread(target=work, daemon=True).start()

    def _poll_queue(self) -> None:  # 主线程取结果
        try:
            while True:
                token, which, data = self._queue.get_nowait()
                if token == self._loading:
                    self._loaded(token, which, data)
        except queue.Empty:
            pass
        self.after(80, self._poll_queue)
    def _loaded(self, token: int, which: str, data) -> None:
        if data is None:
            return
        self._tracks[which] = data
        if which == "after":
            self._mode_btns["after"].configure(state="normal")
            self._mode_btns["compare"].configure(state="normal")
            self._switch("compare")     # 修完直接上下双轨对比
        else:
            self._view_start, self._view_span = 0.0, 0.0
            self._playhead, self._selection = 0.0, None
            if self._mode != "before":
                self._mode = "before"
            self._draw()

    def _switch(self, mode: str) -> None:
        if mode != "before" and "after" not in self._tracks:
            return
        self._mode = mode
        self.canvas.configure(height=460 if mode == "compare" else 300)
        self._draw()

    @property
    def _duration(self) -> float:
        data = self._tracks.get("before") or self._tracks.get("after")
        return data["duration"] if data else 0.0

    def _span(self) -> float:
        return self._view_span or self._duration

    def _plot_w(self) -> int:
        return max(1, self.canvas.winfo_width() - GUTTER)

    def _x_to_time(self, x: float) -> float:
        frac = (x - GUTTER) / self._plot_w()
        return max(0.0, min(self._duration,
                            self._view_start + self._span() * frac))

    def _time_to_x(self, t: float) -> float:
        return GUTTER + (t - self._view_start) / self._span() * self._plot_w()

    def _clamp_view(self) -> None:
        duration = self._duration
        if not duration:
            return
        span = min(self._span(), duration)
        self._view_span = span if span < duration else 0.0
        self._view_start = max(0.0, min(self._view_start, duration - span))

    def _zoom(self, factor: float) -> None:
        if not self._duration:
            return
        centre = self._view_start + self._span() / 2
        self._view_span = max(0.05, self._span() * factor)
        self._view_start = centre - self._view_span / 2
        self._clamp_view()
        self._draw()

    def _zoom_full(self) -> None:
        self._view_start, self._view_span = 0.0, 0.0
        self._draw()

    def _on_wheel(self, event) -> str:
        self._wheel_at(event, 1 / 1.25 if event.delta > 0 else 1.25)
        return "break"

    def _wheel_at(self, event, factor: float) -> None:
        if not self._duration:
            return
        anchor = self._x_to_time(event.x)          # 光标处时间锚定
        frac = (event.x - GUTTER) / self._plot_w()
        self._view_span = max(0.05, self._span() * factor)
        self._view_start = anchor - self._view_span * frac
        self._clamp_view()
        self._draw()

    def _on_scroll(self, *args) -> None:
        if not self._duration:
            return
        if args[0] == "moveto":
            self._view_start = float(args[1]) * self._duration
        elif args[0] == "scroll":
            self._view_start += int(args[1]) * self._span() * 0.1
        self._clamp_view()
        self._draw()

    def _on_press(self, event) -> None:
        if not self._duration or event.x < GUTTER:
            return
        near_head = abs(event.x - self._time_to_x(self._playhead)) <= 5
        self._drag = {"kind": "head" if near_head else "select",
                      "start_x": event.x,
                      "start_t": self._x_to_time(event.x)}
        if near_head:
            self._playhead = self._x_to_time(event.x)
            self._draw_overlay_only()

    def _on_drag(self, event) -> None:
        if not self._drag:
            return
        if self._drag["kind"] == "head":
            self._playhead = self._x_to_time(event.x)
        elif abs(event.x - self._drag["start_x"]) > 3:
            a, b = self._drag["start_t"], self._x_to_time(event.x)
            self._selection = (min(a, b), max(a, b))
            self._playhead = self._selection[0]
        self._draw_overlay_only()

    def _on_release(self, event) -> None:
        if self._drag and self._drag["kind"] == "select" \
                and abs(event.x - self._drag["start_x"]) <= 3:
            self._playhead = self._x_to_time(event.x)   # 单击定位
            self._selection = None
        self._drag = None
        self._draw_overlay_only()

    def _update_pitch_info(self) -> None:
        original = self._tracks.get("before") or self._tracks.get("after")
        summary = original.get("pitch") if original else None
        self._key_label.configure(
            text=summary.key_text if summary else "原调：—")
        self._range_label.configure(
            text=summary.range_text if summary else "音域：—")
        active = self._tracks.get(
            "after" if self._mode == "after" else "before") or original
        notes = active.get("notes") if active else []
        self._current_label.configure(
            text=current_pitch_text(notes, self._playhead))

    # ---------- 绘制 ----------
    def _lanes(self, height: int) -> list[tuple[str, float, float]]:
        """返回 [(which, top, bottom)] 轨道区；对比模式上下两轨。"""
        top, bottom = RULER_H, height
        if self._mode == "compare" and "after" in self._tracks:
            mid = top + (bottom - top) / 2
            return [("before", top, mid), ("after", mid, bottom)]
        return [(self._mode if self._mode in self._tracks else "before",
                 top, bottom)]

    def _on_configure(self, e) -> None:
        if (e.width, e.height) == self._last_size: return
        self._last_size = (e.width, e.height)
        if self._draw_after is None: self._draw_after = self.after_idle(self._draw_idle)
    def _draw_idle(self) -> None: self._draw_after = None; self._draw()
    def _draw(self) -> None:
        """双缓冲式全量重绘：新帧画完再删旧帧 item，缩放/resize 不闪。"""
        old = self.canvas.find_all()
        try: self._draw_frame()
        finally:
            for item in old: self.canvas.delete(item)
    def _draw_overlay_only(self) -> None:
        """增量绘制：拖播放头/选区只重画 overlay 层，波形静态层保留。"""
        if not self._duration: return self._draw()
        c = self.canvas
        width, height = max(1, c.winfo_width()), max(1, c.winfo_height())
        old = c.find_withtag("overlay")
        self._draw_overlay(width, height, self._view_start, self._span())
        for item in old: c.delete(item)
        self._update_pitch_info()
    def _draw_overlay(self, width, height, start, span) -> None:
        c = self.canvas
        if self._selection:  # 半透明高亮盖在波形上，Audition 式
            x0 = max(GUTTER, self._time_to_x(self._selection[0]))
            x1 = min(width, self._time_to_x(self._selection[1]))
            if x1 > x0:
                c.create_rectangle(x0, RULER_H, x1, height, fill=SELECT,
                                   stipple="gray50", outline="#ffffff",
                                   tags="overlay")
        if start <= self._playhead <= start + span:
            x = self._time_to_x(self._playhead)
            c.create_polygon(x - 5, 0, x + 5, 0, x, 8, fill=PLAYHEAD,
                             outline="", tags="overlay")
            c.create_line(x, RULER_H, x, height, fill=PLAYHEAD, width=2,
                          tags="overlay")
        info = f"{_fmt_time(self._playhead, span < 10)} / " \
               f"{_fmt_time(self._duration)}"
        if self._selection:
            a, b = self._selection
            info += (f"　选区 {_fmt_time(a, True)}–{_fmt_time(b, True)}"
                     f"（{b - a:.3f}s）")
        self._info_label.configure(text=info)
    def _draw_frame(self) -> None:
        c = self.canvas
        width, height = max(1, c.winfo_width()), max(1, c.winfo_height())
        duration = self._duration
        c.create_rectangle(0, 0, GUTTER, height, fill=PANEL, outline="")
        c.create_rectangle(GUTTER, 0, width, RULER_H, fill=PANEL, outline="")
        if not duration:
            c.create_line(GUTTER, height / 2, width, height / 2, fill=GRID)
            self._scroll.set(0, 1)
            self._info_label.configure(text="")
            self._update_pitch_info()
            return
        span, start = self._span(), self._view_start
        self._scroll.set(start / duration, (start + span) / duration)
        self._draw_ruler(width, height, start, span)
        for which, top, bottom in self._lanes(height):
            data = self._tracks.get(which)
            if data:
                self._draw_track(data, which, top, bottom, start, span)
            c.create_line(GUTTER, bottom, width, bottom, fill=GRID_MAJOR)
        self._draw_overlay(width, height, start, span)
        self._update_pitch_info()

    def _draw_ruler(self, width, height, start, span) -> None:
        steps = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30,
                 60, 120, 300, 600, 900, 1800, 3600]
        step = next((s for s in steps if span / s <= 14), 3600)
        minor = step / 5
        t = math.floor(start / minor) * minor
        while t <= start + span + minor:
            x = self._time_to_x(t)
            if GUTTER <= x <= width:
                major = abs(t / step - round(t / step)) < 1e-6
                c = self.canvas
                c.create_line(x, RULER_H - (9 if major else 5), x, RULER_H,
                              fill=GOLD_DIM if major else GRID_MAJOR)
                if major:
                    c.create_line(x, RULER_H, x, height,
                                  fill=GRID)          # 纵向网格
                    c.create_text(x + 3, RULER_H / 2, anchor="w",
                                  text=_fmt_time(t, step < 1),
                                  fill=TEXT, font=("", 9))
            t += minor

    def _draw_track(self, data, which, top, bottom, start, span) -> None:
        c = self.canvas
        channels = data["channels"]
        lane_h = (bottom - top) / len(channels)
        labels = ("L", "R") if len(channels) == 2 else ("M",)
        colour = GOLD if which == "before" else AFTER
        for i, (mins, maxs, rms) in enumerate(channels):
            y0, y1 = top + i * lane_h, top + (i + 1) * lane_h
            mid, amp = (y0 + y1) / 2, lane_h / 2 - 3
            for db in DB_MARKS:                       # dB 网格+刻度
                for sign in (1, -1):
                    y = mid - sign * _db_to_amp(db) * amp
                    if y0 <= y <= y1:
                        c.create_line(GUTTER, y, c.winfo_width(), y,
                                      fill=GRID)
                if i == 0:
                    c.create_text(GUTTER - 4, mid - _db_to_amp(db) * amp,
                                  anchor="e", text=str(db), fill=MUTED,
                                  font=("", 8))
            c.create_line(GUTTER, mid, c.winfo_width(), mid, fill=GRID_MAJOR)
            c.create_text(3, y0 + 3, anchor="nw",
                          text=f"{'修前' if which == 'before' else '修后'}"
                               f"\n{labels[i]}",
                          fill=colour, font=("", 8, "bold"))
            per = data["duration"] / len(mins)
            top_pts, bot_pts, rms_top, rms_bot = [], [], [], []
            for px in range(self._plot_w()):  # 绿色轮廓细线，不填充
                t0 = start + span * px / self._plot_w()
                t1 = start + span * (px + 1) / self._plot_w()
                i0 = max(0, int(t0 / per))
                i1 = min(len(mins), max(i0 + 1, int(t1 / per) + 1))
                if i0 >= len(mins):
                    break
                x = GUTTER + px
                low, high = float(mins[i0:i1].min()), float(maxs[i0:i1].max())
                level = float((rms[i0:i1] ** 2).mean() ** 0.5)  # 能量聚合
                top_pts += [x, mid - _disp(high) * amp]
                bot_pts += [x, mid - _disp(low) * amp]
                rms_top += [x, mid - _disp(level) * amp]
                rms_bot += [x, mid + _disp(level) * amp]
            if len(top_pts) >= 4:
                c.create_line(*top_pts, fill=colour, width=1)
                c.create_line(*bot_pts, fill=colour, width=1)
                c.create_line(*rms_top, fill=RMS_COLOUR, width=1)
                c.create_line(*rms_bot, fill=RMS_COLOUR, width=1)
        if self._pitch_var.get() and data.get("notes"):
            self._draw_pitch(data, top, bottom, start, span)

    def _draw_pitch(self, data, top, bottom, start, span) -> None:
        notes = data["notes"]
        voiced = [m for _s, _e, m in notes if m > 0]
        if not voiced:
            return
        low = max(24.0, min(voiced) - 3)
        high = min(108.0, max(voiced) + 3)
        if high - low < 12:
            high = low + 12
        points: list[float] = []

        def flush() -> None:
            if len(points) >= 4:
                self.canvas.create_line(*points, fill=PITCH, width=2)
            points.clear()

        for s, e, midi in notes:
            if midi <= 0 or e < start or s > start + span:
                flush()
                continue
            x = self._time_to_x((s + e) / 2)
            y = top + (bottom - top - 6) * (1 - (midi - low) / (high - low))
            points += [x, y]
        flush()
