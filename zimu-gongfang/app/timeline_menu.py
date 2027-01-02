from __future__ import annotations
"""时间轴右键菜单 + 切割/合并（TimelineView mixin）。

轨道头与片段右键：显隐/静音/独奏/锁定/导出开关、试听本轨、
分离人声伴奏、切割（播放头/右键处）、合并相邻、删除、改分类。
快捷键 S 在播放头处切割选中片段（无选中则切全轨跨播放头片段）。
"""
import copy
import threading
import tkinter as tk

from .playback import build_isolated_audition
from .track_lanes import CONTROL_TRACKS, play_audition, toggle_lane
from .workbench import KIND_LABELS, TRACK_DEFS, apply_segment_edit, track_for_kind

GUTTER = 228
LANE_FIELDS = (("visible", "显示"), ("muted", "静音"), ("solo", "独奏"),
               ("locked", "锁定"), ("export_enabled", "导出"))
ACTIVITY_LABELS = {"bgm": "背景音乐", "ambient": "环境声",
                   "sfx": "音效", "uncertain": "待确认"}


class TimelineMenuMixin:
    # ---------- 定位 ----------
    def _lane_at(self, y: float) -> str | None:
        return next((code for code, (top, h) in self._lane_tops().items()
                     if top <= y < top + h), None)

    def _context_target(self, x: float, y: float) -> dict:
        """右键命中：片段 > 轨道头 > 轨道空白。"""
        lane = self._lane_at(y)
        if x >= GUTTER:
            clip_hit = self._clip_at(x, y)
            if clip_hit:
                return {"lane": "A2", "clip": clip_hit[0],
                        "segment": None, "time": self._x_to_time(x)}
            hit = self._segment_at(x, y)
            if hit:
                seg = hit[0]
                return {"lane": seg.get("track_id")
                        or track_for_kind(seg.get("kind")),
                        "clip": None, "segment": seg,
                        "time": self._x_to_time(x)}
        return {"lane": lane, "clip": None, "segment": None,
                "time": self._x_to_time(x) if x >= GUTTER else self._playhead}

    # ---------- 切割 / 合并 / 删除 / 改分类 ----------
    def split_segment(self, seg_id: int, at: float) -> dict | None:
        seg = self._find(seg_id)
        if seg is None or not seg["start"] + 0.05 < at < seg["end"] - 0.05:
            return None
        lane = seg.get("track_id") or track_for_kind(seg.get("kind"))
        if self._lane_state[lane]["locked"]:
            return None
        self._checkpoint()
        right = copy.deepcopy(seg)
        right["id"] = max((s["id"] for s in self._segments), default=0) + 1
        right["start"] = round(at, 3)
        seg["end"] = round(at, 3)
        self._segments.append(right)
        self._segments.sort(key=lambda s: (s["start"], s["id"]))
        self._selected_id = right["id"]
        self._after_edit(right)
        return right

    def split_clip(self, clip_id: int, at: float):
        if self._lane_state["A2"]["locked"]:
            return None
        clip = self.clips.find(clip_id)
        if clip is None or not clip.start + 0.05 < at < clip.end - 0.05:
            return None
        self._checkpoint()
        right = self.clips.split(clip_id, at)
        if right is None:
            self._history.undo(self._snapshot())
            return None
        self.clips.select(right.id)
        self._sync_clips()
        return right

    def split_at_playhead(self) -> int:
        """S 切割：选中片段优先；无选中切全轨跨播放头的字幕/A2 片段
        （视频轨切割即全轨同点切）。返回切开的片段数。"""
        at = self._playhead
        if self.clips.selected_id is not None:
            return 1 if self.split_clip(self.clips.selected_id, at) else 0
        if self._selected_id is not None:
            return 1 if self.split_segment(self._selected_id, at) else 0
        count = 0
        for seg in list(self._segments):
            if seg["start"] + 0.05 < at < seg["end"] - 0.05:
                count += 1 if self.split_segment(seg["id"], at) else 0
        for clip in list(self.clips.clips):
            if clip.start + 0.05 < at < clip.end - 0.05:
                count += 1 if self.split_clip(clip.id, at) else 0
        return count

    def merge_segment_next(self, seg_id: int) -> dict | None:
        """与同轨下一相邻段合并（文字拼接、时长并到下一段末尾）。"""
        seg = self._find(seg_id)
        if seg is None:
            return None
        lane = seg.get("track_id") or track_for_kind(seg.get("kind"))
        if self._lane_state[lane]["locked"]:
            return None
        nxt = min((s for s in self._segments if s is not seg
                   and (s.get("track_id")
                        or track_for_kind(s.get("kind"))) == lane
                   and s["start"] >= seg["end"] - 0.001),
                  key=lambda s: s["start"], default=None)
        if nxt is None:
            return None
        self._checkpoint()
        seg["end"] = nxt["end"]
        for field in ("text", "source", "translation"):
            if nxt.get(field) and nxt[field] not in (seg.get(field) or ""):
                seg[field] = (seg.get(field) or "") + nxt[field]
        self._segments.remove(nxt)
        self._selected_id = seg["id"]
        self._after_edit(seg)
        return seg

    def merge_clip_next(self, clip_id: int):
        if self._lane_state["A2"]["locked"]:
            return None
        clip = self.clips.find(clip_id)
        if clip is None:
            return None
        nxt = min((c for c in self.clips.clips if c is not clip
                   and c.start >= clip.end - 0.001),
                  key=lambda c: c.start, default=None)
        if nxt is None:
            return None
        self._checkpoint()
        clip.end = nxt.end
        clip.source_end = nxt.source_end
        self.clips.clips.remove(nxt)
        self.clips.select(clip.id)
        self._sync_clips()
        return clip

    def delete_segment(self, seg_id: int) -> bool:
        seg = self._find(seg_id)
        if seg is None:
            return False
        lane = seg.get("track_id") or track_for_kind(seg.get("kind"))
        if self._lane_state[lane]["locked"]:
            return False
        self._checkpoint()
        self._segments.remove(seg)
        if self._selected_id == seg_id:
            self._selected_id = None
        self._after_edit(None)
        return True

    def change_segment_kind(self, seg_id: int, kind: str) -> dict | None:
        seg = self._find(seg_id)
        if seg is None or kind not in KIND_LABELS:
            return None
        lane = seg.get("track_id") or track_for_kind(seg.get("kind"))
        if self._lane_state[lane]["locked"]:
            return None
        self._checkpoint()
        apply_segment_edit(seg, kind=kind)
        self._selected_id = seg["id"]
        self._after_edit(seg)
        return seg

    def change_clip_activity(self, clip_id: int, activity: str):
        if self._lane_state["A2"]["locked"] or activity not in ACTIVITY_LABELS:
            return None
        clip = self.clips.find(clip_id)
        if clip is None:
            return None
        self._checkpoint()
        clip.activity = activity
        clip.label = ACTIVITY_LABELS[activity]
        self._sync_clips()
        return clip

    def _after_edit(self, seg) -> None:
        self._draw()
        if self.on_segments:
            self.on_segments(self.segments)
        if seg is not None and self.on_change:
            self.on_change(dict(seg), True)
        if self.on_select:
            self.on_select(dict(seg) if seg else None)

    # ---------- 轨道开关 / 试听 / 分离 ----------
    def toggle_track(self, code: str, field: str) -> None:
        if code not in CONTROL_TRACKS:
            return
        toggle_lane(self._lane_state, code, field)
        self.canvas.configure(height=self._canvas_h())
        self._draw()

    def audition_track(self, code: str) -> None:
        """只试听本轨 15 秒（独奏副本，不改轨道状态）。"""
        state = {k: dict(v) for k, v in self._lane_state.items()}
        for other in state:
            state[other]["solo"] = other == code
            state[other]["muted"] = other != code

        def work() -> None:
            out = build_isolated_audition(
                state, self._stems, self._source, self._segments,
                self._playhead, clips=self.clips.clips)
            if out:
                play_audition(out)
        threading.Thread(target=work, daemon=True).start()

    def separate_stems(self) -> None:
        if getattr(self, "on_separate", None):
            self.on_separate()

    # ---------- 右键菜单 ----------
    def _on_context(self, event) -> str:
        target = self._context_target(event.x, event.y)
        lane, seg, clip = target["lane"], target["segment"], target["clip"]
        if seg is not None:
            self._selected_id = seg["id"]
            self.clips.select(None)
            self._draw()
            if self.on_select:
                self.on_select(dict(seg))
        elif clip is not None:
            self.clips.select(clip.id)
            self._selected_id = None
            self._draw()
        menu = self.build_context_menu(target)
        try:
            menu.tk_popup(event.x_root, event.y_root)
        finally:
            menu.grab_release()
        return "break"

    def build_context_menu(self, target: dict) -> tk.Menu:
        lane, seg, clip = target["lane"], target["segment"], target["clip"]
        at = target["time"]
        menu = tk.Menu(self, tearoff=0)
        names = dict((c, n) for c, n, _h in TRACK_DEFS)
        if lane:
            menu.add_command(label=f"{lane} {names.get(lane, '')}",
                             state="disabled")
            menu.add_separator()
        if seg is not None:
            menu.add_command(label="切割（播放头处） S",
                             command=lambda: self.split_segment(
                                 seg["id"], self._playhead))
            menu.add_command(label="切割（右键处）",
                             command=lambda: self.split_segment(seg["id"], at))
            menu.add_command(label="合并相邻",
                             command=lambda: self.merge_segment_next(seg["id"]))
            menu.add_command(label="删除片段",
                             command=lambda: self.delete_segment(seg["id"]))
            sub = tk.Menu(menu, tearoff=0)
            for kind, label in KIND_LABELS.items():
                sub.add_command(
                    label=("✓ " if seg.get("kind") == kind else "　") + label,
                    command=lambda k=kind: self.change_segment_kind(seg["id"], k))
            menu.add_cascade(label="改分类", menu=sub)
            menu.add_separator()
        elif clip is not None:
            menu.add_command(label="切割（播放头处） S",
                             command=lambda: self.split_clip(
                                 clip.id, self._playhead))
            menu.add_command(label="切割（右键处）",
                             command=lambda: self.split_clip(clip.id, at))
            menu.add_command(label="合并相邻",
                             command=lambda: self.merge_clip_next(clip.id))
            menu.add_command(label="删除片段",
                             command=lambda: self._delete_clip(clip.id))
            sub = tk.Menu(menu, tearoff=0)
            for activity, label in ACTIVITY_LABELS.items():
                sub.add_command(
                    label=("✓ " if clip.activity == activity else "　") + label,
                    command=lambda a=activity: self.change_clip_activity(
                        clip.id, a))
            menu.add_cascade(label="改分类", menu=sub)
            menu.add_separator()
        else:
            menu.add_command(label="切割（播放头处全轨） S",
                             command=self.split_at_playhead)
            menu.add_separator()
        if lane in CONTROL_TRACKS:
            state = self._lane_state[lane]
            for field, label in LANE_FIELDS:
                disabled = field == "export_enabled" and lane in ("T2", "R1")
                menu.add_command(
                    label=("✓ " if state[field] else "　") + label,
                    state="disabled" if disabled else "normal",
                    command=lambda f=field: self.toggle_track(lane, f))
            menu.add_separator()
            menu.add_command(label="试听本轨",
                             command=lambda: self.audition_track(lane))
        menu.add_command(label="分离人声伴奏", command=self.separate_stems,
                         state="normal" if getattr(self, "on_separate", None)
                         else "disabled")
        return menu

    def _delete_clip(self, clip_id: int) -> bool:
        if self._lane_state["A2"]["locked"]:
            return False
        self._checkpoint()
        if not self.clips.delete(clip_id):
            self._history.undo(self._snapshot())
            return False
        self._sync_clips()
        return True

    def _on_key_split(self, _event=None) -> str:
        self.split_at_playhead()
        return "break"
