"""真分轨：背景音乐/歌词/对话各自波形、块、显隐静音独奏、试听混音。"""
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.media import find_tool
from app.playback import audition_plan, build_isolated_audition
from app.track_lanes import (default_lane_state, energy_blocks,
                             lane_audible, lane_height, masked_peaks,
                             toggle_lane)


def _peaks(duration=10.0, buckets=1000, level=0.8):
    import numpy as np
    return {"duration": duration,
            "mins": np.full(buckets, -level, dtype="float32"),
            "maxs": np.full(buckets, level, dtype="float32"),
            "rms": np.full(buckets, level / 2, dtype="float32")}


def test_masked_peaks_each_lane_own_waveform():
    peaks = _peaks()
    segs = [{"start": 1.0, "end": 3.0, "kind": "lyric"},
            {"start": 5.0, "end": 6.0, "kind": "speech"}]
    lyric = masked_peaks(peaks, segs, "lyric")
    speech = masked_peaks(peaks, segs, "speech")
    # 歌词轨只在 1-3s 有波形、对话轨只在 5-6s，数据互不相同
    assert float(lyric["maxs"][150]) > 0.5
    assert float(lyric["maxs"][550]) == 0.0
    assert float(speech["maxs"][550]) > 0.5
    assert float(speech["maxs"][150]) == 0.0
    assert masked_peaks(None, segs, "lyric") is None


def test_energy_blocks_from_accompaniment():
    import numpy as np
    peaks = _peaks()
    peaks["rms"][:] = 0.0
    peaks["rms"][100:400] = 0.3      # 1-4s 有背景音乐
    peaks["rms"][700:900] = 0.3      # 7-9s
    blocks = energy_blocks(peaks)
    assert [(b["start"], b["end"]) for b in blocks] == [(1.0, 4.0), (7.0, 9.0)]
    assert all(b["kind"] == "uncertain" and b["text"] == "待确认" for b in blocks)
    assert energy_blocks(None) == []


def test_lane_state_toggle_mute_solo_hide():
    state = default_lane_state()
    assert all(lane_audible(state, c) for c in ("A2", "T2", "T1"))
    toggle_lane(state, "A2", "muted")
    assert not lane_audible(state, "A2") and lane_audible(state, "T1")
    toggle_lane(state, "T2", "solo")
    assert lane_audible(state, "T2")
    assert not lane_audible(state, "T1") and not lane_audible(state, "A2")
    toggle_lane(state, "T1", "solo")     # 独奏互斥
    assert lane_audible(state, "T1") and not lane_audible(state, "T2")
    toggle_lane(state, "A2", "visible")
    assert lane_height(state, "A2", 44) == 20
    assert lane_height(state, "T2", 40) == 40


def _wav(path: Path, freq: int, seconds: float = 3.0) -> Path:
    subprocess.run([find_tool("ffmpeg"), "-y", "-v", "error", "-f", "lavfi",
                    "-i", f"sine=frequency={freq}:duration={seconds}",
                    "-ac", "2", "-ar", "44100", str(path)], check=True)
    return path


def test_audition_mix_respects_mute_solo(tmp_path):
    stems = {"vocals": _wav(tmp_path / "vocals.wav", 880),
             "no_vocals": _wav(tmp_path / "accomp.wav", 220)}
    segs = [{"start": 0.0, "end": 3.0, "kind": "speech"}]
    state = default_lane_state()
    assert [p["label"] for p in audition_plan(state, stems, None, segs)] == ["背景音乐", "对话"]
    toggle_lane(state, "A2", "muted")
    assert [p["label"] for p in audition_plan(state, stems, None, segs)] == ["对话"]
    toggle_lane(state, "A2", "solo")
    assert [p["label"] for p in audition_plan(state, stems, None, segs)] == ["背景音乐"]
    out = build_isolated_audition(state, stems, None, segs, 0.5, seconds=2.0)
    assert out is not None and out.exists() and out.stat().st_size > 1000
    assert audition_plan(state, {}, stems["vocals"], segs)[0]["label"] == "原声"

def test_segment_model_track_classification_export():
    from app.models import Segment
    from app.pipeline import _partition_segments
    dialogue = Segment(0, 1, "说", kind="speech")
    lyric = Segment(1, 2, "唱", kind="lyric")
    bg = Segment(2, 3, "", kind="background")
    assert (dialogue.track_id, dialogue.classification,
            dialogue.export_enabled) == ("T1", "DIALOGUE", True)
    assert (lyric.track_id, lyric.classification,
            lyric.export_enabled) == ("T2", "SINGING", False)
    assert (bg.track_id, bg.export_enabled) == ("A2", False)
    usable, review, excluded = _partition_segments(
        [dialogue, lyric, bg], "dialogue", ("T1",))
    assert usable == [dialogue] and excluded == [lyric, bg]
    # T2 即使传进导出集合也永不进翻译集合，只独立显示
    usable, _r, excluded = _partition_segments(
        [dialogue, lyric], "dialogue", ("T1", "T2", "R1"))
    assert usable == [dialogue] and excluded == [lyric]
    state = default_lane_state()
    assert state["T2"]["export_enabled"] is False
    assert state["T1"]["export_enabled"] is True
    toggle_lane(state, "T1", "locked")
    assert state["T1"]["locked"] is True
    assert state["T2"]["locked"] is False   # 锁定独立
