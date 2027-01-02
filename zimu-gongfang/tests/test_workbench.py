"""工作台纯函数：分轨映射/拖拽时间/命中/复核/编辑。无 pytest 也可直跑。"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.models import Segment
from app.timeline_view import normalize_segments
from app.workbench import (TRACK_DEFS, apply_segment_edit, apply_text_edit,
                           drag_times, hit_mode, kind_label, label_kind,
                           review_segments, segment_at_time, track_for_kind)


def test_track_defs_true_lanes():
    # 背景音乐/歌词/对话真分三条独立轨，不是挤一条排除轨
    assert [code for code, _name, _h in TRACK_DEFS] == \
        ["V1", "A1", "A2", "A3", "T1", "T2", "R1"]
    assert [name for _code, name, _h in TRACK_DEFS] == \
        ["视频", "原声", "背景音乐", "人声辅助", "对话", "歌词", "复核"]


def test_track_for_kind_mapping():
    assert track_for_kind("speech") == "T1"
    assert track_for_kind("lyric") == "T2"
    assert track_for_kind("background") == "A2"
    assert track_for_kind("uncertain") == "R1"
    assert track_for_kind(None) == "R1"
    assert track_for_kind("unknown") == "R1"


def test_kind_label_roundtrip():
    for kind in ("speech", "lyric", "background", "uncertain"):
        assert label_kind(kind_label(kind)) == kind
    assert kind_label("speech") == "对话"
    assert label_kind("不存在") == "uncertain"


def test_drag_move_clamps():
    assert drag_times(2.0, 4.0, "move", 1.5, duration=10.0) == (3.5, 5.5)
    assert drag_times(2.0, 4.0, "move", -5.0, duration=10.0) == (0.0, 2.0)
    assert drag_times(2.0, 4.0, "move", 99.0, duration=10.0) == (8.0, 10.0)
    assert drag_times(2.0, 4.0, "move", 1.23456) == (3.235, 5.235)


def test_drag_resize_edges_and_min_duration():
    assert drag_times(2.0, 4.0, "resize_start", 0.5) == (2.5, 4.0)
    assert drag_times(2.0, 4.0, "resize_start", 99.0) == (3.9, 4.0)
    assert drag_times(2.0, 4.0, "resize_start", -99.0) == (0.0, 4.0)
    assert drag_times(2.0, 4.0, "resize_end", 1.0, duration=10.0) == (2.0, 5.0)
    assert drag_times(2.0, 4.0, "resize_end", -99.0) == (2.0, 2.1)
    assert drag_times(2.0, 4.0, "resize_end", 99.0, duration=6.0) == (2.0, 6.0)


def test_hit_mode_edges():
    assert hit_mode(100, 100, 200) == "resize_start"
    assert hit_mode(106, 100, 200) == "resize_start"
    assert hit_mode(150, 100, 200) == "move"
    assert hit_mode(194, 100, 200) == "resize_end"
    assert hit_mode(99, 100, 200) is None
    assert hit_mode(201, 100, 200) is None


def test_normalize_include_background_for_b1():
    segs = [Segment(0, 2, "唱", kind="lyric"),
            Segment(2, 4, "说", {"ko": "말"}, kind="speech"),
            Segment(4, 6, "噪", kind="background"),
            Segment(6, 8, "疑", kind="uncertain")]
    rows = normalize_segments(segs, include_background=True)
    assert [r["kind"] for r in rows] == \
        ["lyric", "speech", "background", "uncertain"]
    assert [track_for_kind(r["kind"]) for r in rows] == \
        ["T2", "T1", "A2", "R1"]
    assert [r["id"] for r in rows] == [0, 1, 2, 3]
    assert rows[1]["source"] == "说" and rows[1]["translation"] == "말"
    # 默认旧口径仍丢背景
    assert [r["kind"] for r in normalize_segments(segs)] == \
        ["lyric", "speech", "uncertain"]


def test_review_only_uncertain():
    rows = [{"id": 0, "kind": "speech"}, {"id": 1, "kind": "uncertain"},
            {"id": 2, "kind": "lyric"}, {"id": 3, "kind": "uncertain"}]
    assert [r["id"] for r in review_segments(rows)] == [1, 3]
    assert review_segments([]) == []


def test_apply_edit_kind_moves_track():
    seg = {"id": 0, "start": 1.0, "end": 2.0, "kind": "uncertain",
           "text": "疑", "source": "疑", "translation": "",
           "translations": {}, "display_lang": None}
    apply_segment_edit(seg, kind="speech")
    assert track_for_kind(seg["kind"]) == "T1"
    apply_segment_edit(seg, kind="background")
    assert track_for_kind(seg["kind"]) == "A2"
    apply_segment_edit(seg, kind="bogus")
    assert seg["kind"] == "uncertain"


def test_apply_edit_source_translation_text():
    seg = {"id": 0, "start": 1.0, "end": 2.0, "kind": "speech",
           "text": "你好", "source": "你好", "translation": "안녕",
           "translations": {"ko": "안녕"}, "display_lang": None}
    apply_segment_edit(seg, source="你好啊", translation="안녕하세요")
    assert seg["text"] == "你好啊"          # 显示原文面
    assert seg["translations"]["ko"] == "안녕하세요"
    apply_text_edit(seg, "改后")
    assert seg["source"] == "改后" and seg["text"] == "改后"
    seg["display_lang"] = "ko"
    seg["text"] = seg["translation"]
    apply_text_edit(seg, "수정")
    assert seg["translation"] == "수정"
    assert seg["translations"]["ko"] == "수정"
    assert seg["source"] == "改后"          # 译文面编辑不动原文


def test_segment_at_time_prefers_dialogue():
    rows = [{"start": 0.0, "end": 5.0, "kind": "lyric", "text": "唱"},
            {"start": 1.0, "end": 3.0, "kind": "speech", "text": "说"},
            {"start": 6.0, "end": 7.0, "kind": "uncertain", "text": "疑"}]
    assert segment_at_time(rows, 2.0)["text"] == "说"
    assert segment_at_time(rows, 4.0)["text"] == "唱"
    assert segment_at_time(rows, 6.5)["text"] == "疑"
    assert segment_at_time(rows, 9.0) is None


if __name__ == "__main__":
    for name, fn in sorted(list(globals().items())):
        if name.startswith("test_"):
            fn()
            print(f"PASS {name}")
    print("全部通过")
