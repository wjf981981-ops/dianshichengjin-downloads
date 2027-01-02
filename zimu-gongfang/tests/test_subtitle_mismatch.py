"""外挂字幕串视频防护：覆盖校验 + 自动改走声音识别 + GUI 清空栏。"""
from pathlib import Path
from types import SimpleNamespace

from app import pipeline
from app.models import JobOptions, Segment
from app.pipeline import subtitle_coverage_mismatch


def test_coverage_mismatch_threshold():
    short = [Segment(0, 3, "a"), Segment(3, 6, "b")]
    assert subtitle_coverage_mismatch(short, 100) is True
    assert subtitle_coverage_mismatch(short, 30) is False  # 6 = 20% 不算串
    assert subtitle_coverage_mismatch(short, 29) is False
    assert subtitle_coverage_mismatch([], 100) is False
    assert subtitle_coverage_mismatch(short, 0) is False
    # 乱序取最大 end
    assert subtitle_coverage_mismatch(
        [Segment(50, 90, "x"), Segment(0, 2, "y")], 100) is False


def _run(monkeypatch, tmp_path, subtitle_source, ext_end):
    ext = tmp_path / "旧字幕.srt"
    ext.write_text("x", encoding="utf-8")
    src = tmp_path / "v.mp4"
    src.write_bytes(b"x")
    info = SimpleNamespace(duration=100.0, has_audio=True, has_video=True,
                           subtitle_codecs=[], subtitle_streams=[],
                           width=640, height=360)
    monkeypatch.setattr(pipeline, "probe", lambda p: info)
    monkeypatch.setattr(pipeline, "_check_disk", lambda *a: None)
    monkeypatch.setattr(pipeline, "load_subtitle_file",
                        lambda p: [Segment(0, ext_end, "旧句")])
    called = {}

    def fake_transcribe(*a, **k):
        called["voice"] = True
        return [Segment(0, 95, "识别句", kind="speech")], "zh"

    monkeypatch.setattr(pipeline, "transcribe", fake_transcribe)
    monkeypatch.setattr(pipeline, "translate_segments",
                        lambda *a, **k: None)
    logs = []
    options = JobOptions(source=src, output_dir=tmp_path / "out",
                         targets=["ko"], mode="srt",
                         subtitle_source=subtitle_source,
                         external_subtitle=ext)
    pipeline.run_job(options, pipeline.Runner(), logs.append,
                     lambda p: None)
    return called, logs


def test_auto_mismatch_falls_back_to_voice(monkeypatch, tmp_path):
    called, logs = _run(monkeypatch, tmp_path, "auto", ext_end=6)
    assert called.get("voice") is True
    assert any("对不上" in line and "声音识别" in line for line in logs)


def test_auto_matching_subtitle_used(monkeypatch, tmp_path):
    called, logs = _run(monkeypatch, tmp_path, "auto", ext_end=95)
    assert "voice" not in called


def test_existing_mode_keeps_user_subtitle(monkeypatch, tmp_path):
    called, logs = _run(monkeypatch, tmp_path, "existing", ext_end=6)
    assert "voice" not in called


def test_gui_clears_external_subtitle_on_source_change():
    gui = (Path(__file__).parent.parent / "app" / "gui.py").read_text(
        encoding="utf-8")
    assert 'trace_add("write", self._on_source_changed)' in gui
    assert 'self.ext_sub_var.set("")' in gui
