from __future__ import annotations
"""A2 正式音频片段模型：可选/可移/可裁/可分/可删 + 撤销重做。

片段是正式数据（稳定 id、源起止、轨上位置、活动类别），
不是临时能量块 dict。所有编辑走 ClipStore，自动进撤销栈。
"""
import copy
import itertools
from dataclasses import asdict, dataclass, field


@dataclass
class AudioClip:
    id: int
    track_id: str = "A2"
    start: float = 0.0          # 轨上位置
    end: float = 0.0
    source_start: float = 0.0   # 源音频入点
    source_end: float = 0.0
    activity: str = "uncertain"  # bgm/ambient/sfx/uncertain
    activity_confidence: float = 0.0
    label: str = ""
    muted: bool = False
    export_enabled: bool = False

    @property
    def duration(self) -> float:
        return max(0.0, self.end - self.start)

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict) -> "AudioClip":
        return cls(**{k: data[k] for k in cls.__dataclass_fields__
                      if k in data})


class History:
    """通用撤销/重做：存状态快照，undo/redo 返回恢复的状态。"""

    def __init__(self, limit: int = 100):
        self._undo: list = []
        self._redo: list = []
        self.limit = limit

    def push(self, state) -> None:
        self._undo.append(copy.deepcopy(state))
        if len(self._undo) > self.limit:
            self._undo.pop(0)
        self._redo.clear()

    def undo(self, current):
        if not self._undo:
            return None
        self._redo.append(copy.deepcopy(current))
        return self._undo.pop()

    def redo(self, current):
        if not self._redo:
            return None
        self._undo.append(copy.deepcopy(current))
        return self._redo.pop()

    @property
    def can_undo(self) -> bool:
        return bool(self._undo)

    @property
    def can_redo(self) -> bool:
        return bool(self._redo)


class ClipStore:
    """A2 片段集合：增删移裁分，选中状态，撤销重做闭环。"""

    def __init__(self, clips=None):
        self.clips: list[AudioClip] = list(clips or [])
        self.selected_id: int | None = None
        self.history = History()
        self._ids = itertools.count(
            max((c.id for c in self.clips), default=0) + 1)

    def _snapshot(self):
        return ([c.to_dict() for c in self.clips], self.selected_id)

    def _restore(self, snap) -> None:
        data, self.selected_id = snap
        self.clips = [AudioClip.from_dict(d) for d in data]

    def _checkpoint(self) -> None:
        self.history.push(self._snapshot())

    def undo(self) -> bool:
        snap = self.history.undo(self._snapshot())
        if snap is None:
            return False
        self._restore(snap)
        return True

    def redo(self) -> bool:
        snap = self.history.redo(self._snapshot())
        if snap is None:
            return False
        self._restore(snap)
        return True

    def add(self, start: float, end: float, activity: str = "uncertain",
            label: str = "", activity_confidence: float = 0.0) -> AudioClip:
        self._checkpoint()
        clip = AudioClip(id=next(self._ids), start=float(start),
                         end=float(end), source_start=float(start),
                         source_end=float(end), activity=activity,
                         activity_confidence=activity_confidence,
                         label=label)
        self.clips.append(clip)
        self.clips.sort(key=lambda c: c.start)
        return clip

    def from_blocks(self, blocks) -> None:
        """能量/活动块转正式片段（导入时用，不进撤销栈）。"""
        self.clips = [AudioClip(
            id=next(self._ids), start=float(b["start"]),
            end=float(b["end"]), source_start=float(b["start"]),
            source_end=float(b["end"]),
            activity=b.get("activity", "uncertain"),
            activity_confidence=float(
                b.get("activity_confidence") or 0.0),
            label=b.get("text", "")) for b in blocks or []]
        self.selected_id = None
        self.history = History()

    def find(self, clip_id: int) -> AudioClip | None:
        return next((c for c in self.clips if c.id == clip_id), None)

    def select(self, clip_id: int | None) -> AudioClip | None:
        clip = self.find(clip_id) if clip_id is not None else None
        self.selected_id = clip.id if clip else None
        return clip

    def move(self, clip_id: int, delta: float,
             duration: float = 0.0) -> AudioClip | None:
        clip = self.find(clip_id)
        if clip is None:
            return None
        self._checkpoint()
        span = clip.duration
        clip.start = max(0.0, clip.start + delta)
        if duration:
            clip.start = min(clip.start, max(0.0, duration - span))
        clip.end = clip.start + span
        self.clips.sort(key=lambda c: c.start)
        return clip

    def trim(self, clip_id: int, start: float | None = None,
             end: float | None = None) -> AudioClip | None:
        clip = self.find(clip_id)
        if clip is None:
            return None
        self._checkpoint()
        if start is not None:
            delta = max(0.0, min(start, clip.end - 0.05)) - clip.start
            clip.start += delta
            clip.source_start += delta
        if end is not None:
            clip.end = max(clip.start + 0.05, end)
            clip.source_end = clip.source_start + clip.duration
        return clip

    def split(self, clip_id: int, at: float) -> AudioClip | None:
        clip = self.find(clip_id)
        if clip is None or not clip.start + 0.05 < at < clip.end - 0.05:
            return None
        self._checkpoint()
        right = AudioClip(
            id=next(self._ids), track_id=clip.track_id, start=at,
            end=clip.end,
            source_start=clip.source_start + (at - clip.start),
            source_end=clip.source_end, activity=clip.activity,
            activity_confidence=clip.activity_confidence,
            label=clip.label, muted=clip.muted,
            export_enabled=clip.export_enabled)
        clip.end = at
        clip.source_end = clip.source_start + clip.duration
        self.clips.append(right)
        self.clips.sort(key=lambda c: c.start)
        return right

    def delete(self, clip_id: int) -> bool:
        clip = self.find(clip_id)
        if clip is None:
            return False
        self._checkpoint()
        self.clips.remove(clip)
        if self.selected_id == clip_id:
            self.selected_id = None
        return True

    def to_dicts(self) -> list[dict]:
        return [c.to_dict() for c in self.clips]

    @classmethod
    def from_dicts(cls, data) -> "ClipStore":
        return cls([AudioClip.from_dict(d) for d in data or []])
