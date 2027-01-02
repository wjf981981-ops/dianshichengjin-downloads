from __future__ import annotations
"""时间轴绘制：标尺/视频缩略图/三轨波形与段落块/轨道头控制。
数据与状态在 timeline_view.TimelineView，本 mixin 只负责画。
"""
import math
from .track_lanes import (CONTROL_TRACKS, TRACK_COLORS, TRACK_KIND,
                          lane_audible, masked_peaks)
from .workbench import TRACK_DEFS, format_ms, track_for_kind
BG, PANEL, LANE = "#0d0d0f", "#141417", "#191920"
GOLD, GOLD_DIM, GOLD_LIGHT = "#d4af37", "#6e5a1e", "#f5d67b"
WAVE_GREEN, WAVE_RMS = "#35d05a", "#1c7a38"
TEXT, MUTED = "#ececf1", "#9a9aa3"
GRID, GRID_MAJOR, PLAYHEAD = "#2a2a31", "#45454f", "#e5484d"
GUTTER, RULER_H = 228, 26
class TimelineDrawMixin:
    # ---------- 绘制 ----------
    def _on_configure(self, e) -> None:
        if (e.width, e.height) == self._last_size: return
        self._last_size = (e.width, e.height)
        if self._draw_after is None: self._draw_after = self.after_idle(self._draw_idle)
    def _draw_idle(self) -> None: self._draw_after = None; self._draw()
    def _draw(self) -> None:
        """双缓冲式全量重绘：新一帧先完整画在旧帧之上，再删旧帧
        item，画布任何时刻都不空白，缩放/resize 不闪。"""
        old = self.canvas.find_all()
        try:
            self._draw_frame()
        finally:
            for item in old:
                self.canvas.delete(item)
    def _draw_playhead_only(self) -> None:
        """增量绘制：拖播放头只重画字幕块层（活动块高亮）与播放头，
        静态层（标尺/缩略图/波形/轨道头）item 原样保留。"""
        duration = self._eff_duration()
        self._time_label.configure(
            text=f"{format_ms(self._playhead)} / {format_ms(duration)}")
        if not duration:
            return
        width = max(1, self.canvas.winfo_width())
        start, span = self._view_start, self._span()
        old = self.canvas.find_withtag("segblocks") \
            + self.canvas.find_withtag("playhead")
        self._draw_subtitle_lanes(width, start, span)
        self._draw_playhead(width, start, span)
        for item in old:
            self.canvas.delete(item)
    def _draw_playhead(self, width, start, span) -> None:
        if start <= self._playhead <= start + span:
            x = self._time_to_x(self._playhead)
            self.canvas.create_polygon(x - 6, 0, x + 6, 0, x, 10,
                                       fill=PLAYHEAD, outline="",
                                       tags="playhead")
            self.canvas.create_line(x, 0, x, self._canvas_h(),
                                    fill=PLAYHEAD, width=2,
                                    tags="playhead")
    def _draw_frame(self) -> None:
        c = self.canvas
        width = max(1, c.winfo_width())
        duration = self._eff_duration()
        self._time_label.configure(text=f"{format_ms(self._playhead)} / "
                                        f"{format_ms(duration)}")
        tops = self._lane_tops()
        canvas_h = self._canvas_h()
        c.create_rectangle(0, 0, GUTTER, canvas_h, fill=PANEL, outline="")
        c.create_rectangle(GUTTER, 0, width, RULER_H, fill=PANEL, outline="")
        for code, name, _full in TRACK_DEFS:
            top, height = tops[code]
            c.create_rectangle(GUTTER, top, width, top + height, fill=LANE, outline="")
            c.create_line(0, top + height, width, top + height, fill=GRID)
            self._draw_lane_header(code, name, top, height)
        c.create_line(GUTTER, 0, GUTTER, canvas_h, fill=GOLD_DIM)
        if not duration:
            self._scroll.set(0, 1)
            return
        start, span = self._view_start, self._span()
        self._scroll.set(start / duration, (start + span) / duration)
        self._draw_ruler(width, start, span)
        self._draw_video_lane(width)
        self._draw_track_lanes(width, start, span)
        self._draw_playhead(width, start, span)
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
                self.canvas.create_line(x, RULER_H - (10 if major else 5), x,
                    RULER_H, fill=GOLD_DIM if major else GRID_MAJOR)
                if major:
                    self.canvas.create_line(x, RULER_H, x, self._canvas_h(), fill=GRID)
                    self.canvas.create_text(x + 3, RULER_H / 2, anchor="w",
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
                max(h, round(img.height * scale))), Image.LANCZOS)
            left, top = (resized.width - w) // 2, (resized.height - h) // 2
            cropped = resized.crop((left, top, left + w, top + h))
            self._thumb_photos[key] = ImageTk.PhotoImage(cropped)
        return self._thumb_photos[key]
    def _draw_video_lane(self, width) -> None:
        top, height = self._lane_tops()["V1"]
        top, height = top + 2, height - 4
        if not self._thumbs:
            self.canvas.create_rectangle(GUTTER + 2, top, width - 2, top + height,
                                         outline=GOLD_DIM)
            return
        edges = [0.0] + [(self._thumbs[i][0] + self._thumbs[i + 1][0]) / 2
                         for i in range(len(self._thumbs) - 1)] \
            + [self._eff_duration()]
        for i in range(len(self._thumbs)):
            x0 = max(GUTTER, self._time_to_x(edges[i]))
            x1 = min(width, self._time_to_x(edges[i + 1]))
            if x1 - x0 < 8:
                continue
            photo = self._thumb_photo(i, int(x1 - x0), height)
            self.canvas.create_image(x0, top, anchor="nw", image=photo)
            self.canvas.create_rectangle(x0, top, x1, top + height, outline=BG)
    def _draw_lane_header(self, code, name, top, height) -> None:
        """轨道头：色标+轨名+段数，每轨显/静/独/锁/导五键。"""
        c = self.canvas
        kind = TRACK_KIND.get(code)
        color = TRACK_COLORS[code][1] if code in TRACK_COLORS else GOLD
        if kind:
            c.create_rectangle(4, top + 4, 10, top + height - 4,
                               fill=color, outline="")
        count = sum(1 for sg in self._segments
                    if (sg.get("track_id") or track_for_kind(sg.get("kind"))) == code)
        if code == "A2":
            count = len(self._bg_blocks) or count
        label = f"{code} {name}" + (f" {count}段" if kind else "")
        c.create_text(14, top + height / 2, anchor="w", text=label,
                      fill=color, font=("", 9, "bold"))
        if code not in CONTROL_TRACKS:
            return
        state = self._lane_state[code]
        for i, (field, text) in enumerate((("visible", "显"),
                                           ("muted", "静"), ("solo", "独"),
                                           ("locked", "锁"),
                                           ("export_enabled", "导"))):
            x0, y0 = 108 + i * 23, top + height / 2 - 9
            on = state[field]
            c.create_rectangle(x0, y0, x0 + 21, y0 + 18,
                               fill=color if on and field != "visible"
                               else "#26262e",
                               outline=color if on else GRID_MAJOR)
            c.create_text(x0 + 10, y0 + 9, text=text, font=("", 8, "bold"),
                          fill="#111111" if on and field != "visible"
                          else (TEXT if on else MUTED))
    def _draw_track_lanes(self, width, start, span) -> None:
        """六条真轨：A1原声/A2伴奏/A3人声/T1/T2/R1按段掩码波形+块。"""
        vocals = self._stem_peaks.get("vocals") or self._peaks
        accomp = self._stem_peaks.get("no_vocals")
        lane_peaks = {
            "A1": self._peaks,
            "A2": accomp,
            "A3": self._stem_peaks.get("vocals"),
            "T1": masked_peaks(vocals, self._segments, "speech"),
            "T2": masked_peaks(vocals, self._segments, "lyric"),
            "R1": masked_peaks(vocals, self._segments, "uncertain"),
        }
        for code in CONTROL_TRACKS:
            if not self._lane_state[code]["visible"]:
                continue
            _bg, edge, light = TRACK_COLORS[code]
            dim = not lane_audible(self._lane_state, code)
            self._draw_wave_lane(code, lane_peaks[code], width, start, span,
                                 GRID_MAJOR if dim else edge,
                                 GRID if dim else light)
        self._draw_subtitle_lanes(width, start, span)
    def _draw_subtitle_lanes(self, width, start, span) -> None:
        tops = self._lane_tops()
        # A2 只画正式片段块，避免背景字幕段与片段重复；T1/T2/R1 画字幕段
        blocks = [sg for sg in self._segments
                  if (sg.get("track_id") or track_for_kind(sg.get("kind"))) != "A2"]
        blocks += self._bg_blocks
        for seg in blocks:
            code = seg.get("track_id") or track_for_kind(seg.get("kind"))
            if not self._lane_state[code]["visible"]:
                continue
            if seg["end"] < start or seg["start"] > start + span:
                continue
            top, height = tops[code]
            top, height = top + 7, height - 14
            x0 = max(GUTTER, self._time_to_x(seg["start"]))
            x1 = min(width, self._time_to_x(seg["end"]))
            if x1 - x0 < 3:
                continue
            active = seg["start"] <= self._playhead < seg["end"]
            selected = (seg["id"] == -self.clips.selected_id
                        if code == "A2" and self.clips.selected_id is not None
                        else seg["id"] == self._selected_id)
            bg, edge, _light = TRACK_COLORS[code]
            if code == "A2" and seg.get("activity") == "bgm":
                bg = ""      # 已证背景音乐块只描边，波形在块里看得见
            self.canvas.create_rectangle(x0 + 1, top, x1 - 1, top + height,
                fill=edge if active else bg, width=2 if selected or active else 1,
                outline=GOLD_LIGHT if selected else edge, tags="segblocks")
            if x1 - x0 > 16:      # 边缘把手：可拖改时长
                for hx in (x0 + 3, x1 - 3):
                    self.canvas.create_line(hx, top + 3, hx, top + height - 3,
                        fill="#111111" if active else edge, width=2,
                        tags="segblocks")
            if x1 - x0 > 36 and seg["text"]:
                max_chars = max(1, int((x1 - x0 - 14) / 11))
                self.canvas.create_text(x0 + 7, top + height / 2, anchor="w",
                    text=seg["text"][:max_chars], font=("", 9),
                    fill="#111111" if active else TEXT, tags="segblocks")
    def _draw_wave_lane(self, code, peaks, width, start, span,
                        color, rms_color) -> None:
        top, height = self._lane_tops()[code]
        mid, amp = top + height / 2, height / 2 - 4
        self.canvas.create_line(GUTTER, mid, width, mid, fill=GRID_MAJOR)
        if not peaks:
            return
        mins, maxs, rms = peaks["mins"], peaks["maxs"], peaks["rms"]
        per = peaks["duration"] / len(mins)
        peak = float(maxs.max()) if len(maxs) else 0.0
        gain = min(40.0, 0.95 / peak) if peak > 0.01 else 1.0
        amp *= gain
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
            top_pts += [x, mid - high * amp]; bot_pts += [x, mid - low * amp]
            rms_top += [x, mid - level * amp]; rms_bot += [x, mid + level * amp]
        if len(top_pts) >= 4:
            for pts, col in ((top_pts, color), (bot_pts, color),
                             (rms_top, rms_color), (rms_bot, rms_color)):
                self.canvas.create_line(*pts, fill=col, width=1)
