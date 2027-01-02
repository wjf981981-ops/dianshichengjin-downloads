from __future__ import annotations
"""时间轴播放/统一撤销/A2片段/项目保存（TimelineView mixin）。"""
import copy
from tkinter import simpledialog

from .clip_model import ClipStore, History
from .project_io import load_project, save_project
from .track_lanes import CONTROL_TRACKS, toggle_lane
from .workbench import drag_times, hit_mode, track_for_kind

GUTTER = 228  # 与 timeline_view/timeline_draw 轨道头宽一致


class TimelineOpsMixin:
    def _engine_tick(self, pos, playing):
        # 同一主钟位置同时驱动播放头、视频帧、当前字幕
        self._playhead = pos
        self._draw_playhead_only()
        if playing and self.on_seek:
            import time as _time
            now = _time.monotonic()
            if now - getattr(self, "_last_frame_sync", 0.0) >= 0.12:
                self._last_frame_sync = now
                self.on_seek(pos, False)

    def toggle_play(self):
        self.engine.set_duration(self._eff_duration())
        self.engine.attach(self._source)
        if self.engine.playing:
            self.engine.pause()
        else:
            self.engine.position = self._playhead
            self.engine.play()  # 真音频输出作主钟
            self.after(50, self._play_tick)

    def _play_tick(self):
        self.engine.tick()
        if self.engine.playing:
            self.after(50, self._play_tick)

    def _snapshot(self):
        return {
            "segments": copy.deepcopy(self._segments),
            "selected_id": self._selected_id,
            "clips": self.clips.to_dicts(),
            "clip_selected_id": self.clips.selected_id,
            "bg_blocks": copy.deepcopy(self._bg_blocks),
        }

    def _restore_snapshot(self, snap) -> None:
        self._segments = copy.deepcopy(snap["segments"])
        self._selected_id = snap["selected_id"]
        self.clips = ClipStore.from_dicts(copy.deepcopy(snap["clips"]))
        self.clips.selected_id = snap["clip_selected_id"]
        self._bg_blocks = copy.deepcopy(snap["bg_blocks"])
        self._draw()
        if self.on_segments:
            self.on_segments(self.segments)
        if self.on_select:
            seg = self._find(self._selected_id)
            self.on_select(dict(seg) if seg else None)

    def _checkpoint(self):
        self._history.push(self._snapshot())

    def _reset_history(self):
        self._history = History()

    def undo(self):
        snap = self._history.undo(self._snapshot())
        if snap is not None:
            self._restore_snapshot(snap)

    def redo(self):
        snap = self._history.redo(self._snapshot())
        if snap is not None:
            self._restore_snapshot(snap)

    def _sync_clips(self, draw: bool = True):
        self._bg_blocks = [{
            "id": -c.id, "start": c.start, "end": c.end,
            "kind": "uncertain" if c.activity == "uncertain" else "background",
            "text": c.label, "source": "", "translation": "",
            "track_id": "A2",
            "classification": "UNCERTAIN" if c.activity == "uncertain" else "BACKGROUND",
            "activity": c.activity,
            "activity_confidence": c.activity_confidence,
            "export_enabled": False, "translations": {},
            "display_lang": None,
        } for c in self.clips.clips]
        if draw:
            self._draw()

    def split_clip_at_playhead(self):
        if self._lane_state["A2"]["locked"]:
            return None
        clip = self.clips.find(self.clips.selected_id)
        if clip is None or not clip.start < self._playhead < clip.end:
            return None
        self._checkpoint()
        right = self.clips.split(clip.id, self._playhead)
        if right is None:
            self._history.undo(self._snapshot())
            return None
        self.clips.select(right.id)
        self._sync_clips()
        return right

    def delete_selected_clip(self):
        if self._lane_state["A2"]["locked"]:
            return False
        clip = self.clips.find(self.clips.selected_id)
        if clip is None:
            return False
        self._checkpoint()
        if not self.clips.delete(clip.id):
            self._history.undo(self._snapshot())
            return False
        self._sync_clips()
        return True

    def save_project_file(self, path, settings=None):
        from .project_io import peaks_to_data
        return save_project(
            path, source=self._source, segments=self._segments,
            clips=self.clips.to_dicts(), lane_state=self._lane_state,
            playhead=self._playhead, settings=settings or {},
            stems={k: str(v) for k, v in (self._stems or {}).items()},
            peaks=peaks_to_data(self._peaks),
            stem_peaks={k: peaks_to_data(v) for k, v in
                        (self._stem_peaks or {}).items()},
            duration=self._duration)

    def load_project_file(self, path):
        from pathlib import Path
        from .project_io import peaks_from_data
        data = load_project(path)
        # 先恢复源媒体/分离轨/波形，再恢复段与轨道状态，
        # 不让 load() 的清空冲掉已恢复的字幕轨
        source = data.get("source") or ""
        if source:
            self._source = Path(source)
        self._duration = float(data.get("duration") or 0.0)
        self._stems = {k: Path(v) for k, v in
                       (data.get("stems") or {}).items() if v}
        self._peaks = peaks_from_data(data.get("peaks"))
        self._stem_peaks = {k: peaks_from_data(v) for k, v in
                            (data.get("stem_peaks") or {}).items()}
        self._segments = data["segments"]
        self.clips = ClipStore.from_dicts(data["clips"])
        self._lane_state.update(data["lane_state"] or {})
        for code in ("T2", "R1"):
            if code in self._lane_state:
                self._lane_state[code]["export_enabled"] = False
        self._playhead = float(data["playhead"] or 0)
        self.engine.set_duration(self._eff_duration())
        self.engine.attach(self._source)
        self.engine.position = self._playhead
        self._selected_id = None
        self._reset_history()
        self._sync_clips()
        if self.on_segments:
            self.on_segments(self.segments)
        return data

    def _segment_at(self, x: float, y: float):
        """命中字幕块 -> (段, move/resize_start/resize_end)，否则 None。"""
        if not self._eff_duration() or x < GUTTER:
            return None
        lane = next((code for code, (top, h) in self._lane_tops().items()
                     if top <= y < top + h), None)
        if lane not in CONTROL_TRACKS or lane == "A2":
            return None
        hits = []
        for seg in self._segments:
            if (seg.get("track_id") or track_for_kind(seg.get("kind"))) != lane:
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
    def _clip_at(self, x: float, y: float):
        """命中 A2 正式片段 -> (clip, move/resize_start/resize_end)。"""
        if not self._eff_duration() or x < GUTTER:
            return None
        top, height = self._lane_tops()["A2"]
        if not top <= y < top + height:
            return None
        hits = []
        for clip in self.clips.clips:
            x0 = max(GUTTER, self._time_to_x(clip.start))
            x1 = self._time_to_x(clip.end)
            mode = hit_mode(x, x0, x1)
            if mode:
                hits.append((x1 - x0, clip, mode))
        if not hits:
            return None
        hits.sort(key=lambda it: (it[2] == "move",
                                  it[1].id != self.clips.selected_id, it[0]))
        return hits[0][1], hits[0][2]
    def _on_press(self, event) -> None:
        if event.x < GUTTER:
            self._gutter_click(event.x, event.y)
            return
        if not self._eff_duration():
            return
        clip_hit = self._clip_at(event.x, event.y)
        if clip_hit:
            clip, mode = clip_hit
            self.clips.select(clip.id)
            self._selected_id = None
            if not self._lane_state["A2"]["locked"]:
                self._seg_drag = {
                    "type": "clip", "id": clip.id, "mode": mode,
                    "press_x": event.x, "start": clip.start,
                    "end": clip.end, "source_start": clip.source_start,
                    "source_end": clip.source_end, "checkpointed": False}
            self._draw()
            return
        hit = self._segment_at(event.x, event.y)
        if hit:
            seg, mode = hit
            lane = seg.get("track_id") or track_for_kind(seg.get("kind"))
            self._selected_id = seg["id"]
            self.clips.select(None)
            if not self._lane_state[lane]["locked"]:
                self._seg_drag = {
                    "type": "segment", "id": seg["id"], "mode": mode,
                    "press_x": event.x, "start": seg["start"],
                    "end": seg["end"], "checkpointed": False}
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
            drag = self._seg_drag
            delta = (event.x - drag["press_x"]) * self._span() / self._plot_w()
            if delta and not drag["checkpointed"]:
                self._checkpoint()  # 真发生编辑才进统一撤销栈
                drag["checkpointed"] = True
            start, end = drag_times(
                drag["start"], drag["end"], drag["mode"], delta,
                duration=self._eff_duration())
            if drag.get("type") == "clip":
                clip = self.clips.find(drag["id"])
                if clip is None:
                    self._seg_drag = None
                    return
                clip.start, clip.end = start, end
                if drag["mode"] == "resize_start":
                    clip.source_start = drag["source_start"] + (start - drag["start"])
                    clip.source_end = clip.source_start + clip.duration
                elif drag["mode"] == "resize_end":
                    clip.source_start = drag["source_start"]
                    clip.source_end = clip.source_start + clip.duration
                else:  # move 只改轨上位置，源入出点不变
                    clip.source_start = drag["source_start"]
                    clip.source_end = drag["source_end"]
                self.clips.clips.sort(key=lambda c: c.start)
                self._sync_clips(draw=False)
                self._draw()
                return
            seg = self._find(drag["id"])
            if seg is None:
                self._seg_drag = None
                return
            seg["start"], seg["end"] = start, end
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
            drag, self._seg_drag = self._seg_drag, None
            self._draw()
            if drag.get("type") != "clip":
                seg = self._find(drag["id"])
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
        self._emit_seek(precise=True)
    def _on_double(self, event) -> None:
        clip_hit = self._clip_at(event.x, event.y)
        if clip_hit:
            clip, _mode = clip_hit
            self._seg_drag = None
            self.clips.select(clip.id)
            self._playhead = min(max(self._playhead, clip.start), clip.end)
            self._draw()
            return
        hit = self._segment_at(event.x, event.y)
        if not hit:
            return
        seg, _mode = hit
        self._seg_drag = None
        self._selected_id = seg["id"]
        text = simpledialog.askstring("字幕", "文字", parent=self,
                                      initialvalue=seg["text"])
        if text is None or text == seg["text"]:
            return
        self._checkpoint()
        apply_text_edit(seg, text)
        self._draw()
        if self.on_change:
            self.on_change(dict(seg), True)
        if self.on_select:
            self.on_select(dict(seg))
    def _on_hover(self, event) -> None:
        if self._seg_drag or self._dragging:
            return
        hit = self._clip_at(event.x, event.y) or self._segment_at(event.x, event.y)
        cursor = "crosshair"
        if hit:
            cursor = "fleur" if hit[1] == "move" else "sb_h_double_arrow"
        if str(self.canvas.cget("cursor")) != cursor:
            self.canvas.configure(cursor=cursor)
