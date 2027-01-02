from __future__ import annotations
"""时间轴播放/撤销/A2片段/项目保存（TimelineView mixin）。"""
import copy
from .clip_model import ClipStore
from .project_io import load_project, save_project


class TimelineOpsMixin:
    def _engine_tick(self, pos, playing):
        self._playhead = pos; self._draw_playhead_only()
    def toggle_play(self):
        self.engine.set_duration(self._eff_duration())
        if self.engine.playing: self.engine.pause()
        else:
            self.engine.seek(self._playhead); self.engine.play()
            self.after(50, self._play_tick)
    def _play_tick(self):
        self.engine.tick()
        if self.engine.playing: self.after(50, self._play_tick)
    def _checkpoint(self):
        import copy; self._history.push(copy.deepcopy(self._segments))
    def undo(self):
        snap = self._history.undo(self._segments)
        if snap is not None:
            self._segments = snap; self._draw()
            if self.on_segments: self.on_segments(self.segments)
        elif self.clips.undo(): self._sync_clips()
    def redo(self):
        snap = self._history.redo(self._segments)
        if snap is not None:
            self._segments = snap; self._draw()
            if self.on_segments: self.on_segments(self.segments)
        elif self.clips.redo(): self._sync_clips()
    def _sync_clips(self):
        self._bg_blocks = [{"id": -c.id, "start": c.start, "end": c.end,
            "kind": "background", "text": c.label, "source": "",
            "translation": "", "track_id": "A2",
            "classification": "BACKGROUND", "activity": c.activity,
            "export_enabled": c.export_enabled, "translations": {},
            "display_lang": None} for c in self.clips.clips]
        self._draw()
    def split_clip_at_playhead(self):
        for c in list(self.clips.clips):
            if c.start < self._playhead < c.end:
                self.clips.split(c.id, self._playhead); break
        self._sync_clips()
    def delete_selected_clip(self):
        if self.clips.selected_id is not None:
            self.clips.delete(self.clips.selected_id); self._sync_clips()
    def save_project_file(self, path):
        return save_project(path, source=self._source,
            segments=self._segments, clips=self.clips.to_dicts(),
            lane_state=self._lane_state, playhead=self._playhead)
    def load_project_file(self, path):
        data = load_project(path)
        self._segments = data["segments"]
        self.clips = ClipStore.from_dicts(data["clips"])
        self._lane_state.update(data["lane_state"] or {})
        self._playhead = float(data["playhead"] or 0)
        self._sync_clips()
        if self.on_segments: self.on_segments(self.segments)
        return data
