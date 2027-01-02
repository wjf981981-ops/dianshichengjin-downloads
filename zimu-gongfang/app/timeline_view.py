from __future__ import annotations
import math, queue, tempfile, threading
import tkinter as tk
from pathlib import Path
from tkinter import simpledialog, ttk
from .media import extract_frame, probe
from .timeline_draw import TimelineDrawMixin
from .clip_model import ClipStore, History
from .music_activity import activity_blocks
from .playback import PlaybackEngine, build_isolated_audition
from .timeline_ops import TimelineOpsMixin
from .track_lanes import (CONTROL_TRACKS, TRACK_COLORS, TRACK_KIND,
                          default_lane_state, lane_audible, lane_height,
                          masked_peaks, play_audition, toggle_lane)
from .workbench import (TRACK_DEFS, apply_segment_edit, apply_text_edit,
                        drag_times, format_ms, hit_mode,
                        normalize_segments, segment_text, thumb_times,
                        track_for_kind)
__all__ = ["TimelineView", "compute_audio_peaks", "extract_thumbnails",
           "format_ms", "normalize_segments", "segment_text", "thumb_times"]
BG, PANEL, LANE = "#0d0d0f", "#141417", "#191920"
GOLD, GOLD_DIM, GOLD_LIGHT = "#d4af37", "#6e5a1e", "#f5d67b"
WAVE_GREEN, WAVE_RMS = "#35d05a", "#1c7a38"  # 原声轨绿色细线
TEXT, MUTED = "#ececf1", "#9a9aa3"
GRID, GRID_MAJOR, PLAYHEAD = "#2a2a31", "#45454f", "#e5484d"
# 对话青蓝 / 唱词金 / 背景暗灰 / 不确定灰，选中描金边
KIND_COLORS = {"speech": ("#0e3442", "#2ea6c8"), "lyric": ("#4a3a08", "#d4af37"),
               "background": ("#26262b", "#5a5a63"), "uncertain": ("#333338", "#9a9aa3")}
GUTTER, RULER_H = 228, 26
CANVAS_H = RULER_H + sum(h for _c, _n, h in TRACK_DEFS)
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
def _merge_unique(*groups) -> list:
    """合并确认/复核/排除三组段，按对象 id 去重（split 时不确定段
    同时在确认集与复核集里，不能在轨上画两遍）。"""
    seen, out = set(), []
    for group in groups:
        for seg in group or []:
            if id(seg) not in seen:
                seen.add(id(seg)); out.append(seg)
    return out
class TimelineView(TimelineOpsMixin, TimelineDrawMixin, ttk.Frame):
    """真分轨：A1原声/A2背景音乐/A3人声辅助/T1对话/T2歌词/R1复核。
    每轨各自波形+块，轨道头显隐/静音/独奏/锁定/导出独立，
    T2 歌词默认不译不导出，试听按状态真实混音。
    播放头可拖（拖中节流抽帧、松手毫秒定帧）；字幕块可拖移/拖边缘改时长、
    双击改文字、点选 on_select、编辑 on_change(segment, final)、
    字幕集变化 on_segments(segments)。"""
    def __init__(self, parent, on_seek=None, on_select=None,
                 on_change=None, on_segments=None) -> None:
        super().__init__(parent)
        self.on_seek, self.on_select = on_seek, on_select
        self.on_change, self.on_segments = on_change, on_segments
        self._duration = self._view_start = self._playhead = 0.0
        self._view_span = 0.0          # 0=全长
        self._segments: list[dict] = []
        self._selected_id: int | None = None
        self._thumbs: list[tuple[float, object]] = []
        self._thumb_photos: dict[tuple[int, int, int], object] = {}
        self._peaks: dict | None = None
        self._source: Path | None = None
        self._stems: dict = {}
        self._stem_peaks: dict = {}
        self._lane_state = default_lane_state()
        self._bg_blocks: list[dict] = []
        self.clips = ClipStore()  # A2 正式音频片段
        self.engine = PlaybackEngine(on_tick=self._engine_tick)
        self._history = History()  # 字幕段撤销/重做
        self._token, self._dragging = 0, False
        self._seg_drag: dict | None = None
        self._seek_after = self._pending_seek = self._draw_after = None; self._last_size=(0,0)
        self._queue: queue.Queue = queue.Queue()
        self._build(); self._draw(); self.after(80, self._poll_queue)
    def _build(self) -> None:
        bar = ttk.Frame(self)
        bar.pack(fill="x")
        self._time_label = ttk.Label(bar, font=("", 11, "bold"),
            text=f"{format_ms(0)} / {format_ms(0)}")
        self._time_label.pack(side="left", padx=(2, 8))
        ttk.Button(bar, text="－", width=3,
                   command=lambda: self._zoom(1.6)).pack(side="right")
        ttk.Button(bar, text="＋", width=3,
                   command=lambda: self._zoom(1 / 1.6)).pack(side="right", padx=4)
        ttk.Button(bar, text="全长", width=5,
                   command=self._zoom_full).pack(side="right")
        ttk.Button(bar, text="试听15秒", width=9,
                   command=self._audition).pack(side="right", padx=4)
        for text, cmd in (("播放/暂停", self.toggle_play),
                          ("撤销", self.undo), ("重做", self.redo),
                          ("分A2", self.split_clip_at_playhead),
                          ("删A2", self.delete_selected_clip)):
            ttk.Button(bar, text=text, width=7,
                       command=cmd).pack(side="right", padx=2)
        self.canvas = tk.Canvas(self, height=CANVAS_H, bg=BG, cursor="crosshair",
                                highlightthickness=1, highlightbackground=GOLD_DIM)
        self.canvas.pack(fill="x", pady=(4, 0))
        self._scroll = ttk.Scrollbar(self, orient="horizontal",
                                     command=self._on_scroll)
        self._scroll.pack(fill="x")
        c = self.canvas
        for seq, fn in (("<Configure>", self._on_configure),
                        ("<Button-1>", self._on_press),
                        ("<Double-Button-1>", self._on_double),
                        ("<B1-Motion>", self._on_drag),
                        ("<ButtonRelease-1>", self._on_release),
                        ("<Motion>", self._on_hover),
                        ("<MouseWheel>", self._on_wheel)):
            c.bind(seq, fn)
        c.bind("<Button-4>", lambda e: self._wheel_at(e, 1 / 1.25))
        c.bind("<Button-5>", lambda e: self._wheel_at(e, 1.25))
    def load(self, path: Path) -> None:
        """导入视频自动加载轨道：探测/缩略图/波形全后台，不卡界面。"""
        self._token += 1
        token = self._token
        self._duration = 0.0
        self._view_start = self._view_span = self._playhead = 0.0
        self._thumbs, self._peaks = [], None
        self._source, self._stems, self._stem_peaks = path, {}, {}
        self._bg_blocks = []
        self._thumb_photos.clear()
        self._draw()
        def work() -> None:
            try:
                info = probe(path)
            except Exception:
                return
            self._queue.put(("info", token, info.duration))
            if info.has_video:
                self._queue.put(("thumbs", token,
                                 extract_thumbnails(path, info.duration)))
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
                if kind == "info" and token == self._token:
                    self._duration = data; self._draw()
                elif kind == "thumbs" and token == self._token:
                    self._thumbs = data; self._thumb_photos.clear(); self._draw()
                elif kind == "peaks" and token == self._token:
                    self._peaks = data; self._draw()
                elif kind == "stems" and token == self._token:
                    self._stem_peaks = data
                    if not any(sg.get("kind") == "background"
                               for sg in self._segments):
                        self._bg_blocks = activity_blocks(data.get("no_vocals"))
                        self.clips.from_blocks(self._bg_blocks)
                    self._draw()
                elif kind == "segments":
                    self.set_segments(data[0], data[1])
        except queue.Empty:
            pass
        self.after(80, self._poll_queue)
    def post_segments(self, segments, language: str | None = None,
                      review_segments=None,
                      excluded_segments=None) -> None:
        """任意线程安全地填充字幕轨：确认段+复核段+排除段一次全填，
        按 kind 分轨（T1/T2/A2/R1），重复段（同一对象）只填一次。"""
        merged = _merge_unique(segments, review_segments,
                               excluded_segments)
        self._queue.put(("segments", 0, (merged, language)))
    def post_stems(self, stems: dict) -> None:
        """Demucs 分离结果填充三轨波形（任意线程安全）。"""
        token = self._token
        self._stems = {k: Path(v) for k, v in (stems or {}).items() if v}
        def work() -> None:
            peaks = {}
            for key, path in self._stems.items():
                try:
                    peaks[key] = compute_audio_peaks(path, buckets=20000)
                except Exception:
                    pass
            self._queue.put(("stems", token, peaks))
        threading.Thread(target=work, daemon=True).start()
    def _audition(self) -> None:
        """按各轨静音/独奏状态从播放头试听 15 秒（真实混音）。"""
        def work() -> None:
            out = build_isolated_audition(self._lane_state, self._stems,
                                 self._source, self._segments,
                                 self._playhead)
            if out:
                play_audition(out)
        threading.Thread(target=work, daemon=True).start()
    def export_segments(self) -> list[dict]:
        """只返回导出开关打开的轨上的段（显示/静音不影响导出）。"""
        return [dict(sg) for sg in self._segments
                if self._lane_state[track_for_kind(
                    sg.get("kind"))]["export_enabled"]
                and sg.get("export_enabled", True)]
    @property
    def lane_state(self) -> dict:
        return {k: dict(v) for k, v in self._lane_state.items()}
    def set_segments(self, segments, language: str | None = None,
                     review_segments=None,
                     excluded_segments=None) -> None:
        """填充各轨段落块：背景进 A2、歌词进 T2、对话进 T1、
        不确定进 R1 复核轨；review/excluded 与 segments 同一接口。"""
        merged = _merge_unique(segments, review_segments,
                               excluded_segments)
        self._segments = normalize_segments(merged, language,
                                            include_background=True)
        self._selected_id = None; self._draw()
        if self.on_segments:
            self.on_segments(self.segments)
    def clear_segments(self) -> None:
        self._segments, self._selected_id = [], None; self._draw()
        if self.on_segments:
            self.on_segments([])
    @property
    def segments(self) -> list[dict]:
        return [dict(s, translations=dict(s["translations"])) for s in self._segments]
    @property
    def playhead(self) -> float:
        return self._playhead
    def set_playhead(self, seconds: float, seek: bool = False) -> None:
        self._playhead = max(0.0, min(self._eff_duration(), seconds))
        self._draw_playhead_only()
        if seek:
            self._emit_seek(precise=True)
    def select_segment(self, seg_id: int | None) -> dict | None:
        seg = self._find(seg_id)
        self._selected_id = seg["id"] if seg else None
        self._draw()
        if self.on_select:
            self.on_select(dict(seg) if seg else None)
        return dict(seg) if seg else None
    def update_segment(self, seg_id: int, **fields) -> dict | None:
        seg = self._find(seg_id)
        if seg is None or self._lane_state[
                track_for_kind(seg.get("kind"))]["locked"]:
            return None
        self._checkpoint(); apply_segment_edit(seg, **fields)
        self._draw()
        if self.on_change:
            self.on_change(dict(seg), True)
        if seg["id"] == self._selected_id and self.on_select:
            self.on_select(dict(seg))
        return dict(seg)
    def _find(self, seg_id) -> dict | None:
        return next((s for s in self._segments if s["id"] == seg_id), None)
    # ---------- 坐标 ----------
    def _eff_duration(self) -> float:
        """无视频时长时用字幕末尾，纯字幕也能看轨编辑。"""
        if self._duration > 0:
            return self._duration
        return max((s["end"] for s in self._segments), default=0.0)
    def _span(self) -> float:
        return self._view_span or self._eff_duration()
    def _plot_w(self) -> int:
        return max(1, self.canvas.winfo_width() - GUTTER)
    def _x_to_time(self, x: float) -> float:
        frac = (x - GUTTER) / self._plot_w()
        return max(0.0, min(self._eff_duration(),
                            self._view_start + self._span() * frac))
    def _time_to_x(self, t: float) -> float:
        return GUTTER + (t - self._view_start) / self._span() * self._plot_w()
    def _clamp_view(self) -> None:
        duration = self._eff_duration()
        if not duration:
            return
        span = min(self._span(), duration)
        self._view_span = span if span < duration else 0.0
        self._view_start = max(0.0, min(self._view_start, duration - span))
    def _lane_tops(self) -> dict[str, tuple[int, int]]:
        tops, y = {}, RULER_H
        for code, _name, height in TRACK_DEFS:
            height = lane_height(self._lane_state, code, height)
            tops[code] = (y, height)
            y += height
        return tops
    def _canvas_h(self) -> int:
        return RULER_H + sum(h for _t, h in self._lane_tops().values())
    def _segment_at(self, x: float, y: float):
        """命中字幕块 -> (段, move/resize_start/resize_end)，否则 None。"""
        if not self._eff_duration() or x < GUTTER:
            return None
        lane = next((code for code, (top, h) in self._lane_tops().items()
                     if top <= y < top + h), None)
        if lane not in CONTROL_TRACKS:
            return None
        hits = []
        for seg in self._segments:
            if track_for_kind(seg.get("kind")) != lane:
                continue
            x0 = max(GUTTER, self._time_to_x(seg["start"]))
            x1 = self._time_to_x(seg["end"])
            mode = hit_mode(x, x0, x1)
            if mode:
                hits.append((x1 - x0, seg, mode))
        if not hits:
            return None
        # 重叠时边缘优先于块身、已选优先，其次最窄
        hits.sort(key=lambda it: (it[2] == "move",
                                  it[1]["id"] != self._selected_id, it[0]))
        return hits[0][1], hits[0][2]
    # ---------- 交互 ----------
    def _zoom(self, factor: float) -> None:
        if not self._eff_duration():
            return
        centre = self._playhead or self._view_start + self._span() / 2
        frac = (centre - self._view_start) / self._span()
        self._view_span = max(0.05, self._span() * factor)
        self._view_start = centre - self._view_span * frac
        self._clamp_view(); self._draw()
    def _zoom_full(self) -> None:
        self._view_start, self._view_span = 0.0, 0.0; self._draw()
    def _on_wheel(self, event) -> str:
        self._wheel_at(event, 1 / 1.25 if event.delta > 0 else 1.25)
        return "break"
    def _wheel_at(self, event, factor: float) -> None:
        if not self._eff_duration() or event.x < GUTTER:
            return
        anchor = self._x_to_time(event.x)
        frac = (event.x - GUTTER) / self._plot_w()
        self._view_span = max(0.05, self._span() * factor)
        self._view_start = anchor - self._view_span * frac
        self._clamp_view(); self._draw()
    def _on_scroll(self, *args) -> None:
        duration = self._eff_duration()
        if not duration:
            return
        if args[0] == "moveto":
            self._view_start = float(args[1]) * duration
        elif args[0] == "scroll":
            self._view_start += int(args[1]) * self._span() * 0.1
        self._clamp_view(); self._draw()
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
        if event.x < GUTTER:
            self._gutter_click(event.x, event.y)
            return
        if not self._eff_duration():
            return
        hit = self._segment_at(event.x, event.y)
        if not hit:  # A2 正式片段选中
            t = self._x_to_time(event.x)
            clip = next((c for c in self.clips.clips
                         if c.start <= t <= c.end), None)
            if clip: self.clips.select(clip.id); self._draw()
        if hit:
            seg, mode = hit
            if self._lane_state[track_for_kind(seg.get("kind"))]["locked"]:
                self._selected_id = seg["id"]; self._draw()
                if self.on_select:
                    self.on_select(dict(seg))
                return
            self._selected_id = seg["id"]; self._checkpoint()
            self._seg_drag = {"id": seg["id"], "mode": mode, "press_x": event.x,
                              "start": seg["start"], "end": seg["end"]}
            self._draw()
            if self.on_select:
                self.on_select(dict(seg))
            return
        self._dragging = True
        self._playhead = self._x_to_time(event.x)
        self._draw_playhead_only()
        self._queue_seek()
    def _gutter_click(self, x: float, y: float) -> None:
        """轨道头五键：显隐/静音/独奏/锁定/导出（独立状态）。"""
        for code, (top, height) in self._lane_tops().items():
            if code not in CONTROL_TRACKS or not top <= y < top + height:
                continue
            for i, field in enumerate(("visible", "muted", "solo",
                                       "locked", "export_enabled")):
                if 108 + i * 23 <= x < 129 + i * 23:
                    toggle_lane(self._lane_state, code, field)
                    self.canvas.configure(height=self._canvas_h())
                    self._draw()
                    return
    def _on_drag(self, event) -> None:
        if self._seg_drag:
            seg = self._find(self._seg_drag["id"])
            if seg is None:
                self._seg_drag = None
                return
            delta = (event.x - self._seg_drag["press_x"]) * self._span() / self._plot_w()
            seg["start"], seg["end"] = drag_times(
                self._seg_drag["start"], self._seg_drag["end"],
                self._seg_drag["mode"], delta, duration=self._eff_duration())
            self._draw()
            if self.on_change:
                self.on_change(dict(seg), False)
            return
        if not self._dragging:
            return
        self._playhead = self._x_to_time(event.x)
        self._draw_playhead_only()
        self._queue_seek()
    def _on_release(self, event) -> None:
        if self._seg_drag:
            seg = self._find(self._seg_drag["id"])
            self._seg_drag = None
            self._draw()
            if seg is not None and self.on_change:
                self.on_change(dict(seg), True)
            return
        if not self._dragging:
            return
        self._dragging = False
        self._playhead = self._x_to_time(event.x)
        if self._seek_after is not None:
            self.after_cancel(self._seek_after)
            self._seek_after = None
        self._pending_seek = None
        self._draw_playhead_only()
        self._emit_seek(precise=True)      # 松手精确定帧到毫秒
    def _on_double(self, event) -> None:
        hit = self._segment_at(event.x, event.y)
        if not hit:
            return
        seg, _mode = hit
        self._seg_drag = None
        self._selected_id = seg["id"]
        text = simpledialog.askstring("字幕", "文字", parent=self,
                                      initialvalue=seg["text"])
        if text is None:
            return
        apply_text_edit(seg, text)
        self._draw()
        if self.on_change:
            self.on_change(dict(seg), True)
        if self.on_select:
            self.on_select(dict(seg))
    def _on_hover(self, event) -> None:
        if self._seg_drag or self._dragging:
            return
        hit = self._segment_at(event.x, event.y)
        cursor = "crosshair"
        if hit:
            cursor = "fleur" if hit[1] == "move" else "sb_h_double_arrow"
        if str(self.canvas.cget("cursor")) != cursor:
            self.canvas.configure(cursor=cursor)
