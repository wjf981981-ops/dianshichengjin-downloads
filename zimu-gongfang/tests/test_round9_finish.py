"""第九轮收尾：增量/双缓冲绘制、假入口清除、导出闸门、文件行数。"""
import inspect
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import tts
from app.models import Segment, SegmentList
from app.pipeline import _partition_segments
from app.segment_kind import classify_features
from app.timeline_view import TimelineView, _merge_unique
from app.workbench import apply_segment_edit

APP = Path(__file__).resolve().parent.parent / "app"


def test_no_delete_all_full_redraw():
    for path in APP.glob("*.py"):
        assert 'delete("all")' not in path.read_text(encoding="utf-8"), path


def test_no_fake_later_entries():
    for name in ("gui.py", "voice_manager.py", "tts.py"):
        text = (APP / name).read_text(encoding="utf-8")
        assert "（后续）" not in text and "后续开放" not in text
        assert "还没接通" not in text


def test_every_app_file_within_500_lines():
    over = {p.name: len(p.read_text(encoding="utf-8").splitlines())
            for p in APP.glob("*.py")}
    assert {k: v for k, v in over.items() if v > 500} == {}


def test_tts_text_passed_via_env_not_command(monkeypatch):
    monkeypatch.setattr(tts, "available", lambda: "sapi")
    monkeypatch.setattr(tts.shutil, "which",
                        lambda _name: "powershell.exe")
    evil = '你好"; Remove-Item C:\\; "'
    cmd, env = tts._command(evil, Path("out.wav"))
    assert evil not in " ".join(cmd)
    assert env["AIFEI_TTS_TEXT"] == evil
    assert env["AIFEI_TTS_OUT"] == "out.wav"


def test_tts_empty_text_rejected():
    for fn in (lambda: tts.speak("  "),
               lambda: tts.synthesize_to_wav("", Path("x.wav"))):
        try:
            fn()
        except RuntimeError:
            pass
        else:
            raise AssertionError("空文本应拒绝")


def test_segment_category_change_syncs_export_gate():
    seg = Segment(0, 2, "疑", kind="uncertain")
    assert seg.track_id == "R1" and seg.export_enabled is False
    seg.kind = "speech"                      # 复核确认对话
    assert seg.track_id == "T1" and seg.export_enabled is True
    seg.set_category("BACKGROUND")           # 改判背景
    assert seg.track_id == "A2" and seg.export_enabled is False
    seg.set_category("DIALOGUE")
    assert seg.export_enabled is True


def test_review_decide_syncs_track_and_export():
    seg = {"id": 0, "start": 1.0, "end": 2.0, "kind": "uncertain",
           "track_id": "R1", "classification": "UNCERTAIN",
           "export_enabled": False, "text": "疑", "source": "疑",
           "translation": "", "translations": {}, "display_lang": None}
    apply_segment_edit(seg, kind="speech")
    assert (seg["track_id"], seg["classification"],
            seg["export_enabled"]) == ("T1", "DIALOGUE", True)
    apply_segment_edit(seg, kind="background")
    assert (seg["track_id"], seg["export_enabled"]) == ("A2", False)


def test_timeline_interface_accepts_review_and_excluded():
    for method in (TimelineView.set_segments, TimelineView.post_segments):
        params = inspect.signature(method).parameters
        assert "review_segments" in params
        assert "excluded_segments" in params
    a, b, c = Segment(0, 1, "a"), Segment(1, 2, "b"), Segment(2, 3, "c")
    # split 时不确定段同时在确认集与复核集，去重只画一遍
    assert _merge_unique([a, b], [b], [c]) == [a, b, c]


def test_segment_list_carries_review_and_excluded():
    review, excluded = [Segment(0, 1, "疑")], [Segment(1, 2, "歌")]
    rows = SegmentList([], review, [], {}, excluded_segments=excluded)
    assert rows.review_segments == review
    assert rows.excluded_segments == excluded


def test_export_gate_uncertain_not_auto_released():
    speech = Segment(0, 2, "对话", kind="speech")
    lyric = Segment(2, 4, "唱词", kind="lyric")
    unsure = Segment(4, 6, "疑", kind="uncertain")
    usable, review, excluded = _partition_segments(
        [speech, lyric, unsure], "dialogue", ("A1", "A3", "T1"))
    assert usable == [speech] and review == [unsure]
    assert excluded == [lyric]


def test_no_bgm_dialogue_features_not_all_uncertain():
    # 无 BGM 对话：音高跳变大、持续音少、停顿多 -> 对话，不是待确认
    feat = {"frames": 20, "voiced_ratio": 0.8, "conf": 0.9,
            "sustained": 0.1, "jitter": 2.5, "silence": 0.3,
            "active": 0.9, "run_seconds": 0.2, "pitch_range": 6.0}
    kind, _conf = classify_features(feat, 2.0)
    assert kind == "speech"


class _FakeCanvas:
    def __init__(self):
        self.items = [1, 2]
        self.events = []

    def find_all(self):
        return tuple(self.items)

    def find_withtag(self, _tag):
        return (1,)

    def delete(self, item):
        self.events.append(("delete", item))
        if item in self.items:
            self.items.remove(item)

    def create_rectangle(self, *a, **k):
        self.events.append(("create", 3))
        self.items.append(3)
        return 3


def test_timeline_draw_is_double_buffered():
    from app.timeline_draw import TimelineDrawMixin
    view = object.__new__(TimelineDrawMixin)
    view.canvas = _FakeCanvas()
    view._draw_frame = lambda: view.canvas.create_rectangle(0, 0, 1, 1)
    view._draw()
    # 新帧先画、旧帧后删：画布从不空白
    assert view.canvas.events[0] == ("create", 3)
    assert view.canvas.events[1:] == [("delete", 1), ("delete", 2)]


def test_waveform_draw_is_double_buffered():
    from app.waveform_view import WaveformView
    view = object.__new__(WaveformView)
    view.canvas = _FakeCanvas()
    view._draw_frame = lambda: view.canvas.create_rectangle(0, 0, 1, 1)
    view._draw()
    assert view.canvas.events[0] == ("create", 3)
    assert ("delete", 1) in view.canvas.events
