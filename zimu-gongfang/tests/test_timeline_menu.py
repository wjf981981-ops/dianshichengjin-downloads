"""时间轴右键菜单 + 切割/合并/改分类（真 Tk 界面，Xvfb 下跑）。"""
import tkinter as tk

import pytest

from app.timeline_view import TimelineView


@pytest.fixture()
def view():
    try:
        root = tk.Tk()
    except tk.TclError:
        pytest.skip("无显示环境")
    root.geometry("1100x560")
    separated = []
    tl = TimelineView(root, on_separate=lambda: separated.append(1))
    tl.pack(fill="x")
    tl._duration = 20.0
    tl.set_segments([
        {"start": 1.0, "end": 5.0, "text": "第一句", "kind": "speech"},
        {"start": 5.0, "end": 9.0, "text": "第二句", "kind": "speech"},
        {"start": 2.0, "end": 8.0, "text": "唱词", "kind": "lyric"},
    ])
    tl.clips.from_blocks([{"start": 0.0, "end": 10.0,
                           "activity": "bgm", "text": "背景音乐"}])
    tl._sync_clips()
    root.update_idletasks()
    root.update()
    yield tl, root, separated
    root.destroy()


def _labels(menu):
    out = []
    for i in range(menu.index("end") + 1):
        try:
            out.append(menu.entrycget(i, "label"))
        except tk.TclError:
            out.append("---")
    return out


def test_context_menu_segment_items(view):
    tl, _root, _sep = view
    seg = tl._segments[0]
    menu = tl.build_context_menu(
        {"lane": "T1", "segment": seg, "clip": None, "time": 3.0})
    labels = _labels(menu)
    for want in ("切割（播放头处） S", "切割（右键处）", "合并相邻",
                 "删除片段", "改分类", "试听本轨", "分离人声伴奏"):
        assert want in labels
    assert any("显示" in x for x in labels)
    assert any("导出" in x for x in labels)


def test_context_menu_header_and_clip(view):
    tl, _root, _sep = view
    menu = tl.build_context_menu(
        {"lane": "A2", "segment": None, "clip": tl.clips.clips[0],
         "time": 4.0})
    labels = _labels(menu)
    assert "切割（右键处）" in labels and "改分类" in labels
    header = tl.build_context_menu(
        {"lane": "T2", "segment": None, "clip": None, "time": 0.0})
    export = [i for i, x in enumerate(_labels(header)) if "导出" in x]
    assert header.entrycget(export[0], "state") == "disabled"  # 歌词不导出


def test_split_segment_and_merge_back(view):
    tl, _root, _sep = view
    seg = next(s for s in tl._segments if s["text"] == "第一句")
    right = tl.split_segment(seg["id"], 3.0)
    assert right and seg["end"] == 3.0 and right["start"] == 3.0
    assert right["kind"] == "speech"
    merged = tl.merge_segment_next(seg["id"])
    assert merged["end"] == 5.0
    tl.undo()
    assert len([s for s in tl._segments if s["kind"] == "speech"]) == 3


def test_split_at_playhead_all_tracks_and_s_key(view):
    tl, root, _sep = view
    tl._playhead = 4.0
    tl._selected_id = None
    tl.clips.select(None)
    count = tl.split_at_playhead()
    assert count == 3  # 对话+歌词+A2 同点切
    assert len(tl.clips.clips) == 2
    tl.undo(); tl.undo(); tl.undo()
    tl._playhead = 6.0
    tl._on_key_split()
    assert len(tl.clips.clips) == 2


def test_change_kind_delete_and_track_toggles(view):
    tl, _root, separated = view
    seg = next(s for s in tl._segments if s["text"] == "唱词")
    tl.change_segment_kind(seg["id"], "speech")
    assert seg["track_id"] == "T1" and seg["export_enabled"]
    assert tl.delete_segment(seg["id"])
    tl.toggle_track("A1", "muted")
    assert tl._lane_state["A1"]["muted"]
    tl.toggle_track("T2", "export_enabled")
    assert not tl._lane_state["T2"]["export_enabled"]
    tl.separate_stems()
    assert separated == [1]


def test_clip_split_merge_activity(view):
    tl, _root, _sep = view
    clip = tl.clips.clips[0]
    right = tl.split_clip(clip.id, 4.0)
    assert right and clip.end == 4.0 and right.source_start == 4.0
    tl.change_clip_activity(right.id, "ambient")
    assert right.activity == "ambient"
    merged = tl.merge_clip_next(clip.id)
    assert merged.end == 10.0 and len(tl.clips.clips) == 1
