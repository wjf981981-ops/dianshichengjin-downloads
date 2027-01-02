"""GPT 第十轮 R10 回归：活动检测/A2片段/隔离试听/播放引擎/
人工复核闸门/只导出确认对话/项目保存恢复/撤销重做/主线程队列。"""
import math
from pathlib import Path

import numpy as np

from app.clip_model import ClipStore, History
from app.music_activity import activity_blocks, classify_activity, frame_spectral
from app.pipeline import _partition_segments
from app.models import Segment
from app.playback import PlaybackEngine, audition_plan, isolation_filter
from app.project_io import load_project, save_project
from app.track_lanes import default_lane_state, toggle_lane

RATE = 16000


def _tone(seconds=2.0, freq=440.0):
    t = np.arange(int(seconds * RATE)) / RATE
    return (0.5 * np.sin(2 * math.pi * freq * t)
            + 0.25 * np.sin(2 * math.pi * freq * 2 * t)).astype(np.float32)


def test_music_activity_bgm_vs_ambient_vs_sfx():
    bgm, _ = classify_activity(frame_spectral(_tone()))
    assert bgm == "bgm"
    rng = np.random.default_rng(1)
    noise = (rng.standard_normal(RATE * 2) * 0.3).astype(np.float32)
    ambient, _ = classify_activity(frame_spectral(noise))
    assert ambient == "ambient"
    burst = np.zeros(RATE, dtype=np.float32)
    burst[RATE // 2:RATE // 2 + 800] = 0.9
    sfx, _ = classify_activity(frame_spectral(burst))
    assert sfx == "sfx"


def test_activity_blocks_labelled():
    peaks = {"duration": 4.0, "mins": np.full(40, -0.5, np.float32),
             "maxs": np.full(40, 0.5, np.float32),
             "rms": np.full(40, 0.3, np.float32)}
    blocks = activity_blocks(peaks, frame_spectral(_tone(4.0)))
    assert blocks and blocks[0]["activity"] == "bgm"
    assert blocks[0]["text"] == "背景音乐"


def test_a2_clip_select_move_trim_split_delete_undo():
    store = ClipStore()
    clip = store.add(1.0, 5.0, activity="bgm", label="背景音乐")
    assert store.select(clip.id).id == clip.id
    store.move(clip.id, 2.0, duration=20)
    assert (clip.start, clip.end) == (3.0, 7.0)
    store.trim(clip.id, start=3.5, end=6.5)
    assert clip.source_start == 1.5 and clip.duration == 3.0
    right = store.split(clip.id, 5.0)
    assert right is not None and len(store.clips) == 2
    assert store.delete(right.id) and len(store.clips) == 1
    assert store.undo() and len(store.clips) == 2
    assert store.redo() and len(store.clips) == 1


def test_history_undo_redo():
    h = History()
    h.push([1])
    h.push([1, 2])
    assert h.undo([1, 2, 3]) == [1, 2]
    assert h.redo([1, 2]) == [1, 2, 3]


def _stems(tmp):
    v, a = tmp / "vocals.wav", tmp / "accomp.wav"
    v.write_bytes(b"x"); a.write_bytes(b"x")
    return {"vocals": v, "no_vocals": a}


SEGS = [{"start": 0.0, "end": 2.0, "kind": "speech"},
        {"start": 3.0, "end": 5.0, "kind": "lyric"}]


def test_t1_t2_audition_isolated_by_class(tmp_path):
    state = default_lane_state()
    toggle_lane(state, "T1", "solo")
    plan = audition_plan(state, _stems(tmp_path), tmp_path / "src.mp4", SEGS)
    assert len(plan) == 1 and plan[0]["label"] == "对话"
    assert plan[0]["spans"] == [(0.0, 2.0)]  # 歌词段被裁掉
    state = default_lane_state()
    toggle_lane(state, "T2", "solo")
    plan = audition_plan(state, _stems(tmp_path), tmp_path / "src.mp4", SEGS)
    assert plan[0]["spans"] == [(3.0, 5.0)]
    assert "between(t,0.000,2.000)" in isolation_filter([(0, 2)], 0, 15)
    assert isolation_filter([], 0, 15) == "volume=0"


def test_a3_respects_mute(tmp_path):
    state = default_lane_state()
    for code in ("A2", "T1", "T2"):
        toggle_lane(state, code, "muted")
    plan = audition_plan(state, _stems(tmp_path), tmp_path / "s.mp4", SEGS)
    assert [p["label"] for p in plan] == ["人声辅助"]
    toggle_lane(state, "A3", "muted")
    assert audition_plan(state, _stems(tmp_path),
                         tmp_path / "s.mp4", SEGS) == []


def test_playback_engine_unified_playhead():
    seen = []
    eng = PlaybackEngine(duration=10.0,
                         on_tick=lambda p, pl: seen.append((p, pl)))
    eng.seek(2.0)
    eng.play()
    eng._last = 100.0
    assert eng.tick(now=101.5) == 3.5
    eng.pause()
    assert not eng.playing
    eng.seek(99)
    assert eng.position == 10.0
    assert seen


def test_only_confirmed_dialogue_exported_any_scope():
    segs = [Segment(0, 1, "对话", kind="speech"),
            Segment(1, 2, "歌词", kind="lyric"),
            Segment(2, 3, "待确认", kind="uncertain"),
            Segment(3, 4, "背景", kind="background")]
    for scope in ("dialogue", "split", "all"):
        usable, review, excluded = _partition_segments(segs, scope)
        assert [s.text for s in usable] == ["对话"], scope
        assert [s.text for s in review] == ["待确认"]
        assert {s.text for s in excluded} == {"歌词", "背景"}


def test_project_save_restore_roundtrip(tmp_path):
    path = tmp_path / "项目.json"
    save_project(path, source="a.mp4",
                 segments=[{"start": 0, "end": 1, "text": "对话"}],
                 clips=[{"id": 1, "start": 0, "end": 5}],
                 lane_state={"T1": {"muted": True}}, playhead=3.25)
    data = load_project(path)
    assert data["source"] == "a.mp4" and data["playhead"] == 3.25
    assert data["segments"][0]["text"] == "对话"
    assert data["clips"][0]["id"] == 1


def test_waveform_main_thread_queue():
    src = Path("app/waveform_view.py").read_text(encoding="utf-8")
    assert "self._queue.put" in src and "_poll_queue" in src
    assert "self.after(0" not in src  # 后台线程不碰 Tk
