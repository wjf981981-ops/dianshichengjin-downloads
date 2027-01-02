from __future__ import annotations
import math
import queue
import tempfile
import threading
import tkinter as tk
from pathlib import Path
from tkinter import ttk
from .media import extract_frame, probe
BG, PANEL, LANE = "#0d0d0f", "#141417", "#191920"
GOLD, GOLD_DIM, GOLD_LIGHT = "#d4af37", "#6e5a1e", "#f5d67b"
WAVE_GREEN, WAVE_RMS = "#35d05a", "#1c7a38"  # 音频轨与修音一致绿色细线
TEXT, MUTED = "#ececf1", "#9a9aa3"
GRID, GRID_MAJOR, PLAYHEAD = "#2a2a31", "#45454f", "#e5484d"
SUB_BG, SUB_ACTIVE = "#3d3413", "#d4af37"
# 唱词金 / 语音青蓝 / 待确认灰，颜色与标签明确区分不混淆
KIND_COLORS = {"lyric": ("#4a3a08", "#d4af37", "唱词"),
               "speech": ("#0e3442", "#2ea6c8", "语音"),
               "uncertain": ("#333338", "#9a9aa3", "待确认")}
GUTTER, RULER_H, VIDEO_H, SUB_H, AUDIO_H = 48, 26, 58, 40, 62
CANVAS_H = RULER_H + VIDEO_H + SUB_H + AUDIO_H
def format_ms(seconds: float) -> str:
    """时:分:秒.毫秒（三位），负数钳到 0。"""
    total_ms = max(0, int(round(float(seconds) * 1000)))
    hours, rem = divmod(total_ms, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, ms = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}.{ms:03d}"
def thumb_times(duration: float, limit: int = 48) -> list[float]:
    """等距缩略图时间点：短片密、长片封顶，避免后台抽帧拖垮大文件。"""
    if duration <= 0:
        return []
    count = max(2, min(limit, int(duration / 0.5) + 1))
    step = duration / count
    return [min(duration - 0.001, step * (i + 0.5)) for i in range(count)]
def segment_text(segment, language: str | None = None) -> str:
    """字幕段显示文字：优先指定语言译文，其次原文。"""
    if isinstance(segment, dict):
        translations = segment.get("translations") or {}
        if language and translations.get(language):
            return str(translations[language])
        return str(segment.get("text") or "")
    translations = getattr(segment, "translations", {}) or {}
    if language and translations.get(language):
        return str(translations[language])
    return str(getattr(segment, "text", "") or "")
def normalize_segments(segments, language: str | None = None) -> list[dict]:
    """统一 Segment/dict 为 {start,end,text}，丢弃无效段并按时间排序。"""
    out: list[dict] = []
    for seg in segments or []:
        if isinstance(seg, dict):
            start, end = seg.get("start", 0), seg.get("end", 0)
        else:
            start = getattr(seg, "start", 0)
            end = getattr(seg, "end", 0)
        try:
            start, end = float(start), float(end)
        except (TypeError, ValueError):
            continue
        if end <= start or end <= 0:
            continue
        kind = seg.get("kind") if isinstance(seg, dict) else getattr(
            seg, "kind", "uncertain")
        if kind == "background":
            continue  # 背景音不进字幕轨
        out.append({"start": max(0.0, start), "end": end,
                    "kind": kind or "uncertain",
                    "text": segment_text(seg, language).replace("\n", " ")})
    return sorted(out, key=lambda s: (s["start"], s["end"]))
def extract_thumbnails(source: Path, duration: float,
                       width: int = 320) -> list[tuple[float, object]]:
    """后台等距抽帧缩略图，返回 [(时间, PIL图)]；失败的帧跳过。"""
    from PIL import Image
    thumbs: list[tuple[float, object]] = []
    with tempfile.TemporaryDirectory(prefix="aifei-thumbs-") as tmp:
        for i, at in enumerate(thumb_times(duration)):
            frame = Path(tmp) / f"{i}.jpg"
            try:
                extract_frame(source, at, frame, max_width=width)
                with Image.open(frame) as img:
                    thumbs.append((at, img.convert("RGB").copy()))
            except Exception:
                continue
    return thumbs
def compute_audio_peaks(source: Path, buckets: int = 60000) -> dict:
    """复用波形流式解码，合并声道为峰值+RMS 包络。"""
    import numpy as np
    from .waveform_view import compute_waveform
    data = compute_waveform(source, buckets=buckets)
    channels = data["channels"]
    mins = np.min([c[0] for c in channels], axis=0)
    maxs = np.max([c[1] for c in channels], axis=0)
    rms = np.sqrt(np.mean([c[2].astype(np.float64) ** 2
                           for c in channels], axis=0)).astype(np.float32)
    return {"duration": data["duration"], "mins": mins,
            "maxs": maxs, "rms": rms}
class TimelineView(ttk.Frame):
    """剪映式时间轴：标尺/视频缩略图轨/字幕轨/音频波形轨。
    播放头可拖：拖动中 on_seek(t, False) 节流实时抽帧，
    松手 on_seek(t, True) 精确定帧；当前字幕句高亮。"""
    def __init__(self, parent, on_seek=None) -> None:
        super().__init__(parent)
        self.on_seek = on_seek
        self._duration = 0.0
        self._view_start = 0.0
        self._view_span = 0.0          # 0=全长
        self._playhead = 0.0
        self._segments: list[dict] = []
        self._thumbs: list[tuple[float, object]] = []
        self._thumb_photos: dict[tuple[int, int, int], object] = {}
        self._peaks: dict | None = None
        self._token = 0
        self._dragging = False
        self._seek_after = self._draw_after = None; self._last_size = (0,0)
        self._pending_seek: float | None = None
        self._queue: queue.Queue = queue.Queue()
        self._build()
        self._draw()
        self.after(80, self._poll_queue)
    # ---------- 界面 ----------
    def _build(self) -> None:
        bar = ttk.Frame(self)
        bar.pack(fill="x")
        self._time_label = ttk.Label(bar, text=f"{format_ms(0)} / "
                                              f"{format_ms(0)}",
                                     font=("", 11, "bold"))
        self._time_label.pack(side="left", padx=(2, 8))
        ttk.Button(bar, text="－", width=3,
                   command=lambda: self._zoom(1.6)).pack(side="right")
        ttk.Button(bar, text="＋", width=3,
                   command=lambda: self._zoom(1 / 1.6)).pack(
                       side="right", padx=4)
        ttk.Button(bar, text="全长", width=5,
                   command=self._zoom_full).pack(side="right")
        self.canvas = tk.Canvas(self, height=CANVAS_H, bg=BG,
                                highlightthickness=1,
                                highlightbackground=GOLD_DIM,
                                cursor="crosshair")
        self.canvas.pack(fill="x", pady=(4, 0))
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
    # ---------- 数据 ----------
    def load(self, path: Path) -> None:
        """导入视频自动加载轨道：探测/缩略图/波形全后台，不卡界面。"""
        self._token += 1
        token = self._token
        self._duration = 0.0
        self._view_start = self._view_span = self._playhead = 0.0
        self._thumbs, self._peaks = [], None
        self._thumb_photos.clear()
        self._draw()
        def work() -> None:
            try:
                info = probe(path)
            except Exception:
                return
            self._queue.put(("info", token, info.duration))
            if info.has_video:
                thumbs = extract_thumbnails(path, info.duration)
                self._queue.put(("thumbs", token, thumbs))
            if info.has_audio:
                try:
                    peaks = compute_audio_peaks(path)
                except Exception:
                    peaks = None
                self._queue.put(("peaks", token, peaks))
        threading.Thread(target=work, daemon=True).start()
    def _poll_queue(self) -> None:
        try:
            while True:
                kind, token, data = self._queue.get_nowait()
                if kind == "info":
                    self._loaded_info(token, data)
                elif kind == "thumbs":
                    self._loaded_thumbs(token, data)
                elif kind == "peaks":
                    self._loaded_peaks(token, data)
                elif kind == "segments":
                    self.set_segments(data[0], data[1])
        except queue.Empty:
            pass
        self.after(80, self._poll_queue)
    def post_segments(self, segments, language: str | None = None) -> None:
        """任意线程安全地填充字幕轨。"""
        self._queue.put(("segments", 0, (segments, language)))
    def _loaded_info(self, token: int, duration: float) -> None:
        if token == self._token:
            self._duration = duration
            self._draw()
    def _loaded_thumbs(self, token: int, thumbs) -> None:
        if token == self._token:
            self._thumbs = thumbs
            self._thumb_photos.clear()
            self._draw()
    def _loaded_peaks(self, token: int, peaks) -> None:
        if token == self._token:
            self._peaks = peaks
            self._draw()
    def set_segments(self, segments, language: str | None = None) -> None:
        """字幕识别/翻译/导入完成后填充字幕轨。"""
        self._segments = normalize_segments(segments, language)
        self._draw()
    def clear_segments(self) -> None:
        self._segments = []
        self._draw()
    @property
    def playhead(self) -> float:
        return self._playhead
    def set_playhead(self, seconds: float, seek: bool = False) -> None:
        self._playhead = max(0.0, min(self._duration, seconds))
        self._draw()
        if seek:
            self._emit_seek(precise=True)
    # ---------- 坐标 ----------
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
        if not self._duration:
            return
        span = min(self._span(), self._duration)
        self._view_span = span if span < self._duration else 0.0
        self._view_start = max(0.0, min(self._view_start,
                                        self._duration - span))
    # ---------- 交互 ----------
    def _zoom(self, factor: float) -> None:
        if not self._duration:
            return
        centre = self._playhead or self._view_start + self._span() / 2
        frac = (centre - self._view_start) / self._span()
        self._view_span = max(0.05, self._span() * factor)
        self._view_start = centre - self._view_span * frac
        self._clamp_view()
        self._draw()
    def _zoom_full(self) -> None:
        self._view_start, self._view_span = 0.0, 0.0
        self._draw()
    def _on_wheel(self, event) -> str:
        self._wheel_at(event, 1 / 1.25 if event.delta > 0 else 1.25)
        return "break"
    def _wheel_at(self, event, factor: float) -> None:
        if not self._duration or event.x < GUTTER:
            return
        anchor = self._x_to_time(event.x)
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
    def _emit_seek(self, precise: bool) -> None:
        if self.on_seek:
            self.on_seek(self._playhead, precise)
    def _queue_seek(self) -> None:
        """拖动中节流：最多每 90ms 发一次实时抽帧，始终用最新位置。"""
        self._pending_seek = self._playhead
        if self._seek_after is None:
            self._seek_after = self.after(90, self._flush_seek)
    def _flush_seek(self) -> None:
        self._seek_after = None
        if self._pending_seek is not None and self._dragging:
            self._pending_seek = None
            self._emit_seek(precise=False)
    def _on_press(self, event) -> None:
        if not self._duration or event.x < GUTTER:
            return
        self._dragging = True
        self._playhead = self._x_to_time(event.x)
        self._draw()
        self._queue_seek()
    def _on_drag(self, event) -> None:
        if not self._dragging:
            return
        self._playhead = self._x_to_time(event.x)
        self._draw()
        self._queue_seek()
    def _on_release(self, event) -> None:
        if not self._dragging:
            return
        self._dragging = False
        self._playhead = self._x_to_time(event.x)
        if self._seek_after is not None:
            self.after_cancel(self._seek_after)
            self._seek_after = None
        self._pending_seek = None
        self._draw()
        self._emit_seek(precise=True)      # 松手精确定帧到毫秒
    # ---------- 绘制 ----------
    def _on_configure(self, e) -> None:  # 尺寸没变不重绘，防Configure循环闪烁
        if (e.width, e.height) == self._last_size: return
        self._last_size = (e.width, e.height)
        if self._draw_after is None:
            self._draw_after = self.after_idle(self._draw_idle)
    def _draw_idle(self) -> None:
        self._draw_after = None; self._draw()
    def _draw(self) -> None:
        c = self.canvas
        c.delete("all")
        width = max(1, c.winfo_width())
        self._time_label.configure(
            text=f"{format_ms(self._playhead)} / {format_ms(self._duration)}")
        kinds = [k for k in ("lyric", "speech", "uncertain")
                 if any(seg.get("kind") == k for seg in self._segments)]
        self._sub_kinds = kinds
        sub_total = SUB_H * max(1, len(kinds))
        self._canvas_h = RULER_H + VIDEO_H + sub_total + AUDIO_H
        if int(c.cget("height")) != self._canvas_h:
            c.configure(height=self._canvas_h)
        lanes = [(RULER_H, VIDEO_H, "视频")]
        if kinds:
            for i, kind in enumerate(kinds):
                lanes.append((RULER_H + VIDEO_H + i * SUB_H, SUB_H,
                              KIND_COLORS[kind][2]))
        else:
            lanes.append((RULER_H + VIDEO_H, SUB_H, "字幕"))
        lanes.append((RULER_H + VIDEO_H + sub_total, AUDIO_H, "音频"))
        c.create_rectangle(0, 0, GUTTER, self._canvas_h, fill=PANEL, outline="")
        c.create_rectangle(GUTTER, 0, width, RULER_H, fill=PANEL, outline="")
        for top, height, label in lanes:
            c.create_rectangle(GUTTER, top, width, top + height,
                               fill=LANE, outline="")
            c.create_line(0, top + height, width, top + height, fill=GRID)
            c.create_text(GUTTER / 2, top + height / 2, text=label,
                          fill=GOLD, font=("", 10, "bold"))
        if not self._duration:
            self._scroll.set(0, 1)
            return
        start, span = self._view_start, self._span()
        self._scroll.set(start / self._duration,
                         (start + span) / self._duration)
        self._draw_ruler(width, start, span)
        self._draw_video_lane(width, start, span)
        self._draw_subtitle_lane(width, start, span)
        self._draw_audio_lane(width, start, span, sub_total)
        if start <= self._playhead <= start + span:
            x = self._time_to_x(self._playhead)
            c.create_polygon(x - 6, 0, x + 6, 0, x, 10,
                             fill=PLAYHEAD, outline="")
            c.create_line(x, 0, x, self._canvas_h, fill=PLAYHEAD, width=2)
    def _draw_ruler(self, width, start, span) -> None:
        steps = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30,
                 60, 120, 300, 600, 900, 1800, 3600]
        step = next((s for s in steps if span / s <= 12), 3600)
        minor = step / 5
        t = math.floor(start / minor) * minor
        while t <= start + span + minor:
            x = self._time_to_x(t)
            if GUTTER <= x <= width:
                major = abs(t / step - round(t / step)) < 1e-6
                self.canvas.create_line(
                    x, RULER_H - (10 if major else 5), x, RULER_H,
                    fill=GOLD_DIM if major else GRID_MAJOR)
                if major:
                    self.canvas.create_line(x, RULER_H, x, CANVAS_H,
                                            fill=GRID)
                    self.canvas.create_text(
                        x + 3, RULER_H / 2, anchor="w",
                        text=format_ms(t) if step < 1 else format_ms(t)[:8],
                        fill=TEXT, font=("", 8))
            t += minor
    def _thumb_photo(self, index: int, w: int, h: int):
        key = (index, w, h)
        if key not in self._thumb_photos:
            if len(self._thumb_photos) > 240:
                self._thumb_photos.clear()
            from PIL import Image, ImageTk
            img = self._thumbs[index][1]
            scale = max(w / img.width, h / img.height)
            resized = img.resize((max(w, round(img.width * scale)),
                                  max(h, round(img.height * scale))),
                                 Image.LANCZOS)
            left = (resized.width - w) // 2
            top = (resized.height - h) // 2
            cropped = resized.crop((left, top, left + w, top + h))
            self._thumb_photos[key] = ImageTk.PhotoImage(cropped)
        return self._thumb_photos[key]
    def _draw_video_lane(self, width, start, span) -> None:
        top, height = RULER_H + 2, VIDEO_H - 4
        if not self._thumbs:
            self.canvas.create_rectangle(GUTTER + 2, top, width - 2,
                                         top + height, outline=GOLD_DIM)
            return
        # 每张缩略图覆盖其等距时间段，按实际像素宽高清重采样不拉伸小图
        edges = [0.0] + [(self._thumbs[i][0] + self._thumbs[i + 1][0]) / 2
                         for i in range(len(self._thumbs) - 1)] \
            + [self._duration]
        for i, (_at, _img) in enumerate(self._thumbs):
            x0 = max(GUTTER, self._time_to_x(edges[i]))
            x1 = min(width, self._time_to_x(edges[i + 1]))
            if x1 - x0 < 8:
                continue
            photo = self._thumb_photo(i, int(x1 - x0), height)
            self.canvas.create_image(x0, top, anchor="nw", image=photo)
            self.canvas.create_rectangle(x0, top, x1, top + height,
                                         outline=BG)
    def _draw_subtitle_lane(self, width, start, span) -> None:
        kinds = getattr(self, "_sub_kinds", [])
        for seg in self._segments:
            kind = seg.get("kind", "uncertain")
            row = kinds.index(kind) if kind in kinds else 0
            top = RULER_H + VIDEO_H + row * SUB_H + 4
            height = SUB_H - 8
            if seg["end"] < start or seg["start"] > start + span:
                continue
            x0 = max(GUTTER, self._time_to_x(seg["start"]))
            x1 = min(width, self._time_to_x(seg["end"]))
            if x1 - x0 < 3:
                continue
            active = seg["start"] <= self._playhead < seg["end"]
            bg, edge, _label = KIND_COLORS.get(
                kind, (SUB_BG, GOLD_DIM, "字幕"))
            self.canvas.create_rectangle(
                x0 + 1, top, x1 - 1, top + height,
                fill=edge if active else bg,
                outline=edge,
                width=2 if active else 1)
            if x1 - x0 > 36 and seg["text"]:
                max_chars = max(1, int((x1 - x0 - 8) / 11))
                text = seg["text"][:max_chars]
                self.canvas.create_text(
                    x0 + 5, top + height / 2, anchor="w", text=text,
                    fill="#111111" if active else TEXT, font=("", 9))
    def _draw_audio_lane(self, width, start, span, sub_total=SUB_H) -> None:
        top = RULER_H + VIDEO_H + sub_total
        mid, amp = top + AUDIO_H / 2, AUDIO_H / 2 - 4
        self.canvas.create_line(GUTTER, mid, width, mid, fill=GRID_MAJOR)
        if not self._peaks:
            return
        mins, maxs, rms = (self._peaks["mins"], self._peaks["maxs"],
                           self._peaks["rms"])
        per = self._peaks["duration"] / len(mins)
        top_pts, bot_pts, rms_top, rms_bot = [], [], [], []
        for px in range(self._plot_w()):       # 绿色轮廓细线，不填充
            t0 = start + span * px / self._plot_w()
            t1 = start + span * (px + 1) / self._plot_w()
            i0 = max(0, int(t0 / per))
            i1 = min(len(mins), max(i0 + 1, int(t1 / per) + 1))
            if i0 >= len(mins):
                break
            x = GUTTER + px
            low, high = float(mins[i0:i1].min()), float(maxs[i0:i1].max())
            level = float((rms[i0:i1] ** 2).mean() ** 0.5)
            top_pts += [x, mid - high * amp]
            bot_pts += [x, mid - low * amp]
            rms_top += [x, mid - level * amp]
            rms_bot += [x, mid + level * amp]
        if len(top_pts) >= 4:
            self.canvas.create_line(*top_pts, fill=WAVE_GREEN, width=1)
            self.canvas.create_line(*bot_pts, fill=WAVE_GREEN, width=1)
            self.canvas.create_line(*rms_top, fill=WAVE_RMS, width=1)
            self.canvas.create_line(*rms_bot, fill=WAVE_RMS, width=1)
