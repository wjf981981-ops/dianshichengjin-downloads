"""GPT 第十一轮定点回归。

1 A2 帧特征真接入/无证据待确认；2 A2 编辑+统一撤销；
3 T1/T2 重叠隔离；4 T2/R1 不进翻译集合；附加旧试听清理、
预览临时文件清理、低 logprob 不删对话。
"""
import math
from pathlib import Path
from types import SimpleNamespace

import numpy as np

from app.clip_model import ClipStore, History
from app.models import Segment
from app.music_activity import (activity_blocks, classify_activity,
                                decode_activity_frames, frame_spectral)
from app.pipeline import _partition_segments
from app.playback import audition_plan, subtract_spans
from app.recognition import is_hallucination, low_confidence_reason
from app.timeline_ops import TimelineOpsMixin
from app.track_lanes import default_lane_state, toggle_lane

RATE = 16000


def _peaks(duration=4.0):
    return {"duration": duration, "mins": np.full(40, -0.5, np.float32),
            "maxs": np.full(40, 0.5, np.float32),
            "rms": np.full(40, 0.3, np.float32)}


def _tone(seconds=4.0):
    t = np.arange(int(seconds * RATE)) / RATE
    return (0.5 * np.sin(2 * math.pi * 440 * t)
            + 0.25 * np.sin(2 * math.pi * 880 * t)).astype(np.float32)


def test_a2_no_frame_evidence_is_uncertain_not_bgm():
    for frames in (None, [], frame_spectral(np.zeros(RATE, np.float32))):
        blocks = activity_blocks(_peaks(), frames)
        assert blocks
        assert all(b["activity"] == "uncertain" for b in blocks)
        assert all(b["text"] == "待确认" for b in blocks)
        assert all(b["classification"] == "UNCERTAIN" for b in blocks)
        assert all(b["track_id"] == "A2" for b in blocks)
    assert classify_activity([]) == ("uncertain", 0.0)


def test_a2_frame_features_generate_bgm_and_decode_source(tmp_path):
    blocks = activity_blocks(_peaks(), frame_spectral(_tone()))
    assert blocks[0]["activity"] == "bgm"
    assert blocks[0]["text"] == "背景音乐"
    # 真解码伴奏文件逐帧特征（不是只传 peaks 猜 BGM）
    import subprocess
    from app.media import find_tool
    wav = tmp_path / "accomp.wav"
    subprocess.run([find_tool("ffmpeg"), "-y", "-v", "error", "-f", "lavfi",
                    "-i", "sine=frequency=440:duration=2", "-ac", "1",
                    "-ar", "16000", str(wav)], check=True)
    frames = decode_activity_frames(wav)
    assert len(frames) >= 15
    assert classify_activity(frames)[0] == "bgm"
    assert decode_activity_frames(tmp_path / "不存在.wav") == []


class _DummyTimeline(TimelineOpsMixin):
    """无 Tk 的时间轴替身，验证 A2 拖拽与统一撤销逻辑。"""

    def __init__(self):
        self._segments = [{"id": 0, "start": 0.0, "end": 2.0,
                           "kind": "speech", "track_id": "T1",
                           "text": "对话", "translations": {}}]
        self._selected_id = None
        self.clips = ClipStore()
        clip = self.clips.add(1.0, 5.0, activity="bgm", label="背景音乐")
        self.clip_id = clip.id
        self._bg_blocks = []
        self._sync_clips(draw=False)
        self._lane_state = default_lane_state()
        self._history = History()
        self._seg_drag = None
        self._dragging = False
        self._playhead = 3.0
        self.on_segments = self.on_select = self.on_change = None
        self.on_seek = None

    def _draw(self):
        pass

    def _draw_playhead_only(self):
        pass

    def _eff_duration(self):
        return 20.0

    def _span(self):
        return 20.0

    def _plot_w(self):
        return 1000

    def _time_to_x(self, t):
        return 228 + t / 20.0 * 1000

    def _x_to_time(self, x):
        return (x - 228) / 1000 * 20.0

    def _lane_tops(self):
        return {"V1": (26, 44), "A1": (70, 36), "A2": (106, 40),
                "A3": (146, 36), "T1": (182, 38), "T2": (220, 38),
                "R1": (258, 30)}

    @property
    def segments(self):
        return [dict(s) for s in self._segments]

    def _find(self, seg_id):
        return next((s for s in self._segments if s["id"] == seg_id), None)


def _event(x, y):
    return SimpleNamespace(x=x, y=y)


def test_a2_select_move_trim_split_delete_unified_undo():
    tl = _DummyTimeline()
    # 选中 + 移动（块身拖拽，源入出点不变）
    tl._on_press(_event(tl._time_to_x(3.0), 126))
    assert tl.clips.selected_id == tl.clip_id
    tl._on_drag(_event(tl._time_to_x(4.0), 126))
    tl._on_release(_event(tl._time_to_x(4.0), 126))
    clip = tl.clips.find(tl.clip_id)
    assert (clip.start, clip.end) == (2.0, 6.0)
    assert (clip.source_start, clip.source_end) == (1.0, 5.0)
    # 裁剪左边缘（源入点跟随）
    tl._on_press(_event(tl._time_to_x(2.0), 126))
    tl._on_drag(_event(tl._time_to_x(2.5), 126))
    tl._on_release(_event(tl._time_to_x(2.5), 126))
    clip = tl.clips.find(tl.clip_id)
    assert (clip.start, clip.end, clip.source_start) == (2.5, 6.0, 1.5)
    # 字幕编辑与 A2 编辑同一条撤销链：先改字幕，再删 A2，逐个撤销
    tl._checkpoint()
    tl._segments[0]["text"] = "改过的对话"
    tl.clips.select(tl.clip_id)
    assert tl.delete_selected_clip()
    assert tl.clips.clips == []
    tl.undo()  # 恢复 A2，字幕修改仍在
    assert len(tl.clips.clips) == 1
    assert tl._segments[0]["text"] == "改过的对话"
    tl.undo()  # 恢复字幕
    assert tl._segments[0]["text"] == "对话"
    tl.redo()
    assert tl._segments[0]["text"] == "改过的对话"
    tl.redo()
    assert tl.clips.clips == []
    tl.undo()
    # 分割选中 A2 + 撤销
    clip = tl.clips.clips[0]
    tl.clips.select(clip.id)
    tl._playhead = (clip.start + clip.end) / 2
    right = tl.split_clip_at_playhead()
    assert right is not None and len(tl.clips.clips) == 2
    tl.undo()
    assert len(tl.clips.clips) == 1


def _stems(tmp):
    v, a = tmp / "vocals.wav", tmp / "accomp.wav"
    v.write_bytes(b"x")
    a.write_bytes(b"x")
    return {"vocals": v, "no_vocals": a}


def test_t1_t2_overlap_isolation(tmp_path):
    segs = [{"start": 0.0, "end": 4.0, "kind": "speech"},
            {"start": 2.0, "end": 6.0, "kind": "lyric"},
            {"start": 7.0, "end": 8.0, "kind": "uncertain"}]
    assert subtract_spans([(0, 4)], [(2, 6)]) == [(0.0, 2.0)]
    state = default_lane_state()
    toggle_lane(state, "T1", "solo")
    plan = audition_plan(state, _stems(tmp_path), None, segs)
    # 第十二轮对话优先：重叠处保留完整对话，不双方静音
    assert [(p["label"], p["spans"]) for p in plan] == [("对话", [(0.0, 4.0)])]
    state = default_lane_state()
    toggle_lane(state, "T2", "solo")
    plan = audition_plan(state, _stems(tmp_path), None, segs)
    assert [(p["label"], p["spans"]) for p in plan] == [("歌词", [(4.0, 6.0)])]
    # 两轨都出声：对话完整保留，歌词重叠处静音
    state = default_lane_state()
    toggle_lane(state, "A2", "muted")
    plan = audition_plan(state, _stems(tmp_path), None, segs)
    assert [(p["label"], p["spans"]) for p in plan] == [
        ("对话", [(0.0, 4.0)]), ("歌词", [(4.0, 6.0)])]


def test_a2_audition_respects_clip_edits(tmp_path):
    store = ClipStore()
    clip = store.add(5.0, 8.0, activity="bgm", label="背景音乐")
    store.move(clip.id, 2.0, duration=20)  # 轨上 7-10，源 5-8
    state = default_lane_state()
    toggle_lane(state, "A2", "solo")
    plan = audition_plan(state, _stems(tmp_path), None, [],
                         clips=store.clips)
    assert plan[0]["spans"] == [(7.0, 10.0)]
    assert plan[0]["source_start"] == 5.0
    store.delete(clip.id)
    assert audition_plan(state, _stems(tmp_path), None, [],
                         clips=store.clips) == []


def test_t2_r1_never_enter_translation_set():
    segs = [Segment(0, 1, "对话", kind="speech"),
            Segment(1, 2, "歌词", kind="lyric"),
            Segment(2, 3, "待确认", kind="uncertain"),
            Segment(3, 4, "背景", kind="background")]
    for tracks in (None, ("T1",), ("T1", "T2", "R1", "A2")):
        usable, review, excluded = _partition_segments(
            segs, "all", tracks)
        assert [s.text for s in usable] == ["对话"]
        assert [s.text for s in review] == ["待确认"]
        assert {s.text for s in excluded} == {"歌词", "背景"}
    state = default_lane_state()
    toggle_lane(state, "T2", "export_enabled")
    toggle_lane(state, "R1", "export_enabled")
    assert state["T2"]["export_enabled"] is False
    assert state["R1"]["export_enabled"] is False


def test_old_audition_sources_removed_and_preview_temp_cleaned():
    lanes = Path("app/track_lanes.py").read_text(encoding="utf-8")
    assert "def audition_sources" not in lanes
    assert "def build_audition" not in lanes
    gui = Path("app/gui.py").read_text(encoding="utf-8")
    assert "爱飞视频工具预览-" not in gui
    assert "TemporaryDirectory" in gui and "aifei-preview-" in gui


def test_low_logprob_keeps_dialogue_for_review():
    assert not is_hallucination("人物对话一句", avg_logprob=-2.5)
    assert not is_hallucination("人物对话一句", no_speech_prob=0.95,
                                avg_logprob=-2.5)
    assert "logprob" in low_confidence_reason(avg_logprob=-2.5)
    # 文本证据的幻听套话仍拦截
    assert is_hallucination("ご視聴ありがとうございました")
